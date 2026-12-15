/* GM2 Bauhaus round 11 — "cities must sit inside the country, never float in empty space".
   keepInside moves any point that lies outside the land (or closer than `margin` to its edge) onto the land, `margin` in from the
   nearest coast or border. The 3D table simplifies the coastline, so the German cities are also checked against that simpler outline. */
import { DE } from '../../studio/state.js';

export const pip = ([x, y], P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const nearest = ([x, y], polys) => { let best = null, bd = Infinity; for (const P of polys) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); const q = [a[0] + t * dx, a[1] + t * dy]; const d = Math.hypot(x - q[0], y - q[1]); if (d < bd) { bd = d; best = q; } } return [best, bd]; };
export function keepInside(p, polys, margin) { let q = p.slice();
  for (let it = 0; it < 8; it++) { const inn = polys.some(P => pip(q, P)); const [n, d] = nearest(q, polys); if (!n) return q; if (inn && d >= margin) return q;
    let ux = q[0] - n[0], uy = q[1] - n[1]; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; if (!inn) { ux = -ux; uy = -uy; }
    /* step to the nearest edge, then `margin` further in; if that overshoots a narrow neck, halve the step */
    let m = margin; let c = [n[0] + ux * m, n[1] + uy * m]; while (!polys.some(P => pip(c, P)) && m > .5) { m /= 2; c = [n[0] + ux * m, n[1] + uy * m]; } q = c; }
  return q; }

/* Douglas–Peucker, as the table's own land simplification does */
function simplify(P, tol) { if (P.length < 4) return P; const d = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / L; };
  const rec = (a, b) => { let k = -1, md = 0; for (let i = a + 1; i < b; i++) { const v = d(P[i], P[a], P[b]); if (v > md) { md = v; k = i; } } return md > tol && k > 0 ? [...rec(a, k).slice(0, -1), ...rec(k, b)] : [P[a], P[b]]; };
  return rec(0, P.length - 1); }

/* the German table: run once, before any world is built */
if (!DE.__in11) { DE.__in11 = true; const main = DE.land.reduce((a, b) => b.length > a.length ? b : a); const simp = DE.land.map(p => simplify(p, p === main ? 7 : 4)).filter(p => p.length >= 3);
  for (const c of DE.cities) { let q = keepInside([c.x, c.y], DE.land, 18); q = keepInside(q, simp, 12); c.x = +q[0].toFixed(2); c.y = +q[1].toFixed(2); } }
