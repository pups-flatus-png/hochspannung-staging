/* V8, the Ivory board in play. The game's own rules and computer players; every build turn of a whole game is a position you can stand in.
   Tap a site: the route, the price and the building's white model appear. Tap again (or Build): it is paid for and built. End turn: the rivals answer.
   Treatment 0 is the same position on the board the game has today. x is lent by stage.js, kit by model-scenes.js. */
import { createBoard } from '../bauhaus/r15/board15.js';
import { attachCamera } from '../studio/world.js';
import { D, skipAll } from '../studio/director.js';
import { plantStrip, stock, supply } from './strip.js';

export default (x, kit) => {
  const { S0, C, ES, P, DE, CO_BH, co, name, el, wait, lerp, tween, table, over, cap, AI, TAPE } = x, E = C.E, Q = E.queries, { CITY } = kit;
  const BUILD = 'PHASE_4_BUILD_CITIES', OVER = 'GAME_OVER', clone = (o) => JSON.parse(JSON.stringify(o)), ivory = () => x.treat() === 1;
  /* a turn after some of its cities: the same steps the engine takes when the whole turn is committed */
  const sim = (S, pid, list) => { const T = clone(S), p = T.players[pid], steps = []; for (const c of list) { const o = Q.buildOptions(T, p).find((q) => q.city === c); if (!o) break; const path = o.jump || o.flat ? [] : Q.linkPath(T, p, c); p.money -= o.cost; p.cities.push(c); (T.owners[c] ??= []).push(pid); p.links.push(...path); if (o.jump) p.jumpUsed = true; steps.push({ ...o, path }); } return { T, p, steps }; };

  /* ---------- the game as a tape of build turns ---------- */
  let turns = null, t = 0, j = 0, now = null /* { T, p, pid, opts } */, sel = null, busy = false, auto = false, tags = [], B = null, over9 = null;
  const step1 = (S) => { let g = 0; while (S.fsm !== BUILD && S.fsm !== OVER && g++ < 4000) S = E.apply(S, AI.decide(S, E.actor(S))).state; return S; };
  const commit = (n) => E.apply(turns[n].S, { type: 'BUILD', pid: turns[n].pid, cities: turns[n].list }).state;
  /* the next turn in which somebody builds; your own turn is always one, even if a computer player would have passed */
  const next = (n, you) => { if (turns[n + 1]) return true; let S = commit(n); for (let g = 0; g < 200; g++) { S = step1(S); if (S.fsm === OVER) { over9 = S; return false; } const pid = E.actor(S), a = AI.decide(S, pid); if (a.cities.length || pid === you) { turns.push({ S, pid, list: a.cities }); return true; } S = E.apply(S, a).state; } return false; };
  function load() { if (turns) return; const at = TAPE.length; turns = [...TAPE]; const a = AI.decide(ES, E.actor(ES)); turns.push({ S: ES, pid: E.actor(ES), list: a.cities || [] }); while (next(turns.length - 1, -1)); t = at; j = 0; const can = (q) => q.list.length && q.S.players[q.pid].cities.length; if (!can(turns[t])) { const k = turns.findIndex((q, i) => i > at && can(q)); if (k > 0) t = k; } }
  const before = (n) => turns.slice(0, n).reduce((s, q) => s + q.list.length, 0), pos = () => before(t) + j, total = () => before(turns.length);
  const seekPos = (n) => { n = Math.max(0, Math.min(total(), n)); let k = 0; while (k < turns.length - 1 && n >= turns[k].list.length) n -= turns[k++].list.length; t = k; j = Math.min(n, turns[k].list.length); };

  /* ---------- the picture of one position ---------- */
  const me9 = () => co(now.pid), opt = (c) => now.opts.find((o) => o.city === c), cash = () => now.p.money, project = (id, y) => S0.W.R.project(kit.pt(id, y));
  function read() { const { S, pid, list } = turns[t], { T, p } = sim(S, pid, list.slice(0, j)); now = { T, p, pid, opts: Q.buildOptions(T, p) }; }
  function show(fresh = true) { read(); sel = null; if (ivory()) { if (fresh) { kit.game(now.T, now.pid); kit.K = kit.state({ mat: 1 }); } sites(); S0.W.R.touch(); } else today(); label(); rail(); }
  const sites = () => { for (const id in kit.K.cities) kit.K.cities[id].hl = 0; for (const k in kit.K.edges) kit.K.edges[k].hl = 0; for (const o of now.opts) if (o.cost <= cash()) kit.K.cities[o.city].hl = .5; };
  /* prices stand over their sites: solid if you can pay, hollow if not. They are the largest thing on the board after the buildings */
  function label() { tags.forEach((q) => q.e.remove()); tags = []; if (!ivory() || busy) return; let far = 0; for (const o of now.opts) { const can = o.cost <= cash(); if (!can && ++far > 5) continue; const e = document.createElement('button'); e.className = `ptag${can ? '' : ' no'}${sel?.city === o.city ? ' on' : ''}`; e.textContent = '€' + o.cost; e.setAttribute('aria-label', `${CITY[o.city].name}, ${o.cost} euro${can ? '' : ', too expensive'}`); e.onclick = () => tapCity(o.city); over.append(e); tags.push({ e, id: o.city, y: (now.T.owners[o.city] || []).length || sel?.city === o.city ? .66 : .12 }); } place(); }
  function place() { if (!ivory() || !S0.W?.R.project) return; for (const q of tags) { const s = project(q.id, q.y); q.e.style.transform = `translate(${s.x}px,${s.y - 5}px) translate(-50%,-100%)`; } }

  /* ---------- the rail: who builds, with what, and what this choice does ---------- */
  const NEXTSTEP = () => (now.T.step < 3 ? `Taken until step ${now.T.step + 1}` : 'This city is full'), who = (ids) => ids.map((i) => name(i)).join(' and ');
  function about() { if (!sel) return now.opts.some((o) => o.cost <= cash()) ? ['Choose a lit site', 'Its price is the line and the city together'] : ['Nothing in reach', 'The cash does not cover another city'];
    if (sel.edge) { const [a, b] = sel.edge, e = kit.K.edges[kit.key(a, b)], us = now.T.players.filter((p) => p.links.some(([c, d]) => kit.key(c, d) === kit.key(a, b))).map((p) => p.id); return [`${CITY[a].name} to ${CITY[b].name}`, `Costs €${e.cost}. ${us.length ? `Used by ${who(us)}` : 'Nobody has built here'}`]; }
    const c = sel.city, o = opt(c), ow = now.T.owners[c] || []; if (o) { const via = sel.path.slice(0, -1).map(([, b]) => CITY[b].name); return [CITY[c].name, o.cost > cash() ? `€${o.cost - cash()} short` : `Line €${o.conn} and city €${o.slot}${via.length ? `, through ${via.join(', ')}` : ''}`]; }
    return [CITY[c].name, ow.includes(now.pid) ? `Yours${ow.length > 1 ? `, shared with ${who(ow.filter((i) => i !== now.pid))}` : ''}` : !now.T.regions.includes(CITY[c].reg) ? 'This region is not in play' : ow.length ? `${who(ow)}. ${NEXTSTEP()}` : 'No line reaches this city']; }
  function rail(paid) { let r = over.querySelector('.prail'); if (!r) { r = el('prail'); r.addEventListener('click', (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a && !e.target.closest('[disabled]')) ACT[a](); }); }
    const { T, p, pid } = now, o = sel?.city && opt(sel.city), can = o && o.cost <= cash(), s0 = supply(Q, T, p), s1 = o ? supply(Q, T, { ...p, cities: [...p.cities, o.city] }) : s0, n1 = p.cities.length + (o ? 1 : 0), [h, sub] = about();
    const left = paid != null ? cash() - paid : o ? cash() - o.cost : cash(), chg = left !== cash();
    r.innerHTML = `<div class="a"><b class="who" style="--c:${CO_BH[co(pid)].col};--k:${CO_BH[co(pid)].ink || '#fff'}">${name(pid)}</b><span class="pts">${plantStrip(E.PLANTS, stock(E, T, p)) || '<em>No plants yet</em>'}</span><span class="fg9"><i>Cities</i><b>${p.cities.length}${o ? `<s></s>${n1}` : ''}</b></span><span class="fg9${s1 < n1 ? ' warn' : ''}"><i>Can supply</i><b>${s0}${o ? `<s></s>${s1}` : ''}</b></span><span class="fg9 cash${left < 0 ? ' neg' : ''}"><i>Cash</i><b>€${cash()}${chg ? `<s></s>${left < 0 ? '−' : ''}€${Math.abs(left)}` : ''}</b></span></div>
      <div class="b"><span class="say"><b>${h}</b><i>${sub}</i></span><button data-a="undo" ${pos() ? '' : 'disabled'}>Undo</button><button data-a="end">End turn</button><button class="go" data-a="build" ${can && !busy ? '' : 'disabled'}>${o ? `Build €${o.cost}` : 'Build'}</button></div>`; }
  const ACT = { build: () => (busy ? hurry() : build(sel.city)), undo: () => { if (!busy) { auto = false; seekPos(pos() - 1); show(); } }, end: () => (busy ? hurry() : endTurn()), whole: () => !busy && kit.fly(whole(), 700) };
  const hurry = () => { D.speed = 9; skipAll(); };

  /* ---------- choosing ---------- */
  function choose(city) { if (ivory()) { kit.K = kit.state({ mat: 1 }); sites(); } const o = opt(city); sel = { city, path: o && !o.jump && !o.flat ? Q.linkPath(now.T, now.p, city) : [] };
    if (!ivory()) { S0.W.clearPreview(); if (sel.path.length) S0.W.preview(sel.path); return rail(); }
    const c = kit.K.cities[city]; c.hl = o ? 1.5 : .25; for (const [a, b] of sel.path) { const e = kit.K.edges[kit.key(a, b)], w = kit.own(kit.K, a, b, me9(), 0); if (e) kit.run(220, (k) => { e.hl = .9 * k; if (w && w.turn[0] < .5) w.pre = k; }, { ease: 'lift' }); }
    if (o) { const [b, grow] = kit.seatIn(city); Object.assign(b, { ghost: 1, rise: 0 }); kit.run(280, (k) => { grow(k); b.rise = k; }, { ease: 'lift' }); } label(); rail(); S0.W.R.touch(); }
  function chooseEdge([a, b]) { kit.K = kit.state({ mat: 1 }); sites(); sel = { edge: [a, b] }; kit.K.edges[kit.key(a, b)].hl = 1.1; label(); rail(); S0.W.R.touch(); }
  function tapCity(c) { if (busy) return hurry(); auto = false; const o = opt(c); if (sel?.city === c && o && o.cost <= cash()) return build(c); choose(c); }
  function tap(e) { if (busy) return hurry(); auto = false; const r = table.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, near = DE.cities.map((c) => { const s = project(c.id, .05); return [Math.hypot(s.x - X, s.y - Y), c.id]; }).sort((a, b) => a[0] - b[0])[0], K = kit.K, line = Object.values(K.edges).filter((q) => q.on).map((q) => { const a = project(q.a, 0), b = project(q.b, 0); return [kit.segD([X, Y], [a.x, a.y], [b.x, b.y]), q]; }).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 30 || (near[0] < 46 && line[0] > 14)) return tapCity(near[1]); if (line[0] < 24) return chooseEdge([line[1].a, line[1].b]); if (sel) show(); }

  /* ---------- building ---------- */
  async function build(city, fast) { const T9 = turns[t]; if (T9.list[j] !== city) { T9.list = [...T9.list.slice(0, j), city]; turns.length = t + 1; over9 = null; } if (sel?.city !== city) { choose(city); if (fast) await wait(260); }
    const o = { ...opt(city), path: sel.path }; busy = true; tags.forEach((q) => q.e.remove()); tags = []; D.speed = P.pace * (fast ? 1.9 : j ? 1.4 : 1); const c = me9(); rail(0);
    if (!ivory()) { const { W } = S0; W.setInfo({}); for (const [a, b] of o.path) await W.build(c, a, b, false); W.clearPreview(); await W.build(c, null, city); }
    else { const K = kit.K, q = K.cities[city], g = q.b.at(-1); for (const id in K.cities) if (id !== city) K.cities[id].hl = 0;
      kit.pay = (n) => rail(n); await kit.lay(o); kit.pay = null; rail(o.cost); for (const [a, b] of o.path) { const e = K.edges[kit.key(a, b)]; kit.run(500, (k) => (e.hl = .9 * (1 - k))); }
      await kit.run(170, (k) => (g.rise = 1 - k), { ease: 'inout' }); Object.assign(g, { ghost: 0, rise: 1, floors: 3 });
      if (fast) { for (let f = 1; f <= 3; f++) { const a = (f - 1) / 3; await kit.run(210, (k) => (g.rise = a + k / 3), { ease: 'lift' }); } kit.shock(city); }
      else { g.fold = 0; g.drop = 1.5; await kit.run(320, (k) => (g.drop = 1.5 * (1 - k)), { ease: (k) => k * k }); kit.shock(city); await kit.run(900, (k) => (g.fold = k * .999), { ease: (k) => (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2) }); g.fold = 1; }
      kit.run(450, (k) => (q.hl = 1.5 * (1 - k))); if (!fast) { await kit.flow(now.pid, { extra: o.path, ms: 1500, rest: .3 }); const L = [...Object.values(K.cities).flatMap((r) => r.b), ...Object.values(K.edges).flatMap((r) => r.own)].map((b) => [b, b.lit instanceof Float32Array ? Float32Array.from(b.lit) : b.lit]); await kit.run(420, (k) => { for (const [b, v] of L) if (v.length) v.forEach((u, i) => (b.lit[i] = u * (1 - k))); else b.lit = v * (1 - k); }); } }
    D.speed = P.pace; busy = false; j++; show(); }

  /* ---------- the turn passes; the rivals build in front of you ---------- */
  const stage9 = () => { cap.textContent = ''; }, end9 = () => { const S = over9; cap.textContent = S ? `The game is over. ${name(S.ranking?.[0]?.pid ?? S.ranking?.[0]?.id ?? S.ranking?.[0] ?? 0)} wins.` : ''; };
  async function endTurn() { const you = turns[t].pid, q = turns[t]; if (j < q.list.length) { q.list = q.list.slice(0, j); turns.length = t + 1; over9 = null; } const run9 = (auto = 'turn'); stage9();
    while (auto === run9 && next(t, you)) { t++; j = 0; show(); await aim(); if (turns[t].pid === you) break; while (auto === run9 && j < turns[t].list.length) await build(turns[t].list[j], true); } if (t === turns.length - 1 && over9 && j >= turns[t].list.length) end9(); if (auto === run9) auto = false; }
  /* the player's Play: the whole game builds itself, from where you stand */
  async function watch() { if (auto) { auto = false; return; } if (busy) return; auto = 'watch'; stage9(); if (pos() >= total()) { seekPos(0); show(); }
    while (auto === 'watch') { if (j >= turns[t].list.length) { if (!next(t, -1)) { end9(); break; } t++; j = 0; show(); await aim(); continue; } await build(turns[t].list[j], true); await wait(P.hold * 160); } auto = false; }

  /* ---------- camera ---------- */
  const view9 = () => { const h = table.clientHeight || 700, m = { t: .09, b: (over.querySelector('.prail')?.offsetHeight || 126) / h + .03, l: .05, r: .05 }; kit.home(m); return m; };
  const whole = () => kit.fit(kit.around(DE.cities.filter((c) => now.T.regions.includes(c.reg)).map((c) => c.id), .5), kit.PIT(), kit.YAW(), view9());
  const mine = () => { const can = now.opts.filter((o) => o.cost <= cash()).slice(0, 14).map((o) => o.city), ids = [...now.p.cities, ...can]; return ids.length > 2 && now.p.cities.length ? kit.fit(kit.around(ids, .75), kit.PIT(), kit.YAW(), view9()) : whole(); };
  const aim = () => (ivory() ? kit.fly(mine(), 650) : Promise.resolve());

  /* ---------- today's board in the same position ---------- */
  function today() { B?.R.destroy(); table.replaceChildren(document.createElement('canvas')); const s = C.ES; C.ES = now.T; const V = C.view(); C.ES = s; const cv = table.firstChild, W = (B = createBoard(cv, V, { owners: now.T.owners, me: now.pid, chroma: () => 'A', net: () => 'C' })), cam = attachCamera(W.R, cv, { lim: W.lim, onMove() {}, claim: (e) => W.claim(e) }); S0.W = W; S0.cam = cam; W.R.resize(); cam.set(now.p.cities.length ? W.frameIds([...now.p.cities, ...now.opts.slice(0, 6).map((o) => o.city)], x.asp()) : W.frameAll(x.asp()), true);
    W.setInfo(Object.fromEntries(now.opts.filter((o) => o.cost <= cash()).map((o) => [o.city, { cls: 'can', cost: o.cost, click: () => tapCity(o.city) }]))); }

  /* ---------- examples of every state, found in this very game ---------- */
  const has = (T, a, b) => T.players.filter((p) => p.links.some(([c, d]) => kit.key(c, d) === kit.key(a, b))).length, cityWhere = (f) => (q) => { const p = q.S.players[q.pid], os = Q.buildOptions(q.S, p), c = DE.cities.find((c) => f(q.S, c, os.find((o) => o.city === c.id), p)); return c && { city: c.id }; }, edgeWhere = (f) => (q) => { const e = DE.edges.find((e) => q.S.regions.includes(CITY[e[0]].reg) && q.S.regions.includes(CITY[e[1]].reg) && f(q.S, e)); return e && { edge: [e[0], e[1]] }; };
  const STATES = { 'Site in reach': cityWhere((S, c, o, p) => o && p.cities.length && o.cost <= p.money && !(S.owners[c.id] || []).length), 'Route through a city': cityWhere((S, c, o, p) => o && p.cities.length && !o.jump && !o.flat && o.cost <= p.money && Q.linkPath(S, p, c.id).length > 1), 'Too expensive': cityWhere((S, c, o, p) => o && o.cost > p.money && p.cities.length), 'Taken for now': cityWhere((S, c, o, p) => !o && (S.owners[c.id] || []).length && !(S.owners[c.id] || []).includes(p.id)), 'Your city': cityWhere((S, c, o, p) => (S.owners[c.id] || []).length === 1 && p.cities.includes(c.id)), 'Two companies': cityWhere((S, c) => (S.owners[c.id] || []).length === 2), 'Three companies': cityWhere((S, c) => (S.owners[c.id] || []).length === 3), 'Region not in play': cityWhere((S, c) => !S.regions.includes(c.reg)),
    'Free line': edgeWhere((S, [a, b]) => !has(S, a, b)), 'One owner': edgeWhere((S, [a, b]) => has(S, a, b) === 1), 'Shared line': edgeWhere((S, [a, b]) => has(S, a, b) > 1), 'Dearest line': edgeWhere((S, e) => e[2] === Math.max(...DE.edges.filter((q) => S.regions.includes(CITY[q[0]].reg) && S.regions.includes(CITY[q[1]].reg)).map((q) => q[2]))) };
  async function example(n) { if (busy) hurry(); auto = false; if (!ivory()) return; for (const k of turns.map((_, i) => i).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))) { const hit = STATES[n](turns[k]); if (!hit) continue; const same = k === t && j === 0; t = k; j = 0; if (!same) show(); cap.textContent = ''; hit.city ? choose(hit.city) : chooseEdge(hit.edge); const ids = hit.city ? [hit.city, ...sel.path.flat()] : hit.edge; await kit.fly(kit.fit(kit.around([...new Set(ids)], 1.1), kit.PIT() - .1, kit.YAW(), view9()), 800); return; } cap.textContent = 'This does not happen in this game. Try six players or another map.'; }

  const api = { play: watch, show: example, states: Object.keys(STATES), step: (n) => { if (busy) return hurry(); auto = false; cap.textContent = ''; if (n > 0 && pos() < total()) { while (j >= turns[t].list.length) { t++; j = 0; } show(); return build(turns[t].list[j]); } seekPos(pos() + n); show(); }, seek: (n) => { auto = false; if (busy) return hurry(); cap.textContent = ''; seekPos(Math.round(n)); show(); },
    get state() { return { state: auto ? 'playing' : 'idle', turns: true, t: turns ? pos() : 0, dur: turns ? total() : 1, label: now ? `Round ${now.T.round}` : '', busy, paused: false, sel, pid: now?.pid, money: now?.p.money, cities: now?.p.cities.length }; } };
  return { kind: 'build', dur: 1, api, treats: [], idle() {}, begin() {},
    mount() { load(); auto = false; busy = false; tags = []; read(); if (ivory()) { B = null; kit.game(now.T, now.pid); const R = kit.mount(1), cv = R.canvas; R.onFrame = place; let d = null; const sg = { signal: R.signal }; cv.addEventListener('pointerdown', (e) => (d = [e.clientX, e.clientY]), sg); cv.addEventListener('pointerup', (e) => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 9) tap(e); d = null; }, sg); }
      show(false); if (ivory()) { const w = el('pwhole', 'Whole map'); w.setAttribute('role', 'button'); w.tabIndex = 0; w.onclick = ACT.whole; S0.cam.set(mine(), true); S0.W.R.touch(); requestAnimationFrame(place); } return true; } };
};
