/* DEC-194 · Table pan, the map step of round 15 (replaces the plan drawer of rail15.js). No furniture: the maps lie on the table itself, the next one peeks in from each edge. Drag the table
   sideways; it runs on with inertia and settles with the map in the middle, whose regions then rise in their colours.
   The special rules stand beside it as numbered, ink-edged tags (they change the game, not a place); a tap unfolds one. */
import { MAPS, relief, rising, Spring, loop, fit, tick, facts, chev, clamp, ease } from './relief15.js';

export function mount(host, api) {
  host.innerHTML = `<canvas class="tp-cv" aria-hidden="true"></canvas><div class="tp-info"></div><div class="tp-pins"></div>
    <div class="tp-nav"><button class="tp-a" data-d="-1" aria-label="Previous map">${chev(-1)}</button><span class="tp-c"></span><button class="tp-a" data-d="1" aria-label="Next map">${chev(1)}</button></div>`;
  const c = host.querySelector('.tp-cv'), num = host.querySelector('.tp-c'), info = host.querySelector('.tp-info'), pins = host.querySelector('.tp-pins');
  const N = MAPS.length, P = new Spring(api.i, 230, 30);
  let mode = 'rest', v = 0, settledAt = performance.now() / 1000 - 9, lastDet = api.i, S = 0, down = false, sx = 0, p0 = 0, lx = 0, lt = 0, moved = 0, cache = new Map(), pinFor = -1;
  const rel = (j) => { const k = j + ':' + S; if (!cache.has(k)) cache.set(k, relief(MAPS[j], S * .9, S * .8, { pad: 4, maxH: 40, dot: Math.max(2.2, S / 150) })); return cache.get(k); };
  /* a map's first draw builds its masks, side stacks and shadows (tens of ms): do it ahead in idle slots, nearest first, so a swipe never pays for it */
  let warmT = 0, dim = 0; const wc = document.createElement('canvas').getContext('2d'), rising1 = () => ({ a: 'plaster', b: 'region', t: 1 });
  const warm = () => { clearTimeout(warmT); const s0 = S, order = [...Array(N).keys()].sort((x, y) => Math.abs(x - api.i) - Math.abs(y - api.i)); let n = 0;
    const next = () => { if (S !== s0 || n >= N) return; const R = rel(order[n++]); R.draw(wc, 0, 0, {}); R.draw(wc, 0, 0, { paint: rising1 }); warmT = setTimeout(next, 30); }; warmT = setTimeout(next, 300); };
  const showInfo = (i) => { info.innerHTML = facts(MAPS[i]); info.querySelector('.fx-ru')?.remove(); num.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${N}`; };
  showInfo(api.i);
  const geo = (w, h) => ({ w, h, cx: w / 2, cy: h * .5, sp: w * .44 });
  const xOf = (o, G) => G.cx + o * G.sp * (Math.abs(o) > 1 ? 1 : 1);
  const scOf = (o) => 1 - .4 * ease.inOut(clamp(Math.abs(o)));
  const goTo = (i) => { i = clamp(i, 0, N - 1); mode = 'snap'; P.t = i; pins.classList.remove('on'); };
  const settle = (i) => { if (i !== api.i) api.set(i, 'table'); showInfo(i); settledAt = performance.now() / 1000; tick(true); };
  const off = api.on((i, src) => { if (src !== 'table') goTo(i); });

  /* rules change the game, not a place, so they get no leader line: two columns of the game's own rule chips beside the map.
     They are the chips of facts() (unfold on tap, DEC-162, handled in relief15.js), only placed here */
  const layoutPins = (G) => { const R = rel(api.i), x0 = G.cx - R.W / 2, y0 = Math.max(0, G.cy - R.H / 2);
    const t = document.createElement('div'); t.innerHTML = facts(MAPS[api.i]); const li = [...t.querySelectorAll('.fx-ru > li')], k = Math.ceil(li.length / 2);
    pins.innerHTML = ''; [li.slice(0, k), li.slice(k)].forEach((g, n) => { if (!g.length) return; const col = document.createElement('div'); col.className = 'tp-col'; col.style.cssText = `left:${n ? x0 + R.W + 6 : x0 - 226}px;top:${y0 + 14}px`;
      const ul = document.createElement('ul'); ul.className = 'fx-ru'; g.forEach(x => ul.appendChild(x)); col.appendChild(ul); pins.appendChild(col); }); pinFor = api.i; };

  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); down = true; sx = lx = e.clientX; lt = e.timeStamp; p0 = P.x; v = 0; moved = 0; mode = 'drag'; };
  c.onpointermove = (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
    if (moved > 8) { pins.classList.remove('on'); P.x = p0 - dx / (c.clientWidth * .44); const dt = Math.max(1, e.timeStamp - lt); v = .8 * v + .2 * (-(e.clientX - lx) / (c.clientWidth * .44)) / (dt / 1000); lx = e.clientX; lt = e.timeStamp; } };
  c.onpointerup = (e) => { if (!down) return; down = false;
    if (moved <= 8) { const r = c.getBoundingClientRect(), G = geo(r.width, r.height), x = e.clientX - r.left; const j = Math.round((x - G.cx) / G.sp + P.x); if (j !== Math.round(P.x) && j >= 0 && j < N) return goTo(j); }
    mode = Math.abs(v) > .6 ? 'coast' : 'snap'; if (mode === 'snap') P.t = clamp(Math.round(P.x), 0, N - 1); P.v = 0; };
  c.onpointercancel = c.onpointerup;
  let wt = 0; c.onwheel = (e) => { e.preventDefault(); pins.classList.remove('on'); P.x = clamp(P.x + (e.deltaX || e.deltaY) / 320, -.4, N - .6); mode = 'drag'; clearTimeout(wt); wt = setTimeout(() => { mode = 'snap'; P.t = clamp(Math.round(P.x), 0, N - 1); P.v = 0; }, 120); };
  host.querySelectorAll('.tp-a').forEach(b => b.onclick = () => goTo(Math.round(P.t) + +b.dataset.d));
  const key = (e) => { if (e.key === 'ArrowRight') goTo(Math.round(P.t) + 1); if (e.key === 'ArrowLeft') goTo(Math.round(P.t) - 1); }; addEventListener('keydown', key);

  const stop = loop((dt, now) => {
    if (mode === 'coast') { P.x += v * dt; v *= Math.exp(-dt * 3.2); if (P.x < -.3 || P.x > N - .7) v *= Math.exp(-dt * 20);
      if (Math.abs(v) < 1.4) { mode = 'snap'; P.t = clamp(Math.round(P.x + v * .18), 0, N - 1); P.v = v; } }
    else if (mode === 'snap') { P.step(dt); if (P.rest) { P.x = P.t; mode = 'rest'; settle(P.t); } }
    const det = clamp(Math.round(P.x), 0, N - 1); if (det !== lastDet) { lastDet = det; if (mode !== 'rest') { tick(); showInfo(det); } }
    const { g, w, h } = fit(c); const s2 = Math.round(Math.min(h * .84, w * .46)); if (s2 !== S) { S = s2; cache.clear(); pinFor = -1; warm(); }
    const G = geo(w, h); g.clearRect(0, 0, w, h);
    const idx = []; for (let j = 0; j < N; j++) if (Math.abs(j - P.x) < 1.5) idx.push(j); idx.sort((a, b) => Math.abs(b - P.x) - Math.abs(a - P.x));
    const since = now - settledAt, rest = mode === 'rest'; dim += ((pins.classList.contains('on') ? 1 : 0) - dim) * Math.min(1, dt * 9); /* the chips stand over the neighbours: let those recede */
    for (const j of idx) { const o = j - P.x, sc = scOf(o), R = rel(j), lifted = rest && j === api.i;
      let lift = {}, paint = () => ({ a: 'plaster' });
      if (lifted) { const rs = rising(R, since - .12, { h: S * .05 }); lift = rs.lift; paint = (r) => ({ a: 'plaster', b: 'region', t: rs.prog[r] }); }
      R.draw(g, xOf(o, G) - R.W * sc / 2, G.cy - R.H * sc / 2, { scale: sc, h0: 3 + 5 * (1 - Math.abs(o)), lift, paint, shadow: .9, alpha: () => clamp(1.35 - Math.abs(o) * .5) * (1 - .75 * dim * clamp(Math.abs(o) * 2)) }); }
    if (rest) { if (pinFor !== api.i) layoutPins(G); if (since > .9) pins.classList.add('on'); }
  });
  return () => { stop(); off(); clearTimeout(warmT); removeEventListener('keydown', key); };
}
