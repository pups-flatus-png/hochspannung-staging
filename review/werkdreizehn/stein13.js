/* What the board is made of (DEC-313): honed slate in a black case with a brass line, the sea in steps, brass settings for the cities, felt under everything, morning sun.
   Only draws; spiel.js and aufbau.js say when. */
export function createStein(W, mess = "#C89A4A") {
  const { box, cyl, slab, licht, lin, mix, clamp, lerp, INK, IVORY, METAL, MET, STONE, PLOT } = W, { landM } = W.V7, SM = (o) => ({ ...MET, ...o }), PL9 = W.N9.PL9;
  const GRUND = lin('#434D55'), MESS = lin(mess), TIEFE = lin('#5E7F8A'), MEER = lin('#A9B9B8'), FILZ = lin('#3D4F48'), LACK = lin('#17191A'), SCHIEFER = { id: -1 }, FELDER = ['sun', 'sunC', 'sky', 'hor', 'winC', 'table', 'bg'];
  /* the sun stands low and warm but the picture stays bright; n 0…1 is the evening while power runs. Felt catches the light round the board */
  const stimmung = (L, n = 0) => { licht(L, 'karte', 'morgen', .44); L.exp = .98; L.sky = L.sky.map((v) => v * 1.18); L.table = [...FILZ]; L.bg = [...FILZ]; if (n > .001) { const T = Object.fromEntries(FELDER.map((q) => [q, L[q]])), e = L.exp; licht(L, 'blau'); L.table = FILZ.map((v) => v * .8); L.bg = L.table; for (const q of FELDER) L[q] = T[q].map((v, i) => lerp(v, L[q][i], n)); L.exp = lerp(e, L.exp, n); } L.sunSize = .11; slab(0, 0, 160, 160, -.5, mix(FILZ, INK, .10), { h: .2, arris: 0, id: 1, fade: 0 }); };
  /* the case: four black bars, each runs past the next like the vanes of a wheel; a brass line lies where they meet the slate, a pin holds every joint */
  const kasten = (X = 10.5, Z = 8.55, cz = .05) => { const b = .26, h = .66, y = -.52, o = y + h, lack = { arris: .035, id: 4 }; for (const e of [-1, 1]) {
    box(e * b / 2, y, cz - e * (Z + b / 2), 2 * X + b, h, b, LACK, lack); box(e * (X + b / 2), y, cz + e * b / 2, b, h, 2 * Z + b, LACK, lack);
    box(0, y, cz - e * (Z + .012), 2 * X, h + .006, .030, MESS, SM({ arris: 0 })); box(e * (X + .012), y, cz, .030, h + .006, 2 * Z, MESS, SM({ arris: 0 }));
    for (const g of [-1, 1]) cyl(e * (X + b / 2), o - .004, cz + g * (Z + b / 2), .062, .012, MESS, SM({ arris: .004 })); } };
  /* the sea floor falls away from the coast in steps, u 0…1 how far they have spread. The hollow of the board cuts them off */
  const stufen = (st, u) => { if (u < .02) return; for (let i = 3; i > 0; i--) { const v = clamp(u * 3 - (3 - i)); if (v > .01) landM(st.id, 0, .03 + (3 - i) * .012, PL9.mz, st.D * (1 + .062 * i * v), { breit: st.breit, h: .016, H: () => 1, col: () => mix(TIEFE, MEER, 1 - i * .27) }); } };
  /* a free city: a brass ring that waits for a house. h 0…1 lifts it when you can pay for it, in your colour */
  const fassung = (q, kp, h, farbe) => { const y = (W.PH + .15 * h) * kp; cyl(q[0], q[1], q[2], .40 * kp, y - .012 * kp, h > .02 ? mix(INK, farbe, h) : mix(STONE, INK, .55), { arris: .008 }); cyl(q[0], q[1], q[2], .365 * kp, y + .014 * kp, MESS, SM({ arris: .010 * kp })); cyl(q[0], q[1], q[2], .295 * kp, y + .021 * kp, PLOT, { arris: 0 }); };
  return { GRUND, MESS, MEER, TIEFE, FILZ, LACK, SCHIEFER, stimmung, kasten, stufen, fassung };
}
