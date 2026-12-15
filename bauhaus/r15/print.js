/* GM2 Bauhaus round 9c — the opening as a print.
   Review 9b: "much better, but a bit fast. Build it more organically, and add a notion of power lines."
   The home is a framed screen-print on a paper sheet: a caption line above, the artwork (red sun, yellow disc,
   blue quarter, a power station with three stacks and a turbine hall, towers, a TV tower, a viaduct, a road to
   the horizon, and two pylons carrying the lines out of the station), the title in spaced capitals, a round PLAY.
   It grows the way a landscape does: the yellow disc and the sun swell and rise, the road draws itself to the
   horizon, the viaduct's arches open one by one, the city rises from the ground in its grey layer and then in black,
   the stacks grow, the pylons rise and the cables are strung from the station to them. Every shape lands slightly
   out of register and settles, like ink. Then the turbine hall lights up pane by pane, smoke leaves the stack,
   current runs out along the lines, the type is set and PLAY appears. About 8.5 s; a tap skips to the end.
   Everything drawn in code. Reduced motion shows the finished print. */
import { D } from '../../studio/director.js';

const W = 1180, H = 820, FX = 80, FY = 84, FW = 1020, FH = 556;
const K = '#161616', R = '#CF2B1C', Y = '#F3BB16', B = '#2A55A0', G = '#BDB5A3', C = '#F3EAD7';
const f1 = (v) => +(+v).toFixed(1);
const NIGHT = '#22407A'; // the Sun opening's night sky, a deep Bauhaus blue
const mixC = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const cl = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const ease = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const out = (x) => { x = cl(x); return 1 - Math.pow(1 - x, 3); };
const soft = (x) => { x = cl(x); return 1 - Math.pow(1 - x, 4); };
const back = (x) => { x = cl(x); const c = 1.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

const T0 = { lights: 5900, smoke: 6000, pulse: 6500, cap: 7000, title: 7150, play: 7750, END: 8800 };

const rect = (x, y, w, h, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
/* one animated piece: kind (grow | rise | drop | wipe | draw | fade), start, duration, pivot, register offset */
let NID = 0; const OFF = [[7, -5], [-6, 4], [5, 6], [-8, -3], [4, -7], [-5, 5], [8, 3], [-4, -6]];
const A = (k, t, d, c, s) => { const [ox, oy] = OFF[NID % OFF.length]; const id = NID++;
  const clip = k === 'wipe' ? ` clip-path="url(#pw${id})"` : '';
  return `<g class="pa" data-k="${k}" data-t="${t}" data-d="${d}" data-c="${c.join(',')}" data-o="${ox},${oy}" data-id="${id}"${clip}>${s}</g>`; };

/* a lattice pylon (the same construction as the game's map pylons) */
function pylon(x, by, h) {
  const top = by - h, nk = by - h * .6, w = h * .17, wn = h * .045;
  const hw = (y) => y >= nk ? wn + (w - wn) * (y - nk) / (by - nk) : wn * (y - top) / (nk - top);
  const L = (y) => `${f1(x - hw(y))} ${f1(y)}`, Rr = (y) => `${f1(x + hw(y))} ${f1(y)}`;
  const legs = `M${L(by)}L${L(nk)}L${x} ${f1(top)}L${Rr(nk)}L${Rr(by)}`;
  const a1 = by - h * .66, a2 = by - h * .83, s1 = h * .27, s2 = h * .2, ins = h * .045, dp = h * .045;
  let lat = ''; const lv = [0, .3, .55, .78, 1].map(k => by - (by - nk) * k);
  for (let k = 0; k < lv.length - 1; k++) { const a = lv[k], b = lv[k + 1]; lat += `M${L(a)}L${Rr(b)}M${Rr(a)}L${L(b)}M${L(b)}L${Rr(b)}`; }
  const up = [nk, a1 + dp, a1, a2 + dp, a2]; for (let k = 0; k < up.length - 1; k++) { const a = up[k], b = up[k + 1]; lat += `M${L(a)}L${Rr(b)}M${Rr(a)}L${L(b)}`; }
  for (const [ay, s] of [[a1, s1], [a2, s2]]) { lat += `M${f1(x - s)} ${f1(ay)}L${f1(x + s)} ${f1(ay)}`;
    for (const sg of [-1, 1]) { const tx = x + sg * s, ix = x + sg * hw(ay + dp); lat += `M${f1(tx)} ${f1(ay)}L${f1(ix)} ${f1(ay + dp)}M${f1(tx)} ${f1(ay)}L${f1(tx)} ${f1(ay + ins)}`; } }
  const sw = Math.max(1.4, h * .012);
  return { svg: `<g fill="none" stroke="${K}" stroke-linejoin="round"><path d="${legs}" stroke-width="${f1(sw * 2.4)}"/><path d="${lat}" stroke-width="${f1(sw)}"/></g>`,
    tips: [[x - s1, a1 + ins], [x + s1, a1 + ins], [x - s2, a2 + ins], [x + s2, a2 + ins]] };
}
const cable = (a, b, k = .07) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return `M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + d * k)} ${f1(b[0])} ${f1(b[1])}`; };

function art() {
  NID = 0;
  const PL = pylon(118, 426, 230), PR = pylon(1000, 556, 300);
  /* the lines: from the station to each pylon, and on out of the picture */
  const LINES = [cable([336, 306], PL.tips[3]), cable([336, 318], PL.tips[1]), cable(PL.tips[2], [-30, PL.tips[2][1] + 40]), cable(PL.tips[0], [-30, PL.tips[0][1] + 44]),
    cable([775, 318], PR.tips[2], .05), cable([775, 330], PR.tips[0], .05), cable(PR.tips[3], [1060, PR.tips[3][1] + 30]), cable(PR.tips[1], [1060, PR.tips[1][1] + 34])];
  const arches = Array.from({ length: 5 }, (_, i) => { const x = 14 + i * 88; return A('rise', 2350 + i * 140, 520, [x + 36, 556], `<path d="M${x} 556V506A36 36 0 0 1 ${x + 72} 506V556Z" fill="${K}"/>`); }).join('');
  const panes = Array.from({ length: 10 }, (_, i) => rect(509 + i * 26, 336, 22, 80, Y, `class="p9-pane" data-i="${i}" opacity="0"`)).join('');
  const twr = (x, y, h, n) => Array.from({ length: n }, (_, i) => rect(x + 8 + i * 13, y + 10, 5, h - 20, K)).join('');
  const stripes = (x, y, w, h, s) => Array.from({ length: Math.floor(h / s) }, (_, i) => rect(x, y + 6 + i * s, w, 4, K)).join('');
  const RA = 'M300 556C400 478 600 448 1020 440L1020 446C700 452 520 495 470 556Z';
  const parts = [
    /* sky */
    A('grow', 300, 1500, [905, 330], `<circle cx="905" cy="330" r="252" fill="${Y}"/>`),
    A('sun', 700, 1700, [365, 218], `<circle cx="365" cy="218" r="236" fill="${R}"/>`),
    A('drop', 1300, 700, [20, 22], rect(20, 22, 7, 236, K)), A('drop', 1420, 640, [38, 22], rect(38, 22, 4, 170, K)), A('drop', 1540, 680, [52, 22], rect(52, 22, 4, 205, K)),
    A('grow', 1700, 800, [1020, 0], `<path d="M900 0H1020V96H966A66 66 0 0 1 900 30Z" fill="${K}"/>`),
    /* ground and road */
    A('wipe', 1800, 1300, [1, 0], rect(440, 440, 580, 116, K)),
    A('wipe', 2000, 1400, [1, 0], `<path d="${RA}" fill="${R}"/>`),
    A('wipe', 2250, 1300, [1, 0], `<path d="M470 556C520 495 700 452 1020 446V455C760 462 610 505 560 556Z" fill="${C}"/><path d="M770 556C805 520 900 482 1020 476V500C960 506 890 532 860 556Z" fill="${C}"/>`),
    A('wipe', 2100, 900, [1, 0], rect(0, 426, 520, 4, K) + rect(0, 442, 520, 3, K)), arches,
    A('rise', 2700, 900, [960, 556], rect(900, 476, 120, 80, Y)),
    /* the city: the grey layer first, then the black */
    A('rise', 2900, 900, [110, 426], `<path d="M70 426V318Q70 300 88 300H150V426Z" fill="${G}"/>` + rect(150, 300, 30, 126, B)),
    A('rise', 3050, 1000, [235, 450], rect(190, 250, 90, 200, G)), A('rise', 3350, 900, [235, 450], twr(190, 250, 200, 4) + rect(280, 250, 38, 200, K)),
    A('rise', 3250, 800, [320, 440], rect(300, 350, 40, 90, G)),
    A('rise', 3500, 900, [420, 440], rect(330, 300, 175, 140, K)),
    A('rise', 3700, 900, [640, 440], rect(495, 316, 282, 16, K) + rect(495, 420, 282, 20, K) + rect(505, 332, 266, 88, K) + rect(509, 336, 254, 80, '#2C2C2C')),
    A('rise', 3350, 1000, [800, 440], rect(760, 200, 66, 240, K)), A('rise', 3550, 900, [841, 440], rect(826, 200, 30, 240, G) + stripes(826, 200, 30, 240, 14)),
    A('rise', 3700, 900, [915, 440], rect(870, 300, 90, 140, G) + stripes(870, 300, 90, 140, 9)),
    A('rise', 4000, 1100, [905, 380], rect(902, 168, 6, 212, K) + `<circle cx="905" cy="236" r="15" fill="${K}"/>` + rect(896, 258, 18, 5, K) + rect(904, 118, 2, 52, K)),
    /* the stacks grow, then get their caps */
    A('rise', 3900, 1000, [391, 322], rect(380, 122, 22, 200, K) + rect(376, 116, 30, 8, G)),
    A('rise', 4050, 950, [440, 322], rect(430, 152, 20, 170, K) + rect(426, 146, 28, 8, G)),
    A('rise', 4200, 900, [485, 322], rect(475, 172, 20, 150, K) + rect(472, 166, 26, 8, G)),
    /* the hall's panes (lit later) */
    `<g class="p9-lit">${panes}</g>`,
    /* smoke from the first stack, drifting over the sun */
    `<path class="p9-smoke" d="M391 118C390 92 410 80 440 76S500 64 520 52 580 30 630 36 690 44 730 30" fill="none" stroke="${C}" stroke-width="24" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`,
    /* blue quarter in front */
    A('grow', 2400, 1300, [0, 556], `<path d="M0 340A216 216 0 0 1 216 556H0Z" fill="${B}"/>`),
    /* pylons rise, then the cables are strung */
    A('rise', 4500, 1100, [118, 426], PL.svg), A('rise', 4650, 1200, [1000, 556], PR.svg),
    `<g class="p9-lines" fill="none" stroke="${K}" stroke-width="1.8">${LINES.map((d, i) => `<path class="p9-cab" d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" data-i="${i}"/>`).join('')}</g>`,
    `<g class="p9-pulses">${LINES.map(() => `<rect width="9" height="9" fill="${Y}" stroke="${K}" stroke-width="1.5" opacity="0"/>`).join('')}</g>`,
    /* PLAY's setting: two rules across the road and a red ring */
    `<g class="p9-pl">${rect(24, 496, 860, 3, C, 'class="p9-ln" transform="scale(0 1)"')}${rect(140, 510, 820, 2, C, 'class="p9-ln" transform="scale(0 1)"')}<circle class="p9-ring" cx="510" cy="500" r="74" fill="none" stroke="${R}" stroke-width="4" pathLength="1" stroke-dasharray="0 1" opacity="0"/></g>`,
  ];
  return parts.join('');
}


/* ================= round 10: five minimalist openings =================
   Review: "right direction, but more minimalistic. There are no bridges or motorways in the game: an artsy version with
   the essentials of the game." Each keeps only what the game is about: plants, fuel, lines, cities, the market. */
let LN = []; // cables of the current variant: [d, t0, dur]
const line = (d, t, dur = 700) => { LN.push([d, t, dur]); return ''; };
const linesSVG = (w = 1.8) => `<g class="p9-lines" fill="none" stroke="${K}" stroke-width="${w}">${LN.map(([d, t, dd]) => `<path class="p9-cab" d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" data-t="${t}" data-d="${dd}"/>`).join('')}</g>
  <g class="p9-pulses">${LN.map(() => `<rect width="9" height="9" fill="${Y}" stroke="${K}" stroke-width="1.5" opacity="0"/>`).join('')}</g>`;
const lit = (x, y, w, h, t, a = '') => rect(x, y, w, h, Y, `class="p9-pane" data-t="${t}" opacity="0" ${a}`);
const txt = (x, y, s, size, f = K, a = '') => `<text x="${x}" y="${y}" font-family="Futura, 'Futura PT', 'Century Gothic', sans-serif" font-weight="700" font-size="${size}" fill="${f}" ${a}>${s}</text>`;
const playSet = () => `<g class="p9-pl">${rect(24, 496, 860, 3, K, 'class="p9-ln" transform="scale(0 1)"')}${rect(140, 510, 820, 2, K, 'class="p9-ln" transform="scale(0 1)"')}<circle class="p9-ring" cx="510" cy="500" r="74" fill="none" stroke="${R}" stroke-width="4" pathLength="1" stroke-dasharray="0 1" opacity="0"/></g>`;
const join = (a, b, k = .06) => cable(a, b, k);
const smokeOf = (x, y) => `<path class="p9-smoke" d="M${x} ${y}C${x - 1} ${y - 26} ${x + 19} ${y - 38} ${x + 49} ${y - 42}S${x + 109} ${y - 54} ${x + 129} ${y - 66} ${x + 189} ${y - 88} ${x + 239} ${y - 82}" fill="none" stroke="${C}" stroke-width="20" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`;

const VARIANTS = {
  /* 1 — Sun and line: one plant under a red sun, a line of pylons walking to a small town that lights up */
  1: { name: 'Sun and line', T: { lights: 5600, smoke: 4300, pulse: 5000, day: 5900, cap: 7000, title: 7150, play: 7700, END: 8700 }, art() {
    const pys = [[430, 210], [630, 150], [790, 108], [905, 76]].map(([x, h]) => [x, pylon(x, 430, h)]);
    const town = [[944, 400, 20, 30], [968, 386, 16, 44], [988, 404, 22, 26], [1004, 392, 16, 38]];
    let s = A('sun', 5700, 1900, [300, 300], `<circle cx="300" cy="300" r="170" fill="${R}"/>`)
      + A('wipe', 1100, 1300, [0, 0], rect(0, 430, 1020, 5, K))
      + A('rise', 1700, 1000, [225, 430], rect(150, 330, 150, 100, K)) + A('rise', 2100, 1000, [186, 330], rect(175, 186, 22, 144, K)) + A('rise', 2300, 900, [230, 330], rect(220, 222, 20, 108, K))
      + `<g class="p9-lit">${[0, 1, 2, 3].map(i => lit(162 + i * 34, 352, 24, 56, 3800 + i * 90)).join('')}</g>` + smokeOf(186, 182)
      + pys.map(([x, P], i) => A('rise', 2900 + i * 260, 1000, [x, 430], P.svg)).join('')
      + A('rise', 3900, 700, [980, 430], town.map(([x, y, w, h]) => rect(x, y, w, h, K)).join('')) + town.map(([x, y, w, h], i) => lit(x + 4, y + 6, w - 8, 6, 5600 + i * 120)).join('');
    let prev = [[300, 342], [300, 360]];
    pys.forEach(([, P], i) => { const t = 4200 + i * 240; line(join(prev[0], P.tips[2]), t); line(join(prev[1], P.tips[0]), t + 60); prev = [P.tips[3], P.tips[1]]; });
    line(join(prev[0], [990, 386]), 5200); line(join(prev[1], [994, 396]), 5260);
    return s + linesSVG(1.6) + playSet(); } },

  /* 2 — Network: the plant is a red disc; the grid draws itself out to the cities, which light as power reaches them */
  2: { name: 'Network', T: { lights: 0, smoke: 1e9, pulse: 5400, cap: 6300, title: 6450, play: 7000, END: 8000 }, art() {
    const P0 = [250, 260]; const N = { a: [420, 180], b: [400, 360], c: [570, 116], d: [620, 320], e: [720, 210], f: [840, 140], g: [890, 300], h: [770, 410], i: [290, 440], j: [960, 420], k: [130, 140] };
    const E2 = [['0', 'a'], ['0', 'b'], ['0', 'k'], ['a', 'c'], ['b', 'd'], ['a', 'd'], ['c', 'e'], ['d', 'e'], ['e', 'f'], ['e', 'g'], ['d', 'h'], ['b', 'i'], ['g', 'h'], ['g', 'j']];
    const at = (k) => k === '0' ? P0 : N[k]; const depth = { 0: 0 }; let fr = ['0'];
    while (fr.length) { const nx = []; fr.forEach(u => E2.forEach(([x, y]) => { const v = x === u ? y : y === u ? x : null; if (v && depth[v] == null) { depth[v] = depth[u] + 1; nx.push(v); } })); fr = nx; }
    let s = A('grow', 300, 1500, [1020, 556], `<circle cx="1020" cy="556" r="330" fill="${B}"/>`)
      + A('drop', 900, 700, [24, 24], rect(24, 24, 6, 200, K)) + A('drop', 1000, 640, [40, 24], rect(40, 24, 3, 140, K))
      + A('grow', 1200, 1400, P0, `<circle cx="${P0[0]}" cy="${P0[1]}" r="74" fill="${R}"/>`) + A('grow', 1900, 700, P0, rect(P0[0] - 14, P0[1] - 14, 28, 28, C));
    E2.forEach(([x, y]) => { const d = Math.min(depth[x], depth[y]); line(`M${at(x).join(' ')}L${at(y).join(' ')}`, 2500 + d * 520, 560); });
    s += Object.entries(N).map(([k, [x, y]]) => A('grow', 2300 + depth[k] * 520, 500, [x, y], rect(x - 11, y - 11, 22, 22, K)) + lit(x - 7, y - 7, 14, 14, 2950 + depth[k] * 520)).join('');
    return s + linesSVG(2.4) + playSet(); } },

  /* 3 — Four fuels: coal, oil, garbage, uranium as four primary shapes, one line strung through them to the town */
  3: { name: 'Four fuels', T: { lights: 5200, smoke: 1e9, pulse: 4900, cap: 6000, title: 6150, play: 6700, END: 7700 }, art() {
    const PY = pylon(940, 430, 190);
    const lab = (x, s, t) => A('fade', t, 500, [x, 0], txt(x, 410, s, 15, K, 'text-anchor="middle" letter-spacing="3"'));
    let s = A('wipe', 300, 1200, [0, 0], rect(0, 430, 1020, 5, K))
      + A('grow', 700, 900, [170, 280], rect(85, 195, 170, 170, K)) + lab(170, 'COAL', 1500)
      + A('grow', 1100, 900, [390, 280], `<circle cx="390" cy="280" r="88" fill="${B}"/>`) + lab(390, 'OIL', 1900)
      + A('grow', 1500, 900, [590, 300], `<path d="M590 186L692 366H488Z" fill="${Y}"/>`) + lab(590, 'GARBAGE', 2300)
      + A('grow', 1900, 900, [790, 280], `<path d="M790 186L884 280L790 374L696 280Z" fill="${R}"/>`) + lab(790, 'URANIUM', 2700)
      + A('rise', 3000, 1100, [940, 430], PY.svg) + A('rise', 3600, 700, [995, 430], rect(975, 380, 40, 50, K)) + lit(981, 388, 10, 12, 5200) + lit(997, 388, 10, 12, 5320) + lit(981, 406, 10, 12, 5440);
    line('M-20 280H85M255 280H302M478 280H508M672 280H700M880 280H' + f1(PY.tips[0][0]), 3400, 1300);
    line(join(PY.tips[1], [990, 384], .08), 4500, 500);
    return s + linesSVG(3) + playSet(); } },

  /* 4 — Monument: one great pylon in front of a half sun, its lines sweeping out of the picture to two small towns */
  4: { name: 'Monument', T: { lights: 5600, smoke: 1e9, pulse: 5000, cap: 6200, title: 6350, play: 6900, END: 7900 }, art() {
    const BIG = pylon(510, 430, 380), L = pylon(150, 430, 96), Rr = pylon(870, 430, 96);
    let s = A('sun', 300, 2000, [510, 430], `<path d="M210 430A300 300 0 0 1 810 430Z" fill="${Y}"/>`)
      + A('wipe', 900, 1200, [0, 0], rect(0, 430, 1020, 40, R))
      + A('rise', 1600, 1800, [510, 430], BIG.svg) + A('rise', 2600, 900, [150, 430], L.svg) + A('rise', 2750, 900, [870, 430], Rr.svg)
      + A('rise', 3200, 700, [50, 430], rect(20, 396, 18, 34, K) + rect(42, 384, 14, 46, K) + rect(60, 402, 20, 28, K))
      + A('rise', 3300, 700, [975, 430], rect(950, 392, 16, 38, K) + rect(970, 380, 20, 50, K) + rect(994, 400, 18, 30, K))
      + [[24, 402], [46, 390], [64, 408], [954, 398], [975, 386], [998, 406]].map(([x, y], i) => lit(x, y, 8, 6, 5600 + i * 110)).join('');
    line(join(BIG.tips[2], L.tips[3], .05), 3700, 900); line(join(BIG.tips[0], L.tips[1], .05), 3800, 900);
    line(join(BIG.tips[3], Rr.tips[2], .05), 3750, 900); line(join(BIG.tips[1], Rr.tips[0], .05), 3850, 900);
    line(join(L.tips[0], [46, 386], .04), 4700, 400); line(join(Rr.tips[1], [978, 382], .04), 4750, 400);
    return s + linesSVG(1.8) + playSet(); } },

  /* 5 — The market: power-plant cards dealt in a rising row, big numbers, one line from the best of them to the town */
  5: { name: 'The market', T: { lights: 5400, smoke: 1e9, pulse: 4900, cap: 6100, title: 6250, play: 6800, END: 7800 }, art() {
    const CARDS = [[3, K, C, 'coal'], [10, B, C, 'oil'], [13, C, K, 'eco'], [25, Y, K, 'garbage'], [38, R, C, 'uranium']];
    const PY = pylon(950, 430, 170);
    const icon = (k, x, y, f) => k === 'coal' ? rect(x - 9, y - 9, 18, 18, f) : k === 'oil' ? `<circle cx="${x}" cy="${y}" r="10" fill="${f}"/>` : k === 'garbage' ? `<path d="M${x} ${y - 11}L${x + 11} ${y + 9}H${x - 11}Z" fill="${f}"/>` : k === 'uranium' ? `<path d="M${x} ${y - 11}L${x + 11} ${y}L${x} ${y + 11}L${x - 11} ${y}Z" fill="${f}"/>` : `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${f}" stroke-width="3"/>`;
    let s = A('wipe', 300, 1200, [0, 0], rect(0, 430, 1020, 5, K));
    CARDS.forEach(([n, bg, fg, k], i) => { const x = 60 + i * 158, y = 230 - i * 34, w = 140, h = 430 - y; const ed = bg === C ? `stroke="${K}" stroke-width="3"` : '';
      s += A('rise', 800 + i * 380, 1000, [x + w / 2, 430], `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}" ${ed}/>` + txt(x + 14, y + 66, String(n).padStart(2, '0'), 54, fg) + icon(k, x + 26, y + h - 28, fg)); });
    s += A('rise', 3300, 1000, [950, 430], PY.svg) + A('rise', 3800, 700, [1000, 430], rect(985, 384, 30, 46, K)) + lit(990, 392, 8, 10, 5400) + lit(1002, 392, 8, 10, 5520) + lit(990, 408, 8, 10, 5640);
    line(join([772, 120], PY.tips[2], .08), 4000, 800); line(join([772, 140], PY.tips[0], .08), 4080, 800);
    line(join(PY.tips[3], [996, 388], .05), 4800, 400);
    return s + linesSVG(1.8) + playSet(); } },
};
export const OPENINGS = Object.entries(VARIANTS).map(([k, v]) => ({ id: +k, name: v.name }));

export function printSVG(v = 0) {
  LN = []; NID = 0; const body = v && VARIANTS[v] ? VARIANTS[v].art() : art(); const clips = Array.from({ length: NID }, (_, i) => `<clipPath id="pw${i}"><rect class="pw-r" data-id="${i}" x="-40" y="-20" width="0" height="${FH + 40}"/></clipPath>`).join('');
  const [fx, fy, fw, fh] = +v === 1 ? [0, 0, W, H] : [FX, FY, FW, FH]; // round 15: the Sun opening runs edge to edge
  return `<svg class="h8-svg p9-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
    <defs>${clips}<clipPath id="p9frame"><rect width="${fw}" height="${fh}"/></clipPath>
      <filter id="p9grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .06  0 0 0 .55 -.1"/></filter></defs>
    <g class="p9-art" transform="translate(${fx} ${fy})">
      <g clip-path="url(#p9frame)"><rect class="p9-bg" width="${fw}" height="${fh}" fill="${C}"/><g class="p14-cam">${body}</g>
        <rect width="${fw}" height="${fh}" filter="url(#p9grain)" opacity=".5"/></g>
    </g>
  </svg>`;
}

export function mountPrint(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster p9-poster';
  const V = VARIANTS[o.variant] ? +o.variant : 0; const T = V ? VARIANTS[V].T : T0; el.dataset.variant = V; if (V === 1) el.classList.add('p15-sun');
  el.innerHTML = `${printSVG(V)}
    <div class="p9-title h9-title"><h1 aria-label="Grid Master">${[...'GRID MASTER'].map((c) => c === ' ' ? '<span class="p9-sp"> </span>' : `<span class="h8-l">${c}</span>`).join('')}</h1>
      <p class="p9-tag">The energy strategy game</p></div>
    <button class="h8-play h9-play p9-play" aria-label="Play"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M13 8L33 20L13 32Z" fill="${K}"/></svg></button>`;
  root.appendChild(el);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  const bg = $('.p9-bg'), smoke = $('.p9-smoke'), lns = $$('.p9-ln'), ring = $('.p9-ring'), panes = $$('.p9-pane'), cabs = $$('.p9-cab'), pulses = $$('.p9-pulses rect');
  const wipes = Object.fromEntries($$('.pw-r').map(r => [r.dataset.id, r]));
  const parts = $$('.pa').map(g => ({ g, k: g.dataset.k, t: +g.dataset.t, d: +g.dataset.d, c: g.dataset.c.split(',').map(Number), o: g.dataset.o.split(',').map(Number), w: wipes[g.dataset.id] }));
  const caps = $$('.p9-cap'), letters = $$('.h8-l'), tag = $('.p9-tag'), play = $('.p9-play');
  const CL = cabs.map(p => p.getTotalLength());
  /* round 14, Sun: a camera. It starts close on the sun and pulls back while the landscape forms (the reference's spatial pull),
     with a slight turn that settles; shapes form without the ink jitter, on a long soft ease */
  const art = $('.p14-cam'), rings = $$('.p14-ring'), SUN = V === 1; const smooth = (k) => { k = cl(k); const c = .5; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const FLK = [[0, .9], [70, .1], [150, 1], [230, .35], [330, 1]];
  function u(t) {
    bg.setAttribute('opacity', f1(out(t / 600)));
    if (SUN) { const c = ease(t / 5400), sc = 2.6 - 1.44 * c, fx = 225 + 285 * c, fy = 330 - 64 * c, rot = -5 * (1 - soft(t / 5600));
      art.setAttribute('transform', `translate(${W / 2} ${H / 2}) rotate(${f1(rot)}) scale(${sc.toFixed(3)}) translate(${f1(-fx)} ${f1(-fy)})`);
      const dk = ease((t - T.day) / 1500); bg.setAttribute('fill', mixC(NIGHT, C, dk)); // round 15: the blue night turns to day as the sun rises
      rings.forEach(r => { const k = ease((t - +r.dataset.t) / 1100); r.setAttribute('stroke-dasharray', `${f1(k)} 1`); r.setAttribute('opacity', f1(k <= 0 ? 0 : 1 - .7 * cl((t - 3600) / 1200))); }); }
    for (const p of parts) { const k = (t - p.t) / p.d; const vis = k > 0;
      const reg = SUN ? 0 : 1 - soft((t - p.t - p.d * .55) / 700); const ox = p.o[0] * reg, oy = p.o[1] * reg; let tr = `translate(${f1(ox)} ${f1(oy)})`;
      const [cx, cy] = p.c;
      const bk = SUN ? smooth : back; if (p.k === 'grow') { const s = bk(k); tr += ` translate(${cx} ${cy}) scale(${f1(Math.max(0, s) * 1000) / 1000}) translate(${-cx} ${-cy})`; }
      else if (p.k === 'sun') { const s = soft(k); tr += ` translate(0 ${f1((1 - s) * 140)}) translate(${cx} ${cy}) scale(${(.55 + .45 * s).toFixed(3)}) translate(${-cx} ${-cy})`; }
      else if (p.k === 'rise' || p.k === 'drop') { const s = bk(k); tr += ` translate(${cx} ${cy}) scale(1 ${(Math.max(0, s)).toFixed(3)}) translate(${-cx} ${-cy})`; }
      else if (p.k === 'wipe') p.w.setAttribute('width', f1((FW + 80) * ease(k)));
      p.g.setAttribute('transform', tr); p.g.setAttribute('opacity', vis ? (p.k === 'sun' ? f1(cl(k * 3)) : p.k === 'fade' ? f1(out(k)) : 1) : 0); }
    panes.forEach((q, i) => { const lt = t - (q.dataset.t ? +q.dataset.t : T.lights + i * 70); let lv = 0; for (const [a, v] of FLK) if (lt >= a) lv = v; q.setAttribute('opacity', lv); });
    cabs.forEach((c, i) => c.setAttribute('stroke-dashoffset', f1(1 - ease(c.dataset.t ? (t - +c.dataset.t) / +c.dataset.d : (t - 5300 - (i % 4) * 110 - (i >= 4 ? 150 : 0)) / 700))));
    if (smoke) { smoke.setAttribute('stroke-dashoffset', f1(1 - out((t - T.smoke) / 1400))); smoke.setAttribute('opacity', t > T.smoke ? 1 : 0); } // the round cap showed as a dot before
    /* current leaves the station along each line */
    pulses.forEach((q, i) => { const k = (t - (V ? Math.max(T.pulse, +cabs[i].dataset.t + +cabs[i].dataset.d) + (i % 5) * 90 : T.pulse + (i % 4) * 120)) / 900; if (k <= 0 || k >= 1) { q.setAttribute('opacity', 0); return; }
      const p = cabs[i], L = CL[i]; const rev = i === 2 || i === 3 || i === 6 || i === 7; const kk = ease(k); const pt = p.getPointAtLength(L * (rev ? kk : kk));
      q.setAttribute('x', f1(pt.x - 4.5)); q.setAttribute('y', f1(pt.y - 4.5)); q.setAttribute('opacity', 1); });
    caps.forEach((c, i) => { c.style.opacity = f1(out((t - T.cap - i * 120) / 600)); });
    letters.forEach((l, i) => { const k = out((t - T.title - i * 60) / 500); l.style.opacity = f1(k); l.style.transform = `translateX(${f1((1 - k) * 16)}px)`; });
    tag.style.opacity = f1(out((t - T.title - 700) / 600));
    lns.forEach((l, i) => { const k = ease((t - T.play - i * 120) / 700); l.setAttribute('transform', `translate(${f1(510 * (1 - k))} 0) scale(${f1(k)} 1)`); });
    const rk = ease((t - T.play - 200) / 800); ring.setAttribute('stroke-dasharray', `${f1(.72 * rk)} 1`); ring.setAttribute('opacity', rk > 0 ? 1 : 0);
    const pp = cl((t - T.play - 350) / 650); play.style.opacity = f1(cl(pp * 3)); play.style.transform = `scale(${(pp <= 0 ? .3 : .3 + .7 * back(pp)).toFixed(3)})`; play.style.pointerEvents = pp > .9 ? '' : 'none';
  }
  /* once finished: now and then a pulse runs out along one of the lines */
  const st = { live: true, t: 0, done: false };
  const idle = () => { let last = performance.now(), next = 2200, k = 0;
    const tick = (now) => { if (!st.live) return; const dt = now - last;
      if (dt > next) { last = now; next = 2600 + Math.random() * 2400; k = Math.floor(Math.random() * cabs.length); }
      const q = pulses[k], kk = (now - last) / 1100; if (kk < 1 && dt <= next) { const pt = cabs[k].getPointAtLength(CL[k] * ease(kk)); q.setAttribute('x', f1(pt.x - 4.5)); q.setAttribute('y', f1(pt.y - 4.5)); q.setAttribute('opacity', 1); } else q.setAttribute('opacity', 0);
      requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  const finish = () => { st.done = true; u(T.END + 1); el.classList.add('ready'); if (!D.reduced && !o.still) { el.classList.add('live'); idle(); } };
  if (D.reduced || o.still) finish();
  else { let t0 = null, skip = 0;
    const loop = (now) => { if (!st.live || st.done) return; t0 ??= now; st.t = now - t0 + skip; if (st.t >= T.END) return finish(); u(st.t); requestAnimationFrame(loop); };
    u(0); requestAnimationFrame(loop);
    st.skip = () => { if (!st.done) skip += T.END - st.t; };
    el.addEventListener('pointerdown', () => { if (!st.done) st.skip(); }); }
  play.onclick = () => { if (!st.done) return st.skip?.(); o.onPlay?.(); };
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !st.done) { e.preventDefault(); st.skip?.(); } });
  return Object.assign(st, { el, T, V, u, finish, destroy: () => { st.live = false; el.remove(); } });
}

/* print → menu: the type and PLAY lift away, the print slides right and shrinks towards the map, the menu steps in */
export async function morphPrint(root, poster, makeMenu) {
  const menu = makeMenu(D.reduced ? 0 : 620); if (D.reduced) { poster.destroy(); return menu; }
  const E = 'cubic-bezier(.7,0,.2,1)'; const pel = poster.el; pel.style.zIndex = 5; pel.style.background = 'transparent'; menu.el.style.zIndex = 1;
  const go = [
    pel.querySelector('.p9-svg').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(18%, 4%) scale(.62)', opacity: 0 }], { duration: 1250, easing: E, fill: 'both' }).finished,
    ...[...pel.querySelectorAll('.p9-cap, .p9-title, .p9-play')].map((e, i) => e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 520, delay: i * 70, easing: E, fill: 'both' }).finished)];
  await Promise.all(go); poster.destroy(); return menu;
}
