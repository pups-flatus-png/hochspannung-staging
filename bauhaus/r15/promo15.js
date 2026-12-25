/* Round 16 (DEC-057): promo cards, brought back from Grid Master night and translated into the Bauhaus table.
   The night look (gold dashed frame, a gold "P" dot) is not carried over: a promo card is a paper certificate in the plant
   poster's frame. Ink border, the year it appeared, one geometric sign in a functional colour, the rule in a sentence.
   The engine holds the rules (engine.js PROMOS); this module only draws the extra auction, the substation pick, the
   chips that say what a company owns, and the one-line notices when a card is revealed. */
import { PROMOS, PROMO_BY_ID, FLUX } from '../../engine/engine.js';
import { PAL, RES, CO_BH, coMark, fuel } from './tokens.js';

/* one sign per card, drawn in a 100-unit square: + for one more city, a house for the park, a step back for the contract */
const SIGN = {
  sub: `<circle cx="50" cy="50" r="38" fill="${PAL.red}"/><path d="M50 30V70M30 50H70" stroke="${PAL.paper}" stroke-width="10"/>`,
  park: `<rect x="18" y="52" width="64" height="34" fill="${PAL.ink}"/><path d="M18 52A32 32 0 0 1 82 52Z" fill="${PAL.yellow}"/><rect x="44" y="66" width="12" height="20" fill="${PAL.yellow}"/>`,
  contract: `<rect x="14" y="40" width="20" height="20" fill="${PAL.stone}"/><rect x="40" y="40" width="20" height="20" fill="${PAL.stone}"/><rect x="66" y="40" width="20" height="20" fill="${PAL.blue}"/><path d="M50 26H76V34" fill="none" stroke="${PAL.blue}" stroke-width="6"/><path d="M68 32L76 42L84 32Z" fill="${PAL.blue}"/>`,
  store: `${[0, 1, 2].map(i => `<rect x="${14 + i * 25}" y="34" width="22" height="22" fill="none" stroke="${PAL.ink}" stroke-width="5"/>`).join('')}<rect x="10" y="62" width="80" height="8" fill="${PAL.ink}"/>`,
  tax: `<rect x="16" y="16" width="68" height="68" fill="none" stroke="${PAL.ink}" stroke-width="6"/><path d="M24 76L76 24" stroke="${PAL.red}" stroke-width="10"/>`,
  short: `<path d="M50 84L14 22H86Z" fill="${PAL.red}"/>`,
  surplus: `<path d="M50 16L86 78H14Z" fill="${PAL.green}"/>`,
  spy: `<path d="M10 50Q50 14 90 50Q50 86 10 50Z" fill="${PAL.ink}"/><circle cx="50" cy="50" r="15" fill="${PAL.paper}"/><circle cx="50" cy="50" r="7" fill="${PAL.ink}"/>`,
  flux: `${['coal', 'oil', 'garbage', 'uranium'].map((r, i) => `<rect x="${i % 2 ? 54 : 14}" y="${i > 1 ? 54 : 14}" width="32" height="32" fill="${{ coal: PAL.ink2, oil: PAL.blue, garbage: PAL.yellow, uranium: PAL.red }[r]}"/>`).join('')}<circle cx="50" cy="50" r="13" fill="${PAL.paper}"/>`,
};
/* round 19: the card says what kind of card it is (user: the signs alone seemed random) */
export const KIND = { plant: 'Power plant', auc: 'Auctioned, yours to keep', ev: 'Event, once', perm: 'Standing rule' };
export const pn = (n) => n === FLUX ? '33⅓' : n; /* the flux generator's number */
export const sign = (k, s) => `<svg class="px-sg" viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true">${SIGN[k]}</svg>`;
/* the certificate: same frame and type as the plant poster (.po), paper ground */
export const GROUND = { plant: [PAL.ink2, PAL.white], auc: [PAL.yellow, PAL.ink], ev: [PAL.red, PAL.white], perm: [PAL.blue, PAL.white] }; /* ground colour per kind, as a plant poster's per fuel */
/* DEC-175 (Look C): the poster's big number slot carries the card's own figure, as a plant carries its number; [text, small] */
const FIG = { flux: ['33⅓'], sub: ['+1'], park: ['+1'], contract: ['−1'], store: ['+3'], tax: ['20 %', 1], short: ['−3'], surplus: ['+3'], spy: ['2nd', 1] };
/* when a card comes into effect: promo cards sit face down in the plant deck and act as the market refills (after a plant is bought, or at the end of Power) */
const WHEN = { ev: 'Takes effect the moment it is drawn, when the plant market refills: after a plant is bought or at the end of Power.', auc: 'Drawn the same way: an extra auction starts at once.', plant: 'Takes effect the moment it is drawn, when the plant market refills.', perm: 'Always active, no card in the deck.' };
export function promoCard(k, o = {}) { const P = PROMOS[k], [bg, ink] = GROUND[P.kind], [f, sm] = FIG[k];
  return `<div class="px16 ${o.size || 'md'}" data-k="${k}" style="--bg:${bg};--k:${ink}"><div class="px-top"><b class="px-fig num${sm ? ' sm' : ''}">${f}</b><span class="px-pl">${sign(k, o.size === 'sm' ? 34 : 56)}</span><span class="px-y">${KIND[P.kind]}</span></div>
    <b class="px-n">${P.name}</b><p class="px-t">${P.text}<b class="px-w">${k === 'tax' ? 'Drawn when the plant market refills, then due at the next bureaucracy.' : WHEN[P.kind]}</b></p></div>`; }
/* a drawn card arrives at half the studio's speed (user, 17.12.): out of the deck, the band unrolls, the sign stamps in */
/* a drawn event card (taxes, shortage, surplus, flux) stops the game until you tap Got it: no rival moves, no phase ends underneath it.
   Reveals for an extra auction are excluded: the auction panel sits on top of them and must keep running.
   onHold clears what lies over the card: an auction that just ended draws the event while its bid sheet still covers Got it (user, 21 Dec). */
export const eventHeld = (host, onHold) => new Promise(res => { const open = () => host.isConnected && host.querySelector('.pn19 .pn19-d:not([data-open])');
  if (!open()) return res(); onHold(); const t = setInterval(() => { if (!open()) { clearInterval(t); res(); } }, 120); });
export const tune = { slow: 2 }; /* 2 = half the studio's speed; the studio's speed slider sets this */
const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, d = (ms) => rm() ? 1 : ms * tune.slow, EO = 'cubic-bezier(.16,1,.3,1)', MECH = 'cubic-bezier(.7,0,.2,1)';
export function arrive(c) { if (!c?.animate) return; const top = c.querySelector('.px-top'), pl = c.querySelector('.px-pl');
  c.animate([{ transform: 'translate(-60px,-40px) rotate(-5deg) scale(.55)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: d(520), easing: EO, fill: 'backwards' });
  top.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 100% 0)', offset: .55 }, { clipPath: 'inset(0 0 0 0)' }], { duration: d(640), easing: EO, fill: 'backwards' });
  pl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: .7 }, { transform: 'scale(1.25)', offset: .85 }, { transform: 'scale(1)' }], { duration: d(760), easing: EO }); }
/* an event lands with weight instead: it acts once */
export const drop = (c) => c?.animate?.([{ transform: 'translateY(-60px)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateY(4px)', offset: .82 }, { transform: 'none' }], { duration: d(360), easing: MECH, fill: 'backwards' });
export const burn = (c) => c.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: d(420), easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }).finished;
/* a won card travels to its chip on the company and shrinks into it; the chip pops in */
export async function toChip(c, chip) { const cr = c.getBoundingClientRect(), tr = chip.getBoundingClientRect(), k = Math.max(.08, tr.width / cr.width);
  chip.style.opacity = 0;
  await c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${tr.left + tr.width / 2 - cr.left - cr.width / 2}px,${tr.top + tr.height / 2 - cr.top - cr.height / 2}px) scale(${k})`, opacity: .9 }], { duration: d(480), easing: MECH, fill: 'both' }).finished;
  c.style.visibility = 'hidden'; chip.style.opacity = ''; await chip.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.18)', offset: .6 }, { transform: 'scale(1)' }], { duration: d(200), easing: EO }).finished; }
/* what a company owns: one small chip each */
export function promoChips(S, p, E, wh) { const c = [];
  if (p.sub != null) c.push(['sub', `Substation on ${pn(p.sub)}`]); else if (p.subPend) c.push(['sub', 'Substation, next plant']);
  if (p.park) c.push(['park', 'Amusement park']); if (p.contract) c.push(['contract', 'Supply contract']); if (p.store) c.push(['store', 'Warehouse', RES.flatMap(r => Array(wh?.[r] || 0).fill(fuel(r, 16))).join('') || '<em>empty</em>']);
  if (S.spy === p.id) c.push(['spy', S.deck.length ? `Next card: ${S.deck[0] === 99 ? 'Step 3' : PROMO_BY_ID[S.deck[0]] && S.deck[0] !== FLUX ? PROMOS[PROMO_BY_ID[S.deck[0]]].name : pn(S.deck[0])}` : 'Espionage']);
  return c.length ? `<ul class="pxc16">${c.map(([k, t, x = '']) => `<li><button data-pk="${k}" aria-label="${t}: what it does">${sign(k, 18)}<span>${t}</span>${x}</button></li>`).join('')}</ul>` : ''; }
/* round 19: every promo chip in the game opens its card, so the rule is never more than a tap away */
export const promoList = (keys) => `<ul class="pxc16 pxl19">${keys.map(k => `<li><button data-pk="${k}" aria-label="${PROMOS[k].name}: what it does">${sign(k, 18)}<span>${PROMOS[k].name}</span></button></li>`).join('')}</ul>`;
export function promoInfo(host, k, at) { host.querySelector('.pi19')?.remove(); const hr = host.getBoundingClientRect(), z = hr.width / host.offsetWidth || 1, r = at.getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'pi19'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', PROMOS[k].name);
  el.innerHTML = promoCard(k) + '<button class="pi19-x" aria-label="Close">×</button>'; host.appendChild(el);
  const w = el.offsetWidth, hgt = el.offsetHeight, x = Math.max(8, Math.min(host.offsetWidth - w - 8, (r.left - hr.left) / z)), yb = (r.bottom - hr.top) / z + 8;
  el.style.left = x + 'px'; el.style.top = (yb + hgt > host.offsetHeight - 8 ? Math.max(8, (r.top - hr.top) / z - hgt - 8) : yb) + 'px';
  const close = () => { removeEventListener('pointerdown', out, true); el.remove(); }; const out = (e) => { if (!el.contains(e.target) || e.target.closest('.pi19-x')) setTimeout(close, 0); };
  setTimeout(() => addEventListener('pointerdown', out, true), 0); el.querySelector('.pi19-x').focus({ preventScroll: true });
  el.animate?.([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' }); return el; }
/* the line shown when a card is revealed or decided */
export function promoNote(e, S) { const who = (pid) => CO_BH[S.players[pid].co].name, nm = (k) => PROMOS[k].name;
  switch (e.type) {
    case 'PromoRevealed': return `${nm(e.promo)} revealed: extra auction from €10`;
    case 'PromoWon': return `${who(e.pid)} wins the ${nm(e.promo)} for €${e.price}`;
    case 'PromoGone': return `Nobody takes the ${nm(e.promo)}`;
    case 'PromoEvent': return e.promo === 'flux' ? `Flux generator revealed: plant ${pn(e.removed)} leaves the market` : e.promo === 'tax' ? (e.under ? 'Taxes in Step 1: under the deck' : 'Taxes: 20 % of cash at the next bureaucracy')
      : `${nm(e.promo)}: ${e.n} ${e.res} ${e.promo === 'short' ? 'leave' : 'join'} the market`;
    case 'TaxPaid': return null;
    case 'SpyGiven': return `${who(e.pid)} holds the espionage`;
    case 'SubstationAttached': return `${who(e.pid)} attaches the substation to plant ${pn(e.plant)}`;
  } return null; }

/* GM-46 (DEC-142): what a promo card just did stays on screen until you close it, and stays on record under Rules.
   Both read the events the engine already logs: one entry per card, taxes as one row per company. */
const KEY_OF = { TaxPaid: () => 'tax', SpyGiven: () => 'spy', SubstationAttached: () => 'sub' };
const factsOf = (evs, S) => { const out = []; let tax = null;
  for (const e of evs) { const k = KEY_OF[e.type]?.() || (/^Promo/.test(e.type) ? e.promo : null); if (!k) continue;
    if (e.type === 'TaxPaid') { if (!tax) out.push(tax = { k, rows: [] }); tax.rows.push(e); } else { const line = promoNote(e, S); if (line) out.push({ k, line, open: e.type === 'PromoRevealed', drawn: e.type === 'PromoRevealed' || e.type === 'PromoEvent' }); } } /* bids and passes have no line: no row (GM-82) */
  return out; };
const factHTML = (f, S, big) => big && f.drawn && !f.open ? `<li class="pn19-d"${f.open ? ` data-open="${f.k}"` : ''}><span class="lbl">Drawn from the plant deck</span>${promoCard(f.k)}<p>${f.line}</p></li>` : `<li class="pn19-f"${f.open ? ` data-open="${f.k}"` : ''}>${sign(f.k, 44)}<div><b>${PROMOS[f.k].name}</b>${f.line ? `<span>${f.line}</span>` : ''}${f.rows ? `<ul>${f.rows.map(e => `<li>${coMark(S.players[e.pid].co, 18)}<span>${CO_BH[S.players[e.pid].co].name}</span><b class="num">−€${e.tax}</b></li>`).join('')}</ul>` : ''}</div></li>`;
/* only a drawn event stops the table and may cover it. Every other fact arrives while you are deciding, so it lies on the phase rail, the one part
   of the desk that is never a control: one fact at a time, "Got it" turns to the next (25 Dec: a won contract lay over the fuel key) */
function dock(host, el) { const rail = host.querySelector('.rail'), strip = !el.querySelector('.pn19-d') && !!rail; el.classList.toggle('strip', strip); el.style.cssText = '';
  el.classList.remove('narrow');
  if (strip) { const z = host.getBoundingClientRect(), k = z.width / host.offsetWidth || 1, r = rail.getBoundingClientRect(), slim = r.width / k < 420; /* Build and Power: a slim desk, so the round plate gives its room too */
    const x = slim ? rail.parentElement.getBoundingClientRect().left : r.left; el.classList.toggle('narrow', slim); Object.assign(el.style, { left: (x - z.left) / k + 'px', top: (r.top - z.top) / k + 'px', width: (r.right - x) / k + 'px', height: r.height / k + 'px' }); }
  const n = el.querySelectorAll('ul:first-child > li').length; el.querySelector('.pn19-x').dataset.more = strip && n > 1 ? `+${n - 1}` : ''; }
export function promoNotice(host, evs, S) { const facts = factsOf(evs, S).filter(f => f.k !== 'spy'); /* user, 22 Dec: the espionage is the chip on the company, not a card to close */ if (!facts.length) return;
  let el = host.querySelector('.pn19'); if (!el) { el = document.createElement('div'); el.className = 'pn19'; el.setAttribute('role', 'status'); el.innerHTML = '<ul></ul><button class="pn19-x">Got it</button>'; host.appendChild(el);
    el.querySelector('.pn19-x').onclick = () => { const li = el.querySelectorAll('ul:first-child > li'); if (el.classList.contains('strip') && li.length > 1) { li[0].remove(); dock(host, el); return; } el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }).finished.then(() => el.remove()); }; }
  if (evs.some(e => e.type === 'PromoWon' || e.type === 'PromoGone')) for (const e of evs) if (e.type === 'PromoWon' || e.type === 'PromoGone') el.querySelector(`[data-open="${e.promo}"]`)?.remove(); /* the result replaces "revealed" */
  el.querySelector('ul').insertAdjacentHTML('beforeend', facts.map(f => factHTML(f, S, true)).join('')); dock(host, el);
  const li = el.lastElementChild.previousElementSibling.lastElementChild, pc = li.querySelector('.px16'); (pc && PROMOS[pc.dataset.k].kind === 'ev' ? drop : arrive)(pc); li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: rm() ? 1 : 240, fill: 'backwards' }); }
/* this round and the one before, newest first */
export function promoHistory(log, S) { const rows = log.filter(x => x.round >= S.round - 1).flatMap(x => factsOf(x.ev, S).map(f => ({ ...f, round: x.round })));
  rows.reverse(); const more = Math.max(0, rows.length - 3); /* no-scroll: the banner shows the latest three facts; the table log keeps the rest */
  return rows.length ? `<div class="rl19-pc pn19-h"><b>What the cards did</b><ul>${rows.slice(0, 3).map(f => `<li class="pn19-r"><span class="lbl">Round ${f.round}</span></li>${factHTML(f, S)}`).join('')}</ul>${more ? `<span>${more} earlier in the log</span>` : ''}</div>` : ''; }

/* the extra auction and the substation pick: a panel over the table while the card is open.
   draw() returns true while a promo decision is pending (so the phase screen does not draw its own controls). */
export function promoPanel({ root, C, me, human, poster }) { let el = null, bid = 10, card = null;
  const h = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
  function close() { if (!el) return; const x = el; el = null; card = null; const c = x.querySelector('.px16'), t = c && [...root.querySelectorAll(`.pxc16 [data-pk="${c.dataset.k}"]`)].find(b => b.offsetParent && !x.contains(b)); /* won: the card flies to its chip */
    if (c && t && !rm()) { x.style.pointerEvents = 'none'; x.animate([{ background: 'rgba(22,22,22,.42)' }, { background: 'rgba(22,22,22,0)' }], { duration: d(480), fill: 'both' }); x.querySelector('.xa-card').animate([{}, { background: 'transparent', borderColor: 'transparent', boxShadow: 'none' }], { duration: d(200), fill: 'both' }); x.querySelector('.xa-r').animate([{ opacity: 1 }, { opacity: 0 }], { duration: d(200), fill: 'both' }); toChip(c, t.closest('li')).then(() => x.remove()); return; }
    x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).finished.then(() => x.remove()); }
  function draw() { const S = C.ES, ME = me(); /* hot-seat: whoever holds the iPad now */ const x = S.xauc, pick = S.subPick;
    if (!x && pick == null) { close(); return false; }
    const mine = (x ? x.bidders[x.turn] : pick) === ME, k = x ? PROMO_BY_ID[x.card] : 'sub';
    if (!el) { el = h('xa16', ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); root.appendChild(el); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'both' }); }
    if (card !== k + (x ? x.card : 'p')) { card = k + (x ? x.card : 'p'); bid = 10; }
    let body;
    if (x) { const min = Math.max(10, x.bid + 1); bid = Math.max(bid, min); const cash = S.players[ME].money;
      body = `<div class="xa-l">${promoCard(k)}</div><div class="xa-r"><span class="lbl">Extra auction</span>
        <div class="xa-bid"><span class="lbl">${x.high == null ? 'Opens at' : 'High bid'}</span><b class="num" data-roll="xhigh">€${x.high == null ? 10 : x.bid}</b>${x.high != null ? `<span class="xa-hi">${coMark(S.players[x.high].co, 26)}${CO_BH[S.players[x.high].co].name}</span>` : ''}</div>
        <div class="xa-cash"><span class="lbl">Your cash</span><b class="num" data-roll="cash${ME}">€${cash}</b><span class="xa-bar" aria-hidden="true"><i style="width:${Math.min(100, (mine ? bid : Math.max(0, x.bid)) / Math.max(1, cash) * 100)}%"></i></span><small>${cash >= min ? `<span>You can bid up to</span> <b class="num">€${cash}</b>` : 'Not enough cash for this bid'}</small></div>
        <ol class="xa-who" aria-label="Bidders">${S.players.map(p => { const inn = x.bidders.includes(p.id); return `<li class="${inn ? '' : 'out'}${x.bidders[x.turn] === p.id ? ' now' : ''}" title="${CO_BH[p.co].name}">${coMark(p.co, 30)}</li>`; }).join('')}</ol>
        <div class="xa-step${mine ? '' : ' off'}"><button class="xa-m" aria-label="Lower bid"${!mine || bid <= min ? ' disabled' : ''}>−</button><b class="num" data-roll="xbid">€${bid}</b><button class="xa-p" aria-label="Raise bid"${!mine || bid + 1 > cash ? ' disabled' : ''}>+</button></div>
          <div class="xa-go${mine ? '' : ' off'}"><button class="btn xa-drop"${mine ? '' : ' disabled'}>Pass</button><button class="btn go xa-raise"${!mine || bid > cash ? ' disabled' : ''}>Bid €${bid}</button></div></div>`; }
    else { const p = S.players[pick];
      body = `<div class="xa-l">${promoCard('sub')}</div><div class="xa-r"><span class="lbl">Attach the substation</span>
        ${mine ? `<p class="xa-wait">Pick the plant that powers one more city.</p><div class="xa-pl">${p.plants.filter(n => !C.E.PLANTS[n].mine).map(n => `<button class="xa-pk" data-n="${n}" aria-label="Plant ${pn(n)}">${poster(C.E, n, { size: 'sm', slots: false })}</button>`).join('')}</div>`
          : `<p class="xa-wait">${CO_BH[p.co].name} is choosing a plant</p>`}</div>`; }
    el.innerHTML = `<div class="xa-card">${body}</div>`;
    if (mine) { const q = (s) => el.querySelector(s);
      if (x) { q('.xa-m').onclick = () => { bid--; draw(); }; q('.xa-p').onclick = () => { bid++; draw(); };
        q('.xa-raise').onclick = () => human({ type: 'XRAISE', bid }); q('.xa-drop').onclick = () => human({ type: 'XDROP' }); setTimeout(() => el?.querySelector('.xa-raise')?.focus({ preventScroll: true }), 30); }
      else el.querySelectorAll('.xa-pk').forEach(b => b.onclick = () => human({ type: 'SUBPICK', plant: Number(b.dataset.n) })); }
    return true; }
  return { draw, close };
}
