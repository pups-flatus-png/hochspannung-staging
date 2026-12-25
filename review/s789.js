/* Atelier S7 to S9 (26 Dec): the three dense Build, Power and Fuel desks as playable proposals.
   Nothing here touches the game. S7 runs on the game's rules engine and its 3D board; S8 and S9 run on small models of the real rules
   (Australia's uranium market, the fuel market with its price ladders) so every number a player would read is computed, not drawn.
   Each card: Today (screenshot of build 1798234495a at its densest), two proposals, a wipe, and a stress strip that changes the load
   (game stage, plants, rivals, language) and reports the spare room left: a desk that fits with 0 px to spare is not a design. */
import { PAY } from '../engine/engine.js';
import { RES_BH, CO_BH } from '../bauhaus/r15/tokens.js';

const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = new URL('s789.css', import.meta.url).href + '?' + (self.GM2_BUILD || '') + Date.now().toString(36).slice(0, -3); /* the stylesheet changes with the module, so it is refetched when the module is */ document.head.append(link);
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const eur = (n) => '€' + n;

/* ---------- German for the strings these screens add (the same wording the game uses) ---------- */
const DE = {
  'Grow your grid': 'Netz ausbauen', 'Cash after': 'Bargeld danach', 'Choose a city': 'Wähle eine Stadt', 'Nothing chosen yet': 'Noch nichts gewählt',
  'in reach': 'in Reichweite', 'line': 'Leitung', 'city': 'Stadt', 'Cheapest': 'Günstigste', 'Opens most': 'Öffnet am meisten', 'opens': 'öffnet', 'cities': 'Städte', 'opens nothing new': 'öffnet nichts Neues', 'chosen': 'gewählt', 'Contested': 'Umkämpft',
  'Pass': 'Passen', 'Build': 'Bauen', 'powered': 'versorgt', 'rivals can reach it': 'Rivalen erreichen sie', 'no rival in reach': 'kein Rivale in Reichweite',
  'no spare plant': 'kein freies Kraftwerk', 'more on the map': 'weitere auf der Karte', 'Rank by': 'Reihenfolge', 'Tap a city on the map or a card.': 'Tippe auf eine Stadt oder eine Karte.',
  'Tap a plate to build there; tap again to undo.': 'Tippe ein Schild zum Bauen; noch einmal zum Zurücknehmen.', 'Cities': 'Städte', 'powers up to': 'versorgt bis', 'Your plants': 'Deine Kraftwerke', 'unlit': 'ohne Strom',
  'Uranium': 'Uran', 'Sell': 'Verkaufen', 'Hold': 'Halten', 'Sells now at': 'Verkauf jetzt zu', 'Next round, if nobody sells': 'Nächste Runde, wenn niemand verkauft',
  'sell later': 'später verkaufen', 'Power': 'Strom', 'Best setup': 'Beste Wahl', 'All plants': 'Alle Kraftwerke', 'cities lit': 'Städte versorgt', 'could light': 'möglich',
  'Sell or hold uranium first': 'Erst Uran verkaufen oder halten', 'Payday': 'Zahltag', 'Cash': 'Bargeld', 'Fuel': 'Brennstoff', 'Coal': 'Kohle', 'Oil': 'Öl', 'Garbage': 'Müll',
  'on sale': 'im Angebot', 'taken': 'genommen', 'cost': 'Kosten', 'Rivals': 'Rivalen', 'Buy nothing': 'Nichts kaufen', 'Confirm purchase': 'Kauf bestätigen', 'needs': 'braucht',
  'Ready': 'Bereit', 'Needs fuel': 'Braucht Brennstoff', 'Your plants': 'Deine Kraftwerke', 'this round': 'diese Runde', 'reserve': 'Reserve', 'Empty cart': 'Warenkorb leeren',
  'Fuel for one round': 'Brennstoff für eine Runde', 'stores': 'Lager', 'Show rivals': 'Rivalen zeigen', 'Hide rivals': 'Rivalen ausblenden', 'free': 'frei', 'left': 'übrig',
  'Spare room': 'Freier Platz', 'plants': 'Kraftwerke', 'Now': 'Jetzt', 'Next round': 'Nächste Runde', 'Renewable': 'Erneuerbar', 'Low': 'Tief', 'If rivals sell first': 'Wenn Rivalen zuerst verkaufen', 'still need': 'brauchen noch', 'Rivals still need': 'Rivalen brauchen noch',
};
export const T = (lang) => (s) => (lang === 'de' && DE[s]) || s;

/* ---------- the card: Today / A / B / Wipe, a stress strip, and the same Why + verdict as every other exhibit ---------- */
export function proposalCard(kit, p, cfg) {
  const { h, frame, why, verdict, ALL, onLeave, treat } = kit; ALL.push(p); p.treats = ['Today', ...cfg.variants.map((v) => `${v.k} · ${v.name}`)]; p.rec = cfg.rec ?? 1;
  const scene = Object.fromEntries(cfg.stress.map((s) => [s.k, s.def]));
  const card = h(`<section class="card s789" id="${p.id}"><header><h3><span class="tag ${p.pri || 'p2'}">${p.id}</span>${p.title}</h3>
    <div class="seg" role="group" aria-label="Version">${[['now', 'Today'], ...cfg.variants.map((v) => [v.k, `${v.k} · ${v.name}`]), ['wipe', 'Wipe']].map(([k, t]) => `<button data-m="${k}" aria-pressed="${k === cfg.start}">${t}</button>`).join('')}</div></header>
    <div class="s7-strip" role="group" aria-label="Stress the layout">${cfg.stress.map((s) => `<div class="s7-g"><small>${s.name}</small><div class="seg">${s.opts.map(([v, t]) => `<button data-k="${s.k}" data-v="${v}" aria-pressed="${scene[s.k] === v}">${t}</button>`).join('')}</div></div>`).join('')}<output class="s7-info" aria-live="polite"></output></div></section>`);
  const f = frame(), st = f.firstElementChild, host = h('<div class="st"></div>'), shot = h(`<img class="shot" src="shots/${cfg.shot}.jpg" alt="Today: ${p.title}" hidden>`), wipe = h(`<div class="wipe" hidden><img src="shots/${cfg.shot}.jpg" alt=""></div>`);
  const range = h('<input class="wipe-r" type="range" min="0" max="100" value="50" aria-label="Wipe between today and the proposal" hidden>');
  st.append(host, shot, wipe); range.oninput = () => (wipe.style.width = range.value + '%'); wipe.style.width = '50%';
  let mode = cfg.start, stop = null, gen = 0;
  const info = $('.s7-info', card);
  const mount = () => { const my = ++gen; stop?.(); stop = null; host.replaceChildren(); host.className = 'st'; host.removeAttribute('style');
    const v = cfg.variants.find((x) => x.k === (mode === 'wipe' ? cfg.wipeWith : mode)); if (!v) { info.textContent = ''; return; }
    queueMicrotask(() => { if (my !== gen) return; const r = v.build(host, { ...scene }, (t) => (info.innerHTML = t)); stop = r?.stop || null; }); };
  $$('.seg button[data-m]', card).forEach((b) => (b.onclick = () => { mode = b.dataset.m; $$('.seg button[data-m]', card).forEach((x) => x.setAttribute('aria-pressed', x === b));
    shot.hidden = mode !== 'now'; wipe.hidden = range.hidden = mode !== 'wipe'; if (mode !== 'wipe') treat?.(p.id, mode === 'now' ? 0 : 1 + cfg.variants.findIndex((v) => v.k === mode)); mount(); }));
  $$('[data-k]', card).forEach((b) => (b.onclick = () => { scene[b.dataset.k] = b.dataset.v; $$(`[data-k="${b.dataset.k}"]`, card).forEach((x) => x.setAttribute('aria-pressed', x === b)); mount(); }));
  card.append(f, range, why(p), verdict(p)); onLeave(() => { gen++; stop?.(); });
  mount(); return card;
}

/* ---------- spare room: how much height is left over after the content, in stage pixels ---------- */
export const spare = (el) => Math.round(el.clientHeight - [...el.children].reduce((m, c) => Math.max(m, c.offsetTop + c.offsetHeight), 0));

/* ============================================================ S7 · cities on the map ============================================================ */
const ordinal = (r) => r;
export function buildS7(kit, variant) {
  const { game, board, h, CITY } = kit;
  return (root, scene, say) => {
    const t = T(scene.lang), round = { early: 2, mid: 5, late: 8 }[scene.stage], players = +scene.players;
    const C = game('PHASE_4_BUILD_CITIES', round, players), E = C.E, Q = E.queries, me = C.ES.players[0], rivals = C.ES.players.slice(1);
    root.className = `st s7 s7${variant}`; let sel = [], sort = 'cost', alive = true;
    const box = h('<div class="boardbox"></div>'), head = h('<div class="s7-head"></div>'), rail = h('<div class="s7-rail"></div>'), side = variant === 'B' ? h('<aside class="s7-side"></aside>') : null;
    root.append(head, box, ...(side ? [side] : []), rail);
    const B = board(box, C); if (!B) return;
    const plan = () => { const T0 = JSON.parse(JSON.stringify(C.ES)), q = T0.players[0], out = [];
      for (const id of sel) { const o = Q.buildOptions(T0, q).find((x) => x.city === id); if (!o) continue; out.push(o); q.cities.push(id); (T0.owners[id] ??= []).push(0); if (o.jump) q.jumpUsed = true; } return { out, T0, q }; };
    const cap = Q.capacity(me), nowCities = me.cities.length;
    const gain = (n) => PAY[Math.min(cap, n + 1)] - PAY[Math.min(cap, n)];
    let cands = [], plates = [];
    const rivalReach = (T0, id, cost) => rivals.filter((r) => { const o = Q.buildOptions(T0, T0.players[r.id]).find((x) => x.city === id); return o && o.cost <= T0.players[r.id].money && o.cost <= cost + 12; });

    function model() { const { out, T0, q } = plan(), spent = out.reduce((a, x) => a + x.cost, 0), left = me.money - spent, opts = Q.buildOptions(T0, q);
      const cheap = (T1, p1) => new Set(Q.buildOptions(T1, p1).filter((o) => o.conn <= 9).map((o) => o.city)), before = cheap(T0, q);
      const opens = (id) => { const T1 = JSON.parse(JSON.stringify(T0)), q1 = T1.players[0]; q1.cities.push(id); (T1.owners[id] ??= []).push(0); const a = cheap(T1, q1); let n = 0; a.forEach((c) => { if (!before.has(c) && c !== id) n++; }); return n; };
      cands = [...out.map((x) => ({ ...x, on: true })), ...opts].map((x) => ({ ...x, afford: x.on || x.cost <= left, who: rivalReach(T0, x.city, x.cost), opens: x.on ? 0 : opens(x.city) }));
      return { out, T0, q, spent, left, opts }; }

    const TYC = { coal: ['#161616', '#fff'], oil: ['#1F4FA0', '#fff'], hybrid: ['linear-gradient(135deg,#161616 0 50%,#1F4FA0 50% 100%)', '#fff'], garbage: ['#F2BB00', '#161616'], uranium: ['#D62F1F', '#fff'] }, plantsOf = me.plants.map((n) => E.PLANTS[n]);
    const bp = (T1, q1) => { const nums = Q.bestPower(T1, q1), o = Q.powerOptions(T1, q1, nums); return o ? o.powered : 0; };
    function drawRail(m) { const { out, spent, left, q } = m, n0 = nowCities, k = out.length, tot = q.cities.length, payNow = PAY[bp(C.ES, me)], payNew = PAY[bp(m.T0, q)], unlit = Math.max(0, tot - cap);
      const segs = Array.from({ length: Math.max(cap, tot) }, (_, i) => `<i class="${i < n0 ? 'own' : i < n0 + k ? 'new' : 'free'}${i >= cap ? ' over' : ''}"></i>`).join('');
      rail.innerHTML = `<div class="s7-cash"><small>${t('Cash after')}</small><b>${eur(left)}</b><i class="bar" aria-hidden="true"><u style="width:${clamp(spent / me.money * 100, 0, 100)}%"></u></i><em>${t('Cash')} ${eur(me.money)} − ${eur(spent)}</em></div>
        <div class="s7-pow"><small>${t('Your plants')} · ${t('Cities')} ${tot} / ${t('powers up to')} ${cap}</small>
          <span class="pls">${plantsOf.map((q1) => { const [bg, ink] = TYC[q1.type] || ['#1D7F55', '#fff'], ok = !q1.need || !!Q.powerOptions(C.ES, me, [q1.n]); return `<span class="pc${ok ? '' : ' dry'}" style="background:${bg};color:${ink}" title="${q1.type}, ${q1.cities}"><b>${Math.floor(q1.n)}</b><em>${q1.cities}⌂</em></span>`; }).join('')}</span>
          <span class="cap" role="img" aria-label="${tot} cities, ${cap} powered at most">${segs}</span>
          <span class="pd7">${t('Payday')} ${eur(payNow)}${payNew !== payNow ? ` → <b>${eur(payNew)}</b> (+${eur(payNew - payNow)})` : ''}${unlit ? ` <u>${unlit} ${t('unlit')}</u>` : ''}</span></div>
        <div class="s7-chosen">${out.length ? out.map((x) => `<button class="s7-chip" data-rm="${x.city}"><b>${CITY[x.city].name}</b><span>${eur(x.cost)}</span><em>${t('line')} ${x.conn} + ${t('city')} ${x.slot}</em><u aria-hidden="true">×</u></button>`).join('') : `<small>${t('Nothing chosen yet')}</small>`}</div>
        <button class="s7-pass">${t('Pass')}</button><button class="s7-key" ${out.length ? '' : 'disabled'}>${out.length ? `${t('Build')} ${out.length} · ${eur(spent)}` : t('Choose a city')}</button>`;
      $$('[data-rm]', rail).forEach((b) => (b.onclick = () => toggle(b.dataset.rm))); }

    function drawHead(m) { head.innerHTML = `<div><h4>${t('Grow your grid')}</h4><small>${variant === 'A' ? t('Tap a plate to build there; tap again to undo.') : t('Tap a city on the map or a card.')}</small></div>
      <div class="s7-n"><b>${m.opts.length}</b><small>${t('in reach')}</small></div>`; }

    const order = (list) => [...list].sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || (sort === 'inc' ? b.opens - a.opens || a.cost - b.cost : sort === 'who' ? b.who.length - a.who.length || a.cost - b.cost : a.cost - b.cost));
    function toggle(id) { const o = cands.find((x) => x.city === id); if (!o) return; if (o.on) sel = sel.filter((c) => c !== id); else if (o.afford) sel.push(id); draw(); }

    function drawPlates(m) { const ranked = order(cands), full = variant === 'A' ? 9 : 5, shown = new Set(ranked.slice(0, full).map((x) => x.city)), cheapest = Math.min(...m.opts.map((x) => x.cost));
      plates = ranked.map((x, i) => ({ ...x, rank: i + 1, full: x.on || shown.has(x.city) && (variant === 'B' || x.afford) }));
      B.plates.replaceChildren(h('<svg class="s7-lead" width="100%" height="100%"></svg>'), ...plates.map((x, i) => {
        const cls = ['p7', x.on ? 'on' : '', x.afford ? '' : 'no', x.full ? 'full' : 'tag', x.cost === cheapest && !x.on ? 'best' : ''].filter(Boolean).join(' ');
        const badge = variant === 'B' && x.full ? `<i class="p7-k">${i + 1}</i>` : '';
        const el = h(`<button class="${cls}" data-c="${x.city}" data-pri="${i}" aria-pressed="${!!x.on}" aria-label="${CITY[x.city].name}, ${x.cost} euro${x.afford ? '' : ', too expensive'}">${badge}${x.full ? `<span>${CITY[x.city].name}</span>` : ''}<b>${x.on ? '✓ ' : ''}${eur(x.cost)}</b></button>`);
        el.onclick = () => toggle(x.city); return el; })); }

    function drawSide(m) { if (!side) return; const ranked = order(cands).slice(0, 5), more = cands.length - ranked.length;
      side.innerHTML = `<div class="s7-sort" role="group" aria-label="${t('Rank by')}"><small>${t('Rank by')}</small>${[['cost', 'Cheapest'], ['inc', 'Opens most'], ['who', 'Contested']].map(([k, n]) => `<button data-s="${k}" aria-pressed="${sort === k}">${t(n)}</button>`).join('')}</div>
        <div class="s7-cards">${ranked.map((x, i) => `<button class="s7-card${x.on ? ' on' : ''}${x.afford ? '' : ' no'}" data-c="${x.city}" aria-pressed="${!!x.on}"><i class="k">${x.on ? '✓' : i + 1}</i>
          <span class="nm"><b>${CITY[x.city].name}</b></span><span class="tot">${eur(x.cost)}</span>
          <span class="split" aria-label="${t('line')} ${x.conn}, ${t('city')} ${x.slot}"><u style="flex:${Math.max(x.conn, .6)}">${x.conn ? `${t('line')} ${x.conn}` : ''}</u><s style="flex:${x.slot}">${t('city')} ${x.slot}</s></span>
          <span class="inc${x.opens ? '' : ' nil'}">${x.on ? t('chosen') : x.opens ? `${t('opens')} +${x.opens} ${x.opens === 1 ? t('city') : t('cities')}` : t('opens nothing new')}</span>
          <span class="who">${x.who.length ? x.who.map((r) => `<i style="background:${CO_BH[r.co]?.col || '#888'}" title="${r.name}"></i>`).join('') + `<em>${x.who.length}</em>` : `<em>${t('no rival in reach')}</em>`}</span></button>`).join('')}</div>
        <p class="s7-more">${more > 0 ? `+${more} ${t('more on the map')}` : ''}</p>`;
      $$('.s7-card', side).forEach((b) => (b.onclick = () => toggle(b.dataset.c))); $$('[data-s]', side).forEach((b) => (b.onclick = () => { sort = b.dataset.s; draw(); })); }

    /* plates avoid each other and every other city dot; a leader line joins a displaced plate to its city */
    function place() { if (!alive) return; const W = B.W, w0 = box.clientWidth, h0 = box.clientHeight, svg = $('.s7-lead', B.plates), els = $$('.p7', B.plates), placed = [], pts = new Map();
      els.forEach((el) => { const p = W.project(el.dataset.c); if (p) pts.set(el.dataset.c, p); });
      pts.forEach((p, id) => placed.push({ id, x: p.x, y: p.y, w: 16, h: 16 }));
      const items = els.filter((el) => pts.has(el.dataset.c)).map((el) => ({ el, id: el.dataset.c, p: pts.get(el.dataset.c), w: el.offsetWidth, h: el.offsetHeight, pri: +el.dataset.pri })).sort((a, b) => a.pri - b.pri);
      let lines = '';
      for (const it of items) { const { p, w, h: hh, id } = it, g = 12, d = [[0, -g - hh / 2], [w * .55 + 8, -g - hh / 2], [-w * .55 - 8, -g - hh / 2], [0, g + hh / 2], [w * .55 + 8, g + hh / 2], [-w * .55 - 8, g + hh / 2], [0, -g - hh * 1.6 - 4], [0, g + hh * 1.6 + 4], [w * .8 + 14, 0], [-w * .8 - 14, 0], [w * .55 + 8, -g - hh * 1.6], [-w * .55 - 8, -g - hh * 1.6], [w * .55 + 8, g + hh * 1.6], [-w * .55 - 8, g + hh * 1.6]];
        let at = null; for (const [dx, dy] of d) { const cx = clamp(p.x + dx, w / 2 + 6, w0 - w / 2 - 6), cy = clamp(p.y + dy, hh / 2 + 6, h0 - hh / 2 - 6);
          if (!placed.some((r) => r.id !== id && Math.abs(r.x - cx) < (r.w + w) / 2 + 3 && Math.abs(r.y - cy) < (r.h + hh) / 2 + 3)) { at = [cx, cy]; break; } }
        at ||= [clamp(p.x, w / 2 + 6, w0 - w / 2 - 6), clamp(p.y - g - hh / 2, hh / 2 + 6, h0 - hh / 2 - 6)];
        placed.push({ id: '·' + id, x: at[0], y: at[1], w, h: hh }); it.el.style.transform = `translate(${(at[0] - w / 2).toFixed(1)}px, ${(at[1] - hh / 2).toFixed(1)}px)`;
        const ex = clamp(p.x, at[0] - w / 2, at[0] + w / 2), ey = clamp(p.y, at[1] - hh / 2, at[1] + hh / 2);
        lines += `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5"/>`; }
      if (svg) svg.innerHTML = lines; }

    function draw() { const m = model(); B.W.preview?.(m.out.flatMap((x) => (x.jump || x.flat ? [] : Q.linkPath(m.T0, m.q, x.city))));
      drawHead(m); drawRail(m); drawPlates(m); drawSide(m); requestAnimationFrame(place);
      say(`${m.opts.length} ${t('in reach')} · ${scene.stage} · ${players}p`); }
    B.W.onFrame = place; draw(); requestAnimationFrame(() => { B.view(); setTimeout(place, 60); });
    const ro = new ResizeObserver(() => { B.view(); }); ro.observe(box);
    return { stop() { alive = false; ro.disconnect(); try { B.W.R.destroy(); } catch {} } };
  };
}


/* ============================================================ S8 · Australia: Power with a uranium sale ============================================================ */
let AUMAP = null; try { AUMAP = await (await fetch(new URL('../bauhaus/r15/maps/au.json', import.meta.url))).json(); } catch { /* the card says so */ }
const UP = [2, 3, 4, 5, 6, 7], uPrice = (u) => { const i = u.findLastIndex((x) => x < 2); return i < 0 ? 0 : UP[i]; };
const uFill = (u, k) => { u = u.slice(); for (; k > 0; k--) { const j = u.findLastIndex((x) => x < 2); if (j < 0) break; u[j]++; } return u; };
const uDemand = (u, k) => { u = u.slice(); for (; k > 0; k--) { const i = u.findIndex((x) => x > 0); if (i < 0) break; u[i]--; } return u; };
const MARKETS = { open: [2, 2, 2, 2, 1, 0], mid: [0, 0, 0, 0, 2, 2], glut: [0, 1, 2, 2, 2, 2], full: [2, 2, 2, 2, 2, 2] };
/* the portfolio of the player (the real Australian plant numbers); mines power no city and sell uranium */
const AUP = [{ n: 8, t: 'coal', need: 3, c: 2 }, { n: 23, t: 'mine', c: 3 }, { n: 28, t: 'mine', c: 4 }, { n: 18, t: 'eco', need: 0, c: 2 }, { n: 19, t: 'garbage', need: 2, c: 3 }, { n: 12, t: 'hybrid', need: 2, c: 2 }, { n: 31, t: 'coal', need: 3, c: 6 }];
const PLANTC = { coal: ['#161616', '#fff'], hybrid: ['linear-gradient(135deg,#161616 0 50%,#1F4FA0 50% 100%)', '#fff'], garbage: ['#F2BB00', '#161616'], eco: ['#1D7F55', '#fff'], mine: ['#D62F1F', '#fff'] };
const RODSVG = (on, cls = '') => `<svg class="rod ${cls}" viewBox="0 0 24 30" aria-hidden="true"><rect x="8" y="6" width="8" height="19" ${on === 1 ? 'fill="#D62F1F"' : on === 2 ? 'fill="none" stroke="#D62F1F" stroke-width="2" stroke-dasharray="3 2.5"' : 'fill="none" stroke="#a7a294" stroke-width="1.6"'}/><circle cx="12" cy="6" r="4.4" ${on === 1 ? 'fill="#D62F1F"' : on === 2 ? 'fill="#FAF9F5" stroke="#D62F1F" stroke-width="2"' : 'fill="none" stroke="#a7a294" stroke-width="1.6"'}/></svg>`;
/* a deterministic grown network for six companies on the Australian map */
function ownership(players) { const A = AUMAP, ids = A.cities.map((c) => c.id), pos = Object.fromEntries(A.cities.map((c) => [c.id, c])), adj = {}; A.edges.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const starts = []; let far = ids[Math.floor(rnd() * ids.length)]; starts.push(far);
  while (starts.length < players) { far = ids.reduce((b, c) => { const d = Math.min(...starts.map((s) => Math.hypot(pos[s].x - pos[c].x, pos[s].y - pos[c].y))); return d > b[1] ? [c, d] : b; }, [null, -1])[0]; starts.push(far); }
  const own = {}, nets = starts.map((s, i) => { own[s] = i; return [s]; }), want = [9, 6, 7, 5, 8, 6].slice(0, players);
  for (let r = 0; r < 12; r++) nets.forEach((net, i) => { if (net.length >= want[i]) return; const opts = [...new Set(net.flatMap((c) => adj[c] || []))].filter((c) => !(c in own)); if (!opts.length) return; const c = opts.sort((a, b) => Math.hypot(pos[a].x - pos[net[0]].x, pos[a].y - pos[net[0]].y) - Math.hypot(pos[b].x - pos[net[0]].x, pos[b].y - pos[net[0]].y))[0]; own[c] = i; net.push(c); });
  return { own, nets }; }
const CO6 = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'];
function flatAU(own, nets, lit, size) { const A = AUMAP, pos = Object.fromEntries(A.cities.map((c) => [c.id, c])), K = 1;
  const land = A.land.map((poly) => `<path d="M${poly.map(([x, y]) => `${x} ${y}`).join('L')}Z"/>`).join('');
  const edges = A.edges.map(([a, b]) => `<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}" class="${own[a] === own[b] && a in own && b in own ? 'mine' : ''}" ${own[a] === own[b] && a in own ? `style="stroke:${CO_BH[CO6[own[a]]].col}"` : ''}/>`).join('');
  const dots = A.cities.map((c) => { const o = own[c.id], col = o == null ? '#FAF9F5' : CO_BH[CO6[o]].col, isLit = o === 0 && lit.has(c.id); return `${isLit ? `<circle class="halo" cx="${c.x}" cy="${c.y}" r="${K * 21}"/>` : ''}<rect x="${c.x - 8}" y="${c.y - 8}" width="16" height="16" fill="${col}" class="${o === 0 ? 'me' : ''}"/>`; }).join('');
  return `<svg class="au-map" viewBox="-14 -14 842 756" preserveAspectRatio="xMidYMid meet" aria-label="Australia with every company's network"><g class="land">${land}</g><g class="ed">${edges}</g><g>${dots}</g></svg>`; }

export function buildS8(kit, variant) {
  const { h } = kit;
  return (root, scene, say) => {
    const t = T(scene.lang), nPlants = +scene.plants, mk = scene.market, plants = AUP.slice(0, nPlants);
    const mines = plants.filter((p) => p.t === 'mine'), reg = plants.filter((p) => p.t !== 'mine'), mineC = mines.reduce((a, p) => a + p.c, 0);
    const u0 = MARKETS[mk], price = uPrice(u0), nxt = uPrice(uDemand(u0, 3)), worst = uPrice(uFill(u0, 3)), cash = 28, nCities = 9;
    const { own, nets } = ownership(6); const myNet = nets[0]; let on = new Set(reg.map((p) => p.n)), sell = null, alive = true;
    root.className = `st s8 s8${variant}`;
    const lit = () => Math.min(nCities, reg.filter((p) => on.has(p.n)).reduce((a, p) => a + p.c, 0)), pay = () => PAY[Math.min(20, lit())] , sale = () => (sell ? price * mineC : 0);
    const bestOn = () => { on = new Set(reg.map((p) => p.n)); };
    const gauge = (cls) => `<div class="g8 ${cls}" role="group" aria-label="${t('Uranium')}">${[...UP].reverse().map((p, ri) => { const i = 5 - ri, fillNow = u0[i], ghost = sell === true ? (uFill(u0, mines.length)[i] - u0[i]) : 0, isNow = p === price, isNx = p === nxt && nxt !== price;
      return `<div class="g8-r${isNow ? ' is-now' : ''}${isNx ? ' is-nx' : ''}${p === worst && worst !== price ? ' is-lo' : ''}"><b>€${p}</b>${[0, 1].map((j) => RODSVG(j < fillNow ? 1 : j < fillNow + ghost ? 2 : 0)).join('')}<em>${isNow ? t('Now') : isNx ? t('Next round') : p === worst && worst !== price ? t('Low') : ''}</em></div>`; }).join('')}</div>`;
    const decision = (cls) => `<div class="d8 ${cls}"><button class="sell${sell === true ? ' on' : ''}" data-s="1" ${price ? '' : 'disabled'} aria-pressed="${sell === true}"><b>${t('Sell')} ${price ? '+' + eur(price * mineC) : ''}</b><span>${mines.length} × ${eur(price)} · ${mineC} ${t('Cities')}</span></button><button class="hold${sell === false ? ' on' : ''}" data-s="0" aria-pressed="${sell === false}"><b>${t('Hold')}</b><span>${t('sell later')}</span></button></div>`;
    const plantRows = () => plants.map((p) => { const [bg, ink] = PLANTC[p.t], nm = { coal: 'Coal', hybrid: 'Coal', garbage: 'Garbage', eco: 'Fuel' }[p.t], fuel = p.need ? `<span class="fu">${Array.from({ length: p.need }, () => `<i style="background:${p.t === 'garbage' ? '#F2BB00' : p.t === 'hybrid' ? '#1F4FA0' : '#161616'}"></i>`).join('')}</span>` : '';
      return p.t === 'mine' ? `<div class="pl8 mine"><span class="pn" style="background:${bg};color:${ink}">${p.n}</span><div><b>${t('Uranium')}</b><small>×${p.c} ${t('Cities')}</small></div><span class="mk">${sell === true ? t('Sell') : sell === false ? t('Hold') : '—'}</span></div>`
        : `<button class="pl8${on.has(p.n) ? ' on' : ''}" data-n="${p.n}" aria-pressed="${on.has(p.n)}"><span class="pn" style="background:${bg};color:${ink}">${p.n}</span><div><b>${p.need ? `${p.t === 'hybrid' ? t('Coal') + ' / ' + t('Oil') : t(nm)}` : t('Renewable')}</b><span class="row">${fuel}<small>⌂ ${p.c}</small></span></div><span class="sw8" aria-hidden="true"><i></i></span></button>`; }).join('');
    const payday = () => `<div class="py8"><div><small>${t('Payday')} · ${lit()} / ${nCities} ${t('cities lit')}</small><b>${eur(pay())}</b></div><div class="plus"><small>${t('Uranium')}</small><b>${sell === null ? '?' : '+' + eur(sale())}</b></div><div class="tot"><small>${t('Cash after')}</small><b>${eur(cash + pay() + sale())}</b></div></div>`;
    const key = () => `<button class="k8" ${sell === null ? 'disabled' : ''}>${sell === null ? t('Sell or hold uranium first') : `${t('Power')} ${lit()} · +${eur(pay() + sale())}`}</button>`;
    function draw() { const litSet = new Set(myNet.slice(0, lit()));
      if (variant === 'A') {
        root.innerHTML = `<div class="a-desk"><div class="a-top"><h4>${t('Power')}</h4><div class="cash"><small>${t('Cash')}</small><b>${eur(cash)}</b></div></div>
          <div class="a-tools"><button data-t="best">${t('Best setup')}</button><button data-t="all">${t('All plants')}</button></div><div class="a-plants" style="--n:${plants.length}">${plantRows()}</div>${payday()}${key()}</div>
          <div class="a-map">${flatAU(own, nets, litSet)}</div>
          <aside class="a-dock"><div class="hd"><span>${RODSVG(1)}</span><b>${t('Uranium')}</b></div><div class="now"><small>${t('Sells now at')}</small><b>${price ? eur(price) : '—'}</b></div>${gauge('v')}
            <p class="fc"><span><i class="c1"></i>${t('Next round, if nobody sells')} <b>${eur(nxt)}</b></span><span><i class="c2"></i>${t('If rivals sell first')} <b>${eur(worst)}</b></span></p>${decision('')}</aside>`;
      } else {
        root.innerHTML = `<div class="b-desk"><div class="b-top"><h4>${t('Power')}</h4><div class="cash"><small>${t('Cash')}</small><b>${eur(cash)}</b></div></div>
          <section class="b-step"><h5><i>1</i>${t('Uranium')}</h5><div class="b-mk">${gauge('h')}<div class="b-side">${decision('v')}</div></div>
            <p class="fc"><span><i class="c1"></i>${t('Next round, if nobody sells')} <b>${eur(nxt)}</b></span><span><i class="c2"></i>${t('If rivals sell first')} <b>${eur(worst)}</b></span></p></section>
          <section class="b-step grow"><h5><i>2</i>${t('Power')}</h5><div class="b-plants" style="--n:${plants.length}">${plantRows()}</div></section>${payday()}${key()}</div><div class="b-map">${flatAU(own, nets, litSet)}</div>`;
      }
      $$('[data-s]', root).forEach((b) => (b.onclick = () => { sell = b.dataset.s === '1'; draw(); }));
      $$('button.pl8', root).forEach((b) => (b.onclick = () => { const n = +b.dataset.n; on.has(n) ? on.delete(n) : on.add(n); draw(); }));
      $$('[data-t]', root).forEach((b) => (b.onclick = () => { if (b.dataset.t === 'best') bestOn(); else on = new Set(reg.map((p) => p.n)); draw(); }));
      requestAnimationFrame(() => { if (!alive) return; const A = variant === 'A', g = $(A ? '.a-plants' : '.b-step.grow', root), rows = A ? plants.length : Math.ceil(plants.length / 2), tiles = rows * 58 + (rows - 1) * 8, need = A ? tiles + 24 : $('h5', g).offsetHeight + 8 + 10 + 10 + tiles, sp = Math.round(g.clientHeight - need);
        const rowH = Math.round($('.pl8', root)?.offsetHeight || 0); say(`${plants.length} ${t('plants')} · ${price ? eur(price) : t('full')} · <span class="${sp < 24 ? 'tight' : 'ok'}">${t('Spare room')} ${sp} px</span> · ${rowH}px rows`); }); }
    draw(); return { stop() { alive = false; } };
  };
}

/* ============================================================ S9 · fuel for a dense portfolio ============================================================ */
const FUELS = ['coal', 'oil', 'garbage', 'uranium'];
const FSVG = { coal: '<rect x="4" y="4" width="16" height="16" fill="#161616"/>', oil: '<circle cx="12" cy="12" r="8.5" fill="#1F4FA0"/>', garbage: '<path d="M12 3 21 20H3Z" fill="#F2BB00" stroke="#161616" stroke-width="1.6"/>', uranium: '<rect x="8.5" y="6" width="7" height="15" fill="#D62F1F"/><circle cx="12" cy="6" r="4.2" fill="#D62F1F"/>' };
const fico = (r, n = 22) => `<svg class="fi" viewBox="0 0 24 24" width="${n}" height="${n}" aria-hidden="true">${FSVG[r]}</svg>`;
export function buildS9(kit, variant) {
  const { game, h } = kit;
  return (root, scene, say) => {
    const t = T(scene.lang), nP = +scene.plants, nR = +scene.rivals, C = game('PHASE_3_BUY_RESOURCES', 5, nR + 1), E = C.E, Q = E.queries, me = C.ES.players[0], rivals = C.ES.players.slice(1);
    const all = Object.values(E.PLANTS).filter((q) => q.need && !q.mine), by = (ty) => all.filter((q) => q.type === ty), used = new Set(), mine = [];
    for (const ty of ['coal', 'garbage', 'hybrid', 'oil', 'uranium', 'coal', 'garbage']) { const q = by(ty).find((x) => !used.has(x.n)); if (q) { used.add(q.n); mine.push(q.n); } if (mine.length >= nP) break; }
    me.plants = mine; me.pool = { coal: 1, oil: 0, garbage: 0, uranium: 0 }; me.money = Math.max(me.money, 60);
    const cart = { coal: 0, oil: 0, garbage: 0, uranium: 0 }, hy = {}; let sheet = false, alive = true; root.className = `st s9 s9${variant}`;
    const store = (q) => q.store ?? q.need * 2;
    const alloc = (pool) => { const o = mine.map((n) => ({ n, q: E.PLANTS[n], got: {} })), p2 = { ...pool }, take = (pl, r, cap) => { const k = Math.min(cap, p2[r]); if (k > 0) { pl.got[r] = (pl.got[r] || 0) + k; p2[r] -= k; } return k; }, gn = (pl) => Object.values(pl.got).reduce((x, y) => x + y, 0);
      const hyf = (pl) => (hy[pl.n] === 'oil' ? ['oil', 'coal'] : ['coal', 'oil']); /* the need of every plant is met before any plant gets a reserve */
      for (const pass of [0, 1]) { const cap = (pl) => (pass ? store(pl.q) : pl.q.need) - gn(pl);
        o.forEach((pl) => { if (FUELS.includes(pl.q.type)) take(pl, pl.q.type, cap(pl)); }); o.forEach((pl) => { if (pl.q.type === 'hybrid') for (const f of hyf(pl)) take(pl, f, cap(pl)); }); } return o; };
    const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), cartTotal = () => sum(cart);
    const ok = (c) => E.validate(C.ES, { type: 'BUY', pid: 0, cart: c }).ok, cost = () => (cartTotal() ? Q.buyCost ? FUELS.reduce((a, r) => a + (cart[r] ? Q.buyCost(C.ES, r, cart[r]) : 0), 0) : 0 : 0);
    const need = (pl) => pl.q.need, gotN = (pl) => sum(pl.got);
    const rivalNeed = (r) => { const need = Object.fromEntries(FUELS.map((f) => [f, 0])); r.plants.forEach((n) => { const q = E.PLANTS[n]; if (q.need && !q.mine) need[q.type === 'hybrid' ? 'coal' : q.type] += q.need; }); FUELS.forEach((f) => (need[f] = Math.max(0, need[f] - r.pool[f]))); return need; };
    const rn = rivals.map(rivalNeed);
    /* the game's "fuel for one round": the cheapest mix that fills every plant to its need */
    const fill = () => { for (const r of FUELS) cart[r] = 0; for (const pl of alloc(me.pool)) { let miss = pl.q.need - gotN(pl); while (miss > 0) { const opts = pl.q.type === 'hybrid' ? ['coal', 'oil'] : [pl.q.type].filter((f) => FUELS.includes(f));
        const best = opts.filter((f) => ok({ ...cart, [f]: cart[f] + 1 })).sort((a, b) => Q.buyCost(C.ES, a, cart[a] + 1) - Q.buyCost(C.ES, a, cart[a]) - (Q.buyCost(C.ES, b, cart[b] + 1) - Q.buyCost(C.ES, b, cart[b])))[0]; if (!best) break; cart[best]++; miss--; } } draw(); };
    const setUnit = (r, k) => { const next = { ...cart, [r]: cart[r] === k ? k - 1 : k }; if (next[r] > cart[r] && !ok(next)) return; Object.assign(cart, next); draw(); };
    const addTo = (pl, r) => { const next = { ...cart, [r]: cart[r] + 1 }; if (ok(next)) { Object.assign(cart, next); draw(); } };
    const subFrom = (r) => { if (cart[r] > 0) { cart[r]--; draw(); } };
    const ladder = (r, vert) => { const have = C.ES.resMarket[r], prices = E.PRICES[r], cap = prices.length, start = cap - have, N = FUELS.indexOf(r);
      const units = prices.map((_, i) => { if (i < start) return `<span class="u9 gone" aria-hidden="true"></span>`; const k = i - start + 1, price = Q.buyCost(C.ES, r, k) - Q.buyCost(C.ES, r, k - 1), can = ok({ ...cart, [r]: k });
        return `<button class="u9${k <= cart[r] ? ' take' : ''}" data-r="${r}" data-k="${k}" ${can || k <= cart[r] ? '' : 'disabled'} aria-label="${k} ${RES_BH[r].name}, ${price} euro each">${price}</button>`; });
      return { have, units: vert ? units.reverse() : units, n: N }; };
    const pips = (r) => { const w = rivals.map((rv, i) => (rn[i][r] ? `<i style="background:${CO_BH[rv.co]?.col || '#888'}" title="${rv.name}: ${rn[i][r]}"></i>` : '')).join(''); return w ? `<span class="pip" title="${t('Rivals still need')}">${w}</span>` : ''; };
    const rivalCards = () => rivals.map((rv, i) => `<div class="rv9"><b style="background:${CO_BH[rv.co]?.col}"></b><div><strong>${rv.name.split(' ')[0]}</strong><small>€${rv.money}</small></div><span class="rs">${FUELS.map((f) => `<em>${fico(f, 14)}${rv.pool[f]}${rn[i][f] ? `<u>−${rn[i][f]}</u>` : ''}</em>`).join('')}</span></div>`).join('');
    const rail = (extra = '') => { const total = cartTotal(), c = cost(); return `<div class="r9"><div class="cash"><small>${t('Cash after')}</small><b>${eur(me.money - c)}</b></div><div class="sum"><small>${t('Fuel')}</small><span>${FUELS.filter((f) => cart[f]).map((f) => `<em>${fico(f, 18)}×${cart[f]}</em>`).join('') || `<i>${t('Nothing chosen yet')}</i>`}</span></div>${extra}<button class="clr" data-clear ${total ? '' : 'disabled'}>${t('Empty cart')}</button><button class="k9" ${total ? '' : 'disabled'}>${total ? `${t('Confirm purchase')} · ${eur(c)}` : t('Buy nothing')}</button></div>`; };
    const slots = (pl) => { const q = pl.q, st = store(q), have = gotN(pl), mineN = pl.own, list = []; const fuelOf = (k) => (q.type === 'hybrid' ? (k === 'own' ? (pl.gotOwnOil ? 'oil' : 'coal') : hy[pl.n] === 'oil' ? 'oil' : 'coal') : q.type);
      for (let i = 0; i < st; i++) list.push(i < mineN ? 'own' : i < have ? 'cart' : 'free'); const one = (k, i) => `<button class="sl ${k}" data-p="${pl.n}" data-i="${i}" aria-label="${k === 'free' ? 'add one' : k === 'cart' ? 'remove one' : 'already in store'}" ${k === 'own' ? 'disabled' : ''}>${k === 'free' ? '' : fico(fuelOf(k), 22)}</button>`;
      return `<div class="g"><small>${t('this round')}</small><span>${list.slice(0, q.need).map((k, i) => one(k, i)).join('')}</span></div><div class="g"><small>${t('reserve')}</small><span>${list.slice(q.need).map((k, i) => one(k, q.need + i)).join('')}</span></div>`; };
    const cartByPlant = () => { const a = alloc(me.pool), b = alloc(Object.fromEntries(FUELS.map((f) => [f, me.pool[f] + cart[f]]))); return b.map((pl, i) => ({ ...pl, own: sum(a[i].got), gotOwnOil: !!a[i].got.oil, add: gotN(pl) - sum(a[i].got) })); };
    function draw() { const plans = cartByPlant(), ready = plans.filter((pl) => gotN(pl) >= need(pl)).length;
      if (variant === 'A') {
        root.innerHTML = `<div class="top9"><div><h4>${t('Fuel')}</h4><small>${t('Fuel for one round')}</small></div><button class="fill9" data-fill>${t('Fuel for one round')}</button><button class="rv-btn" data-sheet aria-pressed="${sheet}">${t(sheet ? 'Hide rivals' : 'Show rivals')} <span>${rivals.map((rv) => `<i style="background:${CO_BH[rv.co]?.col}"></i>`).join('')}</span></button><div class="cash"><small>${t('Cash')}</small><b>${eur(me.money)}</b></div></div>
          <div class="mk9">${FUELS.map((r) => { const L = ladder(r); return `<div class="ld9"><div class="nm9">${fico(r, 26)}<b>${t(RES_BH[r].name)}</b><small>${L.have} ${t('on sale')}${cart[r] ? ` · ${cart[r]} ${t('taken')}` : ''}</small>${pips(r)}</div><div class="us9">${L.units.join('')}</div><div class="cs9">${cart[r] ? `<b>${eur(Q.buyCost(C.ES, r, cart[r]))}</b>` : '<i>—</i>'}</div></div>`; }).join('')}</div>
          <div class="pl9" style="--n:${plans.length}">${plans.map((pl) => `<div class="c9${gotN(pl) >= need(pl) ? ' rd' : ''}"><div class="h9"><b>${Math.floor(pl.n)}</b><span>${pl.q.type === 'hybrid' ? `${t('Coal')} / ${t('Oil')}` : t(RES_BH[pl.q.type]?.name || pl.q.type)}<small>${need(pl)} → ${pl.q.cities}⌂</small></span></div><div class="sl9">${slots(pl)}</div><div class="st9">${gotN(pl) >= need(pl) ? t('Ready') : `${t('needs')} ${need(pl) - gotN(pl)}`}</div>${pl.q.type === 'hybrid' ? `<div class="hy9"><button data-hy="${pl.n}:coal" aria-pressed="${hy[pl.n] !== 'oil'}">${t('Coal')}</button><button data-hy="${pl.n}:oil" aria-pressed="${hy[pl.n] === 'oil'}">${t('Oil')}</button></div>` : ''}</div>`).join('')}</div>
          ${rail()}${sheet ? `<div class="scrim9" data-sheet></div><div class="sheet9" role="dialog" aria-label="${t('Rivals')}"><h5>${t('Rivals')}</h5>${rivalCards()}</div>` : ''}`;
      } else {
        root.innerHTML = `<div class="top9"><div><h4>${t('Your plants')}</h4><small>${ready} / ${plans.length} ${t('Ready').toLowerCase()}</small></div><div class="cash"><small>${t('Cash')}</small><b>${eur(me.money)}</b></div></div>
          <div class="pb9"><div class="pg9" style="--n:${plans.length}">${plans.map((pl) => `<div class="c9 w${gotN(pl) >= need(pl) ? ' rd' : ''}"><div class="h9"><b>${Math.floor(pl.n)}</b><span>${pl.q.type === 'hybrid' ? `${t('Coal')} / ${t('Oil')}` : t(RES_BH[pl.q.type]?.name || pl.q.type)}<small>${need(pl)} → ${pl.q.cities}⌂ · ${t('stores')} ${store(pl.q)}</small></span><em class="st9">${gotN(pl) >= need(pl) ? t('Ready') : `${t('needs')} ${need(pl) - gotN(pl)}`}</em></div><div class="sl9">${slots(pl)}${pl.q.type === 'hybrid' ? `<div class="hy9"><button data-hy="${pl.n}:coal" aria-pressed="${hy[pl.n] !== 'oil'}">${t('Coal')}</button><button data-hy="${pl.n}:oil" aria-pressed="${hy[pl.n] === 'oil'}">${t('Oil')}</button></div>` : ''}</div></div>`).join('')}</div>
            <div class="vm9">${FUELS.map((r) => { const L = ladder(r, true); return `<div class="vl9"><div class="vh">${fico(r, 24)}<b>${t(RES_BH[r].name)}</b><small>${L.have}</small>${pips(r)}</div><div class="vu">${L.units.join('')}</div><div class="vc">${cart[r] ? eur(Q.buyCost(C.ES, r, cart[r])) : ''}</div></div>`; }).join('')}</div></div>
          <div class="rs9"><small>${t('Rivals')}</small>${rivalCards()}</div>${rail()}`;
      }
      $$('.u9[data-r]', root).forEach((b) => (b.onclick = () => setUnit(b.dataset.r, +b.dataset.k)));
      $$('.sl', root).forEach((b) => (b.onclick = () => { const pl = plans.find((x) => x.n === +b.dataset.p), q = pl.q, r = q.type === 'hybrid' ? (hy[pl.n] === 'oil' ? 'oil' : 'coal') : q.type; if (b.classList.contains('free')) addTo(pl, r); else subFrom(r); }));
      $$('[data-hy]', root).forEach((b) => (b.onclick = () => { const [n, f] = b.dataset.hy.split(':'); hy[n] = f; draw(); }));
      $$('[data-fill]', root).forEach((b) => (b.onclick = fill));
      $$('[data-sheet]', root).forEach((b) => (b.onclick = () => { sheet = !sheet; draw(); }));
      $$('[data-clear]', root).forEach((b) => (b.onclick = () => { for (const r of FUELS) cart[r] = 0; draw(); }));
      requestAnimationFrame(() => { if (!alive) return; const z = $(variant === 'A' ? '.pl9' : '.pg9', root), cs = $$('.c9', root), rows = variant === 'A' ? 1 : Math.ceil(plans.length / 2), sp = Math.round(z.clientHeight - (rows * (variant === 'A' ? 150 : 104) + (rows - 1) * 10 + 24)), clipped = cs.some((c) => c.scrollHeight > c.clientHeight + 1) || z.scrollHeight > z.clientHeight + 1;
        say(`${plans.length} ${t('plants')} · ${nR} ${t('Rivals')} · <span class="${sp < 24 || clipped ? 'tight' : 'ok'}">${t('Spare room')} ${sp} px</span> · ${clipped ? '<span class="tight">clipped</span>' : 'nothing clipped'}`); }); }
    draw(); return { stop() { alive = false; } };
  };
}
export function configs(kit) {
  const lang = { k: 'lang', name: 'Language', def: 'en', opts: [['en', 'English'], ['de', 'Deutsch']] };
  return {
    S7: { shot: 's7-now', start: 'B', rec: 2, wipeWith: 'B',
      variants: [{ k: 'A', name: 'Plates', build: buildS7(kit, 'A') }, { k: 'B', name: 'Shortlist', build: buildS7(kit, 'B') }],
      stress: [{ k: 'stage', name: 'Game', def: 'mid', opts: [['early', 'Early'], ['mid', 'Middle'], ['late', 'Late']] }, { k: 'players', name: 'Players', def: '6', opts: [['3', '3'], ['4', '4'], ['6', '6']] }, lang] },
    S8: { shot: 's8-now', start: 'A', rec: 1, wipeWith: 'A',
      variants: [{ k: 'A', name: 'Dock', build: buildS8(kit, 'A') }, { k: 'B', name: 'Band', build: buildS8(kit, 'B') }],
      stress: [{ k: 'plants', name: 'Plants', def: '5', opts: [['3', '3'], ['5', '5'], ['7', '7']] }, { k: 'market', name: 'Uranium market', def: 'mid', opts: [['open', 'Open'], ['mid', 'Middle'], ['glut', 'Glut'], ['full', 'Full']] }, lang] },
    S9: { shot: 's9-now', start: 'A', rec: 1, wipeWith: 'A',
      variants: [{ k: 'A', name: 'Bench', build: buildS9(kit, 'A') }, { k: 'B', name: 'Plant first', build: buildS9(kit, 'B') }],
      stress: [{ k: 'plants', name: 'Plants', def: '5', opts: [['3', '3'], ['5', '5'], ['7', '7']] }, { k: 'rivals', name: 'Rivals', def: '5', opts: [['2', '2'], ['3', '3'], ['5', '5']] }, lang] },
  };
}
