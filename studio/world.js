/* GM2 studio — the diorama world: builds the scene from a game state and a look. */
import { M4, hex } from './gl.js';
import * as K from './geo.js';
import { DE, CITY, COMPANIES, owners, rng, plant } from './state.js';
import { tween, D, SPRING, cue, lerp, wait } from './director.js';

export const SC = .02, CX = 374, CZ = 473;
export const wx = (x) => (x - CX) * SC, wz = (y) => (y - CZ) * SC;
const BIG = new Set(['berlin', 'hamburg', 'muenchen', 'koeln', 'frankfurt']);

function pip(p, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; }

export function createWorld(R, look, S, opt = {}) {
  const W = { R, look, S, items: { city: {}, sockets: {}, net: [], extra: [] }, meshes: {}, tier: opt.tier || 'high' };
  const L = look, c = Object.fromEntries(Object.entries(L.c).map(([k, v]) => [k, hex(v)]));
  const tint = (h, a = 1) => { const v = hex(h); v[3] = a; return v; };
  const land = DE.land.map(poly => poly.map(([x, y]) => [wx(x), wz(y)]));

  function setLook() {
    R.look = { ...L, terr: terrUniforms() };
  }
  function terrUniforms() {
    const pos = new Float32Array(32), col = new Float32Array(24); const order = L.regionOrder;
    order.forEach((r, i) => { const cs = DE.cities.filter(q => q.reg === r); const mx = cs.reduce((a, q) => a + wx(q.x), 0) / cs.length, mz = cs.reduce((a, q) => a + wz(q.y), 0) / cs.length;
      pos.set([mx, mz, 0, 0], i * 4); col.set(hex(L.terr[i]).slice(0, 3), i * 3); });
    return { pos, col, n: order.length };
  }
  setLook(); R.look.field = new Float32Array(L.field.flatMap(h => hex(h).slice(0, 3)));

  /* ---------- static scene ---------- */
  const m = (g) => R.mesh(g.out());
  W.meshes.table = m(K.plane(60, 60, hex(L.table), new K.G(), -.36));
  R.add(W.meshes.table, M4.id(), [1, 1, 1, 0], [0, 1, 0, L.tableMode]);
  const slabG = new K.G(); for (const p of land) K.slab(p, .36, c.land, c.landSide, slabG);
  W.meshes.slab = m(slabG); R.add(W.meshes.slab, M4.id(), [1, 1, 1, 0], [0, 1, 0, 1]);
  /* ---------- terrain dressing: rivers (lon/lat, projected like the cities), sea, hills ---------- */
  const pj = (lon, lat) => [wx((lon - 5.6) * 75.6), wz((55.1 - lat) * 120)];
  const RIVERS = {
    rhine: [[7.59, 47.56], [7.95, 48.3], [8.2, 48.95], [8.47, 49.49], [8.27, 50.0], [7.75, 50.1], [7.6, 50.36], [7.25, 50.7], [6.96, 50.94], [6.78, 51.23], [6.76, 51.43], [6.4, 51.75], [6.1, 51.9]],
    elbe: [[14.25, 50.88], [13.74, 51.05], [13.3, 51.3], [12.65, 51.85], [11.9, 51.95], [11.63, 52.13], [11.9, 52.6], [11.5, 53.05], [10.6, 53.4], [9.99, 53.55], [9.4, 53.65], [8.9, 53.85], [8.6, 53.95]],
    danube: [[8.5, 47.95], [9.4, 48.2], [9.99, 48.4], [10.9, 48.72], [11.5, 48.75], [12.1, 49.02], [12.6, 48.85], [13.46, 48.57], [13.8, 48.45]],
    weser: [[9.65, 51.4], [9.45, 51.75], [9.1, 52.2], [9.05, 52.6], [8.8, 53.08], [8.55, 53.45], [8.5, 53.6]],
    main: [[11.5, 50.1], [10.9, 49.95], [10.2, 49.85], [9.93, 49.79], [9.6, 49.9], [9.15, 50.0], [8.68, 50.11], [8.27, 50.0]],
  };
  const riverPts = Object.values(RIVERS).map(r => r.map(([lo, la]) => pj(lo, la)));
  const waterCol = hex(L.c.water || '#7FA6B5');
  const rivG = new K.G(); riverPts.forEach(pts => rivG.put(K.polyRibbon(pts, .07, [waterCol[0], waterCol[1], waterCol[2], 0])));
  W.meshes.rivers = m(rivG); R.add(W.meshes.rivers, M4.id(), [1, 1, 1, 0], [0, 1, 0, 3]).noShadow = true;
  // North Sea + Baltic: a water plate below the land top, north of the coast
  // (no sea: owner decision, review of Phase 4 — the board is the land only)
  const nearRiver = (p, d) => riverPts.some(pts => pts.some((a, i) => { if (i === pts.length - 1) return false; const b = pts[i + 1]; const dx = b[0] - a[0], dz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]) < d; }));
  // hills: Black Forest, Swabian Jura, Alps foothills, Harz, Thuringian Forest, Erzgebirge
  { const R2 = rng(99); const HILLS = [[8.1, 48.1, .9, 7], [9.4, 48.4, .7, 5], [10.8, 47.6, 1.1, 8, true], [12.3, 47.7, 1.1, 8, true], [11.0, 47.55, .9, 6, true], [10.6, 51.75, .55, 4], [10.8, 50.65, .6, 5], [13.0, 50.55, .7, 5], [7.9, 49.4, .55, 4], [8.6, 50.4, .5, 4]];
    const foot = hex(L.c.land), top = hex(L.c.hillTop || '#8F9A6A'); const hg = new K.G();
    for (const [lo, la, rad, cnt, snow] of HILLS) { const [cx, cz] = pj(lo, la); for (let i = 0; i < cnt; i++) { const a = R2() * 6.28, d = Math.sqrt(R2()) * rad; const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (!land.some(poly => pip([x, z], poly))) continue; if (DE.cities.some(q => Math.hypot(wx(q.x) - x, wz(q.y) - z) < .5)) continue; if (nearRiver([x, z], .2)) continue;
      const r = .2 + R2() * .26, h = .05 + R2() * .07 + (snow ? .07 : 0); hg.put(K.facetHill(r, h, foot, top, (R2() * 1e6) | 0, snow && h > .12), x, 0, z, R2() * 6, 1, 1, .75 + R2() * .4); } }
    W.meshes.hills = m(hg); R.add(W.meshes.hills, M4.id()); }
  // trees (forest clusters), keep clear of cities
  const R1 = rng(7), trees = [K.tree(c, 1), K.tree(c, 2), K.tree(c, 3)].map(m);
  const nTrees = { high: 1400, medium: 700, low: 250 }[W.tier];
  const clusters = Array.from({ length: 60 }, () => [lerp(-6, 6, R1()), lerp(-7.6, 7.6, R1())]);
  let placed = 0, guard = 0;
  while (placed < nTrees && guard++ < nTrees * 20) {
    const cl = clusters[R1() * clusters.length | 0]; const p = [cl[0] + (R1() - .5) * 1.1, cl[1] + (R1() - .5) * 1.1];
    if (!land.some(poly => pip(p, poly))) continue;
    if (DE.cities.some(q => Math.hypot(wx(q.x) - p[0], wz(q.y) - p[1]) < .42)) continue; if (nearRiver(p, .09)) continue;
    const s = .8 + R1() * .6; R.add(trees[R1() * 3 | 0], M4.trs(p[0], 0, p[1], R1() * 6, s)); placed++;
  }
  // city plinths + sockets
  W.meshes.plinth = m(K.plinth(c)); W.meshes.socket = m(K.socket(c));
  W.cityPos = (id) => [wx(CITY[id].x), 0, wz(CITY[id].y)];
  W.socketPos = (id, k) => { const [x, , z] = W.cityPos(id); const a = -Math.PI / 2 + (k - 1) * .62; return [x + Math.cos(a) * .19, .018, z + Math.sin(a) * .19]; };
  for (const q of DE.cities) {
    const [x, , z] = W.cityPos(q.id); R.add(W.meshes.plinth, M4.trs(x, 0, z, 0, BIG.has(q.id) ? 1.12 : 1));
  }
  W.meshes.sky = {}; W.meshes.stage = {};
  /* regional architecture: brick north, grey east, brick + half-timber west/centre, white walls and red roofs in the south */
  const REG_PAL = { N: ['#B8664A', '#A65A42', '#3E3A3A', '#5A4E48'], O: ['#D8D4CC', '#C4BEB2', '#5E5853', '#8E877E'], W: ['#A96B4F', '#C9AE90', '#4A4240', '#6C625A'],
    M: ['#EDE2CC', '#D9C6A4', '#7A4E3A', '#9C8A72'], SW: ['#F2EEE6', '#E8E0D0', '#B5523A', '#C98E6E'], SO: ['#F4F0E8', '#ECE4D4', '#C2603F', '#D7A27E'] };
  const CITY_LM = { koeln: 'twin', berlin: 'tv', duisburg: 'chimney', essen: 'chimney', dortmund: 'chimney', muenchen: 'onion' };
  const REG_LM = { N: 'spire', W: 'spire', SW: 'spire', SO: 'onion', M: null, O: null };
  const regionKit = (reg, id) => { const lm = (id && CITY_LM[id]) || REG_LM[reg] || null;
    if (L.dir !== 'A' || !REG_PAL[reg]) return { ...c, landmark: lm };
    const k = L.id === 'A-dusk' ? .62 : 1; const h = (x) => hex(x).map((v, i) => i < 3 ? v * k : v);
    const [w1, w2, rf, rt] = REG_PAL[reg];
    return { ...c, house1: h(w1), house2: h(w2), roof: h(rf), roofTop: h(rt), landmark: lm, copper: reg === 'N' || reg === 'W', slab: reg === 'O', beams: reg === 'M', beam: h('#4A3424'),
      lmWall: reg === 'SW' || reg === 'SO' ? h('#F4F0E6') : reg === 'N' || reg === 'W' ? h('#A65A42') : h(w1), lmRoof: reg === 'SW' ? h('#4A4648') : h(rf) }; };
  W.regionKit = regionKit;

  /* ---------- dynamic: cities, sockets, networks ---------- */
  W.rebuild = (S2 = W.S) => {
    W.S = S2;
    for (const k in W.items.city) R.remove(W.items.city[k]); for (const k in W.items.sockets) W.items.sockets[k].forEach(i => R.remove(i));
    W.items.net.forEach(i => R.remove(i)); W.items.city = {}; W.items.sockets = {}; W.items.net = [];
    for (const q of DE.cities) {
      const inPlay = S2.regions.includes(q.reg); const ow = owners(S2, q.id); const stage = Math.min(3, ow.length + (BIG.has(q.id) ? 1 : 0));
      const key = q.id + ':' + stage; if (!W.meshes.sky[key]) W.meshes.sky[key] = m(K.skyline(q.id.length * 977 + q.x | 0, stage, regionKit(q.reg, q.id), BIG.has(q.id)));
      const [x, , z] = W.cityPos(q.id);
      W.items.city[q.id] = R.add(W.meshes.sky[key], M4.trs(x, .02, z, 0, inPlay ? 1 : .8), [1, 1, 1, 0], [L.windowEmit * (inPlay ? 1 : .2), inPlay ? 1 : .55, 0, 0]);
      if (L.windowEmit > .2 && inPlay) (W.items.sockets[q.id + ':pool'] = [R.add(W.meshes.pool, M4.trs(x, .004, z, 0, .55 + ow.length * .12), [1, 1, 1, 0], [L.windowEmit * (.12 + ow.length * .08), .14 + ow.length * .05, 0, 0])]);
      W.items.sockets[q.id] = [0, 1, 2].map(k => {
        const o = ow[k]; const locked = k >= S2.step; const col = o ? tint(COMPANIES[o.co].col) : tint(locked ? L.c.locked : L.c.socket);
        const [sx, sy, sz] = W.socketPos(q.id, k); return R.add(W.meshes.socket, M4.trs(sx, sy - (locked && !o ? .015 : 0), sz), col, [o ? .0 : 0, inPlay ? 1 : .5, 0, 0]);
      });
    }
    buildNetworks(S2);
    R.invalidate();
  };
  W.meshes.pylon = m(K.pylon(c)); W.meshes.cable = m(K.cable()); W.meshes.ribbon = m(K.ribbon(.07)); W.meshes.strip = m(K.ribbon(.05));
  W.meshes.pool = m(K.disc(.42, [1, .78, .45, 0], 28, 1));
  function linkOwners(S2) { const map = new Map(); S2.players.forEach(p => (p.links || []).forEach(([a, b]) => { const k = a < b ? a + '|' + b : b + '|' + a; if (!map.has(k)) map.set(k, []); map.get(k).push(p); })); return map; }
  W.linkGeom = (a, b, idx, n) => { // returns segments for a link with parallel offset
    const A = W.cityPos(a), B = W.cityPos(b); const dx = B[0] - A[0], dz = B[2] - A[2], len = Math.hypot(dx, dz); const ux = dx / len, uz = dz / len; const off = (idx - (n - 1) / 2) * .09;
    const ox = -uz * off, oz = ux * off; const s0 = .3 / len, s1 = 1 - .3 / len;
    return { A: [A[0] + dx * s0 + ox, 0, A[2] + dz * s0 + oz], B: [A[0] + dx * s1 + ox, 0, A[2] + dz * s1 + oz], ang: Math.atan2(-dz, dx), len: len * (s1 - s0) };
  };
  /* a thin box from point a to point b (any direction) — used for cables and the drop into a city's socket */
  const segM = (a, b, th = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1e-6; const x = [dx / l, dy / l, dz / l];
    let up = Math.abs(x[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let z = [x[1] * up[2] - x[2] * up[1], x[2] * up[0] - x[0] * up[2], x[0] * up[1] - x[1] * up[0]]; const zl = Math.hypot(...z); z = z.map(v => v / zl);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return new Float32Array([x[0] * l, x[1] * l, x[2] * l, 0, y[0] * th, y[1] * th, y[2] * th, 0, z[0] * th, z[1] * th, z[2] * th, 0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1]); };
  W.segM = segM;
  function addLink(p, g, opts = {}) {
    const col = tint(COMPANIES[p.co].col); const out = []; const al = opts.alpha ?? 1;
    if (L.net === 'pylon') {
      const n = Math.max(1, Math.round(g.len / .62)); const pts = [];
      for (let i = 0; i <= n; i++) { const k = i / n; pts.push([lerp(g.A[0], g.B[0], k), 0, lerp(g.A[2], g.B[2], k)]); }
      pts.forEach(pt => { const it = R.add(W.meshes.pylon, M4.trs(pt[0], 0, pt[2], g.ang + Math.PI / 2, 1.35, 1.5, 1.35), [1, 1, 1, 0], [0, al, 0, 0]); it.kind = 'pylon'; out.push(it); });
      const top = (pt) => [pt[0], .385, pt[2]]; const segs = [];
      for (let i = 0; i < n; i++) segs.push([top(pts[i]), top(pts[i + 1])]);
      // the line drops from the first/last mast straight into this company's socket in the city: no gap between grid and town
      if (opts.sa) segs.unshift([[opts.sa[0], .045, opts.sa[2]], top(pts[0])]);
      if (opts.sb) segs.push([top(pts[n]), [opts.sb[0], .045, opts.sb[2]]]);
      for (const [a, b] of segs) { const mm = segM(a, b, 1); const it = R.add(W.meshes.cable, mm, col, [L.windowEmit * .8, al, 0, 0]); it.kind = 'cable'; it.seg = [a, b]; out.push(it); }
    } else {
      const mm = M4.trs(g.A[0], .012, g.A[2], g.ang, 1); mm[0] *= g.len; mm[2] *= g.len;
      out.push(R.add(W.meshes.ribbon, mm, col, [L.net === 'glow' ? 1.1 : 0, al, 0, 0]));
    }
    return out;
  }
  const sockOf = (S2, city, p) => { const k = owners(S2, city).indexOf(p); return k >= 0 ? W.socketPos(city, k) : null; };
  function buildNetworks(S2) { W.linkItems = {}; const lo = linkOwners(S2); for (const [k, ps] of lo) { const [a, b] = k.split('|'); ps.forEach((p, i) => { const its = addLink(p, W.linkGeom(a, b, i, ps.length), { sa: sockOf(S2, a, p), sb: sockOf(S2, b, p) }); W.items.net.push(...its); (W.linkItems[k] ??= {})[p.id] = its; }); } }
  W.sockOf = sockOf;
  W.linkKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  W.meshes.beam = m(K.lathe([[.05, 0], [.012, 1]], 10, [1, .85, .55, 0], new K.G(), true, () => 1));
  W.meshes.orb = m(K.ico(.07, [1, 1, 1, 1], 1));
  W.items.lit = [];
  W.litPool = (id) => { const [x, , z] = W.cityPos(id); const it = R.add(W.meshes.pool, M4.trs(x, .006, z, 0, .9), [1, 1, 1, 0], [1.1, .34, 0, 0]); W.items.lit.push(it); R.invalidate(); return it; };
  W.clearLit = () => { W.items.lit.forEach(i => R.remove(i)); W.items.lit = []; };
  /* a city switching on: expanding light ring, rising beam, windows on */
  W.burst = async (id, col) => {
    const [x, , z] = W.cityPos(id); const c = hex(col); c[3] = 1; const stop = R.hold();
    const ring = R.add(W.meshes.pool, M4.trs(x, .03, z, 0, .2), [1, 1, 1, 0], [2.5, .9, 0, 0]);
    const beam = R.add(W.meshes.beam, M4.trs(x, .02, z, 0, 1, .01, 1), [1, 1, 1, 0], [3, .85, 0, 0]);
    const sky = W.items.city[id]; const e0 = sky ? sky.ex[0] : 0;
    await tween(D.reduced ? 0 : 700, k => { ring.m = M4.trs(x, .03, z, 0, .2 + 1.6 * k); ring.ex = [2.5 * (1 - k), .9 * (1 - k), 0, 0];
      beam.m = M4.trs(x, .02, z, 0, 1, 2.2 * Math.sin(Math.PI * Math.min(1, k * 1.2)) + .01, 1); beam.ex = [3, .85 * (1 - k * .7), 0, 0];
      if (sky) sky.ex = [lerp(e0, 2, Math.min(1, k * 2)), sky.ex[1], 0, 0]; }, { ease: 'out' });
    R.remove(ring); R.remove(beam); stop();
  };

  W.addLink = addLink;

  /* ---------- overlays used by interactions ---------- */
  W.meshes.ring = m(K.disc(.3, [1, 1, 1, 1], 32)); W.meshes.dot = m(K.disc(.06, [1, 1, 1, 1], 16));
  W.glowCity = (id, col, a = .5, r = 1) => { const [x, , z] = W.cityPos(id); return R.add(W.meshes.ring, M4.trs(x, .025, z, 0, r * 1.15), tint(col), [1, a, 0, 0]); };
  W.stagePos = [6.2, 0, -4.4];
  W.stagePlant = (n) => { const p = plant(n); const key = p.type; if (!W.meshes.stage[key]) W.meshes.stage[key] = m(K.plantModel(p.type, { ...c, tint: hex('#F26A1B') }));
    return R.add(W.meshes.stage[key], M4.trs(W.stagePos[0], .1, W.stagePos[2], -.6, 1.25), tint('#F26A1B'), [0, 1, 0, 0]); };
  W.plantMesh = (type) => { if (!W.meshes.stage[type]) W.meshes.stage[type] = m(K.plantModel(type, { ...c, tint: hex('#F26A1B') })); return W.meshes.stage[type]; };
  W.coinMesh = () => W.meshes.coin || (W.meshes.coin = m(K.coin(c)));
  W.figMesh = (r) => (W.meshes['fig' + r] ||= m(K.FIG[r](c)));

  /* grow a skyline one stage with overshoot (used by build commit) */
  W.growCity = async (id) => {
    const it = W.items.city[id]; if (!it) return; const base = it.m.slice(); const stop = R.hold();
    await tween(D.reduced ? 0 : 520, (k) => { const s = k; const mm = base.slice(); mm[5] = base[5] * Math.max(.05, s); it.m = mm; }, { spring: SPRING.light });
    stop(); R.invalidate();
  };
  /* ---------- construction: a line is erected pylon by pylon, then the city rises building by building ---------- */
  const dust = (x, z, k0 = 1) => { const it = R.add(W.meshes.pool, M4.trs(x, .01, z, 0, .1), [1, 1, 1, 0], [0, .5, 0, 0]); it.tint = [...hex(L.c.plinth).slice(0, 3), 0];
    return tween(D.reduced ? 0 : 520, k => { it.m = M4.trs(x, .01, z, 0, .1 + .5 * k * k0); it.ex = [0, .5 * (1 - k), 0, 0]; }, { ease: 'out' }).then(() => R.remove(it)); };
  W.erectLink = async (p, a, b) => {
    const g = W.linkGeom(a, b, 0, 1); const its = addLink(p, g, { sa: sockOf(W.S, a, p), sb: sockOf(W.S, b, p) || W.socketPos(b, owners(W.S, b).length) }); const stop = R.hold();
    const base = its.map(i => i.m.slice()); its.forEach(i => i.visible = false);
    const strips = its.filter(i => i.mesh === W.meshes.strip || i.mesh === W.meshes.ribbon), pylons = its.filter(i => i.mesh === W.meshes.pylon), cables = its.filter(i => i.mesh === W.meshes.cable);
    // 1 right-of-way draws along the ground
    for (const it of strips) { const b0 = base[its.indexOf(it)]; it.visible = true; await tween(D.reduced ? 0 : 420, k => { const m = b0.slice(); m[0] *= Math.max(.001, k); m[2] *= Math.max(.001, k); it.m = m; }, { ease: 'inout' }); }
    // 2 pylons drop in one by one, heavy landing + dust
    for (let j = 0; j < pylons.length; j++) { const it = pylons[j], b0 = base[its.indexOf(it)]; it.visible = true; cue('build.pylon');
      const drop = tween(D.reduced ? 0 : 340, k => { const m = b0.slice(); m[13] = b0[13] + (1 - k) * .9; it.m = m; }, { spring: SPRING.heavy });
      setTimeout(() => dust(b0[12], b0[14], .8), D.reduced ? 0 : 160 / Math.max(.25, D.speed || 1)); await (j === pylons.length - 1 ? drop : wait(D.reduced ? 0 : 150)); }
    // 3 cables string from tower to tower
    for (const it of cables) { const [s0, s1] = it.seg; it.visible = true;
      await tween(D.reduced ? 0 : 200, k => { it.m = segM(s0, [lerp(s0[0], s1[0], Math.max(.01, k)), lerp(s0[1], s1[1], Math.max(.01, k)), lerp(s0[2], s1[2], Math.max(.01, k))]); }, { ease: 'out' }); }
    stop(); return its;
  };
  W.raiseCity = async (id) => {
    const q = CITY[id]; const it = W.items.city[id]; if (!it) return; const stage = Math.min(3, owners(W.S, id).length + (BIG.has(id) ? 1 : 0));
    const parts = K.skylineParts(q.id.length * 977 + q.x | 0, stage, regionKit(q.reg, id), BIG.has(id)); const [x, , z] = W.cityPos(id); const stop = R.hold();
    it.visible = false; const items = parts.map(pt => ({ pt, item: R.add(m(pt.g), M4.trs(x, .02, z, 0, 1, .001, 1), [1, 1, 1, 0], [0, 1, 0, 0]) }));
    items.sort((a, b) => Math.hypot(b.pt.x, b.pt.z) - Math.hypot(a.pt.x, a.pt.z)); // outskirts first, the tall centre last
    // socket stamp
    const sk = (W.items.sockets[id] || []).find(s => s.tint[3] === 1 && s.tint[0] !== hex(L.c.socket)[0]); dust(x, z, 1.6);
    const growOne = (o, d) => tween(D.reduced ? 0 : 380, k => { o.item.m = M4.trs(x, .02, z, 0, 1, Math.max(.001, k), 1); }, { spring: SPRING.heavy, delay: d });
    await Promise.all(items.map((o, i) => growOne(o, i * 90)));
    // windows switch on, then hand back to the merged city mesh
    await tween(D.reduced ? 0 : 500, k => { items.forEach(o => o.item.ex = [L.windowEmit + 1.4 * Math.sin(Math.PI * k), 1, 0, 0]); });
    items.forEach(o => R.remove(o.item)); it.visible = true; stop(); R.invalidate(); cue('build.city', id);
  };
  /* ---------- level of detail: far away the network is a clean ribbon, close up you see pylons ---------- */
  W.lodFar = null;
  W.lod = (dist) => { const far = dist > 12.5; if (far === W.lodFar) return; W.lodFar = far;
    for (const it of R.items) { if (it.kind === 'cable' && it.seg) it.m = segM(it.seg[0], it.seg[1], far ? 2.4 : 1); if (it.kind === 'yard') it.visible = !far; } R.invalidate(); };
  /* ---------- plant yards: each company's plants stand as miniatures beside its home city ---------- */
  W.items.yards = [];
  function buildYards(S2) {
    W.items.yards.forEach(i => R.remove(i)); W.items.yards = [];
    for (const p of S2.players) { if (!p.cities.length || !p.plants.length) continue; const home = W.cityPos(p.cities[0]); const col = tint(COMPANIES[p.co].col);
      // put the yard on the side away from the player's network centre
      const cx = p.cities.reduce((a, c) => a + W.cityPos(c)[0], 0) / p.cities.length, cz = p.cities.reduce((a, c) => a + W.cityPos(c)[2], 0) / p.cities.length;
      let dx = home[0] - cx, dz = home[2] - cz; if (Math.hypot(dx, dz) < .1) { dx = home[0]; dz = home[2]; } const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const yx = home[0] + dx * .62, yz = home[2] + dz * .62; const px = -dz, pz = dx;
      { const it = R.add(W.meshes.yardPad, M4.trs(yx, .004, yz, Math.atan2(-dz, dx), 1, 1, 1), col, [0, 1, 0, 0]); it.kind = 'yard'; W.items.yards.push(it); }
      p.plants.forEach((pl, i) => { const n = pl.n ?? pl; const q = plant(n); const off = (i - (p.plants.length - 1) / 2) * .3;
        const it = R.add(W.plantMesh(q.type), M4.trs(yx + px * off, .012, yz + pz * off, Math.atan2(-dz, dx) + .3, .34), col, [0, 1, 0, 0]); it.kind = 'yard'; W.items.yards.push(it); });
    }
  }
  W.meshes.yardPad = m((() => { const g = new K.G(); K.box(1.05, .012, .32, [...hex(L.c.plinth).slice(0, 3), 0], 0, g); g.put(K.box(1.07, .006, .34, [1, 1, 1, 1]), 0, -.002, 0); return g; })());
  /* ---------- vehicles (static in Phase 4; they move in Phase 6) ---------- */
  W.vehicles = []; if (opt.vehicles) { const t = tint('#5C6670'); const ship = m(K.tanker(c, hex('#3D4E5E'))); const [sx, sz] = pj(8.2, 54.15); R.add(ship, M4.trs(sx, -.05, sz, .4, 1));
    const [s2x, s2z] = pj(12.4, 54.45); R.add(ship, M4.trs(s2x, -.05, s2z, -.2, .85));
    const A = W.cityPos('essen'), B = W.cityPos('dortmund'); const ang = Math.atan2(-(B[2] - A[2]), B[0] - A[0]); const mx = (A[0] + B[0]) / 2, mz = (A[2] + B[2]) / 2; const off = [Math.sin(ang) * .28, Math.cos(ang) * .28];
    R.add(m(K.rails(Math.hypot(B[0] - A[0], B[2] - A[2]) * .9)), M4.trs(mx + off[0], .004, mz + off[1], ang, 1));
    const loco = m(K.trainCar(c, hex('#8C2F2A'), true)), wag = m(K.trainCar(c, hex('#5A5048'), false));
    [loco, wag, wag].forEach((mm, i) => { const d = (i - 1) * .31; R.add(mm, M4.trs(mx + off[0] + Math.cos(ang) * d, .012, mz + off[1] - Math.sin(ang) * d, ang, 1)); });
    const tr = m(K.truck(c, hex('#C9A227'))); const L1 = W.cityPos('leipzig'); R.add(tr, M4.trs(L1[0] + .32, .004, L1[2] + .18, .6, 1)); R.add(tr, M4.trs(L1[0] + .5, .004, L1[2] + .3, .6, 1)); }
  const rebuild0 = W.rebuild; W.rebuild = (S2 = W.S) => { rebuild0(S2); buildYards(S2); W.lodFar = null; W.lod(R.cam.dist); };
  W.rebuild(S);
  return W;
}

/* ---------- camera: player-owned orbit with soft limits ---------- */
export function attachCamera(R, el, o = {}) {
  const on = (t, f, x) => el.addEventListener(t, f, { ...x, signal: R.signal }); /* die with the renderer: a kept canvas must not keep old boards */
  const cam = R.cam, tgt = { ...cam }; const lim = { dist: [4.5, 24], pitch: [.45, 1.32], x: [-7, 8], z: [-8.5, 8.5], ...(o.lim || {}) };
  /* free camera on every map: any heading, tilt from near-level to straight down, never from below */
  lim.pitch = [Math.min(lim.pitch[0], .22), Math.max(lim.pitch[1], 1.48)]; lim.dist = lim.dist.slice();
  let touched = false; const ptrs = new Map(); let last = null;
  const clamp = (v, [a, b]) => Math.min(b, Math.max(a, v));
  const soft = (v, [a, b]) => v < a ? a - (a - v) * .35 : v > b ? b + (v - b) * .35 : v; // rubber band while dragging
  let running = false, flight = 0;
  function loop() { running = true; const k = .22; let moving = false;
    for (const key of ['tx', 'tz', 'dist', 'yaw', 'pitch']) { const d = tgt[key] - cam[key]; if (Math.abs(d) > 1e-4) { cam[key] += d * k; moving = true; } else cam[key] = tgt[key]; }
    R.invalidate(); if (moving || ptrs.size) requestAnimationFrame(loop); else running = false; o.onMove && o.onMove(); }
  const kick = () => { if (!running) requestAnimationFrame(loop); };
  const C = { tgt, get touched() { return touched; }, resetTouched() { touched = false; },
    set(v, instant) { Object.assign(tgt, v); if (instant) Object.assign(cam, v); kick(); R.invalidate(); },
    fly(v, ms = 1100) { if (touched) return Promise.resolve(false); const from = { ...cam }, id = ++flight; const stop = R.hold(); /* a new flight takes over: two at once fought, and the older one could win */
      return tween(D.reduced ? 0 : ms, (k) => { if (touched || id !== flight) return; for (const key in v) { cam[key] = lerp(from[key], v[key], k); tgt[key] = cam[key]; } }, { ease: 'inout' }).then(() => { stop(); return true; }); },
    settle() { tgt.dist = clamp(tgt.dist, lim.dist); tgt.pitch = clamp(tgt.pitch, lim.pitch); tgt.tx = clamp(tgt.tx, lim.x); tgt.tz = clamp(tgt.tz, lim.z); if (Math.abs(tgt.yaw) < .18) tgt.yaw = 0; kick(); },
    enabled: true, gesture: null };
  const panBy = (dx, dy) => { const r = el.getBoundingClientRect(); const s = cam.dist * .0016 * (900 / Math.max(500, r.height)); const c = Math.cos(cam.yaw), sn = Math.sin(cam.yaw);
    tgt.tx = soft(tgt.tx - (dx * c + dy * sn) * s, lim.x); tgt.tz = soft(tgt.tz - (dy * c - dx * sn) * s, lim.z); };
  on('pointerdown', e => { if (!C.enabled) return; if (o.claim && o.claim(e)) return; el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button }); last = null; touched = true; kick(); });
  on('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) { if (p.b === 2 || e.shiftKey || e.altKey || e.ctrlKey) { /* right, two-finger-click, Ctrl-, Option- or Shift-drag orbits */ tgt.yaw -= dx * .006; tgt.pitch = soft(tgt.pitch + dy * .004, lim.pitch); } else panBy(dx, dy); }
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), my = (a.y + b.y) / 2;
      if (last) { tgt.dist = soft(tgt.dist * last.d / d, lim.dist); let da = ang - last.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; tgt.yaw -= da; tgt.pitch = soft(tgt.pitch + (my - last.my) * .003, lim.pitch); panBy(dx / 2, dy / 2); }
      last = { d, ang, my }; }
    kick(); });
  /* the round-14 idle fly-back to o.home is gone: the camera stays where the player leaves it. o.home now feeds the overview */
  const up = e => { ptrs.delete(e.pointerId); last = null; if (!ptrs.size) C.settle(); };
  /* bird's-eye overview: straight down on the whole map; pressed again, back to the view the player had */
  let before = null, ovBtn = null;
  C.overview = (on = !before) => { cam.yaw = tgt.yaw = Math.atan2(Math.sin(cam.yaw), Math.cos(cam.yaw)); touched = false;
    if (!on) { const b = before; before = null; ovBtn?.setAttribute('aria-pressed', 'false'); return b ? C.fly(b, 900) : Promise.resolve(false); }
    before = { tx: cam.tx, tz: cam.tz, dist: cam.dist, yaw: cam.yaw, pitch: cam.pitch }; ovBtn?.setAttribute('aria-pressed', 'true');
    const h = o.home ? o.home() : null, v = o.overview ? o.overview()
      : { tx: h ? h.tx : (lim.x[0] + lim.x[1]) / 2, tz: h ? h.tz : (lim.z[0] + lim.z[1]) / 2, dist: (h ? h.dist : lim.dist[1]) * 1.28, yaw: 0, pitch: 1.48 }; /* a home framed at ~.9 pitch needs ~1/sin(.9) more distance straight down */
    lim.dist[1] = Math.max(lim.dist[1], v.dist); return C.fly(v, 900); };
  if (o.overviewBtn !== false && el.parentElement) { const host = el.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    ovBtn = document.createElement('button'); ovBtn.type = 'button'; ovBtn.className = 'cam-ov'; ovBtn.title = 'Whole map from above'; ovBtn.setAttribute('aria-label', 'Whole map from above'); ovBtn.setAttribute('aria-pressed', 'false');
    /* the icon: the map seen square-on inside the four corners of the view */
    ovBtn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><rect x="8" y="8" width="8" height="8" fill="currentColor" stroke="none"/></svg>';
    Object.assign(ovBtn.style, { position: 'absolute', right: '16px', top: '84px', zIndex: 20, width: '48px', height: '48px', display: 'grid', placeItems: 'center', border: '0', borderRadius: '12px',
      background: 'rgba(250,246,238,.94)', color: '#2B261F', boxShadow: '0 1px 2px rgba(40,30,20,.12), 0 4px 14px rgba(40,30,20,.10)', cursor: 'pointer', touchAction: 'manipulation', ...(o.overviewAt || {}) });
    const paint = () => { const on = ovBtn.getAttribute('aria-pressed') === 'true'; ovBtn.style.background = on ? '#2B261F' : 'rgba(250,246,238,.94)'; ovBtn.style.color = on ? '#FAF6EE' : '#2B261F'; };
    new MutationObserver(paint).observe(ovBtn, { attributes: true, attributeFilter: ['aria-pressed'] });
    ovBtn.addEventListener('click', () => C.overview()); host.appendChild(ovBtn); C.overviewBtn = ovBtn; }
  on('pointerup', up); on('pointercancel', up);
  on('contextmenu', e => e.preventDefault());
  /* trackpad: two-finger scroll pans, pinch zooms (ctrlKey), Option- or Shift-scroll turns and tilts. A notched mouse wheel zooms.
     shortcut: wheelDeltaY in steps of 120 marks a mouse wheel; a smooth-scrolling mouse is read as a trackpad, upgrade if that confuses */
  on('wheel', e => { e.preventDefault(); touched = true; const notched = !e.deltaX && e.wheelDeltaY && e.wheelDeltaY % 120 === 0;
    if (e.ctrlKey) tgt.dist = clamp(tgt.dist * Math.exp(e.deltaY * .01), lim.dist);
    else if (e.altKey || e.shiftKey) { tgt.yaw -= e.deltaX * .005; tgt.pitch = clamp(tgt.pitch - e.deltaY * .004, lim.pitch); }
    else if (notched) tgt.dist = clamp(tgt.dist * Math.exp(e.deltaY * .0016), lim.dist);
    else panBy(-e.deltaX, -e.deltaY); kick(); }, { passive: false });
  /* Safari on a Mac trackpad reports pinch and twist as gesture events: twist turns, pinch zooms (iPad touches go through pointers) */
  let g0 = null; on('gesturestart', e => { if (ptrs.size) return; e.preventDefault(); g0 = { yaw: tgt.yaw, dist: tgt.dist }; });
  on('gesturechange', e => { if (!g0 || ptrs.size) return; e.preventDefault(); touched = true; tgt.yaw = g0.yaw - e.rotation * Math.PI / 180; tgt.dist = clamp(g0.dist / e.scale, lim.dist); kick(); });
  on('gestureend', () => { g0 = null; C.settle(); });
  return C;
}
export { cue };
