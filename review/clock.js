/* Virtual clock for the studio stage. Loaded before every module: the renderer and the board take all their time from performance.now, requestAnimationFrame and
   timers, so replacing these four makes the production animation itself pausable, slowable, steppable and repeatable. Studio only; the game never loads this. */
(() => { const now0 = performance.now.bind(performance), raf0 = requestAnimationFrame.bind(window), T = new Map(); let Q = new Map(), v = 0, id = 1, last = now0();
  const add = (f, ms, a, every) => { T.set(++id, { at: v + Math.max(0, +ms || 0), f, a, every }); return id; };
  const C = window.CLOCK = { rate: 1, paused: false, seeking: false, onReal: null, get t() { return v; }, now0,
    tick(dt) { v += dt; for (const [k, x] of [...T].filter(([, x]) => x.at <= v).sort((a, b) => a[1].at - b[1].at)) { if (!T.has(k)) continue; if (x.every != null) x.at = v + Math.max(1, x.every); else T.delete(k); x.f(...x.a); }
      const q = Q; Q = new Map(); for (const f of q.values()) f(v); },
    /* run ahead without waiting for the display; a macrotask between frames lets the animation's promises move on */
    async ahead(ms) { C.seeking = true; const end = v + ms, ch = new MessageChannel(), gap = () => new Promise((r) => { ch.port1.onmessage = r; ch.port2.postMessage(0); }); try { while (v < end - .01) { C.tick(Math.min(1000 / 60, end - v)); await gap(); } } finally { C.seeking = false; last = now0(); ch.port1.close(); } } };
  performance.now = () => v; window.requestAnimationFrame = (f) => { Q.set(++id, f); return id; }; window.cancelAnimationFrame = (i) => Q.delete(i);
  window.setTimeout = (f, ms, ...a) => add(f, ms, a); window.setInterval = (f, ms, ...a) => add(f, ms, a, +ms || 0); window.clearTimeout = window.clearInterval = (i) => T.delete(i);
  const loop = () => { raf0(loop); const n = now0(), d = n - last; last = n; if (C.seeking) return; const t0 = now0(); C.tick(C.paused ? 0 : Math.min(50, d) * C.rate); C.onReal?.(d, now0() - t0); }; raf0(loop); })();
