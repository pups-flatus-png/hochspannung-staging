/* Round 11, the ground: the board as it now stands in the game (map in its hollow, quieter right edge, one tray for the controls). Your answer to the first question colours every later film. */
export default (W) => {
  const { ST, V7, S7, S8, N9, N10, part, clamp, lerp, mix, INK, IVORY, METAL, MET, KK, WARM, group, box, cyl, beam, num, word, turm, trasse, PH } = W, { ROT } = V7, { fz } = S8, { ME, art9, werk9, pfeil9, PL9 } = N9, { lage, brett10, BR, drei, erst } = N10;
  const SM = (o) => ({ ...MET, ...o }), st0 = lage('de'), RES = ST.RES;
  if (!st0.elf) { st0.elf = 1; Object.assign(st0.plan, { x: st0.plan.x - .18, kA: st0.plan.kA * .94, kM: st0.plan.kM * .945 }); }
  const WEG = ['Auktion', 'Brennstoff', 'Bauen', 'Strom'], WX = (j) => -6.55 + j * 3.05, TASTEN = [['zurueck', 4.85, .98], ['vor', 5.93, .98], ['rat', 7.03, 1.02], ['regeln', 8.30, 1.32], ['menu', 9.50, .88]];
  /* one control key at the origin */
  const knopf = (k, b = .98, c = IVORY, o = {}) => { const w = c === INK || c === ROT ? 1 : 0, f = w ? IVORY : INK; if (o.flach !== 1) box(0, .20, 0, b, .11, .48, c, c === METAL ? SM({ arris: .03 }) : { arris: .03 }); const y = o.flach ? .225 : .312; if (k === 'zurueck') pfeil9(0, y, 0, .62, f); if (k === 'rat') word('Rat', 0, y, .01, .27, { white: w }); if (k === 'regeln') word('Regeln', 0, y, .01, .27, { white: w }); if (k === 'menu') for (const z of [-.13, 0, .13]) box(0, y, z, .46, .008, .055, f, { arris: 0 }); if (k === 'vor') for (const q of [-.14, .10]) for (const e of [-1, 1]) beam([q - .08, y, e * .14], [q + .10, y, 0], .055, .007, f, { arris: 0 }); };
  const steuer = () => { box(7.15, .20, .02, 5.70, .03, .62, INK, { arris: .02 }); for (const [k, x, b] of TASTEN) group({ x }, () => knopf(k, b)); };
  const leiste = (st, s, o = {}) => { box(0, .02, 0, 19.9, .20, .74, IVORY, { arris: .03 }); word('Runde', -9.72, .225, 0, .26, { align: 'left' }); num(o.runde ?? st.runde, -8.29, .225, .02, .44); fz(-1.98, .2205, .27, 11.6, .03, mix(IVORY, INK, .5)); WEG.forEach((w, j) => word(w, WX(j), .225, -.05, .34)); box(WX(0) + 3.05 * s, .22, .27, 2.3, .05, .10, ROT, { arris: .01 }); if (o.steuer !== 0) (o.steuer || steuer)(); };
  const mit = (st, L) => { const owners = { ...st.owners }; for (const [id, c] of L) owners[c] = [...(owners[c] || []), id]; return { ...st, owners }; };
  /* neu: houses that are being built in this scene. The city makes room: who already lives there moves to the left place, haus() draws the new one on the right */
  const brett = (s0, o = {}) => { const st = o.neu ? mit(s0, o.neu) : s0; if (o.neu) o = { ...o, karte: { ...o.karte, c: (id, i) => (o.neu.some(([, c]) => c === i) ? 0 : 1) } }; return brett10(st, { mulde: .16, grund: W.grund11, ...o, leiste: null, dazu: () => { if (o.leiste !== null) group({ z: st.plan.zL }, () => leiste(st, o.s || 0, o.leiste)); o.neu?.forEach(([, c]) => s0.owners[c]?.length && haus(s0, c, 1, { id: s0.owners[c][0], alt: 1 })); o.dazu?.(s0); } }); };
  /* things that stand on the map stand in its hollow */
  const K = (fn) => group({ y: -.16 }, fn), P = (st, c, h = 0) => { const p = st.pt(c); return [p[0], p[1] - .16 + PH * st.kp + h, p[2]]; };
  const haus = (st, c, u = 1, o = {}) => { const p = P(st, c, o.h || 0); turm(o.id ?? ME, [p[0] + (st.owners[c]?.length ? (o.alt ? -.5 : .5) * W.MEHR * st.kp : 0), p[1], p[2]], st.kp, { floors: 3 * u, lit: o.lit || 0, ghost: o.ghost }); };
  /* the road from your network to a city */
  const von = (st, c, id = ME) => { const e = st.L.E.find(([a, b]) => (a === c && st.P[id].c.includes(b)) || (b === c && st.P[id].c.includes(a))); return e && (e[0] === c ? e[1] : e[0]); };
  const leitung = (st, c, u, id = ME, o = {}) => { const a = von(st, c, id); if (a != null && u > .01) K(() => trasse(st.pt(a), st.pt(c), st.kp, { cs: [KK(id)], p: () => u, ...o })); };
  const G = (st) => st.order.filter((i) => i !== ME), arten = (st, id) => [...new Set(st.P[id].w.flatMap((n) => ({ hybrid: ['coal', 'oil'], eco: [], fusion: [] })[art9(st, n)[0]] || [art9(st, n)[0]]))];
  const billig = (st, r) => st.preis[r][erst(st, r)], kosten = (st, n) => { const [t, m] = art9(st, n), r = t === 'hybrid' ? 'coal' : t; if (!RES.includes(r)) return 0; const i = erst(st, r); return st.preis[r].slice(i, i + m).reduce((a, b) => a + b, 0); };
  const muenz = (x, y, z, n, r = .16) => { for (let i = 0; i < n; i++) cyl(x, y + i * .055, z, r, .045, V7.GELB, { arris: .008 }); };
  const flug = (a, b, u, h = 1.2) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * Math.sin(Math.PI * u), lerp(a[2], b[2], u)];
  /* the same scene for three answers: len and view may differ per answer */
  const F = (len, ziel, nah, fn, o = {}) => drei((k) => BR('de', len, ziel[k] || ziel, (t, st, L) => fn(k, t, st, L), { nah: nah[k] ?? nah, ...o }));
  const an = (t, a, b = 99, d = .4) => part(t, a, d) * (1 - part(t, b, d));
  const V = { auk: (st) => ({ box: [st.plan.x - 2.9 * st.plan.kA, 10.3, .8, st.plan.zA - 1.9 * st.plan.kA, 1.25], pitch: .95, r: N9.R9 }), einkauf: { box: [-4.6, 10.4, .8, .9, 8.5], pitch: 1.0, r: N9.R9 }, werke: { box: [-4.7, .1, 1.0, 5.9, 8.4], pitch: .86, r: N9.R9 }, nord: { box: [-3.4, 3.4, .6, -5.4, -.4], pitch: .92, r: N9.R9 }, ost: { box: [-3.0, 4.4, .6, -3.2, 1.6], pitch: .92, r: N9.R9 } };
  W.grund11 = W.lin('#A8A296');
  W.N11 = { V, SM, WEG, WX, TASTEN, knopf, steuer, leiste, brett, K, P, haus, von, leitung, G, arten, billig, kosten, muenz, flug, F, an, RES };
  W.brett11film = BR('de', 4, 'alles', (t, st) => brett(st, { s: 0 }), { nah: 0 }); return {};
};
