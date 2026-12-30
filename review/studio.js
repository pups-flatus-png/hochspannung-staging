/* Design Review Studio. Everything "proposed" is an experiment that lives only here: nothing on this page changes the game.
   Data is real: the game's engine, the Germany map, a game played to round 4 by the game's own AI, and the game's 3D board.
   "Current" pictures are screenshots of the build named in the header (shots/). Decisions stay in this browser until exported. */
import { createController } from '../studio/play.js';
import { attachCamera } from '../studio/world.js';
import { createBoard } from '../bauhaus/r15/board15.js';
import { createAI } from '../bauhaus/r15/ai15.js';
import { DE } from '../bauhaus/r15/mapdata.js';
import { CO_BH, RES_BH } from '../bauhaus/r15/tokens.js';
import { proposalCard, configs as s789cfg } from './s789.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const eur = (n) => '€' + n, CITY = Object.fromEntries(DE.cities.map((c) => [c.id, c]));

/* ---------- one real game, stopped at a chosen moment (same seed as the screenshots) ---------- */
function game(fsm, round = 4, players = 4) {
  const C = createController({ players, humans: [0], seed: 4242, level: 'normal' }), AI = createAI(C.E);
  let g = 0; while (!(C.ES.fsm === fsm && C.ES.round >= round && C.E.actor(C.ES) === 0) && C.ES.fsm !== 'GAME_OVER' && g++ < 9000) C.ES = C.E.apply(C.ES, AI.decide(C.ES, C.E.actor(C.ES))).state;
  return C;
}

/* ---------- decisions ---------- */
const KEY = 'gm2-review-1';
const dec = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(dec)); } catch {} drawNav(); };
const ALL = []; /* every proposal: { id, sec, title, how } */

function verdict(p) {
  const d = dec[p.id] || {}, el = h(`<div class="verdict" role="group" aria-label="Your decision on ${p.title}">
    ${[['approve', 'Approve'], ['refine', 'Refine'], ['reject', 'Reject']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${d.v === v}">${t}</button>`).join('')}
    <textarea placeholder="Comment" aria-label="Comment on ${p.title}"></textarea></div>`);
  const ta = $('textarea', el); ta.value = d.c || '';
  ta.oninput = () => { dec[p.id] = { ...dec[p.id], c: ta.value }; save(); };
  $$('button', el).forEach((b) => (b.onclick = () => { const v = dec[p.id]?.v === b.dataset.v ? undefined : b.dataset.v; dec[p.id] = { ...dec[p.id], v }; $$('button', el).forEach((x) => x.setAttribute('aria-pressed', x === b && !!v)); save(); }));
  return el;
}
const why = (p) => h(`<div class="why"><div><b>Today</b>${p.now}</div><div><b>Proposal</b>${p.next}</div><div><b>Gain and cost</b>${p.trade}</div></div>`);

/* a 1180×820 stage scaled into its column */
const fitter = new ResizeObserver((es) => es.forEach((e) => { const s = e.target.firstElementChild; if (s) s.style.transform = `scale(${e.contentRect.width / 1180})`; }));
function frame() { const f = h('<div class="fit"><div class="stage"></div></div>'); fitter.observe(f); return f; }

let cleanup = [];
const onLeave = (f) => cleanup.push(f);

/* a proposal with Current / Proposed / Wipe on the same stage */
function compare(p, build) {
  ALL.push(p);
  const card = h(`<section class="card" id="${p.id}"><header><h3><span class="tag ${p.pri || 'p2'}">${p.id}</span>${p.title}</h3>
    <div class="seg" role="group" aria-label="Compare">${['Current', 'Proposed', 'Wipe'].map((m) => `<button data-m="${m}" aria-pressed="${m === 'Proposed'}">${m}</button>`).join('')}</div></header></section>`);
  const f = frame(), st = f.firstElementChild, range = h('<input class="wipe-r" type="range" min="0" max="100" value="50" aria-label="Wipe between current and proposed" hidden>');
  const prop = h('<div class="st"></div>'), shot = h(`<img class="shot" src="shots/${p.shot}.jpg" alt="Current game screen: ${p.title}" hidden>`), wipe = h(`<div class="wipe" hidden><img src="shots/${p.shot}.jpg" alt=""></div>`);
  st.append(prop, shot, wipe);
  range.oninput = () => (wipe.style.width = range.value + '%'); wipe.style.width = '50%';
  $$('.seg button', card).forEach((b) => (b.onclick = () => { $$('.seg button', card).forEach((x) => x.setAttribute('aria-pressed', x === b));
    shot.hidden = b.dataset.m !== 'Current'; wipe.hidden = range.hidden = b.dataset.m !== 'Wipe'; }));
  card.append(f, range, why(p), verdict(p));
  queueMicrotask(() => build(prop));
  return card;
}

/* the real 3D board inside a box, with our own plates over it */
function board(box, C, o = {}) {
  const cv = document.createElement('canvas'), plates = h('<div class="plates"></div>'); box.append(cv, plates);
  let W, cam;
  try {
    W = createBoard(cv, C.view(), { owners: C.ES.owners, me: 0, chroma: () => o.chroma || 'A', names: () => false, net: () => true });
    cam = attachCamera(W.R, box.querySelector('canvas'), { lim: W.lim, onMove: () => place(), claim: (e) => W.claim(e) });
  } catch (e) { box.append(h(`<p style="position:absolute;inset:40% 20px;color:#fff">This browser gave no 3D context: ${e.message}</p>`)); return null; }
  function place() { const done = []; /* nearest first; a plate that would cover another is lifted clear of it */
    $$('.plate', plates).map((b) => [b, W.project(b.dataset.c)]).sort((a, b) => b[1].y - a[1].y).forEach(([b, p]) => { const w = b.offsetWidth, hh = b.offsetHeight; let y = p.y, hit;
      while ((hit = done.find((q) => Math.abs(q.x - p.x) < (q.w + w) / 2 + 4 && Math.abs(q.y - y) < hh + 4))) y = hit.y - hh - 5;
      done.push({ x: p.x, y, w }); b.style.left = p.x + 'px'; b.style.top = y + 'px'; }); }
  const asp = () => box.clientWidth / Math.max(1, box.clientHeight);
  const view = (v) => { cam.set(v || W.frameAll(asp()), true); W.R.resize(); requestAnimationFrame(() => requestAnimationFrame(place)); };
  W.onFrame = place; requestAnimationFrame(() => view());
  onLeave(() => { try { W.R.destroy(); } catch {} });
  return { W, plates, view, place, asp };
}

/* ================= screen redesigns ================= */
function buildScreen(root) {
  const C = game('PHASE_4_BUILD_CITIES'), E = C.E, Q = E.queries, me = C.ES.players[0];
  root.className = 'st'; root.style.gridTemplateRows = '64px 1fr 96px';
  const head = h('<div class="rail" style="border:0;border-bottom:var(--line)"><div style="border:0"><h4>Grow your grid</h4></div><div style="flex:1;border:0"><small>Every price stands on its city. Tap a plate to add it, again to remove it.</small></div></div>');
  const box = h('<div class="boardbox"></div>'), foot = h('<div class="rail"></div>'); root.append(head, box, foot);
  const B = board(box, C); if (!B) return;
  let sel = [];
  const plan = () => { const T = JSON.parse(JSON.stringify(C.ES)), q = T.players[0], out = [];
    for (const id of sel) { const o = Q.buildOptions(T, q).find((x) => x.city === id); if (!o) continue; out.push(o); q.cities.push(id); (T.owners[id] ??= []).push(0); if (o.jump) q.jumpUsed = true; } return { out, T, q }; };
  function draw() {
    const { out, T, q } = plan(), spent = out.reduce((a, x) => a + x.cost, 0), left = me.money - spent;
    B.W.preview?.(out.flatMap((x) => (x.jump || x.flat ? [] : Q.linkPath(T, q, x.city))));
    const opts = Q.buildOptions(T, q).slice(0, 6);
    B.plates.replaceChildren(...[...out.map((x) => ({ ...x, on: true })), ...opts].map((x) => {
      const can = x.on || x.cost <= left, el = h(`<button class="plate${can ? '' : ' no'}" data-c="${x.city}" aria-pressed="${!!x.on}" aria-label="${CITY[x.city].name}, ${x.cost} euro"><span>${CITY[x.city].name}</span><b>${eur(x.cost)}</b></button>`);
      el.onclick = () => { if (x.on) sel = sel.filter((c) => c !== x.city); else if (can) sel.push(x.city); draw(); }; return el; }));
    foot.innerHTML = `<div><small>Cash after</small><span class="big">${eur(left)}</span></div><div><small>Cities / powered</small><span class="big">${q.cities.length}<span style="font-size:22px"> / ${Math.min(q.cities.length, Q.capacity(me))}</span></span></div>
      <div class="chips">${out.length ? out.map((x) => `<button class="chip" data-rm="${x.city}">${CITY[x.city].name} · ${eur(x.cost)}<em>line ${x.conn} + city ${x.slot}</em></button>`).join('') : '<small>Nothing chosen yet</small>'}</div>
      <button class="key" ${out.length ? '' : 'disabled'}>${out.length ? `Build ${out.length} · ${eur(spent)}` : 'Choose a city'}</button>`;
    $$('[data-rm]', foot).forEach((b) => (b.onclick = () => { sel = sel.filter((c) => c !== b.dataset.rm); draw(); }));
    B.place();
  }
  draw();
}

function resourceScreen(root) {
  const C = game('PHASE_3_BUY_RESOURCES'), E = C.E, Q = E.queries, me = C.ES.players[0];
  root.className = 'st'; root.style.gridTemplateRows = '70px repeat(4, 1fr) 118px 92px';
  const cart = { coal: 0, oil: 0, garbage: 0, uranium: 0 };
  const plants = me.plants.map((n) => E.PLANTS[n]).filter((q) => q.need && !q.mine);
  function draw() {
    const v = E.validate(C.ES, { type: 'BUY', pid: 0, cart }), cost = v.cost || 0;
    const head = `<div class="rail" style="border:0;border-bottom:var(--line)"><div style="border:0"><h4>Fuel</h4></div><div style="flex:1;border:0"><small>Touch the last unit you want: everything cheaper comes with it.</small></div><div style="border:0;border-left:var(--line)"><small>Your cash</small><b style="font-size:26px">${eur(me.money)}</b></div></div>`;
    const ladders = Object.keys(cart).map((r) => {
      const have = C.ES.resMarket[r], prices = E.PRICES[r], cap = prices.length, start = cap - have;
      return `<div class="ladder"><div><b style="font-size:22px">${RES_BH[r].name}</b><br><small>${have} on sale · ${cart[r]} taken</small></div>
        <div class="units">${prices.map((_, i) => { const k = i - start + 1; if (i < start) return '<span class="unit gone"></span>';
          const ok = E.validate(C.ES, { type: 'BUY', pid: 0, cart: { ...cart, [r]: k } }).ok; const price = E.queries.buyCost(C.ES, r, k) - E.queries.buyCost(C.ES, r, k - 1);
          return `<button class="unit${k <= cart[r] ? ' take' : ''}" data-r="${r}" data-k="${k}" ${ok || k <= cart[r] ? '' : 'disabled'} aria-label="${k} ${RES_BH[r].name}">${price}</button>`; }).join('')}</div>
        <div style="text-align:right"><small>cost</small><br><b style="font-size:26px">${eur(cart[r] ? Q.buyCost(C.ES, r, cart[r]) : 0)}</b></div></div>`; }).join('');
    const pool = { ...me.pool }; for (const r in cart) pool[r] += cart[r];
    const slots = plants.map((q) => { const fs = q.type === 'hybrid' ? ['coal', 'oil'] : [q.type]; let got = 0; for (const f of fs) { const t = Math.min(pool[f], q.need - got); pool[f] -= t; got += t; }
      return `<div class="slotcard${got >= q.need ? ' full' : ''}"><div><b style="font-size:30px">${Math.floor(q.n)}</b><br><small>${fs.map((f) => RES_BH[f].name).join(' / ')}</small></div><div class="dots">${Array.from({ length: q.need }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div><b>${got >= q.need ? 'Ready' : `needs ${q.need - got}`}</b></div>`; }).join('');
    const total = Object.values(cart).reduce((a, b) => a + b, 0);
    root.innerHTML = head + ladders + `<div class="plantline">${slots}</div><div class="rail"><div style="flex:1"><small>Cash after</small><span class="big">${eur(me.money - cost)}</span></div><div><button class="btn" data-clear>Empty cart</button></div><button class="key">${total ? `Buy ${total} · ${eur(cost)}` : 'Buy nothing'}</button></div>`;
    $$('.unit[data-r]', root).forEach((b) => (b.onclick = () => { const r = b.dataset.r, k = +b.dataset.k; cart[r] = cart[r] === k ? k - 1 : k; draw(); }));
    $('[data-clear]', root).onclick = () => { for (const r in cart) cart[r] = 0; draw(); };
  }
  draw();
}

function bidScreen(root) {
  let C; for (let r = 2; r <= 7; r++) { C = game('PHASE_2_SELECT_PLANT', r); const p = C.ES.players[0]; if (p.money >= C.E.queries.minBid(C.ES, C.E.queries.buyable(C.ES)[0]) + 14) break; } /* a moment with room to bid */
  const E = C.E, Q = E.queries, me = C.ES.players[0];
  const n = Q.buyable(C.ES).find((x) => Q.minBid(C.ES, x) <= me.money) ?? Q.buyable(C.ES)[0], q = E.PLANTS[n], min = Q.minBid(C.ES, n);
  const fuel = q.need ? q.need * 4 : 0, city = Q.buildOptions(C.ES, me)[0]?.cost || 20, keep = Math.max(min, me.money - fuel - city);
  let max = Math.min(me.money, min + 3);
  root.className = 'st'; root.style.gridTemplateRows = '80px 250px 1fr 100px';
  function draw() {
    const span = Math.max(1, me.money - min), at = (v) => ((v - min) / span) * 100, left = me.money - max;
    root.innerHTML = `<div class="rail" style="border:0;border-bottom:var(--line)"><div style="border:0"><h4>Plant ${Math.floor(n)} at auction</h4></div></div>
      <div style="display:flex;gap:30px;padding:24px 40px;align-items:center"><div class="plantbig"><small style="color:#bbb">${q.type}</small><b>${Math.floor(n)}</b>${q.need ? `burns ${q.need}` : 'no fuel'} → ${q.cities} ${q.cities === 1 ? 'city' : 'cities'}</div>
        <div style="flex:1;display:flex;gap:44px"><div><small>Opens at</small><div class="big">${eur(min)}</div></div><div><small>Your limit</small><div class="big" style="color:var(--red)">${eur(max)}</div></div><div><small>Left if you pay it</small><div class="big">${eur(left)}</div></div></div></div>
      <div style="padding-top:30px"><div class="bidrail"><div class="track"></div><div class="fill" style="width:${at(max)}%"></div>
        ${keep > min && keep < me.money ? `<div class="mark" style="left:${at(keep)}%"><span>above ${eur(keep)}: no fuel or city left</span></div>` : ''}
        <input type="range" min="${min}" max="${me.money}" value="${max}" aria-label="Your highest bid"></div>
        <p style="margin:26px 40px 0"><small>Drag once. The game raises for you by one euro at a time and stops at your limit. You can lift or lower it while the others bid.</small></p></div>
      <div class="rail"><div style="flex:1"><small>Cash</small><span class="big">${eur(me.money)}</span></div><div><button class="btn">Drop out</button></div><button class="key">Bid up to ${eur(max)}</button></div>`;
    const r = $('input', root); r.oninput = () => { max = +r.value; $('.fill', root).style.width = at(max) + '%'; const big = $$('.big', root); big[1].textContent = eur(max); big[2].textContent = eur(me.money - max); $('.key', root).textContent = `Bid up to ${eur(max)}`; };
  }
  draw();
}

/* DEC-195 S4 refine: a plant is read as a picture, not as text: fuel units in the fuel's colour above, the cities it lights below (they fill when the switch is down) */
const FUELC = { coal: '#161616', oil: '#6B665E', gas: '#1F4FA0', trash: '#2E7D4F', garbage: '#2E7D4F', uranium: '#D62F1F', nuclear: '#D62F1F' };
const plantGlyph = (q, isOn) => { const t = String(q.type || '').toLowerCase(), col = FUELC[Object.keys(FUELC).find((k) => t.includes(k))] || '#161616';
  const fuel = q.need ? Array.from({ length: q.need }, () => `<i style="width:14px;height:14px;background:${col}"></i>`).join('') : '<i style="width:14px;height:14px;border:2.5px solid #161616;transform:rotate(45deg)"></i>';
  const cit = Array.from({ length: q.cities }, () => `<i style="width:20px;height:20px;border:2.5px solid #161616;background:${isOn ? '#D62F1F' : 'transparent'}"></i>`).join('');
  return `<span role="img" aria-label="${q.need ? `${q.need} ${q.type}` : 'free'}, lights ${q.cities} ${q.cities === 1 ? 'city' : 'cities'}" style="display:grid;gap:8px"><span style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;min-height:16px">${fuel}</span><span style="display:flex;gap:4px;flex-wrap:wrap">${cit}</span></span>`; };
function powerScreen(root) {
  const C = game('PHASE_5_BUREAUCRACY'), E = C.E, Q = E.queries, me = C.ES.players[0];
  const on = new Set(Q.bestPower(C.ES, me));
  root.className = 'st'; root.style.gridTemplateColumns = '560px 1fr';
  const desk = h('<div style="display:grid;grid-template-rows:70px 1fr 190px 96px;border-right:var(--line);min-height:0"></div>'), box = h('<div class="boardbox"></div>');
  root.append(desk, box); const B = board(box, C);
  const PAY = [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150];
  function draw() {
    const o = Q.powerOptions(C.ES, me, [...on]), lit = o ? o.powered : 0;
    desk.innerHTML = `<div class="rail" style="border:0;border-bottom:var(--line)"><div style="border:0"><h4>Power your cities</h4></div></div>
      <div style="display:grid;grid-template-columns:repeat(${Math.max(2, me.plants.length)},1fr);gap:14px;padding:18px;align-content:start">${me.plants.map((n) => { const q = E.PLANTS[n];
        return `<button class="sw" data-n="${n}" aria-pressed="${on.has(n)}"><b style="font-size:44px">${Math.floor(n)}</b>${plantGlyph(q, on.has(n))}<b>${on.has(n) ? 'ON' : 'OFF'}</b></button>`; }).join('')}</div>
      <div style="padding:14px 18px;background:var(--white);border-top:var(--line)"><small>Income by powered cities</small><div class="pay">${PAY.slice(0, 14).map((v, i) => `<i class="${i === lit ? 'now' : i < lit ? 'on' : ''}" style="height:${(v / 124) * 100}%" title="${i} cities: ${eur(v)}"></i>`).join('')}</div>
        <small>${lit} of ${me.cities.length} cities lit${lit < me.cities.length ? ` · one more city would pay ${eur(PAY[lit + 1] - PAY[lit])} more` : ''}</small></div>
      <button class="key" ${o ? '' : 'disabled'}>${o ? `Power ${lit} · +${eur(PAY[lit])}` : 'Not enough fuel'}</button>`;
    $$('.sw', desk).forEach((b) => (b.onclick = () => { const n = +b.dataset.n; on.has(n) ? on.delete(n) : on.add(n); draw(); }));
  }
  draw();
}


/* S5 (GM-137): a portfolio of four or more plants. Today every card shows its fuel as ~20 px dots; the proposal keeps the row as an overview and opens the tapped plant into a drawer with 64 px tokens. */
function portfolioScreen(root) {
  const C = game('PHASE_3_BUY_RESOURCES'), E = C.E, me = C.ES.players[0];
  const all = [...me.plants, ...Object.keys(E.PLANTS).map(Number)].map((n) => E.PLANTS[n]).filter((q) => q && q.need && !q.mine);
  const plants = [...new Map(all.map((q) => [q.n, q])).values()].slice(0, 4);
  root.className = 'st'; root.style.gridTemplateRows = '70px 120px 1fr 92px';
  const have = plants.map((q, i) => Math.min(q.need, i % 3)); let open = 0;
  function draw() {
    const q = plants[open], fs = q.type === 'hybrid' ? 'coal / oil' : q.type, tot = have.reduce((a, b) => a + b, 0), need = plants.reduce((a, p) => a + p.need, 0);
    root.innerHTML = `<div class="rail" style="border:0;border-bottom:var(--line)"><div style="border:0"><h4>Your plants</h4></div><div style="flex:1;border:0"><small>Tap a plant to open its fuel.</small></div></div>
      <div style="display:flex;gap:12px;padding:14px 18px">${plants.map((p, i) => `<button class="slotcard${i === open ? ' full' : ''}" data-i="${i}" aria-pressed="${i === open}" style="min-height:92px"><div><b style="font-size:30px">${Math.floor(p.n)}</b><br><small>${p.type}</small></div><div class="dots">${Array.from({ length: p.need }, (_, k) => `<i class="${k < have[i] ? 'on' : ''}" style="width:12px;height:12px"></i>`).join('')}</div></button>`).join('')}</div>
      <div style="margin:0 18px 14px;border:var(--line);background:var(--white);padding:18px 22px;display:grid;grid-template-columns:170px 1fr;gap:24px;align-items:center"><div><b style="font-size:58px">${Math.floor(q.n)}</b><br><small>${fs} · needs ${q.need}</small></div>
        <div style="display:flex;gap:14px;flex-wrap:wrap">${Array.from({ length: q.need }, (_, k) => `<button class="unit${k < have[open] ? ' take' : ''}" data-k="${k + 1}" aria-label="Unit ${k + 1}" style="flex:none;width:64px;height:64px;min-width:0;padding:0;font-size:20px">${k + 1}</button>`).join('')}</div></div>
      <div class="rail"><div style="flex:1"><small>${tot} of ${need} units loaded</small></div><button class="key">Done</button></div>`;
    $$('[data-i]', root).forEach((b) => (b.onclick = () => { open = +b.dataset.i; draw(); }));
    $$('.unit[data-k]', root).forEach((b) => (b.onclick = () => { const k = +b.dataset.k; have[open] = have[open] === k ? k - 1 : k; draw(); }));
  }
  draw();
}

/* S6: the uranium sale panel as a Bauhaus gauge (built in game as screen.js umTile + pw141.css) */
function uraniumScreen(root) {
  root.className = 'st ur6'; const P = [2, 3, 4, 5, 6, 7]; let units = [2, 2, 1, 0, 0, 0], sel = 2;
  const rod = (on) => `<svg viewBox="0 0 24 27"><rect x="8" y="5" width="8" height="17" fill="${on ? '#D62F1F' : 'none'}" ${on ? '' : 'stroke="#aaa" stroke-width="1.5"'}/><circle cx="12" cy="5" r="4" fill="${on ? '#D62F1F' : 'none'}" ${on ? '' : 'stroke="#aaa" stroke-width="1.5"'}/></svg>`;
  function draw() {
    const now = (() => { const i = units.findLastIndex((x) => x < 2); return i < 0 ? 0 : P[i]; })(), nx = P[Math.min(5, P.indexOf(now) + 1)] || 0;
    root.innerHTML = `<div class="ur6-t"><div class="ur6-h"><span>${rod(1)}</span><b>Uranium</b></div><div class="ur6-d"><small>Sells now at</small><b>${now ? '€' + now : '—'}</b></div>
      <div class="ur6-r">${P.map((p, i) => `<button data-i="${i}" class="${p === now ? 'now' : ''}${p === nx && nx !== now ? ' nx' : ''}"><b>€${p}</b>${[0, 1].map((j) => `<i class="${j < units[i] ? 'full' : ''}">${rod(j < units[i])}</i>`).join('')}</button>`).reverse().join('')}</div>
      <div class="ur6-f"><small>Next round, if nobody sells</small><b>${nx ? '€' + nx : '—'}</b></div></div><p class="ur6-n">Tap a row to load or unload a rod.</p>`;
    $$('[data-i]', root).forEach((b) => (b.onclick = () => { const i = +b.dataset.i; units[i] = (units[i] + 1) % 3; draw(); }));
  }
  draw();
}

const SCREENS = [
  { id: 'S6', pri: 'p1', title: 'Uranium sale panel: a Bauhaus price gauge', shot: 'uranium', build: uraniumScreen, now: 'Six thin full-height columns with tiny rods at the top and the prices lost in the bars; two plain sentences carry the price. Most of the tile is empty, and the numbers that matter are small.', next: 'Ink head with a yellow rod block; a yellow disc holds the price now; a vertical gauge, best price on top, one row per price with two rod slots filled from the left (solid red rod = unit, hatched = free); the next-round price row is marked red; a red strip forecasts the next round.', trade: 'Gain: the price you sell at is the largest number in the tile, and the gauge reads at a glance. Cost: the panel is narrow, so rows are the only layout that fits; Power phase keeps a compact column ladder. Approved 25 Dec (DEC-201). Built in game (screen.js umRail/umTile, pw141.css); not yet checked on the iPad.' },
  { id: 'S7', pri: 'p1', title: 'Build: choose cities on the map', shot: 's7-now', build: buildScreen, now: 'Build, as shipped in build 1798234495a (DEC-222): the company mat folds to a strip and the cities come three at a time behind a pager. Nothing scrolls, but a player pages to compare, matches a name in the list to a bare number on the map, and sees none of the strategic context: who else can reach the city, what it opens.', next: 'A · Plates: the list is gone; every reachable city wears its name and total on the map, the nine best in full, the rest as price tags that promote themselves when chosen. Plates avoid each other and every city dot, with a leader line when displaced. B · Shortlist: the map keeps price tags and a ranked card column shows five cities side by side: total, line against city slot, how many cheap links it opens, and a dot in the colour of every rival who can reach it. Rank by price, by what it opens, or by who contests it.', trade: 'I recommend B: it is the only one that lets you compare, and the long tail stays on the map instead of behind a pager. Cost: B gives the map 384 px (about 30 %). A keeps the map whole and is the cheaper build; it compares by eye only. Both ran every combination of early, middle and late game, 3, 4 and 6 players, English and German with no plate overlap and no plate outside the map. Cards measured here use real engine prices; the rival dots use the engine’s own build options for each rival. Not checked on the iPad.' },
  { id: 'S8', pri: 'p1', title: 'Power: uranium and payday', shot: 's8-now', build: uraniumScreen, now: 'Power with an Australian uranium sale, as built from the approved S8 (DEC-223, commit d374a2d): a sale dock runs along the bottom of the map with the price ladder, today’s price in a disc, the next-round price and Sell / Hold; plants and payday keep the left column. It shows what the sale pays (+€35), but not what it does to the payday line, the worst price if rivals sell first, or how many rods stay unsold.', next: 'Refinement of the built dock, not a second redesign. A · Dock: the dock turns vertical beside the map with a full-height price gauge, today’s price in a disc, the next-round and worst-case prices marked on the gauge and your own rods ghosted into the spaces they would fill when you choose Sell. The desk keeps plants and payday. B · Band: one desk in two numbered steps, uranium first (a horizontal market band with the same ghost rods) and plants second; the map keeps its whole width.', trade: 'I recommend A: with seven plants it keeps 59 px spare, with B the German desk keeps 26 px. Cost of A: the map shrinks to 480 px, which matters little in the Power phase where it only shows lit cities (they light as you switch plants). B keeps the whole map but is the more fragile layout. The payday shows power income, uranium and cash after, so the decision is priced before the key is enabled. The model uses Australia’s real mine rules (price at the highest free space, two units a space, mines power no city). Not checked on the iPad.' },
  { id: 'S9', pri: 'p1', title: 'Fuel: market, plants, rivals', shot: 's9-now', build: resourceScreen, now: 'Fuel with five or more plants, as shipped (DEC-222): flat plant cards, a compact rival strip, steppers on their own row. Readable, but fuel is bought through 35 px plus and minus keys, and the rival strip is always there whether or not it matters.', next: 'A · Bench: the four price ladders lead; tap the last unit you want. Each fuel shows pips in the colour of every rival that still needs it, so competition is readable without opening anything; rivals’ full stores sit in a sheet one tap away. Plants are cards with “this round” and “reserve” slots that fill as you buy. “Fuel for one round” fills the cheapest mix. B · Plant first: tap a plant’s empty slot to buy one unit of its fuel; vertical price stacks stand beside the plants and the five rivals’ stores stay visible in a strip.', trade: 'I recommend A for six players: ladders are the real decision (price depth, scarcity) and stay full size at seven plants; rivals are one tap away but their pressure is already on the ladders. B is more direct for a single plant but needs a compact card at six or seven plants (104 px). Both show the plants’ needs first, then reserves, and both keep 7 plants and 5 rivals on one screen without clipping (spare room is measured live above). Not checked on the iPad.' },
  { id: 'S5', pri: 'p1', title: 'Dense portfolio: open one plant at a time', shot: 'portfolio', build: portfolioScreen, now: 'With four or more plants the cards share one row and their fuel tokens shrink to about 20 px wide. They are touchable (the hit area is padded) but hard to read and to hit precisely, and the same card also carries the plant number, type and output.', next: 'Keep the row as an overview with small progress dots, and open the tapped plant into a drawer with 64 px tokens and its fuel type. Nothing shrinks; one plant is large at a time.', trade: 'Gain: every token is a full-size target, readable at arm’s length on an iPad. Cost: filling four plants takes one extra tap per plant, and the drawer needs the lower third of the screen that the rival list uses today.' },
  { id: 'S1', pri: 'p1', title: 'Building: price and name on the city', shot: 'build', build: buildScreen, now: 'The list names cities, the board shows bare numbers. You match the two by memory, and the list shows three or four at a time.', next: 'Name and total price stand on each reachable city. The desk becomes one bottom rail: cash after, chosen cities with their breakdown, one key.', trade: 'The board grows from 57 % to the full width. Needs collision handling for plates in dense regions (Ruhr, Randstad) before it ships.' },
  { id: 'S2', title: 'Fuel: the price ladder is the control', shot: 'resources', build: resourceScreen, now: 'Price ladders are pictures; buying happens on 35 × 31 px plus and minus keys beside each plant. Rivals take a third of the screen.', next: 'Tap the last unit you want on a ladder. Plants fill and turn yellow as their need is met. Each unit is about 36 × 74 px, more than twice the area of today’s keys.', trade: 'Fewer taps and no second place to look. Rivals’ stores move behind a key; hybrid plants need the existing split logic.' },
  { id: 'S3', title: 'Auction: one limit, one rail', shot: 'bid', build: bidScreen, now: 'Raise by −1, +1, +5 and a second Raise key. Nothing shows what you can still afford afterwards.', next: 'Set the most you will pay on a rail that marks where fuel and a city stop being affordable. Bidding then runs itself (the game already has “Bid up to”).', trade: 'Faster late auctions and fewer overpayments. Less theatre per raise; keep the live ticker above the rail.' },
  { id: 'S4', title: 'Power: a switchboard with the income curve', shot: 'power', build: powerScreen, now: 'Plants are greyed rows with half the desk empty below; the gain of one more city is not shown.', next: 'Large physical switches that stay down, the payout curve, and the lit cities on the board.', trade: 'Makes the reward readable and tactile. The curve is one more element to keep legible with six players.' },
];

/* ================= motion lab ================= */
function motionCard(p, a, b) {
  ALL.push(p);
  const card = h(`<section class="card" id="${p.id}"><header><h3><span class="tag ${p.pri || 'p2'}">${p.id}</span>${p.title}</h3>
    <div style="display:flex;gap:10px"><div class="seg" role="group" aria-label="Speed"><button data-s="1" aria-pressed="true">1×</button><button data-s="0.25" aria-pressed="false">¼×</button></div><button class="btn go play">Play both</button></div></header>
    <div class="motion"><div><h5>Current</h5><div class="pen"></div></div><div><h5>Proposed</h5><div class="pen"></div></div></div></section>`);
  const [pa, pb] = $$('.pen', card); let speed = 1;
  const run = () => [[pa, a], [pb, b]].forEach(([pen, f]) => { pen.getAnimations({ subtree: true }).forEach((x) => x.cancel()); f(pen); pen.getAnimations({ subtree: true }).forEach((x) => (x.playbackRate = speed)); });
  $$('[data-s]', card).forEach((x) => (x.onclick = () => { speed = +x.dataset.s; $$('[data-s]', card).forEach((y) => y.setAttribute('aria-pressed', y === x)); run(); }));
  $('.play', card).onclick = run;
  card.append(why(p), verdict(p)); queueMicrotask(run);
  return card;
}
const A = (el, k, o) => el.animate(k, { fill: 'both', ...o });
const lock = (pen) => { pen.innerHTML = '<div class="tile"></div><div class="sh"></div><div class="ring"></div><div class="piece"></div>'; return ['.tile', '.sh', '.ring', '.piece'].map((s) => $(s, pen)); };
const lockNow = (pen) => { const [, sh, ring, pc] = lock(pen);
  A(pc, [{ transform: 'translateY(-120px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  A(sh, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 }); A(ring, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 900, delay: 420 }); };
const lockNext = (pen) => { const [tile, sh, ring, pc] = lock(pen);
  A(pc, [{ transform: 'translateY(-130px)', offset: 0, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'translateY(-44px)', offset: .34, easing: 'linear' }, { transform: 'translateY(-38px)', offset: .5, easing: 'cubic-bezier(.7,0,1,1)' },
    { transform: 'translateY(3px) scale(1.04,.95)', offset: .72 }, { transform: 'translateY(-2px)', offset: .84 }, { transform: 'none', offset: 1 }], { duration: 760 });
  A(sh, [{ transform: 'scale(2)', opacity: .15 }, { transform: 'scale(1.3)', opacity: .45, offset: .5 }, { transform: 'scale(1)', opacity: 1, offset: .72 }, { transform: 'scale(1)', opacity: 1 }], { duration: 760 });
  A(tile, [{ transform: 'none' }, { transform: 'translateY(5px)', offset: .25 }, { transform: 'translateY(-1px)', offset: .65 }, { transform: 'none' }], { duration: 320, delay: 530 });
  A(ring, [{ transform: 'scale(1.35) rotate(45deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 260, delay: 600, easing: 'cubic-bezier(.6,0,.2,1)' }); };
/* DEC-195 M1: a lit, three-dimensional stage for the lock. An ivory plate seen from the game's low angle, a ceramic house in a player colour (blue), the socket ring flat on the plate, and the red frame that registers. All motion is on the house (lift, squash), the plate (it gives) and the frame (it turns into register). */
const stage3 = (pen) => { const W = 56, D = 44, H = 74;
  const face = (css) => `<i style="position:absolute;${css}"></i>`;
  pen.innerHTML = `<div style="position:absolute;inset:0;perspective:760px;perspective-origin:50% 28%;background:linear-gradient(#E6E2D6,#CFCABB)"><div class="w3" style="position:absolute;left:50%;top:66%;width:0;height:0;transform-style:preserve-3d;transform:rotateX(54deg) rotateZ(-24deg)">
    <div class="pl" style="position:absolute;left:-130px;top:-110px;width:260px;height:220px;background:#EFEBDD;box-shadow:0 0 0 2px #cfc9b7;transform-style:preserve-3d">
      <div class="sk" style="position:absolute;left:100px;top:90px;width:60px;height:40px;background:#0007;filter:blur(7px);border-radius:50%"></div>
      <div class="so" style="position:absolute;left:96px;top:86px;width:68px;height:48px;border:3px solid #9a9482;border-radius:2px"></div>
      <div class="fr" style="position:absolute;left:84px;top:74px;width:92px;height:72px;border:5px solid #D62F1F;opacity:0"></div>
      <div class="ho" style="position:absolute;left:102px;top:88px;width:${W}px;height:${D}px;transform-style:preserve-3d">
        ${face(`left:0;top:0;width:${W}px;height:${D}px;background:#2f63b8;transform:translateZ(${H}px)`)}
        ${face(`left:0;top:${D}px;width:${W}px;height:${H}px;background:#1F4FA0;transform-origin:0 0;transform:rotateX(90deg)`)}
        ${face(`left:${W}px;top:0;width:${D}px;height:${H}px;background:#173b78;transform-origin:0 0;transform:rotateZ(90deg) rotateX(90deg)`)}
      </div></div></div></div>`;
  const [pl, sk, so, fr, ho] = ['.pl', '.sk', '.so', '.fr', '.ho'].map((x) => $(x, pen)); return { pl, sk, so, fr, ho }; };
const lockNow3 = (pen) => { const { sk, so, fr, ho } = stage3(pen);
  A(ho, [{ transform: 'translateZ(160px)' }, { transform: 'translateZ(0)' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  A(sk, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 }); A(fr, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .5, offset: .6 }, { opacity: 1 }], { duration: 900, delay: 420 }); };
const lockNext3 = (pen) => { const { pl, sk, so, fr, ho } = stage3(pen), T = 900;
  A(ho, [{ transform: 'translateZ(170px)', offset: 0, easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: 'translateZ(40px)', offset: .3, easing: 'linear' }, { transform: 'translateZ(34px)', offset: .44, easing: 'cubic-bezier(.7,0,1,1)' },
    { transform: 'translateZ(-1px) scale3d(1.05,1.05,.93)', offset: .6 }, { transform: 'translateZ(1px) scale3d(.99,.99,1.02)', offset: .76 }, { transform: 'none', offset: 1 }], { duration: T });
  A(sk, [{ transform: 'scale(2.2)', opacity: .1 }, { transform: 'scale(1.5)', opacity: .35, offset: .44 }, { transform: 'scale(1)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: T });
  A(pl, [{ transform: 'none' }, { transform: 'none', offset: .58 }, { transform: 'translateZ(-6px)', offset: .68 }, { transform: 'translateZ(1px)', offset: .84 }, { transform: 'none' }], { duration: T });
  A(so, [{ borderColor: '#9a9482' }, { borderColor: '#9a9482', offset: .58 }, { borderColor: '#D62F1F', offset: .66 }, { borderColor: '#9a9482' }], { duration: T });
  A(fr, [{ transform: 'translateZ(1px) scale(1.35) rotate(45deg)', opacity: 0, offset: 0 }, { transform: 'translateZ(1px) scale(1.35) rotate(45deg)', opacity: 0, offset: .6 }, { transform: 'translateZ(1px) scale(1) rotate(0)', opacity: 1, offset: 1, easing: 'cubic-bezier(.6,0,.2,1)' }], { duration: T + 260 }); };
const mini = (pen) => { pen.innerHTML = '<div class="mini"><div class="desk"><i></i><i></i><i></i><i></i></div><div class="map"><i></i></div><div class="post">Build</div></div>'; return { post: $('.post', pen), rows: $$('.desk i', pen), map: $('.map i', pen) }; };
const phaseNow = (pen) => { const { post } = mini(pen); A(post, [{ transform: 'translateX(-101%)' }, { transform: 'none', offset: .25 }, { transform: 'none', offset: .75 }, { transform: 'translateX(101%)' }], { duration: 1900, easing: 'cubic-bezier(.7,0,.2,1)' }); };
const phaseNext = (pen) => { const { rows, map } = mini(pen);
  rows.forEach((r, i) => A(r, [{ transform: 'none' }, { transform: 'translateX(-110%)', offset: .45 }, { transform: 'translateX(-110%)', offset: .55 }, { transform: 'none' }], { duration: 640, delay: i * 40, easing: 'cubic-bezier(.6,0,.2,1)' }));
  A(map, [{ transform: 'none' }, { transform: 'scale(1.18) translate(-4%, 2%)' }], { duration: 760, easing: 'cubic-bezier(.45,0,.2,1)' }); };
const fly = (pen, weighted) => { pen.innerHTML = '';
  for (let i = 0; i < 3; i++) { const s = h('<i class="socket"></i>'), r = h('<i class="res"></i>'); pen.append(s, r); Object.assign(s.style, { left: 30 + i * 34 + 'px', top: '200px' }); Object.assign(r.style, { left: 150 + i * 28 + 'px', top: '40px' });
    const dx = 32 + i * 34 - (150 + i * 28), dy = 162;
    if (!weighted) A(r, [{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 420, delay: i * 120, easing: 'ease-in-out' });
    else { A(r, [{ transform: 'none' }, { transform: 'translate(0,-14px) scale(1.12)', offset: .15 }, { transform: `translate(${dx * .55}px,${dy * .25 - 34}px) scale(1.12)`, offset: .55 }, { transform: `translate(${dx}px,${dy + 3}px) scale(1,.86)`, offset: .9 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 560, delay: i * 70, easing: 'cubic-bezier(.45,0,.55,1)' });
      A(s, [{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 140, delay: i * 70 + 500 }); } } };

function motionLab() {
  return [
    motionCard({ id: 'M1', pri: 'p1', title: 'Claiming a city: the Magnetic Lock', now: 'The piece eases into place and the ring blinks. It has no mass (GM-96: the halo and its pulse are hardly visible).', next: 'Storyboard, 900 ms: 0–270 fall; 270–400 a catch above the socket (the piece hangs, the shadow closes in); 400–540 snap down; 540–620 squash and the plate gives 6 px, the socket edge flashes red; 620–900 settle with a small rebound while the red frame turns 45° into register. Rivals’ builds play only the fall and the snap (about 360 ms). Reduced motion: no fall; the frame registers in 150 ms. Use ¼× to see each beat.', trade: 'About 200 ms longer per city; rivals’ builds should use the short version.' }, lockNow3, lockNext3),
    motionCard({ id: 'M2', title: 'Changing phase without leaving the table', now: 'A full poster wipes across board and desk, about 2 s of nothing to do.', next: 'The board never leaves. Desk rows slide out and in, the camera moves to what the phase needs.', trade: 'Saves about 1.2 s per change (four per round). Loses the poster moment; keep it for new rounds only.' }, phaseNow, phaseNext),
    motionCard({ id: 'M3', title: 'Fuel lands in its plant', now: 'Units travel in a straight line at constant character.', next: 'Lift, arc, settle with a squash, and the socket gives under each one.', trade: 'Same total time: shorter stagger pays for the lift.' }, (p) => fly(p, false), (p) => fly(p, true)),
  ];
}

/* ================= board & materials ================= */
/* V4 (fidelity audit 23 Dec): how much of the company's colour the current's own light carries. Live = the real renderer (../audit/fidelity.html:
   identical network, camera and dusk light, only the company and this one value change); the strip below is the same scene for all six companies. */
const V4 = { dirs: [['25', 'Amber-white current (before)', .25], ['5', 'Shared (in the game)', .5], ['8', 'Owner light', .8]], cos: [['kohle', 'Brown'], ['eco', 'Green'], ['petro', 'Blue'], ['atom', 'Yellow'], ['netz', 'Red'], ['recy', 'Orange']],
  hueErr: { 25: [11, 44, 9, 7, 12, 16], 5: [9, 29, 3, 7, 9, 13], 8: [6, 11, 1, 7, 5, 10] }, light: { 25: 100, 5: 88, 8: 73 } };
function lineCard() {
  const p = { id: 'V4', pri: 'p1', title: 'Powered line: whose light is it?', now: 'The wire glows amber-white with a quarter of the company’s colour. Measured on the real renderer, Green’s added light reads 44° toward yellow (the other five stay within 16°): Green and Yellow networks look alike at dusk.',
    next: 'Let the company carry more of the wire’s light, keeping the white-hot centre: “Shared” (half) or “Owner light” (four fifths). Amber stays the colour of electricity on neutral things (terminals, plinths, the light pool).',
    trade: 'Owner light separates the six companies best (every hue within 11°) but the network loses about a quarter of its glow and the warm “electric” cast of the power phase; Shared is the middle (Green 29°, 12 % less glow). A one-value change in gl15.js (uCoreOwn).' };
  ALL.push(p);
  const card = h(`<section class="card" id="V4"><header><h3><span class="tag p1">V4</span>${p.title}</h3><div style="display:flex;gap:10px;flex-wrap:wrap">
    <div class="seg" role="group" aria-label="Direction">${V4.dirs.map(([k, n], i) => `<button data-d="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Company">${V4.cos.map(([c, n], i) => `<button data-c="${c}" aria-pressed="${i === 1}">${n}</button>`).join('')}</div></div></header>
    <div class="fit" style="aspect-ratio:1180/820"><iframe title="Powered network on the real renderer" style="position:absolute;inset:0;width:1180px;height:820px;border:0;transform-origin:0 0"></iframe></div>
    <div style="display:grid;grid-template-columns:110px repeat(6,1fr);gap:4px;padding:10px 14px;align-items:center" class="v4s"></div></section>`);
  let d = '25', co = 'eco'; const fr = $('iframe', card), fit = $('.fit', card), strip = $('.v4s', card);
  new ResizeObserver(() => (fr.style.transform = `scale(${fit.clientWidth / 1180})`)).observe(fit);
  const live = () => { const v = V4.dirs.find((x) => x[0] === d)[2]; fr.src = `../audit/fidelity.html?scene=lines&map=de&net=C&light=power&dpr=1&co=${co}&L.coreOwn=${v}`; };
  const row = (k, label) => `<b style="font-size:13px">${label}<br><small style="font-weight:400">light ${V4.light[k]} %</small></b>` + V4.cos.map(([c, n], i) => `<figure style="margin:0"><img src="shots/v4-${k}-${c}.jpg" alt="${n} network, ${label}" style="width:100%;display:block"><figcaption style="font-size:12px">${n} · ${V4.hueErr[k][i]}° off</figcaption></figure>`).join('');
  strip.addEventListener('error', () => { strip.innerHTML = '<b style="font-weight:400">The comparison pictures and the light switch need the renderer fixes of 23 December, which are not in this build. The company switch works.</b>'; }, true);
  const draw = () => { strip.innerHTML = row('25', 'Current') + (d === '25' ? '' : row(d, V4.dirs.find((x) => x[0] === d)[1])); live(); };
  $$('[data-d]', card).forEach((b) => (b.onclick = () => { d = b.dataset.d; $$('[data-d]', card).forEach((y) => y.setAttribute('aria-pressed', y === b)); draw(); }));
  $$('[data-c]', card).forEach((b) => (b.onclick = () => { co = b.dataset.c; $$('[data-c]', card).forEach((y) => y.setAttribute('aria-pressed', y === b)); live(); }));
  card.append(why(p), h('<p style="padding:0 14px;font-size:13px">Recommendation: <b>Shared</b>. It fixes the one company that drifts (Green) without draining the power phase’s warmth; “Owner light” is the purer Bauhaus answer if the network should read as six materials rather than one electricity. Degrees: hue of the light added around the wire against the company colour, measured by <code>GMAudit.fidelity</code>.</p>'), verdict(p));
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !fr.getAttribute('src')) draw(); }); io.observe(card); onLeave(() => io.disconnect());
  return card; }
function boardLab() {
  const C = game('PHASE_4_BUILD_CITIES', 5);
  const make = (p, opts) => { ALL.push(p);
    const card = h(`<section class="card" id="${p.id}"><header><h3><span class="tag ${p.pri || 'p2'}">${p.id}</span>${p.title}</h3><div class="seg" role="group" aria-label="Variant">${opts.map((o, i) => `<button data-i="${i}" aria-pressed="${!i}">${o.name}</button>`).join('')}</div></header><div class="boardbox" style="aspect-ratio:1180/640"></div></section>`);
    const box = $('.boardbox', card); let B = null, cur = 0;
    const mount = () => { if (B) { try { B.W.R.destroy(); } catch {} } box.replaceChildren(); const o = opts[cur]; const V = game('PHASE_4_BUILD_CITIES', o.round || 5); B = board(box, V, o); if (!B) return;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (o.cam) B.view(o.cam(B)); })); };
    $$('[data-i]', card).forEach((b) => (b.onclick = () => { cur = +b.dataset.i; $$('[data-i]', card).forEach((y) => y.setAttribute('aria-pressed', y === b)); mount(); }));
    card.append(why(p), verdict(p));
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting && !B) mount(); else if (!es[0].isIntersecting && B) { try { B.W.R.destroy(); } catch {} box.replaceChildren(); B = null; } });
    io.observe(card); onLeave(() => io.disconnect()); void C;
    return card; };
  return [
    lineCard(),
    make({ id: 'V1', title: 'Board edition: which pigments', now: 'Bauhaus pigments by default; two other editions sit in Settings.', next: 'Pick the house edition. Judge ownership contrast first: companies must win over regions (GM-77).', trade: 'No cost: all three exist in the game.' }, [{ name: 'Bauhaus (current)', chroma: 'A' }, { name: 'Mineral', chroma: 'B' }, { name: 'Porcelain', chroma: 'C' }]),
    make({ id: 'V2', pri: 'p1', title: 'Camera: the table from where you sit', now: 'A fixed oblique view; far cities are smaller and plates crowd at the back.', next: 'Either a near-plan view (reading) or a low architect’s view (object). One of them per phase could be right.', trade: 'Plan view reads best, the low view shows material and weight but hides cities behind pieces.' }, [{ name: 'Current', cam: (B) => B.W.frameAll(B.asp()) }, { name: 'Plan', cam: (B) => B.W.frameTop(B.asp()) }, { name: 'Architect', cam: (B) => ({ ...B.W.frameAll(B.asp()), pitch: .6, yaw: -.35 }) }]),
    make({ id: 'V3', title: 'Daylight through the game', now: 'The sun travels over a seven-round cycle; the change is subtle.', next: 'Compare the three moments and say whether the travel should be stronger.', trade: 'Stronger light reads as time passing; it must never tint ownership colours.' }, [{ name: 'Morning (round 1)', round: 1 }, { name: 'Noon (round 4)', round: 4 }, { name: 'Evening (round 7)', round: 7 }]),
  ];
}

/* ================= zero-based ================= */
function zTable(root) { /* the board is the screen; the desk is a rail of objects */
  const C = game('PHASE_4_BUILD_CITIES'), E = C.E, V = C.view();
  root.className = 'st'; root.style.gridTemplateRows = '1fr 170px';
  const box = h('<div class="boardbox"></div>'), rail = h(`<div class="rail">${V.players.map((p, i) => `<div style="min-width:150px;${i === 0 ? 'background:var(--yellow)' : ''}"><b style="display:flex;align-items:center;gap:8px"><i style="width:18px;height:18px;background:${CO_BH[p.co].col}"></i>${CO_BH[p.co].name}</b><span class="big" style="font-size:30px">${eur(C.ES.players[i].money)}</span><small>${C.ES.players[i].cities.length} cities · powers ${E.queries.capacity(C.ES.players[i])}</small></div>`).join('')}
    <div class="chips" style="justify-content:center !important">${C.ES.players[0].plants.map((n) => `<div class="plantbig" style="width:92px;padding:8px"><b style="font-size:38px">${Math.floor(n)}</b><small style="color:#bbb">${E.PLANTS[n].type}</small></div>`).join('')}</div><button class="key">Build</button></div>`);
  root.append(box, rail); const B = board(box, C); if (!B) return;
  requestAnimationFrame(() => B.plates.replaceChildren(...E.queries.buildOptions(C.ES, C.ES.players[0]).slice(0, 7).map((x) => h(`<span class="plate" data-c="${x.city}"><span>${CITY[x.city].name}</span><b>${eur(x.cost)}</b></span>`))));
}
function zLedger(root) { /* a typographic annual report: numbers first, board second */
  const C = game('PHASE_4_BUILD_CITIES'), E = C.E, ES = C.ES, V = C.view();
  root.className = 'st'; root.style.gridTemplateColumns = '720px 1fr';
  const left = h(`<div style="padding:24px 28px;overflow:hidden;background:var(--white);border-right:var(--line)"><h4 style="font-size:44px">Round ${ES.round}</h4><small>Step ${ES.step} · the game ends at ${E.queries.rules(ES).end} cities</small>
    <table class="ledger" style="margin-top:18px;border:0;border-top:4px solid var(--ink)"><tr><th>Company</th><th>Cash</th><th>Cities</th><th>Powers</th><th>Plants</th></tr>${V.players.map((p, i) => `<tr><td style="border-left:14px solid ${CO_BH[p.co].col}"><b>${CO_BH[p.co].name}</b></td><td>${eur(ES.players[i].money)}</td><td>${ES.players[i].cities.length}</td><td>${E.queries.capacity(ES.players[i])}</td><td>${ES.players[i].plants.map(Math.floor).join(' · ')}</td></tr>`).join('')}</table>
    <h4 style="margin-top:34px">Your next cities</h4><table class="ledger" style="border:0;border-top:4px solid var(--ink)">${E.queries.buildOptions(ES, ES.players[0]).slice(0, 6).map((x) => `<tr><td><b>${CITY[x.city].name}</b></td><td>line ${x.conn}</td><td>city ${x.slot}</td><td style="text-align:right"><b>${eur(x.cost)}</b></td></tr>`).join('')}</table></div>`);
  const box = h('<div class="boardbox"></div>'); root.append(left, box); board(box, C);
}
function zCircuit(root) { /* one instrument: the round is a circuit you travel; the current station opens */
  const C = game('PHASE_3_BUY_RESOURCES'), ES = C.ES, E = C.E;
  root.className = 'st'; root.style.gridTemplateColumns = '1fr';
  const st = [['Auction', 'var(--red)', ES.players[0].plants.map(Math.floor).join(' · ')], ['Fuel', 'var(--blue)', Object.entries(ES.players[0].pool).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(', ') || 'empty'], ['Build', 'var(--ink)', `${ES.players[0].cities.length} cities`], ['Power', 'var(--yellow)', `powers ${E.queries.capacity(ES.players[0])}`]];
  let at = 1;
  const draw = () => { root.innerHTML = `<div style="display:flex;height:100%">${st.map(([n, col, info], i) => `<button data-i="${i}" style="flex:${i === at ? 6 : 1};border:0;border-right:var(--line);background:${i === at ? 'var(--white)' : col};color:${i === at || i === 3 ? 'var(--ink)' : '#fff'};padding:26px;text-align:left;display:flex;flex-direction:column;justify-content:space-between;transition:flex .42s cubic-bezier(.6,0,.2,1)">
      <span><b style="font-size:${i === at ? 64 : 24}px;writing-mode:${i === at ? 'horizontal-tb' : 'vertical-rl'}">${n}</b></span>${i === at ? `<span style="font-size:24px">Your part of the circuit: <b>${info}</b></span><span style="display:block;height:14px;background:${col};width:70%"></span>` : `<span style="writing-mode:vertical-rl">${info}</span>`}</button>`).join('')}</div>`;
    $$('[data-i]', root).forEach((b) => (b.onclick = () => { at = +b.dataset.i; draw(); })); };
  draw();
}
const ZERO = [
  { id: 'Z1', pri: 'p1', title: 'Direction A: the control table', shot: 'build6', build: zTable, now: 'Desk and board split the screen; each phase rebuilds the desk.', next: 'The board is the screen. Companies, your plants and one key live on a single rail, the same in every phase.', trade: 'Most immersive and calmest. Dense phases (fuel, auction) need drawers that rise from the rail.' },
  { id: 'Z2', title: 'Direction B: the ledger', shot: 'auction', build: zLedger, now: 'Strategic numbers are spread over banners, pop-ups and the Race key.', next: 'A typographic table that always answers who can end, who can pay, who can power.', trade: 'Strongest for hard play; the board shrinks to a plan and the game feels drier.' },
  { id: 'Z3', title: 'Direction C: one circuit', shot: 'resources', build: zCircuit, now: 'Phases are tabs at the top; each screen is its own layout.', next: 'The four phases are four bays of one instrument; the live one opens, the others show your standing. Tap a bay to try it.', trade: 'A strong identity and no screen jumps. The most work: every phase has to fit the open bay.' },
];

/* ================= audit ================= */
const AUDIT = [
  { shot: 'build', title: 'Building', pins: [[985, 395, 'P1', 'Cities on the board have no names: the list and the map must be matched by hand (S1).'], [200, 130, 'P2', 'The first-game tip lies over the step price bar and hides it.'], [135, 215, 'P2', 'Three or four options visible; the rest needs scrolling inside a small box.'], [215, 795, 'P3', 'The largest key on screen is disabled and says what the list already says.']] },
  { shot: 'resources', title: 'Fuel', pins: [[870, 210, 'P1', 'Plus and minus keys are about 35 × 31 px, below the 44 px a finger needs (enlarged in this build).'], [180, 260, 'P2', 'Price ladders look like controls but are not (S2).'], [420, 130, 'P2', 'The tip covers the first plant’s heading.'], [1070, 300, 'P3', 'Rivals’ stores compete with your own decision for a third of the width.']] },
  { shot: 'bid', title: 'Auction', pins: [[320, 470, 'P2', 'Two places to raise: the −1 +1 +5 strip and the red key (S3).'], [320, 610, 'P2', 'Nothing says what is left for fuel and building after the bid.'], [900, 420, 'P3', 'The board adds nothing during an auction and takes half the screen.']] },
  { shot: 'power', title: 'Power', pins: [[215, 700, 'P2', 'Empty space where the consequence of the choice could be shown (S4).'], [170, 260, 'P2', 'Switched-off plants are pale grey on paper: hard to read, look disabled.'], [800, 500, 'P3', 'The board is dimmed; the cities about to light are not distinguished yet.']] },
  { shot: 'build6', title: 'Six companies', pins: [[870, 55, 'P2', 'Six company tiles with 11 px figures: the hardest reading on the iPad.'], [660, 330, 'P2', 'Networks of six colours cross over region pigments (GM-77).']] },
];
const STABILITY = [
  ['Fixed', 'Building screen crashed on maps with shut cities (“closed is not a function”), in the published staging build.'],
  ['Fixed', 'UK: Step 2 never started on a full board; some 2-player areas could not reach the end count.'],
  ['Fixed', 'A game could be forced to end after three rounds without building while players could still build.'],
  ['Fixed', 'The plant just bought could be discarded; a plant below the discount stayed in the market.'],
  ['Fixed', 'Search AI imagined plant cards that the map does not contain.'],
  ['Changed', 'One 3D context for all screens: phase rebuild 114 → 66 ms on the Mac.'],
  ['Fixed', 'The shared 3D context, added last time, could leave the next board blank (grey or black): a screen was torn down twice and deleted the next screen’s 3D objects.'],
  ['Fixed', 'Australia: uranium mines were offered for discard and their cards claimed to power cities.'],
  ['Fixed', 'Rules now follow the 2F booklets: random opening market, German phase-out, starting fuel (DE, BR, India), Russia and Brazil decks, Québec green plants, Baden-Württemberg old plants, promo card draws.'],
  ['Changed', 'Expert computer player retuned by self-play.'],
  ['Open', 'No booklet for the India garbage board, the Deluxe start tables and the Italian and German phase-out wording; France follows the Recharged setup, not the 2005 booklet.'],
  ['Open', 'Nothing here is verified on a physical iPad.'],
];
function auditSection() {
  const out = AUDIT.map((a) => { const card = h(`<section class="card"><header><h3>${a.title}</h3><a href="../game15.html?auto=classic&seed=4242&map=de&nosave&at=${a.shot.replace('6', '')}&r=4${a.shot.endsWith('6') ? '&players=6' : ''}" target="_blank" rel="noopener" class="btn" style="display:flex;align-items:center;text-decoration:none;color:inherit">Open live</a></header></section>`);
    const f = frame(); f.firstElementChild.append(h(`<img class="shot" src="shots/${a.shot}.jpg" alt="Current game screen, ${a.title}">`), ...a.pins.map(([x, y], i) => h(`<span class="pin" style="left:${x}px;top:${y}px">${i + 1}</span>`)));
    card.append(f, h(`<ol class="pins-l">${a.pins.map(([, , pri, t]) => `<li><span class="tag ${pri.toLowerCase()}">${pri}</span>${t}</li>`).join('')}</ol>`)); return card; });
  out.push(h(`<section class="card"><header><h3>Stability and rules, from the three external audits</h3></header><table>${STABILITY.map(([s, t]) => `<tr><th style="width:90px">${s}</th><td>${t}</td></tr>`).join('')}</table></section>`));
  out.splice(0, 0, h(`<section class="card"><header><h3>Fixed since the last review: the board after buying fuel</h3></header><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[['before', 'Before: no land, no cities'], ['after', 'After']].map(([k, t]) => `<figure style="margin:0"><img src="shots/fixboard${k}.jpg" alt="${t}" style="width:100%;display:block"><figcaption>${t}</figcaption></figure>`).join('')}</div></section>`));
  return out;
}

/* ================= decision summary and export ================= */
const WORD = { approve: 'Approved', refine: 'Refine', reject: 'Rejected' };
const CATALOG = () => [...SCREENS, ...ZERO, { id: 'M1', title: 'Claiming a city: the Magnetic Lock' }, { id: 'M2', title: 'Changing phase without leaving the table' }, { id: 'M3', title: 'Fuel lands in its plant' }, { id: 'V1', title: 'Board edition' }, { id: 'V2', title: 'Camera' }, { id: 'V3', title: 'Daylight' }, { id: 'V4', title: 'Powered line: whose light is it?' }, ...LIVE, ...ROOMS];
/* three new boards in one room (atelier/): the room decides on W1 to W3 and keeps your settings through window.ATELIER */
const ROOMS = [['W1', 'Valley: a board carved by its network'], ['W2', 'Field: a board of moving pins'], ['W3', 'Opal: a country of cast glass']].map(([id, title]) => ({ id, title, treats: [title.split(':')[0]], rec: 0 }));
ROOMS.unshift({ id: 'W4', title: 'Today’s board, refined', treats: ['Refined'], rec: 0 });
const HOW = { V4: 'Shared, approved 26 December and in the game (gl15.js, uCoreOwn .5).', V8: 'model.js as the board renderer; model-play.js holds selection, rail and turn order; replaces gl15.js/board15.js step by step, iPad measurement first.', U3: 'model-table.js DESK[1..3], setCount(), deal(); the market comes from the engine queries.', U4: 'model-table.js plant(), shelf(); needs model.js in the auction with the board paused.', W4: 'approved 26 December and in the game (bauhaus/r15/board15.js, gl15.js); atelier/oldboard.js keeps the board before it.', W1: 'atelier/engine.js, land.js, tal.js as the board renderer; measure on the iPad first.', W2: 'atelier/engine.js, land.js, feld.js; the heaviest of the three, measure on the iPad first.', W3: 'atelier/engine.js, land.js, opal.js as the board renderer; measure on the iPad first.', V7: 'model.js as a second renderer beside gl15.js; board15.js calls map onto its scene().', N3: 'model-scenes.js lay(), folded(), body(); needs V7.', N4: 'model-scenes.js flow(), tree(); needs V7.', E6: 'Three wells is in the game: home.js mountMenu, pictures in night/ from node tools/render-opening.mjs --menu 9 10 11.', E5: 'Night shift is in the game: intro17.js plays night/film.mp4, PLAY and the cube are live. New pictures: node tools/render-opening.mjs.', E3: 'model-scenes.js openLight(), wake(); needs V7.', E4: 'model-scenes.js win(); needs V7, the results table follows.', V5: 'board15.js LIGHT0 (values in scenes.js LIGHTS); spot = R.spot.', V6: 'board15.js frame(): fov, yaw, pitch (scenes.js VIEWS); recheck hit targets.', U1: 'New: scenes.js machine()/plant() into a shared module; second renderer in the auction, board paused.', U2: 'screen.js resources phase; layout and dealing in scenes.js DESKS, deal().', I1: 'scenes.js grab/carry/follow/drop over the same models; keep the steppers for access.', E2: 'home screen: scenes.js open; board built behind the poster.', S6: 'Built (DEC-201).', N1: 'screen.js lay(): choreography over board15 build/flow/preview (stage.js EX.build); any tap ends it (D.active finish).', N2: 'screen.js power phase: stage.js EX.power; rivals from ES.players[].cities; pace by player count.', T1: 'game.js swap(): keep the board, mount the next desk behind the slats; poster on a new round only.', E1: 'ending.js: play before the results table; stage.js EX.finale.', S7: 'screen.js build phase: remove pager25 use once S1 plates ship.', S8: 'screen.js umTile/power layout; new dock in board15 overlay.', S9: 'screen.js resource phase; rival sheet from the existing rival strip.', S5: 'screen.js resource phase (ps13 / ps17 cards, vq22.css): keep the card row, add a drawer that reuses the stepper with 64 px keys; the row dots become progress only.', S1: 'screen.js build phase: nameInfo without bare:true plus a plate layout in board15.js; replace the option list by a bottom rail.', S2: 'screen.js resource phase: ladder buttons call the existing cart logic (stores15.js split).', S3: 'screen.js bid panel: rail drives the existing “Bid up to” (DEC-129).', S4: 'screen.js power phase: switch keys, payout curve from PAY, board lights for the previewed count.', M1: 'board15.js placement tween and selection ring; reduced-motion fallback.', M2: 'game.js swap(): keep the board (persistent context is in place), animate only the desk; poster on new rounds.', M3: 'screen.js resource flight keyframes.', V1: 'tokens / prefs.chroma default.', V2: 'board15.js frameAll per phase.', V3: 'board15.js light cycle.', V4: 'gl15.js: the uCoreOwn default (.25 today; Shared .5, Owner light .8); re-run node tools/gm-fidelity.mjs and approve the new line references.', Z1: 'New shell around mountScreen; separate approved design task.', Z2: 'New information layer; separate approved design task.', Z3: 'New shell; separate approved design task.' };
const exportData = () => ({ studio: 'design-review-1', build: self.GM2_BUILD, when: new Date().toISOString(), decisions: CATALOG().filter((p) => dec[p.id]?.v || dec[p.id]?.c || dec[p.id]?.parts?.length).map((p) => ({ id: p.id, title: p.title, decision: dec[p.id].v || 'comment', comment: dec[p.id].c || '', ...(p.treats ? { version: p.treats[dec[p.id].treat ?? p.rec], parts: dec[p.id].parts || [], values: dec[p.id].params || {} } : {}), how: HOW[p.id] })) });
const asRows = () => exportData().decisions.map((d) => `| GM-? | ${d.decision === 'reject' ? 'REJECTED' : d.decision === 'approve' ? 'OPEN' : 'DECISION REQUIRED'} · P2 | **Studio ${d.id}: ${d.title}** (${WORD[d.decision] || 'Comment'}). ${d.comment.replace(/\s+/g, ' ')}${d.version ? ` Version: ${d.version}.${d.parts.length ? ` Parts: ${d.parts.join(', ')}.` : ''}${Object.keys(d.values).length ? ` Values: ${JSON.stringify(d.values)}.` : ''}` : ''} Implementation: ${d.how} |`).join('\n');
function summary(page = 0) { const rows = CATALOG().slice(page * 8, page * 8 + 8);
  const card = h(`<section class="card"><header><h3>Your decisions</h3><div style="display:flex;gap:10px"><button class="btn go" data-x="copy">Copy backlog rows</button><button class="btn" data-x="file">Save decisions file</button></div></header>
    <table><tr><th>ID</th><th>Proposal</th><th>Decision</th><th>Implementation</th></tr>${rows.map((p) => `<tr><td><b>${p.id}</b></td><td>${p.title}${dec[p.id]?.c ? `<br><em></em>` : ''}</td><td>${WORD[dec[p.id]?.v] || 'Open'}</td><td>${HOW[p.id]}</td></tr>`).join('')}</table>
    <p style="padding:0 14px" aria-live="polite"></p></section>`);
  rows.filter((p) => dec[p.id]?.c).forEach((p, i) => ($$('em', card)[i].textContent = dec[p.id].c));
  const note = $('p', card);
  $('[data-x="copy"]', card).onclick = async () => { const t = asRows(); if (!t) return (note.textContent = 'Nothing decided yet.'); try { await navigator.clipboard.writeText(t); note.textContent = 'Copied. Paste into the chat or BACKLOG.md.'; } catch { note.innerHTML = '<textarea style="width:100%;height:160px"></textarea>'; $('textarea', note).value = t; } };
  $('[data-x="file"]', card).onclick = () => { const file = new File([JSON.stringify(exportData(), null, 1)], 'gm2-design-decisions.json', { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {}); const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); };
  return [card];
}

/* ================= live exhibits: the real renderer with a player (stage.html, clock.js) ================= */
const PAR = { save: ['Game to continue (right = yes)', 0, 1], german: ['German (right = yes)', 0, 1], depth: ['Darkness', 0, 1], lean: ['Camera closeness', 0, 1], pace: ['Pace', .5, 2], hold: ['Rest at end', 0, 2], sun: ['Sun height', 0, 1], warm: ['Warmth', 0, 1], pig: ['Map colour', 0, 1], turn: ['Turn', 0, 1], tilt: ['Tilt', 0, 1], spin: ['Turn the board', 0, 1], tip: ['Lower the camera', 0, 1], lens: ['Depth of field', 0, 1] };
const LIVE = [
  { id: 'V7', ex: 'mboard', pri: 'p1', title: 'The board as a model', treats: ['Today', 'Ivory', 'Graphite', 'Islands'], rec: 1, params: ['sun', 'warm', 'pig', 'spin', 'tip', 'lens'], parts: ['One plate for each euro', 'The roof is the company mark', 'Names cut into the stone', 'Real soft light when the table rests', 'Cities on their own blocks'],
    now: 'Cities are specks beside a floating icon, lines are hairlines, and four strong region colours compete with six company colours. In a photograph you would take it for a printed map.',
    next: 'Drag to turn it, then let go: the picture develops. <b>Plates:</b> a line that costs €8 is eight plates. <b>Roofs:</b> each building has the shape of its company’s mark, so the icons can go. <b>Ivory</b> keeps regions quiet, <b>Graphite</b> leaves colour to the companies, <b>Islands</b> removes the country and keeps the network.',
    trade: 'I recommend Ivory. Islands is the most original and the hardest to recognise as Germany; try it before you rule it out. The cost: a new renderer, and long expensive lines get thin plates. Link prices would still need their number at the smallest zoom.' },
  { id: 'V8', ex: 'mplay', pri: 'p1', turns: true, title: 'The Ivory board in play', treats: ['Today', 'Ivory'], rec: 1, params: ['sun', 'warm', 'pig', 'pace', 'spin', 'tip', 'lens'], parts: ['Price over every site', 'White model before you pay', 'Route lit from below', 'Price token in the line', 'Cash and plants in one rail', 'Two tracks for dear lines'],
    now: 'The same position on the board the game has today, played by the same rules. Switch between Today and Ivory: the move stays where you are.',
    next: 'A whole game, move by move. <b>Tap a lit site:</b> its route lights up, a white model stands on it, and the rail shows cash, cities and what your plants can supply afterwards. <b>Tap again:</b> it is built. <b>End turn:</b> the rivals build in front of you. Tap a line to read it. Play lets the game build itself; the slider goes to any move.',
    trade: 'Every line now carries its price on a token, so nobody has to count plates. The cost: the tokens add detail to dense maps such as North America. Building always takes the cheapest route, as in the game.' },
  { id: 'N3', ex: 'mbuild', pri: 'p1', title: 'Building with plates', treats: ['Today', 'Fold', 'Storeys'], rec: 1, params: ['depth', 'lean', 'pace', 'hold', 'spin', 'tip'], parts: ['Plates turn as you pay', 'Sheet folds into the city', 'The network trembles', 'Price as one sentence', 'Site lit from below'],
    now: 'Shown with Line first, which you approved. Cause now comes before effect, but the line is still a hairline and what you paid is a number in the list, away from the place where it happens.',
    next: 'Tap a lit site to choose it, tap it again to build. The plates turn over one euro at a time while the price counts along. <b>Fold:</b> a flat sheet lands and closes into the building. <b>Storeys:</b> the building pushes up out of the ground, floor by floor.',
    trade: 'I recommend Fold for your own cities and Storeys, faster, for rivals. Fold is the one gesture here nobody else has. It takes about five seconds in full, so a tap must finish it and the second city in a turn should run at double pace.' },
  { id: 'N4', ex: 'mpower', pri: 'p1', title: 'Current you can see travel', treats: ['Today', 'Follow it', 'Everyone at once'], rec: 2, params: ['depth', 'lean', 'pace', 'hold', 'spin', 'tip'], parts: ['Plates rise as current passes', 'Windows fill from below', 'Light falls on the stone', 'All companies start together', 'Count beside the board'],
    now: 'The current already runs from city to city, but as a thin glow on a hairline. Nothing moves with it, and the stone beside it stays as dark as before.',
    next: '<b>Follow it:</b> the plates lift one after another, like keys, and each city fills with light from the ground floor up. <b>Everyone at once:</b> from above, all networks start in the same second; the largest is the last still running.',
    trade: 'I recommend Everyone at once for payday: one still camera, no waiting for each rival, and the standings are plain to see. Follow it suits the moment you press Power yourself.' },
  { id: 'E6', ex: 'menu', src: 'menus.html', pri: 'p1', title: 'Menu behind Night shift (picked: Three wells)', treats: ['Before', 'Same table', 'Three wells'], rec: 2, params: ['pace', 'save', 'german'], parts: ['The country stays lit', 'PLAY sinks, keys rise', 'One ivory key for the likeliest choice', 'A solid object for each choice', 'Challenges change places with the keys'],
    now: 'You picked Three wells; it is in the game. Before: PLAY took you from a dark, lit relief to flat paper with a blue, a yellow and a black plane. That was a hard cut, and the three planes were the Mondrian look you did not want.',
    next: '<b>Same table:</b> the camera never leaves. The name slides up, PLAY sinks into the graphite and the menu keys rise out of it; the country stays lit where it was. <b>Three wells:</b> today’s three doors become milled wells, each holding a solid object. Press and hold any key, and open Challenges.',
    trade: 'I had recommended Same table: nothing is cut, and the menu is the opening, one move later. It gives up the picture on each door; the words carry the choice. The red square no longer flies to the New game door, because the plant already stands in Essen. In Three wells the way in is a short fade through dark. After New game the setup screens are still light paper, so the change to paper moves there. Checked on the Mac only.' },
  { id: 'E5', ex: 'intro', src: 'openings.html', pri: 'p1', title: 'Opening: beyond Mondrian (picked: Night shift)', treats: ['Schaltplan, before', 'Cast', 'Night shift', 'Red city', 'Instrument', 'Long shadow'], rec: 2, params: ['pace'], parts: ['Light that sweeps over relief', 'Current runs out from Essen', 'The name as architecture', 'Lamps behind drilled holes', 'Pylon shadows on a wall', 'PLAY as a solid object'],
    now: 'Black right-angled lines, one yellow, one red and one blue plane, blocks cut off by the frame: that is Mondrian’s recipe. It is also flat, so nothing in it has weight, material or light.',
    next: '<b>Cast:</b> name and country poured in one piece of ivory; the sun rises over it. <b>Night shift:</b> one plant lands and the country lights up from it. <b>Red city:</b> a flat red poster turns out to be a city; on PLAY the whole city shrinks to the red square. <b>Instrument:</b> a well-made device whose lamps draw Germany. <b>Long shadow:</b> you see the grid only as the shadow it throws. Slide PLAY to the right to see the way into the menu.',
    trade: 'You picked Night shift on 25 December. The game plays it as a film, because the light is too heavy for an iPad to draw live; PLAY and the red cube answer your finger. The menu behind PLAY is still blue, yellow and black. Checked on the Mac only.' },
  { id: 'E3', ex: 'mopen', pri: 'p1', title: 'Opening: one horizon', treats: ['Today', 'First light'], rec: 1, params: ['pace', 'hold', 'spin', 'tip'], parts: ['Disc on the horizon', 'Regions slide in and lock', 'Lines rise from the middle'],
    now: 'A flat poster that hands over to a different-looking game.',
    next: '<b>First light:</b> a disc rises behind an empty table, the regions slide in and the magnets take the last gap; the camera lifts and it is the board you play on.',
    trade: 'I recommend First light, because the ending answers it from the same seat. It runs about seven seconds and needs a tap to skip. A second version, with the regions standing in a rack, was built and dropped: it looked untidy.' },
  { id: 'E4', ex: 'mwin', pri: 'p1', title: 'The ending: your skyline', treats: ['Today', 'In your colour', 'At night'], rec: 1, params: ['pace', 'hold'], parts: ['Rivals sink into the board', 'First city stands tallest', 'Same horizon as the opening', 'Room in the winner’s colour'],
    now: 'The result is well set, but it is a table with a small drawing. An hour of building ends on another screen.',
    next: 'The rivals go back into the stone, last place first. The camera comes down to the horizon of the opening and your cities grow into a skyline: the first one you built is the tallest. <b>In your colour</b> the room takes the winner’s colour; <b>At night</b> only the windows are lit.',
    trade: 'I recommend In your colour: it is a poster no other game can produce, and it differs after every match. The results table follows it unchanged. Yellow and orange winners get dark lettering.' },
  { id: 'N1', ex: 'build', pri: 'p1', title: 'Building a city', treats: ['Today', 'Line first', 'The grid answers'], rec: 2, params: ['depth', 'lean', 'pace', 'hold'], parts: ['Camera leans in', 'Line before city', 'Room dims on contact', 'Whole network fires'],
    now: 'The piece lands well, but the line appears almost as a by-product and your network does not notice that it grew. The reward for the most expensive act of the round stays inside one square.',
    next: '<b>Line first:</b> the camera leans along the route, the line reaches the site, the city is set on its end and takes the current. <b>The grid answers:</b> on contact the room dims and the current runs from your first city to the newcomer.',
    trade: 'I recommend The grid answers for the first city you place in a turn, and today’s version for the rest: it is the only one that shows expansion as one growing machine. It costs about two seconds, so any tap must end it.' },
  { id: 'N2', ex: 'power', pri: 'p1', title: 'Switching the network on', treats: ['Today', 'Follow the current', 'Light is earned'], rec: 2, params: ['depth', 'lean', 'pace', 'hold'], parts: ['Darker room', 'Camera travels', 'Companies in turn', 'Room brightens with supply'],
    now: 'The room dims slightly and your own line lights. For the rivals’ payday the board then gives way to a pale plan and comes back (see Visual Audit, Payday), so nobody’s network is seen working.',
    next: '<b>Follow the current:</b> the eye travels with the front, then retreats until the network is one shape. <b>Light is earned:</b> a dark table on which companies switch on in turn, smallest first; every supplied city brightens the room.',
    trade: 'I recommend Light is earned: the brightness means something, and you see who is ahead without reading. With six companies it needs a faster pace or a tap to finish.' },
  { id: 'T1', ex: 'phase', pri: 'p1', title: 'From one phase to the next', treats: ['Today', 'Slats', 'Clear table'], rec: 1, params: ['lean', 'pace', 'hold'], parts: ['Poster only for a new round', 'Desk turns over', 'Board moves at the same time'],
    now: 'A full-screen poster comes down before every phase and waits for its key or a countdown. That is four curtains a round; the board vanishes each time and returns in another position.',
    next: '<b>Slats:</b> the desk is five boards on one shaft; each turns over and carries the next phase on its back while the board leans toward the work. <b>Clear table:</b> the desk slides under the board, and the next one comes out.',
    trade: 'I recommend Slats: under a second, the board never leaves, and it has the character of a mechanism. Keep the poster for a new round, where turn order is news. The desk shown here is a picture of the real screen; the game would have to mount both phases for a moment.' },
  { id: 'E1', ex: 'finale', pri: 'p1', title: 'The winner', treats: ['Today', 'Last one lit', 'Back to the drawing'], rec: 2, params: ['depth', 'lean', 'pace', 'hold'], parts: ['Rivals return to stone', 'Low camera', 'Poster frame round the live board'],
    now: 'The result is clear and well set, and it includes a small drawing of the winner’s network. But the board you built on for an hour is simply gone when it appears.',
    next: '<b>Last one lit:</b> rivals turn back to stone in the order they finished and one network stays alight. <b>Back to the drawing:</b> the opening in reverse; the camera climbs to plan and four bars close into a poster round the live board.',
    trade: 'I recommend Back to the drawing: it answers the opening, and the picture is different after every game. Both lead into today’s results table; neither replaces it.' },
  { id: 'V5', ex: 'light', pri: 'p1', title: 'Light and material', treats: ['Today', 'Window light', 'Gallery at night'], rec: 1, params: ['sun', 'warm', 'pig'], parts: ['Long shadows', 'Warm light, blue shade', 'Pool of light on the played regions', 'Black surroundings'],
    now: 'The light comes from high up, so shadows are short and everything has about the same brightness. The buildings are 3D, but at this distance they read as printed icons.',
    next: '<b>Window light:</b> a low, warm sun through one window. Every building, mast and region edge gets a long shadow, and the shade turns blue. <b>Gallery at night:</b> the played regions stand in one pool of light, the rest falls away, and the networks are lit.',
    trade: 'I recommend Window light for the whole game and Gallery at night for the Power phase only: at night the empty cities at the edge get hard to read, which is a price you can pay when nothing is being built.' },
  { id: 'V6', ex: 'view', pri: 'p2', title: 'How you sit at the table', treats: ['Today', 'Drawing board', 'Table edge'], rec: 2, params: ['turn', 'tilt'], parts: ['Turned board', 'Low camera', 'Depth of field'],
    now: 'The camera looks down steeply and straight on. You see everything, but it is a map: the height of the buildings and the thickness of the country are lost.',
    next: '<b>Drawing board:</b> parallel lines stay parallel, as in a Bauhaus axonometric; near and far cities have the same size. <b>Table edge:</b> you sit at the table and look across it.',
    trade: 'I recommend Table edge for moments (start of a round, payday, the ending) and today’s view while you decide: far cities become small targets when the camera is low. Drawing board could serve while deciding too; it needs a tap test on the iPad first.' },
  { id: 'U3', ex: 'mfuel', pri: 'p1', title: 'The fuel desk, crafted', treats: ['Today', 'Console', 'Quarry', 'Fitted case'], rec: 1, params: ['pace', 'hold', 'sun', 'warm', 'lens'], parts: ['A slider for each fuel', 'One hole for every euro', 'A lamp for every city', 'Height is price', 'Cut-outs in the shape of the fuel', 'Price on the next empty place'],
    now: 'Plants lead, as you approved, but drawn flat: tiles, outlines and small numbers. Nothing on it looks made.',
    next: 'Three desks, all playable with the real market. <b>Console, second round:</b> you liked it, but the plants looked dwarfed. They now lead: about half as large again, each in its own fitted bay behind the controls, so no plant hides a price. In front lies the instrument: a cut channel and a slider with a metal foot for each fuel, a drilled hole with a pin for every euro, a lamp for every city. Pins you are about to spend rise in orange. An empty bay shows you have room for another plant. <b>Quarry:</b> price is height; cheap fuel lies on the bottom step. <b>Fitted case:</b> your plants lie in a case with a cut-out for every unit they can hold; what is missing is an empty shape with its price.',
    trade: 'I now recommend the Console: plants lead, as you approved, prices are easy to compare, and it answers your note on Fuel by hand. The Fitted case still answers “what do I still need?” most directly. Quarry explains the market to a newcomer in one look, but takes the most room. Maps with two markets are not covered yet.' },
  { id: 'U4', ex: 'mplants', pri: 'p1', title: 'Plants, second round', treats: ['Today', 'First version', 'Section drawing', 'Ivory shelf', 'Night shift'], rec: 3, params: ['pace', 'hold', 'sun', 'warm', 'lens'], parts: ['One tall window for each city', 'Number printed on the plinth', 'Fuel in its own wells', 'Turn it with your finger', 'What its fuel costs today', 'Draw pile, card becomes the plinth'],
    now: 'The four plants are small coloured cards at the edge of the desk. The thing you bid most of your money on has no weight.',
    next: 'Your note on the first version was “make it look more premium”. All models are rebuilt in the Ivory board’s ceramic and light: a proper hall, tapered chimneys, tanks with a band, a hollow cooling tower. <b>Ivory shelf:</b> tap a plant, it comes forward and its windows light, one for each city. <b>Night shift:</b> the same shelf in the dark; you compare plants by their light. <b>New, the draw pile:</b> it stands at the end of the back row and says how many plants are left. Pick a plant up and press Sold: the top card turns over, the shelf closes up in number order, the card lies down in its place, and the plant rises through it. The card is its plinth.',
    trade: 'I recommend the Ivory shelf. The Step 3 card and promo cards are not in this pile yet. Night shift is the stronger picture and shows output at a glance, but dark plants lose their shape. The auction would need this second scene beside the board, so the board has to rest meanwhile.' },
  { id: 'U1', ex: 'plants', pri: 'p1', title: 'Power plants', treats: ['Today', 'Models on a shelf', 'Section drawing'], rec: 1, params: ['pace', 'hold'], parts: ['Windows count the cities', 'Fuel stands in front of the plant', 'Next plants on a step behind', 'Big number', 'One line from fuel to city'],
    now: 'The four plants are small coloured cards at the edge of the desk. Number, fuel and cities are there, but the thing you bid most of your money on has no weight.',
    next: '<b>Models on a shelf:</b> every plant is an object of the board’s own ceramic. Its fuel stands in front of it, and it has one window for each city it supplies. Pick it up and the windows light. <b>Section drawing:</b> a cut through the building; one line runs from the fuel through the machine to the cities.',
    trade: 'I recommend the models: nothing has to be learned to read them, and the plant you win can move to your side of the table. They need a second 3D scene in the auction, so the board would have to pause behind it. The drawing is almost free and would also improve your own plants on every screen.' },
  { id: 'U2', ex: 'desk', pri: 'p1', title: 'The fuel desk', treats: ['Today', 'Board stays', 'Plants lead'], rec: 2, params: ['pace'], parts: ['Price written in the empty slot', 'This round and reserve apart', 'Cities you can supply, always visible', 'Map stays visible', 'Rivals in one strip'],
    now: 'The market has the best place on the screen, the map is gone, and your plants stand in the middle column. To answer “what does it cost me to run this plant?” you look at three places.',
    next: '<b>Plants lead:</b> the empty slot in the plant carries the price of the next unit; tap it and it is filled. This round and reserve are two rows. <b>Board stays:</b> the market becomes a low shelf, and you see the map while you buy.',
    trade: 'I recommend Plants lead: it turns the question round, from what the market has to what your plants need. The full price ladder is then one tap away. Both are playable here with the real market; maps with two markets still need their own version.' },
  { id: 'I1', ex: 'hand', pri: 'p1', title: 'Fuel by hand', treats: ['Today', 'One at a time', 'Draw the row'], rec: 2, params: ['pace'], parts: ['Unit trails the finger', 'Plant pulls the unit in', 'Price rides along', 'Several in one gesture', 'Windows light when the plant is full'],
    now: 'You set an amount with plus and minus. It is exact, but you never touch the fuel.',
    next: 'Try it with your finger. <b>One at a time:</b> take the cheapest unit and carry it over; near a free slot the plant pulls it in. <b>Draw the row:</b> run along the row, and each unit you pass joins; the price counts along.',
    trade: 'I recommend Draw the row, with the buttons kept for exact amounts and for anyone who cannot drag. Dragging a single unit eight times would be slow by round six.' },
  { id: 'E2', ex: 'open', pri: 'p2', title: 'The opening', treats: ['Today', 'The country rises', 'One lamp'], rec: 2, params: ['pace', 'hold'], parts: ['Regions come up one by one', 'Lamp crosses the table', 'Camera comes down from the plan', 'Name set over the board'],
    now: 'A drawn network with three colour planes. It is clear and very Bauhaus, but it promises a poster, and the game is an object.',
    next: '<b>The country rises:</b> chimneys break the surface of the sea first, then region after region. <b>One lamp:</b> a dark table; a lamp is carried across it and shows relief, then colour, then the whole room.',
    trade: 'I recommend One lamp: it shows the best thing you have, the material, before a single button. Today’s poster can stay as the menu behind it. The table shown is a game in progress; it could be your last one.' },
];
function liveCard(p) {
  const d = dec[p.id] ??= {}, start = d.treat ?? p.rec, sc = { map: 'de', players: 4, round: /finale|mwin/.test(p.ex) ? 99 : 5, ...d.scene };
  const card = h(`<section class="card live" id="${p.id}"><header><h3>${p.title}</h3><div class="seg" role="group" aria-label="Version">${p.treats.map((t, i) => `<button data-t="${i}" aria-pressed="${i === start}">${t}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="View"><button data-x="side" aria-pressed="false">Side by side</button><button data-x="wipe" aria-pressed="false">Wipe</button><button data-x="hud" aria-pressed="false">Speed</button><button data-x="full">Full screen</button></div></header>
    <div class="glass"></div>
    <div class="player"><button class="btn go" data-x="play">Play</button><button class="btn" data-x="back" aria-label="One frame back">${ARROW(-1)}</button><button class="btn" data-x="fwd" aria-label="One frame on">${ARROW(1)}</button><input type="range" min="0" max="1000" value="0" aria-label="Position in the animation"><output></output>
      <div class="seg" role="group" aria-label="Playback speed">${[[1, '1×'], [.5, '½×'], [.2, '⅕×']].map(([v, t]) => `<button data-r="${v}" aria-pressed="${v === 1}">${t}</button>`).join('')}</div></div></section>`);
  const glass = $('.glass', card), bar = $('input[type=range]', card), out = $('output', card), par = { ...d.params }; let treat = Math.min(start, p.treats.length - 1), side = false, wipe = false, hud = false, rate = 1, drag = false, dead = false;
  const url = (t) => `${p.src || 'stage.html'}?ex=${p.ex}&treat=${t}&map=${sc.map}&players=${sc.players}&round=${sc.round}` + Object.entries(par).map(([k, v]) => `&p.${k}=${v}`).join('');
  const all = () => $$('iframe', glass).map((f) => f.contentWindow?.STAGE).filter(Boolean), main = () => all().at(-1), each = (f) => all().forEach(f);
  const load = () => { glass.classList.toggle('two', side); glass.classList.toggle('over', wipe); glass.replaceChildren(...(side || wipe ? [0, treat || p.rec] : [treat]).map((t) => { const f = h(`<iframe title="${p.title}, ${p.treats[t]}" src="${url(t)}"></iframe>`); f.onload = () => { const S = f.contentWindow.STAGE; S?.set({ hud, rate }); }; const w = h(`<figure><figcaption>${p.treats[t]}</figcaption></figure>`); w.prepend(f); return w; })); if (wipe) { const r = h('<input type="range" class="seam" min="0" max="100" value="50" aria-label="Wipe between today and the proposal">'), at = () => glass.style.setProperty('--x', r.value + '%'); r.oninput = at; at(); glass.append(r); } };
  const press = (sel, on) => $$(sel, card).forEach((b) => b.setAttribute('aria-pressed', on(b)));
  $$('[data-t]', card).forEach((b) => (b.onclick = () => { treat = +b.dataset.t; press('[data-t]', (x) => x === b); d.treat = treat; save(); side || wipe ? load() : each((S) => S.set({ treat })); }));
  $$('[data-r]', card).forEach((b) => (b.onclick = () => { rate = +b.dataset.r; press('[data-r]', (x) => x === b); each((S) => S.set({ rate })); }));
  const modes = () => { $('[data-x=side]', card).setAttribute('aria-pressed', side); $('[data-x=wipe]', card).setAttribute('aria-pressed', wipe); };
  const act = { play: () => { const s = main()?.state; if (!s) return; if (p.turns) return main().play(); if (s.state === 'playing') each((S) => S.set({ paused: !s.paused })); else each((S) => S.play()); }, back: () => each((S) => S.step(-1)), fwd: () => each((S) => S.step(1)),
    side: () => { side = !side; wipe = false; modes(); load(); }, wipe: () => { wipe = !wipe; side = false; modes(); load(); }, hud: (b) => { hud = !hud; b.setAttribute('aria-pressed', hud); each((S) => S.set({ hud })); }, full: () => { const on = document.body.classList.toggle('full'); $('[data-x=full]', card).textContent = on ? 'Close' : 'Full screen'; } };
  $$('[data-x]', card).forEach((b) => (b.onclick = () => act[b.dataset.x](b)));
  bar.oninput = () => { drag = true; const s = main()?.state; if (s && !s.busy) each((S) => S.seek(s.dur * bar.value / 1000)); }; bar.onchange = () => (drag = false);
  const tick = () => { if (dead) return; requestAnimationFrame(tick); const s = main()?.state; if (!s) return; if (!drag && !s.seeking) bar.value = Math.min(1000, 1000 * s.t / s.dur); out.textContent = s.turns ? `${s.t} / ${s.dur}` : `${(Math.min(s.t, s.state === 'done' ? s.dur : s.t) / 1000).toFixed(2)} s`; $('[data-x=play]', card).textContent = s.turns ? (s.state === 'playing' ? 'Pause' : 'Play') : s.state === 'playing' && !s.paused ? 'Pause' : s.state === 'playing' ? 'Go on' : 'Play'; };
  tick(); onLeave(() => { dead = true; document.body.classList.remove('full'); glass.replaceChildren(); });
  /* adjust: only the values this exhibit uses, plus the table it is played on */
  const adj = h(`<div class="adj"><div class="pick">${p.params.map((k) => `<label>${PAR[k][0]}<input type="range" data-k="${k}" min="${PAR[k][1]}" max="${PAR[k][2]}" step=".05" value="${par[k] ?? DEF(p.ex, k)}"></label>`).join('')}</div>
    <div class="pick"${p.src ? ' hidden style="display:none"' : ''}><label>Map<select data-s="map">${MAPS.map(([v, n]) => `<option value="${v}"${v === sc.map ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label>Players<select data-s="players">${[2, 3, 4, 5, 6].map((v) => `<option${v === +sc.players ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    ${/finale|mwin|mopen/.test(p.ex) ? '' : `<label>Game<select data-s="round">${[[2, 'Early'], [5, 'Middle'], [7, 'Late']].map(([v, n]) => `<option value="${v}"${v === +sc.round ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}</div><button class="btn" data-a="reset">Back to my defaults</button></div>`);
  $$('[data-k]', adj).forEach((i) => (i.onchange = () => { par[i.dataset.k] = +i.value; d.params = { ...par }; save(); each((S) => { S.set({ params: par }); if (!p.turns) S.play(); }); }));
  $$('[data-s]', adj).forEach((i) => (i.onchange = () => { sc[i.dataset.s] = i.value; d.scene = { ...sc }; save(); load(); }));
  $('[data-a=reset]', adj).onclick = () => { delete d.params; for (const k in par) delete par[k]; $$('[data-k]', adj).forEach((i) => (i.value = DEF(p.ex, i.dataset.k))); save(); load(); };
  const parts = h(`<div class="parts"><p>Keep a part even if you reject the whole.</p>${p.parts.map((t) => `<button aria-pressed="${!!d.parts?.includes(t)}">${t}</button>`).join('')}</div>`);
  $$('button', parts).forEach((b, i) => (b.onclick = () => { const s = new Set(d.parts); s.has(p.parts[i]) ? s.delete(p.parts[i]) : s.add(p.parts[i]); d.parts = [...s]; b.setAttribute('aria-pressed', s.has(p.parts[i])); save(); }));
  if (p.turns) { const st = h('<div class="states" data-tab="States"><p>Go to an example in this game.</p><div></div></div>'); st.lastChild.append(...['Site in reach', 'Route through a city', 'Too expensive', 'Taken for now', 'Your city', 'Two companies', 'Three companies', 'Region not in play', 'Free line', 'One owner', 'Shared line', 'Dearest line'].map((n) => { const b = h(`<button>${n}</button>`); b.onclick = () => { if (treat !== 1) $('[data-t="1"]', card).click(); requestAnimationFrame(() => main()?.show(n)); }; return b; })); card.append(st); }
  card.append(why(p), Object.assign(adj, { title: '' }), parts, verdict(p)); adj.dataset.tab = 'Adjust'; parts.dataset.tab = 'Parts'; load(); return card;
}
const DEF = (ex, k) => (k === 'depth' ? { build: .6, power: .85, finale: .9, mbuild: .6, mpower: .85 }[ex] ?? .5 : { lean: .5, pace: 1, hold: .8, sun: .35, warm: .5, pig: .8, turn: .72, tilt: .4, spin: .42, tip: .45, lens: .3, save: 0, german: 0 }[k]);
const ARROW = (d) => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${d > 0 ? 'M5 3l8 6-8 6z' : 'M13 3L5 9l8 6z'}" fill="currentColor"/></svg>`;
const MAPS = [['de', 'Germany'], ['eu', 'Europe'], ['na', 'North America'], ['kr', 'Korea'], ['jp', 'Japan'], ['uk', 'UK & Ireland'], ['it', 'Italy'], ['fr', 'France'], ['br', 'Brazil'], ['ind', 'India']];

/* ================= evidence: found, fixed ================= */
const EVID = [
  { id: 'A1', title: 'A notice lay over the fuel key', a: 'noticebefore', b: 'noticeafter', now: 'In a promo game the message “Green wins the Supply contract” covered the one-tap fuel key, the plant’s number and the coal price. Taps on the key did nothing.', next: 'Fixed in this build. Messages that arrive while you decide now lie on the phase rail, which is never a control. Only a drawn event card may cover the table, because the game waits for it.', trade: 'Found in a touch playthrough: Germany, 3 players, promo cards, seed 4248, round 1, build 1798191807a. The pair shows the same state twice (seed 4242, round 3). The audit had missed it because its rule was too lenient; the rule is stricter now and a test covers every kind of notice.' },
  { id: 'A2', title: 'Payday hides the board', a: 'paydaya', b: 'paydayb', seg: ['Board', 'Payday', 'Wipe'], tabs: ['Found', 'Direction', 'Evidence'], now: 'When rivals are paid, the dusk board is swapped for a pale plan at another scale, then swapped back a few seconds later. The picture jumps from dark to bright and you lose your place, at the moment that should be the high point of the round.', next: 'Not changed: this is a design decision. “Switching the network on” under Network & Energy shows two ways to pay everyone on the board itself.', trade: 'Germany, 4 players, round 3, filmed by the fidelity audit. Mean brightness .39, then .61, then .39 again.' },
];
function evidence(p) { const card = h(`<section class="card" id="${p.id}"><header><h3>${p.title}</h3><div class="seg" role="group" aria-label="Compare">${(p.seg || ['Before', 'After', 'Wipe']).map((m, i) => `<button data-m="${i}" aria-pressed="${i === 2}">${m}</button>`).join('')}</div></header></section>`);
  const f = frame(), st = f.firstElementChild, r = h('<input class="wipe-r" type="range" min="0" max="100" value="50" aria-label="Wipe between before and after">'); st.append(h(`<img class="shot" src="shots/${p.b}.jpg" alt="After">`), h(`<div class="wipe" style="width:50%"><img src="shots/${p.a}.jpg" alt="Before"></div>`));
  const w = $('.wipe', st), at = (v) => { w.style.width = v + '%'; r.value = v; }; r.oninput = () => at(r.value); $$('[data-m]', card).forEach((b) => (b.onclick = () => { $$('[data-m]', card).forEach((x) => x.setAttribute('aria-pressed', x === b)); at([100, 0, 50][b.dataset.m]); }));
  const y = why(p); $$('b', y).forEach((b, i) => (b.textContent = (p.tabs || ['Found', 'Fixed', 'Evidence'])[i])); card.append(f, r, y); return card; }

/* ================= performance: measured on the device that shows this page ================= */
function perfCard(id, title, ids) { const rows = LIVE.filter((p) => ids.includes(p.id)).flatMap((p) => p.treats.map((t, i) => ({ p, t, i }))).filter((r) => !(r.i === 0 && ['E1', 'U1', 'U2', 'I1', 'E2', 'E3', 'E4'].includes(r.p.id)) && !(r.p.id === 'U2') && !(r.p.id === 'U1' && r.i === 2));
  const card = h(`<section class="card perf" id="${id}"><header><h3>${title}</h3><button class="btn go">Measure on this device</button></header><div class="ptab">${LIVE.filter((p) => rows.some((r) => r.p === p)).map((p) => `<div><h4>${p.title}</h4>${rows.filter((r) => r.p === p).map((r) => `<div class="pr" data-k="${p.id}${r.i}"><span>${r.t}</span><i></i><b>not measured</b></div>`).join('')}</div>`).join('')}</div><div class="bench"></div></section>`);
  const show = (k, r) => { const e = $(`[data-k=${k}]`, card); if (!e || !r) return; $('i', e).style.setProperty('--w', Math.min(100, r.p95 / 33.4 * 100) + '%'); e.classList.toggle('slow', r.p95 > 20); $('b', e).textContent = `${r.p95.toFixed(1)} ms, ${r.slow} late`; };
  const mem = dec._perf ||= {}; Object.entries(mem).forEach(([k, r]) => show(k, r)); const btn = $('.go', card), box = $('.bench', card); let stop = false; onLeave(() => (stop = true));
  btn.onclick = async () => { btn.disabled = true; for (const r of rows) { if (stop) return; btn.textContent = `Measuring ${r.t}`; const f = h(`<iframe title="Measurement" src="stage.html?ex=${r.p.ex}&treat=${r.i}"></iframe>`); box.replaceChildren(f); await new Promise((x) => (f.onload = x)); let S; for (let i = 0; i < 80 && !(S = f.contentWindow?.STAGE); i++) await new Promise((x) => setTimeout(x, 100)); if (!S) continue;
      await new Promise((x) => setTimeout(x, 500)); S.play(); for (let i = 0; i < 150 && !stop && S.state.state === 'playing'; i++) await new Promise((x) => setTimeout(x, 100)); const k = r.p.id + r.i; show(k, (mem[k] = S.report())); save(); } box.replaceChildren(); btn.disabled = false; btn.textContent = 'Measure again'; };
  const y = why({ now: 'The bar is the frame time that 95 of 100 frames stay under; the mark is 16.7 ms, one frame at 60 per second. “Late” counts frames over 25 ms, which the eye can notice.', next: id === 'F3' ? 'The model has its own renderer. While something moves it draws one picture per frame; at rest it adds 96 more, about a second and a half, then stops drawing.' : 'Every direction uses the renderer the game already has, with no new shader. Only the plant models and Fuel by hand add geometry, and they replace the board on screen instead of joining it.', trade: 'Numbers from a Mac say nothing about the iPad. Open this page on the iPad and press Measure: that is the check still missing.' }); $$('b', y).forEach((b, i) => (b.textContent = ['Reading', 'Finding', 'Limit'][i])); card.append(y); return card; }

/* ================= the room of new boards ================= */
window.ATELIER = { get: (id) => dec[id], put: (id, o) => { dec[id] = { ...dec[id], ...o }; save(); }, full: () => document.body.classList.toggle('full') };
function roomCard() { const go = { W1: 'tal', W2: 'feld', W3: 'opal' }[location.hash.split('/')[1]], card = h(`<section class="card room" id="W0"><iframe title="Three new boards beside today’s" src="atelier/index.html${go ? '?dir=' + go : ''}"></iframe></section>`); onLeave(() => document.body.classList.remove('full')); return card; }
function refinedCard() { const card = h('<section class="card room" id="W4"><iframe title="Today’s board and its refined version" src="atelier/refined.html"></iframe></section>'); onLeave(() => document.body.classList.remove('full')); return card; }

/* ================= shell: one exhibit at a time, nothing scrolls ================= */
const lazy = (list, make) => list.map((p) => ({ id: p.id, title: p.title, make: () => make(p) })), pickS = (...ids) => SCREENS.filter((p) => ids.includes(p.id)), late = (f, meta) => meta.map(([id, title], i) => ({ id, title, make: () => f()[i] }));
const S789 = () => s789cfg({ h, frame, why, verdict, ALL, onLeave, game, board, CITY }), s789 = (id) => lazy(pickS(id), (p) => proposalCard({ h, frame, why, verdict, ALL, onLeave, treat: (id2, i) => { dec[id2] = { ...dec[id2], treat: i }; save(); } }, p, S789()[id]));
const live = (id) => lazy(LIVE.filter((p) => p.id === id), liveCard), scr = (...ids) => lazy(pickS(...ids), (p) => compare(p, p.build));
const MOT = late(motionLab, [['M1', 'Claiming a city: the Magnetic Lock'], ['M2', 'Changing phase, first study'], ['M3', 'Fuel lands in its plant']]), BRD = late(boardLab, [['V4', 'Powered line: whose light is it?'], ['V1', 'Board edition'], ['V2', 'Camera'], ['V3', 'Daylight']]);
const SECTIONS = [
  ['audit', 'Visual Audit', () => [...lazy(EVID, evidence), ...late(auditSection, [['B0', 'Fixed: the blank board'], ...AUDIT.map((a, i) => ['B' + (i + 1), a.title]), ['B6', 'Stability and rules']])]],
  ['board', 'Board & Materials', () => [...live('V8'), { id: 'W4', title: 'The refined board (in the game)', make: refinedCard }, ...live('V7'), ...live('V5'), ...live('V6'), ...BRD.slice(1), { id: 'W0', title: 'Three new boards (rejected)', make: roomCard }]],
  ['screens', 'UI/UX', () => [...live('U3'), ...live('U4'), ...live('U1'), ...live('U2'), ...s789('S7'), ...s789('S8'), ...s789('S9'), ...scr('S1', 'S6'), ...lazy(ZERO, (p) => compare(p, p.build))]],
  ['motion', 'Motion', () => [...live('T1'), MOT[1]]],
  ['touch', 'Interaction', () => [...live('I1'), ...scr('S2', 'S5', 'S3', 'S4'), MOT[0], MOT[2]]],
  ['energy', 'Network & Energy', () => [...live('N3'), ...live('N4'), ...live('N1'), ...live('N2'), BRD[0]]],
  ['cinema', 'Cinematic', () => [...live('E6'), ...live('E5'), ...live('E3'), ...live('E4'), ...live('E1'), ...live('E2')]],
  ['perf', 'Performance', () => [['F3', 'The model against today’s board', ['V7', 'N3', 'N4', 'E3', 'E4']], ['F1', 'What the animations cost', ['N1', 'N2', 'T1', 'E1']], ['F4', 'What the crafted desks cost', ['U3', 'U4']], ['F2', 'What the new rooms cost', ['V5', 'V6', 'U1', 'I1', 'E2']]].map(([id, title, ids]) => ({ id, title, make: () => perfCard(id, title, ids) }))],
  ['decisions', 'Selected', () => { const n = Math.ceil(CATALOG().length / 8); return Array.from({ length: n }, (_, i) => ({ id: 'D' + (i + 1), title: `${i * 8 + 1} to ${Math.min(CATALOG().length, i * 8 + 8)}`, make: () => summary(i)[0] })); }],
];
const SHORT = { V8: 'Ivory in play', U3: 'Fuel desk, crafted', U4: 'Power plants 2', F4: 'Crafted desks', W4: 'Refined board, in the game', W0: 'Rejected: three boards', V7: 'The board as a model', N3: 'Building with plates', N4: 'Current that travels', E6: 'Menu, night', E5: 'Beyond Mondrian', E3: 'One horizon', E4: 'Your skyline', F3: 'The model', V5: 'Light and material', V6: 'Seat at the table', U1: 'Power plants', U2: 'Fuel desk', I1: 'Fuel by hand', E2: 'Opening', A1: 'Notice over a key', A2: 'Payday', B0: 'Blank board', B6: 'Stability', S7: 'Build without a list', S1: 'Price on the city', S9: 'Fuel, six players', S8: 'Uranium dock', S6: 'Uranium gauge', S2: 'Ladder as control', S5: 'One plant at a time', S3: 'One bid rail', S4: 'Switchboard', M1: 'Magnetic Lock', M3: 'Fuel lands', Z1: 'Control table', Z2: 'Ledger', Z3: 'One circuit' };
const route = () => { const [s, x] = location.hash.slice(1).split('/'), sec = SECTIONS.find(([id]) => id === s) || SECTIONS[5]; return [sec, x]; };
function drawNav() { const [here] = route(), n = CATALOG().filter((p) => dec[p.id]?.v).length;
  $('#nav').replaceChildren(h('<h1><i></i>Atelier</h1>'), ...SECTIONS.map(([id, name]) => { const b = h(`<button aria-current="${id === here[0] ? 'page' : 'false'}">${name}${id === 'decisions' && n ? ` ${n}` : ''}</button>`); b.onclick = () => (location.hash = id); return b; }), h('<a href="werkfuenfzehn/index.html">Werk-Atelier</a>'), h('<a href="relief/index.html">Relief</a>'), h('<a href="ivory/index.html">Ivory</a>')); }
/* the text beside the stage: one part at a time, the decision always in view */
function aside(card) { const el = h('<aside><div class="tabs" role="tablist"></div><div class="body"></div></aside>'), w = $(':scope > .why', card), t = [...(w ? [...w.children].map((d) => { const n = $('b', d)?.textContent || ''; $('b', d)?.remove(); return [n, d]; }) : [])];
  $$(':scope > [data-tab]', card).forEach((e) => t.push([e.dataset.tab, e])); const m = $(':scope > .v4s', card); if (m) { const b = h('<div></div>'); b.append(...$$(':scope > p', card)); t.push(['Measured', m], ['Reading', b]); } const pins = $(':scope > .pins-l', card); if (pins) t.push(['Findings', pins]);
  if (!t.length) return null; t.forEach(([, e]) => e.remove()); const body = $('.body', el), go = (i) => { body.replaceChildren(t[i][1]); $$('.tabs button', el).forEach((b, j) => b.setAttribute('aria-selected', i === j)); };
  $('.tabs', el).append(...t.map(([n], i) => { const b = h(`<button role="tab">${n}</button>`); b.onclick = () => go(i); return b; })); w?.remove(); const v = $(':scope > .verdict', card); if (v) el.append(v); go(0); return el; }
function show() {
  cleanup.forEach((f) => f()); cleanup = []; fitter.disconnect(); ALL.length = 0;
  const [[id, name, list], x] = route(), items = list(), i = Math.max(0, items.findIndex((e) => e.id === x)), card = items[i].make(), a = aside(card); card.classList.toggle('solo', !a); if (a) card.append(a);
  $('#main').setAttribute('aria-label', name); $('#main').replaceChildren(card);
  $('#rail').replaceChildren(...items.map((e, j) => { const v = dec[e.id]?.v, b = h(`<button aria-current="${i === j}">${SHORT[e.id] || e.title}${v ? `<small>${WORD[v]}</small>` : ''}</button>`); b.onclick = () => (location.hash = `${id}/${e.id}`); return b; })); $('#rail [aria-current=true]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); drawNav();
}
addEventListener('hashchange', show); addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('full')) $('[data-x=full]')?.click(); }); show();
