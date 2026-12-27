/* One real game behind every scene: the engine and the computer players play Germany with five companies up to the end; Green is you.
   Kept: the state in every phase of round 6, the fuel price at the start of every round, and in which round every line and city was built. */
import { createEngine, PAY } from '../../engine/engine.js';
import { createAI } from '../../engine/ai.js';
import { DE } from '../../studio/data-de.js';
import { needs } from '../strip.js';

const E = createEngine({ id: 'de', ...DE }), AI = createAI(E), Q = E.queries, PL = E.PLANTS, RES = ['coal', 'oil', 'garbage', 'uranium'], ROSTER = ['kohle', 'eco', 'petro', 'atom', 'netz'], ME = 1, ROUND = 6;
export const NAME = { kohle: 'Braun', eco: 'Du', petro: 'Blau', atom: 'Gelb', netz: 'Rot' }, STOFF = { coal: 'Kohle', oil: 'Öl', garbage: 'Müll', uranium: 'Uran' };
const SNAP = {}, HIST = { price: [], net: [] }; { let S = E.newGame({ seed: 65, players: ROSTER.map((co) => ({ name: NAME[co], co, ai: 'normal' })) }), g = 0; const at = { PHASE_2_SELECT_PLANT: 'auction', PHASE_3_BUY_RESOURCES: 'fuel', PHASE_4_BUILD_CITIES: 'build', PHASE_5_BUREAUCRACY: 'power' };
  while (S.fsm !== 'GAME_OVER' && g++ < 9000) { const p = E.actor(S), k = at[S.fsm]; if (k === 'fuel' && !HIST.price[S.round - 1]) HIST.price[S.round - 1] = RES.map((r) => Q.nextPrice(S, r, 0, S.players[p]) ?? 0); if (k === 'power') HIST.net[S.round - 1] ??= S.players.map((q) => ({ c: q.cities.length, l: q.links.length })); if (S.round === ROUND - 1) SNAP.before = S.order; if (S.round === ROUND && k && p === ME) SNAP[k] ??= S; S = E.apply(S, AI.decide(S, p)).state; } SNAP.final = S; }

const need = (n) => needs(PL[n]), takes = (n) => ({ hybrid: ['coal', 'oil'] })[PL[n].type] || (need(n) ? [PL[n].type] : []), co = (i) => ROSTER[i], CITY = Object.fromEntries(DE.cities.map((c) => [c.id, c]));
const S = SNAP.build, me = S.players[ME], opts = Q.buildOptions(S, me).filter((o) => o.cost <= me.money), price = (S, r, k = 0) => Q.nextPrice(S, r, k, S.players[ME]), run = (n, S) => { const t = takes(n), k = need(n); let c = 0; for (let i = 0; i < k; i++) c += Math.min(...t.map((r) => price(S, r, i) ?? 99)); return c; };
/* a way out of your own network over three free lines that runs across the picture, so that no house hides the next: what the building questions show */
const EDGE = (a, b) => DE.edges.find((e) => e.includes(a) && e.includes(b))[2], WAY = ['muenchen', 'passau', 'regensburg', 'nuernberg'], chain = { ids: WAY, cost: WAY.slice(1).map((c, i) => EDGE(WAY[i], c)) };
/* the richest city: the one most companies share, or else the best connected of yours */
const shared = Object.entries(S.owners).sort((a, b) => b[1].length - a[1].length)[0]?.[0] || me.cities[0], NUMS = [...SNAP.auction.market, ...SNAP.auction.deck.slice(0, 1), ...SNAP.power.players[ME].plants, ...SNAP.auction.players.flatMap((p) => p.plants)];
export const ST = { E, Q, PL, DE, RES, ME, SNAP, HIST, PAY, ROUND, S, me, opts, chain, shared, co, need, takes, price, run, CITY, NUMS, buyN: Q.buyN(SNAP.auction), WORDS: ['Kohle', 'Öl', 'Müll', 'Uran', 'Stapel', 'Zukunft', 'Markt', 'Geld', 'Runde', 'Jetzt', 'Später', ...[...opts].sort((a, b) => a.cost - b.cost).slice(0, 6).map((o) => CITY[o.city].name)], name: (i) => NAME[co(i)] };
