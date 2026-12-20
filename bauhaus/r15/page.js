/* GM2 Bauhaus round 7 — concept page: a whole playable game, the big moments on their own, plant cards and marks. */
import './diag15.js'; /* first: it listens for errors from here on */
import './geo11.js';
import { poster } from './screen.js';
import { mountGame } from './game.js';
import { mountMoment } from './moments.js';
import { ENGINE } from '../../studio/play.js';
import { createAI } from './ai15.js';
import { D } from '../../studio/director.js';
import { RES, RES_BH, CO_BH, fuel, coMark, MAP } from './tokens.js';
if (['cream', 'tone', 'color'].includes(new URLSearchParams(location.search).get('map'))) MAP.style = new URLSearchParams(location.search).get('map');

const Q = new URLSearchParams(location.search); const $ = (s) => document.querySelector(s);
if (Q.get('reduced') === '1') D.reduced = true;
const frame = $('#frame'); let pst = null;
const scaleTo = (el, wrap, W, H) => { const s = Math.min(1, wrap.parentElement.clientWidth / W); el.style.transform = `scale(${s})`; el.style.transformOrigin = '0 0'; wrap.style.height = H * s + 'px'; wrap.style.width = W * s + 'px'; };
const PLAY = document.body.classList.contains('play'); // game15.html: the game alone, fitted to the whole screen
function fit() { const g = window.game; if (g?.root && PLAY) { const k = Math.min(innerWidth / 1180, innerHeight / 820); g.root.style.transform = `scale(${k})`; g.root.style.transformOrigin = '0 0'; frame.style.width = 1180 * k + 'px'; frame.style.height = 820 * k + 'px'; g.R.resize?.(); }
  else if (g?.root) { scaleTo(g.root, frame, 1180, 820); g.R.resize?.(); } if (pst) scaleTo(pst.root, $('#poster'), 1180, 820); }
const auto = Q.get('auto') ? { players: +(Q.get('players') || 4), me: 'kohle', rivals: ['eco', 'atom', 'petro', ...Object.keys(CO_BH).filter(k => !['kohle', 'eco', 'atom', 'petro'].includes(k))], /* ?players=6 for the 5–6 seat check (DEC-079) */ level: Q.get('level') || 'normal', mode: Q.get('auto'), seed: +(Q.get('seed') || 4242), humans: +(Q.get('humans') || 1), promos: Q.has('promos'), scenario: Q.get('scen') || undefined, map: Q.get('map') && !['cream', 'tone', 'color'].includes(Q.get('map')) ? Q.get('map') : undefined } : null;
/* round 19 review links: ?guide=1|0 sets the guided game, ?lang=de the language, ?at=auction|bid|resources|build|power|end&r=N plays forward to that moment */
if (Q.get('guide')) try { localStorage.setItem('gm2-18-guide', Q.get('guide') === '1' ? 'on' : 'off'); } catch {}
const game = mountGame(frame, { autostart: auto, gate: Q.has('nogate') ? false : undefined, preserve: Q.has('shot'), seed: Q.get('seed') ? +Q.get('seed') : undefined, rivals: Q.get('rivals') || undefined, opening: Q.get('opening') ? +Q.get('opening') : undefined, onMount: () => requestAnimationFrame(fit) });
window.game = game; fit();
/* DEC-118: landscape only. Held upright, the game stands still behind a sheet that asks for the turn. Touch devices only: a tall window on a Mac cannot be turned */
if (PLAY) { const up = matchMedia('(orientation: portrait) and (any-pointer: coarse)'), sh = document.createElement('div'); sh.className = 'turn20'; sh.setAttribute('role', 'alertdialog'); sh.setAttribute('aria-label', 'Turn the iPad'); sh.tabIndex = -1;
  sh.innerHTML = '<svg viewBox="0 0 300 300" aria-hidden="true"><rect x="70" y="30" width="160" height="240" rx="14" fill="#161616"/><rect x="82" y="46" width="136" height="208" fill="#24587F"/><circle cx="150" cy="150" r="44" fill="#D7301F"/></svg><h2>Turn the iPad</h2><p>Grid Master plays in landscape. A running game is paused.</p>';
  const turn = () => { D.paused = up.matches; frame.inert = up.matches; if (up.matches) { document.body.appendChild(sh); sh.focus({ preventScroll: true }); if (!D.reduced) sh.querySelector('svg').animate([{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'rotate(90deg)', offset: .6 }, { transform: 'rotate(90deg)' }], { duration: 2600, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }); } else { sh.remove(); fit(); } };
  up.addEventListener('change', turn); if (up.matches) turn(); }
document.querySelectorAll('#rvseg button').forEach(b => b.onclick = () => { game.prefs.rivals = b.dataset.v; document.querySelectorAll('#rvseg button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
addEventListener('resize', fit);
if (!PLAY) {
$('#restart').onclick = () => game.start();
$('#opening').onclick = () => game.replay();
document.querySelectorAll('#opseg button').forEach(b => { b.classList.toggle('on', +b.dataset.v === (game.prefs.opening || 0)); b.onclick = () => { game.prefs.opening = +b.dataset.v; document.querySelectorAll('#opseg button').forEach(x => x.classList.toggle('on', x === b)); game.replay(); }; });
document.querySelectorAll('#auseg button').forEach(b => b.onclick = () => { game.prefs.auto = !!b.dataset.v; document.querySelectorAll('#auseg button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
/* round 12: the three paper maps side by side — switching re-mounts what is on screen with the other map */
document.querySelectorAll('#mapseg button').forEach(b => { b.classList.toggle('on', b.dataset.v === MAP.style); b.onclick = () => { MAP.style = b.dataset.v; document.querySelectorAll('#mapseg button').forEach(x => x.classList.toggle('on', x === b));
  const k = game.kind; if (['auction', 'resources', 'build', 'power'].includes(k)) game.phase(); else if (k === 'win') game.win(); else if (k === 'round') game.round(); else game.start(); showMoment(document.querySelector('#mseg button.on')?.dataset.v || 'round'); }; });

function showMoment(k) { pst?.destroy(); $('#poster').replaceChildren(); pst = mountMoment($('#poster'), k); fit(); window.pst = pst;
  document.querySelectorAll('#mseg button').forEach(b => { b.classList.toggle('on', b.dataset.v === k); b.setAttribute('aria-pressed', b.dataset.v === k); }); }
document.querySelectorAll('#mseg button').forEach(b => b.onclick = () => showMoment(b.dataset.v));
showMoment('round'); window.showMoment = showMoment; }
if (!PLAY) {
$('#pos').innerHTML = [4, 5, 6, 10, 11, 13, 22, 29].map(n => poster(ENGINE, n, { store: n === 10 ? { coal: 2 } : n === 11 ? { uranium: 1 } : {} })).join('');
$('#res').innerHTML = RES.map(r => `<div class="tk-i">${fuel(r, 48)}<b>${RES_BH[r].name}</b><small>one ${RES_BH[r].obj.replace(/s$/, '')} = one unit</small></div>`).join('');
$('#cos').innerHTML = Object.entries(CO_BH).map(([k, c]) => `<div class="tk-i">${coMark(k, 52)}<b>${c.name}</b><small>${c.ability}</small></div>`).join('');
}
/* review helper: play the engine forward (AI for everyone) until cond, then mount that phase */
window.jump = (cond) => { const C = game.C, AI = createAI(C.E); let g = 0; while (!cond(C.ES) && C.ES.fsm !== 'GAME_OVER' && g++ < 9000) C.ES = C.E.apply(C.ES, AI.decide(C.ES, C.E.actor(C.ES))).state; game.next ? game.next() : game.phase(); };
window.bh = { game, ready: true };
{ const F = { auction: 'PHASE_2_SELECT_PLANT', bid: 'PHASE_2_BIDDING', resources: 'PHASE_3_BUY_RESOURCES', build: 'PHASE_4_BUILD_CITIES', power: 'PHASE_5_BUREAUCRACY', end: 'GAME_OVER' }[Q.get('at')], r = +(Q.get('r') || 2);
  if (F && auto) setTimeout(() => window.jump(S => S.fsm === F && (F === 'GAME_OVER' || (S.round >= r && game.C.E.actor(S) === 0))), 900); }
if (Q.get('lang') === 'de') import('./i18n.js').then(m => m.setLang('de'));
/* round 11: on iPad a double tap must never zoom the page (it used to zoom instead of adding fuel) */
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
['gesturestart', 'gesturechange'].forEach(k => document.addEventListener(k, (e) => e.preventDefault(), { passive: false }));
/* blocking the zoom also cancels the browser's click for the second tap, so send that click ourselves: two quick taps on + add two */
let lastTouch = 0; document.addEventListener('touchend', (e) => { const t = Date.now(); if (t - lastTouch < 350 && e.target.closest('#frame') && e.changedTouches.length === 1) { e.preventDefault(); const p = e.changedTouches[0]; const el = document.elementFromPoint(p.clientX, p.clientY) || e.target; if (!el.closest('textarea, input, select')) el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: p.clientX, clientY: p.clientY })); } lastTouch = t; }, { passive: false });
/* round 14: tap feedback in the Bauhaus manner: a small square leaves the finger, turns a quarter and opens out (red on a main action) */
document.addEventListener('pointerdown', (e) => { const b = e.target.closest?.('#frame button:not(:disabled)'); if (!b || D.reduced) return;
  const t = document.createElement('i'); t.className = 'tap14'; t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px'; if (b.matches('.go, .btn.go')) t.style.borderColor = 'var(--red)'; document.body.appendChild(t);
  t.animate([{ transform: 'scale(.6) rotate(0deg)', opacity: 1 }, { transform: 'scale(3.4) rotate(90deg)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,0,0,1)' }).finished.then(() => t.remove()); });
