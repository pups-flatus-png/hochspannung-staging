/* Round 14, part two: the original night-mode game's AI is ported for Hard and Expert (level.smart): bid premiums from
   capacity gain, need, end-game nearness and rivals; opening above the minimum and jump bids; contesting the human;
   passing with spare capacity; a start city chosen by all-pairs shortest paths over the next seven cities; city picks
   that look three cities ahead and cut into rivals. Its random draws are hashed here, so a game replays identically.
   Round 14 copy (r14 only): every rival gets a play style from the original game: Baulöwe, Sparfuchs, Ökostromer, Blockierer.
   Grid Master 2 — computer opponents, round 11 ("AI opponents need to be better"): adds Expert and makes Hard sharper.
   Changes from ai.js: tighter bidding for Hard and Expert, and building toward cheap clusters instead of only the cheapest
   next city. (Fuel hoarding and fuel denial were tried and lost games in simulation, so they stay off.)
   Grid Master 2 — computer opponents. Weighted-score AI on the public engine API only
   (validate/apply/queries), three levels. Deterministic: its "noise" is hashed from the game seed,
   round and player, never Math.random. Ideas carried over from v293's AI: plant value from capacity
   gain and fuel economy, a cash reserve for building, stock-up on cheap fuel, end-game timing. */
import { RES, PAY, ST, PROMO_BY_ID } from '../../engine/engine.js';
/* round 14: personalities on top of the level. Each changes a few weights; the level still sets how disciplined a rival is. */
export const PERSONAS = {
  builder: { name: 'Baulöwe', en: 'Builder', note: 'Builds early and wide', mod: { buildGreed: .1, reserve: -2, builder: true } },
  hoarder: { name: 'Sparfuchs', en: 'Hoarder', note: 'Saves cash, strikes late', mod: { reserve: 8, buildGreed: -.1, late: true } },
  eco:     { name: 'Ökostromer', en: 'Eco fan', note: 'Wants green plants', mod: { eco: 12, buildGreed: .05 } },
  blocker: { name: 'Blockierer', en: 'Blocker', note: 'Takes the cities and plants you want', mod: { block: 3, outbid: 4 } },
};
const PKEYS = Object.keys(PERSONAS);
/* distinct styles per table, shuffled by seed; the human (or anyone with p.persona === null) has none */
export function personaOf(S, pid) { if (!S.players[pid]?.ai) return null; let k = 0; for (const x of S.players) { if (x.id === pid) break; if (x.ai) k++; }
  const key = S.seed + (S.fair ? S.map : ''), v = (q) => hash(S.seed, 'pa', q) - (S.fair && LANDSTIL[S.map]?.includes(q) ? 1 : 0); /* with S.fair the two styles that suit the country sit down first */
  if (_po.seed !== key) _po = { seed: key, order: PKEYS.slice().sort((a, b) => v(a) - v(b)) }; return _po.order[k % _po.order.length]; }
/* who feels at home where (DEC-319): savers where routes are long and dear, builders where cities lie close, blockers in narrow countries, green plants where fuel runs short or uranium ends */
const LANDSTIL = { de: ['builder', 'eco'], fr: ['hoarder', 'blocker'], it: ['blocker', 'eco'], na: ['hoarder', 'builder'], eu: ['builder', 'blocker'], au: ['hoarder', 'blocker'], br: ['eco', 'hoarder'], bw: ['builder', 'blocker'], bx: ['builder', 'eco'], ce: ['builder', 'hoarder'], cn: ['hoarder', 'builder'], es: ['blocker', 'hoarder'], ind: ['hoarder', 'eco'], jp: ['blocker', 'builder'], kr: ['blocker', 'eco'], ne: ['eco', 'hoarder'], qc: ['hoarder', 'eco'], ru: ['hoarder', 'builder'], uk: ['blocker', 'eco'] };
let _po = {}; // the last table's order: simulated games ask thousands of times

/* tuned by head-to-head simulation (see GATE-3.md): disciplined bidding is the strongest single trait */
export const LEVELS = {
  easy:   { valMul: 1.1,  reserve: 22, noise: .35, stock: false, buildGreed: .55, endAware: false, passChance: .15 },
  /* round 11, tuned by head-to-head simulation: Normal is the old Hard; Hard and Expert bid with more discipline and look ahead when building */
  normal: { valMul: .78,  reserve: 10, noise: .05, stock: false, buildGreed: .7,  endAware: true,  passChance: 0 },
  /* round 18 (q27, DEC-080): Expert is stronger: tighter cash reserve, plans for the end two rounds sooner and fears scarce fuel more
     (head-to-head vs the previous Expert, 1200 mirrored games on six maps: win share 1.13 vs 0.87) */
  /* Dec 2026: valuation retuned by self-play on all 19 maps (AI-BENCH.md); `closer` takes the end count at once when it wins */
  expert: { valMul: .44,  reserve: 3,  noise: 0,   stock: false, buildGreed: .9,  endAware: true,  passChance: 0, look: .5, premMul: .68, contW: .8, lookW: .4, closer: 1,
            smart: { g: 0, b: .96, e: 1.72, f: .5, d: .3, lo: .3, hi: 1.4, jump: .15, open: .3 }, plan: { asset: 1, inc: .15, end: 1.08, slack: .39, mul: .85, scar: 9 } },
};
/* Dec 2026: Hard plays the Expert heuristics and searches only its building (Expert searches everything, see createSearch) */
LEVELS.hard = { ...LEVELS.expert };
function hash(...xs) { let h = 2166136261; for (const x of xs) { for (const ch of String(x)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } } return ((h >>> 0) % 10000) / 10000; }

export function createAI(E) {
  const Q = E.queries;
  /* a scratch table to plan city picks on: only the city owners and p's own network are copied */
  const fork = (S, pid) => { const o = {}; for (const c in S.owners) o[c] = S.owners[c].slice(); return { ...S, owners: o, players: S.players.map(x => x.id === pid ? { ...x, cities: x.cities.slice() } : x) }; };
  const cache = new Map();
  const L = (p, S) => { const base = LEVELS[p.ai] || LEVELS.normal; const key = S ? personaOf(S, p.id) : null; if (!key) return base; const ck = p.ai + key; if (cache.has(ck)) return cache.get(ck);
    const m = PERSONAS[key].mod, o = { ...base }; for (const [k, v] of Object.entries(m)) o[k] = typeof v === 'number' && typeof base[k] === 'number' ? base[k] + v : v; cache.set(ck, o); return o; };
  const noise = (S, p, key) => 1 + (hash(S.seed, S.round, p.id, key) - .5) * 2 * L(p, S).noise;
  const fuelOf = (q) => q.type === 'hybrid' ? ['coal', 'oil'] : q.type === 'flux' ? RES : RES.includes(q.type) ? [q.type] : [];
  function fuelPrice(S, q) { if (!q.need) return 0; const fs = fuelOf(q); return Math.min(...fs.map(r => { const c = Q.buyCost(S, r, q.need); return Number.isFinite(c) ? c : 40; })); }
  /* value of owning plant n for player p, in euros */
  function plantValue(S, p, n) {
    const q = E.PLANTS[n]; if (!Q.canOwn(S, p, n)) return 0; // map rule: no nuclear plant without a city outside the nuclear-free regions
    if (L(p, S).plan && !q.mine) return planValue(S, p, n);
    if (q.mine) return Math.max(0, Math.round(Math.min(6, Math.max(2, 12 - S.round)) * q.cities * 2.5 * L(p, S).valMul * noise(S, p, 'v' + n))); // Australia: a mine is income, not capacity
    const mine = p.plants.map(x => E.PLANTS[x]).filter(x => !x.mine); const capNow = mine.reduce((a, x) => a + x.cities, 0);
    const replace = mine.length >= (S.n === 2 ? 4 : 3) ? mine.reduce((a, x) => x.cities < a.cities ? x : a) : null;
    const gain = q.cities - (replace ? replace.cities : 0); if (gain <= 0) return 0;
    const target = Math.max(p.cities.length + 3, Q.maxCities(S) + 2); const useful = Math.min(gain, Math.max(1, target - capNow));
    const runCost = fuelPrice(S, q); const roundsLeft = Math.max(2, 12 - S.round);
    const incomeGain = (PAY[Math.min(20, capNow + useful)] - PAY[Math.min(20, capNow)]);
    let v = n * .55 + useful * 6 + Math.min(roundsLeft, 6) * (incomeGain * .18) - runCost * .9 + (q.need === 0 ? 8 : 0) + (S.step === 3 ? 4 : 0);
    if (!p.plants.length) v += 10;
    const lv = L(p, S); if (lv.eco && q.need === 0) v += lv.eco; if (lv.late && S.step >= 2) v *= 1.05;
    return Math.max(0, Math.round(v * L(p, S).valMul * noise(S, p, 'v' + n)));
  }
  const reserve = (S, p) => { const lv = L(p, S); const fuel = p.plants.reduce((a, n) => a + fuelPrice(S, E.PLANTS[n]), 0); return Math.max(0, Math.round(lv.reserve + fuel * .6 + (S.step >= 2 ? 6 : 0))); }; // never negative: a style can lower a small reserve below zero, and a bid above cash is illegal

  /* ---- round 16 (DEC-055): Hard and Expert plan. A plant is worth what it adds to income in the next rounds plus the
     capacity it brings to the final count; cash that can no longer buy cities flows into capacity; building stops at
     capacity, and the game is only ended when the final count is won. ---- */
  const MAXP = (S) => S.n === 2 ? 4 : 3;
  const fuelAll = (S, p) => p.plants.reduce((a, n) => a + fuelPrice(S, E.PLANTS[n]), 0);
  const cityPrice = (S, p) => { const o = Q.buildOptions(S, p).slice(0, 4); return o.length ? o.reduce((a, x) => a + x.cost, 0) / o.length + 2 : 40; };
  const roundsLeft = (S) => Math.max(1, Math.min(8, Math.ceil((Q.rules(S).end - Q.maxCities(S)) / (S.step === 1 ? 1.6 : 2.4))));
  /* the cities this player stands on after the next build phase, if it spends `spend` first */
  const reach = (S, p, spend = 0) => Math.min(Q.rules(S).end, p.cities.length + Math.max(0, Math.floor((p.money - spend - fuelAll(S, p)) / cityPrice(S, p))));
  /* capacity the fuel in the pool can fire, however many cities */
  const fueled = (S, p) => { const q = { ...p, cities: Object.assign([...p.cities], { length: 99 }) }; /* holes, not fake ids: the nuclear-free check looks up each city */
    const o = Q.powerOptions(S, q, Q.bestPower(S, q)); return o ? o.cities : 0; };
  function planValue(S, p, n) {
    const q = E.PLANTS[n], R = Q.rules(S), pl = L(p, S).plan;
    const own = p.plants.map(x => E.PLANTS[x]).filter(x => !x.mine), capOld = own.reduce((a, x) => a + x.cities, 0);
    const out = own.length >= MAXP(S) ? own.slice().sort((a, b) => a.cities - b.cities || fuelPrice(S, b) - fuelPrice(S, a))[0] : null;
    const capNew = capOld - (out ? out.cities : 0) + q.cities; if (capNew <= capOld) return 0;
    const Lr = roundsLeft(S), c0 = p.cities.length, now = Math.max(c0 + (S.round === 1 ? 1 : 0), reach(S, p, n)), goal = R.end;
    const inc = PAY[Math.min(20, Math.min(capOld, c0))], soon = Math.min(goal, now + Math.floor(inc / cityPrice(S, p))); // two build phases ahead
    const frac = (Math.min(capNew, soon) - Math.min(capOld, soon)) / (capNew - capOld);
    const fuelD = fuelPrice(S, q) - (out ? fuelPrice(S, out) : 0);
    let v = n * (pl.asset + (1 - pl.asset) * frac);
    for (let t = 1; t <= Math.min(2, Lr - 1); t++) { const c = t === 1 ? now : soon; if (Math.min(capNew, c) > Math.min(capOld, c) || out) v += pl.inc * (PAY[Math.min(20, capNew, c)] - PAY[Math.min(20, capOld, c)] - fuelD); } // only the edge over buying a like plant later
    const fin = Math.min(capNew, goal) - Math.min(capOld, goal); v += pl.end * fin * (Lr <= 3 ? 1 : .5); // the final count is won with capacity
    const slack = p.money - n - Math.max(0, goal - c0) * cityPrice(S, p) - fuelAll(S, p) * Lr; if (slack > 0 && fin > 0) v += slack * pl.slack;
    const lv = L(p, S); if (lv.eco && q.need === 0) v += lv.eco * .5;
    if (q.need && pl.scar) { const tight = Math.min(...fuelOf(q).map(r => { // a fuel the table burns faster than the market refills starves the plant
        const dem = S.players.reduce((a, x) => a + x.plants.map(k => E.PLANTS[k]).filter(z => fuelOf(z).includes(r)).reduce((t, z) => t + z.need, 0), 0) + q.need;
        return dem / Math.max(1, S.resMarket[r] + Q.resupply(S, r)); })); if (tight > 1) v -= pl.scar * (tight - 1) * q.cities; }
    return Math.max(0, Math.round(v * pl.mul * noise(S, p, 'v' + n)));
  }

  /* ---- ported from the original game ---- */
  const rnd = (S, p, key) => hash(S.seed, S.round, p.id, key); // stands in for Math.random, deterministic
  /* whom the rivals watch most closely: the human; with S.fair (the ivory game) whoever leads instead, by cities, then by the largest plant */
  const vorn = (S) => { const [a] = S.players.filter(x => x.cities.length).sort((x, y) => y.cities.length - x.cities.length || Math.max(0, ...y.plants) - Math.max(0, ...x.plants)); return a?.id; };
  const human = (S, pid) => pid != null && (S.fair ? vorn(S) === pid : !S.players[pid]?.ai);
  function capGain(p, n) { if (E.PLANTS[n].mine) return 0; const c = E.PLANTS[n].cities, own = p.plants.filter(x => !E.PLANTS[x].mine); if (own.length < 3) return c; return Math.max(0, c - Math.min(...own.map(x => E.PLANTS[x].cities))); }
  /* the most a smart rival pays: face value plus a premium for capacity, need, the end coming, free fuel and contest */
  function smartCeiling(S, p, n) { const lv = L(p, S), sm = lv.smart, q = E.PLANTS[n]; const gain = capGain(p, n); if (gain <= 0) return -1;
    const R = Q.rules(S); const cnt = p.cities.length, cur = Q.capacity(p), mx = Math.max(...S.players.map(x => x.cities.length));
    const block = Math.max(0, Math.min(3, cnt + 2 - cur)); const endNear = Math.max(0, Math.min(1, (mx - (R.end - 7)) / 7));
    let prem = Math.min(gain, 3) * sm.g + block * sm.b + endNear * Math.min(gain, 4) * sm.e; if (q.need === 0) prem += sm.f;
    if (lv.eco) prem += q.need === 0 ? 2.5 : (q.type === 'coal' || q.type === 'uranium') ? -1.5 : 0;
    if (lv.builder) prem += q.cities >= 5 ? 1.5 : q.cities <= 2 ? -1 : 0;
    else if (q.need) { const stock = Math.max(...fuelOf(q).map(r => S.resMarket[r])); if (stock < 2 * q.need) prem -= 2; else if (stock >= 12) prem += .5; }
    if (q.cities >= 6) prem += 1;
    const rivals = S.players.filter(x => x.id !== p.id && x.money >= Q.minBid(S, n) + 2 && capGain(x, n) >= 2 && (x.cities.length >= cnt || human(S, x.id)));
    prem += Math.min(2, rivals.length) * sm.d;
    const after = p.money - n - prem - reserve(S, p); if (after < 0) prem += after * .5;
    const nz = (k) => sm.lo + rnd(S, p, k + n) * (sm.hi - sm.lo);
    prem *= nz('a') * (lv.premMul || 1); prem += (nz('j') - 1) * 2;
    return Math.max(Q.minBid(S, n), Math.round(n + prem)); }
  /* all-pairs shortest paths over the active cities, cached per map and region choice */
  let _ap = null;
  function apsp(S) { const act = Q.activeIds(S), key = act.join(','); if (_ap && _ap.key === key) return _ap;
    const n = act.length, ix = {}; act.forEach((c, i) => ix[c] = i); const Dm = Array.from({ length: n }, () => new Float64Array(n).fill(Infinity));
    for (let i = 0; i < n; i++) { Dm[i][i] = 0; for (const [to, c] of E.ADJ[act[i]] || []) { const j = ix[to]; if (j != null && c < Dm[i][j]) Dm[i][j] = c; } }
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = Dm[i][k]; if (a === Infinity) continue; for (let j = 0; j < n; j++) if (a + Dm[k][j] < Dm[i][j]) Dm[i][j] = a + Dm[k][j]; }
    return _ap = { key, act, ix, D: Dm }; }
  const freeIds = (T, A, pid) => A.act.filter(c => { const o = T.owners[c] || []; return o.length < T.step && !o.includes(pid); });
  /* greedy: the cost of the next k cities from a set, each joined by its cheapest path */
  function growCost(A, from, free, used, k, miss) { const dmin = new Float64Array(A.act.length).fill(Infinity);
    from.forEach(i => { for (let j = 0; j < dmin.length; j++) if (A.D[i][j] < dmin[j]) dmin[j] = A.D[i][j]; }); let tot = 0;
    for (let t = 0; t < k; t++) { let bj = -1, bv = Infinity; for (const c of free) { if (used.has(c)) continue; const j = A.ix[c]; if (dmin[j] < bv) { bv = dmin[j]; bj = j; } }
      if (bj < 0) { tot += miss; continue; } tot += bv; used.add(A.act[bj]); for (let j = 0; j < dmin.length; j++) if (A.D[bj][j] < dmin[j]) dmin[j] = A.D[bj][j]; }
    return tot; }
  function startCity(T, q, opts, lv) { const A = apsp(T), free = freeIds(T, A, q.id); const opp = new Set(); T.players.forEach(x => { if (x.id !== q.id) x.cities.forEach(c => opp.add(c)); });
    const K = Math.min(7, Q.rules(T).end - 1); let best = null, bs = Infinity;
    for (const o of opts.slice(0, 40)) { if (o.cost > q.money) continue; const i0 = A.ix[o.city]; if (i0 == null) continue;
      const tot = growCost(A, [i0], free, new Set([o.city]), K, 60); let crowd = 0; opp.forEach(c => { const j = A.ix[c]; if (j != null && A.D[i0][j] <= 12) crowd += 12 - A.D[i0][j]; });
      const sc = o.cost + tot + crowd * (lv.block ? 0 : .8); if (sc < bs) { bs = sc; best = o; } }
    return best; }
  function smartPick(T, q, opts, lv) { const A = apsp(T); const cand = opts.filter(x => x.cost <= opts[0].cost + 6).slice(0, 8); if (cand.length < 2) return opts[0];
    const free = freeIds(T, A, q.id); const od = T.players.filter(x => x.id !== q.id && x.cities.length).map(x => ({ h: human(T, x.id), js: x.cities.map(c => A.ix[c]).filter(j => j != null) }));
    let best = null, bs = Infinity;
    for (const o of cand) { let sc = o.cost;
      if (lv.lookW) { const set = [...q.cities, o.city].map(c => A.ix[c]).filter(j => j != null); sc += lv.lookW * growCost(A, set, free, new Set([...q.cities, o.city]), 3, 40); }
      if ((T.owners[o.city] || []).length + 1 >= T.step) { const j = A.ix[o.city]; let c = 0; od.forEach(({ h, js }) => { const d = Math.min(...js.map(i => A.D[i][j])); if (d <= 12) c += (1 - d / 14) * (h && lv.block ? 2 : 1); }); sc -= (lv.contW || 0) * c; }
      if (sc < bs) { bs = sc; best = o; } }
    return best; }

  function auctionChoose(S, p) {
    const lv = L(p, S); const opts = Q.buyable(S).filter(n => Q.canOwn(S, p, n)).map(n => ({ n, min: Q.minBid(S, n), v: plantValue(S, p, n) })).filter(o => o.min <= p.money);
    const must = Q.mustBuyR1(S, p.id);
    if (!must && !S.fair && hash(S.seed, S.round, p.id, 'pass') < lv.passChance) return { type: 'PASS', pid: p.id };
    const ok = opts.filter(o => o.v >= o.min && (must || p.money - o.min >= reserve(S, p) * .5)).sort((a, b) => (b.v - b.min) - (a.v - a.min));
    if (!ok.length) { if (must && opts.length) { const c = opts.sort((a, b) => a.min - b.min)[0]; return { type: 'OPEN', pid: p.id, plant: c.n, bid: c.min }; } return { type: 'PASS', pid: p.id }; }
    const sm = lv.smart, best = ok[0], sc = best.v - best.min + E.PLANTS[best.n].cities * 3;
    if (sm && S.round > 1 && !lv.plan) { const spare = Q.capacity(p) - p.cities.length; // the original: no plant while the old ones still cover the network
      if ((spare >= 3 && p.plants.length >= 2 && sc < 22) || (p.plants.length >= 3 && sc < 12)) return { type: 'PASS', pid: p.id }; }
    let bid = best.min; if (sm && S.round > 1) { const room = Math.min(best.v, p.money - Math.round(reserve(S, p) * .5)) - bid; if (room >= 3 && rnd(S, p, 'open' + best.n) < sm.open) bid += 1 + Math.floor(rnd(S, p, 'ob' + best.n) * Math.min(room - 1, 4)); }
    return { type: 'OPEN', pid: p.id, plant: best.n, bid };
  }
  function auctionBid(S, p) {
    const au = S.auc; if (!Q.canOwn(S, p, au.plant)) return { type: 'DROP', pid: p.id }; const v = plantValue(S, p, au.plant); const must = S.round === 1 && !p.plants.length;
    /* with S.fair only an Expert bids to make you pay more (hochtreiben/B) */ const lvB = L(p, S), treibt = !S.fair || p.ai === 'expert'; const lead = Math.max(...S.players.filter(x => x.id !== p.id).map(x => x.cities.length)); const rivalHigh = au.high != null && au.high !== p.id && S.players[au.high]?.cities.length >= lead;
    let cap = Math.min(v + (must ? 6 : 0) + (lvB.outbid && rivalHigh && treibt ? lvB.outbid : 0), p.money - (must ? 0 : Math.round(reserve(S, p) * .5)));
    // round 1: a plant is worth little without a city to power — keep ~22 € for the first city and fuel
    if (S.round === 1) cap = Math.min(cap, au.plant + 4 + Math.round(4 * (L(p, S).valMul - .78) / .32), p.money - 22);
    /* the premium is for keeping a plant from the human: against other rivals it lost games in simulation (54% vs 48% wins without it) */
    const sm = lvB.smart; if (sm && treibt && S.round > 1 && human(S, au.high)) { const lim = p.money - Math.round(reserve(S, p) * .5); cap = Math.min(Math.max(cap, smartCeiling(S, p, au.plant)), lim);
      { const hg = capGain(S.players[au.high], au.plant), og = capGain(p, au.plant); const nz = sm.lo + rnd(S, p, 'h' + au.plant) * (sm.hi - sm.lo);
        if (og > 0 && nz > .45) cap = Math.max(cap, Math.min(au.plant + Math.round((1.5 + Math.min(hg, 4) * 1.1 + Math.min(og, 4) * .8 + (E.PLANTS[au.plant].need === 0 ? 1.5 : 0)) * nz), lim)); } }
    let next = au.bid + 1; if (sm && cap - au.bid >= 4 && rnd(S, p, 'jump' + au.bid) < sm.jump) next = Math.min(cap, au.bid + 2 + Math.floor(rnd(S, p, 'ji' + au.bid) * 3));
    return next <= cap ? { type: 'RAISE', pid: p.id, bid: next } : { type: 'DROP', pid: p.id };
  }
  function discard(S, p) { const keep = p.plants.map(n => E.PLANTS[n]).filter(q => !q.mine && q.n !== S.auc.newPlant).sort((a, b) => (a.cities * 15 - fuelPrice(S, a)) - (b.cities * 15 - fuelPrice(S, b)) /* give up the plant that powers least per euro of fuel (+1.2 %, three seed sets, AI-BENCH.md) */ || a.n - b.n); return { type: 'DISCARD', pid: p.id, plant: keep[0].n }; }
  /* buy enough fuel to fire everything once (cheapest mix for hybrids); hard AI stocks up when cheap */
  function buy(S, p, fill = false) {
    const lv = L(p, S); const cart = { coal: 0, oil: 0, garbage: 0, uranium: 0 }; const pool = { ...p.pool };
    const want = []; p.plants.map(n => E.PLANTS[n]).sort((a, b) => b.cities - a.cities).forEach(q => { if (q.need) want.push(q); });
    const room = lv.plan ? Math.max(1, Math.min(Q.capacity(p), reach(S, p) + 1)) - 1 : Math.max(1, Math.min(p.cities.length || 1, 99)); // plan: fuel for the cities this round's build will add
    let poweredPlan = 0;
    const tryAdd = (r, k) => { for (let i = 0; i < k; i++) { const c2 = { ...cart, [r]: cart[r] + 1 }; if (!E.validate(S, { type: 'BUY', pid: p.id, cart: c2 }).ok) return false; cart[r]++; pool[r]++; } return true; };
    for (const q of want) { if (poweredPlan >= Math.max(room, 1) + 1 && S.round > 2) break;
      const fs = fuelOf(q), multi = fs.length > 1; let missing = multi ? Math.max(0, q.need - fs.reduce((a, r) => a + pool[r], 0)) : q.need - Math.min(pool[q.type], q.need); // hybrid and flux take any of their kinds
      for (let i = 0; i < missing; i++) { const r = fs.slice().sort((a, b) => (Q.buyCost(S, a, cart[a] + 1) - Q.buyCost(S, a, cart[a])) - (Q.buyCost(S, b, cart[b] + 1) - Q.buyCost(S, b, cart[b])))[0]; if (!tryAdd(r, 1)) break; }
      if (!multi) pool[q.type] -= Math.min(pool[q.type], q.need); else { let k = q.need; for (const r of fs) { const t = Math.min(pool[r], k); pool[r] -= t; k -= t; } }
      poweredPlan += q.cities; }
    if (fill) for (const q of want) for (const r of fuelOf(q)) tryAdd(r, 2 * q.need); /* stalled endgame: stores to the brim, the legal limit stops it */
    /* with S.fair an Easy rival never passes without a reason, it errs like a person: now and then it buys fuel for two rounds and then lacks the money to build */
    if (S.fair && p.ai === 'easy' && hash(S.seed, S.round, p.id, 'viel') < .4) for (const q of want) for (const r of fuelOf(q)) tryAdd(r, q.need);
    if (lv.stock) for (const r of RES) { const pr = Q.nextPrice({ ...S, resMarket: { ...S.resMarket, [r]: S.resMarket[r] - cart[r] } }, r); if (pr != null && pr <= 3) tryAdd(r, 2); }
    if (lv.deny) for (const r of RES) { const left = S.resMarket[r] - cart[r]; if (left <= 0) continue;
      const rivalNeed = S.players.filter(x => x.id !== p.id).reduce((a, x) => a + x.plants.map(n => E.PLANTS[n]).filter(q => q.type === r).reduce((s, q) => s + q.need, 0) - x.pool[r], 0);
      if (rivalNeed > 0 && left <= rivalNeed + 1) { const pr = Q.nextPrice({ ...S, resMarket: { ...S.resMarket, [r]: left } }, r); const spend = Q.buyCost(S, r, cart[r] + 1) - Q.buyCost(S, r, cart[r]);
        if (pr != null && pr <= 6 && p.money - spend > reserve(S, p)) tryAdd(r, Math.min(2, left)); } }
    const v = E.validate(S, { type: 'BUY', pid: p.id, cart }); return v.ok ? { type: 'BUY', pid: p.id, cart } : { type: 'BUY', pid: p.id, cart: {} };
  }
  /* round 11: look one step ahead. A city is worth more when cheap, still-free cities lie next to it (room to grow);
     in step 1 a city that cuts into a rival's way out is worth a little more as well. */
  function pickCity(T, q, opts, lv) { const act = new Set(Q.activeIds(T)); const R = Q.rules(T);
    const room = (id) => (E.ADJ[id] || []).filter(([to, c]) => act.has(to) && !q.cities.includes(to) && (T.owners[to] || []).length < T.step && c <= 14).reduce((a, [, c]) => a + (16 - c), 0);
    const rivalNear = (id) => (E.ADJ[id] || []).some(([to]) => (T.owners[to] || []).some(o => o !== q.id)) ? 1 : 0;
    const top = opts.slice(0, 8); const sc = (o) => o.cost - lv.look * (room(o.city) * .35 + (T.step === 1 ? rivalNear(o.city) * (3 + (lv.block || 0) * 2) : rivalNear(o.city) * (lv.block || 0))) + (q.cities.length + 1 >= R.end ? 0 : 0);
    return top.slice().sort((a, b) => sc(a) - sc(b) || a.cost - b.cost)[0]; }
  /* build: cheapest cities while it pays (up to capacity, more near the end), keeping a reserve */
  function build(S, p) {
    const lv = L(p, S); if (lv.plan) return buildPlan(S, p, lv); const R = Q.rules(S); const cap = Q.capacity(p); const list = []; let money = p.money; const T = fork(S, p.id); const q = T.players[p.id];
    const leader = Math.max(...S.players.filter(x => x.id !== p.id).map(x => x.cities.length));
    for (let g = 0; g < 20; g++) {
      const opts = Q.buildOptions(T, q); if (!opts.length) break; const o = lv.smart ? (q.cities.length ? smartPick(T, q, opts, lv) : startCity(T, { ...q, money }, opts, lv) || opts[0]) : lv.look || lv.block ? pickCity(T, q, opts, { look: .5, ...lv }) : opts[0]; const n = q.cities.length;
      const pk = q.park ? 1 : 0, endgame = n + 1 + pk >= R.end; const triggers = endgame && lv.endAware; /* the amusement park is one more city toward the end count and the count */
      const myPow = Math.min(cap, n + 1 + pk); const rivalPow = Math.max(...S.players.filter(x => x.id !== p.id).map(x => Math.min(Q.capacity(x), Q.cityCount(x))));
      if (triggers && Math.min(fueled(S, p), n + 1 + pk) < rivalPow) break; // only end the game if we would win, counting the fuel in store, not bare capacity (audit 21 Dec: Normal ended games it then lost; +0.9 % mirrored, AI-BENCH.md)
      const race = S.step === 3 && lv.endAware && myPow >= rivalPow && n + 1 + pk <= R.end; // leading late: race to the end threshold
      // territory: early cheap connections are worth taking even beyond capacity; later, build to capacity and keep up
      const pays = n < cap + (S.step === 1 ? 2 : 1);
      const grab = S.step === 1 && o.cost <= 10 + 8 * lv.buildGreed;
      const keepUp = n < leader;
      const fuelNext = p.plants.reduce((a, x) => a + fuelPrice(S, E.PLANTS[x]), 0);
      const keep = Math.round(fuelNext * .6 + lv.reserve * (1 - lv.buildGreed * .7));
      const wantMore = (pays || grab || keepUp || race) && (n < 1 || money - o.cost >= (race ? 0 : keep));
      if (!wantMore || o.cost > money) break; if (S.round === 1 && n >= 2) break;
      if (lv.order && S.step === 1 && S.round > 1 && n >= leader + 1 && !grab && n >= cap) break;
      list.push(o.city); money -= o.cost; q.cities.push(o.city); (T.owners[o.city] ??= []).push(p.id); if (o.jump) q.jumpUsed = true;
    }
    return { type: 'BUILD', pid: p.id, cities: list };
  }
  /* the cheapest way to the end count this phase, if the cash is there, and what it would power */
  function closing(S, p) { const R = Q.rules(S), T = fork(S, p.id), q = T.players[p.id], list = []; let money = p.money;
    if (q.cities.length + (q.park || 0) < R.end - 5) return null;
    while (q.cities.length + (q.park || 0) < R.end) { const o = Q.buildOptions(T, q)[0]; if (!o || o.cost > money) return null; money -= o.cost; list.push(o.city); q.cities.push(o.city); (T.owners[o.city] ??= []).push(p.id); if (o.jump) q.jumpUsed = true; }
    return { list, money, pow: Math.min(fueled(S, p), Q.cityCount(q)) }; }
  /* what a rival can power at the final count: what it stands on, plus what its cash builds if it still builds this phase */
  const potentialOf = (S, x) => { const fc = fueled(S, x), c = Q.cityCount(x); return S.phase === 'build' && S.seq.slice(S.seqIdx + 1).includes(x.id) ? Math.min(fc, c + Math.max(0, Math.floor(x.money / cityPrice(S, x)))) : Math.min(fc, c); }; // cityCount: a rival's park is a city too
  const winsCount = (S, p, pow, cash) => { const rv = S.players.filter(x => x.id !== p.id), rb = Math.max(...rv.map(x => potentialOf(S, x))); return pow > rb || (pow === rb && cash >= Math.max(...rv.map(x => x.money))); };
  /* a stalled table (audit 21 Dec: UK seeds 2003237 and 3901867 ran 49 and 41 rounds, an AI with 2000 € and a city to spare
     waited for a win its fuel could never give): in Step 3, after two build phases without a city or from round 15, a player who
     can end the game now ends it if that wins; stockpiles fuel (buys to full stores, burns none) while fuller stores would win;
     and ends it anyway once waiting cannot change the result, so the table always finishes */
  function stalled(S, p) {
    if (S.step !== 3 || S.endTriggered || !(S.idle >= 2 || S.round >= 15)) return null;
    const c = closing(S, p); if (!c || !c.list.length) return null;
    if (winsCount(S, p, c.pow, c.money)) return { close: c.list };
    const short = p.plants.some(n => { const q = E.PLANTS[n]; return q.need && fuelOf(q).some(r => S.resMarket[r] > 0); }); /* stockpile only while the market holds my fuel */
    if (short && winsCount(S, p, Math.min(Q.capacity(p), Q.cityCount(p) + c.list.length), c.money) && c.money >= 40 && S.idle < 6 && S.round < 25) return { stock: true };
    return S.idle >= 4 || S.round >= 18 ? { close: c.list } : null; }
  /* round 16: build to capacity (one more on cheap step-1 ground), keep cash for the next plant when capacity is short,
     and end the game only if the final count is ours */
  /* island maps: when the home island has at most one city left to take, jump to the other island while it still has empty ground,
     else the network is stranded for good (UK/Ireland, seed 2003237: 550 € and no legal city from round 12) */
  function escapeIsland(opts, q, o) { if (!q.cities.length || o.flat) return o; const home = opts.filter(x => !x.flat); if (home.length > 1) return o; const away = opts.filter(x => x.flat); return away[0] || o; }
  function buildPlan(S, p, lv) {
    const R = Q.rules(S), T = fork(S, p.id), q = T.players[p.id], cap = Q.capacity(p), fuelCap = fueled(S, p); const list = []; let money = p.money;
    const rivals = S.players.filter(x => x.id !== p.id);
    const final = rivals.some(x => Q.cityCount(x) >= R.end), pk = p.park ? 1 : 0; /* the park counts as a city (audit 21 Dec: 18 of 20 Expert/Hard games ended by mistake had it) */ // someone already ended it: only powered cities count now
    const rivalBest = Math.max(...rivals.map(x => potentialOf(S, x))), rivalCash = Math.max(...rivals.map(x => x.money));
    if (lv.closer && !final) { const c = closing(S, p); if (c && (c.pow > rivalBest || (c.pow === rivalBest && c.money >= rivalCash))) return { type: 'BUILD', pid: p.id, cities: c.list }; }
    for (let g = 0; g < 20; g++) {
      const opts = Q.buildOptions(T, q); if (!opts.length) break; const n = q.cities.length;
      let o = n ? smartPick(T, q, opts, lv) : startCity(T, { ...q, money }, opts, lv) || opts[0]; if (n) o = escapeIsland(opts, q, o); if (o.cost > money) break;
      if (S.round === 1 && n >= 2) break;
      const useful = n + pk < Math.min(cap, fuelCap) || (S.round === 1 && n < 2);
      if (final) { if (!useful) break; }
      else if (n + 1 + pk >= R.end) { const mine = Math.min(cap, fuelCap, n + 1 + pk); if (mine < rivalBest || (mine === rivalBest && money - o.cost < Math.max(...rivals.map(x => x.money)))) break; } // end it only to win
      else { const grab = S.step === 1 && n <= cap && o.cost <= 10 + 8 * lv.buildGreed;
        const keepUp = S.step > 1 && n < Math.max(...rivals.map(x => x.cities.length)) - 2 && n < cap + 1;
        if (!useful && !grab && !keepUp) break;
        /* multi-round cash plan: next round's income (what the plants can power now) pays for part of the reserve, so cash is not left idle (+1.5 % heuristic win rate, AI-BENCH.md) */
        const keep = n < 1 ? 0 : Math.max(0, Math.round(lv.reserve * (1 - lv.buildGreed * .7)) - Math.floor(PAY[Math.min(20, Math.min(cap, n))] * .3));
        if (money - o.cost < keep) break; }
      list.push(o.city); money -= o.cost; q.cities.push(o.city); (T.owners[o.city] ??= []).push(p.id); if (o.jump) q.jumpUsed = true;
    }
    return { type: 'BUILD', pid: p.id, cities: list };
  }
  /* Australia: sell unless the market pays only its floor (2 €) and the game goes on: holding lets the price climb */
  function power(S, p) { const o = Q.mineOffer(S, p); return { type: 'POWER', pid: p.id, plants: Q.bestPower(S, p), ...(o ? { sell: o.price > 2 || S.endTriggered } : {}) }; }

  /* promo cards (DEC-057), the night game's valuation: an extra auction is worth a fixed sum that grows with the rounds left */
  function promoBid(S, p) { const x = S.xauc, k = PROMO_BY_ID[x.card], left = S.endTriggered ? 1 : Math.max(1, 12 - S.round);
    const v0 = { sub: 10 + Math.min(left, 6) * 2 + (Q.capacity(p) <= p.cities.length ? 4 : 0), park: 12 + Math.min(left, 5) + (Q.maxCities(S) >= Q.rules(S).end - 4 ? 6 : 0),
      contract: S.step === 1 ? 13 : 10, store: 11 + (p.plants.some(n => E.PLANTS[n].need) ? 2 : -6) }[k] || 10;
    const max = Math.min(Math.round(v0 * (L(p, S).smart ? noise(S, p, 'x' + x.card) : 1)), p.money - reserve(S, p));
    return x.high !== p.id && x.bid + 1 <= max && max >= 10 ? { type: 'XRAISE', pid: p.id, bid: Math.max(10, x.bid + 1) } : { type: 'XDROP', pid: p.id }; }
  function decide(S, pid) {
    const p = S.players[pid];
    if (S.subPick === pid) return { type: 'SUBPICK', pid, plant: p.plants.filter(n => !E.PLANTS[n].mine).sort((a, b) => E.PLANTS[b].cities - E.PLANTS[a].cities || b - a)[0] };
    if (S.xauc) return promoBid(S, p);
    switch (S.fsm) {
      case ST.SELECT: return auctionChoose(S, p);
      case ST.BID: return auctionBid(S, p);
      case ST.DISCARD: return discard(S, p);
      case ST.BUY: { const a = buy(S, p, !!stalled(S, p)?.stock); return S.resNorth ? { ...a, side: Q.sideFor(S, a.cart, p) } : a; } // Korea: the AI names its market (DEC-056)
      case ST.BUILD: { const st = stalled(S, p); if (st?.close) return { type: 'BUILD', pid: p.id, cities: st.close }; const a = build(S, p); if (!a.cities.length && S.idle >= 2) { const o = Q.buildOptions(S, p)[0]; if (o && o.cost <= p.money && Q.cityCount(p) + 1 < Q.rules(S).end) a.cities.push(o.city); } return a; }
      case ST.BUREAU: { const a = power(S, p); if (stalled(S, p)?.stock) { const k = { ...a, plants: a.plants.filter(n => !E.PLANTS[n].need) }; if (E.validate(S, k).ok) return k; } return a; } // stockpiling: burn no fuel, where the map allows it (India: power all you can)
    }
    return null;
  }
  /* the shared strategic evaluation: 24 numbers per player that hold expansion, capacity, fuel, cash, growth cost, turn order and the
     gap to the best rival together. Public information only (no deck, no hidden styles). NET below turns them into a chance to win. */
  function features(S) {
    const R = Q.rules(S), end = R.end, now = S.players.map(p => { const c = Q.cityCount(p), cap = Q.capacity(p), price = cityPrice(S, p), fuel = fuelAll(S, p), reachC = Math.min(end, c + Math.max(0, (p.money - fuel) / price));
      return { c, cap, price, fuel, m: p.money, fu: fueled(S, p), eco: p.plants.reduce((a, n) => a + (E.PLANTS[n].need || E.PLANTS[n].mine ? 0 : E.PLANTS[n].cities), 0), top: Math.max(0, ...p.plants), inc: PAY[Math.min(20, c, cap)], reach: reachC, pot: Math.min(cap, reachC), mines: p.plants.filter(n => E.PLANTS[n].mine).length }; });
    const left = (end - Math.max(...now.map(b => b.c))) / end;
    return now.map((b, i) => { const best = (k) => Math.max(...now.map((x, j) => j === i ? -Infinity : x[k]));
      return [b.c / end, b.cap / end, Math.min(b.c, b.cap) / end, Math.min(b.fu, end) / end, b.m / 100, b.fuel / 40, b.price / 30, b.eco / end, b.top / 50, b.inc / 100, b.reach / end, b.pot / end, S.order.indexOf(i) / (S.n - 1),
        (b.c - best('c')) / 5, (b.cap - best('cap')) / 5, (b.m - best('m')) / 100, (b.pot - best('pot')) / 5, Math.min(b.cap, end) / end, b.mines / 2, left, S.step === 2 ? 1 : 0, S.step === 3 ? 1 : 0, S.n / 6, S.round / 12]; });
  }
  return { decide, plantValue, features, stalled };
}

/* a small network, trained on self-play over all maps, 2-6 players, with and without promo cards (engine/train-value.mjs): the same score for every
   seat, compared across the table. W: inputs x hidden, hidden biases, hidden outputs, direct input weights */
export const NET = {"H":16,"W":[-0.654,-0.774,-0.63,-0.241,0.339,1.743,0.336,0.482,0.041,0.122,0.162,-0.344,1.97,-0.078,-0.018,0.18,-0.504,-0.163,0.925,2.622,0.449,-0.004,0.088,0.487,0.301,-0.061,0.142,0.427,0.92,0.107,-0.224,0.162,0.503,0.457,-0.126,-0.087,0.033,-0.414,0.107,-0.003,-0.133,0.113,0.53,-0.301,-0.24,-0.458,-0.934,0.086,-0.553,-0.235,-0.513,0.067,0.151,0.756,0.538,0.912,-0.247,0.142,-0.475,-0.141,-0.365,-0.193,-0.107,-0.344,0.127,-0.61,0.365,0.783,0.412,-0.005,-0.838,0.82,0.179,0.059,-0.215,0.864,0.397,-0.73,-0.156,0.604,0.819,0.225,0.797,-0.083,0.343,-0.209,-0.469,-0.264,-0.497,-0.3,0.436,0.097,-0.065,-0.189,-0.596,0.376,0.332,-0.867,-0.998,0.654,-0.502,-0.066,-0.331,0.229,-0.511,-0.8,-0.086,-0.622,-0.042,0.151,0.072,-0.732,0.42,-0.809,-0.178,0.393,-0.283,0.087,0.052,-0.596,0.798,0.354,0.282,0.755,0.195,-0.066,-0.274,-0.031,0.544,0.221,0.396,0.066,0.393,-0.301,-0.128,-0.481,-0.045,0.233,0.511,-0.275,-0.088,-0.034,0.244,0.031,-0.382,0.208,-0.203,-0.178,0.232,0.701,-0.044,-0.187,-0.311,-0.243,-0.445,-0.025,0.393,-0.387,-0.115,-0.144,-0.404,0.138,-0.141,-0.631,0.249,0.449,-0.272,0.631,0.646,0.738,0.338,-0.015,-0.467,-0.764,-0.771,-0.65,0.022,-0.33,0.283,0.391,-0.101,-0.031,0.207,0.338,0.322,0.834,-0.538,-0.627,0.029,-0.04,0.458,-0.935,0.546,-0.467,-0.027,-0.139,0.585,0.425,0.455,-0.453,-0.225,-0.353,0.013,-0.368,0.1,0.255,0.049,-0.518,-0.154,-0.002,-0.267,-0.128,-0.32,-0.484,-0.576,-0.037,0.671,-0.384,0.188,0.315,0.973,0.098,-0.068,-0.053,0.649,0.16,0.784,0.105,0.033,0.12,-0.01,0.084,0.08,-0.193,0.352,0.548,-0.224,0.057,-1.219,-0.172,0.846,0.163,0.313,0.301,0.529,0.227,-0.213,0.032,0.659,-0.168,0.966,-0.371,-0.112,0.404,0.255,-0.424,-0.008,-0.508,0.205,0.527,-0.347,-0.378,-0.3,-0.157,-0.924,0.071,-0.447,0.205,0.11,0.813,-0.045,0.607,-0.499,-0.107,-0.744,-0.325,-0.684,0.308,0.298,-0.049,0.393,0.023,-0.011,0.865,-0.114,0.069,-0.236,0.655,0.279,-0.133,-0.053,1.054,0.374,0.514,0.117,0.747,0.939,0.059,0.456,0.092,-0.471,0.055,-0.195,0.072,0.454,0.074,0.628,0.059,0.096,0.148,-0.607,0.271,-0.593,-0.221,-0.355,-0.121,-0.342,-0.259,0.023,0.23,-0.502,-0.107,-0.039,-0.259,0.149,-0.067,0.236,-0.045,0.353,-0.251,-0.432,1.015,-0.345,0.178,0.36,0.199,-0.605,-0.18,-0.159,-0.29,-1.305,-0.219,0.386,-0.098,0.039,-0.197,-0.332,0.628,0.273,-0.477,-0.191,-0.233,-0.16,-0.007,-0.29,-1.115,0.308,1.011,1.552,-0.492,-0.505,-0.018,-0.222,0.374,0.296,1.542,-0.412,0.462,0.314,0.828,-0.543,-0.376,0.07,-0.316,-0.207,-0.452,-0.036,-0.38,-0.179,-0.261,0.57,0.325,-0.524,0.832,0.648,-0.406,0.507,0.129,0.231,0.034,0.08,-0.473,-0.115,0.057,-0.056,0.503,-0.155,0.594,-0.37,0.243,-1.437,1.254,-0.989,0.742,0.734,0.495,-0.541,1.129,0.413,0.91,0.664,-0.655,0.728,-0.321,-1.372,-0.837,1.246,0.368,0.708,0.021,0.41,0.305,0.143,-0.443,0.29,0.409,0.555,0.393,0.121,0.119,0.037,-0.053,0.118,0.573,0.009,0,0,0,0,0]};
export function winChances(X, net = NET) { const F = X[0].length, { H, W } = net;
  const s = X.map(x => { let t = 0; for (let h = 0; h < H; h++) { let z = W[F * H + h]; for (let f = 0; f < F; f++) z += W[h * F + f] * x[f]; t += Math.tanh(z) * W[F * H + H + h]; } for (let f = 0; f < F; f++) t += W[F * H + 2 * H + f] * x[f]; return t; });
  const m = Math.max(...s), e = s.map(v => Math.exp(v - m)), sum = e.reduce((a, v) => a + v, 0); return e.map(v => v / sum); }

/* ---- search (Dec 2026): the heuristics propose, simulated futures decide. For each candidate move the rest of the game is
   played out k times with the heuristics in every seat, from worlds drawn anew from what the table can see; the move that
   wins most often is taken if it beats the heuristic's own move by `margin`. Normal does not search; Hard searches its building
   only; Expert searches plants, bids, fuel and building. Deterministic for a given state. It takes up to about a second a move,
   so the game runs it in aiworker15.js; createAI().decide stays the instant heuristic. Measured with engine/aibench.mjs (AI-BENCH.md). ---- */
/* ahead: play that many rounds on, then ask the strategic evaluation for the chance to win instead of playing to the end: far less noise per
   world, so plants, fuel, cash and growth over the next rounds are compared on more worlds. levels: rivals play at their own level in the simulated games */
const SEARCH = { hard: { k: 6, margin: .03, z: 1, only: [ST.BUILD] }, expert: { k: 24, margin: .03, z: 1, ahead: 2, levels: true } };
/* a style tips close calls, never clear ones: how much a move appeals to it, in win probability */
const TASTE = {
  builder: (a) => a.type === 'BUILD' ? .012 * Math.min(4, a.cities.length) : 0,
  hoarder: (a) => a.type === 'PASS' || a.type === 'DROP' ? .03 : a.type === 'BUILD' ? -.012 * Math.min(4, a.cities.length) : 0,
  eco: (a, S, E) => (a.type === 'OPEN' || a.type === 'RAISE') && E.PLANTS[a.plant ?? S.auc.plant].type === 'eco' ? .05 : 0,
  blocker: (a) => a.type === 'RAISE' ? .035 : 0,
};
export function createSearch(E, cfg = SEARCH) {
  const AI = createAI(E), Q = E.queries;
  const h32 = (...xs) => { let h = 2166136261; for (const x of xs) for (const ch of String(x)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* a world consistent with what the table can see: the deck's order and contents, the dice and the rivals' styles are drawn anew */
  function imagine(S, pid, k, model, levels) {
    const T = JSON.parse(JSON.stringify(S)); delete T.startEvents;
    T.seed = T.rng = h32(S.round, pid, S.fsm, S.market.join(), k);
    const r = rng(T.seed), seen = new Set([...S.market, ...S.players.flatMap(p => p.plants)]), top = Q.maxCities(S);
    const pool = Q.deckCards(S).filter(n => !seen.has(n) && n > top);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const special = S.deck.filter(c => !Number.isInteger(c) || c === 99 || PROMO_BY_ID[c]), last = S.deck[S.deck.length - 1] === 99;
    const d = pool.slice(0, S.deck.length - special.length);
    /* China's deck is stacked by the rules: up to 30 in rising order, then 31–35 with Step 3, then the rest */
    const cn = E.X.deck === 'china';
    if (cn) d.sort((a, b) => Math.min(Math.max(a, 30), 36) - Math.min(Math.max(b, 30), 36) || (a <= 30 ? a - b : 0));
    for (const c of special) if (!(c === 99 && last)) { const lo = cn && c === 99 ? d.filter(n => n <= 30).length : 0, hi = cn && c === 99 ? d.filter(n => n <= 35).length : d.length; d.splice(lo + Math.floor(r() * (hi - lo + 1)), 0, c); }
    if (last) d.push(99);
    T.deck = d; for (const p of T.players) p.ai = levels && LEVELS[p.ai] ? p.ai : model; // a human is taken for an Expert
    return T;
  }
  function finish(T, pid, stopAt = Infinity, net) {
    let g = 0; while (T.fsm !== ST.OVER && g++ < 3000) { if (T.round >= stopAt) { E.actor(T); return winChances(AI.features(T), net)[pid]; } T = E.apply(T, AI.decide(T, E.actor(T)), true).state; }
    if (T.fsm !== ST.OVER) return 0;
    if (stopAt < Infinity) return T.ranking[0] === pid ? 1 : 0; // same scale as the evaluation
    const me = T.players[pid], best = Math.max(...T.players.filter(x => x.id !== pid).map(x => x.lastPowered)), rank = T.ranking.indexOf(pid);
    return (rank === 0 ? 1 : 0) + .15 * (1 - rank / (T.n - 1)) + .02 * Math.max(-6, Math.min(6, me.lastPowered - best));
  }
  function candidates(S, p, base) {
    const out = [base], add = (a) => { if (E.validate(S, a).ok && !out.some(x => JSON.stringify(x) === JSON.stringify(a))) out.push(a); }, pid = p.id;
    if (S.subPick != null || S.xauc) return out;
    switch (S.fsm) {
      case ST.SELECT:
        add({ type: 'PASS', pid });
        for (const n of Q.buyable(S)) if (base.plant !== n && Q.minBid(S, n) <= p.money && AI.plantValue(S, p, n) > 0) add({ type: 'OPEN', pid, plant: n, bid: Q.minBid(S, n) });
        break;
      case ST.BID: add({ type: 'DROP', pid }); add({ type: 'RAISE', pid, bid: S.auc.bid + 1 }); break;
      case ST.DISCARD: for (const n of p.plants) if (n !== S.auc.newPlant) add({ type: 'DISCARD', pid, plant: n }); break;
      case ST.BUY: {
        const side = base.side ? { side: base.side } : {};
        add({ type: 'BUY', pid, cart: {}, ...side });
        if (E.X.india) { for (const r of RES) add({ type: 'BUY', pid, cart: { [r]: 1 } }); break; }
        for (const times of [1, 2]) { const cart = { coal: 0, oil: 0, garbage: 0, uranium: 0 }, pool = { ...p.pool };
          const ps = p.plants.map(n => E.PLANTS[n]).filter(q => q.need && !q.mine).sort((a, b) => b.cities - a.cities);
          for (let t = 1; t <= times; t++) for (const q of ps) { const fs = q.type === 'hybrid' ? ['coal', 'oil'] : q.type === 'flux' ? RES : [q.type];
            let missing = q.need * t - (fs.length > 1 ? fs.reduce((a, r) => a + pool[r], 0) : pool[q.type]);
            if (fs.length === 1) missing = ps.filter(z => z.type === q.type).reduce((a, z) => a + z.need * t, 0) - pool[q.type];
            while (missing-- > 0) { let best = null, bc = Infinity;
              for (const r of fs) { const c = { ...cart, [r]: cart[r] + 1 }; if (!E.validate(S, { type: 'BUY', pid, cart: c, ...side }).ok) continue; const cost = Q.buyCost(S, r, cart[r] + 1) - Q.buyCost(S, r, cart[r]); if (cost < bc) { bc = cost; best = r; } }
              if (!best) break; cart[best]++; pool[best]++; } }
          add({ type: 'BUY', pid, cart, ...side }); }
        break; }
      case ST.BUILD: {
        const chain = (first) => { const T = JSON.parse(JSON.stringify(S)), q = T.players[pid], list = []; let money = p.money;
          const order = first.slice();
          for (let g = 0; g < 12; g++) { const opts = Q.buildOptions(T, q); let o = order.length ? opts.find(x => x.city === order.shift()) : opts[0]; if (!o) o = opts[0]; if (!o || o.cost > money) break;
            list.push(o.city); money -= o.cost; q.cities.push(o.city); (T.owners[o.city] ??= []).push(pid); if (o.jump) q.jumpUsed = true; }
          return list; };
        const full = chain(base.cities);
        for (let k = 0; k <= full.length; k++) add({ type: 'BUILD', pid, cities: full.slice(0, k) });
        break; }
    }
    return out;
  }
  /* trace (optional, Audit Mode): filled with the heuristic move, every candidate's mean simulated value, and the pick */
  function decide(S, pid, trace, budgetMs = Infinity) {
    const t0 = Date.now(), p = S.players[pid], base = AI.decide(S, pid), c = cfg[p.ai];
    if (trace) Object.assign(trace, { level: p.ai, pid, round: S.round, fsm: S.fsm, base });
    if (!c || (c.only && !c.only.includes(S.fsm))) { if (trace) trace.note = 'heuristic move (this level does not search this phase)'; return base; }
    /* a stalled table is not up for debate: to a losing seat (or a thrifty style) one more round of waiting always looks as good as ending the game,
       so the search overruled the closing build every round and the table never finished (UK, 3 players, seed 1611935, 22 Dec) */
    if (S.fsm !== ST.SELECT && S.fsm !== ST.BID && AI.stalled(S, p)) { if (trace) trace.note = 'stalled endgame: the heuristic closes it or stockpiles'; return base; }
    const style = personaOf(S, pid), taste = (x) => (style ? TASTE[style](x.a, S, E) : 0);
    let live = candidates(S, p, base).map(a => ({ a, sum: 0, n: 0, v: [] }));
    if (live.length < 2) { if (trace) trace.note = 'single candidate'; return base; }
    const all = live.slice();
    let k = 0;
    /* a table that has stopped building is played to the end: judged a few rounds ahead, waiting always looks better than losing and the game would never finish */
    const stopAt = c.ahead && !(S.step === 3 && (S.idle >= 2 || S.round >= 15)) ? S.round + c.ahead : Infinity;
    /* anytime: a slow device (iPad) stops drawing worlds when the budget is spent; every world is played for all candidates, so the means stay comparable */
    search: for (const stop of [c.k >> 2, c.k >> 1, c.k]) {
      for (; k < stop; k++) { if (k >= Math.max(1, c.k >> 2) && Date.now() - t0 > budgetMs) break search; /* never fewer than a quarter of the worlds: fewer would only be noise */ const W = imagine(S, pid, k, c.model || 'expert', c.levels);
        for (const x of live) { let v; try { v = finish(E.apply(W, x.a).state, pid, stopAt, c.net); } catch { v = 0; } x.v[k] = v; x.sum += v; x.n++; } }
      if (stop < c.k) { const b = all[0], rest = live.filter(x => x !== b).sort((x, y) => y.sum / y.n + taste(y) - x.sum / x.n - taste(x)).slice(0, Math.max(1, Math.ceil((live.length - 1) / 2))); live = [b, ...rest]; }
    }
    /* adaptive: a rival well behind the leader takes thinner chances, one in front keeps to the safe line */
    const lead = p.cities.length - Math.max(...S.players.filter(x => x.id !== pid).map(x => x.cities.length)), margin = c.margin * (lead <= -3 ? .3 : lead >= 2 ? 1.7 : 1);
    if (!k) { if (trace) trace.note = 'out of time: heuristic move'; return base; }
    /* a change needs to beat the heuristic's move by the margin AND by `z` standard errors of the paired difference over the worlds: with more rivals the
       worlds disagree more, and a fixed margin let noise pick the move (Expert was no stronger than Hard at 5-6 players, AI-BENCH.md) */
    const b0 = all[0], bMean = b0.sum / b0.n + taste(b0), gain = (x) => { const d = []; for (let i = 0; i < x.n; i++) d.push(x.v[i] - b0.v[i]); const m = d.reduce((a, v) => a + v, 0) / d.length, sd = Math.sqrt(d.reduce((a, v) => a + (v - m) ** 2, 0) / Math.max(1, d.length - 1));
      return x.sum / x.n + taste(x) - bMean - margin - (c.z || 0) * sd / Math.sqrt(d.length); };
    let best = b0, bm = 0;
    for (const x of live) if (x !== b0 && x.n === k) { const g = gain(x); if (g > bm) { best = x; bm = g; } }
    if (trace) Object.assign(trace, { style, worlds: k, roundsAhead: stopAt < Infinity ? c.ahead : null, margin: +margin.toFixed(4), lead, chosen: best.a, changedFromHeuristic: best !== all[0],
      candidates: all.map(x => ({ a: x.a, mean: x.n ? +(x.sum / x.n).toFixed(4) : null, worlds: x.n, taste: +taste(x).toFixed(4), keptToEnd: live.includes(x) })) });
    return best.a;
  }
  return { decide, candidates, imagine };
}

/* the game's way in: the searched move from the worker, or the instant heuristic if there is no worker, it fails or it takes too long */
let worker = null, asked = 0, late = 0; const waiting = new Map();
const drop = (why) => { late++; console.warn('AI worker:', why); worker?.terminate(); worker = null; const w = [...waiting.values()]; waiting.clear(); w.forEach(f => f(null)); };
export function think(E, S, pid, limit = 8000) {
  const p = S.players[pid], c = SEARCH[p.ai], own = () => createAI(E).decide(S, pid);
  if (typeof Worker === 'undefined' || !c || S.xauc || S.subPick != null || late >= 2 || (c.only && !c.only.includes(S.fsm))) return new Promise(r => r(own())); /* two timeouts: this device cannot search, the instant heuristic plays on */
  return new Promise((done, fail) => {
    const id = ++asked; let t = 0, over = false;
    /* every path (reply, timeout, failed start or send) ends here exactly once: one validation, then the heuristic if the reply is unusable */
    const end = (a) => { if (over) return; over = true; clearTimeout(t); waiting.delete(id); let m = null; try { if (a && E.validate(S, a).ok) m = a; } catch {} try { done(m || own()); } catch (e) { fail(e); } }; /* a heuristic that throws rejects: the table stops with the game saved, it never hangs */
    waiting.set(id, end);
    try {
      if (!worker) { worker = new Worker(new URL('./aiworker15.js', import.meta.url), { type: 'module' });
        worker.onerror = (e) => drop(e.message || 'failed to start'); worker.onmessageerror = () => drop('unreadable reply');
        worker.onmessage = ({ data }) => { if (data?.a) late = 0; if (data?.error) console.warn('AI worker:', data.error); waiting.get(data?.id)?.(data?.a ?? null); }; }
      t = setTimeout(() => drop('no answer in ' + limit + ' ms'), limit);
      worker.postMessage({ id, S, pid, budget: Math.round(limit * .4) });
    } catch (e) { drop(String(e)); } /* a worker that cannot be built or sent to (Safari, CSP, a state that will not clone) never costs the turn */
  });
}
