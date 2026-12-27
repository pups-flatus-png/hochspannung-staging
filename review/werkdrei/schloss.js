/* The Magnetic Lock of today's game (bauhaus/r15/board15.js: lockOn, fallOn, impact), as a function of time and on the new square houses:
   the seat wakes in three contours, they close in while the piece trembles, everything is still for one beat, a heavy fall, the plinth gives, the frame turns into register, the current climbs. */
export default (W) => {
  W.art2 ??= { form: 'B', zusammen: 'A', geteilt: 'D', anschluss: 'A', staedte: 'A' };
  const { part, put, box, rod, group, clamp, lerp, mix, lin, WARM, METAL, MET, INK, PLOT, KK, MARK, turm, ST, TAU, GL } = W, ME = ST.ME, me = KK(ME), GELB = lin('#F2BB00'), RH = .195, FH = .165;
  const rahmen = (p, k, w, c, em, d = .02, h = .008) => { if (em < .01 && c === GELB) return; for (const q of [-1, 1]) { box(0 + p[0], p[1], p[2] + q * w * k, (2 * w + d) * k, h * k, d * k, c, { em, arris: 0 }); box(p[0] + q * w * k, p[1], p[2], d * k, h * k, (2 * w - d) * k, c, { em, arris: 0 }); } };
  const FALL = 1.17, AUF = 1.32, feder = (s, f = 38, d = 11) => (s <= 0 ? 0 : Math.exp(-s * d) * Math.cos(s * f));
  /* t from the moment the piece comes in. draw(sx, sy) draws it standing on its own origin. o: hoch start height, hub height it hovers at, ruhig no light lines, leise fewer contours */
  const schloss = (p, k, t, draw, o = {}) => { if (t <= 0) return {}; const a = part(t, 0, .6), z = part(t, .42, .53), n = part(t, .95, .28, 'out'), f = part(t, FALL, AUF - FALL, 'in'), s = t - AUF, H = o.hub ?? .50, amp = z > 0 && z < 1 ? .014 * z * z * (1 - z) * 4 : 0, fe = feder(s), y = (lerp(H + .75, H, a) + .025 * part(t, .95, .12, 'out')) * (1 - f), I = s < 0 ? z * (1 + 1.1 * (n > 0 ? 1 - n : 0)) : 1.9 * (1 - part(s, 0, .4, 'lin')) ** 2, w = o.w || RH;
    for (let j = 0; j < (o.leise ? 1 : 3); j++) { const e = lerp(1.42 + j * .22, 1, part(t, .42 + j * .05, .5)); rahmen([p[0], p[1] + .002, p[2]], k, (w + .035 - j * .05) * e, GELB, I * (1 - j * .22), .014); }
    if (!o.ruhig && s < 0 && a > .3) for (const x of [-1, 1]) for (const q of [-1, 1]) for (let j = 0; j < 5; j++) { const u = (j + (t * 2.2) % 1) / 5, yy = y * k * (1 - u); rod([p[0] + x * w * k, p[1] + yy, p[2] + q * w * k], [p[0] + x * w * k, p[1] + yy + .035 * k * a, p[2] + q * w * k], .0045 * k, GELB, { em: 1.3 * z, arris: 0 }); }
    const dip = -.016 * k * fe * (s > 0 ? 1 : 0), sy = 1 - .09 * fe, sx = 1 + .04 * fe; group({ x: p[0] + ((1 - a) * .55 + Math.sin(t * 52) * amp) * k, y: p[1] + y * k + dip, z: p[2] + ((1 - a) * .3 + Math.cos(t * 61) * amp) * k, rx: (1 - part(t, .1, .7)) * -.16, ry: (1 - a) * .5 }, () => { if (s < 0) box(0, -.006 * k, 0, 1.7 * w * k, .006 * k, 1.7 * w * k, WARM, { em: 1.1 * z, arris: 0 }); draw(sx, sy, s); });
    if (s > 0 && !o.leise) { const e = part(s, 0, .7, 'out'); if (e < 1) rahmen([p[0], p[1] - W.PH * k + .004, p[2]], k, .29 + .16 * e, WARM, .9 * (1 - e) ** 1.6, .012 * (1 - e) + .002, .004); } return { s, fe, dip, I }; };
  /* the metal frame round the plinth turns 45 degrees into register once the house stands */
  const register = (p, k, s, r = .30) => { if (s < .22) return; const u = (1 - part(s, .22, .34, 'out')); group({ x: p[0], y: p[1] - W.PH * k + .003, z: p[2], ry: TAU / 8 * u }, () => { for (const q of [-1, 1]) { box(0, 0, q * r * k * (1 + .3 * u), 2 * r * k, .012 * k, .014 * k, METAL, { ...MET, arris: 0 }); box(q * r * k * (1 + .3 * u), 0, 0, .014 * k, .012 * k, 2 * r * k, METAL, { ...MET, arris: 0 }); } }); };
  const haus3 = (k, o = {}) => (sx, sy) => turm(o.id ?? ME, [0, 0, 0], k, { r: RH * sx, fh: FH * sy, floors: 3, fein: 1, hot: 1.7, lit: o.lit || 0 });
  /* one storey: the first is square, the ones above have the company's shape */
  const etage = (j, k, em = 0, id = ME) => { const g = FH * .36 * k, h = FH * .64 * k, c = KK(id), m = j ? MARK(id) : null, r = j ? RH * .98 * k : RH * k; if (m) { put(m, [0, 0, 0], [r * .92, g, r * .92], GL, { id: 3, em, arris: 0 }); put(m, [0, g, 0], [r, h, r], c, { arris: .007 }); } else { box(0, 0, 0, 2 * r * .93, g, 2 * r * .93, GL, { id: 3, em, arris: 0 }); box(0, g, 0, 2 * r, h, 2 * r, c, { arris: .007 }); } };
  /* the room steps back round the site */
  const dimmen = (L, f) => { if (f < .01) return; for (const q of ['sunC', 'sky', 'hor', 'winC']) L[q] = L[q].map((v) => v * (1 - .42 * f)); L.vig += .14 * f; };
  Object.assign(W, { schloss, register, haus3, etage, dimmen, rahmen3: rahmen, feder, AUF, RH, FH, GELB3: GELB });
  return {};
};
