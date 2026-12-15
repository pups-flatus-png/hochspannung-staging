/* GM2 Bauhaus round 4 — poster mode for big moments: round start, a win, and the Resources phase as a poster.
   Review 3: "Use it for a big moment (round start, a win; the ending now lives in ending.js, DEC-136). Envision how this could work for the resource phase.
   Missing: my plants, rival details, parts of the map." */
import { createController } from '../../studio/play.js';
import { createAI } from './ai15.js';
import { createRenderer } from './gl.js';
import { attachCamera } from '../../studio/world.js';
import { D } from '../../studio/director.js';
import { createStage } from './stage.js';
import { MAP, PAL, RES, RES_BH, CO_BH, PLANT_BH, PHASES, shapeSVG, fuel, coMark } from './tokens.js';
import { poster } from './screen.js';

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const eur = (v) => `<span class="eur">€</span>${v}`;
const MECH = 'cubic-bezier(.7,0,.2,1)';
const A = (el, kf, ms, o = {}) => el.animate(kf, { duration: D.reduced ? 1 : ms, easing: MECH, fill: 'both', ...o, delay: D.reduced ? 0 : (o.delay || 0) }).finished;
function game(cond, seed = 2027) { const C = createController({ players: 4, humans: [0], seed }); const AI = createAI(C.E); let g = 0;
  while (!cond(C.ES) && C.ES.fsm !== 'GAME_OVER' && g++ < 9000) C.ES = C.E.apply(C.ES, AI.decide(C.ES, C.E.actor(C.ES))).state; return C; }

/* split-flap names for the round-1 order draw (DEC-117, DEC-123). Each letter is its own flap; it turns from the moment the poster flies in (an endless
   transform, so it keeps turning while the table is built) and, once the disc has landed, stops on its own, left to right, row after row; the bar keeps a neutral ink until its name stands, then flips into colour */
function flap(root, landed) { const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; const bars = [...root.querySelectorAll('.mr10-bar')];
  return Promise.all(bars.map((b, row) => new Promise(res => { const nm = b.querySelector('.mr-nm'), mk = b.querySelector('.mr-nm')?.previousElementSibling, txt = nm.textContent;
    const c0 = b.style.getPropertyValue('--c'), k0 = b.style.getPropertyValue('--k'); b.style.setProperty('--c', '#2B2A28'); b.style.setProperty('--k', '#F3EFE6'); b.classList.add('fl15'); if (mk) mk.style.opacity = '0';
    nm.innerHTML = [...txt].map(ch => `<i class="fl15c">${ch === ' ' ? '&nbsp;' : AZ[Math.random() * 26 | 0]}</i>`).join('');
    const cells = [...nm.children]; let left = cells.length;
    cells.forEach((c, i) => { const ch = txt[i], stop = row * 130 + i * 25; if (ch === ' ') { if (!--left) land(); return; }
      const turn = [{ transform: 'rotateX(80deg)' }, { transform: 'none' }], spin = c.animate(turn, { duration: 80 + Math.random() * 30, iterations: Infinity });
      let t0 = Infinity; const tk = () => { const done = performance.now() - t0 >= stop; c.textContent = done ? ch : AZ[Math.random() * 26 | 0];
        if (done) { spin.cancel(); c.animate(turn, { duration: 70, easing: 'cubic-bezier(.3,0,.6,1)' }); if (!--left) land(); } else if (c.isConnected) setTimeout(tk, 75 + Math.random() * 30); };
      tk(); landed.then(() => { t0 = performance.now(); }); });
    function land() { b.style.setProperty('--c', c0); b.style.setProperty('--k', k0); b.classList.remove('fl15'); nm.textContent = txt; if (mk) mk.style.opacity = '';
      b.animate([{ transform: 'perspective(600px) rotateX(-70deg)', filter: 'brightness(.7)' }, { transform: 'none', filter: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); res(); } }))); }

export function mountMoment(host, kind = 'round', o = {}) {
  const root = h('div', `bh3 bh4 bh5 moment m-${kind}`); const T = {}; Object.assign(root.style, { width: '1180px', height: '820px' }); host.appendChild(root); let R = null;

  if (kind === 'round') { const C = o.C || game(s => s.round >= 6 && s.fsm === 'PHASE_2_SELECT_PLANT'); const V = C.view(); const S = C.ES;
    const max = Math.max(...V.players.map(p => p.cities.length), 1); const at = Math.max(0, PHASES.findIndex(p => p.id === o.at)); /* a resumed game opens on the phase it was left in */
    const st = S.step || 1; const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
    const STAGE = { 1: 'One company per city', 2: 'Two companies per city', 3: 'Three companies per city' };
    /* round 11: the round is the one headline. The game stage is a quiet fact under it; the right column reads top to bottom:
       who goes first, the four phases, and the button that starts the first phase, all one width. */
    root.innerHTML = `<div class="mr14" style="--k:${V.round % 6}" aria-hidden="true"><i class="mr-circle"></i><i class="c-y"></i><i class="c-b"></i><i class="c-l"></i><i class="c-r"></i><i class="c-d"></i></div><div class="mr10-in"><span class="mr10-k">Round</span><div class="mr-n num">${V.round}</div>
        <div class="mr11-st"><span class="mr10-sb" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= st ? 'on' : ''}"></i>`).join('')}</span><span><b>Stage ${st} of 3</b><small>${STAGE[st]}</small></span></div></div>
      <div class="mr-o mr10-o"><span class="lbl">Turn order this round</span>${S.order.map((pid, i) => { const p = V.players[pid]; return `<div class="mr-bar mr10-bar${pid === 0 ? ' me' : ''}" style="--c:${CO_BH[p.co].col};--k:${CO_BH[p.co].ink}"><b class="mr10-pos">${ORD[i]}</b>${coMark(p.co, 48)}<span class="mr-nm">${pid === 0 ? 'You' : CO_BH[p.co].name}</span><span class="mr-st num">${p.cities.length}<i class="city-ic"></i> ${eur(p.money)}</span></div>`; }).join('')}
        <small class="mr10-why">${V.round === 1 ? 'Round 1: the order is drawn by lot. ' : ''}The leader opens the auction; fuel and building go the other way, last place first.</small></div>
      <ol class="mr10-ph" aria-label="This round">${PHASES.map((p, i) => `<li class="${i === at ? 'now' : i < at ? 'fin' : ''}">${shapeSVG(p.shape, PAL.ink, 26)}<b>${p.name}</b>${i === at ? `<span class="lbl">${at ? 'Now' : 'First'}</span>` : ''}</li>`).join('')}</ol>
      ${o.onDone ? `<button class="mr-go">${o.auto ? '<i class="g-tm"></i>' : ''}<span>${at ? 'Continue' : 'Start'} ${PHASES[at].name}</span><svg viewBox="0 0 40 16" width="40" height="16" aria-hidden="true"><path d="M0 8 H32" stroke="currentColor" stroke-width="4"/><path d="M28 1 L38 8 L28 15 Z" fill="currentColor"/></svg></button>` : ''}`;
    /* round 7: the poster comes down like a curtain and goes back up the same way */
    const disc = A(root.querySelector('.mr-circle'), [{ transform: 'translate(-40%, 40%) scale(.6)' }, { transform: 'none' }], 900);
    root.querySelectorAll('.mr14 i:not(.mr-circle)').forEach((e, i) => A(e, [{ opacity: 0, translate: '0 60px' }, { opacity: 1, translate: '0 0' }], 600, { delay: 250 + i * 90 }));
    A(root.querySelector('.mr10-in'), [{ transform: 'translateY(40%)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0)' }], 700, { delay: 300 });
    const R1 = V.round === 1 && !D.reduced && !o.at; /* round 1: the order flies in with the disc, already turning */
    root.querySelectorAll('.mr-bar').forEach((b, i) => A(b, [{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 600, { delay: R1 ? 150 + i * 70 : 700 + i * 140 }));
    /* round 1: the order is drawn by lot (rules; the engine shuffles it). Shown like a departures board: every name flaps
       through letters on a neutral bar, then, top to bottom, settles into the company in its drawn place and takes its colour */
    const drawn = T.drawn = R1 ? flap(root, disc) : null; /* resolves as the last name lands */
    root.querySelectorAll('.mr10-ph li').forEach((b, i) => A(b, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 500, { delay: (R1 ? 600 : 1200) + i * 110 }));
    /* the why line comes last, once the order (and the round-1 draw) has settled */
    const why = root.querySelector('.mr10-why'); why.style.visibility = 'hidden'; Promise.resolve(drawn).then(() => { why.style.visibility = ''; A(why, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 400, { delay: R1 ? 0 : 1700 }); });
    const go = root.querySelector('.mr-go'); const t0 = performance.now(), ready = Promise.all([o.ready, drawn]);
    /* Start shows once the next screen is built (o.ready), never earlier than its place in the sequence. Round 1 (user, 14 Dec): it stands
       right after the four phases, built or not. That fade is queued now, so it plays even while the build holds the page */
    const early = V.round === 1 && !at; /* also on Continue */
    if (go) { if (early) A(go, [{ opacity: 0 }, { opacity: 1 }], 200, { delay: R1 ? 1400 : 2000 }); else go.style.visibility = 'hidden';
      ready.then(() => { if (!early) { go.style.visibility = ''; A(go, [{ opacity: 0 }, { opacity: 1 }], 400, { delay: Math.max(0, 1900 - (performance.now() - t0)) }); } go.querySelector('.g-tm')?.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 3200, easing: 'linear', fill: 'both' }); go.focus({ preventScroll: true }); if (o.auto) tm = setTimeout(done, 3200); }); }
    /* in a game the poster waits for Continue (or lifts by itself when the player chose automatic) */
    let tm = null; if (o.onDone) { let gone = false; var done = () => { if (gone || !root.isConnected) return; gone = true; clearTimeout(tm); o.onDone(); }; /* a tap before the table stands keeps the key down and goes on by itself */ go.onclick = () => { Object.assign(go.style, { translate: '3px 3px', boxShadow: '3px 3px 0 var(--yellow)' }); go.setAttribute('aria-busy', 'true'); ready.then(done); }; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', `Round ${V.round}`); T.done = done; } }

  if (kind === 'resources') { const C = game(s => s.round >= 4 && s.fsm === 'PHASE_3_BUY_RESOURCES' && s.seq[s.seqIdx] === 0); const E = C.E, S = C.ES, V = C.view(), me = V.players[0], P0 = S.players[0];
    const basket = { coal: 0, oil: 0, garbage: 0, uranium: 0 }; P0.plants.forEach(n => { const q = E.PLANTS[n]; if (basket[q.type] != null) basket[q.type] += q.need; else if (q.type === 'hybrid') basket.coal += q.need; });
    RES.forEach(r => { basket[r] = Math.max(0, Math.min(S.resMarket[r], basket[r] - P0.pool[r])); });
    const cost = () => RES.reduce((a, r) => a + (basket[r] ? C.Q.buyCost(S, r, basket[r]) : 0), 0);
    const col = (r) => { const cap = E.CAP[r], left = S.resMarket[r], first = cap - left; const per = r === 'uranium' ? 1 : 3; const n = cap / per;
      return `<div class="mp-col" data-r="${r}" style="--c:${RES_BH[r].col}"><div class="mp-h">${fuel(r, 40)}<b>${RES_BH[r].name}</b></div>
        <div class="mp-next"><span class="lbl">Next unit</span><b class="num">${left ? eur(E.PRICES[r][first]) : '—'}</b></div>
        <div class="mp-lad">${Array.from({ length: n }, (_, ci) => { const filled = Array.from({ length: per }, (_, j) => { const i = ci * per + j; return i >= first ? (i < first + basket[r] ? 'b' : 'a') : 's'; });
          return `<div class="mp-step" style="--n:${filled.filter(x => x !== 's').length / per}"><span class="num">${E.PRICES[r][ci * per]}</span><i>${filled.map(f => `<em class="${f}"></em>`).join('')}</i></div>`; }).reverse().join('')}</div>
        <div class="mp-q"><button data-d="-1" aria-label="One ${RES_BH[r].name} less">−</button><b class="num">${basket[r]}</b><button data-d="1" aria-label="One ${RES_BH[r].name} more">+</button></div></div>`; };
    const draw = () => { root.querySelector('.mp-cols').innerHTML = RES.map(col).join(''); root.querySelector('.mp-tot b').innerHTML = eur(cost());
      root.querySelectorAll('.mp-q button').forEach(b => b.onclick = () => { const r = b.closest('.mp-col').dataset.r; basket[r] = Math.max(0, Math.min(S.resMarket[r], basket[r] + +b.dataset.d)); draw(); }); };
    root.innerHTML = `<div class="mp-head"><span class="lbl">Round ${V.round} · Resources</span><h1>Fuel</h1></div><div class="mp-cols"></div>
      <div class="mp-mine"><span class="lbl">Your plants</span><div class="mp-pl">${me.plants.map(pl => poster(E, pl.n, { store: pl.store, size: 'sm' })).join('')}</div></div>
      <div class="mp-map"><canvas></canvas><span class="lbl">Your network</span></div>
      <ol class="mp-rv">${S.seq.map(pid => { const p = V.players[pid]; return `<li style="--c:${CO_BH[p.co].col}">${coMark(p.co, 34)}<span class="num">${eur(p.money)}</span><span class="mp-ps">${p.plants.map(pl => `<i style="--bg:${PLANT_BH[E.PLANTS[pl.n].type].bg};--k:${PLANT_BH[E.PLANTS[pl.n].type].ink}">${pl.n}</i>`).join('')}</span></li>`; }).join('')}</ol>
      <div class="mp-tot"><span class="lbl">Total</span><b class="num"></b><span class="mp-cash">of ${eur(me.money)}</span><button class="btn go">Buy</button></div>`;
    draw();
    const cv = root.querySelector('canvas'); R = createRenderer(cv, { shadowSize: 1024, post: true, preserve: true });
    const W = createStage(R, V, { plantType: (n) => E.PLANTS[n].type, style: MAP.style, me: me.co }); const cam = attachCamera(R, cv, { onMove: () => {}, lim: { dist: [4, 90], x: [-14, 14], z: [-14, 14], pitch: [.3, 1.4] } });
    R.resize(); const ids = me.cities.length ? me.cities : V.players[1].cities; const f = W.frameIds(ids, cv.clientWidth / Math.max(1, cv.clientHeight)); cam.set({ ...f, dist: f.dist * .8 }, true); R.invalidate();
    root.querySelectorAll('.mp-col').forEach((c, i) => A(c, [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 600, { delay: i * 110 })); }

  return Object.assign(T, { root, destroy: () => { R?.destroy(); root.remove(); } });
}
