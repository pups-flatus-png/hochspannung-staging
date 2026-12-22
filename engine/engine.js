/* Grid Master 2 — rules engine.
   Pure ES module: no DOM, no timers, no globals. Deterministic (seeded RNG stored in the state),
   serialisable state (plain JSON), strict state machine, typed event stream.
   Base rules ported from Grid Master v293 (src/hochspannung.html "ENGINE" section, tests/rules.py):
   Power Grid with the Recharged discount rule, standard deck, 2–6 players. Map variants come later.

   Usage:
     const E = createEngine(MAP);
     let S = E.newGame({ seed: 42, players: [{ name, co, ai }] });
     const { ok, reason } = E.validate(S, action);
     const { state, events } = E.apply(S, action);   // throws IllegalAction if not valid
*/

export const RES = ['coal', 'oil', 'garbage', 'uranium'];
export const PAY = [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150];
export const SLOT_COST = [10, 15, 20];
export const STEP3 = 99;
export const RULES_N = { 2: { s2: 10, end: 21, regions: 3, remove: 8 }, 3: { s2: 7, end: 17, regions: 3, remove: 8 }, 4: { s2: 7, end: 17, regions: 4, remove: 4 }, 5: { s2: 7, end: 15, regions: 5, remove: 0 }, 6: { s2: 6, end: 14, regions: 5, remove: 0 } };
export const RESUPPLY = { 2: { coal: [3, 4, 3], oil: [2, 2, 4], garbage: [1, 2, 3], uranium: [1, 1, 1] }, 3: { coal: [4, 5, 3], oil: [2, 3, 4], garbage: [1, 2, 3], uranium: [1, 1, 1] }, 4: { coal: [5, 6, 4], oil: [3, 4, 5], garbage: [2, 3, 4], uranium: [1, 2, 2] }, 5: { coal: [5, 7, 5], oil: [4, 5, 6], garbage: [3, 3, 5], uranium: [2, 3, 2] }, 6: { coal: [7, 9, 6], oil: [5, 6, 7], garbage: [3, 5, 6], uranium: [2, 3, 3] } };
export const UMK_P = [2, 3, 4, 5, 6, 7]; // Australia: the uranium sale market, two units per space
export const MAX_PLANTS = 3; // 3–6 players
export const maxPlants = (S) => S.n === 2 ? 4 : MAX_PLANTS; // Recharged: 4 plants in a 2-player game (owner decision, Phase 3 gate)
export const ST = { SELECT: 'PHASE_2_SELECT_PLANT', BID: 'PHASE_2_BIDDING', DISCARD: 'PHASE_2_DISCARD', BUY: 'PHASE_3_BUY_RESOURCES', BUILD: 'PHASE_4_BUILD_CITIES', BUREAU: 'PHASE_5_BUREAUCRACY', OVER: 'GAME_OVER' };
const FSM_NEXT = {
  [ST.SELECT]: [ST.BID, ST.BUY, ST.SELECT],
  [ST.BID]: [ST.SELECT, ST.DISCARD, ST.BUY, ST.BID],
  [ST.DISCARD]: [ST.SELECT, ST.BUY],
  [ST.BUY]: [ST.BUY, ST.BUILD],
  [ST.BUILD]: [ST.BUILD, ST.BUREAU, ST.OVER],
  [ST.BUREAU]: [ST.BUREAU, ST.SELECT, ST.OVER],
  [ST.OVER]: [],
};
import { MAP_RULES } from './maprules.js';
/* Promo cards (DEC-057), ported from Grid Master night (hochspannung/index.html PROMOS). Shuffled face down into the plant deck
   when the setup switches them on (cfg.promos: list of keys); the espionage card has no deck card, it is always active.
   auc: revealed → an extra auction from 10 €, clockwise from the first in turn order. ev: an event. */
export const FLUX = 33.34; // plant "33⅓": minimum bid 33 €
export const PROMOS = {
  flux: { id: FLUX, kind: 'plant', name: 'Flux generator', de: 'Flux-Generator', text: 'Plant 33⅓. Burns 3 of any fuel, powers 6 cities. When revealed, the smallest plant leaves the market.' },
  sub: { id: 101, kind: 'auc', name: 'Substation', de: 'Umspannwerk', text: 'Attach it to one of your plants: that plant powers one more city.' },
  park: { id: 102, kind: 'auc', name: 'Amusement park', de: 'Freizeitpark', text: 'Counts as one more city of yours. Not a plant, takes no slot, no connection.' },
  contract: { id: 103, kind: 'auc', name: 'Supply contract', de: 'Liefervertrag', text: 'You move one place back in turn order for good: earlier to fuel and building.' },
  store: { id: 104, kind: 'auc', name: 'Warehouse', de: 'Lagerhalle', text: 'Three extra storage spaces for any fuel.' },
  tax: { id: 105, kind: 'ev', name: 'Taxes', de: 'Steuern', text: 'From Step 2: everyone pays 20 % of their cash at the next bureaucracy. In Step 1 it goes under the deck.' },
  short: { id: 106, kind: 'ev', name: 'Fuel shortage', de: 'Rohstoffmangel', text: 'The 3 cheapest units of the cheapest fuel leave the market (uranium: 1).' },
  surplus: { id: 107, kind: 'ev', name: 'Fuel surplus', de: 'Rohstoffüberschuss', text: '3 units of the dearest fuel come from the supply into the market (uranium: 1).' },
  spy: { id: null, kind: 'perm', name: 'Industrial espionage', de: 'Industriespionage', text: 'From round 2 the last in turn order sees the top card of the deck. Buying a plant passes it forward.' },
};
export const PROMO_BY_ID = Object.fromEntries(Object.entries(PROMOS).filter(([, v]) => v.id).map(([k, v]) => [v.id, k]));
export { MAP_RULES };
export class IllegalAction extends Error { constructor(reason, action) { super(reason); this.reason = reason; this.action = action; } }

/* ---------- seeded RNG (mulberry32), state lives in S.rng ---------- */
function nextRand(S) { let a = (S.rng = (S.rng + 0x6D2B79F5) | 0); let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rnd(S, n) { return Math.floor(nextRand(S) * n); }
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(S, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* H: optional rule hooks for Founders abilities (GM-61). Each is pure and, when absent, the rule is unchanged:
   plantPrice(S, p, plant, bid) · unitPrice(S, p, res, price, side), p may be null · connCost(S, p, city, cost) · income(S, p, powered, income)
   caps(p, caps) · tieBreak(S, pa, pb), non-zero decides a tie in cities · endCities(S, cities) */
export function createEngine(MAP, H = {}) {
  /* ---------- static map tables ---------- */
  const X = MAP_RULES[MAP.id] || {}; // this map's special rules (maprules.js); an empty object is the base game
  const BASE = Object.fromEntries(Object.entries(MAP.plants).map(([k, v]) => [Number(k), { n: Number(k), type: v[0], need: v[1], cities: v[2] }]));
  /* Australia: the uranium plants are mines (no fuel, power no city, sell uranium). India: garbage plants burn one more, store the same. */
  BASE[FLUX] = { n: FLUX, type: 'flux', need: 3, cities: 6 }; // in the deck only with promo cards (setupDeck leaves it out)
  for (const q of Object.values(BASE)) { if (X.australia && q.type === 'uranium') Object.assign(q, { need: 0, mine: true }); if (X.india && q.type === 'garbage') Object.assign(q, { store: q.need * 2, need: q.need + 1 }); }
  const PLANTS = Object.fromEntries(Object.entries(BASE).map(([k, q]) => [k, { ...q }]));
  /* Northern Europe: each region in play swaps two plants for regional versions. PLANTS follows the last state the engine saw.
     shortcut: one shared table per engine, upgrade to per-state lookups if two NE games ever run side by side */
  let ovKey = null;
  function sync(S) { if (!X.regional || !S || !S.regions) return; const key = S.regions.join(','); if (key === ovKey) return; ovKey = key;
    for (const k in BASE) PLANTS[k] = { ...BASE[k] }; for (const r of S.regions) for (const [n, t, need, c] of X.regional[r] || []) if (PLANTS[n]) PLANTS[n] = { n, type: t, need, cities: c }; }
  const PRICES = MAP.market.prices, CAP = Object.fromEntries(RES.map(r => [r, PRICES[r].length])), TOT = MAP.market.total || CAP;
  const NP = X.north ? X.north.prices : null, CAPN = Object.fromEntries(RES.map(r => [r, NP?.[r]?.length || 0])); // Korea: the North market
  const CITY = Object.fromEntries(MAP.cities.map(c => [c.id, c]));
  const ADJ = {}; MAP.edges.forEach(([a, b, c]) => { (ADJ[a] ??= []).push([b, c]); (ADJ[b] ??= []).push([a, c]); });
  const RADJ = {}; MAP.edges.forEach(([a, b]) => { const ra = CITY[a].reg, rb = CITY[b].reg; if (ra !== rb) { (RADJ[ra] ??= new Set()).add(rb); (RADJ[rb] ??= new Set()).add(ra); } });
  /* UK & Ireland: the islands are the map's unconnected parts */
  const ISL = {}; MAP.cities.forEach(c => { if (ISL[c.id] != null) return; const q = [c.id]; ISL[c.id] = c.id; while (q.length) { const u = q.pop(); for (const [v] of ADJ[u] || []) if (ISL[v] == null) { ISL[v] = c.id; q.push(v); } } });
  const ISLREG = (r) => ISL[MAP.cities.find(c => c.reg === r)?.id];
  const FREE = (t) => t === 'eco' || t === 'fusion';
  const HYB = { hybrid: ['coal', 'oil'] };
  const pc = (q) => q.mine ? 0 : q.cities; // cities a plant powers

  /* ---------- queries (pure, read-only) ---------- */
  const P = (S, id) => S.players[id];
  const plant = (n) => PLANTS[n];
  const rules = (S) => { let R = RULES_N[S.n] || RULES_N[4]; if (X.s2?.[S.n]) R = { ...R, s2: X.s2[S.n] }; return H.endCities ? { ...R, end: H.endCities(S, R.end) } : R; };
  const activeIds = (S) => MAP.cities.filter(c => S.regions.includes(c.reg)).map(c => c.id);
  const pcp = (p, n) => pc(PLANTS[n]) + (p.sub === n ? 1 : 0); // a substation adds one city to its plant
  const capacity = (p) => p.plants.reduce((s, n) => s + pcp(p, n), 0);
  const held = (p) => p.plants.filter(n => !PLANTS[n].mine).length; // mines do not count toward the plant limit
  const cityCount = (p) => p.cities.length + (p.park ? 1 : 0); // the amusement park is one more city
  const maxCities = (S) => Math.max(0, ...S.players.map(cityCount));
  const isEco = (n) => PLANTS[n]?.type === 'eco';
  const mktSize = (S) => S.step === 3 ? X.step3Size || 6 : X.russia ? 6 : X.mktSize || 8;
  const buyN = (S) => X.china ? S.market.length : X.russia ? Math.min(S.step === 3 ? 4 : 3, S.market.length) : S.step === 3 ? S.market.length
    : X.ecoSlot && S.market.length > 4 && isEco(S.market[4]) ? 5 : 4;
  const buyable = (S) => S.market.slice(0, buyN(S));
  const minBid = (S, n) => S.phase === 'auction' && S.discount === n ? 1 : Math.floor(n); // the flux generator 33⅓ opens at 33
  /* nuclear-free regions: a uranium plant needs one of your cities outside them */
  const nukeOK = (p) => !X.noNuke || p.cities.some(c => !X.noNuke.includes(CITY[c].reg));
  const fluxU = (p) => !X.noNuke || !p.cities.length || nukeOK(p); // flux burns uranium only where a uranium plant could run
  const canOwn = (S, p, n) => PLANTS[n].type !== 'uranium' || PLANTS[n].mine || nukeOK(p);
  const mk = (S, side) => side === 'north' ? S.resNorth : S.resMarket;
  const capOf = (r, side) => side === 'north' ? CAPN[r] : CAP[r];
  /* the price of a market slot: Australia +2 € from Step 3 (CO₂ levy), India closes slots above the step's cap, Wien −1 € on garbage */
  function unitPrice(S, r, i, p, side) { const base = side === 'north' ? NP[r][i] : PRICES[r][i]; if (X.maxPrice && base > X.maxPrice[S.step - 1]) return Infinity;
    let v = base + (S.co2 && r !== 'uranium' ? 2 : 0); if (X.wien && r === 'garbage' && p && p.cities.includes(X.wien)) v = Math.max(1, v - 1); return H.unitPrice ? H.unitPrice(S, p, r, v, side) : v; }
  const nextPrice = (S, r, skip = 0, p = null, side) => { const n = mk(S, side)[r] - skip; if (n <= 0) return null; const v = unitPrice(S, r, capOf(r, side) - n, p, side); return v === Infinity ? null : v; };
  function buyCost(S, r, k, p = null, side) { let n = mk(S, side)?.[r] || 0, c = 0; for (let i = 0; i < k; i++) { if (n <= 0) return Infinity; c += unitPrice(S, r, capOf(r, side) - n, p, side); n--; } return c; }
  /* Korea: one market per turn; without a chosen side, the cheaper side that can sell the whole cart */
  const cartCost = (S, cart, p, side) => RES.reduce((t, r) => t + (cart[r] ? buyCost(S, r, cart[r], p, side) : 0), 0);
  const sideFor = (S, cart, p, side) => !S.resNorth ? 'south' : side || (cartCost(S, cart, p, 'north') < cartCost(S, cart, p, 'south') ? 'north' : 'south');
  const supply = (S, r) => TOT[r] - S.resMarket[r] - (S.resNorth?.[r] || 0) - S.players.reduce((s, p) => s + p.pool[r], 0);
  const resupply = (S, r) => (r === 'uranium' && S.noUranium) ? 0 : (X.resupply?.[S.n] || RESUPPLY[S.n])[r][S.step - 1];
  function caps(p) { const c = { coal: 0, oil: 0, garbage: 0, uranium: 0, hybrid: 0, any: p.store || 0 }; p.plants.forEach(n => { const q = PLANTS[n]; if (FREE(q.type) || q.mine) return; c[q.type === 'flux' ? 'any' : q.type] += q.store ?? q.need * 2; }); return H.caps ? H.caps(p, c) : c; }
  function canHold(p, pool) { const c = caps(p); let ec = Math.max(0, pool.coal - c.coal), eo = Math.max(0, pool.oil - c.oil); const eg = Math.max(0, pool.garbage - c.garbage), eu = Math.max(0, pool.uranium - c.uranium);
    let hy = c.hybrid; const x = Math.min(ec, hy); ec -= x; hy -= x; const y = Math.min(eo, hy); eo -= y; return ec + eo + eg + eu <= c.any; } // flux and warehouse hold any fuel
  function clampPool(p) { let g = 0; const dropped = {}; while (!canHold(p, p.pool) && g++ < 300) { const c = caps(p), q = p.pool; const ov = r => q[r] - c[r]; const r = RES.filter(r => q[r] > 0).sort((a, b) => ov(b) - ov(a))[0]; if (!r) break; q[r]--; dropped[r] = (dropped[r] || 0) + 1; } return dropped; }
  /* shortest connection cost from p's network to every active city (Dijkstra) */
  const paths = new Map(); // by regions and network: the AI asks for the same ones thousands of times; callers only read the result
  function netPaths(S, p) {
    if (!p.cities.length) return null; const key = S.regions.join() + '|' + p.cities.join(), hit = paths.get(key); if (hit) return hit;
    if (paths.size > 4000) paths.clear();
    const act = new Set(activeIds(S)), d = {}, pv = {}, done = new Set();
    act.forEach(c => d[c] = Infinity); p.cities.forEach(c => d[c] = 0);
    for (;;) { let u = null, b = Infinity; for (const c of act) if (!done.has(c) && d[c] < b) { b = d[c]; u = c; } if (u === null) break; done.add(u);
      for (const [to, cost] of ADJ[u] || []) if (act.has(to) && d[u] + cost < d[to]) { d[to] = d[u] + cost; pv[to] = u; } }
    const out = { d, pv }; paths.set(key, out); return out;
  }
  function linkPath(S, p, target) { const r = netPaths(S, p); if (!r) return []; const out = []; let c = target, g = 0; while (r.pv[c] != null && g++ < 200) { out.push([r.pv[c], c]); c = r.pv[c]; } return out.reverse(); }
  /* how many spaces a city has open now and what each costs (Japan, Baden-Württemberg: small and cross-border cities) */
  const openSlots = (S, c) => { const x = X.cityx?.[c]; return x ? Math.min(x.steps ? x.steps[S.step - 1] : S.step, x.slots.length) : Math.min(S.step, SLOT_COST.length); };
  const slotCost = (c, i) => (X.cityx?.[c]?.slots || SLOT_COST)[i];
  function buildOptions(S, p) {
    const r = netPaths(S, p), out = [], starts = X.japan ? new Set(X.startCities) : null, isl = X.islands ? new Set(p.cities.map(c => ISL[c])) : null;
    for (const c of activeIds(S)) { const occ = S.owners[c] || []; if (occ.includes(p.id) || occ.length >= openSlots(S, c)) continue;
      const slot = slotCost(c, occ.length); let conn = r ? r.d[c] : 0, jump = false, flat = false;
      if (starts) { // Japan: the first house in a start city; one free jump to a start city per game, in round 1 the second house is the jump
        if (!p.cities.length) { if (!starts.has(c)) continue; }
        else if (S.round === 1) { if (p.jumpUsed || !starts.has(c)) continue; conn = 0; jump = true; }
        else if (!p.jumpUsed && starts.has(c) && conn > 0) { conn = 0; jump = true; } }
      if (isl && p.cities.length && !isl.has(ISL[c])) { if (occ.length) continue; conn = X.islandFee || 20; flat = true; } // a second network on the other island
      if (X.australia && p.cities.length && conn > 20) { conn = 20; flat = true; } // general connection
      if (conn === Infinity) continue; if (H.connCost) conn = H.connCost(S, p, c, conn); out.push({ city: c, slot, conn, cost: slot + conn, ...(jump ? { jump } : {}), ...(flat ? { flat } : {}) }); }
    return out.sort((a, b) => a.cost - b.cost || (a.jump ? 1 : 0) - (b.jump ? 1 : 0) || (a.city < b.city ? -1 : 1));
  }
  function powerOptions(S, p, nums, pool = p.pool) {
    const need = { coal: 0, oil: 0, garbage: 0, uranium: 0 }; let h1 = 0, hf = 0, cities = 0;
    for (const n of nums) { if (!p.plants.includes(n)) return null; const q = PLANTS[n]; cities += pcp(p, n); if (FREE(q.type) || q.mine) continue; if (q.type === 'hybrid') h1 += q.need; else if (q.type === 'flux') hf += q.need; else need[q.type] += q.need; }
    if (RES.some(r => need[r] > pool[r])) return null;
    const lc = pool.coal - need.coal, lo = pool.oil - need.oil; const uc = Math.min(h1, lc), uo = h1 - uc; if (uo > lo) return null;
    const use = { ...need }; use.coal += uc; use.oil += uo;
    for (const r of RES) { if (!hf) break; if (r === 'uranium' && !fluxU(p)) continue; const k = Math.min(hf, pool[r] - use[r]); use[r] += k; hf -= k; } if (hf) return null; // flux: any mix, cheapest kinds first
    return { use, cities, powered: Math.min(cities, cityCount(p)) };
  }
  /* `use` (optional on POWER): the exact units to burn, so a plant can burn its own oil instead of a neighbour's coal */
  function usePlan(S, p, nums, use) { if (!use) return powerOptions(S, p, nums); const u = Object.fromEntries(RES.map(r => [r, use[r] || 0]));
    if (RES.some(r => !Number.isInteger(u[r]) || u[r] < 0 || u[r] > p.pool[r])) return null; const o = powerOptions(S, p, nums, u); return o && RES.every(r => o.use[r] === u[r]) ? o : null; }
  function bestPower(S, p) { let best = { nums: [], powered: 0, used: 0 }; const pl = p.plants;
    for (let m = 1; m < (1 << pl.length); m++) { const nums = pl.filter((_, i) => m & (1 << i)); const o = powerOptions(S, p, nums); if (!o) continue; const used = RES.reduce((s, r) => s + o.use[r], 0);
      if (o.powered > best.powered || (o.powered === best.powered && used < best.used)) best = { nums, powered: o.powered, used }; }
    return best.nums; }
  const rankPlayers = (S) => S.players.map(p => p.id).sort((a, b) => P(S, b).lastPowered - P(S, a).lastPowered || P(S, b).money - P(S, a).money || cityCount(P(S, b)) - cityCount(P(S, a)));
  /* whose input the game is waiting for */
  function actor(S) {
    sync(S); if (S.fsm !== ST.OVER) { if (S.subPick != null) return S.subPick; if (S.xauc) return S.xauc.bidders[S.xauc.turn]; } // a promo card interrupts the phase
    switch (S.fsm) {
      case ST.SELECT: return S.auc.chooser;
      case ST.BID: return S.auc.bidders[S.auc.turn];
      case ST.DISCARD: return S.auc.pid;
      case ST.BUY: case ST.BUILD: return S.seq[S.seqIdx];
      case ST.BUREAU: return S.seq.find(id => !S.powered.includes(id));
      default: return null;
    }
  }
  function mustBuyR1(S, pid) { const p = P(S, pid); return S.round === 1 && !p.plants.length && buyable(S).some(n => minBid(S, n) <= p.money && canOwn(S, p, n)); }

  /* ---------- validation: the only gate into the rules ---------- */
  function validate(S, a) {
    sync(S); if (!a || typeof a.type !== 'string') return no('malformed action');
    if (S.fsm === ST.OVER) return no('game over');
    const pid = a.pid; if (!S.players[pid]) return no('unknown player');
    if (actor(S) !== pid) return no('not your turn');
    const p = P(S, pid);
    if (S.subPick != null) return a.type === 'SUBPICK' ? (p.plants.includes(a.plant) && !PLANTS[a.plant].mine ? yes() : no('not one of your plants')) : no('attach the substation first');
    if (S.xauc) { if (a.type === 'XDROP') return yes(); if (a.type !== 'XRAISE') return no('extra auction first');
      return !Number.isInteger(a.bid) || a.bid < 10 || a.bid <= S.xauc.bid ? no('raise must beat the bid') : a.bid > p.money ? no('raise above cash') : yes(); }
    switch (a.type) {
      case 'PASS': if (S.fsm !== ST.SELECT) return no('cannot pass now'); if (mustBuyR1(S, pid)) return no('round 1: you must buy a plant'); return yes();
      case 'OPEN': { if (S.fsm !== ST.SELECT) return no('cannot open now'); if (!buyable(S).includes(a.plant)) return no('plant not buyable');
        if (!Number.isInteger(a.bid) || a.bid < minBid(S, a.plant)) return no('bid below minimum'); if (a.bid > p.money) return no('bid above cash');
        if (!canOwn(S, p, a.plant)) return no('nuclear power needs one of your cities outside the nuclear-free regions'); return yes(); }
      case 'RAISE': if (S.fsm !== ST.BID) return no('no auction running'); if (!Number.isInteger(a.bid) || a.bid <= S.auc.bid) return no('raise must beat the bid'); if (a.bid > p.money) return no('raise above cash');
        if (!canOwn(S, p, S.auc.plant)) return no('nuclear power needs one of your cities outside the nuclear-free regions'); return yes();
      case 'DROP': if (S.fsm !== ST.BID) return no('no auction running'); return yes();
      case 'DISCARD': if (S.fsm !== ST.DISCARD) return no('nothing to discard'); if (!p.plants.includes(a.plant)) return no('you do not own that plant'); if (a.plant === S.auc.newPlant) return no('keep the plant you just bought: give up an older one'); if (PLANTS[a.plant].mine) return no('mines do not count toward the limit'); return yes();
      case 'BUY': { if (S.fsm !== ST.BUY) return no('not the resource phase'); const cart = a.cart || {}; const pool = { ...p.pool }; let cost = 0;
        if (a.side && a.side !== 'south' && !(a.side === 'north' && S.resNorth)) return no('no such market'); const side = sideFor(S, cart, p, a.side);
        if (X.india && RES.reduce((t, r) => t + (cart[r] || 0), 0) > 1) return no('India: one unit per turn');
        for (const r of RES) { const k = cart[r] || 0; if (!k) continue; if (!Number.isInteger(k) || k < 0) return no('bad amount'); if (k > (mk(S, side)[r] || 0)) return no('not enough ' + r + ' in market');
          const c = buyCost(S, r, k, p, side); if (c === Infinity) return no(r + ' above this step\'s price limit'); cost += c; pool[r] += k; }
        if (cost > p.money) return no('not enough money'); if (!canHold(p, pool)) return no('not enough storage'); return yes({ cost, side }); }
      case 'BUILD': { if (S.fsm !== ST.BUILD) return no('not the build phase'); const list = a.cities || []; if (!Array.isArray(list)) return no('bad city list');
        if (!list.length) return yes({ cost: 0 }); const T = sim(S); const q = P(T, pid); let cost = 0;
        if (X.japan && S.round === 1 && p.cities.length + list.length > 2) return no('round 1: at most two houses');
        for (const c of list) { const o = buildOptions(T, q).find(x => x.city === c); if (!o) return no('cannot build in ' + c); if (cost + o.cost > p.money) return no('not enough money for ' + c);
          cost += o.cost; q.cities.push(c); (T.owners[c] ??= []).push(pid); if (o.jump) q.jumpUsed = true; }
        return yes({ cost }); }
      case 'POWER': { if (S.fsm !== ST.BUREAU) return no('not the bureaucracy'); const nums = a.plants || []; if (new Set(nums).size !== nums.length) return no('plant listed twice');
        const o = nums.length ? usePlan(S, p, nums, a.use) : { powered: 0 }; if (!o) return no('not enough fuel for that selection');
        if (X.india) { const b = powerOptions(S, p, bestPower(S, p)); if (b && o.powered < b.powered) return no('India: power as many cities as you can'); }
        if (mineOffer(S, p) && typeof a.sell !== 'boolean') return no('decide whether your mines sell uranium'); return yes(); }
      default: return no('unknown action ' + a.type);
    }
  }
  const yes = (x = {}) => ({ ok: true, ...x }), no = (reason) => ({ ok: false, reason });
  const sim = (S) => { if (S === null || typeof S !== 'object') return S; // plain-JSON clone, about twice as fast as stringify: the AI copies states by the thousand
    if (Array.isArray(S)) { const a = new Array(S.length); for (let i = 0; i < S.length; i++) a[i] = sim(S[i]); return a; }
    const o = {}; for (const k in S) if (S[k] !== undefined) o[k] = sim(S[k]); return o; };

  /* ---------- transitions ---------- */
  function go(S, to) { const fr = S.fsm; if (fr && fr !== to && !FSM_NEXT[fr].includes(to)) throw new Error('illegal transition ' + fr + ' → ' + to); S.fsm = to; }
  /* own: the caller gives S0 away (simulated games), so it is changed in place instead of copied */
  function apply(S0, a, own = false) {
    const v = validate(S0, a); if (!v.ok) throw new IllegalAction(v.reason, a); // validate also syncs the regional plants
    const S = own ? S0 : sim(S0); const ev = []; const E = (type, data = {}) => ev.push({ type, round: S.round, step: S.step, ...data });
    const p = P(S, a.pid);
    switch (a.type) {
      case 'PASS': p.done = true; E('PlantPassed', { pid: p.id });
        if (X.russia && !S.passedOnce && S.market.length) { S.passedOnce = true; const x = S.market.shift(); if (x === S.discount) S.discount = null; E('PlantRemoved', { plant: x, why: 'first pass' }); drawToMarket(S, E); removeLowCities(S, E); }
        nextChooser(S, E); break;
      case 'OPEN': { go(S, ST.BID); const bidders = clockwise(S, p.id).filter(id => id === p.id || !P(S, id).done);
        S.auc = { mode: 'bid', chooser: p.id, plant: a.plant, bid: a.bid, high: p.id, bidders, turn: 0 }; E('PlantAuctioned', { pid: p.id, plant: a.plant, bid: a.bid, bidders: bidders.slice() });
        if (bidders.length === 1) award(S, p.id, E); else advanceBid(S); break; }
      case 'RAISE': { const au = S.auc; au.bid = a.bid; au.high = p.id; E('BidPlaced', { pid: p.id, plant: au.plant, bid: a.bid }); advanceBid(S); break; }
      case 'DROP': { const au = S.auc; au.bidders.splice(au.bidders.indexOf(p.id), 1); E('BidDropped', { pid: p.id, plant: au.plant });
        if (au.bidders.length === 1) { award(S, au.bidders[0], E); break; } if (au.turn >= au.bidders.length) au.turn = 0; if (au.bidders[au.turn] === au.high) au.turn = (au.turn + 1) % au.bidders.length; break; }
      case 'XRAISE': { const x = S.xauc; x.bid = a.bid; x.high = p.id; E('PromoBid', { pid: p.id, promo: PROMO_BY_ID[x.card], bid: a.bid }); if (x.bidders.length === 1) { xAward(S, E); break; }
        x.turn = (x.turn + 1) % x.bidders.length; if (x.bidders[x.turn] === x.high) x.turn = (x.turn + 1) % x.bidders.length; break; }
      case 'XDROP': { const x = S.xauc; x.bidders.splice(x.bidders.indexOf(p.id), 1); E('PromoDropped', { pid: p.id, promo: PROMO_BY_ID[x.card] });
        if (!x.bidders.length) { E('PromoGone', { promo: PROMO_BY_ID[x.card] }); S.xauc = null; startXAuc(S, E); break; }
        if (x.bidders.length === 1 && x.high != null) { xAward(S, E); break; } if (x.turn >= x.bidders.length) x.turn = 0; if (x.high != null && x.bidders[x.turn] === x.high) x.turn = (x.turn + 1) % x.bidders.length; break; }
      case 'SUBPICK': S.subPick = null; attachSub(p, a.plant, E); startXAuc(S, E); break;
      case 'DISCARD': { p.plants = p.plants.filter(x => x !== a.plant); if (p.sub === a.plant) { p.sub = null; E('SubstationLost', { pid: p.id, plant: a.plant }); } const dropped = clampPool(p); E('PlantDiscarded', { pid: p.id, plant: a.plant, dropped }); go(S, ST.SELECT); nextChooser(S, E); break; }
      case 'BUY': { const cart = a.cart || {}; let total = 0; const got = {}; const side = sideFor(S, cart, p, a.side), m = mk(S, side);
        for (const r of RES) { const k = cart[r] || 0; if (!k) continue; const c = buyCost(S, r, k, p, side); total += c; m[r] -= k; p.pool[r] += k; got[r] = k; }
        p.money -= total; E('ResourcesBought', { pid: p.id, got, cost: total, ...(S.resNorth ? { side } : {}) }); nextSeq(S, E, RES.some(r => got[r])); break; }
      case 'BUILD': { for (const c of a.cities || []) { const o = buildOptions(S, p).find(x => x.city === c); const path = o.jump || o.flat ? [] : linkPath(S, p, c);
          p.money -= o.cost; p.cities.push(c); (S.owners[c] ??= []).push(p.id); p.links.push(...path); S.builtRound++; if (o.jump) p.jumpUsed = true;
          E('CityConnected', { pid: p.id, city: c, cost: o.cost, slot: o.slot, conn: o.conn, path, ...(o.jump ? { jump: true } : {}) }); }
        nextSeq(S, E); break; }
      case 'POWER': { const nums = a.plants || []; const o = nums.length ? usePlan(S, p, nums, a.use) : { use: { coal: 0, oil: 0, garbage: 0, uranium: 0 }, powered: 0 };
        RES.forEach(r => p.pool[r] -= o.use[r]); let inc = PAY[Math.min(o.powered, 20)]; if (S.outage) inc = Math.max(0, inc - 3 * p.cities.length); if (H.income) inc = Math.max(0, H.income(S, p, o.powered, inc)); p.money += inc; p.lastPowered = o.powered; S.powered.push(p.id); if (S.umk) p.sellU = a.sell === true; // Australia: sell or hold, chosen with Power
        if (nums.length) E('PlantFired', { pid: p.id, plants: nums.slice(), used: o.use, powered: o.powered }); E('IncomePaid', { pid: p.id, powered: o.powered, income: inc });
        if (S.powered.length === S.n) finishBureau(S, E); break; }
    }
    if (S.fsm !== ST.OVER) checkInvariants(S);
    return { state: S, events: ev };
  }

  /* ---------- phase machinery ---------- */
  function clockwise(S, from) { const st = S.seats, i = st.indexOf(from), o = []; for (let k = 0; k < st.length; k++) o.push(st[(i + k) % st.length]); return o; }
  function advanceBid(S) { const au = S.auc; au.turn = (au.turn + 1) % au.bidders.length; if (au.bidders[au.turn] === au.high) au.turn = (au.turn + 1) % au.bidders.length; }
  function determineOrder(S, E) { S.order = S.players.map(p => p.id).sort((a, b) => cityCount(P(S, b)) - cityCount(P(S, a)) || H.tieBreak?.(S, P(S, a), P(S, b)) || Math.max(0, ...P(S, b).plants) - Math.max(0, ...P(S, a).plants)); contractShift(S); E && E('OrderDetermined', { order: S.order.slice() }); }
  /* ---------- promo cards ---------- */
  function contractShift(S) { const c = S.players.find(p => p.contract); if (!c) return; const i = S.order.indexOf(c.id); if (i >= 0 && i < S.order.length - 1) { S.order.splice(i, 1); S.order.splice(i + 1, 0, c.id); } }
  function promoEvent(S, E, c) { const k = PROMO_BY_ID[c];
    if (k === 'tax') { if (S.step === 1 && S.deck.length) { S.deck.push(c); E('PromoEvent', { promo: k, under: true }); } else { S.taxAt = S.phase === 'bureau' ? S.round + 1 : S.round; E('PromoEvent', { promo: k }); } return; }
    if (k === 'short' || k === 'surplus') { const kinds = RES.filter(r => CAP[r]);
      if (k === 'short') { const cand = kinds.filter(r => S.resMarket[r] > 0); if (!cand.length) return E('PromoEvent', { promo: k, n: 0 }); const r = cand.reduce((b, r) => (nextPrice(S, r) ?? 99) < (nextPrice(S, b) ?? 99) ? r : b, cand[0]);
        const n = Math.min(r === 'uranium' ? 1 : 3, S.resMarket[r]); S.resMarket[r] -= n; E('PromoEvent', { promo: k, res: r, n }); }
      else { const val = (r) => (S.resMarket[r] > 0 ? nextPrice(S, r) : null) ?? PRICES[r][CAP[r] - 1]; const r = kinds.reduce((b, r) => val(r) > val(b) ? r : b, kinds[0]);
        const n = Math.max(0, Math.min(r === 'uranium' ? 1 : 3, supply(S, r), CAP[r] - S.resMarket[r])); S.resMarket[r] += n; E('PromoEvent', { promo: k, res: r, n }); }
      return; }
    (S.xq ??= []).push(c); E('PromoRevealed', { promo: k }); startXAuc(S, E); }
  function startXAuc(S, E) { while (!S.xauc && S.xq?.length && S.fsm !== ST.OVER) { const c = S.xq.shift(); const bidders = clockwise(S, S.order[0]).filter(id => P(S, id).money >= 10);
      if (!bidders.length) { E('PromoGone', { promo: PROMO_BY_ID[c], why: 'no cash' }); continue; } S.xauc = { card: c, bid: 9, high: null, bidders, turn: 0 }; E('PromoAuction', { promo: PROMO_BY_ID[c], bidders: bidders.slice() }); }
    while (!S.xauc && !S.xq?.length && S.xowed > 0 && S.fsm !== ST.OVER) { S.xowed--; drawToMarket(S, E); } }
  function xAward(S, E) { const x = S.xauc, p = P(S, x.high), k = PROMO_BY_ID[x.card]; p.money -= x.bid; S.xauc = null; E('PromoWon', { pid: p.id, promo: k, price: x.bid });
    if (k === 'sub') { const hp = p.plants.filter(n => !PLANTS[n].mine); if (!hp.length) p.subPend = true; else if (hp.length === 1) attachSub(p, hp[0], E); else { S.subPick = p.id; return; } } // with a choice the owner picks (SUBPICK)
    else if (k === 'park') p.park = 1; else if (k === 'contract') { p.contract = true; contractShift(S); } else if (k === 'store') p.store = 3;
    startXAuc(S, E); }
  function attachSub(p, n, E) { p.sub = n; p.subPend = false; E('SubstationAttached', { pid: p.id, plant: n }); }
  function drawToMarket(S, E) {
    if (!S.deck.length) return; const c = S.deck.shift();
    if (PROMO_BY_ID[c] && c !== FLUX) { promoEvent(S, E, c); if (S.xauc?.card === c || S.xq?.includes(c)) { S.xowed = (S.xowed || 0) + 1; return; } return drawToMarket(S, E); } // events are replaced at once, auction cards after their auction
    if (c === FLUX) { S.market.push(c); S.market.sort((a, b) => a - b); const x = S.market.shift(); if (x === S.discount) S.discount = null; E('PromoEvent', { promo: 'flux', removed: x }); return drawToMarket(S, E); }
    if (c === STEP3) { if (S.phase === 'auction') { S.step3Pending = true; S.deck = shuffle(S, S.deck.filter(x => x !== STEP3)); E('Step3Drawn', { pending: true }); } else startStep3(S, E); return; }
    if (S.phase === 'auction' && S.discount != null && c < S.discount && X.mktSize) { S.discount = null; S.discGone = true; } // deluxe: the plant stays, the discount goes
    if (S.phase === 'auction' && S.discount != null && c < S.discount) { E('PlantRemoved', { plant: c, why: 'below discount' }); S.discount = null; S.discGone = true; return drawToMarket(S, E); }
    S.market.push(c); S.market.sort((a, b) => a - b); E('PlantDrawn', { plant: c });
  }
  function startStep3(S, E) { S.step = 3; S.step3Pending = false; if (X.australia) S.co2 = true; S.deck = shuffle(S, S.deck.filter(x => x !== STEP3)); const low = S.market.shift(); const removed = low != null ? [low] : [];
    const tgt = mktSize(S); while (S.market.length > tgt) removed.push(S.market.shift()); E('StepChanged', { step: 3, removed }); let g = 0; while (S.market.length + (S.xowed || 0) < tgt && S.deck.length && g++ < 10) drawToMarket(S, E); }
  function removeLowCities(S, E) { if (X.china || X.russia || X.keepLow) return; // these maps (keepLow: Baden-Württemberg) never scrap outdated plants
    let g = 0; while (S.market.length && S.market[0] <= maxCities(S) && g++ < 40) { const x = S.market.shift(); if (x === S.discount) S.discount = null; E('PlantRemoved', { plant: x, why: 'obsolete' }); drawToMarket(S, E); } }
  function startAuction(S, E) { S.phase = 'auction'; go(S, ST.SELECT); S.players.forEach(p => p.done = false); S.boughtAny = false; S.discount = X.noDiscount ? null : S.market[0] ?? null; S.discGone = false; S.passedOnce = false;
    E('PhaseChanged', { phase: 'auction', discount: S.discount });
    if (S.promos?.includes('spy') && S.round === 2 && S.spy == null) { S.spy = S.order[S.order.length - 1]; E('SpyGiven', { pid: S.spy }); } nextChooser(S, E); }
  function nextChooser(S, E) {
    const next = S.order.find(id => !P(S, id).done); if (next === undefined) return endAuction(S, E);
    if (!buyable(S).length && S.round > 1) { S.players.forEach(p => p.done = true); return endAuction(S, E); }
    S.auc = { mode: 'choose', chooser: next }; go(S, ST.SELECT);
  }
  function award(S, pid, E) {
    const au = S.auc, p = P(S, pid), price = H.plantPrice ? Math.min(p.money, Math.max(0, H.plantPrice(S, p, au.plant, au.bid))) : au.bid; p.money -= price; p.plants.push(au.plant); p.plants.sort((x, y) => x - y); S.market = S.market.filter(x => x !== au.plant); p.done = true; S.boughtAny = true;
    const disc = au.plant === S.discount; if (disc) S.discount = null; E('PlantWon', { pid, plant: au.plant, price, discount: disc });
    if (p.subPend && !PLANTS[au.plant].mine) attachSub(p, au.plant, E);
    if (S.spy === pid) { const i = S.order.indexOf(pid); S.spy = S.order[(i - 1 + S.order.length) % S.order.length]; E('SpyGiven', { pid: S.spy }); }
    if (X.phaseOut39 && au.plant === 39 && !S.noUranium) { S.noUranium = true; E('UraniumStopped', { pid }); } // Italy: nuclear phase-out
    if (!(X.china && S.step < 3)) drawToMarket(S, E); removeLowCities(S, E); // China: bought plants are replaced only in bureaucracy
    if (held(p) > maxPlants(S)) { go(S, ST.DISCARD); S.auc = { mode: 'discard', pid, newPlant: au.plant }; return; }
    go(S, ST.SELECT); nextChooser(S, E);
  }
  function endAuction(S, E) {
    if (S.discount != null && S.market.includes(S.discount)) { const x = S.discount; S.discGone = true; S.market = S.market.filter(y => y !== x); E('PlantRemoved', { plant: x, why: 'discount unsold' }); drawToMarket(S, E); removeLowCities(S, E); }
    S.discount = null;
    if (!S.boughtAny && S.round > 1 && !S.discGone && S.market.length && !X.china && !(X.mktSize && !X.allPassRemove)) for (let k = X.allPassTwo ? 2 : 1; k > 0 && S.market.length; k--) { const i = X.ecoSafe ? S.market.findIndex(q => !isEco(q)) : 0; if (i < 0) break; const [x] = S.market.splice(i, 1); E('PlantRemoved', { plant: x, why: 'nobody bought' }); /* Québec: green plants stay */ drawToMarket(S, E); removeLowCities(S, E); }
    if (S.step3Pending) startStep3(S, E);
    if (X.orderAfterAuction || (S.round === 1 && !X.keepR1Order)) determineOrder(S, E);
    S.phase = 'resources'; go(S, ST.BUY); S.seq = [...S.order].reverse(); S.seqIdx = 0; S.auc = null; if (X.india) S.rpass = []; E('PhaseChanged', { phase: 'resources', seq: S.seq.slice() });
  }
  /* India: the resource phase goes round in turns of one unit; an empty cart passes for the rest of the phase (v1 S.rpass) */
  function nextSeq(S, E, bought) {
    if (S.phase === 'resources' && X.india) { const cur = S.seq[S.seqIdx], rp = (S.rpass ||= []); if (!bought && !rp.includes(cur)) rp.push(cur);
      if (rp.length < S.seq.length) { do S.seqIdx = (S.seqIdx + 1) % S.seq.length; while (rp.includes(S.seq[S.seqIdx])); return; } S.seqIdx = S.seq.length - 1; }
    S.seqIdx++; if (S.seqIdx < S.seq.length) return;
    if (S.phase === 'resources') { S.phase = 'build'; go(S, ST.BUILD); S.seq = [...S.order].reverse(); S.seqIdx = 0; S.builtRound = 0; E('PhaseChanged', { phase: 'build', seq: S.seq.slice() }); }
    else endBuild(S, E);
  }
  /* Not a rule of the box game: a safety net for a table that can never finish (the box game would never end). It fires only in
     Step 3, from round 12, after two build phases without a city, when no player has a single legal city left. In Step 3 slots only
     fill and regions never change, so from then on no city can ever be built and the end count can never be reached; while anyone
     still has a legal city the game goes on, however slowly (audit 22 Dec: never end a game that can still progress). */
  const idleEnd = (S, idle) => S.round >= 12 && S.step === 3 && idle >= 2 && S.players.every(p => !buildOptions(S, p).length);
  function endBuild(S, E) {
    const m = maxCities(S);
    if (S.step === 1 && (m >= rules(S).s2 || (X.islands && activeIds(S).every(c => S.owners[c]?.length)))) { S.step = 2; if (X.hold) S.deck.unshift(...X.hold.filter(k => PLANTS[k])); // Spain: the held eco plants go on top
      const x = S.market.shift(); E('StepChanged', { step: 2, removed: x != null ? [x] : [] }); if (!X.step2NoReplace) drawToMarket(S, E); }
    removeLowCities(S, E);
    if (m >= rules(S).end && !S.endTriggered) { S.endTriggered = true; E('EndTriggered', { cities: m }); }
    const tot = S.players.reduce((x, p) => x + p.cities.length, 0); S.idle = tot === S.lastTot ? S.idle + 1 : 0; S.lastTot = tot;
    if (!S.endTriggered && idleEnd(S, S.idle)) { S.endTriggered = true; E('EndTriggered', { idle: true }); }
    if (S.endTriggered) { finalCount(S, E); return endGame(S, E); }
    S.outage = !!(X.india && S.builtRound > 2 * S.n); if (S.outage) E('PowerOutage', { built: S.builtRound }); // India: everyone pays 3 € per city
    if (S.taxAt != null && S.round >= S.taxAt) { S.taxAt = null; S.players.forEach(p => { const t = Math.floor(p.money / 5); p.money -= t; E('TaxPaid', { pid: p.id, tax: t }); }); }
    S.phase = 'bureau'; go(S, ST.BUREAU); S.seq = [...S.order]; S.powered = []; E('PhaseChanged', { phase: 'bureau' });
  }
  function finishBureau(S, E) {
    if (S.umk) [...S.order].reverse().forEach(id => mineSale(S, P(S, id), E)); // Australia: mines sell before the refill
    if (S.resNorth) { const t = X.north.resupply[S.n] || X.north.resupply[4]; RES.forEach(r => { const k = Math.min((t[r] || [0, 0, 0])[S.step - 1], supply(S, r), CAPN[r] - S.resNorth[r]); if (k > 0) S.resNorth[r] += k; }); } // Korea: North first
    const add = {}; RES.forEach(r => { const k = Math.min(resupply(S, r), supply(S, r), CAP[r] - S.resMarket[r]); if (k > 0) { S.resMarket[r] += k; add[r] = k; } });
    E('ResupplyDelivered', { add });
    if (S.umk) { let k = (X.mineResupply[S.n] || X.mineResupply[4])[S.step - 1]; for (; k > 0; k--) { const i = S.umk.findIndex(x => x > 0); if (i < 0) break; S.umk[i]--; } }
    if (X.china && S.step < 3) chinaRebuild(S, E);
    else if (S.step === 3) { const x = S.market.shift(); if (x != null) E('PlantRemoved', { plant: x, why: 'step 3 rotation' }); drawToMarket(S, E); }
    else { if (X.removeSmallest && !S.discGone && S.market.length) { const x = S.market.shift(); E('PlantRemoved', { plant: x, why: 'benelux' }); drawToMarket(S, E); }
      const top = S.market.slice().reverse(), hi = X.ecoSafe ? top.find(k => !isEco(k)) : top[0]; // Québec: eco plants never go under the deck
      if (hi != null) { S.market = S.market.filter(x => x !== hi); S.deck.push(hi); E('PlantReturned', { plant: hi }); drawToMarket(S, E); } }
    removeLowCities(S, E);
    S.round++; if (!X.orderAfterAuction) determineOrder(S, E); E('RoundStarted', { round: S.round }); startAuction(S, E);
  }
  /* Australia: a mine sells the uranium its cities could burn, at the highest empty space of the uranium market (2–7 €), every round */
  /* what selling would pay now: the highest empty space times the cities the mines could power (price 0: the market is full) */
  function mineOffer(S, p) { if (!S.umk) return null; const mines = p.plants.filter(n => PLANTS[n].mine); if (!mines.length) return null; const cities = mines.reduce((s, n) => s + PLANTS[n].cities, 0);
    const i = S.umk.findLastIndex(x => x < 2), price = i < 0 ? 0 : UMK_P[i];
    /* worst case: every mine owner who sells before p (reverse turn order) sells and fills spaces first */
    const u = S.umk.slice(); for (const id of [...S.order].reverse()) { if (id === p.id) break; const k = P(S, id).plants.filter(n => PLANTS[n].mine).length; for (let j = 0; j < k; j++) { const f = u.findLastIndex(x => x < 2); if (f >= 0) u[f]++; } }
    const l = u.findLastIndex(x => x < 2), low = l < 0 ? 0 : UMK_P[l];
    return { mines: mines.length, cities, price, income: price * cities, low, lowIncome: low * cities }; }
  function mineSale(S, p, E) { const mines = p.plants.filter(n => PLANTS[n].mine); if (!mines.length) return; const c = mines.reduce((s, n) => s + PLANTS[n].cities, 0);
    const sell = p.sellU; p.sellU = false; if (!sell) { E('UraniumHeld', { pid: p.id }); return; } // the owner chose to hold this round
    const i = S.umk.findLastIndex(x => x < 2); if (i < 0) return; const price = UMK_P[i]; p.money += price * c;
    for (let k = 0; k < mines.length; k++) { const j = S.umk.findLastIndex(x => x < 2); if (j < 0) break; S.umk[j]++; }
    E('UraniumSold', { pid: p.id, mines: mines.length, cities: c, price, income: price * c }); }
  /* China: no future market; bureaucracy adds 1–3 plants up to one fewer than players (at least 2) */
  function chinaRebuild(S, E) { const n = S.n, min = n <= 3 ? 1 : n <= 5 ? 2 : 3, target = Math.max(2, n - 1);
    const add = Math.max(min, target - S.market.length); for (let i = 0; i < add && S.step < 3 && S.deck.length; i++) drawToMarket(S, E);
    if (S.step < 3) while (S.market.length > target) E('PlantRemoved', { plant: S.market.shift(), why: 'china' }); }
  function finalCount(S, E) { S.players.forEach(p => { const o = powerOptions(S, p, bestPower(S, p)); p.lastPowered = o ? o.powered : 0; }); E('FinalCount', { powered: S.players.map(p => p.lastPowered) }); }
  function endGame(S, E) { S.xauc = null; S.xq = []; S.subPick = null; S.phase = 'end'; go(S, ST.OVER); S.ranking = rankPlayers(S); E('GameEnded', { ranking: S.ranking.slice(), powered: S.players.map(p => p.lastPowered), money: S.players.map(p => p.money) }); }

  /* ---------- setup ---------- */
  function pickRegions(S, k) {
    const keys = Object.keys(MAP.regions);
    for (let t = 0; t < 200; t++) { const set = [X.mustRegion && MAP.regions[X.mustRegion] ? X.mustRegion : keys[rnd(S, keys.length)]];
      while (set.length < k) { let fr = [...new Set(set.flatMap(r => [...(RADJ[r] || [])]))].filter(r => !set.includes(r));
        if (X.regionsAny) fr = keys.filter(r => !set.includes(r)); // Australia: regions need not touch
        else if (X.islands) { const own = new Set(set.map(ISLREG)); fr = [...new Set([...fr, ...keys.filter(r => !set.includes(r) && !own.has(ISLREG(r)))])]; } // UK: one island may join the other
        fr.sort(); if (!fr.length) break; set.push(fr[rnd(S, fr.length)]); }
      if (set.length === k && regionsOK(set, S.n)) return set; }
    return keys.slice(0, k);
  }
  /* a playing area must let someone reach the end count, and every city must be reachable from every other (UK: per island;
     Australia: the general connection reaches everything) */
  function regionsOK(set, n) {
    const act = new Set(MAP.cities.filter(c => set.includes(c.reg)).map(c => c.id));
    if (act.size < (RULES_N[n] || RULES_N[4]).end) return false;
    if (X.australia) return true;
    const seen = new Set(), isl = new Set();
    for (const s of act) { if (seen.has(s)) continue; if (isl.has(ISL[s])) return false; isl.add(ISL[s]); const q = [s]; seen.add(s);
      while (q.length) for (const [v] of ADJ[q.pop()] || []) if (act.has(v) && !seen.has(v)) { seen.add(v); q.push(v); } }
    return true;
  }
  /* the plant cards this game's deck can have been built from: public knowledge (map and player count), never the deck itself */
  const OUT = { 2: [2, 6], 3: [2, 6], 4: [1, 3] };
  const chinaOut = (n) => n <= 3 ? [3, 4, 9, 11, 16, 18, 20, 24, 30, 33, 46] : n === 4 ? [3, 4, 11, 18, 24, 33, 46] : [3, 4, 33];
  function deckCards(S) { const out = new Set([...(X.removed || []), ...(S.step === 1 ? X.hold || [] : []), ...(X.deck === 'china' ? chinaOut(S.n) : []), ...(X.deck === 'russia' ? [6, 14] : [])]);
    return Object.keys(BASE).map(Number).filter(k => k !== FLUX && !out.has(k)); }
  function newGame(cfg) {
    const n = cfg.players.length; if (n < 2 || n > 6) throw new Error('2–6 players');
    const S = { v: 1, seed: cfg.seed >>> 0, rng: cfg.seed >>> 0, n, map: MAP.id || 'de', round: 1, step: 1, phase: null, fsm: null,
      players: cfg.players.map((q, i) => ({ id: i, name: q.name || 'Player ' + (i + 1), co: q.co || null, ai: q.ai || null, money: 50, plants: [], pool: { coal: 0, oil: 0, garbage: 0, uranium: 0 }, cities: [], links: [], done: false, lastPowered: 0 })),
      deck: [], market: [], discount: null, discGone: false, boughtAny: false, step3Pending: false, resMarket: { ...MAP.start }, owners: {}, regions: [],
      order: [], seats: [], auc: null, seq: [], seqIdx: 0, powered: [], endTriggered: false, idle: 0, lastTot: 0, builtRound: 0, ranking: null };
    const R = rules(S); setupDeck(S, R);
    S.promos = (cfg.promos || []).filter(k => PROMOS[k]);
    for (const k of S.promos) { const id = PROMOS[k].id; if (id == null) continue; const hi = Math.max(1, S.deck.length - (S.deck[S.deck.length - 1] === STEP3 ? 1 : 0)); S.deck.splice(1 + rnd(S, hi), 0, id); } // never on top, never under a last Step 3 card
    const okRegs = cfg.regions && cfg.regions.length === R.regions && (!X.mustRegion || cfg.regions.includes(X.mustRegion)) && regionsOK(cfg.regions, n);
    S.regions = okRegs ? cfg.regions.slice() : pickRegions(S, R.regions); sync(S);
    if (X.north) S.resNorth = { coal: 0, oil: 0, garbage: 0, uranium: 0, ...X.north.start };
    if (X.australia) S.umk = [2, 2, 2, 2, 2, 2];
    S.order = shuffle(S, S.players.map(p => p.id)); S.seats = shuffle(S, S.players.map(p => p.id));
    const ev = [{ type: 'GameStarted', round: 1, step: 1, regions: S.regions.slice(), order: S.order.slice(), market: S.market.slice() }];
    startAuction(S, (type, data = {}) => ev.push({ type, round: S.round, step: S.step, ...data }));
    S.startEvents = ev; return S;
  }
  /* the plant deck: base game, or a map's own deck (from the original game's setup rules) */
  function setupDeck(S, R) {
    const n = S.n, asc = (a, b) => a - b, all = Object.keys(BASE).map(Number).filter(k => k !== FLUX).sort(asc), eco = (k) => BASE[k].type === 'eco';
    let pool = all.filter(k => !(X.removed || []).includes(k) && !(X.hold || []).includes(k));
    let market, deck;
    if (X.deck === 'china') { const rm = chinaOut(n); pool = all.filter(k => !rm.includes(k));
      const low = pool.filter(k => k <= 30); market = low.splice(0, n); deck = [...low, ...shuffle(S, [...pool.filter(k => k >= 31 && k <= 35), STEP3]), ...shuffle(S, pool.filter(k => k >= 36))]; }
    else if (X.deck === 'russia') { const main = pool.filter(k => k !== 6 && k !== 14), plugs = shuffle(S, main.filter(k => k <= 15)), socks = shuffle(S, main.filter(k => k > 15));
      socks.splice(0, { 2: 8, 3: 6, 4: 4 }[n] || 0); deck = [...plugs, ...socks]; market = deck.splice(0, 6); deck.push(STEP3); } // official: six off the top, plug plants first
    else if (X.deck === 'brazil') { const bio = pool.filter(k => BASE[k].type === 'garbage'), rest = pool.filter(k => BASE[k].type !== 'garbage'); // every biogas plant stays in; 6 and 14 open
      const plugs = shuffle(S, rest.filter(k => k <= 15)), socks = shuffle(S, rest.filter(k => k > 15)); market = [6, 14, ...plugs.splice(0, 6)];
      const top = plugs.shift(), [a, b] = OUT[n] || [0, 0]; plugs.splice(0, a); socks.splice(0, b); deck = [top, ...shuffle(S, [...plugs, ...socks, ...bio.filter(k => k !== 6 && k !== 14)]), STEP3]; }
    else if (X.deck === 'quebec') { const non = pool.filter(k => !eco(k)), top = [13, 18, 22].filter(k => pool.includes(k)); market = non.slice(0, 8); const main = shuffle(S, non.slice(8)); main.splice(0, R.remove);
      deck = [...top, ...shuffle(S, [...main, ...pool.filter(k => eco(k) && !top.includes(k))]), STEP3]; }
    else if (X.mktSize) { const dark = shuffle(S, pool.filter(k => k <= 15)), light = shuffle(S, pool.filter(k => k > 15)); market = dark.splice(0, X.mktSize).sort(asc); // deluxe boards
      const aside = X.setAside ? dark.shift() : null; const rem = { 3: [2, 6], 4: [1, 3] }[n] || [0, 0]; dark.splice(0, rem[0]); light.splice(0, rem[1]);
      deck = shuffle(S, [...dark, ...light]); if (aside != null) deck.unshift(aside); deck.push(STEP3); }
    else if (X.paris) { const plugs = shuffle(S, pool.filter(k => k <= 15 && k !== 13 && k !== 11)); market = [11, ...plugs.splice(0, 7)].sort(asc); plugs.splice(0, n === 3 ? 1 : 0); // France: plant 11 in the market, 13 out
      const sock = shuffle(S, pool.filter(k => k > 15)); sock.splice(0, { 3: 6, 4: 3 }[n] || 0); const top = plugs.shift(); deck = [top, ...shuffle(S, [...plugs, ...sock]), STEP3]; }
    else { const plugs = shuffle(S, pool.filter(k => k <= 15)), socks = shuffle(S, pool.filter(k => k > 15)); // Recharged: a shuffled opening market, one plug plant face down on top
      market = plugs.splice(0, 8); const top = plugs.shift(), [a, b] = OUT[n] || [0, 0]; plugs.splice(0, a); socks.splice(0, b);
      deck = [...(top != null ? [top] : []), ...shuffle(S, [...plugs, ...socks])]; deck.splice(deck.length - (X.step3FromBottom || 0), 0, STEP3); } // UK: the Step 3 card third from the bottom
    S.market = market.sort(asc); S.deck = deck;
  }
  /* invariants: thrown as errors so tests and simulations catch rule bugs immediately */
  function checkInvariants(S) {
    for (const p of S.players) { if (p.money < 0) throw new Error('negative money ' + p.name); if (new Set(p.cities).size !== p.cities.length) throw new Error('duplicate city ' + p.name);
      if (RES.some(r => p.pool[r] < 0)) throw new Error('negative pool ' + p.name); if (!canHold(p, p.pool)) throw new Error('over storage ' + p.name); if (held(p) > maxPlants(S) + (S.fsm === ST.DISCARD && S.auc.pid === p.id ? 1 : 0)) throw new Error('too many plants ' + p.name); }
    for (const c in S.owners) if (S.owners[c].length > Math.max(S.step, openSlots(S, c))) throw new Error('city over step limit ' + c);
    for (const r of RES) { if (S.resMarket[r] < 0 || S.resMarket[r] > CAP[r]) throw new Error('market out of range ' + r); if (S.resNorth && (S.resNorth[r] < 0 || S.resNorth[r] > CAPN[r])) throw new Error('north market out of range ' + r); if (supply(S, r) < 0) throw new Error('supply negative ' + r); }
    if (S.step < 3 && S.market.length > Math.max(8, X.mktSize || 0)) throw new Error('market too large'); for (let i = 1; i < S.market.length; i++) if (S.market[i - 1] > S.market[i]) throw new Error('market unsorted');
  }

  return { PLANTS, CAP, PRICES, CITY, ADJ, X, newGame, validate, apply, actor, queries: { regionsOK, deckCards, idleEnd, fluxU, buyable, buyN, minBid, buyCost, nextPrice, caps, canHold, supply, buildOptions, powerOptions, bestPower, capacity, cityCount, maxCities, activeIds, rankPlayers, linkPath, mustBuyR1, rules, canOwn, held, resupply, openSlots, sideFor, mineOffer } };
}
