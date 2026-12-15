/* GM2 studio — the canonical seeded mid-game state.
   One state, reused by every concept, art direction and interaction prototype.
   Rules shown here follow Power Grid (Funkenschlag) as implemented in gridmaster2.html;
   company identities are PROPOSALS (Phase 7 designs abilities). */
import { DE } from './data-de.js';

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* Founders' Era roster from PRODUCT.md. Colour + pattern + emblem, never colour alone.
   Colours avoid the action orange (#F26A1B). To be validated for CVD with /uicolor. */
export const COMPANIES = {
  kohle: { name: 'Kohle & Stahl', short: 'K&S', col: '#2E5FA3', ink: '#fff', pat: 'hatch',   emblem: 'hammer' },
  eco:   { name: 'EcoStar',       short: 'ECO', col: '#2A8467', ink: '#fff', pat: 'dots',    emblem: 'leaf' },
  atom:  { name: 'Atomix',        short: 'ATX', col: '#6E4A9E', ink: '#fff', pat: 'rings',   emblem: 'atom' },
  petro: { name: 'Petronord',     short: 'PNO', col: '#A12F63', ink: '#fff', pat: 'stripes', emblem: 'drop' },
  netz:  { name: 'Netzbau',       short: 'NTZ', col: '#8C7A12', ink: '#fff', pat: 'chevron', emblem: 'pylon' },
  recy:  { name: 'Recycla',       short: 'RCY', col: '#46525E', ink: '#fff', pat: 'solid',   emblem: 'cycle' },
};

export const RES = ['coal', 'oil', 'garbage', 'uranium'];
export const RES_LABEL = { coal: 'Coal', oil: 'Oil', garbage: 'Garbage', uranium: 'Uranium' };

/* plant n -> {type, need, cities} from the map's deck */
export function plant(n) {
  const p = DE.plants[String(n)]; return { n, type: p[0], need: p[1], cities: p[2] };
}
/* storage capacity is 2x need; hybrid stores coal/oil mix (rule) */
export function accepts(pl, r) {
  if (pl.type === 'hybrid') return r === 'coal' || r === 'oil';
  return pl.type === r;
}

export const CITY = Object.fromEntries(DE.cities.map(c => [c.id, c]));
export const ADJ = {};
DE.edges.forEach(([a, b, c]) => { (ADJ[a] ??= []).push([b, c]); (ADJ[b] ??= []).push([a, c]); });

/* Canonical state: round 5, Step 2, resource phase, 4 players, regions N/O/M/W.
   Player order (most cities, then biggest plant): EcoStar, Petronord, You, Atomix.
   Resource buying runs in reverse order: Atomix (done), YOU (now), Petronord, EcoStar. */
const BASE = {
  round: 5, step: 2, phase: 'resources', regions: ['N', 'O', 'M', 'W'],
  players: [
    { id: 0, co: 'kohle', human: true, name: 'Kohle & Stahl', money: 47,
      plants: [{ n: 8, store: { coal: 1 } }, { n: 15, store: { coal: 2 } }, { n: 21, store: { oil: 1 } }],
      cities: ['duisburg', 'essen', 'dortmund', 'duesseldorf', 'koeln', 'muenster'] },
    { id: 1, co: 'eco', name: 'EcoStar', money: 38,
      plants: [{ n: 13, store: {} }, { n: 22, store: {} }, { n: 26, store: { oil: 2 } }],
      cities: ['hamburg', 'kiel', 'luebeck', 'bremen', 'cuxhaven', 'schwerin', 'hannover'] },
    { id: 2, co: 'petro', name: 'Petronord', money: 52,
      plants: [{ n: 7, store: { oil: 2 } }, { n: 16, store: { oil: 2 } }, { n: 25, store: { coal: 1 } }],
      cities: ['berlin', 'potsdam', 'leipzig', 'dresden', 'chemnitz', 'halle', 'magdeburg'] },
    { id: 3, co: 'atom', name: 'Atomix', money: 41,
      plants: [{ n: 11, store: { uranium: 1 } }, { n: 17, store: { uranium: 1 } }, { n: 24, store: { garbage: 2 } }],
      cities: ['hannover', 'braunschweig', 'goettingen', 'kassel', 'erfurt'] },
  ],
  order: [1, 2, 0, 3],          // player order
  buyOrder: [3, 0, 2, 1],       // resource/build order (reverse)
  active: 0, done: [3],
  /* resources available in the market (filled from the expensive end) */
  avail: { coal: 14, oil: 9, garbage: 10, uranium: 3 },
  lastSeen: { coal: 14, oil: 9, garbage: 11, uranium: 5 }, // supply when you last acted (Atomix has bought since)
  plantMarket: { current: [27, 28, 29, 30], future: [31, 32, 35, 36] },
  since: [ // what changed since your last action (for the "return after rival turn" walkthrough)
    { pid: 3, text: 'bought 2 uranium for 18 €', res: 'uranium', n: 2, cost: 18 },
    { pid: 3, text: 'bought 1 garbage for 5 €', res: 'garbage', n: 1, cost: 5 },
  ],
};

const EXTRA = [ // used only for the 5- and 6-player stress states
  { co: 'netz', name: 'Netzbau', money: 33, plants: [{ n: 10, store: { coal: 2 } }, { n: 20, store: {} }],
    cities: ['frankfurt', 'mainz', 'mannheim', 'koblenz'] },
  { co: 'recy', name: 'Recycla', money: 999, plants: [{ n: 6, store: {} }, { n: 14, store: { garbage: 4 } }, { n: 19, store: {} }, { n: 30, store: {} }, { n: 38, store: {} }],
    cities: ['nuernberg', 'wuerzburg', 'regensburg'] },
];

export function makeState(nPlayers = 4, opts = {}) {
  const S = JSON.parse(JSON.stringify(BASE));
  if (nPlayers < 4) {
    const keep = [0, 1, 2].slice(0, nPlayers);
    S.players = S.players.filter(p => keep.includes(p.id));
    S.order = S.order.filter(id => keep.includes(id)); S.buyOrder = S.buyOrder.filter(id => keep.includes(id));
    S.done = []; S.since = [];
  }
  for (let i = 4; i < nPlayers; i++) {
    const e = JSON.parse(JSON.stringify(EXTRA[i - 4])); e.id = i; S.players.push(e);
    S.order.push(i); S.buyOrder.unshift(i); S.done.push(i);
    S.regions.push(i === 4 ? 'SW' : 'SO');
  }
  if (opts.longNames) S.players.forEach(p => { if (!p.human) p.name = p.name + ' Energieversorgung GmbH & Co. KG'; });
  if (opts.maxMoney) S.players.forEach(p => p.money = 9999);
  S.players.forEach(p => { p.links = networkLinks(p.cities); });
  return S;
}

/* links that join a player's own cities (spanning tree by cheapest edge) */
export function networkLinks(cities) {
  const set = new Set(cities), links = [], seen = new Set([cities[0]]);
  const cand = DE.edges.filter(([a, b]) => set.has(a) && set.has(b)).sort((x, y) => x[2] - y[2]);
  let grew = true;
  while (grew) { grew = false;
    for (const [a, b, c] of cand) {
      if (seen.has(a) !== seen.has(b)) { links.push([a, b, c]); seen.add(a); seen.add(b); grew = true; }
    }
  }
  return links;
}

/* ---------- rule helpers (verified against gridmaster2.html behaviour) ---------- */
export function prices(r) { return DE.market.prices[r]; }
/* price of the k-th unit bought now (k = 0 first) */
export function unitPrice(S, r, k = 0) {
  const P = prices(r), left = S.avail[r] - k; if (left <= 0) return null;
  return P[P.length - left];
}
export function buyCost(S, r, n) {
  let t = 0; for (let k = 0; k < n; k++) { const p = unitPrice(S, r, k); if (p == null) return null; t += p; } return t;
}
export function capacity(pl) { const p = plant(pl.n); return p.need * 2; }
export function stored(pl) { return Object.values(pl.store).reduce((a, b) => a + b, 0); }
export function slotFree(pl, r) { const p = plant(pl.n); return accepts(p, r) && stored(pl) < capacity(pl); }

export const CITY_COST = [10, 15, 20]; // slot cost by order of occupation
export function owners(S, city) { return S.players.filter(p => p.cities.includes(city)); }
export function slotCost(S, city) {
  const k = owners(S, city).length; return k < S.step ? CITY_COST[k] : null;
}
/* Dijkstra from a player's network to target: cheapest connection cost */
export function connectCost(S, pid, target) {
  const P = S.players[pid];
  if (P.cities.includes(target)) return null;
  const dist = {}, prev = {}, Q = new Set(Object.keys(CITY));
  for (const k of Q) dist[k] = Infinity;
  for (const c of P.cities) dist[c] = 0;
  if (!P.cities.length) dist[target] = 0;
  while (Q.size) {
    let u = null, best = Infinity; for (const k of Q) if (dist[k] < best) { best = dist[k]; u = k; }
    if (u == null) break; Q.delete(u); if (u === target) break;
    for (const [v, c] of ADJ[u] || []) { const nd = dist[u] + c; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; } }
  }
  const path = []; let u = target; while (u && dist[u] > 0) { path.unshift(u); u = prev[u]; } if (u) path.unshift(u);
  return { cost: dist[target], path };
}
export function powerable(P) { // cities you can supply with current storage (greedy, for previews)
  let cap = 0; for (const pl of P.plants) { const p = plant(pl.n); if (p.type === 'eco' || p.type === 'fusion' || stored(pl) >= p.need) cap += p.cities; }
  return Math.min(cap, P.cities.length);
}
export function income(n) { return DE.pay[Math.min(n, DE.pay.length - 1)]; }
export { DE };
