/* The game's real menu (home.js mountMenu, DEC-118) redrawn as a pure function. Hand-over: the plant lands in a large, centred
   map that builds at exactly the current opening's pace; only then does the menu step in around it and the map settles into
   the New game door. */
import { HC, W, H, MECH, sp, lerp, rect, fit, buildMap, type } from './kit.js';
const DX = (i) => 60 + i * 362, DY = 148, DW = 336, DH = 612, LAB = 106, KS = DW / 300, PIC = DH - LAB, STEP = .27;
export const DOOR = fit(116, 278, 224, 246);
const vb = (i, vx, vy) => [DX(i) + (vx - 24) * KS, DY + PIC / 2 + (vy - 150) * KS];
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
function door(g, i, bg, art, b, small, lbg, lc) {
  const x = DX(i); rect(g, x + 8, DY + 8, DW, DH, HC.ink); rect(g, x - 3, DY - 3, DW + 6, DH + 6, HC.ink); rect(g, x, DY, DW, DH, '#fff');
  g.save(); g.beginPath(); g.rect(x, DY, DW, PIC); g.clip(); rect(g, x, DY, DW, PIC, bg); art?.(); g.restore();
  rect(g, x, DY + PIC, DW, 3, HC.ink); rect(g, x, DY + PIC + 3, DW, LAB - 3, lbg);
  type(g, b, x + 22, DY + PIC + 52, 34, { w: 700, align: 'left', col: lc }); type(g, small, x + 22, DY + PIC + 82, 16, { w: 600, align: 'left', col: lc, alpha: .8 });
}
const sign = (g, k, x) => { rect(g, x, 48, 68, 68, '#fff'); g.strokeStyle = HC.ink; g.lineWidth = 3; g.strokeRect(x + 1.5, 49.5, 65, 65); g.fillStyle = HC.ink;
  if (k === 0) { g.fillRect(x + 20, 68, 12, 28); g.fillRect(x + 36, 68, 12, 28); } else if (k === 1) [[18, 14], [30, 26], [42, 20], [54, 34]].forEach(([a, h]) => g.fillRect(x + a - 4, 98 - h, 8, h)); else { g.fillRect(x + 16, 74, 36, 4); g.fillRect(x + 16, 90, 36, 4); g.fillRect(x + 22, 66, 10, 16); g.fillRect(x + 36, 84, 10, 16); } };
/* the New game door holds its place (the map already stands on it): it fades up and takes the knock; the others rise as in the game */
const step = (u, i) => { const p = sp(u, .02 + i * .09, .52 + i * .09), h = i === 1 ? 0 : 40; return p < .8 ? { y: lerp(h, -3, MECH(p / .8)), a: p / .8 } : { y: lerp(-3, 0, (p - .8) / .2), a: 1 }; };
const item = (g, u, i, fn) => { const s = step(u, i); if (s.a <= 0) return; g.save(); g.globalAlpha = s.a; g.translate(0, s.y); fn(); g.restore(); };
const hx = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), p)).toString(16).padStart(2, '0')).join('');
export const BUILD_AT = .9, FLY_SIZE = 13.5;
const SPAN = (1 + DOOR.maxd) * STEP + .3, TS = BUILD_AT + SPAN + .1;
export const MENU_END = TS + 1.3;
export function menu(g, tt) {
  rect(g, 0, 0, W, H, HC.paper); const u = tt - TS;
  item(g, u, 0, () => { type(g, 'GRID MASTER', 60, 92, 42, { w: 700, ls: 5, align: 'left' }); rect(g, 60, 112, 150, 6, HC.ink); [892, 972, 1052].forEach((x, k) => sign(g, k, x)); });
  item(g, u, 1, () => door(g, 0, HC.blue, null, 'New game', 'Map, rivals, regions', '#24587F', '#fff'));
  item(g, u, 2, () => door(g, 1, HC.yellow, () => poly(g, [vb(1, 102, 56), vb(1, 262, 150), vb(1, 102, 244)], HC.ink), 'Quick start', 'Random map, players and rivals', HC.yellow, HC.ink));
  item(g, u, 3, () => door(g, 2, HC.ink, () => { const [cx, cy] = vb(2, 106, 150); g.fillStyle = HC.red; g.beginPath(); g.arc(cx, cy, 66 * KS, 0, 7); g.fill(); poly(g, [vb(2, 172, 216), vb(2, 240, 84), vb(2, 308, 216)], HC.paper); }, 'Challenges', 'Today’s game and 3 scenarios', HC.ink, HC.paper));
  if (tt < BUILD_AT) return;
  /* the plant has landed on the door's own Essen: the map builds right where it will stay, at the current opening's pace, and only
     then do the doors step in around it (the blue one behind the map, which turns its paper land visible) */
  const dy = step(u, 1).y * (u > 0 ? 1 : 0), b = tt - BUILD_AT; g.save(); g.translate(0, dy);
  buildMap(g, DOOR, b, { step: STEP, src: false, lw: 1.8, cs: 9, cityEnd: HC.red });
  const k = lerp(FLY_SIZE, 9, sp(b, SPAN, SPAN + .4)), [sx, sy] = DOOR.src; g.fillStyle = HC.red; g.fillRect(sx - k / 2, sy - k / 2, k, k);
  g.strokeStyle = `rgba(22,22,22,${1 - sp(b, SPAN, SPAN + .4)})`; g.lineWidth = 1.5; g.strokeRect(sx - k / 2, sy - k / 2, k, k); g.restore();
}
