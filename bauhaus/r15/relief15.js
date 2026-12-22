/* Map reliefs for the setup's map step (from prototypes/map-select/core.js, round 15). Read-only use of the game data (maps.js). A "relief" is a map cut from plaster: each region is its own
   extruded block (side stack + bevelled top + contact shadow), so regions can rise and settle on their own. */
import { MAPS, LANDS } from './maps.js';
export { MAPS };

export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DPR = Math.min(2, window.devicePixelRatio || 1);
export const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = { out: t => 1 - Math.pow(1 - clamp(t), 3), inOut: t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, expo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)) };

/* tones: top face and side of the plaster. Red only marks the map you are holding. */
const TONE = { plaster: ['#EEEAE0', '#C9C1AF'], red: ['#D7301F', '#9A1E12'], ink: ['#2A2927', '#121212'], sunk: ['#DDD6C7', '#CFC7B5'] };
const toneOf = (m, r, key) => key === 'region' ? [mix(m.regs[r].col, '#EEEDE8', .1), mix(m.regs[r].col, '#000000', .34)] : TONE[key];

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
let GRAIN = null;
const grain = () => { if (GRAIN) return GRAIN; const c = cv(96, 96), g = c.getContext('2d'), im = g.createImageData(96, 96);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (GRAIN = c); };

function clipHalf(poly, mx, my, nx, ny) { const out = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const fa = (a[0] - mx) * nx + (a[1] - my) * ny, fb = (b[0] - mx) * nx + (b[1] - my) * ny;
    if (fa <= 0) out.push(a); if ((fa <= 0) !== (fb <= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  return out; }

/* same projection and framing as silhouette() in bauhaus/r15/start.js, so shapes match the game exactly */
export function project(m, W, H, pad = 8, fitLand = false) {
  const lat0 = m.c.reduce((a, p) => a + p[0], 0) / m.c.length; const k = Math.cos(lat0 * Math.PI / 180); const pj = (la, lo) => [lo * k, -la];
  const pts = m.c.map(([la, lo]) => pj(la, lo)); const coast = fitLand && LANDS[m.id]?.length ? LANDS[m.id].flat().map(([lo, la]) => pj(la, lo)) : null; const fb = coast ? [...pts, ...coast] : pts; const xs = fb.map(p => p[0]), ys = fb.map(p => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const mg = Math.max(x1 - x0, y1 - y0) * (coast ? 0 : .1); x0 -= mg; x1 += mg; y0 -= mg; y1 += mg;
  const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0)); const ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
  const X = ([x, y]) => [ox + (x - x0) * s, oy + (y - y0) * s];
  return { P: pts.map(X), land: (LANDS[m.id] || []).map(pl => pl.map(([lo, la]) => X(pj(la, lo)))) };
}

/* relief(m, W, H): CSS-pixel size. draw(ctx, x, y, {h0, lift:{reg:px}, paint: reg => {a, b, t}, shadow}) */
export function relief(m, W, H, o = {}) {
  const d = DPR * (o.res || 1), maxH = Math.ceil((o.maxH || 48) * d);
  const { P, land } = project(m, W, H, o.pad ?? 8, o.fitLand);
  const landPath = new Path2D(); land.forEach(pl => { pl.forEach((q, i) => i ? landPath.lineTo(q[0], q[1]) : landPath.moveTo(q[0], q[1])); landPath.closePath(); });
  const cells = P.map((p, i) => { let poly = [[-W, -H], [2 * W, -H], [2 * W, 2 * H], [-W, 2 * H]];
    P.forEach((q, j) => { if (j !== i && (q[0] !== p[0] || q[1] !== p[1])) poly = clipHalf(poly, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0] - p[0], q[1] - p[1]); }); return poly; });
  const lb = land.flat(); const LB = [Math.max(0, Math.min(...lb.map(q => q[0]))), Math.max(0, Math.min(...lb.map(q => q[1]))), Math.min(W, Math.max(...lb.map(q => q[0]))), Math.min(H, Math.max(...lb.map(q => q[1])))];
  const regs = Object.keys(m.regs).map(r => {
    const idx = m.c.map((c, i) => c[2] === r ? i : -1).filter(i => i >= 0); const vs = idx.flatMap(i => cells[i]);
    const bx = Math.floor(Math.max(LB[0], Math.min(...vs.map(v => v[0])))) - 2, by = Math.floor(Math.max(LB[1], Math.min(...vs.map(v => v[1])))) - 2;
    const bw = Math.ceil(Math.min(LB[2], Math.max(...vs.map(v => v[0])))) + 2 - bx, bh = Math.ceil(Math.min(LB[3], Math.max(...vs.map(v => v[1])))) + 2 - by;
    const mask = cv(bw * d, bh * d), g = mask.getContext('2d'); g.scale(d, d); g.translate(-bx, -by); g.clip(landPath);
    const cp = new Path2D(); idx.forEach(i => { cells[i].forEach((v, n) => n ? cp.lineTo(v[0], v[1]) : cp.moveTo(v[0], v[1])); cp.closePath(); }); g.fillStyle = '#000'; g.fill(cp);
    const cy = idx.reduce((a, i) => a + P[i][1], 0) / idx.length, cx = idx.reduce((a, i) => a + P[i][0], 0) / idx.length;
    return { r, idx, bx, by, bw, bh, mask, cx, cy, tops: {}, sides: {}, shadow: null };
  }).sort((a, b) => a.cy - b.cy);
  const byR = Object.fromEntries(regs.map(x => [x.r, x]));
  const tint = (R, col) => { const c = cv(R.mask.width, R.mask.height), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(R.mask, 0, 0); return c; };
  const top = (R, key) => R.tops[key] ||= (() => { const [col] = toneOf(m, R.r, key); const c = tint(R, col), g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = key === 'red' ? .05 : .07; g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1;
    const b = (o.bevel ?? 1.3) * d; const rim = (dx, dy, rc) => { const t = tint(R, rc), tg = t.getContext('2d'); tg.globalCompositeOperation = 'destination-out'; tg.drawImage(R.mask, dx, dy); g.drawImage(t, 0, 0); };
    if (key === 'sunk') { rim(b, b, 'rgba(70,55,35,.38)'); rim(-b, -b, 'rgba(255,255,255,.9)'); } else { rim(b, b, key === 'red' ? 'rgba(255,190,170,.55)' : 'rgba(255,255,255,.85)'); rim(-b, -b, 'rgba(0,0,0,.2)'); }
    if (o.dots !== false) { const s = (o.dot || Math.max(2, W / 110)) * d; g.fillStyle = key === 'red' ? 'rgba(255,240,230,.75)' : key === 'region' ? 'rgba(22,22,22,.62)' : key === 'sunk' ? 'rgba(22,22,22,.22)' : 'rgba(22,22,22,.38)';
      R.idx.forEach(i => { const x = (P[i][0] - R.bx) * d, y = (P[i][1] - R.by) * d; g.fillRect(x - s / 2, y - s / 2, s, s); }); }
    return c; })();
  /* side stacks: powers of two, so any height is ~log2(h) drawImage calls (S[b] = b copies, 1 device px apart) */
  const side = (R, key) => R.sides[key] ||= (() => { const [, sc] = toneOf(m, R.r, key); const S = { 1: tint(R, sc) }; S.foot = tint(R, mix(sc, '#000000', .35));
    for (let b = 2; b <= maxH; b *= 2) { const p = S[b / 2], c = cv(p.width, p.height + b / 2), g = c.getContext('2d'); g.drawImage(p, 0, 0); g.drawImage(p, 0, b / 2); S[b] = c; } return S; })();
  const BL = 6; const shadowOf = (R) => R.shadow ||= (() => { const pd = BL * 3 * d, c = cv(R.mask.width + 2 * pd, R.mask.height + 2 * pd), g = c.getContext('2d');
    g.shadowColor = 'rgba(52,40,26,.55)'; g.shadowBlur = BL * d; g.shadowOffsetX = 1e4; g.drawImage(tint(R, '#000'), pd - 1e4, pd); return c; })();
  const bits = []; for (let b = 1; b <= maxH; b *= 2) bits.unshift(b); const bitSum = bits.reduce((a, b) => a + b, 0);

  function draw(ctx, x, y, p = {}) { const h0 = p.h0 ?? 8, lift = p.lift || {}, paint = p.paint || (() => ({ a: 'plaster' })), sh = p.shadow ?? 1, al = p.alpha || (() => 1), A0 = ctx.globalAlpha;
    ctx.save(); ctx.translate(x, y); if (p.scale && p.scale !== 1) ctx.scale(p.scale, p.scale);
    /* occlusion as a real relief seen from the south: at a screen pixel the column nearest the eye wins, i.e. the larger
       shift. So: shadows, then side layers bottom-up, tops last. Equal heights take the fast power-of-two stacks (all
       sides, then all tops: a top is never overdrawn by a neighbour's wall); differing heights step layer by layer */
    const L = regs.map(R => { const ra = A0 * al(R.r), Hc = Math.max(0, h0 + (lift[R.r] || 0)), pt = paint(R.r); return { R, ra, Hc, Hd: Math.min(bitSum, Math.round(Hc * d)), pt, S: side(R, pt.b && pt.t > .5 ? pt.b : pt.a) }; }).filter(x => x.ra > .002);
    if (sh > 0) for (const { R, ra, Hc } of L) { const s = shadowOf(R), pd = BL * 3; ctx.globalAlpha = ra * sh * clamp(.18 + Hc * .02, 0, .62); ctx.drawImage(s, R.bx - pd + Hc * .42, R.by - pd + Hc * .55, s.width / d, s.height / d); }
    for (const { R, ra, S } of L) { ctx.globalAlpha = ra; ctx.drawImage(S.foot, R.bx, R.by + 1 / d, R.bw, R.bh); }
    const topOf = ({ R, ra, Hc, pt }) => { ctx.globalAlpha = ra; ctx.drawImage(top(R, pt.a), R.bx, R.by - Hc, R.bw, R.bh);
      if (pt.b && pt.t > 0) { ctx.globalAlpha = ra * clamp(pt.t); ctx.drawImage(top(R, pt.b), R.bx, R.by - Hc, R.bw, R.bh); } };
    if (L.every(x => x.Hd === L[0]?.Hd)) { for (const { R, ra, Hd, S } of L) { ctx.globalAlpha = ra; let off = -Hd; for (const b of bits) if (Hd & b) { ctx.drawImage(S[b], R.bx, R.by + off / d, R.bw, S[b].height / d); off += b; } }
      L.forEach(topOf); }
    else { const L2 = L.slice().sort((a, b) => a.Hd - b.Hd); let lo = 0; /* layer [lo, Hd) of every region still standing, then the tops that sit at Hd */
      for (const x of L2) { if (x.Hd > lo) for (const y of L2) if (y.Hd >= x.Hd) { const n = x.Hd - lo; ctx.globalAlpha = y.ra; let off = -(lo + n); for (const b of bits) if (n & b) { ctx.drawImage(y.S[b], y.R.bx, y.R.by + off / d, y.R.bw, y.S[b].height / d); off += b; } }
        lo = Math.max(lo, x.Hd); topOf(x); } }
    ctx.globalAlpha = A0; ctx.restore(); }

  /* which region is under a point (CSS px, relief-local): inside the coast, nearest city */
  const hg = cv(1, 1).getContext('2d');
  function hit(px, py) { if (!hg.isPointInPath(landPath, px, py)) return null; let bi = 0, bd = Infinity; P.forEach((q, i) => { const dd = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (dd < bd) { bd = dd; bi = i; } }); return m.c[bi][2]; }
  return { m, W, H, land: LB, regs, byR, order: regs.map(R => R.r), draw, hit, center: (r) => [byR[r].cx, byR[r].cy] };
}

/* the "rise and settle" curve: lifts past its seat, then drops into it with a short, firm landing (no wobble) */
export function riseSettle(t, peak = 1, seat = .62) { if (t <= 0) return 0; if (t >= 1) return seat;
  if (t < .46) return peak * ease.out(t / .46); const u = (t - .46) / .54; return peak + (seat - peak) * ease.inOut(u) - .035 * Math.sin(Math.PI * clamp((u - .78) / .22)); }

/* regions rise one after another, from the middle of the map outward; returns lift per region for time since start */
export function riseOrder(R) { const cx = R.regs.reduce((a, x) => a + x.cx, 0) / R.regs.length, cy = R.regs.reduce((a, x) => a + x.cy, 0) / R.regs.length;
  return R.regs.slice().sort((a, b) => Math.hypot(a.cx - cx, a.cy - cy) - Math.hypot(b.cx - cx, b.cy - cy)).map(x => x.r); }
export function rising(R, t, o = {}) { const ord = riseOrder(R), st = o.stagger ?? .075, dur = o.dur ?? .62, H = o.h ?? 18; const lift = {}, prog = {};
  ord.forEach((r, i) => { const k = RM ? 1 : (t - i * st) / dur; lift[r] = H * riseSettle(k, 1, o.seat ?? .62); prog[r] = clamp(k * 1.6); }); return { lift, prog }; }

/* critically-damped-ish spring for continuous values; reduced motion snaps */
export class Spring { constructor(x = 0, k = 180, c = 26) { Object.assign(this, { x, v: 0, t: x, k, c }); }
  step(dt) { if (RM) { this.x = this.t; this.v = 0; return this.x; } const n = 4, h = dt / n; for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; } return this.x; }
  get rest() { return Math.abs(this.x - this.t) < 1e-3 && Math.abs(this.v) < 1e-2; } }

export function loop(fn) { let last = performance.now(), id, on = true; const f = (now) => { if (!on) return; const dt = Math.min(.05, (now - last) / 1000); last = now; fn(dt, now / 1000); id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f); return () => { on = false; cancelAnimationFrame(id); }; }

/* canvas sized to its box at device resolution; returns a ctx in CSS px */
export function fit(c) { const r = c.getBoundingClientRect(); const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (c.width !== w * DPR || c.height !== h * DPR) { c.width = w * DPR; c.height = h * DPR; } const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); return { g, w, h }; }

/* haptics: Android vibrates; iOS 18+ Safari ticks when a switch checkbox toggles inside a user gesture.
   shortcut: outside a gesture (inertia detents) iOS stays silent, upgrade to native haptics if GM2 ships as a wrapped app. */
const HS = document.createElement('label'); HS.setAttribute('aria-hidden', 'true'); HS.style.cssText = 'position:fixed;left:-200px;top:0;opacity:0;pointer-events:none'; HS.innerHTML = '<input type="checkbox" switch tabindex="-1">';
document.body.appendChild(HS);
export function tick(strong) { if (navigator.vibrate) navigator.vibrate(strong ? 14 : 6); else HS.click(); }

/* a rule chip opens into its own explanation and closes back into its slot (P-M16, DEC-162) */
let fxOpen = null;
const fxFrom = (k, p) => { const c = k.getBoundingClientRect(), b = p.getBoundingClientRect(); return `inset(${c.top - b.top}px ${b.right - c.right}px ${b.bottom - c.bottom}px ${c.left - b.left}px)`; };
const fxAnim = (p, k, open) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const f = [{ clipPath: fxFrom(k, p) }, { clipPath: 'inset(0px 0px 0px 0px)' }], t = p.firstElementChild;
  t.animate(open ? [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 1 }, { opacity: 0 }], { duration: open ? 160 : 70, delay: open ? 50 : 0, fill: open ? 'backwards' : 'forwards', easing: 'cubic-bezier(.2,0,0,1)' });
  return p.animate(open ? f : f.reverse(), { duration: open ? 220 : 160, fill: open ? 'none' : 'forwards', easing: open ? 'cubic-bezier(.2,0,0,1)' : 'cubic-bezier(.4,0,.2,1)' }); };
function fxClose() { if (!fxOpen) return; const { k, p } = fxOpen; fxOpen = null; k.closest('.su15-rail')?.classList.remove('fx-on'); k.setAttribute('aria-expanded', 'false');
  const done = () => { if (p.isConnected && p.matches(':popover-open')) p.hidePopover(); p.getAnimations({ subtree: true }).forEach(x => x.cancel()); };
  const an = p.isConnected && fxAnim(p, k, false); if (an) setTimeout(done, 170); else done(); } // a timer, not .finished: that never settles while the page is not rendering
document.addEventListener('pointerdown', e => { if (fxOpen && !fxOpen.p.contains(e.target) && !fxOpen.k.contains(e.target)) fxClose(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') fxClose(); });
document.addEventListener('click', e => { const k = e.target.closest?.('.fx-ru .fx-k'); if (!k) return;
  if (fxOpen) return fxClose();
  const p = k.nextElementSibling; if (!p || p.matches(':popover-open')) return;
  const c = k.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = Math.min(c.width, vw - 24); // exactly the chip's width: it grows upward and never covers the rule beside it
  let h = 0; // every rule of a map opens to the same size: that of its longest text (GM-88)
  for (const q of k.closest('.fx-ru').querySelectorAll('.fx-pl')) { q.style.width = w + 'px'; q.style.minHeight = ''; q.style.setProperty('--kh', c.height + 'px'); q.showPopover(); h = Math.max(h, q.offsetHeight); q.hidePopover(); }
  p.style.minHeight = h + 'px'; p.showPopover();
  p.style.left = Math.max(12, Math.min(c.left, vw - 12 - w)) + 'px'; p.style.top = Math.max(12, c.bottom - p.offsetHeight) + 'px';
  fxOpen = { k, p }; k.setAttribute('aria-expanded', 'true'); k.closest('.su15-rail')?.classList.add('fx-on'); tick(); fxAnim(p, k, true); });

/* the facts the current step already shows, shared by every concept */
const RULE_GLYPH = { city: 'M4 18V9l5-4 5 4v9zM14 18v-6h6v6', res: 'M5 18h14M7 18V8h4v10M13 18V5h4v13', nuke: 'M12 3a9 9 0 1 0 .01 0zM12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0', deck: 'M5 6h11v14H5zM8 3h11v14', order: 'M5 6h14M5 12h10M5 18h6', nodisc: 'M5 5l14 14M19 5L5 19', mine: 'M4 19l6-12 4 7 2-3 4 8z', cycle: 'M18 8a7 7 0 1 0 1 6M18 3v5h-5', step: 'M4 19h5v-5h5V9h6', plant: 'M6 19V9l4 3V9l4 3V5h4v14z', jump: 'M4 17c4-10 12-10 16 0M16 13l4 4 1-5' };
export const ruleIcon = (ic, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${RULE_GLYPH[ic] || RULE_GLYPH.order}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="square"/></svg>`;
export function facts(m, o = {}) { const rr = m.rules.length ? m.rules.map(r => `<li><button type="button" class="fx-k" aria-expanded="false">${ruleIcon(r.ic)}<span>${r.t}</span>${chev(1, 16)}</button><div class="fx-pl" popover="manual"><p>${r.d}</p><button type="button" class="fx-k">${ruleIcon(r.ic)}<span>${r.t}</span>${chev(1, 16)}</button></div></li>`).join('') : `<li class="std">${ruleIcon('order')}<span>Standard rules</span></li>`;
  return `<div class="fx15"><h2 class="fx-n">${m.name}</h2><p class="fx-c"><b>${m.c.length}</b> cities, <b>${Object.keys(m.regs).length}</b> regions</p>
    ${o.regs === false ? '' : `<ul class="fx-r">${Object.values(m.regs).map(r => `<li><i style="background:${r.col}"></i>${r.name}</li>`).join('')}</ul>`}<ul class="fx-ru">${rr}</ul></div>`; }
export const chev = (dir = 1, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${dir > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg>`;
