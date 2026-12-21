/* GM2 Bauhaus round 6 — start screen, game setup and map picker.
   Review 5: "Braver, but following game logic": a pulse at a starting city, then the grid builds out across the whole
   network, slowly at first and faster and faster, lighting every city it reaches. Setup adds difficulty and the
   choice of Classic or Founders' Era (companies and their abilities only in Founders' Era). Picker: smooth map
   shapes (Voronoi regions inside a soft outline, not pixels) and rules as icons, title only, description on tap. */
import { keepInside } from './geo11.js';
import { DE } from '../../studio/state.js';
import { D } from '../../studio/director.js';
import { diagramLayout, octilinear } from '../world.js';
import { PAL, CO_BH, coMark, MODE } from './tokens.js';
import { MAPS, LANDS } from './maps.js';
import { abilityIc, TAG } from './screen.js';
import { mountMenu, panel, readStats } from './home.js';
import { PROMOS, RULES_N } from '../../engine/engine.js';
import { SCEN, scenOf } from './scen18.js';
import { TUTORIAL } from './tutorial.js';
import { promoCard } from './promo15.js';
import { mountPrint, morphPrint } from './print.js';
import { mountDraft, morphDraft } from './draft15.js';
import { mountIntro, morphIntro } from './intro17.js';
import { MAP_ID } from './mapdata.js';
import { mount as mountRail } from './rail15.js';
const HOME = { seen: false };

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const MECH = 'cubic-bezier(.7,0,.2,1)';
const A = (el, kf, ms, o = {}) => el.animate(kf, { duration: D.reduced ? 1 : ms, easing: MECH, fill: 'both', ...o, delay: D.reduced ? 0 : (o.delay || 0) }).finished;
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const LEVELS = [['normal', 'Normal'], ['hard', 'Hard'], ['expert', 'Expert']];

/* ---------- the logo: a G drawn as one route through all nine cities of a 3×3 grid, starting at a power plant ---------- */
const G_ROUTE = [[2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [1, 1]];
export function logoMark(size = 120, o = {}) { const p = (q) => 20 + q * 40; const d = 'M' + G_ROUTE.map(([x, y]) => `${p(x)} ${p(y)}`).join(' L');
  return `<svg class="gm-logo" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="Grid Master">
    <path class="gl-r" d="${d}" fill="none" stroke="${o.line || PAL.ink}" stroke-width="9" stroke-linejoin="miter" stroke-linecap="square" pathLength="1"/>
    ${G_ROUTE.slice(1, -1).map(([x, y], i) => `<rect class="gl-n" style="--i:${i}" x="${p(x) - 8}" y="${p(y) - 8}" width="16" height="16" fill="${o.node || PAL.ink}"/>`).join('')}
    <rect class="gl-e" x="${p(1) - 13}" y="${p(1) - 13}" width="26" height="26" fill="${PAL.red}"/>
    <circle class="gl-s" cx="${p(2)}" cy="${p(0)}" r="14" fill="${PAL.yellow}" stroke="${o.line || PAL.ink}" stroke-width="4"/></svg>`; }
export const wordmark = () => `<span class="gm-word"><b>Grid</b><b>Master</b></span>`;

/* ---------- map silhouette (round 7): the real coastline from the map's data, each city's Voronoi cell clipped to it,
   white lines between regions. The regions in play for the chosen number of players are lit in their colours; the rest
   of the land stays grey. ---------- */
let SIL = 0;
function clip(poly, M, Dv, lab) { const out = []; const f = (p) => (p.x - M[0]) * Dv[0] + (p.y - M[1]) * Dv[1];
  for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length]; const fa = f(a), fb = f(b);
    if (fa <= 0) out.push({ x: a.x, y: a.y, l: a.l });
    if ((fa <= 0) !== (fb <= 0)) { const t = fa / (fa - fb); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, l: fa <= 0 ? lab : a.l }); } }
  return out; }
const IN_PLAY = { 2: 3, 3: 3, 4: 4, 5: 5, 6: 5 };
/* regions in play: as many as the player count asks for, next to each other, grown from the region nearest the middle */
export function regionsFor(m, players) { const keys = Object.keys(m.regs); const n = Math.min(keys.length, IN_PLAY[players] || 4);
  const cen = Object.fromEntries(keys.map(k => { const cs = m.c.filter(c => c[2] === k); return [k, [cs.reduce((a, c) => a + c[1], 0) / cs.length, cs.reduce((a, c) => a + c[0], 0) / cs.length]]; }));
  const mid = [m.c.reduce((a, c) => a + c[1], 0) / m.c.length, m.c.reduce((a, c) => a + c[0], 0) / m.c.length]; const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const out = [keys.slice().sort((x, y) => d(cen[x], mid) - d(cen[y], mid))[0]];
  while (out.length < n) { const nx = keys.filter(k => !out.includes(k)).sort((x, y) => Math.min(...out.map(o => d(cen[x], cen[o]))) - Math.min(...out.map(o => d(cen[y], cen[o]))))[0]; out.push(nx); }
  return new Set(out); }
export function silhouette(m, w = 520, hgt = 420, o = {}) { const id = 'sl' + (++SIL);
  const lat0 = m.c.reduce((a, p) => a + p[0], 0) / m.c.length; const k = Math.cos(lat0 * Math.PI / 180); const pj = (la, lo) => [lo * k, -la];
  const pts = m.c.map(([la, lo]) => pj(la, lo)); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const mg = Math.max(x1 - x0, y1 - y0) * .1; x0 -= mg; x1 += mg; y0 -= mg; y1 += mg; const pad = o.pad ?? 20;
  const s = Math.min((w - 2 * pad) / Math.max(.01, x1 - x0), (hgt - 2 * pad) / Math.max(.01, y1 - y0));
  const ox = (w - (x1 - x0) * s) / 2, oy = (hgt - (y1 - y0) * s) / 2; const X = ([x, y]) => [ox + (x - x0) * s, oy + (y - y0) * s]; const P = pts.map(X);
  const land = (LANDS[m.id] || []).map(pl => pl.map(([lo, la]) => X(pj(la, lo)))); const landD = land.map(pl => 'M' + pl.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z').join('');
  /* round 11: no city floats outside its country; cross-border cities are drawn just inside the border */
  if (land.length) for (let i = 0; i < P.length; i++) P[i] = keepInside(P[i], land, Math.max(4, (o.size || 9) * .9));
  const play = o.play || null; const reg = m.c.map(c => c[2]); const on = (q) => !play || play.has(q);
  const regCol = (q) => on(q) ? mix(m.regs[q]?.col || '#aaaaaa', '#EEEDE8', o.pale ?? .12) : (o.off || '#D3CEC2');
  /* setup step 5: o.sink draws the seam between two regions out of play as a grey hairline */
  const sink = play && o.sink; let cells = '', lines = '', offL = ''; /* q32: on step 5 the seam between two sunk regions is a flat hairline in their own grey, not a white ridge */
  P.forEach((p, i) => { let poly = [{ x: -10, y: -10, l: -1 }, { x: w + 10, y: -10, l: -1 }, { x: w + 10, y: hgt + 10, l: -1 }, { x: -10, y: hgt + 10, l: -1 }];
    P.forEach((q, j) => { if (j === i) return; poly = clip(poly, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [q[0] - p[0], q[1] - p[1]], j); });
    if (poly.length < 3) return; const cell = `<path${o.tap ? ` data-reg="${reg[i]}"` : ''} d="M${poly.map(v => `${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join('L')}Z" fill="${regCol(reg[i])}" stroke="${regCol(reg[i])}" stroke-width="1"/>`; cells += cell;
    poly.forEach((v, n) => { const j = v.l; if (j > i && reg[j] !== reg[i]) { const b = poly[(n + 1) % poly.length], sg = `M${v.x.toFixed(1)} ${v.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`; if (sink && !on(reg[i]) && !on(reg[j])) offL += sg; else lines += sg; } }); });
  const sz = o.size || 9; const col = o.col || PAL.ink;
  const nOn = play ? play.size : Object.keys(m.regs).length;
  /* round 11: the network. Each city links to its nearest neighbours; distances along the network from the most central
     city drive the light-up (netLight): ignition at that city, a front running outward, then pulses rolling out for ever. */
  let net = '', netAttr = '';
  if (o.net) { const E2 = new Map(); const nn = P.map((p, i) => P.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]));
    const med = nn.map(x => x[0][1]).sort((a, b) => a - b)[Math.floor(nn.length / 2)];
    nn.forEach((l, i) => l.slice(0, 3).forEach(([j, d], k) => { if (k && d > med * 2.4) return; const key = i < j ? i + '-' + j : j + '-' + i; if (!E2.has(key)) E2.set(key, [Math.min(i, j), Math.max(i, j), d]); }));
    const adj = P.map(() => []); for (const [a, b, d] of E2.values()) { adj[a].push([b, d]); adj[b].push([a, d]); }
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length; const src = P.map((p, i) => [i, Math.hypot(p[0] - cx, p[1] - cy)]).sort((a, b) => a[1] - b[1])[0][0];
    const dist = P.map(() => Infinity); dist[src] = 0; const done = new Set(); for (let g = 0; g < P.length; g++) { let u = -1; dist.forEach((d, i) => { if (!done.has(i) && (u < 0 || d < dist[u])) u = i; }); if (u < 0 || dist[u] === Infinity) break; done.add(u); for (const [v, d] of adj[u]) dist[v] = Math.min(dist[v], dist[u] + d); }
    const fin = dist.map(d => Number.isFinite(d) ? d : Math.max(...dist.filter(Number.isFinite)) + 20); const mx = Math.max(...fin);
    net = `<g class="sn">${[...E2.values()].map(([a, b]) => `<g data-d0="${fin[a].toFixed(0)}" data-d1="${fin[b].toFixed(0)}"><line class="sn-b" x1="${P[a][0].toFixed(1)}" y1="${P[a][1].toFixed(1)}" x2="${P[b][0].toFixed(1)}" y2="${P[b][1].toFixed(1)}"/><line class="sn-p" x1="${P[a][0].toFixed(1)}" y1="${P[a][1].toFixed(1)}" x2="${P[b][0].toFixed(1)}" y2="${P[b][1].toFixed(1)}"/></g>`).join('')}</g>`;
    netAttr = ` data-net="1" data-max="${mx.toFixed(0)}" data-src="${P[src][0].toFixed(1)},${P[src][1].toFixed(1)}"`; P.forEach((p, i) => { p.d = fin[i]; }); }
  return `<svg viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}"${netAttr} role="img" aria-label="${m.name}, ${m.c.length} cities, ${nOn} of ${Object.keys(m.regs).length} regions in play">
    <defs><clipPath id="${id}"><path d="${landD}"/></clipPath></defs>
    <g clip-path="url(#${id})">${cells}<path d="${lines}" stroke="#fff" stroke-width="${o.border ?? 2}" fill="none"/>${offL ? `<path d="${offL}" stroke="${mix(o.off || '#D3CEC2', '#000000', .14)}" stroke-width="1" fill="none"/>` : ''}</g>
    <path d="${landD}" fill="none" stroke="${col}" stroke-width="${o.stroke ?? 2}" stroke-linejoin="round"/>${net}
    ${o.cities === false ? '' : P.map(([x0, y0], i) => { const lit = on(reg[i]); const z = lit ? sz : sz * .6; const x = x0, y = y0; return `<rect${o.net ? ` class="sn-c" data-d="${P[i].d.toFixed(0)}"` : ''}${o.tap ? ` data-reg="${reg[i]}"` : ''} x="${(x - z / 2).toFixed(1)}" y="${(y - z / 2).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" fill="${lit ? col : '#8C887E'}"/>`; }).join('')}${o.net ? '<circle class="sn-s" r="0"/>' : ''}</svg>`;
}
/* round 11: "each map lights up its entire network from a starting city, oscillating outward from that city, as in the original
   Grid Master". Ignition at the source (0.8 s), a front running out along the network (2.4 s), then pulses roll outward for ever. */
export function netLight(sv) { if (sv._nl) return; sv._nl = true; const mx = +sv.dataset.max || 1; const [sx, sy] = sv.dataset.src.split(',').map(Number);
  const es = [...sv.querySelectorAll('.sn > g')].map(g => ({ g, b: g.firstChild, p: g.lastChild, d0: +g.dataset.d0, d1: +g.dataset.d1 })); const cs = [...sv.querySelectorAll('.sn-c')].map(r => ({ r, d: +r.dataset.d })); const s0 = sv.querySelector('.sn-s');
  s0.setAttribute('cx', sx); s0.setAttribute('cy', sy);
  if (D.reduced) { es.forEach(e => { e.b.style.opacity = .7; }); cs.forEach(c => c.r.style.fill = PAL.ink); s0.setAttribute('r', 9); return; }
  const t0 = performance.now(); const IGN = .8, WAVE = 2.4, LAM = Math.max(60, mx / 3.2);
  const frame = (now) => { if (!sv.isConnected) return; const t = (now - t0) / 1000; const u = Math.min(1, Math.max(0, (t - IGN) / WAVE)); const F = (1 - Math.pow(1 - u, 1.6)) * mx * 1.04;
    s0.setAttribute('r', (t < IGN ? 4 + 16 * t / IGN : 9 + 4 * Math.max(0, Math.sin(t * 2.6))).toFixed(1));
    const osc = (d) => t < IGN + WAVE ? 0 : Math.pow(Math.max(0, Math.sin((t - IGN - WAVE) * 2.4 - d / LAM * Math.PI)), 6);
    for (const e of es) { const lo = Math.min(e.d0, e.d1), hi = Math.max(e.d0, e.d1); const k = F <= lo ? 0 : F >= hi ? 1 : (F - lo) / Math.max(1, hi - lo);
      e.b.style.opacity = (.12 + .58 * k).toFixed(2); e.b.style.strokeDasharray = k > 0 && k < 1 ? `${(k * 100).toFixed(0)} 100` : 'none'; if (e.d0 > e.d1 && k > 0 && k < 1) e.b.style.strokeDasharray = 'none';
      const front = Math.max(0, 1 - Math.abs(F - (lo + hi) / 2) / 40) * (u < 1 ? 1 : 0); e.p.style.opacity = Math.max(front, osc((lo + hi) / 2)).toFixed(2); }
    for (const c of cs) { const lit = c.d <= F; const o2 = osc(c.d); c.r.style.fill = o2 > .5 || (u < 1 && Math.abs(F - c.d) < 30) ? PAL.yellow : lit ? PAL.ink : '#8C887E'; }
    requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

/* ---------- rules as icons ---------- */
const RI = {
  city: '<path d="M6 30V15L18 6l12 9v15z"/>', cycle: '<path d="M18 6a12 12 0 1 1-11 7" fill="none" stroke="currentColor" stroke-width="4"/><path d="M2 8l9-1-2 9z"/>',
  deck: '<rect x="4" y="11" width="20" height="20"/><rect x="9" y="6" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3"/>',
  jump: '<path d="M4 28C8 6 26 6 30 24" fill="none" stroke="currentColor" stroke-width="4"/><rect x="1" y="25" width="7" height="7"/><path d="M24 22l9 0-4 9z"/>',
  mine: '<path d="M4 30L18 8l14 22z"/><rect x="14" y="20" width="8" height="10" fill="var(--paper)"/>', nodisc: '<circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M9 27L27 9" stroke="currentColor" stroke-width="4"/>',
  nuke: '<circle cx="18" cy="18" r="4"/><path d="M18 18L11 6a14 14 0 0 1 14 0zM18 18l14 0a14 14 0 0 1-7 12zM18 18L11 30a14 14 0 0 1-7-12z"/>',
  order: '<rect x="4" y="6" width="28" height="6"/><rect x="4" y="15" width="20" height="6"/><rect x="4" y="24" width="12" height="6"/>',
  plant: '<path d="M4 30V16l8 5v-5l8 5V8h6v22z"/>', res: '<rect x="4" y="18" width="12" height="12"/><rect x="20" y="18" width="12" height="12"/><rect x="12" y="4" width="12" height="12"/>',
  step: '<path d="M4 30V22h9v-8h9V6h10v24z"/>',
};
const RULE_PH = { mine: ['Auction', 'Resources'], res: ['Resources'], city: ['Build'], deck: ['Auction'], cycle: ['Auction'], plant: ['Auction'], order: ['Turn order'], step: ['Steps'], nodisc: ['Auction'], jump: ['Build'], nuke: ['Auction'] };
const RULE_WHY = { mine: 'Mines earn money instead of powering cities: count them as income, not as power.', res: 'The fuel market works differently here: plan what you buy, and when.', city: 'This changes where and how cheaply you can grow your network.',
  deck: 'This changes which plants come up for sale.', cycle: 'Plants leave the market faster, so wait less for the one you want.', plant: 'Some plants can be bought earlier than usual.', order: 'Turn order changes, so being behind helps less or more than you are used to.',
  step: 'The game speeds up earlier: more cities fit in each region sooner.', nodisc: 'No cheap first plant: every plant costs at least its number.', jump: 'Some links skip over regions, so distances work differently.', nuke: 'Uranium plants depend on where you have built.' };
export const ruleIc = (ic, s = 36) => `<svg viewBox="0 0 36 36" width="${s}" height="${s}" fill="currentColor" aria-hidden="true">${RI[ic] || RI.plant}</svg>`;

/* ---------- the abstract network: every line of the map grows out from one starting city ---------- */
function network(W0, H0) { const dia = diagramLayout(.5); const ids = Object.keys(dia); const xs = ids.map(i => dia[i][0]), zs = ids.map(i => dia[i][1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2; const S = 50, rot = -Math.PI / 8;
  const pr = (x0, z0) => { const x = (x0 - cx) * S, z = (z0 - cz) * S; return [W0 * .71 + x * Math.cos(rot) - z * Math.sin(rot), H0 * .52 + x * Math.sin(rot) + z * Math.cos(rot)]; };
  const P = (id) => pr(dia[id][0], dia[id][1]);
  const path = (a, b) => { const o = octilinear(dia[a], dia[b]); const pa = P(a), pb = P(b); if (o.length !== 3) return `M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}`; const pm = pr(o[1][0], o[1][1]); return `M${pa[0]} ${pa[1]}L${pm[0]} ${pm[1]}L${pb[0]} ${pb[1]}`; };
  /* the start: the city closest to the sun's centre that is on screen */
  const sun = [W0 * .74, H0 * .6]; const vis = ids.filter(id => { const [x, y] = P(id); return x > 520 && x < W0 - 40 && y > 40 && y < H0 - 40; });
  const first = (vis.length ? vis : ids).slice().sort((a, b) => Math.hypot(P(a)[0] - sun[0], P(a)[1] - sun[1]) - Math.hypot(P(b)[0] - sun[0], P(b)[1] - sun[1]))[0];
  const adj = {}; DE.edges.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
  const seen = new Set([first]), q = [first], order = []; while (q.length) { const x = q.shift(); for (const y of (adj[x] || []).slice().sort((u, v) => Math.hypot(P(u)[0] - P(x)[0], P(u)[1] - P(x)[1]) - Math.hypot(P(v)[0] - P(x)[0], P(v)[1] - P(x)[1]))) if (!seen.has(y)) { seen.add(y); q.push(y); order.push([x, y]); } }
  const [fx, fy] = P(first);
  return { first, order, svg: `<svg class="st-net st6" viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle class="sn-sun" cx="${sun[0]}" cy="${sun[1]}" r="330"/><rect class="sn-sq" x="${W0 * .52}" y="${-40}" width="150" height="150"/><g class="sn-base">${DE.edges.map(([a, b]) => `<path d="${path(a, b)}"/>`).join('')}</g>
    <g class="sn-grow">${order.map(([a, b]) => `<path d="${path(a, b)}" pathLength="1"/>`).join('')}</g>
    <g class="sn-city">${ids.map(id => { const [x, y] = P(id); return `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" data-id="${id}"/>`; }).join('')}</g>
    <g class="sn-pulse" style="transform:translate(${fx}px, ${fy}px)"><rect class="sn-p" x="-16" y="-16" width="32" height="32"/><rect class="sn-p" x="-16" y="-16" width="32" height="32"/><rect class="sn-st" x="-13" y="-13" width="26" height="26"/></g></svg>` }; }

/* ---------- the opening (round 7): a globe drawn in code. Every city of the fifteen maps sits at its real place, the
   maps' coasts are drawn as land, each city is joined to its nearest neighbours and every map to the next ones. The
   network lights from one city in Germany: slowly at first, then faster, until the whole grid around the world is lit. ---------- */
const RAD = Math.PI / 180;
const v3 = (lat, lon) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const slerp = (a, b, n) => { const d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); const s0 = Math.sin(d) || 1e-6;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k1 = Math.sin((1 - t) * d) / s0, k2 = Math.sin(t * d) / s0; return d < 1e-6 ? a : [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]; }); };
export function globeData() {
  const nodes = [], edges = [], lands = [];
  MAPS.forEach(m => { const base = nodes.length; m.c.forEach(([la, lo]) => nodes.push({ v: v3(la, lo), m: m.id }));
    const idx = m.c.map((_, i) => base + i); const seen = new Set();
    idx.forEach(i => { idx.filter(j => j !== i).map(j => [j, Math.acos(Math.min(1, nodes[i].v.reduce((a, x, k) => a + x * nodes[j].v[k], 0)))]).sort((a, b) => a[1] - b[1]).slice(0, 2)
      .forEach(([j, d]) => { const k = Math.min(i, j) + ',' + Math.max(i, j); if (!seen.has(k)) { seen.add(k); edges.push({ a: i, b: j, d }); } }); });
    (LANDS[m.id] || []).forEach(pl => lands.push(pl.map(([lo, la]) => v3(la, lo)))); });
  /* the long lines: each map to its two nearest maps, nearest city to nearest city */
  const byMap = {}; nodes.forEach((n, i) => (byMap[n.m] ||= []).push(i)); const ids = Object.keys(byMap); const seenM = new Set();
  const dd = (i, j) => Math.acos(Math.max(-1, Math.min(1, nodes[i].v.reduce((a, x, k) => a + x * nodes[j].v[k], 0))));
  ids.forEach(a => { const best = ids.filter(b => b !== a).map(b => { let bd = 9, pr = null; for (const i of byMap[a]) for (const j of byMap[b]) { const d = dd(i, j); if (d < bd) { bd = d; pr = [i, j]; } } return { b, bd, pr }; }).sort((x, y) => x.bd - y.bd).slice(0, 2);
    best.forEach(({ b, bd, pr }) => { const k = [a, b].sort().join(); if (seenM.has(k)) return; seenM.add(k); edges.push({ a: pr[0], b: pr[1], d: bd, long: true }); }); });
  edges.forEach(e => e.pts = slerp(nodes[e.a].v, nodes[e.b].v, Math.max(2, Math.ceil(e.d / .02))));
  /* the start: the German city closest to the middle of Germany; light spreads along the grid (Dijkstra) */
  const de = byMap.de; const cx = de.reduce((a, i) => a.map((x, k) => x + nodes[i].v[k]), [0, 0, 0]); const start = de.slice().sort((i, j) => -(nodes[i].v.reduce((a, x, k) => a + x * cx[k], 0)) + nodes[j].v.reduce((a, x, k) => a + x * cx[k], 0))[0];
  const adj = nodes.map(() => []); edges.forEach((e, k) => { adj[e.a].push([e.b, e.d, k]); adj[e.b].push([e.a, e.d, k]); });
  const dist = nodes.map(() => Infinity); dist[start] = 0; const done = new Set(); while (done.size < nodes.length) { let u = -1, bu = Infinity; for (let i = 0; i < nodes.length; i++) if (!done.has(i) && dist[i] < bu) { bu = dist[i]; u = i; } if (u < 0) break; done.add(u); for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w; }
  const dmax = Math.max(...dist.filter(Number.isFinite)); nodes.forEach((n, i) => n.t = Number.isFinite(dist[i]) ? Math.sqrt(dist[i] / dmax) : 1);
  edges.forEach(e => { const [p, q] = nodes[e.a].t <= nodes[e.b].t ? [e.a, e.b] : [e.b, e.a]; e.from = p; e.t0 = nodes[p].t; e.t1 = nodes[q].t; if (p !== e.a) e.pts = e.pts.slice().reverse(); });
  const sl = nodes[start].v; return { nodes, edges, lands, start, lat0: Math.asin(sl[1]) / RAD, lon0: Math.atan2(sl[0], sl[2]) / RAD };
}
let GD = null;
function globe(cv, W0, H0, o = {}) { GD ||= globeData(); const G = GD; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W0 * dpr; cv.height = H0 * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const C = { ink: '#161618', grid: 'rgba(242,239,231,.07)', rim: 'rgba(242,239,231,.22)', land: 'rgba(242,239,231,.09)', coast: 'rgba(242,239,231,.30)', off: 'rgba(242,239,231,.16)', y: '#F4C21B', city: 'rgba(242,239,231,.55)' };
  const grat = []; for (let la = -60; la <= 60; la += 30) grat.push(Array.from({ length: 73 }, (_, i) => v3(la, i * 5))); for (let lo = 0; lo < 360; lo += 30) grat.push(Array.from({ length: 37 }, (_, i) => v3(-90 + i * 5, lo)));
  const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const st = { t: 0, live: true };
  function frame(ms) { const T = ms / 1000; const S = o.still ? 99 : T;
    /* timeline: 0–1.4 s dot; 1.4–2.8 globe opens; 2.2–9.5 network lights; 5.4–6.8 globe moves aside */
    const open = ease((S - 1.4) / 1.4), aside = ease((S - 5.4) / 1.4), light = Math.max(0, (S - 2.2) / 7.3);
    const cx = W0 * (.5 + .2 * aside), cy = H0 * .5, Rr = (40 + 300 * open) - 22 * aside;
    const rot = (S > 2.4 ? (S - 2.4) * 5 : 0) * Math.min(1, o.spin ?? 1); const lon0 = G.lon0 - rot, lat0 = G.lat0 * (1 - .35 * aside) + 8 * aside;
    const cl = Math.cos(lat0 * RAD), sl = Math.sin(lat0 * RAD), co = Math.cos(-lon0 * RAD), so = Math.sin(-lon0 * RAD);
    const P = (v) => { const x1 = v[0] * co + v[2] * so, z1 = -v[0] * so + v[2] * co; const y2 = v[1] * cl - z1 * sl, z2 = v[1] * sl + z1 * cl; return [cx + x1 * Rr, cy - y2 * Rr, z2]; };
    g.fillStyle = C.ink; g.fillRect(0, 0, W0, H0);
    if (open > 0) {
      g.save(); g.globalAlpha = open; g.beginPath(); g.arc(cx, cy, Rr, 0, Math.PI * 2); g.fillStyle = '#1D1E22'; g.fill(); g.strokeStyle = C.rim; g.lineWidth = 1.5; g.stroke();
      const line = (pts, close) => { let on = false; g.beginPath(); for (const v of pts) { const [x, y, z] = P(v); if (z > 0) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } };
      g.strokeStyle = C.grid; g.lineWidth = 1; for (const p of grat) { line(p); g.stroke(); }
      for (const pl of G.lands) { const pp = pl.map(P); if (pp.every(q => q[2] <= 0)) continue; g.beginPath(); pp.forEach(([x, y, z], i) => { if (z <= 0) { const k = Math.hypot(x - cx, y - cy) || 1; x = cx + (x - cx) / k * Rr; y = cy + (y - cy) / k * Rr; } i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = C.land; g.fill(); g.strokeStyle = C.coast; g.lineWidth = 1; g.stroke(); }
      /* lines: faint until reached, then drawn in yellow from the lit end */
      for (const e of G.edges) { const k = e.t1 > e.t0 ? (light - e.t0) / (e.t1 - e.t0) : light >= e.t0 ? 1 : 0; g.lineWidth = e.long ? 1.2 : 1.6;
        g.strokeStyle = C.off; line(e.pts); g.stroke();
        if (k > 0) { const n = Math.max(1, Math.round(Math.min(1, k) * (e.pts.length - 1))); g.strokeStyle = C.y; g.lineWidth = e.long ? 1.6 : 2.4; line(e.pts.slice(0, n + 1)); g.stroke(); } }
      for (const n of G.nodes) { const [x, y, z] = P(n.v); if (z <= 0) continue; const lit = light >= n.t; const s = lit ? 5 : 3; g.fillStyle = lit ? C.y : C.city; g.fillRect(x - s / 2, y - s / 2, s, s);
        const f = (light - n.t) * 7.3; if (lit && f < .6 && !o.still) { g.strokeStyle = `rgba(244,194,27,${1 - f / .6})`; g.lineWidth = 1.5; const r = 4 + f * 30; g.strokeRect(x - r, y - r, 2 * r, 2 * r); } }
      g.restore(); }
    /* the first pulse: one square point that breathes, then becomes the starting city */
    if (S < 3.2) { const [x, y] = open > 0 ? P(G.nodes[G.start].v) : [cx, cy]; const a = 1 - ease((S - 2.4) / .8); const b = (Math.sin(T * 4.2) + 1) / 2;
      g.globalAlpha = a; g.fillStyle = C.y; const s = 10 + 4 * b; g.fillRect(x - s / 2, y - s / 2, s, s);
      for (let i = 0; i < 2; i++) { const f = ((T + i * .7) % 1.4) / 1.4; g.strokeStyle = `rgba(244,194,27,${(1 - f) * .8})`; g.lineWidth = 2; const r = 8 + f * 60; g.strokeRect(x - r, y - r, 2 * r, 2 * r); } g.globalAlpha = 1; }
    st.aside = aside; st.done = light >= 1.15; }
  let t0 = null; const loop = (now) => { if (!st.live) return; t0 ??= now; st.t = now - t0 + (st.skip || 0); frame(st.t); requestAnimationFrame(loop); };
  if (o.still) frame(99999); else requestAnimationFrame(loop);
  st.skip0 = () => { if (st.t < 6800) st.skip = (st.skip || 0) + (6800 - st.t); };
  return st; }

export function mountStart(host, o = {}) {
  const W0 = 1180, H0 = 820; const root = h('div', 'bh3 bh4 bh5 bh6 bh7 bh8 start5 home8'); Object.assign(root.style, { width: W0 + 'px', height: H0 + 'px' }); host.appendChild(root);
  /* DEC-057: promo cards, one switch for all nine (the night game's extras from 2008 to 2013), off by default */
  /* round 18 (q41, DEC-086): hot-seat; the first seats are people passing the iPad, the rest rivals */
  const hotSeat = () => { const n = setup.players || 4, k = Math.min(n, setup.humans || 1); return `<div class="su18-hs" role="radiogroup" aria-label="People playing on this iPad"><span><b>People on this iPad</b><small>${k > 1 ? `${k} people pass the iPad, ${n - k} ${n - k === 1 ? 'rival' : 'rivals'}` : 'Just you against the rivals'}</small></span>${Array.from({ length: n }, (_, j) => `<button role="radio" data-hs="${j + 1}" aria-checked="${k === j + 1}">${j + 1}</button>`).join('')}</div>`; };
  const promoSwitch = () => `<button class="su16-pr" aria-pressed="${!!setup.promos?.length}"><span class="su16-sg" aria-hidden="true"><i></i><i></i><i></i></span><span class="su16-tx"><b>Promo cards</b><small>Nine extras shuffled into the deck: the flux generator, extra auctions, events</small></span><span class="su16-st">${setup.promos?.length ? 'On' : 'Off'}</span></button>`
    /* round 18 (q20, DEC-074): with the switch on, each of the nine is its own key; switching the last one off turns the switch off */
    + `<button class="su19-pc"${setup.promos?.length ? '' : ' hidden'}><span>Choose the cards</span><b class="num">${setup.promos?.length || 0} of ${Object.keys(PROMOS).length}</b><i aria-hidden="true">›</i></button>`;
  /* round 19: the promo cards as a stack of real cards over the setup, each saying what it does; a tap takes it in or out */
  const promoSheet = (onDone) => { const all = Object.keys(PROMOS); let pick = new Set(setup.promos || []);
    const w = document.createElement('div'); w.className = 'pc19'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Promo cards');
    const draw = () => { w.innerHTML = `<div class="pc19-in"><header><div><h2>Promo cards</h2><p>Tap a card to take it in or out of the deck.</p></div><span class="pc19-ab"><button data-all="1">All</button><button data-all="0">None</button></span></header>`
      + `<div class="pc19-g">${all.map(k => `<button class="pc19-c" data-pk="${k}" aria-pressed="${pick.has(k)}">${promoCard(k)}<span class="pc19-t">${pick.has(k) ? 'In the deck' : 'Left out'}</span></button>`).join('')}</div>`
      + `<footer><span>${pick.size} of ${all.length} cards in the deck</span><button class="btn go pc19-ok">Done</button></footer></div>`;
      w.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const k = b.dataset.pk; pick.has(k) ? pick.delete(k) : pick.add(k); const y = w.querySelector('.pc19-g').scrollTop; draw(); w.querySelector('.pc19-g').scrollTop = y; w.querySelector(`[data-pk="${k}"]`)?.focus({ preventScroll: true }); });
      w.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { pick = new Set(b.dataset.all === '1' ? all : []); draw(); });
      w.querySelector('.pc19-ok').onclick = () => { setup.promos = pick.size ? all.filter(k => pick.has(k)) : false; w.remove(); onDone(); }; };
    draw(); root.appendChild(w); if (!D.reduced) A(w.querySelector('.pc19-in'), [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, { easing: 'cubic-bezier(.2,.8,.2,1)' }); w.querySelector('.pc19-ok').focus({ preventScroll: true }); };
  const T = {}; let mapI = 0; const setup = { players: 4, me: 'kohle', rivals: ['eco', 'atom', 'petro', 'netz', 'recy'], level: ['normal', 'hard', 'expert'].includes(o.prefs?.level) ? o.prefs.level : 'expert', mode: 'classic', ...(o.setup || {}) };
  const rs = o.resume;
  /* round 8: the first visit opens on the poster (it powers up out of the dark, then waits for PLAY); PLAY raises a red
     curtain onto the menu. Coming back from a game goes straight to the menu. */
  const still = !!(o.still || D.reduced); let live = true; let poster = null, menu = null;
  const logo = logoMark(64);
  /* round 18 (q34, q38; DEC-083, DEC-086): Quick start skips the setup;
     the Daily challenge is the same start for the whole day: map, rivals and every draw come from the date */
  const others = (me) => Object.keys(CO_BH).filter(k => k !== me);
  /* DEC-120: every quick start deals a new table: never the map that is loaded now, 3 to 6 players, your colour, the rivals and the regions; always Expert */
  const quick = () => { const any = (a) => a[Math.floor(Math.random() * a.length)], players = any([3, 4, 5, 6]), me = any(Object.keys(CO_BH));
    o.onPlay?.({ ...setup, me, mode: 'classic', players, level: 'expert', map: any(MAPS.filter(m => m.id !== MAP_ID)).id, regions: undefined, promos: false, humans: 1, rivals: others(me).sort(() => Math.random() - .5).slice(0, players - 1) }); };
  const day = new Date(), dKey = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  const dSeed = [...dKey].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7), dMap = MAPS[dSeed % MAPS.length];
  const dRivals = others(setup.me).map((k, i) => [k, (dSeed >>> (i * 3)) % 97 + i / 10]).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 3);
  /* round 18 (q43, DEC-086): a scenario sets the table itself; the rest of your setup (colour) carries over */
  const scen = (id) => { const x = scenOf(id); if (x) o.onPlay?.({ ...setup, mode: 'classic', players: x.players, level: x.level, map: x.map, regions: undefined, promos: false, humans: 1, rivals: others(setup.me).sort(() => Math.random() - .5).slice(0, x.players - 1), scenario: x.id }); };
  const tut = () => o.onPlay?.({ ...setup, ...TUTORIAL, mode: 'classic', map: TUTORIAL.map, regions: undefined, promos: false, humans: 1, rivals: others(setup.me).slice(0, 2), tutorial: true }); /* GM-63: the taught game */
  const daily = () => o.onPlay?.({ ...setup, mode: 'classic', players: 4, level: 'expert', map: dMap.id, regions: undefined, promos: false, humans: 1, rivals: dRivals, seed: dSeed, daily: dKey });
  const dRes = (r) => r ? (r.win ? `won in round ${r.round}` : `${r.rank}. place, ${r.cities} cities`) : null;
  const dInfo = () => { const D0 = readStats()?.daily || {}, ks = Object.keys(D0).filter(k => k !== dKey).sort(), prev = ks.length ? D0[ks[ks.length - 1]] : null;
    return { label: `${day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${dMap.name} · 3 Expert rivals`, today: D0[dKey] ? `Today: ${dRes(D0[dKey])}${prev ? ` · last time: ${dRes(prev)}` : ''}` : prev ? `Last time: ${dRes(prev)}` : '' }; };
  const makeMenu = (delay = 0) => { menu = mountMenu(root, { still: o.still, delay, logo, resume: rs, daily: dInfo(), onQuick: quick, onDaily: daily, onScen: scen, onTutorial: tut, onNew: () => openSetup(), onResume: () => o.onResume?.(), onQuit: () => o.onQuit?.(),
    onGo: (k) => { T.panel = panel(root, k, { onTutorial: tut, prefs: o.prefs, onChange: (k2, v) => { if (k2 === 'level') setup.level = v; o.onPrefs?.(k2, v); } }); } }); T.menu = menu; return menu; };
  if (o.poster || (!HOME.seen && !o.menu)) { HOME.seen = true;
    const [mount, morph] = o.prefs?.opening === 6 ? [mountIntro, morphIntro] : [mountPrint, morphPrint]; /* DEC-119 */
    /* DEC-193: where will the New game door's map stand? A throwaway menu is laid out, measured and removed in one task (nothing paints), so the opening can fly its square there while the slab is still being pulled */
    const probe = () => { const keep = menu, m = makeMenu(0); try { m.el.getAnimations({ subtree: true }).forEach(a => a.cancel()); const r = m.el.querySelector('.m20-new svg g path')?.getBoundingClientRect(); return r && { left: r.left, top: r.top, width: r.width, height: r.height }; } finally { m.destroy(); menu = keep; T.menu = keep; } };
    poster = mount(root, { still: o.still, variant: o.prefs?.opening, probe, onPlay: async () => { if (T.going) return; T.going = true; await morph(root, poster, makeMenu); poster = null; } }); T.poster = poster; }
  else makeMenu();

  /* ---------- second screen: game setup (round 7). First two big blocks: Classic or Founders' Era. Choosing one makes the
     other disappear and opens "Your player": a colour in Classic, a whole company identity in Founders' Era. Then the
     table: players, difficulty, map, rivals. Randomise fills in everything you have not decided. ---------- */
  const seg = (key, items, label) => `<div class="su-seg su-seg6" role="radiogroup" aria-label="${label}" data-k="${key}">${items.map(([v, t]) => `<button role="radio" aria-checked="${String(setup[key]) === String(v)}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const KEYS = Object.keys(CO_BH);
  const fillRivals = () => { const pool = KEYS.filter(k => k !== setup.me); setup.rivals = [...setup.rivals.filter(k => k !== setup.me && pool.includes(k)), ...pool.filter(k => !setup.rivals.includes(k))].slice(0, 5); };
  const modeArt = (m) => m === 'classic' ? `<span class="su7-art cl" aria-hidden="true">${KEYS.slice(0, 4).map(k => `<i style="background:${CO_BH[k].col}"></i>`).join('')}</span>` : `<span class="su7-art fe" aria-hidden="true">${KEYS.map(k => coMark(k, 46)).join('')}</span>`;
  const MODES = { classic: ['Classic', 'The board game’s rules, nothing added. Companies are colours.'], founders: ['Founders’ Era', 'Lead a company with its own story, a bonus and a malus. Every game plays differently.'] };
  function openSetupOld() { const sh = h('div', 'setup setup6 setup7'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'New game'); let chosen = !!o.setup?.mode && !!o.setup?.chosen; let anim = null;
    if (!o.setup?.mode) setup.mode = null;
    const draw = () => { const m = MAPS[mapI]; const rv = setup.rivals.slice(0, setup.players - 1); const fe = setup.mode === 'founders'; const lv = LEVELS.find(l => l[0] === setup.level)[1]; const md = setup.mode;
      const you = !md ? '' : fe ? `<section class="su7-you"><span class="lbl">Your company</span><div class="su7-cos" role="radiogroup" aria-label="Your company">${KEYS.map(k => { const c = CO_BH[k]; return `<button role="radio" aria-checked="${k === setup.me}" data-co="${k}" style="--c:${c.col};--k:${c.ink}"><span class="su7-ch">${coMark(k, 52)}<b>${c.name}</b></span><span class="su7-st">${c.strategy}</span><span class="su7-bm up"><i aria-hidden="true">▲</i>${c.ability}</span><span class="su7-bm dn"><i aria-hidden="true">▼</i>${c.malus}</span></button>`; }).join('')}</div></section>`
        : `<section class="su7-you"><span class="lbl">Your colour</span><div class="su7-cols" role="radiogroup" aria-label="Your colour">${KEYS.map(k => `<button role="radio" aria-checked="${k === setup.me}" data-co="${k}" style="--c:${CO_BH[k].col};--k:${CO_BH[k].ink}">${coMark(k, 56)}<b>${CO_BH[k].name}</b></button>`).join('')}</div></section>`;
      sh.innerHTML = `<header class="su-h"><button class="su-back" aria-label="Back">‹</button><h2>New game</h2><button class="su7-rnd"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="6" y="6" width="4" height="4" fill="currentColor"/><rect x="14" y="14" width="4" height="4" fill="currentColor"/><rect x="14" y="6" width="4" height="4" fill="currentColor"/><rect x="6" y="14" width="4" height="4" fill="currentColor"/></svg>Randomise</button></header>
        <div class="su7-body${md ? ' picked' : ''}">
          <div class="su7-modes" role="radiogroup" aria-label="Game">${['classic', 'founders'].filter(k => !md || k === md).map(k => `<button class="su7-m m-${k}" role="radio" aria-checked="${md === k}" data-m="${k}">${modeArt(k)}<span class="su7-mt"><b>${MODES[k][0]}</b><small>${MODES[k][1]}</small></span>${md ? '<span class="su7-chg">Change</span>' : ''}</button>`).join('')}</div>
          ${you}
          ${md ? `<div class="su7-tbl">
            <section class="su-map su7-map"><span class="lbl">Map</span><button class="su-mapb"><span class="su-sil">${silhouette(m, 150, 150, { size: 4, pad: 6, play: regionsFor(m, setup.players), stroke: 1.4, border: 1.2 })}</span><span class="su-mt"><b>${m.name}</b><span class="num">${IN_PLAY[setup.players]} of ${Object.keys(m.regs).length} regions</span><i>Change map ›</i></span></button></section>
            <section class="su-pl"><span class="lbl">Players</span>${seg('players', [2, 3, 4, 5, 6].map(n => [n, `<span class="num">${n}</span>`]), 'Players')}<span class="lbl" style="margin-top:12px">Difficulty</span>${seg('level', LEVELS, 'Difficulty')}</section>
            <section class="su-rv su7-rv"><span class="lbl">Rivals</span><ol>${rv.map((k, i) => `<li style="--c:${CO_BH[k].col}">${coMark(k, 34)}<span><b>${CO_BH[k].name}</b><small>Computer · ${lv}</small></span><button class="su-sw" data-i="${i}" aria-label="Change rival ${i + 1}">Change</button></li>`).join('')}</ol></section></div>` : '<p class="su7-hint">Choose how you want to play.</p>'}
        </div>
        <footer class="su-f"><button class="btn ghost su-cancel">Cancel</button><button class="btn go su-go"${md ? '' : ' disabled'}>${md ? `Start · ${m.name}` : 'Choose a game first'}</button></footer>`;
      sh.querySelector('.su-back').onclick = sh.querySelector('.su-cancel').onclick = close; sh.querySelector('.su-mapb')?.addEventListener('click', () => openPicker(draw));
      sh.querySelectorAll('.su-seg6').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { const v = b.dataset.v; setup[g.dataset.k] = g.dataset.k === 'players' ? +v : v; draw(); }));
      sh.querySelectorAll('.su7-m').forEach(b => b.onclick = () => { if (setup.mode) { setup.mode = null; anim = 'back'; } else { setup.mode = b.dataset.m; anim = 'pick'; } draw(); });
      sh.querySelectorAll('.su7-cos button, .su7-cols button').forEach(b => b.onclick = () => { setup.me = b.dataset.co; fillRivals(); draw(); });
      sh.querySelectorAll('.su-sw').forEach(b => b.onclick = () => { const i = +b.dataset.i; const used = new Set([setup.me, ...setup.rivals.slice(0, setup.players - 1)]); const pool = KEYS.filter(k => !used.has(k)); if (!pool.length) return; const old = setup.rivals[i]; setup.rivals[i] = pool[0]; const j = setup.rivals.indexOf(pool[0], setup.players - 1); if (j >= 0) setup.rivals[j] = old; draw(); });
      sh.querySelector('.su7-rnd').onclick = () => { const r = (a) => a[Math.floor(Math.random() * a.length)]; if (!setup.mode) setup.mode = r(['classic', 'founders']); setup.me = r(KEYS); setup.rivals = KEYS.filter(k => k !== setup.me).sort(() => Math.random() - .5); anim = 'rnd'; draw(); };
      sh.querySelector('.su-go').onclick = () => { if (setup.mode) o.onPlay?.({ ...setup, rivals: setup.rivals.slice(0, setup.players - 1), map: m.id }); };
      /* motion: picking a mode closes the other block and opens the player section; going back reopens both */
      if (anim === 'pick' || anim === 'rnd') { A(sh.querySelector('.su7-m'), [{ transform: 'scaleY(1.6)', transformOrigin: 'top' }, { transform: 'none', transformOrigin: 'top' }], 520);
        sh.querySelectorAll('.su7-you button').forEach((b, i) => A(b, [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, { delay: 160 + i * 60 }));
        A(sh.querySelector('.su7-tbl'), [{ opacity: 0 }, { opacity: 1 }], 400, { delay: 400 }); }
      if (anim === 'back') sh.querySelectorAll('.su7-m').forEach((b, i) => A(b, [{ transform: 'translateY(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, { delay: i * 90 }));
      anim = null; };
    const close = () => { T._rail?.(); T._rail = null; return A(sh, [{ transform: 'none' }, { transform: 'translateX(100%)' }], 420).then(() => sh.remove()); };
    draw(); root.appendChild(sh); A(sh, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 520); T.setup = { draw, close, state: setup }; return sh; }

  /* ---------- round 10: setup in stages. "Colours, players, difficulty, rivals, maps — subsequent blocks or a sequence of
     screens, each selection getting you closer to the final setup." One step at a time on the right; on the left a ticket
     ("Your game") fills in line by line as you choose, and any filled line takes you back to that step. Single choices
     move on by themselves after a beat; Rivals and Map wait for Next / Start. ---------- */
  const PLN = { 2: ['Duel', 'Head to head, 21 cities to end'], 3: ['Small table', 'Three companies, 17 cities'], 4: ['Classic table', 'The usual game, 17 cities'], 5: ['Crowded', 'Five companies, 15 cities'], 6: ['Full house', 'Six companies, 14 cities'] };
  const LVD = { normal: ['Normal', 'Rivals play a sound game and punish a weak turn.', 'Bid with care · build to their plants'], hard: ['Hard', 'Rivals bid with discipline and build toward room to grow.', 'Never overpay · plan their routes'], expert: ['Expert', 'Rivals squeeze every euro and race you to the end.', 'Tight bids · lean reserves · no mistakes'] };
  /* ---------- round 11: setup. "Map first, braver"; "choose regions yourself or randomise until you like it"; "get rid of the
     rival option"; Normal / Hard / Expert. Steps: Map, Game, Colour, Players, Difficulty, Regions. Rivals are dealt at random. ---------- */
  /* fix 30 Nov: adjacency came from the loaded map (DE), not the chosen one, so on any other map the regions never "touched" and Start stayed off */
  const adjFrom = (d) => { const reg = Object.fromEntries(d.cities.map(c => [c.id, c.reg])); const A = {}; d.edges.forEach(([a, b]) => { const x = reg[a], y = reg[b]; if (x !== y) { (A[x] ??= new Set()).add(y); (A[y] ??= new Set()).add(x); } }); return A; };
  const ADJ = { [DE.id]: adjFrom(DE) };
  const adjLoad = (id) => ADJ[id] ? Promise.resolve(false) : fetch(new URL(`./maps/${id}.json`, import.meta.url)).then(r => r.json()).then(j => { ADJ[id] = adjFrom(j); return true; }).catch(() => false);
  /* enough cities to reach the end count (UK: three small regions can fall short) */
  const roomy = (set) => MAPS[mapI].c.filter(c => set.has(c[2])).length >= RULES_N[setup.players].end;
  const linked = (set) => { const a = [...set], R = ADJ[MAPS[mapI].id]; if (a.length < 2 || !R) return true; const seen = new Set([a[0]]), q = [a[0]]; while (q.length) { const r = q.shift(); for (const n of R[r] || []) if (set.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } return seen.size === a.length; };
  const randRegions = (m, n) => { const keys = Object.keys(m.regs), R = ADJ[m.id] || {}; for (let t = 0; t < 60; t++) { const out = [keys[Math.floor(Math.random() * keys.length)]];
      while (out.length < n) { const fr = [...new Set(out.flatMap(r => [...(R[r] || keys)]))].filter(r => !out.includes(r) && keys.includes(r)); if (!fr.length) break; out.push(fr[Math.floor(Math.random() * fr.length)]); }
      if (out.length === n && roomy(new Set(out))) return new Set(out); } return regionsFor(m, setup.players); };
  function openSetup() { const sh = h('div', 'setup su10 su11'); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-label', 'New game');
    /* round 12: Game → Colour → Players → Map → Regions → Difficulty (the user's order) */
    const STEPS = [['mode', 'Game'], ['me', 'Colour'], ['players', 'Players'], ['map', 'Map'], ['regions', 'Regions'], ['level', 'Difficulty']]; const LAST = STEPS.length - 1;
    const chosen = new Set(o.setup?.mode ? STEPS.map(x => x[0]) : []); if (!o.setup?.mode) setup.mode = null; let st = chosen.size ? LAST : 0, dir = 1;
    const need = () => IN_PLAY[setup.players] || 4; let regs = setup.regions?.length ? new Set(setup.regions) : regionsFor(MAPS[mapI], setup.players);
    const fixRegs = () => { const n = need(); if (regs.size !== n || !linked(regs) || !roomy(regs)) regs = randRegions(MAPS[mapI], n); };
    setup.rivals = KEYS.filter(x => x !== setup.me).sort(() => Math.random() - .5);
    const tick = (k) => { const m = MAPS[mapI]; const has = chosen.has(k); MODE.classic = setup.mode === 'classic';
      const v = !has ? '' : k === 'map' ? m.name : k === 'mode' ? MODES[setup.mode][0] : k === 'me' ? `${coMark(setup.me, 26)}${CO_BH[setup.me].name}` : k === 'players' ? `<b class="num">${setup.players}</b> companies` : k === 'level' ? LVD[setup.level][0]
        : `<b class="num">${regs.size}</b> of ${Object.keys(m.regs).length}`;
      const i = STEPS.findIndex(x => x[0] === k); return `<li class="${has ? 'set' : ''}${i === st ? ' now' : ''}"><button data-s="${i}"${has || i <= Math.max(0, ...[...chosen].map(c => STEPS.findIndex(x => x[0] === c) + 1)) ? '' : ' disabled'}><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="lbl">${STEPS[i][1]}</span><span class="su10-v">${v || '<i></i>'}</span></button></li>`; };
    const body = () => { const k = STEPS[st][0]; const m = MAPS[mapI]; const fe = setup.mode === 'founders';
            /* round 15 (user, 30 Nov: "I like the plinth rail most"): the map step is the plinth rail from prototypes/map-select */
            if (k === 'map') return ['Where do you build?', '<div class="su15-rail"></div>'];
      if (k === 'mode') return ['How do you want to play?', `<div class="su10-modes">${['classic', 'founders'].map(x => `<button class="su7-m m-${x}" role="radio" aria-checked="${setup.mode === x}" data-m="${x}">${modeArt(x)}<span class="su7-mt"><b>${MODES[x][0]}</b><small>${MODES[x][1]}</small></span></button>`).join('')}</div>`];
      if (k === 'me') return [fe ? 'Which company do you lead?' : 'Choose your colour', fe ? `<div class="su7-cos su10-cos su11-cos" role="radiogroup" aria-label="Your company">${KEYS.map(x => { const c = CO_BH[x]; return `<button role="radio" aria-checked="${chosen.has('me') && x === setup.me}" data-co="${x}" style="--c:${c.col};--k:${c.ink}"><span class="su7-ch">${coMark(x, 52)}<b>${c.name}</b></span><span class="su7-st">${c.strategy}</span><span class="su7-bm up"><i aria-hidden="true">▲</i>${c.ability}</span><span class="su7-bm dn"><i aria-hidden="true">▼</i>${c.malus}</span></button>`; }).join('')}</div>`
        : `<div class="su10-cols su11-cols" role="radiogroup" aria-label="Your colour">${KEYS.map(x => `<button role="radio" aria-checked="${chosen.has('me') && x === setup.me}" data-co="${x}" style="--c:${CO_BH[x].col};--k:${CO_BH[x].ink}" aria-label="${CO_BH[x].colName}"><span class="su11-sw" aria-hidden="true"></span><b>${CO_BH[x].colName}</b></button>`).join('')}</div>`];
      if (k === 'players') return ['How many companies at the table?', `<div class="su10-big" role="radiogroup" aria-label="Players">${[2, 3, 4, 5, 6].map(n => `<button role="radio" aria-checked="${chosen.has('players') && setup.players === n}" data-pl="${n}"><b class="num">${n}</b><span class="su10-dots">${Array.from({ length: n }, (_, j) => `<i style="background:${j ? CO_BH[setup.rivals[j - 1]]?.col : CO_BH[setup.me].col}"></i>`).join('')}</span><strong>${PLN[n][0]}</strong><small>${PLN[n][1]}</small></button>`).join('')}</div>`];
      if (k === 'level') return ['How hard should the rivals play?', `<div class="su10-big su10-lv su11-lv" role="radiogroup" aria-label="Difficulty">${LEVELS.map(([v], j) => `<button role="radio" aria-checked="${chosen.has('level') && setup.level === v}" data-lv="${v}" style="--n:${j + 1}"><svg class="su14-lv" viewBox="0 0 120 120" aria-hidden="true">${[`<circle cx="60" cy="60" r="44"/><circle class="k" cx="60" cy="60" r="14"/>`, `<rect x="18" y="18" width="84" height="84"/><rect class="k" x="18" y="18" width="42" height="42"/>`, `<path d="M60 10L112 106H8z"/><path class="k" d="M60 58L78 92H42z"/>`][j]}</svg><strong>${LVD[v][0]}</strong><small>${LVD[v][1]}</small><em>${LVD[v][2]}</em></button>`).join('')}</div>${hotSeat()}${promoSwitch()}`];
      /* 10 Dec (user: "still looks shit … be more bold"): the map is the hero. Tap a region on it: in play it shows full pigment, out of play it sinks grey (DEC-034). One big count, one state tile, one shuffle block. */
      const n = need(), stt = regs.size < n ? 'short' : !linked(regs) ? 'split' : roomy(regs) ? 'ok' : 'small';
      const sTxt = { ok: ['Linked', 'Ready to play'], short: [`Pick ${n - regs.size} more`, 'Tap regions on the map'], split: ['Not linked', 'Regions must touch'], small: ['Too few cities', 'Pick a larger region'] }[stt];
      const sIco = stt === 'ok' ? '<rect x="3" y="7" width="14" height="14"/><rect x="11" y="3" width="14" height="14"/>' : stt === 'split' ? '<rect x="1" y="9" width="11" height="11"/><rect x="16" y="2" width="11" height="11"/>' : '<rect x="7" y="7" width="14" height="14" stroke-dasharray="4 3"/>';
      return ['Which regions are in play?', `<div class="rg17" data-st="${stt}"><div class="rg17-map">${silhouette(m, 500, 500, { size: 10, pad: 18, stroke: 2.4, border: 2.4, play: regs, tap: true, sink: true, pale: 0, off: '#BCB6A9', cities: false })}</div>
        <div class="rg17-side"><p class="rg17-n" aria-live="polite"><b class="num">${regs.size}</b><span class="num">/${n}</span><small class="lbl">regions · ${setup.players} companies</small></p>
        <div class="rg17-st" role="status"><svg viewBox="0 0 28 24" aria-hidden="true">${sIco}</svg><span><b>${sTxt[0]}</b><small>${sTxt[1]}</small></span></div>
        <ul class="rg17-rl">${Object.entries(m.regs).map(([key, r]) => `<li><button class="su11-rb" data-reg="${key}" aria-pressed="${regs.has(key)}" style="--rc:${r.col}">${r.name}</button></li>`).join('')}</ul>
        <button class="su11-shuf rg17-shuf"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="6" y="6" width="4" height="4"/><rect x="14" y="14" width="4" height="4"/><rect x="14" y="6" width="4" height="4"/><rect x="6" y="14" width="4" height="4"/></svg>Shuffle</button></div></div>`]; };
    const want = () => adjLoad(MAPS[mapI].id).then(n => { if (n && sh.isConnected) { fixRegs(); if (STEPS[st][0] !== 'map') draw(); } });
    const draw = (anim) => { want(); T._rail?.(); T._rail = null; MODE.classic = setup.mode === 'classic'; const [title, html] = body(); const k = STEPS[st][0]; const ready = setup.mode && STEPS.every(x => chosen.has(x[0]) || x[0] === 'regions') && regs.size === need() && linked(regs);
      sh.innerHTML = `<header class="su-h"><button class="su-back" aria-label="${st ? 'Previous step' : 'Close'}">‹</button><h2>New game</h2><button class="su7-rnd"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="2" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="6" y="6" width="4" height="4" fill="currentColor"/><rect x="14" y="14" width="4" height="4" fill="currentColor"/><rect x="14" y="6" width="4" height="4" fill="currentColor"/><rect x="6" y="14" width="4" height="4" fill="currentColor"/></svg>Randomise</button></header>
        <div class="su10-b"><aside class="su10-t"><span class="lbl">Your game</span><ol>${STEPS.map(x => tick(x[0])).join('')}</ol><div class="su10-prog"><i style="transform:scaleX(${chosen.size / STEPS.length})"></i></div></aside>
          <section class="su10-s" data-k="${k}"><div class="su10-sh"><span class="su10-n num">${String(st + 1).padStart(2, '0')}</span><span class="lbl">Step ${st + 1} of ${STEPS.length}</span><h3>${title}</h3></div><div class="su10-c">${html}</div></section></div>
        <footer class="su-f"><button class="btn ghost su-cancel">${st ? 'Back' : 'Cancel'}</button>${st === LAST ? `<button class="btn go su-go"${ready ? '' : ' disabled'}>Start · ${MAPS[mapI].name}</button>` : `<button class="btn go su10-next"${chosen.has(k) || k === 'map' || k === 'regions' ? '' : ' disabled'}>Next · ${STEPS[st + 1][1]}</button>`}</footer>`;
      const back = () => { if (st) go(st - 1); else close(); }; sh.querySelector('.su-back').onclick = back; sh.querySelector('.su-cancel').onclick = back;
      sh.querySelector('.su10-next')?.addEventListener('click', () => { chosen.add(k); go(st + 1); });
      sh.querySelectorAll('.su10-t button').forEach(b => b.onclick = () => go(+b.dataset.s));
      const pickAnd = (fn, btn) => { fn(); chosen.add(k); MODE.classic = setup.mode === 'classic'; sh.querySelectorAll('.su10-c [aria-checked]').forEach(x => x.setAttribute('aria-checked', x === btn)); A(btn, [{ transform: 'scale(.96)' }, { transform: 'none' }], 220); sh.querySelector('.su10-t ol').innerHTML = STEPS.map(x => tick(x[0])).join('');
        clearTimeout(T._adv); T._adv = setTimeout(() => { if (sh.isConnected && STEPS[st][0] === k) go(st + 1); }, D.reduced ? 0 : 520); };
      sh.querySelectorAll('.su10-modes .su7-m').forEach(b => b.onclick = () => pickAnd(() => { setup.mode = b.dataset.m; }, b));
      sh.querySelectorAll('.su10-cols button, .su10-cos button').forEach(b => b.onclick = () => { pickAnd(() => { setup.me = b.dataset.co; setup.rivals = KEYS.filter(x => x !== setup.me).sort(() => Math.random() - .5); }, b); reveal(b); });
      sh.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => pickAnd(() => { setup.players = +b.dataset.pl; fixRegs(); }, b));
      sh.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => pickAnd(() => { setup.level = b.dataset.lv; }, b));
      sh.querySelectorAll('[data-hs]').forEach(b => b.onclick = () => { setup.humans = +b.dataset.hs; draw(); });
      { const pr = sh.querySelector('.su16-pr'), pc = sh.querySelector('.su19-pc'); /* DEC-057, DEC-074; round 19: the cards open as a sheet */
        const paint = () => { const on = !!setup.promos?.length; pr.setAttribute('aria-pressed', on); pr.querySelector('.su16-st').textContent = on ? 'On' : 'Off'; pc.hidden = !on; pc.querySelector('b').textContent = `${setup.promos?.length || 0} of ${Object.keys(PROMOS).length}`; };
        pr?.addEventListener('click', () => { if (setup.promos?.length) { setup.promos = false; paint(); } else promoSheet(paint); });
        pc?.addEventListener('click', () => promoSheet(paint)); }
      const toggle = (key) => { const nx = new Set(regs); if (nx.has(key)) nx.delete(key); else { if (nx.size >= need()) { const first = [...nx][0]; nx.delete(first); } nx.add(key); } regs = nx; chosen.add('regions'); draw(); };
      sh.querySelectorAll('.su11-rb').forEach(b => b.onclick = () => toggle(b.dataset.reg));
      sh.querySelectorAll('.rg17-map [data-reg]').forEach(c => c.addEventListener('click', () => toggle(c.dataset.reg)));
      sh.querySelector('.su11-shuf')?.addEventListener('click', () => { const old = [...regs].sort().join(); for (let t = 0; t < 12; t++) { regs = randRegions(MAPS[mapI], need()); if ([...regs].sort().join() !== old) break; } chosen.add('regions'); draw(); });
      /* round 13 (q16): all maps as a grid, no carousel */ const pick14 = (j) => { const was = mapI; mapI = j; chosen.add('map'); regs = regionsFor(MAPS[mapI], setup.players); fixRegs(); draw(); if (was !== mapI) { const mt = sh.querySelector('.su13-grid .su11-mt'), on = sh.querySelector(`[data-mi="${mapI}"]`); mt && A(mt, [{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320); on && A(on, [{ transform: 'scale(.92)' }, { transform: 'none' }], 260); } };
      /* round 14: a tapped map slides in a side panel: the map large, its regions and its special rules spelled out; choose from there */
      sh.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => mapPanel(+b.dataset.mi, pick14));
      sh.querySelector('.su10-mb')?.addEventListener('click', () => openPicker(() => { chosen.add('map'); regs = regionsFor(MAPS[mapI], setup.players); fixRegs(); draw(); }));
      sh.querySelector('.su7-rnd').onclick = () => { const r = (a) => a[Math.floor(Math.random() * a.length)]; setup.mode ||= r(['classic', 'founders']); setup.me = r(KEYS); setup.rivals = KEYS.filter(x => x !== setup.me).sort(() => Math.random() - .5); regs = randRegions(MAPS[mapI], need()); STEPS.forEach(x => chosen.add(x[0])); go(LAST); };
      sh.querySelector('.su-go')?.addEventListener('click', () => { if (setup.mode) o.onPlay?.({ ...setup, rivals: setup.rivals.slice(0, setup.players - 1), map: MAPS[mapI].id, regions: [...regs] }); });
      sh.querySelectorAll('svg[data-net]').forEach(sv => netLight(sv));
      const rl = sh.querySelector('.su15-rail'); if (rl) { const api = { i: mapI, on: () => () => {}, set(j) { mapI = api.i = j; chosen.add('map'); want(); regs = regionsFor(MAPS[mapI], setup.players); fixRegs(); sh.querySelector('.su10-t ol').innerHTML = STEPS.map(x => tick(x[0])).join(''); sh.querySelectorAll('.su10-t button').forEach(b => b.onclick = () => go(+b.dataset.s)); } }; T._rail = mountRail(rl, api); }
      if (anim) { A(sh.querySelector('.su10-s'), [{ transform: `translateX(${dir * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 380);
        sh.querySelectorAll('.su10-c > * > button').forEach((b, i) => A(b, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 360, { delay: 80 + i * 45 }));
        const nw = sh.querySelector('.su10-t li.now'); if (nw) A(nw, [{ transform: 'translateX(-10px)' }, { transform: 'none' }], 300); } };
    /* the identity moment: the chosen colour (or company) floods the tile from its mark outwards, then the mark lands with a stamp */
    const reveal = (b) => { if (D.reduced) return; const f = h('i', 'su11-flood'); b.appendChild(f); A(f, [{ clipPath: 'circle(0% at 50% 40%)' }, { clipPath: 'circle(150% at 50% 40%)' }], 460).then(() => A(f, [{ opacity: 1 }, { opacity: 0 }], 300)).then(() => f.remove());
      const mk = b.querySelector('.mark, .su11-sw'); mk && A(mk, [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-6deg)', offset: .45 }, { transform: 'scale(1)' }], 460); };
    const go = (i) => { clearTimeout(T._adv); i = Math.max(0, Math.min(LAST, i)); if (STEPS[i][0] === 'regions' || i === LAST) { fixRegs(); chosen.add('regions'); chosen.add('map'); } if (i === LAST) chosen.add('level'); dir = i >= st ? 1 : -1; st = i; draw(true); };
    const close = () => A(sh, [{ transform: 'none' }, { transform: 'translateX(100%)' }], 420).then(() => sh.remove());
    draw(); root.appendChild(sh); A(sh, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 520); T.setup = { draw, close, state: setup, go, regs: () => regs }; return sh; }

  function mapPanel(j, choose) { root.querySelector('.mp14')?.remove(); const m = MAPS[j], play = regionsFor(m, setup.players);
    const pn = h('div', 'mp14'); pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', m.name);
    pn.innerHTML = `<div class="mp14-bg"></div><aside class="mp14-p"><button class="mp14-x" aria-label="Close">×</button>
      <div class="mp14-map">${silhouette(m, 620, 760, { size: 10, pad: 4, stroke: 2.6, border: 2.6, play })}</div>
      <div class="mp14-t"><h2>${m.name}</h2><p><b class="num">${m.c.length}</b> cities · <b class="num">${Object.keys(m.regs).length}</b> regions · <b class="num">${play.size}</b> in play with <b class="num">${setup.players}</b> companies</p>
        <ul class="pk-regs">${Object.entries(m.regs).map(([k, r]) => `<li class="${play.has(k) ? '' : 'off'}"><i style="background:${play.has(k) ? mix(r.col, '#EEEDE8', .12) : '#D3CEC2'}"></i>${r.name}</li>`).join('')}</ul></div>
      <ol class="mp14-r">${m.rules.length ? m.rules.map((r) => `<li><span class="mp14-ic">${ruleIc(r.ic, 40)}</span><div><span class="pkd-ph">${(RULE_PH[r.ic] || ['Rules']).map(x => `<i>${x}</i>`).join('')}</span><b>${r.t}</b><p>${r.d}</p>${RULE_WHY[r.ic] ? `<p class="pkd-why"><b>For you:</b> ${RULE_WHY[r.ic]}</p>` : ''}</div></li>`).join('')
        : `<li class="std"><span class="mp14-ic">${ruleIc('order', 40)}</span><div><b>Standard rules</b><p>No special rules on this map: the classic game, as printed.</p></div></li>`}</ol>${m.rules.length ? '<p class="mp15-note">Round 15 plays this board with the base rules. Its special rules come in the next round.</p>' : ''}
      <div class="mp14-f"><button class="btn mp14-b">Back to maps</button><button class="btn go mp14-go">Build on ${m.name}</button></div></aside>`;
    root.appendChild(pn); const p = pn.querySelector('.mp14-p'), bg = pn.querySelector('.mp14-bg');
    const close = () => Promise.all([A(p, [{ transform: 'none' }, { transform: 'translateX(104%)' }], 320, { easing: 'cubic-bezier(.3,0,1,1)' }), A(bg, [{ opacity: 1 }, { opacity: 0 }], 320)]).then(() => pn.remove());
    pn.querySelector('.mp14-x').onclick = pn.querySelector('.mp14-b').onclick = bg.onclick = close; pn.onkeydown = (e) => { if (e.key === 'Escape') close(); };
    pn.querySelector('.mp14-go').onclick = () => { choose(j); close(); };
    A(bg, [{ opacity: 0 }, { opacity: 1 }], 380); A(p, [{ transform: 'translateX(104%)' }, { transform: 'none' }], 520);
    pn.querySelectorAll('.mp14-r li').forEach((li, k) => A(li, [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], 360, { delay: 260 + k * 70 }));
    const mp = pn.querySelector('.mp14-map svg'); mp && A(mp, [{ transform: 'scale(.86) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 700, { delay: 120 });
    setTimeout(() => pn.querySelector('.mp14-go').focus({ preventScroll: true }), 60); T.mapPanel = { close }; }
  /* ---------- map picker: one big map at a time; regions, outline and the map's special rules as icons ---------- */
  function openPicker(after) { const pk = h('div', 'pk pk5 pk6'); pk.setAttribute('role', 'dialog'); pk.setAttribute('aria-label', 'Choose a map');
    pk.innerHTML = `<header class="pk-h"><span class="lbl">Choose a map</span><span class="pk-c num"></span><button class="pk-x" aria-label="Close">×</button></header>
      <div class="pk-track">${MAPS.map((m, i) => `<article class="pk-card ready" aria-roledescription="slide" aria-label="${m.name}"><div class="pk-sil">${silhouette(m, 600, 520, { size: 9, stroke: 2.4, border: 2.4, play: regionsFor(m, setup.players) })}</div>
        <div class="pk-t"><span class="num pk-i">${String(i + 1).padStart(2, '0')}</span><h2>${m.name}</h2><p class="num">${m.c.length} cities · ${Object.keys(m.regs).length} regions</p>
          <p class="pk-play"><b class="num">${regionsFor(m, setup.players).size}</b> regions in play with <b class="num">${setup.players}</b> players</p><ul class="pk-regs">${Object.entries(m.regs).map(([k, r]) => { const on = regionsFor(m, setup.players).has(k); return `<li class="${on ? '' : 'off'}"><i style="background:${on ? mix(r.col, '#EEEDE8', .12) : '#D3CEC2'}"></i>${r.name}</li>`; }).join('')}</ul>
          <div class="pk-ri">${m.rules.length ? m.rules.map((r, j) => `<button class="pk-rule" aria-expanded="false" data-j="${j}" aria-controls="pkd-${i}">${ruleIc(r.ic, 34)}<b>${r.t}</b></button>`).join('') : `<div class="pk-rule std">${ruleIc('order', 34)}<b>Standard rules</b></div>`}</div>
          <div class="pk-detail" id="pkd-${i}" aria-live="polite" hidden></div>
          <span class="pk-ok">Ready to play</span></div></article>`).join('')}</div>
      <div class="pk-nav"><button class="pk-a" data-d="-1" aria-label="Previous map">‹</button><div class="pk-dots">${MAPS.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div><button class="pk-a" data-d="1" aria-label="Next map">›</button><button class="btn go pk-use">Play this map</button></div>`;
    root.appendChild(pk); const tr = pk.querySelector('.pk-track'); let i = mapI, dx = 0, sx = null;
    /* round 7: a tapped rule opens a full explanation under the icons: what it says, which phase it touches, what it means for you */
    pk.querySelectorAll('.pk-rule[data-j]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const card = b.closest('.pk-card'); const m = MAPS[[...pk.querySelectorAll('.pk-card')].indexOf(card)]; const r = m.rules[+b.dataset.j];
      const on = b.getAttribute('aria-expanded') !== 'true'; card.querySelectorAll('.pk-rule').forEach(x => x.setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', on); const dt = card.querySelector('.pk-detail'); dt.hidden = !on; if (!on) return;
      dt.innerHTML = `<div class="pkd-h">${ruleIc(r.ic, 44)}<div><span class="pkd-ph">${(RULE_PH[r.ic] || ['Rules']).map(x => `<i>${x}</i>`).join('')}</span><b>${r.t}</b></div></div><p>${r.d}</p>${RULE_WHY[r.ic] ? `<p class="pkd-why"><b>For you:</b> ${RULE_WHY[r.ic]}</p>` : ''}`; A(dt, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260); });
    const go = (n, ms = 520) => { i = Math.max(0, Math.min(MAPS.length - 1, n)); tr.style.transition = D.reduced ? 'none' : `transform ${ms}ms ${MECH}`; tr.style.transform = `translateX(${-i * 100}%)`;
      pk.querySelector('.pk-c').textContent = `${i + 1} / ${MAPS.length}`; pk.querySelectorAll('.pk-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
      const ok = true; const u = pk.querySelector('.pk-use'); u.disabled = !ok; u.textContent = ok ? 'Play this map' : 'Not yet playable'; };
    go(i, 0);
    pk.querySelectorAll('.pk-a').forEach(b => b.onclick = () => go(i + +b.dataset.d)); pk.querySelectorAll('.pk-dots i').forEach(d => d.onclick = () => go(+d.dataset.i));
    tr.onpointerdown = (e) => { if (e.target.closest('.pk-rule')) return; sx = e.clientX; dx = 0; tr.setPointerCapture(e.pointerId); tr.style.transition = 'none'; };
    tr.onpointermove = (e) => { if (sx == null) return; dx = e.clientX - sx; tr.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`; };
    tr.onpointerup = () => { if (sx == null) return; sx = null; go(Math.abs(dx) > 60 ? i - Math.sign(dx) : i); };
    pk.onkeydown = (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'Escape') close(); };
    const close = () => A(pk, [{ transform: 'none' }, { transform: 'translateY(100%)' }], 420).then(() => pk.remove());
    pk.querySelector('.pk-x').onclick = close; pk.querySelector('.pk-use').onclick = () => { mapI = i; close(); after?.(); };
    A(pk, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 520); setTimeout(() => pk.querySelector('.pk-a[data-d="1"]').focus({ preventScroll: true }), 60);
    T.picker = { go, close }; }
  Object.assign(T, { root, R: { resize() {} }, openPicker, openSetup, destroy: () => { live = false; poster?.destroy(); menu?.destroy(); root.remove(); } });
  return T;
}
