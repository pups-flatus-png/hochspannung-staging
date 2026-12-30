/* What the board is made of (DEC-313, DEC-315): honed slate in a black case with a brass line, one pale stone for the land that lies on it, brass settings for the cities and round every part, felt under everything, a bright morning.
   Only draws; spiel.js and aufbau.js say when. */
export function createStein(W) {
  const { box, cyl, slab, licht, lin, mix, lerp, INK, MET, STONE, PLOT } = W, SM = (o) => ({ ...MET, ...o });
  const GRUND = lin('#434D55'), MESS = lin('#C89A4A'), LAND = lin('#D3D0C8'), RUHT = mix(LAND, GRUND, .52), FILZ = lin('#3D4F48'), LACK = lin('#17191A'), SCHIEFER = { id: -1 }, FELDER = ['sun', 'sunC', 'sky', 'hor', 'winC', 'table', 'bg'];
  /* the sun stands low and warm but the picture stays bright; n 0…1 is the evening while power runs. Felt catches the light round the board */
  const stimmung = (L, n = 0) => { licht(L, 'karte', 'morgen', .44); L.exp = 1.05; for (const [q, k] of [['sky', 1.50], ['hor', 1.30]]) L[q] = L[q].map((v) => v * k); L.table = [...FILZ]; L.bg = [...FILZ]; if (n > .001) { const T = Object.fromEntries(FELDER.map((q) => [q, L[q]])), e = L.exp; licht(L, 'blau'); L.table = FILZ.map((v) => v * .8); L.bg = L.table; for (const q of FELDER) L[q] = T[q].map((v, i) => lerp(v, L[q][i], n)); L.exp = lerp(e, L.exp, n); } L.sunSize = .11; /* bright ivory must not spill over the lettering */ L.bloom = .10; slab(0, 0, 160, 160, -.5, mix(FILZ, INK, .10), { h: .2, arris: 0, id: 1, fade: 0 }); };
  /* the case: four black bars, each runs past the next like the vanes of a wheel; a brass line lies where they meet the slate, a pin holds every joint */
  const kasten = (X = 10.5, Z = 8.55, cz = .05) => { const b = .26, h = .66, y = -.52, o = y + h, lack = { arris: .035, id: 4 }; for (const e of [-1, 1]) {
    box(e * b / 2, y, cz - e * (Z + b / 2), 2 * X + b, h, b, LACK, lack); box(e * (X + b / 2), y, cz + e * b / 2, b, h, 2 * Z + b, LACK, lack);
    box(0, y, cz - e * (Z + .012), 2 * X, h + .006, .030, MESS, SM({ arris: 0 })); box(e * (X + .012), y, cz, .030, h + .006, 2 * Z, MESS, SM({ arris: 0 }));
    for (const g of [-1, 1]) cyl(e * (X + b / 2), o - .004, cz + g * (Z + b / 2), .062, .012, MESS, SM({ arris: .004 })); } };
  /* every part of the board sits in a narrow brass frame */
  const rand = (x, z, w, d) => { for (const e of [-1, 1]) { box(x + e * (w / 2 + .045), .02, z, .07, .20, d + .16, MESS, SM({ arris: .012 })); box(x, .02, z + e * (d / 2 + .045), w, .20, .07, MESS, SM({ arris: .012 })); } };
  /* a free city: a brass ring that waits for a house. h 0…1 lifts it when you can pay for it, in your colour */
  const fassung = (q, kp, h, farbe) => { const y = (W.PH + .15 * h) * kp; cyl(q[0], q[1], q[2], .40 * kp, y - .012 * kp, h > .02 ? mix(INK, farbe, h) : mix(STONE, INK, .55), { arris: .008 }); cyl(q[0], q[1], q[2], .365 * kp, y + .014 * kp, MESS, SM({ arris: .010 * kp })); cyl(q[0], q[1], q[2], .295 * kp, y + .021 * kp, PLOT, { arris: 0 }); };
  /* money always looks the same: white on a black plate (geldbild/B) */
  const geld = (v, x, y, z, h) => { box(x, y, z, h * .74 * (String(v).length + 1) + .10, .016, h * 1.35, INK, { arris: 0 }); W.num(v, x, y + .02, z + .01, h, { e: 1, white: 1 }); };
  /* a frame of light in brass: here you act (handelort/B). It stands still, so the picture can rest */
  const licht5 = (x, z, w, d, e) => { if (e < .02) return; const c = W.lin('#F0A51E'), b = .12; for (const a of [-1, 1]) { box(x + a * w / 2, .02, z, b, .13, d + b, c, { arris: .01, em: .7 * e }); box(x, .02, z + a * d / 2, w + b, .13, b, c, { arris: .01, em: .7 * e }); } };
  /* a place that waits for something: sunk into the stone */
  const platz = (x, y, z, w, d, u = 1) => { box(x, y, z, w * u, .004, d * u, mix(W.IVORY, INK, .75), { arris: 0 }); box(x, y + .0015, z + .012, (w - .05) * u, .005, (d - .05) * u, mix(W.IVORY, INK, .30), { arris: 0 }); };
  /* the tray on either side of your console: a brass frame, in it a stone. On the left it carries the sentence and dips when the words change (satzort, DEC-317) */
  const tablett = (x, z, u = 0, w = 4.60) => { box(x, .004, z, w + .16, .018, 1.90, mix(GRUND, INK, .62), { arris: 0 }); rand(x, z, w + .04, 1.70); box(x, .02 - .05 * u, z, w, .12, 1.66, W.IVORY, { arris: .03 }); };
  return { tablett, geld, licht5, platz, GRUND, MESS, LAND, RUHT, FILZ, LACK, SCHIEFER, stimmung, kasten, rand, fassung };
}

/* The card of a power plant: number, the fuel it burns as chips in the colour of that fuel, the cities it lights as houses. Everything keeps inside the card, however much it is.
   It replaces the drawing of round 2, whose grey chips ran into the number and whose houses ran over the edge (plant 38) */
export const karteWerk = (W) => { const { group, box, plant, turm, mix, clamp, INK, PLOT, FC, KK, ST } = W, ME = ST.ME;
  return (n, o = {}) => { const s = o.s ?? 1; group({ x: o.x || 0, y: o.y || 0, z: o.z || 0, ry: o.ry || 0, rx: o.rx || 0 }, () => { plant(n, { x: 0, y: 0, z: 0, s, lit: o.lit || 0, fuel: o.fuel || [], rise: o.rise, spin: o.spin, cell: o.cell, wells: 0 }); if ((o.rise ?? 1) <= .8) return;
    group({ k: s }, () => { const m = ST.need(n), T = ST.PL[n].type === 'flux' ? ['coal', 'oil', 'garbage', 'uranium'] : ST.takes(n), c = ST.PL[n].cities, a = m > 4 ? .105 : .135, d = a + .025;
      if (!o.fuel?.length) for (let i = 0; i < m; i++) { /* beside a number of two digits they stand in two rows */ const eine = m < 2 || (m < 3 && n < 10), q = Math.ceil(m / 2), v = eine ? 0 : Math.floor(i / q), r = eine ? m : v ? m - q : q, x = .465 - a / 2 - (r - 1 - (eine ? i : i - v * q)) * d, z = .36 + (eine ? 0 : (v - .5) * d); T.forEach((t, j) => box(x + ((j + .5) / T.length - .5) * a, .10, z, a / T.length, .028, a, FC[t], { arris: 0 })); }
      box(0, 0, .74, 1.02, .07, .27, mix(PLOT, INK, .10), { arris: .008 }); const e = Math.min(.155, .94 / Math.max(1, c)); for (let i = 0; i < c; i++) turm(ME, [-.47 + e * (i + .5), .07, .74], Math.min(.33, e * 2.1), { floors: 2.4, lit: clamp((o.lit || 0) - i), form: 'C' }); }); }); }; };
