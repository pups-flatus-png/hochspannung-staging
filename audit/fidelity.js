/* Visual fidelity scene (Audit Mode): one deterministic picture on the production board (board15.js + gl15.js, nothing mocked),
   measured from its own pixels. Same map + scene + camera + light => same picture; only the variable under test changes.
   ?scene=lines|pieces|board|anim &map=de &co=atom &net=A|B|C &light=day|power &chroma=A|B|C &round=4 &grain=0
     lines  one company's network (hub + 3 links + 1 extension), captured unpowered then powered: core, halo, clipping, aliasing
     pieces all six companies, one city each, unlit then lit: ceramic colour and light per company
     board  the whole map, nothing built: outline, labels, costs, camera framing
     anim   the lines network powered with motion on, frames at fixed times after the current starts
   Any LOOK value of the renderer can be overridden to isolate one variable: &L.halo=1,1,1 &L.bloom=.2 &L.expo=1 (applied after the light is set).
   window.__fid: { spec, done (Promise of the result JSON), png: {off, on, frames}, diff(refUrl, which) }. Pixels are read from the
   drawing buffer (preserveDrawingBuffer), i.e. after tone mapping, bloom and grading: exactly what the player sees. */
import { createBoard } from '../bauhaus/r15/board15.js';
import { attachCamera } from '../studio/world.js';
import { D } from '../studio/director.js';
import { DE, MAP_ID } from '../bauhaus/r15/mapdata.js';
import { CO_BH } from '../bauhaus/r15/tokens.js';

const q = new URLSearchParams(location.search), arg = (k, d) => q.get(k) ?? d, COS = Object.keys(CO_BH);
const spec = { scene: arg('scene', 'lines'), map: DE.id || MAP_ID, co: arg('co', 'atom'), net: arg('net', 'C'), light: arg('light', 'power'), chroma: arg('chroma', 'A'), round: +arg('round', 4), grain: +arg('grain', 0) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const Y = (d, i) => .2126 * LIN[d[i]] + .7152 * LIN[d[i + 1]] + .0722 * LIN[d[i + 2]];
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hsv = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; let h = 0; if (c > 1e-6) h = M === r ? ((g - b) / c) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4; return { hue: Math.round(((h * 60) + 360) % 360), sat: +(M ? c / M : 0).toFixed(3) }; };
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const r3 = (x) => Math.round(x * 1000) / 1000;

if (q.get('dpr')) Object.defineProperty(window, 'devicePixelRatio', { get: () => +q.get('dpr') }); /* &dpr=1: the same buffer size on every display (references are 1x) */
const out = { spec, build: self.GM2_BUILD, ok: false };
window.__fid = { spec, png: {} };
window.__fid.done = run().catch((e) => ({ ...out, ok: false, error: String(e?.stack || e).slice(0, 400) })).then((r) => { document.documentElement.dataset.fid = r.ok ? 'done' : 'error'; return (window.__fid.result = r); });

async function run() {
  if (DE.id && q.get('map') && DE.id !== q.get('map')) throw new Error('unknown map ' + q.get('map') + ' (loaded ' + DE.id + ')');
  D.reduced = spec.scene !== 'anim'; /* instant states; the animation scene keeps the production motion */
  const cv = document.getElementById('cv'), all = Object.keys(DE.regions);
  /* fixed geometry: the best-connected city in play and its first three neighbours by id, plus one step beyond the first */
  const adj = {}; for (const [a, b] of DE.edges) { (adj[a] ??= []).push(b); (adj[b] ??= []).push(a); }
  const hub = Object.keys(adj).sort((x, y) => adj[y].length - adj[x].length || (x < y ? -1 : 1))[0], nb = adj[hub].slice().sort().slice(0, 3);
  const ext = adj[nb[0]].slice().sort().find((c) => c !== hub && !nb.includes(c)), links = [[hub, nb[0]], [hub, nb[1]], [hub, nb[2]], ...(ext ? [[nb[0], ext]] : [])], net = [hub, ...nb, ...(ext ? [ext] : [])];
  const pieces = spec.scene === 'pieces', six = [hub, ...adj[hub].slice().sort()].slice(0, 6);
  const players = pieces ? COS.map((co) => ({ co, name: CO_BH[co].name })) : [{ co: spec.co, name: CO_BH[spec.co]?.name }];
  if (!pieces && !CO_BH[spec.co]) throw new Error('unknown company ' + spec.co + ' (' + COS.join(', ') + ')');
  const owners = spec.scene === 'board' ? {} : pieces ? Object.fromEntries(six.map((id, i) => [id, [i]])) : Object.fromEntries(net.map((id) => [id, [0]]));
  const W = createBoard(cv, { round: spec.round, step: 1, regions: all, players }, { owners, me: 0, preserve: true, net: () => spec.net, chroma: () => spec.chroma });
  const R = W.R; R.look.grain = spec.grain; window.__fid.W = W;
  const cam = attachCamera(R, cv, { lim: W.lim }), asp = innerWidth / innerHeight;
  cam.set(spec.scene === 'board' ? W.frameAll(asp) : W.frameIds(pieces ? six : net, asp), true); R.resize();
  if (!pieces && spec.scene !== 'board') for (const [a, b] of links) await W.build(spec.co, a, b, false);
  if (spec.light === 'power') await W.mono(true);
  spec.look = {}; for (const [k, v] of q) if (k.startsWith('L.')) { const a = v.split(',').map(Number); R.look[k.slice(2)] = spec.look[k.slice(2)] = a.length > 1 ? a : a[0]; }
  const settle = async () => { for (let i = 0; i < 200 && R.animating > 0; i++) await sleep(50); await sleep(spec.scene === 'anim' ? 50 : 700); R.invalidate(); await raf(); };
  await document.fonts?.ready; await settle(); await sleep(500); R.invalidate(); await raf();
  const k = cv.width / cv.clientWidth, dev = (p) => [p.x * k, p.y * k];
  const grab = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); return { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data, url: () => c.toDataURL('image/png') }; };
  const gl = R.gl, dbg = gl?.getExtension?.('WEBGL_debug_renderer_info'), L = R.look;
  out.diagnostics = { canvas: [cv.width, cv.height], css: [cv.clientWidth, cv.clientHeight], dpr: devicePixelRatio, quality: R.quality?.(), gpu: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null, ua: navigator.userAgent,
    look: Object.fromEntries(['expo', 'bloom', 'bloomTh', 'glowBloom', 'halo', 'elec', 'emit', 'key', 'sky', 'amb', 'board', 'vig', 'grain', 'lift', 'gain', 'pcol'].map((n) => [n, Array.isArray(L[n]) ? L[n].map(r3) : typeof L[n] === 'number' ? r3(L[n]) : L[n] ?? null])) };
  out.geometry = { hub, links, net, six: pieces ? six : undefined };
  const roiOf = (ids, m = 60) => { const ps = ids.map((id) => dev(W.projectBase(id))); return [Math.max(0, Math.min(...ps.map((p) => p[0])) - m), Math.max(0, Math.min(...ps.map((p) => p[1])) - m), Math.min(cv.width, Math.max(...ps.map((p) => p[0])) + m), Math.min(cv.height, Math.max(...ps.map((p) => p[1])) + m)].map(Math.round); };
  const off = grab(); window.__fid.png.off = off.url();
  out.frame = { off: frameStats(off) };

  if (spec.scene === 'board') { /* framing: every city in play on screen with a margin; labels on screen */
    const ids = W.geom().inPlay, ps = ids.map((id) => dev(W.project(id))), inside = ps.filter(([x, y]) => x >= 0 && y >= 0 && x <= cv.width && y <= cv.height);
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]), lab = W.regionLabels.filter((r) => r.on).map((r) => dev(W.projectRegion(r)));
    out.framing = { cities: ids.length, onScreen: inside.length, marginPx: Math.round(Math.min(...xs, ...ys, cv.width - Math.max(...xs), cv.height - Math.max(...ys))), usedW: r3((Math.max(...xs) - Math.min(...xs)) / cv.width), usedH: r3((Math.max(...ys) - Math.min(...ys)) / cv.height),
      labels: lab.length, labelsOnScreen: lab.filter(([x, y]) => x >= 0 && y >= 0 && x <= cv.width && y <= cv.height).length };
    out.roi = [0, 0, cv.width, cv.height]; out.clip = clipStats(off, out.roi); return finish(); }

  if (pieces) { /* matte ceramic per company, then each company's city lit by its own current */
    const roofs = W.roofs(); for (const [i, co] of COS.entries()) await W.glowAll([six[i]], co); await settle();
    const on = grab(); window.__fid.png.on = on.url(); out.frame.on = frameStats(on); out.roi = roiOf(six, 90); out.clip = { off: clipStats(off, out.roi), on: clipStats(on, out.roi) };
    out.companies = COS.map((co) => { const rf = roofs.find((r) => r.co === co); if (!rf) return { co, missing: true }; const [x, y] = dev(rf), body = mean(off, x, y + 6 * k, 3), lit = energy(on, off, x, y, 22 * k);
      return { co, target: CO_BH[co].col, pieceOff: { rgb: body.rgb, Y: r3(body.Y), ...hsv(body.rgb) }, targetHsv: hsv(hexRGB(CO_BH[co].col)), hueErr: hueGap(hsv(body.rgb).hue, hsv(hexRGB(CO_BH[co].col)).hue), lit }; });
    return finish(); }

  const ids = net, co = spec.co, roi = roiOf(net); out.roi = roi;
  if (spec.scene === 'anim') { /* frames at fixed times after the current starts: energy in the network, clipping, and the pictures */
    const T = [0, 120, 300, 600, 1000, 1600, 2600, 4000], t0 = performance.now(), frames = [], urls = [];
    W.flow(ids, co, { [hub]: 0 });
    for (const t of T) { while (performance.now() - t0 < t) await new Promise((r) => requestAnimationFrame(r)); const g = grab(); frames.push({ t, at: Math.round(performance.now() - t0), energy: r3(roiEnergy(g, off, roi)), clip: clipStats(g, roi) }); urls.push(g.url()); }
    window.__fid.png.frames = urls; out.frames = frames;
    const e = frames.map((f) => f.energy), peak = Math.max(...e); out.anim = { peakEnergy: peak, endEnergy: e.at(-1), drops: e.slice(1).filter((v, i) => v < e[i] * .7 && e[i] > peak * .2).length, maxClip: Math.max(...frames.map((f) => f.clip.clipped)) };
    return finish(); }

  /* lines: unpowered (ownership only), then powered with the production instant path */
  out.unpowered = links.map(([a, b]) => lineProbe(off, null, dev(W.projectBase(a)), dev(W.projectBase(b))));
  await W.glowAll(ids, co); await settle();
  const on = grab(); window.__fid.png.on = on.url(); out.frame.on = frameStats(on);
  await sleep(400); R.invalidate(); await raf(); const on2 = grab(); out.temporal = { meanAbs: r3(diffStats(on.d, on2.d).meanAbs), note: 'same static frame grabbed twice 400 ms apart: film grain (grain=' + spec.grain + ') or any shimmer/flicker shows here' };
  out.clip = { off: clipStats(off, roi), on: clipStats(on, roi) };
  out.lines = links.map(([a, b]) => lineProbe(on, off, dev(W.projectBase(a)), dev(W.projectBase(b))));
  const pick = (f) => out.lines.map(f).filter((v) => v != null), avg = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
  const glow = [0, 1, 2].map((c) => avg(pick((l) => l.haloRGB?.[c]))), tgt = hexRGB(CO_BH[co].col).map((v) => LIN[v]);
  out.summary = { co, target: CO_BH[co].col, targetHue: hsv(tgt).hue, coreY: r3(avg(pick((l) => l.coreY))), coreRGB: [0, 1, 2].map((c) => Math.round(avg(pick((l) => l.coreRGB?.[c])))), haloEnergy: r3(avg(pick((l) => l.energy))), haloWidthPx: Math.round(avg(pick((l) => l.widthPx))),
    glowHue: hsv(glow).hue, glowSat: hsv(glow).sat, glowHueErr: hueGap(hsv(glow).hue, hsv(tgt).hue), wobblePx: spec.net === 'A' ? r3(avg(pick((l) => l.wobble))) : null /* overhead spans: two wires and pylons make the centre ambiguous */, roiEnergy: r3(roiEnergy(on, off, roi)), clippedOn: out.clip.on.clipped, whiteOn: out.clip.on.white,
    unpoweredContrast: r3(avg(out.unpowered.map((l) => l.contrast).filter((v) => v != null))) };
  out.summary.coreHue = hsv(out.summary.coreRGB).hue; out.summary.coreSat = hsv(out.summary.coreRGB).sat;
  out.summary.seenHueErrMax = Math.max(0, ...out.lines.filter((l) => l.seenHue != null).map((l) => hueGap(l.seenHue, out.summary.targetHue))); /* worst link: the halo as seen over its own region */
  return finish();

  function finish() { out.ok = true; return out; }
}

/* ---- pixel measures (linear-light luminance Y 0..1 unless noted; rgb in 0..255 sRGB) ---- */
function frameStats(g) { const ys = []; for (let i = 0; i < g.d.length; i += 4 * 7) ys.push(Y(g.d, i)); ys.sort((a, b) => a - b); const q = (p) => r3(ys[Math.floor(p * (ys.length - 1))]);
  return { meanY: r3(ys.reduce((s, v) => s + v, 0) / ys.length), p01: q(.01), p50: q(.5), p99: q(.99) }; }
function clipStats(g, [x0, y0, x1, y1]) { let n = 0, c = 0, w = 0; for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const i = (y * g.w + x) * 4, d = g.d; n++; if (Math.max(d[i], d[i + 1], d[i + 2]) >= 252) c++; if (d[i] >= 250 && d[i + 1] >= 250 && d[i + 2] >= 250) w++; }
  return { clipped: r3(c / Math.max(1, n)), white: r3(w / Math.max(1, n)) }; }
function mean(g, x, y, r) { const s = [0, 0, 0]; let n = 0, yy = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = Math.round(x + i), Yc = Math.round(y + j); if (X < 0 || Yc < 0 || X >= g.w || Yc >= g.h) continue; const o = (Yc * g.w + X) * 4; s[0] += g.d[o]; s[1] += g.d[o + 1]; s[2] += g.d[o + 2]; yy += Y(g.d, o); n++; }
  return { rgb: s.map((v) => Math.round(v / Math.max(1, n))), Y: yy / Math.max(1, n) }; }
function energy(on, off, x, y, r) { let e = 0; for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const X = Math.round(x + i), Yc = Math.round(y + j); if (X < 0 || Yc < 0 || X >= on.w || Yc >= on.h) continue; const o = (Yc * on.w + X) * 4; e += Math.max(0, Y(on.d, o) - Y(off.d, o)); } return r3(e); }
function roiEnergy(on, off, [x0, y0, x1, y1]) { let e = 0; for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const o = (y * on.w + x) * 4; e += Math.max(0, Y(on.d, o) - Y(off.d, o)); } return e; }
function diffStats(a, b) { let s = 0, over = 0, mx = 0, n = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); s += d; n++; if (d > 24) over++; if (d > mx) mx = d; } return { meanAbs: s / n, pctOver24: over / n, maxDiff: mx }; }
/* one link: profiles across it at 9 points (30-70 % of its length, clear of both cities). Powered: the light added over the unpowered frame
   (peak, width, energy, colour of the spill 3-24 px out), the core's own colour, and how much the core centre wobbles around a straight
   line (stair-stepping). Unpowered: how far the owned line stands off the stone beside it. */
function lineProbe(on, off, A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy); if (len < 30) return { short: true, lengthPx: Math.round(len) };
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, at = (g, x, y) => { const X = Math.round(x), Yc = Math.round(y); return X < 0 || Yc < 0 || X >= g.w || Yc >= g.h ? -1 : (Yc * g.w + X) * 4; };
  if (!off) { /* unpowered: darkest/most distinct point near the axis vs the board 14 px out */ const cs = []; for (let t = .3; t <= .701; t += .05) { const px = A[0] + dx * t, py = A[1] + dy * t; let best = null; for (let s = -6; s <= 6; s++) { const o = at(on, px + nx * s, py + ny * s); if (o < 0) continue; const v = Y(on.d, o); if (best == null || Math.abs(v - .5) > Math.abs(best - .5)) best = v; }
      const o1 = at(on, px + nx * 14, py + ny * 14), o2 = at(on, px - nx * 14, py - ny * 14); if (best != null && o1 >= 0 && o2 >= 0) { const bg = (Y(on.d, o1) + Y(on.d, o2)) / 2; cs.push((Math.max(best, bg) + .05) / (Math.min(best, bg) + .05)); } }
    return { lengthPx: Math.round(len), contrast: cs.length ? r3(cs.reduce((a, b) => a + b, 0) / cs.length) : null }; }
  /* the lit wire may hang above its ground line (overhead spans, NET B/C): find it as the strongest added light within 30 px of the axis */
  const cores = [], halo = [0, 0, 0], seen = [0, 0, 0], path = []; let peakSum = 0, widthSum = 0, eSum = 0, n = 0, ns = 0, bgSum = 0;
  const across = (px, py) => { const D = []; for (let s = -44; s <= 44; s++) { const o = at(on, px + nx * s, py + ny * s); D.push(o < 0 ? 0 : Y(on.d, o) - Y(off.d, o)); } let s0 = 0; for (let s = -30; s <= 30; s++) if (D[s + 44] > D[s0 + 44]) s0 = s; return [D, s0]; };
  for (let t = .3; t <= .701; t += .05) { const px = A[0] + dx * t, py = A[1] + dy * t, [D, s0] = across(px, py), pk = D[s0 + 44]; if (pk <= 0) continue; n++; peakSum += pk;
    let w = 0; for (let s = s0; s <= 44 && D[s + 44] > pk * .1; s++) w++; for (let s = s0 - 1; s >= -44 && D[s + 44] > pk * .1; s--) w++; widthSum += w;
    for (let s = s0 - 14; s <= s0 + 14; s++) eSum += Math.max(0, D[s + 44] ?? 0);
    { const b1 = at(off, px + nx * (s0 + 20), py + ny * (s0 + 20)), b2 = at(off, px + nx * (s0 - 20), py + ny * (s0 - 20)); bgSum += ((b1 < 0 ? 0 : Y(off.d, b1)) + (b2 < 0 ? 0 : Y(off.d, b2))) / 2; } /* the board beside the wire, unlit */
    const oc = at(on, px + nx * s0, py + ny * s0); cores.push([on.d[oc], on.d[oc + 1], on.d[oc + 2], Y(on.d, oc)]);
    for (let s = s0 - 14; s <= s0 + 14; s++) { const d = Math.abs(s - s0), o = at(on, px + nx * s, py + ny * s); if (d < 2 || o < 0) continue;
      for (let c = 0; c < 3; c++) halo[c] += Math.max(0, LIN[on.d[o + c]] - LIN[off.d[o + c]]); /* the light the shader added */
      if (d <= 8 && (D[s + 44] ?? 0) > pk * .3) { for (let c = 0; c < 3; c++) seen[c] += on.d[o + c]; ns++; } } } /* the colour the eye gets there: halo over that board */
  for (let t = .3; t <= .701; t += 1 / 80) { const px = A[0] + dx * t, py = A[1] + dy * t, [D, s0] = across(px, py); let w = 0, m = 0; for (let s = s0 - 5; s <= s0 + 5; s++) { const v = Math.max(0, D[s + 44] ?? 0) ** 2; w += v; m += v * s; } if (w > 0) path.push(m / w); }
  /* stair-stepping: jitter of the wire's centre from sample to sample (second difference, so a cable's sag does not count) */
  const j = path.slice(1, -1).map((v, i) => v - (path[i] + path[i + 2]) / 2), wob = Math.sqrt(j.reduce((a, v) => a + v * v, 0) / Math.max(1, j.length));
  if (!n) return { lengthPx: Math.round(len), unlit: true };
  const cAvg = [0, 1, 2, 3].map((c) => cores.reduce((a, v) => a + v[c], 0) / cores.length), seenRGB = seen.map((v) => Math.round(v / Math.max(1, ns)));
  return { lengthPx: Math.round(len), peak: r3(peakSum / n), widthPx: Math.round(widthSum / n), energy: r3(eSum / n), coreRGB: cAvg.slice(0, 3).map(Math.round), coreY: r3(cAvg[3]), haloRGB: halo.map((v) => r3(v / n)), seenRGB, seenHue: hsv(seenRGB).hue, bgY: r3(bgSum / Math.max(1, n)), wobble: r3(wob) }; }

/* compare this scene's picture with an approved reference PNG: {meanAbs (0-255), pctOver24, maxDiff, size} */
window.__fid.diff = async (refUrl, which = 'on') => { await window.__fid.done; const cur = window.__fid.png[which] || window.__fid.png.off; const load = (u) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('cannot load ' + u)); im.src = u; });
  const [a, b] = await Promise.all([load(cur), load(refUrl)]); if (a.width !== b.width || a.height !== b.height) return { sizeMismatch: true, current: [a.width, a.height], reference: [b.width, b.height] };
  const px = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
  const s = diffStats(px(a), px(b)); return { meanAbs: r3(s.meanAbs), pctOver24: r3(s.pctOver24), maxDiff: s.maxDiff, size: [a.width, a.height] }; };
