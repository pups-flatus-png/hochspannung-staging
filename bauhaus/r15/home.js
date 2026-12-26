/* GM2 Bauhaus round 9 — home.
   Review 8: "build up power generation and power-line silhouettes from bottom to top, with Grid Master on top";
   centred, calmer composition; a smaller sun; wind, solar and a skyline; a printed grain; daylight from the plant;
   a bigger PLAY. The poster then turns into the menu (the title travels to the menu, the scene steps aside).
   Menu: Continue only for a saved game (round, company, cities, cash, rank), New game, How to play, Statistics,
   Settings, as panels over the menu; on the right the real German grid with many pulses — tap a city for a big one.
   Everything drawn in code. Reduced motion shows finished states and never loops. */
import { saveDiag } from './diag15.js';
import { D } from '../../studio/director.js';
import { CO_BH, coMark, MAP } from './tokens.js';
import { confirm2 } from './screen.js';
import { statsHTML, sharedHTML } from './stats13.js';
import { setLang } from './i18n.js';
import { MAPS } from './maps.js';
import { SCEN } from './scen18.js';

const W = 1180, H = 820, HZ = 560;
export const HC = { paper: '#EEEDE8', ink: '#161616', red: '#D7301F', blue: '#24587F', yellow: '#F1BE00', night: '#121212', smoke: '#E2DCCD', dark: '#2B2B2B', ink2: '#3A3936' };
const f1 = (v) => +(+v).toFixed(1);
const cl = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const ease = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const out = (x) => { x = cl(x); return 1 - Math.pow(1 - x, 3); };
const back = (x) => { x = cl(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const smooth = (x) => { x = cl(x); return x * x * (3 - 2 * x); };

/* ---------- geometry ---------- */
function pylon(x, by, h) {
  const top = by - h, nk = by - h * .6, w = h * .17, wn = h * .045;
  const hw = (y) => y >= nk ? wn + (w - wn) * (y - nk) / (by - nk) : wn * (y - top) / (nk - top);
  const L = (y) => `${f1(x - hw(y))} ${f1(y)}`, R = (y) => `${f1(x + hw(y))} ${f1(y)}`;
  const legs = `M${L(by)}L${L(nk)}L${x} ${f1(top)}L${R(nk)}L${R(by)}`;
  const a1 = by - h * .66, a2 = by - h * .83, s1 = h * .27, s2 = h * .2, ins = h * .045, dp = h * .045;
  let lat = ''; const lv = [0, .3, .55, .78, 1].map(k => by - (by - nk) * k);
  for (let k = 0; k < lv.length - 1; k++) { const a = lv[k], b = lv[k + 1]; lat += `M${L(a)}L${R(b)}M${R(a)}L${L(b)}M${L(b)}L${R(b)}`; }
  const up = [nk, a1 + dp, a1, a2 + dp, a2]; for (let k = 0; k < up.length - 1; k++) { const a = up[k], b = up[k + 1]; lat += `M${L(a)}L${R(b)}M${R(a)}L${L(b)}`; }
  for (const [ay, s] of [[a1, s1], [a2, s2]]) { lat += `M${f1(x - s)} ${f1(ay)}L${f1(x + s)} ${f1(ay)}`;
    for (const sg of [-1, 1]) { const tx = x + sg * s, ix = x + sg * hw(ay + dp); lat += `M${f1(tx)} ${f1(ay)}L${f1(ix)} ${f1(ay + dp)}M${f1(tx)} ${f1(ay)}L${f1(tx)} ${f1(ay + ins)}`; } }
  return { legs, lat, sw: Math.max(1.1, h * .011), tips: [[x - s1, a1 + ins], [x + s1, a1 + ins], [x - s2, a2 + ins], [x + s2, a2 + ins]] };
}
const sag = (a, b, k = .06) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return `Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + d * k)} ${f1(b[0])} ${f1(b[1])}`; };
const seg = (a, b, k) => `M${f1(a[0])} ${f1(a[1])}${sag(a, b, k)}`;
const PL = pylon(118, 664, 340), PR = pylon(1062, 664, 340);
const SUN = { x: 936, y: 404, r: 70 };
const BLUE = `M120 ${HZ}V332Q120 292 160 292H1020Q1060 292 1060 332V${HZ}Z`;
/* the grid: feeders from the plant to both pylons, then out of the picture on both sides */
const FEED = [seg([482, 476], PL.tips[1], .05), seg([600, 432], PL.tips[3], .05), seg([698, 476], PR.tips[0], .05), seg([700, 432], PR.tips[2], .05)];
const OUT = [seg(PL.tips[0], [-30, PL.tips[0][1] + 50], .04), seg(PL.tips[2], [-30, PL.tips[2][1] + 46], .04), seg(PR.tips[1], [W + 30, PR.tips[1][1] + 50], .04), seg(PR.tips[3], [W + 30, PR.tips[3][1] + 46], .04)];
const CABLES = [...FEED, ...OUT];
/* the scene as parts that rise from the ground one after the other: [time, base y, day markup, night markup] */
const r = (x, y, w, h, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
const rn = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const blade = (cx, cy, L) => [0, 120, 240].map(a => `<path d="M${cx} ${cy}L${f1(cx - 4)} ${f1(cy - L * .25)}L${cx} ${cy - L}L${f1(cx + 3)} ${f1(cy - L * .3)}Z" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
const TURB = [[372, 330, 58], [438, 384, 44]];
const PANELS = [0, 1, 2].map(j => { const x = 768 + j * 58, y = 598; return `M${x} ${y}L${x + 46} ${y}L${x + 62} ${y + 38}L${x + 16} ${y + 38}Z`; });
const PARTS = [
  [420, HZ, r(480, 470, 220, 90, HC.smoke) + r(480, 466, 220, 8, HC.ink) + Array.from({ length: 9 }, (_, i) => r(492 + i * 13, 498, 7, 34, HC.blue)).join(''), rn(480, 466, 220, 94) + Array.from({ length: 9 }, (_, i) => r(492 + i * 13, 498, 7, 34, HC.yellow, 'class="h9-win" stroke="none"')).join('')],
  [560, HZ, r(600, 428, 100, 132, HC.dark) + [0, 1, 2, 3].map(i => r(612 + i * 22, 448, 10, 92, HC.smoke)).join(''), rn(600, 428, 100, 132)],
  [700, 470, r(512, 300, 26, 170, HC.smoke) + r(512, 312, 26, 16, HC.red) + r(512, 338, 26, 7, HC.red), rn(512, 300, 26, 170)],
  [790, 470, r(556, 322, 26, 148, HC.smoke) + r(556, 334, 26, 16, HC.red) + r(556, 360, 26, 7, HC.red), rn(556, 322, 26, 148)],
  [880, HZ, `<path d="M716 ${HZ}Q742 500 730 432L794 432Q782 500 808 ${HZ}Z" fill="${HC.smoke}"/><path d="M730 432H794" stroke="${HC.ink}" stroke-width="3"/>`, `<path d="M716 ${HZ}Q742 500 730 432L794 432Q782 500 808 ${HZ}Z"/>`],
  [980, HZ, r(150, 482, 36, 78, HC.ink2) + r(192, 452, 28, 108, HC.ink2) + r(226, 500, 40, 60, HC.ink2) + r(272, 470, 26, 90, HC.ink2) + r(244, 372, 6, 188, HC.ink) + `<circle cx="247" cy="412" r="11" fill="${HC.ink}"/>` + [0, 1, 2, 3, 4].map(i => r(196 + (i % 2) * 12, 462 + Math.floor(i / 2) * 22, 6, 10, HC.yellow)).join(''),
    rn(150, 482, 36, 78) + rn(192, 452, 28, 108) + rn(226, 500, 40, 60) + rn(272, 470, 26, 90) + rn(244, 372, 6, 188) + '<circle cx="247" cy="412" r="11"/>'],
  ...TURB.map(([x, y, L], i) => [1080 + i * 90, HZ, `<path d="M${x - 5} ${HZ}L${x - 2} ${y}L${x + 2} ${y}L${x + 5} ${HZ}Z" fill="${HC.paper}"/><g class="h9-rot" style="transform-origin:${x}px ${y}px;--d:${7 + i * 2}s" fill="${HC.paper}">${blade(x, y, L)}</g><circle cx="${x}" cy="${y}" r="5" fill="${HC.ink}"/>`,
    `<path d="M${x - 5} ${HZ}L${x - 2} ${y}L${x + 2} ${y}L${x + 5} ${HZ}Z"/><g>${blade(x, y, L)}</g>`]),
  [1240, 636, PANELS.map(d => `<path d="${d}" fill="${HC.blue}"/>`).join('') + `<path d="${PANELS.map(d => d).join('')}" fill="none" stroke="${HC.paper}" stroke-width="1.5"/><path d="M790 617H948M823 598L839 636M881 598L897 636" stroke="${HC.paper}" stroke-width="1.2"/>`, PANELS.map(d => `<path d="${d}"/>`).join('')],
  [1380, 664, `<g fill="none" stroke="${HC.ink}" stroke-linejoin="round"><path d="${PL.legs}" stroke-width="${f1(PL.sw * 2.2)}"/><path d="${PL.lat}" stroke-width="${f1(PL.sw)}"/></g>`, `<path d="${PL.legs}" stroke-width="${f1(PL.sw * 1.6)}"/><path d="${PL.lat}" stroke-width="${f1(PL.sw * .8)}"/>`],
  [1450, 664, `<g fill="none" stroke="${HC.ink}" stroke-linejoin="round"><path d="${PR.legs}" stroke-width="${f1(PR.sw * 2.2)}"/><path d="${PR.lat}" stroke-width="${f1(PR.sw)}"/></g>`, `<path d="${PR.legs}" stroke-width="${f1(PR.sw * 1.6)}"/><path d="${PR.lat}" stroke-width="${f1(PR.sw * .8)}"/>`],
];
const T9 = { ground: 150, run: 1650, runD: 1100, sun: 2350, flood: 2750, floodD: 850, title: 3450, rule: 3950, tag: 4100, play: 4250, END: 4950 };

function posterSVG() {
  return `<svg class="h8-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
    <defs><clipPath id="h9flood"><circle class="h9-fl" cx="600" cy="480" r="0"/></clipPath>
      <clipPath id="h9blue"><path d="${BLUE}"/></clipPath><clipPath id="h9sky"><rect width="${W}" height="${HZ}"/></clipPath>
      <filter id="h9grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" seed="7"/><feColorMatrix values="0 0 0 0 .09  0 0 0 0 .08  0 0 0 0 .07  0 0 0 .6 -.12"/></filter></defs>
    <g class="h9-night">
      <rect width="${W}" height="${H}" fill="${HC.night}"/>
      <path class="h9-gl" d="M0 ${HZ}H${W}" stroke="${HC.yellow}" stroke-width="1.6" transform="translate(590 0) scale(0 1) translate(-590 0)"/>
      <circle class="h9-n-sun" cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="none" stroke="${HC.red}" stroke-width="3" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" clip-path="url(#h9sky)" transform="rotate(180 ${SUN.x} ${SUN.y})"/>
      ${PARTS.map(([, by, , n]) => `<g class="h9-part" data-by="${by}" fill="none" stroke="${HC.yellow}" stroke-width="1.6" stroke-linejoin="round" transform="translate(0 ${by}) scale(1 0) translate(0 ${-by})">${n}</g>`).join('')}
      ${CABLES.map(d => `<path class="h9-cab" d="${d}" fill="none" stroke="${HC.yellow}" stroke-width="1.5"/>`).join('')}
      ${CABLES.map(() => `<rect class="h9-head" width="14" height="14" fill="${HC.yellow}" stroke="${HC.night}" stroke-width="2" opacity="0"/>`).join('')}
    </g>
    <g class="h9-day" clip-path="url(#h9flood)">
      <rect width="${W}" height="${H}" fill="${HC.paper}"/>
      <path d="${BLUE}" fill="${HC.blue}"/>
      <path d="M690 ${HZ}L1060 318L1060 ${HZ}Z" fill="${HC.yellow}" clip-path="url(#h9blue)"/>
      <circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="${HC.red}" clip-path="url(#h9sky)"/>
      ${PARTS.slice(0, -3).map(([, , d]) => d).join('')}
      <rect y="${HZ}" width="${W}" height="${H - HZ}" fill="${HC.paper}"/>
      ${PARTS.slice(-3).map(([, , d]) => d).join('')}
      <g fill="none" stroke="${HC.ink}" stroke-width="1.6">${CABLES.map(d => `<path d="${d}"/>`).join('')}</g>
      <g fill="none" stroke="${HC.paper}" stroke-width="1.6" clip-path="url(#h9blue)">${CABLES.map(d => `<path d="${d}"/>`).join('')}</g>
      <g class="h8-pulse" fill="none" stroke="${HC.yellow}" stroke-width="4" stroke-linecap="square">${CABLES.map((d, k) => `<path d="${d}" pathLength="1" stroke-dasharray=".08 2" stroke-dashoffset=".08" style="--k:${k}"/>`).join('')}</g>
      <path d="M0 702L${W} 640L${W} ${H}L0 ${H}Z" fill="${HC.red}"/>
      <path d="M910 ${H}L${W} 738L${W} ${H}Z" fill="${HC.ink}"/>
      <rect width="${W}" height="${H}" filter="url(#h9grain)" opacity=".55"/>
    </g>
  </svg>`;
}

/* ---------- 1. the poster ---------- */
export function mountPoster(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster h9-poster';
  el.innerHTML = `${posterSVG()}
    <div class="h9-title"><h1 aria-label="Grid Master">${[...'Grid Master'].map((c, i) => c === ' ' ? '<span class="h9-sp"> </span>' : `<span class="h8-l" style="--i:${i}">${c}</span>`).join('')}</h1>
      <i class="h8-rule" aria-hidden="true"></i><p class="h8-tag">The energy strategy game</p></div>
    <button class="h8-play h9-play" aria-label="Play"><span class="h9-fill" aria-hidden="true"></span><span class="h9-slab"><span class="h8-led" aria-hidden="true"></span>PLAY</span></button>`;
  root.appendChild(el);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  const fl = $('.h9-fl'), gl = $('.h9-gl'), nSun = $('.h9-n-sun'), parts = $$('.h9-part'), wins = $$('.h9-win'), cabs = $$('.h9-cab'), heads = $$('.h9-head');
  const letters = $$('.h8-l'), rule = $('.h8-rule'), tag = $('.h8-tag'), play = $('.h8-play');
  const LC = cabs.map(p => p.getTotalLength()); cabs.forEach((p, k) => { p.style.strokeDasharray = `${LC[k]} ${LC[k]}`; p.style.strokeDashoffset = LC[k]; });
  /* feeders first (plant → pylons), then the lines out of the picture */
  const runOf = (k, t) => k < 4 ? smooth((t - T9.run) / (T9.runD * .55)) : smooth((t - T9.run - T9.runD * .5) / (T9.runD * .5));
  function u(t) {
    gl.setAttribute('transform', `translate(590 0) scale(${f1(out((t - T9.ground) / 500))} 1) translate(-590 0)`);
    parts.forEach((g, i) => { const by = +g.dataset.by; const k = back((t - PARTS[i][0]) / 460); g.setAttribute('transform', `translate(0 ${f1(by)}) scale(1 ${Math.max(0, k).toFixed(3)}) translate(0 ${f1(-by)})`); });
    wins.forEach((w, i) => w.setAttribute('opacity', (t - 820 - i * 50) > 0 ? 1 : 0));
    cabs.forEach((p, k) => { const q = runOf(k, t); p.style.strokeDashoffset = LC[k] * (1 - q); const hd = heads[k];
      if (q > 0 && q < 1) { const pt = p.getPointAtLength(LC[k] * q); hd.setAttribute('x', f1(pt.x - 7)); hd.setAttribute('y', f1(pt.y - 7)); hd.setAttribute('opacity', 1); } else hd.setAttribute('opacity', 0); });
    nSun.setAttribute('stroke-dashoffset', 1 - ease((t - T9.sun) / 500));
    fl.setAttribute('r', f1(1500 * ease((t - T9.flood) / T9.floodD)));
    letters.forEach((l, i) => { const k = out((t - T9.title - i * 55) / 260); l.style.opacity = k; l.style.transform = `translateY(${f1((1 - k) * -26)}px)`; });
    rule.style.transform = `scaleX(${ease((t - T9.rule) / 350)})`; tag.style.opacity = cl((t - T9.tag) / 300);
    const pp = cl((t - T9.play) / 620); const s = pp <= 0 ? 0 : back(pp); play.style.opacity = cl(pp * 3); play.style.transform = `scale(${(.35 + .65 * s).toFixed(3)})`; play.style.pointerEvents = pp > .9 ? '' : 'none';
  }
  const st = { live: true, t: 0, done: false };
  const finish = () => { st.done = true; u(T9.END + 1); el.classList.add('ready'); if (!D.reduced && !o.still) el.classList.add('live'); };
  if (D.reduced || o.still) finish();
  else { let t0 = null, skip = 0;
    const loop = (now) => { if (!st.live || st.done) return; t0 ??= now; st.t = now - t0 + skip; if (st.t >= T9.END) return finish(); u(st.t); requestAnimationFrame(loop); };
    u(0); requestAnimationFrame(loop);
    st.skip = () => { if (!st.done) skip += T9.END - st.t; };
    el.addEventListener('pointerdown', (e) => { if (!st.done) st.skip(); }); }
  /* DEC-160: PLAY is a throw switch: a heavy slab on a rail, it lags the finger, has a detent, slams into the end stop; early release drops it back. A tap only nudges it; Enter or Space throws it for you. */
  const slab = $('.h9-slab'), fill = $('.h9-fill'); let sx = 0, sv = 0, tg = 0, drag = false, ox = 0, past = false, thrown = false, raf = 0, last = 0;
  const trav = () => play.clientWidth - slab.offsetWidth - 8;
  const paint = () => { slab.style.transform = `translateX(${sx * trav()}px)`; fill.style.width = (sx * trav() + slab.offsetWidth) + 'px'; };
  const step = (now) => { const dt = Math.min(.05, Math.max(0, now - last) / 1000); last = now; for (let n = Math.ceil(dt * 240), h = dt / n; n--;) { sv += (-230 * (sx - tg) - 24 * sv) * h; sx += sv * h; if (sx > 1) { sx = 1; if (!thrown) { thrown = true; play.classList.add('go'); setTimeout(() => o.onPlay?.(), 160); } sv = -sv * .28; } if (sx < 0) { sx = 0; sv = -sv * .28; } }
    paint(); if (Math.abs(sv) > .002 || Math.abs(sx - tg) > .0008) raf = requestAnimationFrame(step); else raf = 0; };
  const run = () => { if (D.reduced) { sx = tg; sv = 0; paint(); if (tg === 1 && !thrown) { thrown = true; o.onPlay?.(); } return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const aim = (e) => { const p = Math.min(1.15, Math.max(0, (e.clientX - play.getBoundingClientRect().left - ox) / (trav() * (play.getBoundingClientRect().width / play.offsetWidth)))); if (!past && p > .42) past = true; tg = past ? p : Math.min(p, .33); };
  play.addEventListener('pointerdown', (e) => { if (!st.done || thrown) return; drag = true; play.setPointerCapture(e.pointerId); const b = slab.getBoundingClientRect(); ox = Math.min(Math.max(e.clientX - b.left, 10), b.width - 10); past = false; aim(e); run(); });
  play.addEventListener('pointermove', (e) => { if (drag) { aim(e); run(); } });
  const lift = (e) => { if (!drag) return; drag = false; tg = sx > .96 ? 1.1 : 0; run(); };
  play.addEventListener('pointerup', lift); play.addEventListener('pointercancel', lift);
  play.onclick = (e) => { if (!st.done) return st.skip?.(); if (thrown) return; if (e.detail === 0) { past = true; tg = 1.1; run(); } };
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !st.done) { e.preventDefault(); st.skip?.(); } });
  setTimeout(() => play.focus({ preventScroll: true }), 30);
  return Object.assign(st, { el, T: T9, u, finish, destroy: () => { st.live = false; el.remove(); } });
}

/* ---------- 2. the menu map: the real German grid (cities, every link) with pulses running on it ---------- */
/* DEC-231: the menu stands in the opening's night. Three wells, each with a solid object, are pictures of the opening's own scene (tools/render-opening.mjs --menu 9 10 11);
   words and keys are live and lie where the camera sees them. A held key shows the picture in which every key is down, cut to that key, so its shadow is true.
   Help, statistics and settings are small keys at the top (DEC-118); a saved game is one ivory key below. */
const pic = (f) => new URL(f, import.meta.url).href;
const NIGHT = { plain: [pic('./night/menu-b0.jpg'), pic('./night/menu-b0-down.jpg')], saved: [pic('./night/menu-b1.jpg'), pic('./night/menu-b1-down.jpg')], open: [pic('./night/menu-b2.jpg'), pic('./night/menu-b2-down.jpg')] };
/* the scene's resting camera: a box on the table (plan units, face z above it) to stage pixels */
const spot = (x, y, z) => { const D0 = 30.5, a = 1.12, t = 4.1 / 30, c = Math.cos(a), n = Math.sin(a), dy = y - 4.22, d = D0 - dy * c - z * n; return [W / 2 + (x - 5.9) / d / t * H / 2, H / 2 + (dy * n - z * c) / d / t * H / 2]; };
const place = (x, y, w, h, z = .2) => { const a = spot(x, y, z), b = spot(x + w, y, z), c = spot(x, y + h, z), d = spot(x + w, y + h, z), l = f1(Math.min(a[0], c[0])), t = f1(a[1]); return `left:${l}px;top:${t}px;width:${f1(Math.max(b[0], d[0]) - l)}px;height:${f1(c[1] - t)}px;--x:${l}px;--y:${t}px`; };
export function mountMenu(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-menu m20'; const rs = o.resume, done = readStats()?.scen || {}; let open = false;
  const ic = { how: '<path d="M4 4H11Q13 4 13 6V20Q13 18 11 18H4Z M22 4H15Q13 4 13 6V20Q13 18 15 18H22Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
    stats: '<path d="M4 21V13M10 21V7M16 21V10M22 21V3" stroke="currentColor" stroke-width="3.2"/>',
    settings: '<path d="M3 7H23M3 17H23" stroke="currentColor" stroke-width="2.4"/><rect x="6" y="3" width="7" height="8" fill="currentColor"/><rect x="14" y="13" width="7" height="8" fill="currentColor"/>' };
  const key = (cls, at, words, more = '') => `<button class="m20-k ${cls}" style="${at}" ${more}><span>${words}</span></button>`, svg = (d) => `<svg viewBox="0 0 26 24" width="30" height="28" aria-hidden="true">${d}</svg>`;
  const well = (i, cls, t, s) => key('m20-d ' + cls, place(.6 + i * 3.62, 1.95, 3.36, (rs && !open ? 6.42 : 7.72) - 1.95, -.1), `<b>${t}</b><small>${s}</small>`);
  const sign = (k, i, t) => key('m20-i', place(9.46 + i * .72, .4, .58, .58), svg(ic[k]), `data-go="${k}" aria-label="${t}"`), game = (i, words, more) => key('m20-g', i ? place(7.96, 3.26 + i * 1.12, 3.12, 1) : place(7.96, 2.76, 3.12, 1.5), words, more);
  const html = () => `<h1>Grid Master</h1><div class="m20-u">${sign('how', 0, 'How to play')}${sign('stats', 1, 'Statistics')}${sign('settings', 2, 'Settings')}</div>
    <nav class="m20-n" aria-label="Main menu">${well(0, 'm20-new', 'New game', 'Map, rivals, regions')}${well(1, 'h18-quick', 'Quick start', 'Random map, players and rivals')}${open ? '' : well(2, 'm20-ch', 'Challenges', 'Today’s game and 3 scenarios')}</nav>
    ${open ? `<div class="m20-s" role="group" aria-label="Challenges"><b class="m20-t" style="${place(8.06, 2.05, 2.1, .56, 0)}">Challenges</b>${key('m20-i m20-x', place(10.52, 2.05, .56, .56), svg('<path d="M6 5L20 19M20 5L6 19" stroke="currentColor" stroke-width="2.6"/>'), 'aria-label="Close"')}
      ${game(0, `<b>Daily challenge</b><small>${o.daily.label}</small>${o.daily.today ? `<small>${o.daily.today}</small>` : ''}`, 'data-daily')}${SCEN.map((x, i) => game(i + 1, `<b>${x.name}</b>${done[x.id]?.ok ? '<em>Done</em>' : ''}<small>${x.text}</small>`, `data-sc="${x.id}"`)).join('')}</div>` : ''}
    ${rs && !open ? `<div class="m20-r">${key('m20-go', place(.6, 6.72, 7.9, .84), `${coMark(rs.co, 46)}<b>Continue</b><small><span>Round ${rs.round}</span> · ${rs.map ? `<span>${rs.map}</span> · ` : ''}<span>${rs.cities} ${rs.cities === 1 ? 'city' : 'cities'}</span> · <span class="num">€${rs.cash}</span></small>`)}
      <button class="h9-quit" style="${place(8.8, 6.88, 2.7, .52, 0)}">Abandon this game</button></div>` : ''}`;
  const art = () => NIGHT[open ? 'open' : rs ? 'saved' : 'plain'], load = async (src) => { const i = Object.assign(new Image(), { alt: '', className: 'm20-p', src }); await i.decode().catch(() => {}); return i; };
  const keys = document.createElement('div'); let shown = null; el.append(keys); root.appendChild(el);
  const lay = (focus) => { el.style.setProperty('--down', `url(${art()[1]})`); keys.innerHTML = html(); const q = keys.querySelector('.h9-quit'); if (q) confirm2(q, 'Tap again to abandon it', () => o.onQuit?.()); if (focus) keys.querySelector(focus)?.focus({ preventScroll: true }); };
  /* the third well opens and shows its four games; a wipe from the top, then the words */
  const turn = async (on) => { if (open === on) return; open = on; keys.inert = true; const i = await load(art()[0]); if (open !== on || !el.isConnected) return; const old = shown; keys.inert = false; el.insertBefore(shown = i, keys); lay(on ? '.m20-x' : '.m20-ch');
    if (D.reduced) return old?.remove(); keys.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], { duration: 400 });
    await i.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 320, easing: 'cubic-bezier(.7,0,.2,1)' }).finished.catch(() => {}); old?.remove(); };
  keys.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.matches('.h9-quit')) return; const c = b.classList;
    if (b.dataset.go) o.onGo?.(b.dataset.go); else if (b.dataset.sc) o.onScen?.(b.dataset.sc); else if ('daily' in b.dataset) o.onDaily?.();
    else if (c.contains('m20-new')) o.onNew?.(); else if (c.contains('h18-quick')) o.onQuick?.(); else if (c.contains('m20-go')) o.onResume?.(); else if (c.contains('m20-ch')) turn(true); else if (c.contains('m20-x')) turn(false); };
  keys.onkeydown = (e) => { if (e.key === 'Escape' && open) turn(false); };
  lay(); const ready = load(art()[0]).then((i) => { if (!shown) el.prepend(shown = i); for (const src of [art()[1], ...NIGHT.open]) new Image().src = src; });
  if (!D.reduced && !o.still) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: o.delay || 0, easing: 'ease-out', fill: 'backwards' });
  el.classList.add('ready');
  return { el, ready, destroy: () => el.remove() };
}

/* ---------- panels over the menu: how to play, statistics, settings ---------- */
const HOW = [
  ['Turn order', 'Whoever powers the most cities goes first, and that is a disadvantage: the leader buys and builds last.'],
  ['Auction', 'Each player may put one power plant up for auction. Bid or pass; you can own up to three plants.'],
  ['Resources', 'Buy coal, oil, garbage and uranium for your plants. The last in turn order buys first; prices rise as the market empties.'],
  ['Build', 'Connect new cities to your network, one at a time: you pay the city and the line to it.'],
  ['Power', 'Plants burn their fuel and power your cities; you are paid for each city powered. The biggest powered network at the end wins.'],
];
/* round 10: "add a small chart and more". Your last games as bars of cities (red when you won), the end threshold as a
   rule, and a few derived figures: average cities, current and best win streak, your most played company. */
function statsChart(s) { const H = s.hist || []; if (!H.length) return '';
  const W0 = 620, H0 = 190, n = H.length, bw = Math.min(40, (W0 - 40) / n - 6), mx = 21; const y = (v) => H0 - 24 - (H0 - 44) * v / mx;
  const bars = H.map((g, i) => { const x = 30 + i * (bw + 6); return `<rect x="${x}" y="${f1(y(g.cities))}" width="${f1(bw)}" height="${f1(H0 - 24 - y(g.cities))}" fill="${g.win ? HC.red : HC.ink}"/><text x="${f1(x + bw / 2)}" y="${f1(y(g.cities) - 6)}" text-anchor="middle" font-size="12" font-weight="700" fill="${HC.ink}">${g.cities}</text><rect x="${f1(x + bw / 2 - 5)}" y="${H0 - 16}" width="10" height="10" fill="${CO_BH[g.co]?.col || HC.ink}"/>`; }).join('');
  const avg = (H.reduce((a, g) => a + g.cities, 0) / n).toFixed(1); let cur = 0, best = 0; H.forEach(g => { cur = g.win ? cur + 1 : 0; best = Math.max(best, cur); });
  const fav = Object.entries(H.reduce((a, g) => (a[g.co] = (a[g.co] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0]?.[0];
  return `<figure class="h10-ch"><figcaption><span class="lbl">Cities per game · last ${n}</span><span class="h10-key"><i style="background:${HC.red}"></i>won <i style="background:${HC.ink}"></i>lost</span></figcaption>
    <svg viewBox="0 0 ${W0} ${H0}" width="100%" role="img" aria-label="Cities in your last ${n} games"><line x1="24" x2="${W0}" y1="${f1(y(17))}" y2="${f1(y(17))}" stroke="${HC.ink}" stroke-dasharray="4 4" stroke-width="1"/><text x="${W0}" y="${f1(y(17) - 5)}" text-anchor="end" font-size="11" fill="${HC.ink}">17 ends the game</text><line x1="24" x2="${W0}" y1="${H0 - 24}" y2="${H0 - 24}" stroke="${HC.ink}" stroke-width="2"/>${bars}</svg></figure>
    <dl class="h9-st h10-st"><div><dt>Average cities</dt><dd class="num">${avg}</dd></div><div><dt>Win streak now</dt><dd class="num">${cur}</dd></div><div><dt>Best streak</dt><dd class="num">${best}</dd></div><div><dt>Most played</dt><dd>${fav ? `${coMark(fav, 26)} <span>${CO_BH[fav].name}</span>` : '—'}</dd></div></dl>
    ${(() => { /* round 11: "stats should show more": average rank, game length and cash, and how you do at each difficulty */
      const av = (k) => (H.reduce((a, g) => a + (g[k] || 0), 0) / n); const lv = ['normal', 'hard', 'expert'].map(l => { const gs = H.filter(g => g.level === l); return [l, gs.length, gs.filter(g => g.win).length]; });
      return `<dl class="h9-st h11-st"><div><dt>Average rank</dt><dd class="num">${av('rank').toFixed(1)}</dd></div><div><dt>Average length</dt><dd class="num">${av('round').toFixed(0)} rounds</dd></div><div><dt>Average cash at the end</dt><dd class="num">€${av('cash').toFixed(0)}</dd></div></dl>
      <div class="h11-lv"><span class="lbl">By difficulty</span>${lv.map(([l, g, w]) => `<div><b>${l[0].toUpperCase() + l.slice(1)}</b><span class="h11-bar"><i style="width:${g ? Math.round(100 * w / g) : 0}%"></i></span><span class="num">${g ? `${w} of ${g} won` : 'not played'}</span></div>`).join('')}</div>`; })()}`; }
export function readStats() { try { return JSON.parse(localStorage.getItem('gm2-14-stats') || 'null') || null; } catch { return null; } }
export function panel(root, kind, o = {}) {
  const wrap = document.createElement('div'); wrap.className = 'h9-pwrap'; const sh = document.createElement('div'); sh.className = 'h9-panel'; sh.setAttribute('role', 'dialog');
  const scrim = document.createElement('div'); scrim.className = 'h9-scrim'; wrap.append(scrim, sh);
  const p = o.prefs || {}; p.motion ??= D.reduced ? 'reduced' : 'full'; p.auto = !!p.auto; p.names ??= 'chosen'; p.level ??= 'normal'; p.rivals ??= 'watch'; p.map ??= MAP.style; p.chroma ??= 'A';
  const seg = (k, items, label, note) => `<section><span class="lbl">${label}</span><div class="su-seg su-seg6" role="radiogroup" aria-label="${label}" data-k="${k}">${items.map(([v, t]) => `<button role="radio" aria-checked="${String(p[k]) === String(v)}" data-v="${v}">${t}</button>`).join('')}</div><small>${note}</small></section>`;
  /* GM-07 (DEC-164): the exploded city, two parts: the building lifts off its plinth */
  const EXPLODED = `<svg viewBox="0 0 200 250" aria-hidden="true"><g stroke="#161616" stroke-width="1.5" stroke-linejoin="round">
    <path d="M100 160 180 200 100 240 20 200Z" fill="#161616" opacity=".08" stroke="none"/>
    <path d="M20 176 100 216V232L20 192Z" fill="#DDD6C6"/><path d="M180 176 100 216V232L180 192Z" fill="#C9C1AE"/><path d="M100 136 180 176 100 216 20 176Z" fill="#F4F1E8"/>
    <path d="M100 160 132 176 100 192 68 176Z" fill="none" stroke-dasharray="3 4"/>
    <path class="h19-g" d="M68 176V92M132 176V92" fill="none" stroke-dasharray="3 4"/>
    <g class="h19-b"><path d="M68 116 100 132V192L68 176Z" fill="#C8372D"/><path d="M132 116 100 132V192L132 176Z" fill="#9E2921"/><path d="M100 100 132 116 100 132 68 116Z" fill="#E05A50"/>
      <path d="M106 76 118 82V122L106 116Z" fill="#C8372D"/><path d="M128 77 118 82V122L128 117Z" fill="#9E2921"/><path d="M116 71 128 77 118 82 106 76Z" fill="#E05A50"/></g></g></svg>`;
  const head = (t) => `<header class="h9-ph"><h2>${t}</h2><button class="h9-x" aria-label="Close">×</button></header>`;
  if (kind === 'how') { sh.setAttribute('aria-label', 'How to play');
    sh.innerHTML = `${head('How to play')}<p class="h8-lead">Build a power network across the map. Every round has five steps.</p>
      <div class="h9-tut"><b>Learn to play</b><span>A real game against two rivals, with a lesson at every new step.</span><button class="btn go h18-tut">Play the tutorial</button></div>
      <ol class="h9-how">${HOW.map(([t, d], i) => `<li><span class="h8-hn num">${i + 1}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>
      <button class="h19-ex" aria-label="A city in two parts. Tap to put it together and take it apart again">${EXPLODED}<span class="h19-t"><b>The building</b><span>Your colour: the city is on your grid and pays you.</span></span><span class="h19-t"><b>The plinth</b><span>The place itself. It has room for up to three companies.</span></span></button>
      <div class="h9-tut"><b>Guided game</b><span>Your first game shows one sentence and an arrow at each step. Want it again?</span><button class="btn h18-gd">Guide my next game</button></div>`; }
  else if (kind === 'stats') { sh.setAttribute('aria-label', 'Statistics'); const s = readStats();
    /* round 13: the full statistics (stats13.js), with filters that redraw the sheet */
    const f = {}; let tab = o.game ? 'game' : 'all'; const draw = () => { sh.innerHTML = `${head('Statistics')}${o.game ? `<div class="su-seg su-seg6 st13-tabs" role="radiogroup" aria-label="Statistics">${[['game', 'This game'], ['all', 'All games']].map(([v, t]) => `<button role="radio" aria-checked="${tab === v}" data-tab="${v}">${t}</button>`).join('')}</div>` : ''}<div class="st13">${tab === 'game' ? statsHTML([o.game], {}, true) : `${s && s.played ? statsHTML(s.hist || [], f) : `<p class="h8-lead">${s?.shared?.length ? 'No finished solo games yet. Your records start with your first one.' : 'No finished games yet. Your records start with your first game.'}</p>`}${sharedHTML(s?.shared)}`}</div>`;
      sh.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
      sh.querySelector('.h9-x').onclick = () => close(); sh.querySelectorAll('.st13-f select').forEach(x => x.onchange = () => { f[x.dataset.k] = x.value || undefined; draw(); sh.querySelector(`.st13-f select[data-k="${x.dataset.k}"]`)?.focus(); }); };
    draw(); }
  else { sh.setAttribute('aria-label', 'Settings');
    sh.innerHTML = `${head('Settings')}<div class="h8-set">
      ${seg('lang', [['en', 'English'], ['de', 'Deutsch']], 'Language', 'Sprache / language of every screen.')}
      ${seg('rivals', [['step', 'Step'], ['watch', 'Watch'], ['fast', 'Fast']], 'Rival turns', 'Step waits for your tap before every rival move; Watch plays them at reading pace; Fast skips ahead.')}
      ${seg('auto', [['false', 'On tap'], ['true', 'Automatic']], 'Next phase', 'On tap waits for Continue when a phase is done.')}
      ${seg('level', [['normal', 'Normal'], ['hard', 'Hard'], ['expert', 'Expert']], 'Default difficulty', 'Used when you start a new game.')}
      ${seg('chroma', [['A', 'Bauhaus'], ['B', 'Mineral'], ['C', 'Porcelain']], 'Board edition', 'The pigments of the regions: Architectural Bauhaus, Mineral Modernism or Pigmented Porcelain. Applies to the next screen you open.')}
      ${seg('motion', [['full', 'Full'], ['reduced', 'Reduced']], 'Motion', 'Reduced shows every finished picture at once.')}<button class="btn ghost h20-diag">Export diagnostics</button></div>`;
    sh.querySelector('.h20-diag').onclick = () => saveDiag();
    sh.querySelectorAll('.su-seg').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { const k = g.dataset.k, v = b.dataset.v;
      p[k] = k === 'auto' ? v === 'true' : v; if (k === 'motion') D.reduced = v === 'reduced'; if (k === 'map') MAP.style = v; if (k === 'lang') setLang(v); o.onChange?.(k, p[k]);
      g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); })); }
  root.appendChild(wrap);
  const E = 'cubic-bezier(.7,0,.2,1)';
  const close = () => (D.reduced ? Promise.resolve() : Promise.all([sh.animate([{ transform: 'none' }, { transform: 'translateX(-100%)' }], { duration: 380, easing: E, fill: 'both' }).finished, scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'both' }).finished])).then(() => wrap.remove());
  { const x = sh.querySelector('.h19-ex'); if (x) { x.onclick = () => x.classList.toggle('open'); if (D.reduced) x.querySelectorAll('.h19-b, .h19-g').forEach(e => e.style.transition = 'none'); setTimeout(() => x.classList.add('open'), D.reduced ? 0 : 900); } }
  sh.querySelector('.h18-tut')?.addEventListener('click', () => { close(); o.onTutorial?.(); }); sh.querySelector('.h18-gd')?.addEventListener('click', (e) => { try { localStorage.setItem('gm2-18-guide', 'on'); } catch {} e.currentTarget.textContent = 'Your next game is guided'; e.currentTarget.disabled = true; }); sh.querySelector('.h9-x').onclick = close; scrim.onclick = close; wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  if (!D.reduced) { sh.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: 460, easing: E, fill: 'both' }); scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, fill: 'both' }); }
  setTimeout(() => sh.querySelector('.h9-x').focus({ preventScroll: true }), 30);
  return { el: wrap, close };
}
