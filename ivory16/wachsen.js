/* Parts grow out of the floor (DEC-328). One list of places says where the floor opens, when, for how long and how deep the part under it waits: [x, z, width, depth, start, duration, deep].
   Every piece that is drawn over a place travels with it, whatever it is made of; the floor itself, the case and the land keep still.
   ?wandel=B|C|D and ?richten=2|3|4 show the other ideas of Werk-Atelier 19; without them the game plays the first. */
export function createWachsen(W, tisch) {
  const { box, clamp, lerp, mix, INK, IVORY } = W, St = W.ST12, EZ = W.EZ.io, SM = { ...W.MET, arris: 0 }, q = new URLSearchParams(location.search);
  /* a stone slab on a screw jack: starts slowly, moves evenly, sets itself down without swinging */
  const gang = (k) => { k = clamp(k); return k * k * (3 - 2 * k) * .35 + EZ(k) * .65; };
  const finde = (L, x, z) => { let b = null, d = 1e9; for (const o of L) { const e = Math.max(Math.abs(x - o[0]) - o[2] / 2, 0) + Math.max(Math.abs(z - o[1]) - o[3] / 2, 0) + 1e-3 * Math.hypot(x - o[0], z - o[1]); if (e < d) { d = e; b = o; } } return b; };
  /* the plan: a fine brass line runs round every place from the middle of its sides; u 0…1 drawn */
  const linie = ([x, z, b, d], u, v = 0) => { if (u <= .01 || v >= .99) return; const e = EZ(clamp(u)), w = .045 * (1 - v); for (const s of [-1, 1]) { box(x, .004, z + s * (d / 2 + .05), (b + .14) * e, .018, w, St.MESS, SM); box(x + s * (b / 2 + .05), .004, z, w, .018, (d + .14) * e, St.MESS, SM); } };
  return { gang, finde, linie, wandel: q.get('wandel') || 'A', richten: q.get('richten') || '1',
    /* fn draws the parts; tief(place) → how far below its rest (may be negative: above it) */
    mit: (L, tief, fn, frei) => { const M = new Map(L.map((o) => [o, tief(o)])); W.heben = (p) => (frei?.(p) ? 0 : -M.get(finde(L, p[0], p[2]))); try { fn(); } finally { W.heben = null; } } };
}
