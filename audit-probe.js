/* Audit Mode probe (staging only; stage.mjs adds it to game15.html). Inert unless the URL has ?audit, so ordinary play is untouched.
   Records what the browser really did: frame times, input-to-next-frame delay, long tasks, WebGL context and object lifecycle,
   draw calls, errors, and keeps a failure package in localStorage. Everything is exposed as window.__gmaudit (documented in
   audit/manifest.json). Each value is labelled "measured", "estimate" or "unsupported" in stats().
   shortcut: GL byte counts come from call arguments (no driver query), so they ignore mipmaps and compression: estimates only. */
(() => {
  if (!/[?&]audit\b/.test(location.search)) return;
  const A = window.__gmaudit = { version: 1, build: self.GM2_BUILD, t0: performance.now(), frames: [], long: [], input: [], events: [], errors: [], contexts: [], eventTiming: [], supports: {} };
  const now = () => Math.round(performance.now()), ev = (kind, data) => { A.events.push({ t: now(), kind, ...data }); if (A.events.length > 600) A.events.shift(); };
  const cap = (arr, x, n = 20000) => { arr.push(x); if (arr.length > n) arr.shift(); };

  /* frames, draw calls */
  let last = 0, draws = 0, tris = 0, pending = [];
  const tick = (t) => { if (last) { const d = t - last; cap(A.frames, [Math.round(t), +d.toFixed(2), draws, tris]); }
    for (const e of pending) cap(A.input, [e.type, +(t - e.at).toFixed(2)], 2000); pending = []; last = t; draws = 0; tris = 0; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, (e) => pending.push({ type, at: e.timeStamp }), { capture: true, passive: true });

  /* long tasks and event timing: Chromium only */
  const observe = (type, fn, opt = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...opt }); A.supports[type] = true; } catch { A.supports[type] = false; } };
  observe('longtask', (e) => cap(A.long, [Math.round(e.startTime), Math.round(e.duration)], 2000));
  observe('event', (e) => cap(A.eventTiming, [e.name, Math.round(e.startTime), Math.round(e.processingStart - e.startTime), Math.round(e.duration)], 2000), { durationThreshold: 16 });
  A.supports.heap = !!performance.memory;

  /* errors */
  const err = (kind, text) => { cap(A.errors, { t: now(), kind, text: String(text).slice(0, 500) }, 300); if (kind !== 'warn') preserve(kind); };
  addEventListener('error', (e) => err('error', `${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
  addEventListener('unhandledrejection', (e) => err('rejection', e.reason?.stack || e.reason));
  addEventListener('gm2-gl-lost', () => ev('gm2-gl-lost', {}));
  for (const k of ['warn', 'error']) { const f = console[k]; console[k] = (...a) => { err(k === 'warn' ? 'warn' : 'console.error', a.join(' ')); f.apply(console, a); }; }

  /* WebGL lifecycle */
  const ctxs = new WeakMap(), live = new Set();
  const KIND = { Texture: 'textures', Buffer: 'buffers', Framebuffer: 'framebuffers', Renderbuffer: 'renderbuffers', Program: 'programs', Shader: 'shaders', VertexArray: 'vaos' };
  const info = (gl) => ctxs.get(gl);
  const wrap = (proto, name, fn) => { const o = proto[name]; if (typeof o !== 'function') return; proto[name] = function (...a) { const r = o.apply(this, a); try { fn(this, a, r); } catch {} return r; }; };
  for (const proto of [self.WebGLRenderingContext?.prototype, self.WebGL2RenderingContext?.prototype].filter(Boolean)) {
    for (const [k, key] of Object.entries(KIND)) {
      wrap(proto, 'create' + k, (gl, a, r) => { const i = info(gl); if (i && r) { i.created[key]++; i.live[key].add(r); i.sz.set(r, 0); } });
      wrap(proto, 'delete' + k, (gl, a) => { const i = info(gl); if (i && a[0] && i.live[key].delete(a[0])) { i.deleted[key]++; i.sz.delete(a[0]); } });
    }
    wrap(proto, 'bindBuffer', (gl, [t, b]) => { const i = info(gl); if (i) i.buf[t] = b; });
    wrap(proto, 'bindTexture', (gl, [t, b]) => { const i = info(gl); if (i) i.tex[t] = b; });
    wrap(proto, 'bufferData', (gl, [t, d]) => { const i = info(gl), b = i?.buf[t]; if (b) i.sz.set(b, typeof d === 'number' ? d : d?.byteLength || 0); });
    const tex = (gl, a) => { const i = info(gl), t = i?.tex[a[0]]; if (!t) return; const lvl = a[1]; if (lvl) return; /* level 0 only */
      const big = a.length >= 9, w = big ? a[3] : a[5]?.width, h = big ? a[4] : a[5]?.height; if (w && h) i.sz.set(t, w * h * 4); };
    wrap(proto, 'texImage2D', tex);
    wrap(proto, 'texStorage2D', (gl, [t, lv, f, w, h]) => { const i = info(gl), b = i?.tex[t]; if (b) i.sz.set(b, Math.round(w * h * 4 * (lv > 1 ? 1.33 : 1))); });
    wrap(proto, 'renderbufferStorage', (gl, [t, f, w, h]) => { const i = info(gl); if (i) { const b = gl.getParameter(gl.RENDERBUFFER_BINDING); if (b) i.sz.set(b, w * h * 4); } });
    for (const n of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'drawRangeElements'])
      wrap(proto, n, (gl, a) => { draws++; const c = n === 'drawRangeElements' ? a[4] : n === 'drawElements' || n === 'drawElementsInstanced' ? a[1] : a[2], inst = n.endsWith('Instanced') ? a[a.length - 1] : 1; if (a[0] === gl.TRIANGLES) tris += Math.floor(c / 3) * inst; });
  }
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...r) {
    const gl = gc.call(this, type, ...r);
    if (gl && /webgl/.test(type) && !ctxs.has(gl)) {
      const i = { id: A.contexts.length + 1, type, canvas: this, w: this.width, h: this.height, at: now(), lost: 0, restored: 0, buf: {}, tex: {}, sz: new WeakMap(), created: {}, deleted: {}, live: {} };
      for (const key of Object.values(KIND)) { i.created[key] = 0; i.deleted[key] = 0; i.live[key] = new Set(); }
      ctxs.set(gl, i); live.add(gl); A.contexts.push(i); ev('context-created', { id: i.id, type, size: [this.width, this.height] });
      this.addEventListener('webglcontextlost', () => { i.lost++; ev('context-lost', { id: i.id }); });
      this.addEventListener('webglcontextrestored', () => { i.restored++; ev('context-restored', { id: i.id }); });
    }
    return gl;
  };
  const bytes = (i) => { let n = 0; for (const key of Object.values(KIND)) for (const o of i.live[key]) n += i.sz.get(o) || 0; return n; };

  /* percentiles over the frames in [from, to) ms of page time */
  const pct = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : null;
  A.stats = (since = 0) => {
    const f = A.frames.filter((x) => x[0] >= since), d = f.map((x) => x[1]).sort((a, b) => a - b), n = d.length;
    const ctx = A.contexts.map((i) => ({ id: i.id, type: i.type, createdAt: i.at, canvas: [i.canvas.width, i.canvas.height], attached: i.canvas.isConnected, lostEvents: i.lost, restoredEvents: i.restored,
      objectsLive: Object.fromEntries(Object.values(KIND).map((k) => [k, i.live[k].size])), objectsCreated: i.created, objectsDeleted: i.deleted, estimatedBytes: bytes(i) }));
    const heap = performance.memory ? { usedMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), limitMB: +(performance.memory.jsHeapSizeLimit / 1048576).toFixed(0) } : null;
    return { build: A.build, uptimeMs: now(), measured: { frames: n, frameMs: { mean: n ? +(d.reduce((s, x) => s + x, 0) / n).toFixed(2) : null, p50: pct(d, .5), p90: pct(d, .9), p99: pct(d, .99), max: d[n - 1] ?? null },
        over16_7: d.filter((x) => x > 16.7).length, over33: d.filter((x) => x > 33.4).length, over50: d.filter((x) => x > 50).length,
        drawCallsPerFrame: n ? +(f.reduce((s, x) => s + x[2], 0) / n).toFixed(1) : null, trianglesPerFrame: n ? Math.round(f.reduce((s, x) => s + x[3], 0) / n) : null,
        inputToNextFrameMs: (() => { const v = A.input.map((x) => x[1]).sort((a, b) => a - b); return { n: v.length, p50: pct(v, .5), p90: pct(v, .9), max: v[v.length - 1] ?? null }; })(),
        longTasks: { supported: A.supports.longtask, count: A.long.length, totalMs: A.long.reduce((s, x) => s + x[1], 0), worstMs: Math.max(0, ...A.long.map((x) => x[1])) },
        eventTiming: { supported: A.supports.event, slowEvents: A.eventTiming.length, worstMs: Math.max(0, ...A.eventTiming.map((x) => x[3])) },
        renderQuality: A.contexts.filter((i) => i.canvas.isConnected && i.canvas.gm2q).map((i) => ({ context: i.id, ...i.canvas.gm2q() })), /* round 19: effective pixel ratio (sharp 1 = native), drawing buffer, estimated board memory, governor state; dpr/sharp/buffer are measured, estMB is an estimate (72 B per pixel) */
        contextsEverCreated: A.contexts.length, contextsAttachedNow: A.contexts.filter((i) => i.canvas.isConnected).length, errors: A.errors.filter((e) => e.kind !== 'warn').length },
      estimate: { glContexts: ctx, note: 'object counts are exact calls; bytes are computed from texImage2D/bufferData/renderbufferStorage arguments (no mipmaps, no compression)' },
      measuredIfSupported: { jsHeap: heap },
      unsupported: { gpuMemory: 'no browser exposes real GPU memory', gpuTime: 'EXT_disjoint_timer_query is not used; frame time includes CPU and GPU', photonLatency: 'input latency is input event to next animation frame, not to pixels on glass', heap: A.supports.heap ? undefined : 'performance.memory is Chromium-only (Safari: not available)', longtask: A.supports.longtask ? undefined : 'Long Tasks API is not available in this browser' } };
  };
  A.reset = () => { A.frames.length = 0; A.long.length = 0; A.input.length = 0; A.eventTiming.length = 0; };

  /* context loss like a real GPU reset: lose every live context, restore after ms (null: leave lost) */
  A.loseContext = (ms = 400) => { const out = [];
    for (const i of A.contexts) { if (!i.canvas.isConnected) continue; const gl = i.canvas.getContext(i.type), x = gl?.getExtension('WEBGL_lose_context'); if (!x || gl.isContextLost()) continue; x.loseContext(); out.push(i.id); if (ms != null) setTimeout(() => { try { x.restoreContext(); } catch {} }, ms); }
    ev('simulate-loss', { contexts: out, restoreAfterMs: ms }); return out; };

  /* the game, as a record an auditor can replay: init + actions are the whole game (engine is deterministic) */
  A.game = () => { const g = window.game, C = g?.C; if (!C?.ES) return null; const S = C.ES;
    return { map: S.map, round: S.round, step: S.step, fsm: S.fsm, actor: C.E.actor(S), screen: g.kind, players: S.players.map((p) => ({ id: p.id, ai: p.ai, money: p.money, cities: p.cities.length, plants: p.plants })), regions: S.regions, seed: S.seed, actions: C.acts?.length ?? null }; };
  A.package = (trigger = 'manual') => ({ kind: 'gm-audit-diagnostic', schema: 1, trigger, build: A.build, when: new Date().toISOString(), ua: navigator.userAgent, view: [innerWidth, innerHeight, devicePixelRatio],
    url: location.href.replace(location.origin, ''), game: A.game(), diag: window.gm2Diag?.() ?? null, replay: window.game?.C ? { map: window.game.C.ES.map, init: window.game.C.init, acts: window.game.C.acts } : null,
    stats: A.stats(), errors: A.errors.slice(-60), events: A.events.slice(-120), glHistory: A.contexts.map((i) => ({ id: i.id, lost: i.lost, restored: i.restored })) });
  let kept = 0;
  function preserve(trigger) { if (kept++ > 20) return; try { localStorage.setItem('audit-failure', JSON.stringify(A.package(trigger))); } catch (e) { ev('preserve-failed', { text: String(e) }); } }
  A.preserve = preserve;

  /* a seat that is not a person has been "thinking" for 25 s: that is a deadlock, keep the evidence */
  let key = '', since = now();
  setInterval(() => { const C = window.game?.C; if (!C?.ES) return; const S = C.ES, a = C.E.actor(S), k = [S.fsm, S.round, a, C.acts?.length].join('|');
    if (k !== key) { key = k; since = now(); return; } if (S.fsm === 'GAME_OVER') return;
    if (now() - since > 25000 && S.players[a]?.ai) { ev('ai-stall', { key: k }); err('stall', 'AI seat ' + a + ' made no move for 25 s at ' + k); since = now() + 60000; } }, 2000);

  /* the real screen: text, buttons and the 3D canvas as PNG (captured in the frame after the game drew it) */
  A.ui = { buttons: () => [...document.querySelectorAll('button, [role=button], a[href]')].filter((b) => b.getClientRects().length).map((b) => ({ text: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), cls: b.className?.toString?.().slice(0, 60), disabled: !!b.disabled, rect: (({ x, y, width, height }) => [x, y, width, height].map(Math.round))(b.getBoundingClientRect()) })),
    text: () => (document.querySelector('#frame') || document.body).innerText.replace(/\n{3,}/g, '\n\n').slice(0, 6000),
    click: (sel) => { const b = typeof sel === 'string' && sel.startsWith('text:') ? [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === sel.slice(5)) : document.querySelector(sel); if (!b) return false; b.click(); return true; },
    canvasPNG: () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => { const c = document.querySelector('#frame canvas, canvas'); try { ok(c ? c.toDataURL('image/png') : null); } catch (e) { ok(null); } }))) };
  ev('probe-ready', { ua: navigator.userAgent });
})();
