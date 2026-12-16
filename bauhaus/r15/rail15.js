/* DEC-172 (GM-79) · Plan drawer, on the rail of round 15. Every map is a drawing sheet standing in an architect's drawer. Drag: the sheets run on with
   inertia and click into a detent at every map; the one in the middle is pulled up out of the drawer, then its regions rise in
   their colours. Touching a region on the pulled sheet presses it down and names it. */
import { MAPS, relief, rising, Spring, loop, fit, tick, facts, chev, clamp, ease, RM } from './relief15.js';

export function mount(host, api) {
  host.innerHTML = `<canvas class="ra-cv" aria-hidden="true"></canvas>
    <div class="ra-info"></div>
    <div class="ra-nav"><button class="ra-a" data-d="-1" aria-label="Previous map">${chev(-1)}</button><span class="ra-n"></span><button class="ra-a" data-d="1" aria-label="Next map">${chev(1)}</button></div>
    <p class="ra-reg" aria-live="polite"></p>`;
  const c = host.querySelector('.ra-cv'), info = host.querySelector('.ra-info'), num = host.querySelector('.ra-n'), regEl = host.querySelector('.ra-reg');
  const N = MAPS.length; const P = new Spring(api.i, 230, 30); let mode = 'rest', v = 0, settledAt = performance.now() / 1000 - 9, lastDet = api.i, cache = new Map(), S = 0, thunk = 0, press = null, pressS = new Spring(0, 400, 28);
  const rel = (j) => { const k = j + ':' + Math.round(S); if (!cache.has(k)) cache.set(k, relief(MAPS[j], S * .8, S * .64, { pad: 4, fitLand: true, maxH: 40, dot: Math.max(2.2, S / 150) })); return cache.get(k); };
  const showInfo = (i) => { info.innerHTML = facts(MAPS[i]); num.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${N}`; };
  showInfo(api.i);
  const settle = (i) => { if (i !== api.i) api.set(i, 'rail'); showInfo(i); settledAt = performance.now() / 1000; tick(true); };
  const goTo = (i) => { i = clamp(i, 0, N - 1); mode = 'snap'; P.t = i; };
  const off = api.on((i, src) => { if (src !== 'rail') { goTo(i); } });

  /* input: drag, flick, wheel, keys, tap a side plinth, press a region */
  let sx = 0, p0 = 0, lx = 0, lt = 0, moved = 0, down = false;
  const geo = () => { const r = c.getBoundingClientRect(); return { w: r.width, h: r.height, cx: r.width / 2, cy: r.height - 52 - S * .5, sp: S * .74 }; }; /* the map in hand stands on the ruler, as large as the height allows */
  const xOf = (o, G) => { const a = Math.abs(o), s = Math.sign(o); return G.cx + s * (a <= 1 ? a * G.sp : G.sp + (a - 1) * G.sp * .5); };
  const scOf = (o) => { const a = Math.abs(o); return a <= 1 ? 1 - .58 * ease.inOut(a) : Math.max(.24, .42 - (a - 1) * .06); }; /* the others are small: a glimpse, not a choice */
  c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); down = true; sx = lx = e.clientX; lt = e.timeStamp; p0 = P.x; v = 0; moved = 0; mode = 'drag';
    const G = geo(), r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const R = rel(api.i);
    if (Math.abs(P.x - api.i) < .02) { const y0 = G.cy - 16 - S * .45 + S * .175, rx = x - (G.cx - R.W / 2), ry = y - y0 + 8 + S * .03; const hit = R.hit(rx, ry); if (hit) { press = hit; pressS.t = 1; regEl.textContent = MAPS[api.i].regs[hit].name; regEl.classList.add('on'); tick(); } } };
  c.onpointermove = (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 8 && press) { pressS.t = 0; press = null; regEl.classList.remove('on'); }
    if (moved > 8) { P.x = p0 - dx / geo().sp; const dt = Math.max(1, e.timeStamp - lt); v = .8 * v + .2 * (-(e.clientX - lx) / geo().sp) / (dt / 1000); lx = e.clientX; lt = e.timeStamp; } };
  c.onpointerup = (e) => { if (!down) return; down = false; pressS.t = 0; if (press) { press = null; setTimeout(() => regEl.classList.remove('on'), 900); }
    if (moved <= 8) { const G = geo(), r = c.getBoundingClientRect(), x = e.clientX - r.left; let best = null, bd = 1e9; for (let j = 0; j < N; j++) { const dd = Math.abs(xOf(j - P.x, G) - x); if (dd < bd && dd < S * scOf(j - P.x) / 2) { bd = dd; best = j; } } if (best != null && best !== api.i) goTo(best); else mode = 'snap'; return; }
    mode = Math.abs(v) > .6 ? 'coast' : 'snap'; if (mode === 'snap') P.t = clamp(Math.round(P.x), 0, N - 1); P.v = 0; };
  c.onpointercancel = c.onpointerup;
  let wheelT = 0; c.onwheel = (e) => { e.preventDefault(); P.x = clamp(P.x + (e.deltaX || e.deltaY) / 320, -.4, N - .6); mode = 'drag'; clearTimeout(wheelT); wheelT = setTimeout(() => { mode = 'snap'; P.t = clamp(Math.round(P.x), 0, N - 1); P.v = 0; }, 120); };
  host.querySelectorAll('.ra-a').forEach(b => b.onclick = () => goTo(Math.round(P.t) + +b.dataset.d));
  const key = (e) => { if (e.key === 'ArrowRight') goTo(Math.round(P.t) + 1); if (e.key === 'ArrowLeft') goTo(Math.round(P.t) - 1); }; addEventListener('keydown', key);

  const stop = loop((dt, now) => {
    if (mode === 'coast') { P.x += v * dt; v *= Math.exp(-dt * 3.2); if (P.x < -.3 || P.x > N - .7) v *= Math.exp(-dt * 20);
      if (Math.abs(v) < 1.4) { mode = 'snap'; P.t = clamp(Math.round(P.x + v * .18), 0, N - 1); P.v = v; } }
    else if (mode === 'snap') { P.step(dt); if (P.rest) { P.x = P.t; mode = 'rest'; settle(P.t); } }
    const det = clamp(Math.round(P.x), 0, N - 1); if (det !== lastDet) { lastDet = det; thunk = 1; if (mode !== 'rest') { tick(); showInfo(det); } }
    thunk = Math.max(0, thunk - dt * 6); pressS.step(dt);
    const { g, w, h } = fit(c); const s2 = Math.round(Math.max(60, Math.min((h - 80) / .98, w * .5))); if (s2 !== S) { S = s2; cache.clear(); }
    const G = geo(); g.clearRect(0, 0, w, h);
    const ry = G.cy + S * .5 + 34;
    const idx = []; for (let j = 0; j < N; j++) { const o = j - P.x; if (Math.abs(o) < 4.2) idx.push(j); } idx.sort((a, b) => Math.abs(b - P.x) - Math.abs(a - P.x));
    const since = now - settledAt;
    for (const j of idx) { const o = j - P.x, a = Math.abs(o), sc = scOf(o) * (j === det ? 1 - .018 * thunk : 1), x = xOf(o, G), near = clamp(1 - a * 2.2), lifted = j === api.i && mode === 'rest' ? 1 : 0;
      const pw = S * sc, ph = S * .9 * sc, y = G.cy + .45 * S * (1 - sc) - near * 16; g.globalAlpha = clamp(1.15 - a * .35, .5, 1);
      /* the sheet: paper, an ink frame, and on the pulled one its sheet number where a drawing carries it */
      g.save(); g.shadowColor = 'rgba(40,32,20,.3)'; g.shadowBlur = 14 + 30 * near; g.shadowOffsetX = 4 + 8 * near; g.shadowOffsetY = 8 + 16 * near; g.fillStyle = '#FBFAF5'; g.fillRect(x - pw / 2, y - ph / 2, pw, ph); g.restore();
      g.strokeStyle = '#161616'; g.lineWidth = 1 + near; g.strokeRect(x - pw / 2, y - ph / 2, pw, ph);
      g.lineWidth = .75; g.strokeStyle = 'rgba(22,22,22,.35)'; const m = 9 * sc; g.strokeRect(x - pw / 2 + m, y - ph / 2 + m, pw - 2 * m, ph - 2 * m);
      if (near > .5) { g.fillStyle = `rgba(215,48,31,${(near - .5) * 2})`; g.fillRect(x - pw / 2, y - ph / 2, pw, 6); g.font = `700 12px Futura, 'Century Gothic', sans-serif`; g.textAlign = 'left'; g.fillText(`${String(j + 1).padStart(2, '0')} / ${N}`, x - pw / 2 + m + 8, y - ph / 2 + m + 18); }
      /* the relief */
      const R = rel(j); let lift = {}, paint = () => ({ a: 'plaster' });
      if (lifted) { const rs = rising(R, since - .18, { h: S * .05 }); lift = rs.lift; paint = (r) => ({ a: 'plaster', b: 'region', t: rs.prog[r] }); 
        /* once it stands, its regions take turns to rise a little: press one to read its name */
        if (!RM && !press && since > 2.6) { const ks = Object.keys(rs.prog), t2 = since - 2.6, r = ks[Math.floor(t2 / 1.4) % ks.length]; lift[r] = (lift[r] || 0) + S * .04 * Math.sin(Math.PI * ((t2 % 1.4) / 1.4)) ** 2; } } /* plaster straight to pigment: no red stage */
      if (press && j === api.i) lift = { ...lift, [press]: (lift[press] || 0) - 7 * pressS.x };
      R.draw(g, x - R.W * sc / 2, y - ph / 2 + S * .175 * sc, { scale: sc, h0: 3 + 5 * near, lift, paint, shadow: .9 });
      if (a > .5) { g.fillStyle = 'rgba(22,22,22,' + clamp(1.2 - a * .25) + ')'; g.font = `700 ${Math.max(12, Math.round(17 * sc / .5))}px Futura, 'Century Gothic', sans-serif`; g.textAlign = 'center'; g.fillText(MAPS[j].name, x, y - ph / 2 - 10, Math.max(pw, G.sp * .48)); /* the neighbours' names hover above their sheets, clear of the map */ } }
    g.globalAlpha = 1;
    /* the drawer front, over the sheets' feet: oak-grey body, a lit top lip, index notches and one steel pull */
    const dy = ry - 30, dh = h - dy;
    g.save(); g.shadowColor = 'rgba(40,32,20,.35)'; g.shadowBlur = 16; g.shadowOffsetY = -3; g.fillStyle = '#D9D3C3'; g.fillRect(0, dy, w, dh); g.restore();
    g.fillStyle = '#F4F1E8'; g.fillRect(0, dy, w, 3); g.fillStyle = 'rgba(22,22,22,.55)'; g.fillRect(0, dy + 3, w, 1);
    for (let j = 0; j < N; j++) { const x = xOf(j - P.x, G); if (x < -20 || x > w + 20) continue; const on = j === det; g.fillStyle = on ? '#D7301F' : 'rgba(22,22,22,.4)'; g.fillRect(x - (on ? 2 : 1), dy + 4, on ? 4 : 2, on ? 12 : 7); }
    const hw = Math.min(150, w * .3), hy = dy + Math.min(30, dh * .5);
    g.fillStyle = 'rgba(22,22,22,.18)'; g.fillRect(G.cx - hw / 2 + 3, hy + 4, hw, 12);
    g.fillStyle = '#8B9299'; g.fillRect(G.cx - hw / 2, hy, hw, 12); g.fillStyle = '#C3C9CF'; g.fillRect(G.cx - hw / 2, hy, hw, 4);
    g.strokeStyle = '#161616'; g.lineWidth = 1.5; g.strokeRect(G.cx - hw / 2, hy, hw, 12);
    g.globalAlpha = 1;
  });
  return () => { stop(); off(); removeEventListener('keydown', key); };
}
