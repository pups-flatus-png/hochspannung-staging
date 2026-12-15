/* The film, recreated from the reference (used with its makers' permission, as the user states): positions and
   frame numbers are measured from the recording, at 30 frames a second, in the film's own pixels.
   scene(d, f) draws the reference up to the last cube; ending.js takes over from frame 596. */
import { P, rgb, mix, CX, CY } from './draw.js';

export const FPS = 30, TAKEOVER = 596;
export const clamp = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
export const span = (f, a, b) => clamp((f - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
export const out = (p) => 1 - (1 - p) ** 3, io = (p) => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;

/* a measured track: rows [frame, v1, v2, …]; monotone cubic between them, so the film's own acceleration survives */
export function track(rows) {
  const n = rows.length, cols = rows[0].length - 1, m = [];
  for (let c = 1; c <= cols; c++) {
    const d = [], t = [];
    for (let i = 0; i < n - 1; i++) d[i] = (rows[i + 1][c] - rows[i][c]) / (rows[i + 1][0] - rows[i][0]);
    for (let i = 0; i < n; i++) t[i] = i === 0 ? d[0] || 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    m[c] = t;
  }
  return (f) => {
    if (f <= rows[0][0]) return rows[0].slice(1);
    if (f >= rows[n - 1][0]) return rows[n - 1].slice(1);
    let i = 0; while (f > rows[i + 1][0]) i++;
    const h = rows[i + 1][0] - rows[i][0], s = (f - rows[i][0]) / h, s2 = s * s, s3 = s2 * s, r = [];
    for (let c = 1; c <= cols; c++) r.push((2 * s3 - 3 * s2 + 1) * rows[i][c] + (s3 - 2 * s2 + s) * h * m[c][i] + (-2 * s3 + 3 * s2) * rows[i + 1][c] + (s3 - s2) * h * m[c][i + 1]);
    return r;
  };
}

const faces = (top, right, left, up, down) => ({ top: rgb(top), right: rgb(right), left: rgb(left), up: rgb(up), down: rgb(down) });
export const FACE = {
  black: faces('#0E0C0D', '#38353A', '#161416', '#29262A', '#090708'),
  red: faces('#E5212D', '#F23B44', '#A3151E', '#CC1C27', '#8D1118'),
};
const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const quadLerp = (a, b, p) => a.map((v, i) => [lerp(v[0], b[i][0], p), lerp(v[1], b[i][1], p)]);

/* a tile that unfolds off one of its edges: it turns over from lying on its neighbour (a0 half a turn) to flat */
export function flap(d, x, y, w, h, hinge, p, c, a = 1) {
  if (p <= 0) return;
  if (p >= 1) return d.rect(x, y, w, h, c, a);
  const th = Math.PI * (1 - p), k = Math.cos(th), up = Math.sin(th);
  const horiz = hinge === 'l' || hinge === 'r', len = horiz ? w : h;
  const at = (s) => { const off = (hinge === 'l' || hinge === 't') ? s * k : len - s * k; return off; };
  const lift = up * len * .42, col = c.map(v => v * (.62 + .38 * Math.abs(k)));
  let pts;
  if (horiz) { const h0 = hinge === 'l' ? x : x + w, h1 = x + at(len); pts = [[h0, y], [h1, y - lift * .18], [h1, y + h + lift * .18], [h0, y + h]]; }
  else { const h0 = hinge === 't' ? y : y + h, h1 = y + at(len); pts = [[x, h0], [x + w, h0], [x + w + lift * .18, h1], [x - lift * .18, h1]]; }
  d.shadow(pts, lift * .6, .3 * a);
  d.poly(pts, col, a);
}

/* display frame → frame of the original film: 214–246 is the new cube-to-sphere morph, which replaces the original's break-up (orig 214–290) */
export const MORPH = [214, 246], SKIP = 44;
export const toOrig = (F) => F < MORPH[1] ? F : F + SKIP;

/* ---------- 1 · a line, a square, a cube (0–105) ---------- */
const sqW = track([[0, 0], [10, 0], [12, 7], [15, 20], [17, 62], [20, 132], [23, 150], [26, 147]]);
/* a cube that rolls over its own edge: bounds are the frames at which each roll starts and ends; it moves one side length per roll */
export const tip = (p) => p * p * (3 - 2 * p);
export function rolling(f, bounds, s, x0) {
  if (f < bounds[0]) return { cx: x0, th: 0, k: 0, e: 0 };
  let k = 0; while (k < bounds.length - 1 && f >= bounds[k + 1]) k++;
  if (k >= bounds.length - 1) return { cx: x0 + s * k, th: 0, k, e: 0 };
  const e = tip(span(f, bounds[k], bounds[k + 1]));
  return { cx: x0 + s * k, th: Math.PI / 2 * e, k, e };
}
const ENTER = [40, 47, 54, 62, 71, 83, 99];
const cubeS = track([[96, 120], [103, 94]]);

/* ---------- 3 · the first composition (103–178) ---------- */
/* x, y, w, h, colour, hinge edge, first frame */
const TILES = [
  [503, 252, 101, 101, P.blue, 'r', 103], [505, 151, 101, 101, P.red, 'b', 111], [605, 151, 101, 101, P.red, 'b', 106], [706, 252, 104, 100, P.yellow, 'l', 108],
  [605, 50, 101, 101, P.blue, 'b', 112], [706, 353, 101, 100, P.blue, 't', 113], [807, 353, 101, 100, P.blue, 'l', 117],
  [403, 353, 101, 100, P.yellow, 'r', 115], [403, 151, 101, 101, P.black, 'r', 115], [403, 50, 101, 101, P.yellow, 'b', 119],
  [605, 453, 101, 100, P.red, 't', 118], [706, 453, 101, 100, P.black, 'l', 121],
];
const zoomA = track([[103, 1.016], [125, 1], [150, .976], [166, .985]]);

/* ---------- 4 · the pinwheel rises and becomes the close-up (155–214) ---------- */
/* each block is one quadrilateral that travels: flat tile → raised block → its part in the close-up */
const morph = (rows) => { const t = track(rows.map(([f, q]) => [f, ...q.flat()])); return (f) => { const v = t(f); return [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]; }; };
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const pinRed = morph([[154, R(605, 151, 706, 252)], [165, R(600, 139, 716, 248)], [172, R(578, 62, 960, 214)], [176, R(575, 56, 962, 213)], [180, R(840, 297, 1152, 486)], [200, R(798, 297, 1161, 483)], [213, R(823, 297, 1171, 483)]]);
const pinYellow = morph([[154, R(706, 252, 810, 352)], [165, R(712, 250, 828, 362)], [172, R(742, 216, 896, 500)], [176, R(742, 214, 897, 505)], [180, R(843, 372, 954, 489)],
  [184, [[800, 374], [922, 420], [876, 530], [756, 486]]], [190, [[640, 478], [732, 500], [710, 600], [608, 572]]], [197, R(595, 483, 720, 603)], [212, R(590, 485, 716, 605)]]);
const pinBlue = morph([[154, R(684, 360, 790, 452)], [165, R(652, 352, 800, 470)], [172, R(503, 388, 741, 536)], [176, R(502, 388, 741, 538)], [180, R(0, 349, 661, 484)], [190, R(0, 350, 500, 486)], [200, R(0, 350, 485, 485)], [213, R(0, 350, 473, 485)]]);
const pinBlack = morph([[154, R(601, 248, 713, 360)], [165, R(598, 242, 718, 364)], [172, R(420, 226, 736, 384)], [176, R(302, 214, 742, 388)], [180, R(384, 90, 780, 486)], [188, R(384, 93, 780, 486)]]);
/* the big cube of the close-up: side CUBE.s seen through a longer lens, so its top is 394 wide; two rolls, the camera follows */
const CUBE = { s: 312, D: 1500, cx: 597, cy: 292 }, CLOSE = [190, 201, 213];
const camera = (f) => { const r = rolling(f, CLOSE, CUBE.s, 0); return r.cx + CUBE.s * r.e; };
const paint = (d, q, cols, h, sh = 1, a = 1) => { if (h > 0) d.shadow(q, h, sh * a); d.poly(q, cols, a); };

/* the film grain that lives on the black bodies of the reference */
function specks(d, f, x, y, w, h) {
  const n = Math.floor(f / 3);
  for (let i = 0; i < 7; i++) {
    const a = Math.sin(n * 91.7 + i * 47.3) * 43758.5, b = Math.sin(n * 13.1 + i * 7.9) * 24634.6, u = a - Math.floor(a), v = b - Math.floor(b);
    d.line(x + 8 + u * (w - 24), y + 8 + v * (h - 24), x + 8 + u * (w - 24) + (i % 3) * 3, y + 9 + v * (h - 24) + (i % 2) * 2, 1.6, [1, 1, 1], .35);
  }
}

/* ---------- 6 · the red sphere (285–337) ---------- */
const sphere = track([[285, 669, 300, 0], [287, 669, 300, 80], [290, 669, 299, 152], [295, 661, 299, 202], [300, 661, 299, 218], [306, 660, 292, 225], [313, 660, 294, 233], [321, 663, 300, 201], [329, 646, 300, 186], [333, 650, 300, 150], [337, 656, 300, 46]]);

/* ---------- 7 · nested shells (325–400) ---------- */
const yLT = track([[325, 486, 129], [330, 453, 99], [335, 420, 60], [340, 390, 35], [345, 384, 33], [355, 372, 18], [365, 366, 12], [395, 384, 33]]);
const sqS = track([[326, 260], [330, 315], [335, 345], [340, 357], [345, 376], [350, 385], [365, 387], [372, 360], [380, 260], [386, 212], [392, 232], [397, 285], [400, 320]]);
const thK = track([[326, 112], [333, 80], [335, 65], [340, 52], [345, 45], [350, 38], [355, 28], [360, 23], [365, 22], [370, 15], [375, 11], [380, 4], [385, 0], [390, -6], [395, -14], [401, -25]]);
const thB = track([[326, 172], [335, 150], [340, 140], [345, 133], [350, 123], [355, 107], [360, 99], [365, 90], [370, 79], [375, 68], [380, 52], [385, 43], [390, 16], [395, -28], [401, -50]]);
const dotR = track([[337, 44], [342, 50], [366, 51], [381, 100], [392, 104], [398, 162]]);

const ellipse = (x, y, rx, ry, a0 = 0, a1 = 360, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + Math.cos(t) * rx, y - Math.sin(t) * ry]; });

function shells(d, f) {
  d.onGround();
  const [yx, yy] = yLT(f); d.rect(yx, yy, 656 - yx, 300 - yy, P.yellow);
  d.above();
  const black = rgb('#2A2A2E'), blue = rgb('#1583F4');
  /* one continuous motion: the red sphere turns black on one side, the black half opens like a lid and the blue bowl under it comes up */
  const rs = f < 338 ? sphere(f)[2] : 0, grow = out(span(f, 326, 338)), k = thK(f)[0], rD = lerp(Math.max(rs, 200), 292, grow);
  d.shadow(ellipse(656, 300, rD * .92, rD * .92, k, k + 180), 120 + 110 * grow);
  d.dome(656, 300, rD, k, black);
  d.dome(656, 300, 190 * out(span(f, 328, 342)), thB(f)[0], blue, f > 390 ? span(f, 390, 400) * .5 : 0);
  specks(d, f, 420, 40, 400, 200);
  const shade = f < 335 ? 1 : f < 346 ? 1 - span(f, 335, 346) : span(f, 388, 398);
  d.ball(656, 300, f < 337 ? rs : dotR(f)[0], mix(P.red, sRed, shade), shade, 0);
  const s = sqS(f)[0] / 2; d.frame(656 - s, 300 - s, 656 + s, 300 + s, 3);
  if (f < 341) { const [a0, a1] = track([[325, 175, 175], [327, 175, 103], [330, 118, -47], [335, 80, -92], [341, -128, 44]])(f); d.arc(656, 300, 292, a0, a1, 2.6); }
  else d.arc(656, 300, 292, k - 176, k - 1, 2.6);
}

/* ---------- 8 · the spheres (398–600) ---------- */
const ivory = P.ivory, sBlue = rgb('#127DEB'), sRed = rgb('#EA2420'), sBlack = rgb('#1F1C1E'), sYellow = rgb('#F5BB06');
/* colour, depth order, lens softness, track [frame, x, y, r] */
const BALLS = [
  [sBlack, 1, 1, [[405, 700, 210, 40], [412, 738, 210, 105], [419, 783, 175, 106], [426, 777, 147, 105], [433, 771, 129, 102], [440, 774, 54, 84], [447, 774, 3, 78], [454, 777, -18, 69], [468, 795, -45, 58], [475, 798, 32, 60], [480, 800, 80, 56], [485, 800, 117, 42], [490, 800, 248, 39], [495, 800, 352, 39], [500, 800, 440, 39], [508, 800, 640, 36]]],
  [sYellow, 2, 1.5, [[408, 660, 270, 30], [412, 660, 250, 80], [419, 618, 201, 84], [426, 612, 180, 75], [433, 567, 192, 99], [440, 435, 165, 90], [447, 387, 156, 87], [454, 354, 153, 81], [461, 330, 147, 78], [468, 303, 150, 75], [475, 273, 219, 69], [480, 248, 268, 68], [485, 228, 300, 60], [490, 208, 350, 58], [495, 188, 450, 54], [500, 170, 540, 50], [506, 150, 660, 48]]],
  [ivory, 3, 2, [[398, 640, 230, 100], [405, 672, 340, 90], [412, 690, 430, 100], [419, 711, 396, 100], [426, 560, 420, 100], [433, 480, 410, 102], [440, 474, 420, 141], [447, 486, 414, 156], [454, 489, 417, 165], [461, 498, 426, 174], [468, 495, 428, 180], [475, 480, 480, 195], [485, 445, 560, 190], [492, 430, 800, 190]]],
  [sBlue, 4, 1.5, [[402, 660, 330, 60], [405, 672, 405, 90], [412, 774, 435, 93], [419, 807, 435, 108], [426, 813, 420, 108], [433, 849, 417, 102], [440, 876, 393, 111], [447, 882, 351, 111], [454, 873, 336, 111], [461, 867, 327, 111], [468, 867, 342, 114], [475, 897, 384, 114], [480, 944, 432, 108], [490, 1000, 600, 110], [497, 1015, 760, 110]]],
  [sBlack, 5, 1.5, [[398, 601, 294, 150], [405, 429, 261, 126], [412, 429, 252, 114], [419, 453, 252, 108], [426, 465, 246, 105], [433, 432, 243, 105], [440, 297, 237, 84], [447, 240, 237, 66], [454, 210, 240, 54], [461, 183, 240, 42], [468, 156, 261, 30], [475, 117, 327, 18], [482, 80, 400, 6]]],
  [sRed, 6, 1.5, [[398, 657, 300, 162], [405, 657, 300, 129], [412, 651, 300, 114], [419, 654, 300, 108], [426, 654, 300, 105], [433, 654, 297, 90], [440, 654, 300, 57], [447, 654, 300, 51], [454, 657, 300, 48], [461, 657, 306, 45], [468, 657, 306, 39], [475, 657, 378, 39], [484, 656, 470, 38], [496, 656, 680, 36]]],
  [ivory, 7, 2, [[402, 800, 300, 90], [405, 876, 297, 129], [412, 870, 270, 114], [419, 828, 255, 108], [426, 813, 255, 105], [433, 873, 255, 96], [440, 1083, 282, 69], [447, 1167, 285, 57], [454, 1212, 285, 48], [461, 1236, 288, 39], [475, 1262, 300, 30], [485, 1340, 310, 20]]],
  [ivory, 8, 2, [[416, 520, 380, 70], [419, 453, 375, 102], [426, 474, 405, 99], [433, 430, 400, 100], [440, 303, 369, 93], [447, 216, 342, 102], [454, 162, 339, 102], [461, 114, 333, 99], [468, 75, 342, 96], [475, 24, 393, 93], [485, -60, 440, 70], [492, -160, 470, 60]]],
  [ivory, 9, 16, [[428, 760, 470, 120], [433, 717, 500, 150], [440, 795, 780, 270], [447, 834, 800, 285], [454, 942, 815, 285], [461, 990, 828, 285], [468, 1060, 845, 285], [475, 1080, 900, 285], [485, 1100, 1000, 285]]],
];
const BT = BALLS.map(([c, z, soft, rows]) => ({ c, soft, at: track(rows), from: rows[0][0], to: rows[rows.length - 1][0] }));
/* the blue sphere that stays: it comes back from the foot of the frame, settles and goes flat */
const lone = track([[462, 700, 880, 140], [468, 741, 440, 108], [475, 579, 249, 108], [480, 528, 168, 108], [485, 532, 112, 104], [490, 556, 88, 100], [495, 584, 84, 100], [500, 620, 92, 102], [505, 636, 124, 102], [510, 648, 172, 103], [515, 656, 196, 103], [520, 656, 208, 104], [535, 652, 228, 104], [545, 652, 240, 104], [560, 653, 280, 103], [575, 655, 298, 102], [596, 655, 302, 102]]);
const oRing = track([[398, 423, 75, 63], [405, 450, 108, 93], [426, 465, 105, 105], [433, 450, 105, 93], [447, 414, 72, 60], [461, 411, 66, 51], [468, 400, 60, 21], [473, 400, 60, 0]]);
const oBox = track([[398, 474, 120, 837, 483], [405, 525, 168, 789, 432], [412, 543, 189, 768, 414], [426, 546, 192, 768, 414], [433, 519, 165, 789, 435], [440, 477, 123, 834, 480], [447, 465, 108, 846, 495], [461, 453, 102, 858, 507], [468, 396, 45, 915, 564], [478, 290, -70, 1020, 670]]);

export function loneBall(d, f) {
  const [x, y, r] = lone(f), shade = 1 - io(span(f, 558, 572));
  const sh = track([[500, 0], [530, 0], [542, .7], [552, .75], [562, .3], [567, 0]])(f)[0];
  d.above();
  if (sh > 0) d.shadow(d.circle(x - 62, y + 62, r * .72), 62, sh);
  d.ball(x, y, r, mix(P.blue, sBlue, shade), shade, f > 468 && f < 505 ? 5 : 0);
}

function spheres(d, f) {
  d.above();
  for (const b of BT) if (f >= b.from && f <= b.to) { const [x, y, r] = b.at(f); d.shadow(d.circle(x, y, r * .82), r * 1.15, b.soft > 8 ? .45 : .85); }
  for (const b of BT) if (f >= b.from && f <= b.to) { const [x, y, r] = b.at(f); d.ball(x, y, r, b.c, 1, b.soft + (f > 462 ? 4 * span(f, 462, 475) : 0)); }
  if (f < 478) {
    const [cx, cy, cr] = oRing(f); if (cr > 1) d.arc(cx, cy, cr, 0, 360, 2.8);
    const [x0, y0, x1, y1] = oBox(f); d.frame(x0, y0, x1, y1, 3);
    d.line(Math.min(x1, 846), Math.min(y1, 495), 942, 585, 3);
  }
  if (f >= 462) loneBall(d, f);
}

/* ---------- the film up to the last cube ---------- */
export function scene(d, f) {
  d.onGround();
  if (f < 106) {
    const w = sqW(f)[0];
    if (f < 3) d.line(656, 228, 656, 375, 2.4, P.line, span(f, 0, 2) * .4 + .6);
    else if (w < 2) d.line(656, 228, 656, 375, lerp(3, 5.5, span(f, 7, 11)));
    else d.frame(656 - w / 2, 228, 656 + w / 2, 375, 3.5);
  }
  if (f >= 40 && f < 106) { /* six rolls of one cube length each, quick at first and slower as it arrives */
    d.above(); const r = rolling(f, ENTER, 120, 656 - 720), s = f < 99 ? 120 : cubeS(f)[0];
    d.cube(r.cx, CY + 1, s, r.th, FACE.black); specks(d, f, r.cx - 60, 240, 120, 120);
  }

  if (f >= 103 && f < 156) {
    const z = zoomA(f)[0], S = (x, y) => [CX + (x - CX) * z, CY + (y - CY) * z];
    const sq = out(span(f, 110, 121));
    if (sq > 0) { const [a, b] = S(706, 252), side = 201 * z * sq; d.frame(a, b - side, a + side, b, 3); }
    const dl = out(span(f, 103, 111)); if (dl > 0) d.line(...S(601, 356), ...S(601 - 187 * dl, 356 + 192 * dl), 3.5);
    for (const [x, y, w, h, c, hinge, at] of TILES) { const [a, b] = S(x, y); flap(d, a, b, w * z, h * z, hinge, out(span(f, at - 3, at + 5)), c); }
    d.above(); const [kx, ky] = S(656, 304); d.box(kx, ky, 94 * z, 94 * z, 0, 94 * z, FACE.black, { shadow: 1 }); specks(d, f, kx - 55, ky - 55, 110, 110);
  }

  if (f >= 156 && f < 214) {
    /* what does not rise draws back into the middle */
    const back = io(span(f, 165, 177)), z = .982, S = (x, y) => [CX + (x - CX) * z * (1 - back * .55), CY + (y - CY) * z * (1 - back * .55)];
    d.onGround();
    if (back < 1) {
      const [a, b] = S(706, 252); d.frame(a, b - 197 * (1 - back), a + 197 * (1 - back), b, 3);
      d.line(...S(601, 356), ...S(414 + 187 * back, 548 - 192 * back), 3.5);
      for (const [x, y, w, h, c] of TILES) { const [p, q] = S(x + w / 2, y + h / 2), k = z * (1 - back); d.rect(p - w * k / 2, q - h * k / 2, w * k, h * k, c); }
    }
    d.above();
    const up = span(f, 156, 172), big = span(f, 176, 181), H = lerp(lerp(30, 170, up), 60, big);
    const red = pinRed(f), yel = pinYellow(f), blu = pinBlue(f);
    const MAT = { red: rgb('#C92B31'), redSide: rgb('#9B2128'), blue: rgb('#2859B4'), yellow: rgb('#E3AA1B') };
    const lit = (base, k) => mix(base, mix(base, [0, 0, 0], .35), k * .5); /* matte pigment: one flat tone, a shade deeper where it stands up */
    const flat = span(f, 178, 182), cam = f >= 188 ? camera(f) : 0;
    if (f >= 188) d.shift(-cam, 0);
    paint(d, red, lit(MAT.red, up * (1 - flat * .6)), H, .7);
    if (f < 180 && up > .5) d.poly([red[0], [lerp(red[0][0], red[1][0], .62), red[0][1]], [lerp(red[0][0], red[1][0], .62), red[3][1]], red[3]], MAT.redSide, (up - .5) * 2 * (1 - big));
    if (f < 180) paint(d, pinBlack(f), P.black, H * 1.4);
    paint(d, yel, lit(MAT.yellow, up * (1 - flat * .7)), lerp(H, 110, big), .8);
    if (f < 188) paint(d, blu, lit(MAT.blue, up * lerp(1, .85, big)), f < 180 ? H : 46, .7);
    if (f >= 180) {
      if (f >= 181) d.line(1163, 483, 1163, lerp(483, 192, out(span(f, 181, 186))), 4);
      if (f < 188) {
        const front = pinBlack(f), w = 26 * span(f, 180, 186);
        d.shadow(front, 170, .75);
        d.poly(front, rgb('#121115'));
        d.poly([front[1], [front[1][0] + w, front[1][1] + 2], [front[2][0] + w, front[2][1] - 2], front[2]], rgb('#3A383E'));
        specks(d, f, front[3][0] + 20, 150, 300, 280);
        paint(d, blu, lit(MAT.blue, .85), 40, .5);
      } else {
        /* the big cube tips over its right edge, twice, and the world slides past under it: it travels */
        const r = rolling(f, CLOSE, CUBE.s, CUBE.cx);
        d.cube(r.cx, CUBE.cy, CUBE.s, r.th, FACE.black, { D: CUBE.D });
        specks(d, f, 400, 150, 300, 280);
        paint(d, blu, lit(MAT.blue, .85), 40, .5);
      }
      if (f >= 188) d.shift(0, 0);
    }
  }

  if (f >= 290 && f < 326) {
    const [x, y, r] = sphere(f);
    d.above(); d.shadow(d.circle(x - 10, y + 10, r * .82), r * 1.15, 1); d.ball(x, y, r, sRed, 1, f > 289 && f < 293 ? 3 : 0);
  }
  if (f >= 326 && f < 398) shells(d, f);
  if (f >= 398 && f < 500) spheres(d, f);
  if (f >= 500 && f < TAKEOVER) loneBall(d, f);
}

/* ---------- the cube of the close-up becomes the red sphere (display frames 214–246; the break-up of the original is gone) ---------- */

const superellipse = (x, y, h, n) => Array.from({ length: 72 }, (_, i) => { const t = i / 72 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [x + h * Math.sign(c) * Math.abs(c) ** (2 / n), y + h * Math.sign(s) * Math.abs(s) ** (2 / n)]; });
export function cubeToSphere(d, F) {
  const p = span(F, MORPH[0], MORPH[1]), q = io(p), fade = 1 - span(F, 214, 230), cam = CUBE.s * 2;
  d.onGround(); d.above();
  if (fade > 0) { /* the scenery keeps sliding out of the frame, the way the cube came */
    d.shift(-cam, 0);
    paint(d, [[823, 297], [1171, 297], [1171, 483], [823, 483]], rgb('#C92B31'), 40, .6, fade);
    paint(d, [[0, 350], [473, 350], [473, 485], [0, 485]], rgb('#2859B4'), 40, .5, fade);
    d.line(1163, 192, 1163, 483, 4, P.line, fade);
    d.shift(0, 0);
  }
  const x = lerp(581.6, 669, q), y = lerp(289.5, 300, q), h = lerp(197, 152, q), n = lerp(14, 2, span(p, .05, .6));
  const col = mix(rgb('#121115'), sRed, span(F, 222, 238)), pts = superellipse(x, y, h, n), side = 26 * (1 - span(p, 0, .2));
  d.shadow(pts, lerp(300, 175, q), 1);
  if (side > .5) d.poly([[x + h, y - h + 2], [x + h + side, y - h + 4], [x + h + side, y + h - 4], [x + h, y + h - 2]], rgb('#3A383E'));
  if (F < 238) d.poly(pts, col);
  else d.ball(x, y, h, sRed, span(F, 238, 246));
}
