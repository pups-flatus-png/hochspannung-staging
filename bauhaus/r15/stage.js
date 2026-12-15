/* GM2 Bauhaus round 4 — the diagram is the map.
   Review 2: stage too dark, grid removed, unowned lines quieter and none into regions out of play, region names,
   cities as clusters (one block per company, more complex as more connect), your cities easy to spot,
   plants only during Power, animated route preview, construction burst, the whole network lights in Power. */
import { M4, hex } from './gl.js';
import { G, box, lathe, slab } from '../../studio/geo.js';
import { DE } from '../../studio/state.js';
import { wx, wz } from '../../studio/world.js';
import { tween, D, lerp, wait } from '../../studio/director.js';
import { primitives, diagramLayout, octilinear } from '../world.js';
import { regionPolys } from './world.js';
import { PAL, CO_BH } from './tokens.js';

const H = (h) => hex(h).slice(0, 3);
const shade = (h, k) => '#' + hex(h).slice(0, 3).map(v => Math.round(Math.max(0, Math.min(1, v * k)) * 255).toString(16).padStart(2, '0')).join('');
/* round 4: the diagram is the map for the whole game. Three studies of what that map is made of. */
export const STYLES = {
  transit: { name: 'Transit', bg: '#CEC8BA', on: ['#EDE9E0'], off: '#BCB5A6', h: [.1], hOff: .05, gap: .05, line: '#A29B8D', lineW: .07, flat: true,
    house: '#FFFFFF', houseOff: '#B0A999', plinth: '#DCD6C9', lbl: '#161616', key: [.5, .48, .46], amb: .6 },
  /* round 5: Relief, refined. One low slab, quiet colours (Braun/Apple), hairline borders, fine pylons. */
  /* round 6: Relief with energy. Rich colours on a raised slab, dark low land out of play, a graphite stage. */
  relief: { name: 'Relief', bg: '#3A3C41', on: ['#E2B556', '#7DA2CF', '#D98466', '#86B392', '#B595C9', '#D9C9A0'], off: '#5A5C62', land: .26, landOff: .1, h: [.26], hOff: .1, gap: 0, line: '#5F5B54', lineW: .03,
    border: '#3E3A34', borderW: .03, house: '#FFFFFF', houseOff: '#86888E', plinth: '#F6F3EC', lbl: '#161616', key: [.66, .63, .58], amb: .58, bloom: .5, bloomTh: .88 },
  /* round 7: calm. One quiet stone tone for the regions in play (a faint hue apart), dark low land out of play,
     dark plinths so the white houses read on light land. The map no longer competes with the desk. */
  calm: { name: 'Calm', bg: '#33353A', on: ['#CFC7B5', '#BFC6C4', '#CDBFB2', '#C2C9B5', '#C9BFC8', '#D2C8AC'], off: '#4C4E54', land: .2, landOff: .07, h: [.2], hOff: .07, gap: 0, line: '#9C9689', lineW: .028,
    border: '#8E887B', borderW: .03, house: '#FFFFFF', houseOff: '#7A7C82', plinth: '#45474D', lbl: '#161616', key: [.62, .6, .56], amb: .56, bloom: .45, bloomTh: .96 },
  /* round 12: the tactile map from the user's reference maps. A thick slab with dark side walls on light empty paper;
     regions out of play sit lower and darker; cities are round sockets; owned lines are raised rails in the owner's colour.
     Three colour studies side by side: cream, tone on tone, coloured. */
  cream: { name: 'Cream', paper: true, bg: '#E9E4D8', on: ['#F6F2E9'], off: '#8A8374', land: .46, landOff: .17, h: [.46], hOff: .17, gap: 0, line: '#BDB4A2', lineW: .045, railH: .05, flat: true, wallK: .34,
    border: '#CFC6B4', borderW: .022, house: '#FFFFFF', houseOff: '#8F8878', plinth: '#FFFFFF', lbl: '#161616', key: [.66, .63, .58], amb: .5, bloom: .35, bloomTh: .985 },
  tone: { name: 'Tone on tone', paper: true, bg: '#E9E4D8', on: ['#F3EBDB', '#E7E5DC', '#F1E4DA', '#E5E8DB', '#EEE3E8', '#F2E9D1'], off: '#878071', land: .46, landOff: .17, h: [.46], hOff: .17, gap: 0, line: '#B9AF9C', lineW: .045, railH: .05, flat: true, wallK: .34,
    border: '#C8BEAB', borderW: .022, house: '#FFFFFF', houseOff: '#8F8878', plinth: '#FFFFFF', lbl: '#161616', key: [.66, .63, .58], amb: .5, bloom: .35, bloomTh: .985 },
  color: { name: 'Coloured', paper: true, bg: '#E9E4D8', on: ['#EBC65E', '#8FA9D6', '#E39279', '#9DBB96', '#C2A8D6', '#E6D3A0'], off: '#857E6F', land: .46, landOff: .17, h: [.46], hOff: .17, gap: 0, line: '#FBF8F1', lineW: .045, railH: .05, flat: true, wallK: .4,
    border: '#5F5A50', borderW: .02, house: '#FFFFFF', houseOff: '#8F8878', plinth: '#FFFFFF', lbl: '#161616', key: [.66, .63, .58], amb: .5, bloom: .35, bloomTh: .985 },
  night: { name: 'Night', bg: '#202838', on: ['#344055'], off: '#283142', h: [.12], hOff: .06, gap: .04, line: '#4E5A70', lineW: .04, night: true,
    house: '#56627A', houseOff: '#323C4E', plinth: '#3E4A60', lbl: '#EEEDE8', key: [.36, .4, .55], amb: .42 },
};
export const TONES = STYLES;
const LDIR = (() => { const e = 50 * Math.PI / 180, h = Math.cos(e) / Math.SQRT2; return [h, -Math.sin(e), h * .7]; })();
const look = (t) => { const L = { id: 'stage4', ldir: LDIR, wrap: .25, shadows: true, shadowSpan: 11.5, fogD: 400, sat: 1, expo: 1, shoulder: 0,
  bg: H(t.bg), fog: H(t.bg), key: t.key, sky: [1, 1, 1], ground: H(t.bg), amb: t.amb, rim: [0, 0, 0], emit: H(PAL.yellow), shadowK: t.night ? .45 : .3,
  ink: H(PAL.ink), inkA: .45, ortho: !!t.paper, ao: t.paper ? .4 : 0, aoR: 6, bloom: t.bloom ?? (t.paper ? .18 : t.night ? .9 : .25), bloomTh: t.bloomTh ?? (t.night ? .6 : .97), vig: t.night ? .3 : .12 }; L.field = new Float32Array([...H(t.bg), ...H(t.bg), ...H(t.bg), ...H(t.bg)]); return L; };
const pip = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const T = M4.trs;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function beamM(p, q, w, h = w) { const d = sub(q, p), L = Math.hypot(...d) || 1e-4, x = norm(d); let z = cross(x, [0, 1, 0]); if (Math.hypot(...z) < 1e-4) z = [0, 0, 1]; z = norm(z); const y = cross(z, x);
  return new Float32Array([x[0] * L, x[1] * L, x[2] * L, 0, y[0] * h, y[1] * h, y[2] * h, 0, z[0] * w, z[1] * w, z[2] * w, 0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 1]); }
const ZERO = T(0, -50, 0, 0, .0001, .0001, .0001);


export function createStage(R, view, opt = {}) {
  const sty = STYLES[opt.style || opt.tone || 'transit'] || STYLES.transit; R.look = look(sty); const P = primitives(R);
  P.beam = R.mesh(new G().put(box(1, 1, 1, [1, 1, 1, 1]), 0, -.5, 0).out());
  P.tower = R.mesh(lathe([[.5, 0], [.32, .55], [.36, 1]], 32, [1, 1, 1, 1]).out());
  const add = (mesh, col, a = 1) => R.add(mesh, ZERO, [...H(col), 1], [0, a, 0, 0]);
  const tint = (it, col) => { it.tint = [...H(col), 1]; };
  const me = opt.me || view.players[0].co;
  const W = { R, P, t: 1, sty, tone: sty, cities: {}, lines: [], plants: [], regions: [], powered: new Set(), netSet: new Set(), plantsK: 0, netLit: null, spot: null };

  const regions = new Set(view.regions); const regOf = Object.fromEntries(DE.cities.map(c => [c.id, c.reg])); const inPlay = (id) => regions.has(regOf[id]);
  const geoPos = Object.fromEntries(DE.cities.map(c => [c.id, [wx(c.x), wz(c.y)]])); const diaPos = diagramLayout(.5);
  W.geoPos = geoPos; W.diaPos = diaPos;
  const regIdx = {}; view.regions.forEach((r, i) => { regIdx[r] = i; });
  const plateH = (reg) => regions.has(reg) ? (sty.land ?? .14) : (sty.landOff ?? sty.land ?? .14);
  const plateCol = (reg) => regions.has(reg) ? sty.on[regIdx[reg] % sty.on.length] : sty.off;

  /* ---------- the map (round 7): the coast follows the real outline as straight segments (marching squares over a smooth
     land field: the country's outline joined with a small disc round each city), so nothing steps with the grid any more.
     Inside, every city owns its exact Voronoi cell; each cell is its own piece so reachable cities can brighten. ---------- */
  const ids = DE.cities.map(c => c.id); const ST = .2;
  const land = DE.land.map(p => p.map(([x, y]) => [wx(x), wz(y)]));
  const segD = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
  const sdLand = (p) => { let d = 1e9; for (const pl of land) for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) d = Math.min(d, segD(p, pl[j], pl[i])); return land.some(pl => pip(p, pl)) ? -d : d; };
  const smin = (a, b, k) => { const hh = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - hh * hh * k * .25; };
  const near = (p) => ids.map(id => [id, Math.hypot(diaPos[id][0] - p[0], diaPos[id][1] - p[1])]).sort((u, v) => u[1] - v[1]);
  const field = (p) => { const bd = near(p)[0][1]; return Math.max(smin(sdLand(p), bd - .42, .5), bd - 2.6); };
  const allPts = [...land.flat(1), ...Object.values(diaPos)];
  const bx0 = Math.min(...allPts.map(p => p[0])) - .8, bx1 = Math.max(...allPts.map(p => p[0])) + .8, bz0 = Math.min(...allPts.map(p => p[1])) - .8, bz1 = Math.max(...allPts.map(p => p[1])) + .8;
  const NI = Math.ceil((bx1 - bx0) / ST), NJ = Math.ceil((bz1 - bz0) / ST);
  const F = new Float32Array((NI + 1) * (NJ + 1)); for (let i = 0; i <= NI; i++) for (let j = 0; j <= NJ; j++) F[i * (NJ + 1) + j] = field([bx0 + i * ST, bz0 + j * ST]);
  const fAt = (i, j) => F[i * (NJ + 1) + j];
  /* round 15 (user, maps cropped): the land's own corners, so the overview frames the coast and not only the cities */
  const landBox = (() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i <= NI; i++) for (let j = 0; j <= NJ; j++) if (fAt(i, j) <= 0) { const x = bx0 + i * ST, z = bz0 + j * ST; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return x0 < x1 ? [[x0, z0], [x1, z1]] : Object.values(diaPos); })(); W.landBox = landBox;
  const clip = (poly, A, B) => { const nx = B[0] - A[0], nz = B[1] - A[1], mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; const f = (p) => (p[0] - mx) * nx + (p[1] - mz) * nz; const out = [];
    for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], fp = f(p), fq = f(q); if (fp <= 1e-9) out.push(p); if ((fp < -1e-9 && fq > 1e-9) || (fp > 1e-9 && fq < -1e-9)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out; };
  const upTri = (g, a, b, c, col) => { const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); return ny >= 0 ? g.tri(a, b, c, col) : g.tri(a, c, b, col); };
  const lite = (h, k) => '#' + hex(h).slice(0, 3).map(v => Math.round((v + (1 - v) * k) * 255).toString(16).padStart(2, '0')).join('');
  const wall = (g, p1, p2, y0, y1, out, col) => { const g2 = new G(); g2.quad([p1[0], y0, p1[1]], [p2[0], y0, p2[1]], [p2[0], y1, p2[1]], [p1[0], y1, p1[1]], col); const n = g2.n; const mx = (p1[0] + p2[0]) / 2, mz = (p1[1] + p2[1]) / 2;
    g.put(n[0] * (out[0] - mx) + n[2] * (out[1] - mz) >= 0 ? g2 : new G().quad([p1[0], y1, p1[1]], [p2[0], y1, p2[1]], [p2[0], y0, p2[1]], [p1[0], y0, p1[1]], col)); };
  const rim = (g, p1, p2, y, inn, col, w = .035) => { const dx = p2[0] - p1[0], dz = p2[1] - p1[1], L = Math.hypot(dx, dz); if (L < 1e-4) return; let nx = -dz / L, nz = dx / L; const mx = (p1[0] + p2[0]) / 2, mz = (p1[1] + p2[1]) / 2; if (nx * (inn[0] - mx) + nz * (inn[1] - mz) < 0) { nx = -nx; nz = -nz; }
    upTri(g, [p1[0], y, p1[1]], [p2[0], y, p2[1]], [p2[0] + nx * w, y, p2[1] + nz * w], col); upTri(g, [p1[0], y, p1[1]], [p2[0] + nx * w, y, p2[1] + nz * w], [p1[0] + nx * w, y, p1[1] + nz * w], col); };
  const border = []; W.regY = Object.fromEntries(Object.keys(DE.regions).map(r => [r, plateH(r)]));
  if (sty.paper) buildPieces(); else {
  const tops = {}, walls = new G(), rims = new G();
  const onSeg = (m, segs) => segs.some(([a, b]) => segD(m, a, b) < 1e-5);
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {
    const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => ({ p: [bx0 + u * ST, bz0 + v * ST], f: fAt(u, v) }));
    if (cs.every(c => c.f > 0)) continue;
    /* marching squares: the inside part of this square, always convex; coast segments join two edge crossings */
    const poly = [], coast = []; let lastX = null, firstX = null;
    for (let k = 0; k < 4; k++) { const A = cs[k], B = cs[(k + 1) % 4]; if (A.f <= 0) { poly.push(A.p); lastX = null; }
      if ((A.f <= 0) !== (B.f <= 0)) { const t = A.f / (A.f - B.f); const X = [A.p[0] + (B.p[0] - A.p[0]) * t, A.p[1] + (B.p[1] - A.p[1]) * t]; poly.push(X); if (B.f > 0) lastX = X; else if (lastX) { coast.push([lastX, X]); lastX = null; } else firstX = X; } }
    if (lastX && firstX) coast.push([lastX, firstX]);
    if (poly.length < 3) continue; const cc = [poly.reduce((a, q) => a + q[0], 0) / poly.length, poly.reduce((a, q) => a + q[1], 0) / poly.length];
    const cand = near(cc).filter((d, _, arr) => d[1] <= arr[0][1] + ST * 1.6).map(d => d[0]);
    for (const A of cand) { let pc = poly; for (const B of cand) if (B !== A && pc.length >= 3) pc = clip(pc, diaPos[A], diaPos[B]);
      if (pc.length < 3) continue; const reg = regOf[A]; const hA = plateH(reg); const g = (tops[A] ||= new G()); const W1 = [1, 1, 1, 1];
      for (let q = 1; q < pc.length - 1; q++) upTri(g, [pc[0][0], hA, pc[0][1]], [pc[q][0], hA, pc[q][1]], [pc[q + 1][0], hA, pc[q + 1][1]], W1);
      const pcc = [pc.reduce((a, q) => a + q[0], 0) / pc.length, pc.reduce((a, q) => a + q[1], 0) / pc.length];
      for (let q = 0; q < pc.length; q++) { const p1 = pc[q], p2 = pc[(q + 1) % pc.length]; const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
        if (coast.length && onSeg(m, coast)) { const out = [m[0] * 2 - pcc[0], m[1] * 2 - pcc[1]]; wall(walls, p1, p2, 0, hA, out, [...H(shade(plateCol(reg), sty.wallK ?? .58)), 0]); rim(rims, p1, p2, hA + .002, pcc, [...H(lite(plateCol(reg), regions.has(reg) ? .5 : .14)), 0], .03); continue; }
        const dA = Math.hypot(m[0] - diaPos[A][0], m[1] - diaPos[A][1]);
        const B = cand.find(b => b !== A && Math.abs(Math.hypot(m[0] - diaPos[b][0], m[1] - diaPos[b][1]) - dA) < 1e-6); if (!B || regOf[B] === reg) continue; const hB = plateH(regOf[B]);
        if (reg < regOf[B]) border.push([p1, p2, regions.has(reg) && regions.has(regOf[B]), Math.max(hA, hB)]);
        if (hA > hB + 1e-6) { wall(walls, p1, p2, hB, hA, diaPos[B], [...H(shade(plateCol(reg), sty.wallK ? sty.wallK + .1 : .62)), 0]); rim(rims, p1, p2, hA + .002, diaPos[A], [...H(lite(plateCol(reg), .5)), 0]); } } } }
  W.cells = {};
  for (const [id, g] of Object.entries(tops)) { const reg = regOf[id]; const col = plateCol(reg); const it = R.add(R.mesh(g.out()), M4.id(), [...H(col), 1], [0, 1, 0, 0]); W.cells[id] = { it, col, k: 0, on: regions.has(reg) }; W.regions.push({ reg, it, d: plateH(reg), on: regions.has(reg) }); }
  R.add(R.mesh(walls.out()), M4.id(), [1, 1, 1, 0], [0, 1, 0, 0]); if (rims.p.length) R.add(R.mesh(rims.out()), M4.id(), [1, 1, 1, 0], [0, 1, 0, 0]); }

  /* round 13, paper styles: the map as manufactured pieces. Each region is one solid piece: a flat top that rolls over a
     quarter-round bevel (BV) into vertical walls, cut on a fine grid from the region's distance field
     dR = min(inside the coast, distance to the Voronoi border with the nearest cities of other regions).
     Neighbouring pieces at the same height meet bevel to bevel, so the border reads as an engraved V-groove.
     Pieces are built with their top at y = 0 and stand at W.regY[reg] (their matrix), so a region can rise as one body.
     Tops stay split per city (bisector clipping) so W.reach can tint single cities. */
  function buildPieces() {
    const S2 = .04, BV = .07, NI2 = Math.ceil((bx1 - bx0) / S2), NJ2 = Math.ceil((bz1 - bz0) / S2), NJ1 = NJ2 + 1, NV = (NI2 + 1) * NJ1;
    /* pinholes: a single coarse sample outside the land with land all round it is a seam between outline polygons, not a lake */
    for (let i = 1; i < NI; i++) for (let j = 1; j < NJ; j++) { const nb = [fAt(i - 1, j), fAt(i + 1, j), fAt(i, j - 1), fAt(i, j + 1)]; if (fAt(i, j) > 0 && nb.every(v => v < 0)) F[i * (NJ + 1) + j] = Math.max(...nb); }
    const regs = Object.keys(DE.regions), NR = regs.length, rIx = Object.fromEntries(regs.map((r, i) => [r, i]));
    const cityReg = ids.map(id => rIx[regOf[id]]), cp = ids.map(id => diaPos[id]);
    const Fb = (x, z) => { const u = Math.min(NI - 1e-6, Math.max(0, (x - bx0) / ST)), v = Math.min(NJ - 1e-6, Math.max(0, (z - bz0) / ST)); const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
      return (fAt(i, j) * (1 - fu) + fAt(i + 1, j) * fu) * (1 - fv) + (fAt(i, j + 1) * (1 - fu) + fAt(i + 1, j + 1) * fu) * fv; };
    const DR = new Float32Array(NV * NR), d2 = new Float32Array(ids.length), ord = ids.map((_, k) => k);
    for (let i = 0; i <= NI2; i++) for (let j = 0; j <= NJ2; j++) { const x = bx0 + i * S2, z = bz0 + j * S2, v = (i * NJ1 + j) * NR, f = Fb(x, z);
      if (f > .3) { for (let r = 0; r < NR; r++) DR[v + r] = -f; continue; }
      for (let k = 0; k < ids.length; k++) d2[k] = (cp[k][0] - x) ** 2 + (cp[k][1] - z) ** 2; ord.sort((a, b) => d2[a] - d2[b]);
      for (let r = 0; r < NR; r++) { const A = ord.find(k => cityReg[k] === r); let bis = -9;
        if (A !== undefined) { bis = 9; let n = 0; for (const B of ord) { if (cityReg[B] === r) continue; bis = Math.min(bis, (d2[B] - d2[A]) / (2 * Math.hypot(cp[A][0] - cp[B][0], cp[A][1] - cp[B][1]))); if (++n >= 4) break; } }
        DR[v + r] = Math.min(-f, bis); } }
    const dAt = (r, x, z) => { const u = Math.min(NI2 - 1e-6, Math.max(0, (x - bx0) / S2)), w = Math.min(NJ2 - 1e-6, Math.max(0, (z - bz0) / S2)); const i = Math.floor(u), j = Math.floor(w), fu = u - i, fv = w - j;
      const g = (a, b) => DR[(a * NJ1 + b) * NR + r]; return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv; };
    /* the bevel: y = -(BV - sqrt(BV² - (BV-d)²)), normal from the slope along the field gradient (clamped at the wall) */
    /* the coarse land field dips towards 0 in a few places far inside the land (inner outline edges); a bevel only belongs where an edge is really near */
    const edgeNear = (r, x, z) => { const i0 = Math.round((x - bx0) / S2), j0 = Math.round((z - bz0) / S2), K = Math.ceil(BV / S2) + 1;
      for (let i = Math.max(0, i0 - K); i <= Math.min(NI2, i0 + K); i++) for (let j = Math.max(0, j0 - K); j <= Math.min(NJ2, j0 + K); j++) if (DR[(i * NJ1 + j) * NR + r] <= 0) return true; return false; };
    const vert = (r, x, z) => { const d = Math.max(0, dAt(r, x, z)); if (d >= BV || !edgeNear(r, x, z)) return [[x, 0, z], [0, 1, 0]];
      const e = S2 * .5, gx = (dAt(r, x + e, z) - dAt(r, x - e, z)) / (2 * e), gz = (dAt(r, x, z + e) - dAt(r, x, z - e)) / (2 * e); const q = Math.sqrt(Math.max(1e-6, BV * BV - (BV - d) ** 2)), gl = Math.hypot(gx, gz), sl = gl < .3 ? 0 : Math.min(4, (BV - d) / q) / gl; /* unit gradient: the coarse field is only roughly a distance */
      return [[x, -(BV - q), z], norm([-sl * gx, 1, -sl * gz])]; };
    const tops = {}, walls = regs.map(() => new G());
    const fan = (g, vs) => { for (let q = 1; q < vs.length - 1; q++) { const a = vs[0], b = vs[q], c = vs[q + 1]; const ny = (b[0][2] - a[0][2]) * (c[0][0] - a[0][0]) - (b[0][0] - a[0][0]) * (c[0][2] - a[0][2]);
      if (ny >= 0) g.tri(a[0], b[0], c[0], [1, 1, 1, 1], 0, [a[1], b[1], c[1]]); else g.tri(a[0], c[0], b[0], [1, 1, 1, 1], 0, [a[1], c[1], b[1]]); } };
    /* flat cells owned by one city are merged into strips along z: most of the map is flat, so this keeps the plate light */
    let run = null; const UP = [0, 1, 0];
    const flush = () => { if (!run) return; const x0 = bx0 + run.i * S2, x1 = x0 + S2, z0 = bz0 + run.j0 * S2, z1 = bz0 + run.j1 * S2;
      fan(tops[run.A] ||= new G(), [[[x0, 0, z0], UP], [[x1, 0, z0], UP], [[x1, 0, z1], UP], [[x0, 0, z1], UP]]); run = null; };
    for (let i = 0; i < NI2; i++) for (let r = 0; r < NR; r++) { flush(); for (let j = 0; j < NJ2; j++) {
      const cs = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => ({ p: [bx0 + u * S2, bz0 + v * S2], f: -DR[(u * NJ1 + v) * NR + r] }));
      if (cs.every(c => c.f >= 0)) { flush(); continue; }
      const poly = [], edge = []; let lastX = null, firstX = null;
      for (let k = 0; k < 4; k++) { const A = cs[k], B = cs[(k + 1) % 4]; if (A.f < 0) { poly.push(A.p); lastX = null; }
        if ((A.f < 0) !== (B.f < 0)) { const t = A.f / (A.f - B.f); const X = [A.p[0] + (B.p[0] - A.p[0]) * t, A.p[1] + (B.p[1] - A.p[1]) * t]; poly.push(X); if (B.f >= 0) lastX = X; else if (lastX) { edge.push([lastX, X]); lastX = null; } else firstX = X; } }
      if (lastX && firstX) edge.push([lastX, firstX]);
      if (poly.length < 3) continue; const reg = regs[r]; const pcc = [poly.reduce((a, q) => a + q[0], 0) / poly.length, poly.reduce((a, q) => a + q[1], 0) / poly.length];
      const wc = [...H(shade(plateCol(reg), sty.wallK ?? .4)), 0];
      for (const [p1, p2] of edge) { const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]; wall(walls[r], p1, p2, -1.2, -BV, [m[0] * 2 - pcc[0], m[1] * 2 - pcc[1]], wc); }
      const inR = ids.filter((id, k) => cityReg[k] === r).map(id => [id, Math.hypot(diaPos[id][0] - pcc[0], diaPos[id][1] - pcc[1])]).sort((u, v) => u[1] - v[1]);
      const cand = inR.filter(d => d[1] <= inR[0][1] + S2 * 1.6).map(d => d[0]);
      if (cand.length === 1 && cs.every(c => -c.f >= BV)) { if (run && run.A === cand[0] && run.j1 === j) run.j1 = j + 1; else { flush(); run = { A: cand[0], i, j0: j, j1: j + 1 }; } continue; }
      flush();
      for (const A of cand) { let pc = poly; for (const B of cand) if (B !== A && pc.length >= 3) pc = clip(pc, diaPos[A], diaPos[B]); if (pc.length < 3) continue;
        fan(tops[A] ||= new G(), pc.map(q => vert(r, q[0], q[1]))); } } } flush();
    W.pieces = {}; W.cells = {};
    for (const [id, g] of Object.entries(tops)) { const reg = regOf[id]; const col = plateCol(reg); const it = R.add(R.mesh(g.out()), T(0, W.regY[reg], 0), [...H(col), 1], [0, 1, 0, 4]);
      W.cells[id] = { it, col, k: 0, on: regions.has(reg) }; W.regions.push({ reg, it, d: plateH(reg), on: regions.has(reg) }); (W.pieces[reg] ||= []).push(it); }
    regs.forEach((reg, r) => { if (walls[r].p.length) (W.pieces[reg] ||= []).push(R.add(R.mesh(walls[r].out()), T(0, W.regY[reg], 0), [1, 1, 1, 0], [0, 1, 0, 4])); });
    W.tris = Object.values(tops).reduce((a, g) => a + g.p.length / 9, 0) + walls.reduce((a, g) => a + g.p.length / 9, 0);
    /* the paper the pieces stand on: receives their contact shadows and hides the walls below y = 0 */
    R.add(R.mesh(new G().quad([-60, 0, -60], [-60, 0, 60], [60, 0, 60], [60, 0, -60], [...H(sty.bg), 0]).out()), M4.id(), [1, 1, 1, 0], [0, 1, 0, 0]); }
  /* reach (round 7): cities you can reach brighten, the rest of the play area steps back; null restores the map */
  const mixC = (a, b, k) => hex(a).slice(0, 3).map((v, i) => v + (hex(b)[i] - v) * k);
  W.reach = (set, ms = 500) => { const from = Object.fromEntries(Object.entries(W.cells).map(([id, c]) => [id, c.tint || [...H(c.col)]]));
    const to = Object.fromEntries(Object.entries(W.cells).map(([id, c]) => [id, !c.on || !set ? [...H(c.col)] : set.has(id) ? [...H(lite(c.col, sty.paper ? .35 : .6))] : mixC(c.col, sty.paper ? '#A9A190' : '#5E6065', .42)]));
    const stop = R.hold(); return tween(D.reduced ? 0 : ms, k => { for (const [id, c] of Object.entries(W.cells)) { const f = from[id], t = to[id]; c.tint = f.map((v, i) => v + (t[i] - v) * k); c.it.tint = [...c.tint, 1]; } R.invalidate(); }, { ease: 'out' }).then(stop); };
  /* round 14: while power flows the land loses its colour, so only the grid carries colour */
  W.mono = (on, ms = 700) => { const from = Object.fromEntries(Object.entries(W.cells).map(([id, c]) => [id, c.tint || [...H(c.col)]]));
    const to = Object.fromEntries(Object.entries(W.cells).map(([id, c]) => { const [r, g, b] = H(c.col), y = .3 * r + .59 * g + .11 * b; return [id, on ? [y, y, y].map(v => v * .55 + .4) : [r, g, b]]; }));
    const stop = R.hold(); return tween(D.reduced ? 0 : ms, k => { for (const [id, c] of Object.entries(W.cells)) { const f = from[id], t = to[id]; c.tint = f.map((v, i) => v + (t[i] - v) * k); c.it.tint = [...c.tint, 1]; } R.invalidate(); }, { ease: 'inout' }).then(stop); };
  W.mixC = mixC;
  /* region borders inside the play area: hairlines */
  if (!sty.paper) { const bg = new G(); for (const [p1, p2, hot, y0] of border) { if (!hot) continue; const dx = p2[0] - p1[0], dz = p2[1] - p1[1], L = Math.hypot(dx, dz); if (L < 1e-4) continue; const w = (sty.borderW ?? .035) / 2;
      const ox = -dz / L * w, oz = dx / L * w; const col = [...H(sty.border ?? sty.line), 0]; const y = y0 + .003;
      upTri(bg, [p1[0] + ox, y, p1[1] + oz], [p2[0] + ox, y, p2[1] + oz], [p2[0] - ox, y, p2[1] - oz], col); upTri(bg, [p1[0] + ox, y, p1[1] + oz], [p2[0] - ox, y, p2[1] - oz], [p1[0] - ox, y, p1[1] - oz], col); }
    if (bg.p.length) R.add(R.mesh(bg.out()), M4.id(), [1, 1, 1, 0], [0, 1, 0, 0]); }
  W.landPts = Object.values(diaPos); W.regionLabels = [];
  for (const reg of Object.keys(DE.regions)) { const cs = DE.cities.filter(c => c.reg === reg).map(c => diaPos[c.id]); if (!cs.length) continue;
    const cx = cs.reduce((a, q) => a + q[0], 0) / cs.length, cz = cs.reduce((a, q) => a + q[1], 0) / cs.length;
    W.regionLabels.push({ reg, name: DE.regions[reg].name, on: regions.has(reg), p: [cx, cz + .3], d: plateH(reg) }); }

  const posOf = (id) => diaPos[id];
  const hOf = (id) => W.regY[regOf[id]];
  W.posOf = posOf; W.hOf = hOf; W.inPlay = inPlay;
  /* round 13 motion: stone pieces on a damped spring (rigid material: ~2 % overshoot, settled in about half a second) */
  const spring = (from, to, t) => { const w = 11, z = .78, wd = w * Math.sqrt(1 - z * z); return to + (from - to) * Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)); };
  const placePieces = () => { for (const [reg, its] of Object.entries(W.pieces || {})) for (const it of its) it.m = T(0, W.regY[reg], 0); };
  W.setRegions = (set, ms = 650, gap = 90) => { const from = { ...W.regY }, to = Object.fromEntries(Object.keys(W.regY).map(r => [r, set.has(r) ? (sty.land ?? .14) : (sty.landOff ?? .14)]));
    const order = Object.keys(to).filter(r => Math.abs(from[r] - to[r]) > 1e-4); if (!order.length) return Promise.resolve(); const tot = ms + gap * (order.length - 1), stop = R.hold();
    return tween(D.reduced ? 0 : tot, k => { const t = k * tot; order.forEach((r, i) => { W.regY[r] = spring(from[r], to[r], Math.max(0, t - i * gap) / 1000); }); placePieces(); W.layout(); }, { ease: 'linear' })
      .then(() => { order.forEach(r => { W.regY[r] = to[r]; }); placePieces(); W.layout(); stop(); }); };
  /* the table's first appearance: every piece starts recessed and the play area rises, one region after another */
  W.sink = () => { if (!W.pieces) return; for (const r of Object.keys(W.regY)) W.regY[r] = sty.landOff ?? .14; placePieces(); W.layout(); };
  W.rise = () => W.pieces ? W.setRegions(regions) : Promise.resolve();
  /* a city is a precision button: it travels down fast and springs back */
  W.press = (id) => { const C = W.cities[id]; if (!C || !sty.paper || D.reduced) return; const stop = R.hold();
    tween(90, k => { C.pk = k; placeCity(C); R.invalidate(); }, { ease: 'out' }).then(() => tween(420, k => { C.pk = spring(1, 0, k * .42); placeCity(C); R.invalidate(); }, { ease: 'linear' })).then(() => { C.pk = 0; placeCity(C); R.invalidate(); stop(); }); };
  const pathOf = (a, b) => { const A2 = diaPos[a], B2 = diaPos[b]; const o = octilinear(A2, B2); const c2 = o.length === 3 ? o[1] : [(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2]; return [A2, c2, B2]; };

  /* ---------- cities: a cluster, one block per company; power fills each block with strips, bottom to top ---------- */
  const owners = {}; if (view.owners) Object.entries(view.owners).forEach(([c, ps]) => owners[c] = ps.map(pid => view.players[pid].co)); /* round 15: in the order they connected */
  else view.players.forEach(p => p.cities.forEach(c => (owners[c] ||= []).push(p.co)));
  const BIG = ['berlin', 'hamburg', 'muenchen', 'koeln', 'frankfurt'];
  const NS = 4;
  const block = (co, k = 1) => ({ co, k, fk: k, foot: add(P.cube, CO_BH[co].col), it: add(P.cube, CO_BH[co].col), band: add(P.cube, PAL.ink2), cap: add(P.cube, PAL.paper), fl: Array.from({ length: 3 }, () => add(P.cube, PAL.ink2)), strips: Array.from({ length: NS }, () => add(P.cube, PAL.yellow)) });
  for (const c of DE.cities) { const on = inPlay(c.id); const s = BIG.includes(c.id) ? 1.5 : 1.2;
    const C = { id: c.id, on, s, glow: 0, spotK: 0, plinth: add(P.cube, sty.plinth), house: add(P.cube, on ? sty.house : sty.houseOff), house2: add(P.cube, on ? sty.house : sty.houseOff),
      beamK: 0, beam: add(P.cube, '#FFE680'), halo: add(P.cube, PAL.yellow), blocks: (owners[c.id] || []).map(co => block(co)), bridge: add(P.cube, PAL.paper), spire: add(P.cyl, PAL.ink2), lamp: add(P.octa, PAL.ink2), mine: (owners[c.id] || []).includes(me) };
    if (sty.paper) Object.assign(C, { btn: add(P.cyl, '#4A4640'), pk: 0, ring: add(P.cyl, PAL.paper), core: add(P.cyl, '#2E2D2B'), tiers: [add(P.cube, '#FBF8F1'), add(P.cube, '#FFFFFF')], tierE: [add(P.cube, PAL.ink2), add(P.cube, PAL.ink2)], crown: add(P.octa, PAL.yellow), rays: Array.from({ length: 8 }, () => add(P.cube, PAL.yellow)), rayK: 0, nK: C.blocks.length, white: 0 });
    W.cities[c.id] = C; }
  const PL = .05; const HT = [.62, .48, .38, .32];
  const SLOTS = { 1: [[0, 0]], 2: [[-.085, .02], [.085, -.02]], 3: [[-.09, .06], [.09, .06], [0, -.09]], 4: [[-.09, -.09], [.09, -.09], [-.09, .09], [.09, .09]] };
  /* round 12: how a city grows when more companies connect (the user asked for "my vision").
     An empty city is a round socket set into the slab: a cream ring round a dark hole.
     1 company: its tower stands in the socket.
     2 companies: the city steps up onto a stone terrace; two towers side by side, joined by a bridge.
     3 companies: a second, smaller terrace on top; three towers round the tallest, and the city wears a yellow crown.
     Terraces grow in as the number of companies rises (nK eases from the old count to the new). */
  const TIER = [.5, .36], TH = .07; const SLOT3 = { 1: [[0, 0]], 2: [[-.1, 0], [.1, 0]], 3: [[0, -.08], [-.1, .07], [.1, .07]], 4: [[-.09, -.09], [.09, -.09], [-.09, .09], [.09, .09]] };
  const tiersUp = (C) => TH * C.s * (Math.min(1, Math.max(0, C.nK - 1)) + Math.min(1, Math.max(0, C.nK - 2)));
  /* round 13 (review of round 12): "prefer the old houses" and "make the cities braver". An empty city is a square stone
     plinth with two small white houses, as in round 11. Each company that connects puts its own house on it; every new
     company adds a terrace; round 15: each later house is wider and one floor taller than the one before, so a city keeps
     growing over the game. Floors read as dark bands. Three companies: a yellow diamond on top (the user wanted another
     shape than the crown). A powered city keeps a slow yellow pulse under its plinth. */
  const FH = .19;
  function placeCityP(C) { const [x, z] = posOf(C.id), h = hOf(C.id), s = (C.on ? C.s : C.s * .75) * (1 + .14 * Math.max(0, (C.nK || 0) - 1)) * (C.nK ? 1.25 : 1) /* round 14: a city grows with every company; round 15 (review q19): a built city stands a quarter larger */, n = C.blocks.length, pk = C.pk || 0;
    const rr = .42 * s; C.ring.m = ZERO; C.btn.m = ZERO; C.core.m = ZERO; C.spire.m = ZERO; C.lamp.m = ZERO; C.bridge.m = ZERO;
    C.plinth.m = T(x, h - .01, z, 0, rr, .07 - .03 * pk, rr); tint(C.plinth, C.on ? '#FBF8F1' : shade(sty.off, 1.15)); C.plinth.ex = [0, 1, 0, 4];
    const yp = h + .06 - .03 * pk; const empty = !C.blocks.some(b => b.k > .001);
    C.house.m = empty ? T(x - .08 * s, yp, z + .05 * s, 0, .19 * s, .17 * s, .15 * s) : ZERO; C.house2.m = empty ? T(x + .11 * s, yp, z - .07 * s, 0, .13 * s, .12 * s, .13 * s) : ZERO;
    C.house.ex = [0, 1, 0, 4]; C.house2.ex = [0, 1, 0, 4];
    let y = yp; const nV = Math.min(C.nK, C.blocks.filter(b => b.fk > 0 || b.k > .001).length); /* hidden blocks (win replay) don't hold up a terrace */ const k1 = Math.min(1, Math.max(0, nV - 1)), k2 = Math.min(1, Math.max(0, nV - 2));
    [k1, k2].forEach((k, i) => { const w = TIER[i] * s * (.82 + .18 * k); const hh = TH * s * k;
      C.tiers[i].m = k > .001 ? T(x, y, z, 0, w, hh, w) : ZERO; C.tiers[i].ex = [.42, 1, 0, 4]; C.tierE[i].m = k > .001 ? T(x, y, z, 0, w * 1.04, .014 * s, w * 1.04) : ZERO; C.tierE[i].ex = [0, k, 0, 0]; /* a dark foot line under each terrace, so the step reads */ y += hh; });
    const sl = SLOT3[Math.min(4, n)] || []; let top = 0, tx = x, tz = z; const lit0 = C.glow; const yT = y;
    C.blocks.forEach((b, i) => { const y = yT + (b.dy || 0); /* round 13: a new house falls (dy) and squashes on landing (sq) */ const [ox0, oz0] = sl[i] || [0, 0], ox = ox0 * 1.25, oz = oz0 * 1.25; const sq = b.sq ?? 1; const w = (n === 1 ? .27 : .19 + .03 * i) * s * (1 + (1 - sq) * .5);
      const flr = Math.max(1, Math.min(nV, i + 1)); /* round 15 (user): each later company builds bigger and taller, so the order of connection reads */ const ht = Math.max(.001, FH * s * flr * b.k * sq);
      const bx = x + ox * s, bz = z + oz * s; b.geo = { bx, y, bz, w, ht: FH * s * flr }; b.it.m = b.k > .001 ? T(bx, y, bz, 0, w, ht, w) : ZERO; b.foot.m = ZERO;
      const lit = Math.max(lit0, b.co === W.spot ? C.spotK : 0); const off = W.onlyCo && b.co !== W.onlyCo; const wh = b.white || 0;
      tint(b.it, off ? '#B5AE9F' : wh > .01 ? '#' + hex(CO_BH[b.co].col).slice(0, 3).map(v => Math.round((v + (1 - v) * wh) * 255).toString(16).padStart(2, '0')).join('') : CO_BH[b.co].col); b.it.ex = [wh * 1.6, 1, 0, 0];
      b.band.m = ZERO; b.fl.forEach((f, j) => { const fy = FH * s * (j + 1) * b.k * sq; f.m = b.k > .3 && fy < ht - .01 && lit < .05 ? T(bx, y + fy - .017 * s, bz, 0, w * 1.05, .034 * s, w * 1.05) : ZERO; f.ex = [0, 1, 0, 0]; });
      b.cap.m = b.k > .9 ? T(bx, y + ht, bz, 0, w * .5, .03 * s, w * .5) : ZERO;
      b.strips.forEach((st, j) => { const f = Math.max(0, Math.min(1, lit * NS - j)); const sh = ht / NS * .72;
        st.m = f > .001 ? T(bx, y + ht * j / NS + ht / NS * .14, bz, 0, w * (1.02 + .1 * f), sh * f, w * (1.02 + .1 * f)) : ZERO; st.ex = [1.3, 1, 0, 0]; });
      if (ht > top) { top = ht; tx = bx; tz = bz; } });
    const cr = n >= 3 ? Math.min(1, C.blocks[2].k) * k2 : 0; C.crown.m = cr > .01 ? T(tx, y + top + .03 * s, tz, Math.PI / 4, .17 * s * cr, .26 * s * cr, .17 * s * cr) : ZERO; C.crown.ex = [.6 + C.glow, 1, 0, 0];
    C.topY = y + top + (cr > .01 ? .26 * s : 0);
    /* power: the beam of light from above (round 12, from the user's "cities supplied" reference) and the square ripple */
    /* round 15 (review, after the user's two clips): the light no longer falls from above, it rises from the ground. A column
       the size of the city's square shoots up out of it, brightest at the foot and fading to nothing at the top (eight
       stacked slabs make the gradient); then it lets go of the ground and thins away upward. */
    const rk = C.rayK; if (rk > .001 && rk < 1.999) { const up = 1 - (1 - Math.min(1, rk / .6)) ** 3, fade = Math.max(0, rk - 1), H = 2.8 * up, y0 = h + H * .6 * fade * fade, wR = rr * .96 * (1 - .6 * fade), n = C.rays.length, seg = (h + H - y0) / n;
      C.rays.forEach((it, i) => { const a = .92 * (1 - i / n) ** 1.3 * (1 - fade); it.m = a > .01 && seg > .001 ? T(x, y0 + seg * i, z, 0, wR, seg, wR) : ZERO; it.ex = [2.6, a, 0, 0]; }); } else C.rays.forEach(it => it.m = ZERO);
    const bk = C.beamK; if (bk > .001) { const e = 1 - Math.pow(1 - Math.min(1, bk), 2.2); const r = (.6 + 1.4 * e) * s; /* round 15: a small footprint wave, the rising beam is the event */
      C.beam.m = bk < .999 ? T(x, h + .004, z, 0, r, .02 + .05 * (1 - e), r) : ZERO; tint(C.beam, PAL.yellow); C.beam.ex = [2.2, Math.max(0, 1 - e), 0, 0];
      const idle = bk >= .999 && !D.reduced ? .5 + .5 * Math.sin(performance.now() / 2600 * Math.PI * 2 + x * 1.7 + z) : 1; /* the slow pulse of a powered city */
      const pw2 = rr * (1.28 + .08 * idle); C.halo.m = T(x, h - .03, z, 0, pw2, .052, pw2); C.halo.ex = [.6 + .8 * idle, bk < .999 ? Math.min(1, bk * 3) : .35 + .5 * idle, 0, 0]; } else { C.beam.m = ZERO; C.halo.m = ZERO; } }
  /* the slow pulse needs a few frames a second while any city is lit; it stops with the canvas */
  if (sty.paper) { const iv = setInterval(() => { if (!R.canvas.isConnected) { clearInterval(iv); return; } if (!D.reduced && !R.animating && Object.values(W.cities).some(C => C.beamK >= .999)) W.layout(); }, 66); }
  W.topOf = (id) => { const C = W.cities[id]; if (sty.paper) return C.topY ?? hOf(id) + .3; const top = C.blocks.reduce((a, b, i) => Math.max(a, HT[i] * b.k * C.s * .8), .14 * C.s); return hOf(id) + PL + top; };
  W.wireOf = (id) => sty.paper ? hOf(id) + .2 : hOf(id) + PL + .3;
  function placeCity(C) { if (sty.paper) return placeCityP(C); const [x, z] = posOf(C.id), h = hOf(C.id), s = C.s, n = C.blocks.length; const y0 = h + PL;
    /* round 11: "I don't see the footprint — the square came after the building". Your plinth now grows and takes your colour
       with the footprint, before anything rises. */
    const mk = C.mine ? Math.max(0, ...C.blocks.filter(b => b.co === me).map(b => b.fk)) : 0; const pw0 = (sty.name === 'Calm' ? .38 : .5) * s;
    const pw = pw0 + (.58 * s - pw0) * mk; C.plinth.m = T(x, h, z, 0, pw, PL, pw); tint(C.plinth, mk > .45 ? CO_BH[me].col : C.on ? sty.plinth : shade(sty.off, .9));
    C.house.m = T(x - .07 * s, y0, z + .1 * s, 0, .13 * s, .1 * s, .1 * s); C.house2.m = T(x + .1 * s, y0, z + .11 * s, 0, .08 * s, .07 * s, .08 * s);
    const sl = SLOTS[Math.min(4, n)] || []; let top = .14 * s, tx = x, tz = z;
    C.blocks.forEach((b, i) => { const [ox, oz] = sl[i] || [0, 0]; const w = (n === 1 ? .2 : .15) * s; const ht = Math.max(.001, HT[i] * b.k * s * .8);
      const bx = x + ox * s, bz = z + oz * s - .03 * s; b.it.m = b.k > .001 ? T(bx, y0, bz, 0, w, ht, w) : ZERO;
      /* round 10: the footprint lands on the ground first, then the building rises out of it */
      /* round 11: the footprint drops out of the air onto the plinth (bigger, then exact), and the block rises from it */
      const fe = b.fk * b.fk; const fw = w * (1.22 + .9 * (1 - fe)); const fy = (1 - fe) * .9 * s; b.foot.m = b.fk > .001 && b.k < .999 ? T(bx, y0 + .002 + fy, bz, 0, fw, .035 * s, fw) : ZERO; b.foot.ex = [b.k < .05 ? .4 : 0, Math.min(1, b.fk * 2), 0, 0];
      const lit = Math.max(C.glow, b.co === W.spot ? C.spotK : 0);
      const off = W.onlyCo && b.co !== W.onlyCo; tint(b.it, off ? '#5C5E64' : CO_BH[b.co].col); b.it.ex = [0, 1, 0, 0]; b.band.m = b.k > .3 && lit < .05 ? T(bx, y0 + ht * .62, bz, 0, w * 1.04, .035 * s, w * 1.04) : ZERO; tint(b.band, sty.night ? PAL.yellow : PAL.ink2); b.band.ex = [sty.night ? .5 : 0, 1, 0, 0];
      b.cap.m = b.k > .9 ? T(bx, y0 + ht, bz, 0, w * .5, .03 * s, w * .5) : ZERO;
      /* power strips: four bands light one after another from the base up, each wrapping the block */
      b.strips.forEach((st, j) => { const f = Math.max(0, Math.min(1, lit * NS - j)); const sh = ht / NS * .72;
        st.m = f > .001 ? T(bx, y0 + ht * j / NS + ht / NS * .14, bz, 0, w * (1.02 + .1 * f), sh * f, w * (1.02 + .1 * f)) : ZERO; st.ex = [1.3, 1, 0, 0]; });
      if (ht > top) { top = ht; tx = bx; tz = bz; } });
    C.bridge.m = n >= 2 ? T(x, y0 + .2 * s, z - .03 * s, 0, .3 * s, .04 * s, .06 * s) : ZERO;
    const sp = n >= 3 ? .22 * s : n >= 1 ? .1 * s : .06; C.spire.m = n >= 1 ? T(tx, y0 + top, tz, 0, .025, sp, .025) : ZERO;
    const g = Math.max(C.glow, C.spotK); C.lamp.m = n >= 1 ? T(tx, y0 + top + sp, tz, 0, .09 * (1 + g * .6), .11 * (1 + g * .6), .09 * (1 + g * .6)) : ZERO;
    tint(C.lamp, g > .05 ? PAL.yellow : PAL.ink2); C.lamp.ex = [g * 1.4, 1, 0, 0];
    /* round 10 (no more light beams): a powered city sends a yellow square ripple out across the ground and keeps
       a lit yellow plinth, like a printed square under the block */
    const bk = C.beamK; if (bk > .001) { const e = 1 - Math.pow(1 - Math.min(1, bk), 2.2); const r = (.6 + 4.2 * e) * s;
      /* round 11: "ripple too subtle": the square wave travels four times as far and starts fully opaque */
      C.beam.m = bk < .999 ? T(x, h + PL + .006, z, 0, r, .02 + .05 * (1 - e), r) : ZERO; C.beam.ex = [3, Math.max(0, 1 - e) * 1, 0, 0];
      const pw2 = pw * 1.22; C.halo.m = T(x, h - .004, z, 0, pw2, PL + .006, pw2); C.halo.ex = [1.2, Math.min(1, bk * 3), 0, 0]; } else { C.beam.m = ZERO; C.halo.m = ZERO; } }

  /* ---------- lines: flat transit bands, or pylons and cables ---------- */
  const ownerOf = {}; view.players.forEach(p => p.links.forEach(([a, b]) => { ownerOf[a + '|' + b] = ownerOf[b + '|' + a] = p.co; }));
  const MAST = .4;
  function makeLine(a, b, cost, co) {
    const on = inPlay(a) && inPlay(b); const L = { a, b, cost, co, on, k: 1, segs: [add(P.beam, sty.line), add(P.beam, sty.line)], joint: add(P.cyl, sty.line), hiK: 0 };
    if (co && (!sty.flat || sty.paper)) { const A = diaPos[a], B = diaPos[b]; const n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / .85));
      L.masts = Array.from({ length: n }, (_, i) => ({ f: (i + 1) / (n + 1), k: 1, pole: add(P.cyl, PAL.ink2), arm: add(P.cube, CO_BH[co].col) }));
      L.cables = Array.from({ length: n + 1 }, () => ({ k: 1, it: add(P.beam, CO_BH[co].col) })); }
    W.lines.push(L); return L; }
  for (const [a, b, cost] of DE.edges) makeLine(a, b, cost, ownerOf[a + '|' + b]);
  const plen = (p) => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) + Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
  const along = (path, f) => { const l1 = Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]), l2 = Math.hypot(path[2][0] - path[1][0], path[2][1] - path[1][1]); const d = f * (l1 + l2);
    if (d <= l1) { const k = d / (l1 || 1); return [lerp(path[0][0], path[1][0], k), lerp(path[0][1], path[1][1], k), path[1][0] - path[0][0], path[1][1] - path[0][1]]; }
    const k = (d - l1) / (l2 || 1); return [lerp(path[1][0], path[2][0], k), lerp(path[1][1], path[2][1], k), path[2][0] - path[1][0], path[2][1] - path[1][1]]; };
  W.along = along;
  function placeLine(L) { const p0 = pathOf(L.a, L.b); const p = L.rev ? [...p0].reverse() : p0; L.path = p0; const y = Math.max(hOf(L.a), hOf(L.b)) + (sty.railH ? sty.railH / 2 : .006); L.y = y; const rh = sty.railH ?? .014;
    const show = L.on || L.co; const net = L.co && (W.netLit === L.co || W.netSet.has(L.co)), spot = W.spot && W.spot === L.co, dim = (W.spot && L.co && W.spot !== L.co) || (W.onlyCo && L.co && W.onlyCo !== L.co);
    const lit = L.hiK > 0 || (sty.flat && (net || spot)); const own = sty.flat && L.co;
    const col = lit ? PAL.yellow : own ? CO_BH[L.co].col : sty.line; const w = own ? (sty.paper ? (L.masts ? .05 : .12) : .15) : lit ? sty.lineW * 1.8 : sty.lineW;
    if (!show) { L.segs.forEach(s => s.m = ZERO); L.joint.m = ZERO; }
    else { const l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), tot = plen(p); const kk = own ? L.k : 1; const d = kk * tot;
      const e0 = d >= l1 ? p[1] : along(p, kk); const e1 = d > l1 ? along(p, kk) : null;
      L.segs[0].m = d > .001 ? beamM([p[0][0], y, p[0][1]], [e0[0], y, e0[1]], w, rh) : ZERO; L.segs[1].m = e1 ? beamM([p[1][0], y, p[1][1]], [e1[0], y, e1[1]], w, rh) : ZERO;
      L.joint.m = d >= l1 ? T(p[1][0], y - rh / 2, p[1][1], 0, w, rh, w) : ZERO;
      for (const it of [...L.segs, L.joint]) { tint(it, col); it.ex = [lit ? (sty.night ? 1.4 : sty.paper ? .55 : .9) : 0, dim ? .3 : own && L.masts && !lit ? .55 : 1, 0, sty.paper ? 4 : 0]; } /* round 14: under pylons the rail is only a faint trace in the company colour */ /* round 13: power glows inside the rail, it does not flare */ }
    if (L.masts) { const tops = [];
      L.masts.forEach(m => { const [x, z, dx, dz] = along(p0, m.f); const ry = Math.atan2(-dz, dx); const hh = (sty.paper ? .34 : MAST) * m.k;
        m.pole.m = T(x, y, z, 0, .022, Math.max(.001, hh), .022); m.arm.m = T(x, y + hh, z, ry + Math.PI / 2, .18 * Math.min(1, m.k * 1.4), .028, .034); tops.push([x, y + hh - .01, z]);
        tint(m.arm, net || spot ? PAL.yellow : W.onlyCo && W.onlyCo !== L.co ? '#5C5E64' : CO_BH[L.co].col); m.arm.ex = [net || spot ? 1 : 0, dim ? .3 : 1, 0, 0]; m.pole.ex = [0, dim ? .3 : 1, 0, 0]; });
      const ends = [[p0[0][0], W.wireOf(L.a), p0[0][1]], ...tops, [p0[2][0], W.wireOf(L.b), p0[2][1]]];
      L.cables.forEach((c, i) => { let q0 = ends[i], q1 = ends[i + 1]; if (L.rev) [q0, q1] = [q1, q0]; const q = [lerp(q0[0], q1[0], c.k), lerp(q0[1], q1[1], c.k), lerp(q0[2], q1[2], c.k)];
        c.it.m = beamM(q0, c.k > .001 ? q : [q0[0] + 1e-3, q0[1], q0[2]], .022, .022); tint(c.it, net || spot ? PAL.yellow : W.onlyCo && W.onlyCo !== L.co ? '#5C5E64' : CO_BH[L.co].col); c.it.ex = [net ? 1.6 : spot ? .9 : sty.night ? .35 : 0, dim ? .3 : 1, 0, 0]; }); } }

  /* ---------- plants beside your cities: only during Power ---------- */
  const plantParts = (type) => { const p = []; const put = (mesh, col, m) => p.push({ mesh, col, m });
    if (type === 'coal' || type === 'hybrid') { put(P.cube, PAL.ink, T(0, 0, 0, 0, .2, .12, .14)); put(P.cyl, PAL.paper, T(-.05, 0, -.03, 0, .045, .3, .045)); put(P.cyl, PAL.paper, T(.04, 0, -.03, 0, .045, .24, .045)); }
    if (type === 'hybrid') put(P.cyl, PAL.blue, T(.16, 0, .04, 0, .12, .12, .12));
    if (type === 'oil') { put(P.cyl, PAL.blue, T(-.06, 0, 0, 0, .14, .14, .14)); put(P.cyl, PAL.blue, T(.1, 0, .02, 0, .11, .1, .11)); put(P.cube, PAL.paper, T(.02, 0, -.1, 0, .1, .07, .06)); }
    if (type === 'garbage') { put(P.cube, PAL.yellow, T(0, 0, 0, 0, .18, .14, .16)); put(P.cyl, PAL.ink, T(.05, .14, 0, 0, .04, .14, .04)); }
    if (type === 'uranium') { put(P.tower, PAL.paper, T(0, 0, 0, 0, .22, .3, .22)); put(P.cube, PAL.red, T(.15, 0, .05, 0, .12, .1, .12)); }
    if (type === 'eco') { put(P.cyl, PAL.paper, T(0, 0, 0, 0, .025, .34, .025)); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3; p.push({ mesh: P.beam, col: PAL.green, m: beamM([0, .34, .02], [Math.cos(a) * .17, .34 + Math.sin(a) * .17, .02], .03, .012) }); } put(P.cube, PAL.green, T(.12, 0, .08, 0, .14, .02, .1)); }
    return p; };
  view.players.forEach((pl, pi) => { pl.plants.forEach((pp, k) => { if (!pl.cities.length) return; const type = (opt.plantType || (() => 'coal'))(pp.n);
    const city = pl.cities[k % pl.cities.length]; const ang = pi * 1.05 + k * 2.2 + .6; const parts = plantParts(type).map(q => ({ ...q, it: add(q.mesh, q.col) }));
    W.plants.push({ city, ox: Math.cos(ang) * .42, oz: Math.sin(ang) * .42, parts, owner: pl.co, n: pp.n }); }); });
  function placePlant(pp) { const k = W.plantsK; if (k < .001) { pp.parts.forEach(q => q.it.m = ZERO); return; } const [x, z] = posOf(pp.city);
    const hi = W.plantHi == null || W.plantHi === pp.n; const base = M4.mul(T(x + pp.ox, hOf(pp.city), z + pp.oz), T(0, 0, 0, 0, 1, k, 1)); for (const q of pp.parts) { q.it.m = M4.mul(base, q.m); q.it.ex = [0, pp.owner === me && !hi ? .3 : 1, 0, 0]; } }

  W.layout = () => { Object.values(W.cities).forEach(placeCity); W.lines.forEach(placeLine); W.plants.forEach(placePlant); R.invalidate(); };
  W.layout();
  W.morph = () => Promise.resolve(); W.setT = () => {};
  W.showPlants = (on, ms = 700) => { const from = W.plantsK, stop = R.hold(); return tween(D.reduced ? 0 : ms, k => { W.plantsK = lerp(from, on ? 1 : 0, k); W.layout(); }, { ease: 'inout' }).then(stop); };
  W.focusPlant = (n) => { W.plantHi = n; W.layout(); };

  /* ---------- route preview: square dots march along the route and pulse until the choice changes ---------- */
  let pv = 0, dots = [];
  const findL = (a, b) => W.lines.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  W.clearPreview = () => { pv++; dots.forEach(d => R.remove(d)); dots = []; W.lines.forEach(l => l.hiK = 0); W.layout(); };
  W.preview = (pairs) => { W.clearPreview(); if (!pairs.length) return; const id = pv;
    const segs = pairs.map(([a, b]) => { const L = findL(a, b); return L ? { L, p: L.a === a ? L.path : [...L.path].reverse() } : null; }).filter(Boolean); if (!segs.length) return;
    const lens = segs.map(s => plen(s.p)), tot = lens.reduce((a, b) => a + b, 0); const n = Math.max(6, Math.round(tot / .3));
    dots = Array.from({ length: n }, () => { const it = add(P.cube, PAL.yellow); it.ex = [1.5, 1, 0, 0]; return it; });
    const at = (f) => { let d = f * tot; for (let i = 0; i < segs.length; i++) { if (d <= lens[i] || i === segs.length - 1) { const q = along(segs[i].p, Math.min(1, d / (lens[i] || 1))); return [q[0], segs[i].L.y, q[1], Math.atan2(-q[3], q[2])]; } d -= lens[i]; } };
    segs.forEach(s => s.L.hiK = 1); W.layout(); const stop = R.hold(); const t0 = performance.now(); const rev = Math.max(.35, .22 * segs.length);
    const tick = () => { if (id !== pv) { stop(); return; } const t = (performance.now() - t0) / 1000; const shown = D.reduced ? 1 : Math.min(1, t / rev);
      dots.forEach((it, i) => { const f = ((i / n) + (D.reduced ? 0 : t * .5 / tot)) % 1; if (f > shown) { it.m = ZERO; return; } const [x, y, z, ry] = at(f);
        const s = .16 + (D.reduced ? 0 : .05 * Math.sin(t * 7 - i * .7)); it.m = T(x, y + .04, z, ry, s, .07, s); });
      R.invalidate(); requestAnimationFrame(tick); };
    tick(); };

  /* ---------- construction stamp: a square frame drops onto the city and settles, then lifts away ---------- */
  /* construction stamp (round 5, heavier): a thick frame in the company colour falls from high up, slams onto the city,
     a square shock ring runs out across the land, then the frame lifts away. */
  /* construction stamp (round 6): a thick frame in the company colour turns into place as it falls, lands with a shake
     (W.onLand), a square shock ring runs out across the land, then the frame lifts away. */
  /* round 7, sleeker: a slim square in the company colour with four ink corner keys turns into place as it falls, lands
     with the shake (W.onLand), a fine square ring runs out across the land, then the frame lifts away. */
  W.burst = (id, co = me) => { const [x, z] = posOf(id), y = hOf(id) + PL; const hs = .42 * W.cities[id].s; const stop = R.hold(); const col = CO_BH[co].col;
    const bars = Array.from({ length: 4 }, () => add(P.cube, col)), keys = Array.from({ length: 4 }, () => add(P.cube, PAL.ink2)), ring = Array.from({ length: 4 }, () => add(P.cube, col));
    const sq = (arr, yy, e, t, hh, a, rot = 0, em = 0, len = 1) => { const c = Math.cos(rot), sn = Math.sin(rot); const off = [[0, -e], [0, e], [-e, 0], [e, 0]];
      off.forEach(([ox, oz], i) => { const rx = ox * c + oz * sn, rz = -ox * sn + oz * c; arr[i].m = i < 2 ? T(x + rx, yy, z + rz, rot, (2 * e + t) * len, hh, t) : T(x + rx, yy, z + rz, rot, t, hh, (2 * e + t) * len); }); arr.forEach(b => b.ex = [em, a, 0, 0]); };
    const corners = (yy, e, a, rot = 0) => { const c = Math.cos(rot), sn = Math.sin(rot); [[-e, -e], [e, -e], [-e, e], [e, e]].forEach(([ox, oz], i) => { keys[i].m = T(x + ox * c + oz * sn, yy, z - ox * sn + oz * c, rot, .085, .085, .085); keys[i].ex = [0, a, 0, 0]; }); };
    const frame = (yy, e, a, rot = 0) => { sq(bars, yy + .012, e, .04, .05, a, rot, 0, .78); corners(yy, e, a, rot); };
    ring.forEach(r => r.m = ZERO); const C = W.cities[id];
    return tween(D.reduced ? 0 : 620, k => { frame(y + 2.6 * (1 - k), hs * (1.45 - .45 * k), 1, (1 - k) * Math.PI / 2); R.invalidate(); }, { ease: t => t * t * t })
      .then(() => { W.onLand?.(); return Promise.all([
        tween(D.reduced ? 0 : 180, k => { C.s0 ??= C.s; C.s = C.s0 * (1 + .1 * Math.sin(k * Math.PI)); frame(y - .02 * Math.sin(k * Math.PI), hs, 1); W.layout(); }, { ease: 'linear' }),
        tween(D.reduced ? 0 : 820, k => { sq(ring, y - PL + .004, hs * (1 + 2.4 * k), .03 * (1 - k) + .012, .008, 1 - k, 0, .4); R.invalidate(); }, { ease: 'out' })]); })
      .then(() => wait(D.reduced ? 0 : 160))
      .then(() => { C.s = C.s0 ?? C.s; ring.forEach(b => R.remove(b)); return tween(D.reduced ? 0 : 520, k => { frame(y + 1.1 * k * k, hs * (1 + .12 * k), 1 - k); R.invalidate(); }, { ease: 'inout' }); })
      .then(() => { [...bars, ...keys].forEach(b => R.remove(b)); W.layout(); stop(); }); };

  /* round 14: the chosen city gets four ink corner brackets that drop and turn into place and then breathe, over a yellow plate */
  let mk = [], mkId = 0;
  W.mark = (ids = []) => { mkId++; mk.forEach(m => m.parts.forEach(it => R.remove(it))); mk = []; if (!ids.length) { R.invalidate(); return; } const id0 = mkId, t0 = performance.now(); const stop = R.hold();
    mk = ids.map(id => ({ id, parts: [add(P.cube, PAL.yellow), ...Array.from({ length: 8 }, () => add(P.cube, PAL.ink2))] }));
    const tick = () => { if (id0 !== mkId || !R.canvas.isConnected) { stop(); return; } const t = (performance.now() - t0) / 1000, k = D.reduced ? 1 : bOut(t / .42), br = D.reduced ? 0 : Math.sin(t * 3.2) * .04;
      mk.forEach(m => { const C = W.cities[m.id]; if (!C) return; const [x, z] = posOf(m.id), hh = hOf(m.id), e = .42 * C.s * (1.2 + .5 * (1 - k) + br), L = e * .5, th = .05, y = hh + .14 + .5 * (1 - k), rot = (1 - k) * Math.PI / 4;
        const [plate, ...arms] = m.parts; plate.m = T(x, hh - .006, z, 0, e * 1.7 * k, .02, e * 1.7 * k); plate.ex = [.3, .85, 0, 0];
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => { const cs = Math.cos(rot), sn = Math.sin(rot); const P0 = (ox, oz) => [x + ox * cs + oz * sn, z - ox * sn + oz * cs];
          const [ax, az] = P0(sx * (e - L / 2), sz * e), [bx, bz] = P0(sx * e, sz * (e - L / 2)); arms[i * 2].m = T(ax, y, az, rot, L + th, th, th); arms[i * 2 + 1].m = T(bx, y, bz, rot, th, th, L + th); }); });
      R.invalidate(); requestAnimationFrame(tick); };
    tick(); };

  /* win: only one company's network is shown at full strength; it grows out from its first city */
  W.only = (co) => { W.onlyCo = co; W.layout(); };
  W.hideNet = (co) => { W.lines.forEach(L => { if (L.co === co && sty.paper) L.k = 0; if (L.co === co && L.masts) { L.masts.forEach(m => m.k = 0); L.cables.forEach(c => c.k = 0); } }); Object.values(W.cities).forEach(C => C.blocks.forEach(b => { if (b.co === co) { b.k = 0; b.fk = 0; } })); W.layout(); };
  /* round 14: pylons pop up (small overshoot) as the light passes them; the cables follow span by span */
  const bOut = (t) => { t = Math.max(0, Math.min(1, t)); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };
  const growMasts = (L, k) => { if (!L.masts) return; const n = L.masts.length + 1, rv = L.rev;
    L.masts.forEach(m => { const f = rv ? 1 - m.f : m.f; m.k = bOut((k - f + .04) * 6); });
    L.cables.forEach((c, i) => { const st = rv ? 1 - (i + 1) / n : i / n; c.k = Math.max(0, Math.min(1, (k - st) * n)); }); };
  W.growLine = async (co, from, to, ms = 600) => { const L = findL(from, to); if (L && sty.paper) { /* round 12: the rail draws itself with a light at its head */
      L.rev = L.a !== from; const p = L.rev ? [...L.path].reverse() : L.path; const head = add(P.cube, '#FFF4C4'); const stop = R.hold();
      await tween(D.reduced ? 0 : ms, k => { L.k = k; growMasts(L, k); const [hx, hz] = along(p, k); head.m = k < .999 ? T(hx, L.y + .04, hz, 0, .16, .06, .16) : ZERO; head.ex = [3.5, 1, 0, 0]; W.layout(); }, { ease: 'inout' }); R.remove(head); growMasts(L, 1); L.rev = false; L.k = 1; W.layout(); stop(); return; }
    if (!L || !L.masts) return; const rev = L.a !== from; const ms2 = rev ? [...L.masts].reverse() : L.masts, cs = rev ? [...L.cables].reverse() : L.cables; const per = ms / (ms2.length + cs.length);
    const stop = R.hold(); for (const m of ms2) await tween(D.reduced ? 0 : per, k => { m.k = k; W.layout(); }, { ease: 'out' }); L.rev = rev; for (const c of cs) await tween(D.reduced ? 0 : per, k => { c.k = k; W.layout(); }, { ease: 'out' }); L.rev = false; stop(); };
  W.raiseCity = (id, co, ms = 400) => { const C = W.cities[id]; const b = C.blocks.find(x => x.co === co); if (!b) return Promise.resolve(); const stop = R.hold(); return tween(D.reduced ? 0 : ms, k => { b.fk = Math.min(1, k * 2.5); b.k = Math.max(0, (k - .3) / .7); W.layout(); }, { ease: 'out' }).then(stop); };

  /* round 12: placing a house, from the user's three stills and two videos.
     1 light runs along the rail and the rail takes the company colour behind it;
     2 a ring in the company colour draws itself round the socket;
     3 the city steps up a terrace if this is its 2nd/3rd company, and the house grows straight up as a glowing white block
       with a small soft overshoot;
     4 it takes the company colour while square ripples run out from the socket (the "haptic" reference, reversed). */
  const sqRing = (arr, x, y, z, e, t, a, em = .5) => { const off = [[0, -e], [0, e], [-e, 0], [e, 0]]; off.forEach(([ox, oz], i) => { arr[i].m = i < 2 ? T(x + ox, y, z + oz, 0, 2 * e + t, .012, t) : T(x + ox, y, z + oz, 0, t, .012, 2 * e + t); arr[i].ex = [em, a, 0, 0]; }); };
  async function buildP(co, from, to, mark) { const stop = R.hold(); const col = CO_BH[co].col; const ms = (v) => D.reduced ? 0 : v;
    const old = from ? findL(from, to) : null; let L = old;
    if (old && !old.co) { L = makeLine(old.a, old.b, old.cost, co); W.lines.splice(W.lines.indexOf(old), 1); [...old.segs, old.joint].forEach(it => R.remove(it)); }
    if (L && L !== old) { L.rev = L.a !== from; L.k = 0; growMasts(L, 0); W.layout(); const head = add(P.cube, '#FFF4C4'), tail = add(P.cube, '#FFF4C4');
      await tween(ms(760), k => { L.k = k; growMasts(L, k); W.layout(); const p = L.rev ? [...L.path].reverse() : L.path; const [hx, hz] = along(p, k), [tx, tz] = along(p, Math.max(0, k - .08)); const s = .13 + .05 * Math.sin(k * Math.PI);
        head.m = k < .999 ? T(hx, L.y + .03, hz, 0, s, .06, s) : ZERO; head.ex = [3.5, 1, 0, 0]; tail.m = k < .999 ? T(tx, L.y + .03, tz, 0, s * .6, .04, s * .6) : ZERO; tail.ex = [2.5, .7, 0, 0]; }, { ease: 'inout' });
      R.remove(head); R.remove(tail); }
    const C = W.cities[to]; if (!mark || C.blocks.some(b => b.co === co)) { W.layout(); stop(); return; }
    /* round 13 (review: "too much at once", "shorter", "more deliberate"): one thing after another, about 1.6 s after the rail.
       The city steps up (if it already has a company), the house drops and settles, one square ripple, the colour comes in. */
    const [x, z] = posOf(to), h = hOf(to); const rr = .42 * C.s * 1.2;
    const n0 = C.blocks.length; const b = block(co, 0); b.white = 1; b.fk = 1; C.blocks.push(b); if (co === me) C.mine = true;
    if (n0 >= 1) await tween(ms(300), k => { C.nK = n0 + k; W.layout(); }, { ease: 'inout' }); else C.nK = 1;
    /* round 13: the house is a solid part: it drops under gravity, lands, and the impact settles in a damped squash */
    const rip = Array.from({ length: 4 }, () => add(P.cube, col)); rip.forEach(it => it.m = ZERO);
    /* round 15 (review: "should not go so far, it should carry weight"): the ring is a heavy footprint, not a shock wave:
       it starts thick, spreads only a little, brakes hard and lingers before it fades */
    const ring = (dur, sc = .5, em = .3) => tween(ms(dur), k => { const e = 1 - (1 - k) ** 4; sqRing(rip, x, h + .008, z, rr * (1 + sc * e), .09 * (1 - e) + .018, 1 - k * k, em); R.invalidate(); }, { ease: 'linear' });
    const fx = W.buildFx || 'stack';
    /* round 14: three ways a city grows out of the ground (menu: Build animation) */
    if (fx === 'rise') { /* the ground opens: a dark shaft, four paving plates slide away, the house pushes up through it with a spring */
      b.k = 0; W.layout(); const g = b.geo; const hole = add(P.cube, PAL.ink2), pl = Array.from({ length: 4 }, () => add(P.cube, '#FBF8F1'));
      const q = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      await tween(ms(260), k => { const e = g.w * .55 * k; hole.m = T(g.bx, g.y + .002, g.bz, 0, g.w * 1.1 * k + .001, .012, g.w * 1.1 * k + .001);
        pl.forEach((it, i) => { it.m = T(g.bx + q[i][0] * (g.w * .28 + e), g.y + .004 - .02 * k, g.bz + q[i][1] * (g.w * .28 + e), 0, g.w * .5, .02, g.w * .5); it.ex = [0, 1 - k * .6, 0, 0]; }); R.invalidate(); }, { ease: 'out' });
      W.onLand?.(); ring(700, .55, .4);
      await tween(ms(720), k => { b.k = Math.max(0, 1 - Math.exp(-6 * k) * Math.cos(9 * k)); b.white = Math.max(0, 1 - k * 1.3); W.layout(); }, { ease: 'linear' });
      await tween(ms(220), k => { pl.forEach(it => it.ex = [0, .4 * (1 - k), 0, 0]); hole.ex = [0, 1 - k, 0, 0]; R.invalidate(); }, { ease: t => t * t });
      [hole, ...pl].forEach(it => R.remove(it));
    } else if (fx === 'stack') { /* floor by floor: four slabs click on top of each other, faster each time, each with its own small ring */
      b.k = 0; W.layout(); const d = [200, 160, 130, 110];
      for (let j = 0; j < 4; j++) { const k0 = j / 4; if (j === 3) ring(620, .5, .3); else ring(260, .18, .2); /* small taps per floor, one heavy footprint at the top */
        await tween(ms(d[j]), k => { b.k = k0 + .25 * bOut(k); b.white = 1 - (j + k) / 4; W.layout(); }, { ease: 'linear' }); if (j === 3) W.onLand?.(); }
      await tween(ms(420), k => { b.sq = 1 - .16 * Math.exp(-4.2 * k) * Math.cos(11 * k); W.layout(); }, { ease: 'linear' }); /* round 15 (review q19): a deeper, springier landing */
    } else if (fx === 'scaffold') { /* a scaffold of four ink posts shoots up, its top frame closes, the house fills it from the ground, the scaffold sinks away */
      b.k = 0; W.layout(); const g = b.geo, e = g.w * .62; const posts = Array.from({ length: 4 }, () => add(P.cyl, PAL.ink2)), top = Array.from({ length: 4 }, () => add(P.cube, PAL.ink2));
      const c = [[-e, -e], [e, -e], [-e, e], [e, e]]; top.forEach(it => it.m = ZERO);
      await tween(ms(420), k => { posts.forEach((it, i) => { const kk = bOut((k - i * .12) * 1.6); it.m = T(g.bx + c[i][0], g.y, g.bz + c[i][1], 0, .018, Math.max(.001, g.ht * 1.15 * kk), .018); }); R.invalidate(); }, { ease: 'linear' });
      await tween(ms(200), k => { sqRing(top, g.bx, g.y + g.ht * 1.15, g.bz, e, .02, 1, 0); top.forEach((it, i) => it.m = M4.mul(it.m, T(0, 0, 0, 0, i < 2 ? k : 1, 1, i < 2 ? 1 : k))); R.invalidate(); }, { ease: 'out' });
      await tween(ms(620), k => { b.k = k; b.white = 1 - k * .4; W.layout(); }, { ease: 'inout' }); W.onLand?.(); ring(640);
      await tween(ms(360), k => { posts.forEach((it, i) => it.m = T(g.bx + c[i][0], g.y, g.bz + c[i][1], 0, .018, Math.max(.001, g.ht * 1.15 * (1 - k)), .018)); sqRing(top, g.bx, g.y + g.ht * 1.15 * (1 - k), g.bz, e, .02, 1 - k, 0); b.white = .6 * (1 - k); W.layout(); }, { ease: t => t * t });
      [...posts, ...top].forEach(it => R.remove(it));
    } else { b.k = 1; b.dy = .7; await tween(ms(280), k => { b.dy = .7 * (1 - k * k); W.layout(); }, { ease: 'linear' }); b.dy = 0; W.onLand?.(); }
    if (fx !== 'drop') { b.k = 1; b.sq = 1; await tween(ms(300), k => { b.white = Math.min(b.white, 1 - k); W.layout(); }, { ease: 'inout' }); }
    else await Promise.all([tween(ms(340), k => { b.sq = 1 - .08 * Math.exp(-5 * k) * Math.cos(9.4 * k); W.layout(); }, { ease: 'linear' }),
      ring(640, .5, .3),
      tween(ms(520), k => { b.white = 1 - k; W.layout(); }, { ease: 'inout', delay: ms(120) })]);
    b.sq = 1; b.white = 0; rip.forEach(it => R.remove(it)); W.layout(); stop(); }
  W.build = async (co, from, to, mark = true) => { if (sty.paper) return buildP(co, from, to, mark); const stop = R.hold();
    const old = from ? findL(from, to) : null; let L = old;
    if (old && !old.co) { L = makeLine(old.a, old.b, old.cost, co); W.lines.splice(W.lines.indexOf(old), 1); [...old.segs, old.joint].forEach(it => R.remove(it)); }
    const rev = L && L.a !== from; if (L) L.rev = sty.flat ? rev : false;
    if (L && sty.flat) { L.k = 0; W.layout(); await tween(D.reduced ? 0 : 700, k => { L.k = k; W.layout(); }, { ease: 'inout' }); }
    if (L && L.masts) { L.masts.forEach(m => m.k = 0); L.cables.forEach(c => c.k = 0); W.layout();
      const ms = rev ? [...L.masts].reverse() : L.masts; const cs = rev ? [...L.cables].reverse() : L.cables;
      for (const m of ms) await tween(D.reduced ? 0 : 260, k => { m.k = k; W.layout(); }, { ease: 'inout' });
      L.rev = rev; for (const c of cs) await tween(D.reduced ? 0 : 240, k => { c.k = k; W.layout(); }, { ease: 'inout' }); L.rev = false; }
    const C = W.cities[to]; if (!mark) { stop(); return; } if (!C.blocks.some(b => b.co === co)) { const b = block(co, 0); C.blocks.push(b); if (co === me) C.mine = true;
      await tween(D.reduced ? 0 : 520, k => { b.fk = k; W.layout(); }, { ease: t => t * t }); if (!D.reduced) await tween(260, () => {});
      await tween(D.reduced ? 0 : 820, k => { b.k = k + .12 * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k); W.layout(); }, { ease: 'out' }); b.k = 1; W.layout(); }
    await W.burst(to, co); stop(); };

  /* power: each city's blocks fill strip by strip, then the whole network glows */
  W.light = async (ids, co, onEach) => { const stop = R.hold();
    for (let i = 0; i < ids.length; i++) { const C = W.cities[ids[i]]; W.powered.add(ids[i]); onEach?.(i);
      await tween(D.reduced ? 0 : 560, k => { C.glow = k; W.layout(); }, { ease: 'inout' });
      tween(D.reduced ? 0 : 900, k => { C.beamK = k; W.layout(); }, { ease: 'out' }); }
    await tween(D.reduced ? 0 : 500, () => {});
    W.netLit = co; W.layout(); stop(); };
  /* round 11: "powering should be a flow of energy, not cut up plant by plant". Cities light as one wave: each starts a beat after
     the one before it along the network (depth from the first city), the tweens overlap, the ripples run while the next city lights. */
  /* a bright square runs along a rail from one city to the next, a short comet tail behind it */
  const pulse = (L, from, co, ms) => { const p = L.a === from ? L.path : [...L.path].reverse(); const its = [0, 1, 2].map(() => add(P.cube, '#FFF4C4'));
    return tween(ms, k => { its.forEach((it, j) => { const f = Math.max(0, k - j * .07); const [x, z] = along(p, f); const sz = (.17 - j * .04); it.m = k < .999 ? T(x, L.y + .04, z, 0, sz, .05, sz) : ZERO; it.ex = [3.4 - j, 1 - j * .25, 0, 0]; }); R.invalidate(); }, { ease: 'inout' }).then(() => its.forEach(it => R.remove(it))); };
  W.flow = async (ids, co, depth, onEach) => { const stop = R.hold(); const gap = D.reduced ? 0 : Math.max(110, Math.min(260, 2400 / Math.max(1, ids.length)));
    const order = ids.slice().sort((x, y) => (depth[x] ?? 99) - (depth[y] ?? 99)); let lastD = -1, t = 0;
    await Promise.all(order.map((id, i) => { const C = W.cities[id]; const d = depth[id] ?? 99; if (d !== lastD) { t += i ? gap : 0; lastD = d; } else t += gap * .35; const at = t;
      /* round 12 (paper): a pulse runs down the rail from the city one step closer to the start, then a beam of light falls onto the city */
      const par = sty.paper && d > 0 ? ids.find(p => depth[p] === d - 1 && findL(p, id)) : null; const pms = D.reduced ? 0 : Math.max(220, gap * 1.6);
      return tween(D.reduced ? 0 : Math.max(0, at - (par ? pms : 0)), () => {}).then(() => par && pulse(findL(par, id), par, co, pms)).then(() => { W.powered.add(id); onEach?.(i); if (sty.paper) tween(D.reduced ? 0 : 1300, k => { C.rayK = 2 * k; W.layout(); }, { ease: 'linear' }); tween(D.reduced ? 0 : 1100, k => { C.beamK = k; W.layout(); }, { ease: 'out' }); return tween(D.reduced ? 0 : 520, k => { C.glow = k; W.layout(); }, { ease: 'inout' }); }); }));
    W.netLit = co; W.layout(); stop(); };
  /* round 6: a rival's network lights at once (all its powered cities together) and stays lit for the phase */
  W.glowAll = (ids, co, ms = 700) => { const stop = R.hold(); const cs = ids.map(i => W.cities[i]).filter(Boolean); ids.forEach(i => W.powered.add(i)); W.netSet.add(co);
    return tween(D.reduced ? 0 : ms, k => { cs.forEach(C => { C.glow = Math.max(C.glow, k); C.beamK = Math.max(C.beamK, k); if (sty.paper) C.rayK = 2 * k; }); W.layout(); }, { ease: 'out' }).then(stop); }; /* round 11 fix: the ripple must run to its end (beamK 1) or it stays on the board as a big pale square */
  W.unlight = () => { W.powered.clear(); W.netSet.clear(); W.netLit = null; Object.values(W.cities).forEach(C => { C.glow = 0; C.beamK = 0; C.rayK = 0; }); W.layout(); };
  /* tap a player: their network lights and their cities fill */
  W.setSpot = (co) => { Object.values(W.cities).forEach(C => C.spotK = 0); W.spot = co || null; if (!co) { W.layout(); return; } const stop = R.hold(); const cs = Object.values(W.cities).filter(C => C.blocks.some(b => b.co === co));
    tween(D.reduced ? 0 : 700, k => { cs.forEach(C => C.spotK = k); W.layout(); }, { ease: 'out' }).then(stop); };

  /* ---------- projection helpers and camera framing ---------- */
  W.project = (id) => { const [x, z] = posOf(id); return R.project([x, W.topOf(id) + .3, z]); };
  W.projectBase = (id) => { const [x, z] = posOf(id); return R.project([x, hOf(id), z]); };
  W.projectLine = (L) => { const p = L.path, m = along(p, .5); return R.project([m[0], L.y + .02, m[1]]); };
  W.projectRegion = (r) => R.project([r.p[0], r.d + .01, r.p[1]]);
  const fit = (pts, aspect, pitch, pad, minSpan) => { const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, z0 = Math.min(...zs) - pad, z1 = Math.max(...zs) + pad;
    const fov = .3; const span = Math.max(minSpan, (x1 - x0) / aspect, (z1 - z0) * Math.sin(pitch) + .9); return { tx: (x0 + x1) / 2, tz: (z0 + z1) / 2 + .7, ty: 0, fov, pitch, yaw: 0, /* round 14: straight, never skewed */ dist: 1.05 * span / (2 * Math.tan(fov / 2)) }; };
  /* bot: the share of the view covered from below (the rival strip in the fuel phase); the map is framed into the space above it */
  W.frameAll = (aspect, bot = 0) => { const f = fit(landBox, aspect / (1 - bot), .9, .3, 6); f.tz -= .7; /* round 15 (user, maps cropped): frame the land; centred, as the order bar covers the top */ if (!bot) return f;
    const span = f.dist * 2 * Math.tan(f.fov / 2) / 1.05; f.dist /= (1 - bot); const V = span / (1 - bot); f.tz += (V * bot / 2) / Math.sin(f.pitch); return f; };
  W.frameIds = (ids, aspect) => fit(ids.map(i => diaPos[i]), aspect, .95, 1.6, 8);
  return W;
}
