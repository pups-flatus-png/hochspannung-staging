/* GM2 Bauhaus round 6 — the live play screen. One screen is mounted per phase and driven by the rules engine (C.ES).
   Your turn: the desk takes your decision and sends it to the engine. A rival's turn: the AI decides, the screen shows
   the move (a bid flies in, a plant is sold, fuel leaves the market, a line is built, a network lights), then the next.
   When the phase changes the screen calls onDone and the game shell mounts the next one.
   Round 5 review: cash on a yellow plate; the company mark opens a bigger card (rivals' marks too); the gate is shapes and
   lines; a slimmer bid panel; the sale banner sits on the plant; fuel columns are taller with square light keys; rivals'
   purchases are shown only once made. */
import { think } from './ai15.js'; /* round 15: rival styles are felt, never shown (review q10, q11) */
import { mountPlan } from './plan15.js';
import { tableCanvas } from './gl15.js';
const seat = (c) => { const k = tableCanvas(); if (k) c.replaceWith(k); return k || c; };
import { createBoard } from './board15.js'; /* round 15: the board from prototypes/placement (WebGL2) */
import { attachCamera } from '../../studio/world.js';
import { DE } from '../../studio/state.js';
import { tween, wait, D } from '../../studio/director.js';
import * as F from './feel15.js'; /* round 16: the shared interaction and motion system */
import { EASE } from '../tiles.js'; /* MOTION-TILES.md: approved verbs swap, hop, turn */
import { ST, UMK_P } from '../../engine/engine.js';
import { MAP, PAL, RES, RES_BH, PLANT_BH, CO_BH, PHASES, shapeSVG, fuel, coMark, motif } from './tokens.js';
import { MAPS } from './maps.js';
import { place as splitFuel, added, burnPlan, burnsOf as burnsIn, roomOf, sum as units } from './stores15.js'; /* which plant holds which fuel */
import { mountTransfer } from './transfer15.js';
import { lessons } from './tutorial.js'; /* GM-97 */
import { watchRoll } from './roll15.js';
import { endgameCheck, endNotice } from './ending.js'; /* DEC-136: the warning before your move ends the game, the notice when a rival ends it */
import { pageList } from './pager25.js'; /* no-scroll lists: explicit pages */
import { eventHeld, promoPanel, promoChips, promoNotice, promoHistory, pn, promoList, promoInfo, sign as promoSign } from './promo15.js'; /* DEC-057: promo cards */ /* DEC-051: the active map's special rules for the Rules banner */
let HELD = null; /* promo events drawn at the end of Power, shown once the next phase's screen exists */

export const GROUP = { [ST.SELECT]: 'auction', [ST.BID]: 'auction', [ST.DISCARD]: 'auction', [ST.BUY]: 'resources', [ST.BUILD]: 'build', [ST.BUREAU]: 'power', [ST.OVER]: 'over' };
export const phaseOf = (S) => GROUP[S.fsm] || 'over';
const CITY = Object.fromEntries(DE.cities.map(c => [c.id, c]));
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const eur = (v) => `<span class="eur">€</span>${v}`;
export const PAY = [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150];
const MECH = 'cubic-bezier(.7,0,.2,1)';
const sp = () => Math.max(.25, D.speed || 1);
/* round 14 (the user's geometric animation reference): banners open like the half discs there, a lid swinging down on its
   top edge with a small overshoot, and close by swinging back up; short messages open like the eye, a line widening into a lens and then the whole banner */
const lid = (el, open) => A(el, open ? [{ transform: 'perspective(900px) rotateX(-92deg)', opacity: 0, transformOrigin: '50% 0' }, { transform: 'perspective(900px) rotateX(10deg)', opacity: 1, offset: .62, transformOrigin: '50% 0' }, { transform: 'perspective(900px) rotateX(-3deg)', offset: .85, transformOrigin: '50% 0' }, { transform: 'none', opacity: 1, transformOrigin: '50% 0' }]
  : [{ transform: 'none', opacity: 1, transformOrigin: '50% 0' }, { transform: 'perspective(900px) rotateX(-92deg)', opacity: 0, transformOrigin: '50% 0' }], open ? 560 : 260, { easing: open ? 'cubic-bezier(.3,0,.2,1)' : 'cubic-bezier(.5,0,.9,.4)' });
const eye = (el, open) => A(el, open ? [{ clipPath: 'ellipse(55% 0% at 50% 50%)' }, { clipPath: 'ellipse(60% 45% at 50% 50%)', offset: .45 }, { clipPath: 'ellipse(100% 160% at 50% 50%)' }]
  : [{ clipPath: 'ellipse(100% 160% at 50% 50%)' }, { clipPath: 'ellipse(60% 45% at 50% 50%)', offset: .55 }, { clipPath: 'ellipse(55% 0% at 50% 50%)' }], open ? 420 : 300, { easing: 'cubic-bezier(.4,0,.2,1)' });
/* the bid banner assembles from a row of tiles, each a shape from the reference (disc, half disc, quarter, diamond,
   square) that pops in, then all fold away from left to right and leave the banner behind */
const CAS = ['c', 'h', 'q', 'd', 's', 'q r', 'h r', 'c'], CASC = ['#161616', '#D7301F', '#F1BE00', '#1E4D9F', '#F1BE00', '#161616', '#1E4D9F', '#D7301F'];
function cascade(el) { const c = document.createElement('div'); c.className = 'cas14'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = CAS.map((k, i) => `<span style="--t:${CASC[i]}"><i class="${k}"></i></span>`).join(''); el.appendChild(c);
  const ts = [...c.children]; ts.forEach((t, i) => A(t, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.08) rotate(6deg)', offset: .7 }, { transform: 'none' }], 320, { delay: i * 45 }));
  Promise.all(ts.map((t, i) => A(t, [{ transform: 'none', opacity: 1 }, { transform: 'perspective(400px) rotateY(90deg)', opacity: 1 }], 220, { delay: 520 + i * 40, fill: 'forwards' }))).then(() => c.remove()); }
const A = (el, kf, ms, o = {}) => el ? new Promise((r) => { el.animate(kf, { duration: D.reduced ? 1 : ms / sp(), easing: MECH, fill: 'both', ...o, delay: D.reduced ? 0 : (o.delay || 0) / sp() }).finished.then(r, r); setTimeout(r, (ms + (o.delay || 0)) / sp() + 1500); }) : /* Safari may never settle `finished` */ /* a cancelled animation must not stop the turn loop */ Promise.resolve();
/* hop: an eased move with a sine lift, sampled because WAAPI cannot ease x and the lift separately */
const arcKF = (x0, y0, x1, y1, H, s0 = 1, s1 = 1) => Array.from({ length: 11 }, (_, i) => { const f = i / 10, u = EASE.mech(f);
  return { offset: f, transform: `translate(${x0 + (x1 - x0) * u}px, ${y0 + (y1 - y0) * u - H * Math.sin(Math.PI * u)}px) scale(${s0 + (s1 - s0) * u})` }; });
/* swap: what the order strip last showed, kept across phase screens so a recalculated order can be animated on the next screen */
const swap15 = { C: null, to: '', shown: null, busy: false };
const DESK = { auction: 620, resources: 620, build: 480, power: 340 }; const DESK_RES = 1180; /* round 15 (review q16): in Resources the desk takes the whole width; the map waits behind "Show map" */
let ME = 0; /* the person at the iPad; in a hot-seat game (DEC-086) it changes hands when another person's turn comes */
const up = (t) => `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="${t ? 'M6 1 11 10H1Z' : 'M6 11 1 2h10Z'}" fill="currentColor"/></svg>`;
const pad2 = (n) => String(n).padStart(2, '0');
/* which build is running: version15.js names it as <unix time><letter>; shown as the date and time it was made */
const verHTML = () => { const m = /^(\d+)([a-z]*)$/.exec(self.GM2_BUILD || ''); if (!m) return '<p class="mn-v">Version: development copy</p>';
  const d = new Date(+m[1] * 1000), when = `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  return `<p class="mn-v"><span class="lbl">Version</span><b class="num">${when}${m[2] ? ' · ' + m[2] : ''}</b>${self.GM2_NOTE ? `<small>${self.GM2_NOTE}</small>` : ''}</p>`; };
const nameOf = (co) => CO_BH[co].name;
const c7 = (co) => CO_BH[co];

/* company card: short tag and an icon for the ability (Founders' Era only) */
export const TAG = { kohle: 'Big fuel stores', eco: 'Cash into cities', petro: 'Live on oil', atom: 'Wait for reactors', netz: 'Expand fast', recy: 'Burn the garbage' };
const lineIc = (s = 30) => `<svg viewBox="0 0 30 30" width="${s}" height="${s}" aria-hidden="true"><path d="M5 24 L13 12 L25 12" stroke="currentColor" stroke-width="4" fill="none"/><rect x="1" y="20" width="8" height="8"/><rect x="21" y="8" width="8" height="8"/></svg>`;
export const abilityIc = (co, s = 30) => ({ kohle: fuel('coal', s), eco: `<span class="ic-sq" style="width:${s}px;height:${s}px;background:${PAL.green}"></span>`, petro: fuel('oil', s), atom: fuel('uranium', s), netz: lineIc(s), recy: fuel('garbage', s) })[co];

/* round 11: the Market button's artwork — a little price board: four fuel columns climbing like a ticker, a trend line over them */
/* drawn whole inside the 44 px key square, so no button width can crop it (DEC-112) */
export const mktArt = () => `<svg viewBox="0 0 44 44" width="44" height="44"><rect width="44" height="44" fill="#161616"/>${[['#EEEDE8', 26], ['#1E4D9F', 20], ['#F1BE00', 30], ['#D7301F', 16]].map(([c, y], i) => `<rect x="${5 + i * 9}" y="${y}" width="7" height="${39 - y}" fill="${c}"/>`).join('')}<path d="M5 20 L14 13 L24 21 L33 8 L39 11" fill="none" stroke="#F1BE00" stroke-width="2.5"/><circle cx="33" cy="8" r="3" fill="#EEEDE8"/></svg>`;
/* plant poster: colour ground with the plant drawn in, huge number; white foot: fuel in → cities out; storage slots */
export function poster(E, n, o = {}) {
  const q = E.PLANTS[n]; const t = PLANT_BH[q.type]; const fl = q.type === 'hybrid' ? ['coal', 'oil'] : q.type === 'flux' ? RES : RES.includes(q.type) ? [q.type] : [];
  const st = []; for (const r of RES) for (let i = 0; i < (o.store?.[r] || 0); i++) st.push(r);
  const slots = q.need && o.slots !== false ? `<div class="po-sl">${Array.from({ length: (q.store ?? q.need * 2) }, (_, i) => `<i class="${st[i] ? 'on' : ''}"${st[i] ? ` data-r="${st[i]}"` : ''}>${st[i] ? fuel(st[i], 18) : ''}</i>`).join('')}</div>` : '';
  const fz = o.size === 'sm' ? 20 : 26;
  return `<div class="po ${o.size || 'md'}${o.sel ? ' sel' : ''}" data-n="${n}" style="--bg:${t.bg};--k:${t.ink}">
    <div class="po-top">${motif(q.type)}<b class="po-n num">${pn(n)}</b><span class="po-t">${t.label}</span></div>
    <div class="po-foot">${q.mine ? `<span class="po-in"><em>Mine</em></span><span class="po-ar" aria-hidden="true"></span><span class="po-out" aria-label="earns ${q.cities} times the uranium price"><b class="num">×${q.cities}</b>${fuel('uranium', fz * .8)}</span>` : `<span class="po-in" aria-label="burns ${q.need} ${t.label}">${q.need ? `<b class="num">${q.need}</b>${fl.length > 2 ? '<span class="any20">' : ''}${fl.map(r => fuel(r, fl.length > 2 ? 12 : fz)).join(fl.length > 2 ? '' : '<i>or</i>')}${fl.length > 2 ? '</span>' : ''}` : '<em>free</em>'}</span><span class="po-ar" aria-hidden="true"></span><span class="po-out" aria-label="powers ${q.cities} cities"><b class="num">${q.cities + (o.sub ? 1 : 0)}</b><i class="city-ic" aria-hidden="true"></i></span>`}</div>${slots}</div>`;
}
/* one plant as a row: number | fuel it holds (aligned slots) | cities it powers */
export function plantRow(E, pl, sub) { const q = E.PLANTS[pl.n], t = PLANT_BH[q.type]; const st = RES.flatMap(r => Array(pl.store?.[r] || 0).fill(r)); const cap = (q.store ?? q.need * 2);
  return `<li class="pr" data-n="${pl.n}"><span class="pr-n num" style="--bg:${t.bg};--k:${t.ink}">${pn(pl.n)}</span><span class="pr-f">${q.type === 'hybrid' ? `<span class="pr-hy" title="Burns coal or oil" aria-label="Coal or oil">${fuel('coal', 11)}${fuel('oil', 11)}</span>` : ''}${cap ? Array.from({ length: cap }, (_, i) => st[i] ? `<i class="on">${fuel(st[i], 18)}</i>` : '<i></i>').join('') : '<em>free</em>'}</span><span class="pr-o num">${q.mine ? `×${q.cities}${fuel('uranium', 16)}` : `${q.cities + (sub === pl.n ? 1 : 0)}<i class="city-ic" aria-hidden="true"></i>`}</span></li>`; }

/* a destructive button that asks for a second tap within 3 s */
export function confirm2(b, ask, go) { const t0 = b.textContent; let armed = 0;
  b.onclick = () => { if (armed) { clearTimeout(armed); return go(); } b.textContent = ask; b.classList.add('armed'); armed = setTimeout(() => { armed = 0; b.textContent = t0; b.classList.remove('armed'); }, 3000); }; }
export function mountScreen(host, o = {}) {
  const C = o.C, E = C.E, Q = C.Q; const prefs = o.prefs || (o.prefs = { rivals: 'watch' }); prefs.auto ??= false; const founders = o.mode === 'founders';
  const phase = phaseOf(C.ES); const ph = PHASES.findIndex(p => p.id === phase);
  const w = 1180, hh = 820; const root = h('div', `bh3 bh4 bh5 bh6 bh7 bh9 screen ph-${phase} sty-paper`); Object.assign(root.style, { width: w + 'px', height: hh + 'px' }); root.style.setProperty('--desk', DESK[phase] + 'px'); host.appendChild(root);
  const St = () => C.ES; const view = () => C.view(); const me = () => view().players[ME];
  const order = () => phase === 'auction' ? St().order.slice() : St().seq.slice();
  const income = () => { const P = St().players[ME]; return PAY[Math.min(P.cities.length, Q.capacity(P), 20)]; };
  const fast = () => prefs.rivals === 'fast' || (T._skip && St().phase === 'auction'); /* user, 22 Dec: the tiny Skip in a long bidding war runs the rest of it fast */

  /* ---------- desk ---------- */
  const desk = h('section', 'desk'); const stage = h('section', 'stage'); root.append(desk, stage);
  /* round 16 (LS25 + q28): the round plate carries a dial; its one pointer turns from the last phase to this one and the sign
     at its centre changes shape with it (circle, square, triangle, diamond) */
  const PH0 = (ph + 3) % 4;
  desk.innerHTML = `<header class="d-head"><div class="round"><span class="lbl">Round</span><span class="dl16" aria-hidden="true">${PHASES.map((p, i) => `<i class="dl16-t${i === ph ? ' on' : ''}" style="--a:${i * 90}deg"></i>`).join('')}<i class="dl16-p" style="--a:${ph * 90}deg"></i><i class="dl16-s" style="clip-path:${F.poly(PHASES[PH0].shape)}"></i></span><b class="num">${pad2(St().round)}</b></div>
    <ol class="rail" aria-label="Phases">${PHASES.map((p, i) => `<li class="${i < ph ? 'done' : i === ph ? 'now' : ''}"${i === ph ? ' aria-current="step"' : ''}>${shapeSVG(p.shape, 'currentColor', 16)}<span>${p.name}</span></li>`).join('')}</ol></header>
    <div class="dec"></div><section class="you" aria-label="Your company"></section><div class="commit"></div>`;
  const dec = desk.querySelector('.dec'), you = desk.querySelector('.you'), commit = desk.querySelector('.commit');

  /* the company card (round 6): bigger, icons, little text. Your mark and every rival's mark open the same card. */
  /* user 2026-12-17: why the number on a company is not its seat; one sentence per phase, shown on its card */
  const ordNote = (pid) => { const i = order().indexOf(pid); if (i < 0) return ''; const back = phase === 'resources' || phase === 'build';
    return `<p class="cc6-o"><b class="num">${i + 1}</b><span>${back ? 'Buying and building run backwards: the company with the fewest cities goes first, so the leader chooses last.' : phase === 'auction' ? 'Auction order: the company with the most cities bids first. A tie goes to the one with the biggest plant.' : 'Same order as the auction: the most cities first.'}</span></p>`; };
  const coCard = (pid) => { const V = view(), p = V.players[pid], P = St().players[pid], c = CO_BH[p.co];
    return `<div class="cc6" style="--c:${c.col};--k:${c.ink}"><div class="cc6-h">${coMark(p.co, 84)}<div><span class="lbl">${pid === ME ? 'You' : 'Rival'}</span><b>${c.name}</b></div></div>
      <div class="cc6-s"><div class="cc6-cash"><span class="lbl">Cash</span><b class="num" data-roll="cash${pid}">${eur(p.money)}</b></div><div class="cc6-k" title="Cities"><i class="city-ic" aria-hidden="true"></i><b class="num">${p.cities.length}</b><span class="lbl">Cities</span></div><div class="cc6-k" title="Can power"><i class="bolt" aria-hidden="true"></i><b class="num">${Q.capacity(P)}</b><span class="lbl">Power</span></div></div>
      ${ordNote(pid)}
      ${promoChips(St(), P, E, p.wh)}${p.plants.length ? `<ul class="cc6-p">${p.plants.map(pl => plantRow(E, pl, P.sub)).join('')}</ul>` : '<p class="cc6-none">No plants yet</p>'}
      ${founders ? `<div class="cc7-bm"><span class="lbl">Founders' Era · ${TAG[p.co]}</span><div class="bm up">${abilityIc(p.co, 30)}<div><span class="bm-k">${up(1)} Bonus</span><b>${c.ability}</b></div></div><div class="bm dn"><span class="bm-ic" aria-hidden="true">${up(0)}</span><div><span class="bm-k">${up(0)} Malus</span><b>${c.malus}</b></div></div></div>` : ''}</div>`; };
  /* round 16 (LS08): the card's surface rises from below inside its own frame; it sinks back the same way */
  const rise = (el, open) => A(el, open ? [{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(28px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }] : [{ clipPath: 'inset(0 0 0 0)', transform: 'none' }, { clipPath: 'inset(100% 0 0 0)', transform: 'translateY(28px)' }], open ? 320 : 200, { easing: open ? F.EZ.out : F.EZ.in });
  function toggleMine() { const was = desk.querySelector('.co-pop:not(.out14)'); const mb = you.querySelector('.mat-mk'); mb?.setAttribute('aria-expanded', !was); if (was) { was.classList.add('out14'); rise(was, false).then(() => was.remove()); return; }
    const pop = h('div', 'co-pop co-pop6', coCard(ME)); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', nameOf(me().co)); desk.appendChild(pop);
    /* user, 17 Dec: it opened at a fixed offset, which landed anywhere on the fuel screen; it now stands directly above the logo that opened it */
    if (mb) { const op = pop.offsetParent || desk, or = op.getBoundingClientRect(), sc = or.width / op.offsetWidth || 1, br = mb.getBoundingClientRect(), pw = pop.offsetWidth;
      pop.style.left = Math.max(12, Math.min(op.offsetWidth - pw - 12, (br.left - or.left) / sc)) + 'px'; pop.style.right = 'auto'; pop.style.bottom = (op.offsetHeight - (br.top - or.top) / sc + 12) + 'px'; }
    rise(pop, true); fold(pop); }
  /* fuel between your own plants: only where it lies changes (C.split); pool, cash, market and order of play stay as they are */
  const xf = mountTransfer(root, { PL: E.PLANTS, fuel, name: (r) => RES_BH[r].name, player: () => St().players[ME],
    held: () => { const p = me(); return { ...Object.fromEntries(p.plants.map(pl => [pl.n, pl.store])), ...(p.wh ? { w: p.wh } : {}) }; },
    apply: (next) => { C.split[ME] = next; o.onSplit?.(); drawYou(); if (phase === 'resources' || (phase === 'power' && E.actor(St()) === ME)) render(); xf.prime(); } });
  function drawYou() { xf.cancel(); const p = me(), P = St().players[ME]; const sm = phase === 'auction' ? 'sm' : 'md', chips = promoChips(St(), P, E, p.wh), inl = phase === 'auction'; const open = !!desk.querySelector('.co-pop');
    you.innerHTML = `<div class="mat5 mat6"><button class="mat-mk" aria-expanded="${open}" aria-label="${nameOf(p.co)}: company card">${coMark(p.co, 60)}</button>
        <div class="mat-id">${phase === 'resources' && St().seq?.includes(ME) ? `<i class="ord19" title="Buying order" aria-label="Buys number ${St().seq.indexOf(ME) + 1}">${St().seq.indexOf(ME) + 1}</i>` : ''}<b>${nameOf(p.co)}</b><small>You</small>${inl ? chips : ''}</div>
        <div class="mat-cash"><span class="lbl">Cash</span><b class="num" data-cash data-roll="mycash${ME}">${eur(p.money)}</b></div>
        <dl class="mat-sub"><div><dt class="lbl">Income</dt><dd class="num" data-inc data-roll="inc${ME}">${eur(income())}</dd></div><div><dt class="lbl">Cities</dt><dd class="num" data-cities data-roll="cit${ME}">${liveC[ME] ?? p.cities.length}</dd></div><div><dt class="lbl">Power for</dt><dd class="num">${Q.capacity(P)}</dd></div></dl></div>
      ${founders ? `<div class="mat-bm"><span class="up">${up(1)}${c7(p.co).ability}</span><span class="dn">${up(0)}${c7(p.co).malus}</span></div>` : ''}${inl ? '' : chips}<div class="mine-r" style="grid-template-columns:repeat(${Math.max(3, p.plants.length)}, minmax(0, 1fr))">${p.plants.map(pl => poster(E, pl.n, { store: pl.store, size: sm, sub: P.sub === pl.n })).join('')}${Array.from({ length: Math.max(0, 3 - p.plants.length) }, () => '<div class="po empty"><span>Empty slot</span></div>').join('')}</div>`;
    if (T.new21 != null && phase === 'auction') { const n = T.new21; you.querySelector(`.mine-r .po[data-n="${n}"]`)?.insertAdjacentHTML('beforeend', '<i class="new21">NEW</i>'); }
    if (T.sweep16 != null) { const n = T.sweep16; T.sweep16 = null; requestAnimationFrame(() => F.sweep(you.querySelector(`.mine-r .po[data-n="${n}"]`))); }
    you.style.setProperty('--mc', CO_BH[p.co].col); desk.style.setProperty('--mc', CO_BH[p.co].col); /* GM-121: the fuel shop's mat tray takes the same lip */
    you.querySelector('.mat-mk').onclick = toggleMine; xf.prime();
    if (open) { desk.querySelector('.co-pop').innerHTML = coCard(ME); } }

  /* ---------- stage: order of play + world ---------- */
  stage.innerHTML = `<ol class="order" aria-label="Order of play"></ol><div class="world"><canvas></canvas><div class="regs"></div><div class="names"></div><div class="tags"></div><div class="pins"></div></div>`;
  const ob = stage.querySelector('.order'), world = stage.querySelector('.world'), cv = seat(world.querySelector('canvas')), tags = world.querySelector('.tags'), pins = world.querySelector('.pins'), regs = world.querySelector('.regs'), names = world.querySelector('.names');
  /* menu: rival turns (watch or fast) and the rest live here, out of the map */
  const menuLi = h('li', 'menu-li', `<button class="menu-b" aria-expanded="false" aria-label="Menu"><i></i><i></i><i></i></button>`);
  { const mb = menuLi.querySelector('button'); mb.onclick = () => { const was = stage.querySelector('.menu:not(.out15)'); if (was) F.close(was, mb); mb.setAttribute('aria-expanded', !was); if (was) return;
      const m = h('div', 'menu', `<div class="mn-g" role="group" aria-label="Rival turns"><span class="lbl">Rival turns</span><div class="mn-seg" data-k="rivals"><button aria-pressed="${prefs.rivals === 'step'}" data-v="step">Step</button><button aria-pressed="${prefs.rivals === 'watch' || !prefs.rivals}" data-v="watch">Watch</button><button aria-pressed="${fast()}" data-v="fast">Fast</button></div></div>
        <div class="mn-g" role="group" aria-label="Round poster"><span class="lbl">Round poster</span><div class="mn-seg" data-k="auto"><button aria-pressed="${!prefs.auto}" data-v="">On tap</button><button aria-pressed="${!!prefs.auto}" data-v="1">Automatic</button></div></div>
        <div class="mn-g" role="group" aria-label="Grid"><span class="lbl">Grid</span><div class="mn-seg" data-k="grid"><button aria-pressed="${(prefs.grid || 'C') === 'C'}" data-v="C">Power lines</button><button aria-pressed="${prefs.grid === 'B'}" data-v="B">Plain lines</button><button aria-pressed="${prefs.grid === 'A'}" data-v="A">Embedded</button></div></div>
        <button class="mn-i" data-k="rules">Rules</button><button class="mn-i" data-k="leave">Save and leave</button><button class="mn-i mn-quit" data-k="quit">Abandon game</button>${verHTML()}`); stage.appendChild(m); F.open(m, mb); fold(m);
      m.querySelectorAll('.mn-seg button').forEach(b => b.onclick = () => { const g = b.parentElement; if (g.dataset.k === 'auto') prefs.auto = !!b.dataset.v; else if (g.dataset.k === 'grid') { prefs.grid = b.dataset.v; W.setNet(prefs.grid); try { localStorage.setItem('gm2-14-prefs', JSON.stringify(prefs)); } catch {} } else prefs.rivals = b.dataset.v; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      m.querySelector('[data-k="leave"]').onclick = () => { m.remove(); o.onLeave?.(); };
      confirm2(m.querySelector('[data-k="quit"]'), 'Tap again to abandon', () => { m.remove(); o.onQuit?.(); }); m.querySelector('[data-k="rules"]').onclick = () => { m.remove(); mb.setAttribute('aria-expanded', 'false'); }; }; }
  /* the fuel market, one tap away in every phase. Round 9: the button sits on the map's top-left corner (not in the
     order strip) and the panel is the market itself: every price column with the units still in it, the next unit
     marked, and what each fuel refills after Power. */
  /* what the market gets back after Power at this step and player count (less only when the supply has run dry) */
  /* the market's price columns: one per run of equal prices (Europe, North America and Korea have 16 or 20 slots, not threes) */
  const runs = (r, pr = E.PRICES[r]) => pr.reduce((a, p, i) => { const g = a[a.length - 1]; if (g && g.p === p) g.n++; else a.push({ s: i, n: 1, p }); return a; }, []);
  const refill = (r, sd) => { const s = St(); return sd === 'north' ? ((E.X.north.resupply[s.n] || E.X.north.resupply[4])[r] || [0, 0, 0])[s.step - 1] : Q.resupply(s, r); };
  /* Korea (DEC-056): the North market (no uranium) beside the South one; sd picks the side, 'south' is every other map's only market */
  const NPR = E.X.north?.prices; const mkOf = (s, sd) => sd === 'north' ? s.resNorth : s.resMarket;
  const capOf = (r, sd) => sd === 'north' ? NPR[r]?.length || 0 : E.CAP[r]; const prOf = (r, sd) => sd === 'north' ? NPR[r] || [] : E.PRICES[r];
  /* GM-39 (DEC-143): Australia's uranium market is a sale market. Six price spaces, two units each; your mines sell into
     the highest free one. The Power refill takes the cheapest units out, so the price climbs while nobody sells. */
  const umPrice = (u) => { const i = u.findLastIndex(x => x < 2); return i < 0 ? 0 : UMK_P[i]; };
  const umNext = (s) => { const u = s.umk.slice(); for (let k = (E.X.mineResupply[s.n] || E.X.mineResupply[4])[s.step - 1]; k > 0; k--) { const i = u.findIndex(x => x > 0); if (i < 0) break; u[i]--; } return umPrice(u); };
  const umRail = (s) => { const now = umPrice(s.umk), nx = umNext(s);
    return `<div class="um19-r" role="img" aria-label="${now ? `Uranium sale price ${now}` : 'No buyer'}">${UMK_P.map((p, i) => `<span class="${p === now ? 'now' : ''}${p === nx && nx !== now ? ' nx' : ''}"><span>${[0, 1].map(j => `<i class="${j < s.umk[i] ? 'full' : ''}">${fuel('uranium', 26, j < s.umk[i] ? 'on' : 'empty')}</i>`).join('')}</span><b class="num">€${p}</b></span>`).join('')}</div>
      <p class="um19-f"><span class="f-a"><span>${now ? 'Sells now at' : 'No buyer now'}</span><b class="num" data-roll="umn">${now ? '€' + now : '—'}</b></span><i aria-hidden="true">→</i><span class="f-b"><span>Next round, if nobody sells</span><b class="num" data-roll="umx">${nx ? '€' + nx : '—'}</b></span></p>`; };
  const umTile = (s) => s.umk ? `<div class="um19"><div class="um19-h"><span class="um19-m">${fuel('uranium', 30, 'on')}</span><b>Uranium</b><small>Not for sale · your mines sell it</small></div>${umRail(s)}</div>` : '';
  const fuelB = h('button', 'fuel9 fuel11', `<span class="f11-art" aria-hidden="true">${mktArt()}</span><span class="f11-t"><b>Market</b><small>Fuel prices</small></span>`); fuelB.setAttribute('aria-expanded', 'false');
  const mktHTML = () => { const s = St(); const rows = (sd) => RES.filter(r => capOf(r, sd)).map(r => { const capR = capOf(r, sd), left = mkOf(s, sd)[r], first = capR - left; const G = runs(r, prOf(r, sd)), nc = G.length; const nx = Q.nextPrice(s, r, 0, null, sd);
      return `<div class="mk9-r" data-r="${r}"><div class="mk9-k">${fuel(r, 30)}<b>${RES_BH[r].name}</b><span class="mk9-nx">${nx != null ? `next <b class="num">${eur(nx)}</b>` : '<b>sold out</b>'}</span><span class="num mk9-l">${left} left</span><span class="mk9-up num" title="Refill after Power">+${refill(r, sd)}</span></div>
        <div class="mk9-lad" style="--cols:${nc}">${G.map(g => { const nxc = first >= g.s && first < g.s + g.n; return `<div class="mk9-c${nxc ? ' nx' : ''}"><div>${Array.from({ length: g.n }, (_, j) => { const on = g.s + j >= first; return `<i class="${on ? 'on' : ''}">${fuel(r, 18, on ? 'on' : 'empty')}</i>`; }).join('')}</div><small class="num">${g.p}</small></div>`; }).join('')}</div></div>`; }).join('');
    return `<header class="mk9-h"><b>Fuel market</b><span>Cheapest units first · refills after Power</span></header>${NPR ? `<div class="mk17-m"><h3 class="mk17-s">South market</h3>${rows('south')}</div><div class="mk17-m"><h3 class="mk17-s">North market <small>no uranium</small></h3>${rows('north')}</div>` : rows('south')}${umTile(s)}`; };
  /* GM-123: a shortage or surplus card opens the market over the map and shows the units leaving (they sink out of their slots) or arriving (they drop in), so the effect is seen, not just read. Engine untouched: the event only says which fuel and how many. */
  function marketImpact(evs) { const e = evs.find(x => x.type === 'PromoEvent' && (x.promo === 'short' || x.promo === 'surplus') && x.n > 0 && x.res); if (!e || !fuelB.isConnected) return;
    let m = stage.querySelector('.mkt9:not(.out15)'); if (m) m.innerHTML = mktHTML(); else { fuelB.click(); m = stage.querySelector('.mkt9:not(.out15)'); } if (!m) return;
    const row = m.querySelector(`.mk9-r[data-r="${e.res}"]`); if (!row) return; const cells = [...row.querySelectorAll('.mk9-lad i')], first = cells.findIndex(i => i.classList.contains('on')), up = e.promo === 'surplus', rm = D.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lo = up ? first : Math.max(0, (first < 0 ? cells.length : first) - e.n), at = cells.slice(lo, lo + e.n); row.classList.add(up ? 'imp-up' : 'imp-dn'); row.querySelector('.mk9-k')?.insertAdjacentHTML('beforeend', `<b class="mk9-imp num">${up ? '+' : '−'}${at.length}</b>`);
    row.scrollIntoView?.({ block: 'nearest' }); setTimeout(() => row.classList.remove('imp-up', 'imp-dn'), 4200);
    if (rm) return; at.forEach((c, j) => { const t = up ? c : c.cloneNode(true); if (!up) { t.className = 'on ghost'; t.innerHTML = fuel(e.res, 18, 'on'); c.appendChild(t); t.style.position = 'absolute'; t.style.inset = '0'; }
      const k = (up ? [{ transform: 'translateY(-34px) scale(1.5)', opacity: 0 }, { transform: 'translateY(2px) scale(.94)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(4px) scale(.9)', opacity: 1, offset: .3 }, { transform: 'translateY(26px) scale(.4)', opacity: 0 }]);
      t.animate(k, { duration: 420, delay: 520 + j * 140, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' }).finished.then(() => { if (!up) t.remove(); }); }); }
  fuelB.onclick = () => { const was = stage.querySelector('.mkt9:not(.out15)'); if (was) F.close(was, fuelB); fuelB.setAttribute('aria-expanded', !was); if (was) return;
    const m = h('div', NPR ? 'mkt9 kr17' : 'mkt9', mktHTML()); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Fuel market'); stage.appendChild(m); F.open(m, fuelB); fold(m); };
  if (phase !== 'resources') world.appendChild(fuelB);
  /* DEC-043 (City Tracker Studio, option 2): beside Market, the race to the end. One row per company: cities on a bar from
     0 to the end, Stage 2 and the end marked, and the cities it powered last round, because that, not the count, wins */
  const raceInfo = () => { const s = St(), R = Q.rules(s), end = R.end, s2 = R.s2; /* was E.RULES_N, which the engine never exported: 5–6 seats showed 17 (DEC-079) */
    const rows = view().players.map((p, pid) => ({ pid, p, n: p.cities.length, pw: p.lastPowered ?? 0 })); return { end, s2, rows }; };
  /* the button speaks the board's shapes: a yellow disc counts the cities left to the end, company bars run toward a red finish */
  const raceArt = () => { const { end, s2, rows } = raceInfo(), left = Math.max(0, end - Math.max(...rows.map(r => r.n))), rh = 32 / rows.length;
    return `<svg viewBox="0 0 96 44" width="96" height="44"><rect width="96" height="44" fill="#161616"/><circle cx="21" cy="22" r="17" fill="#F1BE00"/><text x="21" y="29.5" text-anchor="middle" font-family="Futura, 'Century Gothic', sans-serif" font-weight="700" font-size="${left > 9 ? 18 : 21}" fill="#161616">${left}</text>` +
      rows.map((r, i) => { const y = (6 + i * rh).toFixed(1), hh = Math.max(3, rh - 3).toFixed(1); return `<rect x="44" y="${y}" width="42" height="${hh}" fill="#3a3935"/><rect x="44" y="${y}" width="${Math.max(3, Math.min(r.n, end) / end * 42).toFixed(1)}" height="${hh}" fill="${CO_BH[r.p.co].col}"/>`; }).join('') +
      `<rect x="${(44 + s2 / end * 42).toFixed(1)}" y="3" width="1.5" height="38" fill="#EEEDE8"/><rect x="86" y="3" width="6" height="38" fill="#D23B26"/></svg>`; };
  const raceB = h('button', 'fuel9 fuel11 race16', `<span class="f11-art" aria-hidden="true">${raceArt()}</span><span class="f11-t"><b>Race</b><small>Cities to end</small></span>`); raceB.setAttribute('aria-expanded', 'false');
  const raceHTML = () => { const { end, s2, rows } = raceInfo(), pct = (n) => (Math.min(n, end) / end * 100).toFixed(1) + '%';
    const lead = rows.some(r => r.pw) ? [...rows].sort((a, z) => z.pw - a.pw || z.p.money - a.p.money)[0] : null, left = Math.max(0, end - Math.max(...rows.map(r => r.n)));
    return `<header class="rc16-h"><span class="rc16-d"><b class="num">${left}</b></span><div><b>City race</b><span>${left === 1 ? 'City' : 'Cities'} left until the game ends at ${end}. Then the most cities powered wins.</span></div></header>` +
      [...rows].sort((a, z) => z.n - a.n || z.pw - a.pw).map(r => `<div class="rc16-r${r === lead ? ' lead' : ''}" style="--c:${CO_BH[r.p.co].col}"><span class="rc16-m" aria-hidden="true">${coMark(r.p.co, 30)}</span><span class="rc16-n">${nameOf(r.p.co)}${r.pid === ME ? '<i>You</i>' : ''}</span><span class="rc16-b"><i style="width:${pct(r.n)}"></i><s style="left:${pct(s2)}"></s></span><b class="num">${r.n}</b><small><b class="num">${r.pw}</b> powered</small></div>`).join('') +
      `<div class="rc16-s"><span style="left:0">0</span><span style="left:${pct(s2)}">Stage 2 · ${s2}</span><span style="left:100%">End · ${end}</span></div>` +
      `<p class="rc16-f">${lead ? `<i class="rc16-sun" aria-hidden="true"></i><b>${nameOf(lead.p.co)}</b> would win now: ${lead.pw} ${lead.pw === 1 ? 'city' : 'cities'} powered last round.` : 'No city has been powered yet.'}</p>`; };
  raceB.onclick = () => { const was = stage.querySelector('.race16p:not(.out15)'); if (was) F.close(was, raceB); raceB.setAttribute('aria-expanded', !was); if (was) return;
    raceB.querySelector('.f11-art').innerHTML = raceArt(); const m = h('div', 'race16p', raceHTML()); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'City race'); stage.appendChild(m); F.open(m, raceB); fold(m); };
  world.appendChild(raceB);
  /* round 18 (q16, DEC-072): when a company is two cities or less from the end, the Race button turns its colour and says who */
  const raceWarn = () => { const { end, rows } = raceInfo(), top = [...rows].sort((a, z) => z.n - a.n)[0], left = end - top.n, on = top.n > 0 && left <= 2 && left >= 0;
    raceB.classList.toggle('warn18', on); raceB.style.setProperty('--wc', CO_BH[top.p.co].col); raceB.querySelector('.f11-art').innerHTML = raceArt();
    raceB.querySelector('.f11-t small').textContent = on ? (top.pid === ME ? (left ? `You: ${left} to go` : 'You end it') : left ? `${nameOf(top.p.co)}: ${left} to go` : `${nameOf(top.p.co)} ends it`) : 'Cities to end'; };
  raceWarn();
  /* DEC-051: the Rules button beside Race lists the active map's special rules (maps.js); a map without any shows no button.
     Its mark stacks the three Bauhaus shapes beside a red square that counts the rules; each rule in the banner gets the next shape. */
  const mapRules = MAPS.find(m => m.id === St().map)?.rules || [], mapName = MAPS.find(m => m.id === St().map)?.name || '';
  const SH17 = ['circle', 'square', 'tri'];
  const rulesArt = () => `<svg viewBox="0 0 64 44" width="64" height="44"><rect width="64" height="44" fill="#161616"/><rect x="5" y="5" width="34" height="34" fill="${PAL.red}"/><text x="22" y="30.5" text-anchor="middle" font-family="Futura, 'Century Gothic', sans-serif" font-weight="700" font-size="22" fill="#FFFFFF">${mapRules.length || St().promos?.length || 0}</text>` +
    `<circle cx="52" cy="10" r="5.5" fill="${PAL.yellow}"/><rect x="46.5" y="18" width="11" height="11" fill="${PAL.blue}"/><path d="M46 39 52 31 58 39Z" fill="#EEEDE8"/></svg>`;
  const rulesB = h('button', 'fuel9 fuel11 rules17', `<span class="f11-art" aria-hidden="true">${rulesArt()}</span><span class="f11-t"><b>Rules</b><small>${St().promos?.length ? 'Map and promos' : 'This map'}</small></span>`); rulesB.setAttribute('aria-expanded', 'false');
  const rulesHTML = () => `<header class="rl17-h"><span class="rl17-d"><b class="num">${mapRules.length || St().promos?.length || 0}</b></span><div><b>${mapName}</b><span>${!mapRules.length ? 'No special rules on this map.' : mapRules.length === 1 ? 'One rule changes the base game on this map.' : mapRules.length + ' rules change the base game on this map.'}</span></div></header>` +
    `<ol class="rl17-l">${mapRules.map((r, i) => `<li><i class="rl17-s rl17-${SH17[i % 3]}" aria-hidden="true"></i><div><b>${r.t}</b><span>${r.d}</span></div></li>`).join('')}</ol>` + (St().promos?.length ? `<div class="rl19-pc"><b>Promo cards in this game</b><span>Tap one to read it.</span>${promoList(St().promos)}</div>` + promoHistory(C.log, St()) : '');
  rulesB.onclick = () => { const was = stage.querySelector('.rules17p:not(.out15)'); if (was) F.close(was, rulesB); rulesB.setAttribute('aria-expanded', !was); if (was) return;
    const m = h('div', 'rules17p', rulesHTML()); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', mapName + ' special rules'); stage.appendChild(m); F.open(m, rulesB); fold(m); };
  if (mapRules.length || St().promos?.length) world.appendChild(rulesB);
  /* round 19: a tap on any promo chip (a company's card, or the deck list in the Rules banner) shows that card */
  root.addEventListener('click', (e) => { const b = e.target.closest('.pxc16 [data-pk]'); if (!b) return; e.stopPropagation(); promoInfo(root, b.dataset.pk, b); });
  /* round 18 (q15, DEC-071): on a map with special rules the banner opens once by itself at the start of the game and folds at the first tap */
  /* user 2026-12-17: round 1 waits for the player: the banner opens and nobody bids until Begin (or any close) */
  let rulesGate = null; if (mapRules.length && St().round === 1 && phase === 'auction' && !C.rulesSeen) { C.rulesSeen = true;
    rulesGate = () => new Promise(res => { setTimeout(() => { if (!rulesB.isConnected) return res(); if (!stage.querySelector('.rules17p')) rulesB.click();
      const m = stage.querySelector('.rules17p'); if (!m) return res(); const go = h('button', 'btn go', 'Begin'); go.onclick = () => { rulesB.isConnected && stage.querySelector('.rules17p:not(.out15)') && rulesB.click(); };
      m.appendChild(go); const t = setInterval(() => { if (!alive || !m.isConnected || m.classList.contains('out15')) { clearInterval(t); res(); } }, 120); }, D.reduced ? 0 : 900); }); }
  let started15 = false;
  function drawOrder() { raceWarn(); const to = St().order.join(), ord = order(); if (swap15.busy) return;
    const moved = swap15.C === C && swap15.shown && swap15.to !== to && swap15.shown.length === ord.length && !D.reduced;
    if (!started15) { paintOrder(moved ? swap15.shown : ord); return; } /* pre-mounted or behind the gate: show, but do not record, until the screen is in view */
    if (moved) { const old = swap15.shown; Object.assign(swap15, { to, shown: ord }); swapOrder(old, ord); return; }
    Object.assign(swap15, { C, to, shown: ord }); paintOrder(ord); }
  /* each changed place folds to a line and opens as the company now in it (400 ms, 50 ms stagger) */
  async function swapOrder(old, ord) { swap15.busy = true; paintOrder(old); const lis = [...ob.children];
    await Promise.all(old.map((pid, i) => pid === ord[i] ? null : A(lis[i], [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], 200, { delay: i * 50, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).then(() => {
      const t = document.createElement('template'); t.innerHTML = liHTML(ord[i], i).trim(); const nl = t.content.firstElementChild; lis[i].replaceWith(nl);
      return A(nl, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 200, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none' }); })));
    swap15.busy = false; if (alive) drawOrder(); }
  const lrSeen = new Set();
  function liHTML(pid, i) { const V = view(); const a = hold ?? (phaseOf(St()) === phase ? E.actor(St()) : null); const done = V.done;
    const last = phase === 'build' && St().players.some(q => q.cities.length >= E.queries.rules(St()).end), shut = last && (St().fsm !== ST.BUILD || done.includes(pid) && pid !== E.actor(St()));
    const drop = shut && !lrSeen.has(pid) && lrSeen.add(pid); if (last && !stage.querySelector('.lr15p')) stage.appendChild(h('div', 'lr15p', 'Last round'));
    const lr = shut ? `<span class="lr15c${drop ? ' drop' : ''}" aria-hidden="true"><b class="num">${St().players[pid].cities.length}</b><i class="city-ic"></i></span>` : ''; const openPid = stage.querySelector('.rv-pop')?.dataset.pid; { const p = V.players[pid]; const fin = done.includes(pid) && pid !== a; const act = pid === a;
      const au = St().fsm === ST.BID ? St().auc : null; const out = !!au && !au.bidders.includes(pid); /* round 14: dropped out of this auction */
      return `<li class="${act ? 'act' : ''}${fin ? ' fin' : ''}${out ? ' out14' : ''}${pid === ME ? ' me' : ''}${shut ? ' lr15' : ''}" style="--c:${CO_BH[p.co].col};--k:${CO_BH[p.co].ink || '#FFFFFF'}">${lr}<i class="lt16" aria-hidden="true"></i><button class="pl" data-pid="${pid}" aria-expanded="${String(openPid) === String(pid)}" aria-label="${i + 1}. ${pid === ME ? 'You' : nameOf(p.co)}${fin ? ', finished' : ''}${out ? ', dropped out' : ''}">${pid === ME ? `<span class="pl-you">${act && St().n <= 4 ? 'Your turn' : 'You'}</span>` : ''}<span class="pl-k num">${i + 1}</span>${coMark(p.co, 42 - (St().n > 4 ? 8 : 0))}
        <span class="pl-t"><span class="pl-s"><b class="num pl-cash" data-roll="cash${pid}">${eur(p.money)}</b><b class="num" title="Cities" data-roll="cit${pid}">${liveC[pid] ?? p.cities.length}<i class="city-ic"></i></b><b class="num pl-cap" title="Can power" data-roll="cap${pid}">${Q.capacity(St().players[pid])}<i class="bolt" aria-hidden="true"></i></b></span>
        </span>
        ${fin ? '<span class="pl-f" aria-label="finished">✓</span>' : ''}</button></li>`; } }
  let lastAct = null; /* LS26: the light bar under the active company hands over: the old one goes out while the new one comes on */
  function paintOrder(list) { ob.dataset.n = list.length; /* DEC-073/079: five or six seats tighten the cards */ ob.innerHTML = list.map(liHTML).join('');
    { const now = ob.querySelector('li.act .pl')?.dataset.pid ?? null; if (now !== lastAct && started15) { const nb = ob.querySelector('li.act .lt16'); if (nb) A(nb, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 180, { easing: F.EZ.out });
        const ol = lastAct != null ? ob.querySelector(`.pl[data-pid="${lastAct}"]`)?.parentElement : null; if (ol && !ol.classList.contains('act')) { const g = h('i', 'lt16 gh16'); ol.appendChild(g); A(g, [{ transform: 'none' }, { transform: 'scaleX(0)' }], 180, { easing: F.EZ.in }).then(() => g.remove()); } }
      lastAct = now; }
    ob.appendChild(menuLi); const mk = stage.querySelector('.mkt9'); if (mk) mk.innerHTML = mktHTML(); ob.querySelectorAll('.pl').forEach(b => b.onclick = () => togglePlayer(+b.dataset.pid, b));
    const pop = stage.querySelector('.rv-pop'); if (pop) pop.innerHTML = coCard(+pop.dataset.pid); }
  function togglePlayer(pid, b) { const open = stage.querySelector('.rv-pop'); const was = open && +open.dataset.pid === pid; if (was) { open.classList.add('out14'); lid(open, false).then(() => open.remove()); } else open?.remove(); stage.querySelectorAll('.pl').forEach(x => x.setAttribute('aria-expanded', 'false')); W.setSpot(null);
    if (was) return; const p = view().players[pid]; const pop = h('div', 'rv-pop rv-pop6', coCard(pid)); pop.dataset.pid = pid; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', nameOf(p.co)); b.setAttribute('aria-expanded', 'true'); W.setSpot(p.co);
    pop.style.setProperty('--c', CO_BH[p.co].col); stage.appendChild(pop); const sr = stage.getBoundingClientRect(), sc = sr.width / stage.offsetWidth, br = b.getBoundingClientRect();
    const cx = (br.left - sr.left + br.width / 2) / sc; const pw = pop.offsetWidth; const left = Math.max(12, Math.min(stage.offsetWidth - pw - 12, cx - pw / 2));
    pop.style.left = left + 'px'; pop.style.top = ((br.bottom - sr.top) / sc + 12) + 'px'; pop.style.setProperty('--nx', (cx - left) + 'px'); lid(pop, true); fold(pop); }
  /* user 2026-12-09: banners never overlap; one that opens folds away every other it would cover, through its own toggle */
  const PANELS = [['.co-pop:not(.out14)', () => toggleMine()], ['.menu:not(.out15)', () => menuLi.querySelector('button').click()], ['.mkt9:not(.out15)', () => fuelB.click()], ['.rv-pop:not(.out14)', () => togglePlayer(+stage.querySelector('.rv-pop').dataset.pid)], ['.race16p:not(.out15)', () => raceB.click()], ['.rules17p:not(.out15)', () => rulesB.click()]];
  const lay = (e) => { let x = 0, y = 0; for (let n = e; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y, x + e.offsetWidth, y + e.offsetHeight]; }; /* where it will rest, not where its opening animation has it now */
  function fold(el) { const r = lay(el); for (const [sel, close] of PANELS) { const o = root.querySelector(sel); if (!o || o === el) continue; const q = lay(o); if (r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3]) close(); } }

  const T0 = {}, T = T0;
  const liveC = {}; /* round 14: city counts shown while builds are still being drawn */ const W = createBoard(cv, view(), { owners: St().owners, me: ME, preserve: !!o.preserve, names: () => prefs.names, net: () => prefs.grid, chroma: () => prefs.chroma }), R = W.R; window.gm2Board = W; /* the live board, for tests and the audit page */ const asp = () => world.clientWidth / Math.max(1, world.clientHeight);
  /* DEC-200 (V2): the table from where you read it. Power: a low architect's view, so weight and the lit cities read. Build keeps the standard oblique home: it frames the reachable cities itself, and a plan view there cropped the map */
  const homeFrame = () => phase === 'power' ? { ...W.frameAll(asp()), pitch: .6, yaw: -.35 } : W.frameAll(asp());
  let placed = false; const cam = attachCamera(R, cv, { home: () => homeFrame(), onMove: () => { if (!placed) place(); placed = false; }, lim: W.lim, /* onFrame has usually placed the labels already */ claim: (e) => W.claim(e) });
  cam.set(homeFrame(), true); R.resize(); W.onFrame = () => { placed = true; place(); };
  const reframe = () => { R.resize(); cam.set(homeFrame(), true); }; // the board sized while hidden (Resources) has no aspect to frame
  /* the board letters names, prices and link costs itself: the DOM names stay as the accessible city buttons, visually hidden; the DOM cost tags go */
  names.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; tags.hidden = true;
  regs.innerHTML = W.regionLabels.map((r, i) => r.on ? `<span class="reg" data-i="${i}">${r.name}</span>` : '').join('');
  /* city names on the ground beside each city (round 7). nameInfo adds a cost, a state, a click and a priority; place()
     keeps them apart and hides the ones that cannot fit. */
  let nameInfo = {};
  function drawNames() { W.setInfo(nameInfo); regs.classList.toggle('off15', Object.keys(nameInfo).length > 0); /* region names give way to city plates */ names.replaceChildren(); for (const c of DE.cities) { if (!W.inPlay(c.id) || (!nameInfo[c.id] && prefs.names !== 'all')) continue; const inf = nameInfo[c.id] || { cls: 'quiet' };
      const el = h(inf.click ? 'button' : 'span', `nm7 ${inf.cls || ''}`, `${inf.co ? coMark(inf.co, 20) : ''}${inf.bare ? '' : `<b>${c.name}</b>`}${inf.cost != null ? `<span class="num">${inf.cost}</span>` : ''}`); el.dataset.c = c.id; el._pri = inf.pri || 0;
      if (inf.co) el.style.setProperty('--c', CO_BH[inf.co].col);
      if (inf.click) { el.onclick = inf.click; el.setAttribute('aria-label', `${c.name}${inf.cost != null ? ', ' + inf.cost : ''}${inf.cls?.includes('no') ? ', over budget' : ''}`); } else el.setAttribute('aria-hidden', 'true');
      names.appendChild(el); el._w = el.offsetWidth; el._h = el.offsetHeight; }
    place(); }
  T0.drawNames = drawNames;
  const shake = () => A(world, [{ transform: 'translate(0,0)' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(4px,-2px)' }, { transform: 'translate(-2px,1px)' }, { transform: 'none' }], 280, { easing: 'linear' });
  W.onLand = () => { shake(); };
  Object.assign(T, { root, C, R, W, cam, phase, prefs });
  const rootLoc = (e) => { const rr = root.getBoundingClientRect(), sc = rr.width / root.offsetWidth; const r = e.getBoundingClientRect(); return [(r.left - rr.left) / sc, (r.top - rr.top) / sc, r.width / sc, r.height / sc]; };

  const setCommit = (ghost, go, onGhost, onGo, dis = {}) => { desk.classList.remove('rv16'); commit.classList.remove('rest'); commit.className = 'commit' + (ghost ? '' : ' one'); const was = commit._go15; commit._go15 = go;
    commit.innerHTML = `${ghost ? `<button class="btn ghost"${dis.ghost ? ' disabled' : ''}>${ghost}</button>` : ''}<button class="btn go"${dis.go ? ' disabled' : ''}><span class="lb15">${go}</span></button>`;
    if (was && was !== go && !dis.go && !D.reduced) A(commit.querySelector('.lb15'), [{ opacity: .3 }, { opacity: 1 }], 140); /* the price or verb on the key changed: it changes in place, nothing moves (user, 16 Dec) */
    if (ghost && onGhost) { if (dis.arm) F.arm(commit.querySelector('.ghost'), dis.arm, onGhost); else commit.querySelector('.ghost').onclick = onGhost; } if (onGo) commit.querySelector('.go').onclick = onGo; queueMicrotask(guide); fitKey(); requestAnimationFrame(fitKey); return commit; };
  /* round 19: a long city name (Clermont-Ferrand, Mönchengladbach) steps the key's type down until it fits; never cut off (user) */
  const fitKey = () => { const b = commit.querySelector('.go'), l = b?.querySelector('.lb15'); if (!l) return; l.style.fontSize = ''; const cs = getComputedStyle(b), room = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    let f = parseFloat(getComputedStyle(l).fontSize); const min = f * .6; l.style.whiteSpace = 'nowrap'; while (l.scrollWidth > room && f > min) { f -= 1; l.style.fontSize = f + 'px'; } };
  /* q39 ticker: what a rival just did is typed into its waiting bar, one character after another, like a teleprinter */
  let tickMsg = ''; const tick = (msg) => { tickMsg = msg; const t = commit.querySelector('.tk16'); if (!t) return; if (D.reduced) { t.textContent = msg; return; } t.textContent = ''; let i = 0; clearInterval(T._tk);
    T._tk = setInterval(() => { if (!t.isConnected || tickMsg !== msg) { clearInterval(T._tk); return; } t.textContent = msg.slice(0, ++i); if (i >= msg.length) clearInterval(T._tk); }, 22 / sp()); };
  /* round 18 (q35, DEC-084): guided first game. While it is your turn in your first game, a yellow tag with one sentence
     and an arrow stands over the next thing to tap. It follows every redraw; × turns the tips off for good. */
  const guideOn = () => { if (o.tutorial) return true; try { const g = localStorage.getItem('gm2-18-guide'); if (g === 'off') return false; if (g === 'on') return true; const s = JSON.parse(localStorage.getItem('gm2-14-stats') || '{}'); return !(s.played > 0 || s.shared?.length); } catch { return false; } };
  const GUIDE = {
    auction: () => C.ES.fsm === 'PHASE_2_BIDDING' ? ['.commit .go', 'Someone opened the bidding: raise to stay in, or drop out and keep your money.']
      : ['.commit .go', 'Pick a power plant from the top row, then open the bidding. Plants turn fuel into power for your cities.'],
    resources: () => desk.querySelector('.commit .go:disabled') ? ['.rf10:not([disabled])', E.X.india ? 'Buy fuel for your plants, one unit per turn. This key puts the cheapest unit you need in the cart.' : 'Buy fuel for your plants. This key fills them for one round, cheapest units first.'] : ['.commit .go', 'Pay for the fuel and end your turn.'],
    build: () => desk.querySelector('.op.foc') ? ['.commit .go', 'Build it. More connected cities mean more income, and the first to the target wins.'] : !desk.querySelector('.op:not(.no):not(.on)') ? ['.commit .ghost', 'No new city is within reach: pass and save for the next round.'] : ['.op:not(.no):not(.on)', 'Pick a city to connect: you pay the line to it and the city itself.'],
    power: () => /^Power (nothing|as many)/.test(commit.querySelector('.go')?.textContent || '') && desk.querySelector('.pw14-all') ? ['.pw14-all', 'Switch your plants on: they burn their fuel and power your cities.'] : ['.commit .go', 'Collect your income: every powered city pays.'],
  };
  const guide = () => { root.querySelector('.gd18')?.remove(); if (!alive || !started15 /* behind the poster nothing can be tapped yet (GM-15) */ || !guideOn() || E.actor(C.ES) !== ME || phaseOf(C.ES) !== phase || desk.classList.contains('sum13') || root.querySelector('.hs18')) return;
    const [sel, say] = GUIDE[phase]?.() || []; const t = sel && root.querySelector(sel); if (!t) return;
    const rr = root.getBoundingClientRect(), k = rr.width / w, b = t.getBoundingClientRect(); const x = (b.left - rr.left + b.width / 2) / k, top = (b.top - rr.top) / k, up = top < 170;
    const g = h('div', 'gd18' + (up ? ' up' : ''), `<p>${say}</p><button class="gd18-x" aria-label="Hide tips">×</button><i aria-hidden="true"></i>`);
    g.style.left = Math.max(12, Math.min(w - 372, x - 180)) + 'px'; g.style.setProperty('--ax', (x - Math.max(12, Math.min(w - 372, x - 180))) + 'px');
    const place = (u) => { g.classList.toggle('up', u); g.style.top = u ? (top + b.height / k + 14) + 'px' : ''; g.style.bottom = u ? '' : (hh - top + 14) + 'px'; };
    place(up); g.setAttribute('role', 'note'); root.appendChild(g);
    /* a tip never covers a control it is not about (23 Dec, gm-playthrough: it sat over a fuel token in a dense portfolio): try the other side, else say nothing */
    const covers = () => { const a = g.getBoundingClientRect(); return [...root.querySelectorAll('button,[role=button],a[href],input,select,[tabindex]:not([tabindex="-1"])')].some((e) => { if (g.contains(e) || e === t || t.contains(e) || e.disabled || e.closest('[aria-hidden=true]')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }); };
    if (covers()) { place(!up); if (covers()) { g.remove(); return; } }
    g.setAttribute('role', 'note'); g.querySelector('.gd18-x').onclick = () => { try { localStorage.setItem('gm2-18-guide', 'off'); } catch {} g.remove(); };
    if (!D.reduced && T._gd !== say) { A(g, [{ opacity: 0, transform: `translateY(${up ? 8 : -8}px)` }, { opacity: 1, transform: 'none' }], 220, { easing: 'cubic-bezier(.2,.8,.2,1)' });
      A(g.querySelector('i'), [{ translate: '0 0' }, { translate: `0 ${up ? -6 : 6}px` }, { translate: '0 0' }], 520, { delay: 220, iterations: 2, easing: 'ease-in-out' }); T._gd = say;
      clearTimeout(T._gdt); T._gdt = setTimeout(() => { if (T._gd === say) guide(); }, 900); /* the desk may still be rising: stand again on where the key came to rest */ } };
  const waiting = (pid) => { const co = St().players[pid].co; commit.className = 'commit one'; root.querySelector('.gd18')?.remove(); if (T._wpid !== pid) tickMsg = ''; T._wpid = pid;
    desk.classList.add('rv16'); desk.style.setProperty('--rv', CO_BH[co].col); /* LS09: in a rival's turn the desk's ground takes its colour; the figures stay */
    commit.innerHTML = `<div class="wait6" style="--c:${CO_BH[co].col}" role="status">${coMark(co, 44)}<span class="wt16"><b>${nameOf(co)}</b><span class="tk16" aria-live="polite">${tickMsg}</span></span><span class="turn15" aria-hidden="true"><svg class="t15-r" viewBox="0 0 40 40"><path d="M20 3A17 17 0 0 1 37 20M20 37A17 17 0 0 1 3 20"/></svg><svg class="t15-h" viewBox="0 0 40 40"><circle cx="20" cy="20" r="12"/><path d="M8 20A12 12 0 0 0 32 20Z"/></svg></span></div>`;
    if (St().phase === 'auction' && St().fsm === ST.BID && !T._skip) { const k = h('button', 'btn skip22', 'Skip'); k.type = 'button'; k.setAttribute('aria-label', 'Skip the rivals\' bidding'); k.style.cssText = 'margin-left:auto;padding:2px 10px;min-height:28px;font-size:12px'; k.onclick = () => { T._skip = true; k.remove(); T.step?.(); }; commit.querySelector('.wait6').appendChild(k); }
    /* turn: the half-disc turns 180° (700 ms) and holds (300 ms); the ring follows 120 ms later, a quarter the other way */
    if (D.reduced) return; const sp0 = sp(), sp1 = MECH, kf = (deg, lag) => [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: lag, easing: sp1 }, { transform: `rotate(${deg}deg)`, offset: lag + .35 }, { transform: `rotate(${deg}deg)`, offset: lag + .5, easing: sp1 }, { transform: `rotate(${2 * deg}deg)`, offset: lag + .85 }, { transform: `rotate(${2 * deg}deg)`, offset: 1 }];
    commit.querySelector('.t15-h')?.animate(kf(180, 0), { duration: 2000 / sp0, iterations: Infinity });
    commit.querySelector('.t15-r')?.animate(kf(-90, .06), { duration: 2000 / sp0, iterations: Infinity }); };
  const head = (title, sub) => `<div class="d-h"><h2>${title}</h2>${sub ? `<p class="d-p">${sub}</p>` : ''}</div>`;
  /* round 13: summaries. When a phase ends, the panel shows what everyone did (auction: every company's plants, the new
     one marked; fuel: who bought what; power: the whole round as a table). Before your fuel or build turn, a card shows
     what the companies before you did, and "Got it · My turn" opens your own choice. */
  const who = (pid) => pid === ME ? 'You' : nameOf(St().players[pid].co);
  const okIc = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>';
  const card = (title, sub, body, hint, done = true) => `<div class="sm13" role="status"><div class="sm13-h"><i class="sm13-ok${done ? '' : ' now'}">${done ? okIc : `<b class="num">${ph + 1}</b>`}</i><div><h2>${title}</h2>${sub ? `<span class="sm13-s">${sub}</span>` : ''}</div></div>${body}${hint ? `<p class="sm13-p">${hint}</p>` : ''}</div>`;
  const row = (pid, mid, end, extra = '') => `<li class="sm13-r${pid === ME ? ' me' : ''}" style="--c:${CO_BH[St().players[pid].co].col}">${coMark(St().players[pid].co, 28)}<b class="sm13-n">${who(pid)}</b><span class="sm13-x">${mid}</span><b class="num sm13-c">${end}</b>${extra}</li>`;
  const fuels = (got) => RES.filter(r => got?.[r]).map(r => `<span class="sm13-f">${fuel(r, 28)}<b class="num">${got[r]}</b></span>`).join('') || '<em>nothing</em>';
  const roundEv = () => C.log.filter(x => x.round === R0).flatMap(x => x.ev);
  const chip = (n, tag) => { const q = E.PLANTS[n], t = PLANT_BH[q.type]; const fl = q.type === 'hybrid' ? ['coal', 'oil'] : q.type === 'flux' ? RES : RES.includes(q.type) ? [q.type] : [];
    return `<span class="sm13-pl${tag ? ' new' : ''}" style="--bg:${t.bg};--k:${t.ink}">${tag ? `<em>${tag}</em>` : ''}<b class="num">${pn(n)}</b><span>${q.need ? `<b class="num">${q.need}</b>${fl.map(r => fuel(r, 14)).join('')}` : '<i>free</i>'}<i class="sm13-ar">→</i><b class="num">${q.cities}</b><i class="city-ic" aria-hidden="true"></i></span></span>`; };
  const SUM = {
    auction: () => { const won = {}; phEv.filter(e => e.type === 'PlantWon').forEach(e => { won[e.pid] = e; });
      const body = `<span class="lbl sm13-k">Every company’s plants</span><ul class="sm13-l sm13-au">${St().order.map(pid => { const P = St().players[pid], w = won[pid];
        return row(pid, `<span>${eur(P.money)} · ${P.cities.length} ${P.cities.length === 1 ? 'city' : 'cities'} · powers ${Q.capacity(P)}</span>`, w ? `<span class="sm13-bid">bought ${pn(w.plant)} for ${eur(w.price)}</span>` : '<span class="sm13-bid no">passed</span>',
          `<div class="sm13-pls">${P.plants.map(n => chip(n, w && w.plant === n ? 'New' : '')).join('')}</div>`); }).join('')}</ul>`;
      return card('Auction complete', '', body, 'Take a look, then tap Continue.'); },
    resources: () => { const got = {}; phEv.filter(e => e.type === 'ResourcesBought').forEach(e => { got[e.pid] = e; });
      const body = `<span class="lbl sm13-k">Who bought what</span><ul class="sm13-l">${St().seq.map(pid => row(pid, fuels(got[pid]?.got), got[pid]?.cost ? eur(got[pid].cost) : '—')).join('')}</ul>`;
      return card('Fuel complete', '', body, 'Take a look, then tap Continue.'); },
    power: (nx) => { const ev = roundEv(); const won = {}, fu = {}, bu = {}, pw = {};
      ev.forEach(e => { if (e.type === 'PlantWon') won[e.pid] = e; if (e.type === 'ResourcesBought') fu[e.pid] = e; if (e.type === 'CityConnected') { const b = (bu[e.pid] ||= { n: 0, cost: 0 }); b.n++; b.cost += e.cost; } if (e.type === 'IncomePaid') pw[e.pid] = e; });
      /* GM-130 (DEC-212): one card per player; the desk is only ~316px wide beside the map, so a six-column table truncated names and crowded the cash tile */
      const cell = (lbl, big, small = '', cls = '') => `<span class="sm13-td${cls}"><small>${lbl}</small><b class="num">${big}</b>${small ? `<em>${small}</em>` : ''}</span>`;
      const ids = St().players.map((_, i) => i).sort((a, b) => St().players[b].cities.length - St().players[a].cities.length || St().players[b].money - St().players[a].money);
      /* round 18 (q13, DEC-069): this round's income of every company as columns side by side, yours framed; the table follows */
      const incTop = Math.max(1, ...ids.map(pid => pw[pid]?.income ?? 0));
      const cols18 = `<div class="ic18" role="img" aria-label="Income this round: ${ids.map(pid => `${pid === ME ? 'You' : nameOf(St().players[pid].co)} €${pw[pid]?.income ?? 0}`).join(', ')}">${ids.map(pid => { const v = pw[pid]?.income ?? 0;
        return `<span class="ic18-c${pid === ME ? ' me' : ''}" style="--c:${CO_BH[St().players[pid].co].col};--k:${(v / incTop).toFixed(3)}"><b class="num">${eur(v)}</b><i></i>${coMark(St().players[pid].co, 22)}</span>`; }).join('')}</div>`;
      const body = `${cols18}<div class="sm13-t" role="table">${ids.map(pid => { const P = St().players[pid], f = fu[pid], units = f ? RES.reduce((a, r) => a + (f.got[r] || 0), 0) : 0, nc = P.cities.length;
        return `<div class="sm13-tr${pid === ME ? ' me' : ''}" role="row" style="--c:${CO_BH[P.co].col}"><span class="sm13-who">${coMark(P.co, 28)}<b>${who(pid)}</b></span><span class="sm13-cash"><b class="num">${eur(P.money)}</b><small>${nc} ${nc === 1 ? 'city' : 'cities'}</small></span><span class="sm13-kv">${won[pid]?.plant != null ? cell('Plant', pn(won[pid].plant), eur(won[pid].price)) : cell('Plant', '–', '', ' no')}${units ? cell('Fuel', units + '×', f.cost != null ? eur(f.cost) : '') : cell('Fuel', '–', '', ' no')}${bu[pid] ? cell('Build', '+' + bu[pid].n, bu[pid].cost ? eur(bu[pid].cost) : '') : cell('Build', '–', '', ' no')}${cell('Power', pw[pid]?.powered ?? 0, '+' + eur(pw[pid]?.income ?? 0), ' inc')}</span></div>`; }).join('')}</div>`;
      return card(`Round ${R0} complete`, nx === 'over' ? 'The last round is over' : '', body, `Take a look, then tap Continue.`); } };
  const BRIEF = {}; /* round 15: no 'before you' screen; the rival column already shows what each bought or built */
  const showCard = (html) => { desk.classList.add('sum13'); dec.innerHTML = html; const c = dec.querySelector('.sm13'); lid(c, true);
    c.querySelectorAll('.sm13-r, .sm13-tr').forEach((r, i) => A(r, [{ transform: 'translateX(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 300, { delay: 120 + i * 50 }));
    c.querySelectorAll('.ic18-c i').forEach((b, i) => A(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.04)', offset: .8 }, { transform: 'none' }], D.reduced ? 0 : 520, { delay: 160 + i * 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
  const brief = (html) => new Promise(res => { if (!desk.classList.contains('sum13')) showCard(html); commit.className = 'commit one'; commit.innerHTML = `<button class="btn go brief13">Got it · My turn ${arrow}</button>`;
    const b = commit.querySelector('.brief13'); const go = async () => { if (!T.brief) return; T.brief = null; await lid(dec.querySelector('.sm13'), false); desk.classList.remove('sum13'); res(); }; b.onclick = go; T.brief = go; setTimeout(() => b.focus({ preventScroll: true }), 40); });
  const flash = (msg) => { desk.querySelector('.flash6')?.remove(); const f = h('div', 'flash6', msg); f.setAttribute('role', 'alert'); desk.appendChild(f); eye(f, true); setTimeout(() => eye(f, false).then(() => f.remove()), 2200); };

  const PX = promoPanel({ root, C, me: () => ME, human: (a) => human(a), poster }); if (HELD) { if (HELD.C === C) { promoNotice(root, HELD.evs, C.ES); marketImpact(HELD.evs); } HELD = null; } /* DEC-057: extra auction and substation pick over the table */
  /* ---------- the turn loop: rivals act until it is your turn or the phase is over ---------- */
  let alive = true, busy = false, waitGo = false, hold = null; let render = () => {}; const pre = {}, post = {}; const phEv = []; let briefed = false; let gate = null; /* a pause a phase asks for before your turn */
  async function act(a) { const s0 = D.speed; if (a.pid !== ME && fast()) D.speed = 4; if (a.pid !== ME) T.undo = null;
    const px = /^(XRAISE|XDROP|SUBPICK)$/.test(a.type); /* promo actions skip the phase's own animations */
    const trig = endgameCheck(E, C.ES, a); /* asked before the move: does it end the game? */
    try { if (!px) await pre[phase]?.(a); if (!alive || !E.validate(C.ES, a).ok) return; const before = C.ES; const r = E.apply(C.ES, a); C.ES = r.state; if (a.pid === ME && T.split) { C.split[ME] = T.split; T.split = null; } C.log.push({ a, ev: r.events, round: before.round }); C.acts?.push(a); phEv.push(...r.events.map(e => ({ ...e, _pid: a.pid }))); if (!alive) return;
      if (phase === 'power' && phaseOf(C.ES) !== 'power' && r.events.some(e => /^Promo/.test(e.type))) HELD = { C, evs: r.events }; /* the refill that ends Power drew a card: show it when the next phase opens, not over "Power done" */
      else { promoNotice(root, r.events, C.ES); marketImpact(r.events); } /* GM-46, GM-123 */
      if (!px) { hold = phase === 'build' && a.pid !== ME ? a.pid : null; /* GM-127: the tracker stays on the rival until its build has played out */ try { await post[phase]?.(a, r.events, before); } finally { hold = null; } } if (!alive) return; drawOrder(); drawYou(); if (trig && !C.humans?.has(a.pid)) await endNotice(root, C, trig); }
    finally { D.speed = s0; } }
  /* "Bid up to": you name a maximum once and the game raises by 1 for you until it is passed. The auction rules do not change */
  let auto = null; /* { pid, plant, max } */
  const autoBar = () => { if (!auto || auto.pid !== ME) return; const stop = h('button', 'btn ghost auto-stop', 'Stop'); stop.onclick = () => { auto = null; stop.remove(); };
    if (E.actor(St()) === ME) { desk.querySelector('.gd18')?.remove(); commit.innerHTML = `<p class="auto-say" role="status">Bidding for you up to ${eur(auto.max)}</p>`; } else stop.setAttribute('aria-label', `Stop bidding up to ${auto.max} €`);
    commit.className = 'commit auto'; commit.appendChild(stop); };
  async function loop() { if (busy || !alive) return; busy = true;
    try { while (alive) { await eventHeld(root, PX.close); if (!alive) return; /* an event card is open: the table waits */ if (phaseOf(C.ES) !== phase) { await finish(); return; }
        const pid = E.actor(C.ES); drawOrder();
        if (auto) { const au = St().auc; if (St().fsm !== ST.BID || au.plant !== auto.plant) auto = null;
          else if (pid === auto.pid) { const a = { type: 'RAISE', pid, bid: au.bid + 1 };
            if (a.bid <= auto.max && E.validate(C.ES, a).ok) { if (auto.pid === ME) { render(); autoBar(); } await wait(fast() ? 150 : 650); if (!alive) return; if (auto) await act(a); continue; }
            flash(`Bidding passed your maximum of ${eur(auto.max)}`); auto = null; } }
        /* the next person takes over first: the pauses below belong to whoever plays now, and a pause left waiting blocks their turn */
        if (pid !== ME && C.humans?.has(pid)) { await handover(pid); if (!alive) return; ME = pid; drawYou(); drawOrder(); }
        if (pid === ME && !briefed) { briefed = true; const bf = BRIEF[phase]?.(); if (bf) { await brief(bf); if (!alive) return; } }
        if (pid === ME && gate) { const g = gate; gate = null; g().then(() => { if (alive) loop(); }); return; } /* the pause must not hold `busy`: anything that draws your shop meanwhile would have every key dropped (user, 16 Dec) */
        if (!PX.draw()) render(); autoBar(); if (pid === ME) { if (T._lastA !== ME && started15) F.blink2(commit.querySelector('.go:not(:disabled)')); T._lastA = ME; return; } T._lastA = pid; /* LS17: your turn: only the next action blinks, twice */
        const was = C.ES, thought = think(E, was, pid); /* the rival thinks in a worker while the pause and the turn's animation run */
        if (prefs.rivals === 'step') { if (!(await stepTap(pid))) return; } else { const dp = phase === 'auction' && T._drawP; T._drawP = null; await wait(fast() ? 120 : 1000); if (dp) { await dp; await wait(fast() || D.reduced ? 0 : 900); } /* the fresh market lands, then a beat: the rival's pick reads as a choice */ } await T._turn; const a = await thought; await eventHeld(root, PX.close); if (!alive) return; if (C.ES !== was) continue; /* a card that opened while the rival thought holds the move too */ try { await act(a); } catch (e) { console.error(e); if (alive && C.ES === was) { C.ES = E.apply(was, a).state; C.acts?.push(a); } } /* a rival's broken animation never costs the move */ if (alive && C.ES === was) throw new Error('rival move refused: ' + a.type); } } /* DEC-108: no rival buys while the desk is still turning */
    catch (e) { console.error(e); if (alive) o.onFail?.(); } finally { busy = false; } }
  /* round 18 (q41, DEC-086): hot-seat. A full-screen plate in the next person's colour asks to pass the iPad; their tap takes over the desk */
  const handover = (pid) => new Promise(res => { const co = St().players[pid].co, nm = nameOf(co);
    const g = h('div', 'hs18', `<div class="hs18-in"><span class="hs18-mk">${coMark(co, 120)}</span><span class="lbl">Pass the iPad</span><h2>${nm}</h2><p>Your turn: ${PHASES[ph].name.toLowerCase()}</p><button class="btn go hs18-go">I am ${nm} · go ${arrow}</button></div>`);
    g.style.setProperty('--c', CO_BH[co].col); g.style.setProperty('--k', CO_BH[co].ink || '#FFFFFF'); g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', `${nm}'s turn`); root.appendChild(g);
    A(g, [{ transform: 'translateX(-100%)' }, { transform: 'none' }], D.reduced ? 0 : 420, { easing: 'cubic-bezier(.7,0,.2,1)' });
    const b = g.querySelector('.hs18-go'); setTimeout(() => b.focus({ preventScroll: true }), 40);
    b.onclick = () => { A(g, [{ transform: 'none' }, { transform: 'translateX(100%)' }], D.reduced ? 0 : 360, { easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).then(() => g.remove()); res(); }; });
  /* round 10: "Step" rival turns: each rival move waits for the player's tap */
  function stepTap(pid) { return new Promise(res => { const p = C.ES.players[pid]; const b = h('button', 'step9', `<span class="lbl">Next move</span><b>${nameOf(p.co)}</b>${coMark(p.co, 30)}`);
    b.style.setProperty('--c', CO_BH[p.co].col); stage.appendChild(b); A(b, [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 220);
    const done = (v) => { b.remove(); T.step = null; res(v); }; b.onclick = () => done(alive); T.step = () => done(alive); setTimeout(() => b.focus({ preventScroll: true }), 30); }); }
  async function human(a, split = null) { if (!alive) return false; if (busy) { flash(root.querySelector('.pn19 .pn19-d:not([data-open])') ? 'Tap "Got it" on the card first.' : 'The others are still moving.'); /* an event card holds the table: say so */ F.refuse(F.lastKey() || commit.querySelector('.go')); return false; } /* a tap is answered, never dropped in silence */ const a0 = { ...a, pid: ME }; const v = E.validate(C.ES, a0); const key = F.lastKey();
    if (!v.ok) { flash(v.reason); F.refuse(key || commit.querySelector('.go')); return false; }
    { const k = key && root.contains(key) ? key : commit.querySelector('.go'); setTimeout(() => F.confirm(k, a.type), F.still() ? 0 : F.MS.press); } busy = true; T.split = split; /* where your fuel lies after this move */ /* LS02: press first, then the light */ commit.querySelectorAll('button').forEach(b => b.disabled = true);
    const snap = { ES: C.ES, n: C.log.length, m: C.acts?.length, split: structuredClone(C.split) }; /* DEC-077: your last move can be taken back until a rival has moved after it */
    try { await act(a0); T.undo = snap; } catch (e) { console.error(e); } finally { busy = false; } loop(); return true; }
  /* round 9: when a phase ends the screen stays: a bar says it is done and Continue goes on to the next phase's poster
     (which then plays by itself). With "Next phase: automatic" it continues after a moment. */
  const R0 = C.ES.round; const DONE = { auction: 'Every company has its plants', resources: 'Everyone has bought fuel', build: 'Everyone has built', power: 'Everyone is paid' };
  async function finish() { alive = false; drawOrder(); await wait(phase === 'power' ? 700 : phase === 'resources' ? 900 : 350); const nx = phaseOf(C.ES);
    /* user, 30 Nov: "Fuel complete" told nothing the rival column had not shown already, so Resources goes straight on to Build */
    if (phase === 'resources' && nx === 'build' && !gate && !T.undo) { o.onDone?.(nx); return; } /* DEC-077: unless your purchase can still be taken back */ /* rivals bought after you: their takes stay up until you Continue */
    const nextName = nx === 'over' ? 'the final count' : C.ES.round !== R0 ? `round ${C.ES.round}` : PHASES.find(p => p.id === nx)?.name;
    /* LS27: the key moves first; then the plate beside it names the next step in its own frame; then the table changes */
    let gone = false, tm = null; const go = () => { if (gone) return; gone = true; waitGo = false; clearTimeout(tm); const st = commit.querySelector('.endph');
      if (st && !D.reduced) { st.innerHTML = `<span class="lbl">Next</span><b>${nx === 'over' ? 'Final count' : nextName[0].toUpperCase() + nextName.slice(1)}</b>`; F.relabel(st); setTimeout(() => o.onDone?.(nx), 200); } else o.onDone?.(nx); };
    const sum = gate ? null : SUM[phase]?.(nx); if (sum) showCard(sum);
    /* user, 15 Dec: four rows on a full-width desk is too empty; in Resources the summary becomes a side panel and the map slides in beside it */
    if (sum && phase === 'resources') { root.classList.add('fsum', 'map15'); root.style.setProperty('--desk', '580px'); setTimeout(reframe, D.reduced ? 0 : 520); }
    /* Continue shows first and the next screen is built after it has painted: built first, your old key stood greyed out for
       seconds on the iPad and read as "I can't confirm" (user, 16 Dec). A tap during the build is handled when it ends */
    setTimeout(() => { if (gone) return; if (root.classList.contains('fsum')) reframe(); /* building ahead freezes this board: frame it first, at its final size */ o.onReady?.(); }, root.classList.contains('fsum') && !D.reduced ? 1200 : D.reduced ? 50 : 600);
    waitGo = true; /* from here the move is applied and the state is final: the screen only waits for your tap, so a rebuild may go ahead */
    commit.className = 'commit endc'; commit.innerHTML = `<div class="endph" role="status"><span class="lbl">${PHASES[ph].name} done</span><b>${DONE[phase]}</b></div><button class="btn go endph-go" aria-label="Continue to ${nextName}">${prefs.auto ? '<i class="g-tm"></i>' : ''}<span>${nx === 'over' ? 'Final count' : nextName[0].toUpperCase() + nextName.slice(1)}</span>${arrow}</button>`;
    A(commit, [{ transform: 'translateY(16px)', opacity: .35 }, { transform: 'none', opacity: 1 }], 240);
    /* round 18 (q23, DEC-077): when your move ended the phase, no rival has moved since: it can still be taken back */
    if (T.undo && !o.preserve) { const u = h('button', 'un18', '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3 1 7l4 4M1 7h9a5 5 0 0 1 0 10H7" fill="none" stroke="currentColor" stroke-width="2"/></svg>Undo my move'); commit.querySelector('.endph').appendChild(u);
      u.onclick = () => { if (gone || !T.undo) return; gone = true; clearTimeout(tm); C.ES = T.undo.ES; C.split = T.undo.split; C.log.length = T.undo.n; if (C.acts) C.acts.length = T.undo.m; T.undo = null; o.onUndo?.(); }; }
    const b = commit.querySelector('.endph-go'); b.onclick = go; setTimeout(() => b.focus({ preventScroll: true }), 40); setTimeout(() => F.blink2(b), 420);
    b.querySelector('.g-tm')?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 2200, easing: 'linear', fill: 'both' });
    tm = prefs.auto ? setTimeout(go, 2200) : null; T.endGo = go; }
  T.endWith = (evs) => { phEv.push(...evs); return finish(); }; /* layout checks: the phase's closing summary from a recorded round */
  T.human = human; T.settling = () => (busy || !alive) && !waitGo; /* a move or a phase hand-over is still running (a rival abandoned mid-turn leaves nobody to move, so the whole loop is waited for, up to 12 s, under the "Restoring the board" notice): game.js waits with a rebuild after a lost 3D context (GM-144) */

  /* ================= AUCTION ================= */
  if (phase === 'auction') {
    let dropSel = null; let sel = null, bid = 0, lastSel = null, lastMin = 0, rivalSel = null, prevCur = null, openAt = -1e9;
    const cols = (cur) => `repeat(${Math.max(1, cur.length)}, minmax(0, 1fr))`; /* one row, every card the same width, never cut off (Benelux: five; a second row squashed the cards and pushed the bid banner out, audit 22 Dec) */
    /* round 9: the bid sits dead centre of a dark banner; plant and leader on the left, the keys on the right */
    const bidPanel = (au, mine, min) => { const t = PLANT_BH[E.PLANTS[sel].type]; const hi = au ? St().players[au.high].co : null; const lead = !!au && au.high === ME;
      /* round 18 (q10, DEC-066): three full-height keys instead of the rocker: −1, +1 and +5 (yellow); each tap is one clear step */
      const rocker = mine ? `<span class="pm18" role="group" aria-label="Change your bid"><button class="b-st" data-d="-1" aria-label="Lower bid by 1">−1</button><button class="b-st" data-d="1" aria-label="Raise bid by 1">+1</button><button class="b-st p5" data-d="5" aria-label="Raise bid by 5">+5</button></span>` : '';
      const v = mine ? bid : au ? au.bid : min, money = St().players[ME].money;
      return `<div class="bid9${au ? ' live' : ''}${lead ? ' lead' : ''}"><div class="b9-l"><span class="b6-pl num" style="--bg:${t.bg};--k:${t.ink}">${pn(sel)}</span>
        <span class="b9-who">${au ? `${coMark(hi, 30)}<span><span class="lbl">${lead ? 'You lead' : 'Leads'}</span><b class="num" data-roll="au">${eur(au.bid)}</b></span>` : `<span><span class="lbl">Opens at</span><b class="num">${eur(min)}</b></span>`}</span></div>
        <div class="bid-win b14-w${mine ? ' mine' : ''}"><span class="b14-v"><span class="lbl">${mine ? (au ? 'Your raise' : 'Your bid') : 'Bid'}</span><b class="num bid-v" aria-live="polite"><span data-roll="bid">${eur(v)}</span></b>${barHTML(v, money)}</span>${rocker}</div></div>`; };
    /* LS16 + LS10: under the figure a bar fills with the bid on the same curve as the number; past your cash it turns red at once, and the cash line stays in view */
    const barTop = (v, m) => Math.max(m, v) * 1.12 || 1;
    const barHTML = (v, m) => `<span class="bb16${v > m ? ' over' : ''}" aria-hidden="true"><i style="transform:scaleX(${Math.min(1, v / barTop(v, m)).toFixed(3)})"></i><u style="left:${(m / barTop(v, m) * 100).toFixed(1)}%"></u></span>`;
    const setBar = (v0, v) => { const b = dec.querySelector('.bb16'); if (!b) return; const m = St().players[ME].money, t = barTop(v, m), i = b.firstElementChild;
      b.classList.toggle('over', v > m); b.lastElementChild.style.left = (m / t * 100).toFixed(1) + '%'; A(i, [{ transform: `scaleX(${Math.min(1, v0 / t)})` }, { transform: `scaleX(${Math.min(1, v / t)})` }], 240, { easing: MECH }); };
    const goLabel = (au) => { const g = commit.querySelector('.go'); if (g) { g.innerHTML = `${au ? 'Raise to' : 'Open at'} ${eur(bid)}`; g.disabled = bid > St().players[ME].money; } };
    /* the second way to spend the figure in the window: not all at once, but step by step */
    function upTo(au, min) { let b = commit.querySelector('.upto'); const go = commit.querySelector('.go'); const on = !!go && bid > min && bid <= St().players[ME].money;
      commit.classList.toggle('three', on); if (!on) { b?.remove(); return; }
      if (!b) { b = h('button', 'btn ghost upto'); commit.insertBefore(b, go); A(b, [{ transform: 'translateY(115%)' }, { transform: 'none' }], 220, { easing: F.EZ.out, fill: 'backwards' }); }
      b.innerHTML = `Up to ${eur(bid)}`; b.setAttribute('aria-label', `Bid up to ${bid} €, one euro at a time`); const max = bid;
      b.onclick = () => { auto = { pid: ME, plant: au ? au.plant : sel, max }; human(au ? { type: 'RAISE', bid: min } : { type: 'OPEN', plant: sel, bid: min }); };
      fitKey(); }
    function setBid(v, dir, au, min) { const nb = Math.max(min, Math.min(St().players[ME].money, v)); const vv = dec.querySelector('.bid-v');
      if (nb === bid) { A(vv, [{ transform: 'translateX(0)' }, { transform: `translateX(${dir > 0 ? 6 : -6}px)` }, { transform: 'none' }], 200); return; }
      setBar(bid, nb); bid = nb; goLabel(au); upTo(au, min); vv.firstElementChild.innerHTML = eur(bid); }
    const wonBy = (pid) => phEv.filter(e => e.type === 'PlantWon' && e.pid === pid).at(-1)?.plant; /* the plant just bought: the one that moves in */
    const dscHTML = (pid, sel) => `<div class="dsc" style="grid-template-columns:repeat(${Math.max(4, St().players[pid].plants.length)}, minmax(0, 1fr))">${St().players[pid].plants.map(n => `<button class="dsc-b${n === sel ? ' on14' : ''}${n === wonBy(pid) ? ' new14' : ''}" data-n="${n}" aria-pressed="${n === sel}" aria-label="Give up plant ${n}"${pid === ME && n !== St().auc?.newPlant && !E.PLANTS[n].mine ? '' : ' disabled'}>${poster(E, n, { slots: false })}${n === wonBy(pid) ? '<span class="nw14">New</span>' : ''}${n === sel ? '<span class="dsc14">Give up</span>' : ''}</button>`).join('')}</div>`;
    /* giving up a plant, in three beats: the one that goes is stamped and lifts, then drops off the desk; the new plant
       travels across into the place it leaves, and the row closes up behind it (FLIP, so every card moves from where it was) */
    async function outIn(pid, n) { const row = dec.querySelector('.dsc'); const out = row?.querySelector(`.dsc-b[data-n="${n}"]`); if (!out || D.reduced) return;
      if (!out.querySelector('.dsc14')) { out.classList.add('on14'); out.insertAdjacentHTML('beforeend', '<span class="dsc14">Give up</span>'); }
      await A(out, [{ transform: 'none' }, { transform: 'translateY(4px) scale(.97)', offset: .3 }, { transform: 'translateY(-14px) rotate(-1.5deg)' }], 340, { easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
      await A(out, [{ transform: 'translateY(-14px) rotate(-1.5deg)', opacity: 1 }, { transform: 'translateY(140%) rotate(-9deg)', opacity: 0 }], 460, { easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
      const cards = [...row.children].filter(c => c !== out), r0 = new Map(cards.map(c => [c, c.getBoundingClientRect()])); const nw = row.querySelector('.new14');
      if (nw && nw !== out) { out.replaceWith(nw); nw.style.zIndex = 3; } else out.remove(); /* the newcomer travels above the cards it passes */
      await Promise.all(cards.map(c => { const a = r0.get(c), b = c.getBoundingClientRect(), dx = a.left - b.left; if (Math.abs(dx) < 1) return null; const lead = c === nw;
        return A(c, lead ? [{ transform: `translate(${dx}px, 0)` }, { transform: `translate(${dx * .5}px, -18px)`, offset: .5 }, { transform: 'none' }] : [{ transform: `translate(${dx}px, 0)` }, { transform: 'none' }], lead ? 620 : 420, { easing: 'cubic-bezier(.4,0,.2,1)', delay: lead ? 0 : 160 }); }));
      if (nw && nw !== out) await A(nw, [{ boxShadow: `0 0 0 0 ${PAL.yellow}` }, { boxShadow: `0 0 0 6px ${PAL.yellow}` }, { boxShadow: `0 0 0 0 ${PAL.yellow}` }], 360); if (nw) nw.style.zIndex = ''; await wait(250); }
    /* the rule as in the box game: fuel on the plant you give up moves onto your other plants if they have room; only the
       overflow goes back. The engine keeps one pool per player and drops the overflow (clampPool), so this mirrors that loop */
    const carry = (P, n) => { const p = { ...P, plants: P.plants.filter(x => x !== n) }, q = { ...P.pool }, lost = {}; let g = 0;
      while (!Q.canHold(p, q) && g++ < 300) { const c = Q.caps(p), r = RES.filter(r => q[r] > 0).sort((a, b) => (q[b] - c[b]) - (q[a] - c[a]))[0]; if (!r) break; q[r]--; lost[r] = (lost[r] || 0) + 1; }
      return { q, lost }; };
    const fuelList = (o) => RES.filter(r => o[r] > 0).map(r => `<b class="num">${o[r]}</b>${fuel(r, 18)}`).join(' ');
    const carryHTML = (P, n) => { if (n == null || !RES.some(r => P.pool[r] > 0)) return ''; const { q, lost } = carry(P, n), mv = fuelList(q), ls = fuelList(lost);
      return `<p class="dsc-f">${mv ? `<span>Moves to your other plants: ${mv}</span>` : ''}${ls ? `<span class="ls">No room, goes back: ${ls}</span>` : ''}</p>`; };
    function drawDiscard(mine) { const s = St(); const pid = E.actor(s);
      if (!mine) { dec.innerHTML = `${head(`${nameOf(s.players[pid].co)} keeps three`, 'One plant has to go.')}${dscHTML(pid, null)}`; waiting(pid); return; }
      /* round 14: tap the plant to give up, then confirm (nothing is thrown away on the first tap) */
      dec.innerHTML = `${head(s.n === 2 ? 'Keep four plants' : 'Keep three plants', 'Tap the plant you give up, then confirm. Its fuel moves to your other plants if they have room.')}${dscHTML(ME, dropSel)}${carryHTML(s.players[ME], dropSel)}`;
      dec.querySelectorAll('.dsc-b').forEach(b => b.onclick = () => { dropSel = +b.dataset.n === dropSel ? null : +b.dataset.n; drawDiscard(true); });
      setCommit(null, dropSel != null ? `Confirm · give up plant ${pn(dropSel)}` : 'Choose a plant to give up', null, () => { const n = dropSel; dropSel = null; human({ type: 'DISCARD', plant: n }); }, { go: dropSel == null }); }
    /* round 19 (DEC-097): the deck lies face down at the end of the future row and says how many plants are left. A new plant is
       visibly drawn: the top card lifts off the pile, travels to its gap and turns over on arrival (edge-on, then face up with a
       short settle). The next move waits until it lies, so a rival's quick pick never cuts the draw off. */
    const deckPile = (s) => { const n = s.deck.filter(x => x !== 99).length; return `<div class="mk-dk" role="img" aria-label="Deck: ${n} plants left"><span class="mk-dk-s" aria-hidden="true"><i></i><i></i><i></i></span><b class="num">${n}</b><small>Deck</small></div>`; };
    const drawFromDeck = (els) => { const d = dec.querySelector('.mk-dk-s i:last-child'); if (!d || D.reduced) return Promise.resolve();
      const dr = rootLoc(d); return Promise.all(els.map(async (e, i) => { const tr = rootLoc(e); e.style.visibility = 'hidden';
        const bk = h('div', 'mk-bk'); Object.assign(bk.style, { left: dr[0] + 'px', top: dr[1] + 'px', width: dr[2] + 'px', height: dr[3] + 'px' }); root.appendChild(bk);
        const dx = tr[0] + tr[2] / 2 - dr[0] - dr[2] / 2, dy = tr[1] + tr[3] / 2 - dr[1] - dr[3] / 2, sy = tr[3] / dr[3];
        /* GM-22: lift, travel and turn are one move. The back closes as it arrives, the face opens at the same speed, and cards drawn
           together follow 32 ms apart, so the whole draw is over in under 450 ms. Transforms only */
        await A(bk, [{ transform: 'none' }, { transform: 'translateY(-12px) rotate(-3deg)', offset: .3 }, { transform: `translate(${dx}px, ${dy}px) scale(0, ${sy})` }], fast() ? 150 : 230, { delay: 520 + i * 32, easing: 'cubic-bezier(.4,0,1,1)', fill: 'backwards' });
        bk.remove(); e.style.visibility = '';
        await A(e, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.03)', offset: .7 }, { transform: 'none' }], fast() ? 100 : 150, { easing: 'cubic-bezier(0,0,.2,1)' }); })); };
    /* DEC-168: bids go round the seats, not the order track, so a live auction shows the seats. DEC-217 (Bidding Order Studio, C): the compass disc.
       Seats are dealt once at game start (s.seats) and never change; they sit on a round table, clockwise, viewer at the bottom. A yellow needle
       swings clockwise to the one to bid; dropped seats are greyed and struck; the opener carries a flag. Same markup for the button and the panel. */
    const boDeg = {}; /* last needle angle per place, so the needle swings from where it was and always clockwise */
    const compass = (s, au, size, mk, full) => { const n = s.seats.length, me = Math.max(0, s.seats.indexOf(ME)), r = full ? size / 2 - 40 : size / 2 - 11, c = size / 2, cur = au.bidders[au.turn], ki = s.seats.indexOf(cur);
      const seats = s.seats.map((id, k) => { const p = s.players[id], ang = Math.PI + (k - me) * 2 * Math.PI / n, now = id === cur, out = !au.bidders.includes(id), nm = id === ME ? 'You' : nameOf(p.co), tag = id === au.chooser ? 'Opened' : now ? 'To bid' : out ? (p.done ? 'Has a plant' : 'Out') : 'In';
        return `<i class="cps${now ? ' now' : ''}${out ? ' out' : ''}${id === au.chooser ? ' opener' : ''}" style="left:${(c + r * Math.sin(ang)).toFixed(1)}px;top:${(c - r * Math.cos(ang)).toFixed(1)}px" aria-label="${nm}, ${tag.toLowerCase()}"${now ? ' aria-current="step"' : ''}>${coMark(p.co, mk)}${full ? `<b>${nm}</b><small>${tag}</small>` : ''}</i>`; }).join('');
      const target = (Math.PI + (ki - me) * 2 * Math.PI / n) * 180 / Math.PI, key = full ? 'pop' : 'btn', prev = boDeg[key] ?? target, deg = prev + ((target - prev) % 360 + 360) % 360; boDeg[key] = deg;
      const arc = full ? `<svg class="cp-a" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="2" stroke-dasharray="2 7"/><path d="M-8 -8 L5 0 L-8 8 Z" fill="currentColor" transform="translate(${(c + r * Math.sin(Math.PI + Math.PI / n)).toFixed(1)} ${(c - r * Math.cos(Math.PI + Math.PI / n)).toFixed(1)}) rotate(${(180 + 180 / n).toFixed(1)})"/></svg>` : '';
      return `<span class="cp${full ? ' cp-l' : ''}" style="width:${size}px;height:${size}px">${arc}${seats}<span class="cp-n" data-from="${prev}" data-to="${deg}"></span></span>`; };
    const cpSwing = root => root.querySelectorAll('.cp-n').forEach(el => { el.style.transform = `rotate(${el.dataset.from}deg)`; void el.offsetWidth; el.style.transform = `rotate(${el.dataset.to}deg)`; });
    /* GM-120: tap the bidding order to see who sits where: the table, as seen from your seat. DEC-217: it folds down from an ink hinge bar */
    const seatPop = (s, au) => `<div class="bo-pop" hidden role="region" aria-label="Seating around the table"><h3>Bidding order</h3><p>Bids go clockwise from whoever opened the auction. Seats stay the same all game.</p>${compass(s, au, 262, s.seats.length > 4 ? 36 : 44, true)}</div>`;
    /* DEC-215: the bidding order is a small round button on the map, left of Market, so the auction column keeps its layout. Tap it for the seating. */
    const boB = h('button', 'fuel9 bo bo22', ''); boB.hidden = true; boB.title = 'Bidding order'; boB.setAttribute('aria-label', 'Bidding order: tap for the seating'); boB.setAttribute('aria-expanded', 'false'); world.appendChild(boB); let boP = null;
    const boShut = () => { const q = boP; boP = null; boB.setAttribute('aria-expanded', 'false'); if (!q) return; q.classList.add('bo-x'); setTimeout(() => q.remove(), 200); };
    const boOpen = (s, au) => { world.insertAdjacentHTML('beforeend', seatPop(s, au)); boP = world.lastElementChild; boP.hidden = false; boB.setAttribute('aria-expanded', 'true'); cpSwing(boP); };
    let boWas = false;
    const drawBO = (s, au) => { world.classList.toggle('bo22on', !!au); boB.hidden = !au; if (!au) { boWas = false; boShut(); return; } boB.innerHTML = '<span class="cp-rim"></span>' + compass(s, au, 54, s.seats.length > 4 ? 8 : 10, false); cpSwing(boB); if (!boWas) { boWas = true; if (!boP) boOpen(s, au); } else if (boP) { boP.remove(); boP = null; boOpen(s, au); boP.classList.add('bo-still'); } };
    boB.onclick = () => { if (boP) boShut(); else if (St().auc) boOpen(St(), St().auc); };
    render = () => { const s = St(), V = view(), a = E.actor(s), mine = a === ME; const money = s.players[ME].money;
      if (s.fsm === ST.DISCARD) { drawBO(s, null); drawDiscard(mine); return; }
      const cur = V.plantMarket.current, fut = V.plantMarket.future; const au = s.fsm === ST.BID ? s.auc : null;
      if (au) sel = au.plant; else if (mine) { if (!cur.includes(sel)) sel = cur.find(n => Q.minBid(s, n) <= money && Q.canOwn(s, s.players[ME], n)) ?? cur[0]; } else sel = rivalSel;
      const min = sel == null ? 0 : au ? au.bid + 1 : Q.minBid(s, sel);
      if (sel !== lastSel || min !== lastMin) { bid = min; lastSel = sel; lastMin = min; } bid = Math.max(min, Math.min(bid, money));
      const title = au ? `Plant ${pn(au.plant)} at auction` : mine ? 'Choose a plant' : `${nameOf(s.players[a].co)} chooses`;
      const old = {}; dec.querySelectorAll('.mk[data-n], .mk-fr > .po[data-n]').forEach(e => { old[e.dataset.n] = e.getBoundingClientRect(); });
      drawBO(s, au);
      dec.innerHTML = `${head(title)}
        <div class="mk-now" role="listbox" aria-label="On sale now" style="grid-template-columns:${cols(cur)}">${cur.map(n => { const off = (!mine || au) && n !== sel; const mb = Q.minBid(s, n); const disc = mb < n; return `<button class="mk${n === sel ? ' sel' : ''}${off ? ' off' : ''}${disc ? ' disc' : ''}" role="option" aria-selected="${n === sel}" data-n="${n}"${off ? ' aria-disabled="true"' : ''}${disc ? ` aria-label="Plant ${n}, discount: opens at ${mb}"` : ''}>${poster(E, n, { slots: false })}${disc ? `<span class="disc7"><b>Discount</b><span>opens at <b class="num">${eur(mb)}</b></span></span>` : ''}</button>`; }).join('')}</div>
        ${fut.length ? `<div class="mk-fut"><div class="mk-l"><b>Future</b><span>Moves up when a plant is sold.</span></div><div class="mk-fr">${fut.map(n => poster(E, n, { size: 'xs', slots: false })).join('')}</div>${deckPile(s)}</div>` : ''}
        ${sel != null ? bidPanel(au, mine, min) : '<div class="bid9 idle" aria-hidden="true"><span class="b6-wait">No plant chosen yet</span></div>'}`;
      /* round 9: when the market changes every card travels from where it was: the future plant moves up into the market,
         the others close the gap, the new card from the deck slides into the future row from the right */
      const key = [...cur, '|', ...fut].join(), draws = []; if (prevCur && prevCur !== key) { const sc = root.getBoundingClientRect().width / root.offsetWidth;
        dec.querySelectorAll('.mk[data-n], .mk-fr > .po[data-n]').forEach((e, i) => { const o0 = old[e.dataset.n], r1 = e.getBoundingClientRect();
          if (o0) { if (Math.abs(o0.left - r1.left) + Math.abs(o0.top - r1.top) + Math.abs(o0.width - r1.width) < 2) return; A(e, [{ transformOrigin: '0 0', transform: `translate(${(o0.left - r1.left) / sc}px, ${(o0.top - r1.top) / sc}px) scale(${o0.width / r1.width}, ${o0.height / r1.height})` }, { transformOrigin: '0 0', transform: 'none' }], 760, { delay: 120 }); }
          /* round 18 (q11, DEC-067, P-M22): the card from the deck drops into its gap from above, hits with a short squash and settles;
             its shadow falls far and faint while it is in the air and snaps hard and close at the contact, then eases to its resting line */
          else if (dec.querySelector('.mk-dk')) draws.push(e); /* round 19 (DEC-097): drawn off the visible deck, below */
          else { const rest = getComputedStyle(e).boxShadow, rs = rest === 'none' ? '0 0 0 0 rgba(0,0,0,0) inset' : rest, sh = (x, y, a) => `${x}px ${y}px 0 rgba(22,22,22,${a}), ${rs}`;
            A(e, [{ transform: 'translateY(-70%) rotate(-2deg)', opacity: 0, boxShadow: sh(14, 22, 0), offset: 0 }, { transform: 'translateY(-70%) rotate(-2deg)', opacity: 1, boxShadow: sh(14, 22, .16), offset: .08, easing: 'cubic-bezier(.55,0,1,.45)' },
              { transform: 'translateY(2px) scale(1.03, .95)', boxShadow: sh(3, 3, .6), offset: .55, easing: 'cubic-bezier(.2,.8,.2,1)' }, { transform: 'translateY(-3px) scale(.99, 1.01)', boxShadow: sh(2, 2, .4), offset: .75 }, { transform: 'none', opacity: 1, boxShadow: sh(0, 0, 0) }], 620, { delay: 760, fill: 'backwards' }); } }); }
      if (draws.length) T._drawP = drawFromDeck(draws);
      /* round 12: the market opens — the cards rise and turn up one after another, the future row slides in after them */
      /* round 13 (q23): "the opening is not noticeable". A red stamp says the market is open, then the cards are dealt off one pile */
      /* re-renders (a rival's first pick comes at once) replace the cards, so the deal is timed from openAt and resumes where it was */
      if (!prevCur) openAt = performance.now(); /* the 'Market open' stamp was removed on request; the deal starts at once */
      const el = (performance.now() - openAt) * sp();
      if (el < 3000 && !D.reduced) { const ks = [...dec.querySelectorAll('.mk[data-n]')], f0 = ks[0];
        /* q21 pop in: each card lands and sets itself, a small settle on its place, current market first, then the future row;
           one wave across both rows, 140 ms apart (user, 22 Dec: it dealt too fast at 32 ms) */
        ks.forEach((e, i) => A(e, [{ transform: `translate(${f0.offsetLeft - e.offsetLeft}px, 26px) rotate(${-6 + i * 2}deg) scale(.86)`, opacity: 0, offset: 0 }, { transform: `translate(${f0.offsetLeft - e.offsetLeft}px, 0) rotate(-3deg) scale(.92)`, opacity: 1, offset: .3 }, { transform: 'translateY(-8px)', opacity: 1, offset: .76 }, { transform: 'translateY(2px) scale(1.01, .985)', opacity: 1, offset: .9 }, { transform: 'none', opacity: 1 }], 460, { delay: 500 + i * 140 - el, fill: 'backwards' }));
        dec.querySelectorAll('.mk-fr > .po').forEach((e, i) => A(e, [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 460, { delay: 500 + (ks.length + i) * 140 - el, fill: 'backwards' }));
        const bp = dec.querySelector('.bid9'); bp && A(bp, [{ transform: 'scaleX(0)', transformOrigin: '0 50%' }, { transform: 'none', transformOrigin: '0 50%' }], 420, { delay: 500 + (ks.length + 4) * 140 - el, fill: 'backwards' }); }
      prevCur = key;
      { const bp = dec.querySelector('.bid9.live'), ap = St().auc?.plant; if (bp && ap != null && ap !== T._cas && !D.reduced) { T._cas = ap; cascade(bp); } else if (!St().auc) T._cas = null; }
      if (mine && !au) dec.querySelectorAll('.mk').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (n === sel) return; sel = n; render(); });
      dec.querySelectorAll('.pm18 .b-st').forEach(b => { const d = b.dataset.d; b.onclick = () => setBid(bid + +d, +d, au, min); });
      if (!mine) { waiting(a); return; }
      if (au) setCommit('Drop out', `Raise to ${eur(bid)}`, () => human({ type: 'DROP' }), () => human({ type: 'RAISE', bid }), { go: min > money, arm: 'Tap again' });
      else setCommit('Pass', `Open at ${eur(bid)}`, () => human({ type: 'PASS' }), () => human({ type: 'OPEN', plant: sel, bid }), { ghost: Q.mustBuyR1(s, ME), go: sel == null || min > money || !Q.canOwn(s, s.players[ME], sel), arm: 'Tap again' });
      upTo(au, min);
      if (mine && !au && sel != null && sel !== T._grow) { const ch = dec.querySelector('.bid9 .b6-pl'), cd = dec.querySelector('.mk.sel'); if (T._grow !== undefined) F.grow(ch, cd); } /* P-M16: the chosen card's number grows into the bid panel (not on the first draw: the deal plays then) */
      T._grow = mine && !au ? sel : undefined;
      hold24(); };
    /* LS24: hold a plant card and it turns toward you on its left edge and grows; let go and it turns back */
    const hold24 = () => dec.querySelectorAll('.mk[data-n], .mk-fr > .po[data-n]').forEach(c => { let t = 0; const off = () => { clearTimeout(t); c.classList.remove('tw16'); };
      c.addEventListener('pointerdown', (e) => { if (e.button > 0) return; t = setTimeout(() => c.classList.add('tw16'), 380); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => c.addEventListener(k, off)); });
    /* a rival's bid: their mark and figure fly from the order strip into the bid window */
    async function flyBid(pid, value) { const co = St().players[pid].co; const chip = stage.querySelector(`.pl[data-pid="${pid}"]`), win = dec.querySelector('.bid-win'); if (!chip || !win) return;
      const [cx, cy] = rootLoc(chip), [wx, wy, ww, wh] = rootLoc(win); const fly = h('div', 'bid-fly', `${coMark(co, 44)}<b class="num">${eur(value)}</b>`); Object.assign(fly.style, { left: cx + 'px', top: cy + 'px' }); root.appendChild(fly);
      A(chip, [{ transform: 'none' }, { transform: 'translateY(6px)' }, { transform: 'none' }], 300); const fw = fly.offsetWidth, fh = fly.offsetHeight; const ty = wy + (wh - fh) / 2 - cy, tx = wx + ww - fw - cx;
      await A(fly, [{ transform: 'translate(0,-30px)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: .15 }, { transform: `translate(0, ${ty}px)`, offset: .55 }, { transform: `translate(${tx}px, ${ty}px)` }], F.dampMs('bid', 900)); /* P-M20: later rival bids fly faster */
      const v = dec.querySelector('.bid-v'); v.innerHTML = `<span>${eur(value)}</span>`; await A(fly, [{ opacity: 1 }, { opacity: 0 }], 220); fly.remove(); A(win, [{ background: PAL.yellow }, { background: 'var(--white)' }], 500); }
    /* a plant is sold: a banner on the plant names the buyer and the price, then the card flies to the buyer */
    /* DEC-211 (Buy Trace Studio, C + D): your own purchase is one followable event. The desk steps back; the card and your next slot get a bracket and a label; your payment travels from your cash to the card; the card is then carried at full size to that slot; NEW stays on the plant. */
    async function soldMine(ev, card, co) {
      const mr = you.querySelector('.mine-r'); if (!mr) return; const kids = [...mr.children], pls = St().players[ME].plants; const idx = Math.max(0, pls.findIndex(x => (x?.n ?? x) === ev.plant));
      /* user, 23 Dec: with the mat full the card flew onto a plant you own, or off the row. Now the mat makes room first: a real empty slot opens at the plant's sorted place, the others slide over (FLIP), and the card lands in it */
      let ph = null; if (kids.length < pls.length) { const was = kids.map(k => k.getBoundingClientRect()); mr.style.gridTemplateColumns = `repeat(${pls.length}, minmax(0, 1fr))`; ph = h('div', 'mine-ph'); mr.insertBefore(ph, kids[Math.min(idx, kids.length)] || null);
        if (!D.reduced) kids.forEach((k, i) => { const a = was[i], b = k.getBoundingClientRect(); A(k, [{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], 320, { easing: F.EZ.out }); }); }
      const sl = ph || kids[Math.min(idx, kids.length - 1)] || mr; const [x0, y0, w0, h0] = rootLoc(card); const [x1, y1, w1, h1] = rootLoc(sl); const col = CO_BH[co].col;
      const cashEl = you.querySelector('[data-cash]'), cr = rootLoc(cashEl.closest('.mat-cash') || cashEl); /* your cash tile stays lit: the payment starts there */
      const W = root.offsetWidth, HT = root.offsetHeight, hole = (x, y, w, hh) => `M${x} ${y}h${w}v${hh}h${-w}Z`;
      const scrim = h('div', 'buy21-scrim'); scrim.style.clipPath = `path(evenodd,'M0 0H${W}V${HT}H0Z${hole(x0 - 6, y0 - 6, w0 + 12, h0 + 12)}${hole(x1 - 6, y1 - 6, w1 + 12, h1 + 12)}${hole(cr[0] - 4, cr[1] - 4, cr[2] + 8, cr[3] + 8)}')`;
      const mk = (x, y, w, hh, txt) => { const b = h('div', 'buy21-br'), pl = h('div', 'buy21-pill', txt); b.style.setProperty('--c', col); Object.assign(b.style, { left: x - 4 + 'px', top: y - 4 + 'px', width: w + 8 + 'px', height: hh + 8 + 'px' }); Object.assign(pl.style, { left: x + 6 + 'px', top: y - 14 + 'px' }); return [b, pl]; };
      const gear = [scrim, ...mk(x0, y0, w0, h0, `From market · ${ev.plant}`), ...mk(x1, y1, w1, h1, `To your mat · slot ${idx + 1}`)]; gear.forEach(e => root.appendChild(e));
      const tag = h('div', 'sold-tag sold7', `${coMark(co, 40)}<span>You buy</span><b class="num">${eur(ev.price)}</b>`); tag.style.setProperty('--c', col); root.appendChild(tag);
      Object.assign(tag.style, { left: (x0 + 6) + 'px', top: (y0 + h0 * .16) + 'px', width: (w0 - 12) + 'px' }); tag.setAttribute('role', 'status');
      await Promise.all([...gear.map(e => A(e, [{ opacity: 0 }, { opacity: 1 }], 260)), A(tag, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320)]); await wait(fast() ? 100 : F.dampMs('sold', 500));
      /* the payment leaves your cash tile and lands on the plant; the cash counts down as it goes */
      const cx = cr[0] + cr[2] / 2, cy = cr[1] + cr[3] / 2, tx = x0 + w0 / 2, ty = y0 + h0 * .72;
      const coin = h('div', 'buy21-coin', `<b class="num">${eur(ev.price)}</b>`); Object.assign(coin.style, { left: cx + 'px', top: cy + 'px' }); root.appendChild(coin);
      const c0 = parseInt(cashEl.textContent.replace(/\D/g, ''), 10), c1 = c0 - ev.price, ms = 650 / sp(); const t0 = performance.now();
      if (!D.reduced && Number.isFinite(c0)) (function k() { const q = Math.min(1, (performance.now() - t0) / ms); cashEl.innerHTML = eur(Math.round(c0 + (c1 - c0) * q)); if (q < 1) requestAnimationFrame(k); })();
      await A(coin, [{ transform: 'translate(0,0) scale(.8)' }, { transform: `translate(${(tx - cx) * .35}px, ${(ty - cy) * .6 - 24}px) scale(1.12)`, offset: .5 }, { transform: `translate(${tx - cx}px, ${ty - cy}px) scale(1)` }], 650);
      A(coin, [{ opacity: 1 }, { opacity: 0 }], 140).then(() => coin.remove()); tag.querySelector('span').textContent = 'Paid'; A(tag, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], 200); await wait(fast() ? 80 : 280);
      /* the card, paid, is carried at full size and only settles to the slot's size on arrival */
      const fly = h('div', 'sold-fly', poster(E, ev.plant, { slots: false })); Object.assign(fly.style, { left: x0 + 'px', top: y0 + 'px', width: w0 + 'px', height: h0 + 'px' }); fly.firstElementChild.style.height = '100%'; root.appendChild(fly); card.style.visibility = 'hidden';
      A(tag, [{ opacity: 1 }, { opacity: 0 }], 200).then(() => tag.remove()); const s = Math.min(w1 / w0, h1 / h0), dx = x1 + w1 / 2 - x0 - w0 / 2, dy = y1 + h1 / 2 - y0 - h0 / 2;
      await A(fly, [{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.04) rotate(-1.5deg)', offset: .2 }, { transform: `translate(${dx * .6}px, ${dy * .6 - 14}px) scale(1.04)`, offset: .62 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], 900, { easing: F.EZ.out });
      fly.remove(); gear.forEach(e => A(e, [{ opacity: 1 }, { opacity: 0 }], 280).then(() => e.remove())); A(sl, [{ boxShadow: '0 12px 0 -2px rgba(22,22,22,.22)', background: PAL.yellow }, { boxShadow: '0 0 0 0 rgba(22,22,22,0)', background: '' }], 260, { easing: F.EZ.out });
      T.sweep16 = ev.plant; T.new21 = ev.plant; }
    async function sold(ev) { const card = dec.querySelector(`.mk[data-n="${ev.plant}"]`); const co = St().players[ev.pid].co; if (!card) return; card.inert = true; /* sold: its picture flies off, so the place left behind takes no tap and is not read out (GM-146b) */
      if (ev.pid === ME) return soldMine(ev, card, co);
      const [x0, y0, w0, h0] = rootLoc(card); const tag = h('div', 'sold-tag sold7', `${coMark(co, 40)}<span>${ev.pid === ME ? 'You buy' : nameOf(co) + ' buys'}</span><b class="num">${eur(ev.price)}</b>`); tag.style.setProperty('--c', CO_BH[co].col); root.appendChild(tag);
      Object.assign(tag.style, { left: (x0 + 6) + 'px', top: (y0 + h0 * .16) + 'px', width: (w0 - 12) + 'px' }); tag.setAttribute('role', 'status');
      await A(tag, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], 360); await wait(fast() ? 450 : F.dampMs('sold', 1600)); /* P-M20: the sale banner holds shorter after the first three */
      const dst = ev.pid === ME ? you.querySelector('.mine-r') : stage.querySelector(`.pl[data-pid="${ev.pid}"]`); const [x1, y1, w1, h1] = rootLoc(dst || card);
      const fly = h('div', 'sold-fly', poster(E, ev.plant, { slots: false })); Object.assign(fly.style, { left: x0 + 'px', top: y0 + 'px', width: w0 + 'px', height: h0 + 'px' }); fly.firstElementChild.style.height = '100%'; root.appendChild(fly); card.style.visibility = 'hidden';
      A(tag, [{ opacity: 1 }, { opacity: 0 }], 260).then(() => tag.remove());
      await A(fly, [{ transform: 'none' }, { transform: 'translateY(-24px) rotate(-3deg)', offset: .25 }, { transform: `translate(${x1 + w1 / 2 - x0 - w0 / 2}px, ${y1 + h1 / 2 - y0 - h0 / 2}px) scale(${Math.min(.5, h1 / h0)})`, opacity: .9 }], 800);
      fly.remove(); if (dst) A(dst, [{ boxShadow: '0 12px 0 -2px rgba(22,22,22,.22)', background: PAL.yellow }, { boxShadow: '0 0 0 0 rgba(22,22,22,0)', background: '' }], 260, { easing: F.EZ.out }); /* LS22: it sits at once; only its shadow closes */
      if (ev.pid === ME) T.sweep16 = ev.plant; }
    pre.auction = async (a) => { if (a.type === 'DISCARD') { await outIn(a.pid, a.plant); return; } if (a.pid === ME) return;
      if (a.type === 'OPEN') { rivalSel = a.plant; render(); tick(`Opens plant ${pn(a.plant)} at €${a.bid}`); await wait(300); await flyBid(a.pid, a.bid); }
      if (a.type === 'RAISE') { tick(`Raises to €${a.bid}`); await flyBid(a.pid, a.bid); }
      if (a.type === 'DROP') tick('Drops out'); if (a.type === 'PASS') tick('Passes this round');
      if (a.type === 'DROP' || a.type === 'PASS') { const chip = stage.querySelector(`.pl[data-pid="${a.pid}"]`); await A(chip, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px)', opacity: .5 }, { transform: 'none', opacity: 1 }], 420); } };
    post.auction = async (a, ev) => { const won = ev.find(x => x.type === 'PlantWon'); if (won) { auto = null; T._skip = false; commit.querySelector('.auto-stop')?.remove(); await sold(won); rivalSel = null; sel = null;
        /* DEC-097: show the draw now and let the next move wait for it (not after the last purchase: the phase moves on) */
        if (ev.some(x => x.type === 'PlantDrawn') && St().phase === 'auction' && St().fsm !== ST.DISCARD) { T._drawP = null; render(); await T._drawP; } } };
    T.sel = (n) => { sel = n; render(); };
    T.outIn = outIn; T.drawDiscard = drawDiscard; T.phEv = phEv; /* test hooks for the give-up sequence */
    T.reopen = () => { prevCur = null; render(); }; /* round 14: a screen built ahead opens its market only when it is shown */
  }

  /* ================= RESOURCES ================= */
  if (phase === 'resources') {
    const hist = { coal: [], oil: [], garbage: [], uranium: [] }; const bought = {}; const took = { coal: [], oil: [], garbage: [], uranium: [] }; let basket = null; let picks = {}; let pickT = null;
    let side = NPR ? null : 'south'; const nP = (s, r, k) => Q.nextPrice(s, r, k, null, side); const IND = !!E.X.india; /* Korea: the market your cart buys from, chosen for every purchase, no default (DEC-056). India: one unit a turn */
    /* DEC-103 to DEC-108, picked in prototypes/resource-studio: while rivals buy, four reservoirs, the buyer's banner on top, your mat a thin
       band; the desk turns over between that market (class m19) and your shop. Korea's two markets stand side by side, each as reservoirs. The studio brings its own options. */
    const R19 = !window.GM2_RSM; root.classList.toggle('rs19', R19); if (R19) root.style.setProperty('--desk', DESK_RES + 'px');
    let ladderOpen = null; const zero = () => ({ coal: 0, oil: 0, garbage: 0, uranium: 0 });
    const cost = (b) => RES.reduce((s, r) => s + (b[r] ? Q.buyCost(St(), r, b[r], null, side) : 0), 0);
    const fits = (b) => { const P = St().players[ME]; const pool = { ...P.pool }; RES.forEach(r => pool[r] += b[r]); return Q.canHold(P, pool) && RES.every(r => b[r] <= mkOf(St(), side)[r]) && (!IND || RES.reduce((a, r) => a + b[r], 0) <= 1); };
    const prefill = () => { const s = St(), P = s.players[ME]; const b = zero(), need = zero();
      P.plants.forEach(n => { const q = E.PLANTS[n]; if (need[q.type] != null && !q.mine) need[q.type] += q.need; }); const spare = zero();
      RES.forEach(r => { b[r] = Math.max(0, need[r] - P.pool[r]); spare[r] = Math.max(0, P.pool[r] - need[r]); });
      /* then the plants that take several fuels: what you can spare first, the rest unit by unit at the lowest price */
      for (const [type, can] of [['hybrid', ['coal', 'oil']], ['flux', RES.filter(r => r !== 'uranium' || Q.fluxU(P))]]) { let k = P.plants.reduce((a, n) => a + (E.PLANTS[n].type === type ? E.PLANTS[n].need : 0), 0);
        for (; k > 0; k--) { const h = can.find(r => spare[r] > 0); if (h) { spare[h]--; continue; } const r = can.filter(r => nP(s, r, b[r]) != null).sort((x, y) => nP(s, x, b[x]) - nP(s, y, b[y]))[0]; if (!r) break; b[r]++; } }
      RES.forEach(r => b[r] = Math.min(b[r], mkOf(s, side)[r])); let g = 0; while ((cost(b) > P.money || !fits(b)) && g++ < 40) { const r = RES.filter(x => b[x]).sort((x, y) => nP(s, y, b[y] - 1) - nP(s, x, b[x] - 1))[0]; if (!r) break; b[r]--; } return b; };
    /* rival strip: each rival is a column. Plants are stacked, the fuel they hold is aligned beside them; what a rival bought
       this round appears only once they have bought it. */
    const strip = h('div', 'rv-strip rs6 rs14');
    /* round 11: the strip covers the bottom of the map; frame the map above it (once, and again only if its height changes) */
    const clearStrip = () => {}; 
    function drawStrip() { const s = St(), V = view(), a = E.actor(s); const done = s.rpass || s.seq.slice(0, s.seqIdx); /* India: who is done buying */
      strip.innerHTML = s.seq.filter(pid => pid !== ME).map(pid => { const p = V.players[pid], got = bought[pid];
        return `<div class="rs6-c${done.includes(pid) ? ' done' : ''}${a === pid ? ' now' : ''}" data-pid="${pid}" style="--c:${CO_BH[p.co].col}"><i class="ord19" title="Buying order" aria-label="Buys number ${s.seq.indexOf(pid) + 1}">${s.seq.indexOf(pid) + 1}</i><div class="rs6-h">${coMark(p.co, 32)}<b>${nameOf(p.co)}</b><span class="num" data-roll="cash${pid}">${eur(p.money)}</span></div>
          <ul class="rs6-p">${p.plants.map(pl => plantRow(E, pl, s.players[pid].sub)).join('') || '<li class="pr none">No plants</li>'}</ul>
          <div class="rs6-b">${got ? `<span class="lbl">Bought</span>${RES.filter(r => got[r]).map(r => `<span><b class="num">${got[r]}</b>${fuel(r, 20)}</span>`).join('') || '<em>nothing</em>'}` : ''}</div></div>`; }).join(''); }
    /* what rivals took this turn stays on the ladder until you start your own turn */
    const tkChip = (x) => `<span class="tk15" style="--c:${CO_BH[x.co].col}">${coMark(x.co, 16)}<b class="nm">${nameOf(x.co)}</b> takes <b class="num">${x.k}</b> · <b class="num">${eur(x.cost)}</b></span>`;
    const tkRow = (r) => `<span class="tk15w${took[r].length > 1 ? ' many' : ''}">${took[r].map(tkChip).join('')}</span>`;
    const ladder = (r, k, on, mine, sd = 'south') => { const s = St(); const capR = capOf(r, sd), left = mkOf(s, sd)[r], first = capR - left; const G = runs(r, prOf(r, sd)), nc = G.length, at = first + k, key = sd === 'north' ? r + 'N' : r;
      const by = new Array(capR).fill(null); let q = first; for (const x of [...(hist[key] || [])].reverse()) for (let j = 0; j < x.k && q > 0; j++) by[--q] = x.co;
      /* round 10: "the resource columns are tiny and squeezed". One line of facts above a full-width price rail; units sit side by side */
      return `<div class="lr${on || !mine ? '' : ' nob'}${pickT && pickT.includes(r) ? ' pick11' : ''}" data-r="${r}" data-s="${sd}"><div class="lr-h">${fuel(r, 26)}<b class="lr-n">${RES_BH[r].name}</b>
          <span class="lr-left"><b class="num">${left}</b> in the market</span><span class="lr-up" title="Refill next round"><b class="num">+${refill(r, sd)}</b> next round</span>${R19 ? `<b class="nx19 num" data-roll="nx${key}"><small>next</small>${left ? eur(prOf(r, sd)[first]) : '—'}</b>` : ''}${took[key]?.length ? tkRow(key) : '<span class="lr-sp"></span>'}
          ${on ? `<b class="num lr-c">${k ? `<small>Cart ${k} ·</small> ${eur(Q.buyCost(s, r, k))}` : ''}</b><span class="lr-nx13">${nP(s, r, k) != null ? `${k ? 'then ' : 'next '}<b class="num">${eur(nP(s, r, k))}</b>` : 'sold out'}</span>` : `<span class="lr-x">${mine ? 'Your plants don’t burn it' : ''}</span>`}</div>
        <div class="lr-l" style="--cols:${nc}">${G.map(g => `<div class="lc${k && g.s < at && g.s + g.n > first ? ' has' : ''}">${at >= g.s && at < g.s + g.n ? '<u class="pm15" aria-hidden="true"></u>' : ''}<div>${Array.from({ length: g.n }, (_, j) => { const i = g.s + j; const sold = i < first, inB = !sold && i < first + k; const co = sold ? by[i] : null;
            return `<i class="${sold ? (co ? 'sold took' : 'sold') : inB ? 'buy' : 'av'}">${fuel(r, 26, sold ? 'empty' : 'on')}</i>`; }).join('')}</div><span class="num">€${g.p}</span></div>`).join('')}</div>${on ? `<span class="qty"><button data-r="${r}" data-d="-1" aria-label="One ${RES_BH[r].name} less">−</button><b class="num">${k}</b><button data-r="${r}" data-d="1" aria-label="One ${RES_BH[r].name} more">+</button></span>` : '<span class="qty q-no" aria-hidden="true"></span>'}</div>`; };
    /* round 13, from the user's pick (B "Materials Cabinet" look + E "Supply Workshop" layout): fuel compartments on the
       left, your plants on the right, supply lines between them. A unit you buy travels along its line into a plant's slot. */
    const burnsOf = (n) => burnsIn(E.PLANTS, n), key = (v) => v === 'w' ? v : +v; /* 'w': the warehouse */
    const stores = () => { const p = me(); return { ...Object.fromEntries(p.plants.map(pl => [pl.n, pl.store])), ...(p.wh ? { w: p.wh } : {}) }; };
    /* where everything lies once the cart is paid: what you hold stays, your per-plant picks next, then one run for every plant, then storage */
    const after = (b) => { const P = St().players[ME]; return splitFuel(E.PLANTS, P, Object.fromEntries(RES.map(r => [r, P.pool[r] + b[r]])), [stores(), picks], units(b) > 0 && !Object.keys(picks).length); }; /* shortcut: a later purchase may still even out stores moved by hand; keep a manual flag if players mind */
    const alloc = (b) => added(stores(), after(b), b);
    /* cities the plants can run with what you hold and what is in the cart */
    const supply = (b) => { const P = St().players[ME], fin = after(b); return P.plants.reduce((t, n) => { const q = E.PLANTS[n]; return t + (!q.need || !burnsOf(n).length || RES.reduce((a, r) => a + fin[n][r], 0) >= q.need ? q.cities + (P.sub === n ? 1 : 0) : 0); }, 0); };
    const shop = (b, used) => { const s = St(), P = s.players[ME], al = alloc(b), fin = after(b), tot = cost(b);
      const tile = (r) => { const on = used.includes(r), k = b[r], left = mkOf(s, side)[r], cp = capOf(r, side), pr = prOf(r, side), first = cp - left, nx = nP(s, r, k);
        const tray = Array.from({ length: 9 }, (_, j) => { const i = first + j; if (i >= cp) return '<i class="gone"></i>'; const p = pr[i], np = j === 0 || p !== pr[i - 1]; /* round 14: where the next, higher price starts */
          return `<i class="${j < k ? 'buy' : 'av'}${np ? ' np14' : ''}" title="€${p}">${np ? `<small class="num">€${p}</small>` : ''}${fuel(r, 26)}${j === k ? '<u class="pm15" aria-hidden="true"></u>' : ''}</i>`; }).join('');
        return `<div class="ws13-r${on ? '' : ' off'}${k ? ' has' : ''}${ladderOpen === r ? ' open' : ''}" data-r="${r}"><div class="ws13-rh">${fuel(r, 22)}<b class="ws13-rn">${RES_BH[r].name}</b><b class="num ws13-pr" data-roll="pr${r}${side}">${nx != null ? eur(nx) : '—'}</b></div>
          <div class="ws13-tray">${tray}</div>
          <div class="ws13-rf"><span class="ws13-rl"><b class="num">${left}</b> left${k ? ` · cart <b class="num">${k}</b> ${eur(Q.buyCost(s, r, k, null, side))}` : ` · +${refill(r, side)} next round`}</span>${on ? `<span class="qty"><button data-r="${r}" data-d="-1" aria-label="One ${RES_BH[r].name} less"${k ? '' : ' disabled'}>−</button><button data-r="${r}" data-d="1" aria-label="One ${RES_BH[r].name} more"${nx == null ? ' disabled' : ''}>+</button></span>` : '<span class="ws13-x">not burned</span>'}</div></div>`; };
      const card = (n) => { const wh = n === 'w', q = wh ? { need: 0, type: 'flux', store: P.store } : E.PLANTS[n], t = wh ? { bg: PAL.paper, ink: PAL.ink } : PLANT_BH[q.type], fl = burnsOf(n); const ad = al[n] || zero(); const st = RES.flatMap(r => Array(fin[n][r] - ad[r]).fill(r)); const add = RES.flatMap(r => Array(ad[r]).fill(r)); const k = add.length;
        const ok = !q.need || fl.length === 0 || st.length + k >= q.need;
        const full = st.length + k >= (q.store ?? q.need * 2), fullA = full ? ' disabled' : ''; /* round 18 (q04, DEC-062): + rests when the plant's slots are full */
        /* LS13: while a plant still needs fuel and you can pay for the next unit, its next empty slot breathes; filling it stops that */
        const br = !ok && fl.some(r => { const p = nP(s, r, b[r]); return p != null && p <= P.money - tot; }) ? st.length + k : -1;
        /* DEC-223 (U2 "Plants lead"): the plant is where you buy. Its next empty slot carries the price of one more unit, a tap fills it, a tap on a bought unit takes it back */
        const nxp = Math.min(...fl.map(r => nP(s, r, b[r]) ?? Infinity)), lab = (r, more) => `aria-label="One ${RES_BH[r].name} ${more ? 'more' : 'less'} for plant ${n}"`;
        const slot = (i) => i < st.length ? `<i class="on" data-r="${st[i]}">${fuel(st[i], 26)}</i>` : i < st.length + k ? `<button class="cart" data-r="${add[i - st.length]}" data-d="-1" ${lab(add[i - st.length])}>${fuel(add[i - st.length], 26)}</button>` : i === st.length + k && nxp < Infinity ? `<button class="nx${i === br ? ' br16' : ''}" data-d="1" ${lab(fl.find(r => nP(s, r, b[r]) === nxp), true)}><b class="num">${eur(nxp)}</b></button>` : '<i></i>';
        const cap = fl.length ? (q.store ?? q.need * 2) : 0, one = Math.min(q.need || cap, cap), row = (name, from, to) => to > from ? `<span class="u2-g"><small>${name}</small><span class="ws13-sl">${Array.from({ length: to - from }, (_, i) => slot(from + i)).join('')}</span></span>` : '';
        const sl = cap ? (q.need ? row('This round', 0, one) + row('Reserve', one, cap) : row('Reserve', 0, cap)) : '';
        return `<div class="ws13-p${k ? ' has' : ''}" data-n="${n}" data-f="${fl.join(' ')}" style="--bg:${t.bg};--k:${t.ink}"><div class="ws13-pa">${wh ? promoSign('store', 56) : `${motif(q.type)}<b class="num">${pn(n)}</b>`}</div>
          <div class="ws13-pb"><b class="ws13-pt">${wh ? 'Warehouse' : `${t.label} plant`}</b><span class="ws13-io">${wh ? 'stores any fuel' : `${q.need ? `<b class="num">${q.need}</b> fuel` : 'no fuel'} → <b class="num">${q.cities + (P.sub === n ? 1 : 0)}</b> ${q.cities + (P.sub === n ? 1 : 0) === 1 ? 'city' : 'cities'}`}</span>
            ${sl ? `<span class="u2-sl">${sl}</span>` : ''}${wh ? '' : `<span class="ws13-st ${ok ? 'ok' : 'no'}">${ok ? 'Ready' : 'Needs fuel'}</span>`}</div>
          ${fl.length > 1 ? `<span class="ps13 ps17" role="group">${fl.map(r => `<span class="ps17-r" data-r="${r}"><button data-d="-1" aria-label="One ${RES_BH[r].name} less for plant ${n}"${ad[r] ? '' : ' disabled'}>−</button><i aria-hidden="true">${fuel(r, 20)}</i><b class="num" aria-live="polite">${ad[r]}</b><button data-d="1" aria-label="One ${RES_BH[r].name} more for plant ${n}"${fullA}>+</button></span>`).join('')}</span>`
            : ''}</div>`; };
      return `<div class="ws13"><svg class="ws13-ln" aria-hidden="true"></svg><div class="ws13-col">${RES.filter(r => capOf(r, side)).map(tile).join('')}${umTile(s)}</div><div class="ws13-col ws13-pc">${P.plants.length ? P.plants.map(card).join('') : '<p class="d-p">No plants yet: nothing to fuel.</p>'}${P.store ? card('w') : ''}</div></div>`; };
    /* the supply lines: from a compartment's right edge along a shared trunk to every plant that burns it */
    const lines = () => { const ws = dec.querySelector('.ws13'), svg = ws?.querySelector('.ws13-ln'); if (!svg) return;
      /* layout boxes, not animated ones: the lines used to be measured while the compartments were still flying in from the market */
      const at = (e0) => { let x = 0, y = 0, e = e0; while (e && e !== ws) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: e0.offsetWidth, h: e0.offsetHeight }; };
      const col = ws.querySelector('.ws13-col'), gx0 = at(col).x + at(col).w, gx1 = at(ws.querySelector('.ws13-pc')).x; let out = '';
      RES.forEach((r, ri) => { const tl = ws.querySelector(`.ws13-r[data-r="${r}"]`); const ps = [...ws.querySelectorAll('.ws13-p')].filter(p => p.dataset.f.split(' ').includes(r)); if (!tl || tl.classList.contains('off') || !ps.length) return;
        const a = at(tl), sy = a.y + a.h / 2, tx = gx0 + (gx1 - gx0) * (.3 + ri * .14);
        ps.forEach(p => { const b = at(p), hy = p.dataset.f.includes(' '), ey = b.y + b.h / 2 + (hy ? (r === 'coal' ? -10 : 10) : 0); const live = !!p.querySelector(`.ws13-sl i.cart[data-r="${r}"]`);
          out += `<path class="${live ? 'live' : ''}" data-r="${r}" data-n="${p.dataset.n}" data-tx="${tx}" d="M${gx0} ${sy}H${tx}V${ey}H${gx1}"/><circle class="${live ? 'live' : ''}" cx="${gx1}" cy="${ey}" r="4"/>`; }); });
      svg.setAttribute('viewBox', `0 0 ${ws.offsetWidth} ${ws.offsetHeight}`); svg.innerHTML = out; };
    const wire = () => { dec.querySelectorAll('.ws13-p .ps13 button').forEach(btn => btn.onclick = () => { if (!stepPlant(key(btn.closest('.ws13-p').dataset.n), +btn.dataset.d, btn.closest('.ps17-r')?.dataset.r)) A(btn, [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); });
      dec.querySelectorAll('.ws13-p .u2-sl button').forEach(btn => btn.onclick = () => { if (!stepPlant(key(btn.closest('.ws13-p').dataset.n), +btn.dataset.d, btn.dataset.d === '-1' ? btn.dataset.r : undefined)) A(btn, [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); });
      /* the market is a low shelf; a tap on a compartment opens its whole price ladder */
      dec.querySelectorAll('.ws13-r').forEach(tl => tl.onclick = (e) => { if (e.target.closest('button')) return; ladderOpen = ladderOpen === tl.dataset.r ? null : tl.dataset.r; dec.querySelectorAll('.ws13-r').forEach(x => x.classList.toggle('open', x.dataset.r === ladderOpen)); }); };
    render = () => { const s = St(), a = E.actor(s), live = phaseOf(s) === 'resources', mine = a === ME && live && !gate; const P = s.players[ME]; /* rivals' takes not yet seen: stay on the market */
      if (mine && !basket) basket = zero(); /* round 16 (DEC-032, user): nothing is bought for you; the cart starts empty and the lever below starts off */
      const morph = mine && side && !desk.classList.contains('ws13on') && !D.reduced ? Object.fromEntries([...dec.querySelectorAll('.lr[data-r]')].map(e => [e.dataset.r, rootLoc(e)])) : null; /* O2: rivals' market → your shop is one move */ const rsm = morph && window.GM2_RSM?.hand, rsmB = !mine && desk.classList.contains('ws13on') && !D.reduced && window.GM2_RSM?.back, snap = rsm || rsmB ? window.GM2_RSM.snap?.({ root, dec, desk }) : null; const shop19 = mine && !!side, turn = R19 && !D.reduced && live && (shop19 ? desk.classList.contains('m19') && T.begun : desk.classList.contains('ws13on')), face = turn ? face19() : null; /* resource studio only (DEC-102): try other hand-overs on the real screen */ const one = mine ? prefill() : null; const oneC = one ? cost(one) : 0; const isOne = one && RES.every(r => one[r] === b0(r)); function b0(r) { return basket[r]; } const b = mine ? basket : zero();
      const caps = Q.caps(P); const used = RES.filter(r => caps[r] || caps.any || ((r === 'coal' || r === 'oil') && caps.hybrid)); /* any: flux generator and warehouse */ const tot = cost(b);
      const strip0 = turn ? rootLoc(strip)[1] : 0;
      dec.innerHTML = `${head(mine ? 'Fuel for the next power' : live && a !== ME ? `${nameOf(s.players[a].co)} buys` : 'What the rivals took')}${mine && side ? `<div class="rf10-row"><button class="rf10 lv16${isOne ? ' on' : ''}" aria-pressed="${!!isOne && RES.some(r => one[r])}"${RES.every(r => !one[r]) ? ' disabled' : ''}><span class="lv16-s" aria-hidden="true"><i></i></span><span class="rf10-i">${RES.filter(r => one[r]).map(r => `<span>${fuel(r, 20)}<b class="num">${one[r]}</b></span>`).join('') || '<em>Your plants are full</em>'}</span><span class="rf10-t"><b>Fuel for one round</b><span>Cheapest mix to run every plant once</span></span><b class="num rf10-c" data-roll="one">${eur(oneC)}</b></button>${NPR ? `<span class="sd17" role="group" aria-label="Buy from">${['south', 'north'].map(x => `<button data-sd="${x}" aria-pressed="${side === x}">${x === 'south' ? 'South' : 'North'}<small>${x === 'south' ? 'all fuels' : 'no uranium'}</small></button>`).join('')}</span>` : ''}${tot ? '<button class="rf10-x">Clear</button>' : ''}<span class="rf14-cash${tot > P.money ? ' over' : ''}" aria-live="polite"><span class="lbl">Your cash</span><b class="num" data-cash data-roll="cash${ME}">${eur(P.money)}</b><small>${tot ? `${eur(P.money - tot)} after` : 'nothing in the cart'}</small><span class="rf14-cit"><b class="num">${Math.min(P.cities.length, supply(b))}/${P.cities.length}</b><span class="lbl">Supplied</span></span></span></div>` : ''}${mine && !side ? /* round 18 (q22, DEC-076): both markets side by side; tap a fuel in the one you buy from (the cheaper next unit is marked) */
        `<div class="sd18"><p>Tap a fuel in the market you buy from · one market per purchase</p>${['south', 'north'].map(x => `<div class="sd18-m"><button class="sd18-h" data-sd="${x}">${x === 'south' ? 'South market' : 'North market'}<small>${x === 'south' ? 'all fuels' : 'no uranium'}</small></button><div class="lad lad6 lad10">${RES.filter(r => capOf(r, x)).map(r => ladder(r, 0, false, false, x)).join('')}</div></div>`).join('')}</div>` : mine ? shop(b, used) : NPR ? /* round 19: rivals buying in Korea see the same two markets side by side, read-only */
        `<div class="sd18 sd19r">${['south', 'north'].map(x => `<div class="sd18-m"><h3 class="sd18-h">${x === 'south' ? 'South market' : 'North market'}<small>${x === 'south' ? 'all fuels' : 'no uranium'}</small></h3><div class="lad lad6 lad10">${RES.filter(r => capOf(r, x)).map(r => ladder(r, x === 'south' ? b[r] : 0, false, false, x)).join('')}</div></div>`).join('')}</div>`
        : `<div class="lad lad6 lad10">${RES.filter(r => capOf(r, 'south')).map(r => ladder(r, b[r], false, false)).join('')}${umTile(s)}</div>`}`;
      dec.innerHTML = `<div class="r14-main">${dec.innerHTML}</div>`; dec.appendChild(strip);
      desk.classList.toggle('ws13on', mine && !!side); desk.classList.toggle('m19', R19 && !shop19); dec.classList.toggle('me18', mine && !!side); dec.style.setProperty('--me', CO_BH[me().co].col); if (mine && side) wire(b);
      dec.querySelectorAll('.qty button').forEach(btn => btn.onclick = () => { const r = btn.dataset.r; const nb = { ...basket, [r]: Math.max(0, basket[r] + +btn.dataset.d) }; if (fits(nb)) { basket = nb; render(); } else A(btn, [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); });
      /* LS01: a lever with resistance in a slot; on, the slot fills yellow and the cheapest mix for one round goes into the cart; off empties it */
      dec.querySelector('.rf10')?.addEventListener('click', () => { basket = isOne ? zero() : { ...one }; render(); });
      dec.querySelectorAll('.sd18:not(.sd19r) .lr[data-r]').forEach(lr => { const r = lr.dataset.r, sd = lr.dataset.s, o = sd === 'south' ? 'north' : 'south', np = (x) => mkOf(St(), x)[r] > 0 && capOf(r, x) ? Q.nextPrice(St(), r, 0, null, x) : null, a0 = np(sd), b0 = np(o);
        if (a0 != null && (b0 == null || a0 < b0)) lr.classList.add('ch18'); lr.setAttribute('role', 'button'); lr.tabIndex = 0; lr.setAttribute('aria-label', `${RES_BH[r].name} from the ${sd} market${a0 != null ? `, next unit €${a0}` : ', sold out'}`);
        lr.onclick = () => { const P = St().players[ME], nb = { ...zero(), [r]: 1 }, was = side; side = sd; /* a fuel that cannot go into the cart says why and the desk stays: turning it left only Buy nothing (user, 16 Dec) */
          const why = a0 == null ? 'Sold out in this market' : !fits(nb) ? (Q.canHold(P, nb) ? 'Your plants are full' : 'Your plants don’t burn it') : a0 > P.money ? 'Not enough cash' : null;
          if (why) { side = was; flash(why); F.refuse(lr); return; } basket = nb; render(); }; lr.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lr.onclick(); } }; });
      dec.querySelectorAll('.sd18-h').forEach(btn => btn.onclick = () => { side = btn.dataset.sd; basket = zero(); render(); });
      dec.querySelectorAll('.sd17 button').forEach(btn => btn.onclick = () => { side = btn.dataset.sd; if (!fits(basket)) { basket = zero(); picks = {}; pickT = null; } render(); }); /* Korea: one market per purchase */
      dec.querySelector('.rf10-x')?.addEventListener('click', () => { basket = zero(); picks = {}; pickT = null; render(); });
      dec.querySelector('.rf10')?.addEventListener('click', () => { picks = {}; pickT = null; }, { capture: true });
      you.querySelectorAll('.mine-r .po[data-n]').forEach(po => { const n = +po.dataset.n, q = E.PLANTS[n]; const burns = !!side && q.need > 0 && q.type !== 'eco' && q.type !== 'fusion'; po.classList.toggle('pk11', !!picks[n]); po.classList.toggle('tap11', mine && burns); po.setAttribute('role', mine && burns ? 'button' : 'presentation'); if (mine && burns) { po.tabIndex = 0; po.setAttribute('aria-pressed', !!picks[n]); po.setAttribute('aria-label', `Plant ${n}: buy its fuel`); } });
      /* round 13 (from the user's reference): under each plant a − / + for its fuel; the cart shows in the plant's own slots */
      you.querySelectorAll('.ps13').forEach(x => x.remove()); you.querySelectorAll('.po-sl i.cart13').forEach(x => { x.classList.remove('cart13'); x.innerHTML = ''; });
      if (mine && side) you.querySelectorAll('.mine-r .po.tap11').forEach(po => { const n = +po.dataset.n, pk = picks[n] || zero(); const k = RES.reduce((a, r) => a + pk[r], 0);
        const sl = [...po.querySelectorAll('.po-sl i:not(.on)')]; let i = 0; RES.forEach(r => { for (let j = 0; j < pk[r] && i < sl.length; j++, i++) { sl[i].classList.add('cart13'); sl[i].innerHTML = fuel(r, 18); } });
        const st = h('div', 'ps13', `<button data-d="-1" aria-label="One fuel less for plant ${n}"${k ? '' : ' disabled'}>−</button><b class="num" aria-live="polite">${k}</b><button data-d="1" aria-label="One fuel more for plant ${n}">+</button>`); st.setAttribute('role', 'group');
        st.querySelectorAll('button').forEach(btn => btn.onclick = (e) => { e.stopPropagation(); if (!stepPlant(n, +btn.dataset.d)) A(btn, [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 200); });
        st.addEventListener('keydown', (e) => e.stopPropagation()); po.appendChild(st); });
      if (mine) dec.querySelector('.rf10-t > span')?.replaceChildren(IND ? 'India: one unit per turn. Confirm, then buy the next.' : isOne && RES.some(r => one[r]) ? 'On: the cheapest mix to run every plant once is in your cart' : 'Off: switch on to fill your cart with the cheapest mix for one round');
      if (rsm) { rsm({ root, dec, desk, strip, commit, snap }); setTimeout(printScale, 460); }
      else if (rsmB) rsmB({ root, dec, desk, strip, commit, snap }); /* resource studio only: your shop turns back to the rivals' market */
      else if (turn) { queueMicrotask(() => A(strip, [{ transform: `translateY(${strip0 - rootLoc(strip)[1]}px)` }, { transform: 'none' }], 600, { easing: 'cubic-bezier(.45,0,.55,1)', fill: 'none' })); /* GM-34: the rivals glide to their new height while the field turns; measured once the keys below are set */ T._turn = turn19(face, shop19 ? 1 : -1); if (shop19) setTimeout(printScale, 620 / sp()); }
      else if (morph && !R19) { /* round 18 (q02, DEC-060): the market stays where it is; your desk rises out of its housing and a line in your colour runs along its top (P-M06, P-M25) */
        dec.classList.add('rise18'); setTimeout(() => dec.classList.remove('rise18'), 700);
        A(dec.querySelector('.ws13-pc'), [{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(48px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], 320, { delay: 120, easing: F.EZ.out, fill: 'backwards' });
        A(dec.querySelector('.rf10-row'), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 220, { delay: 300, easing: F.EZ.out, fill: 'backwards' }); setTimeout(printScale, 460); }
      else if (mine && !T._ps16) setTimeout(printScale, 200);
      drawStrip(); clearStrip(); const cash = dec.querySelector('.rf14-cash'); if (cash && R19) { const c19 = h('div', 'cash19', (s.seq.includes(ME) ? `<i class="ord19" title="Buying order" aria-label="Buys number ${s.seq.indexOf(ME) + 1}">${s.seq.indexOf(ME) + 1}</i>` : '') ); if (tot) cash.insertAdjacentHTML('beforeend', receipt19(s, b, tot)); c19.appendChild(cash); /* the .you mat is hidden in this layout: your buying-order marker sits on the cash card */ dec.appendChild(c19); new ResizeObserver(() => { if (c19.offsetHeight) strip.style.setProperty('--cash19h', c19.offsetHeight + 'px'); }).observe(c19); /* outside the scroller: Safari misplaces a sticky card in it */ } else if (cash) strip.appendChild(cash); /* round 15: your cash sits under the rivals, always in view */
      hopPM(); if (R19) band19(!shop19); xf.prime();
      if (!mine) { waiting(a); return; }
      setCommit(IND ? 'Done buying' : 'Buy nothing', tot ? `Confirm purchase · ${eur(tot)}` : 'Confirm purchase', () => { basket = null; if (NPR) side = null; human({ type: 'BUY', cart: {}, ...(NPR ? { side: 'south' } : {}) }); }, () => snapAll(), { go: !tot || tot > P.money, arm: 'Tap again' }); };
    /* LS12: when your shop opens, a pointer runs along each fuel tray and prints its prices, then rests on the next one you would buy */
    function printScale() { if (T._ps16 || D.reduced || !dec.querySelector('.ws13')) return; T._ps16 = true;
      dec.querySelectorAll('.ws13-tray').forEach((tr, ri) => { const ps = [...tr.querySelectorAll('i.np14 small')]; ps.forEach((p, j) => A(p, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 160, { delay: ri * 60 + j * 110, fill: 'backwards' }));
        const m = tr.querySelector('.pm15'); if (m) { const x0 = tr.getBoundingClientRect().left, x1 = m.getBoundingClientRect().left, k = root.getBoundingClientRect().width / root.offsetWidth; A(m, [{ transform: `translateX(${(x0 - x1) / k}px)` }, { transform: 'none' }], 160 + ps.length * 110, { delay: ri * 60, easing: F.EZ.out, fill: 'backwards' }); } }); }
    /* round 11: tap a plant to buy fuel for that plant: enough to run it once (or to fill it if it can already run).
       The plants you pick get their fuel first, on screen and in how your stores are shown afterwards. */
    const forPlant = (n) => { const q = E.PLANTS[n]; const st = me().plants.find(x => x.n === n)?.store || {}; const have = Object.values(st).reduce((x, y) => x + y, 0);
      const types = burnsOf(n); let want = Math.max(0, q.need - have); if (!want) want = Math.max(0, (q.store ?? q.need * 2) - have); return { types, want }; };
    const plantLeft = (n) => roomOf(E.PLANTS, St().players[ME], n) - units(stores()[n]) - units(picks[n]);
    function stepPlant(n, d, only) { if (E.actor(St()) !== ME) return false; if (!basket) basket = zero(); const s = St(), P = s.players[ME]; let types = burnsOf(n); if (only) types = types.filter(x => x === only); if (!types.length) return false; const pk = picks[n] || zero();
      if (d < 0) { const r = types.filter(x => pk[x]).sort((x, y) => (nP(s, y, basket[y] - 1) ?? 0) - (nP(s, x, basket[x] - 1) ?? 0))[0];
        if (!r) { const ar = types.find(x => alloc(basket)[n]?.[x] && basket[x]); if (!ar) return false; basket = { ...basket, [ar]: basket[ar] - 1 }; render(); return true; } pk[r]--; basket = { ...basket, [r]: basket[r] - 1 }; }
      else { if (plantLeft(n) <= 0) return false; const r = types.filter(x => nP(s, x, basket[x]) != null).sort((x, y) => nP(s, x, basket[x]) - nP(s, y, basket[y]))[0]; if (!r) return false;
        const nb = { ...basket, [r]: basket[r] + 1 }; if (!fits(nb) || cost(nb) > P.money) return false; basket = nb; pk[r]++; }
      if (RES.some(r => pk[r])) picks[n] = pk; else delete picks[n];
      pickT = [...new Set(Object.keys(picks).flatMap(x => RES.filter(r => picks[x][r])))]; render(); return true; }
    function pickPlant(n) { if (E.actor(St()) !== ME) return; if (!basket) basket = zero();
      if (picks[n]) { const nb = { ...basket }; RES.forEach(r => nb[r] = Math.max(0, nb[r] - (picks[n][r] || 0))); basket = nb; delete picks[n]; }
      else { const { types, want } = forPlant(n); if (!types.length) return; const add = zero(); const s = St(), P = s.players[ME];
        for (let i = 0; i < want; i++) { const r = types.slice().sort((x, y) => (nP(s, x, basket[x] + add[x]) ?? 99) - (nP(s, y, basket[y] + add[y]) ?? 99))[0]; const nb = { ...basket }; RES.forEach(x => nb[x] += add[x]); nb[r]++;
          if (nP(s, r, basket[r] + add[r]) == null || !fits(nb) || cost(nb) > P.money) break; add[r]++; }
        if (!RES.some(r => add[r])) { const po = you.querySelector(`.mine-r .po[data-n="${n}"]`); po && A(po, [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 220); return; }
        RES.forEach(r => basket[r] += add[r]); picks[n] = add; }
      pickT = [...new Set(Object.keys(picks).flatMap(k => RES.filter(r => picks[k][r])))]; render(); }
    you.addEventListener('click', (e) => { if (e.target.closest('.ps13')) return; const po = e.target.closest('.mine-r .po.tap11'); if (po) pickPlant(+po.dataset.n); });
    you.addEventListener('keydown', (e) => { const po = e.target.closest('.mine-r .po.tap11'); if (po && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPlant(+po.dataset.n); } });
    /* your purchase: each unit leaves the ladder and snaps into a free slot on one of your plants */
    async function snapAll() { const fx = h('div', 'fx'); root.appendChild(fx); const cart = { ...basket }; const tot = cost(cart); const cash = strip.querySelector('[data-cash]') || desk.querySelector('[data-cash]'); const m0 = St().players[ME].money; let n = 0; const all = RES.reduce((a, x) => a + cart[x], 0);
      commit.querySelectorAll('button').forEach(b => b.disabled = true);
      const ws = dec.querySelector('.ws13'); const [wx] = ws ? rootLoc(ws) : [0], flights = [];
      for (const r of RES) { const srcs = [...dec.querySelectorAll(`.ws13-r[data-r="${r}"] .ws13-tray i.buy`)], dsts = [...dec.querySelectorAll(`.ws13-sl i.cart[data-r="${r}"]`)]; const hd = dec.querySelector(`.ws13-r[data-r="${r}"] .ws13-rh`);
        for (let i = 0; i < dsts.length; i++) { const src = srcs[i] || hd, slot = dsts[i]; if (!src) break;
          const tx = wx + +(dec.querySelector(`.ws13-ln path[data-r="${r}"][data-n="${slot.closest('.ws13-p').dataset.n}"]`)?.dataset.tx || 0);
          const [x0, y0, w0] = rootLoc(src), [x1, y1, w1] = rootLoc(slot); const tok = h('i', 'fly', fuel(r, 16)); Object.assign(tok.style, { left: x0 + 'px', top: y0 + 'px', width: w0 + 'px', height: w0 + 'px' }); fx.appendChild(tok);
          if (srcs[i]) { src.className = 'gone'; src.innerHTML = ''; }
          /* along the supply line: out to the trunk, down it, into the plant's slot */
          const dx = tx - x0 - w0 / 2, tot3 = Math.abs(dx) + Math.abs(y1 - y0) + Math.abs(x1 - tx) || 1;
          const kf = [{ transform: 'none' }, { transform: `translate(${dx}px, -10px) scale(1.12)`, offset: Math.abs(dx) / tot3 }, { transform: `translate(${dx}px, ${y1 - y0}px) scale(1.12)`, offset: (Math.abs(dx) + Math.abs(y1 - y0)) / tot3 }, { transform: `translate(${x1 - x0}px, ${y1 - y0}px) scale(${w1 / w0})` }];
          F.trail(tok, kf, { duration: 520 / sp(), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); /* q25: two fading echoes follow the unit */
          /* P-M12: the next unit leaves while the last is still on its way; one after the other, eight units took over four seconds */
          flights.push(A(tok, kf, 760, { easing: 'cubic-bezier(.4,0,.2,1)' }).then(() => { tok.remove(); slot.className = 'on'; A(slot, [{ transform: 'translateY(3px) scale(1.4,1.2)', background: PAL.yellow }, { transform: 'none', background: PAL.paper }], 260); /* DEC-196 M3: lift, settle with a squash, the socket gives */
            n++; cash.innerHTML = eur(m0 - Math.round(tot * n / Math.max(1, all))); })); await wait(D.reduced ? 0 : 70); } }
      await Promise.all(flights);
      const split = after(cart); /* the stores keep the split you bought with */
      fx.remove(); basket = null; picks = {}; pickT = null; const sd = side; if (NPR) side = null; if (!(await human({ type: 'BUY', cart, ...(NPR ? { side: sd } : {}) }, split)) && alive) render(); /* refused: the keys come back */ }
    T.snapAll = snapAll;
    T.enter = async () => { if (!root.querySelector('.map15b')) { const mb = h('button', 'map15b', '<i aria-hidden="true"></i><span>Show map</span>'); mb.setAttribute('aria-expanded', 'false');
        mb.onclick = () => { const on = root.classList.toggle('map15'); mb.setAttribute('aria-expanded', String(on)); mb.querySelector('span').textContent = on ? 'Hide map' : 'Show map'; if (on) requestAnimationFrame(reframe); }; root.appendChild(mb); }
      if (R19 && !D.reduced) { R.resize(); requestAnimationFrame(lines); return deliver19(); }
      if (D.reduced || window.GM2_RSM?.enter) { dec.classList.remove('pre18'); root.style.setProperty('--desk', DESK_RES + 'px'); R.resize(); requestAnimationFrame(lines); if (!D.reduced) return window.GM2_RSM.enter({ root, dec, desk, strip, you, commit }); return; } /* resource studio only (DEC-102) */
      await A(root, [{ gridTemplateColumns: `${DESK.resources}px minmax(0, 1fr)` }, { gridTemplateColumns: `${DESK_RES}px minmax(0, 1fr)` }], 900, { fill: 'none' }); root.style.setProperty('--desk', DESK_RES + 'px'); R.resize(); requestAnimationFrame(lines); fall18(); };
    /* round 18 (q01, DEC-059): the market is not sprung open; once the desk has its width each unit drops as its own shape into
       its price slot with weight and a short settle, row by row (P-M09, P-M22). Until then the slots stand empty */
    dec.classList.add('pre18');
    function fall18() { const rows = [...dec.querySelectorAll('.lr[data-r], .ws13-r[data-r]')]; dec.classList.remove('pre18');
      dec.querySelectorAll('.lr-h, .rs6-c').forEach((e, i) => A(e, [{ opacity: 0 }, { opacity: 1 }], 200, { delay: i * 60, fill: 'backwards' }));
      rows.forEach((row, ri) => [...row.querySelectorAll('.lc i.av, .lc i.buy, .ws13-tray i.av, .ws13-tray i.buy')].forEach((u, j) =>
        A(u, [{ transform: 'translateY(-34px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .62 }, { transform: 'translateY(1px) scale(1.06, .84)', offset: .8 }, { transform: 'none' }], 300, { delay: ri * 150 + j * 24, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'backwards' }))); }
    /* E3 Delivery (DEC-103): the market fills the way the rules fill it, from the dearest slot to the cheapest; your band lands last */
    function deliver19() { dec.classList.remove('pre18'); dec.querySelectorAll('.lr-h, .rs6-c').forEach((e, i) => A(e, [{ opacity: 0 }, { opacity: 1 }], 200, { delay: i * 60, fill: 'backwards' }));
      const jobs = [...dec.querySelectorAll('.lr[data-r], .ws13-r[data-r]')].flatMap((row, ri) => { const [rx, , rw] = rootLoc(row); return [...row.querySelectorAll('.lc i.av, .ws13-tray i.av')].reverse().map((u, j) => [u, rx + rw - rootLoc(u)[0], ri * 90 + j * 30]); });
      const band = desk.classList.contains('m19') ? A(you, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 320, { delay: 1100, easing: F.EZ.out, fill: 'backwards' }) : null;
      return Promise.all([band, ...jobs.map(([u, x, delay]) => A(u, [{ transform: `translateX(${x}px)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateX(-3px)', offset: .85 }, { transform: 'none' }], 560, { delay, easing: F.EZ.out, fill: 'backwards' }))]); }
    /* H4 (DEC-107, DEC-108): the field below the phase rail turns over on its middle axis; quadratic in, then out, so the speed is the same on
       both sides of 90° and it reads as one motion. face19 copies the old face before it is redrawn. dir 1: to your shop, -1: back to the market */
    const leftOf = (e) => e !== commit || !desk.classList.contains('m19'); /* the market's "Your turn" key stands under the rivals and stays */
    const face19 = () => ({ m19: desk.classList.contains('m19'), parts: [dec, you, commit].filter(e => e.offsetHeight && leftOf(e)).map(e => { const c = getComputedStyle(e), el = e.cloneNode(true), r = rootLoc(e); el.querySelectorAll('.rv-strip, .cash19').forEach(x => x.remove()); if (e === dec) r[2] = dec.querySelector('.r14-main').offsetWidth; return { el, r, d: c.display, cols: c.gridTemplateColumns, rows: c.gridTemplateRows, sy: e.scrollTop }; }) });
    async function turn19({ m19, parts }, dir) { const [ox, oy] = rootLoc(desk), y0 = Math.min(...parts.map(p => p.r[1])), y1 = Math.max(...parts.map(p => p.r[1] + p.r[3])), x0 = Math.min(...parts.map(p => p.r[0])), x1 = Math.max(...parts.map(p => p.r[0] + p.r[2])), cy = (y0 + y1) / 2;
      const g = h('div', 'gh19' + (m19 ? ' m19' : '')); g.setAttribute('aria-hidden', 'true'); g.inert = true; Object.assign(g.style, { left: x0 - ox + 'px', top: y0 - oy + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' });
      parts.forEach(p => { Object.assign(p.el.style, { position: 'absolute', left: p.r[0] - x0 + 'px', top: p.r[1] - y0 + 'px', width: p.r[2] + 'px', height: p.r[3] + 'px', margin: 0, overflow: 'hidden' }); [['display', p.d], ['grid-template-columns', p.cols], ['grid-template-rows', p.rows]].forEach(([k, v]) => p.el.style.setProperty(k, v, 'important')); g.appendChild(p.el); });
      desk.appendChild(g); parts.forEach(p => { p.el.scrollTop = p.sy; }); desk.classList.add('tn19'); const P = 'perspective(1800px) ';
      try { await A(g, [{ transform: P + 'rotateX(0deg)' }, { transform: `${P}rotateX(${90 * dir}deg)` }], 300, { easing: 'cubic-bezier(.11,0,.5,0)' }); } catch {} finally { g.remove(); desk.classList.remove('tn19'); }
      if (!alive) return; setTimeout(() => A(desk, [{ transform: 'none' }, { transform: 'translateY(2px)', offset: .3 }, { transform: 'none' }], 200, { easing: 'ease-out', fill: 'none' }), 300 / sp());
      const cash = desk.classList.contains('m19') ? null : dec.querySelector('.cash19'); /* your turn: your cash slides in from the right, under the rivals */
      A(cash, [{ transform: 'translateX(110%)' }, { transform: 'none' }], 480, { easing: F.EZ.out, fill: 'backwards' });
      await Promise.all([dec.querySelector('.r14-main'), you, commit].filter(e => e.offsetHeight && leftOf(e)).map(e => { const transformOrigin = `50% ${cy - rootLoc(e)[1]}px`; return A(e, [{ transform: `${P}rotateX(${-90 * dir}deg)`, transformOrigin }, { transform: `${P}rotateX(0deg)`, transformOrigin }], 300, { easing: 'cubic-bezier(.5,1,.89,1)', fill: 'none' }); })).catch(() => {}); }
    /* P3 (DEC-103): the receipt inside your cash card: one line per fuel with the price of every unit, and the total */
    const receipt19 = (s, b, tot) => `<div class="rc19" role="group" aria-label="Receipt"><ul>${RES.filter(r => b[r]).map(r => `<li>${fuel(r, 20)}<b class="num">${b[r]}×</b><b class="num">${eur(Q.buyCost(s, r, b[r], null, side))}</b></li>`).join('')}</ul><p><span>Total</span><b class="num">${eur(tot)}</b></p></div>`;
    /* DEC-105: your plants are chips in the thin band; a tap opens the full card above it, another tap anywhere closes it */
    let pop19 = null;
    function band19(on, fresh) { you.querySelector('.pop19')?.remove(); if (!on) pop19 = null; you.querySelectorAll('.mine-r .po[data-n]').forEach(po => { const n = po.dataset.n; if (!on) return;
        po.setAttribute('role', 'button'); po.tabIndex = 0; po.setAttribute('aria-expanded', String(pop19 === n)); po.setAttribute('aria-label', `Plant ${n}`);
        if (pop19 !== n) return; const c = h('div', 'pop19 mine-r'); const k = po.cloneNode(true); ['role', 'tabindex', 'aria-expanded'].forEach(a => k.removeAttribute(a)); c.appendChild(k); you.appendChild(c);
        c.style.left = Math.min(rootLoc(po)[0] - rootLoc(you)[0], you.offsetWidth - 300) + 'px'; if (fresh) A(c, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 220, { easing: F.EZ.out, fill: 'none' }); }); }
    if (R19) { const fit19 = () => { you.classList.remove('tt19'); const po = [...you.querySelectorAll('.mine-r:not(.pop19) .po')], last = po.at(-1); if (!last || !desk.classList.contains('m19')) return;
      let tight = po.some(p => p.scrollWidth > p.clientWidth + 1); /* a chip that would be cut shows its number only; a tap opens the card */
      if (!tight && !commit.querySelector('.wait6') && commit.childElementCount) { const [x, , w] = rootLoc(last); tight = x + w > rootLoc(commit)[0] - 8; /* GM-43: the empty slot counts, it used to run under Build */ }
      you.classList.toggle('tt19', tight); };
      new ResizeObserver(fit19).observe(commit); new MutationObserver(fit19).observe(you, { childList: true }); }
    if (R19) { const tap = (e) => { if (!desk.classList.contains('m19')) return; const n = e.target.closest('.you > .mine-r:not(.pop19) .po[data-n]')?.dataset.n || null; if (!n && !pop19) return; pop19 = n === pop19 ? null : n; band19(true, true); };
      root.addEventListener('click', tap); you.addEventListener('keydown', (e) => { if (desk.classList.contains('m19') && (e.key === 'Enter' || e.key === ' ') && e.target.closest('.po[data-n]')) { e.preventDefault(); const n = e.target.dataset.n; tap(e); you.querySelector(`.mine-r:not(.pop19) .po[data-n="${n}"]`)?.focus({ preventScroll: true }); } }); }
    /* hop: the red price marker jumps to the next price whenever units leave the market or go into your cart */
    const mk15 = {};
    function hopPM() { dec.querySelectorAll('.pm15').forEach(m => { const row = m.closest('[data-r]'); if (!row) return; const key = (m.closest('.ws13') ? 'w' : 'l') + row.dataset.r + (row.dataset.s || '');
      const cell = m.parentElement, i = [...cell.parentElement.children].indexOf(cell), [x, y] = rootLoc(m), was = mk15[key]; mk15[key] = { i, x, y };
      if (was && was.i !== i && !D.reduced) A(m, arcKF(was.x - x, R19 ? was.y - y : 0, 0, 0, 10), 400, { easing: 'linear' }); }); }
    /* a rival's purchase: the units they take leave the ladder and fly to their column */
    pre.resources = async (a) => { if (a.pid === ME) return; const s = St(); const sd = Q.sideFor(s, a.cart || {}, s.players[a.pid], a.side); const dst = strip.querySelector(`.rs6-c[data-pid="${a.pid}"]`); if (!dst) return; const flights = [], all = [];
      const fx = h('div', 'fx'); root.appendChild(fx);
      { const got = RES.filter(r => a.cart?.[r]).map(r => `${a.cart[r]} ${RES_BH[r].name.toLowerCase()}`); tick(got.length ? `Buys ${got.join(', ')}${NPR ? ` in the ${sd}` : ''} · €${RES.reduce((t, r) => t + (a.cart?.[r] ? Q.buyCost(s, r, a.cart[r], null, sd) : 0), 0)}` : IND ? 'Done buying this round' : 'Buys nothing'); }
      for (const r of RES) { const k = a.cart?.[r] || 0; if (!k) continue; const first = capOf(r, sd) - mkOf(s, sd)[r], key = sd === 'north' ? r + 'N' : r; const cells = [...dec.querySelectorAll(`.lr[data-r="${r}"][data-s="${sd}"] .lc i`)].slice(first, first + k);
        cells.forEach(c => c.classList.add('pick')); all.push(...cells.map(c => [c, r]));
        const row = dec.querySelector(`.lr[data-r="${r}"][data-s="${sd}"]`), co = s.players[a.pid].co; row?.scrollIntoView({ block: 'nearest' }); (took[key] ||= []).push({ co, k, cost: Q.buyCost(s, r, k, null, sd) });
        const w = h('span', '', tkRow(key)).firstElementChild; row?.querySelector('.lr-sp, .tk15w')?.replaceWith(w); if (w.isConnected) stamp(w.lastElementChild); }
      if (all.length) gate = holdRes;
      /* round 7: first the units they take light up in the market, then each lifts out and travels to their column */
      /* round 9: each unit lands in a free slot on the rival plant that burns it (the column's bought line if none fits) */
      await wait(fast() ? 120 : 1200); dst.scrollIntoView({ block: 'nearest', behavior: 'instant' }); /* q03, GM-72: in view before the slots are measured; a smooth scroll left the units flying to where the card had been */ const tgt = dst.querySelector('.rs6-b') || dst; const taken = new Set();
      const rp = s.players[a.pid], hold = Object.fromEntries(view().players[a.pid].plants.map(pl => [pl.n, pl.store])), ad = added(hold, splitFuel(E.PLANTS, rp, Object.fromEntries(RES.map(r => [r, rp.pool[r] + (a.cart?.[r] || 0)])), [hold]), a.cart || {}); /* the same split the card shows afterwards */
      const slotFor = (r) => { const n = Object.keys(ad).find(n => ad[n][r] > 0); if (!n) return; ad[n][r]--; return [...dst.querySelectorAll(`.pr[data-n="${n}"] .pr-f i:not(.on)`)].find(x => !taken.has(x)); };
      all.forEach(([c, r], i) => { const [x0, y0, w0] = rootLoc(c); const sl = slotFor(r); if (sl) taken.add(sl); const [tx, ty, tw, th] = rootLoc(sl || tgt); const tok = h('i', 'fly fly7', fuel(r, 18)); tok.style.setProperty('--c', CO_BH[s.players[a.pid].co].col); Object.assign(tok.style, { left: x0 + 'px', top: y0 + 'px', width: w0 + 'px', height: w0 + 'px' }); fx.appendChild(tok);
        const k = sl ? tw / w0 : .8, dx = tx + tw / 2 - x0 - w0 / 2, dy = ty + (sl ? th / 2 : 6) - y0 - w0 / 2;
        { const kf = arcKF(0, 0, dx, dy, Math.min(90, Math.max(24, Math.hypot(dx, dy) * .18)), 1, k); F.trail(tok, kf, { duration: 1000 / sp(), delay: i * 400 / sp(), easing: 'linear', fill: 'both' }); }
        flights.push(A(tok, arcKF(0, 0, dx, dy, Math.min(90, Math.max(24, Math.hypot(dx, dy) * .18)), 1, k), 1400, { delay: i * 550, easing: 'linear' }).then(() => { if (sl) { sl.classList.add('on'); sl.innerHTML = fuel(r, 14); A(sl, [{ transform: 'translateY(3px) scale(1.4,1.2)', background: PAL.yellow }, { transform: 'none' }], 260); /* DEC-196 M3 for rivals: same squash, the socket gives */ } tok.remove(); }));
        setTimeout(() => { c.classList.remove('pick'); c.className = 'sold took'; c.innerHTML = fuel(r, 16, 'empty'); }, (i * 400 + 150) / sp()); });
      await Promise.all(flights); fx.remove(); await wait(fast() ? 0 : 600); };
    /* a chip is printed onto the row: its colour rule drops in, then the ink wipes across from it */
    const stamp = (el) => { if (D.reduced) return; A(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 calc(100% - 5px) 0 0)', offset: .3 }, { clipPath: 'inset(0)' }], 520, { easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' }); };
    const holdRes = () => new Promise(res => { commit.className = 'commit one'; commit.innerHTML = `<button class="btn go brief13">Your turn · buy fuel ${arrow}</button>`;
      const b = commit.querySelector('.brief13'); const go = () => { if (!T.brief) return; T.brief = null; Object.keys(took).forEach(r => took[r] = []); res(); }; b.onclick = go; T.brief = go; setTimeout(() => b.focus({ preventScroll: true }), 40); });
    post.resources = async (a, ev) => { const e = ev.find(x => x.type === 'ResourcesBought'); if (!e) return; const co = St().players[e.pid].co; bought[e.pid] = e.got; RES.forEach(r => { if (e.got[r]) (hist[e.side === 'north' ? r + 'N' : r] ||= []).push({ co, k: e.got[r] }); });
      if (e.pid !== ME) { render(); await A(strip.querySelector(`.rs6-c[data-pid="${e.pid}"] .rs6-b`), [{ background: PAL.yellow }, { background: 'transparent' }], 600); } };
  }

  /* ================= BUILD ================= */
  if (phase === 'build') {
    /* round 9: you build one city at a time. Tap a city (or its row): the camera moves in on the route and its cost.
       Build lays the line and the house at once and you can go on; Done ends your turn. City names appear only on the
       city you look at, the city it connects from, and what you have built this turn. */
    /* round 14: several cities can be chosen at once (their routes pulse together) and built in one go */
    let built = [], sel = [], focus = null, opts = [], routes = {}; const shown = new Set(); let busyB = false;
    const simOf = (list) => { const Tt = JSON.parse(JSON.stringify(C.ES)); const p = Tt.players[ME]; for (const c of list) { p.cities.push(c); (Tt.owners[c] ??= []).push(ME); } if (Tt.round === 1 && p.cities.length >= 2) p.jumpUsed = true; return Tt; }; // Japan: round 1 allows two houses, the second is the jump; no third offered
    const adjIn = (Tt, id) => (E.ADJ[id] || []).filter(([to]) => Q.activeIds(Tt).includes(to)).length;
    const left = () => St().players[ME].money - [...built, ...sel].reduce((a, x) => a + x.cost, 0);
    const optsFor = (list) => { const Tt = simOf(list); const p = Tt.players[ME]; let all = Q.buildOptions(Tt, p);
      if (!p.cities.length) all = all.slice().sort((x, y) => adjIn(Tt, y.city) - adjIn(Tt, x.city) || (x.city < y.city ? -1 : 1));
      return { all, Tt, p }; };
    /* round 18 (q31, DEC-080): the cities you were heading for (your four cheapest once you have a network), taken before your turn */
    const plan18 = St().players[ME].cities.length && !(C.humans?.size > 1) ? new Set(optsFor([]).all.slice(0, 4).map(x => x.city)) : new Set(); const sniped18 = [];
    const cityName = (id) => DE.cities.find(c => c.id === id)?.name || id;
    function recompute() { const { all, Tt, p } = optsFor([...built, ...sel].map(x => x.city));
      opts = all.slice(0, 10); routes = {}; opts.forEach(x => routes[x.city] = Q.linkPath(Tt, p, x.city)); [...built, ...sel].forEach(x => routes[x.city] = x.route); }
    /* removing a choice re-prices every later one (a shared route gets cheaper or dearer); one that no longer fits drops out */
    const reprice = (ids) => { sel = []; for (const id of ids) { const { all, Tt, p } = optsFor([...built, ...sel].map(x => x.city)); const x = all.find(c => c.city === id); if (x && x.cost <= left()) sel.push({ ...x, route: Q.linkPath(Tt, p, id) }); } };
    const fromOf = (id) => routes[id]?.[0]?.[0];
    /* user 2026-12-17: a city whose slots are still shut at this stage (Japan, Baden-Württemberg) is listed last with the reason; a tap says it again */
    const closed = () => Q.activeIds(St()).filter(c => Q.openSlots(St(), c) === 0).map(c => ({ city: c, at: (E.X.cityx?.[c]?.steps || []).findIndex(n => n > 0) + 1 })).filter(x => x.at > St().step);
    const lockWhy = (id) => flash(`${CITY[id].name} opens in Stage ${closed().find(x => x.city === id)?.at}. Until then no company can build there.`);
    const lockRow = (x) => `<li><button class="op no lk18" data-lk="${x.city}" aria-disabled="true"><b class="op-i num">×</b><span class="op-n">${CITY[x.city].name}</span><span class="op-d">opens in Stage ${x.at}</span></button></li>`;
    const row = (x, i, isSel) => { const can = i >= 0 || isSel || x.cost <= left(); const f = fromOf(x.city);
      return `<li><button class="op${i >= 0 ? ' on' : ''}${isSel ? ' sel14' : ''}${can ? '' : ' no'}${focus === x.city ? ' foc' : ''}" data-c="${x.city}"${can && i < 0 ? '' : ' aria-disabled="true"'} aria-pressed="${!!isSel}"><b class="op-i num">${i >= 0 || isSel ? '✓' : ''}</b><span class="op-n">${CITY[x.city].name}</span><span class="op-d">${i >= 0 ? 'built this turn' : f ? `from ${CITY[f].name} · line ${x.conn} + city ${x.slot}` : `first city · ${x.slot}`}</span><b class="num op-c">${x.cost}</b></button></li>`; };
    const step2Note = () => { const s = St(); if (s.step !== 1) return ''; const lim = Q.rules(s).s2; const top = Math.max(...s.seq.map(pid => s.players[pid].cities.length + (pid === ME ? built.length + sel.length : 0)));
      return top >= lim ? `<p class="s2n14"><b>Step 2 starts after this build phase.</b> A company has ${top} cities, but until every company has built, each city still takes only one company.</p>` : ''; };
    const showSel = () => { W.preview(sel.flatMap(x => x.route || [])); W.mark?.(sel.map(x => x.city)); };
    /* LS06: one instrument, three characters. The stage opens the next building slot of every city; its price is printed when it opens (10 → 15 → 20) */
    const stepInst = () => { const st = St().step || 1; return `<div class="st16" role="button" tabindex="0" aria-label="Stage ${st} of 3: ${st} ${st === 1 ? 'company' : 'companies'} per city">${[10, 15, 20].map((p, i) => `<span class="${i < st ? 'on' : ''}${i === st - 1 && C._st16 !== st ? ' new' : ''}"><b class="num">${i < st ? '€' + p : ''}</b></span>`).join('')}<small>Stage ${st}</small></div>`; };
    /* DEC-138 (GM-25): the field on a rival's turn. Who builds, what they hold, and each city as it lands with its price (newest first) */
    const dossier = (pid, got = [], cash = St().players[pid].money, none = false) => { const p = St().players[pid], c = CO_BH[p.co];
      return `<div class="bld-w" style="--c:${c.col};--k:${c.ink || '#FFFFFF'}"><div class="rd-h">${coMark(p.co, 40)}<b>${c.name}</b></div>
        <div class="rd-figs"><div><small>Cash</small><b class="num" data-roll="cash${pid}">${eur(cash)}</b></div><div><small>Powers / cities</small><b class="num" data-roll="rdc${pid}">${Q.capacity(p)} / ${liveC[pid] ?? p.cities.length}</b></div></div>
        <p class="rd-t"><span>${got.length ? 'Built this turn' : none ? 'Builds nothing' : 'Choosing where to build'}</span>${got.length ? `<b class="num" data-roll="rdt${pid}">${eur(got.reduce((t, x) => t + x.cost, 0))}</b>` : ''}</p>
        <ul class="rd-l">${got.map(x => `<li><i></i><span>${cityName(x.city)}</span><b class="num">${eur(x.cost)}</b></li>`).join('')}</ul>
        <div class="rd-pl">${p.plants.map(n => `<span><small>Plant</small><b class="num">${pn(n)}</b></span>`).join('')}</div></div>`; };
    const showDossier = (...x) => { const el = dec.querySelector('.bld-w'); if (el) el.outerHTML = dossier(...x); };
    const pg25 = { page: 0 }; /* options page; a pick moves the chosen city to the top, so it resets */
    render = () => { const s = St(), a = E.actor(s), mine = a === ME;
      if (!mine) { pins.replaceChildren(); tags.replaceChildren(); setReach(null); nameInfo = {}; drawNames(); dec.innerHTML = `${head(`${nameOf(s.players[a].co)} builds`)}${dossier(a)}`; waiting(a); return; }
      recompute(); const l = left(); const reach = opts.filter(x => x.cost <= l).length; const tot = sel.reduce((a2, x) => a2 + x.cost, 0);
      dec.innerHTML = `${head(built.length ? `${built.length} built · go on or finish` : 'Grow your grid', sel.length ? null : 'Tap cities on the map or here. Pick several.')}${stepInst()}<div class="budget"><span class="lbl">Budget</span><b class="num" data-roll="budget">${eur(l)}</b>${sel.length ? `<span class="tot15" aria-live="polite"><small>${sel.length} ${sel.length === 1 ? 'city' : 'cities'} · total</small><b class="num" data-roll="tot">${eur(tot)}</b></span>` : `<span>${reach} ${reach === 1 ? 'city' : 'cities'} within reach</span>`}</div>${step2Note()}
        <ol class="opts">${[...sniped18.map(x => `<li class="sn18" style="--c:${CO_BH[x.co].col}"><s>${cityName(x.city)}</s><span>taken by ${nameOf(x.co)}</span></li>`), ...built.map((x, i) => row(x, i)), ...sel.map(x => row(x, -1, true)), ...opts.filter(x => !sel.some(y => y.city === x.city)).map(x => row(x, -1)), ...closed().map(lockRow)].join('')}</ol>`;
      pageList(dec.querySelector('.opts'), pg25, 'Cities');
      dec.querySelectorAll('.op:not(.on):not(.lk18)').forEach(b => b.onclick = () => pick(b.dataset.c));
      dec.querySelectorAll('.lk18').forEach(b => b.onclick = () => lockWhy(b.dataset.lk));
      { const st = dec.querySelector('.st16'), lim = Q.rules(St()).s2, n = St().step || 1; const say = () => flash(n === 1 ? `Stage 1: each city takes one company. Stage 2 starts when a company reaches ${lim} cities.` : n === 2 ? 'Stage 2: each city takes up to two companies. Stage 3 starts when the Stage 3 card appears in the plant market.' : 'Stage 3: each city takes up to three companies.');
        if (st) { st.onclick = say; st.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(); } }; }
        const bd = dec.querySelector('.budget'); if (bd && !sel.length) bd.onclick = () => flash('Cities you can connect to and afford this turn. Closed cities and ones above your budget are not counted.'); }
      { const nw = dec.querySelector('.st16 .new'); if (nw && !D.reduced) A(nw.firstElementChild, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 420, { delay: 300 }); C._st16 = St().step || 1; }
      const lbl = sel.length === 1 ? `Build ${CITY[sel[0].city].name} · ${eur(tot)}` : sel.length ? `Build ${sel.length} cities · ${eur(tot)}` : 'Choose a city';
      
      setCommit(built.length ? 'Done' : 'Pass', lbl, () => done(), () => buildOne(), { go: !sel.length || busyB, ghost: busyB, arm: built.length ? null : 'Tap again' });
      
      drawPins(); };
    /* placement close-up: low and from the side, like the placement prototype; the frame's screen-up offset turns with the yaw */
    const side = (f, k) => { const y = -.5, o = .7 * W.K, cz = f.tz - o; return { ...f, tx: f.tx + Math.sin(y) * o, tz: cz + Math.cos(y) * o, yaw: y, pitch: .6, dist: Math.max(4.6 * W.K, f.dist * k) }; };
    const near = async (ids, ms = 750) => { await cam.fly(side(W.frameIds(ids, asp()), .45), ms); };
    function pick(id) { if (busyB) return; pg25.page = 0;
      if (sel.some(x => x.city === id)) { reprice(sel.map(x => x.city).filter(c => c !== id)); focus = sel.at(-1)?.city || null; showSel(); render(); if (!sel.length) { W.clearPreview(); overview(); } return; }
      const x = opts.find(c => c.city === id); if (!x || x.cost > left()) { flash('Not enough money for that city'); refuse(id, x); return; }
      sel.push({ ...x, route: routes[id] || [] }); focus = id; showSel(); render();
      const ids = [...new Set(sel.flatMap(y => y.route.length ? y.route.flat() : [y.city]))]; near(ids.length ? ids : [id]); }
    /* q38: a route you cannot pay blinks twice on the map (in its usual look) and its cost nudges; the map's design is unchanged */
    async function refuse(id, x) { const row = dec.querySelector(`.op[data-c="${id}"]`); if (row) { A(row, [{ background: PAL.red, color: PAL.white }, { background: '', color: '' }, { background: PAL.red, color: PAL.white }, { background: '', color: '' }], 520, { easing: 'steps(1, end)', fill: 'none' }); F.refuse(row.querySelector('.op-c')); }
      if (!x || D.reduced) return; const rt = routes[id] || []; for (let i = 0; i < 2; i++) { W.preview(rt); await wait(130); W.preview(sel.flatMap(y => y.route || [])); await wait(130); } }
    const overview = () => { const p = St().players[ME]; const ids = [...p.cities, ...built.map(x => x.city), ...opts.map(x => x.city)]; return cam.fly(W.frameIds(ids.length ? ids : opts.map(x => x.city), asp()), 900); };
    let reachKey = null; const setReach = (set) => { const k = set ? [...set].sort().join() : ''; if (k === reachKey) return; reachKey = k; W.reach(set); };
    function drawPins() { pins.replaceChildren(); tags.replaceChildren(); const l = left(); const sr = sel.flatMap(x => x.route || []);
      { const rt = new Set(sr.map(([a, b]) => [a, b].sort().join())); const net = new Set([...St().players[ME].cities, ...built.map(x => x.city), ...sel.map(x => x.city)]);
        W.lines.forEach(L => { if (!L.on || L.co || rt.has([L.a, L.b].sort().join()) || (net.size && !net.has(L.a) && !net.has(L.b))) return; const t = h('span', `tag cost12 ${L.cost <= 10 ? 'lo14' : L.cost <= 16 ? 'mid14' : 'hi14'}`, `<span class="num">${L.cost}</span>`); t._l = L; /* round 14: the shape tells the price class */ tags.appendChild(t); }); }
      sr.forEach(([a, b]) => { const L = W.lines.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); if (!L || L.co) return; const t = h('span', 'tag route', `<span class="num">${L.cost}</span>`); t._l = L; tags.appendChild(t); });
      nameInfo = {}; built.forEach(x => nameInfo[x.city] = { cls: 'mine', pri: 2 });

      sel.forEach(x => nameInfo[x.city] = { cost: x.cost, bare: true, cls: 'opt foc', pri: 6, click: () => pick(x.city) }); /* round 16 (DEC-033): the list names the city; the map shows its price */
      opts.forEach(x => { if (sel.some(y => y.city === x.city) || x.cost > l) return; /* only what you can still afford gets a plate */
        nameInfo[x.city] = { cost: x.cost, bare: true, cls: 'opt', pri: 3, click: () => pick(x.city) }; });
      closed().forEach(x => { nameInfo[x.city] = { cost: '×', cls: 'lk18', pri: 1, click: () => lockWhy(x.city) }; }); /* a shut city is tappable on the map too */
      setReach(new Set([...St().players[ME].cities, ...built.map(x => x.city), ...sel.map(x => x.city), ...opts.filter(x => x.cost <= l).map(x => x.city)])); drawNames(); }
    /* lay one route and its city on the map, with the camera close; nothing is sent to the rules until Done */
    async function lay(co, city, path) { nameInfo = {}; drawNames(); /* round 16 (DEC-033): no names while a city is built; the build itself has the stage */
      /* DEC-223 (N1 "Line first"): the route shows, the wire arrives, then the city it was built for, and the current runs into it: cause before effect */
      if (path.length) { W.preview(path); await wait(D.reduced ? 0 : fast() ? 120 : 420); }
      let last = null;
      for (const [x, y] of path) { const L = W.lines.find(l => (l.a === x && l.b === y) || (l.a === y && l.b === x)); if (L && L.co) continue; await W.build(co, x, y, false); last = [x, y]; }
      W.clearPreview(); await wait(D.reduced ? 0 : 60); await W.build(co, null, city);
      if (last) await W.flow(last, co, { [last[0]]: 0 }); }
    const bump = (pid, n) => { liveC[pid] = n; drawOrder(); const d = pid === ME && you.querySelector('[data-cities]'); if (d) { d.textContent = n; A(d, [{ transform: 'scale(1.5)', color: PAL.red }, { transform: 'none' }], 420); }
      const b = ob.querySelector(`.pl[data-pid="${pid}"] [title="Cities"]`); if (b) A(b, [{ transform: 'scale(1.6)', background: PAL.yellow }, { transform: 'none', background: 'transparent' }], 520); };
    let endOk = false;
    async function buildOne() { if (!sel.length || busyB || left() < 0) return; busyB = true;
      /* DEC-136: before these cities go down, say that they end the game; Cancel leaves the board as it was */
      { const a = { type: 'BUILD', pid: ME, cities: [...built, ...sel].map(x => x.city) }, trig = !endOk && endgameCheck(E, C.ES, a);
        if (trig && trig.kind === 'cities') { if (!(await endNotice(root, C, trig, { own: true, ES: E.apply(C.ES, a).state }))) { busyB = false; return; } endOk = true; } } const co = me().co; const m0 = left() + sel.reduce((a, x) => a + x.cost, 0);
      commit.querySelectorAll('button').forEach(b => b.disabled = true); pins.replaceChildren(); tags.replaceChildren(); W.clearPreview(); W.mark?.([]); setReach(null);
      const todo = sel; sel = []; focus = null;
      for (const x of todo) { const route = x.route || []; const ids = [...new Set(route.flat())]; if (todo.length > 1) await near(ids.length ? ids : [x.city], 500); /* one city: picking it already framed it, so the build follows without a second camera move */
        await lay(co, x.city, route); built.push(x); shown.add(x.city); bump(ME, St().players[ME].cities.length + built.length); }
      you.querySelector('[data-cash]').innerHTML = eur(left()); await wait(D.reduced ? 0 : 500);
      await wait(250); busyB = false; render(); if (!sel.length) overview(); /* the next city is already picked: the camera stays with it */ }
    async function done() { if (busyB) return; const list = built.map(x => x.city);
      { const a = { type: 'BUILD', pid: ME, cities: list }, trig = endgameCheck(E, C.ES, a); if (trig?.kind === 'idle') { busyB = true; const go = await endNotice(root, C, trig, { own: true, ES: E.apply(C.ES, a).state }); busyB = false; if (!go) return; } }
      sel = []; focus = null; pins.replaceChildren(); tags.replaceChildren(); W.clearPreview(); W.mark?.([]); setReach(null); nameInfo = {}; drawNames(); human({ type: 'BUILD', cities: list }); }
    post.build = async (a, ev) => { const cs = ev.filter(x => x.type === 'CityConnected'); if (!cs.length) { if (a.pid !== ME) { tick('Builds nothing'); showDossier(a.pid, [], undefined, true); } return; } const co = St().players[a.pid].co;
      if (a.pid === ME && cs.every(c => shown.has(c.city))) { built = []; shown.clear(); delete liveC[ME]; drawOrder(); nameInfo = {}; drawNames(); await cam.fly(homeFrame(), 900); return; }
      let n = St().players[a.pid].cities.length - cs.length; bump(a.pid, n);
      /* the money leaves city by city, so the field and the map tell the same story */
      const got = []; let cash = St().players[a.pid].money + cs.reduce((t, c) => t + c.cost, 0); if (a.pid !== ME) showDossier(a.pid, got, cash); if (a.pid !== ME) tick(cs.length ? `Builds ${cs.length} ${cs.length === 1 ? 'city' : 'cities'} · €${cs.reduce((t, c) => t + c.cost, 0)}` : 'Builds nothing');
      W.rival?.(a.pid !== ME);
      for (const c of cs) { if (a.pid === ME && shown.has(c.city)) { bump(a.pid, ++n); continue; } const path = c.path || []; const ids = path.length ? [...new Set(path.flat())] : [c.city]; void ids; const f = W.frameIds([c.city], asp()); await cam.fly(side(f, .5), fast() ? 500 : 800); /* user, 10 Dec: the camera always closes in on the new city itself, rivals' builds too */ await lay(co, c.city, path); bump(a.pid, ++n);
        if (a.pid !== ME) { got.unshift(c); cash -= c.cost; showDossier(a.pid, got, cash); A(dec.querySelector('.rd-l li'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 400); }
        if (a.pid !== ME && plan18.has(c.city) && !optsFor([]).all.some(x => x.city === c.city)) { plan18.delete(c.city); sniped18.push({ city: c.city, co }); tick(`Takes ${cityName(c.city)}, a city on your way`); await snipe18(c.city, co); } }
      W.rival?.(false);
      { const s = St(); /* user, 22 Dec: a rival who triggers Stage 2 gets a stamp on the board, not just a line in the ticker */ if (a.pid !== ME && s.step === 1 && !T._s2said && s.players[a.pid].cities.length >= Q.rules(s).s2) { T._s2said = true; tick('Stage 2 starts after this build phase'); await snipe18(cs[cs.length - 1].city, co, 'Stage 2 next', `${nameOf(co)} has ${s.players[a.pid].cities.length} cities`); } }
      delete liveC[a.pid]; built = a.pid === ME ? [] : built; await wait(fast() ? 150 : 500); nameInfo = {}; drawNames(); drawOrder(); await cam.fly(homeFrame(), 900); };
    T.enter = async () => { const p = St().players[ME]; if (p.cities.length) { recompute(); await cam.fly(W.frameIds([...p.cities, ...opts.map(x => x.city)], asp()), 1000); } };
    /* the stamp over the city: a red-bordered plate in the rival's colour drops on, holds, then lifts away */
    async function snipe18(id, co, t, sub) { const p = W.project(id); const st = h('div', 'sn18-st', `<b>${t || 'Taken'}</b><span>${sub || `${cityName(id)} · ${nameOf(co)}`}</span>`); st.style.setProperty('--c', CO_BH[co].col); st.style.setProperty('--k', CO_BH[co].ink || '#FFFFFF');
      Object.assign(st.style, { left: p.x + 'px', top: p.y + 'px' }); world.appendChild(st);
      await A(st, [{ transform: 'translate(-50%, -150%) scale(1.4) rotate(-6deg)', opacity: 0 }, { transform: 'translate(-50%, -110%) scale(.96) rotate(-4deg)', opacity: 1, offset: .6 }, { transform: 'translate(-50%, -110%) rotate(-4deg)', opacity: 1 }], D.reduced ? 0 : 320, { easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      await wait(fast() ? 500 : 1400); await A(st, [{ opacity: 1 }, { opacity: 0 }], 220, { fill: 'forwards' }); st.remove(); }
    T.pick = pick; T.buildOne = buildOne; T.done = done;
  }

  /* ================= POWER ================= */
  if (phase === 'power') { W.mono?.(true, 900); const plan20 = mountPlan(world, W, cam, asp); { const f0 = W.onFrame; W.onFrame = () => { f0(); plan20.sync(); }; } /* the whole phase plays at dusk (user, 10 Dec); the next phase builds a fresh board in daylight */
    let use = null, useFor = null; let o2 = null, pay = 0, burnOf = {}, plan = null; let sellU = null; /* DEC-054: Australia's mines sell or hold only when you say so */
    const calc = () => { const P = St().players[ME]; const list = P.plants.filter(n => use.has(n)); o2 = (list.length && Q.powerOptions(St(), P, list)) || { powered: 0 }; pay = PAY[Math.min(o2.powered, 20)];
      plan = o2.use ? burnPlan(E.PLANTS, P, { ...Object.fromEntries(me().plants.map(pl => [pl.n, pl.store])), ...(me().wh ? { w: me().wh } : {}) }, list, o2.use, !Q.fluxU(P)) : null; burnOf = plan?.by || {}; };
    /* round 15 (review: "cash-out track should be braver, less squeezed"; "show built cities against the chosen plants"): one house per
       city you own, lit when the chosen plants reach it; dashed squares are capacity beyond your network; the income is the big number */
    /* round 15, second pass ("think of a new approach"): the income table itself, as a staircase. Step i is what i powered
       cities pay; your cities are solid steps with a house, capacity beyond your network is hatched, the lit steps are yellow */
    const payRow = (tgt, n, cap = 0, pot = 0) => { const lit = Math.min(20, Math.max(0, tgt)), end = Q.rules(St()).end, last = Math.min(20, Math.max(end, n)), top = PAY[last]; /* the last bar is the game-end target (15/17/…), so the scale reads at a glance; was 13+ steps (DEC-201) */
      const step = (i) => `<span class="${i ? 'pc' : 'pc0'}${i && i <= lit ? ' tgt' : ''}${i > lit && i <= pot ? ' gh' : ''}${i && i === pot ? ' pot' : ''}${i === last ? ' fin' : ''}" style="--h:${(PAY[i] / top * 100).toFixed(1)}%"><em class="num">${PAY[i]}</em>${i === last || (i % 5 === 0 && last - i > 1) ? `<u class="num">${i}</u>` : ''}</span>`;
      return `<div class="pay pw16" role="img" aria-label="${lit} of ${n} cities powered, income ${PAY[lit]}"><span class="lbl pw21-t">Income by powered cities</span><div class="pw15-h">${Array.from({ length: last + 1 }, (_, i) => step(i)).join('')}</div>
        <div class="pw15-i"><span class="lbl">${lit} of ${n} ${n === 1 ? 'city' : 'cities'} lit${pot > lit ? ` · could light ${pot}` : ''}${cap > n ? ` · ${cap - n} spare` : cap && cap < n ? ` · ${n - cap} short` : ''}</span><b class="num">${eur(PAY[lit])}</b></div></div>`; };
    /* GM-69 (DEC-164): while rivals power, the free space is the payday ledger: one row per company, filled in as each is paid */
    const ledger = (s, a) => { const paid = {}; C.log.forEach(L => L.round === R0 && (L.ev || []).forEach(e => { if (e.type === 'IncomePaid') paid[e.pid] = e.income; }));
      return `<div class="pd19"><h3>Payday</h3><ol>${s.players.map(p => { const got = s.powered.includes(p.id); return `<li class="${p.id === a ? 'now' : got ? 'done' : ''}"><i style="background:${CO_BH[p.co].col}" aria-hidden="true"></i><span>${nameOf(p.co)}</span>${p.id === ME ? '<em>You</em>' : ''}<b class="num">${got ? `+${eur(paid[p.id] ?? PAY[Math.min(p.lastPowered || 0, 20)])}` : ''}</b></li>`; }).join('')}</ol></div>`; };
    /* GM-128 (concept C): a plant's tank as tactile tokens: what it holds stands in its sockets, what it burns this turn is lifted */
    const tokens = (n, on) => { const q = E.PLANTS[n]; if (!q.need) return '<em>free</em>'; const pl = me().plants.find(x => x.n === n); const bn = on ? [...(burnOf[n] || [])] : [];
      const it = RES.flatMap(r => Array(pl?.store?.[r] || 0).fill(r)).map(r => { const k = bn.indexOf(r); if (k >= 0) bn.splice(k, 1); return [r, k >= 0]; }); bn.forEach(r => it.push([r, true]));
      const out = it.map(([r, b]) => `<i class="${b ? 'on' : 'st'}" data-r="${r}">${fuel(r, 16)}</i>`); while (out.length < (q.store ?? q.need * 2)) out.push('<i class="e"></i>'); return out.join(''); };
    render = (lag) => { const s = St(), a = E.actor(s), mine = a === ME; const P = s.players[ME]; clearTimeout(T._pl); lag = typeof lag === 'number' ? lag : 0;
      if (!mine) { W.previewLit?.([]); const done = s.powered.includes(ME); dec.innerHTML = `${head(done ? 'Your cities are powered' : 'Power your cities')}${ledger(s, a)}${payRow(s.powered.includes(a) ? s.players[a].lastPowered : 0, s.players[a].cities.length)}`; waiting(a); return; } /* the staircase follows the rival being paid, not your own cities */
      if (!use || useFor !== ME) { use = new Set(); useFor = ME; sellU = null; } /* round 14: every plant starts switched off; you charge each one up. Hot-seat: per person */ calc(); const best = Q.bestPower(s, P); const pot = best.length ? (Q.powerOptions(s, P, best)?.powered || 0) : 0; /* GM-131: how many cities the fuel you hold could power */ const lit = P.cities.slice(0, o2.powered), could = P.cities.slice(o2.powered, pot);
      lag ? T._pl = setTimeout(() => W.previewLit?.(lit, P.co, could), lag) : W.previewLit?.(lit, P.co, could); /* DEC-199 S4: the board lights the cities the chosen plants reach (DEC-213: after the relay has seated the fuel) and tints the ones your fuel could still light */ /* DEC-169: most cities for the fewest units of fuel */
      /* GM-141 (DEC-220, V4b "Wiring"): each plant is a module on the real plant art: colour ground and motif, number, the rule (fuel in, cities out),
         a firebox that goes dark when it burns, a switch and a wire that gets thicker with the cities it lights; the wires meet in one bus above the income staircase.
         Up to 3 plants stand side by side; 4 or more are rows (6+ tighter). The markup keys (.pw-r, .pw-st i.on) stay, so the charge-up motion is unchanged. */
      const nP = P.plants.length, lastOn = Math.max(-1, ...P.plants.map((n, i) => use.has(n) ? i : -1));
      const mod = (n) => { const on = use.has(n), q = E.PLANTS[n], t = PLANT_BH[q.type], c = q.cities + (P.sub === n ? 1 : 0), dead = !on && !!q.need && !Q.powerOptions(St(), P, [n]);
        return `<button class="pw-r pwt pv-p${on ? ' on' : ''}${dead ? ' dead' : ''}" aria-pressed="${on}" data-n="${n}" style="--bg:${t.bg};--k:${t.ink};--w:${c}" aria-label="Plant ${n}: ${on ? 'on' : dead ? 'no fuel' : 'off'}, powers ${q.cities} ${q.cities === 1 ? 'city' : 'cities'}"><span class="po-top pv-t">${motif(q.type)}<b class="po-n num">${pn(n)}</b></span><span class="pv-sp num">${q.mine ? `×${q.cities}` : q.need ? `${q.need}● → ⌂${c}` : `⌂${c}`}</span><span class="pw-st pv-fb" aria-label="${on ? 'burns' : 'holds'} ${q.need || 0} fuel">${q.need ? tokens(n, on) : '<em>free</em>'}${dead ? '<em class="pv-no">no fuel</em>' : ''}</span><span class="pv-bn">${on && q.need ? `−${q.need} fuel` : ''}</span><span class="pv-sw" aria-hidden="true"><i></i></span><span class="pv-wr" aria-hidden="true"></span></button>`; };
      const foot = `<div class="pw15-foot">${nP ? `<button class="pw20-best"${best.length && !(best.length === use.size && best.every(n => use.has(n))) ? '' : ' disabled'}>Best setup</button><button class="pw22-all" aria-label="Power all: switch on every plant you have fuel for"${P.plants.some(n => !use.has(n)) ? '' : ' disabled'}>All plants</button>` : ''}</div>`;
      dec.innerHTML = `<div class="pv-ttl">${head('Power your cities', use.size ? 'Tap a plant to switch it off again.' : 'Every plant is off. Tap one to charge it up.')}${foot}</div><div class="pw pv ${nP > 3 ? 'pv-row' : 'pv-mod'}${nP > 5 ? ' dense' : ''}" role="group" aria-label="Your plants" style="--n:${nP};--p:${nP ? (lastOn + 1) / nP * 100 : 0}%">${P.plants.map(mod).join('') || '<p class="d-p">No plants: you earn the base income.</p>'}<i class="pv-bus${use.size ? ' lit' : ''}" aria-hidden="true"></i></div>
        ${payRow(o2.powered, P.cities.length, o2.cities || 0, pot)}${umRow(s, P)}`;
      dec.querySelectorAll('.um17-b').forEach(b => b.onclick = () => { sellU = b.dataset.s === '1'; render(); });
      /* round 14: Power all charges the best set of plants itself, one after another, with the same charge-up as a tap */
      const all = dec.querySelector('.pw22-all'); if (all) all.onclick = async () => { if (T._chg || T._all) return; T._all = true; all.disabled = true; 
        try { for (const n of P.plants) { if (use.has(n) || !Q.powerOptions(St(), P, P.plants.filter(k => use.has(k) || k === n))) continue; const b = dec.querySelector(`.pw-r[data-n="${n}"]`); if (!b || !alive) break; await b.onclick(); await new Promise(r => setTimeout(r, D.reduced ? 0 : 180)); } } finally { T._all = false; } };
      /* DEC-169: Best setup drains the plants that are not needed first (always legal), then charges the rest; you can still adjust */
      const bs = dec.querySelector('.pw20-best'); if (bs) bs.onclick = async () => { if (T._chg || T._all) return; T._all = true; bs.disabled = true;
        try { for (const n of [...[...use].filter(k => !best.includes(k)), ...best.filter(k => !use.has(k))]) { const b = dec.querySelector(`.pw-r[data-n="${n}"]`); if (!b || !alive) break; await b.onclick(); await new Promise(r => setTimeout(r, D.reduced ? 0 : 180)); } } finally { T._all = false; if (alive && dec.querySelector('.pw20-best')) render(); } };
      dec.querySelectorAll('.pw-r').forEach(b => b.onclick = async () => { if (T._chg) return; const n = +b.dataset.n; const nx = new Set(use); const on = !nx.has(n); on ? nx.add(n) : nx.delete(n); const list = P.plants.filter(k => nx.has(k));
        if (list.length && !Q.powerOptions(St(), P, list)) { flash('Not enough fuel for that'); A(b, [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 260); return; }
        /* DEC-213 (GM-131, Plant Switch Studio E, Relay): the card presses 2 px, the fuel clunks into its burn position one unit at a time,
           then the house lamps in the card light in sequence; the board and the staircase follow the lamps. Switching off is a quick press and release. */
        T._chg = true; const rm = D.reduced, q = E.PLANTS[n], base = on && !rm ? (q.need || 0) * 85 + 100 : 0, was = o2.powered, wasPay = pay;
        if (!rm) await A(b, [{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }], 70, { easing: 'ease-out' });
        use = nx; render(base);
        const buzz = (ms, p) => setTimeout(() => navigator.vibrate?.(p), ms); /* haptic cue points (no sound): contact, clunk per unit, lamp */
        const nb = dec.querySelector(`.pw-r[data-n="${n}"]`), hs = [...dec.querySelectorAll('.pw15-h .pc')], ib = dec.querySelector('.pw15-i b'); let total = 0;
        if (!rm && on && nb) { buzz(0, [4]);
          [...nb.querySelectorAll('.pw-st i.on')].forEach((t, i) => { A(t, [{ transform: 'translateY(0)' }, { transform: 'translateY(5px)', offset: .55 }, { transform: 'translateY(2px)', offset: .78 }, { transform: 'translateY(3px)' }], 220, { delay: 30 + i * 85, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'backwards' }); buzz(30 + i * 85 + 120, [10]); });
          const ic = [...nb.querySelectorAll('.pw15-sw .city-ic')]; ic.forEach((c, i) => A(c, [{ opacity: .25, filter: 'grayscale(1)' }, { opacity: 1, filter: 'none' }], 90, { delay: base + i * 60, fill: 'backwards' })); buzz(base, [8]); total = base + ic.length * 60 + 120; }
        else if (!rm) total = 60;
        for (let i = Math.min(was, o2.powered); i < Math.max(was, o2.powered); i++) if (hs[i]) A(hs[i], on ? [{ transform: 'scaleY(.3)', transformOrigin: 'bottom' }, { transform: 'scaleY(1.12)', transformOrigin: 'bottom', offset: .6 }, { transform: 'none', transformOrigin: 'bottom' }] : [{ transform: 'scaleY(1.12)', transformOrigin: 'bottom' }, { transform: 'none', transformOrigin: 'bottom' }], 360, { delay: base + (i - Math.min(was, o2.powered)) * 70, fill: 'backwards' });
        if (ib && wasPay !== pay) setTimeout(() => { if (!ib.isConnected) return; tween(D.reduced ? 0 : 420, k => { ib.innerHTML = eur(Math.round(wasPay + (pay - wasPay) * k)); }, { ease: 'out' }); A(ib, [{ transform: 'scale(1.18)' }, { transform: 'none' }], 420); }, base);
        if (total) await wait(total); T._chg = false;
        W.focusPlant(n); clearTimeout(T._fp); T._fp = setTimeout(() => W.focusPlant(null), 1400); });
      const um = Q.mineOffer(s, P); if (um && sellU == null) { setCommit(null, 'Sell or hold uranium first', null, null, { go: true }); return; }
      if (E.X.india && o2.powered < (Q.powerOptions(s, P, Q.bestPower(s, P))?.powered || 0)) { setCommit(null, 'Power as many cities as you can', null, null, { go: true }); return; } // India: the engine refuses less
      setCommit(null, use.size ? `Power ${o2.powered} · +${eur(pay)}` : `Power nothing · +${eur(pay)}`, null, () => { W.previewLit?.([]); human({ type: 'POWER', plants: P.plants.filter(n => use.has(n)), ...(plan ? { use: plan.use } : {}), ...(um ? { sell: sellU } : {}) }, plan?.after); }); };
    /* Australia: your mines' uranium offer and the two answers; nothing is chosen for you */
    const umRow = (s, P) => { const o = Q.mineOffer(s, P); if (!o) return '';
      return `<div class="um17" role="group" aria-label="Uranium sale"><span class="um17-i" aria-hidden="true">${fuel('uranium', 24)}</span><span class="um17-t"><b>Uranium sale</b><small>${o.price ? `<span>${o.mines === 1 ? 'Your mine' : 'Your mines'}</span> <b class="num">${o.low < o.price ? `${eur(o.lowIncome)}–` : ''}${eur(o.income)}</b>${o.low < o.price ? ' <span>if rivals sell first</span>' : ''}` : 'The uranium market is full: no buyer this round'}</small></span>` +
        /* round 18 (q21, DEC-075): each key says what it brings */
        `<button class="um17-b sell${sellU === true ? ' on' : ''}" data-s="1" aria-pressed="${sellU === true}"${o.price ? '' : ' disabled'}>Sell<small>${o.price ? `+${eur(o.income)}` : 'no buyer'}</small></button><button class="um17-b hold${sellU === false ? ' on' : ''}" data-s="0" aria-pressed="${sellU === false}">Hold<small>sell later</small></button>${umRail(s)}</div>`; };
    T.enter = () => W.showPlants(true, 900);
    /* your power: the camera sweeps low, each city fills strip by strip and steps the income table; then the cash */
    /* round 9: each plant you switched on burns its fuel first: the units in its slots flare and go, a spark leaves the
       plant for the map, and then exactly the cities that plant powers light up. Cause, then effect, plant by plant. */
    async function burn(n) { const po = dec.querySelector(`.pw-r[data-n="${n}"]`); const q = E.PLANTS[n]; if (!po) return;
      /* round 10: "power burn too subtle". The plant lifts and flares, a big "−2 coal" rises off it, the units blow up and go */
      A(po, [{ transform: 'none', boxShadow: '0 0 0 0 transparent', filter: 'none' }, { transform: 'translateY(-12px) scale(1.04)', boxShadow: `0 0 0 8px ${PAL.yellow}, 0 14px 0 8px ${PAL.red}`, filter: 'brightness(1.15)', offset: .3 }, { transform: 'none', boxShadow: `0 0 0 5px ${PAL.yellow}`, filter: 'none' }], 900);
      const toks = [...po.querySelectorAll('.pw-st i.on')].slice(0, q.need); const fx = h('div', 'fx'); root.appendChild(fx);
      /* round 12, geometric activation (the user's video 16): four bars draw a frame round the plant one after another, then the frame steps out twice and fades */
      /* round 16 (q33 burst): a point at the plant's heart becomes a square that turns a quarter, breaks into four corner angles
         that fly out to the plant's corners, then everything is still */
      { const [x, y, w, hh] = rootLoc(po); const bu = h('div', 'bu16'); Object.assign(bu.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' }); bu.innerHTML = '<b></b><i></i><i></i><i></i><i></i>'; fx.appendChild(bu);
        const sq = bu.firstElementChild; A(sq, [{ transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 1 }, { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1, offset: .35 }, { transform: 'translate(-50%, -50%) scale(1) rotate(90deg)', opacity: 1, offset: .8 }, { transform: 'translate(-50%, -50%) scale(.2) rotate(90deg)', opacity: 0 }], 520);
        [...bu.querySelectorAll('i')].forEach((c, i) => { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1; A(c, [{ transform: `translate(-50%, -50%) rotate(${i * 90}deg) scale(.4)`, opacity: 0 }, { transform: `translate(-50%, -50%) rotate(${i * 90}deg) scale(.4)`, opacity: 1, offset: .02 },
          { transform: `translate(calc(-50% + ${sx * (w / 2 - 12)}px), calc(-50% + ${sy * (hh / 2 - 12)}px)) rotate(${i * 90}deg)`, opacity: 1, offset: .7 }, { transform: `translate(calc(-50% + ${sx * (w / 2 - 12)}px), calc(-50% + ${sy * (hh / 2 - 12)}px)) rotate(${i * 90}deg)`, opacity: 0 }], 480, { delay: 420, easing: F.EZ.out }); }); }
      { const [bx, by, bw] = rootLoc(po); const used = toks.map(t => t.dataset.r); const lab = h('b', 'burn10', `−${toks.length || q.need}${used.length ? [...new Set(used)].map(r => fuel(r, 26)).join('') : ''}<span>burned</span>`); Object.assign(lab.style, { left: (bx + bw / 2) + 'px', top: (by - 6) + 'px' }); fx.appendChild(lab);
        A(lab, [{ transform: 'translate(-50%, 10px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, -30px) scale(1.1)', opacity: 1, offset: .3 }, { transform: 'translate(-50%, -44px)', opacity: 1, offset: .8 }, { transform: 'translate(-50%, -60px)', opacity: 0 }], 1300); }
      await Promise.all(toks.map((t, i) => { const [x, y, w] = rootLoc(t); const f = h('i', 'burn9', t.innerHTML); Object.assign(f.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: w + 'px' }); fx.appendChild(f);
        t.classList.remove('on'); t.innerHTML = '';
        return A(f, [{ transform: 'none', opacity: 1, background: PAL.paper }, { transform: 'translateY(-14px) scale(2.2)', opacity: 1, background: PAL.yellow, offset: .35 }, { transform: 'translateY(-48px) scale(.2) rotate(90deg)', opacity: 0, background: PAL.red }], 820, { delay: i * 130 }); }));
      /* DEC-045: no yellow spark flies from the plant onto the map any more (user, 10 Dec) */
      fx.remove(); }
    async function powerSeq(ids, income, m0, fired) { W.netSet.delete(me().co); W.mono?.(true); const cells = [...dec.querySelectorAll('.pc')];
      /* DEC-113 (user; replaces the plate over the map, DEC-040): the cash plate is the only money on screen. It turns into the
         income plate, counts up with every city that lights, then becomes the cash plate again and adds the income */
      const cash = you.querySelector('[data-cash]'), plate = cash.closest('.mat-cash'), pl = plate.querySelector('.lbl'), nAll = Math.max(1, ids.length);
      cash.dataset.still = ''; /* GM-68: no reels while the plate counts the payout itself; own roll key, as the order strip shows the old sum until it has landed */
      const bar = h('i', 'inc20'); plate.appendChild(bar); plate.classList.add('inc16'); pl.textContent = 'Income'; desk.classList.add('pay20');
      const step = (i) => { cells.forEach((c, j) => { c.classList.remove('tgt'); c.classList.toggle('cur', j < i); }); if (cells[i - 1]) A(cells[i - 1], [{ transform: 'scaleY(.3)', transformOrigin: 'bottom' }, { transform: 'scaleY(1.25)', transformOrigin: 'bottom', offset: .6 }, { transform: 'none', transformOrigin: 'bottom' }], 360);
        /* LS10: the figure and the bar are one value: both move on the same 240 ms curve */
        const v0 = step.v ?? PAY[0], v1 = PAY[i], f0 = step.f ?? 0, f1 = i / nAll; step.v = v1; step.f = f1; tween(D.reduced ? 0 : 240, k => { cash.innerHTML = '+' + eur(Math.round(v0 + (v1 - v0) * k)); bar.style.transform = `scaleX(${(f0 + (f1 - f0) * k).toFixed(3)})`; }, { ease: 'out' }); };
      step(0);
      const f = ids.length ? W.frameIds(ids, asp()) : null; /* DEC-223 (V6 "Table edge", for payday only: far cities are small targets this low, so deciding keeps the usual view): you look across your network from the table's edge */
      if (f) await cam.fly({ ...f, fov: .52, yaw: .26, pitch: .47, dist: f.dist * Math.tan(W.FOV / 2) / Math.tan(.26) * 1.05 }, 1100);
      /* round 11: every plant burns at the same moment, and the grid lights as one flow outward from your first city */
      const plants = (fired?.plants || []).slice().sort((x, y) => x - y);
      const P = St().players[ME]; const adj = {}; (P.links || []).forEach(([a, b]) => { (adj[a] ??= []).push(b); (adj[b] ??= []).push(a); });
      const depth = {}; const q = P.cities.length ? [P.cities[0]] : []; if (q.length) depth[q[0]] = 0; while (q.length) { const c = q.shift(); for (const n of adj[c] || []) if (depth[n] == null) { depth[n] = depth[c] + 1; q.push(n); } }
      const burning = Promise.all(plants.map((n, i) => wait(D.reduced ? 0 : i * 140).then(() => burn(n))));
      await wait(D.reduced ? 0 : 650); await W.flow(ids, me().co, depth, (i) => step(i + 1)); await burning;
      if (f) W.netSet.add(me().co); /* user, 17 Dec: one camera move fewer; the sweep above is followed by the pull-back below */
      /* LS07 + LS11 (+ q26): back to the cash plate; the income stays readable above the figure while the payout counts faster and faster and stops hard, and the plate sags 3 px as the money lands */
      cash.innerHTML = '+' + eur(income); await wait(D.reduced ? 0 : 500); plate.classList.remove('inc16'); bar.remove(); pl.innerHTML = `+${eur(income)}`; cash.innerHTML = eur(m0);
      await tween(D.reduced ? 0 : 760, k => { cash.innerHTML = eur(Math.round(m0 + income * k * k * k)); }, { ease: 'linear' });
      cash.innerHTML = eur(m0 + income); await A(plate, [{ transform: 'none' }, { transform: 'translateY(3px)', offset: .35 }, { transform: 'none' }], 260, { easing: 'ease-out' });
      delete cash.dataset.still;
      setTimeout(() => { pl.textContent = 'Cash'; desk.classList.remove('pay20'); }, D.reduced ? 0 : 700); drawYou.cash = m0 + income;
      await cam.fly(homeFrame(), 1000); }
    post.power = async (a, ev, before) => { const e = ev.find(x => x.type === 'IncomePaid' && x.pid === a.pid); if (!e) return; const p = before.players[a.pid]; const ids = p.cities.slice(0, e.powered);
      if (a.pid === ME) await powerSeq(ids, e.income, p.money, ev.find(x => x.type === 'PlantFired'));
      if (a.pid !== ME) tick(`Powers ${e.powered} ${e.powered === 1 ? 'city' : 'cities'} · +€${e.income}`);
      if (a.pid === ME) return;
      { const pay = dec.querySelector('.pay'); if (pay) pay.outerHTML = payRow(e.powered, p.cities.length); } /* the staircase lights as the rival is paid */
      /* DEC-170: rivals power on the plan, top-down; the 3D network lights underneath, so it stands lit when the board comes back */
      await plan20.enter(); /* user, 17 Dec: the rival's grid only starts once the map has gone flat */
      await Promise.all([plan20.show(p, ids, e.income, before.players, fast()), ids.length && W.glowAll(ids, p.co)]);
      await wait(fast() ? 500 : 900);
      const nx = E.actor(C.ES); if (phaseOf(C.ES) !== phase || nx === ME || C.humans?.has(nx)) await plan20.leave(); };
    T.powerSeq = () => commit.querySelector('.go')?.click();
  }

  /* ---------- DOM overlays over the world ---------- */
  /* sizes are read once per label and the frame once per call: reading them between the writes made the browser lay the page out again for every label, in every frame */
  const bw0 = (e) => { if (e._bt !== e.textContent) { e._bt = e.textContent; e._bw = e._bh = 0; } return e._bw ||= e.offsetWidth; } /* the German text arrives after the English one was measured */, bh0 = (e) => e._bh ||= e.offsetHeight;
  const shapes = h('div', 'shp77'); shapes.setAttribute('aria-hidden', 'true'); regs.after(shapes);
  function place() { const ww = world.clientWidth, wh = world.clientHeight;
    { const rs = W.roofs(); while (shapes.children.length > rs.length) shapes.lastChild.remove(); /* DEC-172: owners are told apart by shape as well as colour */
      rs.forEach((r, i) => { const e = shapes.children[i] || shapes.appendChild(document.createElement('i')); if (e._co !== r.co) { e._co = r.co; e.innerHTML = shapeSVG(CO_BH[r.co].mark, CO_BH[r.co].col, 17); }
        e.style.transform = `translate(${r.x}px, ${r.y}px)`; e.style.visibility = r.z > -1 && r.z < 1 ? '' : 'hidden'; }); }
    /* VI-02: link costs are the board's numbers; a region name or city plate never prints over one (the cost discs are obstacles like cities) */
    const cd = (T._mids ??= W.geom().mids).filter(([a, b]) => W.inPlay(a) && W.inPlay(b)).map(([, , m]) => W.projectLine({ mid: m })), cdR = cd.length ? Math.abs(W.R.project([T._mids[0][2][0] + W.geom().CT.r, 0, T._mids[0][2][1]]).x - W.projectLine({ mid: T._mids[0][2] }).x) + 2 : 0;
    { const cp = DE.cities.filter(c => W.inPlay(c.id)).map(c => W.projectBase(c.id)); /* a region name never prints across a city: if it would, it is left out at this zoom */
      regs.querySelectorAll('.reg').forEach(e => { const r = W.regionLabels[+e.dataset.i]; const p = W.projectRegion(r), q = W.R.project([r.p[0] + .1, r.d, r.p[1]]), pad = Math.abs(q.x - p.x);
        const hw = bw0(e) / 2 + pad, hh = bh0(e) / 2 + pad, hit = (x, y) => cp.some(c => Math.abs(c.x - x) < hw && Math.abs(c.y - y) < hh) || cd.some(c => Math.abs(c.x - x) < hw + cdR && Math.abs(c.y - y) < hh + cdR);
        /* the name slides to the nearest free spot (a line up or down, half a name sideways); with none it is left out at this zoom */
        const at = [[0, 0], [0, -2 * hh], [0, 2 * hh], [-hw, 0], [hw, 0], [-hw, -2 * hh], [hw, -2 * hh], [-hw, 2 * hh], [hw, 2 * hh]].map(([dx, dy]) => [p.x + dx, p.y + dy]).find(([x, y]) => !hit(x, y));
        e.style.transform = `translate(${at ? at[0] : p.x}px, ${at ? at[1] : p.y}px) translate(-50%, -50%)`; e.style.visibility = at ? '' : 'hidden'; }); }
    { const boxes = [...regs.querySelectorAll('.reg')].map(e => { const r = W.projectRegion(W.regionLabels[+e.dataset.i]); const bw = bw0(e), bh = bh0(e); return { x: r.x - bw / 2, y: r.y - bh / 2, w: bw, h: bh }; });
      const strip = world.querySelector('.rs6'); if (strip) boxes.push({ x: strip.offsetLeft, y: strip.offsetTop, w: strip.offsetWidth, h: strip.offsetHeight });
      for (const c of cd) boxes.push({ x: c.x - cdR, y: c.y - cdR, w: 2 * cdR, h: 2 * cdR });
      const els = [...names.children].sort((a, b) => b._pri - a._pri);
      for (const e of els) { const p = W.projectBase(e.dataset.c); const bw = e._w || 60, bh = e._h || 20; let ok = null; if (!(p.z > -1 && p.z < 1) || p.x < 0 || p.y < 0 || p.x > ww || p.y > wh) { e.hidden = true; continue; }
        for (const [x, y] of [[p.x + 13, p.y - bh / 2 + 4], [p.x - 13 - bw, p.y - bh / 2 + 4], [p.x - bw / 2, p.y + 14], [p.x - bw / 2, p.y - bh - 30]]) {
          if (x < 4 || y < 4 || x + bw > ww - 4 || y + bh > wh - 4) continue; if (boxes.some(q => x < q.x + q.w + 3 && x + bw + 3 > q.x && y < q.y + q.h + 2 && y + bh + 2 > q.y)) continue; ok = [x, y]; break; }
        if (!ok && e._pri >= 4) ok = [p.x + 13, p.y - bh / 2 + 4];
        e.hidden = !ok; if (ok) { boxes.push({ x: ok[0], y: ok[1], w: bw, h: bh }); e.style.transform = `translate(${Math.round(ok[0])}px, ${Math.round(ok[1])}px)`; } } }
    tags.querySelectorAll('.tag').forEach(t => { const p = W.projectLine(t._l); const vis = p.x > 10 && p.y > 10 && p.x < ww - 10 && p.y < wh - 10; t.style.transform = `translate(${p.x}px, ${p.y}px)`; t.hidden = !vis; });
    const boxes = []; const items = [...pins.querySelectorAll('.pin')].sort((a, b) => (a.classList.contains('no') - b.classList.contains('no')));
    for (const b of items) { const p = W.project(b.dataset.c); const bw = bw0(b) || 80, bh = bh0(b) || 40; let y = p.y - bh - 8, x = p.x - 10, n = 0;
      const hit = () => boxes.some(q => x < q.x + q.w + 2 && x + bw + 2 > q.x && y < q.y + q.h + 2 && y + bh + 2 > q.y);
      while (hit() && n++ < 12) y -= bh * .55 + 2; boxes.push({ x, y, w: bw, h: bh }); b.style.transform = `translate(${x}px, ${y}px)`; b.style.setProperty('--stem', (p.y - y - bh) + 'px'); } }

  /* ---------- phase gate (round 7): it slides in from the left and leaves to the right, like every phase. Shapes and
     lines; the order of play is a line of marks joined by arrows, yours in an empty frame with the You flag. It waits for
     Continue unless the player chose automatic in the menu. ---------- */
  const arrow = `<svg viewBox="0 0 40 16" width="40" height="16" aria-hidden="true"><path d="M0 8 H32" stroke="currentColor" stroke-width="4"/><path d="M28 1 L38 8 L28 15 Z" fill="currentColor"/></svg>`;
  T.gate = () => new Promise(res => { const p = PHASES[ph]; const s = St(); const ord = order(); const g = h('div', `gate gate6 gate7 g-${p.id}`); g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', `Round ${s.round}, ${p.name}`);
    const auto = !!prefs.auto, AUTO = 1700; /* round 16 (DEC-032, user): the key between phases never goes by itself; it waits for your tap unless you chose Automatic */
    g.innerHTML = `<div class="g-shape">${shapeSVG(p.shape, 'currentColor', 520)}</div><div class="g-echo">${shapeSVG(p.shape, 'none', 520).replace('fill="none"', 'fill="none" stroke="currentColor" stroke-width=".35"')}</div><div class="g-bar"></div>
      <div class="g-t"><span class="g-r"><span class="lbl">Round</span><b class="num">${pad2(s.round)}</b></span><h1>${p.name}</h1><p class="g-rule">${p.rule}</p>
        <ol class="g-o6" aria-label="Order of play">${ord.map((pid, i) => `<li class="g-p6${pid === ME ? ' me' : ''}" style="--c:${CO_BH[s.players[pid].co].col}" aria-label="${i + 1}. ${pid === ME ? 'You' : nameOf(s.players[pid].co)}">${pid === ME ? '<span class="g-you">You</span>' : ''}${coMark(s.players[pid].co, 64)}<b class="num">${i + 1}</b></li>`).join(`<li class="g-ar" aria-hidden="true">${arrow}</li>`)}</ol>
        <button class="g-go">${auto ? '<i class="g-tm"></i>' : ''}<span>${auto ? 'Skip' : 'Start ' + p.name}</span>${arrow}</button></div>`;
    root.appendChild(g); const sh = g.querySelector('.g-shape'), ec = g.querySelector('.g-echo'); const first = s.round === 1 && p.id === 'auction'; if (first) W.sink?.(); /* round 13: the pieces rise as the gate leaves */
    A(sh, [{ transform: 'translateX(-60%) rotate(-120deg)', opacity: 0 }, { transform: 'translateX(4%) rotate(6deg)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], 1200); /* DEC-111: the sign rides in with the poster instead of entering an empty sheet */
    A(ec, [{ transform: 'translateX(-60%) rotate(-60deg)', opacity: 0 }, { transform: 'translate(40px, -30px) rotate(12deg)', opacity: 1 }], 1400, { delay: 120 });
    A(g.querySelector('.g-bar'), [{ transform: 'scaleX(0)' }, { transform: 'none' }], 700, { delay: 300 });
    { const gt = g.querySelector('.g-t'); gt.classList.add('pie14'); A(gt, [{ '--pie': '0deg' }, { '--pie': '90deg' }], 700, { delay: 350 }); }
    g.querySelectorAll('.g-p6, .g-ar').forEach((e, i) => A(e, [{ transform: 'translateX(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 400, { delay: 600 + i * 70 }));
    A(g.querySelector('.g-go'), [{ opacity: 0 }, { opacity: 1 }], 300, { delay: 500 }).then(() => { if (!auto && !gone) setTimeout(() => !gone && F.blink2(g.querySelector('.g-go')), 900); });
    g.querySelector('.g-tm')?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: AUTO, easing: 'linear', fill: 'both' });
    const go = g.querySelector('.g-go'); setTimeout(() => go.focus({ preventScroll: true }), 50); let gone = false;
    /* round 14: the tap answers at once (the button presses in), the gate leaves in half a second and play starts as it goes */
    const close = async () => { if (gone) return; gone = true; clearTimeout(tm); A(go, [{ transform: 'scale(.94)' }, { transform: 'none' }], 160); if (first) setTimeout(() => alive && W.rise?.(), 200); setTimeout(res, D.reduced ? 0 : 260);
      await Promise.all([A(sh, [{ transform: 'none' }, { transform: 'translateX(60%) rotate(120deg)', opacity: 0 }], 480), A(g, [{ transform: 'none' }, { transform: 'translateX(100%)' }], 520, { delay: 60, easing: 'cubic-bezier(.6,0,.4,1)' })]); g.remove(); };
    const tm = auto ? setTimeout(() => { if (alive) close(); }, AUTO) : null; go.onclick = close; g.addEventListener('pointerdown', close); /* iPad: act on touch-down, not on the synthesized click, which can lag behind a busy first round */ T.closeGate = close; });

  const unroll = watchRoll(root, C); /* GM-42 */
  T.destroy = () => { alive = false; unroll(); R.destroy(); root.remove(); };
  /* round 14: if a summary of the companies before you comes first, show it straight away: your own choice must not flash up before it */
  drawYou(); drawOrder(); { const bf0 = E.actor(St()) === ME ? BRIEF[phase]?.() : null; if (bf0) { showCard(bf0); commit.innerHTML = ''; } else render(); } drawNames();
  /* LS18: the desk wakes in the order you read it: your cash, the order of play, the rivals; 140 ms apart */
  const wake = () => { if (D.reduced) return; [you.querySelector('.mat-cash'), ...ob.querySelectorAll(':scope > li:not(.menu-li)'), dec.querySelector('.rv-strip')].filter(Boolean).forEach((e, i) => A(e, [{ opacity: .15, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 260, { delay: i * 140, easing: F.EZ.out, fill: 'backwards' })); };
  const start = async () => { if (!alive) return; started15 = true; guide(); wake(); F.morph(desk.querySelector('.dl16-s'), PHASES[PH0].shape, PHASES[ph].shape, 700); A(desk.querySelector('.dl16-p'), [{ transform: `rotate(${PH0 * 90 - (ph === 0 ? 360 : 0)}deg)` }, { transform: `rotate(${ph * 90}deg)` }], 700, { easing: F.EZ.mech }); if (phase === 'auction' && St().round === 1 && o.gate === false) { W.sink?.(); setTimeout(() => alive && W.rise?.(), 200); } if (o.hold) T.reopen?.(); if (T.enter) await T.enter(); if (o.tutorial && alive) await lessons(root, { S: St(), phase, me: ME }); if (rulesGate && alive) await rulesGate(); if (alive) loop(); };
  const begin = () => { if (T.begun) return; T.begun = true; if (o.gate !== false) T.gate().then(start); else start(); };
  if (o.hold) T.begin = begin; else begin();
  return T;
}
