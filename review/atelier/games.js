/* A recorded game (games.json) cut at any point: at = 0 (empty board) to 1 (the last build). next = the city built after that point. */
export function stateAt(G, map, at) {
  const steps = stepsOf(G), n = Math.round(at * steps.length), net = G.pow[0].map(() => ({ cities: [], links: [] })), own = map.cities.map(() => []), last = steps[n - 1];
  for (const s of steps.slice(0, n)) { net[s.pid].cities.push(s.city); s.edges.forEach((e) => net[s.pid].links.includes(e) || net[s.pid].links.push(e)); own[s.city].push(s.pid); }
  const round = last?.round || 1, deep = Math.max(0, ...own.map((o) => o.length)), pow = net.map((x, i) => Math.min(x.cities.length, (G.pow[round - 1] || [])[i] || 0));
  return { net, own, round, step: Math.max(1, Math.min(3, deep)), pow, next: steps.slice(n).find((s) => s.edges.length) || null, n, of: steps.length }; }
/* one step per city: the links bought with it are the ones that touch it, or follow on from those */
export function stepsOf(G) { return (G._s ??= G.ev.flatMap(([round, pid, cities, links]) => { let rest = links.slice(); const E = G._e;
  return cities.map((city, k) => { let edges; if (k === cities.length - 1) edges = rest; else { edges = rest.filter((e) => E[e][0] === city || E[e][1] === city).slice(0, 1); } rest = rest.filter((e) => !edges.includes(e)); return { round, pid, city, edges }; }); })); }
export const prepare = (G, map) => { const ci = Object.fromEntries(map.cities.map((c, i) => [c.id, i])); G._e = map.edges.map(([a, b]) => [ci[a], ci[b]]); return G; };
