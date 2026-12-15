/* GM2 studio — procedural geometry. Everything is generated in code: no models, no textures.
   A geometry is {pos, nrm, col(rgba; a = takes player tint), emit}. */
import { rng } from './state.js';

export class G {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; }
  tri(a, b, c, col, emit = 0, na) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const [i, v] of [a, b, c].entries()) { this.p.push(v[0], v[1], v[2]); const nn = na ? na[i] : [nx, ny, nz]; this.n.push(nn[0], nn[1], nn[2]); this.c.push(col[0], col[1], col[2], col[3] ?? 0); this.e.push(emit); }
    return this;
  }
  quad(a, b, c, d, col, emit) { this.tri(a, b, c, col, emit); return this.tri(a, c, d, col, emit); }
  /* append another geometry transformed by (x,y,z, rotY, scale xyz) */
  put(g, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx) {
    const c = Math.cos(ry), s = Math.sin(ry);
    for (let i = 0; i < g.p.length; i += 3) {
      const px = g.p[i] * sx, py = g.p[i + 1] * sy, pz = g.p[i + 2] * sz;
      this.p.push(px * c + pz * s + x, py + y, -px * s + pz * c + z);
      let nx = g.n[i] / sx, ny = g.n[i + 1] / sy, nz = g.n[i + 2] / sz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      this.n.push(nx * c + nz * s, ny, -nx * s + nz * c);
    }
    this.c.push(...g.c); this.e.push(...g.e); return this;
  }
  out() { return { pos: new Float32Array(this.p), nrm: new Float32Array(this.n), col: new Float32Array(this.c), emit: new Float32Array(this.e) }; }
}

/* ---------- primitives (base at y=0 unless noted) ---------- */
export function box(w, h, d, col, emit = 0, g = new G(), top) {
  const x = w / 2, z = d / 2, T = top || col;
  const v = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, h, -z], [x, h, -z], [x, h, z], [-x, h, z]];
  g.quad(v[4], v[7], v[6], v[5], T, 0); // top
  g.quad(v[3], v[2], v[6], v[7], col, emit); g.quad(v[1], v[0], v[4], v[5], col, emit);
  g.quad(v[2], v[1], v[5], v[6], col, emit); g.quad(v[0], v[3], v[7], v[4], col, emit);
  return g;
}
/* lathe a profile [[r,y],...] around Y; smooth normals around, flat along profile */
export function lathe(prof, seg, col, g = new G(), capTop = true, emitFn) {
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; if (r0 === 0 && r1 === 0) continue;
      const dy = y1 - y0, dr = r1 - r0, l = Math.hypot(dy, dr) || 1; const ny = -dr / l, nr = dy / l;
      const na = [[c0 * nr, ny, s0 * nr], [c1 * nr, ny, s1 * nr], [c1 * nr, ny, s1 * nr]], nb = [[c0 * nr, ny, s0 * nr], [c1 * nr, ny, s1 * nr], [c0 * nr, ny, s0 * nr]];
      const e = emitFn ? emitFn(k, i) : 0; const cc = typeof col === 'function' ? col(k, i) : col;
      g.tri([c0 * r0, y0, s0 * r0], [c1 * r1, y1, s1 * r1], [c1 * r0, y0, s1 * r0], cc, e, [na[0], na[1], na[1]]);
      g.tri([c0 * r0, y0, s0 * r0], [c0 * r1, y1, s0 * r1], [c1 * r1, y1, s1 * r1], cc, e, [nb[0], nb[2], nb[1]]);
    }
    const [rt, yt] = prof[prof.length - 1];
    if (capTop && rt > 0) g.tri([0, yt, 0], [c1 * rt, yt, s1 * rt], [c0 * rt, yt, s0 * rt], typeof col === 'function' ? col(prof.length, i) : col);
  }
  return g;
}
export const cyl = (r, h, seg, col, g, rt = r) => lathe([[r, 0], [rt, h]], seg, col, g);
export function ico(r, col, sub = 1, jitter = 0, seed = 1, g = new G(), sy = 1) {
  const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  V = V.map(v => { const l = Math.hypot(...v); return v.map(q => q / l); });
  for (let s = 0; s < sub; s++) { const mid = {}; const m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] == null) { const v = V[a].map((q, i) => (q + V[b][i]) / 2); const l = Math.hypot(...v); V.push(v.map(q => q / l)); mid[k] = V.length - 1; } return mid[k]; };
    F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; }); }
  const R = rng(seed); const P = V.map(v => { const k = r * (1 + (R() - .5) * jitter); return [v[0] * k, v[1] * k * sy, v[2] * k]; });
  for (const [a, b, c] of F) g.tri(P[a], P[b], P[c], col);
  return g;
}

/* ---------- polygon extrusion (coastline slab) ---------- */
function area(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return a / 2; }
export function earcut(poly) {
  let idx = poly.map((_, i) => i); if (area(poly) < 0) idx.reverse(); const out = []; let guard = 0;
  const inside = (p, a, b, c) => { const s = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]); return s(a, b, p) >= 0 && s(b, c, p) >= 0 && s(c, a, p) >= 0; };
  while (idx.length > 3 && guard++ < 100000) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length]; const a = poly[ia], b = poly[ib], c = poly[ic];
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue;
      let ok = true; for (const j of idx) { if (j === ia || j === ib || j === ic) continue; if (inside(poly[j], a, b, c)) { ok = false; break; } }
      if (ok) { out.push([ia, ib, ic]); idx.splice(i, 1); cut = true; break; }
    }
    if (!cut) { out.push([idx[0], idx[1], idx[2]]); idx.splice(1, 1); }
  }
  if (idx.length === 3) out.push(idx);
  return out;
}
/* poly in world xz; top at y=0, bottom at y=-depth */
export function slab(poly, depth, topCol, sideCol, g = new G()) {
  const tris = earcut(poly);
  for (const [a, b, c] of tris) { const A = poly[a], B = poly[b], C = poly[c]; g.tri([A[0], 0, A[1]], [C[0], 0, C[1]], [B[0], 0, B[1]], topCol); }
  const ccw = area(poly) > 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length]; const [a, b] = ccw ? [q, p] : [p, q];
    g.quad([a[0], 0, a[1]], [a[0], -depth, a[1]], [b[0], -depth, b[1]], [b[0], 0, b[1]], sideCol);
  }
  return g;
}
export function plane(w, d, col, g = new G(), y = 0) { return g.quad([-w, y, -d], [-w, y, d], [w, y, d], [w, y, -d], col); }

/* ---------- miniature kit ---------- */
const T = (c, tint = 0) => [c[0], c[1], c[2], tint];
export const KIT = {};

/* cooling tower: hyperboloid lathe */
KIT.coolingTower = (c, e) => lathe([[.5, 0], [.44, .3], [.33, .7], [.31, .85], [.34, 1.0], [.31, 1.0], [.28, .85], [.3, .7], [.4, .3], [.46, 0]].map(([r, y]) => [r, y]), 18, T(c.concrete), new G(), false);
/* nuclear plant */
KIT.uranium = (c) => { const g = new G(); g.put(new G().put(KIT.coolingTower(c)), -.32, 0, 0, 0, .9, 1.05, .9);
    const d = lathe([[.24, 0], [.24, .36], [.18, .5], [.08, .56], [0, .57]], 16, T(c.light)); g.put(d, .36, 0, .05);
  box(.5, .14, .24, T(c.tint, 1), 0, g); return g; };
KIT.coal = (c) => { const g = new G(); box(.62, .32, .38, T(c.brick), 0, g, T(c.roof));
  g.put(cyl(.07, 1.1, 10, T(c.brick), new G(), .055), .2, 0, -.08); g.put(cyl(.06, .9, 10, T(c.brick), new G(), .045), -.05, 0, -.1);
  g.put(box(.62, .06, .4, T(c.tint, 1)), 0, .32, 0); g.put(ico(.09, T(c.coal), 0, .5, 3), -.22, .1, .26, 0, 1.4, .8, 1.4); return g; };
KIT.oil = (c) => { const g = new G(); for (const [x, z, h] of [[-.22, -.1, .3], [.06, -.14, .38], [-.1, .16, .26]]) { g.put(cyl(.13, h, 14, T(c.light)), x, 0, z); g.put(cyl(.135, .05, 14, T(c.tint, 1)), x, h * .6, z); }
  g.put(box(.08, .9, .08, T(c.steel)), .28, 0, .1); g.put(box(.16, .05, .16, T(c.steel)), .28, .55, .1); g.put(cyl(.03, .25, 6, T(c.steel)), .28, .9, .1); return g; };
KIT.garbage = (c) => { const g = new G(); box(.56, .36, .4, T(c.concrete), 0, g, T(c.roof)); g.put(box(.24, .5, .3, T(c.light)), .2, 0, .02);
  g.put(cyl(.06, .95, 10, T(c.concrete), new G(), .05), -.18, 0, -.06); g.put(box(.57, .06, .41, T(c.tint, 1)), 0, .3, 0); return g; };
KIT.hybrid = (c) => { const g = new G(); g.put(KIT.coal(c), -.12, 0, 0, 0, .8); g.put(cyl(.11, .26, 12, T(c.light)), .32, 0, .1); g.put(cyl(.115, .04, 12, T(c.tint, 1)), .32, .16, .1); return g; };
KIT.turbine = (c) => { const g = new G(); g.put(cyl(.03, .9, 8, T(c.light), new G(), .018), 0, 0, 0); g.put(box(.06, .06, .12, T(c.light)), 0, .88, .02);
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const b = new G(); b.tri([0, 0, 0], [Math.cos(a) * .4 - Math.sin(a) * .03, Math.sin(a) * .4 + Math.cos(a) * .03, 0], [Math.cos(a) * .4, Math.sin(a) * .4, 0], T(c.light)); b.tri([0, 0, 0], [Math.cos(a) * .4, Math.sin(a) * .4, 0], [Math.cos(a) * .4 - Math.sin(a) * .03, Math.sin(a) * .4 + Math.cos(a) * .03, 0], T(c.light)); g.put(b, 0, .9, .09); }
  return g; };
KIT.eco = (c) => { const g = new G(); for (const [x, z, s] of [[-.25, -.1, 1], [.15, -.2, .85], [.05, .22, .95]]) g.put(KIT.turbine(c), x, 0, z, 0, s);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = new G(); p.quad([-.07, .05, -.04], [-.07, .08, .04], [.07, .08, .04], [.07, .05, -.04], T(c.solar)); g.put(p, .3 + i * .15 - .3, 0, .4 + j * .1 - .1); }
  g.put(box(.6, .03, .5, T(c.tint, 1)), 0, 0, 0); return g; };
KIT.fusion = (c) => { const g = new G(); lathe([[.4, 0], [.4, .1], [.36, .3], [.24, .46], [0, .52]], 20, T(c.light), g); g.put(lathe([[.44, 0], [.44, .08]], 20, T(c.tint, 1)), 0); return g; };
export function plantModel(type, c) { return (KIT[type] || KIT.coal)(c); }

/* ---------- resource figures (silhouette first: lump / barrel / bag / cask) ---------- */
export const FIG = {
  coal: (c, s = 1) => ico(.11, T(c.coalFig), 1, .55, 11 + s, new G(), .78),
  oil: (c) => { const g = lathe([[.08, 0], [.085, .02], [.085, .07], [.09, .08], [.085, .09], [.085, .15], [.09, .16], [.085, .17], [.08, .19], [0, .19]], 14, T(c.oilFig)); return g; },
  garbage: (c, s = 1) => { const g = ico(.1, T(c.bagFig), 1, .3, 21 + s, new G(), .85); g.put(lathe([[.03, 0], [.018, .05], [.035, .07], [0, .075]], 8, T(c.bagFig)), 0, .07, 0); return g; },
  uranium: (c) => { const g = lathe([[.07, 0], [.075, .015], [.075, .16], [.06, .18], [.06, .2], [0, .2]], 14, (k) => k === 2 ? T(c.uraniumBand) : T(c.uraniumFig)); return g; },
};

/* ---------- city skyline kit: Townscaper-like modules, growth by stage ---------- */
export function skyline(seed, stage, c, big) { const g = new G(); for (const pt of skylineParts(seed, stage, c, big)) g.put(pt.g); return g; }
/* the same city, one geometry per building (for building-by-building construction) */
export function skylineParts(seed, stage, c, big) {
  const parts = [], R = rng(seed); const n = [3, 6, 10, 14][stage] + (big ? 4 : 0); const rad = .16 + stage * .04 + (big ? .05 : 0);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * rad; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (c.landmark && (stage >= 1 || big) && r < .075) { R(); R(); R(); R(); R(); R(); continue; }
    const central = 1 - r / rad; let h = (.06 + R() * .07) * (1 + stage * .5 * central) * (big ? 1.25 : 1) + (stage >= 2 && central > .6 && R() < .5 ? .18 * stage : 0);
    let w = .05 + R() * .045, d = .05 + R() * .04; const ry = (R() * 4 | 0) * Math.PI / 2 + (R() - .5) * .3; if (c.slab && h > .07) { w *= 2.1; d *= .9; }
    const wall = R() < .5 ? c.house1 : c.house2; const b = box(w, h, d, T(wall), 0, new G(), T(c.roofTop));
    // windows: thin emissive bands on tall blocks
    if (h > .1) for (let y = .04; y < h - .02; y += .045) { const s = new G(); s.quad([-w / 2 - .001, y, -d / 2 * .7], [-w / 2 - .001, y, d / 2 * .7], [-w / 2 - .001, y + .015, d / 2 * .7], [-w / 2 - .001, y + .015, -d / 2 * .7], T(c.window), 1); b.put(s); const s2 = new G(); s2.quad([w / 2 + .001, y, d / 2 * .7], [w / 2 + .001, y, -d / 2 * .7], [w / 2 + .001, y + .015, -d / 2 * .7], [w / 2 + .001, y + .015, d / 2 * .7], T(c.window), 1); b.put(s2); }
    else { const s = new G(); s.quad([-w / 4, .025, d / 2 + .001], [w / 4, .025, d / 2 + .001], [w / 4, .045, d / 2 + .001], [-w / 4, .045, d / 2 + .001], T(c.window), 1); b.put(s); }
    if (c.beams && h < .12) { for (const fx of [-1, 1]) for (let k = -1; k <= 1; k++) { const sb = new G(); const x0 = k * w * .3, zz = fx * (d / 2 + .0012); sb.quad(fx > 0 ? [x0 - .004, .004, zz] : [x0 + .004, .004, zz], fx > 0 ? [x0 + .004, .004, zz] : [x0 - .004, .004, zz], fx > 0 ? [x0 + .004, h - .004, zz] : [x0 - .004, h - .004, zz], fx > 0 ? [x0 - .004, h - .004, zz] : [x0 + .004, h - .004, zz], T(c.beam || [.32, .22, .15])); b.put(sb); } }
    // pitched roof on low houses
    if (h < .1) { const r2 = new G(); r2.tri([-w / 2, h, -d / 2], [0, h + .035, -d / 2], [w / 2, h, -d / 2], T(c.roof)); r2.tri([w / 2, h, d / 2], [0, h + .035, d / 2], [-w / 2, h, d / 2], T(c.roof)); r2.quad([-w / 2, h, -d / 2], [-w / 2, h, d / 2], [0, h + .035, d / 2], [0, h + .035, -d / 2], T(c.roof)); r2.quad([w / 2, h, d / 2], [w / 2, h, -d / 2], [0, h + .035, -d / 2], [0, h + .035, d / 2], T(c.roof)); b.put(r2); }
    const one = new G(); one.put(b, x, 0, z, ry); parts.push({ g: one, x, z, h });
  }
  if (c.landmark && (stage >= 1 || big)) parts.push({ g: landmark(c.landmark, c, stage, big), x: 0, z: 0, h: .4 });
  return parts;
}
/* regional landmarks (generic, original shapes — no real-building replicas) */
export function landmark(kind, c, stage, big) {
  const g = new G(); const s = .85 + stage * .12 + (big ? .1 : 0); const wall = T(c.lmWall || c.house1), roof = T(c.lmRoof || c.roof), cu = T([.42, .62, .52]);
  const tower = (x, z, h, w, spire, spCol) => { g.put(box(w, h, w, wall, 0, new G(), wall), x, 0, z); const sp = new G(); lathe([[w * .72, 0], [0, spire]], 4, spCol, sp); g.put(sp, x, h, z, Math.PI / 4); g.put(box(w * .5, .015, .002, T([1, .85, .5]), 1), x, h * .7, z + w / 2 + .001); };
  if (kind === 'spire') { g.put(box(.12, .07, .07, wall, 0, new G(), roof), .02, 0, .04); tower(-.05, -.02, .2 * s, .05, .16 * s, c.copper ? cu : roof); }
  if (kind === 'twin') { g.put(box(.16, .11, .08, wall, 0, new G(), roof), 0, 0, .05); tower(-.04, -.03, .26 * s, .045, .18 * s, roof); tower(.04, -.03, .26 * s, .045, .18 * s, roof); }
  if (kind === 'tv') { g.put(cyl(.016, .42 * s, 10, T([.85, .85, .86])), 0, 0, 0); g.put(ico(.04, T([.78, .79, .82]), 1), 0, .42 * s, 0); g.put(cyl(.006, .12, 6, T([.85, .2, .2])), 0, .44 * s, 0); }
  if (kind === 'chimney') { g.put(box(.16, .07, .09, T(c.brick), 0, new G(), roof), 0, 0, .04); g.put(cyl(.022, .3 * s, 10, T(c.brick), new G(), .016), -.05, 0, -.03); g.put(cyl(.02, .26 * s, 10, T(c.brick), new G(), .014), .03, 0, -.05); g.put(cyl(.0225, .012, 10, T([.86, .86, .84])), -.05, .27 * s, -.03); }
  if (kind === 'onion') { g.put(box(.05, .2 * s, .05, wall, 0, new G(), wall), 0, 0, 0); g.put(ico(.04, T([.32, .48, .38]), 1, 0, 1, new G(), 1.25), 0, .2 * s + .03, 0); g.put(cyl(.006, .07, 6, T([.3, .3, .3])), 0, .2 * s + .06, 0); g.put(box(.1, .06, .07, wall, 0, new G(), roof), .06, 0, .04); }
  return g;
}
/* city plinth with N slot sockets; sockets carry tint (owner) */
export function plinth(c) { const g = new G(); lathe([[.23, -.02], [.23, .01], [.215, .018], [0, .018]], 28, T(c.plinth), g); return g; }
export function socket(c) { const g = new G(); lathe([[.055, 0], [.055, .03], [.045, .035], [0, .035]], 12, T(c.socket, 1), g); return g; }

/* lattice pylon (low poly) */
export function pylon(c) { const g = new G(); const s = T(c.steel);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = new G(); l.quad([x * .03, 0, z * .03 - .004], [x * .03, 0, z * .03 + .004], [x * .008, .3, z * .008 + .004], [x * .008, .3, z * .008 - .004], s); l.quad([x * .03, 0, z * .03 + .004], [x * .03, 0, z * .03 - .004], [x * .008, .3, z * .008 - .004], [x * .008, .3, z * .008 + .004], s); g.put(l); }
  g.put(box(.16, .012, .012, s), 0, .26, 0); g.put(box(.11, .01, .01, s), 0, .2, 0); g.put(box(.016, .04, .016, s), 0, .29, 0); return g; }
/* cable segment: thin box along +X from 0..1, tinted */
export function cable() { const g = new G(); box(1, .024, .024, [1, 1, 1, 1], 1, g); return g; }
/* flat ribbon for plan view: unit length along X */
export function ribbon(w = .06) { const g = new G(); g.quad([0, 0, -w / 2], [0, 0, w / 2], [1, 0, w / 2], [1, 0, -w / 2], [1, 1, 1, 1], 1); return g; }
export function disc(r, col, seg = 24, emit = 0) { const g = new G(); for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2; g.tri([0, 0, 0], [Math.cos(b) * r, 0, Math.sin(b) * r], [Math.cos(a) * r, 0, Math.sin(a) * r], col, emit); } return g; }
export function tree(c, seed) { const R = rng(seed); const g = new G(); g.put(cyl(.008, .03, 5, T(c.trunk))); g.put(lathe([[.035 + R() * .015, 0], [0, .09 + R() * .04]], 7, T(R() < .5 ? c.tree1 : c.tree2)), 0, .025, 0); return g; }
export function coin(c) { return lathe([[.06, 0], [.06, .014], [0, .014]], 16, T(c.coin)); }

/* ---------- Phase 4 kit: terrain dressing, vehicles ---------- */
/* a soft hill: smooth lathe, colour graded from foot to top (optional snow cap) */
export function hill(r, h, footCol, topCol, snow) {
  const prof = [[r, 0], [r * .82, h * .22], [r * .58, h * .55], [r * .34, h * .82], [r * .14, h * .97], [0, h]];
  return lathe(prof, 14, (k) => { const t = k / 5; if (snow && t > .65) return [.93, .94, .95, 0]; return [lerp3(footCol[0], topCol[0], t), lerp3(footCol[1], topCol[1], t), lerp3(footCol[2], topCol[2], t), 0]; }, new G(), true);
}
const lerp3 = (a, b, t) => a + (b - a) * t;
/* ribbon along a 2D polyline (xz), width w, at height y */
export function polyRibbon(pts, w, col, y = .006, emit = 0) {
  const g = new G();
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; const nx = -dz / l * w / 2, nz = dx / l * w / 2;
    const w2 = w * (1 + i / pts.length * .8) / w; // widen downstream
    g.quad([ax + nx, y, az + nz], [bx + nx * w2, y, bz + nz * w2], [bx - nx * w2, y, bz - nz * w2], [ax - nx, y, az - nz], col, emit);
    g.put(lathe([[w / 2 * (1 + i / pts.length * .8), 0], [0, .0001]], 10, col), bx, y - .0001, bz); // round joint
  }
  return g;
}
export function truck(c, tint) { const g = new G(); box(.22, .1, .1, [...tint.slice(0, 3), 0], 0, g); g.put(box(.08, .09, .1, [c.light[0], c.light[1], c.light[2], 0]), .15, 0, 0);
  g.put(box(.05, .03, .1, [.2, .22, .25, 0]), .16, .07, 0); for (const x of [-.07, .08, .15]) for (const z of [-.055, .055]) { const w = lathe([[.025, -.008], [.025, .008]], 8, [.12, .12, .13, 0]); const r = new G(); for (let i = 0; i < w.p.length; i += 3) { r.p.push(w.p[i], w.p[i + 2] + .025, w.p[i + 1]); r.n.push(w.n[i], w.n[i + 2], w.n[i + 1]); } r.c = w.c; r.e = w.e; g.put(r, x, 0, z); }
  return g; }
export function trainCar(c, col, loco) { const g = new G(); if (loco) { box(.3, .11, .09, [...col.slice(0, 3), 0], 0, g); g.put(box(.08, .05, .085, [.18, .2, .22, 0]), .1, .11, 0); }
  else { box(.28, .07, .09, [...col.slice(0, 3), 0], 0, g); g.put(ico(.03, [.18, .17, .16, 0], 0, .6, 5), -.06, .07, 0, 0, 1.8, .6, 1.6); g.put(ico(.03, [.18, .17, .16, 0], 0, .6, 6), .06, .07, 0, 0, 1.8, .6, 1.6); }
  return g; }
export function rails(len) { const g = new G(); for (const z of [-.028, .028]) g.put(box(len, .008, .008, [.42, .42, .44, 0]), 0, 0, z); for (let x = -len / 2; x <= len / 2; x += .06) g.put(box(.016, .006, .09, [.36, .28, .2, 0]), x, -.002, 0); return g; }
export function tanker(c, tint) { const g = new G();
  const hull = new G(); const L = .9, W = .16, H = .07; const pts = [[-L / 2, -W / 2], [L / 2 - .12, -W / 2], [L / 2, 0], [L / 2 - .12, W / 2], [-L / 2, W / 2]];
  slab(pts.map(([x, z]) => [x, z]), H, [...tint.slice(0, 3), 0], [.22, .22, .24, 0], hull); g.put(hull, 0, H, 0);
  g.put(box(L * .66, .035, W * .8, [.75, .2, .16, 0]), -.06, H, 0); g.put(box(.12, .12, W * .9, [c.light[0], c.light[1], c.light[2], 0]), -L / 2 + .09, H, 0); g.put(cyl(.018, .08, 8, [.25, .25, .27, 0]), -L / 2 + .07, H + .12, 0);
  for (let i = 0; i < 4; i++) g.put(cyl(.04, .03, 10, [.82, .8, .74, 0]), -.2 + i * .13, H + .03, 0);
  return g; }
/* low, faceted hill: crisp flat facets (no bulbous smooth shading); optional rock/snow top */
export function facetHill(r, h, footCol, topCol, seed, snow) {
  const R = rng(seed), g = new G(), n = 7; const ring = (rad, y, j) => Array.from({ length: n }, (_, i) => { const a = (i + R() * .35) / n * Math.PI * 2; const rr = rad * (1 + (R() - .5) * j); return [Math.cos(a) * rr, y, Math.sin(a) * rr]; });
  const r0 = ring(r, 0, .25), r1 = ring(r * .58, h * .55, .3); const apex = [(R() - .5) * r * .2, h, (R() - .5) * r * .2];
  const col = (t) => { if (snow && t > .7) return [.92, .93, .94, 0]; const v = (R() - .5) * .04; return [footCol[0] + (topCol[0] - footCol[0]) * t + v, footCol[1] + (topCol[1] - footCol[1]) * t + v, footCol[2] + (topCol[2] - footCol[2]) * t + v, 0]; };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; const c1 = col(.3), c2 = col(.75);
    g.tri(r0[i], r1[i], r1[j], c1); g.tri(r0[i], r1[j], r0[j], c1); g.tri(r1[i], apex, r1[j], c2); }
  return g;
}
