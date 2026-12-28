/* Round 5, first question: player mats, fuel market, plant auction and map as ONE object (DEC-254, DEC-255).
   Three ways of joining them. Film and finger use the same drawing: the film moves the pose p along t, a touch hands the same pose over to springs.
   p = { zu: how far it is put together 0…1, an: { piece: how far it is active 0…1 } } */
export default (W) => {
  const { ST, UI, V4, V5, V7, part, clamp, lerp, mix, IVORY, INK, METAL, MET, KK, WARM, group, box, cyl, rod, num, fuel, werk, turm, feld, spiel } = W, { teil, auf } = UI, { KBOX, still } = V4, { SC, tipp } = V5;
  const { markt5, regal5, pult5, uhr5, riv, TIEF, ROT, VOLL, mix3, grund5, kopf5 } = V7, { ME, SNAP } = ST, P = SNAP.power;
  const EIN = { X: 6.1, w: 4.06, zM: -.14, dM: 9.7 }, S = ['s0', 's1', 's2', 's3'], ALLE = ['karte', ...S, 'markt', 'regal', 'pult'], own = (k) => (k === 'pult' ? ME : S.includes(k) ? riv[+k[1]] : -1);

  /* ---------- the tiles: every one fills its field, so the joints line up across the whole board ---------- */
  const matte = (id) => { const p = P.players[id], pool = { ...p.pool }; box(0, .16, 1.04, 3.86, .05, .08, KK(id), { arris: .01 }); turm(id, [-1.5, .16, -.10], 1.85, { floors: 3 });
    p.plants.slice(0, 3).forEach((n, j) => { const x = -.66 + j * .90; werk(n, { x, y: .16, z: -.28, s: .72 }); box(x, .161, .66, .80, .004, .44, TIEF, { arris: 0 }); let q = 0; for (const r of ST.takes(n)) while (pool[r] > 0 && q < 3) { fuel(r, [x - .24 + q * .24, .165, .66], 1.5); pool[r]--; q++; } });
    for (let j = 0; j < Math.min(9, Math.max(1, Math.round(p.money / 5))); j++) cyl(1.70, .16 + j * .045, -.28, .15, .04, METAL, { ...MET, arris: .006 }); };
  const stufe = () => { for (let i = 0; i < 3; i++) { box(-1.0 + i * 1.0, .16, 0, .92, .10 + i * .16, .92, i === 1 ? ROT : mix(IVORY, INK, .08), { arris: .02 }); num(i + 1, -1.0 + i * 1.0, .265 + i * .16, .02, .42, { white: i === 1 }); } };
  const folge = () => [0, 2, ME, 4, 3].forEach((id, i) => { box(-1.2 + i * .60, .16, .05, .52, .03, 1.1, TIEF, { arris: 0 }); turm(id, [-1.2 + i * .60, .19, -.12], 1.25, { floors: 2 }); num(i + 1, -1.2 + i * .60, .195, .42, .22); });
  const inhalt = (k, a) => { if (S.includes(k)) return matte(own(k)); if (k === 'markt') { group({ y: .14, z: -.62, k: .8 }, () => markt5()); return group({ y: .14, z: 1.72, k: .8 }, () => uhr5(0)); } if (k === 'regal') { group({ y: .14, z: -.62, k: .8 }, () => regal5({ w: (n) => (n === 24 ? { y: .30 + .5 * a } : {}) })); return group({ z: 1.72, k: .8 }, stufe); } };
  const TI = { s0: 2.26, s1: 2.26, s2: 2.26, s3: 2.26, markt: 4.98, regal: 4.98 }, platte = (k, w = EIN.w) => box(0, 0, 0, w, .16, TI[k], IVORY, { arris: .025 });
  const fach = (x, z, w, d) => box(x, .004, z, w + .10, .004, d + .10, mix(INK, IVORY, .22), { arris: 0 });
  const vorn = (w) => { box(0, 0, 0, w, .16, 1.86, IVORY, { arris: .025 }); group({ y: .14 }, () => pult5()); };
  const Z = { ecken: { s0: -3.86, s1: 3.58, s2: -3.86, s3: 3.58, markt: -.14, regal: -.14 }, netz: { s0: -3.86, s1: -1.50, s2: -3.86, s3: -1.50, markt: 2.22, regal: 2.22 } };
  /* a mat docks on the side where its company builds: brown and blue right, yellow and red left */
  const ort = (k, plan) => { const id = own(k), r = id === 0 || id === 2, oben = id === 0 || id === 3; if (k === 'pult') return [0, 5.72]; if (k === 'karte') return [0, EIN.zM]; const z = Z[plan], x = (k === 'regal' || (S.includes(k) && r) ? 1 : -1) * EIN.X; return [x, S.includes(k) ? (oben ? z.s0 : z.s1) : z[k]]; };

  const karte = (p, hub, gebaut = 1) => { const M = feld({ ...still(), y: .075, hub }); if (hub > .5) spiel(M, { S: P, c: () => gebaut, p: () => gebaut, em: (id) => (heiss(p, id) > .4 ? heiss(p, id) : 0), lit: (id) => heiss(p, id) }); return M; }, heiss = (p, id) => clamp(p.an[id === ME ? 'pult' : S.find((s) => own(s) === id)] || 0);
  /* one piece of the build: starts at a, takes d, lands with weight */
  const setz = (p, i, n, d = .42) => part(p.zu, i / n * (1 - d), d, 'io'), klick = (p, i, n, d = .42) => { const s = (p.zu - (i / n * (1 - d) + d)) * 3; return s > 0 && s < .5 ? Math.exp(-s * 9) * Math.sin(s * 34) * .06 : 0; };

  /* ================= A: inlay. One plate with fields; every tile sinks into its own ================= */
  const A = { plan: 'ecken', draw(p) { box(0, -.5, .92, 16.5, .5, 12.1, mix(IVORY, INK, .05), { arris: .06 }); const L = ['karte', 's2', 'regal', 's0', 's1', 'markt', 's3', 'pult'], hebe = (k, i) => { const u = setz(p, i, L.length), a = p.an[k] || 0; return { y: (1 - u) * 5.2 + klick(p, i, L.length) + .55 * a, rx: .5 * (1 - u) + .20 * a, u }; }; let M;
      L.forEach((k, i) => { const [x, z] = ort(k, 'ecken'), h = hebe(k, i), d = k === 'pult' ? 1.86 : k === 'karte' ? EIN.dM : TI[k]; fach(x, z, k === 'karte' ? 8.02 : k === 'pult' ? 16.26 : EIN.w, d); if (k === 'karte') { box(x, .008 + h.y, z, 8.02, .06, d, mix(IVORY, INK, .13), { arris: .01 }); if (h.u > .98) M = karte(p, part(p.zu, .40, .30, 'out'), part(p.zu, .62, .3)); return; } if (h.u < .01) return; const px = x + (1 - h.u) * Math.sign(x || .001) * 3; group({ x: px, z: z + (1 - h.u) * .6, y: h.y, rx: h.rx }, () => { if (k === 'pult') { vorn(16.26); group({ x: -6.55 }, folge); group({ x: 6.55 }, vorrat); } else { platte(k); inhalt(k, p.an[k] || 0); } }); }); return M; } };
  const vorrat = () => { const q = P.players[ME].pool; ['coal', 'oil', 'garbage', 'uranium'].forEach((r, i) => { const x = -1.12 + i * .75; box(x, .161, 0, .66, .004, 1.3, TIEF, { arris: 0 }); for (let j = 0; j < Math.min(6, q[r]); j++) fuel(r, [x - .15 + (j % 2) * .30, .165, -.38 + Math.floor(j / 2) * .38], 1.7); }); };

  /* ================= B: on the grid. Each mat docks beside its own network and feeds it through a real line ================= */
  const kabel = (id, von, M, u, puls) => { const C = P.players[id].cities.map((c) => [c, M.at(c)]).sort((a, b) => Math.hypot(a[1][0] - von[0], a[1][2] - von[2]) - Math.hypot(b[1][0] - von[0], b[1][2] - von[2]))[0][1], e = [C[0], C[1] + .78, C[2]], N = 16, pt = (s) => [lerp(von[0], e[0], s), lerp(von[1], e[1], s) - .34 * Math.sin(Math.PI * s), lerp(von[2], e[2], s)];
    rod([von[0], .02, von[2]], [von[0], von[1] * Math.min(1, u * 6), von[2]], .055, METAL, MET); box(von[0], von[1] * Math.min(1, u * 6) - .03, von[2], .30, .06, .30, KK(id), { arris: .01 }); for (let i = 0; i < N; i++) { const s = i / N; if (s >= u) break; rod(pt(s), pt(Math.min(u, (i + 1) / N)), .030, KK(id), { em: puls * .5 }); } if (u >= 1) rod([e[0], C[1] + .3, e[2]], e, .04, METAL, MET);
    if (puls > .05 && u >= 1) for (let i = 0; i < 3; i++) { const q = pt((uhrzeit * .7 + i / 3) % 1); cyl(q[0], q[1] - .05, q[2], .075, .10, WARM, { em: 1.6 * puls, arris: .01 }); } };
  let uhrzeit = 0;
  const B = { plan: 'netz', draw(p) { box(0, -.5, -.14, 8.1, .5, 9.76, mix(IVORY, INK, .05), { arris: .05 }); box(0, .004, -.14, 7.98, .02, 9.64, mix(IVORY, INK, .13), { arris: 0 }); const M = karte(p, part(p.zu, 0, .22, 'out'), part(p.zu, .12, .28)), L = ['s0', 's3', 's2', 's1', 'regal', 'markt', 'pult'];
      L.forEach((k, i) => { const [x, z] = ort(k, 'netz'), u = setz(p, i, L.length + 2, .36), a = p.an[k] || 0, w = k === 'pult' ? 16.26 : EIN.w, d = k === 'pult' ? 1.86 : TI[k]; if (u < .01) return; const weg = 1 - u, dx = k === 'pult' ? 0 : Math.sign(x) * weg * 9, dz = k === 'pult' ? weg * 7 : 0; group({ x: x + dx + Math.sign(x) * klick(p, i, L.length + 2, .36), z: z + dz, y: .20 * a, rx: .10 * a }, () => { box(0, -.5, 0, w, .5, d, mix(IVORY, INK, .05), { arris: .04 }); if (k === 'pult') { vorn(16.26); group({ x: -6.55 }, folge); group({ x: 6.55 }, vorrat); } else { platte(k); inhalt(k, a); } if (k !== 'pult') box(-Math.sign(x) * (w / 2 - .03), .16, 0, .05, .012, Math.min(1.6, d * .6), METAL, { ...MET, arris: 0 }); }); });
      const u = part(p.zu, .70, .30, 'io'); if (u > .01) for (const k of [...S, 'pult']) { const [x, z] = ort(k, 'netz'); kabel(own(k), k === 'pult' ? [1.2, .95, 4.45] : [Math.sign(x) * 3.82, 1.05, z], M, u, heiss(p, own(k))); } return M; } };

  /* ================= C: folding wings. A closed case opens, the country rises, the pieces come up out of the wings ================= */
  const fluegel = (hx, hz, th, a, y, fn) => group({ x: hx, z: hz, y, ry: th }, () => group({ rx: -a }, () => group({ ry: -th }, fn)));
  const C = { plan: 'netz', draw(p) { const zu = (s, d) => Math.PI * (1 - part(p.zu, s, d, 'io')), an = (L) => Math.max(...L.map((k) => p.an[k] || 0)), F = zu(0, .30), auf2 = part(p.zu, .66, .34, 'out'), hoch = (i) => -1.25 * (1 - part(p.zu, .62 + i * .03, .26, 'back')), hub = part(p.zu, .56, .26, 'out'); box(0, -.5, -.14, 8.1, .5, 9.76, mix(IVORY, INK, .05), { arris: .05 }); box(0, .004, -.14, 7.98, .02, 9.64, mix(IVORY, INK, .13), { arris: 0 }); const M = karte(p, hub, part(p.zu, .70, .26));
      for (const s of [-1, 1]) { const L = [...S, 'markt', 'regal'].filter((k) => Math.sign(ort(k, 'netz')[0]) === s), w0 = zu(.20 + (s > 0 ? .07 : 0), .36), a = w0 + .24 * an(L); fluegel(s * 4.07, -.14, s * Math.PI / 2, a, .04 + .06 * Math.min(1, w0), () => { box(s * 2.03, -.5, 0, 4.04, .5, 9.76, mix(IVORY, INK, .05), { arris: .05 }); box(s * 3.4, -.512, 0, .05, .012, 8.9, INK, { arris: 0 }); for (const q of [-3.4, 3.4]) box(s * .02, -.06, q, .30, .07, .9, METAL, { ...MET, arris: .02 }); L.forEach((k, i) => { const y = hoch(i); if (y < -1.2) return; const [x, z] = ort(k, 'netz'); fach(x - s * 4.07, z + .14, EIN.w - .16, TI[k] - .06); group({ x: x - s * 4.07, z: z + .14, y: y + .12 * (p.an[k] || 0) }, () => { platte(k, EIN.w - .16); inhalt(k, p.an[k] || 0); }); }); }); }
      const fa = F + .34 * (p.an.pult || 0); fluegel(0, 4.77, 0, fa, .04 + .58 * Math.min(1, F), () => { box(0, -.5, 1.0, 8.1, .5, 1.96, mix(IVORY, INK, .05), { arris: .05 }); cyl(0, -.55, 1.45, .30, .06, ROT, { arris: .02 }); for (const q of [-3, 3]) box(q, -.06, .02, .9, .07, .30, METAL, { ...MET, arris: .02 }); const y = hoch(3); if (y > -1.2) group({ y, z: 1.0, k: .83 }, () => pult5()); }); return M; } };

  /* ---------- where the camera stands ---------- */
  const GANZ = { box: [-8.2, 8.2, .5, -5.05, 6.65], pitch: 1.08, yaw: 0, r: VOLL }, NAH = { box: KBOX, pitch: .95, yaw: 0, r: [20, 66, 1140, 640] }, platz = (k, plan) => { if (!k) return GANZ; if (k === 'karte') return NAH; if (k === 'pult') return { box: [-5.4, 5.4, .6, -.8, 6.7], pitch: .86, yaw: 0, r: VOLL }; const [x, z] = ort(k, plan), s = Math.sign(x), zz = z < 0 && k !== 'markt' && k !== 'regal' ? [-5.0, 2.2] : [-2.3, 4.9]; return { box: s < 0 ? [-8.2, 2.8, .6, ...zz] : [-2.8, 8.2, .6, ...zz], pitch: .92, yaw: s * -.10, r: VOLL }; };
  const GROESSE = (k) => (k === 'karte' ? [4, 4.85] : k === 'pult' ? [8.1, .95] : [EIN.w / 2, TI[k] / 2]);

  /* a film that can be taken over by hand at any moment. X = the way of joining, LEN and HALT = when the film goes to which piece */
  const BAUZEIT = 3.4, greif = (X, HALT, LEN) => {
    const pose = (t) => { const an = {}; HALT.forEach(([k, a, e]) => { if (k && k !== 'karte') an[k] = Math.max(an[k] || 0, part(t, a + .25, .7, 'back') * (1 - part(t, e, .6))); }); return { zu: clamp(t / BAUZEIT), an }; };
    const fahrt = (t) => { let v = { ...GANZ, yaw: 0 }; v = mix3({ ...GANZ, pitch: X === C ? .74 : .82, yaw: -.38 }, v, part(t, .2, BAUZEIT - .4, 'io')); for (const [k, a] of HALT) { const u = part(t, a, 1.15, 'io'); if (u > 0) v = mix3(v, platz(k, X.plan), u); } return v; };
    let H = null, letzte = 0; const flach = (v) => [...v.box, v.pitch, v.yaw, ...v.r], voll = (f) => ({ box: f.slice(0, 5), pitch: f.at(-6), yaw: f.at(-5), r: f.slice(-4) });
    const hier = () => { const v = voll(H.c); return { ...v, yaw: v.yaw + H.dreh[0], pitch: clamp(v.pitch + H.dreh[1], .42, 1.35) }; };
    const sc = SC(LEN, (t) => (H ? hier() : fahrt(t)), (t, L) => { uhrzeit = H ? H.zeit : t; letzte = t; const p = H ? H.p : pose(t); grund5(L); X.draw(p); const an = H ? H.ziel : HALT.findLast(([, a, e]) => t > a && t < e)?.[0]; kopf5(an === 'markt' ? 1 : an === 'karte' ? 2 : 0);
      if (!H) for (const [k, a] of HALT) if (k && t < a + .3) { const [x, z] = ort(k, X.plan), [u, v] = auf([x, .3, z]); tipp(t, a, clamp(u, 40, 1140), clamp(v, 90, 780)); }
      const u = H ? (H.neu ? 1 : 0) : part(t, LEN - 1.6, .4); if (u > .01) teil('du', [390, 60, 400, 42], 'Jetzt du: antippen oder ziehen', { cls: 'rname gr', a: u, z: 9 }); });
    /* ---------- the hand ---------- */
    sc.hand = {
      los() { H = null; }, nimm() { if (!H) { const c = flach(fahrt(letzte)); H = { p: pose(letzte), c, cv: c.map(() => 0), av: {}, dreh: [0, 0], dv: [0, 0], zug: null, ziel: HALT.findLast(([, a, e]) => letzte > a && letzte < e)?.[0] || null, zeit: letzte, neu: 1 }; } },
      zieh(dx, dy) { H.zug = [clamp(dx * .0026, -.75, .75), clamp(dy * .0020, -.5, .3)]; H.neu = 0; }, lass() { if (H) H.zug = null; },
      /* the smallest piece under the finger; a second tap on it, or a tap on the table, goes back to the whole board */
      tipp(x, y) { let best = null, f = 1e9; for (const k of ALLE) { const [cx, cz] = ort(k, X.plan), [w, d] = GROESSE(k), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => W.R.project([cx + a * w, .15, cz + b * d])); let r = true; q.forEach((m, i) => { const n = q[(i + 1) % 4]; if ((n.x - m.x) * (y - m.y) - (n.y - m.y) * (x - m.x) < 0) r = false; }); if (r && w * d < f) { f = w * d; best = k; } } H.ziel = best === H.ziel ? null : best; H.neu = 0; return H.ziel; },
      /* one step of time; false when everything has come to rest */
      takt(dt) { if (!H) return false; H.zeit += dt; const calm = W.calm; let ruhe = H.p.zu >= 1; H.p.zu = calm ? 1 : Math.min(1, H.p.zu + dt / BAUZEIT); const n = calm ? 1 : Math.max(1, Math.ceil(dt / .008)), h = dt / n, Z = flach(platz(H.ziel, X.plan)), G = H.zug || [0, 0];
        for (let s = 0; s < n; s++) { for (const k of ALLE) { if (k === 'karte') continue; const z = H.ziel === k ? 1 : 0, v = H.p.an[k] || 0; if (calm) { H.p.an[k] = z; continue; } H.av[k] = (H.av[k] || 0) + (150 * (z - v) - 17 * (H.av[k] || 0)) * h; H.p.an[k] = v + H.av[k] * h; if (Math.abs(z - v) > .001 || Math.abs(H.av[k]) > .01) ruhe = false; }
          Z.forEach((z, i) => { if (calm) { H.c[i] = z; return; } H.cv[i] += (42 * (z - H.c[i]) - 13 * H.cv[i]) * h; H.c[i] += H.cv[i] * h; if (Math.abs(z - H.c[i]) > .002 * (i > 6 ? 100 : 1)) ruhe = false; }); G.forEach((z, i) => { if (calm) { H.dreh[i] = z; return; } H.dv[i] += (110 * (z - H.dreh[i]) - 19 * H.dv[i]) * h; H.dreh[i] += H.dv[i] * h; if (Math.abs(z - H.dreh[i]) > .001) ruhe = false; }); }
        return !ruhe || (X === B && !calm && [...S, 'pult'].includes(H.ziel)); } , get stand() { return H && { ziel: H.ziel, an: H.p.an, dreh: H.dreh }; } };
    return sc; };
  const blau = S.find((s) => own(s) === 2);
  const Q = { gefuege: {
    A: greif(A, [['regal', 3.9, 5.7], [blau, 5.8, 7.4], ['markt', 7.5, 9.1], [null, 9.2, 99]], 11.4),
    B: greif(B, [[blau, 3.9, 6.1], ['regal', 6.2, 7.8], ['pult', 7.9, 9.7], [null, 9.8, 99]], 12),
    C: greif(C, [['regal', 4.0, 5.8], ['markt', 5.9, 7.7], ['pult', 7.8, 9.3], [null, 9.4, 99]], 11.6) } };
  W.gefuege5 = Q.gefuege; return Q;
};
