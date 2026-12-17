/* While the rivals power their grids the board is read as a plan (DEC-170): the camera tips to straight down and the 3D
   table gives way to the home screen's map, paper land on blue with ink lines and square cities. Only the company being
   paid has colour and light; its current runs out link by link and every city it powers lights yellow. */
import { D } from '../../studio/director.js';
import { CO_BH, coMark } from './tokens.js';
import { HC } from './home.js';

const path = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="square" ${more}/>`;
export function mountPlan(world, W, cam, asp) {
  let el = null, svg = null, run = 0;
  const g = W.plan(), P = g.P, f4 = (v) => +v.toFixed(4);
  const xs = g.cities.map(id => P[id][0]), u = (Math.max(...xs) - Math.min(...xs) || 2) / 95; /* one city half-size, in board units */
  const sq = (id, r, fill, more = '') => `<rect x="${f4(P[id][0] - r)}" y="${f4(P[id][1] - r)}" width="${f4(2 * r)}" height="${f4(2 * r)}" fill="${fill}" ${more}/>`;
  const ln = (a, b) => `M${f4(P[a][0])} ${f4(P[a][1])}L${f4(P[b][0])} ${f4(P[b][1])}`;
  const A = (e, kf, duration, delay = 0, easing = 'cubic-bezier(.2,0,0,1)') => e.animate(kf, { duration, delay, easing, fill: 'both' });
  /* the plan lies on the board plane: three projected points give the affine that keeps it on the 3D board, also while the camera moves */
  function sync() { if (!el) return; const o = W.R.project([0, 0, 0]), x = W.R.project([1, 0, 0]), z = W.R.project([0, 0, 1]);
    svg.firstElementChild.setAttribute('transform', `matrix(${[x.x - o.x, x.y - o.y, z.x - o.x, z.y - o.y, o.x, o.y].map(f4).join(' ')})`); }
  async function enter() { if (el) return;
    el = document.createElement('div'); el.className = 'pv20'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg><g><path d="${g.land.map(q => 'M' + q.map(p => `${f4(p[0])} ${f4(p[1])}`).join('L') + 'Z').join('')}" fill="${HC.paper}"/>
      ${path(g.edges.map(([a, b]) => ln(a, b)).join(''), HC.ink, 1, 'opacity=".28"')}<g class="pv20-net"></g></g></svg><div class="pv20-c"></div>`;
    svg = el.querySelector('svg'); world.querySelector('canvas').after(el); world.classList.add('pv20on'); sync();
    cam.resetTouched?.();
    const fade = A(el, [{ opacity: 0 }, { opacity: 1 }], D.reduced ? 0 : 420, D.reduced ? 0 : 520);
    await Promise.all([cam.fly(W.frameTop(asp()), 900), fade.finished.catch(() => {})]); }
  /* p: the company as it was when it powered; ids: the cities it powers; all: every company, for who stands where */
  async function show(p, ids, income, all, quick) { const me = ++run; await enter(); if (me !== run || !el) return;
    const col = CO_BH[p.co].col, lit = new Set(ids), own = new Set(p.cities);
    const depth = p.cities.length ? { [p.cities[0]]: 0 } : {}, q = p.cities.slice(0, 1);
    while (q.length) { const c = q.shift(); for (const [x, y] of p.links || []) { const n = x === c ? y : y === c ? x : null; if (n != null && depth[n] == null) { depth[n] = depth[c] + 1; q.push(n); } } }
    const max = Math.max(1, ...ids.map(id => depth[id] ?? 0)), step = D.reduced ? 0 : Math.min(quick ? 90 : 300, (quick ? 450 : 1900) / max), d = (id) => depth[id] ?? max;
    const rest = all.filter(o => o.co !== p.co), others = new Set(rest.flatMap(o => o.cities).filter(id => !own.has(id)));
    const links = p.links || [], hot = links.filter(([a, b]) => lit.has(a) && lit.has(b));
    const net = svg.querySelector('.pv20-net');
    net.innerHTML = path(rest.flatMap(o => o.links || []).map(([a, b]) => ln(a, b)).join(''), HC.ink, 1.6, 'opacity=".45"')
      + g.cities.filter(id => !own.has(id)).map(id => others.has(id) ? sq(id, u * .8, HC.ink, 'opacity=".5"') : sq(id, u * .55, HC.paper, `stroke="${HC.ink}" stroke-opacity=".5" stroke-width="1" vector-effect="non-scaling-stroke"`)).join('')
      + path(links.map(([a, b]) => ln(a, b)).join(''), col, 3.5)
      + hot.map(([a, b]) => { const [s, t] = d(a) <= d(b) ? [a, b] : [b, a], at = `pathLength="1" stroke-dasharray="1 2" data-t="${d(s)}"`;
          return path(ln(s, t), HC.yellow, 22, at + ' class="pv20-run halo"') + path(ln(s, t), HC.ink, 9.5, at + ' class="pv20-run"') + path(ln(s, t), HC.yellow, 5.5, at + ' class="pv20-run"'); }).join('')
      + p.cities.filter(id => !lit.has(id)).map(id => sq(id, u, HC.paper, `stroke="${col}" stroke-width="3" vector-effect="non-scaling-stroke"`)).join('')
      + ids.map(id => `<g class="pv20-city" data-t="${d(id)}" style="transform-origin:${f4(P[id][0])}px ${f4(P[id][1])}px">${sq(id, u * 3.2, HC.yellow, 'class="glow"')}${sq(id, u * 1.75, HC.yellow, `stroke="${HC.ink}" stroke-width="2" vector-effect="non-scaling-stroke"`)}${sq(id, u * .95, col)}</g>`).join('');
    const cap = el.querySelector('.pv20-c');
    cap.innerHTML = `${coMark(p.co, 38)}<b class="num">${ids.length}/${p.cities.length}<i class="city-ic"></i></b><b class="num">+€${income}</b>`;
    const runs = [A(cap, [{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], D.reduced ? 0 : 280)];
    net.querySelectorAll('.pv20-run').forEach(e => runs.push(A(e, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], step, e.dataset.t * step, 'linear')));
    net.querySelectorAll('.pv20-city').forEach(e => runs.push(A(e, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], D.reduced ? 0 : quick ? 160 : 340, e.dataset.t * step)));
    await Promise.all(runs.map(a => a.finished.catch(() => {}))); }
  /* dissolve first, straight down and still synced, where plan and board lie exactly on each other; only then tip back.
     The plan is affine and the board perspective, so any overlap with the tilt shows as a double image */
  async function leave() { if (!el) return; const e = el; run++;
    await A(e, [{ opacity: 1 }, { opacity: 0 }], D.reduced ? 0 : 520, 0, 'cubic-bezier(.4,0,.2,1)').finished.catch(() => {});
    el = null; e.remove(); world.classList.remove('pv20on');
    world.querySelectorAll(':scope > :is(.regs, .names, .tags, .pins, .cam-ov)').forEach(o => o.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, {}], { duration: D.reduced ? 0 : 900, easing: 'ease-out' })); /* user, 17 Dec: ends with the fly (900 ms); a longer fade kept changing after the camera had stopped */
    cam.resetTouched?.();
    await cam.fly(W.frameAll(asp()), 900); }
  return { enter, show, leave, sync, get on() { return !!el; } };
}
