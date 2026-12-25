/* What the three directions share: the solids, the six company pieces, the words, and the light of a day. */
import { circle, prism, lathe, drawn, lin, mix3 } from './engine.js';
import { clamp, ss, NAME, textW } from './land.js';
import { E_ } from './sim.js';
export const CO = ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy'], NAMES = ['Brown', 'Green', 'Blue', 'Yellow', 'Red', 'Orange'];
export const HEX = ['#7A4A2A', '#1D7F55', '#1E4D9F', '#F1BE00', '#D7301F', '#E26B12']; /* bauhaus/r15/tokens.js CO_BH */
export const COL = HEX.map(lin), GLOW = ['#D98A4E', '#2FCB86', '#4E86FF', '#FFC81E', '#FF5238', '#FF8A2A'].map(lin); /* the same hues as light: one brightness for all */
const semi = [...circle(24).filter((p) => p[1] <= .001).sort((a, b) => a[0] - b[0])], S = .5;
export const SQ = [[-S, -S], [S, -S], [S, S], [-S, S]];
export function solids(E) { E.mesh('box', prism(SQ)); E.mesh('cyl', prism(circle(36, S), true), prism(circle(12, S), true)); E.mesh('disc', prism(circle(72, S), true), prism(circle(20, S), true)); E.mesh('dia', prism([[0, -.62], [.62, 0], [0, .62], [-.62, 0]])); E.mesh('spire', prism([[0, -.62], [.62, 0], [0, .62], [-.62, 0]], false, .42)); E.mesh('tri', prism([[0, -.62], [.6, .42], [-.6, .42]])); E.mesh('peak', prism([[0, -.62], [.6, .42], [-.6, .42]], false, .3));
  E.mesh('cross', prism([[-.2, -.56], [.2, -.56], [.2, -.2], [.56, -.2], [.56, .2], [.2, .2], [.2, .56], [-.2, .56], [-.2, .2], [-.56, .2], [-.56, -.2], [-.2, -.2]])); E.mesh('vault', drawn(prism(circle(36, S).filter((p) => p[1] > -.001).map((p) => [p[0], p[1] * 2])))); E.mesh('dome', lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 1.5708; return [Math.sin(a) * S, Math.cos(a) * S]; }), 32)); E.mesh('ring', lathe([[.44, 1], [.5, 1], [.5, 0], [.44, 0], [.44, 1]], 48)); }
/* the six pieces: a set of chessmen, each company one elementary body (its mark in the game), told apart by outline as well as colour.
   s size, lit 0..1, m = { body, glass, em } materials. Returns the height */
export function piece(E, pid, x, y, z, s, lit, m = {}) { const c = m.col || COL[pid], q = { mat: m.body ?? 3, arris: .008 * s, em: (m.em || 0) * lit, c: .15 }, g = m.glow || GLOW[pid], foot = ['box', 'cyl', 'cyl', 'dia', 'cross', 'tri'][pid], w = [.30, .33, .33, .31, .37, .34][pid] * s, b = .075 * s, G = .045 * s; const put = E.put; let h = y;
  put(foot, x, h, z, w, b, w, c, q); h += b; const lamp = (k) => { put(foot, x, h, z, w * k, G, w * k, lit > .001 ? g : [.02, .02, .022], { mat: 4, em: lit * (m.lamp ?? 5), c: .45 }); h += G; };
  lamp(.88); const H = [.15, .10, .15, .10, .12, .10][pid] * s; put(foot, x, h, z, w, H, w, c, q); h += H; lamp(.86);
  if (pid === 0) { put('box', x, h, z, w, .07 * s, w, c, q); put('box', x + w * .28, h, z - w * .28, w * .36, .30 * s, w * .36, c, q); h += .30 * s; }
  if (pid === 1) { put('cyl', x, h, z, w, .02 * s, w, c, q); put('vault', x, h + .02 * s, z, w * .92, w * .60, w * .50, c, q); h += w * .62; }
  if (pid === 2) { put('cyl', x, h, z, w, .05 * s, w, c, q); put('dome', x, h + .05 * s, z, w * .98, w * .98, w * .98, c, { ...q, arris: 0 }); h += .05 * s + w * .49; }
  if (pid === 3) { put('spire', x, h, z, w, .34 * s, w, c, q); h += .34 * s; }
  if (pid === 4) { put('cross', x, h, z, w, .10 * s, w, c, q); put('box', x, h + .10 * s, z, w * .36, .14 * s, w * .36, c, q); h += .24 * s; }
  if (pid === 5) { put('peak', x, h, z, w, .26 * s, w, c, q); h += .26 * s; } return h - y; }
/* one company stands in the middle; a second makes it step aside; three form a triangle. k: how far the newcomer's seat has opened */
export function seats(b, R = .19) { const n = b.length, last = b[n - 1], k = last?.seat ?? 1, at = (i, n) => (n <= 1 ? [0, 0, 1.28] : n === 2 ? [i ? R * .95 : -R * .95, i ? .04 : -.04, 1.04] : [[-R * 1.02, -.10, .94], [R * 1.02, -.10, .94], [0, R * 1.0, .94]][i] || [0, 0, .9]); return b.map((_, i) => { const p = at(i, n); if (k >= 1 || i === n - 1) return p; const o = at(i, n - 1); return p.map((v, j) => o[j] + (v - o[j]) * k); }); }
/* every word of a map, once */
export function words(E, L) { const l = L.names.map((o, i) => ({ key: 'n' + i, t: o.t, px: 58, w: 500 })); new Set(L.E.map((e) => e.cost)).forEach((c) => l.push({ key: 'c' + c, t: String(c), px: 58, w: 600 })); L.places.forEach((p, i) => p && l.push({ key: 'r' + i, t: p.t, px: 58, w: 500, track: .16 })); if (L.title) l.push({ key: 'title', t: L.title.t, px: Math.min(230, 1900 / textW(L.title.t, 1, 700, .02)), w: 700, track: .02 }); E.letters(l); }
export { NAME };
/* the light of a day: k 0 noon, .5 low sun, 1 night. a and b are looks; numbers and colours pass smoothly through the low sun */
export function light(K, day, low, night, k) { const [a, b, t] = k < .5 ? [day, low, k * 2] : [low, night, k * 2 - 1], e = t * t * (3 - 2 * t); for (const n in day) { const p = a[n], q = b[n]; K[n] = Array.isArray(p) ? mix3(p, q, e) : p + (q - p) * e; } }
export { clamp, ss, E_, lin, mix3 };
/* which cities and links are in play */
export const inPlay = (L, G) => L.REG.map((id) => (G.reg.includes(id) ? 1 : 0));
/* parallel owners lie side by side on one link */
export const lane = (i, n, w) => (i - (n - 1) / 2) * w;
