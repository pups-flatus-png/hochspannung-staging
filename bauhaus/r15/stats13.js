/* GM2 Bauhaus round 13 — statistics. "All this data should also be in the statistics section" (the user, with the main
   game's statistics screens). gameRecord() turns one finished game (its event log) into a record; statsHTML() draws the
   sheet from all records: last game, record, highlights, achievements, what stands out, fuel & power, auctions & money,
   history. Records from before round 13 hold only the basics; the detailed sections use round-13 records only. */
import { RES, RULES_N } from '../../engine/engine.js';
import { CO_BH, PLANT_BH, RES_BH, coMark, fuel } from './tokens.js';
import { MAPS } from './maps.js';

const zr = () => ({ coal: [0, 0], oil: [0, 0], garbage: [0, 0], uranium: [0, 0] });
export function gameRecord(C, cfg) {
  const ES = C.ES, E = C.E, n = ES.players.length, rk = ES.ranking || E.queries.rankPlayers(ES);
  const pl = ES.players.map(() => ({ inc: 0, maxInc: 0, plantSpend: 0, plants: 0, markup: 0, disc: 0, top: null, types: {}, res: zr(), burned: 0, slot: 0, conn: 0, built: 0, mix: {}, powered: 0 }));
  const fired = {}; const rounds = new Set();
  for (const L of C.log || []) { rounds.add(L.round); for (const e of L.ev || []) { const p = pl[e.pid]; if (!p) continue;
    if (e.type === 'PlantWon') { if (e.plant == null) continue; /* saved by a build that dropped it */ const t = E.PLANTS[e.plant].type; p.plantSpend += e.price; p.plants++; p.types[t] = (p.types[t] || 0) + 1; if (e.discount) p.disc++; p.markup += Math.max(0, e.price - (e.discount ? 1 : e.plant)); if (!p.top || e.price > p.top.price) p.top = { n: e.plant, price: e.price }; }
    else if (e.type === 'ResourcesBought') { const k = RES.reduce((a, r) => a + (e.got?.[r] || 0), 0);
      /* shortcut: the event has one total; split it over the resources by units. Exact per type needs a per-type cost in the event */
      RES.forEach(r => { const u = e.got?.[r] || 0; if (u) { p.res[r][0] += u; p.res[r][1] += k ? (e.cost || 0) * u / k : 0; } }); }
    else if (e.type === 'CityConnected') { p.slot += e.slot || 0; p.conn += e.conn || 0; p.built++; }
    else if (e.type === 'PlantFired') { fired[e.pid] = e.plants; p.burned += RES.reduce((a, r) => a + (e.used?.[r] || 0), 0); }
    else if (e.type === 'IncomePaid') { p.inc += e.income; p.maxInc = Math.max(p.maxInc, e.income); p.powered += e.powered;
      let left = e.powered; for (const x of fired[e.pid] || []) { const q = E.PLANTS[x], c = Math.min(left, q.cities); if (c > 0) { p.mix[q.type] = (p.mix[q.type] || 0) + c; left -= c; } } fired[e.pid] = null; } } }
  const me = ES.players[0], rank = rk.indexOf(0) + 1, other = ES.players[rank === 1 ? rk[1] : rk[0]];
  const opp = { res: zr(), powered: 0, inc: 0, k: n - 1 }; pl.slice(1).forEach(p => { RES.forEach(r => { opp.res[r][0] += p.res[r][0]; opp.res[r][1] += p.res[r][1]; }); opp.powered += p.powered; opp.inc += p.inc; });
  return { v: 2, d: Date.now(), win: rank === 1, rank, co: me.co, n, level: cfg?.level, map: cfg?.map || 'de', mode: cfg?.mode, round: ES.round, cities: me.cities.length, powered: me.lastPowered, goal: RULES_N[n]?.end || 17, cash: me.money,
    plantsEnd: me.plants.map(x => x.n ?? x), gap: other ? { co: other.co, d: Math.abs(me.lastPowered - other.lastPowered) } : null, full: rounds.size >= ES.round, me: pl[0], opp };
}

/* ---------- the sheet ---------- */
const e0 = (v) => `€${Math.round(v).toLocaleString('en')}`, e1 = (v) => `€${(Math.round(v * 10) / 10).toFixed(1)}`;
const pct = (v) => `${Math.round(v * 100)}%`, av = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const LV = { normal: 'Normal', hard: 'Hard', expert: 'Expert' };
const mapName = (id) => MAPS.find(m => m.id === id)?.name || id || 'Germany';
const date = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';
const time = (d) => d ? new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
const goalOf = (g) => (g.powered ?? g.cities) / (g.goal || 17);
const rk = (r) => `<b class="st13-rk num${r === 1 ? ' w' : ''}">${r}.</b>`;
const sec = (no, t, sub, body) => `<section class="st13-s"><header class="st13-sh"><b class="num">${no}</b><div><h3>${t}</h3><p>${sub}</p></div></header>${body}</section>`;
const tile = (l, v, sub, cls = '') => `<div class="st13-t ${cls}"><span class="lbl">${l}</span><b class="num">${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
const bar = (l, v, mx, txt, col) => `<div class="st13-b"><span>${l}</span><i><em style="width:${mx ? Math.max(1, Math.round(100 * v / mx)) : 0}%;background:${col}"></em></i><b class="num">${txt}</b></div>`;
const vs = (v, ref, fmt, low) => { if (ref == null || !isFinite(ref)) return ''; const d = v - ref; const good = low ? d <= 0 : d >= 0; return `<small class="${good ? 'up' : 'dn'}">${d >= 0 ? '+' : '−'}${fmt(Math.abs(d))} vs. average</small>`; };
const spent = (g) => g.me ? g.me.plantSpend + RES.reduce((a, r) => a + g.me.res[r][1], 0) + g.me.slot + g.me.conn : null;
const units = (res) => RES.reduce((a, r) => a + res[r][0], 0), costs = (res) => RES.reduce((a, r) => a + res[r][1], 0);
const mainFuel = (g) => g.me && RES.slice().sort((a, b) => g.me.res[b][0] - g.me.res[a][0]).find(r => g.me.res[r][0]);

export function statsHTML(all, f = {}, one = false) {
  const H = all.filter(g => (!f.level || g.level === f.level) && (!f.map || (g.map || 'de') === f.map));
  const levels = [...new Set(all.map(g => g.level).filter(Boolean))], maps = [...new Set(all.map(g => g.map || 'de'))];
  const sel = (k, label, opts) => `<label class="st13-f"><span class="lbl">${label}</span><select data-k="${k}"><option value="">All</option>${opts.map(([v, t]) => `<option value="${v}"${f[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const filters = `<div class="st13-fs">${sel('level', 'AI difficulty', levels.map(l => [l, LV[l] || l]))}${maps.length > 1 || f.map ? sel('map', 'Map', maps.map(m => [m, mapName(m)])) : ''}<span class="st13-n num">${H.length} ${H.length === 1 ? 'game' : 'games'}</span></div>`;
  if (!H.length) return `${filters}<p class="h8-lead">No finished games${f.level || f.map ? ' with this filter' : ' yet. Your records start with your first game'}.</p>`;
  const D = H.filter(g => g.v === 2 && g.me), W = H.filter(g => g.win);
  /* last game */
  const L = H[H.length - 1], aCities = av(H.map(g => g.cities)), aCash = av(H.map(g => g.cash)), aRound = av(H.map(g => g.round)), aPow = av(H.map(g => g.powered ?? g.cities)), aInc = D.length ? av(D.map(g => g.me.inc)) : null;
  const last = `<article class="st13-last" style="--c:${CO_BH[L.co]?.col || '#000'}"><span class="lbl">Most recent game · ${date(L.d)} · ${mapName(L.map)}${L.level ? ` · ${LV[L.level] || L.level}` : ''} · ${L.n || '?'} players</span>
    <div class="st13-lh">${rk(L.rank)}<div><h3>${L.win ? 'Won' : `${L.rank}. place`}</h3>${L.gap ? `<p>${L.gap.d} ${L.gap.d === 1 ? 'city' : 'cities'} ${L.win ? 'ahead of' : 'behind'} ${CO_BH[L.gap.co]?.name || ''}</p>` : ''}</div>${L.co ? coMark(L.co, 44) : ''}</div>
    <div class="st13-g3">${tile(`Powered · goal ${L.goal || 17}`, L.powered ?? L.cities, vs(L.powered ?? L.cities, aPow, x => x.toFixed(1)))}${tile('Cities', L.cities, vs(L.cities, aCities, x => x.toFixed(1)))}${tile('Money at end', e0(L.cash), vs(L.cash, aCash, e0))}
      ${tile('Rounds', L.round, vs(L.round, aRound, x => x.toFixed(1), true))}${L.me ? tile('Income', e0(L.me.inc), vs(L.me.inc, aInc, e0)) + tile('Spent', e0(spent(L))) : ''}</div>
    ${L.plantsEnd ? `<p class="st13-lp">${L.plantsEnd.filter(x => x != null).map(x => `<b class="num">${x}</b>`).join('')}${mainFuel(L) ? `<span>${fuel(mainFuel(L), 18)} ${RES_BH[mainFuel(L)].name} · ${e1(L.me.res[mainFuel(L)][1] / L.me.res[mainFuel(L)][0])} per unit</span>` : ''}</p>` : ''}</article>`;
  /* 01 record */
  let cur = 0, best = 0; H.forEach(g => { cur = g.win ? cur + 1 : 0; best = Math.max(best, cur); });
  const rate = W.length / H.length, R = 34, Cc = 2 * Math.PI * R;
  const rec = `<div class="st13-rec"><svg viewBox="0 0 90 90" width="150" height="150" role="img" aria-label="Win rate ${pct(rate)}"><circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--paper3)" stroke-width="10"/><circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--red)" stroke-width="10" stroke-dasharray="${(Cc * rate).toFixed(1)} ${Cc.toFixed(1)}" transform="rotate(-90 45 45)"/><text x="45" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">${pct(rate)}</text></svg>
    <div><p class="st13-big"><b class="num">${W.length}</b> wins from <b class="num">${H.length}</b> games</p><div class="st13-g3">${tile('Avg place', av(H.map(g => g.rank)).toFixed(1))}${tile('Avg goal reached', pct(av(H.map(goalOf))))}${tile('Win streak', cur, `best ${best}`)}</div>
    <span class="lbl">Form · last 10</span><p class="st13-form">${H.slice(-10).map(g => rk(g.rank)).join('')}</p></div></div>
    <div class="st13-g3 st13-all">${D.length ? tile('Earned, all time', e0(D.reduce((a, g) => a + g.me.inc, 0))) : ''}${tile('Cities powered', H.reduce((a, g) => a + (g.powered ?? g.cities), 0).toLocaleString('en'))}${D.length ? tile('Plants bought', D.reduce((a, g) => a + g.me.plants, 0)) : ''}</div>`;
  /* 02 highlights */
  const top = (arr, k) => arr.length ? arr.reduce((a, g) => (k(g) > k(a) ? g : a)) : null;
  const hl = (l, g, v, sub) => g ? `<div class="st13-h"><span class="lbl">${l}</span><b class="num">${v}</b><small>${sub} · ${date(g.d)} · ${mapName(g.map)}</small></div>` : '';
  const thrift = D.filter(g => g.me.built).reduce((a, g) => { const c = (g.me.slot + g.me.conn) / g.me.built; return !a || c < a.c ? { g, c } : a; }, null);
  const fast = W.length ? W.reduce((a, g) => g.round < a.round ? g : a) : null, tp = top(D.filter(g => g.me.top), g => g.me.top.price);
  const high = `<div class="st13-hs">${hl('Most money earned', top(D, g => g.me.inc), D.length ? e0(top(D, g => g.me.inc).me.inc) : '', 'income in one game')}${hl('Best payday', top(D, g => g.me.maxInc), D.length ? e0(top(D, g => g.me.maxInc).me.maxInc) : '', 'in a single round')}
    ${hl('Most cities powered', top(H, g => g.powered ?? g.cities), top(H, g => g.powered ?? g.cities)?.powered ?? top(H, g => g.cities).cities, 'in one game')}${hl('Richest finish', top(H, g => g.cash), e0(top(H, g => g.cash).cash), 'at the end')}
    ${hl('Biggest network', top(H, g => g.cities), top(H, g => g.cities).cities, 'cities built')}${fast ? hl('Fastest win', fast, `${fast.round} rounds`, 'to the win') : ''}
    ${tp ? hl('Priciest plant', tp, e0(tp.me.top.price), `plant ${tp.me.top.n}`) : ''}${thrift ? hl('Thriftiest network', thrift.g, e1(thrift.c), 'average per city') : ''}</div>`;
  /* 03 achievements: counted over all games (not filtered), retroactively */
  const A2 = all.filter(g => g.v === 2 && g.me);
  const ACH = [['Steady current', 'games played', all.length, [5, 25, 100]], ['Grid operator no. 1', 'games won', all.filter(g => g.win).length, [1, 10, 50]],
    ['Expert slayer', 'wins against Expert AI', all.filter(g => g.win && g.level === 'expert').length, [1, 5, 20]], ['Full house', 'wins with 5–6 players', all.filter(g => g.win && g.n >= 5).length, [1, 5, 15]],
    ['Big network', 'cities in one game', Math.max(0, ...all.map(g => g.cities)), [15, 18, 21]], ['Paymaster', 'income in one game (€)', Math.max(0, ...A2.map(g => g.me.inc)), [500, 800, 1100]],
    ['Green grid', 'games with half your power fuel-free', A2.filter(g => g.me.powered && ((g.me.mix.eco || 0) + (g.me.mix.fusion || 0)) / g.me.powered >= .5).length, [1, 5, 15]],
    ['Bargain hunter', 'plants won at a discount', A2.reduce((a, g) => a + g.me.disc, 0), [1, 10, 25]]];
  const TIER = ['Bronze', 'Silver', 'Gold'], cnt = [0, 0, 0];
  const ach = ACH.map(([t, what, v, th]) => { const lv = th.filter(x => v >= x).length; if (lv) cnt[lv - 1]++; const nx = th[lv];
    return `<li class="st13-a l${lv}"><span class="st13-md" aria-hidden="true">${th.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><div><b>${t}</b><small>${th.join(' · ')} ${what}</small>${nx ? `<span class="st13-pg"><em style="width:${Math.round(100 * v / nx)}%"></em></span><small class="num">${v} / ${nx} · next: ${TIER[lv]}</small>` : `<small class="num">${TIER[2]} · ${v}</small>`}</div></li>`; }).join('');
  const achS = `<p class="st13-tiers"><span><b class="num">${cnt[2]}</b> gold</span><span><b class="num">${cnt[1]}</b> silver</span><span><b class="num">${cnt[0]}</b> bronze</span><span>of ${ACH.length}</span></p><ul class="st13-as">${ach}</ul>`;
  /* 04–06 need round-13 records */
  let det = '';
  if (D.length) {
    const mu = D.reduce((a, g) => a + units(g.me.res), 0), mc = D.reduce((a, g) => a + costs(g.me.res), 0), ou = D.reduce((a, g) => a + units(g.opp.res), 0), oc = D.reduce((a, g) => a + costs(g.opp.res), 0);
    const mp = D.reduce((a, g) => a + g.me.powered, 0), op = D.reduce((a, g) => a + g.opp.powered, 0), mi = D.reduce((a, g) => a + g.me.inc, 0), rounds = D.reduce((a, g) => a + g.round, 0);
    const perU = mu ? mc / mu : 0, oPerU = ou ? oc / ou : 0, perC = mp ? mc / mp : 0, oPerC = op ? oc / op : 0, share = mi ? mc / mi : 0;
    const mix = {}; D.forEach(g => Object.entries(g.me.mix).forEach(([t, c]) => mix[t] = (mix[t] || 0) + c)); const mixT = Object.values(mix).reduce((a, b) => a + b, 0); const free = mixT ? ((mix.eco || 0) + (mix.fusion || 0)) / mixT : 0;
    const pc = D.reduce((a, g) => a + g.me.plants, 0), mk = pc ? D.reduce((a, g) => a + g.me.markup, 0) / pc : 0;
    const byFuel = RES.map(r => { const gs = D.filter(g => mainFuel(g) === r); return [r, gs.length, gs.length ? gs.filter(g => g.win).length / gs.length : 0]; }).filter(x => x[1] >= 2).sort((a, b) => b[2] - a[2])[0];
    const card = (v, t) => `<div class="st13-o"><b class="num">${v}</b><p>${t}</p></div>`;
    det += sec('04', 'What stands out', 'Patterns from your games.', `<div class="st13-os">${card(e1(perC), `fuel per city powered${oPerC ? `; rivals pay ${e1(oPerC)}` : ''}`)}${oPerU ? card(pct(Math.abs(1 - perU / oPerU)), `${perU <= oPerU ? 'cheaper' : 'dearer'}: what you pay per fuel unit compared with your rivals`) : ''}
      ${card(pct(free), 'of your power came from eco and fusion plants, with no fuel at all')}${byFuel ? card(pct(byFuel[2]), `win rate when ${RES_BH[byFuel[0]].name.toLowerCase()} is your main fuel (overall ${pct(W.length / H.length)})`) : ''}
      ${card(pct(share), 'of your income goes straight back into fuel')}${card(`+${e1(mk)}`, 'is what you pay above the minimum bid for a plant on average')}</div>
      <p class="st13-note">Goal reached: cities powered at the end divided by the game’s goal (17 cities with 3 and 4 players, 15 with 5, 14 with 6), so games with different player counts compare.</p>`);
    const burned = D.reduce((a, g) => a + g.me.burned, 0);
    const resRows = RES.map(r => { const u = D.reduce((a, g) => a + g.me.res[r][0], 0), c = D.reduce((a, g) => a + g.me.res[r][1], 0), uo = D.reduce((a, g) => a + g.opp.res[r][0], 0), co = D.reduce((a, g) => a + g.opp.res[r][1], 0);
      return u || uo ? `<tr><th>${fuel(r, 18)} ${RES_BH[r].name}</th><td class="num">${u}</td><td class="num">${u ? e1(c / u) : '—'}</td><td class="num">${uo ? e1(co / uo) : '—'}</td></tr>` : ''; }).join('');
    const mixBar = Object.entries(mix).sort((a, b) => b[1] - a[1]);
    det += sec('05', 'Fuel & power', 'What fuel costs you and how you make power.', `<div class="st13-g2">${tile('Per unit', e1(perU), oPerU ? `rivals ${e1(oPerU)} · ${perU <= oPerU ? '−' : '+'}${pct(Math.abs(1 - perU / oPerU))}` : '', perU <= oPerU ? 'good' : 'bad')}${tile('Per powered city', e1(perC), oPerC ? `rivals ${e1(oPerC)}` : '', perC <= oPerC ? 'good' : 'bad')}${tile('Per round', e1(rounds ? mc / rounds : 0))}${tile('Share of income', pct(share))}</div>
      <table class="st13-tb"><thead><tr><th>Resource</th><th>Units</th><th>You, per unit</th><th>Rivals, per unit</th></tr></thead><tbody>${resRows}</tbody></table>
      <p class="st13-note">Bought and burned: you burned ${burned} of ${mu} units you bought (${mu ? pct(burned / mu) : '—'}); the rest sat in storage at the end.</p>
      <h4 class="lbl">Your power mix</h4><p class="st13-note">${mixT.toLocaleString('en')} cities powered, ${pct(free)} of them without fuel.</p>
      <div class="st13-mix">${mixBar.map(([t, c]) => `<i style="flex:${c};background:${PLANT_BH[t]?.bg}" title="${PLANT_BH[t]?.label} ${pct(c / mixT)}"></i>`).join('')}</div>
      <p class="st13-key">${mixBar.map(([t, c]) => `<span><i style="background:${PLANT_BH[t]?.bg}"></i>${PLANT_BH[t]?.label} <b class="num">${pct(c / mixT)}</b></span>`).join('')}</p>`);
    const types = {}; D.forEach(g => Object.entries(g.me.types).forEach(([t, c]) => types[t] = (types[t] || 0) + c)); const tl = Object.entries(types).sort((a, b) => b[1] - a[1]);
    const eco = { inc: av(D.map(g => g.me.inc)), pl: av(D.map(g => g.me.plantSpend)), rs: av(D.map(g => costs(g.me.res))), nw: av(D.map(g => g.me.slot + g.me.conn)), sl: av(D.map(g => g.me.slot)), cn: av(D.map(g => g.me.conn)) }; const emx = Math.max(eco.inc, eco.pl, eco.rs, eco.nw);
    const lvRows = ['normal', 'hard', 'expert'].map(l => { const gs = H.filter(g => g.level === l); return `<tr><th>${LV[l]}</th><td class="num">${gs.length}</td><td class="num">${gs.filter(g => g.win).length}</td><td class="num">${gs.length ? pct(gs.filter(g => g.win).length / gs.length) : '—'}</td><td class="num">${gs.length ? pct(av(gs.map(goalOf))) : '—'}</td></tr>`; }).join('');
    det += sec('06', 'Auctions, money & rivals', 'Where your money goes and whom you play against.', `<div class="st13-g2">${tile('Bought', pc, `plants in ${D.length} games`)}${tile('Avg markup', `+${e1(mk)}`, 'above the minimum bid')}${tile('Discount buys', D.reduce((a, g) => a + g.me.disc, 0), 'won for €1')}${tile('Favourite type', tl[0] ? PLANT_BH[tl[0][0]].label : '—', 'bought most often')}</div>
      <h4 class="lbl">Plants bought per type</h4>${tl.map(([t, c]) => bar(PLANT_BH[t].label, c, tl[0][1], `${c}× · ${pct(c / pc)}`, PLANT_BH[t].bg)).join('')}
      <h4 class="lbl">Economy per game</h4>${bar('Income', eco.inc, emx, e0(eco.inc), 'var(--green)')}${bar('Plants', eco.pl, emx, e0(eco.pl), 'var(--yellow)')}${bar('Resources', eco.rs, emx, e0(eco.rs), 'var(--yellow)')}${bar('Network', eco.nw, emx, e0(eco.nw), 'var(--yellow)')}
      <p class="st13-note">Of network spending, on average ${e0(eco.sl)} went to city slots and ${e0(eco.cn)} to connections.</p>
      <h4 class="lbl">By AI difficulty</h4><table class="st13-tb"><thead><tr><th>Difficulty</th><th>Games</th><th>Wins</th><th>Rate</th><th>Avg goal</th></tr></thead><tbody>${lvRows}</tbody></table>`);
  } else det += `<p class="st13-note">Fuel, power, auction and money figures start with your next finished game.</p>`;
  const hist = `<ol class="st13-hl">${H.map((g, i) => [g, i + 1]).reverse().map(([g, i]) => `<li>${rk(g.rank)}<div><b>#${i} · ${date(g.d)}</b> <small>${time(g.d)}</small><p class="num">${g.powered ?? g.cities} powered · ${g.cities} cities · ${e0(g.cash)}</p></div><span>${g.round} R · ${LV[g.level] || '—'} · ${g.n || '?'} pl.</span></li>`).join('')}</ol>`;
  /* round 18 (q40, DEC-086): records per map, a quiet table: best win (fewest rounds), highest single payday, wins of games */
  const byMap = [...new Set(H.map(g => g.map || 'de'))].map(id => { const G = H.filter(g => (g.map || 'de') === id), Wm = G.filter(g => g.win), Dm = G.filter(g => g.me);
    return { id, n: G.length, w: Wm.length, best: Wm.length ? Math.min(...Wm.map(g => g.round)) : null, pay: Dm.length ? Math.max(...Dm.map(g => g.me.maxInc || 0)) : null }; }).sort((a, b) => b.n - a.n);
  const recs = `<table class="st18-rec"><thead><tr><th>Map</th><th>Best win</th><th>Highest income</th><th>Wins</th></tr></thead><tbody>${byMap.map(m => `<tr><th>${mapName(m.id)}</th><td class="num">${m.best != null ? `Round ${m.best}` : '—'}</td><td class="num">${m.pay ? e0(m.pay) : '—'}</td><td class="num">${m.w} of ${m.n}</td></tr>`).join('')}</tbody></table>`;
  if (one) return (last + det).replace(/<small class="(up|dn)">[^<]*<\/small>/g, ''); /* one game has no average to compare with */
  return filters + last + sec('01', 'Your record', 'How often you win and how your form looks.', rec) + sec('R', 'Records per map', 'Your best on every map you have played.', recs) + sec('02', 'Highlights', 'Your best moments.', high)
    + sec('03', 'Achievements', 'Milestones across all your games, counted retroactively.', achS) + det + sec('07', 'Game history', 'All games, newest first.', hist);
}

/* DEC-118: games several people shared on this iPad. Who won, never mixed into the records above */
export function sharedHTML(list = []) { if (!list.length) return '';
  return `<section class="st20-s"><h3>Together</h3><p>Games shared on this iPad. Your own records count solo games only.</p><ol>${list.slice().reverse().map(g => { const c = CO_BH[g.co], name = g.classic ? c.colName : c.fullName;
    return `<li><span class="num">${date(g.d)}</span><i style="background:${c.col}" aria-hidden="true"></i><b>${name} won</b><small>${g.ai ? 'Computer · ' : ''}${mapName(g.map)} · ${g.people} people · Round ${g.round}</small></li>`; }).join('')}</ol></section>`; }
