/* The studio's live stage: a game played by the game's own computer players, on the production board (board15.js, gl15.js). A treatment is a choreography over the
   board's public calls (build, flow, preview, quiet, mono, camera), so an approved one moves into screen.js as it stands. clock.js gives the player its control of time.
   ?ex=build|power|finale|phase, or one of scenes.js: light|view|plants|desk|hand|open &treat=0..2 &map=de &players=4 &round=5 &p.<name>=<value>   Parent page: window.STAGE. */
import { createController } from '../studio/play.js';
import { attachCamera } from '../studio/world.js';
import { D, tween } from '../studio/director.js';
import { createBoard } from '../bauhaus/r15/board15.js';
import { createAI } from '../bauhaus/r15/ai15.js';
import { DE } from '../bauhaus/r15/mapdata.js';
import { CO_BH } from '../bauhaus/r15/tokens.js';

const q = new URLSearchParams(location.search), arg = (k, d) => q.get(k) ?? d, $ = (s) => document.querySelector(s);
const table = $('#table'), over = $('#over'), cap = $('#cap'), hud = $('#hud'), CITY = Object.fromEntries(DE.cities.map((c) => [c.id, c]));
const ex = arg('ex', 'build'), kind = { mboard: 'light', mbuild: 'build', mplay: 'build', mplants: 'plants', mfuel: 'desk', mpower: 'power', mopen: 'open', mwin: 'finale' }[ex] || ex /* model-scenes.js: the same moments on the model board */, P = { depth: { build: .6, power: .85, finale: .9 }[kind] ?? .5, lean: .5, pace: 1, hold: .8, sun: .35, warm: .5, pig: .8, turn: .72, tilt: .4 }; for (const [k, v] of q) if (k.startsWith('p.')) P[k.slice(2)] = +v;
const N = +arg('players', 4), ROUND = +arg('round', kind === 'finale' ? 99 : 5);
const wait = (ms) => tween(1, () => {}, { delay: ms, hold: S0.W.R.hold }), lerp = (a, b, k) => a + (b - a) * k, asp = () => S0.box.clientWidth / S0.box.clientHeight;

/* ---------- the game behind the picture ---------- */
const C = createController({ players: N, humans: [], seed: 4242, level: 'normal' }), AI = createAI(C.E), TAPE = []; /* every build turn so far, for the playable board */
{ const want = { build: 'PHASE_4_BUILD_CITIES', power: 'PHASE_5_BUREAUCRACY', phase: 'PHASE_4_BUILD_CITIES', plants: 'PHASE_2_SELECT_PLANT', desk: 'PHASE_3_BUY_RESOURCES', hand: 'PHASE_3_BUY_RESOURCES', light: 'PHASE_5_BUREAUCRACY', view: 'PHASE_5_BUREAUCRACY', open: 'PHASE_5_BUREAUCRACY' }[kind]; let g = 0;
  while (C.ES.fsm !== 'GAME_OVER' && !(C.ES.fsm === want && C.ES.round >= ROUND && (kind !== 'build' || C.E.queries.buildOptions(C.ES, C.ES.players[C.E.actor(C.ES)]).some((x) => ex !== 'mbuild' || (!x.jump && !x.flat && x.cost <= C.ES.players[C.E.actor(C.ES)].money)))) && g++ < 9000) { const a = AI.decide(C.ES, C.E.actor(C.ES)); if (a.type === 'BUILD' && a.cities.length) TAPE.push({ S: C.ES, pid: C.E.actor(C.ES), list: a.cities }); C.ES = C.E.apply(C.ES, a).state; } }
const ES = C.ES, V = C.view(), me = Math.max(0, C.E.actor(ES) ?? 0), co = (i) => V.players[i].co, name = (i) => ({ kohle: 'Brown', eco: 'Green', petro: 'Blue', atom: 'Yellow', netz: 'Red', recy: 'Orange' })[co(i)] || CO_BH[co(i)].name;
const RANK = [...ES.players].sort((a, b) => (b.lastPowered || 0) - (a.lastPowered || 0) || b.money - a.money || b.cities.length - a.cities.length).map((p) => p.id), WIN = ES.ranking?.[0]?.pid ?? ES.ranking?.[0]?.id ?? (typeof ES.ranking?.[0] === 'number' ? ES.ranking[0] : RANK[0]);
const OPTS = kind === 'build' ? C.E.queries.buildOptions(ES, ES.players[me]).map((x) => ({ ...x, path: x.jump || x.flat ? [] : C.E.queries.linkPath(ES, ES.players[me], x.city) })).filter((x) => x.path.length && (ex !== 'mbuild' || x.cost <= ES.players[me].money)).slice(0, 6) : [];

/* ---------- the board, fresh for every take ---------- */
let S0 = { box: table }, BASE = null, picked = OPTS[0]?.city, plates = [];
const place = () => plates.forEach(([el, id]) => { const s = S0.W.project(id); el.style.transform = `translate(${s.x}px,${s.y - 12}px) translate(-50%,-100%)`; });
function mount() { S0.W?.R.destroy(); table.replaceChildren(document.createElement('canvas')); table.style.cssText = ''; over.replaceChildren(); over.style.cssText = ''; cap.textContent = ''; plates = []; over.className = ''; D.speed = P.pace; for (const r of D.active) r.dead = true; /* a take that was cut short must not go on moving the next one */ D.active.clear(); if (EX[ex].mount && EX[ex].mount(treat) !== false) return;
  if (BASE) Object.assign(S0.W.R.look, structuredClone(BASE));
  const W = createBoard($('#table canvas'), V, { owners: ES.owners, me, chroma: () => 'A', net: () => 'C' }), cv = $('#table canvas'); if (BASE) Object.assign(W.R.look, structuredClone(BASE)); else BASE = structuredClone(Object.fromEntries(Object.entries(W.R.look).filter(([, v]) => typeof v !== 'function')));
  const cam = attachCamera(W.R, cv, { lim: W.lim, onMove: () => place(), claim: (e) => W.claim(e) }); S0 = { box: table, W, cam }; W.R.resize(); cam.set(HOME(), true); }
const HOME = () => { const { W } = S0; return EX[ex].home ? EX[ex].home() : kind === 'build' ? W.frameIds([...ES.players[me].cities, ...OPTS.map((x) => x.city)], asp()) : kind === 'power' ? { ...W.frameAll(asp()), pitch: .6, yaw: -.35 } : ex === 'phase' ? beside(W.frameAll(asp() * (1 - WA / 100)), WA) : W.frameAll(asp()); };
/* the board fills the window and the desk lies over it, so nothing is resized while things move; the camera keeps the map in the middle of what is left */
const beside = (f, w) => ({ ...f, tx: f.tx - f.dist * Math.tan(S0.W.FOV / 2) * asp() * w / 100 });
const fly = (v, ms, ease = 'inout') => { const { W, cam } = S0, f = { ...W.R.cam }; return tween(ms, (k) => { for (const n in v) if (typeof v[n] === 'number') W.R.cam[n] = cam.tgt[n] = lerp(f[n], v[n], k); W.R.invalidate(); place(); }, { ease, hold: W.R.hold }); };
/* the room's light: 0 the day the board was made in, .5 the game's own dusk, 1 a dark room */
const room = (d, ms) => { const L = S0.W.R.look, B = BASE, a = Math.min(1, d * 2), b = Math.max(0, d * 2 - 1), m3 = (x, y, k) => x.map((v, i) => lerp(v, y[i], k)), f = { key: [...L.key], sky: [...L.sky], ground: [...L.ground], amb: L.amb, board: L.board ?? 1, bloom: L.bloom, elec: L.elec ?? 1 };
  const t = { key: m3(B.key, B.key.map((v, i) => v * [.8, .7, .58][i] * (1 - .8 * b)), a), sky: m3(B.sky, [.42, .48, .66].map((v) => v * (1 - .55 * b)), a * .8), ground: B.ground.map((v) => v * (1 - .22 * a) * (1 - .6 * b)), amb: B.amb * (1 - .1 * a) * (1 - .5 * b), board: (B.board ?? 1) * (1 - .14 * a), bloom: lerp(B.bloom, .11, a), elec: lerp(B.elec ?? 1, .5, a) };
  return tween(ms, (k) => { for (const n in t) L[n] = Array.isArray(t[n]) ? m3(f[n], t[n], k) : lerp(f[n], t[n], k); S0.W.R.invalidate(); }, { ease: 'inout', hold: S0.W.R.hold }); };
const net = (i) => ES.players[i].cities, first = (i) => ({ [net(i)[0]]: 0 }), lit = (i) => S0.W.flow(net(i), co(i), first(i));
const el = (cls, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = css; over.append(e); return e; };

/* ---------- the choreographies ---------- */
const link = (o) => o.path.at(-1), lay = async (o, piece) => { const { W } = S0; for (const [a, b] of o.path.slice(0, -1)) await W.build(co(me), a, b, false); const [a, b] = link(o); if (piece) await W.build(co(me), a, b); else await W.build(co(me), a, b, false); };
const close = (o) => { const { W } = S0, f = W.frameIds(link(o), asp()), h = HOME(); return { tx: lerp(h.tx, f.tx, P.lean), tz: lerp(h.tz, f.tz, P.lean), dist: lerp(h.dist, f.dist * .7, P.lean), pitch: lerp(h.pitch, .55, P.lean), yaw: -.4 * P.lean }; };
const desk = (img, css = '') => `background-image:url(shots/${img}.jpg);background-size:100vw 100vh;${css}`, WA = 52.6, WB = 40.8; /* desk widths of the real Auction and Build screens, % */
const EX = {
  build: { dur: 4200, idle() { S0.W.setInfo(Object.fromEntries(OPTS.map((o) => [o.city, { cls: 'can', cost: o.cost, click: () => { picked = o.city; play(); } }])));
      plates = OPTS.map((o) => [el('pl', `<span>${CITY[o.city].name}</span><b>€${o.cost}</b>`), o.city]); place(); cap.textContent = 'Tap a city to build it'; },
    begin() { S0.W.setInfo({}); plates.forEach(([e]) => e.remove()); plates = []; },
    treats: [
      async (o) => lay(o, true),
      /* the line arrives, then the city it was built for: cause before effect */
      async (o) => { const { W } = S0; W.preview(o.path); fly(close(o), 900); await wait(420); await lay(o, false); W.clearPreview(); await wait(60); await W.build(co(me), null, o.city); await W.flow(link(o), co(me), { [link(o)[0]]: 0 }); await wait(P.hold * 500); await fly(HOME(), 900); },
      /* the whole network answers: the room falls on the blow, the current runs from the first city to the newcomer, daylight returns over a live network */
      async (o) => { const { W } = S0; let hit; const on = new Promise((r) => (hit = r)), f = (e) => { if (e.detail.name === 'city.snap') hit(); }; addEventListener('gm2:cue', f); const b = lay(o, true); await Promise.race([on, b]); removeEventListener('gm2:cue', f);
        const dark = room(P.depth, 420); await Promise.all([b, dark]); await W.flow([...net(me), o.city], co(me), first(me)); await wait(P.hold * 600); await room(0, 900); } ] },
  power: { dur: 6000, treats: [
      async () => { S0.W.mono(true); await wait(500); await lit(me); },
      /* the eye travels with the current, then the camera retreats until the network is one shape (P-M14) */
      async () => { const { W } = S0, ids = net(me), far = ids.slice().sort((a, b) => dist(ids[0], b) - dist(ids[0], a))[0], at = (id, k) => ({ ...W.frameIds([id], asp()), dist: HOME().dist * lerp(.75, .34, P.lean), pitch: .5, yaw: k }); room(P.depth, 900); await fly(at(ids[0], -.5), 900); const run = lit(me); await fly(at(far, .1), 1900, 'inout'); await run; await wait(P.hold * 300); await fly({ ...W.frameIds(ids, asp()), pitch: .75, yaw: -.2 }, 1300); },
      /* a dark table: companies switch on one after the other, smallest first, and the room brightens with every city supplied */
      async () => { const order = ES.players.filter((p) => p.cities.length).sort((a, b) => a.cities.length - b.cities.length).map((p) => p.id), all = order.reduce((n, i) => n + net(i).length, 0); let n = 0; await room(P.depth, 700); await wait(260);
        for (const i of order) { cap.textContent = `${name(i)}: ${net(i).length} cities`; n += net(i).length; room(lerp(P.depth, Math.min(P.depth, .5), n / all), 700); await lit(i); await wait(P.hold * 160); } cap.textContent = `${all} cities supplied`; } ] },
  finale: { dur: 7000, treats: [
      async () => { over.innerHTML = '<img class="shot" src="shots/nowend.jpg" alt="The ending in the game today">'; await wait(400); },
      /* the rivals return to stone in the order they finished; what is left standing in the dark is the winner's network */
      async () => { const { W } = S0, left = new Set(ES.players.map((p) => p.id)); room(P.depth, 1400); await wait(500); for (const i of RANK.slice().reverse().filter((i) => i !== WIN)) { left.delete(i); W.quiet([...left].map(co)); cap.textContent = name(i); await wait(420); } cap.textContent = '';
        const f = W.frameIds(net(WIN), asp()); fly({ ...f, tz: f.tz - .7 * W.K + .05 * f.dist, dist: f.dist * lerp(1.45, 1.05, P.lean), pitch: .72, yaw: .2 }, 2600); await wait(500); await lit(WIN); nameUp(); await wait(P.hold * 1000); },
      /* the opening in reverse: the object returns to its drawing. The camera climbs to plan while four bars close to the poster's frame round the live board */
      async () => { const { W } = S0; W.quiet([co(WIN)]); const f = W.frameIds(net(WIN), asp()); room(P.depth * .6, 1600); const up = fly({ ...f, pitch: 1.48, yaw: 0, dist: f.dist * 1.55, tz: f.tz - .7 * W.K + f.dist * .045 }, 1900); await wait(700);
        const bars = [['end', 'left:0;top:0;bottom:0;width:5%', 'X', -1], ['end', 'right:0;top:0;bottom:0;width:5%', 'X', 1], ['end', 'left:0;right:0;top:0;height:6%', 'Y', -1]].map(([c, s, a, d]) => [el(c, '', s), a, d]), y = el('end y', `<b>${name(WIN)}</b><span>${ES.players[WIN].lastPowered || net(WIN).length} cities supplied · round ${ES.round}</span>`, 'left:0;right:0;bottom:0;height:24%;transform:translateY(101%)');
        bars.forEach(([e, a, d]) => (e.style.transform = `translate${a}(${d * 101}%)`)); bars.forEach(([e, a, d], i) => tween(560, (k) => (e.style.transform = `translate${a}(${d * 101 * (1 - k)}%)`), { delay: i * 90, ease: 'inout', hold: W.R.hold })); await Promise.all([up, tween(640, (k) => (y.style.transform = `translateY(${101 * (1 - k)}%)`), { delay: 320, ease: 'inout', hold: W.R.hold })]); await lit(WIN); await wait(P.hold * 1000); } ] },
  phase: { dur: 2400, idle() { el('desk', `<div class="slab" style="${desk('nowauction')}"></div>`, `width:${WA}%`); }, begin() { over.replaceChildren(); }, treats: [
      async () => { const h = S0.W.R.hold, d = el('desk', `<div class="slab" style="${desk('nowauction')}"></div>`, `width:${WA}%`), p = el('post', '', desk('nowposter', 'transform:translateY(-101%)')); const go = (a, b, ms) => tween(ms, (k) => (p.style.transform = `translateY(${lerp(a, b, k)}%)`), { ease: 'inout', hold: h }); await go(-101, 0, 520);
        d.firstChild.style.cssText = desk('nowbuild'); d.style.width = WB + '%'; S0.cam.set(TO(), true); await wait(1500); await go(0, -101, 420); },
      /* the desk is five slats on one shaft: each turns over and carries the next phase on its back, while the board leans toward the work */
      async () => { const h = S0.W.R.hold, d = el('desk', [0, 1, 2, 3, 4].map((i) => `<div class="slat" style="top:${i * 20}%">${['nowauction', 'nowbuild'].map((s) => `<i style="${desk(s, `background-position:0 ${-i * 20}vh`)}"></i>`).join('')}</div>`).join(''), `width:${WA}%`); fly(TO(), 900); tween(700, (k) => (d.style.width = lerp(WA, WB, k) + '%'), { delay: 160, ease: 'inout', hold: h });
        await Promise.all([...d.children].map((s, i) => tween(520, (k) => (s.style.transform = `rotateX(${180 * k}deg)`), { delay: i * 60, ease: 'inout', hold: h }))); await wait(120); },
      /* the desk slides under the table: for a moment there is only the board, then the next desk comes out from beneath it */
      async () => { const h = S0.W.R.hold, d = el('desk', `<div class="slab" style="${desk('nowauction')}"></div>`, `width:${WA}%`), at = (k) => (d.style.transform = `translateX(${-104 * k}%)`); fly({ ...S0.W.frameAll(asp()), pitch: .7, yaw: -.36 * P.lean }, 520);
        await tween(380, (k) => at(k), { ease: 'inout', hold: h }); await wait(P.hold * 180); d.firstChild.style.cssText = desk('nowbuild'); d.style.width = WB + '%'; fly(TO(), 620); await tween(460, (k) => at(1 - k), { ease: 'inout', hold: h }); } ] },
};
const dist = (a, b) => { const g = S0.W.geom().P; return Math.hypot(g[a][0] - g[b][0], g[a][1] - g[b][1]); };
const TO = () => beside(S0.W.frameIds([...net(me), ...C.E.queries.buildOptions(ES, ES.players[me]).slice(0, 6).map((x) => x.city)], (1 - WB / 100) * asp()), WB);
const nameUp = () => { const e = el('nm', `<b>${name(WIN)}</b><span>${ES.players[WIN].lastPowered || net(WIN).length} cities supplied</span>`); tween(620, (k) => (e.style.clipPath = `inset(0 ${100 * (1 - k)}% 0 0)`), { ease: 'inout', hold: S0.W.R.hold }); };

/* ---------- the player ---------- */
let treat = +arg('treat', 0); if (!EX[ex]) { Object.assign(EX, (await import(ex === kind ? './scenes.js' : './model-scenes.js')).default({ AI, TAPE, S0: new Proxy({}, { get: (_, k) => S0[k], set: (_, k, v) => { S0[k] = v; return true; } }), C, ES, V, P, DE, CO_BH, me, co, name, net, fly, el, wait, lerp, tween, asp, table, over, cap, room, lit, base: () => BASE, treat: () => treat, play: () => play(), EX, OPTS, WIN, RANK, picked: () => picked, pick: (c) => { picked = c; }, busy: () => state === 'playing', reset: () => { plates = []; } })); }
let t0 = 0, take = 0, state = 'idle', fr = []; const dur = {};
const idle = () => { take++; state = 'idle'; mount(); EX[ex].idle?.(treat); };
function play() { const id = ++take; mount(); EX[ex].idle?.(treat); EX[ex].begin?.(); cap.textContent = ''; state = 'playing'; fr = []; t0 = CLOCK.t; CLOCK.paused = false;
  EX[ex].treats[treat](OPTS.find((o) => o.city === picked) || OPTS[0]).then(() => { if (id === take) { dur[treat] = CLOCK.t - t0; state = 'done'; } }).catch((e) => { if (id === take) { state = 'error'; cap.textContent = String(e.message || e); console.error(e); } }); }
let seekTo = null, seeking = false;
async function seek(ms) { seekTo = ms; if (seeking) return; seeking = true; try { while (seekTo != null) { const to = seekTo; seekTo = null; play(); await CLOCK.ahead(to); } } finally { seeking = false; CLOCK.paused = true; } }
const pct = (a, p) => a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;
CLOCK.onReal = (d, work) => { if (state === 'playing' && !CLOCK.paused && fr.length < 3000) fr.push([d, work]); if (hud.hidden) return; const R = S0.W?.R, cv = $('#table canvas'), f = fr.slice(-90), p = pct(f.map((x) => x[0]), .5); hud.textContent = `${p ? Math.round(1000 / p) : 0} fps\nframe ${p.toFixed(1)} ms, p95 ${pct(f.map((x) => x[0]), .95).toFixed(1)} ms\nscript ${pct(f.map((x) => x[1]), .5).toFixed(1)} ms\nboard ${cv?.width}×${cv?.height}`; };
window.STAGE = { idle, get play() { return EX[ex].api?.play || play; }, get seek() { return EX[ex].api?.seek || seek; }, show: (n) => EX[ex].api?.show(n), params: P, step: (n = 1) => { if (EX[ex].api) return EX[ex].api.step(n); CLOCK.paused = true; return n > 0 ? CLOCK.ahead(1000 / 60) : seek(Math.max(0, CLOCK.t - t0 - 1000 / 60)); },
  set(o) { if (o.treat != null) treat = o.treat; if (o.params) Object.assign(P, o.params); if (o.hud != null) hud.hidden = !o.hud; if (o.rate) CLOCK.rate = o.rate; if (o.paused != null) CLOCK.paused = o.paused; if (o.treat != null || o.params) { CLOCK.paused = false; idle(); } },
  get state() { return EX[ex].api?.state || { state, seeking, t: state === 'idle' ? 0 : CLOCK.t - t0, dur: dur[treat] || EX[ex].dur, paused: CLOCK.paused, city: CITY[picked]?.name }; },
  report: () => ({ frames: fr.length, p50: pct(fr.map((x) => x[0]), .5), p95: pct(fr.map((x) => x[0]), .95), max: Math.max(0, ...fr.map((x) => x[0])), work95: pct(fr.map((x) => x[1]), .95), slow: fr.filter((x) => x[0] > 25).length }), debug: () => ({ ES, WIN, RANK, OPTS }) };
addEventListener('resize', () => { S0.W?.R.resize(); if (state === 'idle' && !EX[ex].mount) { S0.cam.set(HOME(), true); place(); } else if (EX[ex].mount && state !== 'playing') idle(); });
idle(); document.documentElement.dataset.ready = '1';
