/* Shared craft for the intro studio: palette, easing, the Germany map exactly as the game's start screen draws it, and the
   Quadrat home screen (DEC-175) every concept lands on. Everything is a pure function of time, so scrubbing is exact. */
import { GERMANY as DE } from '../../bauhaus/r15/mapdata.js';

export const HC = { paper: '#EEEDE8', ink: '#161616', red: '#D7301F', blue: '#24587F', yellow: '#F1BE00', smoke: '#E2DCCD' };
export const W = 1180, H = 820, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const sp = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
export const bez = (x1, y1, x2, y2) => { const f = (t, a, b) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { t = (lo + hi) / 2; f(t, x1, x2) < x ? lo = t : hi = t; } return f(t, y1, y2); }; };
export const MECH = bez(.7, 0, .2, 1), DRAW = bez(.16, 1, .3, 1), IO = bez(.65, 0, .35, 1), OUT = bez(0, 0, .58, 1);
/* keyframed value with smooth interpolation: kf(t, [[t0, v0], [t1, v1], ...]) */
export const kf = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const p = sp(t, k[i - 1][0], k[i][0]); return lerp(k[i - 1][1], k[i][1], p * p * (3 - 2 * p)); } return k[k.length - 1][1]; };
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, p) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`; };
export const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const sqr = (g, cx, cy, s, c, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = c; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); };
export const line = (g, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
/* rounded rectangle by half-size so a circle (r = half) and a square (r = 0) are one shape */
export const rr = (g, cx, cy, hw, hh, r) => { r = Math.min(r, hw, hh); g.beginPath(); g.moveTo(cx - hw + r, cy - hh); g.arcTo(cx + hw, cy - hh, cx + hw, cy + hh, r); g.arcTo(cx + hw, cy + hh, cx - hw, cy + hh, r); g.arcTo(cx - hw, cy + hh, cx - hw, cy - hh, r); g.arcTo(cx - hw, cy - hh, cx + hw, cy - hh, r); g.closePath(); };

/* ---- the map, as draft15.js / start-screens fit it ---- */
const pts = DE.land.flat(), x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1]));
const mw = Math.max(...pts.map(p => p[0])) - x0, mh = Math.max(...pts.map(p => p[1])) - y0;
const ES = (DE.cities.find(c => c.name === 'Essen') || DE.cities[0]).id;
const dist = { [ES]: 0 }; { const q = [ES]; while (q.length) { const a = q.shift(); for (const [x, y] of DE.edges) { const b = x === a ? y : y === a ? x : null; if (b && dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } } } }
const memo = {};
export function fit(bx, by, bw, bh) {
  const key = [bx, by, bw, bh].join(); if (memo[key]) return memo[key];
  const s = Math.min(bw / mw, bh / mh), ox = bx + (bw - mw * s) / 2, oy = by + (bh - mh * s) / 2, P = (x, y) => [ox + (x - x0) * s, oy + (y - y0) * s];
  const polys = DE.land.slice().sort((a, b) => b.length - a.length).map(pl => pl.map(([x, y]) => P(x, y)));
  const land = new Path2D(); polys.forEach(pl => { pl.forEach(([x, y], i) => i ? land.lineTo(x, y) : land.moveTo(x, y)); land.closePath(); });
  const at = Object.fromEntries(DE.cities.map(c => [c.id, P(c.x, c.y)])), d = (id) => dist[id] ?? 9;
  const edges = DE.edges.map(e => d(e[0]) <= d(e[1]) ? e : [e[1], e[0]]).map(([a, b]) => ({ a: at[a], b: at[b], d: d(a) }));
  return memo[key] = { s, P, polys, land, edges, cities: DE.cities.map(c => ({ p: at[c.id], d: d(c.id) })), src: at[ES], maxd: Math.max(...edges.map(e => e.d)), w: mw * s, h: mh * s };
}
export const HOME = fit(425, 252, 330, 330);

/* stroke the first fraction p of a polyline: letters, coastlines, wires */
export function trace(g, pl, p, close = false) {
  if (p <= 0) return; const n = pl.length, seg = []; let tot = 0;
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = pl[i], b = pl[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); tot += l; }
  let rem = tot * p; g.beginPath(); g.moveTo(pl[0][0], pl[0][1]);
  for (let i = 0; i < seg.length; i++) { const a = pl[i], b = pl[(i + 1) % n]; if (rem >= seg[i]) { g.lineTo(b[0], b[1]); rem -= seg[i]; } else { const f = rem / seg[i]; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); break; } }
  g.stroke();
}

/* the build of the grid out of the plant, link by link, as the current opening does; tt = seconds since the plant landed */
export function buildMap(g, m, tt, o = {}) {
  const step = o.step ?? .27, lw = o.lw ?? 1.3, cs = o.cs ?? 8, q = step / .27, S = (1 + m.maxd) * step + .3, [sx, sy] = m.src, ease = bez(.4, 0, .2, 1), pop = bez(0, 0, .58, 1);
  const f = ease(sp(tt, .35 * q, S - .15 * q));
  if (f > 0) { g.save(); g.beginPath(); g.arc(sx, sy, f * 760, 0, TAU); g.clip(); g.fillStyle = HC.paper; g.fill(m.land); g.restore(); }
  const op = sp(tt, .45 * q, S - .25 * q), fade = 1 - sp(tt, S + .2 * q, S + .6 * q);
  if (op > 0 && fade > 0) { g.save(); g.globalAlpha = fade; g.strokeStyle = HC.ink; g.lineWidth = lw; m.polys.forEach(pl => trace(g, pl, op, true)); g.restore(); }
  g.strokeStyle = HC.ink; g.lineWidth = 1.3;
  for (const e of m.edges) { const p = clamp((tt - e.d * step) / step); if (p > 0) line(g, e.a, [lerp(e.a[0], e.b[0], p), lerp(e.a[1], e.b[1], p)], HC.ink, lw); }
  for (const e of m.edges) { const u = (tt - e.d * step) / (step * 1.45); if (u > 0 && u < 1) { const a = clamp(-.45 + 1.45 * u), b = clamp(1.45 * u); if (b > a) line(g, [lerp(e.a[0], e.b[0], a), lerp(e.a[1], e.b[1], a)], [lerp(e.a[0], e.b[0], b), lerp(e.a[1], e.b[1], b)], HC.red, lw * 2.3); } }
  for (const c of m.cities) { if (c.d > 8) continue; const u = (tt - (c.d * step - .06 * q)) / (.52 * q); if (u <= 0) continue; const p = pop(clamp(u)); let a = 1, s, col;
    if (p < .3) { const k = p / .3; a = k; s = .4 + 1.1 * k; col = HC.red; } else { const k = (p - .3) / .7; s = 1.5 - .5 * k; col = mix(HC.red, o.cityEnd || HC.ink, k); }
    g.globalAlpha = a; sqr(g, c.p[0], c.p[1], cs * s, col); g.globalAlpha = 1; }
  if (o.src !== false) plant(g, m.src, 1);
}
export function plant(g, [x, y], s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = HC.red; g.strokeStyle = HC.ink; g.lineWidth = 1.5; g.fillRect(-6 * s, -6 * s, 12 * s, 12 * s); g.strokeRect(-6 * s, -6 * s, 12 * s, 12 * s); g.restore(); }

/* ---- type ---- */
export const FONT = (w, s) => `${w} ${s}px Futura, "Futura PT", "Century Gothic", Jost, "Trebuchet MS", sans-serif`;
export function type(g, str, x, y, size, o = {}) {
  const { ls = 0, w = 500, col = HC.ink, align = 'center', wipe = 1, alpha = 1 } = o; g.font = FONT(w, size); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const ch = [...str], ws = ch.map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + ls * (ch.length - 1), left = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  const cen = []; let cx = left; ch.forEach((c, i) => { cen.push([cx + ws[i] / 2, ws[i]]); cx += ws[i] + ls; });
  if (alpha > 0 && wipe > 0) { g.save(); g.globalAlpha *= alpha; g.fillStyle = col; if (wipe < 1) { g.beginPath(); g.rect(left - 6, y - size * 1.2, (tot + 12) * wipe, size * 1.6); g.clip(); } cx = left; ch.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + ls; }); g.restore(); }
  return { left, tot, cen };
}

/* ---- the Quadrat home screen (DEC-175): yellow in red in blue, the map on the yellow, the name in the blue band ---- */
export const SQ = [['yellow', 374, 210, 432], ['red', 302, 138, 576], ['blue', 230, 30, 720]];
export function squares(g, tt, o = {}) {
  const { start = .05, gap = .17, dur = .62, order = [0, 1, 2] } = o;
  for (let k = 2; k >= 0; k--) { const [c, x, y, a] = SQ[k], d = start + gap * order[k], p = MECH(sp(tt, d, d + dur)); if (p > 0) rect(g, x + a / 2 * (1 - p), y + a / 2 * (1 - p), a * p, a * p, HC[c]); }
}
export const title = (g, wipe = 1) => type(g, 'GRID MASTER', 590, 109, 52, { ls: 22, col: HC.paper, wipe });
export function hint(g, a, t = 0) { if (a <= 0) return; g.save(); g.globalAlpha = a * (.7 + .3 * Math.cos(t * 2.6)); type(g, 'START', 590, 800, 24, { ls: 14, w: 700 }); g.fillStyle = HC.ink; g.fillRect(430, 791, 62, 2); g.fillRect(688, 791, 62, 2); g.restore(); }
/* tt = seconds since the concept's hand-over. o: squares/title false when the concept already holds them; order of the three squares; red(g, tt) draws the plant before it lands */
export function reveal(g, tt, o = {}) {
  if (o.squares !== false) squares(g, tt, { order: o.order });
  const bt = o.mapAt ?? .9, step = Math.min(.07, .8 / (HOME.maxd + 1));
  if (tt >= bt) { buildMap(g, HOME, tt - bt, { step, src: false }); const k = o.red ? 1 : MECH(sp(tt, bt - .15, bt + .1)); plant(g, HOME.src, k); }
  else if (o.red) o.red(g, tt);
  if (o.title !== false) { const a = o.titleAt ?? 1.0; title(g, MECH(sp(tt, a, a + .6))); }
  hint(g, sp(tt, 1.75, 2.05), tt);
}
