/* The opening: "Schaltplan" (approved 17 Dec 2026, studio prototypes/intro-art). A ruled sheet, a circuit drawn across it, the red
   square, then the name and PLAY. One tap: the red square flies to Essen inside the New game door, the map builds there at the
   pace of the previous opening, and only then do the doors step in around it. Canvas, a pure function of time; reduced motion
   shows the finished card and goes straight to the menu. */
import { D } from '../../studio/director.js';
import { GERMANY as DE } from './mapdata.js';

const HC = { paper: '#EEEDE8', ink: '#161616', red: '#D7301F', blue: '#24587F', yellow: '#F1BE00', smoke: '#E2DCCD' };
const W = 1180, H = 820, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const sp = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const bez = (x1, y1, x2, y2) => { const f = (t, a, b) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { t = (lo + hi) / 2; f(t, x1, x2) < x ? lo = t : hi = t; } return f(t, y1, y2); }; };
const MECH = bez(.7, 0, .2, 1), DRAW = bez(.16, 1, .3, 1);
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`; };
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const sqr = (g, cx, cy, s, c, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = c; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); };
const line = (g, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };

/* ---- the map, as draft15.js / start-screens fit it ---- */
const pts = DE.land.flat(), x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1]));
const mw = Math.max(...pts.map(p => p[0])) - x0, mh = Math.max(...pts.map(p => p[1])) - y0;
const ES = (DE.cities.find(c => c.name === 'Essen') || DE.cities[0]).id;
const dist = { [ES]: 0 }; { const q = [ES]; while (q.length) { const a = q.shift(); for (const [x, y] of DE.edges) { const b = x === a ? y : y === a ? x : null; if (b && dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } } } }
const memo = {};
function fit(bx, by, bw, bh) {
  const key = [bx, by, bw, bh].join(); if (memo[key]) return memo[key];
  const s = Math.min(bw / mw, bh / mh), ox = bx + (bw - mw * s) / 2, oy = by + (bh - mh * s) / 2, P = (x, y) => [ox + (x - x0) * s, oy + (y - y0) * s];
  const polys = DE.land.slice().sort((a, b) => b.length - a.length).map(pl => pl.map(([x, y]) => P(x, y)));
  const land = new Path2D(); polys.forEach(pl => { pl.forEach(([x, y], i) => i ? land.lineTo(x, y) : land.moveTo(x, y)); land.closePath(); });
  const at = Object.fromEntries(DE.cities.map(c => [c.id, P(c.x, c.y)])), d = (id) => dist[id] ?? 9;
  const edges = DE.edges.map(e => d(e[0]) <= d(e[1]) ? e : [e[1], e[0]]).map(([a, b]) => ({ a: at[a], b: at[b], d: d(a) }));
  return memo[key] = { s, P, polys, land, edges, cities: DE.cities.map(c => ({ p: at[c.id], d: d(c.id) })), src: at[ES], maxd: Math.max(...edges.map(e => e.d)), w: mw * s, h: mh * s };
}

/* stroke the first fraction p of a polyline: letters, coastlines, wires */
function trace(g, pl, p, close = false) {
  if (p <= 0) return; const n = pl.length, seg = []; let tot = 0;
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = pl[i], b = pl[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); tot += l; }
  let rem = tot * p; g.beginPath(); g.moveTo(pl[0][0], pl[0][1]);
  for (let i = 0; i < seg.length; i++) { const a = pl[i], b = pl[(i + 1) % n]; if (rem >= seg[i]) { g.lineTo(b[0], b[1]); rem -= seg[i]; } else { const f = rem / seg[i]; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); break; } }
  g.stroke();
}

/* the build of the grid out of the plant, link by link, as the current opening does; tt = seconds since the plant landed */
function buildMap(g, m, tt, o = {}) {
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
function plant(g, [x, y], s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = HC.red; g.strokeStyle = HC.ink; g.lineWidth = 1.5; g.fillRect(-6 * s, -6 * s, 12 * s, 12 * s); g.strokeRect(-6 * s, -6 * s, 12 * s, 12 * s); g.restore(); }

/* ---- type ---- */
const FONT = (w, s) => `${w} ${s}px Futura, "Futura PT", "Century Gothic", Jost, "Trebuchet MS", sans-serif`;
function type(g, str, x, y, size, o = {}) {
  const { ls = 0, w = 500, col = HC.ink, align = 'center', wipe = 1, alpha = 1 } = o; g.font = FONT(w, size); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const ch = [...str], ws = ch.map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + ls * (ch.length - 1), left = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  const cen = []; let cx = left; ch.forEach((c, i) => { cen.push([cx + ws[i] / 2, ws[i]]); cx += ws[i] + ls; });
  if (alpha > 0 && wipe > 0) { g.save(); g.globalAlpha *= alpha; g.fillStyle = col; if (wipe < 1) { g.beginPath(); g.rect(left - 6, y - size * 1.2, (tot + 12) * wipe, size * 1.6); g.clip(); } cx = left; ch.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + ls; }); g.restore(); }
  return { left, tot, cen };
}


const INK = '#141414', IVORY = '#F4F2EC', POP = bez(.3, 1.5, .5, 1);
let noise; const grain = (g) => { if (!noise) { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), d = x.createImageData(200, 200); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < .5 ? 0 : 255; d.data[i + 3] = Math.random() < .4 ? Math.random() * 20 : 0; } x.putImageData(d, 0, 0); noise = g.createPattern(c, 'repeat'); } g.fillStyle = noise; g.fillRect(0, 0, W, H); };
const fitMemo = {}; const fitT = (g, w) => fitMemo[w] ??= (g.font = FONT(800, 100), 100 * w / ([...'MASTER'].reduce((a, c) => a + g.measureText(c).width, 0) - 15));
const up = (g, s, x, base, size, p) => { if (p <= 0) return; g.save(); g.beginPath(); g.rect(x - 20, base - size * .85, W, size * 1.08); g.clip(); type(g, s, x, base + (1 - p) * size * .95, size, { ls: -size * .03, w: 800, align: 'left', col: INK }); g.restore(); };
/* title; the PLAY throw switch (DEC-160) is a DOM button laid over c.bar, see throwSwitch */
function head(g, t, c, t0) {
  const sz = fitT(g, c.mw); up(g, 'GRID', c.x, c.gb, sz, DRAW(sp(t, t0, t0 + .7))); up(g, 'MASTER', c.x, c.mb, sz, DRAW(sp(t, t0 + .2, t0 + .9)));
}

/* 2 · Schaltplan */
const T2 = { x: 39, gb: 549, mb: 657, mw: 519, bar: [47, 689, 273, 51], bc: HC.yellow, tc: INK };
const SEG = [[[246, 198], [856, 198], .5, 1.2, 4], [[484, 0], [484, 345], .6, 1.2, 4], [[856, 198], [856, 527], 1.0, 1.5, 4], [[246, 347], [987, 347], 1.1, 1.8, 4], [[987, 103], [987, 347], 1.3, 1.8, 4], [[347, 747], [1180, 747], 1.5, 2.2, 4], [[663, 540], [663, 820], 1.7, 2.3, 4],
  [[246, 198], [246, 347], 1.0, 1.3, 3], [[60, 198], [60, 347], [246, 347], .9, 1.5, 3], [[987, 103], [1180, 103], 1.7, 2.1, 3], [[484, 345], [484, 420], [320, 420], 1.2, 1.8, 3], [[856, 527], [856, 640], [1100, 640], [1100, 747], 1.9, 2.6, 3],
  [[987, 347], [1100, 347], [1100, 0], 1.8, 2.4, 3], [[663, 640], [856, 640], 2.0, 2.4, 3], [[600, 198], [600, 100], [780, 100], 1.1, 1.7, 2], [[700, 0], [700, 100], 1.3, 1.6, 2], [[1100, 140], [1180, 140], 2.3, 2.6, 2], [[60, 347], [60, 430], 1.5, 1.8, 2], [[780, 100], [780, 28], 1.6, 1.9, 2], [[1100, 450], [1180, 450], 2.2, 2.5, 2]];
const PADS = [[320, 420, 16, 1.8], [780, 28, 14, 1.9], [60, 430, 14, 1.8], [1180, 450, 14, 2.5], [1180, 140, 14, 2.6]], RINGS = [[60, 347, 13, 1.5], [1100, 347, 13, 2.3], [246, 198, 13, 1.3], [600, 198, 9, 1.6]], DOTS = [[484, 198, 10, 1.0], [987, 347, 10, 1.8], [246, 347, 24, 1.1], [663, 747, 10, 2.1], [856, 198, 10, 1.2], [987, 103, 62, 1.9], [1100, 640, 10, 2.6], [856, 640, 10, 2.4], [484, 420, 9, 1.7], [1100, 747, 9, 2.6], [780, 100, 9, 1.7]];
function card2(g, t, red) {
  /* the sheet itself is ruled: a fine grid draws in first, the circuit is drawn on it */
  g.strokeStyle = 'rgba(22,22,22,.09)'; g.lineWidth = 1; for (let i = 1; i < 20; i++) { trace(g, [[i * 59, 0], [i * 59, H]], DRAW(sp(t, i * .025, .9 + i * .025))); } for (let j = 1; j < 14; j++) trace(g, [[0, j * 59], [W, j * 59]], DRAW(sp(t, j * .03, .9 + j * .03)));
  const y = MECH(sp(t, .1, .7)); rect(g, 0, 0, 246 * y, 198 * y, HC.yellow);
  const arc = MECH(sp(t, 1.4, 2.3)); if (arc > 0) { g.fillStyle = '#1B3FA0'; g.beginPath(); g.arc(1250, 900, 340 * arc, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineJoin = 'miter'; for (const sg of SEG) { const [s, e, w] = sg.slice(-3), pts = sg.slice(0, -3); g.lineWidth = w; trace(g, pts, DRAW(sp(t, s, e))); }
  const dot = (x, yy, r, s) => { const p = POP(sp(t, s, s + .4)); if (p > 0) { g.fillStyle = INK; g.beginPath(); g.arc(x, yy, r * p, 0, 7); g.fill(); } };
  DOTS.forEach(d => dot(...d)); RINGS.forEach(([x, yy, r, s]) => { const p = POP(sp(t, s, s + .4)); if (p > 0) { g.fillStyle = HC.paper; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.arc(x, yy, r * p, 0, 7); g.fill(); g.stroke(); } });
  PADS.forEach(([x, yy, r, s]) => { const p = POP(sp(t, s, s + .4)); if (p > 0) rect(g, x - r * p / 2, yy - r * p / 2, r * p, r * p, INK); });
  const pulse = (pts, t0, speed, len, lw) => { if (t < t0) return; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1], hd = ((t - t0) * speed) % (tot + len), a = Math.max(0, hd - len), b = Math.min(tot, hd); if (b <= a) return;
    const at = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; };
    g.strokeStyle = HC.red; g.lineWidth = lw; g.beginPath(); const p0 = at(a); g.moveTo(p0[0], p0[1]); for (let i = 1; i < L.length - 1; i++) if (L[i] > a && L[i] < b) g.lineTo(pts[i][0], pts[i][1]); const p1 = at(b); g.lineTo(p1[0], p1[1]); g.stroke(); };
  pulse([[246, 347], [987, 347]], 2.5, 380, 130, 6); pulse([[347, 747], [1180, 747]], 2.9, 420, 120, 6); pulse([[484, 0], [484, 345], [484, 420], [320, 420]], 2.7, 260, 90, 5); pulse([[1100, 0], [1100, 347], [987, 347]], 3.1, 300, 90, 5);
  const r = POP(sp(t, 1.9, 2.5)); if (red && r > 0) { g.save(); g.translate(735, 415); g.scale(r, r); rect(g, -125, -125, 250, 250, HC.red); g.restore(); }
  head(g, t, T2, 2.2);
}

const flyRed = (g, tt, [x, y, w, h], poly, to) => {
  const s = MECH(sp(tt, 0, .45)), q = MECH(sp(tt, .4, .9)), cx = x + w / 2, cy = y + h / 2, px = lerp(cx, to[0], q), py = lerp(cy, to[1], q); g.fillStyle = HC.red;
  if (poly) { const f = lerp(1, FLY / Math.max(w, h), s); g.beginPath(); poly.forEach(([a, b], i) => { const X = px + (a - cx) * f, Y = py + (b - cy) * f; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); }
  else { const ww = lerp(w, FLY, s), hh = lerp(h, FLY, s); g.fillRect(px - ww / 2, py - hh / 2, ww, hh); }
};

/* DEC-193: the slab scrubs the square's flight. s is the slab's travel 0..1: the sheet fades, the square shrinks and slides to the door's Essen, a hairline marks the landing; let go early and it all runs back */
const scrubRed = (g, s, [dx, dy]) => { const z = MECH(sp(s, 0, .6)), q = MECH(sp(s, .35, 1)), a = sp(s, 0, .08) * (1 - sp(s, .9, 1)), sz = lerp(BOX[2], FLY, z);
  if (a > 0) { g.strokeStyle = `rgba(22,22,22,${a})`; g.lineWidth = 1.5; g.strokeRect(dx - 9, dy - 9, 18, 18); }
  g.fillStyle = HC.red; g.fillRect(lerp(BOX[0] + BOX[2] / 2, dx, q) - sz / 2, lerp(BOX[1] + BOX[3] / 2, dy, q) - sz / 2, sz, sz); };

/* DEC-160: PLAY is a throw switch. A paper slab on the yellow bar: it lags the finger, meets a detent a third of the way, slams into the end stop
   (the bar fills ink, the game opens 160 ms later) and falls back if let go early. A tap nudges it; Enter or Space throws it. */
function throwSwitch(host, onPlay, onMove) {
  const [bx, by, bw, bh] = T2.bar, SW = 132, b = document.createElement('button'); b.setAttribute('aria-label', 'Play'); b.className = 'd17-sw';
  b.style.cssText = `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;padding:0;border:0;border-radius:0;background:${HC.yellow};touch-action:none;cursor:grab;overflow:visible;transform-origin:0 0;pointer-events:none;clip-path:inset(0 100% 0 0)`;
  b.innerHTML = `<i style="position:absolute;left:0;top:0;bottom:0;width:0;background:${INK}"></i><svg viewBox="0 0 28 28" width="22" height="22" style="position:absolute;right:14px;top:50%;margin-top:-11px" aria-hidden="true"><path d="M3 4l11 10L3 24M14 4l11 10-11 10" fill="none" stroke="${INK}" stroke-width="3"/></svg><span style="position:absolute;left:4px;top:4px;bottom:4px;width:${SW}px;background:${HC.paper};color:${INK};display:flex;align-items:center;justify-content:center;letter-spacing:.04em;box-shadow:0 5px 0 -1px ${INK},0 9px 12px -6px rgba(0,0,0,.55);will-change:transform">PLAY</span>`;
  host.appendChild(b); const fill = b.children[0], slab = b.children[2], trav = bw - SW - 8; slab.style.font = FONT(800, bh * .6);
  let sx = 0, sv = 0, tg = 0, drag = false, ox = 0, past = false, thrown = false, raf = 0, last = 0, mx = 0, k = 1;
  const paint = () => { slab.style.transform = `translateX(${sx * trav}px)`; fill.style.width = (sx * trav + SW + 4) + 'px'; onMove && onMove(sx); };
  const step = (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now;
    for (let n = Math.ceil(dt * 240), h = dt / n; n--;) { sv += (-230 * (sx - tg) - 24 * sv) * h; sx += sv * h;
      if (sx > 1) { sx = 1; if (sv > 1.2 && !thrown) { thrown = true; setTimeout(onPlay, 160); } sv = -sv * .28; } if (sx < 0) { sx = 0; sv = -sv * .28; } }
    paint(); raf = Math.abs(sv) > .002 || Math.abs(sx - tg) > .0008 ? requestAnimationFrame(step) : 0; };
  const run = () => { if (D.reduced) { sx = tg; sv = 0; paint(); if (tg === 1 && !thrown) { thrown = true; onPlay(); } } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const aim = (e) => { const r = b.getBoundingClientRect(), p = clamp((e.clientX - r.left - ox) / (trav * r.width / bw), 0, 1.15); if (!past && p > .42) past = true; tg = past ? p : Math.min(p, .33); };
  b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (thrown) return; drag = true; b.setPointerCapture(e.pointerId); const r = slab.getBoundingClientRect(); ox = clamp(e.clientX - r.left, 10, r.width - 10); past = false; aim(e); run(); });
  b.addEventListener('pointermove', (e) => { if (drag) { aim(e); run(); } });
  const lift = () => { if (!drag) return; drag = false; tg = sx > .96 ? 1 : 0; run(); };
  b.addEventListener('pointerup', lift); b.addEventListener('pointercancel', lift);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!thrown && e.detail === 0) { past = true; tg = 1.1; run(); } });
  return { el: b, nudge() { if (!thrown && !drag) { tg = .3; run(); setTimeout(() => { if (!drag && !thrown) { tg = 0; run(); } }, 260); } },
    show(t) { const p = DRAW(sp(t, 2.85, 3.35)); b.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`; b.style.pointerEvents = p >= 1 ? '' : 'none'; }, fade(a) { b.style.opacity = a; b.style.pointerEvents = 'none'; } };
}

const card = card2;
const CUT = 4.4, FLY = 13.5, BOX = [610, 290, 250, 250], STEP = .27, BT = .9, BTS = .3; // BTS: the map starts sooner when the pull already flew the square to the door
const SPAN = (1 + fit(0, 0, 10, 10).maxd) * STEP + .3; // s: the doors wait for the last city (BT or BTS + SPAN + .1, see morphIntro)

export function mountIntro(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster d17'; el.style.cssText = 'position:absolute;inset:0;background:var(--paper);cursor:pointer;overflow:hidden';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; el.appendChild(cv); root.appendChild(el);
  const g = cv.getContext('2d'), st = { el, live: true, done: false, t0: performance.now(), hand: null };
  /* DEC-193: o.probe() measures where the New game door's map will stand; asked each time the slab is first touched, so a turned iPad is measured afresh */
  const probeDoor = () => { if (D.reduced || o.still || !o.probe || st.hand) return; const a = o.probe(), r0 = root.getBoundingClientRect(), k = r0.width / W;
    if (a?.width && k) { st.door = fit((a.left - r0.left) / k, (a.top - r0.top) / k, a.width / k, a.height / k); st.finish(); } };
  const sw = throwSwitch(el, () => o.onPlay?.(), (s) => { st.s = s; if (s > .002) { if (!st.eng) { st.eng = true; probeDoor(); } } else st.eng = false; }); /* a DOM layer over the canvas, in the 1180 × 820 frame */
  const frame = () => { const k = root.getBoundingClientRect().width / W || 1; sw.el.style.transform = `scale(${k})`; sw.el.style.left = T2.bar[0] * k + 'px'; sw.el.style.top = T2.bar[1] * k + 'px'; };
  const quiet = D.reduced || o.still; let raf;
  const size = () => { frame(); const w = Math.min(2400, Math.round(root.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2))) || W; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); } };
  const layer = (t, a, red = !st.hand) => { g.save(); g.globalAlpha = a; rect(g, 0, 0, W, H, HC.paper); card(g, t, red); grain(g); g.restore(); };
  const tick = (now) => { if (!st.live) return; size(); g.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); g.clearRect(0, 0, W, H);
    if (!st.hand) { const t = quiet ? CUT : (now - st.t0) / 1000; st.done = t >= CUT; if (st.door && st.done) { const sv = st.s || 0; layer(t, 1 - MECH(sp(sv, .05, .85)), false); scrubRed(g, sv, st.door.src); } else layer(t, 1); sw.show(t); }
    else { const tt = (now - st.hand.t0) / 1000, DO = st.hand.door, pre = st.hand.pre, bt = pre ? BTS : BT; if (tt > .45) el.style.background = 'none';
      layer(CUT + tt, pre ? 0 : 1 - MECH(sp(tt, 0, .45))); sw.fade(1 - MECH(sp(tt, 0, .45)));
      if (tt < bt) { if (pre) { g.fillStyle = HC.red; g.fillRect(DO.src[0] - FLY / 2, DO.src[1] - FLY / 2, FLY, FLY); } else flyRed(g, tt, BOX, null, DO.src); } else { const b = tt - bt; buildMap(g, DO, b, { step: STEP, src: false, lw: 1.8, cs: 9, cityEnd: HC.red });
        const k = lerp(FLY, 9, sp(b, SPAN, SPAN + .4)), [sx, sy] = DO.src; g.fillStyle = HC.red; g.fillRect(sx - k / 2, sy - k / 2, k, k); g.strokeStyle = `rgba(22,22,22,${1 - sp(b, SPAN, SPAN + .4)})`; g.lineWidth = 1.5; g.strokeRect(sx - k / 2, sy - k / 2, k, k); } }
    raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
  st.finish = () => { if (!st.done) { st.t0 = performance.now() - CUT * 1000; st.done = true; } };
  st.destroy = () => { st.live = false; cancelAnimationFrame(raf); el.remove(); };
  el.onclick = () => st.done ? sw.nudge() : st.finish();
  return st;
}

/* opening → menu: the menu is mounted at once but waits; its New game door is measured so the plant lands on the door's own Essen */
export async function morphIntro(root, poster, makeMenu) {
  if (D.reduced) { const m = makeMenu(0); poster.destroy(); return m; }
  const DEL = (poster.door ? BTS : BT) + SPAN + .1, menu = makeMenu(DEL * 1000), door = menu.el.querySelector('.m20-new'), pic = door.querySelector('svg g'), land = pic.querySelector('path');
  door.getAnimations().forEach(a => a.cancel());
  const r0 = root.getBoundingClientRect(), a = land.getBoundingClientRect(), k = r0.width / W;
  if (!a.width) { poster.destroy(); return menu; }
  pic.style.opacity = 0; poster.el.style.pointerEvents = 'none'; poster.el.style.zIndex = 5; menu.el.style.zIndex = 1;
  /* the door holds its place (the map already stands on it): it fades up and takes the knock; the other doors rise as in the game */
  door.animate([{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'translateY(-3px)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 500, delay: DEL * 1000 + 150, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'backwards' });
  poster.hand = { t0: performance.now(), pre: !!poster.door, door: fit((a.left - r0.left) / k, (a.top - r0.top) / k, a.width / k, a.height / k) };
  await new Promise(r => setTimeout(r, (DEL + .75) * 1000));
  pic.style.opacity = ''; poster.destroy(); return menu;
}
