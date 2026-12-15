/* The one change to the film: its last cube is red. It rolls in over its own edges, as the black one did, and rolls onto the
   empty square of an abstract composition. The contact starts a pulse through a grid, which is the game's network folded onto a
   lattice; the lattice shrinks over the map's place and unfolds into the real home screen (home.js), which then draws its map.
   Frames are those of the original film (30 a second), film pixels. */
import { P, rgb, mix } from './draw.js';
import { FACE, track, span, lerp, clamp, out, io, rolling, loneBall } from './film.js';

export const SNAP = 654, END = 847, L0 = 724; /* L0: the home screen's land starts to grow */
export const GO = 700, HAND = [740, 750], BG = [717, 762]; /* the lattice becomes the map in one move (GO…GO+40); the home screen's own network takes over at HAND */
const S = 133, SOCK = [589.5, 234.5, 133, 133], CELL = 60; /* the lattice is finer than the composition: Essen lies at the west edge of the country, so the grid has to fit eastwards */
const ENTRY = [596, 603, 611, 620, 630], LAND = [640, 647, 654];
const ballX = track([[630, 655], [633, 754], [636, 867], [639, 913], [642, 964], [645, 989], [648, 1020], [651, 1035], [657, 1062], [663, 1079]]);
/* ---------- the network on its lattice; pos: city id → where it lies on the home screen, in film pixels ---------- */
export function makeNet(pos, edges, rootId) {
  const ids = Object.keys(pos), home = pos, root = String(rootId);
  const xs = ids.map(i => home[i][0]), ys = ids.map(i => home[i][1]);
  const sx = 1, sy = .85;
  const free = []; for (let i = -6; i <= 12; i++) for (let j = -7; j <= 9; j++) if (i || j) free.push([i, j]);
  const grid = { [root]: [0, 0] };
  for (const id of ids.filter(i => i !== root).sort((a, b) => Math.hypot(home[a][0] - home[root][0], home[a][1] - home[root][1]) - Math.hypot(home[b][0] - home[root][0], home[b][1] - home[root][1]))) {
    const u = (home[id][0] - home[root][0]) * sx / CELL, v = (home[id][1] - home[root][1]) * sy / CELL;
    let best = 0; free.forEach((c, k) => { if ((c[0] - u) ** 2 + (c[1] - v) ** 2 < (free[best][0] - u) ** 2 + (free[best][1] - v) ** 2) best = k; });
    grid[id] = free.splice(best, 1)[0];
  }
  const lat = {}; for (const i of ids) lat[i] = [656 + grid[i][0] * CELL, 301 + grid[i][1] * CELL];
  const man = (a, b) => Math.abs(lat[a][0] - lat[b][0]) + Math.abs(lat[a][1] - lat[b][1]);
  const tau = { [root]: 0 }, open = new Set(ids);
  while (open.size) {
    const u = [...open].reduce((a, b) => (tau[a] ?? 1e9) <= (tau[b] ?? 1e9) ? a : b); open.delete(u);
    for (const [a, b] of edges) { const v = String(a) === u ? String(b) : String(b) === u ? String(a) : null; if (v && open.has(v)) tau[v] = Math.min(tau[v] ?? 1e9, tau[u] + man(u, v)); }
  }
  const links = edges.map(([a, b]) => tau[a] <= tau[b] ? [String(a), String(b)] : [String(b), String(a)]);
  return { ids, root, lat, home, tau, links };
}

export function ending(d, f, net) {
  const t = f - SNAP, unfold = io(span(f, GO, GO + 40)), na = 1 - span(f, HAND[0], HAND[1]), gone = io(span(f, 697, 717));
  const node = (i) => { const a = net.lat[i], c = net.home[i]; return [lerp(a[0], c[0], unfold), lerp(a[1], c[1], unfold)]; };

  d.onGround();
  if (f < GO) {
    /* the empty square: a hairline, a recess that says something belongs there, and two hairlines through it that the grid will follow */
    const [x, y, w, h] = SOCK, appear = out(span(f, 632, 646)), hole = appear * (1 - span(t, 8, 30));
    if (hole > 0) {
      const deep = 22 * hole, sh = [.16, .12, .1];
      d.poly([[x, y], [x + w, y], [x + w - deep, y + deep], [x, y + deep]], sh, .2 * hole);
      d.poly([[x + w, y], [x + w, y + h], [x + w - deep, y + h], [x + w - deep, y + deep]], sh, .14 * hole);
      d.frame(x, y, x + w, y + h, 3, P.line, hole);
    }
    const run = 300 * appear * (1 - span(t, 0, 12)); if (run > 1) { d.line(x, 301, x - run, 301, 2.2); d.line(x + w, 301, x + w + run, 301, 2.2); d.line(656, y, 656, y - run * .8, 2.2); d.line(656, y + h, 656, y + h + run * .8, 2.2); }
  }

  /* ---------- the grid comes alive ---------- */
  if (t >= 0 && na > 0) {
    const V = 24, lw = lerp(3, 2.2, unfold); /* V: film px per frame */
    for (const [a, b] of net.links) {
      const A = node(a), B = node(b), lx = Math.abs(net.lat[b][0] - net.lat[a][0]), ly = Math.abs(net.lat[b][1] - net.lat[a][1]), len = lx + ly || 1;
      /* an elbow while it is a grid; it straightens as the grid becomes the map */
      const E = [lerp(B[0], (A[0] + B[0]) / 2, unfold), lerp(A[1], (A[1] + B[1]) / 2, unfold)];
      const k = Math.min(.999, Math.max(.001, lx / len)), at = (p) => p <= k ? [lerp(A[0], E[0], p / k), lerp(A[1], E[1], p / k)] : [lerp(E[0], B[0], (p - k) / (1 - k)), lerp(E[1], B[1], (p - k) / (1 - k))];
      const part = (p0, p1, w, c) => { if (p1 <= p0) return; if (p0 < k && p1 > k) { d.line(...at(p0), ...at(k), w, c, na); d.line(...at(k), ...at(p1), w, c, na); } else d.line(...at(p0), ...at(p1), w, c, na); };
      const head = (t - net.tau[a] / V) * V;
      part(0, clamp(head / len), lw, P.line);
      part(clamp((head - 70) / len), clamp(head / len), 7, P.yellow);
    }
    for (const i of net.ids) {
      const k = t - net.tau[i] / V; if (k < 0 || i === net.root) continue;
      const pop = out(clamp(k / 5)) * (1 + .5 * Math.sin(Math.PI * clamp(k / 10))), size = lerp(18, 13.3, unfold) * pop, [x, y] = node(i);
      d.rect(x - size / 2, y - size / 2, size, size, mix(P.yellow, P.line, span(k, 12, 26)), na);
      if (unfold > 0) d.rect(x - size / 2 + 2.2, y - size / 2 + 2.2, size - 4.4, size - 4.4, P.paper, na * unfold); /* the home screen's cities are paper with an ink edge */
    }
  }

  /* ---------- the blue sphere of the original leaves to the right ---------- */
  if (f < 630) loneBall(d, 595);
  else if (gone < 1) {
    const x = ballX(f)[0], shade = io(span(f, 630, 640)), r = 102 * (1 - gone);
    d.above(); if (r > 2) { d.shadow(d.circle(x - 50, 340, r * .75), 70 * shade); d.ball(x, 302, r, mix(P.blue, rgb('#127DEB'), shade), shade); }
  }

  /* ---------- the red cube: it rolls, it never slides ---------- */
  d.above();
  if (f >= 596 && f < SNAP) {
    const r = f < 640 ? rolling(f, ENTRY, S, -142) : rolling(f, LAND, S, 390);
    d.cube(r.cx, 301, S, r.th, FACE.red);
  } else if (f >= SNAP && na > 0) {
    /* it seats in the square, then is the plant, the first city of the network, and goes where Essen lies */
    const [x, y] = node(net.root), sink = io(span(f, SNAP + 3, SNAP + 14)), size = lerp(S, 22, unfold), h = lerp(lerp(S, 10, sink), 2, unfold);
    d.box(x, y, size, size, 0, h, FACE.red, { shadow: 1 - unfold, a: na });
  }
}
