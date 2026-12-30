/* The table: renderer, drawing modules of the approved ateliers (used in place, never copied), clock, tweens, camera and touch.
   The modules are the ones the round-10 board really draws with (found by leaving each of the 58 out in turn). */
import { mk } from '../prototypes/review-studio/werk/bau.js'; import { ST } from '../prototypes/review-studio/werk/stand.js';
import a1 from '../prototypes/review-studio/werkzwei/kit.js'; import a2 from '../prototypes/review-studio/werkzwei/werke.js'; import a3 from '../prototypes/review-studio/werkvier/ui.js'; import a4 from '../prototypes/review-studio/werkvier/konzepte.js'; import a5 from '../prototypes/review-studio/werkvier/vor.js'; import a6 from '../prototypes/review-studio/werkfuenf/brett.js'; import a7 from '../prototypes/review-studio/werkfuenf/vor.js'; import a8 from '../prototypes/review-studio/werksechs/kern.js'; import a9 from '../prototypes/review-studio/werksieben/kern.js'; import b1 from '../prototypes/review-studio/werkacht/kern.js'; import b2 from '../prototypes/review-studio/werkneun/kern.js'; import b3 from '../prototypes/review-studio/werkneun/brett.js'; import b4 from '../prototypes/review-studio/werkneun/regeln.js'; import b5 from '../prototypes/review-studio/werkzehn/kern.js'; import b6 from '../prototypes/review-studio/werkzehn/notizen.js';
import { spalte } from './pulte.js'; import { WOERTER, zeilen, w as uebersetzt, LAND } from './texte.js';

export function createTisch(canvas, over, farben) {
  ST.WORDS = WOERTER; ST.co = (i) => farben[i] || 'recy'; const W = mk(canvas, over), { R, clamp, lerp } = W;
  /* engraved words: German in the code, the chosen language on the board, never wider than the German word was planned */
  const g2 = document.createElement('canvas').getContext('2d'); g2.font = "800 100px Futura, Jost, 'Century Gothic', sans-serif"; const breit = (s) => g2.measureText(s).width / 74, roh = W.word; W.breit = (s) => breit(uebersetzt(s));
  W.word = (t, x, y, z, h, o) => { const n = uebersetzt(t); return roh(n, x, y, z, n === t ? h : h * Math.min(1, 1.3 * breit(t) / breit(n)), o); };
  W.mitWahl = true; W.tafel = () => {}; for (const f of [a1, a2, a3, a4, a5, a6, a7, a8, a9, b1, b2, b3, b4, b5, b6]) f(W); Object.assign(W.N9.LN, LAND); W.zeilen = zeilen;
  R.look.reach = 11.2; const um = W.uiMass; W.uiMass = () => um(0, 0);

  /* ---------- the clock stands still when nothing moves; then the renderer refines the picture ---------- */
  const T = { t: 0, tempo: 1, wach: true, ruhig: matchMedia('(prefers-reduced-motion: reduce)').matches }, TW = new Map(), uhr = [], EZ = W.EZ; let last = performance.now(), nach = 0;
  const wach = () => { T.wach = true; };
  const lesen = (e) => { const k = e.ms ? clamp((T.t - e.t - e.dl) / e.ms) : 1, q = EZ[e.ez](k); return [k, Array.isArray(e.b) ? e.a.map((v, i) => lerp(v, e.b[i], q)) : lerp(e.a, e.b, q)]; }, gleich = (a, b) => (Array.isArray(b) ? b.every((v, i) => Math.abs(v - a[i]) < 1e-4) : a === b);
  /* value that travels to its target by itself → [value, progress 0…1, where it came from] */
  const tw = (key, to, ms = 420, o = {}) => { let e = TW.get(key); if (T.ruhig) ms = Math.min(ms, 1); if (!e) TW.set(key, (e = { a: o.von ?? to, b: to, t: T.t, ms: o.von === undefined ? 0 : ms, dl: o.warte || 0, ez: o.ez || 'io' })); else if (!gleich(e.b, to)) { e.a = lesen(e)[1]; e.b = to; e.t = T.t; e.ms = ms; e.dl = o.warte || 0; e.ez = o.ez || 'io'; } const [k, v] = lesen(e); if (k < 1) nach = 1; return [v, k, e.a]; };
  tw.weg = (p) => { for (const k of TW.keys()) if (k.startsWith(p)) TW.delete(k); }; tw.los = (k) => TW.delete(k); tw.setz = (k, v) => TW.set(k, { a: v, b: v, t: 0, ms: 0, dl: 0, ez: 'io' });
  const warte = (ms) => new Promise((ok) => { uhr.push([T.t + (T.ruhig ? ms * .7 : ms), ok]); wach(); });

  /* ---------- camera: v = { box, pitch, yaw, r } ---------- */
  const K = { a: null, b: null, t: 0, ms: 1, zoom: 1, kipp: 0, dx: 0, dz: 0 }, mix3 = W.V7.mix3, jetzt = () => (K.a ? mix3(K.a, K.b, EZ.io(clamp((T.t - K.t) / K.ms))) : K.b);
  const blick = (v, ms = 1100) => { if (K.b && JSON.stringify(K.b) === JSON.stringify(v)) return; K.a = K.b ? jetzt() : null; K.b = v; K.t = T.t; K.ms = T.ruhig ? 1 : ms; wach(); }, kamera = () => { if (!K.b) return; if (K.a && T.t - K.t >= K.ms) K.a = null; if (K.a) nach = 1; const v = jetzt(), c = W.fit(v.box, clamp(v.pitch + K.kipp, .35, 1.45), W.uiRand(v.r), v.yaw || 0); c.dist /= K.zoom; c.tx += K.dx; c.tz += K.dz; W.cam(c); };
  let maler = null, ziele = []; W.live(true); W.scene((L) => { ziele = []; W.uiStart(); maler?.(L, T.t); W.uiEnd(); });
  const tick = (n) => { requestAnimationFrame(tick); const dt = Math.min(50, n - last); last = n; if (T.halt?.()) return; if (!T.wach && !uhr.length) return; T.t += dt * T.tempo; T.wach = false; for (let i = uhr.length - 1; i >= 0; i--) if (uhr[i][0] <= T.t) uhr.splice(i, 1)[0][1](); nach = 0; kamera(); W.touch(); zuletzt = 3; };
  /* the scene is drawn after this tick; it asks for another one by leaving nach set */
  let zuletzt = 0; const alt = R.onFrame; R.onFrame = () => { alt?.(); if (nach) T.wach = true; }; requestAnimationFrame(tick);

  /* ---------- touch: what is drawn also says where it can be touched. ziel(id, p, w, d, fn, o { halt repeats }) ---------- */
  const ziel = (id, p, w, d, fn, o = {}) => ziele.push({ id, p: H.heb ? H.heb(p) : p, w, d, fn, ...o }), wo = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const treffer = (x, y) => { let b = null; for (const z of ziele) { const a = R.project(z.p), u = R.project([z.p[0] + z.w / 2, z.p[1], z.p[2]]), v = R.project([z.p[0], z.p[1], z.p[2] + z.d / 2]), hx = Math.max(22, Math.abs(u.x - a.x)), hy = Math.max(22, Math.abs(v.y - a.y)), D = Math.hypot(Math.max(0, Math.abs(x - a.x) - hx), Math.max(0, Math.abs(y - a.y) - hy)), n = Math.hypot((x - a.x) / hx, (y - a.y) / hy); if (D < 12 && (!b || D + n < b.g)) b = { ...z, g: D + n }; } return b; };
  const H = { unten: null, leer: null }, F = new Map(); let halt = 0, weit = 0, start = null;
  canvas.addEventListener('pointerdown', (e) => { F.set(e.pointerId, wo(e)); try { canvas.setPointerCapture(e.pointerId); } catch {} if (F.size === 2) { H.unten = null; clearInterval(halt); const [a, b] = [...F.values()]; start = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), y: (a[1] + b[1]) / 2, x: (a[0] + b[0]) / 2, ...K }; wach(); return; } if (F.size > 2) return; const z = treffer(...wo(e)); weit = 0; H.unten = z; H.seit = performance.now(); if (z?.halt) { z.fn(); let i = 0; halt = setInterval(() => { if (++i > 3) z.fn(i > 14 ? 5 : 1); }, 110); } wach(); });
  canvas.addEventListener('pointermove', (e) => { const p = F.get(e.pointerId); if (!p) return; const n = wo(e); weit = Math.max(weit, Math.hypot(n[0] - p[0], n[1] - p[1])); if (F.size === 2 && start) { F.set(e.pointerId, n); const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), y = (a[1] + b[1]) / 2, x = (a[0] + b[0]) / 2, u = R.cam.dist * .32 / canvas.clientHeight; K.zoom = clamp(start.zoom * d / Math.max(40, start.d), 1, 3); if (K.zoom < 1.08) K.kipp = clamp(start.kipp + (y - start.y) / 500, -.5, .35); else { const w = 1 - 1 / K.zoom; K.dx = clamp(start.dx - (x - start.x) * u, -12 * w, 12 * w); K.dz = clamp(start.dz - (y - start.y) * u, -10 * w, 10 * w); } if (K.zoom <= 1.01) K.dx = K.dz = 0; wach(); } });
  const los = (e, ab) => { if (!F.delete(e.pointerId)) return; clearInterval(halt); if (F.size) return; const z = H.unten; H.unten = null; wach(); if (start) { start = null; /* two fingers that hardly moved leave no crooked board behind */ if (K.zoom < 1.08) Object.assign(K, { zoom: 1, dx: 0, dz: 0 }); return; } if (ab || weit > 26) return; if (z) { if (!z.halt) z.fn(); } else H.leer?.(...wo(e)); }; canvas.addEventListener('pointerup', (e) => los(e)); canvas.addEventListener('pointercancel', (e) => los(e, 1));
  /* how far a key is pressed */
  const druck = (id) => tw('druck' + id, H.unten?.id === id ? 1 : 0, H.unten?.id === id ? 70 : 220, { ez: 'out' })[0];
  addEventListener('resize', () => { R.resize(); wach(); }); new ResizeObserver(() => { R.resize(); wach(); }).observe(canvas); document.addEventListener('visibilitychange', () => { last = performance.now(); wach(); });
  return { W, T, tw, warte, wach, blick, K, ziel, H, druck, ziele: () => ziele, treffer, male: (f) => { maler = f; wach(); }, sicht0: () => { Object.assign(K, { zoom: 1, kipp: 0, dx: 0, dz: 0 }); wach(); } };
}

/* ---------- an engine state in the words of the board ---------- */
let zahl = 0;
export function createLage(W, E, M, S0, rules) {
  const { N9, N10 } = W, key = 'spiel' + ++zahl, ix = Object.fromEntries(M.cities.map((c, i) => [c.id, i])), PLN = () => Object.fromEntries(Object.values(E.PLANTS).map((p) => [p.n, [p.type, p.need, p.cities, p.mine ? 1 : 0]]));
  N9.PA[key] = { karte: M.id, name: M.name, C: M.cities.map((c) => [c.name, c.reg, c.id]), K: M.edges.map((e) => e[2]), regions: S0.regions, X: E.X, W: PLN(), preis: E.PRICES, n: S0.n, ende: rules.end };
  const g = N10.lage(key), plan = { ...g.plan }; if (S0.n > 5) plan.kl = Math.min(plan.kl, .94); if (g.u > 0) { plan.zM = W.lerp(plan.zM, 4.22, g.u); plan.kM = W.lerp(plan.kM, .74, g.u); } /* the right column keeps the same quiet margin to the edge as the mats on the left */ plan.x -= .18; plan.kA *= .94; plan.kM *= .945; g.plan = spalte(plan, S0.resNorth || E.X.australia, S0.resNorth); { /* cities that stand close together are built smaller, so that every plot keeps its own edge (dicht, round 10) */ const A = M.cities.map((_, i) => g.pt(i)), d = A.flatMap((a, i) => A.slice(i + 1).map((b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[2] - b[2])))).sort((a, b) => a - b)[3]; g.dicht = d < .60; g.kp = Math.min(g.kp, Math.max(.56, d / .70)); } const L = (l) => l.map((c) => ix[c]);
  const lage = (S) => { const PL = PLN(); S.players.forEach((p) => { if (p.sub != null && PL[p.sub]) { PL[p.sub] = [...PL[p.sub]]; PL[p.sub][2]++; } }); return { ...g, PL, mx: S.resNorth ? undefined : 2.74, s2: rules.s2, ende: rules.end, runde: S.round, stufe: S.step, order: S.order, kauf: E.queries.buyN(S), markt: S.market, tief: S.deck.length, res: S.resMarket, nord: S.resNorth || null, umk: S.umk || null, owners: Object.fromEntries(Object.entries(S.owners).filter(([, v]) => v.length).map(([c, v]) => [ix[c], v])), P: S.players.map((p) => ({ geld: p.money, c: L(p.cities), l: p.links.map(L), w: p.plants, f: p.pool, strom: p.lastPowered, park: p.park, store: p.store, contract: p.contract, sub: p.sub })) }; };
  return { lage, ix, id: (i) => M.cities[i].id };
}
