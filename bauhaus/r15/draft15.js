/* The start screen "Quadrat" (DEC-175, after Josef Albers) behind the DEC-134 opening: a red square turns once into the plant in
   Essen, the grid and the country appear around it, then the map settles and three squares open behind it. The first tap carries
   the same map into the "New game" door of the menu, with no cut. A tap while it draws skips to the end. Reduced motion shows the
   finished sheet. The films in intro15.js and intro16/ are parked (DEC-174). */
import { D } from '../../studio/director.js';
import { GERMANY as DE } from './mapdata.js';
import { HC } from './home.js';

const W = 1180, H = 820, BOX = [425, 252, 330, 330], K = 1.6;
const SQ = [[374, 210, 432, 'yellow'], [302, 138, 576, 'red'], [230, 30, 720, 'blue']];
const T0 = 1450, STEP = 270; // ms: the square has landed; one link of the build
const DRAW = 'cubic-bezier(.16,1,.3,1)', MECH = 'cubic-bezier(.7,0,.2,1)';
const GRID = 'G<wbr>rid'; // split, or i18n.js would turn the name into “Netz”
const DASH = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], SHOW = [{ opacity: 0 }, { opacity: 1 }], HIDE = [{ opacity: 1 }, { opacity: 0 }];
const WIPE = [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }];

function sheet() {
  const pts = DE.land.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const s = Math.min(BOX[2] / w, BOX[3] / h), ox = BOX[0] + (BOX[2] - w * s) / 2, oy = BOX[1] + (BOX[3] - h * s) / 2;
  const P = (x, y) => [+(ox + (x - x0) * s).toFixed(1), +(oy + (y - y0) * s).toFixed(1)];
  const land = DE.land.slice().sort((a, b) => b.length - a.length).map(pl => 'M' + pl.map(([x, y]) => P(x, y)).join('L') + 'Z').join('');
  const at = Object.fromEntries(DE.cities.map(c => [c.id, P(c.x, c.y)]));
  /* the plant stands in Essen; power spreads from there link by link */
  const src = (DE.cities.find(c => c.name === 'Essen') || DE.cities[0]).id;
  const dist = { [src]: 0 }, q = [src];
  while (q.length) { const a = q.shift(); for (const [x, y] of DE.edges) { const b = x === a ? y : y === a ? x : null; if (b && dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } } }
  const d = (id) => dist[id] ?? 9, box = (id, r, f) => `<rect x="${at[id][0] - r}" y="${at[id][1] - r}" width="${2 * r}" height="${2 * r}" fill="${f}" data-d="${d(id)}"/>`;
  /* each link is drawn from its end nearer the plant, so the build and its pulse run outward */
  const edges = () => DE.edges.map(e => d(e[0]) <= d(e[1]) ? e : [e[1], e[0]]).map(([a, b]) => `<path d="M${at[a]}L${at[b]}" pathLength="1" data-d="${d(a)}"/>`).join('');
  const mark = ''; /* the logo no longer lies on the map (user, 15 Dec 2026) */
  return `<svg class="d15-sq" viewBox="0 0 ${W} ${H}" aria-hidden="true">${SQ.slice().reverse().map(([x, y, a, c]) => `<rect x="${x}" y="${y}" width="${a}" height="${a}" fill="${HC[c]}"/>`).join('')}</svg>
    <svg class="d15-map" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <g class="d15-land"><path class="d15-fill" d="${land}"/><path class="d15-out" d="${land}" pathLength="1"/></g>
      <g class="d15-net">${edges()}</g><g class="d15-pulse" fill="none" stroke="${HC.red}" stroke-width="3">${edges()}</g>
      <g class="d15-city">${DE.cities.map(c => box(c.id, 4, HC.ink)).join('')}</g>
      <g class="d15-lit">${box(src, 6, HC.red).replace('<rect', '<rect class="d15-src"')}</g>${mark}</svg>`;
}

export function mountDraft(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster d15';
  el.innerHTML = `${sheet()}
    <h1 class="d15-w" aria-label="Grid Master"><span aria-hidden="true">${GRID} Master</span></h1>
    <p class="d15-hint"><span>Start</span></p>
    <button class="d15-go" aria-label="Play"></button>`;
  root.appendChild(el);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], runs = [];
  const A = (e, kf, duration, delay = 0, easing = DRAW) => runs.push(e.animate(kf, { duration, delay, easing, fill: 'both' }));
  const st = { el, live: true, done: false };
  st.finish = () => { if (st.done) return; st.done = true;
    runs.forEach(a => a.finish()); if (!D.reduced && !o.still) $('.d15-hint').classList.add('on'); };
  st.destroy = () => { st.live = false; el.remove(); };
  const flat = () => {
    /* while it is drawn the map stands large in the middle of the sheet; it settles as the squares open */
    const cx = BOX[0] + BOX[2] / 2, cy = BOX[1] + BOX[3] / 2, big = `translate(${W / 2 - K * cx}px, ${H / 2 - K * cy}px) scale(${K})`;
    const src = $('.d15-src'), x = +src.getAttribute('x') + 6, y = +src.getAttribute('y') + 6;
    const at = (s, r) => `translate(${cx - x}px, ${cy - y}px) scale(${s / K}) rotate(${r}deg)`;
    A(src, [{ transform: at(0, -90) }, { transform: at(6.4, 0), offset: .42 }, { transform: at(6.4, 0), offset: .55 }, { transform: 'none' }], T0, 0, MECH);
    /* one front travels at constant speed: a link takes STEP, and the next depth leaves as it arrives */
    $$('.d15-net path').forEach(e => A(e, DASH, STEP, T0 + e.dataset.d * STEP, 'linear'));
    $$('.d15-pulse path').forEach(e => A(e, [{ strokeDasharray: '.45 2', strokeDashoffset: .45 }, { strokeDasharray: '.45 2', strokeDashoffset: -1 }], STEP * 1.45, T0 + e.dataset.d * STEP, 'linear'));
    $$('.d15-city rect').forEach(e => A(e, [{ opacity: 0, fill: HC.red, transform: 'scale(.4)' }, { opacity: 1, fill: HC.red, transform: 'scale(1.5)', offset: .3 }, { opacity: 1, fill: HC.ink, transform: 'none' }], 520, T0 + e.dataset.d * STEP - 60, 'ease-out'));
    const end = T0 + (1 + Math.max(...$$('.d15-net path').map(e => +e.dataset.d))) * STEP + 300; /* the sheet waits for the last link */
    A($('.d15-map'), [{ transform: big }, { transform: 'none' }], 800, end, MECH);
    A($('.d15-land'), [{ clipPath: `circle(0px at ${x}px ${y}px) view-box` }, { clipPath: `circle(${H}px at ${x}px ${y}px) view-box` }], end - T0 - 500, T0 + 350, 'cubic-bezier(.4,0,.2,1)');
    A($('.d15-out'), DASH, end - T0 - 700, T0 + 450); A($('.d15-out'), HIDE, 400, end + 200);
    $$('.d15-sq rect').reverse().forEach((e, i) => A(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 620, end + 80 + i * 170, MECH));
    A($('.d15-w'), WIPE, 600, end + 800, MECH); A($('.d15-hint'), SHOW, 300, end + 1150);
    runs[runs.length - 1].finished.then(st.finish, () => {});
  };
  flat(); if (D.reduced || o.still) st.finish();
  el.onclick = () => st.done ? o.onPlay?.() : st.finish();
  return st;
}

/* opening → menu: the type leaves, the map travels into the New game door and becomes its picture; the other doors step in */
export async function morphDraft(root, poster, makeMenu) {
  const menu = makeMenu(D.reduced ? 0 : 200); if (D.reduced) { poster.destroy(); return menu; }
  const pel = poster.el, map = pel.querySelector('.d15-map'), door = menu.el.querySelector('.m20-new'), pic = door.querySelector('svg g');
  pel.style.zIndex = 5; pel.style.background = 'none'; pel.style.pointerEvents = 'none'; menu.el.style.zIndex = 1;
  door.getAnimations().forEach(a => a.cancel()); pic.style.opacity = 0;
  const k = root.getBoundingClientRect().width / W, r0 = root.getBoundingClientRect(), a = pel.querySelector('.d15-fill').getBoundingClientRect(), b = pic.querySelector('path').getBoundingClientRect();
  const s = b.width / a.width, x = (b.left - r0.left - (a.left - r0.left) * s) / k, y = (b.top - r0.top - (a.top - r0.top) * s) / k;
  const run = (e, kf, duration, delay = 0) => e.animate(kf, { duration, delay, easing: MECH, fill: 'both' }).finished;
  pel.querySelectorAll('.d15-w, .d15-hint').forEach(e => run(e, [{ opacity: 1 }, { opacity: 0 }], 180));
  pel.querySelectorAll('.d15-sq').forEach(e => run(e, [{ opacity: 1 }, { opacity: 0 }], 260, 240));
  door.animate([{ clipPath: 'inset(-3px 100% -11px -3px)' }, { clipPath: 'inset(-3px -11px -11px -3px)' }], { duration: 440, delay: 60, easing: MECH, fill: 'backwards' });
  await run(map, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${s})` }], 600).catch(() => {});
  pic.style.opacity = ''; await run(map, [{ opacity: 1 }, { opacity: 0 }], 160).catch(() => {});
  poster.destroy(); return menu;
}
