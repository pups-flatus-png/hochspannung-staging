/* GM2 round 15: the game board. Moved from prototypes/placement/placement.js (the prototype stays as it was) and driven by
   the game: one ivory/pigmented slab per region (Chromatic Edition), cut by a baked channel field; ceramic plinths and
   buildings that land with the Magnetic Lock; ownership as a matte inlay in the channel, supply as filament light; names,
   prices and link costs set into the board (lettering system E); regions out of play sunk and desaturated.
   createBoard(canvas, view, opt) returns the stage API screen.js has always used (build, preview, flow, frameIds, …).
   The heavy, renderer-free geometry (region raster, board slab, channel field, building AO) is computed once per page and
   cached; each phase screen only uploads it to its own renderer. Kept from the prototype: embedded network (no masts),
   cost terminals (study B), Studio light, Synthesis material. No sound (masterprompt 5.6): cue points only. */
import { keepInside } from './geo11.js';
import { createRenderer, M4, hex } from './gl15.js';
import { G, box, lathe, earcut } from '../../studio/geo.js';
import { DE } from '../../studio/data-de.js';
import { wx, wz } from '../../studio/world.js';
import { tween, D, springCurve, cue, lerp } from '../../studio/director.js';
import { SLOT_COST } from '../../engine/engine.js';
import { CO_BH } from './tokens.js';
const c4 = (h, a = 0) => [...hex(h).slice(0, 3), a];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sstep = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const C = { water: '#2F4656', ivory: '#DCD0B8', ivoryWall: '#C5B79D', floor: '#4E463B', chWall: '#6F6453', seam: '#93856C', found: '#E8DFCC', socket: '#D4CAB6',
  stud: '#E2D6BC', gold: '#F2C14E', amber: '#FFB24A', filament: '#7A6440' };
const nrm = (v) => { const l = Math.hypot(...v); return v.map(q => q / l); };
const CH = { w: .0068, d: .014, rT: .0125, wc: .0050 }; /* channel half-width, depth, terminal socket radius */
const LOOK = { ldir: nrm([.55, -.78, -.42]), key: [1.75, 1.52, 1.2], sky: [.86, .89, .95], ground: [.62, .54, .44], amb: .62, wrap: .12, shadowK: 0,
  lightSize: .16, shadowReach: 1.2, shadowBias: .0012, shadowFit: .62, /* a studio softbox ~9° across: high up the penumbra outgrows the building and its shadow thins and spreads; standing, it is crisp. Reach covers the full lift */ emit: hex(C.amber).slice(0, 3), plCol: hex('#FFA040').slice(0, 3), water: hex(C.water).slice(0, 3), seam: hex(C.seam).slice(0, 3),
  chD: CH.d, bg: [.16, .22, .27], expo: .74, lift: [.018, .013, .006], gain: [1.0, .975, .92], vig: .26, grain: .012, dof: .6, bloom: .75, bloomTh: 2.2 };
/* the prototype's chosen set-up: Studio light (architectural product photography: a big soft key raking in from the side,
   the room held low so the electrical light has headroom), the Synthesis material family, the Chromatic Edition in its
   Architectural Bauhaus pigments. Region order follows DE.regions; a seventh pigment for Europe and North America */
const HALO0 = [1, .62, .3]; /* gl15.js FS_DOWN default: the wide bloom warmer than its white-hot core */
const LIGHT0 = { ldir: nrm([.78, -.5, -.38]), key: [1.58, 1.52, 1.43], sky: [.86, .89, .95], ground: [.5, .48, .46], amb: .44, board: .98, expo: .86, bloom: .5, elec: 1, bloomTh: 50, vig: .08, bg: [.1, .12, .14], lift: [.004, .004, .005], gain: [1, .99, .97], wrap: .1, lightSize: .09 };
const MAT = { n: 'Synthesis', board: '#E6DECE', found: '#F3EEE4', strip: '#E9E3D6', chan: '#302F2E', stud: '#F0EBE2', rough: [.48, .4, .3], metal: [0, .45], wrap: .18 };
const CHROMS = { /* round 16 (DEC-034): the three Chromatic editions are a game option (Settings); A stays the default */
  A: { pal: ['#A98C66', '#964735', '#5C8096', '#6F9080', '#A38C54', '#9A7F8B', '#7D8462', '#8C7867'], rough: .66 },
  B: { pal: ['#A2927C', '#93604F', '#6F848F', '#81938A', '#AC9C6E', '#968790', '#858A74', '#907F71'], rough: .62 },
  C: { pal: ['#A8865A', '#A3412A', '#527D97', '#68967F', '#BD9A3E', '#A07188', '#7A845C', '#8E7660'], rough: .3 } };
let CHROM = CHROMS.A;
LOOK.pig = 1; LOOK.elec = 1; LOOK.chroma = 1;
/* DEC-227: one clear key, short clean shadows, open shade; mat 6 is the plain mineral surface */
Object.assign(LOOK, LIGHT0, { mat: 6, grain: .003, dof: 0, shadowK: 0 }); LOOK.seamK = [.007, .07]; LOOK.regDim = [.7, .9]; /* round 16 (DEC-034): a sunk region loses its pigment; round 19 (DEC-094): it stays light ivory, set apart by its depth, not darkness, so the board stands off the sea */ /* a precision-cut joint between regional slabs */
const MODE = { glyph: 15, paint: 0, water: 3, ceramic: 4, board: 5, piece: 6, contact: 7, pool: 8, filament: 9, halo: 10, dock: 11, beam: 12, glow: 13, ring: 14 };
const ex = (m, a = 1, e = 0, z = 0) => [e, a, z, m];

/* ---------- geometry helpers ---------- */
const area2 = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return a / 2; };
/* miter offset of a closed polygon by d, inward (the side that shrinks it) */
function inset(p, d) {
  const run = (s) => p.map((q, i) => { const A = p[(i + p.length - 1) % p.length], B = p[(i + 1) % p.length];
    const ax = q[0] - A[0], az = q[1] - A[1], la = Math.hypot(ax, az) || 1, bx = B[0] - q[0], bz = B[1] - q[1], lb = Math.hypot(bx, bz) || 1;
    let nx = -az / la - bz / lb, nz = ax / la + bx / lb; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const k = Math.min(2.5, 1 / Math.max(.4, nx * -az / la + nz * ax / la)); return [q[0] + nx * d * k * s, q[1] + nz * d * k * s]; });
  const a = run(1), b = run(-1); return Math.abs(area2(a)) < Math.abs(area2(b)) ? a : b;
}
/* a slab with a chamfered top edge: top at y, chamfer b across and bv down, walls down to y - depth */
function bevelSlab(poly, y, depth, b, topC, sideC, g = new G(), bv = b) {
  const inn = inset(poly, b), ccw = area2(poly) > 0, n = poly.length;
  for (const [a, bb, c] of earcut(inn)) { const A = inn[a], B = inn[bb], Q = inn[c]; g.tri([A[0], y, A[1]], [Q[0], y, Q[1]], [B[0], y, B[1]], topC); }
  for (let i = 0; i < n; i++) { const [ia, ib] = ccw ? [(i + 1) % n, i] : [i, (i + 1) % n]; const oa = poly[ia], ob = poly[ib], na = inn[ia], nb = inn[ib];
    g.quad([na[0], y, na[1]], [oa[0], y - bv, oa[1]], [ob[0], y - bv, ob[1]], [nb[0], y, nb[1]], topC);
    g.quad([oa[0], y - bv, oa[1]], [oa[0], y - depth, oa[1]], [ob[0], y - depth, ob[1]], [ob[0], y - bv, ob[1]], sideC); }
  return g;
}
const topOnly = (poly, y, col, g) => { for (const [a, b, c] of earcut(poly)) { const A = poly[a], B = poly[b], Q = poly[c]; g.tri([A[0], y, A[1]], [Q[0], y, Q[1]], [B[0], y, B[1]], col); } return g; };
const chaikin = (p) => p.flatMap((q, i) => { const r = p[(i + 1) % p.length]; return [[q[0] * .75 + r[0] * .25, q[1] * .75 + r[1] * .25], [q[0] * .25 + r[0] * .75, q[1] * .25 + r[1] * .75]]; });
const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
/* a bevelled block, base at y */
const bb = (g, w, h, d, b, col, x, y, z) => g.put(bevelSlab(rect(w, d), h, h, b, col, col, new G(), b), x, y, z);
function annulus(r0, r1, col, emit = 0, seg = 40, y = 0) { const g = new G();
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    g.quad([ca * r0, y, sa * r0], [ca * r1, y, sa * r1], [cb * r1, y, sb * r1], [cb * r0, y, sb * r0], col, emit); } return g; }
/* a square ring cut from one sheet: centre line w × d, half-width b, corners turned at radius r; faces up, no joints */
function frameG(w, d, b, r) { const g = new G(), pts = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], q) => { for (let i = 0; i <= 8; i++) { const a = (q + i / 8) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), X = sx * (w / 2 - r), Z = sz * (d / 2 - r); pts.push([[X + (r + b) * c, 0, Z + (r + b) * s], [X + (r - b) * c, 0, Z + (r - b) * s]]); } });
  pts.forEach(([o, i], k) => { const [o2, i2] = pts[(k + 1) % pts.length]; g.quad(o, i, i2, o2, c4(C.gold), 1); }); return g; }
const disc = (r, col, emit = 0, seg = 28, y = 0) => annulus(0, r, col, emit, seg, y);
/* an inward-facing wall from 2D point a to b, top at 0, down to -h: its normal is the left normal of a→b */
/* round 19: a wall is cut into short pieces, so each piece rises or sinks with the region under it; one long quad from a
   sunk region into a raised one sloped through the board and read as a second, skewed line beside the channel (user) */
const wallQ = (g, a, b, h, col) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .006));
  for (let i = 0; i < n; i++) { const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n)];
    g.quad([p[0], 0, p[1]], [p[0], -h, p[1]], [q[0], -h, q[1]], [q[0], 0, q[1]], col); } };
/* unit segment along +x from p to q at height y (local z keeps its scale) */
function segM(ax, az, bx, bz, y) { const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1e-4;
  return new Float32Array([dx, 0, dz, 0, 0, 1, 0, 0, -dz / L, 0, dx / L, 0, ax, y, az, 1]); }
/* translate · roll · pitch · scale, pivot at the piece's base: lets a carried piece lean into its motion */
function pieceM(x, y, z, lx, lz, sx, sy) { const a = Math.cos(lx), b = Math.sin(lx), c = Math.cos(lz), d = Math.sin(lz);
  const Rx = [1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1], Rz = [c, d, 0, 0, -d, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  return M4.mul([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], M4.mul(Rz, M4.mul(Rx, [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sx, 0, 0, 0, 0, 1]))); }

/* the city pieces: monolithic pigmented volumes in the manner of an architectural model. Solid intersecting masses of different
   heights, an asymmetric silhouette, a tapered industrial chimney; no plates, no bands, nothing that reads as an assembled kit.
   Every block carries a real chamfer so the key light draws a hairline on its edges. The mesh is subdivided and each vertex
   carries baked ambient occlusion (encoded as negative emit), so creases and the foot darken the way a real object does */
function kit() { const g = new G(), T = [1, 1, 1, 1], box3 = [];
  const blk = (w, h, d, b, x, y, z) => { bb(g, w, h, d, b, T, x, y, z); box3.push([x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2]); };
  /* a chimney: a straight taper to a slim collar */
  const stack = (r0, r1, h, x, y, z) => { g.put(lathe([[0, 0], [r0, 0], [r1, h - .005], [r1 + .0014, h - .0042], [r1 + .0014, h], [0, h]], 24, () => T, new G(), true), x, y, z);
    box3.push([x - r0, y, z - r0, x + r0, y + h, z + r0]); };
  const plinth = (w, d) => blk(w, .009, d, .0028, 0, 0, 0);
  /* a window: a dark glazed band proud of a front face (alpha 0 keeps it out of the player tint); it lights only when the city is supplied */
  const win = (w, h, x, y, z, side) => g.put(side ? box(.0016, h, w, [.15, .14, .13, 0], 1) : box(w, h, .0016, [.15, .14, .13, 0], 1), x, y, z); /* side: on an x face; the camera never turns, so each building gets both sides and one always shows */
  /* a rooflight: a glazed panel just proud of a roof, the factory's north light; at play pitch the roof shows more than the sides */
  const sky = (w, d, x, y, z) => { const q = (a, b) => [x + a * w / 2, y + .0006, z + b * d / 2], G0 = [.15, .14, .13, 0]; g.quad(q(-1, -1), q(-1, 1), q(1, 1), q(1, -1), G0, 1); };
  return { blk, stack, plinth, win, sky, y0: .009, done: () => bakeAO(subdivide(g, .014), box3) }; }
/* 1st company: a compact low works. One main mass, a lower wing behind, a short stack */
function annexG() { const { blk, stack, plinth, win, sky, y0, done } = kit(); sky(.056, .012, .006, y0 + .034, .04); plinth(.12, .12);
  blk(.088, .034, .07, .0042, .008, y0, .015); blk(.05, .022, .05, .0035, -.022, y0, -.028); blk(.046, .016, .04, .0032, .02, y0 + .034, .008);
  stack(.0095, .0062, .072, -.03, y0 + .022, -.03); win(.056, .007, .008, y0 + .014, .05); win(.04, .007, .052, y0 + .014, .015, 1); win(.03, .007, -.036, y0 + .014, .025, 1); return done(); }
/* 2nd company: the works grows a second tier, a square stair tower and a taller stack */
function hallG() { const { blk, stack, plinth, win, sky, y0, done } = kit(); sky(.07, .014, -.03, y0 + .03, .041); plinth(.17, .13);
  blk(.152, .03, .112, .0045, 0, y0, 0); blk(.092, .032, .074, .004, -.024, y0 + .03, -.012); blk(.04, .018, .038, .0032, .046, y0 + .03, .03);
  blk(.026, .058, .026, .0032, .05, y0 + .03, -.03); stack(.012, .0072, .092, -.048, y0 + .062, -.024); win(.064, .008, -.024, y0 + .042, .025); win(.044, .008, .022, y0 + .042, -.012, 1); win(.044, .008, -.07, y0 + .042, -.012, 1); return done(); }
/* 3rd company: the landmark. Stepped masses rising to the back, a square stack and the tall tapered chimney */
function factoryG() { const { blk, stack, plinth, win, sky, y0, done } = kit(); sky(.09, .016, -.035, y0 + .032, .059); plinth(.196, .196);
  blk(.178, .032, .168, .005, 0, y0, 0); blk(.13, .04, .112, .0045, -.02, y0 + .032, -.022); blk(.068, .03, .058, .004, -.046, y0 + .072, -.04);
  blk(.058, .02, .05, .0035, .052, y0 + .032, .052); blk(.032, .092, .032, .0035, .052, y0 + .032, -.042);
  stack(.0165, .0095, .168, .01, y0 + .072, -.05); win(.09, .009, -.02, y0 + .048, .034); win(.036, .009, .045, y0 + .048, -.002, 1); win(.036, .009, -.085, y0 + .048, -.002, 1); return done(); }

/* split triangles on their longest edge until no edge exceeds max, so per-vertex AO has resolution where it needs it and
   slivers stay cheap; normals are interpolated along the split */
function subdivide(g, max) { const o = new G(), mid = (a, b) => a.map((x, q) => (x + b[q]) / 2), nm = (a, b) => nrm(mid(a, b));
  const split = (P3, N3, col, e, depth) => { const L = [0, 1, 2].map(i => dist3(P3[i], P3[(i + 1) % 3])), i = L.indexOf(Math.max(...L));
    if (L[i] <= max || depth > 10) { o.tri(P3[0], P3[1], P3[2], col, e, N3); return; }
    const j = (i + 1) % 3, k = (i + 2) % 3, M = mid(P3[i], P3[j]), MN = nm(N3[i], N3[j]);
    split([P3[i], M, P3[k]], [N3[i], MN, N3[k]], col, e, depth + 1); split([M, P3[j], P3[k]], [MN, N3[j], N3[k]], col, e, depth + 1); };
  for (let t = 0; t < g.p.length / 9; t++) { const V = (i) => g.p.slice(t * 9 + i * 3, t * 9 + i * 3 + 3), N = (i) => g.n.slice(t * 9 + i * 3, t * 9 + i * 3 + 3);
    split([V(0), V(1), V(2)], [N(0), N(1), N(2)], g.c.slice(t * 12, t * 12 + 4), g.e[t * 3], 0); }
  return o; }
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* ambient occlusion by ray casting a cosine-weighted hemisphere against the piece's own blocks and the ground plane */
function bakeAO(g, boxes, R = .05, N = 40) { const dirs = [];
  for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = i * 2.39996, r = Math.sqrt(u); dirs.push([r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]); }
  for (let v = 0; v < g.p.length / 3; v++) { if (g.e[v] > 0) continue;
    const n = g.n.slice(v * 3, v * 3 + 3), o = g.p.slice(v * 3, v * 3 + 3).map((x, q) => x + n[q] * .0012);
    const t1 = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], tx = nrm(cross(t1, n)), tz = cross(n, tx); let occ = 0;
    for (const [a, b, c] of dirs) { const d = [0, 1, 2].map(q => tx[q] * a + n[q] * b + tz[q] * c); let t = d[1] < -1e-4 ? -o[1] / d[1] : 1e9;
      for (const bx of boxes) { if (o[0] > bx[0] && o[0] < bx[3] && o[1] > bx[1] && o[1] < bx[4] && o[2] > bx[2] && o[2] < bx[5]) continue;
        let t0 = 0, t2 = t; for (let q = 0; q < 3; q++) { const inv = 1 / (d[q] || 1e-9); let ta = (bx[q] - o[q]) * inv, tb = (bx[q + 3] - o[q]) * inv; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t2 = Math.min(t2, tb); }
        if (t0 <= t2 && t0 < t) t = t0; }
      if (t < R) occ += 1 - t / R; }
    g.e[v] = -Math.min(1, Math.max(.3, 1 - occ / N * 1.6)); }
  return g; }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---------- board ---------- */
/* the prototype's composition S: the architecture keeps its size and the geography is drawn in towards it (springs, scale 1/1.4) */
const COMP = 'S', KS = 1.4;
const PG = Object.fromEntries(DE.cities.map(c => [c.id, [wx(c.x), wz(c.y)]]));
const PSC = (() => { const C = Object.fromEntries(DE.cities.map(c => [c.id, c])), L = DE.edges.map(([a, b]) => Math.hypot(C[a].x - C[b].x, C[a].y - C[b].y)).sort((a, b) => a - b);
  const lm = L[Math.floor(L.length * .05)] || 1, T = L.map(l => lm * (l / lm) ** .6).sort((a, b) => a - b); return Math.min(1, Math.max(.78, (T[T.length >> 1] || 75.5) / 75.5)); })();
let warp = (q) => q, P0 = PG;
if (COMP === 'B' || COMP === 'S') { /* springs pull every link towards Lmin·(L/Lmin)^.6: the Ruhr keeps its spacing, the empty north-east closes up */
  const E0 = DE.edges.map(([a, b]) => [a, b, Math.hypot(PG[b][0] - PG[a][0], PG[b][1] - PG[a][1])]), lm = Math.min(...E0.map(e => e[2]));
  const ids = Object.keys(PG), cx = ids.reduce((a, i) => a + PG[i][0], 0) / ids.length, cz = ids.reduce((a, i) => a + PG[i][1], 0) / ids.length;
  const T = E0.map(e => lm * (e[2] / lm) ** .6), sc = T.reduce((a, t, i) => a + t / E0[i][2], 0) / T.length;
  const Q = Object.fromEntries(ids.map(i => [i, PG[i].slice()]));
  for (let it = 0; it < 500; it++) { E0.forEach(([a, b], k) => { const dx = Q[b][0] - Q[a][0], dz = Q[b][1] - Q[a][1], l = Math.hypot(dx, dz), f = (l - T[k]) / l * .1;
      Q[a][0] += dx * f; Q[a][1] += dz * f; Q[b][0] -= dx * f; Q[b][1] -= dz * f; });
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const A = Q[ids[i]], B = Q[ids[j]], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz);
      if (l < lm * .95) { const f = (lm * .95 - l) / l * .25; A[0] -= dx * f; A[1] -= dz * f; B[0] += dx * f; B[1] += dz * f; } }
    ids.forEach(i => { Q[i][0] += (cx + (PG[i][0] - cx) * sc - Q[i][0]) * .02; Q[i][1] += (cz + (PG[i][1] - cz) * sc - Q[i][1]) * .02; }); }
  /* user, 17 Dec: in a dense map (North America's north-east, France) the full three-building plateaus of neighbouring cities overlapped.
     Last, push any two cities whose largest plateaus would overlap apart along the shorter axis. Every map gets it; replaying all 19: only na, fr, eu and it had plates closer than 1.1x and move, the rest are untouched. */
  { const kk = KS * PSC, pw = .455 * kk * 1.15, pd = .445 * kk * 1.15; /* FSZ[3] is not defined yet here: its size in render units, +15 % so stone shows between plates */
    for (let it = 0; it < 300; it++) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const A = Q[ids[i]], B = Q[ids[j]], dx = B[0] - A[0], dz = B[1] - A[1], px = pw - Math.abs(dx), pz = pd - Math.abs(dz);
      if (px > 0 && pz > 0) { if (px < pz) { const s = Math.sign(dx) || 1; A[0] -= s * px / 2; B[0] += s * px / 2; } else { const s = Math.sign(dz) || 1; A[1] -= s * pz / 2; B[1] += s * pz / 2; } } } }
  /* the land follows the cities: each coast vertex moves by the distance-weighted displacement of the cities around it */
  /* …but first as one rigid piece: a least-squares similarity carries the true outline whole, and only what the springs add
     beyond it bends the coast, softly, so the country keeps its shape (mean 1.8 % of its width off, was 3.2 %) */
  const qx = ids.reduce((a, i) => a + Q[i][0], 0) / ids.length, qz = ids.reduce((a, i) => a + Q[i][1], 0) / ids.length;
  let sa = 0, sb = 0, sd = 0; ids.forEach(i => { const x = PG[i][0] - cx, z = PG[i][1] - cz, u = Q[i][0] - qx, v = Q[i][1] - qz; sa += x * u + z * v; sb += x * v - z * u; sd += x * x + z * z; });
  sa /= sd; sb /= sd; const sim = ([x, z]) => [qx + sa * (x - cx) - sb * (z - cz), qz + sb * (x - cx) + sa * (z - cz)];
  const RES = Object.fromEntries(ids.map(i => { const s = sim(PG[i]); return [i, [Q[i][0] - s[0], Q[i][1] - s[1]]]; }));
  warp = ([x, z]) => { const s = sim([x, z]); let wsum = 0, dx = 0, dz = 0; for (const i of ids) { const d2 = (PG[i][0] - x) ** 2 + (PG[i][1] - z) ** 2, w = 1 / (d2 + .5) ** 2; wsum += w; dx += RES[i][0] * w; dz += RES[i][1] * w; } return [s[0] + dx / wsum, s[1] + dz / wsum]; };
  P0 = Q; }
const SEC = DE.cities; /* centred on the whole map (the prototype centred one section) */
const OX = SEC.reduce((a, c) => a + P0[c.id][0], 0) / SEC.length, OZ = SEC.reduce((a, c) => a + P0[c.id][1], 0) / SEC.length;
/* round 18 (q06, DEC-064): dense maps draw their geography larger under the same architecture, so every podium reads ~smaller
   against its neighbours. Measure: median link after the springs (5th-percentile link as the unit), relative to Germany's 75.5;
   Korea 0.78, Quebec 0.81, Italy 0.82, Japan 0.85, Russia 0.87; maps as open as Germany or more stay at 1 */
const sh = ([x, z]) => [(x - OX) / (KS * PSC), (z - OZ) / (KS * PSC)];
const P = Object.fromEntries(DE.cities.map(c => [c.id, sh(P0[c.id])]));
const CITY = Object.fromEntries(DE.cities.map(c => [c.id, c]));
const ADJ = {}; DE.edges.forEach(([a, b, w]) => { (ADJ[a] ??= []).push([b, w]); (ADJ[b] ??= []).push([a, w]); });
const ekey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const FY = .038; /* foundation top: the diorama stands its cities on deeper plinths */
/* the city as a compact cluster that grows with every company that connects it, small to large: the 1st takes the annex,
   the 2nd a hall, the 3rd the landmark. Size is the order, readable without a legend; earlier buildings step aside (never
   shrink) to make room, always keeping 1st front-right, 2nd front-left, 3rd at the back. Footprint [w, d, z-offset] */
const SLOTS = [[[0, 0]], [[.095, 0], [-.07, 0]], [[.11, .11], [-.095, .11], [0, -.085]]], FP = [[.12, .12], [.17, .13], [.2, .2]];
/* DEC-041 (REF-035): the plinth fits the city, the cluster's own footprint plus a narrow even margin, so building and base
   read as one object and the stone between cities stays open. An empty city has the plinth of its first building. */
const FIT_M = .025, FSZ = [1, 1, 2, 3].map(n => { const e = SLOTS[n - 1].map(([x, z], i) => [x - FP[i][0] / 2, x + FP[i][0] / 2, z - FP[i][1] / 2, z + FP[i][1] / 2]);
  const x0 = Math.min(...e.map(q => q[0])), x1 = Math.max(...e.map(q => q[1])), z0 = Math.min(...e.map(q => q[2])), z1 = Math.max(...e.map(q => q[3]));
  return [x1 - x0 + 2 * FIT_M, z1 - z0 + 2 * FIT_M, 0]; });
/* how far from the city centre the plinth's edge lies along direction u (for the largest plinth), plus a margin */
/* the foundation is a docking station of two parts: the raised construction plateau the buildings stand on, and in front of
   it, a step lower, the information strip that carries the city's name and price. Buildings never stand on the strip, and it
   faces the camera, so nothing ever hides it. Selected, the strip draws forward like a drawer to show the full cost */
const STRIP = 0, STRIP_X = 0, FYS = FY * .42; /* DEC-044: no tablet in front of the podium any more */
const exitR = (u) => { const [w, d] = FSZ[3]; return Math.min(w / 2 / Math.max(Math.abs(u[0]), 1e-6), (u[1] > 0 ? d / 2 + STRIP_X : d / 2) / Math.max(Math.abs(u[1]), 1e-6)) + .045; };
/* B abstracts the coast: Douglas–Peucker to its essential turns, then a single rounding pass */
const dp = (p, eps) => { const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [ax, az] = p[a], [bx, bz] = p[b], L = Math.hypot(bx - ax, bz - az) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (az - p[i][1]) - (ax - p[i][0]) * (bz - az)) / L; if (d > md) { md = d; mi = i; } }
    if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); } } return p.filter((_, i) => keep[i]); };
/* every map but Germany stores closed rings (last point = first); Douglas–Peucker then sees a zero-length chord and keeps 2 points */
const open = (p) => p.length > 1 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1] ? p.slice(0, -1) : p;
const fillet = (p, R) => p.flatMap((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]);
  const u = [(a[0] - q[0]) / la, (a[1] - q[1]) / la], v = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb], half = Math.acos(cl(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2, d = Math.min(R / Math.max(.05, Math.tan(half)), la * .48, lb * .48);
  return Array.from({ length: 9 }, (_, k) => { const t = k / 8, s = 1 - t, A = [q[0] + u[0] * d, q[1] + u[1] * d], B = [q[0] + v[0] * d, q[1] + v[1] * d]; return [s * s * A[0] + 2 * s * t * q[0] + t * t * B[0], s * s * A[1] + 2 * s * t * q[1] + t * t * B[1]]; }); });
const LAND = DE.land.map(open).map(poly => { const q = poly.map(([x, y]) => sh(warp([wx(x), wz(y)]))); return COMP === 'B' ? chaikin(dp(q, .05)) : COMP === 'S' ? fillet(dp(q, .075), .13) : chaikin(chaikin(q)); }).filter(p => p.length > 3 && Math.abs(area2(p)) > .02);
/* a city must stand on the coast as drawn here (abstracted, rounded), not only on the raw outline: pull any that fall outside it, or too near its edge, back in */
for (const id in P) { const q = keepInside(P[id], LAND, .05); P[id][0] = q[0]; P[id][1] = q[1]; }
/* the board's edge: a quarter-round over a deep ceramic wall, normals smoothed around the outline so the coast reads as one
   continuous moulded slab instead of a run of flat facets; no flat facets */
function landSlab(poly, g, r = .0065, depth = .14, K = 3, noTop = false) { const n = poly.length, ccw = area2(poly) > 0;
  const ring = Array.from({ length: K + 1 }, (_, k) => { const a = k / K * Math.PI / 2; return { pts: inset(poly, r - r * Math.sin(a)), y: -r + r * Math.cos(a), a }; });
  const IN = inset(poly, .002), out = poly.map((q, i) => { const m = IN[i], dx = q[0] - m[0], dz = q[1] - m[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; });
  const top = c4(C.ivory), wall = c4(C.ivoryWall);
  if (!noTop) topOnly(ring[0].pts, 0, top, g);
  const strip = (A, B, ya, yb, na, nb, ca, cb) => { for (let i = 0; i < n; i++) { const [i0, i1] = ccw ? [(i + 1) % n, i] : [i, (i + 1) % n];
    const v = (P, y, j) => [P[j][0], y, P[j][1]], N = (f, j) => f(j);
    g.tri(v(A, ya, i0), v(B, yb, i0), v(B, yb, i1), ca, 0, [N(na, i0), N(nb, i0), N(nb, i1)]);
    g.tri(v(A, ya, i0), v(B, yb, i1), v(A, ya, i1), ca, 0, [N(na, i0), N(nb, i1), N(na, i1)]); } };
  const nrmAt = (a) => (j) => [out[j][0] * Math.sin(a), Math.cos(a), out[j][1] * Math.sin(a)];
  for (let k = 0; k < K; k++) strip(ring[k].pts, ring[k + 1].pts, ring[k].y, ring[k + 1].y, nrmAt(ring[k].a), nrmAt(ring[k + 1].a), top, top);
  const side = nrmAt(Math.PI / 2); strip(poly, poly, -r, -depth, side, side, wall);
  return g; }
/* ---------- regions: one pigmented slab per region, cut from the land along the official borders ----------
   A point belongs to the region of its nearest city (the same Voronoi the game has always used for its seams), so the cut
   follows the assignment exactly. Each slab is the land minus half a seam on every regional border: quarter-round lip,
   pigmented wall down to the sea, a channel floor under its cuts, and a graphite bed under the seam. The renderer lifts each
   region by its own amount (gl2.js regionOf), so everything standing on it travels with it */
const REGK = Object.keys(DE.regions);
const ARCH = { seam: .0035, seamD: .026, bevel: .0075, thick: .13, drop: .075, speed: 1650 }; /* round 16 (DEC-034): unused regions sink deeper, plates are thicker, the lift is slower */ /* thick: the wall standing above the sea */
let RF = null; /* the region raster: the costliest step (seconds on an iPad), built on first use and kept for the page */
const rfBuild = () => { const CELL = .006, xs = LAND.flat().map(q => q[0]), zs = LAND.flat().map(q => q[1]), m = 4 * CELL;
  const x0 = Math.min(...xs) - m, z0 = Math.min(...zs) - m, NX = Math.ceil((Math.max(...xs) + m - x0) / CELL) + 1, NZ = Math.ceil((Math.max(...zs) + m - z0) / CELL) + 1;
  /* the coast from an antialiased raster: coverage crosses .5 on the true outline, so the contour lands within a fraction of a cell */
  const cv = Object.assign(document.createElement('canvas'), { width: NX, height: NZ }), cx = cv.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#fff'; cx.beginPath(); for (const poly of LAND) { poly.forEach(([x, z], i) => cx[i ? 'lineTo' : 'moveTo']((x - x0) / CELL + .5, (z - z0) / CELL + .5)); cx.closePath(); } cx.fill();
  const px = cx.getImageData(0, 0, NX, NZ).data, land = new Float32Array(NX * NZ), reg = new Int8Array(NX * NZ), reg2 = new Int8Array(NX * NZ), sd = new Float32Array(NX * NZ);
  const cs = DE.cities.map(c => [P[c.id][0], P[c.id][1], REGK.indexOf(c.reg)]);
  const SOFT = 9, sw = new Float64Array(REGK.length), sx = new Float64Array(REGK.length), sz = new Float64Array(REGK.length);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = x0 + i * CELL, z = z0 + j * CELL; land[k] = (px[k * 4 + 3] / 255 - .5) * CELL;
    sw.fill(0); sx.fill(0); sz.fill(0); for (const c of cs) { const dx = x - c[0], dz = z - c[1], d = Math.sqrt(dx * dx + dz * dz) + 1e-6, w = Math.exp(-SOFT * d), r = c[2]; sw[r] += w; sx[r] += w * dx / d; sz[r] += w * dz / d; }
    let a = 0, b = -1; for (let r = 1; r < sw.length; r++) if (sw[r] > sw[a]) a = r; for (let r = 0; r < sw.length; r++) if (r !== a && (b < 0 || sw[r] > sw[b])) b = r;
    reg[k] = a; reg2[k] = b; sd[k] = sw[b] > 0 ? Math.log(sw[a] / sw[b]) / SOFT / Math.max(.35, Math.hypot(sx[a] / sw[a] - sx[b] / sw[b], sz[a] / sw[a] - sz[b] / sw[b])) : 1; } /* distance to the nearest regional border */
  return { CELL, x0, z0, NX, NZ, land, reg, reg2, sd }; };
/* marching squares on min(land, inside-region − t): closed loops, chained edge to edge */
function regionLoops(r, t) { RF ??= rfBuild(); const { CELL, x0, z0, NX, NZ, land, reg, reg2, sd } = RF, f = new Float32Array(NX * NZ);
  for (let k = 0; k < f.length; k++) f[k] = Math.min(land[k], (reg[k] === r ? sd[k] : reg2[k] === r ? -sd[k] : -1) - t); /* outside r, only a border that faces r counts */
  const pt = new Map(), nb = new Map(), link = (a, b) => { (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); };
  const ep = (i, j, v) => { const id = ((j * NX + i) << 1) | v; if (!pt.has(id)) { const a = f[j * NX + i], b = v ? f[(j + 1) * NX + i] : f[j * NX + i + 1], q = a / (a - b);
    pt.set(id, [x0 + (i + (v ? 0 : q)) * CELL, z0 + (j + (v ? q : 0)) * CELL]); } return id; };
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const a = f[j * NX + i] > 0, b = f[j * NX + i + 1] > 0, c = f[(j + 1) * NX + i + 1] > 0, d = f[(j + 1) * NX + i] > 0, cs = a | b << 1 | c << 2 | d << 3; if (!cs || cs === 15) continue;
    const E = [a !== b && ep(i, j, 0), b !== c && ep(i + 1, j, 1), d !== c && ep(i, j + 1, 0), a !== d && ep(i, j, 1)];
    if (cs === 5 || cs === 10) { const mid = (f[j * NX + i] + f[j * NX + i + 1] + f[(j + 1) * NX + i + 1] + f[(j + 1) * NX + i]) > 0;
      if ((cs === 5) === mid) { link(E[0], E[1]); link(E[2], E[3]); } else { link(E[3], E[0]); link(E[1], E[2]); } }
    else { const e = E.filter(v => v !== false); link(e[0], e[1]); } }
  const seen = new Set(), loops = [];
  for (const s0 of nb.keys()) { if (seen.has(s0)) continue; const L = []; let prev = -1, cur = s0;
    while (cur !== undefined && !seen.has(cur)) { seen.add(cur); L.push(pt.get(cur)); const n2 = nb.get(cur), nx = n2[0] !== prev ? n2[0] : n2[1]; prev = cur; cur = nx; }
    if (L.length > 8) { const q = dp(L, .0009); if (q.length > 3 && Math.abs(area2(q)) > .004) loops.push(q); } }
  return loops; }
/* ---------- the geometry every board on the page shares: built once (the map only changes with a reload), uploaded per renderer ---------- */
const memo = {};
const boardOut = () => memo.board ??= (() => { const g = new G(), T = ARCH.thick + .04; /* walls run a little under the waterline */
  REGK.forEach((_, r) => { const e0 = g.e.length; for (const q of regionLoops(r, ARCH.seam / 2 + ARCH.bevel * .85)) topOnly(q, 0, c4(C.ivory), g); /* the top from the field, not an inset */
    for (const q of regionLoops(r, ARCH.seam / 2)) { landSlab(q, g, ARCH.bevel, T, 3, true); topOnly(q, -CH.d, c4(C.floor), g); }
    for (const q of regionLoops(r, .0003)) topOnly(q, -Math.max(CH.d + .002, ARCH.seamD), c4(C.floor), g);
    for (let i = e0; i < g.e.length; i++) g.e[i] += 1000 * (r + 1); }); /* each vertex carries its region, so the renderer lifts it with its slab */
  return g.out(); })();
const inLand = (x, z) => LAND.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
/* connections: a trough between two round terminal sockets just outside the largest plinth. The cut itself is a distance
   field (baked once, sampled by the board shader); its walls are real geometry so the light rakes into them */
const chanData = () => memo.chan ??= (() => { const EB = {}, shapes = [], chanG = new G();
  for (const [a, b] of DE.edges) { const A = P[a], B = P[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    const ra = Math.min(exitR(u), L / 2 - .06), rb = Math.min(exitR([-u[0], -u[1]]), L / 2 - .06);
    const TA = [A[0] + u[0] * ra, A[1] + u[1] * ra], TB = [B[0] - u[0] * rb, B[1] - u[1] * rb], nv = [-u[1], u[0]];
    shapes.push({ cap: [TA, TB], r: CH.w }, { c: TA, r: CH.rT }, { c: TB, r: CH.rT }, { cap: [TA, A], r: CH.wc }, { cap: [TB, B], r: CH.wc });
    const s0 = Math.sqrt(CH.rT ** 2 - CH.w ** 2), off = (T, s, k) => [T[0] + u[0] * s + nv[0] * k, T[1] + u[1] * s + nv[1] * k];
    wallQ(chanG, off(TB, -s0, CH.w), off(TA, s0, CH.w), CH.d, c4(C.chWall)); wallQ(chanG, off(TA, s0, -CH.w), off(TB, -s0, -CH.w), CH.d, c4(C.chWall));
    for (const [T, dir, Cc] of [[TA, u, A], [TB, [-u[0], -u[1]], B]]) { const ga = Math.atan2(dir[1], dir[0]), gap = Math.asin(CH.w / CH.rT), gc = Math.asin(CH.wc / CH.rT), seg = 40;
      const d = [-dir[0], -dir[1]], nd = [-d[1], d[0]], s1 = Math.sqrt(CH.rT ** 2 - CH.wc ** 2), o = (P0, s, k) => [P0[0] + d[0] * s + nd[0] * k, P0[1] + d[1] * s + nd[1] * k];
      wallQ(chanG, o(Cc, 0, CH.wc), o(T, s1, CH.wc), CH.d, c4(C.chWall)); wallQ(chanG, o(T, s1, -CH.wc), o(Cc, 0, -CH.wc), CH.d, c4(C.chWall));
      for (let i = 0; i < seg; i++) { const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, dm = Math.abs(((a0 + a1) / 2 - ga + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (dm < gap + Math.PI / seg || Math.PI - dm < gc + Math.PI / seg) continue; wallQ(chanG, [T[0] + Math.cos(a0) * CH.rT, T[1] + Math.sin(a0) * CH.rT], [T[0] + Math.cos(a1) * CH.rT, T[1] + Math.sin(a1) * CH.rT], CH.d, c4(C.chWall)); } }
    EB[ekey(a, b)] = { a, b, TA, TB }; }
  /* where a link crosses water it runs in a slim graphite cable tray on round piers: engineering over open sea, never invented
     land. The tray's floor is the channel floor, so inlay, filament and masts carry on unchanged */
  const brG = new G(), DK = c4('#4B453D', 1), PIER = c4('#6B665C', 1), fl = -CH.d, SEA = -ARCH.thick;
  for (const k in EB) { const { TA, TB } = EB[k], N = 120, L = Math.hypot(TB[0] - TA[0], TB[1] - TA[1]), runs = []; let run = null;
    for (let i = 0; i <= N; i++) { const t = i / N, wet = !inLand(lerp(TA[0], TB[0], t), lerp(TA[1], TB[1], t));
      if (wet && run == null) run = t; if ((!wet || i === N) && run != null) { runs.push([run, t]); run = null; } }
    for (const [t0, t1] of runs) { const a = cl(t0 - .02 / L), b = cl(t1 + .02 / L), u = [(TB[0] - TA[0]) / L, (TB[1] - TA[1]) / L], nv = [-u[1], u[0]], len = (b - a) * L;
      const at = (s, k) => [lerp(TA[0], TB[0], a) + u[0] * s + nv[0] * k, lerp(TA[1], TB[1], a) + u[1] * s + nv[1] * k];
      /* in short pieces, so each rises or sinks with the region under it (see wallQ) */
      const n = Math.max(1, Math.ceil(len / .03)), bar = (k0, k1, top, depth, bv) => { for (let i = 0; i < n; i++) { const s0 = len * i / n, s1 = len * (i + 1) / n;
        bevelSlab([at(s0, k0), at(s1, k0), at(s1, k1), at(s0, k1)], top, depth, bv, DK, DK, brG, bv); } };
      bar(-CH.w - .006, CH.w + .006, fl, .008, .0008);
      for (const s of [-1, 1]) bar(s * CH.w, s * (CH.w + .006), -.001, -.001 - fl, .0016);
      const np = Math.round(len / .24), h = fl - .008 - SEA;
      for (let i = 0; i < np; i++) { const q = at(len * (i + .5) / np, 0);
        brG.put(lathe([[0, 0], [.017, 0], [.017, .012], [.0145, .0155], [.0068, .0155], [.0054, .024], [.0054, h - .012], [.011, h], [0, h]], 24, () => PIER, new G(), true), q[0], SEA, q[1]); } } }
  /* the channel field: f = distance to the nearest cut boundary (negative inside), stored as R8 over the board's extent.
     shortcut: capped at 2048² on iPad memory grounds (the prototype used 4096²); raise it if the cut's edges look soft */
  const GMIN = -.02, GR = .1, TX = .003, xs = LAND.flat().map(q => q[0]), zs = LAND.flat().map(q => q[1]);
  const x0 = Math.min(...xs) - .1, z0 = Math.min(...zs) - .1; let W = Math.ceil((Math.max(...xs) + .1 - x0) / TX), H = Math.ceil((Math.max(...zs) + .1 - z0) / TX);
  const k = Math.min(1, 2048 / Math.max(W, H)); W = Math.ceil(W * k); H = Math.ceil(H * k); const sx = (Math.max(...xs) + .1 - x0) / W, sz = (Math.max(...zs) + .1 - z0) / H;
  const f = new Float32Array(W * H).fill(GMIN + GR);
  for (const s of shapes) { const pts = s.cap || [s.c, s.c], pad = s.r + GMIN + GR;
    const i0 = Math.max(0, Math.floor((Math.min(pts[0][0], pts[1][0]) - pad - x0) / sx)), i1 = Math.min(W - 1, Math.ceil((Math.max(pts[0][0], pts[1][0]) + pad - x0) / sx));
    const j0 = Math.max(0, Math.floor((Math.min(pts[0][1], pts[1][1]) - pad - z0) / sz)), j1 = Math.min(H - 1, Math.ceil((Math.max(pts[0][1], pts[1][1]) + pad - z0) / sz));
    const [A, B] = pts, dx = B[0] - A[0], dz = B[1] - A[1], ll = dx * dx + dz * dz || 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const px = x0 + (i + .5) * sx, pz = z0 + (j + .5) * sz;
      const t = cl(((px - A[0]) * dx + (pz - A[1]) * dz) / ll), d = Math.hypot(px - A[0] - dx * t, pz - A[1] - dz * t) - s.r, o = j * W + i; if (d < f[o]) f[o] = d; } }
  return { EB, out: chanG.out(), bridge: brG.out(), groove: [f, W, H, [x0, z0, x0 + W * sx, z0 + H * sz]] }; })();
const typeOuts = () => memo.types ??= [annexG(), hallG(), factoryG()].map(g => g.out()); /* the AO bake is the costly part */
/* the three costly builds (~0.7 s, 0.1 s, 0.7 s on a Mac, seconds on an iPad) run in a worker (warm15.js); without one, or if it
   fails, the first table builds them itself as before */
export const buildMemo = () => { boardOut(); chanData(); typeOuts(); return memo; };
export const warmBoard = () => new Promise(res => { if (memo.types) return res(); let w, done = false; const end = (m) => { if (done) return; done = true; clearTimeout(t); if (m && !m.error) for (const k in m) memo[k] ??= m[k]; else console.warn('board worker:', m?.error); w?.terminate(); res(); }, t = setTimeout(() => end({ error: 'no answer in 10 s' }), 10000); /* a worker that never answers (a module worker Safari fails to start) must not hold the first table back */
  try { w = new Worker(new URL('./warm15.js', import.meta.url), { type: 'module' }); w.onmessage = (e) => end(e.data); w.onerror = (e) => end({ error: e.message }); w.postMessage(JSON.parse(JSON.stringify(DE))); } catch (e) { end({ error: String(e) }); } });
/* camera framing at this board's scale: r15's old board was ~1.9x larger, so its lengths are scaled by K */
const K = .52, FOV = .32;
const box2 = (pts, m) => { const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); return { x0: Math.min(...xs) - m, x1: Math.max(...xs) + m, z0: Math.min(...zs) - m, z1: Math.max(...zs) + m }; };
const LIM = box2(DE.cities.map(c => P[c.id]), 1.2), DMAX = Math.max(LIM.x1 - LIM.x0, LIM.z1 - LIM.z0) / (2 * Math.tan(FOV / 2)) * 1.1;
const fit = (pts, aspect, pitch, pad, minSpan) => { const b = box2(pts, pad), span = Math.max(minSpan, (b.x1 - b.x0) / aspect, (b.z1 - b.z0) * Math.sin(pitch) + .9 * K);
  const tx = (b.x0 + b.x1) / 2, tz = (b.z0 + b.z1) / 2 + .7 * K, ta = Math.tan(FOV / 2) * aspect;
  /* perspective: a city nearer the camera spreads wider than the target plane says (fidelity audit 23 Dec: Lisbon and the Spanish west coast fell off screen) */
  const tv = Math.tan(FOV / 2), near = Math.max(...pts.map(p => { const dz = p[1] - tz; return Math.max((Math.abs(p[0] - tx) + pad) * 1.05 / ta, (Math.abs(dz) * Math.sin(pitch) + pad) * 1.05 / tv) + dz * Math.cos(pitch); }));
  return { tx, tz, ty: 0, fov: FOV, pitch, yaw: 0, dist: Math.max(1.05 * span / (2 * Math.tan(FOV / 2)), near) }; };
export function createBoard(canvas, view, opt = {}) {
const R = createRenderer(canvas, { shadowSize: matchMedia('(pointer: coarse)').matches ? 2048 : 4096, /* 16 MB instead of 64 on an iPad, and a quarter of the fill */ maxDpr: 2, /* native on a Retina iPad; the governor trims only motion (gl15.js) */ persist: new URLSearchParams(location.search).get('persist') !== '0' && !opt.preserve, preserve: !!opt.preserve }); R.look = LOOK; R.cam.fov = FOV;
CHROM = CHROMS[opt.chroma?.()] || CHROMS.A;
/* round 16 (DEC-034): daylight by round. The studio key travels over a short day: low and a touch warm from one side in the
   early rounds, higher and neutral mid-game, low and warm from the other side late; a cycle of seven rounds; DEC-196 V3: the travel is stronger (wider sweep, lower dawn and dusk, a warmer key; ownership colours stay untouched) */
{ const t = ((Math.max(1, view.round || 1) - 1) % 7) / 6, az = Math.atan2(-.38, .78) + (t - .5) * 1.8, el = .62 + .24 * Math.sin(Math.PI * t), w = 1 - Math.sin(Math.PI * t);
  LOOK.ldir = nrm([Math.cos(az) * Math.cos(el), -Math.sin(el), Math.sin(az) * Math.cos(el)]); LOOK.key = LIGHT0.key.map((v, i) => v * [1, 1 - .05 * w, 1 - .15 * w][i]); }
const mk = (g) => R.mesh(g.out()), mkO = (o) => R.mesh(o);
/* players: the board indexes them by seat; their colours feed the shader's player lights (6 seats) */
const PL = view.players.map((p, i) => opt.tint?.[i] || CO_BH[p.co].col), PID = Object.fromEntries(view.players.map((p, i) => [p.co, i]));
LOOK.pcol = Array.from({ length: 6 }, (_, i) => PL[i] ? hex(PL[i]).slice(0, 3) : [1, 1, 1]).flat();
const WATER = R.add(mk(new G().quad([-40, -.1, -40], [-40, -.1, 40], [40, -.1, 40], [40, -.1, -40], c4(C.water))), M4.id(), [1, 1, 1, 0], ex(MODE.water));
WATER.m = M4.trs(0, .1 - ARCH.thick, 0, 0, 1);
R.setCities(DE.cities.map(c => [...P[c.id], REGK.indexOf(c.reg)]));
R.add(mkO(boardOut()), M4.id(), [1, 1, 1, 0], ex(MODE.board));
/* which regions are in play: active ones at the playing level, the rest sunk by ARCH.drop and desaturated. Moved by a heavy,
   slightly under-damped spring, so a region rises and seats itself like a machined plate */
const INPLAY = REGK.map(r => view.regions.includes(r) ? 1 : 0), REGS = { on: INPLAY.slice(), v: new Float32Array(8), run: 0 };
R.liftOn = 1;
const regOk = (id) => !!INPLAY[REGK.indexOf(CITY[id].reg)];
function moveRegions(instant = D.reduced) { if (instant) { REGK.forEach((_, r) => { R.lift[r] = REGS.on[r] ? 0 : -ARCH.drop; R.regOn[r] = REGS.on[r]; REGS.v[r] = 0; }); R.invalidate(); return Promise.resolve(); }
  if (REGS.run) return REGS.run; const stop = R.hold(); let last = performance.now();
  return REGS.run = new Promise(res => { const step = (now) => { const dt = Math.min(.1, (now - last) / 1000) * D.speed, w = 6.5 / (ARCH.speed / 1000), z = .82; last = now; let moving = false;
    for (let n = 0; n < 8; n++) { const h = dt / 8; REGK.forEach((_, r) => { const T = REGS.on[r] ? 0 : -ARCH.drop; REGS.v[r] += (-w * w * (R.lift[r] - T) - 2 * z * w * REGS.v[r]) * h; R.lift[r] += REGS.v[r] * h; }); }
    REGK.forEach((_, r) => { const T = REGS.on[r] ? 0 : -ARCH.drop; R.regOn[r] = cl(1 + R.lift[r] / Math.max(1e-4, ARCH.drop)); if (Math.abs(R.lift[r] - T) > 2e-5 || Math.abs(REGS.v[r]) > 2e-4) moving = true; else { R.lift[r] = T; REGS.v[r] = 0; } });
    R.invalidate(); if (moving) requestAnimationFrame(step); else { REGS.run = 0; stop(); res(); } }; requestAnimationFrame(step); }); }
moveRegions(true);
const CHD = chanData(), EDGE = {};
for (const k in CHD.EB) { const e = CHD.EB[k]; EDGE[k] = { ...e, ends: { [e.a]: e.TA, [e.b]: e.TB } }; }
R.add(mkO(CHD.out), M4.id(), [1, 1, 1, 0], ex(MODE.board));
R.add(mkO(CHD.bridge), M4.id(), [1, 1, 1, 0], ex(MODE.ceramic));
R.setGroove(...CHD.groove, 0, 1);
/* round 19: unit bars in 48 pieces, so a line crossing into a sunk region follows the board instead of sloping through it */
const bars = (h, d, col, g = new G(), N = 48) => { for (let i = 0; i < N; i++) g.put(box(1 / N, h, d, col), (i + .5) / N, 0, 0); return g; };
const M_INLAY = mk((() => { const g = bars(.005, .0126, [1, 1, 1, 1]); g.e = g.e.map(() => .6); return g; })());
/* the glow that spills over the channel lips onto the board: a soft strip just above the surface, much wider than the cut */
const M_HALO = mk((() => { const g = new G(), N = 48; for (let i = 0; i < N; i++) g.quad([i / N, 0, -.065], [i / N, 0, .065], [(i + 1) / N, 0, .065], [(i + 1) / N, 0, -.065], [1, 1, 1, 0]); return g; })());
/* the luminous core: a slim bar riding at the channel's upper edge, shown only while current flows */
const M_FIL = mk(bars(.002, .009, c4(C.filament))); /* a narrow core, high in the cut, so it reads as a wire of light */
const FIL_Y = -.0032;
/* a small flat stop at each end of a line (DEC-227) */
const M_STUD = mk(lathe([[.0105, 0], [.0105, CH.d - .0012], [.0093, CH.d], [0, CH.d]], 32, () => [1, 1, 1, 1], new G(), false, () => 0));
const M_SPARK = mk(new G().put(box(1, .006, .009, c4('#FFE2B0'), 1), .5, 0, 0));
const TERM = {};
const stationEdge = (id, ux, uz) => { const f = F[id], t = Math.min(f.w / 2 / Math.max(Math.abs(ux), 1e-6), (uz > 0 ? f.d / 2 + f.sd : f.d / 2) / Math.max(Math.abs(uz), 1e-6)); return [P[id][0] + f.sx + ux * t, P[id][1] + uz * t]; };
for (const k in EDGE) { const E = EDGE[k];
  const tr = (T, U, d) => { const l = Math.hypot(U[0] - T[0], U[1] - T[1]); return [T[0] + (U[0] - T[0]) / l * d, T[1] + (U[1] - T[1]) / l * d]; }, IA = tr(E.TA, E.TB, CH.rT - .001), IB = tr(E.TB, E.TA, CH.rT - .001);
  E.inlay = Object.assign(R.add(M_INLAY, segM(IA[0], IA[1], IB[0], IB[1], -.0065), /* raised to mid-depth so ownership reads at play pitch */ [1, 1, 1, 0], ex(MODE.ceramic)), { visible: false });
  E.fil = Object.assign(R.add(M_FIL, segM(E.TA[0], E.TA[1], E.TB[0], E.TB[1], FIL_Y), [1, 1, 1, 0], ex(MODE.filament, 1, 0, 1)), { visible: false });
  E.halo = Object.assign(R.add(M_HALO, E.fil.m, [1, 1, 1, 0], ex(MODE.halo, .99, 0, 0)), { visible: false });
  Object.assign(E, { ry: -Math.atan2(E.TB[1] - E.TA[1], E.TB[0] - E.TA[0]), building: false });
  for (const id of [E.a, E.b]) { const T = E.ends[id]; (TERM[id] ??= []).push(TERM[k + '>' + id] = R.add(M_STUD, M4.trs(T[0], -CH.d, T[1]), [1, 1, 1, 0], ex(MODE.ceramic))); TERM[k + '>' + id].visible = regOk(id); } }
/* ---------- network style (Settings → Grid): A embedded channels, B power lines in a neutral finish, C power lines in the
   colour of the company that first built them (default). From the placement prototype: Disc masts, two sagging cables per
   span, a drop onto a terminal bar at each plinth. The channels stay in every style as the network of potential routes */
let NET = { A: 'A', B: 'B', C: 'C' }[opt.net?.()] || 'C';
const PY = { h: .1, low: .056, arm: .015, sag: .018, base: .003 }, cy0 = (h) => h - .017; /* low: the masts of a single-span link (GM-27) */
const cableY = (t, h) => cy0(h) - PY.sag * h / PY.h * 4 * t * (1 - t);
function spanG(h) { const g = new G(), r = .0017, Wc = [1, 1, 1, 1], N = 14;
  for (const zs of [-PY.arm, PY.arm]) for (let j = 0; j < N; j++) { const x0 = j / N, x1 = (j + 1) / N, y0 = cableY(x0, h), y1 = cableY(x1, h);
    g.quad([x0, y0 + r, zs], [x1, y1 + r, zs], [x1, y1 - r, zs], [x0, y0 - r, zs], Wc); g.quad([x0, y0 - r, zs], [x1, y1 - r, zs], [x1, y1 + r, zs], [x0, y0 + r, zs], Wc);
    g.quad([x0, y0, zs - r], [x0, y0, zs + r], [x1, y1, zs + r], [x1, y1, zs - r], Wc); g.quad([x1, y1, zs - r], [x1, y1, zs + r], [x0, y0, zs + r], [x0, y0, zs - r], Wc); }
  g.e = g.e.map(() => .6); return g; }
function spanHaloG(h) { const g = new G(), w = .055, N = 14;
  for (let j = 0; j < N; j++) { const x0 = j / N, x1 = (j + 1) / N; g.quad([x0, cableY(x0, h) + .002, -w], [x0, cableY(x0, h) + .002, w], [x1, cableY(x1, h) + .002, w], [x1, cableY(x1, h) + .002, -w], [1, 1, 1, 0]); } return g; }
/* Disc: a round column under a flat circular cap, insulators hung from the disc's rim */
function discG(h) { const g = new G(), T = [1, 1, 1, 1], Dk = c4(C.socket);
  g.put(lathe([[0, 0], [.011, 0], [.011, .0035], [.0085, .0055], [.0058, .009], [.0044, h - .007], [0, h - .007]], 20, () => Dk, new G(), true), 0, 0, 0);
  g.put(lathe([[0, 0], [.0044, 0], [.0044, h - .012], [0, h - .012]], 20, () => T, new G(), true), 0, .008, 0);
  g.put(lathe([[0, 0], [.0205, 0], [.0205, .0028], [.019, .0042], [0, .0042]], 40, () => T, new G(), true), 0, h - .0065, 0);
  for (const s of [-1, 1]) g.put(lathe([[0, 0], [.0024, 0], [.0024, .0105], [0, .0105]], 10, () => Dk, new G(), true), 0, cy0(h) + .0005, s * PY.arm);
  return g; }
const DROP_Y = FY - PY.base + .007;
const dropG = (h) => { const g = new G(), r = .0015, Wc = [1, 1, 1, 1], N = 10, y = t => lerp(cy0(h), DROP_Y, t) - .006 * 4 * t * (1 - t), z = (s, t) => s * PY.arm * lerp(1, .55, t);
  for (const s of [-1, 1]) for (let j = 0; j < N; j++) { const x0 = j / N, x1 = (j + 1) / N, y0 = y(x0), y1 = y(x1), a = z(s, x0), b = z(s, x1);
    g.quad([x0, y0 + r, a], [x1, y1 + r, b], [x1, y1 - r, b], [x0, y0 - r, a], Wc); g.quad([x0, y0 - r, a], [x1, y1 - r, b], [x1, y1 + r, b], [x0, y0 + r, a], Wc);
    g.quad([x0, y0, a - r], [x0, y0, a + r], [x1, y1, b + r], [x1, y1, b - r], Wc); g.quad([x1, y1, b - r], [x1, y1, b + r], [x0, y0, a + r], [x0, y0, a - r], Wc); }
  g.e = g.e.map(() => .6); return g; };
const [LINE, LOW] = [PY.h, PY.low].map(h => ({ pylon: mk(discG(h)), span: mk(spanG(h)), halo: mk(spanHaloG(h)), drop: mk(dropG(h)) }));
const M_BAR = mk(new G().put(box(.008, .007, PY.arm * 1.1 + .01, [1, 1, 1, 1]), 0, .0035, 0));
const DROPS = {}, NEUTRAL = { pylon: c4('#E4DBC9', 1), cable: c4('#4B453D', 1) };
function setDrops(id) { const f = F[id]; for (const Dr of DROPS[id] || []) { const E = Dr.E, c = [P[id][0] + f.sx, P[id][1]], T = E.ends[id];
  const l = Math.hypot(T[0] - c[0], T[1] - c[1]) || 1, ux = (T[0] - c[0]) / l, uz = (T[1] - c[1]) / l;
  const e = stationEdge(id, ux, uz), m = .018 /* the bar sits wholly on the plinth, never over a corner */, cx = P[id][0] + f.sx, z0 = P[id][1] - f.d / 2, z1 = P[id][1] + f.d / 2 + (uz > 0 ? f.sd : 0);
  const L = [Math.min(cx + f.w / 2 - m, Math.max(cx - f.w / 2 + m, e[0] - ux * .008)), Math.min(z1 - m, Math.max(z0 + m, e[1] - uz * .008))], onStrip = L[1] > P[id][1] + f.d / 2;
  Dr.c.m = segM(T[0], T[1], L[0], L[1], PY.base); Dr.bar.m = M4.trs(L[0], (onStrip ? FYS : FY) + f.dip, L[1], -Math.atan2(L[1] - T[1], L[0] - T[0])); } }
const showDrop = (Dr, on, first) => { Dr.c.visible = Dr.bar.visible = on; Dr.c.tint = first || NEUTRAL.cable; Dr.bar.tint = first || NEUTRAL.pylon; };
function spanAB(E, from, i) { const rev = E.ends[from] !== E.TA, a = rev ? E.pts[E.n - i] : E.pts[i], b = rev ? E.pts[E.n - i - 1] : E.pts[i + 1]; return [a, b]; }
function orient(E, from) { E.cab.forEach((c, i) => { const [a, b] = spanAB(E, from, i); c.m = E.chalo[i].m = segM(a[0], a[1], b[0], b[1], PY.base); }); }
for (const k in EDGE) { const E = EDGE[k];
  /* masts every ~0.2 from terminal to terminal; a short link is a single span: no mid-mast crowding the plinths, and
     low masts, so they stand clear of the pieces and the city names behind them (GM-27) */
  const L = Math.hypot(E.TB[0] - E.TA[0], E.TB[1] - E.TA[1]), n = Math.max(1, Math.round(L / .2)), M = n === 1 ? LOW : LINE;
  Object.assign(E, { n, builder: null, pts: Array.from({ length: n + 1 }, (_, i) => [lerp(E.TA[0], E.TB[0], i / n), lerp(E.TA[1], E.TB[1], i / n)]) });
  E.pyl = E.pts.map(q => Object.assign(R.add(M.pylon, M4.trs(q[0], PY.base, q[1], E.ry), NEUTRAL.pylon, ex(MODE.ceramic)), { visible: false }));
  E.cab = E.pts.slice(1).map(() => Object.assign(R.add(M.span, M4.id(), NEUTRAL.cable, ex(MODE.filament, 1, 0, 1.2)), { visible: false }));
  E.chalo = E.cab.map(() => Object.assign(R.add(M.halo, M4.id(), [1, 1, 1, 0], ex(MODE.halo, .99, 0, 0)), { visible: false }));
  E.drop = {}; for (const id of [E.a, E.b]) (DROPS[id] ??= []).push(E.drop[id] = { E, c: Object.assign(R.add(M.drop, M4.id(), NEUTRAL.cable, ex(MODE.filament, 1, 0, 1.2)), { visible: false }), bar: Object.assign(R.add(M_BAR, M4.id(), NEUTRAL.pylon, ex(MODE.ceramic)), { visible: false }) });
  orient(E, E.a); }
/* the overhead line's resting state for the current style: built routes stand, unbuilt ones show only their channel */
function overheadState(k) { const E = EDGE[k], o = S.edges[k], built = !!o?.length && !E.pending;
  if (!built) E.builder = null; else if (E.builder == null) E.builder = o[0];
  if (E.building) return; const show = NET !== 'A' && built, first = NET === 'C' && E.builder != null ? c4(own15(E.builder), 1) : null;
  E.pyl.forEach((q, i) => { q.visible = show; q.tint = first || NEUTRAL.pylon; q.m = M4.trs(E.pts[i][0], PY.base, E.pts[i][1], E.ry); q.ex[2] = 0; q.ex[3] = MODE.ceramic + .3; /* + .3: casts no shadow (gl15.js FS_SH) */ });
  E.cab.forEach((c, i) => { c.visible = show; c.tint = first || NEUTRAL.cable; if (!show) E.chalo[i].visible = false; }); Object.values(E.drop).forEach(Dr => showDrop(Dr, show, first)); }
const COST = 'B'; /* cost terminals: the link cost on a disc at the channel's midpoint */
const CT = { r: .027, h: .0072, aw: .062, ad: .036, ah: .0014 };
const M_CTB = mk(lathe([[0, 0], [CT.r, 0], [CT.r, CT.h - .0016], [CT.r - .0016, CT.h], [0, CT.h]], 40, () => [1, 1, 1, 1], new G(), false, (k) => k === 2 ? 1 : 0));
const M_CTA = mk(bevelSlab(rect(1, 1), CT.ah, .02, .0012, [1, 1, 1, 1], [1, 1, 1, 1], new G(), .0009));
/* round 16 (DEC-034): a cost terminal sits where its disc stays clear of every other channel's groove (the midpoint if it can) */
const segD16 = (x, z, A, B) => { const ux = B[0] - A[0], uz = B[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * ux + (z - A[1]) * uz) / (ux * ux + uz * uz || 1e-9))); return Math.hypot(x - A[0] - ux * t, z - A[1] - uz * t); };
const ctAt = (E) => { for (const t of [.5, .44, .56, .38, .62, .32, .68, .26, .74]) { const x = E.TA[0] + (E.TB[0] - E.TA[0]) * t, z = E.TA[1] + (E.TB[1] - E.TA[1]) * t;
  if (Object.values(EDGE).every(o => o === E || segD16(x, z, o.TA, o.TB) > CT.r * 1.6 + CH.w)) return [x, z]; } return [(E.TA[0] + E.TB[0]) / 2, (E.TA[1] + E.TB[1]) / 2]; };
for (const k in EDGE) { const E = EDGE[k], [mx, mz] = ctAt(E); E.mid = [mx, mz];
  E.ctB = Object.assign(R.add(M_CTB, M4.trs(mx, -.0015, mz), [1, 1, 1, .9], ex(MODE.ceramic)), { visible: false });
  E.ctA = Object.assign(R.add(M_CTA, M4.trs(mx, 0, mz, E.ry, CT.aw, 1, CT.ad), [1, 1, 1, 1], ex(MODE.ceramic)), { visible: false }); }
const M_FOUND = mk(bevelSlab(rect(1, 1), FY, FY + .01, .006, [1, 1, 1, 1], [1, 1, 1, 1], new G(), .004)); /* a machined arris, not a soft chamfer */
const M_STRIP = mk(bevelSlab(rect(1, 1), FYS, FYS + .01, .004, [1, 1, 1, 1], [1, 1, 1, 1], new G(), .003));
const M_PIP = mk(disc(.01, [...hex(C.socket).slice(0, 3), 1], 0, 18));
const M_FRAME = mk(frameG(1, 1, .01, .04));
const M_BRACKET = mk((() => { const g = new G(), w = .0035; g.put(box(.05, .002, w, c4(C.gold), 1), .025, 0, 0); g.put(box(w, .002, .05, c4(C.gold), 1), 0, 0, .025); return g; })());
const M_RAY = mk(box(.003, 1, .003, c4(C.gold), 1));
const M_RING = mk(annulus(.75, 1, c4(C.gold), 1, 128)); /* wide band: the crest sits at r .9 and broadens as it runs */
const M_CQ = mk(new G().quad([-.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [1, 1, 1, 0])); /* contact quad: the shader draws the footprint's rounded rectangle in it */
const M_BLOB = mk(annulus(1, 0, [0, 0, 0, 0], 0, 40)); /* wound to face up: as a plain disc it was back-face culled and never drew */
const M_POOL = mk(disc(1, [0, 0, 0, 0], 0, 40));
const M_TYPE = typeOuts().map(mkO), M_PIECE = M_TYPE[0];
const F = {}; const FOOT_M = .014; /* a plinth's contact occlusion reaches 14 mm past its edge */
for (const c of DE.cities) { const [x, z] = P[c.id];
  F[c.id] = { dip: 0, sx: 0, sz: 0, sd: STRIP, xs: 0, w: FSZ[0][0], d: FSZ[0][1], it: R.add(M_FOUND, M4.id(), [1, 1, 1, 1], ex(MODE.ceramic)),
    strip: Object.assign(R.add(M_STRIP, M4.id(), [1, 1, 1, 1], ex(MODE.ceramic)), { visible: false }),
    blob: R.add(M_CQ, M4.id(), [1, 1, 1, 0], ex(MODE.contact, .36, FOOT_M, 0)),
    pips: [0, 1, 2].map(() => R.add(M_PIP, M4.id(), [1, 1, 1, 0], ex(MODE.paint))),
    frame: Object.assign(R.add(M_FRAME, M4.id(), [1, 1, 1, 0], ex(MODE.glow, .9, .12, 3.2)), { visible: false }),
    lum: Object.assign(R.add(M_FRAME, M4.id(), [1, 1, 1, 0], ex(MODE.glow, .99, 0, 2.4)), { visible: false }),
    pool: Object.assign(R.add(M_POOL, M4.id(), [1, 1, 1, 0], ex(MODE.pool, 1, 0)), { visible: false }) }; /* DEC-039: a pool of warm light on the stone marks a city you can afford to connect */ /* a supplied plinth's light where it meets the board */
  setFound(c.id); }
function setFound(id) { const [x0, z0] = P[id], f = F[id], x = x0 + f.sx, z = z0 + f.sz, y = f.dip;
  const zb = z + f.sd / 2, db = f.d + f.sd; /* the whole station: plateau plus strip */
  f.it.m = M4.trs(x, y, z, 0, f.w, 1, f.d); f.strip.m = M4.trs(x, y, z + f.d / 2 + f.sd / 2, 0, f.w, 1, f.sd); f.blob.m = M4.trs(x, .0005, zb, 0, f.w + 2 * FOOT_M, 1, db + 2 * FOOT_M);
  f.frame.m = M4.trs(x, .0007, zb, 0, f.w + .03, 1, db + .03); f.pool.m = M4.trs(x, .0004, zb, 0, (f.w + db) * .95, 1, (f.w + db) * .95); f.lum.m = M4.trs(x, .0009, zb, 0, f.w + .026, 1, db + .026);
  f.pips.forEach((p, i) => p.m = M4.trs(x + [.045, -.045, 0][i], /* pips sit where their buildings end up: right, left, centre */ FY + y + .0006, z + f.d / 2 - .016)); setDrops(id); }
/* the plinth eases to the size its occupancy needs */
function growFound(id, n, ms = 260) { const f = F[id], [w1, d1, z1] = FSZ[Math.min(3, n)], w0 = f.w, d0 = f.d, z0 = f.sz; if (w0 === w1 && d0 === d1 && z0 === z1) return;
  tween(D.reduced ? 0 : ms, k => { f.w = lerp(w0, w1, k); f.d = lerp(d0, d1, k); f.sz = lerp(z0, z1, k); setFound(id); R.invalidate(); }, { ease: 'inout', hold: R.hold }); }
/* ---------- state: what the game says is on the board ----------
   occ: city → seats in build order (engine owners), edges: link → seats that own it (from each player's links) */
const S = { step: view.step || 1, cur: opt.me ?? 0, powered: false, occ: Object.fromEntries(DE.cities.map(c => [c.id, (opt.owners?.[c.id] || []).slice()])), edges: {} };
if (!opt.owners) view.players.forEach((p, i) => (p.cities || []).forEach(id => S.occ[id]?.push(i)));
view.players.forEach((p, i) => (p.links || []).forEach(([a, b]) => { const k = ekey(a, b); if (EDGE[k]) (S.edges[k] ??= []).includes(i) || S.edges[k].push(i); }));
const SLOT = SLOT_COST;
/* what each city offers the player now, from the screen's name info: a click and a cost make it an option ('no': unaffordable) */
let FT; /* GM-67 (DEC-164): a chosen city rises on an ivory column; height is the one mark no company uses */
/* GM-77 (DEC-164): companies outside QUIET step back to the board's own stone; null shows everyone */
let QUIET = null, RING = new Set(); const own15 = (i) => !QUIET || QUIET.has(i) ? PL[i] : '#BDB6A6';
let INFO = {}, AV = {}, MARK = new Set(), PREV = new Set(), FOCUS = null;
function evaluate(id) { const o = S.occ[id], i = INFO[id]; if (!regOk(id)) return { ok: false, why: 'region', slot: null };
  if (i?.cost == null || !i.click) return { ok: false, why: '', slot: null };
  const no = /\bno\b/.test(i.cls || ''), slot = Math.min(2, o.length); return { ok: !no, why: no ? 'money' : '', slot, cost: i.cost, conn: Math.max(0, i.cost - SLOT[slot]) }; }
/* ---------- pieces ---------- */
const pieces = [];
const SCALE = [1, 1, 1]; /* fixed: a building never shrinks when the city grows */
const slotXY = (n, i) => SLOTS[Math.min(3, Math.max(1, n)) - 1][i];
function newPiece(p) { const pc = { p, x: 0, y: FY, z: 0, lx: 0, lz: 0, s: 1, sx: 1, sy: 1, a: 1, glow: 0,
  it: R.add(M_PIECE, M4.id(), c4(PL[p], 1), ex(MODE.piece)), blob: R.add(M_CQ, M4.id(), [1, 1, 1, 0], ex(MODE.contact, 0, .008, 0)),
  pool: Object.assign(R.add(M_POOL, M4.id(), [1, 1, 1, 0], ex(MODE.pool, 1, 0)), { visible: false }) }; pieces.push(pc); return pc; }
/* the contact shadow is only the occlusion right under the base: it is tight and dark on contact and is gone within a few
   millimetres of lift, where the soft cast shadow (shadow map, widening with height) takes over */
function upd(pc) { if (pc.place) { pc.place(pieceM(pc.x, pc.y, pc.z, pc.lx, pc.lz, pc.s * pc.sx, pc.s * pc.sy)); return R.invalidate(); } pc.it.m = pieceM(pc.x, pc.y, pc.z, pc.lx, pc.lz, pc.s * pc.sx, pc.s * pc.sy); pc.it.ex[1] = pc.a; pc.it.ex[0] = pc.glow;
  const surf = onFound(pc.x, pc.z) ? FY : 0, h = Math.max(0, pc.y - surf);
  /* only contact occlusion right under the base, gone within a centimetre of lift: in the air the shadow map's cast shadow,
     thrown along the key light, is the only shadow (a disc kept under a hovering piece read as a second, wrong shadow) */
  /* sky occlusion in the shape of the base: the city hides part of the sky from the stone under it. Its strength is the solid
     angle it covers, a²/(a²+h²), its edge as soft as it is high: a faint breath under a suspended city that concentrates,
     straight below, over the last few centimetres, and is the dense contact at the foot once it stands. The key light's
     cast shadow (shadow map) is thrown separately, along the light */
  const [fw, fd] = FP[Math.max(0, M_TYPE.indexOf(pc.it.mesh))], a = Math.min(fw, fd) * .5 * pc.s, m = .007 + h * .9, k = a * a / (a * a + h * h * 4);
  pc.blob.m = M4.trs(pc.x, surf + .0006, pc.z, 0, fw * pc.s * pc.sx + 2 * m, 1, fd * pc.s * pc.sx + 2 * m); pc.blob.ex[1] = pc.a * .38 * k; pc.blob.ex[0] = m;
  pc.pool.visible = pc.glow > .01; pc.pool.m = M4.trs(pc.x, surf + .0009, pc.z, 0, .3 * pc.s); pc.pool.ex[0] = pc.glow * .55; R.invalidate(); }
const onFound = (x, z) => DE.cities.some(c => Math.abs(P[c.id][0] - x) < F[c.id].w / 2 && Math.abs(P[c.id][1] + F[c.id].sz - z) < F[c.id].d / 2); /* the plateau: what a building can stand on */
function dropPiece(pc) { R.remove(pc.it); R.remove(pc.blob); R.remove(pc.pool); pieces.splice(pieces.indexOf(pc), 1); }

/* guides (Align): corner brackets on the plinth and hair-thin plumb lines up to the piece */
const guides = { br: [0, 1, 2, 3].map(() => Object.assign(R.add(M_BRACKET, M4.id(), [1, 1, 1, 0], ex(MODE.glow, 1, 1, 3.5)), { visible: false })),
  ray: [0, 1, 2, 3, 4].map(() => Object.assign(R.add(M_RAY, M4.id(), [1, 1, 1, 0], ex(MODE.beam, .99, 0)), { visible: false })) };
/* the target foundation's gold perimeter brightens with the magnet's pull */
let lit = null;
function frameGlow(id, a) { if (lit && lit !== id) F[lit].frame.ex[0] = .12; lit = a > .01 ? id : null; if (id) F[id].frame.ex[0] = .12 * (1 - a); } /* the target's marker gives way to the plateau's own light */
/* what the Lock is seating on: a city's plinth, or (seat(), the opening's symbol) a given footprint and surface */
let SITE = null; const seatY = () => SITE ? SITE.y : FY, footOf = (slot) => SITE ? SITE.fp : FP[slot];
function showGuides(tx, tz, pc, a, slot = 0, sp = 1, ra = 1, rs = 1) { const on = a > .01, [fw, fd] = footOf(slot).map(v => v + .04), al = cl((1.45 - sp) / .45, .15, 1); /* corner light and corner beams come with the alignment */
  { const r = guides.ray[4]; r.visible = on && !!pc; if (r.visible) { r.m = M4.trs(tx, seatY(), tz, 0, .55, Math.max(.001, pc.y - seatY()), .55); r.ex[0] = a * 1.1 * ra; } }
  let near = null, nd = SITE ? 0 : .3; for (const c of SEC) { const d = Math.hypot(P[c.id][0] - tx, P[c.id][1] - tz); if (d < nd) { nd = d; near = c.id; } } frameGlow(on ? near : lit, on ? a : 0);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz], i) => { const b = guides.br[i], r = guides.ray[i]; b.visible = r.visible = on; if (!on) return;
    /* each L's arms run inwards along the plinth from its corner */
    const ry = sx < 0 ? (sz < 0 ? 0 : Math.PI / 2) : (sz < 0 ? -Math.PI / 2 : Math.PI);
    b.m = M4.trs(tx + sx * (fw / 2 * sp - .02), seatY() + .0019, tz + sz * (fd / 2 * sp - .02), ry); b.ex[1] = a * .95 * al;
    const len = Math.max(.001, (pc ? pc.y : seatY()) - seatY());
    r.m = M4.trs(pc ? pc.x + sx * footOf(slot)[0] / 2 * pc.s * rs : tx, seatY(), pc ? pc.z + sz * footOf(slot)[1] / 2 * pc.s * rs : tz, 0, .65, len, .65); r.ex[0] = a * .9 * al * ra; });
  R.invalidate(); }

/* ---------- the Magnetic Lock ----------
   Anticipation: the seat lights up as a docking plateau (three nested contours, dashed sight lines, a hot centre, light
   spilling onto the plinth and up into the piece's underside); the contours close in and the piece trembles as the magnet
   takes it, then everything stills for one beat. Impact: a heavy drop, a crest that runs out through the board and nudges
   the neighbours. Reward: the network's current arrives and climbs the building. The map dims around the seat while it runs */
const dock = Object.assign(R.add(mk(new G().quad([-.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [1, 1, 1, 0])), M4.id(), [1, 1, 1, 0], ex(MODE.dock, .99, 0, 0)), { visible: false });
const RK = 2.6; /* the contour's light on the stone and the city's underside, per unit of plateau intensity */
function dockSet(tx, tz, slot, I, t) { dock.visible = I > .005; dock.ex[0] = I; dock.ex[2] = t;
  if (!dock.visible) { R.rectL = [0, 0, 0, 0]; return; } const [fw, fd] = footOf(slot).map(v => v + .04), tc = cl(t), r0 = lerp(1.36, 1, tc * tc * (3 - 2 * tc));
  dock.m = M4.trs(tx, seatY() + .0016, tz, 0, fw * 1.6, 1, fd * 1.6);
  R.rect = [tx, tz, fw * .5 * r0, fd * .5 * r0]; R.spot = [tx, tz, .2, R.spot[3]]; R.rectL = [seatY() + .012, I * RK, .4 + .8 * tc, 0]; R.invalidate(); }
const focus = (k) => { const L0 = LIGHT0; LOOK.board = (L0.board ?? 1) * (1 - .06 * k); LOOK.vig = (L0.vig ?? .2) + .1 * k; R.spot[3] = .3 * k; R.invalidate(); }; /* the room light falls away around the site */
async function lockOn(pc, tx, tz, slot, t0 = 0, cid = null) { if (D.reduced) return;
  const x0 = pc.x, z0 = pc.z, y0 = pc.y, lx0 = pc.lx || .05, lz0 = pc.lz || -.035, I0 = dock.ex[0], tr = performance.now();
  await tween(lerp(400, 160, t0), k => { const w = (performance.now() - tr) * D.speed, amp = .0017 * k * k * (1 - k) * 4; /* tremble peaks just before the lock */
    pc.x = lerp(x0, tx, k) + Math.sin(w * .23) * amp; pc.z = lerp(z0, tz, k) + Math.cos(w * .29) * amp; pc.lx = lx0 * (1 - k); pc.lz = lz0 * (1 - k);
    pc.glow = .15 + .35 * k; upd(pc); dockSet(tx, tz, slot, lerp(I0, 1, k), lerp(t0, 1, k)); const g = cl((k - .75) / .25), ge = g * g * (3 - 2 * g); showGuides(tx, tz, pc, .55 + .45 * k, slot, lerp(1.4, 1, lerp(t0, 1, k)), ge, lerp(1.6, 1, ge)); focus(.5 + .5 * k); }, { ease: 'inout', hold: R.hold });
  Object.assign(pc, { x: tx, z: tz, lx: 0, lz: 0 }); upd(pc); cue('city.lock', { player: pc.p });
  tween(280, k => dockSet(tx, tz, slot, 1 + 1.1 * (1 - k) * (1 - k), 1), { hold: R.hold }); /* the contours meet: a flash */
  await tween(120, k => { pc.y = y0 + .02 * Math.sin(k * Math.PI / 2); upd(pc); showGuides(tx, tz, pc, 1, slot); }, { ease: 'out', hold: R.hold }); } /* and it draws breath */
function energize(pc, id) { if (D.reduced) return; const f = F[id]; (TERM[id] || []).forEach(st => flashStud(st, 1)); cue('city.energize', { id, player: pc.p });
  return tween(640, k => { pc.it.ex[2] = k * 1.3; f.it.ex[2] = Math.max(baseHi(id), .55 * Math.sin(Math.PI * Math.min(1, k * 1.4))); R.invalidate(); }, { ease: 'out', hold: R.hold })
    .then(() => { pc.it.ex[2] = 0; f.it.ex[2] = baseHi(id); R.invalidate(); }); }

const rings = [0, 1, 2].map(() => Object.assign(R.add(M_RING, M4.id(), [1, 1, 1, 0], ex(MODE.ring, 0, 1)), { visible: false }));
const sparks = [1, .6, .3].map(a => Object.assign(R.add(M_SPARK, M4.id(), [1, 1, 1, 0], ex(MODE.glow, a * .999, 1, 4.5)), { visible: false, a }));
const BAR = (w) => `${w} *px Barlow, 'Avenir Next', sans-serif`, DIN = `700 *px 'DIN Condensed', 'Barlow Condensed', sans-serif`, FUT = (w) => `${w} *px Futura, Barlow, sans-serif`;
/* ---------- the adaptive label engine (type L) ----------
   One parameterised nameplate per city; systems A–E are presets of it. Sizes are set in screen pixels, measured where the
   label stands, so a name reads the same at every zoom. Names are never compressed: the plate grows past its foundation */
const TL0 = { sys: 'E', font: 'Barlow', wt: 600, /* DEC-065: 600, the 500 cut broke up on the podium face */ namePx: 15, selPx: 20, pricePx: 13, costPx: 12, track: .03, cs: 'upper', minPx: 7,
  plate: 'none', pad: .15, incl: 90, comp: 0, face: 'physical', pos: 'face', dist: .006, lift: .06, price: 'below', pips: 0, flat: 0 }; /* DEC-044: no tablet; the name is lettered on the podium's front face, read when you come close */
const TLSYS = {
  A: { t: 'A · Architectural nameplate', plate: 'ivory', face: 'physical', incl: 38, comp: 0, pos: 'front', price: 'below' },
  B: { t: 'B · Cartographic imprint', plate: 'none', face: 'physical', incl: 0, comp: 1, pos: 'front', price: 'below' },
  C: { t: 'C · Industrial identification tile', plate: 'graphite', face: 'physical', incl: 55, comp: 0, pos: 'strip', price: 'right' },
  D: { t: 'D · Floating technical label', plate: 'graphite', face: 'screen', incl: 90, comp: 1, pos: 'above', price: 'right' },
  E: { t: 'E · Adaptive architectural label', plate: 'ivory', face: 'screen', incl: 34, comp: 1, pos: 'front', price: 'below' } };
const TL = TL0;
const PLATE = { ivory: '#EDE6D6', graphite: '#33302C' }, INK = '#1F1D1A', INK2 = '#F1EBDD';
const tlType = () => { const f = (w) => `${w} *px '${TL.font}', Barlow, sans-serif`;
  return { t: TLSYS[TL.sys]?.t || 'Custom label', ink: INK, ink2: INK2, plate: PLATE.graphite, titleCase: TL.cs === 'title',
    name: { f: f(TL.wt), tr: TL.track, h: .02, rel: 0 }, price: { f: f(Math.min(700, TL.wt + 100)), tr: .02, h: .02, rel: 0 },
    cost: { f: f(600), tr: .02, h: .019, rel: 0 }, note: { f: f(TL.wt), tr: .05, h: .02, rel: 0 } }; };
const lin3 = (h) => hex(h).slice(0, 3);
/* the atlas: R ink coverage, G the same blurred (the walls of a cut), B a plate. Digits are tabular, set one quad per figure */
const PX = 96, PAD = 14; let ATL = null;
function buildAtlas(T) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), roles = { name: T.name, price: T.price, cost: T.cost, note: T.note || T.price, region: { ...T.name, tr: .32, rel: .5 } };
  const font = (r) => roles[r].f.replace('*', PX), cap = (r) => { ctx.font = font(r); return Math.ceil(ctx.measureText('H').actualBoundingBoxAscent); };
  const adv = (r, s) => { ctx.font = font(r); let w = 0; for (const ch of s) w += ctx.measureText(ch).width; return w + roles[r].tr * PX * (s.length - 1); };
  const tab = (r) => { ctx.font = font(r); return Math.max(...[...'0123456789'].map(d => ctx.measureText(d).width)); };
  const want = []; for (const c of DE.cities) want.push(['name', T.titleCase ? c.name : c.name.toUpperCase()]); for (const g of Object.values(DE.regions)) want.push(['region', g.name.toUpperCase()]);
  for (const r of ['price', 'cost']) { const tw = tab(r); for (const ch of '0123456789') want.push([r, ch, tw]); want.push([r, '€']); }
  { const tw = tab('note'); for (const ch of '0123456789') want.push(['note', ch, tw]); for (const ch of '+ CITYGRD€') want.push(['note', ch]); }
  const caps = Object.fromEntries(Object.keys(roles).map(r => [r, cap(r)]));
  const E = {}; let x = 0, y = 0, rowH = 0; const Wc = 2048, list = [];
  for (const [r, s, tw] of want) { const w = Math.ceil(tw || adv(r, s)) + PAD * 2, h = caps[r] + PAD * 2; if (x + w > Wc) { x = 0; y += rowH; rowH = 0; } list.push({ r, s, x, y, w, h, tw }); x += w; rowH = Math.max(rowH, h); }
  const mk2 = (key, w, h) => { if (x + w > Wc) { x = 0; y += rowH; rowH = 0; } const q = { r: key, s: key, x, y, w, h }; list.push(q); x += w; rowH = Math.max(rowH, h); };
  mk2('plate', 96, 64); mk2('sq', caps.price + PAD * 2, caps.price + PAD * 2); mk2('ring', caps.cost * 2.4 + PAD * 2, caps.cost * 2.4 + PAD * 2);
  cv.width = Wc; cv.height = y + rowH; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'lighter'; ctx.textBaseline = 'alphabetic';
  const OFF = cv.width + 400, blur = PX * .05;
  /* GM-02: a blurred draw must not also be additive (that lost the GPU device in Chrome on India and North America), so the blur goes down first, then the ink is added */
  const paint = (fn) => { ctx.fillStyle = '#f00'; ctx.strokeStyle = '#f00';
    ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = '#0f0'; ctx.shadowBlur = blur; ctx.shadowOffsetX = -OFF; fn(OFF); ctx.shadowOffsetX = 0; ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent'; ctx.globalCompositeOperation = 'lighter'; fn(0); };
  for (const q of list) { const { r, s } = q;
    if (r === 'plate') { ctx.shadowColor = 'transparent'; ctx.fillStyle = '#00f'; ctx.fillRect(q.x + 4, q.y + 4, q.w - 8, q.h - 8); }
    else if (r === 'sq') { const c = caps.price * .62; paint(o => ctx.fillRect(q.x + o + (q.w - c) / 2, q.y + (q.h - c) / 2, c, c)); }
    else if (r === 'ring') { paint(o => { ctx.lineWidth = caps.cost * .13; ctx.beginPath(); ctx.arc(q.x + o + q.w / 2, q.y + q.h / 2, q.w / 2 - PAD - ctx.lineWidth, 0, 7); ctx.stroke(); }); }
    else { ctx.font = font(r); const tr = roles[r].tr * PX;
      paint(o => { let cx = q.x + o + PAD; if (q.tw) cx += (q.tw - ctx.measureText(s).width) / 2; for (const ch of s) { ctx.fillText(ch, cx, q.y + PAD + caps[r]); cx += ctx.measureText(ch).width + tr; } }); }
    E[r + '|' + s] = { u0: q.x / cv.width, v0: q.y / cv.height, u1: (q.x + q.w) / cv.width, v1: (q.y + q.h) / cv.height, w: q.w, h: q.h, cap: caps[r[0] === 'p' || r === 'sq' ? 'price' : r === 'ring' ? 'cost' : r] || caps.name, adv: q.tw }; }
  Object.assign(LOOK, { ink: lin3(T.ink), ink2: lin3(T.ink2 || '#EDE5D3'), plate: lin3(T.plate || '#3A352F'), inkHot: lin3('#B9790F') });
  return { E, roles, caps, cv };
}
const fontsReady = Promise.all(['400', '500', '600', '700'].map(w => document.fonts.load(`${w} 96px Barlow`))).catch(() => {});

const M_GLYPH = mk(new G().quad([-.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [0, 0, 0, 0], 0));
const GLY = []; let gi = 0;
/* one glyph quad: centre O + U·cu + V·cv, size sx × sz in the plane spanned by U (right) and V (down the text), facing N */
function quad(e, O, U, N, V, cu, cv, sx, sz, a, amber, rel) { const it = GLY[gi] || (GLY[gi] = R.add(M_GLYPH, M4.id(), [0, 0, 1, 1], ex(MODE.glyph))); gi++; it.visible = true;
  it.m = [U[0] * sx, U[1] * sx, U[2] * sx, 0, N[0], N[1], N[2], 0, V[0] * sz, V[1] * sz, V[2] * sz, 0, O[0] + U[0] * cu + V[0] * cv, O[1] + U[1] * cu + V[1] * cv, O[2] + U[2] * cu + V[2] * cv, 1];
  it.tint = [e.u0, e.v0, e.u1, e.v1]; it.ex = [rel, a, amber, MODE.glyph]; }
/* a run of text as pieces along one line, in world units of that role's cap height */
function runOf(role, s) { const sp = ATL.roles[role], A = ATL.E, out = []; let x = 0;
  if (role === 'name' || role === 'region') { const e = A[role + '|' + s], k = sp.h / e.cap; return { out: [{ e, x: (e.w - 2 * PAD) * k / 2, k }], w: (e.w - 2 * PAD) * k, h: sp.h, sp }; }
  if (sp.mark === 'sq') { const e = A['sq|sq'], k = sp.h / e.cap; out.push({ e, x: x + e.cap * .31 * k, k, num: 1 }); x += e.cap * .62 * k + sp.h * .35; }
  for (const ch of s) { const e = A[role + '|' + ch]; if (!e) continue; /* a glyph the atlas lacks (e.g. a cost not yet known) is skipped, not fatal */ const k = sp.h / e.cap, w = (e.w - 2 * PAD) * k; out.push({ e, x: x + w / 2, k, num: 1 }); x += w + sp.tr * sp.h / .7; }
  x -= sp.tr * sp.h / .7; if (sp.mark === 'ring') { const e = A['ring|ring'], k = sp.h / e.cap; out.unshift({ e, x: x / 2, k, num: 1 }); }
  return { out, w: x, h: sp.h, sp }; }
/* lines stacked down V from O, each centred; kv stretches the text's depth on the ground (perspective correction) */
function setLines(lines, O, U, N, V, kv, a, amber, plate) { let v = 0;
  if (plate) { const w = Math.max(...lines.map(l => l.w)) + lines[0].h * 1.6, h = lines[0].h * 2.1; quad(ATL.E['plate|plate'], O, U, N, V, 0, h / 2 - lines[0].h * .55, w * 96 / 88, h * 64 / 56, a, 0, 0); }
  for (const L of lines) { v += L.h / 2 * kv; for (const p of L.out) { const hot = p.num ? amber : 0; quad(p.e, O, U, N, V, p.x - L.w / 2, v, p.e.w * p.k, p.e.h * p.k * kv, a, plate ? (hot > 0 ? hot : -1) : hot, L.sp.rel); }
    v += L.h * (L.gap || 1.75) * kv - L.h / 2 * kv; }
  return v; }
const inl = (a, b) => ({ out: [...a.out, ...b.out.map(p => ({ ...p, x: p.x + a.w + a.h * 1.4 }))], w: a.w + a.h * 1.4 + b.w, h: Math.max(a.h, b.h), sp: a.sp, price: 1 });
const LA = {}; /* each label's displayed alpha, eased toward its target */
const ease1 = (k, t) => { const a = LA[k] ?? 0, n = Math.abs(t - a) < .01 ? t : a + (t - a) * .28; LA[k] = n; if (n !== t) R.invalidate(); return n; };
/* the route you would pay for breathes in its channels while a site is selected: the potential connection, before it is built */
/* the route runs station to station, not terminal to terminal: a white-hot core in the channel from the edge of one
   foundation to the edge of the next, an amber halo spilling over the lips, the terminals and the target station breathing
   with it. Unlike a built line it has no inlay and no colour of its own, and unlike a powered one it breathes */
const PRE = new Set(), PRE_ST = new Set();
const breath = () => D.reduced ? .5 : .5 + .5 * Math.sin(performance.now() / 1000 * Math.PI * 2 / 1.4); /* one slow breath every 1.4 s */
function preview() { const want = new Set(); if (!S.powered) for (const k of PREV) if (!S.edges[k]?.includes(S.cur)) want.add(k);
  for (const k of PRE) if (!want.has(k)) { const E = EDGE[k]; E.fil.visible = E.halo.visible = false; E.fil.ex[0] = E.halo.ex[0] = 0; E.halo.tint = E.fil.tint = [1, 1, 1, 0]; PRE.delete(k); }
  if (!S.powered) for (const st of PRE_ST) st.ex[0] = 0; PRE_ST.clear();
  if (!want.size) return; const b = breath();
  for (const k of want) { const E = EDGE[k]; if (!PRE.has(k)) { pmode(E, 0); PRE.add(k); }
    const L = Math.hypot(E.TB[0] - E.TA[0], E.TB[1] - E.TA[1]), ux = (E.TB[0] - E.TA[0]) / L, uz = (E.TB[1] - E.TA[1]) / L, A = stationEdge(E.a, ux, uz), B = stationEdge(E.b, -ux, -uz);
    E.fil.m = segM(A[0], A[1], B[0], B[1], FIL_Y); E.halo.m = segM(A[0], A[1], B[0], B[1], .0015); /* every frame: the strip may be drawing out */
    { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), t = ((E.mid[0] - A[0]) * (B[0] - A[0]) + (E.mid[1] - A[1]) * (B[1] - A[1])) / (L * L); E.halo.tint = E.fil.tint = [t, CT.r * 2.2 / L, 0, .3]; } /* alpha .3: flags the hole yet reads as untinted (vTm < .5) in the scene pass */
    E.fil.visible = E.halo.visible = true; E.fil.ex[0] = .75 + .55 * b; E.fil.ex[2] = 1.15; E.halo.ex[0] = .4 + .35 * b; E.halo.ex[2] = 1.15;
    for (const id of [E.a, E.b]) { const st = TERM[k + '>' + id]; st.ex[0] = .3 + .35 * b; PRE_ST.add(st); } }
  if (SEL) F[SEL].it.ex[2] = Math.max(baseHi(SEL), .1 + .16 * b);
  if (!D.reduced) R.invalidate(); }
let ZOOM = '', SEL = null, PLACE_ID = null, RIVAL = false; /* RIVAL: a rival's piece is landing, so no selection ring */ /* PLACE_ID: the city being placed, selected until the piece commits */
const segD = (px, pz, a, b) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = cl(((px - a[0]) * ux + (pz - a[1]) * uz) / (ux * ux + uz * uz || 1)); return Math.hypot(px - a[0] - ux * t, pz - a[1] - uz * t); };
function spot(id, O, U, V, w, d) { const es = Object.values(EDGE).filter(E => E.a === id || E.b === id);
  const hit = (o) => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) { const u = (i / 4 - .5) * w, v = j / 2 * d, x = o[0] + U[0] * u + V[0] * v, z = o[2] + U[2] * u + V[2] * v;
    for (const E of es) { const T = E.ends[id]; if (segD(x, z, P[id], E.ends[E.a === id ? E.b : E.a]) < CH.w + .007 || Math.hypot(x - T[0], z - T[1]) < CH.rT + .006) return true; } } return false; };
  for (const s of [0, -1, 1, -2, 2]) { const k = s ? Math.sign(s) * (w / 2 + .035) * Math.abs(s) * .75 : 0, o = [O[0] + U[0] * k, O[1], O[2] + U[2] * k]; if (!hit(o)) return o; }
  return O; }
function letter() { if (!ATL) return; gi = 0; const W = canvas.clientWidth, H = canvas.clientHeight, taken = [], c = R.cam;
  const free = (r) => { if (r[2] < 0 || r[0] > W || r[3] < 0 || r[1] > H) return false; const q = [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3]; if (taken.some(t => q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1])) return false; taken.push(q); return true; };
  const bbox = (pts) => { const s = pts.map(p => R.project(p)); if (s.some(p => p.z > 1)) return [-1, -1, -1, -1]; /* behind the eye: off screen, not a rect over everything */ return [Math.min(...s.map(p => p.x)), Math.min(...s.map(p => p.y)), Math.max(...s.map(p => p.x)), Math.max(...s.map(p => p.y))]; };
  const at = (x, z) => R.project([x, 0, z]), c0 = P[(DE.cities.find(q => regOk(q.id)) || DE.cities[0]).id], a0 = at(c0[0], c0[1]), a1 = at(c0[0] + .22, c0[1]), px = Math.hypot(a1.x - a0.x, a1.y - a0.y);
  const z = px < 40 ? 'overview' : px < 130 ? 'build' : 'focus'; ZOOM = z;
  const U = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)], V = [Math.sin(c.yaw), 0, Math.cos(c.yaw)], UP = [0, 1, 0], kv = lerp(1, 1 / Math.max(.4, Math.sin(c.pitch)), .55);
  const eye = R.eye(), ppw = px / .22; /* screen pixels per world unit at the home city, for legibility */
  const busy = !!PLACE_ID, sel = SEL = PLACE_ID || FOCUS, lock = busy;
  const onPath = PREV;
  const mine = new Set(DE.cities.filter(q => S.occ[q.id].includes(S.cur)).map(q => q.id));
  letterL({ sel, busy, lock, z, kv, ppw, bbox, free, taken, onPath, mine, c }); for (let i = gi; i < GLY.length; i++) GLY[i].visible = false; }
const fScale = (run, k) => { run.out.forEach(p => { p.k *= k; p.x *= k; }); run.w *= k; run.h *= k; return run; };
const regAt = (x, z) => { let best = null, bd = 1e9; for (const q of DE.cities) { const d = (P[q.id][0] - x) ** 2 + (P[q.id][1] - z) ** 2; if (d < bd) { bd = d; best = q.reg; } } return best; };
/* link costs, once per link: terminal disc (B), inlaid tablet (A) or printed beside the channel (C); figures never under px on screen */
function linkCosts({ busy, lock, z, kv, ppw, bbox, free, taken, onPath, mine, c }, px) { const sp = Math.sin(c.pitch), U = [1, 0, 0], V = [0, 0, 1], UP = [0, 1, 0], b = breath();
  for (const k in EDGE) { const E = EDGE[k], built = S.edges[k]?.length, [mx, mz] = E.mid, ux = E.TB[0] - E.TA[0], uz = E.TB[1] - E.TA[1], L = Math.hypot(ux, uz), onP = onPath.has(k);
    const want = regOk(E.a) && regOk(E.b) && ((!built && L * ppw > 44 && (z !== 'overview' || mine.has(E.a) || mine.has(E.b))) || onP);
    const run = runOf('cost', String(ADJ[E.a].find(([q]) => q === E.b)[1])), k2 = Math.min(3, Math.max(1, px / (run.h * ppw * sp * kv))); fScale(run, k2); /* never under px */
    const a = ease1('e' + k, want ? (onP ? 1 : busy ? (lock ? .25 : .4) : 1) : 0);
    E.ctA.visible = COST === 'A' && a > .004; E.ctB.visible = COST === 'B' && a > .004; if (a < .004) continue;
    const box = (O) => bbox([[O[0] - run.w / 2, 0, O[2]], [O[0] + run.w / 2, 0, O[2] + run.h * kv]]);
    if (COST === 'B') { const lift = onP ? .004 : 0; E.ctB.m = M4.trs(mx, -.0015 + lift, mz, 0, k2, 1, k2); /* on the live link the terminal rises clear of the current's spill */ E.ctB.ex[1] = Math.min(.999, a + .001); E.ctB.ex[0] = onP ? .08 + .06 * b : 0; E.ctB.ex[2] = 0; /* the terminal caps the live line: only its rim catches the current, the face stays readable */
      const O = [mx, CT.h - .0011 + lift, mz - run.h * kv / 2]; taken.push(box(O)); setLines([run], O, U, UP, V, kv, a, 0); continue; }
    if (COST === 'A') { E.ctA.m = M4.trs(mx, 0, mz, E.ry, CT.aw * k2, 1, CT.ad * k2); E.ctA.ex[1] = Math.min(.999, a + .001); E.ctA.ex[2] = 0;
      const O = [mx, CT.ah + .0005, mz - run.h * kv / 2]; taken.push(box(O)); setLines([run], O, U, UP, V, kv, a, 0); continue; }
    /* C: beside the channel, on the side toward the eye; slides along the link to stay inside one region and clear of stations */
    const nx = -uz / L, nz = ux / L, pref = (nx * (V[0] + U[0] * .3) + nz * (V[2] + U[2] * .3)) < 0 ? -1 : 1, he = Math.abs(nx) * run.w / 2 + Math.abs(nz) * run.h * kv / 2;
    let O = null; for (const t of [.5, .4, .6, .32, .68]) { for (const sd of [pref, -pref]) { const px = lerp(E.TA[0], E.TB[0], t), pz = lerp(E.TA[1], E.TB[1], t), off = (CH.w + .007 + he + (onP ? .016 : 0)) * sd;
        const o2 = [px + nx * off, .0011, pz + nz * off - run.h * kv / 2], r0 = regAt(o2[0] - run.w / 2, o2[2]);
        if ([[o2[0] + run.w / 2, o2[2]], [o2[0] - run.w / 2, o2[2] + run.h * kv], [o2[0] + run.w / 2, o2[2] + run.h * kv]].every(([qx, qz]) => regAt(qx, qz) === r0) && free(box(o2))) { O = o2; break; } } if (O) break; }
    if (O) setLines([run], O, U, UP, V, kv, a, 0); }
}
/* the selected city's name and price, crisp and screen-facing, where its lettering lay on the board */
const M_BLOCK = mk(box(1, 1, 1, [1, 1, 1, 1])), BLK = []; let bi = 0;
/* a solid block: unit box (x ±.5, y 0..1, z ±.5) spanned by A, B, C from O; plates, pips and leaders */
function block(O, A, B, C, tint, hz, a) { const it = BLK[bi] || (BLK[bi] = R.add(M_BLOCK, M4.id(), tint, ex(MODE.ceramic))); bi++; it.visible = true;
  it.m = [...A, 0, ...B, 0, ...C, 0, ...O, 1]; it.tint = tint; it.ex = [0, a > .995 ? 1 : a, hz, MODE.ceramic]; }
const SELB = {}; /* one frame per chosen city, made on demand */
const swell = () => { if (D.reduced) return .5; const p = (performance.now() / 2200) % 1, r = (p - .45) / .55; /* 0..1.15: weighty ease-in rise, overshoot, slow release */
  return p < .45 ? 1.15 * (p / .45) ** 2 : 1.15 * (1 - r) ** 3 * (1 + .6 * r); };
/* DEC-187, DEC-202 (user, 21 Dec: "one piece, not four beams"): a square of light round the chosen city, cut as ONE flat mesh with
   turned corners, so nothing overlaps or butts at a joint. One pulse runs round it when the city is chosen (beam shader, ex[2]);
   it is gone the moment the placement starts (GONE). */
const GONE = new Set(), SELT = {};
function runDots(id, x, z, w, d, k, y = .0016) {
  const now = performance.now(), p = D.reduced ? 1 : cl((now - (SELT[id] ??= now)) * D.speed / 950), key = `${id}|${w.toFixed(3)}|${d.toFixed(3)}`;
  const r = SELB[key] ??= R.add(mk(frameG(w, d, .0054, .016)), M4.id(), [1, 1, 1, 0], ex(MODE.beam, .99, 0)); r.visible = true;
  r.m = M4.trs(x, y, z, 0, 1); r.ex[0] = .5 * k; r.ex[2] = Math.max(.001, p * p * (3 - 2 * p));
  if (!D.reduced && p < 1) R.invalidate(); }
const TH = {}, SHOWN = new Set(); let TLM = {}; /* per-city eased inclination; labels up last frame (hysteresis); live screen measurements */
function letterL({ sel, busy, lock, z, kv, ppw, bbox, free, taken, onPath, mine, c }) {
  const now = performance.now(), dk = 1 - Math.exp(-Math.min(.25, (now - (letterL.t || now)) / 1000) * 9); letterL.t = now; bi = 0; for (const q in SELB) SELB[q].visible = false;
  const scr = TL.face === 'screen', U = scr ? [Math.cos(c.yaw), 0, -Math.sin(c.yaw)] : [1, 0, 0], Vg = scr ? [Math.sin(c.yaw), 0, Math.cos(c.yaw)] : [0, 0, 1];
  const pitchD = c.pitch * 180 / Math.PI, b = breath(), gr = TL.plate === 'graphite', meas = { name: [], price: [], sel: 0 }, shown = new Set();
  const add = (A, B, k) => [A[0] + B[0] * k, A[1] + B[1] * k, A[2] + B[2] * k], sc = (A, k) => A.map(v => v * k);
  const rank = (id) => id === sel ? 0 : AV[id]?.ok ? 1 : mine.has(id) ? 2 : S.occ[id].length ? 3 : 4;
  for (const id of DE.cities.map(q => q.id).sort((p, q) => rank(p) - rank(q) || SHOWN.has(q) - SHOWN.has(p))) {
    const av = AV[id], f = F[id], o = S.occ[id], isSel = id === sel, open = av.slot != null, ok = av.ok, buy = ok || av.why === 'money';
    const x = P[id][0] + f.sx, z0 = P[id][1], zf = z0 + f.d / 2; const on = isSel || MARK.has(id), ring = on && !(RIVAL && id === PLACE_ID); f.frame.visible = false; f.pool.visible = ok && !on; if (!regOk(id)) { ease1('L' + id, 0); continue; } const gone = GONE.has(id); if (gone) LA['C' + id] = 0; const k = ease1('C' + id, ring && !gone ? 1 : 0); if (k > .01) runDots(id, x, z0 + f.sd / 2, f.w * 1.4 + .02, (f.d + f.sd) * 1.4 + .02, k); else delete SELT[id];
    if (RING.has(id)) { const w = f.w * 1.55, d = (f.d + f.sd) * 1.55, t = .007, ink = c4('#161616', 1), bar = (cx, cz, sx, sz) => block([cx, .001, cz], [sx, 0, 0], [0, .003, 0], [0, 0, sz], ink, 0, 1);
      bar(x, z0 - d / 2, w + t, t); bar(x, z0 + d / 2, w + t, t); bar(x - w / 2, z0, t, d); bar(x + w / 2, z0, t, d); } /* DEC-038: every city in play keeps its name, always, and only on its plate in front of the podium */
    let a = ok || o.length ? 1 : .62; if (busy && !isSel) a *= lock ? .25 : .45; /* lock: all but the target recede; building: the rest dim */
    const thT = (lock && TL.flat && !isSel ? 0 : scr ? lerp(TL.incl, 90 - pitchD, TL.comp) : TL.incl) * Math.PI / 180; /* lock hinges the plates flat */
    TH[id] = TH[id] == null || D.reduced ? thT : TH[id] + (thT - TH[id]) * dk; if (Math.abs(thT - TH[id]) > .002) R.invalidate();
    const th = TH[id], Dn = [Vg[0] * Math.cos(th), -Math.sin(th), Vg[2] * Math.cos(th)], N = [Vg[0] * Math.sin(th), Math.cos(th), Vg[2] * Math.sin(th)];
    const base = TL.pos === 'face' ? [x, f.dip + FY * .12, zf + .0012] : TL.pos === 'strip' ? [x, FYS + f.dip, zf + .006] : TL.pos === 'above' ? [x, (o.length ? .15 : FY) + TL.lift, z0] : [x, 0, zf + f.sd + TL.dist];
    /* measured where it stands: pixels per world unit across, and how much the plate's depth is foreshortened */
    const p0 = R.project(base), pu = R.project(add(base, U, .05)), pd = R.project(add(base, Dn, .05)); if (p0.z > 1) { ease1('L' + id, 0); continue; }
    const ppwL = Math.hypot(pu.x - p0.x, pu.y - p0.y) / .05, fs = Math.max(.05, Math.hypot(pd.x - p0.x, pd.y - p0.y) / .05 / ppwL);
    const kvs = scr ? 1 : lerp(1, 1 / Math.max(fs, .3), TL.comp), fy = fs * kvs, hFor = (px) => Math.min(.3, px / (ppwL * fy)); /* screen-sized up to the overview; collision, not shrinking, thins them out */
    const nm = runOf('name', TL.cs === 'title' ? CITY[id].name : CITY[id].name.toUpperCase()); fScale(nm, Math.min(hFor(isSel ? TL.selPx : TL.namePx), FY * .74, f.w * .92 * nm.h / nm.w) / nm.h); /* DEC-044: lettered to fit the podium's front face */
    const nPx = nm.h * ppwL * fy; if (nPx < TL.minPx && !isSel && TL.pos !== 'face') { ease1('L' + id, 0); continue; } /* LOD: too small to read is not drawn; lettered on the podium the name always stays (user, 10 Dec) */
    const pr = null; /* DEC-035/038: no prices on the plates; the Build list carries them */ void buy;
    if (pr) fScale(pr, hFor(TL.pricePx * (isSel ? 1.15 : 1)) / pr.h);
    const note = isSel && pr && av.conn ? runOf('note', `${SLOT[av.slot]} CITY + ${av.conn} GRID`) : null; if (note) fScale(note, hFor(TL.pricePx * .85) / note.h);
    const hp = pr ? pr.h : hFor(TL.pricePx), pip = hp * .78, nPip = TL.pips && !(lock && !isSel) ? 3 : 0, pipW = nPip ? nPip * pip + (nPip - 1) * pip * .45 + hp * .8 : 0;
    const pad = nm.h * TL.pad, right = TL.price === 'right' && !isSel, gap = nm.h * .55;
    const bare = !!INFO[id]?.bare && !!pr, nh = bare ? 0 : nm.h, gp = bare ? 0 : gap; /* round 16 (DEC-033): in Build a plate carries the price, not the name */
    const l2 = pipW + (pr && !right ? pr.w : 0) + (note ? hp * .9 + note.w : 0), l1 = bare ? 0 : nm.w + (pr && right ? nm.h * .9 + pr.w : 0);
    const W = Math.max(l1, l2) + pad * 2, Hp = pad * 2 + nh + (l2 > 0 ? gp + hp : 0), H = Hp * kvs;
    const Tp = TL.pos === 'above' ? add(base, Dn, -H) : [base[0], base[1] + Math.sin(th) * H + .0004, base[2]]; /* hinge: the plate's top edge */
    let r = bbox([add(Tp, U, -W / 2), add(Tp, U, W / 2), add(add(Tp, Dn, H), U, -W / 2), add(add(Tp, Dn, H), U, W / 2)]);
    if (SHOWN.has(id)) r = [r[0] + 2, r[1] + 2, r[2] - 2, r[3] - 2]; /* hysteresis: a label already up holds its place against a newcomer */
    const vis = isSel || TL.pos === 'face' ? (taken.push(r), true) : free(r), /* on its own podium face a name cannot collide with another */ al = ease1('L' + id, vis ? a : 0); if (al < .004) continue; if (vis) shown.add(id);
    const C0 = add(Tp, Dn, H / 2), t = .0032, pa = Math.min(1, al / a); /* solids stay opaque when merely dimmed (a translucent plate would veil its own ink); they fade only in and out */
    if (TL.plate !== 'none') block(add(C0, N, -t), sc(U, W), sc(N, t), sc(Dn, H), c4(PLATE[TL.plate], 1), isSel && ok ? .25 + .2 * b : 0, pa);
    if (TL.pos === 'above') { const y0 = FY + f.dip; block([x, y0, z0], [.0016, 0, 0], [0, base[1] - y0, 0], [0, 0, .0016], c4(PLATE.graphite, 1), 0, pa); }
    const F0 = add(Tp, N, Math.max(.0007, nm.h * .03)), /* ink stands off the face in proportion to its size: depth precision falls with distance */ at = (u, v) => add(add(F0, U, -W / 2 + u), Dn, v * kvs), g0 = gi;
    if (!bare) setLines([nm], at(pad + nm.w / 2, pad), U, N, Dn, kvs, al, 0);
    if (pr && right) setLines([pr], at(pad + nm.w + nm.h * .9 + pr.w / 2, pad + nm.h - pr.h), U, N, Dn, kvs, al * (ok ? 1 : .6), 0);
    const v2 = pad + nh + gp, empty = gr ? '#5A554E' : '#CBC1AC';
    for (let k = 0; k < nPip; k++) { const col = k < o.length ? own15(o[k]) : empty, on = k < o.length || k < S.step;
      block(add(at(pad + pip / 2 + k * pip * 1.45, v2 + (hp - pip) / 2), Dn, pip * kvs / 2), sc(U, pip), sc(N, k < o.length ? .0014 : .0004), sc(Dn, pip * kvs), c4(col, 1), 0, pa * (on ? 1 : .3)); }
    if (pr && !right) setLines([pr], at(pad + pipW + pr.w / 2, v2), U, N, Dn, kvs, al * (ok ? 1 : .6), 0);
    if (note) setLines([note], at(pad + pipW + pr.w + hp * .9 + note.w / 2, v2 + hp - note.h), U, N, Dn, kvs, al, 0);
    if (gr) for (let i = g0; i < gi; i++) GLY[i].ex[2] = -1; /* light ink on graphite enamel */
    if (isSel) meas.sel = nPx; else meas.name.push(nPx); if (pr) meas.price.push(pr.h * ppwL * fy); }
  for (let i = bi; i < BLK.length; i++) BLK[i].visible = false; SHOWN.clear(); shown.forEach(id => SHOWN.add(id));
  TLM = { n: meas.name.length, name: meas.name.length ? Math.min(...meas.name) : 0, sel: meas.sel, price: meas.price.length ? Math.min(...meas.price) : 0 };
  linkCosts({ busy, lock, z, kv, ppw, bbox, free, taken, onPath, mine, c }, TL.costPx); }
function refresh() {
  AV = Object.fromEntries(DE.cities.map(c => [c.id, evaluate(c.id)]));
  for (const q of pieces) q.it.tint = c4(own15(q.p), 1);
  for (const c of DE.cities) { const id = c.id, o = S.occ[id], av = AV[id], f = F[id];
    f.frame.visible = av.ok; f.pool.visible = av.ok; f.pool.ex[0] = /\bfoc\b/.test(INFO[id]?.cls || '') ? 1.15 : .6; f.pips.forEach((p, i) => { const own = o[i];
      p.tint = own != null ? c4(own15(own), 1) : [1, 1, 1, 0]; p.ex = own == null && i === o.length && av.ok ? ex(MODE.paint, 1, .5) : ex(MODE.paint, i < S.step || own != null ? 1 : .35); }); }
  for (const k in EDGE) { const o = S.edges[k], E = EDGE[k]; E.inlay.visible = !!o?.length && !E.pending; if (o?.length) E.inlay.tint = c4(own15(o[0]), 1); overheadState(k); }
  R.invalidate();
}
async function fallOn(pc, tx, tz, slot, s1) {
  const floor = seatY(), y0 = pc.y; let vx = pc.vx || 0, vz = pc.vz || 0, vy = 0, vl = 0, vs = 0; pc.a = 1;
  const kl = 420, cL = 2 * Math.sqrt(kl) * .9;
  await sim((dt) => { vy -= (30 + 18 * cl((y0 - pc.y) / .1)) * dt; pc.y += vy * dt; if (dock.visible) { const g = pc.y - seatY(); R.rectL[1] = dock.ex[0] * RK * (1 + 1.2 * cl(1 - g / .45)); R.rectL[3] = cl(1 - g / .08); } /* the contour's light concentrates around it as it nears, and is cut off from the seat beneath it as the gap closes */
    vx += (-kl * (pc.x - tx) - cL * vx) * dt; vz += (-kl * (pc.z - tz) - cL * vz) * dt; pc.x += vx * dt; pc.z += vz * dt;
    vl += (-300 * pc.lx - 30 * vl) * dt; pc.lx += vl * dt; pc.lz += (-300 * pc.lz) * dt * .1; pc.lz *= 1 - Math.min(1, dt * 14);
    vs += (-500 * (pc.s - s1) - 40 * vs) * dt; pc.s += vs * dt;
    if (pc.y <= floor) { pc.y = floor; return true; } upd(pc); showGuides(tx, tz, pc, cl((pc.y - floor) / Math.max(.01, y0 - floor)) * .9, slot); });
  Object.assign(pc, { x: tx, z: tz, lx: 0, lz: 0, s: s1, vx: 0, vz: 0 }); upd(pc);
  return D.reduced ? 0 : -vy; }
async function snap(pc, id, path, added) { GONE.add(id);
  const slot = pc.slot, n = S.occ[id].length, [cx, cz] = P[id];
  const [ox, oz] = slotXY(n, slot), tx = cx + ox, tz = cz + oz, s1 = SCALE[n - 1];
  growFound(id, n, 300); pc.it.mesh = M_TYPE[slot];
  /* pieces already standing here shuffle over to make room */
  pieces.filter(q => q.city === id && q !== pc).forEach(q => { const [qx, qz] = slotXY(n, q.slot), x0 = q.x, z0 = q.z, s0 = q.s;
    tween(D.reduced ? 0 : 280, k => { q.x = lerp(x0, cx + qx, k); q.z = lerp(z0, cz + qz, k); q.s = lerp(s0, s1, k); upd(q); }, { ease: 'inout', hold: R.hold }); });
  /* Snap: the magnet takes over. Gravity plus the magnet's pull accelerate it down (no float, no easing curve); stiff
     lateral springs square it over its seat while it falls, carrying whatever momentum the hand gave it */
  await lockOn(pc, tx, tz, slot, dock.visible ? dock.ex[2] : 0, id);
  const v = await fallOn(pc, tx, tz, slot, s1);
  showGuides(0, 0, null, 0); cue('city.snap', { id, player: pc.p, v: +v.toFixed(2) });
  impact(pc, id, v); await connect(path, added, pc.p, id); await energize(pc, id); }
function sim(fn, maxS = 2) { if (D.reduced || D.speed === 0) { for (let i = 0; i < 400 && !fn(1 / 120); i++); return Promise.resolve(); }
  const stop = R.hold(); let last = performance.now(), acc = 0, t = 0;
  return new Promise(res => { const step = (now) => { acc += Math.min(.1, (now - last) / 1000) * D.speed; /* real time down to 10 fps: a slow frame skips ahead instead of slowing the fall */ last = now; let done = false;
    while (acc >= 1 / 240 && !done) { done = fn(1 / 240); acc -= 1 / 240; t += 1 / 240; }
    R.invalidate(); if (done || t > maxS) { stop(); res(); } else requestAnimationFrame(step); }; requestAnimationFrame(step); }); }

/* the landing: a short squash, the plinth gives a millimetre, one thin ring runs out over the board, the camera takes the knock */
function impact(pc, id, v = 4.5) { const site = id ? null : SITE, n = id ? Math.max(1, S.occ[id].length) : 1, nk = 1 + .14 * (n - 1); /* a fuller city lands heavier */
  const vi = cl(v / 4.5, .35, 1.25) * nk; /* the knock scales with the speed it landed at */
  if (D.reduced) { dockSet(0, 0, 0, 0, 0); focus(0); pc.glow = 0; upd(pc); F[id].it.ex[2] = .25; tween(240, k => { F[id].it.ex[2] = .25 * (1 - k); R.invalidate(); }, { hold: R.hold }); return; }
  tween(230, k => { pc.sy = 1 - .07 * vi * (1 - k); pc.sx = 1 + .028 * vi * (1 - k); upd(pc); }, { spring: springCurve(900, 50, 1), hold: R.hold });
  const f = id && F[id]; if (id) { tween(220, k => { f.dip = -.005 * vi * (1 - k); setFound(id); pieces.filter(q => q.city === id).forEach(q => { q.y = FY + f.dip; upd(q); }); }, { spring: springCurve(700, 34, 1), hold: R.hold });
  tween(760, k => { { f.it.ex[2] = .9 * vi * Math.pow(1 - k, 1.8); R.invalidate(); } }, { ease: 'linear', hold: R.hold }); }
  const ty0 = R.cam.ty; tween(180, k => { R.cam.ty = ty0 - .012 * vi * Math.sin(Math.PI * k) * (1 - k); R.invalidate(); }, { ease: 'linear', hold: R.hold }).then(() => { R.cam.ty = ty0; });
  /* DEC-198 (M1, approved): the frame turns 45 degrees into register as the piece settles; a rival's build skips it */
  if (id && !RIVAL) { const [x0, z0] = P[id], x = x0 + f.sx, z = z0 + f.sz, zb = z + f.sd / 2, db = f.d + f.sd; f.frame.visible = true;
    tween(300, k => { const u = (1 - k) * (1 - k); f.frame.m = M4.trs(x, .0007, zb, .785 * u, (f.w + .03) * (1 + .3 * u), 1, (db + .03) * (1 + .3 * u)); f.frame.ex[0] = .12 * k; R.invalidate(); }, { ease: 'out', delay: 280, hold: R.hold }).then(() => { setFound(id); R.invalidate(); }); }
  if (id) tween(420, k => { f.blob.ex[1] = .36 + .18 * vi * (1 - k) * (1 - k); R.invalidate(); }, { hold: R.hold }); /* the plinth beds in: its contact tightens for a moment on the knock */
  /* the ripple is scaled to the object: it reaches a little past the plinth (further for a fuller city), decelerates and frays as it spends itself */
  const [cx, cz] = id ? P[id] : [pc.x, pc.z], ground = site ? site.y : 0, R0 = Math.max(...(site ? site.fp : [f.w, f.d])) * .5, RMAX = R0 + .2 * nk * Math.min(1.15, vi / nk + .15), /* born at the plinth's edge */ DUR = 620 * nk, out = k => 1 - (1 - k) * (1 - k);
  rings.forEach((r, i) => { r.visible = i < n; if (i >= n) return; /* one ripple per city already standing there */
    tween(DUR, k => { const e = out(k); r.m = M4.trs(cx, ground + .0012, cz, 0, (R0 + (RMAX * (1 - i * .18) - R0) * e) / .9); r.ex[1] = Math.pow(1 - k, 1.6) * (1 - i * .3) * Math.min(1, vi); r.ex[2] = k; R.invalidate(); }, { ease: 'linear', delay: i * 110, hold: R.hold }).then(() => { r.visible = false; r.ex[1] = 0; }); });
  /* the seat's light is spent in the blow: the plateau flares and goes out */
  tween(360, k => { const I = 1.9 * (1 - k) * (1 - k); dock.ex[0] = I; dock.visible = I > .005; R.rectL = dock.visible ? [R.rectL[0], I * RK * 1.4, R.rectL[2], 0] : [0, 0, 0, 0]; R.invalidate(); }, { hold: R.hold });
  /* the crest runs out through the board at constant speed; each neighbouring building gives a small hop as it passes */
  tween(DUR, k => { LOOK.shock = [cx, cz, R0 + (RMAX - R0) * out(k), .7 * vi * Math.pow(1 - k, 1.4)]; R.invalidate(); }, { ease: 'linear', hold: R.hold }).then(() => { LOOK.shock = null; });
  /* each neighbouring building gives a small hop as the crest passes (inverse of the deceleration curve) */
  pieces.filter(q => q.city && q.city !== id).forEach(q => { const d = Math.hypot(q.x - cx, q.z - cz); if (d > RMAX) return; const y0 = q.y, h = .006 * vi * (1 - d / RMAX);
    tween(240, k => { q.y = y0 + h * Math.sin(Math.PI * k); upd(q); }, { ease: 'linear', delay: (1 - Math.sqrt(1 - cl((d - R0) / (RMAX - R0)))) * DUR, hold: R.hold }).then(() => { q.y = y0; upd(q); }); });
  const e0 = LIGHT0.expo ?? 1; tween(320, k => { LOOK.expo = e0 + .14 * vi * (1 - k) * (1 - k); }, { hold: R.hold }).then(() => { LOOK.expo = e0; });
  const g0 = pc.glow; tween(560, k => { focus(1 - k); pc.glow = g0 * (1 - k); upd(pc); }, { ease: 'inout', delay: 120, hold: R.hold });
}
const flashStud = (st, amt = .9) => tween(D.reduced ? 120 : 420, k => { st.ex[0] = amt * (1 - k) * (1 - k); R.invalidate(); }, { hold: R.hold });
function pointAt(pts, cum, s) { let i = 1; while (i < pts.length - 1 && cum[i] < s) i++; const k = cl((s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), i]; }
async function connect(path, added, p, id) {
  const col = c4(PL[p], 1);
  const lay = (k) => { const E = EDGE[k]; E.pending = false; E.inlay.visible = true; E.inlay.tint = c4(own15(S.edges[k][0]), 1); };
  const flash = () => { const f = F[id].it; tween(D.reduced ? 120 : 360, k => { f.ex[2] = .6 * (1 - k) * (1 - k); R.invalidate(); }, { hold: R.hold }); (TERM[id] || []).forEach(st => flashStud(st, .5));
    if (!S.powered && !D.reduced) pieces.filter(q => q.city === id && q.p === p).forEach(q => tween(520, k => { q.glow = Math.max(q.glow, .55 * (1 - k) * (1 - k)); upd(q); }, { hold: R.hold })); /* the windows answer the current's arrival */
    cue('city.connect', { id, player: p }); };
  if (path.length < 2) { flash(); return; }
  if (D.reduced) { added.forEach(lay); refresh(); flash(); return; }
  if (NET !== 'A') { /* power lines: each new route is built mast by mast out of the existing network; routes already standing carry a pulse */
    for (let i = 0; i < path.length - 1; i++) { const k = ekey(path[i], path[i + 1]), E = EDGE[k], first = added.includes(k) && S.edges[k].length === 1;
      flashStud(TERM[k + '>' + path[i]]); if (added.includes(k)) lay(k);
      await (first ? construct(E, path[i], p) : pulseE(E, path[i], p)); flashStud(TERM[k + '>' + path[i + 1]]); }
    refresh(); flash(); return; }
  /* the route as terminal points: each link runs terminal to terminal; legs across a city run under its plinth, unseen */
  const pts = [P[path[0]]], studs = [null];
  for (let i = 0; i < path.length - 1; i++) { const k = ekey(path[i], path[i + 1]), E = EDGE[k]; pts.push(E.ends[path[i]], E.ends[path[i + 1]], P[path[i + 1]]);
    studs.push([TERM[k + '>' + path[i]], k, 0], [TERM[k + '>' + path[i + 1]], k, 1], null); }
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1], seg = .12, done = new Set(), hit = new Set();
  sparks.forEach(s => { s.visible = true; s.ex[3] = MODE.glow + (p + 1) / 10; }); LOOK.plCol = lift(p);
  await tween(cl(L / 4.5 * 1000, 360, 1100), (k) => { const head = k * (L + seg * 2);
    sparks.forEach((sp, i) => { const s1 = cl(head - i * seg * .7, 0, L), s0 = cl(s1 - seg, 0, L); const a = pointAt(pts, cum, s0), b = pointAt(pts, cum, s1);
      const inCh = s1 - s0 > .005; sp.m = segM(a[0], a[1], b[0], b[1], -.004); sp.ex[1] = inCh && s1 - s0 > .005 ? sp.a * .999 : 0;
      if (i === 0) R.lights[0] = inCh ? [b[0], .01, b[1], 1.9] : [0, 0, 0, 0]; });
    studs.forEach((m, j) => { if (!m) return; const [st, kk, far] = m; if (!hit.has(j) && head >= cum[j]) { hit.add(j); flashStud(st); } if (far && head - seg >= cum[j] && added.includes(kk) && !done.has(kk)) { done.add(kk); lay(kk); } });
    R.invalidate(); }, { ease: 'inout', hold: R.hold });
  sparks.forEach(s => { s.visible = false; s.ex[3] = MODE.glow; }); delete LOOK.plCol; R.lights[0] = [0, 0, 0, 0]; added.forEach(k => { if (!done.has(k)) lay(k); }); refresh(); flash();
}
/* building a power line: the channel lights for a moment, masts rise one after another from the network's side, each span
   of cable is drawn out to the next mast as it stands, then a current runs the finished line */
const waitMs = (ms) => tween(1, () => {}, { delay: ms, hold: R.hold });
async function construct(E, from, p) { E.building = true; E.builder = p;
  const first = NET === 'C' ? c4(PL[p], 1) : null, rev = E.ends[from] !== E.TA, A = E.ends[from], B = rev ? E.TA : E.TB;
  E.pyl.forEach(q => { q.visible = false; q.tint = first || NEUTRAL.pylon; }); E.cab.forEach(c => { c.visible = false; c.tint = first || NEUTRAL.cable; c.ex[0] = 0; }); Object.values(E.drop).forEach(Dr => showDrop(Dr, false)); orient(E, from);
  E.fil.m = segM(A[0], A[1], B[0], B[1], FIL_Y); E.fil.visible = true;
  tween(320, k => { E.fil.ex[0] = 1.1; E.fil.ex[2] = lerp(0, 1.15, k); R.invalidate(); }, { ease: 'out', hold: R.hold })
    .then(() => tween(260, k => { E.fil.ex[0] = 1.1 * (1 - k); R.invalidate(); }, { hold: R.hold })).then(() => { if (!S.powered) E.fil.visible = false; });
  await waitMs(140);
  for (let j = 0; j <= E.n; j++) { const i = rev ? E.n - j : j, q = E.pyl[i], [x, z] = E.pts[i]; q.visible = true;
    tween(300, k => { q.m = M4.trs(x, PY.base, z, E.ry, 1, Math.max(.001, k), 1); q.ex[2] = .9 * (1 - Math.min(1, k)); R.invalidate(); }, { spring: springCurve(520, 24, 1), hold: R.hold });
    if (j > 0) { const c = E.cab[j - 1], [a, b] = spanAB(E, from, j - 1); c.visible = true;
      tween(200, k => { c.m = segM(a[0], a[1], lerp(a[0], b[0], k), lerp(a[1], b[1], k), PY.base); R.invalidate(); }, { ease: 'inout', delay: 60, hold: R.hold }); }
    if (j === 0) showDrop(E.drop[from], true, first); cue('grid.mast', { k: j }); await waitMs(105); }
  showDrop(E.drop[E.a === from ? E.b : E.a], true, first);
  await waitMs(220); orient(E, from); E.building = false; cue('grid.built', { player: p });
  await pulseE(E, from, p); }
/* the player rides in the mode's decimal (9.1–9.6 / 10.1–10.6), which the shader maps to that player's light */
const pmode = (E, k) => { E.fil.ex[3] = MODE.filament + k; E.halo.ex[3] = MODE.halo + k; E.cab.forEach(c => c.ex[3] = MODE.filament + k); Object.values(E.drop).forEach(Dr => Dr.c.ex[3] = MODE.filament + k); E.chalo.forEach(h => h.ex[3] = MODE.halo + k); };
/* a current running the power line once, in the direction of travel, in the colour of the player whose link it is */
async function pulseE(E, from, p) { if (NET === 'A' || !E.cab[0].visible) return; orient(E, from); const L = Math.hypot(E.TB[0] - E.TA[0], E.TB[1] - E.TA[1]);
  E.chalo.forEach(h => h.visible = true); if (p != null) pmode(E, (p + 1) / 10);
  await tween(cl(L / 3.2 * 1000, 240, 700), k => { const f = k * 1.15; E.cab.forEach((c, i) => { c.ex[0] = 1.1; c.ex[2] = f * E.n - i; E.chalo[i].ex[0] = 1; E.chalo[i].ex[2] = f * E.n - i; }); R.invalidate(); }, { ease: 'linear', hold: R.hold });
  if (S.powered) { pmode(E, E.pk || 0); return; }
  await tween(300, k => { E.cab.forEach((c, i) => { c.ex[0] = 1.1 * (1 - k); E.chalo[i].ex[0] = 1 - k; }); R.invalidate(); }, { hold: R.hold });
  pmode(E, 0); E.chalo.forEach(h => h.visible = false); }
const lift = (p) => hex(PL[p]).slice(0, 3).map(v => v * .65 + .35);
const HOV = .3;
const pick = (e) => { const g = R.groundHit(e.clientX, e.clientY, FY); if (!g) return null; let best = null, bd = .3; for (const c of DE.cities) { const d = Math.hypot(P[c.id][0] - g[0], P[c.id][1] - g[2]); if (d < bd) { bd = d; best = c.id; } } return best; };
let tap = null, hover = null;
let powerRun = 0;
let PLIT = new Set(), PPOT = new Set(); /* DEC-199: cities lit by the Power preview; DEC-213: cities your fuel could still light (a pale tint) */
const baseHi = (id) => PLIT.has(id) ? .7 : PPOT.has(id) ? .22 : S.powered && pieces.some(q => q.city === id && q.p === S.cur && q.glow > .3) ? .35 : 0;
function power(p, ids, src, onEach, instant = D.reduced) { S.powered = true; const run = ++powerRun, set = new Set(ids);
  const mine = pieces.filter(q => q.p === p && set.has(q.city)), mineE = Object.keys(EDGE).filter(k => S.edges[k]?.includes(p) && !EDGE[k].pending);
  const glowE = (E, v, f = E.fil.ex[2]) => { const own = E.inlay.visible; E.pk = v > 0 ? (p + 1) / 10 : 0; pmode(E, E.pk); E.inlay.ex[0] = v * .35; E.fil.ex[0] = v * 1.1; E.fil.ex[2] = f;
    const emb = NET === 'A'; E.fil.visible = emb && own && v > 0; E.halo.ex[0] = v; E.halo.ex[2] = f; E.halo.visible = emb && own && v > 0;
    E.cab.forEach((c, i) => { c.ex[0] = emb ? 0 : v * 1.1; c.ex[2] = f * E.n - i; const h = E.chalo[i]; h.ex[0] = v; h.ex[2] = f * E.n - i; h.visible = !emb && own && v > 0 && c.visible; }); Object.values(E.drop).forEach(Dr => Dr.c.ex[0] = emb ? 0 : v * 1.1); };
  const light = (q) => { const g0 = q.glow, fi = F[q.city].it, fl = F[q.city].lum; fl.visible = true;
    if (!instant) tween(380, k => { q.y = FY + F[q.city].dip - .007 * Math.sin(Math.PI * Math.sqrt(k)) * (1 - k * .4); upd(q); }, { ease: 'out', hold: R.hold }); /* GM-75: the city dips as it takes the load */
    return tween(instant ? 0 : 420, k => { q.glow = lerp(g0, .62, k); fi.ex[2] = .35 * k; fl.ex[0] = k; upd(q); }, { ease: 'out', hold: R.hold }).then(() => run === powerRun && cue('city.lightup', { id: q.city })); };
  /* arrival time at each city: Dijkstra over the player's links at a constant current speed from the first city */
  const V = 2.4, at = {}, via = [];
  for (const s0 of src) { if (s0 in at) continue; at[s0] = 0; const Q = [s0];
    while (Q.length) { Q.sort((a, b) => at[a] - at[b]); const u = Q.shift();
      for (const k of mineE) { const E = EDGE[k]; if (E.a !== u && E.b !== u) continue; const v = E.a === u ? E.b : E.a, A = E.ends[u], B = E.ends[v];
        const t = at[u] + .08 + Math.hypot(B[0] - A[0], B[1] - A[1]) / V; if (!(v in at) || t < at[v]) { at[v] = t; Q.push(v); } } } }
  for (const k of mineE) { const E = EDGE[k], u = (at[E.a] ?? 0) <= (at[E.b] ?? 0) ? E.a : E.b, v = u === E.a ? E.b : E.a, A = E.ends[u], B = E.ends[v];
    E.fil.m = segM(A[0], A[1], B[0], B[1], FIL_Y); E.halo.m = segM(A[0], A[1], B[0], B[1], .0015); via.push([E, (at[u] ?? 0) + .08, Math.hypot(B[0] - A[0], B[1] - A[1]) / V, TERM[k + '>' + u], TERM[k + '>' + v]]); glowE(E, 0, 0); }
  /* terminals light as the current passes them and stay lit; supplied plinths hold a warm glow */
  const hot = (st) => { if (st) st.ex[0] = .9; };
  if (instant) { via.forEach(([E, , , s0, s1]) => { glowE(E, 1, 1.2); hot(s0); hot(s1); }); ids.forEach((_, i) => onEach?.(i)); R.invalidate(); return Promise.all(mine.map(light)); }
  via.forEach(([E, t0, dt, s0, s1]) => tween(Math.max(160, dt * 1000), k => { if (run !== powerRun) return; glowE(E, 1, lerp(0, 1.15, k)); hot(s0); if (k >= 1) hot(s1); R.invalidate(); }, { delay: t0 * 1000, ease: 'linear', hold: R.hold }));
  const order = ids.slice().sort((a, b) => (at[a] ?? 9) - (at[b] ?? 9)), wait = (s) => tween(1, () => {}, { delay: s * 1000, hold: R.hold });
  order.forEach((id, i) => wait(at[id] ?? 0).then(() => onEach?.(i)));
  return Promise.all(mine.map(q => wait(at[q.city] ?? 0).then(() => light(q)))); }
function setMat() { const m = MAT, a = (h) => hex(h).slice(0, 3);
  LOOK.matA = [...a(m.board), CHROM.rough]; LOOK.matB = [...a(m.chan), m.rough[2]]; LOOK.matC = [m.rough[1], m.metal[0], LOOK.chroma * LOOK.pig, m.metal[1]]; LOOK.wrap = m.wrap; LOOK.regC = CHROM.pal.flatMap(a);
  FT = [[...a(m.found), 1], [...a(m.strip), 1]]; for (const c of DE.cities) { F[c.id].it.tint = FT[0]; F[c.id].strip.tint = FT[1]; }
  const st = [...a(m.stud), .9]; /* alpha .9: the shader's flag for the material's metal */
  for (const t of Object.values(TERM).flat()) t.tint = st; for (const k in EDGE) { EDGE[k].ctB.tint = st; EDGE[k].ctA.tint = [...a(m.found), 1]; } }
/* ---------- what is already standing: pieces in their slots, inlays laid ---------- */
for (const c of DE.cities) { const id = c.id, o = S.occ[id], n = o.length; if (!n) continue; [F[id].w, F[id].d, F[id].sz] = FSZ[Math.min(3, n)]; setFound(id);
  o.forEach((p, slot) => { const pc = newPiece(p), [ox, oz] = slotXY(n, slot); pc.it.mesh = M_TYPE[Math.min(2, slot)]; Object.assign(pc, { city: id, slot, x: P[id][0] + ox, z: P[id][1] + oz }); upd(pc); }); }
setMat(); fontsReady.then(() => { ATL = memo.atl ??= buildAtlas(tlType()); R.setText(ATL.cv); R.invalidate(); });
R.onFrame = () => { letter(); preview(); W.onFrame?.(); };

/* the game lays a building: the link from → to first (its inlay laid by the current), then, with mark, the city's next
   building lifted in, locked on and dropped (the Magnetic Lock) */
async function land(p, id, path, added) { PLACE_ID = id; GONE.add(id); /* no selection square in the build */ const n = S.occ[id].length + 1, slot = Math.min(2, n - 1), [cx, cz] = P[id], [ox, oz] = slotXY(n, slot);
  const pc = newPiece(p); pc.it.mesh = M_TYPE[slot]; Object.assign(pc, { x: cx + ox, z: cz + oz, y: FY + .06, s: .01 }); upd(pc);
  { let vy = 0, vs = 0; await sim(dt => { vy += (-170 * (pc.y - HOV) - 2 * Math.sqrt(170) * .72 * vy) * dt; pc.y += vy * dt;
      vs += (-600 * (pc.s - 1) - 2 * Math.sqrt(600) * .8 * vs) * dt; pc.s += vs * dt; upd(pc);
      const r = cl((pc.y - FY - .06) / (HOV - FY - .06)); dockSet(cx + ox, cz + oz, slot, r * .7, 0); showGuides(cx + ox, cz + oz, pc, r * .55, slot, 1.4, 0); focus(r * .5);
      return Math.abs(pc.y - HOV) < .002 && Math.abs(vy) < .03 && Math.abs(pc.s - 1) < .003; }, .7); }
  S.occ[id].push(p); Object.assign(pc, { city: id, slot }); PLACE_ID = null; refresh();
  await snap(pc, id, path, added); MARK.has(id) || GONE.delete(id); }
/* a region's name sits in the widest open ground among its own cities, never on a city: grid-search the region (nearest city
   in it, as the region field is drawn) for the point farthest from every city, measured with the label's wide aspect */
function labelSpot(reg) { return ((memo.spots ??= {})[reg] ??= findSpot(reg)); } /* depends on the map only, and costs tens of ms */
function findSpot(reg) { const own = DE.cities.filter(c => c.reg === reg).map(c => P[c.id]), all = DE.cities.map(c => [P[c.id], c.reg]);
  const cx = own.reduce((a, q) => a + q[0], 0) / own.length, cz = own.reduce((a, q) => a + q[1], 0) / own.length;
  const x0 = Math.min(...own.map(q => q[0])), x1 = Math.max(...own.map(q => q[0])), z0 = Math.min(...own.map(q => q[1])), z1 = Math.max(...own.map(q => q[1]));
  let best = [cx, cz], bs = -1e9; const N = 28;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = x0 + (x1 - x0) * i / N, z = z0 + (z1 - z0) * j / N; let dn = 1e9, rn = null, gap = 1e9;
    for (const [q, r] of all) { const d = Math.hypot(x - q[0], z - q[1]); if (d < dn) { dn = d; rn = r; } gap = Math.min(gap, Math.hypot((x - q[0]) / 5, z - q[1])); }
    if (rn !== reg) continue; const sc = Math.min(gap, .5 * K) - .08 * Math.hypot(x - cx, z - cz); if (sc > bs) { bs = sc; best = [x, z]; } }
  return best; }
const W = { R, K, FOV, onFrame: null, netSet: new Set(), inPlay: regOk,
  geom: () => ({ P, mids: Object.values(EDGE).map(E => [E.a, E.b, E.mid]), FSZ, STRIP, CT, inPlay: DE.cities.filter(c => regOk(c.id)).map(c => c.id) }), /* read-only, for layout checks */
  lim: { dist: [1.1, DMAX], pitch: [.45, 1.3], x: [LIM.x0, LIM.x1], z: [LIM.z0, LIM.z1] },
  get lines() { return Object.values(EDGE).map(E => { const o = S.edges[ekey(E.a, E.b)]; return { a: E.a, b: E.b, cost: ADJ[E.a].find(([q]) => q === E.b)[1], co: o?.length ? view.players[o[0]].co : null, on: regOk(E.a) && regOk(E.b), mid: E.mid }; }); },
  regionLabels: REGK.map(reg => ({ reg, name: DE.regions[reg].name, on: view.regions.includes(reg), p: labelSpot(reg), d: 0 })),
  project: (id) => R.project([P[id][0], FY + .1, P[id][1]]), projectBase: (id) => R.project([P[id][0], 0, P[id][1]]),
  projectLine: (L) => R.project([L.mid[0], 0, L.mid[1]]), projectRegion: (r) => R.project([r.p[0], r.d, r.p[1]]),
  frameAll: (aspect, bot = 0) => { const own = DE.cities.filter(c => regOk(c.id)).map(c => P[c.id]), f = fit(own, aspect / (1 - bot), .9, .3 * K, 6 * K), g = fit([...own, ...LAND.flat().filter(q => INPLAY[REGK.indexOf(regAt(q[0], q[1]))])], aspect / (1 - bot), .9, .06, 6 * K); for (const k of ['tx', 'tz', 'dist']) f[k] = lerp(f[k], g[k], .35); f.tz -= .7 * K; if (!bot) return f;
    const span = f.dist * 2 * Math.tan(FOV / 2) / 1.05; f.dist /= (1 - bot); f.tz += (span / (1 - bot) * bot / 2) / Math.sin(f.pitch); return f; },
  /* the plan view over the board (plan15.js) */
  plan: () => ({ P, land: LAND, cities: DE.cities.filter(c => regOk(c.id)).map(c => c.id), edges: Object.values(EDGE).filter(E => regOk(E.a) && regOk(E.b)).map(E => [E.a, E.b]) }),
  frameTop: (aspect) => { const f = fit(DE.cities.filter(c => regOk(c.id)).map(c => P[c.id]), aspect, 1.5, .3 * K, 6 * K); f.tz -= .7 * K; f.dist *= 1.16; f.tz -= .055 * f.dist * 2 * Math.tan(FOV / 2); /* clear of Market and Race */ return f; },
  frameIds: (ids, aspect) => fit(ids.filter(id => P[id]).map(id => P[id]), aspect, .95, 1.6 * K, 8 * K),
  /* the screen's per-city info (cost, state, click): it decides the options, prices and taps */
  setInfo(info) { INFO = info || {}; FOCUS = Object.keys(INFO).filter(id => /\bfoc\b/.test(INFO[id].cls || '')).at(-1) || null; refresh(); },
  preview(pairs) { PREV = new Set(pairs.map(([a, b]) => ekey(a, b)).filter(k => EDGE[k])); R.invalidate(); },
  clearPreview() { PREV = new Set(); R.invalidate(); },
  rival(v) { RIVAL = !!v; },
  mark(ids = []) { MARK = new Set(ids); GONE.forEach(g => MARK.has(g) || GONE.delete(g)); R.invalidate(); },
  ring(ids = []) { RING = new Set(ids); R.invalidate(); },
  quiet(cos) { const q = cos ? new Set(cos.map(c => PID[c])) : null; if (String(q && [...q]) === String(QUIET && [...QUIET])) return; QUIET = q; refresh(); R.invalidate(); },
  reach() {}, /* the gold frames on the buyable plinths already say what is in reach */
  /* the Magnetic Lock for something that is no city piece (the opening's symbol): it hangs `lift` above surface y at x, z,
     is taken, dropped and struck home; place(matrix) poses it. Resolves at contact */
  async seat({ x, z, y, fp, lift: from, place }) { SITE = { y, fp };
    const pc = { x, z, y: y + from, s: 1, sx: 1, sy: 1, lx: 0, lz: 0, glow: 0, a: 1, place };
    await lockOn(pc, x, z, 0, 0); const v = await fallOn(pc, x, z, 0, 1); showGuides(0, 0, null, 0); cue('city.snap', { v: +v.toFixed(2) }); impact(pc, null, v); SITE = null; },
  async build(co, from, to, mark = true) { const p = PID[co]; if (p == null || !P[to]) return; const k = from ? ekey(from, to) : null, added = [];
    if (k && EDGE[k]) { const o = (S.edges[k] ??= []); if (!o.includes(p)) { o.push(p); added.push(k); EDGE[k].pending = true; } }
    const path = k && EDGE[k] ? [from, to] : [];
    if (!mark || S.occ[to].includes(p)) { if (path.length) await connect(path, added, p, to); return; }
    await land(p, to, path, added); },
  /* power: the current runs from the first city along the player's links; onEach(i) as each city lights */
  flow(ids, co, depth, onEach) { const p = PID[co]; if (p == null) return Promise.resolve(); const src = ids.slice().sort((a, b) => (depth?.[a] ?? 99) - (depth?.[b] ?? 99)).slice(0, 1); return power(p, ids, src, onEach); },
  /* the Power phase's preview: the cities the chosen plants would reach stand softly lit, their pieces glowing; [] clears it */
  previewLit(ids, co, could = []) { const was = PLIT, wasP = PPOT, p = PID[co]; PLIT = new Set(ids); PPOT = new Set(could); const all = new Set([...was, ...PLIT, ...wasP, ...PPOT]);
    for (const id of all) { const f = F[id]; if (!f) continue; const to = baseHi(id), from = f.it.ex[2], pcs = pieces.filter(q => q.city === id && q.p === p), g1 = PLIT.has(id) ? 1.1 : 0, g0 = pcs[0]?.it.ex[2] || 0;
      tween(D.reduced ? 0 : 260, k => { f.it.ex[2] = lerp(from, to, k); pcs.forEach(q => { q.it.ex[2] = lerp(g0, g1, k); }); R.invalidate(); }, { ease: 'out', hold: R.hold }); } },
  glowAll(ids, co) { const p = PID[co]; if (p == null) return Promise.resolve(); return power(p, ids, ids.slice(0, 1), null, true); },
  /* power phase (user, 10 Dec; lighter after round 18 q05): the room falls to early evening, a warmer, lower key under a blue-grey sky; the lit network carries the scene.
     DEC-118: its halo is narrow here (bloom .5 -> .11, light pass halved), so a lit ceramic city keeps its edges; other phases keep the full light, which the affordable cities' light pool needs (DEC-039) */
  /* fidelity audit 23 Dec: the bloom's warm tint (HALO0) multiplied every company's light, so Petronord's blue line bloomed magenta and EcoStar's green
     yellow. At dusk all network light is company light: the bloom keeps its hue (neutral tint, same luminance); by day the amber lights keep their warm bloom */
  mono(on, ms = 700) { const L0 = LIGHT0, f0 = { key: LOOK.key.slice(), sky: LOOK.sky.slice(), ground: LOOK.ground.slice(), amb: LOOK.amb, board: LOOK.board, vig: LOOK.vig ?? .2, bloom: LOOK.bloom, elec: LOOK.elec, halo: (LOOK.halo || HALO0).slice() };
    const f1 = on ? { key: L0.key.map((v, i) => v * [.8, .7, .58][i]), sky: L0.sky.map((v, i) => lerp(v, [.42, .48, .66][i], .55)), ground: L0.ground.map(v => v * .78), amb: (L0.amb ?? .3) * .9, board: (L0.board ?? 1) * .86, vig: (L0.vig ?? .2) + .06, bloom: .11, elec: .5, halo: [.68, .68, .68] } /* q05 (DEC-063): early evening, a touch darker and warmer; everything stays readable */
      : { key: L0.key, sky: L0.sky, ground: L0.ground, amb: L0.amb, board: L0.board ?? 1, vig: L0.vig ?? .2, bloom: L0.bloom, elec: L0.elec, halo: HALO0 };
    const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    return tween(D.reduced ? 0 : ms * 1.6, k => { LOOK.key = mix3(f0.key, f1.key, k); LOOK.sky = mix3(f0.sky, f1.sky, k); LOOK.ground = mix3(f0.ground, f1.ground, k); LOOK.amb = lerp(f0.amb, f1.amb, k); LOOK.board = lerp(f0.board, f1.board, k); LOOK.vig = lerp(f0.vig, f1.vig, k); LOOK.bloom = lerp(f0.bloom, f1.bloom, k); LOOK.elec = lerp(f0.elec, f1.elec, k); LOOK.halo = mix3(f0.halo, f1.halo, k); R.invalidate(); }, { ease: 'inout', hold: R.hold }); },
  /* DEC-172: where every standing building's roof is on screen, for its company's shape */
  roofs: () => pieces.filter(q => q.city && !q.place && q.a > .9).map(q => { const s = R.project([q.x, q.y + .085, q.z]); return { co: view.players[q.p].co, x: s.x, y: s.y, z: s.z }; }),
  setSpot(co) { const p = co == null ? null : PID[co]; pieces.forEach(q => { q.spot = p != null && q.p === p; q.it.ex[2] = q.spot ? .45 : 0; }); R.invalidate(); },
  setNet(v) { if (!{ A: 1, B: 1, C: 1 }[v] || v === NET) return; NET = v; for (const k in EDGE) EDGE[k].building = false; refresh(); },
  sink() { REGS.on = REGK.map(() => 0); moveRegions(true); },
  rise() { REGS.on = INPLAY.slice(); return moveRegions(); },
  showPlants: () => Promise.resolve(), focusPlant() {}, /* this board carries no plant models; the plants live in the desk */
  /* a tap on a city the screen made clickable */
  claim(e) { const id = pick(e); if (!id || !INFO[id]?.click || e.button === 2) return false; tap = { id, x: e.clientX, y: e.clientY }; return true; } };
/* no WebGL (a lost context that will not come back, or none to be had): the same board as a paper plan on the canvas, so every choice stays visible and
   tappable. The city plates and prices are HTML and already work; this paints land, links with their costs, who stands where, and what can be chosen. */
R.flat = (cv) => { const cx = cv.getContext('2d'); if (!cx) return; const k = cv.width / Math.max(1, cv.clientWidth), pr = (x, z) => { const q = R.project([x, FY, z]); return [q.x * k, q.y * k]; }; /* on the plane taps are read on */
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#BFD0DF'; cx.fillRect(0, 0, cv.width, cv.height); cx.lineJoin = 'round';
  cx.fillStyle = '#EEEDE8'; cx.strokeStyle = 'rgba(22,22,22,.45)'; cx.lineWidth = k; for (const poly of LAND) { cx.beginPath(); poly.forEach(([x, z], i) => { const [a, b] = pr(x, z); cx[i ? 'lineTo' : 'moveTo'](a, b); }); cx.closePath(); cx.fill(); cx.stroke(); }
  const on = (id) => regOk(id), u = Math.max(5, Math.min(10, cv.clientWidth / 110)) * k; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `700 ${Math.round(9 * k)}px system-ui, sans-serif`;
  for (const E of Object.values(EDGE)) { if (!on(E.a) || !on(E.b)) continue; const key = ekey(E.a, E.b), o = S.edges[key] || [], [x0, y0] = pr(...P[E.a]), [x1, y1] = pr(...P[E.b]), pv = PREV.has(key);
    cx.strokeStyle = pv ? '#F1BE00' : o.length ? PL[o[0]] : 'rgba(22,22,22,.28)'; cx.lineWidth = (pv ? 6 : o.length ? 4 : 1.5) * k; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke();
    const c = ADJ[E.a].find(([q]) => q === E.b)?.[1]; if (c != null && (pv || !o.length)) { const [mx, my] = pr(...E.mid); cx.fillStyle = 'rgba(238,237,232,.9)'; cx.fillRect(mx - 8 * k, my - 6 * k, 16 * k, 12 * k); cx.fillStyle = '#161616'; cx.fillText(c, mx, my); } }
  for (const c of DE.cities) { const id = c.id; if (!on(id)) continue; const [x, y] = pr(...P[id]), o = S.occ[id] || [], i = INFO[id], can = !!i?.click && !/\bno\b/.test(i.cls || ''), foc = id === FOCUS || MARK.has(id) || RING.has(id);
    if (foc || can) { cx.strokeStyle = foc ? '#F1BE00' : '#161616'; cx.lineWidth = (foc ? 4 : 2) * k; cx.strokeRect(x - u * 1.25, y - u * 1.25, u * 2.5, u * 2.5); }
    cx.fillStyle = '#EEEDE8'; cx.fillRect(x - u, y - u, u * 2, u * 2); cx.strokeStyle = '#161616'; cx.lineWidth = k; cx.strokeRect(x - u, y - u, u * 2, u * 2);
    o.forEach((p, n) => { cx.fillStyle = PL[p]; cx.fillRect(x - u + n * (u * 2 / 3), y - u, u * 2 / 3 + .5, u * 2); }); } };
canvas.onpointerup = (e) => { if (!tap) return; const t = tap; tap = null; if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12 && pick(e) === t.id) INFO[t.id]?.click?.(); };
refresh();
return W;
}