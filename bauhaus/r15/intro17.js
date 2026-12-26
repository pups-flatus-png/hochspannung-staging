/* The opening: "Night shift" (picked 25 Dec 2026, Atelier E5, DEC-226). A film of the real scene: the red plant lands in Essen, the light runs out from it city by city,
   and the camera rises until the name and PLAY stand in the picture. Then only the switch is live. Pulling it turns the cube and shrinks it to its plant size; the stop
   sends the square to Essen inside the New game door, the map builds there, and only then do the doors step in around it. Pictures and film: tools/render-opening.mjs.
   A tap skips to the resting picture; so do reduced motion and a film that cannot play. */
import { D } from '../../studio/director.js';
import { GERMANY as DE } from './mapdata.js';

const HC = { paper: '#EEEDE8', ink: '#161616', red: '#D7301F' };
const W = 1180, H = 820, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const sp = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const bez = (x1, y1, x2, y2) => { const f = (t, a, b) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 22; i++) { t = (lo + hi) / 2; f(t, x1, x2) < x ? lo = t : hi = t; } return f(t, y1, y2); }; };
const MECH = bez(.7, 0, .2, 1);
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, p) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`; };
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const sqr = (g, cx, cy, s, c, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = c; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); };
const line = (g, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };

/* ---- the map, as draft15.js / start-screens fit it ---- */
const pts = DE.land.flat(), x0 = Math.min(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1]));
const mw = Math.max(...pts.map(p => p[0])) - x0, mh = Math.max(...pts.map(p => p[1])) - y0;
const ES = (DE.cities.find(c => c.name === 'Essen') || DE.cities[0]).id;
const dist = { [ES]: 0 }; { const q = [ES]; while (q.length) { const a = q.shift(); for (const [x, y] of DE.edges) { const b = x === a ? y : y === a ? x : null; if (b && dist[b] == null) { dist[b] = dist[a] + 1; q.push(b); } } } }
const memo = {};
function fit(bx, by, bw, bh) {
  const key = [bx, by, bw, bh].join(); if (memo[key]) return memo[key];
  const s = Math.min(bw / mw, bh / mh), ox = bx + (bw - mw * s) / 2, oy = by + (bh - mh * s) / 2, P = (x, y) => [ox + (x - x0) * s, oy + (y - y0) * s];
  const polys = DE.land.slice().sort((a, b) => b.length - a.length).map(pl => pl.map(([x, y]) => P(x, y)));
  const land = new Path2D(); polys.forEach(pl => { pl.forEach(([x, y], i) => i ? land.lineTo(x, y) : land.moveTo(x, y)); land.closePath(); });
  const at = Object.fromEntries(DE.cities.map(c => [c.id, P(c.x, c.y)])), d = (id) => dist[id] ?? 9;
  const edges = DE.edges.map(e => d(e[0]) <= d(e[1]) ? e : [e[1], e[0]]).map(([a, b]) => ({ a: at[a], b: at[b], d: d(a) }));
  return memo[key] = { s, P, polys, land, edges, cities: DE.cities.map(c => ({ p: at[c.id], d: d(c.id) })), src: at[ES], maxd: Math.max(...edges.map(e => e.d)), w: mw * s, h: mh * s };
}

/* stroke the first fraction p of a polyline: letters, coastlines, wires */
function trace(g, pl, p, close = false) {
  if (p <= 0) return; const n = pl.length, seg = []; let tot = 0;
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = pl[i], b = pl[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(l); tot += l; }
  let rem = tot * p; g.beginPath(); g.moveTo(pl[0][0], pl[0][1]);
  for (let i = 0; i < seg.length; i++) { const a = pl[i], b = pl[(i + 1) % n]; if (rem >= seg[i]) { g.lineTo(b[0], b[1]); rem -= seg[i]; } else { const f = rem / seg[i]; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); break; } }
  g.stroke();
}

/* the build of the grid out of the plant, link by link, as the current opening does; tt = seconds since the plant landed */
function buildMap(g, m, tt, o = {}) {
  const step = o.step ?? .27, lw = o.lw ?? 1.3, cs = o.cs ?? 8, q = step / .27, S = (1 + m.maxd) * step + .3, [sx, sy] = m.src, ease = bez(.4, 0, .2, 1), pop = bez(0, 0, .58, 1);
  const f = ease(sp(tt, .35 * q, S - .15 * q));
  if (f > 0) { g.save(); g.beginPath(); g.arc(sx, sy, f * 760, 0, TAU); g.clip(); g.fillStyle = HC.paper; g.fill(m.land); g.restore(); }
  const op = sp(tt, .45 * q, S - .25 * q), fade = 1 - sp(tt, S + .2 * q, S + .6 * q);
  if (op > 0 && fade > 0) { g.save(); g.globalAlpha = fade; g.strokeStyle = HC.ink; g.lineWidth = lw; m.polys.forEach(pl => trace(g, pl, op, true)); g.restore(); }
  g.strokeStyle = HC.ink; g.lineWidth = 1.3;
  for (const e of m.edges) { const p = clamp((tt - e.d * step) / step); if (p > 0) line(g, e.a, [lerp(e.a[0], e.b[0], p), lerp(e.a[1], e.b[1], p)], HC.ink, lw); }
  for (const e of m.edges) { const u = (tt - e.d * step) / (step * 1.45); if (u > 0 && u < 1) { const a = clamp(-.45 + 1.45 * u), b = clamp(1.45 * u); if (b > a) line(g, [lerp(e.a[0], e.b[0], a), lerp(e.a[1], e.b[1], a)], [lerp(e.a[0], e.b[0], b), lerp(e.a[1], e.b[1], b)], HC.red, lw * 2.3); } }
  for (const c of m.cities) { if (c.d > 8) continue; const u = (tt - (c.d * step - .06 * q)) / (.52 * q); if (u <= 0) continue; const p = pop(clamp(u)); let a = 1, s, col;
    if (p < .3) { const k = p / .3; a = k; s = .4 + 1.1 * k; col = HC.red; } else { const k = (p - .3) / .7; s = 1.5 - .5 * k; col = mix(HC.red, o.cityEnd || HC.ink, k); }
    g.globalAlpha = a; sqr(g, c.p[0], c.p[1], cs * s, col); g.globalAlpha = 1; }
}

const at = (f) => new URL(f, import.meta.url).href;
/* where things stand in the 1180 × 820 picture, as tools/render-opening.mjs prints it; the two sheets hold FR pictures of the pull, COLS in a row, then one without the cube */
const SWITCH = [16, 628, 352, 100], CUBE = [628, 272, 208, 168], KEY = [44, 634, 300, 76], SLAB = [50, 136], TRAV = 151, PULLED = [703.7, 358.3], FR = 48, COLS = 7;
const sheet = (src, [x, y, w, h]) => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url(${src}) 0 0/${w * COLS}px auto;pointer-events:none;visibility:hidden`;
  return { e, to(s, gone) { const i = gone ? FR : Math.round(clamp(s) * (FR - 1)); e.style.backgroundPosition = `${-(i % COLS) * w}px ${-Math.floor(i / COLS) * h}px`; e.style.visibility = i ? 'visible' : 'hidden'; } }; };

/* DEC-160: PLAY is a throw switch. It lags the finger, meets a detent a third of the way, slams into the end stop (the game opens 160 ms later) and falls back if let
   go early. A tap nudges it; Enter or Space throws it. The button is only the grip: the slab itself is in the picture. */
function throwSwitch(host, onPlay, onMove) {
  const [bx, by, bw, bh] = KEY, b = document.createElement('button'); b.setAttribute('aria-label', 'Play'); b.className = 'd17-sw';
  b.style.cssText = `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;padding:0;border:0;border-radius:6px;background:none;touch-action:none;cursor:grab;pointer-events:none`; host.appendChild(b);
  let sx = 0, sv = 0, tg = 0, drag = false, ox = 0, past = false, thrown = false, raf = 0, last = 0;
  const step = (now) => { const dt = clamp((now - last) / 1000, 0, .05); last = now; /* a frame's time can lie before the touch that asked for it: a negative dt made the loop below endless and froze the page */
    for (let n = Math.ceil(dt * 240), h = dt / n; n--;) { sv += (-230 * (sx - tg) - 24 * sv) * h; sx += sv * h;
      if (sx > 1) { sx = 1; if (sv > 1.2 && !thrown) { thrown = true; setTimeout(onPlay, 160); } sv = -sv * .28; } if (sx < 0) { sx = 0; sv = -sv * .28; } }
    onMove(sx); raf = Math.abs(sv) > .002 || Math.abs(sx - tg) > .0008 ? requestAnimationFrame(step) : 0; };
  const run = () => { if (D.reduced) { sx = tg; sv = 0; onMove(sx); if (tg >= 1 && !thrown) { thrown = true; onPlay(); } } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const px = (e) => { const r = b.getBoundingClientRect(); return (e.clientX - r.left) * bw / r.width + bx - SLAB[0]; }; /* from the slab's left edge at rest, in stage pixels */
  const aim = (e) => { const p = clamp((px(e) - ox) / TRAV, 0, 1.15); if (!past && p > .42) past = true; tg = past ? p : Math.min(p, .33); };
  b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (thrown) return; drag = true; b.setPointerCapture(e.pointerId); ox = clamp(px(e) - sx * TRAV, 10, SLAB[1] - 10); past = false; aim(e); run(); });
  b.addEventListener('pointermove', (e) => { if (drag) { aim(e); run(); } });
  const lift = () => { if (!drag) return; drag = false; tg = sx > .96 ? 1 : 0; run(); };
  b.addEventListener('pointerup', lift); b.addEventListener('pointercancel', lift);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!thrown && e.detail === 0) { past = true; tg = 1.1; run(); } });
  return { nudge() { if (!thrown && !drag) { tg = .3; run(); setTimeout(() => { if (!drag && !thrown) { tg = 0; run(); } }, 260); } }, live(on) { b.style.pointerEvents = on ? '' : 'none'; } };
}

const FLY = 13.5, STEP = .27, BTS = .6; // BTS: the square has landed in the door and the map starts
const SPAN = (1 + fit(0, 0, 10, 10).maxd) * STEP + .3; // s: the doors wait for the last city (BTS + SPAN + .1, see morphIntro)
const NIGHT = '#0f1218';

export function mountIntro(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster d17'; el.style.cssText = `position:absolute;inset:0;background:${NIGHT};cursor:pointer;overflow:hidden;user-select:none;-webkit-user-select:none`;
  const full = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none', pic = Object.assign(new Image(), { alt: 'Grid Master', src: at('./night/end.jpg') }), film = Object.assign(document.createElement('video'), { muted: true, playsInline: true, disableRemotePlayback: true }), cv = document.createElement('canvas');
  pic.style.cssText = film.style.cssText = cv.style.cssText = full; pic.style.opacity = 0; const key = sheet(at('./night/switch.jpg'), SWITCH), cube = sheet(at('./night/cube.jpg'), CUBE); el.append(pic, key.e, cube.e, film, cv); root.appendChild(el);
  document.body.style.background = NIGHT; /* the strips beside a 4:3 screen belong to the night too */
  const st = { el, live: true, done: false, hand: null }; let raf = 0, url = '', late = 0;
  const sw = throwSwitch(el, () => o.onPlay?.(), (s) => { if (!st.done) st.finish(); key.to(s); if (!st.hand) cube.to(s); });
  st.finish = () => { if (st.done) return; st.done = true; clearTimeout(late); film.pause(); pic.style.opacity = 1; sw.live(true); (pic.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => film.remove()); };
  st.destroy = () => { st.live = false; clearTimeout(late); cancelAnimationFrame(raf); film.pause(); if (url) URL.revokeObjectURL(url); document.body.style.background = ''; el.remove(); };
  if (D.reduced || o.still) st.finish();
  else { film.onended = film.onerror = st.finish; late = setTimeout(() => { if (!film.currentTime) st.finish(); }, 3000);
    /* fetched whole: Safari asks a video address for byte ranges, which the service worker's cache does not answer */
    fetch(at('./night/film.mp4')).then((r) => { if (!r.ok) throw new Error('film ' + r.status); return r.blob(); }).then((b) => { if (st.done || !st.live) return; film.src = url = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); return film.play(); }).catch(st.finish); }
  const g = cv.getContext('2d');
  /* the way out: paper comes up over the night, the square flies to the door's own Essen, the map builds from it */
  st.leave = () => { cube.to(1, true); document.body.style.background = ''; const w = Math.min(2400, Math.round(root.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2))) || W; cv.width = w; cv.height = Math.round(w * H / W);
    const tick = (now) => { if (!st.live) return; const tt = (now - st.hand.t0) / 1000, DO = st.hand.door; g.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); g.clearRect(0, 0, W, H);
      if (tt < .45) { g.globalAlpha = MECH(sp(tt, 0, .45)); rect(g, 0, 0, W, H, HC.paper); g.globalAlpha = 1; } else if (pic.isConnected) { el.style.background = 'none'; film.remove(); pic.remove(); key.e.remove(); cube.e.remove(); }
      if (tt < BTS) { const q = MECH(sp(tt, 0, .55)); sqr(g, lerp(PULLED[0], DO.src[0], q), lerp(PULLED[1], DO.src[1], q), FLY, HC.red, Math.PI / 2 * (1 + q)); }
      else { const b = tt - BTS; buildMap(g, DO, b, { step: STEP, lw: 1.8, cs: 9, cityEnd: HC.red });
        const k = lerp(FLY, 9, sp(b, SPAN, SPAN + .4)), [sx, sy] = DO.src; g.fillStyle = HC.red; g.fillRect(sx - k / 2, sy - k / 2, k, k); g.strokeStyle = `rgba(22,22,22,${1 - sp(b, SPAN, SPAN + .4)})`; g.lineWidth = 1.5; g.strokeRect(sx - k / 2, sy - k / 2, k, k); }
      raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };
  el.onclick = () => st.done ? sw.nudge() : st.finish();
  return st;
}

/* opening → menu: the menu is mounted at once but waits; its New game door is measured so the plant lands on the door's own Essen */
export async function morphIntro(root, poster, makeMenu) {
  if (D.reduced) { const m = makeMenu(0); poster.destroy(); return m; }
  const DEL = BTS + SPAN + .1, menu = makeMenu(DEL * 1000), door = menu.el.querySelector('.m20-new'), pic = door.querySelector('svg g'), land = pic.querySelector('path');
  door.getAnimations().forEach(a => a.cancel());
  const r0 = root.getBoundingClientRect(), a = land.getBoundingClientRect(), k = r0.width / W;
  if (!a.width) { poster.destroy(); return menu; }
  pic.style.opacity = 0; poster.el.style.pointerEvents = 'none'; poster.el.style.zIndex = 5; menu.el.style.zIndex = 1;
  /* the door holds its place (the map already stands on it): it fades up and takes the knock; the other doors rise as in the game */
  door.animate([{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'translateY(-3px)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: 500, delay: DEL * 1000 + 150, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'backwards' });
  poster.hand = { t0: performance.now(), door: fit((a.left - r0.left) / k, (a.top - r0.top) / k, a.width / k, a.height / k) }; poster.leave();
  await new Promise(r => setTimeout(r, (DEL + .75) * 1000));
  pic.style.opacity = ''; poster.destroy(); return menu;
}
