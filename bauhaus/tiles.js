/* GM2 tile-loop motion engine. Spec: MOTION-TILES.md.
   Every verb is a pure pose(t) over an 8000 ms loop on a 400 ms beat. Rendering writes SVG transform
   ATTRIBUTES only (Safari: no CSS transforms on SVG children). One rAF per surface; reduced = rest poses. */
export const BEAT = 400, LOOP = 8000;
export const HC = { paper: '#F2EFE7', ink: '#161616', red: '#D7301F', blue: '#24587F', yellow: '#F1BE00', smoke: '#E2DCCD', dark: '#2B2B2B' };

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;
export const svgEl = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.appendChild(e); return e; };
const bez = (x1, y1, x2, y2) => { const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (f(x1, x2, t) < x) lo = t; else hi = t; } return f(y1, y2, t); }; };
export const EASE = { mech: bez(.7, 0, .2, 1), pop: bez(.2, 1.4, .4, 1), in: bez(.4, 0, 1, 1), out: bez(.2, .8, .2, 1) };
const cl = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const mix = (a, b, k) => a + (b - a) * k;

/* moves: [beat, durationMs, ease]; states has one more entry than moves; period marks values that wrap (angles). */
export const VERBS = {
  eclipse: { label: 'Eclipse', note: 'Mask disc slides across a disc: dark, cream dome, dark, blue bowl. 600 ms MECH, holds 1000 ms.', rest: 1,
    moves: [[2, 600, 'mech'], [6, 600, 'mech'], [10, 600, 'mech'], [14, 600, 'mech']],
    states: [{ c: 0, b: 0 }, { c: 1, b: 0 }, { c: 0, b: 0 }, { c: 0, b: 1 }, { c: 0, b: 0 }],
    build(g, c) { const id = `tc${++uid}`; svgEl('circle', { cx: 50, cy: 50, r: 34 }, svgEl('clipPath', { id }, g));
      svgEl('circle', { cx: 50, cy: 50, r: 34, fill: c.fg || HC.dark }, g); const m = svgEl('g', { 'clip-path': `url(#${id})` }, g);
      return { top: svgEl('rect', { x: 16, y: 16, width: 68, height: 34, fill: HC.smoke }, m), bot: svgEl('rect', { x: 16, y: 50, width: 68, height: 34, fill: HC.blue }, m) }; },
    draw(r, p) { r.top.setAttribute('transform', `translate(0 ${-68 * (1 - p.c)})`); r.bot.setAttribute('transform', `translate(0 ${68 * (1 - p.b)})`); } },

  blink: { label: 'Blink', note: 'Vesica opens from a slit (400 ms pop), dots step twice, closes (300 ms ease-in).', rest: 1,
    moves: [[1, 400, 'pop'], [7, 400, 'mech'], [12, 400, 'mech'], [18, 300, 'in']],
    states: [{ k: 0, d: 0 }, { k: 1, d: 0 }, { k: 1, d: 1 }, { k: 1, d: 0 }, { k: 0, d: 0 }],
    build(g, c) { const eye = svgEl('path', { fill: c.fg || HC.smoke }, g); const dg = svgEl('g', {}, g);
      return { eye, dg, dots: [[HC.red, 6], [HC.yellow, 4], [HC.dark, 3.5]].map(([fill, r]) => svgEl('circle', { r, fill }, dg)) }; },
    draw(r, p) { const w = Math.max(0, 1.2 + 25 * p.k);
      r.eye.setAttribute('d', `M50 12Q${50 + 2 * w} 50 50 88Q${50 - 2 * w} 50 50 12Z`); r.dg.setAttribute('opacity', cl(p.k * 2 - 1));
      const A = [[50, 38], [46, 56], [55, 66]], B = [[52, 62], [55, 42], [45, 50]];
      r.dots.forEach((d, i) => { d.setAttribute('cx', mix(A[i][0], B[i][0], p.d)); d.setAttribute('cy', mix(A[i][1], B[i][1], p.d)); }); } },

  turn: { label: 'Turn', note: 'Half-disc turns 180° inside two ring arcs; the arcs counter-turn 90°, 120 ms later. 700 ms MECH.', rest: 0,
    moves: [[4, 700, 'mech'], [13, 700, 'mech']], lag: { r: 120 }, period: { a: 360, r: 180 },
    states: [{ a: 0, r: 0 }, { a: 180, r: -90 }, { a: 360, r: -180 }],
    build(g, c) { const ring = svgEl('g', {}, g); const st = { fill: 'none', stroke: c.line || HC.ink, 'stroke-width': 3.5 };
      svgEl('path', { d: 'M50 12A38 38 0 0 1 88 50', ...st }, ring); svgEl('path', { d: 'M50 88A38 38 0 0 1 12 50', ...st }, ring);
      return { ring, half: svgEl('path', { d: 'M22 50A28 28 0 0 0 78 50Z', fill: c.fg || HC.red }, g) }; },
    draw(r, p) { r.half.setAttribute('transform', `rotate(${p.a} 50 50)`); r.ring.setAttribute('transform', `rotate(${p.r} 50 50)`); } },

  snap: { label: 'Snap', note: 'Square steps 45° (inner square −90°). 400 ms MECH, long holds.', rest: 0,
    moves: [[3, 400, 'mech'], [11, 400, 'mech']], period: { a: 90 },
    states: [{ a: 0 }, { a: 45 }, { a: 90 }],
    build(g, c) { return { o: svgEl('rect', { x: 22, y: 22, width: 56, height: 56, fill: c.fg || HC.yellow }, g), i: svgEl('rect', { x: 38, y: 38, width: 24, height: 24, fill: c.fg2 || HC.red }, g) }; },
    draw(r, p) { r.o.setAttribute('transform', `rotate(${p.a} 50 50)`); r.i.setAttribute('transform', `rotate(${-2 * p.a} 50 50)`); } },

  sweep: { label: 'Sweep', note: 'Half-disc swings over the bottom edge into the tile below and back. 900 ms MECH. Reserves both tiles.', rest: 0, over: true, covers: 'below',
    moves: [[5, 900, 'mech'], [15, 900, 'mech']],
    states: [{ a: 0 }, { a: 180 }, { a: 0 }],
    build(g, c) { return { h: svgEl('path', { d: 'M0 100A50 50 0 0 1 100 100Z', fill: c.fg || HC.smoke }, g) }; },
    draw(r, p) { r.h.setAttribute('transform', `rotate(${p.a} 50 100)`); } },

  hop: { label: 'Hop', note: 'Dot jumps between four anchors on a 12-unit arc. 400 ms MECH.', rest: 0,
    moves: [[2, 400, 'mech'], [7, 400, 'mech'], [11, 400, 'mech'], [15, 400, 'mech']],
    states: [{ x: 30, y: 70 }, { x: 70, y: 70 }, { x: 70, y: 30 }, { x: 30, y: 30 }, { x: 30, y: 70 }],
    build(g, c) { return { d: svgEl('circle', { r: 11, fill: c.fg || HC.blue }, g) }; },
    draw(r, p, u) { r.d.setAttribute('cx', p.x); r.d.setAttribute('cy', p.y - 12 * Math.sin(Math.PI * u)); } },

  swap: { label: 'Swap', note: 'Triangle pair collapses to a line and returns with colours traded. 400 ms MECH.', rest: 0,
    moves: [[4, 400, 'mech'], [12, 400, 'mech']], period: { f: 2 },
    states: [{ f: 0 }, { f: 1 }, { f: 2 }],
    build(g, c) { const t = svgEl('g', {}, g); const A = c.fg || HC.red, B = c.fg2 || HC.smoke;
      return { t, A, B, l: svgEl('path', { d: 'M0 0L50 50L0 100Z' }, t), r: svgEl('path', { d: 'M100 0L50 50L100 100Z' }, t) }; },
    draw(r, p) { const s = Math.abs(Math.cos(Math.PI * p.f)), flip = Math.round(p.f) % 2 === 1;
      r.t.setAttribute('transform', `translate(50 0) scale(${Math.max(s, .001)} 1) translate(-50 0)`);
      r.l.setAttribute('fill', flip ? r.B : r.A); r.r.setAttribute('fill', flip ? r.A : r.B); } },

  rise: { label: 'Rise', note: 'Four strips fill bottom to top, 120 ms each, 50 ms stagger. Same verb as city power-up.', rest: 1,
    moves: [[2, 120, 'mech'], [16, 120, 'mech']], lag: { s1: 50, s2: 100, s3: 150 },
    states: [{ s0: 0, s1: 0, s2: 0, s3: 0 }, { s0: 1, s1: 1, s2: 1, s3: 1 }, { s0: 0, s1: 0, s2: 0, s3: 0 }],
    build(g, c) { return { s: [0, 1, 2, 3].map(i => { svgEl('rect', { x: 14 + i * 19, y: 14, width: 15, height: 72, fill: c.fg || HC.yellow, opacity: .22 }, g);
      return svgEl('rect', { x: 14 + i * 19, width: 15, fill: c.fg || HC.yellow }, g); }) }; },
    draw(r, p) { r.s.forEach((e, i) => { const h = 72 * cl(p['s' + i]); e.setAttribute('y', 86 - h); e.setAttribute('height', h); }); } },
};

export function pose(v, t) {
  t = ((t % LOOP) + LOOP) % LOOP;
  const p = { ...v.states[0] }; let u = 0;
  v.moves.forEach(([beat, dur, e], i) => {
    const a = v.states[i], b = v.states[i + 1], s0 = beat * BEAT;
    for (const k in b) { const s = s0 + (v.lag?.[k] || 0); if (t >= s) p[k] = mix(a[k], b[k], EASE[e](Math.min(1, (t - s) / dur))); }
    if (t >= s0 && t < s0 + dur) u = (t - s0) / dur;
  });
  return { p, u };
}
const maxLag = (v) => Math.max(0, ...Object.values(v.lag || {}));
export const busyWindows = (v) => v.moves.map(([beat, dur]) => [beat * BEAT, beat * BEAT + dur + maxLag(v)]);

/* seamless loop: last state equals the first (modulo the wrap period) and every move ends inside the loop */
export function checkSeam(v) {
  const a = v.states[0], z = v.states[v.states.length - 1];
  const same = Object.keys(a).every(k => { const P = v.period?.[k]; const d = z[k] - a[k]; return P ? Math.abs(((d % P) + P) % P) < 1e-9 : Math.abs(d) < 1e-9; });
  return same && busyWindows(v).every(([, e]) => e <= LOOP);
}

const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SLOT = 100, NS_ = LOOP / SLOT;
const slotsOf = (v, phase) => { const m = new Uint8Array(NS_); for (const [s, e] of busyWindows(v)) for (let t = s; t < e; t += SLOT) m[Math.floor(((t + phase) % LOOP) / SLOT)] = 1; return m; };
const pad = (m, gap) => { const o = new Uint8Array(NS_); const r = gap / SLOT; m.forEach((x, i) => { if (x) for (let d = -r; d <= r; d++) o[(i + d + NS_) % NS_] = 1; }); return o; };

/* Phase offsets (whole beats) so that ≤ ⌈n/3⌉ tiles move at once and edge neighbours never move at the same time
   (busy windows padded by `gap`). A sweep counts twice and also reserves the tile it covers.
   Min-conflicts search: start random, then keep moving a conflicted tile to its best offset. */
export function schedule(cells, cols, seed = 7, gap = 0, o = {}) {
  const n = cells.length, cap = Math.ceil(n / 3), r = rng(seed), K = LOOP / BEAT;
  const v = cells.map(c => VERBS[c?.verb]), w = v.map(x => x?.covers ? 2 : 1), live = [...cells.keys()].filter(i => v[i]);
  const nb = (i) => [i - cols, i + cols, i % cols ? i - 1 : -1, (i + 1) % cols ? i + 1 : -1].filter(j => j >= 0 && j < n);
  const area = (i) => v[i]?.covers === 'below' && i + cols < n ? [i, i + cols] : [i];   /* tiles this one paints */
  const pairs = []; live.forEach(i => live.forEach(j => { if (i < j && area(i).some(a => area(j).some(b => a === b || nb(a).includes(b)))) pairs.push([i, j]); }));
  const M = live.map(() => null), P = live.map(() => null), idx = new Map(live.map((i, k) => [i, k]));
  const setK = (i, k) => { const m = slotsOf(v[i], k * BEAT); M[idx.get(i)] = m; P[idx.get(i)] = pad(m, gap); phases[i] = k; };
  const phases = cells.map(() => 0); live.forEach(i => setK(i, Math.floor(r() * K)));
  const cost = () => { const occ = new Uint8Array(NS_); live.forEach(i => M[idx.get(i)].forEach((x, s) => { if (x) occ[s] += w[i]; }));
    let over = 0; occ.forEach(o => { if (o > cap) over += o - cap; }); const bad = new Set(); let clash = 0;
    for (const [i, j] of pairs) { const a = P[idx.get(i)], b = M[idx.get(j)]; let c = 0; b.forEach((x, s) => { if (x && a[s]) c++; }); if (c) { clash += c; bad.add(i); bad.add(j); } }
    if (over) live.forEach(i => M[idx.get(i)].forEach((x, s) => { if (x && occ[s] > cap) bad.add(i); }));
    return { total: over + clash, over, clash, bad: [...bad], occ }; };
  let cur = cost();
  for (let it = 0; it < (o.iters ?? 100) && cur.total; it++) {
    const i = cur.bad[Math.floor(r() * cur.bad.length)], keep = phases[i]; let best = keep, bestC = cur;
    for (const k of shuffle([...Array(K).keys()], r)) { if (k === keep) continue; setK(i, k); const c = cost(); if (c.total <= bestC.total) { best = k; bestC = c; } }
    if (best === keep && r() < .3) best = Math.floor(r() * K), setK(i, best), bestC = cost(); else setK(i, best);
    cur = bestC;
  }
  const moving = cur.occ.reduce((a, x) => a + x, 0);
  return { phases, cap, peak: Math.max(...cur.occ), clashSlots: cur.clash, clashShare: moving ? cur.clash / moving : 0, overCap: cur.over, occ: cur.occ };
}

/* A tile grid on an SVG. cells: [{ verb?, bg, fg?, fg2?, line? }], row-major. */
export function mountGrid(svg, cells, cols, o = {}) {
  const sch = schedule(cells, cols, o.seed, o.gap);  // ~50 ms for 16 tiles
  const S = 100, rows = Math.ceil(cells.length / cols);
  svg.setAttribute('viewBox', `0 0 ${cols * S} ${rows * S}`);
  const base = svgEl('g', {}, svg), over = svgEl('g', {}, svg);
  const tiles = cells.map((c, i) => {
    const x = (i % cols) * S, y = Math.floor(i / cols) * S, v = VERBS[c.verb];
    const wrap = svgEl('g', {}, base); svgEl('rect', { x: 0, y: 0, width: S, height: S, fill: c.bg }, wrap);
    const vg = svgEl('g', {}, v?.over ? over : wrap);
    return { x, y, v, wrap, vg, refs: v?.build(vg, c), phase: sch.phases[i] * BEAT };
  });
  const place = (tl, k = 1) => { const tf = k === 1 ? `translate(${tl.x} ${tl.y})` : `translate(${tl.x + 50 * (1 - k)} ${tl.y + 50 * (1 - k)}) scale(${k})`; tl.wrap.setAttribute('transform', tf); if (tl.v?.over) tl.vg.setAttribute('transform', tf); };
  const draw = (T) => tiles.forEach(tl => { if (!tl.v) return; const { p, u } = pose(tl.v, T - tl.phase); tl.v.draw(tl.refs, p, u); });
  const rest = () => tiles.forEach(tl => { place(tl); if (tl.v) tl.v.draw(tl.refs, tl.v.states[tl.v.rest], 0); });
  const moving = (T) => tiles.reduce((a, tl) => { if (!tl.v) return a; const t = ((T - tl.phase) % LOOP + LOOP) % LOOP; return a + (busyWindows(tl.v).some(([s, e]) => t >= s && t < e) ? (tl.v.covers ? 2 : 1) : 0); }, 0);
  /* entrance: diagonal build-in, 50 ms stagger, 300 ms each; loops start one beat after the last tile lands */
  const ENTER = 300, diag = (tl) => tl.x / S + tl.y / S, enterEnd = Math.max(...tiles.map(diag)) * 50 + ENTER;
  const frame = (el) => { if (el < enterEnd) { tiles.forEach(tl => place(tl, cl(EASE.out(cl((el - diag(tl) * 50) / ENTER))))); draw(0); return 0; }
    tiles.forEach(tl => place(tl)); const T = Math.max(0, el - enterEnd - BEAT); draw(T); return T; };
  rest();
  return { tiles, schedule: sch, frame, rest, moving, enterEnd };
}

/* Screen transition: tiles sweep closed (left to right), the content swaps, then they sweep open. ≤ 600 ms each way. */
export function mountWipe(svg, cols, rows, colors) {
  const S = 100, cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push({ x: x * S, y: y * S, d: x + y, r: svgEl('rect', { width: S + .5, height: S + .5, fill: colors[(x + 2 * y) % colors.length] }, svg) });
  const DUR = 300, ST = Math.min(40, 300 / Math.max(1, cols + rows - 2)), half = (cols + rows - 2) * ST + DUR;
  const set = (el, closing) => cells.forEach(c => { const k = EASE.mech(cl((el - c.d * ST) / DUR));
    c.r.setAttribute('visibility', (closing ? k <= 0 : k >= 1) ? 'hidden' : 'visible');  /* no hairline slivers at zero width */
    c.r.setAttribute('transform', closing ? `translate(${c.x} ${c.y}) scale(${Math.max(k, .001)} 1)` : `translate(${c.x + S} ${c.y}) scale(${-Math.max(1 - k, .001)} 1)`); });
  set(0, true);
  return { half, set };
}
