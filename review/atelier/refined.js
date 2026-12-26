/* The board before and after DEC-227, one recorded game, one camera. oldboard.js and oldgl.js are frozen copies of the board as it was; the other side is the game's own board.
   Decisions go to W4: through the studio (window.parent.ATELIER) or, opened alone, into the same record. */
import { createBoard as today } from './oldboard.js';
import { createBoard as refined } from '../../bauhaus/r15/board15.js';
import { attachCamera } from '../../studio/world.js';
import { DE, MAP_ID } from '../../bauhaus/r15/mapdata.js';
import { stateAt, prepare, stepsOf } from './games.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], h = (t) => { const d = document.createElement('template'); d.innerHTML = t.trim(); return d.content.firstElementChild; };
const MAPS = [['de', 'Germany'], ['eu', 'Europe'], ['na', 'North America'], ['fr', 'France'], ['it', 'Italy'], ['kr', 'Korea'], ['jp', 'Japan'], ['uk', 'UK & Ireland'], ['ind', 'India'], ['br', 'Brazil'], ['cn', 'China'], ['au', 'Australia'], ['ru', 'Russia'], ['es', 'Spain & Portugal'], ['bx', 'Benelux'], ['bw', 'Baden-Württemberg'], ['ce', 'Central Europe'], ['ne', 'Northern Europe'], ['qc', 'Québec']];
const CO = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'], PARTS = ['Clear land, no weave or stains', 'Calm coasts and borders', 'Thinner lines, small stops', 'Quiet regions out of play', 'Short, clean shadows', 'Slimmer masts', 'Larger city names', 'More of the country in view'];
const host = (() => { try { return parent !== window && parent.ATELIER || null; } catch { return null; } })(), KEY = 'gm2-review-1', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const get = () => (host ? host.get('W4') : read().W4) || {}, put = (o) => { if (host) host.put('W4', o); else { const a = read(); a.W4 = { ...a.W4, ...o }; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch {} } };
const q = new URLSearchParams(location.search), room = get().room || {};
if (!q.get('map') && room.map && room.map !== MAP_ID) { location.replace(`?map=${room.map}`); await new Promise(() => {}); } /* the map is read once per page */
const st = { mode: q.get('mode') || room.mode || 'both', n: +(q.get('players') || room.n || 4), at: +(q.get('at') ?? room.at ?? .75), cut: 50, night: false, view: 'table', tab: null, busy: false }, keep = () => put({ room: { map: MAP_ID, mode: st.mode, n: st.n, at: st.at } });
const games = await fetch('games.json').then((r) => r.json()), id = (i) => DE.cities[i].id, asp = () => innerWidth / innerHeight; let G, S, A, B, cam;

/* ---------- the two boards ---------- */
function make(create, box) { const cv = document.createElement('canvas'), owners = {}; box.replaceChildren(cv); S.own.forEach((o, i) => { if (o.length) owners[id(i)] = o; });
  const W = create(cv, { round: S.round, step: S.step, regions: G.reg, players: S.net.map((n, i) => ({ id: i, co: CO[i], cities: n.cities.map(id), links: n.links.map((e) => DE.edges[e].slice(0, 2)) })) }, { owners, me: 0, chroma: () => 'A', net: () => 'C' });
  W.mono(st.night, 1); W.R.resize(); return W; }
function build(stay) { const c = stay && cam ? { ...cam.tgt } : null; A?.R.destroy(); B?.R.destroy(); G = prepare(games[MAP_ID][st.n], DE); S = stateAt(G, DE, st.at); A = make(today, $('#old')); B = make(refined, $('#new'));
  /* the refined board carries the camera, today's follows, so both always show the same place */
  cam = attachCamera(B.R, $('#hold'), { lim: B.lim }); const own = B.onFrame; B.onFrame = () => { own?.(); if (['tx', 'ty', 'tz', 'dist', 'yaw', 'pitch', 'fov'].some((k) => A.R.cam[k] !== B.R.cam[k])) { Object.assign(A.R.cam, B.R.cam); A.R.invalidate(); } };
  cam.set(c || viewOf(st.view), true); }
function viewOf(v) { const f = B.frameAll(asp()); if (v === 'plan') return { ...B.frameTop(asp()), yaw: 0 }; if (v === 'low') return { ...f, pitch: .5, yaw: -.42, dist: f.dist * .85 }; if (v === 'near') { const c = S.next || { city: S.net[0].cities[0] ?? 0 }, g = B.geom().P[id(c.city)]; return { ...f, tx: g[0], tz: g[1], pitch: .72, dist: f.dist * .3 }; } return f; }
const look = (v) => { st.view = v; cam.set(viewOf(v)); ui(); };

/* ---------- play ---------- */
async function play(what) { if (st.busy) return; st.busy = true; ui(); const go = async (W) => { if (what === 'build') { const p = S.next, e = p.edges.length ? DE.edges[p.edges.at(-1)] : null, to = id(p.city), from = e ? (e[0] === to ? e[1] : e[0]) : null; await W.build(CO[p.pid], from, to); } else { await W.mono(true); await Promise.all(S.net.map((n, i) => { const ids = n.cities.map(id); return ids.length ? W.flow(ids, CO[i], Object.fromEntries(ids.map((c, k) => [c, k]))) : 0; })); } };
  if (what === 'build' && S.next) { const p = S.next, e = p.edges.length ? DE.edges[p.edges.at(-1)].slice(0, 2) : [id(p.city)]; cam.set(B.frameIds(e, asp())); await new Promise((r) => setTimeout(r, 500)); }
  if (what === 'power') st.night = true; try { await Promise.all([go(A), go(B)]); } finally { st.busy = false; } if (what === 'build') { const of = stepsOf(G).length; st.at = Math.min(1, (S.n + 1) / of); S = stateAt(G, DE, st.at); keep(); } ui(); }

/* ---------- controls ---------- */
const seg = (i, label, list, f) => { const e = h(`<div class="seg" id="${i}" role="group" aria-label="${label}">${list.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`); e.onclick = (x) => { const b = x.target.closest('button'); if (b && !b.disabled) f(b.dataset.v); }; return e; }, press = (s, v) => $$(s + ' button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
$('#top').append(seg('mode', 'Board', [['old', 'Before'], ['both', 'Compare'], ['new', 'Now']], (v) => { st.mode = v; keep(); ui(); }), h(`<select id="map" aria-label="Map">${MAPS.filter(([k]) => games[k]).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>`), h(`<select id="n" aria-label="Players">${[2, 3, 4, 5, 6].map((n) => `<option value="${n}">${n} players</option>`).join('')}</select>`),
  Object.assign(seg('views', 'View', [['table', 'Table'], ['low', 'Low'], ['near', 'Close'], ['plan', 'Plan']], look), { className: 'seg push' }));
if (host) { const b = h('<button class="btn" id="full">Full screen</button>'); b.onclick = () => { b.textContent = host.full() ? 'Leave full' : 'Full screen'; }; $('#top').append(b); }
$('#map').value = MAP_ID; $('#map').onchange = (e) => { put({ room: { map: e.target.value, mode: st.mode, n: st.n, at: st.at } }); location.search = `?map=${e.target.value}`; }; $('#n').onchange = (e) => { st.n = +e.target.value; keep(); build(); ui(); };
[['idea', 'Changes'], ['parts', 'Decide']].forEach(([v, t]) => { const b = h(`<button data-v="${v}">${t}</button>`); b.onclick = () => { st.tab = st.tab === v ? null : v; ui(); }; $('#desk').append(b); });
const so = h('<label id="stageof"><span></span><input type="range" min="0" step="1" aria-label="Stage of the game"></label>'); $('input', so).oninput = (e) => { st.at = +e.target.value / stepsOf(G).length; S = stateAt(G, DE, st.at); stage(); }; $('input', so).onchange = () => { build(true); keep(); ui(); };
$('#foot').append(so, seg('acts', 'Play', [['build', 'Build a city'], ['power', 'Power on']], play), seg('sky', 'Light', [['false', 'Day'], ['true', 'Dusk']], (v) => { const on = v === 'true'; if (on === st.night) return; st.night = on; if (!on) build(true); else [A, B].forEach((W) => W.mono(true)); ui(); }));
const stage = () => { $('input', so).max = S.of; $('input', so).value = S.n; $('span', so).innerHTML = `<b>Round ${S.round}</b>${S.n} of ${S.of} built`; };
function cut(v) { st.cut = Math.min(95, Math.max(5, v)); document.body.style.setProperty('--cut', st.cut + '%'); $('#wipe').setAttribute('aria-valuenow', Math.round(st.cut)); }
$('#wipe').onpointerdown = (e) => { $('#wipe').setPointerCapture(e.pointerId); }; $('#wipe').onpointermove = (e) => { if ($('#wipe').hasPointerCapture(e.pointerId)) cut(e.clientX / innerWidth * 100); }; $('#wipe').onkeydown = (e) => { const d = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (d) { cut(st.cut + d); e.preventDefault(); } };
function ui() { document.body.dataset.mode = st.mode; press('#mode', st.mode); press('#views', st.view); press('#sky', st.night); $('#n').value = st.n; stage(); $$('#acts button').forEach((b) => { b.disabled = st.busy || (b.dataset.v === 'build' && !S.next); }); $('input', so).disabled = $('#n').disabled = st.busy; $$('#sky button').forEach((b) => { b.disabled = st.busy; });
  $$('.tag').forEach((e) => e.remove()); if (st.mode === 'both' && !st.tab) $('#stage').append(h('<div class="tag l" style="right:auto;left:100px">Before</div>'), h('<div class="tag r" style="left:auto;right:10px">Now</div>')); drawer(); }
function drawer() { const el = $('#drawer'); el.hidden = !st.tab; $$('#desk button').forEach((b) => b.setAttribute('aria-expanded', b.dataset.v === st.tab)); el.replaceChildren();
  if (st.tab === 'idea') el.append(h('<h2>Same board, cleaner drawing</h2>'), h('<p>Colours, houses, prices and layout stay as they are.</p>'), h('<ul><li>The weave and grey stains on the land are gone.</li><li>Coasts and borders run in long lines with one corner radius.</li><li>Lines are thinner. A small stop replaces the bullseye at each end.</li><li>Regions out of play have engraved grey lines, so yours stand out.</li><li>Shadows are short, and only buildings cast them.</li><li>City names are a little larger.</li></ul>'));
  if (st.tab === 'parts') { const d = get(), have = new Set(d.parts), rows = h(`<div class="rows" role="group" aria-label="Keep these parts">${PARTS.map((p) => `<button aria-pressed="${have.has(p)}">${p}</button>`).join('')}</div>`), v = h('<div class="verdict"><button data-v="approve">Approve</button><button data-v="refine">Refine</button><button data-v="reject">Reject</button><textarea aria-label="Comment" placeholder="Comment"></textarea></div>'), mark = () => $$('button', v).forEach((b) => b.setAttribute('aria-pressed', get().v === b.dataset.v)); mark();
    rows.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const p = b.textContent; have.has(p) ? have.delete(p) : have.add(p); put({ parts: [...have] }); b.setAttribute('aria-pressed', have.has(p)); }; v.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; put({ v: get().v === b.dataset.v ? undefined : b.dataset.v }); mark(); };
    $('textarea', v).value = d.c || ''; $('textarea', v).oninput = (e) => put({ c: e.target.value }); el.append(h('<p>Approve all of it, or tap only the parts you want.</p>'), rows, v); } }

/* ---------- go ---------- */
try { await new Promise((r) => setTimeout(r, 30)); build(); cut(50); ui(); $('#say').textContent = ''; let w = 0; addEventListener('resize', () => { clearTimeout(w); w = setTimeout(() => { A.R.resize(); B.R.resize(); look(st.view); }, 120); }); addEventListener('gm2-gl-lost', () => { $('#say').textContent = 'The picture was lost. Reload the page to build it again.'; }); }
catch (e) { console.error(e); $('#say').textContent = `The board could not be built. ${e.message}`; }
window.ROOM = { st, get A() { return A; }, get B() { return B; }, get cam() { return cam; }, play, ready: true };
