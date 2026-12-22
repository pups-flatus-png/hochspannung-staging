/* Grid Master Audit Mode, the engine side. No DOM, so the browser (audit.js, simworker.js) and Node (tools/audit-stage.mjs) run the same code.
   Everything here is deterministic: a game is its config (map, seats, seed, promos, regions) plus its actions; replay() proves it.
   Nothing here changes the game: it calls the shipped engine (engine/engine.js) and AI (bauhaus/r15/ai15.js) exactly as the game does. */
import { createEngine, ST, PROMOS } from '../engine/engine.js';
import * as AI_NOW from '../bauhaus/r15/ai15.js';

export const MAPS = ['au', 'br', 'bw', 'bx', 'ce', 'cn', 'de', 'es', 'eu', 'fr', 'ind', 'it', 'jp', 'kr', 'na', 'ne', 'qc', 'ru', 'uk'];
export const LEVELS = ['easy', 'normal', 'hard', 'expert'];
export const PHASES = { auction: ST.SELECT, bid: ST.BID, resources: ST.BUY, build: ST.BUILD, power: ST.BUREAU, end: ST.OVER };
export const PROMO_KEYS = Object.keys(PROMOS);

export function createAudit({ loadMap, ai = {} }) {
  const AIS = { current: AI_NOW, ...ai }; // AI versions by name: each exports createAI, createSearch (the game's own file)
  const engines = new Map(), pending = new Map(), games = new Map(); let seq = 0;
  const hash = (o) => { let h = 2166136261; const s = typeof o === 'string' ? o : JSON.stringify(o); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const clone = (x) => JSON.parse(JSON.stringify(x));

  async function engine(map) {
    if (engines.has(map)) return engines.get(map);
    if (!pending.has(map)) pending.set(map, loadMap(map).then((json) => { const E = createEngine({ id: map, ...json }); const e = { E, ai: {} }; engines.set(map, e); return e; }));
    return pending.get(map);
  }
  /* an AI for a seat: version "current" or a named older build; level easy|normal|hard|expert; "search" plays through createSearch, as the game's worker does */
  function brain(e, version = 'current', search = true) { const key = version + (search ? '+s' : ''); if (e.ai[key]) return e.ai[key];
    const M = AIS[version]; if (!M) throw new Error('unknown AI version ' + version + ' (have: ' + Object.keys(AIS).join(', ') + ')');
    return (e.ai[key] = search && M.createSearch ? M.createSearch(e.E) : M.createAI(e.E)); }

  const seatsOf = (n, levels) => Array.from({ length: n }, (_, i) => { const l = Array.isArray(levels) ? levels[i] : levels; return l === 'human' || l === 'external' || l == null ? null : l; });
  const norm = (cfg) => { const n = cfg.players ?? 4; return { map: cfg.map || 'de', players: n, levels: seatsOf(n, cfg.levels ?? cfg.level ?? 'expert'), seed: (cfg.seed ?? 1) >>> 0, promos: cfg.promos || [], regions: cfg.regions || null,
    versions: cfg.versions || null }; };

  async function newGame(cfg0 = {}) {
    const cfg = norm(cfg0); if (!MAPS.includes(cfg.map)) throw new Error('unknown map ' + cfg.map + ' (have: ' + MAPS.join(', ') + ')');
    if (cfg.players < 2 || cfg.players > 6) throw new Error('2 to 6 players');
    for (const k of cfg.promos) if (!PROMOS[k]) throw new Error('unknown promo ' + k + ' (have: ' + PROMO_KEYS.join(', ') + ')');
    const e = await engine(cfg.map);
    const S = e.E.newGame({ seed: cfg.seed, promos: cfg.promos, regions: cfg.regions || undefined, players: cfg.levels.map((l, i) => ({ name: 'Seat ' + i, ai: l })) });
    const g = { id: 'g' + ++seq, cfg, e, S, init: clone(S), acts: [], hashes: [], t0: Date.now() }; games.set(g.id, g); return g; }

  const summary = (g) => { const { E } = g.e, S = g.S, Q = E.queries; return { id: g.id, map: S.map, round: S.round, step: S.step, fsm: S.fsm, actor: E.actor(S), over: S.fsm === ST.OVER, regions: S.regions, endCities: Q.rules(S).end,
    market: S.market, endTriggered: S.endTriggered, actions: g.acts.length, hash: hash(S),
    players: S.players.map((p) => ({ id: p.id, ai: p.ai, money: p.money, cities: p.cities.length, plants: p.plants, capacity: Q.capacity(p), pool: p.pool, lastPowered: p.lastPowered })), ranking: S.ranking }; };

  /* what a seat may do now: exact option tables for the phases that are tables (auction, build, power), the AI's candidate moves (each checked legal) for all */
  function options(g, pid = g.e.E.actor(g.S)) {
    const { E } = g.e, S = g.S, Q = E.queries, p = S.players[pid]; if (S.fsm === ST.OVER || pid == null) return { fsm: S.fsm, note: 'game over' };
    const out = { fsm: S.fsm, pid, actor: E.actor(S), rules: { endCities: Q.rules(S).end, step: S.step, mapRules: E.X } };
    if (S.fsm === ST.SELECT) out.plants = Q.buyable(S).map((n) => ({ plant: n, minBid: Q.minBid(S, n), affordable: Q.minBid(S, n) <= p.money, canOwn: Q.canOwn(S, p, n), def: E.PLANTS[n] }));
    if (S.fsm === ST.BID) out.auction = { plant: S.auc.plant, bid: S.auc.bid, high: S.auc.high, minRaise: S.auc.bid + 1, maxBid: p.money };
    if (S.fsm === ST.BUY) out.fuel = { market: S.resMarket, pool: p.pool, caps: Q.caps(p), unitPrices: Object.fromEntries(['coal', 'oil', 'garbage', 'uranium'].map((r) => [r, [1, 2, 3, 4, 5, 6].map((k) => Q.buyCost(S, r, k, p))])), note: 'unitPrices[r][k-1] = total cost of k units' };
    if (S.fsm === ST.BUILD) out.build = Q.buildOptions(S, p);
    if (S.fsm === ST.BUREAU) out.power = { best: Q.bestPower(S, p), bestOutcome: Q.powerOptions(S, p, Q.bestPower(S, p)), capacity: Q.capacity(p) };
    try { const base = brain(g.e).decide ? brain(g.e, 'current', false).decide(S, pid) : null; const sr = brain(g.e); out.heuristicMove = base;
      out.candidates = sr.candidates && !S.xauc && S.subPick == null ? sr.candidates(S, p, base).filter((a) => E.validate(S, a).ok) : base ? [base] : []; } catch (x) { out.candidatesError = String(x); }
    return out; }

  function apply(g, a) {
    const v = g.e.E.validate(g.S, a); if (!v.ok) return { ok: false, reason: v.reason, hash: hash(g.S), rejected: a };
    const r = g.e.E.apply(g.S, a); g.S = r.state; g.acts.push(a); g.hashes.push(hash(g.S)); return { ok: true, events: r.events, summary: summary(g) }; }

  /* AI move for the seat to act (any seat, whatever its configured level, if `level` is given); trace shows candidates, scores, time */
  function decide(g, o = {}) {
    const { E } = g.e, S = g.S, pid = o.pid ?? E.actor(S), p = S.players[pid]; if (pid == null) return { error: 'game over' };
    const level = o.level || p.ai || 'expert', S2 = o.level && p.ai !== o.level ? { ...S, players: S.players.map((q) => q.id === pid ? { ...q, ai: level } : q) } : S;
    const version = o.version || 'current', br = brain(g.e, version, o.search !== false), trace = {}, t0 = performance.now();
    const a = br.decide.length >= 3 || br.candidates ? br.decide(S2, pid, trace) : br.decide(S2, pid); const ms = +(performance.now() - t0).toFixed(1);
    const legal = E.validate(S, a); return { pid, version, level, action: a, legal: legal.ok, reason: legal.ok ? undefined : legal.reason, ms, search: !!br.candidates, trace: { ...trace, base: trace.base },
      depth: br.candidates ? trace.roundsAhead ? { kind: 'Monte-Carlo playout, then strategic evaluation', worldsPerCandidate: trace.worlds ?? null, roundsAhead: trace.roundsAhead, note: 'each candidate is played that many rounds on in each imagined world (deck order redrawn from what is public; rivals at their own level), then the evaluation network gives the chance to win; fewer rounds if the game ends first' }
        : { kind: 'Monte-Carlo playout to game end', worldsPerCandidate: trace.worlds ?? null, note: 'each candidate is played to the end of the game in each imagined world (deck order redrawn from what is public)' } : { kind: 'one-ply heuristic' } }; }

  /* play the table's AI seats until cond(S) or `max` actions; a seat with no level (external) stops the run when it is to act unless auto is set */
  function run(g, { until, max = 20000, auto = false, stopAtExternal = true } = {}) {
    let n = 0; const { E } = g.e;
    while (g.S.fsm !== ST.OVER && n < max && !(until && until(g.S, E))) { const pid = E.actor(g.S), p = g.S.players[pid];
      if (!p.ai && !auto && stopAtExternal) break; const d = decide(g, { pid, level: p.ai || 'normal', search: !!p.ai || auto });
      const r = apply(g, d.action); if (!r.ok) return { stoppedBy: 'illegal AI action', detail: r, summary: summary(g) }; n++; }
    return { played: n, summary: summary(g) }; }

  /* deterministic replay: same config + actions -> same hashes. mismatches are reported with the first divergent step */
  async function replay({ cfg, acts, hashes }) {
    const g = await newGame(cfg); const bad = [];
    for (let i = 0; i < acts.length; i++) { const r = apply(g, acts[i]); if (!r.ok) { bad.push({ step: i, reason: r.reason, action: acts[i] }); break; } if (hashes && hashes[i] !== g.hashes[i]) { bad.push({ step: i, reason: 'state hash differs', want: hashes[i], got: g.hashes[i] }); break; } }
    return { ok: !bad.length, steps: g.acts.length, divergence: bad[0] || null, finalHash: hash(g.S), summary: summary(g), game: g }; }

  const record = (g) => ({ kind: 'gm-audit-replay', schema: 1, build: AIS.current ? self_build() : null, cfg: g.cfg, acts: g.acts, hashes: g.hashes, finalHash: hash(g.S), summary: summary(g) });
  const self_build = () => (typeof self !== 'undefined' && self.GM2_BUILD) || null;
  const jsonl = (g) => [JSON.stringify({ type: 'config', cfg: g.cfg, initHash: hash(g.init) }), ...g.acts.map((a, i) => JSON.stringify({ type: 'action', step: i, action: a, hash: g.hashes[i] })), JSON.stringify({ type: 'end', summary: summary(g) })].join('\n');

  /* Monte-Carlo forecast of how the table will end, from what the seat can see (deck order redrawn). Fair: never reads the hidden deck. */
  function forecast(g, { worlds = 8, pid = 0, model = 'expert' } = {}) {
    const { E } = g.e, S = g.S, sr = brain(g.e), AI = brain(g.e, 'current', false), n = S.n, wins = Array(n).fill(0), cities = Array(n).fill(0), rounds = [];
    if (!sr.imagine) return { error: 'AI version has no imagine()' };
    for (let k = 0; k < worlds; k++) { let T = sr.imagine(S, pid, k, model), gd = 0; while (T.fsm !== ST.OVER && gd++ < 4000) T = E.apply(T, AI.decide(T, E.actor(T))).state;
      if (T.fsm !== ST.OVER) continue; wins[T.ranking[0]]++; T.players.forEach((p, i) => (cities[i] += p.cities.length)); rounds.push(T.round); }
    const m = rounds.length || 1; rounds.sort((a, b) => a - b);
    /* what the Expert's own strategic evaluation says about this position (public numbers only, trained on round starts) */
    const strategic = AI.features && AIS.current.winChances && S.fsm !== ST.OVER ? AIS.current.winChances(AI.features(S)).map((x) => +x.toFixed(3)) : null;
    return { worlds: rounds.length, round: S.round, strategicEvaluation: strategic, winProbability: wins.map((w) => +(w / m).toFixed(3)), expectedCities: cities.map((c) => +(c / m).toFixed(1)), endRound: { median: rounds[Math.floor(m / 2)] ?? null, min: rounds[0] ?? null, max: rounds[rounds.length - 1] ?? null },
      method: 'playout of every seat with the heuristic AI in worlds where the unseen deck is redrawn; a model, not a promise' }; }

  /* post-mortem of a finished game: per-round forecast vs the real winner, plus decisions where a candidate beat the played move */
  async function analyze({ cfg, acts }, { worlds = 6, decisions = 'search', regretWorlds = 6, flagAbove = .06, maxDecisions = 400 } = {}) {
    const g = await newGame(cfg), rep = { forecasts: [], decisions: [], errors: [] }; let lastRound = 0, nd = 0; const Q = g.e.E.queries;
    const value = (T, pid) => { if (T.fsm !== ST.OVER) return 0; const me = T.players[pid], best = Math.max(...T.players.filter((x) => x.id !== pid).map((x) => x.lastPowered)), rank = T.ranking.indexOf(pid);
      return (rank === 0 ? 1 : 0) + .15 * (1 - rank / (T.n - 1)) + .02 * Math.max(-6, Math.min(6, me.lastPowered - best)); };
    const sr = brain(g.e), AI = brain(g.e, 'current', false);
    for (const a of acts) { const S = g.S, pid = g.e.E.actor(S);
      if (S.round !== lastRound && S.fsm === ST.SELECT) { lastRound = S.round; rep.forecasts.push({ round: S.round, maxCities: Q.maxCities(S), endCities: Q.rules(S).end, ...forecast(g, { worlds, pid: 0 }) }); }
      const p = S.players[pid]; if (decisions && p.ai && sr.candidates && nd < maxDecisions && !S.xauc && S.subPick == null && [ST.SELECT, ST.BID, ST.BUY, ST.BUILD, ST.DISCARD].includes(S.fsm)) {
        const base = AI.decide(S, pid), cands = sr.candidates(S, p, base), played = JSON.stringify(a), list = cands.some((c) => JSON.stringify(c) === played) ? cands : [...cands, a];
        const score = list.map((c) => { let sum = 0; for (let k = 0; k < regretWorlds; k++) { let T = sr.imagine(S, pid, k, 'expert'), gd = 0; try { T = g.e.E.apply(T, c).state; while (T.fsm !== ST.OVER && gd++ < 3000) T = g.e.E.apply(T, AI.decide(T, g.e.E.actor(T))).state; sum += value(T, pid); } catch {} } return sum / regretWorlds; });
        const pi = list.findIndex((c) => JSON.stringify(c) === played), best = Math.max(...score), regret = +(best - score[pi]).toFixed(3); nd++;
        if (regret >= flagAbove) rep.decisions.push({ step: g.acts.length, round: S.round, fsm: S.fsm, pid, level: p.ai, played: a, bestAlternative: list[score.indexOf(best)], playedValue: +score[pi].toFixed(3), bestValue: +best.toFixed(3), regret, candidates: list.length }); }
      const r = apply(g, a); if (!r.ok) { rep.errors.push({ step: g.acts.length, reason: r.reason }); break; } }
    const fin = summary(g); const winner = g.S.ranking?.[0] ?? null;
    return { ...rep, final: fin, winner, forecastCalibration: rep.forecasts.map((f) => ({ round: f.round, pWinner: f.winProbability?.[winner] ?? null })), decisionsChecked: nd, missedOpportunities: rep.decisions.length,
      note: 'regret = simulated value of the best candidate minus the played move (win=1, rank bonus .15, margin .02/city-powered); estimates from ' + regretWorlds + ' worlds, noisy for small gaps' }; }

  /* one full game, headless. Returns a compact result (and the replay if asked) */
  async function playGame(cfg0, { keep = false, maxActions = 30000 } = {}) {
    const g = await newGame(cfg0), t0 = performance.now(); let ms = 0, moves = 0, worst = 0, error = null; const per = {};
    const { E } = g.e;
    try { while (g.S.fsm !== ST.OVER) { if (g.acts.length > maxActions) { error = 'no end after ' + maxActions + ' actions'; break; }
        const pid = E.actor(g.S), p = g.S.players[pid], ver = g.cfg.versions?.[pid] || 'current', t1 = performance.now();
        const lv = p.ai || 'normal', br = brain(g.e, ver, true), S2 = g.S; const a = br.decide(S2, pid); const dt = performance.now() - t1; ms += dt; moves++; worst = Math.max(worst, dt); (per[pid] ??= { ms: 0, moves: 0, worst: 0 }); per[pid].ms += dt; per[pid].moves++; per[pid].worst = Math.max(per[pid].worst, dt);
        const v = E.validate(g.S, a); if (!v.ok) { error = `illegal ${JSON.stringify(a)} (${v.reason}) round ${g.S.round} ${g.S.fsm}`; break; } g.S = E.apply(g.S, a).state; g.acts.push(a); } }
    catch (x) { error = String(x.message || x); }
    const S = g.S, Q = g.e.E.queries;
    return { map: cfg0.map, n: S.n, seed: g.cfg.seed, levels: g.cfg.levels, promos: g.cfg.promos, over: S.fsm === ST.OVER, error, rounds: S.round, step: S.step, actions: g.acts.length, winner: S.ranking?.[0] ?? null, ranking: S.ranking,
      cities: S.players.map((p) => p.cities.length), powered: S.players.map((p) => p.lastPowered), money: S.players.map((p) => p.money), endCities: Q.rules(S).end, idleEnd: !!S.idleEnded || undefined, finalHash: hash(S),
      ms: Math.round(performance.now() - t0), aiMs: { total: Math.round(ms), moves, mean: +(ms / Math.max(1, moves)).toFixed(1), worst: Math.round(worst), perSeat: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, { mean: +(v.ms / v.moves).toFixed(1), worst: Math.round(v.worst) }])) },
      ...(keep ? { replay: { cfg: g.cfg, acts: g.acts } } : {}) }; }

  /* jobs for simulate/benchmark are plain data so a worker pool can run them */
  const jobsFor = ({ maps = ['de'], players = [4], games = 20, level = 'expert', seed0 = 1000, promos = [] }) => { const jobs = []; let i = 0;
    for (let k = 0; k < games; k++) { const map = maps[k % maps.length], n = players[Math.floor(k / maps.length) % players.length]; jobs.push({ map, players: n, levels: level, seed: seed0 + k * 7919, promos: Array.isArray(promos[0]) ? promos[i++ % promos.length] : promos }); }
    return jobs; };
  const aggregate = (res) => { const ok = res.filter((r) => r.over && !r.error), rounds = ok.map((r) => r.rounds).sort((a, b) => a - b), q = (p) => rounds[Math.floor(rounds.length * p)] ?? null;
    return { games: res.length, finished: ok.length, errors: res.filter((r) => r.error).map((r) => ({ map: r.map, n: r.n, seed: r.seed, error: r.error })).slice(0, 25), rounds: { min: rounds[0] ?? null, median: q(.5), p90: q(.9), max: rounds[rounds.length - 1] ?? null },
      idleEndings: res.filter((r) => r.idleEnd).length, aiMsPerMove: +(res.reduce((s, r) => s + r.aiMs.total, 0) / Math.max(1, res.reduce((s, r) => s + r.aiMs.moves, 0))).toFixed(1), worstMoveMs: Math.max(0, ...res.map((r) => r.aiMs.worst)),
      winnerSeatCounts: res.reduce((m, r) => (r.winner != null && (m[r.winner] = (m[r.winner] || 0) + 1), m), {}),
      byMap: Object.fromEntries([...new Set(res.map((r) => r.map))].map((m) => { const a = res.filter((r) => r.map === m); return [m, { games: a.length, errors: a.filter((r) => r.error).length, medianRounds: a.map((r) => r.rounds).sort((x, y) => x - y)[Math.floor(a.length / 2)] }]; })) }; };

  /* mirrored head-to-head: seed s is played twice with the AI versions' seats swapped, so seat order cancels. job.versions[pid] names the AI file; job.levels[pid] the level */
  const benchJobs = ({ a, b, maps = ['de'], players = [4], games = 20, seed0 = 9001 }) => { const jobs = [];
    for (let g = 0; g < games; g++) { const pair = g >> 1, n = players[pair % players.length], map = maps[Math.floor(pair / players.length) % maps.length], seed = seed0 + pair * 7919;
      const who = Array.from({ length: n }, (_, i) => ((i + g) % 2 ? 'a' : 'b')); jobs.push({ map, players: n, seed, who, pair, levels: who.map((w) => (w === 'a' ? a : b).level), versions: who.map((w) => (w === 'a' ? a : b).version || 'current') }); }
    return jobs; };
  const benchSummary = (res) => { const pairs = {}; let wa = 0, ms = { a: 0, b: 0 }, mv = { a: 0, b: 0 }, worst = { a: 0, b: 0 }, cities = { a: 0, b: 0 }, seats = { a: 0, b: 0 };
    for (const r of res) { if (r.error || !r.over) continue; const w = r.who[r.winner]; (pairs[r.pair] ??= []).push(w === 'a' ? 1 : 0); wa += w === 'a' ? 1 : 0;
      r.who.forEach((x, i) => { const s = r.aiMs.perSeat[i]; if (s) { ms[x] += s.mean * 1; mv[x]++; worst[x] = Math.max(worst[x], s.worst); } cities[x] += r.cities[i]; seats[x]++; }); }
    const pm = Object.values(pairs).map((v) => v.reduce((x, y) => x + y, 0) / v.length), mean = pm.reduce((x, y) => x + y, 0) / Math.max(1, pm.length), ci = 1.96 * Math.sqrt(pm.reduce((s, x) => s + (x - mean) ** 2, 0) / Math.max(1, pm.length - 1) / Math.max(1, pm.length));
    return { games: res.length, errors: res.filter((r) => r.error).length, winRateA: +mean.toFixed(3), ci95: +ci.toFixed(3), citiesPerSeat: { a: +(cities.a / Math.max(1, seats.a)).toFixed(2), b: +(cities.b / Math.max(1, seats.b)).toFixed(2) },
      meanMsPerMove: { a: +(ms.a / Math.max(1, mv.a)).toFixed(1), b: +(ms.b / Math.max(1, mv.b)).toFixed(1) }, worstMoveMs: worst, note: 'winRateA 0.5 = equal; ci95 over mirrored pairs' }; };

  /* named starting points: the same game at the same moment, every time (map, seat count, seed, AI level, phase, how late) */
  const TIMING = { early: (S) => S.round >= 2, mid: (S) => S.round >= 5, late: (S, E) => E.queries.maxCities(S) >= E.queries.rules(S).end - 3 };
  async function scenario({ map = 'de', players = 4, seed = 4242, level = 'expert', phase = 'build', timing = 'mid', promos = [], human = true }) {
    if (!PHASES[phase]) throw new Error('phase: ' + Object.keys(PHASES).join('|')); const when = typeof timing === 'number' ? (S) => S.round >= timing : TIMING[timing]; if (!when) throw new Error('timing: ' + Object.keys(TIMING).join('|') + ' or a round number');
    const g = await newGame({ map, players, seed, promos, levels: Array.from({ length: players }, (_, i) => (human && i === 0 ? 'human' : level)) }); const E = g.e.E;
    const want = PHASES[phase]; let n = 0;
    while (g.S.fsm !== ST.OVER && n++ < 30000 && !(when(g.S, E) && g.S.fsm === want && (!human || E.actor(g.S) === 0))) { const pid = E.actor(g.S), p = g.S.players[pid];
      const a = brain(g.e, 'current', false).decide(g.S, pid); if (!E.validate(g.S, a).ok) throw new Error('AI illegal in scenario'); g.S = E.apply(g.S, a).state; g.acts.push(a); g.hashes.push(hash(g.S)); }
    /* reached, or why not: the game ended first (unreachable) or the move cap ran out (timeout); never a silent stand-in state */
    g.outcome = when(g.S, E) && g.S.fsm === want && (!human || E.actor(g.S) === 0) ? 'reached' : g.S.fsm === ST.OVER && want !== ST.OVER ? 'unreachable' : g.S.fsm === ST.OVER ? 'reached' : 'timeout';
    return g; }

  return { engine, newGame, summary, options, apply, decide, run, replay, record, jsonl, forecast, analyze, playGame, jobsFor, aggregate, benchJobs, benchSummary, scenario, games, hash, brain, AIS };
}
