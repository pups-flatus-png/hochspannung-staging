/* DEC-140 (replaces DEC-134's film, keeps its sheet): the film is intro15.js, played on the game's own board in a frame
   behind the title; it ends where this sheet draws its map. Without 3D the flat DEC-134 drawing plays instead: a red square
   turns once into the plant in Essen, the grid grows and the map slides right. The first tap carries the same map into the "New game" door of the menu, with no cut. A tap while it draws skips to the end.
   Reduced motion shows the finished sheet. */
import { D } from '../../studio/director.js';
import { GERMANY as DE } from './mapdata.js';
import { HC } from './home.js';

const W = 1180, H = 820, BOX = [560, 110, 540, 610];
const DRAW = 'cubic-bezier(.16,1,.3,1)', MECH = 'cubic-bezier(.7,0,.2,1)';
const GRID = 'G<wbr>rid'; // split, or i18n.js would turn the name into “Netz”
const DASH = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], SHOW = [{ opacity: 0 }, { opacity: 1 }];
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
  const mark = ''; /* the logo no longer lies on the map (user, 15 Dec 2026) */
  return `<svg class="d15-map" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><filter id="d15b"><feGaussianBlur stdDeviation="10"/></filter></defs>
      <path class="d15-sh" d="${land}" transform="translate(12 26)" filter="url(#d15b)"/><g class="d15-side"><path d="${land}" transform="translate(0 14)"/></g>
      <g class="d15-land"><path class="d15-fill" d="${land}"/><path class="d15-out" d="${land}" pathLength="1"/></g>
      <g class="d15-net">${DE.edges.map(([a, b]) => `<path d="M${at[a]}L${at[b]}" pathLength="1" data-d="${Math.min(d(a), d(b))}"/>`).join('')}</g>
      <g class="d15-city">${DE.cities.map(c => box(c.id, 6, HC.paper)).join('')}</g>
      <g class="d15-lit">${DE.cities.filter(c => c.id !== src && d(c.id) <= 3).map(c => box(c.id, 6, HC.yellow)).join('')}${box(src, 10, HC.red).replace('<rect', '<rect class="d15-src"')}</g>${mark}</svg>`;
}

export function mountDraft(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster d15';
  el.innerHTML = `${sheet()}
    <svg class="d15-dim" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M80 190H520M80 182V198M520 182V198"/><text x="300" y="180" text-anchor="middle">440</text></svg>
    <h1 class="d15-w" aria-label="Grid Master"><span class="d15-wo" aria-hidden="true">${GRID}<br>Master</span><span class="d15-wf" aria-hidden="true">${GRID}<br>Master</span></h1>
    <p class="d15-tag">Build. Connect. Power.</p><p class="d15-hint">Tap the map to start</p>
    <button class="d15-go" aria-label="Play"></button>`;
  root.appendChild(el);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], runs = [];
  const A = (e, kf, duration, delay = 0, easing = DRAW) => runs.push(e.animate(kf, { duration, delay, easing, fill: 'both' }));
  const st = { el, live: true, done: false };
  let film = null, playing = false, wait = 0;
  const dropFilm = () => { clearTimeout(wait); film?.contentWindow?.intro?.destroy(); film?.remove(); film = null; $('.d15-map').style.opacity = ''; $('.d15-lit').style.display = ''; };
  st.finish = () => { if (st.done) return; st.done = true; clearTimeout(wait); if (film) { if (playing) film.contentWindow.intro.skip(); else dropFilm(); }
    runs.forEach(a => a.finish()); if (!D.reduced && !o.still) $('.d15-hint').classList.add('on'); };
  st.destroy = () => { st.live = false; dropFilm(); el.remove(); };
  const type = (t0) => { A($('.d15-wo'), WIPE, 700, t0, MECH); A($('.d15-dim'), WIPE, 600, t0 + 200); A($('.d15-wf'), WIPE, 600, t0 + 400);
    A($('.d15-tag'), SHOW, 300, t0 + 700); A($('.d15-hint'), SHOW, 300, t0 + 950); };
  const flat = () => {
    /* until the slide the map stands in the middle of the sheet */
    const mid = W / 2 - (BOX[0] + BOX[2] / 2), src = $('.d15-src'), x = +src.getAttribute('x') + 10, y = +src.getAttribute('y') + 10;
    const at = (s, r) => `translate(${W / 2 - mid - x}px, ${H / 2 - y}px) scale(${s}) rotate(${r}deg)`;
    A(src, [{ transform: at(0, -90) }, { transform: at(3.2, 0), offset: .45 }, { transform: at(3.2, 0), offset: .6 }, { transform: 'none' }], 1100, 0, MECH);
    A($('.d15-map'), [{ transform: `translateX(${mid}px)` }, { transform: 'none' }], 700, 3400, MECH);
    $$('.d15-net path').forEach(e => A(e, DASH, 320, 1100 + e.dataset.d * 180)); $$('.d15-city rect').forEach(e => A(e, SHOW, 160, 1300 + e.dataset.d * 180));
    A($('.d15-land'), [{ clipPath: `circle(0px at ${x}px ${y}px) view-box` }, { clipPath: `circle(${H}px at ${x}px ${y}px) view-box` }], 1600, 1500, 'cubic-bezier(.4,0,.2,1)');
    A($('.d15-out'), DASH, 1400, 1600);
    A($('.d15-side'), [{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 450, 2800); A($('.d15-sh'), SHOW, 450, 2850);
    $$('.d15-lit rect:not(.d15-src)').forEach(e => A(e, SHOW, 180, 2600 + e.dataset.d * 160));
    type(3550); runs[runs.length - 1].finished.then(st.finish, () => {});
  };
  if (D.reduced || o.still) { flat(); st.finish(); }
  else {
    film = document.createElement('iframe'); film.className = 'd15-film'; film.tabIndex = -1; film.setAttribute('aria-hidden', 'true');
    $('.d15-map').style.opacity = 0; $('.d15-lit').style.display = 'none'; /* the film's map is uncoloured: so is the drawing that takes its place */ type(0); runs.forEach(a => a.pause()); /* the title waits, hidden, until the film says the country stands */
    const fail = () => { if (st.done || !film) return; console.warn('intro16: film failed (no WebGL2, GL lost or 3.5 s timeout), showing the flat opening'); dropFilm(); runs.splice(0).forEach(a => a.cancel()); flat(); };
    film.addEventListener('gm2-intro', (e) => { if (e.detail === 'fail') fail();
      else if (e.detail === 'play') { playing = true; clearTimeout(wait); }
      else if (e.detail === 'title') runs.forEach(a => a.play());
      else st.finish(); });
    wait = setTimeout(fail, 3500); /* a film that never comes: the sheet stays empty until then */
    film.src = new URL('./intro16/film.html', import.meta.url); el.prepend(film);
  }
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
  /* the film's board gives way to the flat drawing of the same map, which then travels */
  const film = pel.querySelector('.d15-film');
  if (film) { map.style.opacity = ''; run(map, [{ opacity: 0 }, { opacity: 1 }], 280); await run(film, [{ opacity: 1 }, { opacity: 0 }], 280).catch(() => {}); film.contentWindow?.intro?.destroy(); film.remove(); }
  pel.querySelectorAll('.d15-w, .d15-tag, .d15-hint, .d15-dim').forEach(e => run(e, [{ opacity: 1 }, { opacity: 0 }], 180));
  pel.querySelectorAll('.d15-sh, .d15-side, .d15-out').forEach(e => run(e, [{ opacity: 1 }, { opacity: 0 }], 260, 240));
  door.animate([{ clipPath: 'inset(-3px 100% -11px -3px)' }, { clipPath: 'inset(-3px -11px -11px -3px)' }], { duration: 440, delay: 60, easing: MECH, fill: 'backwards' });
  await run(map, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${s})` }], 600).catch(() => {});
  pic.style.opacity = ''; await run(map, [{ opacity: 1 }, { opacity: 0 }], 160).catch(() => {});
  poster.destroy(); return menu;
}
