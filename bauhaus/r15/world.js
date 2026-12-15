/* GM2 Bauhaus round 2 — the world as a dark constructivist stage.
   Geography: regions as faceted slabs (in play: raised paper; out of play: low and dark). No sea, rivers or mountains.
   Cities are towers that grow one floor per connected company, with a mast and a lamp that lights when powered.
   Owned lines run on pylons (pole + crossbar in the owner's colour) and drop into the tower.
   Your plants stand beside your cities as primitive buildings.
   For Build the whole world morphs into the grid diagram: slabs sink away, cities slide and snap to the grid. */
import { M4, hex } from './gl.js';
import { G, box, lathe, slab } from '../../studio/geo.js';
import { DE } from '../../studio/state.js';
import { wx, wz } from '../../studio/world.js';
import { tween, D, lerp } from '../../studio/director.js';
import { primitives, simplify, diagramLayout, octilinear } from '../world.js';
import { PAL, CO_BH } from './tokens.js';

const H = (h) => hex(h).slice(0, 3);
const LDIR = (() => { const e = 50 * Math.PI / 180, h = Math.cos(e) / Math.SQRT2; return [h, -Math.sin(e), h * .7]; })();
export const LOOK_STAGE = {
  id: 'stage', ldir: LDIR, wrap: .25, shadows: true, shadowSpan: 11.5, fogD: 400, sat: 1, expo: 1, shoulder: 0,
  bg: H(PAL.stage), fog: H(PAL.stage), key: [.5, .49, .47], sky: [1, 1, 1], ground: H('#8E887C'), amb: .58, rim: [0, 0, 0], emit: H(PAL.yellow), shadowK: .34,
  ink: H(PAL.ink), inkA: .55, bloom: .35, bloomTh: .92, vig: .22,
};
LOOK_STAGE.field = new Float32Array([...H(PAL.stage), ...H(PAL.stage), ...H(PAL.stage), ...H('#6C6A66')]);
const T = M4.trs;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/* a beam between two 3D points (unit cube centred on its axis), thickness w×h */
function beamM(p, q, w, h = w) { const d = sub(q, p), L = Math.hypot(...d) || 1e-4, x = norm(d); let z = cross(x, [0, 1, 0]); if (Math.hypot(...z) < 1e-4) z = [0, 0, 1]; z = norm(z); const y = cross(z, x);
  return new Float32Array([x[0] * L, x[1] * L, x[2] * L, 0, y[0] * h, y[1] * h, y[2] * h, 0, z[0] * w, z[1] * w, z[2] * w, 0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 1]); }

/* region outlines: rasterise the land, give each cell its nearest city's region, trace each region's border, simplify */
/* Douglas–Peucker on a closed loop: split at the point farthest from the first, simplify both halves */
function simplifyLoop(l, tol) { let fi = 0, fd = -1; l.forEach((q, i) => { const d = (q[0] - l[0][0]) ** 2 + (q[1] - l[0][1]) ** 2; if (d > fd) { fd = d; fi = i; } });
  const a = simplify(l.slice(0, fi + 1), tol), b = simplify([...l.slice(fi), l[0]], tol); return [...a.slice(0, -1), ...b.slice(0, -1)]; }
export function regionPolys(pos) {
  const polys = DE.land.map(p => p.map(([x, y]) => [wx(x), wz(y)]));
  const inside = (x, z) => polys.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
  const s = .12, xs = polys.flat().map(q => q[0]), zs = polys.flat().map(q => q[1]); const x0 = Math.min(...xs) - s, z0 = Math.min(...zs) - s;
  const nx = Math.ceil((Math.max(...xs) - x0) / s) + 2, nz = Math.ceil((Math.max(...zs) - z0) / s) + 2; const grid = new Array(nx * nz).fill(null);
  const cs = DE.cities.map(c => ({ reg: c.reg, p: pos[c.id] }));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + .5) * s, cz = z0 + (j + .5) * s; if (!inside(cx, cz)) continue;
    let best = null, bd = 1e9; for (const c of cs) { const d = (c.p[0] - cx) ** 2 + (c.p[1] - cz) ** 2; if (d < bd) { bd = d; best = c; } } grid[i * nz + j] = best.reg; }
  const at = (i, j) => i < 0 || j < 0 || i >= nx || j >= nz ? null : grid[i * nz + j];
  const out = {};
  for (const reg of Object.keys(DE.regions)) {
    const next = new Map(); const add = (a, b) => { const k = a.join(','); (next.get(k) || next.set(k, []).get(k)).push(b); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (at(i, j) !== reg) continue;
      if (at(i, j - 1) !== reg) add([i, j], [i + 1, j]); if (at(i + 1, j) !== reg) add([i + 1, j], [i + 1, j + 1]);
      if (at(i, j + 1) !== reg) add([i + 1, j + 1], [i, j + 1]); if (at(i - 1, j) !== reg) add([i, j + 1], [i, j]); }
    const loops = [];
    while (next.size) { const [k0] = next.keys(); let k = k0; const loop = []; let g = 0;
      do { const list = next.get(k); const b = list.pop(); if (!list.length) next.delete(k); loop.push(k.split(',').map(Number)); k = b.join(','); } while (k !== k0 && next.has(k) && g++ < 100000);
      if (loop.length > 8) loops.push(loop.map(([i, j]) => [x0 + i * s, z0 + j * s])); }
    const area = (p) => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
    loops.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))); const sgn = Math.sign(area(loops[0]));
    const want = Math.sign(area(polys[0])); /* match the land's winding so faces point up */
    out[reg] = loops.filter(l => Math.sign(area(l)) === sgn && Math.abs(area(l)) > .25).map(l => { const p = simplifyLoop(l, .09); return Math.sign(area(p)) === want ? p : p.reverse(); }).filter(p => p.length >= 3);
  }
  return out;
}

export function createStage(R, view, opt = {}) {
  R.look = LOOK_STAGE; const P = primitives(R);
  P.beam = R.mesh(new G().put(box(1, 1, 1, [1, 1, 1, 1]), 0, -.5, 0).out());
  P.tower = R.mesh(lathe([[.5, 0], [.32, .55], [.36, 1]], 32, [1, 1, 1, 1]).out());
  const add = (mesh, col, a = 1) => R.add(mesh, M4.id(), [...H(col), a], [0, 1, 0, 0]);
  const tint = (it, col, a = 1) => { it.tint = [...H(col), a]; };
  const W = { R, P, t: 0, cities: {}, lines: [], plants: [], regions: [], powered: new Set() };
  /* ground */
  R.add(R.mesh(new G().quad([-60, 0, -60], [-60, 0, 60], [60, 0, 60], [60, 0, -60], [...H(PAL.stage), 0]).out()), M4.id(), [1, 1, 1, 0], [0, 1, 0, 2]);

  const regions = new Set(view.regions); const activeCity = (id) => regions.has(DE.cities.find(c => c.id === id).reg);
  const geoPos = Object.fromEntries(DE.cities.map(c => [c.id, [wx(c.x), wz(c.y)]])); const diaPos = diagramLayout(.5);
  W.geoPos = geoPos; W.diaPos = diaPos;
  const TOP = .3, LOW = .14;
  /* region slabs */
  const RP = regionPolys(geoPos);
  /* raised terraces: each region in play stands on its own step, so borders read as edges without a mosaic */
  const regH = {}; view.regions.forEach((r, i) => { regH[r] = TOP + i * .07; });
  W.landPts = Object.values(RP).flat(2);
  for (const [reg, polys] of Object.entries(RP)) { const on = regions.has(reg), d = on ? regH[reg] : LOW; const g = new G();
    for (const p of polys) slab(p, d, [...H(on ? PAL.paper : PAL.stage3), 0], [...H(on ? PAL.stone : PAL.stage2), 0], g);
    const it = R.add(R.mesh(g.out()), T(0, d, 0), [1, 1, 1, 0], [0, 1, 0, 0]); W.regions.push({ it, d, on }); }

  /* current position and ground height of a city, blended between geography (t=0) and diagram (t=1) */
  const posOf = (id) => { const a = geoPos[id], b = diaPos[id]; return [lerp(a[0], b[0], W.t), lerp(a[1], b[1], W.t)]; };
  const regOf = Object.fromEntries(DE.cities.map(c => [c.id, c.reg])); const hOf = (id) => lerp(activeCity(id) ? regH[regOf[id]] : LOW, 0, W.t);
  W.posOf = posOf;
  const pathOf = (a, b) => { const A = geoPos[a], B = geoPos[b], A2 = diaPos[a], B2 = diaPos[b]; const o = octilinear(A2, B2); const c2 = o.length === 3 ? o[1] : [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2];
    const c1 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return [posOf(a), [lerp(c1[0], c2[0], W.t), lerp(c1[1], c2[1], W.t)], posOf(b)]; };

  /* ---------- cities ---------- */
  const owners = {}; view.players.forEach(p => p.cities.forEach(c => (owners[c] ||= []).push(p.co)));
  const BIG = ['berlin', 'hamburg', 'muenchen', 'koeln', 'frankfurt'];
  for (const c of DE.cities) { const on = activeCity(c.id); const s = BIG.includes(c.id) ? 1.75 : 1.35;
    const C = { id: c.id, on, s, plinth: add(P.cube, on ? PAL.paper3 : PAL.stage3), base: add(P.cube, on ? PAL.white : PAL.stone), floors: (owners[c.id] || []).map(co => ({ co, k: 1, it: add(P.cube, CO_BH[co].col) })),
      mast: add(P.cyl, PAL.ink2), lamp: add(P.octa, on ? PAL.stage3 : PAL.stage2) };
    W.cities[c.id] = C; }
  const FL = .15, BASE = .12;
  W.topOf = (id) => { const C = W.cities[id]; return hOf(id) + .05 + BASE + C.floors.reduce((a, f) => a + FL * f.k, 0); };
  function placeCity(C) { const [x, z] = posOf(C.id), h = hOf(C.id), s = C.s;
    C.plinth.m = T(x, h, z, 0, .44 * s, .05, .44 * s); C.base.m = T(x, h + .05, z, 0, .25 * s, BASE, .25 * s); let y = h + .05 + BASE;
    for (const f of C.floors) { f.it.m = T(x, y, z, 0, .25 * s, Math.max(.001, FL * f.k), .25 * s); y += FL * f.k; }
    const g = C.glow || 0; C.mast.m = T(x, y, z, 0, .028, .2 + g * .12, .028); C.lamp.m = T(x, y + .2 + g * .12, z, 0, .11 * (1 + g * 1.2), .13 * (1 + g * 1.2), .11 * (1 + g * 1.2)); }

  /* ---------- lines ---------- */
  const ownerOf = {}; view.players.forEach(p => p.links.forEach(([a, b]) => { ownerOf[a + '|' + b] = ownerOf[b + '|' + a] = p.co; }));
  const MAST = .52;
  function makeLine(a, b, cost, co) {
    const on = activeCity(a) && activeCity(b); const L = { a, b, cost, co, on, segs: [add(P.beam, PAL.ink), add(P.beam, PAL.ink)], joint: add(P.cyl, PAL.ink) };
    if (co) { const A = geoPos[a], B = geoPos[b]; const n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / .85));
      L.masts = Array.from({ length: n }, (_, i) => ({ f: (i + 1) / (n + 1), k: 1, pole: add(P.cyl, PAL.ink2), arm: add(P.cube, CO_BH[co].col) }));
      L.cables = Array.from({ length: n + 1 }, () => ({ k: 1, it: add(P.beam, CO_BH[co].col) })); }
    W.lines.push(L); return L; }
  for (const [a, b, cost] of DE.edges) makeLine(a, b, cost, ownerOf[a + '|' + b]);
  const along = (path, f) => { const l1 = Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]), l2 = Math.hypot(path[2][0] - path[1][0], path[2][1] - path[1][1]); const d = f * (l1 + l2);
    if (d <= l1) { const k = d / (l1 || 1); return [lerp(path[0][0], path[1][0], k), lerp(path[0][1], path[1][1], k), path[1][0] - path[0][0], path[1][1] - path[0][1]]; }
    const k = (d - l1) / (l2 || 1); return [lerp(path[1][0], path[2][0], k), lerp(path[1][1], path[2][1], k), path[2][0] - path[1][0], path[2][1] - path[1][1]]; };
  function placeLine(L) { const p = pathOf(L.a, L.b); const y = Math.max(hOf(L.a), hOf(L.b)) + .006; L.path = p; L.y = y;
    const unColA = L.on ? (W.t < .5 ? PAL.ink : PAL.stone) : PAL.stage3; const w = L.on ? .045 : .03;
    L.segs[0].m = beamM([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], w, .012); L.segs[1].m = beamM([p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], w, .012); L.joint.m = T(p[1][0], y - .006, p[1][1], 0, w, .012, w);
    for (const it of [...L.segs, L.joint]) tint(it, L.hi ? PAL.yellow : unColA);
    if (L.masts) { const tops = [];
      L.masts.forEach((m, i) => { const [x, z, dx, dz] = along(p, m.f); const ry = Math.atan2(-dz, dx); const hh = MAST * m.k;
        m.pole.m = T(x, y, z, 0, .035, Math.max(.001, hh), .035); m.arm.m = T(x, y + hh, z, ry + Math.PI / 2, .24 * Math.min(1, m.k * 1.4), .04, .05); tops.push([x, y + hh - .01, z]); });
      const ends = [[p[0][0], W.topOf(L.a), p[0][1]], ...tops, [p[2][0], W.topOf(L.b), p[2][1]]];
      L.cables.forEach((c, i) => { let q0 = ends[i], q1 = ends[i + 1]; if (L.rev) [q0, q1] = [q1, q0]; const q = [lerp(q0[0], q1[0], c.k), lerp(q0[1], q1[1], c.k), lerp(q0[2], q1[2], c.k)]; c.it.m = beamM(q0, c.k > .001 ? q : [q0[0] + 1e-3, q0[1], q0[2]], .035, .035); }); } }

  /* ---------- your plants beside your cities ---------- */
  const plantParts = (type) => { const p = [];
    const put = (mesh, col, m) => p.push({ mesh, col, m });
    if (type === 'coal' || type === 'hybrid') { put(P.cube, PAL.ink, T(0, 0, 0, 0, .2, .12, .14)); put(P.cyl, PAL.paper, T(-.05, 0, -.03, 0, .045, .3, .045)); put(P.cyl, PAL.paper, T(.04, 0, -.03, 0, .045, .24, .045)); }
    if (type === 'hybrid') put(P.cyl, PAL.blue, T(.16, 0, .04, 0, .12, .12, .12));
    if (type === 'oil') { put(P.cyl, PAL.blue, T(-.06, 0, 0, 0, .14, .14, .14)); put(P.cyl, PAL.blue, T(.1, 0, .02, 0, .11, .1, .11)); put(P.cube, PAL.paper, T(.02, 0, -.1, 0, .1, .07, .06)); }
    if (type === 'garbage') { put(P.cube, PAL.yellow, T(0, 0, 0, 0, .18, .14, .16)); put(P.cyl, PAL.ink, T(.05, .14, 0, 0, .04, .14, .04)); }
    if (type === 'uranium') { put(P.tower, PAL.paper, T(0, 0, 0, 0, .22, .3, .22)); put(P.cube, PAL.red, T(.15, 0, .05, 0, .12, .1, .12)); }
    if (type === 'eco') { put(P.cyl, PAL.paper, T(0, 0, 0, 0, .025, .34, .025)); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3; p.push({ mesh: P.beam, col: PAL.green, m: beamM([0, .34, .02], [Math.cos(a) * .17, .34 + Math.sin(a) * .17, .02], .03, .012) }); } put(P.cube, PAL.green, T(.12, 0, .08, 0, .14, .02, .1)); }
    return p; };
  view.players.forEach((pl, pi) => { pl.plants.forEach((pp, k) => { if (!pl.cities.length) return; const type = (opt.plantType || (() => 'coal'))(pp.n);
    const city = pl.cities[k % pl.cities.length]; const ang = pi * 1.05 + k * 2.2 + .6; const parts = plantParts(type).map(q => ({ ...q, it: add(q.mesh, q.col) }));
    W.plants.push({ city, ox: Math.cos(ang) * .46, oz: Math.sin(ang) * .46, parts, owner: pl.co }); }); });
  function placePlant(pp) { const [x, z] = posOf(pp.city); const base = T(x + pp.ox, hOf(pp.city), z + pp.oz); for (const q of pp.parts) q.it.m = M4.mul(base, q.m); }

  /* ---------- layout (called whenever t or anything animated changes) ---------- */
  W.layout = () => { for (const r of W.regions) { const s = Math.max(.001, 1 - W.t); r.it.m = T(0, r.d * s, 0, 0, 1, s, 1); r.it.ex = [0, 1 - W.t * .999, 0, 0]; }
    Object.values(W.cities).forEach(placeCity); W.lines.forEach(placeLine); W.plants.forEach(placePlant); R.invalidate(); };
  W.layout();

  /* ---------- geography ⇄ diagram: slabs sink, cities slide and snap to the grid ---------- */
  W.morph = (to, ms = 1100) => { const from = W.t; const stop = R.hold(); return tween(D.reduced ? 0 : ms, k => { W.t = lerp(from, to, k); W.layout(); }, { ease: 'inout' }).then(stop); };
  W.setT = (t) => { W.t = t; W.layout(); };

  /* ---------- construction: masts rise one by one, cables run mast to mast, the tower gains a floor ---------- */
  W.build = async (co, from, to, o = {}) => { const stop = R.hold();
    const old = W.lines.find(l => (l.a === from && l.b === to) || (l.a === to && l.b === from)); let L = old;
    if (old && !old.co) { [...old.segs, old.joint].forEach(it => it.visible = true); L = makeLine(old.a, old.b, old.cost, co); W.lines.splice(W.lines.indexOf(old), 1); [...old.segs, old.joint].forEach(it => R.remove(it)); }
    const rev = L && L.a !== from; if (L && L.masts) { L.masts.forEach(m => m.k = 0); L.cables.forEach(c => c.k = 0); W.layout();
      const ms = rev ? [...L.masts].reverse() : L.masts; const cs = rev ? [...L.cables].reverse() : L.cables;
      for (const m of ms) await tween(D.reduced ? 0 : 260, k => { m.k = k; W.layout(); }, { ease: 'inout' });
      L.rev = rev; for (const c of cs) {
        await tween(D.reduced ? 0 : 240, k => { c.k = k; W.layout(); }, { ease: 'inout' }); } }
    const C = W.cities[to]; const f = { co, k: 0, it: add(P.cube, CO_BH[co].col) }; C.floors.push(f);
    await tween(D.reduced ? 0 : 520, k => { f.k = k; W.layout(); }, { ease: 'inout' });
    await W.blink(to); stop(); };
  W.blink = async (id) => { const C = W.cities[id]; for (let i = 0; i < 2; i++) { tint(C.lamp, PAL.yellow); R.invalidate(); await tween(D.reduced ? 0 : 160, () => {}); tint(C.lamp, W.powered.has(id) ? PAL.yellow : PAL.stage3); R.invalidate(); await tween(D.reduced ? 0 : 120, () => {}); } };
  /* power: lamps light one after another along the network, cables flash */
  W.light = async (ids, co) => { const stop = R.hold();
    for (const id of ids) { const C = W.cities[id]; W.powered.add(id); tint(C.lamp, PAL.yellow); tint(C.plinth, PAL.yellow); C.lamp.ex = [1, 1, .4, 0];
      await tween(D.reduced ? 0 : 420, k => { C.glow = k; W.layout(); }, { ease: 'out' }); }
    const mine = W.lines.filter(l => l.co === co); for (let r = 0; r < 2; r++) { mine.forEach(l => l.cables.forEach(c => tint(c.it, PAL.yellow))); R.invalidate(); await tween(D.reduced ? 0 : 220, () => {});
      mine.forEach(l => l.cables.forEach(c => tint(c.it, CO_BH[co].col))); R.invalidate(); await tween(D.reduced ? 0 : 160, () => {}); }
    stop(); };
  W.unlight = () => { W.powered.clear(); Object.values(W.cities).forEach(C => { C.glow = 0; tint(C.plinth, C.on ? PAL.paper3 : PAL.stage3); tint(C.lamp, C.on ? PAL.stage3 : PAL.stage2); C.lamp.ex = [0, 1, 0, 0]; }); W.layout(); R.invalidate(); };
  W.highlight = (pairs) => { const set = new Set(pairs.map(([a, b]) => a + '|' + b)); W.lines.forEach(l => { l.hi = set.has(l.a + '|' + l.b) || set.has(l.b + '|' + l.a); }); W.layout(); };

  /* ---------- projection helpers and camera framing ---------- */
  W.project = (id) => { const [x, z] = posOf(id); return R.project([x, W.topOf(id) + .34, z]); };
  W.projectBase = (id) => { const [x, z] = posOf(id); return R.project([x, hOf(id), z]); };
  W.projectLine = (L) => { const p = L.path, m = along(p, .5); return R.project([m[0], L.y + .02, m[1]]); };
  const fit = (pts, aspect, pitch, pad, minSpan) => { const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, z0 = Math.min(...zs) - pad, z1 = Math.max(...zs) + pad;
    const fov = .3; const span = Math.max(minSpan, (x1 - x0) / aspect, (z1 - z0) * Math.sin(pitch) + .9); return { tx: (x0 + x1) / 2, tz: (z0 + z1) / 2 + .7, ty: 0, fov, pitch, yaw: -.06, dist: 1.05 * span / (2 * Math.tan(fov / 2)) }; };
  W.frameAll = (aspect, mode = 'geo') => mode === 'geo' ? fit(W.landPts, aspect, .86, .15, 6) : fit(Object.values(diaPos), aspect, .86, .6, 6);
  W.frameIds = (ids, aspect, mode = 'diagram') => fit(ids.map(i => (mode === 'geo' ? geoPos : diaPos)[i]), aspect, .92, 1.6, 8);
  W.frameCity = (id, mode = 'geo') => { const p = (mode === 'geo' ? geoPos : diaPos)[id]; return { tx: p[0], tz: p[1] + .2, ty: 0, fov: .3, pitch: .62, yaw: -.5, dist: 15 }; };
  return W;
}
