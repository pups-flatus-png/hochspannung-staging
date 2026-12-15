/* GM2 studio — animation director.
   One clock, tweens and springs, global speed (1x / 2x / instant), reduced motion,
   skip-to-end, and named cue points for a later sound layer (nothing listens yet). */
export const D = { speed: 1, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, cues: [], active: new Set() };

export const ease = {
  linear: t => t,
  out: t => 1 - Math.pow(1 - t, 3),                       // e.out  ~ cubic-bezier(.2,.8,.2,1)
  inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, // e.inout
  lift: t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, // overshoot
  anticip: t => { const c = 1.2; return (c + 1) * t * t * t - c * t * t; },
};
/* damped spring as a function of t (seconds): k stiffness, d damping, m mass; returns 0→1 */
export function springCurve(k = 380, d = 26, m = 1.4) {
  const w0 = Math.sqrt(k / m), z = d / (2 * Math.sqrt(k * m));
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return t => 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t)); }
  return t => 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}
export const SPRING = { heavy: springCurve(380, 26, 1.4), light: springCurve(260, 18, .6) };

export function cue(name, data) { D.cues.push(name); if (D.cues.length > 200) D.cues.shift(); dispatchEvent(new CustomEvent('gm2:cue', { detail: { name, data, t: performance.now() } })); }

/* tween(ms, fn(k,t), {ease, delay, hold}) -> Promise. k = eased progress. */
export function tween(ms, fn, o = {}) {
  const e = typeof o.ease === 'function' ? o.ease : ease[o.ease || 'out'];
  const dur = D.speed === 0 ? 0 : ms / D.speed, delay = D.speed === 0 ? 0 : (o.delay || 0) / D.speed;
  return new Promise(res => {
    const stop = o.hold ? o.hold() : null; const rec = { finish: null }; let t0 = null;
    const done = () => { fn(o.spring ? 1 : e(1), 1); D.active.delete(rec); stop && stop(); res(); };
    rec.finish = () => { rec.dead = true; done(); };
    D.active.add(rec);
    if (dur <= 0 && delay <= 0) { done(); return; }
    let held = null; /* D.paused: the clock stands still, so every tween and wait goes on where it was */
    const step = (now) => {
      if (rec.dead) return; if (D.paused) { held ??= now; requestAnimationFrame(step); return; } if (held != null) { if (t0 != null) t0 += now - held; held = null; }
      if (t0 == null) t0 = now + delay; const t = Math.max(0, (now - t0) / dur);
      if (now < t0) { requestAnimationFrame(step); return; }
      if (t >= 1) { done(); return; }
      fn(o.spring ? o.spring(t * dur / 1000) : e(t), t); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
export const wait = (ms) => tween(ms, () => {});
export function skipAll() { for (const r of [...D.active]) r.finish(); }
export const lerp = (a, b, k) => a + (b - a) * k;
/* arc between two 2D/3D points with lift h at k */
export function arc(a, b, k, h) { const p = a.map((v, i) => lerp(v, b[i], k)); p[1] -= Math.sin(Math.PI * k) * h; return p; }

/* count-up number roll on a DOM element (tabular figures) */
export function rollNumber(el, from, to, ms = 400, fmt = v => v + ' €') {
  const span = Math.min(600, Math.max(300, ms)); return tween(D.reduced ? 0 : span, k => { el.textContent = fmt(Math.round(lerp(from, to, k))); }, { ease: 'out' });
}
/* short delta chip (+12 / −7) that floats away */
export function deltaChip(host, x, y, text, cls = '') {
  const c = document.createElement('div'); c.className = 'delta ' + cls; c.textContent = text; c.style.left = x + 'px'; c.style.top = y + 'px'; host.appendChild(c);
  return tween(D.reduced ? 500 : 900, k => { c.style.transform = `translate(-50%, ${-k * 26}px)`; c.style.opacity = k < .7 ? 1 : 1 - (k - .7) / .3; }, { ease: 'out' }).then(() => c.remove());
}
