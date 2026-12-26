/* The kit of the Werk-Atelier: light, the country, lines and a clock. A scene is a function of the seconds since it started, nothing else, so every motion can be
   played, slowed down, dragged back and forth and photographed. Models and renderer are the Ivory Atelier's (ivory/world.js, model.js, parts.js). */
import { createWorld } from '../ivory/world.js';
import { ST } from './stand.js';

export const mk = (canvas, over) => {
  const G = { PL: ST.PL, DE: ST.DE, RES: ST.RES, ME: 0, CITY: ST.CITY, WORDS: ST.WORDS, co: ST.co, takes: ST.takes, SNAP: { auction: { market: ST.NUMS, deck: [], players: [{ plants: [] }] }, fuel: { players: [{ plants: [] }] }, power: { players: [{ plants: [] }] } } };
  const W = createWorld(canvas, over, G), { put, box, stone, cyl, num, tower, plant, fuel, clamp, lerp, mix, COL, STONE, INK, WHITE, IVORY, PLOT, METAL, MET, GRAPH, SLATE, lin, tag, LAND } = W, U = [0, 1, 0], RAD = Math.PI / 180;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), nrm = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  /* ---------- the clock: k = part(t, start, duration, curve) ---------- */
  const EZ = { io: (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), out: (k) => 1 - (1 - k) ** 3, in: (k) => k ** 3, lin: (k) => k, back: (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, drop: (k) => (k < .72 ? (k / .72) ** 2 : 1 - .035 * Math.sin((k - .72) / .28 * Math.PI)) };
  const part = (t, a, d, e = 'io') => EZ[e](clamp((t - a) / d));

  /* ---------- light. Every mood is one window and one sky ---------- */
  const MOOD = {
    tag: { sun: [-2.25, .86], c: [2.02, 1.94, 1.78], sky: [.27, .285, .32], hor: [.17, .17, .17], win: [.36, .37, .39], table: '#C6C2B8', bg: '#CDC9BF', exp: .78 },
    karte: { sun: [-.86, .70], c: [2.36, 2.24, 2.02], sky: [.25, .28, .34], hor: [.17, .165, .16], win: [.34, .35, .38], table: '#BDB9AF', bg: '#C6C2B8', exp: .77 },
    schiefer: { sun: [-2.25, .80], c: [2.35, 2.16, 1.84], sky: [.23, .27, .35], hor: [.15, .15, .15], win: [.31, .32, .36], table: '#4A5157', bg: '#555C62', exp: .78 },
    morgen: { sun: [-1.35, .26], c: [3.1, 2.25, 1.45], sky: [.20, .25, .38], hor: [.20, .17, .15], win: [.26, .25, .28], table: '#BFB39F', bg: '#CDBFA9', exp: .80 },
    blau: { sun: [-1.0, .52], c: [.34, .50, .86], sky: [.17, .24, .42], hor: [.12, .14, .20], win: [.16, .20, .32], table: '#5B6470', bg: '#4A5462', exp: 1.05 },
    nacht: { sun: [-1.1, .74], c: [.42, .50, .70], sky: [.10, .125, .19], hor: [.08, .09, .12], win: [.12, .15, .22], table: '#191C20', bg: '#14171A', exp: 1.12 } };
  const licht = (L, name, name2, k = 0) => { const a = MOOD[name], b = MOOD[name2 || name], m = (p, q) => p.map((v, i) => lerp(v, q[i], k)); L.sun = m(a.sun, b.sun); L.sunC = m(a.c, b.c); L.sky = m(a.sky, b.sky); L.hor = m(a.hor, b.hor); L.winC = m(a.win, b.win); L.table = m(lin(a.table), lin(b.table)); L.bg = m(lin(a.bg), lin(b.bg)); L.exp = lerp(a.exp, b.exp, k); L.ink = .92; L.lens = .0024; L.far = 60; L.bloom = .55; L.vig = .16; L.sunSize = .085; };

  /* ---------- solids between two points ---------- */
  const beam = (A, B, w, h, c, o = {}) => { const d = sub(B, A), l = len(d); if (l < 1e-4) return; const X = d.map((v) => v / l), Z = nrm(cross(X, Math.abs(X[1]) > .97 ? [0, 0, 1] : U)), Y = cross(Z, X), M = L3(A, B, .5); put(o.mesh || 'box', [M[0] - Y[0] * h / 2, M[1] - Y[1] * h / 2, M[2] - Y[2] * h / 2], [l, h, w], c, { frame: [X, Y, Z], arris: Math.min(w, h) * .2, ...o }); };
  const rod = (A, B, r, c, o = {}) => { const d = sub(B, A), l = len(d); if (l < 1e-4) return; const Y = d.map((v) => v / l), X = nrm(cross(Y, Math.abs(Y[1]) > .97 ? [1, 0, 0] : U)), Z = cross(X, Y); put('circle', A, [r, l, r], c, { frame: [X, Y, Z], arris: r * .2, ...o }); };
  /* a hanging wire, drawn up to p */
  const wire = (A, B, sag, r, c, p = 1, o = {}) => { const N = 8, q = (k) => { const v = L3(A, B, k); v[1] -= sag * 4 * k * (1 - k); return v; }; for (let i = 0; i < N * p; i++) rod(q(i / N), q(Math.min(p, (i + 1) / N)), r, c, { arris: 0, ...o }); };
  const slab = (x, z, w, d, y, c = STONE, o = {}) => stone(x, y - (o.h ?? .4), z, w, o.h ?? .4, d, c, o);

  /* ---------- the country. o: { k scale, c land point in the middle, x, y, z, th, h(i), off(i), col(i, active), rim(i), S, only active } → { at(city), P(point) } ---------- */
  const PIG = ['#5F8199', '#A8674B', '#857199', '#6B9479', '#C79A3B', '#A56A86'].map(lin), LB = LAND.box, MID = [(LB[0] + LB[2]) / 2, (LB[1] + LB[3]) / 2], REGS = LAND.regs, on = new Set(ST.S.regions), aktiv = (i) => on.has(REGS[i].id), OPEN = ST.DE.cities.filter((c) => on.has(c.reg)), GRENZE = ST.DE.edges.filter(([a, b]) => on.has(ST.CITY[a].reg) && on.has(ST.CITY[b].reg));
  const land = (o = {}) => { const k = o.k ?? 1, c = o.c || MID, X = o.x || 0, Y = o.y || 0, Z = o.z || 0, th = (o.th ?? .34) * k, H = (i) => (o.h ? o.h(i) * k : 0), O = (i) => (o.off ? o.off(i) : [0, 0]), P = (p, i = 0, up = 0) => { const f = O(i); return [X + (p[0] - c[0] + f[0]) * k, Y + H(i) + up, Z + (p[1] - c[1] + f[1]) * k]; };
    REGS.forEach((r, i) => { const a = aktiv(i), u = o.shut && !a ? o.shut(i) : 0; if (u === null) return; const q = P([0, 0], i), cl = (o.col || ((j, z) => (z ? mix(STONE, PIG[j % 6], .30) : mix(STONE, INK, .45))))(i, a), b = o.deep ? H(i) : 0; put('reg' + i, [q[0], q[1] - th - b + u * k, q[2]], [k, th + b, k], cl, { id: 0, fade: 1, ...(o.mat || {}) }); if (o.rim && a) { const g = r.c, s = .915, w = [g[0] * (1 - s), g[1] * (1 - s)], e = P(w, i); put('reg' + i, [e[0], e[1] - .02 * k, e[2]], [k * s, .05 * k, k * s], o.rim(i), { id: 0, fade: 1 }); } });
    return { k, P, H, top: Y, at: (id, up = 0) => { const i = LAND.regOf[id]; return P(LAND.P[id], i, up + (o.shut && !aktiv(i) ? (o.shut(i) || 0) * k : 0)); } }; };
  const centre = (ids) => [0, 1].map((n) => ids.reduce((s, i) => s + LAND.P[i][n], 0) / ids.length);

  /* ---------- a city's ground ---------- */
  const platte = (p, k, o = {}) => box(p[0], p[1], p[2], (o.w || .56) * k, (o.h || .055) * k, (o.d || o.w || .56) * k, o.c || PLOT, { arris: .012 * k, ...(o.o || {}) });
  const haus = (id, p, k, o = {}) => { const f = W.mitWahl && W.art?.haus; f ? f(id, p, k, o) : tower(ST.co(id), p[0], p[1], p[2], { r: .215 * k, floors: 3, ...o }); }, stil = (s) => (s === 'schiene' && W.mitWahl && W.art?.leitung) || s;

  /* ---------- lines. leitung(style, A, B, k, { cs colours, cost, p progress, em light per owner, w }) : A and B are the two city centres ---------- */
  const RINNE = mix(STONE, INK, .62), ends = (A, B, k, m = .33) => { const l = len(sub(B, A)), q = Math.min(.45, m * k / l); return [L3(A, B, q), L3(A, B, 1 - q)]; };
  const side = (A, B, d) => { const v = nrm(sub(B, A)), s = [-v[2] * d, 0, v[0] * d]; return [A.map((a, i) => a + s[i]), B.map((a, i) => a + s[i])]; }, lift = (p, y) => [p[0], p[1] + y, p[2]];
  const LINE = {
    schiene(A, B, k, o) { const n = Math.max(1, o.cs.length), w = .13 * k; beam(lift(A, .004 * k), lift(B, .004 * k), w * n * 1.2 + .03 * k, .012 * k, RINNE, { id: 0, fade: 1, arris: 0 }); o.cs.forEach((c, i) => { const [a, b] = side(A, B, (i - (n - 1) / 2) * w * 1.2), e = L3(a, b, o.p); if (o.p > .01) beam(lift(a, .035 * k), lift(e, .035 * k), w * .82, .06 * k, c, { em: (o.em || 0) * .9 }); }); },
    masten(A, B, k, o) { const l = len(sub(B, A)), N = Math.max(2, Math.round(l / (.46 * k))), h = .52 * k, v = nrm(sub(B, A)), s = [-v[2], 0, v[0]]; beam(lift(A, .003 * k), lift(B, .003 * k), .035 * k, .006 * k, RINNE, { id: 0, fade: 1, arris: 0 }); const n = o.cs.length, top = (i) => lift(L3(A, B, i / N), h), rise = (i) => clamp(o.p * (N + 2.2) - i); if (!n) return;
      for (let i = 0; i <= N; i++) { const u = EZ.out(rise(i)); if (u < .02) continue; const b = L3(A, B, i / N), a = (1 - u) * 1.45, f = lift([b[0] - v[0] * Math.sin(a) * h, b[1], b[2] - v[2] * Math.sin(a) * h], h * Math.cos(a)); for (const q of [-1, 1]) beam([b[0] + s[0] * q * .055 * k, b[1], b[2] + s[2] * q * .055 * k], f, .024 * k, .024 * k, METAL, MET); if (u > .7) o.cs.forEach((c, j) => { const y = f[1] - (.05 + j * .12) * k, w = (.115 + .02 * j) * k; beam([f[0] - s[0] * w, y, f[2] - s[2] * w], [f[0] + s[0] * w, y, f[2] + s[2] * w], .026 * k, .026 * k, c, { em: (o.em || 0) * .6 }); }); }
      for (let i = 0; i < N; i++) { const u = clamp(o.p * (N + 2.2) - i - 1.2); if (u < .02) continue; o.cs.forEach((c, j) => { const w = (.105 + .02 * j) * k, y = -(.05 + j * .12) * k; for (const q of [-1, 1]) { const a = top(i), b = top(i + 1); wire([a[0] + s[0] * w * q, a[1] + y, a[2] + s[2] * w * q], [b[0] + s[0] * w * q, b[1] + y, b[2] + s[2] * w * q], .05 * k, .0085 * k, c, u, { em: (o.em || 0) * 1.6 }); } }); } },
    rohr(A, B, k, o) { const n = Math.max(1, o.cs.length), l = len(sub(B, A)), N = Math.max(1, Math.round(l / (.5 * k))), h = .10 * k; for (let i = 0; i <= N; i++) { const p = L3(A, B, (i + .5) / (N + 1)); box(p[0], p[1], p[2], .10 * k, h * .75, .10 * k, mix(PLOT, INK, .18), { arris: .006 * k }); } if (!o.cs.length) return beam(lift(A, .003 * k), lift(B, .003 * k), .035 * k, .006 * k, RINNE, { id: 0, fade: 1, arris: 0 });
      o.cs.forEach((c, i) => { const [a, b] = side(lift(A, h), lift(B, h), (i - (n - 1) / 2) * .13 * k), e = L3(a, b, o.p); rod(a, e, .052 * k, c, { em: (o.em || 0) * .8 }); for (let j = 0; j <= N; j++) { const q = (j + .5) / (N + 1); if (q < o.p) rod(L3(a, b, q - .03), L3(a, b, q + .03), .064 * k, METAL, MET); } }); },
    platten(A, B, k, o) { const n = o.cost, l = len(sub(B, A)), v = nrm(sub(B, A)), s = [-v[2], 0, v[0]], w = l / n, m = Math.max(1, o.cs.length); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = o.cs.length ? part(o.p * (n + 2.5), i, 2.4) : 0, a = Math.PI * u, C = L3(A, B, (i + .5) / n), f = (j - (m - 1) / 2) * .17 * k, y = Math.sin(a) * w * .45 + .018 * k, X = [v[0] * Math.cos(a), Math.sin(a), v[2] * Math.cos(a)], Y = [-v[0] * Math.sin(a), Math.cos(a), -v[2] * Math.sin(a)], q = [C[0] + s[0] * f, C[1] + y, C[2] + s[2] * f], th = .017 * k; for (const [d, c, e] of [[0, mix(PLOT, INK, .10), 0], [-th, o.cs[j] || mix(PLOT, INK, .10), (o.em || 0) * .9]]) put('box', [q[0] + Y[0] * d, q[1] + Y[1] * d, q[2] + Y[2] * d], [w * .84, th, .155 * k], c, { frame: [X, Y, s], arris: .004 * k, em: e }); } },
    fuge(A, B, k, o) { const n = Math.max(1, o.cs.length); beam(lift(A, .006 * k), lift(B, .006 * k), (.07 + .07 * n) * k, .014 * k, mix(INK, STONE, .1), { id: 0, fade: 1, arris: 0 }); o.cs.forEach((c, i) => { const [a, b] = side(A, B, (i - (n - 1) / 2) * .08 * k), e = L3(a, b, o.p); if (o.p > .01) beam(lift(a, .013 * k), lift(e, .013 * k), .042 * k, .012 * k, mix(c, WHITE, .12), { em: .9 + (o.em || 0), arris: 0 }); }); } };
  const leitung = (style, a, b, k, o = {}) => { const [A, B] = ends(a, b, k, o.m); LINE[stil(style)](A, B, k, { cs: [], cost: 6, p: 1, ...o }); };

  /* the whole network: every free line, every built one up to a moment of the game */
  const NETZ = ST.S.players.map((p) => ({ id: p.id, l: p.links, c: p.cities }));
  const netz = (M, style, o = {}) => { const own = {}; NETZ.forEach((p) => p.l.forEach(([a, b], i) => { const u = o.p ? o.p(p.id, i, a, b) : 1; if (u > .005) (own[[a, b].sort().join()] ??= []).push([p.id, u, a, b]); })); for (const [a, b, c] of GRENZE) { const w = own[[a, b].sort().join()]; if (!w) { if (o.ohne) { const i = o.ohne.indexOf(a), j = o.ohne.indexOf(b); if (i >= 0 && j >= 0 && Math.abs(i - j) === 1) continue; } if (!o.nur) leitung(o.free || style, M.at(a), M.at(b), M.k, { cost: c }); continue; } const [i, u, s, e] = w[0]; leitung(style, M.at(s), M.at(e), M.k, { cs: w.map((q) => (o.grau?.(q[0]) ? mix(COL(ST.co(q[0])), STONE, .82) : COL(ST.co(q[0])))), cost: c, p: u, em: o.em ? o.em(i, s, e) : 0 }); } };
  /* all cities with a house for every owner */
  const orte = (M, o = {}) => { const k = M.k; for (const c of ST.DE.cities) { const a = on.has(c.reg); if (!a && o.shut === null) continue; const p = M.at(c.id); (o.platte || ((q, kk, act) => platte(q, kk, { c: act ? PLOT : mix(STONE, INK, .42) })))(p, k, a, c); const own = ST.S.owners[c.id] || []; own.forEach((id) => { const n = NETZ[id].c.indexOf(c.id), u = o.p ? o.p(id, n) : 1; if (u > .02) (o.haus || haus)(id, lift(p, .055 * k), k, { floors: 3 * u, lit: o.lit ? o.lit(id, c.id, n) : 0, ghost: o.grau?.(id) ? .7 : 0 }); }); } };
  const ort = (M, id, o = {}) => { const p = M.at(id, .02); tag('o' + id, [p[0], p[1], p[2] + (o.dz ?? .42) * M.k], ST.CITY[id].name + (o.t || ''), { cls: 'ort ' + (o.cls || ''), below: 1 }); };

  /* block figures: solid numerals cut from bars, for numbers that stand as pieces */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, ziffer = (n, x, y, z, h, c, o = {}) => { const t = String(n), w = h * .56, b = h * .19, st = w + h * .16; [...t].forEach((d, i) => { const X = x + (i - (t.length - 1) / 2) * st; for (const s of SEG[d]) { const [dx, dy, a, e] = { a: [0, h - b, w, b], g: [0, (h - b) / 2, w, b], d: [0, 0, w, b], f: [-(w - b) / 2, h / 2, b, h / 2], b: [(w - b) / 2, h / 2, b, h / 2], e: [-(w - b) / 2, 0, b, h / 2], c: [(w - b) / 2, 0, b, h / 2] }[s]; box(X + dx, y + dy, z, a, e, o.d || h * .30, c, { arris: h * .012, ...o.o }); } }); };

  Object.assign(W, { ST, EZ, part, licht, beam, rod, wire, slab, land, centre, platte, haus, leitung, netz, orte, ort, ziffer, L3, lift, sidestep: side, len, sub, nrm, cross, PIG, MID, aktiv, OPEN, GRENZE, NETZ, RINNE, LAND, REGS, RAD, TAU: 2 * Math.PI });
  return W;
};
