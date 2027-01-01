/* The names of the regions lie engraved in the land itself (regionname/B): each where its own land is widest and no city, house or route lies. */
/* copy for round 17: always in German, only Germany is played in these films */
const NAMEN = { N: ['Nord'], O: ['Ost'], W: ['West'], M: ['Mitte'], SW: ['Südwest'], SO: ['Südost'] };
export function gravur(W, st, id) {
  const { box } = st.L, cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2, mz = W.N9.PL9.mz, P = st.C.map((_, i) => st.pt(i)), kp = st.kp, L = [];
  const E = st.L.E.filter(([a, b]) => st.akt(a) && st.akt(b)).flatMap(([a, b]) => Array.from({ length: 15 }, (_, i) => [0, 2].map((q) => P[a][q] + (P[b][q] - P[a][q]) * (i + .5) / 15)));
  const alle = st.L.R.flatMap((q) => q.l.map((l) => l.map((p) => [(p[0] - cx) * st.k, (p[1] - cz) * st.k + mz])));
  const innen = (V, x, z) => { let d = false; for (const v of V) for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > z) !== (v[j][1] > z) && x < (v[j][0] - v[i][0]) * (z - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) d = !d; return d; };
  for (const r of new Set(st.reg)) { const V = st.L.R.filter((_, i) => st.reg[i] === r).flatMap((q) => q.l.map((l) => l.map((p) => [(p[0] - cx) * st.k, (p[1] - cz) * st.k + mz]))), f = (i) => V.flat().reduce((a, p) => [Math.min(a[0], p[i]), Math.max(a[1], p[i])], [99, -99]), [x0, x1] = f(0), [z0, z1] = f(1), T = (NAMEN[r] || []), n = st.aktiv(r) && st.nah; let best = null;
    /* on its own land; where that is too narrow or full of cities and routes, in the floor of the sea right beside it */ let land = null;
    for (const see of [0, 1]) { if (see && best && best.aus <= 1 && best.v < 9) break; if (see) { land = best; best = null; } for (const h of [.33, .29, .25, .22]) { const b = Math.max(...T.map((t) => W.breit(t))) * h / 2, t = (T.length - 1) * .66 * h + h / 2; for (let x = x0 - 2 * see; x <= x1 + 2 * see; x += .17) for (let z = z0 - see; z <= z1 + see; z += .17) { let v = (.33 - h) * 26, aus = 0; if (Math.abs(z - mz) + t > 5.9) continue; if (Math.abs(x) + b > st.hw - .25 || (n && Math.abs(x - n.x) * n.k + b * n.k > st.hw - .25) || (n && (Math.abs(z - n.z) + t) * n.k > 5.8)) continue;
        for (const [i, p] of P.entries()) { /* out of play a city is only a small stone */ const g = kp * (st.akt(i) ? 1 : .45), dx = Math.abs(p[0] - x) - b - .42 * g, dz = z > p[2] ? z - p[2] - t - .46 * g : p[2] - z - t - .66 * g; if (dx < 0 && dz < 0) v += 8 + 30 * Math.min(-dx, -dz); } for (const [q, a] of L) { const dx = Math.abs(q.x - x) - b - a[0], dz = Math.abs(q.z - z) - t - a[1]; if (dx < .32 && dz < .1) v += 40; }
        if (best && v >= best.v) continue; for (const e of E) if (Math.abs(e[0] - x) < b + .05 && Math.abs(e[1] - z) < t + .05) v += .9; if (best && v >= best.v) continue; for (let i = 0; i < 13; i++) for (const e of [-1, 0, 1]) if (see ? innen(alle, x + (b + .08) * (i / 6 - 1), z + e * t + (e > 0 ? .34 : e * .08)) : !innen(V, x + b * (i / 6 - 1), z + e * t)) { aus++; v += see ? 5 : 2.6; } v += (see ? 1.6 : 1) * 2.5 * Math.max(0, Math.min(...P.map((p, i) => (st.C[i][1] === r ? Math.hypot(p[0] - x, p[2] - z) : 99))) - 1.1); if (!best || v < best.v) best = { r, T, x, z, h, v, b, t, see, aus }; } } }
    if (land && (!best || land.v <= best.v + 4)) best = land;
    if (best) L.push([best, [best.b, best.t]]); }
  return L.map(([q]) => q);
}
export const graviere = (W, q, y) => q.T.forEach((t, i) => W.word(t, q.x, y, q.z + (i - (q.T.length - 1) / 2) * 1.32 * q.h, q.h, q.see ? { white: 1, leise: .72 } : { leise: 1 }));
