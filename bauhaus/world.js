/* GM2 Bauhaus — the abstract 3D world. Pure primitives (cube, cylinder, prism, octahedron, cone) on a paper ground
   with the construction grid. Two map representations of the same engine state:
   - 'diagram': cities snapped to the grid, lines routed at 0°/45°/90° like a transit diagram;
   - 'geo': the country as one faceted slab over a flat blue sea, lines straight, the Alps as cones. */
import { M4, hex } from '../studio/gl.js';
import { G, box, lathe, slab } from '../studio/geo.js';
import { DE } from '../studio/state.js';
import { wx, wz } from '../studio/world.js';
import { tween, D, lerp } from '../studio/director.js';
import { PAL, CO_BH } from './tokens.js';

const H = (h) => hex(h).slice(0, 3);
const LDIR = (() => { const e = 48 * Math.PI / 180, h = Math.cos(e) / Math.SQRT2; return [h, -Math.sin(e), h * .7]; })();
export const LOOK_BH = {
  id: 'bauhaus', ldir: LDIR, wrap: .2, shadows: true, shadowSpan: 11.5, fogD: 400, sat: 1, expo: 1,
  bg: H(PAL.paper), fog: H(PAL.paper), key: [.46, .46, .45], sky: [1, 1, 1], ground: H('#C9C3B6'), amb: .6, rim: [0, 0, 0], emit: H(PAL.yellow), shadowK: .42, shoulder: 0,
  ink: H(PAL.ink), inkA: .5, bloom: 0, vig: 0,
};
LOOK_BH.field = new Float32Array([...H(PAL.paper), ...H(PAL.paper), ...H(PAL.paper), ...H('#8A857B')]);

/* ---------- unit primitives (white, tintable: col alpha 1) ---------- */
const W1 = [1, 1, 1, 1];
function prismG() { const g = new G(); const t = [[-.5, 0, .29], [.5, 0, .29], [0, 0, -.58]];
  const up = (p) => [p[0], 1, p[2]];
  g.tri(up(t[0]), up(t[1]), up(t[2]), W1); g.tri(t[0], t[2], t[1], W1);
  for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; g.quad(a, b, up(b), up(a), W1); }
  return g; }
function octaG() { const g = new G(); const T = [0, 1, 0], B = [0, 0, 0], r = .5, m = .5; const e = [[r, m, 0], [0, m, r], [-r, m, 0], [0, m, -r]];
  for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4]; g.tri(T, b, a, W1); g.tri(B, a, b, W1); } return g; }
export function primitives(R) {
  const m = (g) => R.mesh(g.out());
  return { cube: m(box(1, 1, 1, W1)), cyl: m(lathe([[.5, 0], [.5, 1]], 40, W1)), cone: m(lathe([[.5, 0], [0, 1]], 40, W1)), prism: m(prismG()), octa: m(octaG()) };
}

/* Douglas–Peucker: the coastline reduced to clean facets */
export function simplify(pts, tol) {
  if (pts.length < 3) return pts; let dmax = 0, idx = 0; const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i]; const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1;
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > dmax) { dmax = d; idx = i; } }
  if (dmax <= tol) return [a, b]; const l = simplify(pts.slice(0, idx + 1), tol), r = simplify(pts.slice(idx), tol); return l.slice(0, -1).concat(r);
}

/* snap every city to the construction grid (0.5 units), resolving collisions outward */
export function diagramLayout(step = .5) {
  const pos = {}, used = new Set();
  const order = [...DE.cities].sort((a, b) => a.y - b.y || a.x - b.x);
  for (const c of order) { const x0 = Math.round(wx(c.x) / step), z0 = Math.round(wz(c.y) / step); let best = null;
    for (let r = 0; r < 4 && !best; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      const k = (x0 + dx) + ',' + (z0 + dz); if (!used.has(k) && !best) best = [x0 + dx, z0 + dz, k]; }
    used.add(best[2]); pos[c.id] = [best[0] * step, best[1] * step]; }
  return pos;
}
/* 0°/45°/90° route between two grid points: the long axis first, then the diagonal */
export function octilinear(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], ax = Math.abs(dx), az = Math.abs(dz); const d = Math.min(ax, az);
  if (ax < 1e-6 || az < 1e-6 || Math.abs(ax - az) < 1e-6) return [a, b];
  const mid = ax > az ? [a[0] + Math.sign(dx) * (ax - d), a[1]] : [a[0], a[1] + Math.sign(dz) * (az - d)];
  return [a, mid, b];
}

export function createBHWorld(R, view, opt = {}) {
  const variant = opt.variant || 'diagram'; R.look = LOOK_BH;
  const P = primitives(R); const Wd = { R, variant, P, city: {}, links: [], pins: {} };
  const add = (mesh, m, col, a = 1) => R.add(mesh, m, [...H(col), a], [0, 1, 0, 0]);
  const T = M4.trs;
  /* ground: paper with the construction grid */
  const ground = R.mesh(new G().quad([-40, 0, -40], [-40, 0, 40], [40, 0, 40], [40, 0, -40], [...H(PAL.paper), 0]).out());
  R.add(ground, M4.id(), [1, 1, 1, 0], [0, 1, 0, 2]);

  const regions = new Set(view.regions); const active = (c) => regions.has(c.reg);
  /* variants: 'diagram' (grid-snapped), 'geo' (one faceted slab), 'mosaic' (geography built from square cells; regions in play raised) */
  const geo = variant !== 'diagram'; let pos; const top = geo ? .3 : 0; const LOW = .22; let hAt = () => top;
  const RIVERS = {
    rhine: [[7.59, 47.56], [7.95, 48.3], [8.2, 48.95], [8.47, 49.49], [8.27, 50.0], [7.75, 50.1], [7.6, 50.36], [7.25, 50.7], [6.96, 50.94], [6.78, 51.23], [6.76, 51.43], [6.4, 51.75], [6.1, 51.9]],
    elbe: [[14.25, 50.88], [13.74, 51.05], [13.3, 51.3], [12.65, 51.85], [11.9, 51.95], [11.63, 52.13], [11.9, 52.6], [11.5, 53.05], [10.6, 53.4], [9.99, 53.55], [9.4, 53.65], [8.9, 53.85], [8.6, 53.95]],
    danube: [[8.5, 47.95], [9.4, 48.2], [9.99, 48.4], [10.9, 48.72], [11.5, 48.75], [12.1, 49.02], [12.6, 48.85], [13.46, 48.57], [13.8, 48.45]],
    weser: [[9.65, 51.4], [9.45, 51.75], [9.1, 52.2], [9.05, 52.6], [8.8, 53.08], [8.55, 53.45], [8.5, 53.6]],
    main: [[11.5, 50.1], [10.9, 49.95], [10.2, 49.85], [9.93, 49.79], [9.6, 49.9], [9.15, 50.0], [8.68, 50.11], [8.27, 50.0]],
  };
  const pj = (lon, lat) => [wx((lon - 5.6) * 75.6), wz((55.1 - lat) * 120)];
  if (!geo) {
    pos = diagramLayout(.5);
  } else {
    pos = Object.fromEntries(DE.cities.map(c => [c.id, [wx(c.x), wz(c.y)]]));
    /* sea: one blue field to the north */
    add(P.cube, T(0, 0, -24.6, 0, 80, .01, 34), PAL.blue);
    const polys = DE.land.map(p => p.map(([x, y]) => [wx(x), wz(y)]));
    const inside = (x, z) => polys.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
    if (variant === 'geo') {
      const main = DE.land.reduce((a, b) => b.length > a.length ? b : a);
      const land = DE.land.map(p => p === main ? simplify(p, 7) : simplify(p, 4)).filter(p => p.length >= 3).map(p => p.map(([x, y]) => [wx(x), wz(y)]));
      const g = new G(); for (const p of land) slab(p, top, [...H(PAL.white), 0], [...H(PAL.stone), 0], g);
      R.add(R.mesh(g.out()), T(0, top, 0), [1, 1, 1, 0], [0, 1, 0, 0]);
      hAt = (x, z) => inside(x, z) ? top : 0;
    } else {
      /* square cells, each belonging to the region of its nearest city; borders between regions sink into a groove */
      const S2 = .25, cells = new Map(); const cs = DE.cities.map(c => ({ reg: c.reg, p: pos[c.id] }));
      const xs0 = polys.flat().map(q => q[0]), zs0 = polys.flat().map(q => q[1]);
      for (let x = Math.floor(Math.min(...xs0) / S2) * S2; x <= Math.max(...xs0); x += S2) for (let z = Math.floor(Math.min(...zs0) / S2) * S2; z <= Math.max(...zs0); z += S2) {
        const cx = x + S2 / 2, cz = z + S2 / 2; if (!inside(cx, cz)) continue; let best = null, bd = 1e9;
        for (const c of cs) { const d = (c.p[0] - cx) ** 2 + (c.p[1] - cz) ** 2; if (d < bd) { bd = d; best = c; } }
        cells.set(Math.round(x / S2) + ',' + Math.round(z / S2), { x: cx, z: cz, reg: best.reg }); }
      for (const [k, c] of cells) { const [i, j] = k.split(',').map(Number); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => cells.get((i + a) + ',' + (j + b)));
        const on = regions.has(c.reg); const border = nb.some(n => n && n.reg !== c.reg); c.h = (on ? top : LOW) - (border ? .035 : 0);
        add(P.cube, T(c.x, 0, c.z, 0, S2, c.h, S2), on ? (border ? PAL.paper2 : PAL.white) : (border ? PAL.stone : PAL.paper3)); }
      hAt = (x, z) => { const c = cells.get(Math.floor(x / S2) + ',' + Math.floor(z / S2)); return c ? c.h : 0; };
    }
    /* rivers: flat blue bars, simplified; the Alps (cones) south of the border, the Harz in the middle */
    for (const r of Object.values(RIVERS)) { const pts = simplify(r.map(([lo, la]) => pj(lo, la)), .12);
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const y = Math.max(hAt(a[0], a[1]), hAt(b[0], b[1]), hAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
        const dx = b[0] - a[0], dz = b[1] - a[1]; add(P.cube, T((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), Math.hypot(dx, dz) + .09, .012, .09), PAL.blue); } }
    const alps = [[-3.2, 9.9, .55], [-2.2, 10.1, .8], [-1.1, 10.0, .6], [0, 10.2, .95], [1.1, 9.9, .65], [2.3, 10.1, .8], [3.3, 9.9, .55]];
    alps.forEach(([x, z, hh]) => add(P.cone, T(x, 0, z, 0, 1.1, hh, 1.1), PAL.paper3));
    add(P.cone, T(.4, hAt(.4, -1.9), -1.9, 0, .7, .3, .7), PAL.stone);
  }
  /* cities sit on the terrain; lines run at the higher of their two ends */
  const cityTop = (id) => !geo ? 0 : variant === 'mosaic' ? (regions.has(DE.cities.find(c => c.id === id).reg) ? top : LOW) : top;
  Wd.pos = pos; Wd.top = top;

  /* ---------- lines ---------- */
  const owner = {}; view.players.forEach(p => p.links.forEach(([a, b]) => { owner[a + '|' + b] = owner[b + '|' + a] = p.co; }));
  function bar(a, b, w, h, col, y = top) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 1e-4) return null;
    return add(P.cube, T((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), L, h, w), col); }
  for (const [a, b, cost] of DE.edges) {
    const A = pos[a], B = pos[b]; const on = active(DE.cities.find(c => c.id === a)) && active(DE.cities.find(c => c.id === b));
    const co = owner[a + '|' + b]; const path = variant === 'diagram' ? octilinear(A, B) : [A, B]; const y = Math.max(cityTop(a), cityTop(b));
    const items = [];
    for (let i = 0; i < path.length - 1; i++) {
      if (co) items.push(bar(path[i], path[i + 1], .16, .08, CO_BH[co].col, y));
      else items.push(bar(path[i], path[i + 1], .06, .02, on ? PAL.ink : PAL.stone, y));
    }
    if (path.length === 3) items.push(add(P.cyl, T(path[1][0], top, path[1][1], 0, co ? .16 : .06, co ? .08 : .02, co ? .16 : .06), co ? CO_BH[co].col : (on ? PAL.ink : PAL.stone)));
    Wd.links.push({ a, b, cost, path, items, co, y });
  }

  /* ---------- cities: a paper drum; each company that connects adds a tier in its colour ---------- */
  const owners = {}; view.players.forEach(p => p.cities.forEach(c => (owners[c] ||= []).push(p.co)));
  for (const c of DE.cities) {
    const [x, z] = pos[c.id]; const on = active(c); const big = ['berlin', 'hamburg', 'muenchen', 'koeln', 'frankfurt'].includes(c.id);
    const y = cityTop(c.id); const r = big ? .46 : .36; add(P.cyl, T(x, y, z, 0, r + .1, .05, r + .1), on ? PAL.ink : PAL.stone); const base = add(P.cyl, T(x, y, z, 0, r, .09, r), on ? PAL.white : PAL.paper2);
    const tiers = (owners[c.id] || []).map((co, i) => add(P.cyl, T(x, y + .09 + i * .16, z, 0, r * .8, .16, r * .8), CO_BH[co].col));
    Wd.city[c.id] = { x, z, y, r, base, tiers, on, big };
  }

  /* ---------- kinetic construction: a line extends along its length, the tier extrudes, snapped ---------- */
  Wd.build = async (co, from, to) => {
    const L = Wd.links.find(l => (l.a === from && l.b === to) || (l.a === to && l.b === from)); const col = CO_BH[co].col; const stop = R.hold();
    if (L) { const path = L.a === from ? L.path : [...L.path].reverse();
      const ly = L.y; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; const it = add(P.cube, T(a[0], ly, a[1], 0, .001, .08, .16), col);
        const dx = b[0] - a[0], dz = b[1] - a[1], Ln = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx);
        await tween(D.reduced ? 0 : 120 + Ln * 220, k => { const e = Ln * k; it.m = T(a[0] + dx * k / 2, ly, a[1] + dz * k / 2, ry, Math.max(.001, e), .08, .16); R.invalidate(); }, { ease: 'inout' }); } }
    const C = Wd.city[to]; const i = C.tiers.length; const t = add(P.cyl, T(C.x, C.y + .09 + i * .16, C.z, 0, C.r * .8, .001, C.r * .8), col); C.tiers.push(t);
    await tween(D.reduced ? 0 : 380, k => { t.m = T(C.x, C.y + .09 + i * .16, C.z, 0, C.r * .8, Math.max(.001, .16 * k), C.r * .8); R.invalidate(); }, { ease: 'inout' });
    stop();
  };
  /* resources as solids: a demo row of tokens dropping onto the grid */
  Wd.solid = (kind, x, z, col, s = .3) => { const mesh = { coal: P.cube, oil: P.cyl, garbage: P.prism, uranium: P.octa }[kind]; return add(mesh, T(x, top, z, 0, s, s, s), col); };
  Wd.projectCity = (id) => { const C = Wd.city[id]; return R.project([C.x, C.y + .09 + C.tiers.length * .16, C.z]); };
  /* near-axonometric camera (narrow field of view), fitted to the map's bounds and the field's aspect */
  const xs = Object.values(pos).map(p => p[0]), zs = Object.values(pos).map(p => p[1]);
  const BB = { x0: Math.min(...xs) - .7, x1: Math.max(...xs) + .7, z0: Math.min(...zs) - .7, z1: Math.max(...zs) + .7 };
  Wd.frame = (aspect = 1.4, fill = 1.06) => { const fov = .3, pitch = variant === 'diagram' ? .86 : .8; const w = BB.x1 - BB.x0, d = BB.z1 - BB.z0;
    const span = Math.max(w * 1.03 / aspect, d * Math.sin(pitch) + .8) / fill;
    return { tx: (BB.x0 + BB.x1) / 2, tz: (BB.z0 + BB.z1) / 2 + .2, ty: 0, fov, pitch, yaw: -.08, dist: span / (2 * Math.tan(fov / 2)) }; };
  /* frame a set of cities (map-first build: your network and its reachable cities) */
  Wd.frameIds = (ids, aspect = 1.4) => { const P2 = ids.map(i => pos[i]); const x0 = Math.min(...P2.map(p => p[0])) - 1.4, x1 = Math.max(...P2.map(p => p[0])) + 1.4, z0 = Math.min(...P2.map(p => p[1])) - 1.4, z1 = Math.max(...P2.map(p => p[1])) + 1.4;
    const fov = .3, pitch = .9; const span = Math.max(6.5, (x1 - x0) / aspect, (z1 - z0) * Math.sin(pitch) + .8); return { tx: (x0 + x1) / 2, tz: (z0 + z1) / 2 + .3, ty: 0, fov, pitch, yaw: -.08, dist: span / (2 * Math.tan(fov / 2)) }; };
  R.invalidate();
  return Wd;
}
