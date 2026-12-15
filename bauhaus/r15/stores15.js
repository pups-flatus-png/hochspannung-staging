/* Which plant holds which unit of fuel. The engine keeps one fuel pool per company; the screen shows it plant by plant.
   This is the only place that splits the pool, so the shop, the mat and the power phase always agree and no unit is lost.
   'w' is the warehouse (promo card): three spaces for any fuel. */
export const RS = ['coal', 'oil', 'garbage', 'uranium'];
const zero = () => ({ coal: 0, oil: 0, garbage: 0, uranium: 0 });
export const sum = (o) => RS.reduce((a, r) => a + (o?.[r] || 0), 0);
export const burnsOf = (PL, n) => { if (n === 'w') return RS; const t = PL[n].type; return RS.includes(t) && !PL[n].mine ? [t] : t === 'hybrid' ? ['coal', 'oil'] : t === 'flux' ? RS : []; };
export const roomOf = (PL, p, n) => n === 'w' ? p.store || 0 : burnsOf(PL, n).length ? PL[n].store ?? PL[n].need * 2 : 0;
const keys = (p) => [...p.plants, ...(p.store ? ['w'] : [])];

/* pool → { plant: { fuel: units } }. prefs (first wins) say where units lie already or were put by hand. Then every plant gets
   one run, single-fuel plants first, then the rest fills up. A unit with no free slot moves another one aside.
   share: a plant short of one run takes the spare units of a neighbour */
export function place(PL, p, pool, prefs = [], share = false, cap = (n) => roomOf(PL, p, n)) {
  const ks = keys(p), out = Object.fromEntries(ks.map(n => [n, zero()])), left = { ...zero(), ...pool };
  const add = (n, r, k) => { k = Math.max(0, Math.min(k, left[r], cap(n) - sum(out[n]))); out[n][r] += k; left[r] -= k; };
  const burns = (n) => burnsOf(PL, n), order = [...ks].sort((a, b) => (a === 'w') - (b === 'w') || burns(a).length - burns(b).length);
  for (const pr of prefs) for (const n of ks) for (const r of burns(n)) add(n, r, pr?.[n]?.[r] || 0);
  for (const full of [false, true]) for (const n of order) for (const r of burns(n)) add(n, r, full ? Infinity : n === 'w' ? 0 : PL[n].need - sum(out[n]));
  for (const r of RS) while (left[r] > 0) { /* shortest chain of moves that frees a slot for one more unit of r */
    const from = {}, q = ks.filter(n => burns(n).includes(r)); q.forEach(n => { from[n] = [null, r]; }); let end = null;
    while (q.length) { const n = q.shift(); if (sum(out[n]) < cap(n)) { end = n; break; }
      for (const x of RS) if (out[n][x] > 0) for (const m of ks) if (!from[m] && burns(m).includes(x)) { from[m] = [n, x]; q.push(m); } }
    if (end == null) break; /* more fuel than the company can hold: the engine never allows it */
    for (let n = end; n != null;) { const [m, x] = from[n]; out[n][x]++; if (m != null) out[m][x]--; n = m; } left[r]--; }
  if (share) for (const n of order) if (n !== 'w') for (const r of burns(n)) for (const m of ks) if (m !== n)
    while (sum(out[n]) < PL[n].need && sum(out[n]) < cap(n) && out[m][r] > 0 && (m === 'w' || sum(out[m]) > PL[m].need)) { out[m][r]--; out[n][r]++; }
  return out; }

/* the units a purchase adds, plant by plant, when the stores go from `held` to `total`; they add up to the cart exactly */
export function added(held, total, cart) { const out = {}; for (const n in total) out[n] = zero();
  for (const r of RS) { let k = cart[r] || 0; for (const n of Object.keys(total).sort((a, b) => (total[b][r] - (held[b]?.[r] || 0)) - (total[a][r] - (held[a]?.[r] || 0)))) { const d = Math.max(0, Math.min(k, total[n][r] - (held[n]?.[r] || 0))); out[n][r] = d; k -= d; } }
  return out; }

/* what the switched-on plants burn: each its own store first, then the warehouse, then what others can spare.
   `use` is the engine's own answer, the fallback when own stores do not work out. noU: the flux generator may not burn uranium */
export function burnPlan(PL, p, held, nums, use, noU) { const st = Object.fromEntries(Object.entries(held).map(([n, s]) => [n, { ...zero(), ...s }])), by = {};
  const ok = (n) => burnsOf(PL, n).filter(r => !(noU && r === 'uranium' && PL[n].type === 'flux')), on = nums.filter(n => ok(n).length);
  const take = (n, m) => { for (const r of ok(n)) while (by[n].length < PL[n].need && st[m]?.[r] > 0) { st[m][r]--; by[n].push(r); } };
  on.forEach(n => { by[n] = []; take(n, n); }); for (const n of [...on].sort((a, b) => ok(a).length - ok(b).length)) for (const m of ['w', ...p.plants.filter(x => !on.includes(x)), ...on]) take(n, m);
  if (on.some(n => by[n].length < PL[n].need)) { const o = place(PL, { plants: on }, use, [], false, (n) => PL[n].need); on.forEach(n => { by[n] = RS.flatMap(r => Array(o[n][r]).fill(r)); });
    return { by, use: { ...zero(), ...use }, after: held }; }
  const u = zero(); on.forEach(n => by[n].forEach(r => u[r]++)); return { by, use: u, after: st }; }

/* the official rule: a company may move its fuel between its own plants at any time. The pool never changes, only where units lie */
export const movable = (PL, p, held, from, to, r) => from === to || !keys(p).some(n => String(n) === String(to)) || !burnsOf(PL, to === 'w' ? to : +to).includes(r) ? 0
  : Math.max(0, Math.min(held[from]?.[r] || 0, roomOf(PL, p, to === 'w' ? to : +to) - sum(held[to])));
export function transfer(PL, p, held, from, to, r, k = 1) { if (!Number.isInteger(k) || k < 1 || k > movable(PL, p, held, from, to, r)) return null;
  return { ...held, [from]: { ...held[from], [r]: held[from][r] - k }, [to]: { ...zero(), ...held[to], [r]: (held[to]?.[r] || 0) + k } }; }
