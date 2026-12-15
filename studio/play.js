/* GM2 — game controller: the rules engine drives the Control desk.
   Every commit in the HUD becomes an engine action (validate → apply). AI turns are decided by ai.js,
   applied to the engine, and handed to the HUD to animate from the engine's typed events. */
import { createEngine, ST, RES } from '../engine/engine.js';
import { createAI } from '../engine/ai.js';
import { DE, COMPANIES } from './state.js';
import { D, wait, cue } from './director.js';

const ROSTER = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'];
const PHASE_VIEW = { auction: 'resources', resources: 'resources', build: 'build', bureau: 'power' };
export const ENGINE = createEngine({ id: 'de', ...DE }); // the map's own id first: its special rules (engine/maprules.js) apply

export function createController(cfg = {}) {
  const E = ENGINE, AI = createAI(E), Q = E.queries;
  const n = cfg.players || 4; const humans = new Set(cfg.humans || [0]);
  const players = Array.from({ length: n }, (_, i) => { const co = ROSTER[i % ROSTER.length]; return { name: humans.has(i) ? (cfg.names?.[i] || COMPANIES[co].name) : COMPANIES[co].name, co, ai: humans.has(i) ? null : (cfg.levels?.[i] || cfg.level || 'normal') }; });
  const C = { E, Q, humans, ES: E.newGame({ seed: cfg.seed ?? (Date.now() >>> 0), players }), log: [], since: [], lastSeen: null, hud: null, running: false, autopilot: !!cfg.autopilot };
  C.lastSeen = { ...C.ES.resMarket };

  /* ---------- engine state → HUD view model ---------- */
  function allocate(p) { // distribute the player's fuel pool over the plants that can store it (display only)
    const pool = { ...p.pool }; const out = p.plants.map(n => ({ n, store: {} }));
    const take = (pl, r, cap) => { const k = Math.min(cap, pool[r]); if (k > 0) { pl.store[r] = (pl.store[r] || 0) + k; pool[r] -= k; } return k; };
    out.forEach(pl => { const q = E.PLANTS[pl.n]; if (RES.includes(q.type)) take(pl, q.type, (q.store ?? q.need * 2)); });
    out.forEach(pl => { const q = E.PLANTS[pl.n]; if (q.type === 'hybrid') { let cap = (q.store ?? q.need * 2); cap -= take(pl, 'coal', cap); take(pl, 'oil', cap); } });
    out.forEach(pl => { const q = E.PLANTS[pl.n]; if (q.type === 'flux') { let cap = q.need * 2; for (const r of RES) cap -= take(pl, r, cap); } }); // promo flux generator: any fuel
    return out;
  }
  C.view = () => {
    const S = C.ES; const actor = E.actor(S);
    const done = S.fsm === ST.SELECT || S.fsm === ST.BID || S.fsm === ST.DISCARD ? S.players.filter(p => p.done).map(p => p.id)
      : S.fsm === ST.BUY || S.fsm === ST.BUILD ? S.seq.slice(0, S.seqIdx) : S.fsm === ST.BUREAU ? S.powered.slice() : [];
    const bn = Q.buyN(S);
    return {
      round: S.round, step: S.step, phase: S.phase === 'auction' ? 'auction' : S.phase === 'resources' ? 'resources' : S.phase === 'build' ? 'build' : S.phase === 'bureau' ? 'power' : 'end',
      regions: S.regions.slice(), order: S.order.slice(), buyOrder: [...S.order].reverse(), active: actor ?? 0, done, acting: null,
      players: S.players.map(p => ({ id: p.id, co: p.co, name: p.name, human: humans.has(p.id), ai: p.ai, money: p.money, cities: p.cities.slice(), links: p.links.map(l => l.slice()), plants: allocate(p), pool: { ...p.pool }, lastPowered: p.lastPowered })),
      avail: { ...S.resMarket }, lastSeen: { ...C.lastSeen }, plantMarket: { current: S.market.slice(0, bn), future: S.market.slice(bn) },
      since: C.since.slice(-6), discount: S.discount, fsm: S.fsm, over: S.fsm === ST.OVER, ranking: S.ranking ? S.ranking.slice() : null,
    };
  };
  C.me = () => { const a = E.actor(C.ES); return humans.has(a) ? a : [...humans][0]; };
  C.isHumanTurn = () => humans.has(E.actor(C.ES));
  C.minBid = (n) => Q.minBid(C.ES, n);

  /* ---------- engine-backed queries for the HUD ---------- */
  C.quote = (city, planned) => { // cost to add `city` after the already planned cities (same rules as the engine)
    const S = JSON.parse(JSON.stringify(C.ES)); const pid = C.me(); const p = S.players[pid];
    for (const c of planned) { p.cities.push(c); (S.owners[c] ??= []).push(pid); }
    const o = Q.buildOptions(S, p).find(x => x.city === city); if (!o) return null;
    const path = Q.linkPath(S, p, city).map(([a, b]) => a); path.push(city); if (!p.cities.length) path.splice(0, path.length, city);
    return { city, link: o.conn, slot: o.slot, total: o.cost, path: p.cities.length ? path : [city] };
  };
  C.canPower = (nums) => !nums.length || !!Q.powerOptions(C.ES, C.ES.players[C.me()], nums);
  C.powerPlan = (nums) => { const o = nums.length ? Q.powerOptions(C.ES, C.ES.players[C.me()], nums) : null; const powered = o ? o.powered : 0; return { n: powered, inc: [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150][Math.min(powered, 20)], use: o ? o.use : null }; };
  C.validate = (a) => E.validate(C.ES, { ...a, pid: a.pid ?? C.me() });

  /* ---------- acting ---------- */
  function applyOne(a) { const before = C.ES; const r = E.apply(C.ES, a); C.ES = r.state; C.log.push({ a, ev: r.events }); return { before, after: r.state, events: r.events }; }
  /* a human commit: validated, applied, then the AI plays until a human is to move again */
  C.human = async (a) => {
    const act = { ...a, pid: a.pid ?? C.me() }; const v = E.validate(C.ES, act); if (!v.ok) return { ok: false, reason: v.reason };
    const r = applyOne(act); if (act.type === 'BUY' || act.type === 'BUILD') { C.since = []; } if (act.type === 'BUY') C.lastSeen = { ...C.ES.resMarket };
    await C.hud?.onEvents?.(r, true);
    await C.runAI(); return { ok: true, events: r.events };
  };
  C.runAI = async () => {
    if (C.running) return; C.running = true;
    try {
      let guard = 0;
      while (C.ES.fsm !== ST.OVER && guard++ < 4000) {
        const pid = E.actor(C.ES); if (pid == null) break;
        if (humans.has(pid) && !C.autopilot) break;
        const a = AI.decide(C.ES, pid); const r = applyOne(a); record(a, r.events);
        await C.hud?.onAI?.(a, r);
      }
    } finally { C.running = false; }
    C.hud?.sync?.(); if (C.ES.fsm === ST.OVER) C.hud?.onOver?.();
  };
  function record(a, ev) { const p = C.ES.players[a.pid]; if (!p) return;
    if (a.type === 'BUY') { const e = ev.find(x => x.type === 'ResourcesBought'); const kinds = Object.entries(e.got).map(([r, k]) => `${k} ${r}`).join(', '); C.since.push({ pid: a.pid, text: kinds ? `bought ${kinds} · ${e.cost} €` : 'bought nothing' }); }
    if (a.type === 'BUILD') { const cs = ev.filter(x => x.type === 'CityConnected'); C.since.push({ pid: a.pid, text: cs.length ? `built ${cs.length} · ${cs.reduce((s, x) => s + x.cost, 0)} €` : 'built nothing' }); }
    const won = ev.find(x => x.type === 'PlantWon'); if (won) C.since.push({ pid: won.pid, text: `won plant ${won.plant} · ${won.price} €` });
  }
  C.start = async () => { await C.runAI(); };
  C.save = () => JSON.stringify({ v: 1, cfg, ES: C.ES, since: C.since, lastSeen: C.lastSeen });
  C.load = (json) => { const d = JSON.parse(json); C.ES = d.ES; C.since = d.since || []; C.lastSeen = d.lastSeen || { ...C.ES.resMarket }; };
  return C;
}
