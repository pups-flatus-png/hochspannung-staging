/* GM2 round 16: the interaction and motion system. One place for durations, easing and the five touch states (press,
   confirm, refuse, panel open/close, value change), so every screen follows the same rules (DRS: REF-024, P-I15–P-I19,
   P-M16–P-M20, DEC-027). Every animation here is WAAPI, cancels the one before it on the same element (interruptible),
   and collapses to an instant state change under reduced motion. Nothing here waits on gameplay. */
import { D } from '../../studio/director.js';

export const MS = { press: 90, state: 180, view: 320, focal: 600 }; /* press <100 ms (Doherty); panels ≤ 320 ms */
export const EZ = { mech: 'cubic-bezier(.7,0,.2,1)', out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.5,0,.9,.4)' };
const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
export const still = () => !!D.reduced || RMQ.matches;
const run = (el, kf, ms, o = {}) => { el._f15?.cancel(); if (still()) return Promise.resolve();
  const a = el.animate(kf, { duration: ms, easing: EZ.out, ...o }); el._f15 = a; return a.finished.catch(() => {}); };

/* frequency damping (P-M20): the more often a confirmation happens in one game, the smaller it gets */
const seen = {}; const damp = (k) => (seen[k] = (seen[k] || 0) + 1) <= 3 ? 1 : .5;
/* the same for a repeated rival move: the first three of a kind play in full, later ones at 60 % of the time */
export const dampMs = (k, ms) => damp(k) < 1 ? Math.round(ms * .6) : ms;

/* press (P-I19, Fitts/Doherty): the touch shows within one frame. The key sinks by a constant ~4 px whatever its size,
   so a big map tile and a small stepper feel equally firm. The red commit keys keep their own press (the shadow closes). */
const PRESS = '#frame button:not(:disabled), #frame [role="button"]';
let held = null, last = null, lastT = 0;
/* the key the finger last pressed (for confirm); keyboard and AT fall back to the focused element */
export const lastKey = () => performance.now() - lastT < 1500 && last?.isConnected ? last : document.activeElement?.closest?.('button') || null;
const release = () => { if (!held) return; const b = held; held = null; b.classList.remove('pr15');
  if (b._s15) run(b, [{ scale: String(b._s15) }, { scale: '1' }], MS.state, { easing: EZ.out }); };
addEventListener('pointerdown', (e) => { const b = e.target.closest?.(PRESS); if (!b || e.button > 0) return; release(); held = last = b; lastT = performance.now(); b.classList.add('pr15');
  if (b.matches('.go, .btn.go')) { b._s15 = 0; return; }
  const r = b.getBoundingClientRect(); const s = 1 - Math.min(.04, 4 / Math.max(r.width, r.height, 1)); b._s15 = s;
  run(b, [{ scale: '1' }, { scale: String(s) }], MS.press, { easing: EZ.out, fill: 'forwards' }); }, true);
['pointerup', 'pointercancel', 'blur'].forEach(k => addEventListener(k, release, true));

/* confirm (P-I15): the engine accepted your move. One square outline leaves the key and opens out, once; never looped.
   An overlay, so the key itself can already be disabled for the rival turns that follow. */
export function confirm(el, key = 'go') { if (!el?.isConnected || still()) return; const k = damp(key);
  const r = el.getBoundingClientRect(), o = document.createElement('i'); o.className = 'cf15'; o.setAttribute('aria-hidden', 'true');
  Object.assign(o.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(o);
  o.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: `scale(${1 + .1 * k}, ${1 + .3 * k})`, opacity: 0 }], { duration: 380, easing: EZ.out }).finished.then(() => o.remove(), () => o.remove()); }

/* refuse: the engine said no. The key nudges sideways twice (no colour, the message says why); firm, no overshoot */
export const refuse = (el) => el && run(el, [{ translate: '0' }, { translate: '-5px' }, { translate: '4px' }, { translate: '-2px' }, { translate: '0' }], 300, { easing: 'ease-in-out' });

/* expand the same element (P-M16) and reveal with a mask (P-M17): a panel opens out of the key that called it, its edge
   travelling from the key's rectangle to its own; it closes back into the key, faster */
const insetFrom = (panel, src) => { const p = panel.getBoundingClientRect(), s = src.getBoundingClientRect();
  const c = (v) => Math.max(0, Math.round(v)); return `inset(${c(s.top - p.top)}px ${c(p.right - s.right)}px ${c(p.bottom - s.bottom)}px ${c(s.left - p.left)}px)`; };
export function open(panel, src) { if (!src?.isConnected) return run(panel, [{ opacity: 0 }, { opacity: 1 }], MS.state);
  return run(panel, [{ clipPath: insetFrom(panel, src) }, { clipPath: 'inset(0px 0px 0px 0px)' }], MS.view, { easing: EZ.out }); }
export function close(panel, src) { panel.classList.add('out15'); panel.style.pointerEvents = 'none';
  const done = () => panel.remove(); if (still() || !src?.isConnected) { done(); return Promise.resolve(); }
  return run(panel, [{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: insetFrom(panel, src) }], MS.state, { easing: EZ.in, fill: 'forwards' }).then(done); }

/* expand the same element (P-M16): el appears to grow out of src. Its own box travels from src's box to where it is */
export function grow(el, src) { if (!el?.isConnected || !src?.isConnected || still()) return; const a = src.getBoundingClientRect(), b = el.getBoundingClientRect();
  if (!b.width || !b.height) return; run(el, [{ transformOrigin: '0 0', transform: `translate(${(a.left - b.left) / (b.width / el.offsetWidth)}px, ${(a.top - b.top) / (b.height / el.offsetHeight)}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], MS.view); }

/* label change on a key (icon/label crossfade, REF-024 #3 without the blur, which costs too much on iPad): the old label
   is already gone, the new one rises into place inside the key */
export const relabel = (el, up = true) => el && run(el, [{ transform: `translateY(${up ? 40 : -40}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], MS.state);

/* count (P-M18): a number rolls to its new value; the size of the change sets the time (300–600 ms) */
export function count(el, from, to) { if (!el || from == null || from === to) return; const node = [...el.childNodes].reverse().find(n => n.nodeType === 3);
  if (!node || still()) return; const ms = Math.min(600, 300 + Math.abs(to - from) * 6), t0 = performance.now(); el._c15 = t0;
  const tick = (t) => { if (el._c15 !== t0 || !node.isConnected) return; const f = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - f, 3);
    node.data = String(Math.round(from + (to - from) * e)); if (f < 1) requestAnimationFrame(tick); };
  node.data = String(from); requestAnimationFrame(tick); }

/* ---------- round 16 (DEC-030, DEC-031): the approved Luce studies and motion vocabulary, as shared helpers ---------- */
/* LS17: only the next action blinks: twice, then it stays still. Never a loop */
export const blink2 = (el) => el && !el.disabled && run(el, [{ filter: 'none' }, { filter: 'brightness(1.35)' }, { filter: 'none' }, { filter: 'brightness(1.35)' }, { filter: 'none' }], 760, { easing: 'linear' });
/* q23 light sweep: one matte band of light crosses a card, once, when you have won it */
export function sweep(el) { if (!el?.isConnected || still()) return; const b = document.createElement('i'); b.className = 'sw16'; b.setAttribute('aria-hidden', 'true'); el.appendChild(b);
  b.animate([{ transform: 'translateX(-110%) skewX(-18deg)' }, { transform: 'translateX(260%) skewX(-18deg)' }], { duration: 760, easing: EZ.mech }).finished.then(() => b.remove(), () => b.remove()); }
/* LS03: arm, then confirm. The first tap arms the key (red edge, new label), a second within 2.5 s commits, else it disarms */
export function arm(btn, ask, go) { if (!btn) return; let t = 0; const lb = btn.innerHTML;
  btn.onclick = () => { if (t) { clearTimeout(t); t = 0; btn.classList.remove('armed16'); return go(); }
    btn.classList.add('armed16'); btn.innerHTML = `<span class="lb15">${ask}</span>`; relabel(btn.firstElementChild);
    t = setTimeout(() => { t = 0; if (!btn.isConnected) return; btn.classList.remove('armed16'); btn.innerHTML = lb; relabel(btn.firstElementChild, false); }, 2500); }; }
/* q28 shape morph: the four phase signs as polygons with the same number of points, so one sign can turn into the next */
const RAY = { circle: () => 1, square: (a) => 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), diamond: (a) => 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))),
  triangle: (a) => { const v = [[0, -1], [.866, .5], [-.866, .5]]; let best = 9; for (let i = 0; i < 3; i++) { const [x1, y1] = v[i], [x2, y2] = v[(i + 1) % 3], dx = Math.cos(a), dy = Math.sin(a), ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const t = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.min(best, t); } return best; } };
export const poly = (shape, n = 36) => `polygon(${Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2, r = (RAY[shape] || RAY.circle)(a) * 50;
  return `${(50 + Math.cos(a) * r).toFixed(2)}% ${(50 + Math.sin(a) * r + (shape === 'triangle' ? 8 : 0)).toFixed(2)}%`; }).join(', ')})`;
export const morph = (el, from, to, ms = 600) => { if (!el) return; el.style.clipPath = poly(to); if (from && from !== to) run(el, [{ clipPath: poly(from) }, { clipPath: poly(to) }], ms, { easing: EZ.mech }); };
/* q25 motion trail: a travelling unit leaves at most two echoes behind it, fainter and a beat later */
export function trail(tok, kf, opt) { if (still()) return; [.38, .18].forEach((o, i) => { const e = tok.cloneNode(true); e.style.opacity = o; e.classList.add('ec16'); tok.after(e);
  e.animate(kf, { ...opt, delay: (opt.delay || 0) + (i + 1) * 45 }).finished.then(() => e.remove(), () => e.remove()); }); }
