/* The board exactly as the game draws it (board15.js), fed with the same recorded game as the new directions. The atelier talks to it by postMessage. */
import { createBoard } from '../../bauhaus/r15/board15.js';
import { attachCamera } from '../../studio/world.js';
import { DE, MAP_ID } from '../../bauhaus/r15/mapdata.js';
import { stateAt, prepare } from './games.js';

const CO = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'], box = document.getElementById('t'), games = await fetch('games.json').then((r) => r.json());
let W = null, cam = null, now = null, fr = [], tk = 0;
function show({ players, at, night }) {
  W?.R.destroy(); box.replaceChildren(document.createElement('canvas')); const cv = box.firstChild, G = prepare(games[MAP_ID][players], DE), S = stateAt(G, DE, at); now = { G, S };
  const id = (i) => DE.cities[i].id, owners = {}; S.own.forEach((o, i) => { if (o.length) owners[id(i)] = o; });
  const V = { round: S.round, step: S.step, regions: G.reg, players: S.net.map((n, i) => ({ id: i, co: CO[i], cities: n.cities.map(id), links: n.links.map((e) => DE.edges[e].slice(0, 2)) })) };
  W = createBoard(cv, V, { owners, me: 0, chroma: () => 'A', net: () => 'C' }); cam = attachCamera(W.R, cv, { lim: W.lim }); W.R.resize(); cam.set(W.frameAll(innerWidth / innerHeight), true); if (night) W.mono(true, 1); }
async function act(a) { const { S, G } = now, id = (i) => DE.cities[i].id;
  if (a === 'build') { const p = S.next; if (!p) return; const e = p.edges.length ? DE.edges[p.edges.at(-1)] : null, to = id(p.city), from = e ? (e[0] === to ? e[1] : e[0]) : null; cam.fly(W.frameIds([to, ...(from ? [from] : [])], innerWidth / innerHeight), 700); await W.build(CO[p.pid], from, to); }
  if (a === 'power') { await W.mono(true); await Promise.all(S.net.map((n, i) => { const ids = n.cities.map(id); return ids.length ? W.flow(ids, CO[i], Object.fromEntries(ids.map((c, k) => [c, k]))) : 0; })); }
  parent.postMessage({ today: 'done' }, '*'); }
addEventListener('message', (e) => { if (e.source !== parent) return; const d = e.data; if (d?.show) show(d.show); if (d?.act) act(d.act); if (d?.night !== undefined) W?.mono(!!d.night, 900);
  if (d?.view) cam?.set({ ...W.frameAll(innerWidth / innerHeight), ...({ plan: W.frameTop(innerWidth / innerHeight), low: { pitch: .42, yaw: -.45 } }[d.view] || {}) }); if (d?.measure) { const stop = W.R.hold(); fr = []; let l = 0; const f = (t) => { if (l) fr.push(t - l); l = t; if (fr.length < 90) requestAnimationFrame(f); else { stop(); fr.sort((a, b) => a - b); const g = W.R.stats; parent.postMessage({ today: 'perf', p50: fr[45], p95: fr[85], cpu: g.ms, draws: g.draws, tris: g.tris, q: W.R.quality() }, '*'); } }; requestAnimationFrame(f); } });
const q = new URLSearchParams(location.search); if (parent === window || q.has('at')) show({ players: +(q.get('players') || 4), at: +(q.get('at') ?? 1), night: q.has('night') });
self.today = { act, get W() { return W; }, get cam() { return cam; } }; parent.postMessage({ today: 'ready' }, '*');
