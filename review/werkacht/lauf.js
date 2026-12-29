/* Round 8, taking back (DEC-276) and what still had no design: where the one sentence stands, where the menu is, a plant up close, the board at rest, the very first game, two players. */
export default (W) => {
  const { ST, UI, V4, V5, V7, V9, S6, S7, S8, part, clamp, lerp, mix, INK, IVORY, PLOT, METAL, MET, KK, WARM, LAND, lift, PH, EIN, TAU, group, box, cyl, rod, beam, num, word, fuel, werk, turm, trasse, flug, feder, licht, dimmen, slab } = W, { auf, C, teil, STOFF } = UI, { SC, tisch, hausF } = V5, { landM, weg, mix3, schi, ROT, GELB, TIEF } = V7, { AN, N } = V9, { tasten, griff, druck1, fin3, finger6, grund6, REIHE0 } = S6, { taste7, HELL, GRAU, KF, zeichenG } = S7, { fz, wort, PL8, ST8, BR8, brett8, sitz8, ich8, satz8, fuss8, GANZ8, reihe8, kann, STP, WO8 } = S8, { ME, SNAP } = ST, me = KK(ME), P = SNAP.power, Q = {}, L3 = W.L3, k8 = PL8.km;
  const [VON, NACH] = ST.chain.ids, PR = 10 + ST.chain.cost[0];
  /* a second town reached from the first, so that there is something to take back twice */
  const W2 = ST.DE.edges.filter(([a, b]) => (a === NACH || b === NACH || a === VON || b === VON) && AN.includes(a) && AN.includes(b)).map(([a, b, w]) => (a === NACH || a === VON ? [a, b, w] : [b, a, w])).filter(([, b]) => !P.players[ME].cities.includes(b) && b !== NACH && !(P.owners[b] || []).length).sort((a, b) => a[2] - b[2])[0], PR2 = 10 + W2[2], LEER = { ohneort: [NACH, W2[1]] };
  /* the board with the two new houses. a, b 0…1 are the houses standing, h how high they float */
  const zug = (a, b, o = {}) => { const M = brett8({ ph: 2, karte: LEER, pult: { geld: Math.round(47 - PR * a - PR2 * b), staedte: 6 + Math.round(a) + Math.round(b) }, ...o.brett }); [[VON, NACH, a, o.ha || 0], [W2[0], W2[1], b, o.hb || 0]].forEach(([v, n, u, h]) => { const p = lift(M.at(n), PH * k8); box(p[0], p[1] - PH * k8, p[2], 2 * EIN * k8, PH * k8, 2 * EIN * k8, PLOT, { arris: .01 }); trasse(M.at(v), M.at(n), k8, u > .01 ? { cs: [me], p: u, ghost: o.ghost } : {}); if (u > .01) turm(ME, [p[0], p[1] + h, p[2]], k8, { floors: 3, lit: .6 * u, ghost: o.ghost }); }); return M; };
  const pfeil = (x, y, z, s, c = INK) => { beam([x - .34 * s, y, z], [x + .30 * s, y, z], .10 * s, .006, c, { arris: 0 }); beam([x - .36 * s, y, z], [x - .10 * s, y, z - .24 * s], .10 * s, .007, c, { arris: 0 }); beam([x - .36 * s, y, z], [x - .10 * s, y, z + .24 * s], .10 * s, .007, c, { arris: 0 }); }, ztaste = (x, z, w, d, u, y = .02) => { taste7(x, y, z, w, d, u, {}); pfeil(x, y + .234 - .13 * u, z, Math.min(w, d) * 1.0); };

  /* ================= 1 where the key for taking back is ================= */
  const RO = (cam, fn, p) => BR8(5.4, cam, (t) => { const u = part(t, 2.3, .8, 'io'); fn(druck1(t, 2.2), t, (o) => zug(1, 1 - u, { hb: .9 * u, ...o })); fin3(t, 2.2, p); satz8(t < 2.4 ? `${N(W2[1])} gebaut` : 'Zurückgenommen', { css: 'left:14px;top:752px;height:auto;padding:9px 14px;font-size:19px' }); });
  Q.rueckort = {
    /* right beside the main key, where the thumb already is */
    A: RO(ST8.alles, (d, t, z) => { z(); ztaste(6.1, PL8.pult, 1.35, 1.35, d); }, [6.1, .4, PL8.pult]),
    /* large and alone in the free place under the market: never by mistake, always in sight */
    B: RO(ST8.alles, (d, t, z) => { z(); box(PL8.x, .02, 5.15, 4.9, .05, 1.35, mix(IVORY, INK, .06), { arris: .015 }); taste7(PL8.x, .07, 5.15, 4.5, .98, d, {}); pfeil(PL8.x - 1.4, .304 - .13 * d, 5.15, 1.1); word('Zurück', PL8.x + .45, .304 - .13 * d, 5.16, .40); }, [PL8.x, .5, 5.15]),
    /* in the ledge at the very top, next to the rules, on every screen in the same place */
    C: RO(ST8.alles, (d, t, z) => { z(); ztaste(7.55, PL8.zL, 1.1, .56, d, .20); }, [7.55, .6, PL8.zL]) };

  /* ================= 2 what the key looks like ================= */
  const RF = (fn) => BR8(5.0, { box: [1.8, 10.6, .8, 4.2, 8.4], pitch: .78, r: GANZ8 }, (t) => { const u = part(t, 2.0, .7, 'io'); zug(1, 1 - u, { hb: .9 * u }); fn(t, druck1(t, 1.9), u); });
  Q.rueckform = {
    /* like the other keys, only smaller and flat, with an arrow */
    A: RF((t, d) => { ztaste(6.2, PL8.pult, 1.5, 1.4, d); fin3(t, 1.9, [6.2, .4, PL8.pult]); }),
    /* a steel slide you pull to the left; it runs back by itself */
    B: RF((t, d, u) => { const x = lerp(6.9, 5.75, part(t, 1.5, .4, 'io') - part(t, 2.2, .4, 'back')); box(6.3, .02, PL8.pult, 2.2, .10, 1.0, IVORY, { arris: .025 }); fz(6.3, .121, PL8.pult, 1.9, .26, INK); box(x, .12, PL8.pult, .62, .22, .74, METAL, { ...MET, arris: .03 }); pfeil(x, .344, PL8.pult, .5); finger6(...auf([x, .4, PL8.pult]), part(t, 1.0, .3) * (1 - part(t, 2.2, .3)), t > 1.4); }),
    /* a wheel on the edge of the board: one click back is one step back */
    C: RF((t, d, u) => { const a = -TAU / 8 * u; cyl(6.3, .02, PL8.pult, .92, .08, mix(IVORY, INK, .5), { arris: .015 }); group({ x: 6.3, y: .10, z: PL8.pult, ry: a }, () => { cyl(0, 0, 0, .82, .20, METAL, { ...MET, arris: .03 }); for (let i = 0; i < 16; i++) group({ ry: i * TAU / 16 }, () => box(0, .20, .68, .05, .012, .20, INK, { arris: 0 })); box(0, .20, -.42, .12, .02, .40, ROT, { arris: .003 }); }); finger6(...auf([6.3 + .6 * Math.sin(-a), .4, PL8.pult - .5]), part(t, 1.2, .3) * (1 - part(t, 2.7, .3)), t > 1.8); }) };

  /* ================= 3 what you see when it goes back ================= */
  const FC = { box: [-5.4, 5.6, .6, .2, 8.2], pitch: .92, r: GANZ8 }, RI = (fn) => BR8(5.4, FC, (t) => { fn(t); const d = druck1(t, 1.6); ztaste(6.0, PL8.pult, 1.2, 1.2, d); fin3(t, 1.6, [6.0, .4, PL8.pult]); });
  Q.rueckfilm = {
    /* the same film backwards, only faster: house up, line in, money back */
    A: RI((t) => { const h = part(t, 1.7, .5, 'out'), l = part(t, 2.0, .7, 'io'); zug(1, 1 - l, { hb: 1.6 * h }); }),
    /* it goes pale and is gone. No movement you have to watch */
    B: RI((t) => { const g = part(t, 1.7, .5), M = zug(1, 0); if (g < .98) { const p = lift(M.at(W2[1]), PH * k8); trasse(M.at(W2[0]), M.at(W2[1]), k8, { cs: [me], ghost: .9 * g + .02 }); turm(ME, p, k8, { floors: 3, ghost: .9 * g + .02 }); } }),
    /* the house flies back to the place it came from, on your mat, and the figures count up as it lands */
    C: RI((t) => { const u = part(t, 1.7, 1.1), M = zug(1, 0, { brett: { pult: { geld: Math.round(47 - PR - PR2 * (1 - part(t, 2.7, .3))), staedte: t > 2.7 ? 7 : 8 } } }), p = lift(M.at(W2[1]), PH * k8); if (u < 1) { trasse(M.at(W2[0]), M.at(W2[1]), k8, { cs: [me], p: Math.max(.02, 1 - part(t, 1.7, .5)) }); turm(ME, flug(p, [1.44 * PL8.kp, .3, PL8.pult + .4], u, 1.4), k8 * lerp(1, .7, u), { floors: 3, lit: .6 * (1 - u) }); } }) };

  /* ================= 4 how far back ================= */
  const SCH = ['Runde 6', `${STOFF.coal} gekauft`, `${N(NACH)} gebaut`, `${N(W2[1])} gebaut`], RW = { box: [-6.2, 10.4, .6, -1.4, 8.6], pitch: .98, r: GANZ8 };
  Q.rueckweit = {
    /* one press, one step. The pips beside the key say how many are still left */
    A: tasten(6.0, RW, (t) => ({ s: { n: t < 1.6 ? 3 : t < 3.0 ? 2 : t < 4.4 ? 1 : 0 }, u: { z: druck1(t, 1.6) + druck1(t, 3.0) + druck1(t, 4.4) } }), () => [['z', [6.4, .4, PL8.pult], .9]], (k, s) => ({ n: Math.max(0, s.n - 1) }), (t, L, s, u, hand) => { grund6(L); zug(s.n > 1 ? 1 : 0, s.n > 2 ? 1 : 0); ztaste(6.4, PL8.pult, 1.5, 1.3, u.z || 0); for (let i = 0; i < 3; i++) box(5.9 + i * .5, .02, PL8.pult + .92, .34, .10, .16, i < s.n ? ROT : mix(IVORY, INK, .2), { arris: .008 }); fuss8(s.n ? `Bis: ${SCH[s.n]}` : 'Anfang deines Zuges'); if (!hand) [1.6, 3.0, 4.4].forEach((a) => fin3(t, a, [6.4, .4, PL8.pult])); }, { text: 'Jetzt du: Schritt zurück', anfang: () => ({ n: 3 }) }),
    /* a line with every step of your turn. Slide along it to any point, also forward again */
    B: griff(BR8(6.2, RW, (t) => { const v = 3 - 3 * part(t, 1.2, 2.2, 'io') + 2 * part(t, 4.2, .9, 'io'); zug(clamp(v - 1), clamp(v - 2)); const Z = 5.2, X = (i) => 6.0 + i * 1.3; box(7.95, .02, Z, 4.95, .12, 1.1, IVORY, { arris: .025 }); box(7.95, .14, Z, 3.95, .012, .08, INK, { arris: 0 }); for (let i = 0; i < 4; i++) cyl(X(i), .14, Z, .13, .03, i <= v + .1 ? ROT : mix(IVORY, INK, .35), { arris: .005 }); box(X(v), .15, Z, .34, .24, .66, METAL, { ...MET, arris: .025 }); finger6(...auf([X(v), .5, Z]), part(t, .8, .3) * (1 - part(t, 5.2, .3)), t > 1.1); fuss8(`Bis: ${SCH[Math.round(v)]}`); }), { a: 1.2, b: 3.4, weg: [-190, 0], text: 'Jetzt du: Schieber ziehen' }),
    /* short press is one step, holding brings back the whole turn */
    C: BR8(6.0, RW, (t) => { const a = part(t, 1.6, .4), h = part(t, 3.0, .9, 'lin'), b = part(t, 3.9, .5); zug(1 - b, 1 - a); const d = druck1(t, 1.5) + part(t, 2.9, .1) * (1 - part(t, 4.0, .2)); ztaste(6.4, PL8.pult, 1.5, 1.3, d); if (h > 0 && h < 1) box(6.4 - .75 + .75 * h, .02, PL8.pult + .92, 1.5 * h, .10, .16, ROT, { arris: .008, em: .3 }); finger6(...auf([6.4, .4, PL8.pult]), part(t, 1.1, .3) * (1 - part(t, 1.8, .3)) + part(t, 2.6, .3) * (1 - part(t, 4.1, .3)), (t > 1.45 && t < 1.75) || t > 2.9); fuss8(t < 2.8 ? 'Kurz drücken: ein Schritt' : b < 1 ? 'Halten: ganzer Zug' : 'Anfang deines Zuges'); }) };

  /* ================= 5 when a rival has already moved ================= */
  const RI2 = P.players[2], rz = ST.DE.edges.filter(([a, b]) => (RI2.cities.includes(a) || RI2.cities.includes(b)) && AN.includes(a) && AN.includes(b)).map(([a, b, w]) => (RI2.cities.includes(a) ? [a, b, w] : [b, a, w])).filter(([, b]) => !(P.owners[b] || []).length && b !== W2[1] && b !== NACH)[0];
  const RV = (fn) => BR8(6.4, ST8.alles, (t) => { const f = fn(t); f.key && f.key(); }), doppel = (b, r, o = {}) => { const M = zug(1, b, { hb: .9 * (1 - b), brett: { karte: { ohneort: [...LEER.ohneort, rz[1]] }, ...o } }), p = lift(M.at(rz[1]), PH * k8); box(p[0], p[1] - PH * k8, p[2], 2 * EIN * k8, PH * k8, 2 * EIN * k8, PLOT, { arris: .01 }); if (r > .01) { trasse(M.at(rz[0]), M.at(rz[1]), k8, { cs: [KK(2)], p: r }); turm(2, [p[0], p[1] + 1.1 * (1 - r), p[2]], k8, { floors: 3, lit: .4 * r }); } return M; }, zl = (s) => satz8(s, { css: 'left:14px;top:730px;height:auto;padding:9px 12px;font-size:19px;white-space:normal;line-height:1.25' });
  Q.rueckrival = {
    /* both go back, his move first, then yours. Against the computer nobody minds */
    A: RV((t) => { const r = part(t, .6, .6) - part(t, 2.5, .6), b = 1 - part(t, 3.2, .7); doppel(b, r); ztaste(6.1, PL8.pult, 1.35, 1.35, druck1(t, 2.3)); fin3(t, 2.3, [6.1, .4, PL8.pult]); zl(t < 2.4 ? 'Blau hat schon gebaut' : t < 3.2 ? 'Erst Blau zurück' : 'Dann dein Haus'); return {}; }),
    /* nobody moves on until you have let go of your turn: a key with a red joint closes it */
    B: RV((t) => { const r = part(t, 3.4, .6), d = druck1(t, 2.6); doppel(1, r, { pult: { geld: 47 - PR - PR2, staedte: 8, wort: 'Weiter', taste: d } }); if (t < 2.7) ztaste(6.1, PL8.pult, 1.35, 1.35, 0); fin3(t, 2.6, [3.5, .5, PL8.pult]); zl(t < 2.7 ? 'Noch kannst du zurück' : t < 3.4 ? 'Zug fertig' : 'Jetzt baut Blau'); return {}; }),
    /* among people the others are asked: their mats light up when they agree */
    C: RV((t) => { const q = part(t, 1.6, .3), ja = (id) => part(t, 2.1 + [0, 0, .35, 1.05, .7][id], .3), b = 1 - part(t, 4.0, .8), Z = reihe8(REIHE0); doppel(b, (1 - part(t, 3.7, .5)) * part(t, .3, .5)); ztaste(6.1, PL8.pult, 1.35, 1.35, druck1(t, 1.4)); if (q) [0, 2, 3, 4].forEach((id) => { const v = ja(id); box(PL8.xl + 2.12, .02, Z[id], .16, .16, 2.1, v > .5 ? me : mix(IVORY, INK, .25), { arris: .01, em: .5 * v }); }); fin3(t, 1.4, [6.1, .4, PL8.pult]); zl(t < 1.6 ? 'Blau hat schon gebaut' : t < 3.7 ? 'Die anderen stimmen zu' : 'Zurückgenommen'); return {}; }) };

  /* ================= 6 where the one sentence stands ================= */
  const SAETZE = [[0, 'Du bist dran'], [1.6, 'Rot bietet €25'], [3.2, 'Werk 24 gehört dir']], SO = (fn) => BR8(5.0, ST8.alles, (t) => { const i = SAETZE.filter((q) => t >= q[0]).length - 1, a = part(t, SAETZE[i][0], .3); brett8({ ph: 0, auktion: { regal: { w: (n) => (n === 24 ? { y: .42, lit: 4 } : {}) }, bank: { gebot: 24 + i } } }); fn(t, SAETZE[i][1], i, a); });
  Q.satzort = {
    /* always in the same corner, lower left */
    A: SO((t, s, i, a) => satz8(s, { a, css: 'left:14px;top:752px;height:auto;padding:9px 14px;font-size:20px' })),
    /* on a dark field in the upper edge of your own mat, over the keys you use anyway */
    B: SO((t, s, i, a) => { box(0, .02, PL8.pult - 1.22, 9.8, .16, .62, INK, { arris: .012 }); const [x, y] = auf([0, .2, PL8.pult - 1.22]); teil('sb', [x - 260, y - 16, 520, 32], s, { cls: 'rname gr klar8', a, z: 6 }); }),
    /* at the thing it is about: at the mat, at the plant, at the key */
    C: SO((t, s, i, a) => { const p = [[2.6, .6, PL8.pult - 1.3], [PL8.xl + .2, .5, reihe8(REIHE0)[4] - 1.35], [PL8.x - 1.7, 1.6, PL8.zA + .2]][i]; schi('sc', p, s, { cls: 'rname gr', w: i === 2 ? 230 : 190, h: 38, dy: -34, a }); }) };

  /* ================= 7 the menu, now that the strip above the board is gone ================= */
  const MENU = '<h3>Pause</h3><button>Weiter spielen</button><button>Regeln</button><button>Einstellungen</button><button>Spiel beenden</button>', ME8 = (fn) => BR8(4.8, ST8.alles, fn);
  Q.menue = {
    /* at the right end of the ledge, next to the rules */
    A: ME8((t) => { const u = part(t, 1.6, .4, 'out'); brett8({ ph: 1, leiste: { regeln: 0 } }); taste7(7.6, .20, PL8.zL, 1.8, .54, 0, { wort: 'Regeln', h: .24 }); taste7(9.35, .20, PL8.zL, .9, .54, druck1(t, 1.4), {}); for (const q of [-.12, 0, .12]) fz(9.35, .455 - .13 * druck1(t, 1.4), PL8.zL + q, .46, .05, INK); fin3(t, 1.4, [9.35, .5, PL8.zL]); if (u > .02) teil('pm', [770, 66 - 20 * (1 - u), 390, 330], MENU, { cls: 'pause7', a: u, z: 9 }); }),
    /* the G in the corner is a key. It has been the quiet mark all along */
    B: ME8((t) => { const d = druck1(t, 1.4), u = part(t, 1.6, .4, 'out'); brett8({ ph: 1, signet: null }); taste7(9.2, .02, 7.35, 1.9, 1.9, d, {}); zeichenG(9.2, .254 - .13 * d, 7.35, 1.25, { h: .006 }); fin3(t, 1.4, [9.2, .4, 7.35]); if (u > .02) teil('pm', [770, 330 + 20 * (1 - u), 390, 330], MENU, { cls: 'pause7', a: u, z: 9 }); }),
    /* a drawer in the right edge of the board: pull it out, everything lies in it as keys */
    C: griff(ME8((t) => { const u = part(t, 1.2, 1.1, 'io'); brett8({ ph: 1 }); const x = 13.2 - 5.4 * u; group({ x, y: .16 * u, z: 5.35 }, () => { box(0, .02, 0, 5.0, .12, 3.0, mix(IVORY, INK, .10), { arris: .03 }); box(-2.62, .02, 0, .24, .30, 1.4, METAL, { ...MET, arris: .02 }); ['Weiter', 'Regeln', 'Ende'].forEach((w, i) => taste7(.1, .14, -.95 + i * .95, 4.2, .78, 0, { wort: w, h: .30, farbe: i ? undefined : ROT })); }); const p = [Math.min(10.3, x - 2.6), .5, 5.35]; finger6(...auf(p), part(t, .7, .3) * (1 - part(t, 2.5, .3)), t > 1.1); }), { a: 1.2, b: 2.3, weg: [-230, 0], text: 'Jetzt du: Schublade ziehen' }) };

  /* ================= 8 a plant up close ================= */
  const GN = 25, GW = (cam, fn) => BR8(5.6, cam, fn), hebN = (u) => ({ regal: { ohne: (n) => n === GN && u > .02 } });
  const daten = () => `<h3>Werk ${GN}</h3><p>Braucht ${ST.need(GN)} ${STOFF.coal}, heute €${ST.run(GN, SNAP.auction)}.<br>Strom für ${C(GN)} Städte.<br>Startet bei €${GN}.</p>`;
  Q.grosswerk = {
    /* hold it and it comes up to you out of the board, large; let go and it goes back */
    A: GW(ST8.alles, (t) => { const u = part(t, 1.0, .7, 'out') * (1 - part(t, 4.6, .6)), a = WO8(1), p = L3(a, [2.6, 5.2, .6], u); brett8({ ph: 0, auktion: hebN(u) }); if (u > .02) group({ rx: .30 * u, x: p[0], y: p[1], z: p[2], ry: .25 * Math.sin((t - 1) * .9) * u }, () => werk(GN, { x: 0, y: 0, z: 0, s: lerp(.94, 2.5, u), lit: C(GN) })); if (u > .9) teil('gw', [40, 300, 330, 150], daten(), { cls: 'wort7', z: 7 }); fin3(t, .9, a); }),
    /* your eye goes to it: low and near, as if you bent down to the board */
    B: GW(weg([[0, ST8.alles], [1.0, { box: [PL8.x - 1.9, PL8.x + .9, 1.6, PL8.zA - .3, PL8.zA + 1.4], pitch: .46, yaw: -.22, r: [6, 8, 1168, 640] }, 1.2], [4.4, ST8.alles, 1.0]]), (t) => { brett8({ ph: 0, auktion: { regal: { w: (n) => (n === GN ? { lit: C(GN) * part(t, 2, .4) } : {}) } } }); if (t > 2.2 && t < 4.4) teil('gw', [22, 22, 400, 142], daten(), { cls: 'wort7', a: part(t, 2.2, .3), z: 7 }); fin3(t, .9, WO8(1)); }),
    /* it stays where it is, a sheet with drawing and figures lies down beside it */
    C: GW(ST8.auktion, (t) => { const u = part(t, 1.0, .6, 'out') * (1 - part(t, 4.6, .5)); brett8({ ph: 0, auktion: { regal: { w: (n) => (n === GN ? { y: .24 + .14 * u, lit: C(GN) * u } : {}) } } }); if (u > .02) { group({ x: 1.6 - 1.5 * (1 - u), y: 1.25, z: -2.6 }, () => { box(0, 0, 0, 5.4, .06, 4.2, IVORY, { arris: .01 }); num(GN, -1.75, .064, -1.25, .95); werk(GN, { x: 1.2, y: .06, z: -.4, s: 1.9, lit: C(GN) * .6 }); ['coal', 'coal'].forEach((r, i) => fuel(r, [-2.1 + i * .5, .064, .1], 2.6)); num(ST.run(GN, SNAP.auction), -.7, .064, .14, .42, { e: 1 }); for (let j = 0; j < C(GN); j++) turm(ME, [-2.1 + j * .44, .06, 1.15], .85, { floors: 3 }); }); } fin3(t, .9, WO8(1)); }) };

  /* ================= 9 nobody touches it ================= */
  Q.ruhe = {
    /* evening falls over the board; the networks go on burning */
    A: BR8(6.4, ST8.alles, (t) => { const u = part(t, .8, 1.6) * (1 - part(t, 5.0, .8)); brett8({ ph: 2, karte: { lit: () => .3 + .7 * u, em: () => .6 * u } }); }),
    /* the eye wanders slowly along the networks, and comes back at the first touch */
    B: BR8(8.0, weg([[0, ST8.alles], [.6, { box: [-3.6, 3.0, .8, 1.4, 5.2], pitch: .66, yaw: .16, r: GANZ8 }, 2.8], [3.6, { box: [.2, 5.4, .8, -3.4, -.4], pitch: .62, yaw: -.14, r: GANZ8 }, 2.6], [6.6, ST8.alles, 1.0]]), () => brett8({ ph: 2, karte: { lit: () => .8, em: () => .4 } })),
    /* everything stands still, only the G in the corner draws itself once every few seconds */
    C: BR8(6.4, weg([[0, ST8.alles], [.8, { box: [2.6, 10.6, .4, 3.4, 8.6], pitch: .90, r: GANZ8 }, 1.4]]), (t) => { brett8({ ph: 2, signet: null }); zeichenG(9.35, .0205, 7.45, 1.30, { c: mix(IVORY, INK, .55), h: .004 }); const q = ((t - 1.6) % 2.4) / 2.4; if (t > 1.6) zeichenG(9.35, .026, 7.45, 1.30, { p: clamp(q * 1.6), c: WARM, em: 1.1 * (1 - part(q, .75, .25)), h: .006 }); }) };
  for (const f of [Q.ruhe.A]) { const d = f.draw; f.draw = (t, L) => { d(t, L); dimmen(L, 1.7 * part(t, .8, 1.6) * (1 - part(t, 5.0, .8))); }; }

  /* ================= 10 the very first game ================= */
  Q.erstspiel = {
    /* a real game. For one round a finger shows each first touch, then it is gone */
    A: BR8(7.0, weg([[0, ST8.alles], [.6, ST8.auktion, 1.0], [3.4, ST8.karte, 1.1]]), (t) => { brett8({ s: 2 * part(t, 3.3, .8), auktion: { regal: { w: (n) => (n === 24 ? { y: .24 + .16 * part(t, 2.0, .3), lit: 4 * part(t, 2.0, .3) } : {}) }, bank: { gebot: 24, u: { bieten: druck1(t, 2.9) } } } }); fin3(t, 1.9, WO8(0)); fin3(t, 2.9, S8.BP8(1.82)); fin3(t, 5.4, [-1.0, .5, 3.4]); fuss8(t < 2.4 ? 'Tippe auf ein Werk' : t < 3.4 ? 'Jetzt bieten' : 'Tippe auf eine Stadt'); }),
    /* the board fills up with the round: only what you need now stands on it */
    B: BR8(7.0, ST8.alles, (t) => { const v = (a) => part(t, a, .7, 'back'), h = (a, fn) => t > a && group({ y: -1.2 * (1 - v(a)) }, fn), nix = { platte: null, leiste: null, renn: null, karte: null, hof: null, auktion: null, markt: null, sitze: null, pult: null, signet: null }; brett8({ ...nix, platte: undefined, leiste: {}, s: t < 2.4 ? 0 : t < 4.2 ? 1 : 2 }); h(.5, () => brett8({ ...nix, hof: {}, auktion: {} })); h(1.4, () => brett8({ ...nix, pult: {} })); h(2.6, () => brett8({ ...nix, markt: {} })); h(4.2, () => brett8({ ...nix, karte: {} })); h(5.2, () => brett8({ ...nix, renn: {}, sitze: undefined })); satz8(t < 2.4 ? 'Erst ein Werk' : t < 4.2 ? 'Dann Brennstoff' : 'Dann Städte', { css: 'left:14px;top:752px;height:auto;padding:9px 14px;font-size:20px' }); }),
    /* a small practice country: two companies, five minutes, then the real one */
    C: SC(6.0, { box: [-4.6, 4.6, 1.2, -2.6, 2.8], pitch: .72, r: [6, 8, 1168, 730] }, (t, L) => { tisch(L); const O = [[-2.6, -.8], [-.6, -1.5], [1.4, -.9], [-1.8, .9], [.3, .5], [2.4, .8]], S = [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [4, 5], [2, 5]], p = (i) => [O[i][0], .30, O[i][1]], K = 1.35; box(0, .02, -.1, 7.4, .28, 4.4, mix(IVORY, W.PIG[3], .35), { arris: .05 }); S.forEach(([a, b]) => { const mein = (a === 3 && b === 4) ? part(t, 1.6, .8) : (a === 1 && b === 4) ? part(t, 3.2, .8) : 0; trasse(p(a), p(b), K, mein > .01 ? { cs: [me], p: mein } : {}); }); O.forEach((_, i) => { const q = p(i); box(q[0], q[1], q[2], 2 * EIN * K, .07, 2 * EIN * K, PLOT, { arris: .01 }); }); [[3, .6, ME], [4, 2.2, ME], [2, 2.8, 4], [1, 3.8, ME]].forEach(([i, a, id]) => { const u = part(t, a, .5, 'in'), q = p(i); if (u > .01) hausF(id, [q[0], q[1] + .07 + 1.3 * (1 - u), q[2]], K, { floors: 3, lit: part(t, a + .6, .4) }); }); fuss8('Übungsland: sechs Städte, zwei Firmen'); }) };

  /* ================= 11 two players ================= */
  const GEG = 2, SZ = (fn) => BR8(4.8, weg([[0, ST8.karte], [.4, ST8.alles, 1.4]]), fn), NURZWEI = { ...P, owners: Object.fromEntries(Object.entries(P.owners).map(([c, o]) => [c, o.filter((q) => q === ME || q === GEG)])), players: P.players.map((p) => (p.id === ME || p.id === GEG ? p : { ...p, cities: [], links: [] })) }, GEGEN = (id) => (id === ME ? 6 : id === GEG ? 2 : -99), renn2 = { n: GEGEN, stein: (id, x, j, l, v) => v > 0 && box(x, .155, 0, .20, .22, .32, KK(id), { arris: .012 }) };
  Q.zweispieler = {
    /* his mat gets the whole left side: every plant as large as yours */
    A: SZ((t) => { brett8({ ph: 2, sitze: null, renn: renn2, karte: { S: NURZWEI } }); group({ x: PL8.xl, z: -5.9, k: 1.05 }, () => ich8({ rang: 1 })); const { p, F, summe } = kann(GEG); group({ x: PL8.xl }, () => { box(0, .02, .75, 4.2, .12, 11.0, IVORY, { arris: .03 }); box(0, .02, 6.28, 4.2, .12, .08, KF(GEG), { arris: .01 }); hausF(GEG, [-1.2, .14, -3.75], 2.0, { floors: 3, lit: 1 }); num(p.money, .7, .143, -3.95, .66, { e: 1 }); num(p.cities.length, .2, .143, -3.05, .50); turm(GEG, [.75, .14, -3.05], .9, { floors: 3 }); p.plants.slice(0, 3).forEach((n, i) => { const z = -1.4 + i * 2.65; fz(0, .141, z, 3.9, 2.4, TIEF); werk(n, { x: -.85, y: .145, z: z - .1, s: 1.45, lit: F[i].length >= ST.need(n) ? C(n) : 0 }); F[i].forEach((q, j) => fuel(q, [.75 + j * .5, .147, z], 2.6)); }); }); }),
    /* his mat stays small. The map takes the space and grows */
    B: SZ((t) => { const u = part(t, 1.4, 1.0, 'io'); brett8({ ph: 2, sitze: null, renn: { ...renn2 }, karte: { S: NURZWEI }, plan: { mx: -1.35 * u, km: lerp(.94, 1.06, u), mz: lerp(.16, .10, u) }, pult: {}, ring: undefined }); group({ x: PL8.xl - 1.15 * u, z: -5.9, k: lerp(.98, .72, u) }, () => ich8({ rang: 1 })); group({ x: PL8.xl - 1.15 * u, z: lerp(-3.8, -4.4, u), k: lerp(.98, .72, u) }, () => sitz8(GEG, { rang: 2 })); }),
    /* face to face: he sits opposite, at the upper edge, you at the lower. Between you only the map */
    C: SZ((t) => { const u = part(t, 1.4, 1.0, 'io'), { p, F } = kann(GEG); brett8({ ph: 2, sitze: null, renn: null, leiste: null, karte: { S: NURZWEI }, hof: {}, plan: {} }); group({ x: 0, y: 0, z: PL8.zL + .42 }, () => { box(0, .02, 0, 13.2, .16, 1.46, IVORY, { arris: .03 }); box(0, .02, -.78, 13.2, .13, .10, KF(GEG), { arris: .01 }); hausF(GEG, [-5.9, .18, 0], 1.7, { floors: 3, lit: 1 }); num(p.money, -4.4, .184, 0, .55, { e: 1 }); num(p.cities.length, -3.0, .184, 0, .55); turm(GEG, [-2.4, .18, .05], .85, { floors: 3 }); p.plants.slice(0, 3).forEach((n, i) => { const x = -.6 + i * 2.4; werk(n, { x, y: .18, z: .02, s: .95, lit: F[i].length >= ST.need(n) ? C(n) : 0 }); F[i].forEach((q, j) => fuel(q, [x + .75 + j * .30, .185, .1], 2.0)); }); }); group({ x: PL8.xl, z: -.2 }, () => group({ rx: 0 }, () => { box(0, .02, 0, 1.5, .12, 11.0, IVORY, { arris: .03 }); for (let i = 1; i <= 15; i++) { const z = 5.0 - (i - 1) * .70; fz(.35, .141, z, .55, .56, i === 15 ? ROT : METAL); num(i, -.35, .143, z, .26); } [[ME, 6], [GEG, 2]].forEach(([id, n]) => box(.35, .145, 5.0 - (n - 1) * .70, .32, .26, .32, KK(id), { arris: .014 })); })); }) };
  return Q;
};
