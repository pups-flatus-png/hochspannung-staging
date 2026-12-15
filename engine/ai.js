/* Grid Master 2 — computer opponents. Weighted-score AI on the public engine API only
   (validate/apply/queries), three levels. Deterministic: its "noise" is hashed from the game seed,
   round and player, never Math.random. Ideas carried over from v293's AI: plant value from capacity
   gain and fuel economy, a cash reserve for building, stock-up on cheap fuel, end-game timing. */
import { RES, PAY, ST } from './engine.js';

/* tuned by head-to-head simulation (see GATE-3.md): disciplined bidding is the strongest single trait */
export const LEVELS = {
  easy:   { valMul: 1.1,  reserve: 22, noise: .35, stock: false, buildGreed: .55, endAware: false, passChance: .15 },
  normal: { valMul: .92,  reserve: 14, noise: .15, stock: false, buildGreed: .8,  endAware: true,  passChance: 0 },
  hard:   { valMul: .78,  reserve: 10, noise: .05, stock: false, buildGreed: .7,  endAware: true,  passChance: 0 },
};
function hash(...xs) { let h = 2166136261; for (const x of xs) { for (const ch of String(x)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } } return ((h >>> 0) % 10000) / 10000; }

export function createAI(E) {
  const Q = E.queries;
  const L = (p) => LEVELS[p.ai] || LEVELS.normal;
  const noise = (S, p, key) => 1 + (hash(S.seed, S.round, p.id, key) - .5) * 2 * L(p).noise;
  const fuelOf = (q) => q.type === 'hybrid' ? ['coal', 'oil'] : RES.includes(q.type) ? [q.type] : [];
  function fuelPrice(S, q) { if (!q.need) return 0; const fs = fuelOf(q); return Math.min(...fs.map(r => { const c = Q.buyCost(S, r, q.need); return Number.isFinite(c) ? c : 40; })); }
  /* value of owning plant n for player p, in euros */
  function plantValue(S, p, n) {
    const q = E.PLANTS[n]; const mine = p.plants.map(x => E.PLANTS[x]); const capNow = mine.reduce((a, x) => a + x.cities, 0);
    const replace = mine.length >= (S.n === 2 ? 4 : 3) ? mine.reduce((a, x) => x.cities < a.cities ? x : a) : null;
    const gain = q.cities - (replace ? replace.cities : 0); if (gain <= 0) return 0;
    const target = Math.max(p.cities.length + 3, Q.maxCities(S) + 2); const useful = Math.min(gain, Math.max(1, target - capNow));
    const runCost = fuelPrice(S, q); const roundsLeft = Math.max(2, 12 - S.round);
    const incomeGain = (PAY[Math.min(20, capNow + useful)] - PAY[Math.min(20, capNow)]);
    let v = n * .55 + useful * 6 + Math.min(roundsLeft, 6) * (incomeGain * .18) - runCost * .9 + (q.need === 0 ? 8 : 0) + (S.step === 3 ? 4 : 0);
    if (!p.plants.length) v += 10;
    return Math.max(0, Math.round(v * L(p).valMul * noise(S, p, 'v' + n)));
  }
  const reserve = (S, p) => { const lv = L(p); const fuel = p.plants.reduce((a, n) => a + fuelPrice(S, E.PLANTS[n]), 0); return Math.round(lv.reserve + fuel * .6 + (S.step >= 2 ? 6 : 0)); };

  function auctionChoose(S, p) {
    const lv = L(p); const opts = Q.buyable(S).map(n => ({ n, min: Q.minBid(S, n), v: plantValue(S, p, n) })).filter(o => o.min <= p.money);
    const must = Q.mustBuyR1(S, p.id);
    if (!must && hash(S.seed, S.round, p.id, 'pass') < lv.passChance) return { type: 'PASS', pid: p.id };
    const ok = opts.filter(o => o.v >= o.min && (must || p.money - o.min >= reserve(S, p) * .5)).sort((a, b) => (b.v - b.min) - (a.v - a.min));
    if (!ok.length) { if (must && opts.length) { const c = opts.sort((a, b) => a.min - b.min)[0]; return { type: 'OPEN', pid: p.id, plant: c.n, bid: c.min }; } return { type: 'PASS', pid: p.id }; }
    return { type: 'OPEN', pid: p.id, plant: ok[0].n, bid: ok[0].min };
  }
  function auctionBid(S, p) {
    const au = S.auc; const v = plantValue(S, p, au.plant); const must = S.round === 1 && !p.plants.length;
    let cap = Math.min(v + (must ? 6 : 0), p.money - (must ? 0 : Math.round(reserve(S, p) * .5)));
    // round 1: a plant is worth little without a city to power — keep ~22 € for the first city and fuel
    if (S.round === 1) cap = Math.min(cap, au.plant + 4 + Math.round(4 * (L(p).valMul - .78) / .32), p.money - 22);
    const next = au.bid + 1; return next <= cap ? { type: 'RAISE', pid: p.id, bid: next } : { type: 'DROP', pid: p.id };
  }
  function discard(S, p) { const keep = p.plants.map(n => E.PLANTS[n]).sort((a, b) => a.cities - b.cities || a.n - b.n); return { type: 'DISCARD', pid: p.id, plant: keep[0].n }; }
  /* buy enough fuel to fire everything once (cheapest mix for hybrids); hard AI stocks up when cheap */
  function buy(S, p) {
    const lv = L(p); const cart = { coal: 0, oil: 0, garbage: 0, uranium: 0 }; const pool = { ...p.pool };
    const want = []; p.plants.map(n => E.PLANTS[n]).sort((a, b) => b.cities - a.cities).forEach(q => { if (q.need) want.push(q); });
    const room = Math.max(1, Math.min(p.cities.length || 1, 99));
    let poweredPlan = 0;
    const tryAdd = (r, k) => { for (let i = 0; i < k; i++) { const c2 = { ...cart, [r]: cart[r] + 1 }; if (!E.validate(S, { type: 'BUY', pid: p.id, cart: c2 }).ok) return false; cart[r]++; pool[r]++; } return true; };
    for (const q of want) { if (poweredPlan >= Math.max(room, 1) + 1 && S.round > 2) break;
      const fs = fuelOf(q); let have = q.type === 'hybrid' ? 0 : pool[q.type]; let missing = q.need - Math.min(have, q.need);
      if (q.type === 'hybrid') { const free = pool.coal + pool.oil; missing = Math.max(0, q.need - free); }
      for (let i = 0; i < missing; i++) { const r = fs.slice().sort((a, b) => (Q.buyCost(S, a, cart[a] + 1) - Q.buyCost(S, a, cart[a])) - (Q.buyCost(S, b, cart[b] + 1) - Q.buyCost(S, b, cart[b])))[0]; if (!tryAdd(r, 1)) break; }
      if (q.type !== 'hybrid') pool[q.type] -= Math.min(pool[q.type], q.need); else { const t = Math.min(pool.coal, q.need); pool.coal -= t; pool.oil -= Math.min(pool.oil, q.need - t); }
      poweredPlan += q.cities; }
    if (lv.stock) for (const r of RES) { const pr = Q.nextPrice({ ...S, resMarket: { ...S.resMarket, [r]: S.resMarket[r] - cart[r] } }, r); if (pr != null && pr <= 3) tryAdd(r, 2); }
    const v = E.validate(S, { type: 'BUY', pid: p.id, cart }); return v.ok ? { type: 'BUY', pid: p.id, cart } : { type: 'BUY', pid: p.id, cart: {} };
  }
  /* build: cheapest cities while it pays (up to capacity, more near the end), keeping a reserve */
  function build(S, p) {
    const lv = L(p); const R = Q.rules(S); const cap = Q.capacity(p); const list = []; let money = p.money; const T = JSON.parse(JSON.stringify(S)); const q = T.players[p.id];
    const leader = Math.max(...S.players.filter(x => x.id !== p.id).map(x => x.cities.length));
    for (let g = 0; g < 20; g++) {
      const opts = Q.buildOptions(T, q); if (!opts.length) break; const o = opts[0]; const n = q.cities.length;
      const endgame = n + 1 >= R.end; const triggers = endgame && lv.endAware;
      const myPow = Math.min(cap, n + 1); const rivalPow = Math.max(...S.players.filter(x => x.id !== p.id).map(x => Math.min(Q.capacity(x), x.cities.length)));
      if (triggers && myPow < rivalPow) break; // only end the game if we would win
      const race = S.step === 3 && lv.endAware && myPow >= rivalPow && n + 1 <= R.end; // leading late: race to the end threshold
      // territory: early cheap connections are worth taking even beyond capacity; later, build to capacity and keep up
      const pays = n < cap + (S.step === 1 ? 2 : 1);
      const grab = S.step === 1 && o.cost <= 10 + 8 * lv.buildGreed;
      const keepUp = n < leader;
      const fuelNext = p.plants.reduce((a, x) => a + fuelPrice(S, E.PLANTS[x]), 0);
      const keep = Math.round(fuelNext * .6 + lv.reserve * (1 - lv.buildGreed * .7));
      const wantMore = (pays || grab || keepUp || race) && (n < 1 || money - o.cost >= (race ? 0 : keep));
      if (!wantMore || o.cost > money) break; if (S.round === 1 && n >= 2) break;
      list.push(o.city); money -= o.cost; q.cities.push(o.city); (T.owners[o.city] ??= []).push(p.id);
    }
    return { type: 'BUILD', pid: p.id, cities: list };
  }
  function power(S, p) { return { type: 'POWER', pid: p.id, plants: Q.bestPower(S, p) }; }

  function decide(S, pid) {
    const p = S.players[pid];
    switch (S.fsm) {
      case ST.SELECT: return auctionChoose(S, p);
      case ST.BID: return auctionBid(S, p);
      case ST.DISCARD: return discard(S, p);
      case ST.BUY: return buy(S, p);
      case ST.BUILD: return build(S, p);
      case ST.BUREAU: return power(S, p);
    }
    return null;
  }
  return { decide, plantValue };
}
