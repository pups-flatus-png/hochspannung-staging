/* Gameplay probe. Not part of the game: tools/stage.mjs copies it into the STAGING build, where it runs when the address ends in ?perf=1
   (tools/gm-perf.mjs injects the same file on the desktop). On a device it shows a small box at the bottom left (pointer-events none).
   It records, tagged by game phase: frame times and dropped frames, long tasks, input-to-paint latency of every touch/click
   (pointerdown to the second frame after it), Event Timing durations where the browser has them (Chrome), and the engine's compute time per action
   (wraps game.C.E.apply). Everything is measured on the device that runs it; nothing here is an estimate. */
(() => {
  if (!/[?&]perf=1/.test(location.search) && !window.__GM_PERF_FORCE) return;
  const t0 = performance.now(); let ready = null, last = 0;
  const G = () => window.game, tag = () => { const g = G(), S = g?.C?.ES; return !S ? 'boot' : g.kind === 'round' ? 'poster' : S.fsm || 'unknown'; };
  const frames = [], longs = [], lat = [], ev = [], ai = [];
  const tick = (t) => { if (last) frames.push([t - last, tag()]); last = t; if (ready === null && G()?.C?.ES) ready = Math.round(performance.now() - t0); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => longs.push([e.duration, tag()]))).observe({ entryTypes: ['longtask'] }); } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => ev.push([e.duration, e.name, tag()]))).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch {}
  addEventListener('pointerdown', () => { const s = performance.now(), g = tag(); requestAnimationFrame(() => requestAnimationFrame(() => lat.push([performance.now() - s, g]))); }, true);
  const wrapped = new WeakSet();
  /* Engine compute per action: wraps game.C.E.apply (every human and rival action goes through it). The rivals' decision search itself is not
     separable from the page: it shows up as long tasks in the phase where a rival moves; engine/aibench.mjs measures it without a screen. */
  setInterval(() => { const E = G()?.C?.E; if (!E || wrapped.has(E) || typeof E.apply !== 'function') return; wrapped.add(E); const o = E.apply;
    E.apply = function (...a) { const s = performance.now(), r = o.apply(this, a); ai.push(performance.now() - s); return r; }; }, 300);
  const pct = (a, p) => { a = [...a].sort((x, y) => x - y); return a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1) : 0; };
  const mx = (a) => (a.length ? +Math.max(...a).toFixed(1) : 0);
  const dropped = (a) => a.reduce((s, d) => s + Math.max(0, Math.round(d / 16.7) - 1), 0);
  const stats = (fr) => { const d = fr.map((f) => f[0]); return { frames: d.length, p50: pct(d, .5), p95: pct(d, .95), max: mx(d), over20: d.filter((x) => x > 20).length, dropped: dropped(d) }; };
  window.__gmPerf = (reset) => {
    const tags = [...new Set(frames.map((f) => f[1]))], by = {};
    for (const t of tags) { const f = frames.filter((x) => x[1] === t), l = lat.filter((x) => x[1] === t).map((x) => x[0]), lt = longs.filter((x) => x[1] === t).map((x) => x[0]);
      by[t] = { ...stats(f), longTasks: lt.length, longTaskMax: mx(lt), taps: l.length, latP50: pct(l, .5), latMax: mx(l) }; }
    const r = { ua: navigator.userAgent, dpr: devicePixelRatio, view: innerWidth + 'x' + innerHeight, boardReadyMs: ready, all: stats(frames), longTasks: longs.length, longTaskMax: mx(longs.map((x) => x[0])),
      latency: { taps: lat.length, p50: pct(lat.map((x) => x[0]), .5), p95: pct(lat.map((x) => x[0]), .95), max: mx(lat.map((x) => x[0])) }, eventTiming: { n: ev.length, max: mx(ev.map((x) => x[0])) },
      engine: { calls: ai.length, p50: pct(ai, .5), p95: pct(ai, .95), max: mx(ai) }, byPhase: by, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null };
    if (reset) { frames.length = longs.length = lat.length = ev.length = ai.length = 0; } return r; };
  if (window.__GM_PERF_FORCE) return;
  const box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;margin:0;padding:6px 8px;background:#161616;color:#EEEDE8;font:11px/1.35 ui-monospace,monospace;pointer-events:none;opacity:.92';
  document.addEventListener('DOMContentLoaded', () => document.body.append(box));
  setInterval(() => { const r = window.__gmPerf(), w = Object.entries(r.byPhase).sort((a, b) => b[1].p95 - a[1].p95)[0];
    box.textContent = `PERF ${r.view} dpr${r.dpr}  board ${r.boardReadyMs} ms\nframes ${r.all.frames}: p50 ${r.all.p50} p95 ${r.all.p95} max ${r.all.max} ms, dropped ${r.all.dropped}\nworst phase ${w ? w[0] + ' p95 ' + w[1].p95 : '-'}\ntap latency (${r.latency.taps}): p50 ${r.latency.p50} p95 ${r.latency.p95} max ${r.latency.max} ms\nlong tasks ${r.longTasks} (max ${r.longTaskMax} ms)  engine apply ${r.engine.calls}x p95 ${r.engine.p95} ms\nheap ${r.heapMB ?? 'n/a (Safari)'} MB`; }, 1500);
})();
