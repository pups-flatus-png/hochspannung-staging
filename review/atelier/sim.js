/* Everything that moves is a pure function of time, so any moment can be scrubbed to. pose(S, seq, t) gives the frame the directions draw. */
import { clamp, ss } from './land.js';
export const E_ = { out: (k) => 1 - (1 - clamp(k)) ** 3, in: (k) => clamp(k) ** 2.6, io: (k) => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; }, expo: (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * clamp(k))) };
const at = (t, a, d) => clamp((t - a) / d);
/* how far each city of a player lies from the plant, along the wires it owns */
export function reach(L, net) { const d = {}, via = {}; if (!net.cities.length) return { d, via, max: 0 }; const links = new Set(net.links), left = new Set(net.cities); let off = 0, max = 0;
  while (left.size) { const s = [...left][0], q = [[off, s, null]]; d[s] = off; while (q.length) { q.sort((a, b) => a[0] - b[0]); const [c, i] = q.shift(); if (!left.has(i) && c > d[i]) continue; left.delete(i); max = Math.max(max, c); for (const [j, e] of L.adj[i]) { if (!links.has(e)) continue; const n = c + L.E[e].len; if (d[j] === undefined || n < d[j]) { d[j] = n; q.push([n, j]); } } } off = 0; }
  for (const e of links) { const { a, b } = L.E[e], x = d[a] ?? 0, y = d[b] ?? 0; via[e] = x <= y ? { dir: 1, t0: x } : { dir: -1, t0: y }; } return { d, via, max }; }
export function buildSeq(L, S) { const n = S.next; if (!n) return null; const net = S.net[n.pid], has = new Set(net.cities), to = n.city; let steps = n.edges.map((e) => L.E[e]).map((e, i) => ({ e, i: n.edges[i] }));
  /* order the new links so they run from the network to the new city */
  const left = steps.slice(), path = []; let cur = to; while (left.length) { const k = left.findIndex((s) => s.e.a === cur || s.e.b === cur); if (k < 0) break; const s = left.splice(k, 1)[0]; const from = s.e.a === cur ? s.e.b : s.e.a; path.unshift({ i: s.i, dir: s.e.a === from ? 1 : -1, len: s.e.len }); cur = from; } left.forEach((s) => path.unshift({ i: s.i, dir: 1, len: s.e.len }));
  let t = .75; for (const p of path) { p.t = t; p.d = .34 + p.len * .20; t += p.d * .86; } const land = t + .20, hit = land + .52; return { kind: 'build', pid: n.pid, city: to, from: cur, path, land, hit, dur: hit + 2.3, marks: [['Lean in', 0], ['Line', .75], ['City', land], ['Contact', hit], ['Rest', hit + 1.1]] }; }
export function powerSeq(L, S) { const R = S.net.map((n) => reach(L, n)), max = Math.max(1, ...R.map((r) => r.max)), run = Math.min(6.2, 2.2 + max * .26), T0 = 1.7; return { kind: 'power', R, v: max / run, T0, run, dur: T0 + run + 2.6, marks: [['Dusk', 0], ['Ignition', T0 - .25], ['Current', T0 + .4], ['All supplied', T0 + run], ['Night', T0 + run + 1.4]] }; }
export function duskSeq() { return { kind: 'dusk', dur: 7, marks: [['Day', 0], ['Low sun', 2], ['Dusk', 3.8], ['Night', 5.6]] }; }
export function enterSeq(L) { return { kind: 'enter', dur: 4.2, marks: [['Empty block', 0], ['The country rises', .5], ['Network', 2.1], ['Ready', 3.6]] }; }

export function pose(L, S, seq, t, opt) { const F = { night: opt.night || 0, sun: opt.night || 0, enter: 1, time: t, shock: null, focus: null, lean: 0, next: S.next, seq, S,
    city: S.own.map((o) => ({ b: o.map((pid) => ({ pid, rise: 1, lit: opt.lit ? 1 : 0, y: 0, pulse: 0 })), glow: opt.lit && o.length ? 1 : 0 })), edge: L.E.map(() => []) };
  S.net.forEach((n, pid) => { const R = opt.lit || seq?.kind === 'power' ? (S._R ??= S.net.map((q) => reach(L, q)))[pid] : null; n.links.forEach((e) => F.edge[e].push({ pid, grow: 1, dir: R?.via[e]?.dir || 1, lit: opt.lit ? 1 : 0, head: -1 })); });
  /* only as many cities burn as the company really supplied that round */
  if (opt.lit) S.net.forEach((n, pid) => { const dark = darkSet(S, n, pid); F.city.forEach((c, i) => c.b.forEach((b) => { if (b.pid === pid && dark.has(i)) b.lit = 0; })); });
  if (!seq) return F;
  if (seq.kind === 'build') { const { pid, city, path, land, hit } = seq; F.focus = { city, k: ss(0, .6, t) * (1 - ss(hit + .9, hit + 2.1, t)) }; F.lean = E_.io(at(t, 0, .85)) * (1 - E_.io(at(t, hit + 1.05, 1.2)));
    for (const p of path) { const g = E_.io(at(t, p.t, p.d)); if (g > 0) F.edge[p.i].push({ pid, grow: g, dir: p.dir, lit: 0, head: g < 1 ? g : -1, pulse: Math.max(0, 1 - Math.abs(t - hit - .16 - (1 - path.indexOf(p) / path.length) * .3) * 4) }); }
    if (t >= land - .05) { const k = at(t, land, hit - land), after = t - hit, y = k < 1 ? 1.7 * (1 - E_.in(k)) : 0; F.city[city].b.push({ pid, rise: ss(land - .05, land + .14, t), y, lit: 0, pulse: after > 0 ? Math.exp(-after * 2.6) : 0, seat: E_.io(at(t, land - .45, .6)) }); F.city[city].fresh = E_.io(at(t, land - .5, .5)); if (after > 0) F.shock = { x: L.P[city][0], z: L.P[city][1], r: 3.4 * E_.out(after / 1.5), a: Math.exp(-after * 2.6) * (after < 2.2 ? 1 : 0) }; } }
  if (seq.kind === 'power') { F.night = Math.max(F.night, E_.io(at(t, 0, 1.6))); F.sun = F.night; const { R, v, T0, run } = seq;
    S.net.forEach((n, pid) => { const r = R[pid], dark = darkSet(S, n, pid), d = (t - T0) * v; for (const e of n.links) { const o = F.edge[e].find((x) => x.pid === pid), q = r.via[e], g = clamp((d - q.t0) / L.E[e].len); o.dir = q.dir; o.lit = g; o.head = g > 0 && g < 1 ? g : -1; } F.city.forEach((c, i) => c.b.forEach((b) => { if (b.pid !== pid || r.d[i] === undefined) return; const a = (d - r.d[i]) / v; if (a > 0 && !dark.has(i)) { b.lit = E_.out(a / .45); b.pulse = Math.exp(-a * 3) * ss(0, .06, a); c.glow = Math.max(c.glow, b.lit); } })); });
    F.crest = Math.exp(-(((t - T0 - run - .25) / .5) ** 2)); }
  if (seq.kind === 'dusk') { const k = ss(0, 1, t / 6); F.sun = k; F.night = k; }
  if (seq.kind === 'enter') { F.enter = t / 4.2; const g = ss(2.0, 3.4, t); F.edge.forEach((o) => o.forEach((x) => { x.grow *= g; })); F.city.forEach((c, i) => c.b.forEach((b) => { const k = at(t, 2.2 + (i % 7) * .09, .7); b.y = 1.2 * (1 - E_.out(k)); b.rise = ss(0, .3, k); })); }
  return F; }
/* The camera belongs to the sequence too: it leans in to the building site, sinks low before the current runs and rises with it, walks round at dusk.
   base is where the viewer stands; the move always starts and ends there. */
export function shot(L, seq, t, base, F) { const c = { ...base }; if (!seq) return c; const to = (o, k) => { for (const n in o) c[n] += (o[n] - c[n]) * k; };
  if (seq.kind === 'build') { const p = L.P[seq.city], ids = seq.path.flatMap((q) => [L.E[q.i].a, L.E[q.i].b]).concat(seq.city), xs = ids.map((i) => L.P[i][0]), zs = ids.map((i) => L.P[i][1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2, size = Math.max(3.2, Math.max(...xs) - Math.min(...xs) + 2.4, (Math.max(...zs) - Math.min(...zs) + 2.2) * 1.1);
    const k = F.lean, near = E_.io(at(t, seq.land - .3, .9)) * k; to({ tx: x, tz: z, dist: Math.min(base.dist, size * 3.1), pitch: Math.max(.42, base.pitch - .26), yaw: base.yaw + (p[0] > 0 ? -.22 : .22) }, k); to({ tx: p[0], tz: p[1], dist: Math.min(base.dist, size * 2.6) }, near * .55); }
  if (seq.kind === 'power') { const a = E_.io(at(t, 0, 1.7)), b = E_.io(at(t, seq.T0 + .3, seq.run + .8)); to({ pitch: Math.max(.40, base.pitch - .34), dist: base.dist * .86, yaw: base.yaw - .20 }, a * (1 - b)); c.yaw += .10 * Math.sin(Math.PI * b); }
  if (seq.kind === 'dusk') { const k = Math.sin(Math.PI * clamp(t / 6.6)) ** 2; to({ pitch: base.pitch - .20, yaw: base.yaw + .24, dist: base.dist * .92 }, k); }
  if (seq.kind === 'enter') { const k = 1 - E_.io(at(t, .2, 3.4)); to({ pitch: base.pitch - .38, yaw: base.yaw + .38, dist: base.dist * .90 }, k); } return c; }
function darkSet(S, n, pid) { const keep = Math.max(S.pow[pid] || 0, Math.ceil(n.cities.length * .5)), out = new Set(); n.cities.slice(keep).forEach((c) => out.add(c)); return out; }
