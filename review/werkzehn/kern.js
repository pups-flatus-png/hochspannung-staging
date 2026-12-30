/* Round 10, the ground (DEC-287 to DEC-293): the board of round 9 with your answers built in. Fuel lies under its own plant, the auction carries its two steel signs, the undo key is steel,
   the market keeps its distance, the frame follows the width of the country, and every country stays inside its frame with all its cities.
   lage(id) is a position (partie of round 9, or one of the four in lagen.js); lage(id).plan says where the pieces of the board lie for this country. */
import LAGEN from './lagen.js';
export default (W) => {
  const { ST, V5, V7, S6, S7, S8, N9, part, clamp, lerp, mix, STONE, INK, IVORY, METAL, MET, KK, WARM, TAU, EIN, group, box, cyl, beam, num, word, turm } = W, { SC } = V5, { LA, mix3, TIEF, ROT, GELB } = V7, { grund6 } = S6, { STH } = S7, { fz, wort } = S8, { PA, PL9, partie, brett9, auktion9, sitz9, reihen9, platz9, platzR, stein9, pfeil9, plakette, LN, S9, R9, ME, TZ, TH, muld, stoff9, satz9 } = N9, RES = ST.RES;
  for (const k in LAGEN) PA[k] = { name: 'Germany', C: PA.de.C, K: PA.de.K, reg: PA.de.reg, X: PA.de.X, W: {}, nord: null, umk: null, preis: 0, ...LAGEN[k] };

  /* ---------- a position, fitted into its frame ---------- */
  const P0 = { ...PL9, zM: 2.95 }, SCHMAL = { xl: -7.05, kl: 1.16, x: 7.10, kA: 1.26, zH: -6.15, zA: -2.05, kM: .86, zM: 5.05 }, cache = {};
  const lage = (id) => (cache[id] ??= (() => { const a = partie(id), [x0, z0, x1, z1] = LA[a.id].box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Q = LA[a.id].R.flatMap((r) => r.l.flat()).map((p) => [Math.abs(p[0] - cx) * a.k, Math.abs(p[1] - cz) * a.k]), C = a.C.map((_, i) => a.pt(i)), rand = .46 * a.kp, mx = Math.max(...Q.map((p) => p[0]), ...C.map((p) => Math.abs(p[0]) + rand)), mz = Math.max(...Q.map((p) => p[1]), ...C.map((p) => Math.abs(p[2] - PL9.mz) + rand)), f = Math.min(1, 4.84 / mx, 5.98 / mz), hw = Math.max(3.2, mx * f + .30), u0 = clamp((5.12 - hw) / 1.57), u = u0 < .12 ? 0 : u0;
    const st = { ...a, lid: id, k: a.k * f, kp: a.kp * f, D: a.D * f, hw: u ? hw : 5.12, u, pt: (i) => { const p = a.pt(i); return [p[0] * f, p[1], (p[2] - PL9.mz) * f + PL9.mz]; }, mitte: (r) => { const p = a.mitte(r); return [p[0] * f, p[1], (p[2] - PL9.mz) * f + PL9.mz]; } };
    st.plan = { ...P0, ...Object.fromEntries(Object.keys(SCHMAL).map((q) => [q, lerp(P0[q], SCHMAL[q], u)])) }; return st; })());
  const Z10 = (st, ord = st.order) => { const p = st.plan, H = ord.map((id) => (id === ME ? 1.10 : 2.22) * p.kl), g = clamp((13.3 - H.reduce((a, b) => a + b)) / (ord.length - 1), .16, .56); let z = -6.95; return Object.fromEntries(ord.map((id, i) => { const m = z + H[i] / 2; z += H[i] + g; return [id, m]; })); };

  /* ---------- where things lie on the board of this country ---------- */
  const EN = { k: .90, dx: .24 }, zeilen = (st) => (st.id === 'cn' ? 1 : 2), platz10 = (st, i, m, b) => { const p = platz9(st, i, m, b); return { ...p, x: p.x * EN.k + EN.dx, s: p.s * .90 }; };
  const AU = (st, x, y, z) => [st.plan.x + x * st.plan.kA, (STH + y) * st.plan.kA, st.plan.zA + z * st.plan.kA], WO = (st, i, m, b) => { const p = platz10(st, i, m, b); return AU(st, p.x, p.y, p.z); };
  const MK = (st, x, y, z) => [(st.plan.xM ?? st.plan.x) + x * st.plan.kM, y * st.plan.kM, st.plan.zM + z * st.plan.kM], MW = (st, r, j, halb = 0) => { const i = RES.indexOf(r), L = halb === 1 ? st.X.north.prices[r] : st.preis[r], p = platzR(L, j, i, halb === 1 ? -3.40 : halb ? .28 : -3.38, halb === 1 ? -.28 : halb ? 3.40 : st.mx ?? 3.38); return MK(st, p.x, .126 + TH(i), p.z); };
  const HO = (st, x, y, z, k = st.plan.kH ?? st.plan.kA) => [(st.plan.xH ?? st.plan.x) + x * k, y * k, st.plan.zH + z * k], PU = (i, m, y = .4, z = 0) => [N9.PX9(i, m) * PL9.kp, y, PL9.pult + z], erst = (st, r) => st.preis[r].length - st.res[r];

  /* ---------- the pieces, as you chose them ---------- */
  const neben = (w, z, y, d = 1.34) => { box(-2.30, y, z, .34, .06, d, METAL, { ...MET, arris: .012 }); group({ x: -2.29, y: y + .062, z, ry: TAU / 4 }, () => wort(w, 0, 0, 0, .24, d - .14)); };
  /* w(n, i) and regal() work in the places of platz10 */
  const auktion10 = (st, o = {}) => { const m = (o.markt || st.markt).length, b = o.kauf ?? st.kauf; auktion9(st, { ...o, w: (n, i) => { const w = o.w?.(n, i); return w === 0 ? 0 : { ...platz10(st, i, m, b), ...(w || {}) }; }, regal: () => { if (o.schilder !== 0) { neben('Jetzt', .74, .24); if (m > b) neben('Später', -.86, .05); } o.regal?.(); } }); };
  /* under every plant its own trough: need on the left half, store on the right */
  const SX = (j, m) => (m > 4 ? .80 : .60) + (j - (m - 1) / 2) * Math.min(.80, (m > 4 ? 2.15 : 2.5) / m), stoff10 = (st, w) => { const m = w.length, d = Math.min(.80, (m > 4 ? 2.15 : 2.5) / m); w.forEach((q, j) => { const x = SX(j, m); if (!q.a[1] || q.a[3]) return; muld(x, .62, d - .05, .86); const c = Math.max(2, Math.ceil(q.L.length / 2)), s = Math.min(.26, (d - .08) / c); q.L.forEach((r, i) => stoff9(st, r, [x + (Math.floor(i / 2) - (c - 1) / 2) * s, .125, .42 + (i % 2) * .38], s * 8.2)); }); };
  const rueck10 = (x = 8.05, u = 0) => { box(x, .20, 0, 1.02, .05, .56, INK, { arris: .02 }); box(x, .25 - .05 * u, 0, .92, .10, .46, METAL, { ...MET, arris: .03 }); pfeil9(x, .352 - .05 * u, 0, .52); };
  /* the tracker: one line, a stroke for every city, two marks */
  const RX = (st, v) => -4.86 + (v - .5) * 9.72 / st.ende, steine10 = (st, n, o = {}) => { const da = {}, r = o.r || .12, ids = st.P.map((_, i) => i); ids.forEach((id) => { const v = Math.max(.5, n(id)), q = v === .5 ? 0 : Math.round(v), j = (da[q] = (da[q] || 0) + 1) - 1, L = ids.filter((e) => (n(e) <= .5 ? 0 : Math.round(n(e))) === q).length, sp = Math.min(r * 2.1, 9.72 / st.ende / L); stein9(id, RX(st, v) + (j - (L - 1) / 2) * sp, .024 + (v > .5 && v % 1 > .02 && v % 1 < .98 ? .25 : 0) /* no city yet: it waits on the board before the first stroke, it does not travel */, o.z ?? .02, Math.min(r, sp * .48)); }); };
  const renn10 = (st, o = {}) => { fz(0, .0215, .16, 9.72, .022, INK); if (o.striche !== 0) for (let i = 1; i <= st.ende; i++) box(RX(st, i), .02, .16, .022, .006, i % 5 ? .12 : .20, INK, { arris: 0 }); for (const [i, c] of [[st.s2, GELB], [st.ende, ROT]]) box(RX(st, i), .02, .16, .10, .05, .22, c, { arris: .006 }); if (o.steine !== 0) steine10(st, o.n || ((id) => st.P[id].c.length), o); o.mehr?.(); };
  /* the sign of the country hangs at the piece its rule changes (landesplatz/B) */
  const WOH = { au: 'markt', kr: 'markt', ind: 'markt', ce: 'markt', de: 'markt', it: 'markt', br: 'markt', na: 'markt', eu: 'markt', bx: 'markt', cn: 'markt', ru: 'markt', qc: 'markt', es: 'markt', ne: 'markt', bw: 'karte', jp: 'karte', uk: 'karte', fr: 'karte' };
  const schild10 = (st, x, z, k = 1, o = {}) => group({ x, z, k, y: o.y || 0 }, () => { box(0, .04, 0, 3.6, .10, 1.0, METAL, { ...MET, arris: .02 }); box(0, .14, 0, 3.46, .02, .88, IVORY, { arris: .01 }); group({ x: -1.18, y: .16, k: .62 }, N9.ZE[o.ze || st.id]); { const n = W.zeilen?.(o.w || LN[st.id]) || [o.w || LN[st.id]]; n.forEach((q, i) => wort(q, .55, .164, .02 + (i - (n.length - 1) / 2) * .36, n.length > 1 ? .29 : .34, 2.1)); } });
  const landS = (st) => { const p = st.plan; schild10(st, p.x, Math.min(7.98, p.zM + 2.85 * p.kM + .62), lerp(1, .86, st.u)); };

  /* ---------- the whole board; the same words as brett9 ---------- */
  const brett10 = (st, o = {}) => { const p = { ...st.plan, ...o.plan }, G = (x, z, k, fn) => group({ x, z, k }, fn); brett9(st, { ...o, plan: p, Z: o.Z || (o.sitze === null ? {} : Z10(st, o.ord || st.order)), karte: o.karte === null ? null : { hw: st.hw, ...o.karte }, leiste: o.leiste === null ? null : { rueck: () => rueck10(), ...o.leiste }, renn: null, auktion: null, platz: null, jeder: (id) => ({ stoff: stoff10, ...o.jeder?.(id) }) });
    if (o.renn !== null) G(0, p.zR, 1, () => renn10(st, o.renn)); if (o.auktion !== null) (o.hebA || ((f) => f()))(() => G(p.x, p.zA, p.kA, () => auktion10(st, o.auktion))); if (o.platz === undefined) landS(st); else if (o.platz) G(p.x, p.zP, 1, () => o.platz(st)); };

  /* ---------- the camera ---------- */
  const sicht = (st, z) => { if (typeof z === 'function') return z(st); if (typeof z !== 'string') return z; const p = st.plan, a = p.x - 2.75 * p.kA - .4, m = p.x - 4.1 * p.kM; return { ...S9[z], ...({ auktion: { box: [a, 10.5, 1.2, p.zA - 4.1 * p.kA, p.zA + 3.3 * p.kA] }, hof: { box: [a, 10.5, 1.0, p.zH - 1.2, p.zA + 2.6 * p.kA] }, markt: { box: [m - .2, 10.5, .5, p.zM - 2.95 * p.kM, p.zM + 2.95 * p.kM + .9] }, rechts: { box: [a - 1.6, 10.6, .8, -7.6, p.zM + 2.9 * p.kM], pitch: 1.0, r: R9 }, mitte: { box: [-st.hw - .3, 10.6, .8, -7.6, 4.6], pitch: 1.04, r: R9 }, links: { box: [-10.5, 1.0, .9, -7.6, 3.4], pitch: 1.0, r: R9 } })[z] }; };
  S9.rechts = S9.mitte = S9.links = S9.alles;
  const zu10 = (st, z, n = .62) => mix3(S9.alles, sicht(st, z), n);
  /* o: { nah, ende 0 stays close }; ziel: name, view, or [[start, view, takes, near] …] */
  const BR = (id, len, ziel, fn, o = {}) => { const v = Array.isArray(ziel) ? ziel : [[.5, ziel]], blick = (t) => { let c = S9.alles; for (const [a, z, d = 1.2, n = o.nah] of v) { const u = part(t, a, d); if (u > 0) c = mix3(c, zu10(lage(id), z, n), u); } if (o.ende !== 0) { const u = part(t, len - 1.5, 1.2); if (u > 0) c = mix3(c, S9.alles, u); } return c; }; return SC(len, blick, (t, L) => { grund6(L); fn(t, lage(id), L); }, o); };
  /* the sentence at the lower right, for views whose lower left carries the content */
  const satz10 = (s, x = 1040, y = 772) => W.UI.teil('sa', [x - 134, y - 36, 268, 72], s, { cls: 'rname gr satz9', z: 5 });
  const drei = (fn) => ({ A: fn('A'), B: fn('B'), C: fn('C') });
  /* a rival's mat or yours at its place, for questions that move them: o as for sitz9 plus { y, x, k } */
  const matte = (st, id, z, o = {}) => group({ x: o.x ?? st.plan.xl, y: o.y || 0, z, k: st.plan.kl * (o.k || 1), rx: o.rx || 0 }, () => (id === ME && !o.offen ? N9.ich9(st, o) : sitz9(st, id, { stoff: stoff10, ...o })));
  const reihum = (st) => [...st.order].reverse();
  /* land or water? the outlines of the country, in board coordinates */
  const innen = (st, x, z) => { const [x0, z0, x1, z1] = LA[st.id].box, X = x / st.k + (x0 + x1) / 2, Y = (z - PL9.mz) / st.k + (z0 + z1) / 2; return LA[st.id].R.some((r) => { let c = false; for (const l of r.l) for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > Y) !== (l[j][1] > Y) && X < (l[j][0] - l[i][0]) * (Y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; }); };
  Object.assign(W, { N10: { satz10, lage, Z10, platz10, AU, WO, MK, MW, HO, PU, erst, neben, auktion10, SX, stoff10, rueck10, RX, steine10, renn10, schild10, landS, WOH, brett10, sicht, zu10, BR, drei, matte, reihum, innen, EN } });
  W.brett10film = BR('de', 4, 'alles', (t, st) => brett10(st, { s: 0 }), { nah: 0 }); return {};
};
