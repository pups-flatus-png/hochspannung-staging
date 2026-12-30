/* Your money and your machines on one line: every plant with its number, the fuel it holds for the next round, and the cities it supplies.
   Shared by the playable Ivory board (V8) and the build screen (S7). */
const FC = { coal: '#24221F', oil: '#1F4FA0', garbage: '#EAB90A', uranium: '#D62F1F' }, BODY = { coal: '#34312E', oil: '#1F4FA0', garbage: '#E3B40C', uranium: '#D62F1F', eco: '#2E7D4F', hybrid: '#34312E', fusion: '#6A4C93', flux: '#55514B' }, WORD = { coal: 'coal', oil: 'oil', garbage: 'garbage', uranium: 'uranium', hybrid: 'coal or oil', eco: 'no fuel', fusion: 'no fuel', flux: 'any fuel' };
export const needs = (q) => (q.type === 'eco' || q.type === 'fusion' ? 0 : q.need);
/* plants: [{ n, store: { coal: 2 } }], the controller's own dealing of the player's fuel */
export const plantStrip = (PLANTS, plants) => plants.map(({ n, store }) => { const q = PLANTS[n], k = needs(q), has = Object.entries(store || {}).flatMap(([r, c]) => Array(c).fill(r)), runs = has.length >= k;
  return `<div class="pt9${runs ? '' : ' cold'}" style="--c:${BODY[q.type]};--k:${q.type === 'garbage' ? '#161616' : '#fff'}" title="Plant ${n}"><b>${n}</b><span class="fu" aria-label="${k ? `${Math.min(has.length, k)} of ${k} ${WORD[q.type]}` : 'no fuel needed'}">${k ? Array.from({ length: k }, (_, i) => `<i style="${has[i] ? `background:${FC[has[i]]}` : ''}" class="${has[i] ? 'in' : ''}"></i>`).join('') : '<em>free</em>'}</span><span class="ho" aria-label="supplies ${q.cities}"><svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M1 13V5.5L6.5 1 12 5.5V13z" fill="currentColor"/></svg>${q.cities}</span></div>`; }).join('');
/* the fuel goes to the plants that can use it best, then to the others; what is left over is reserve */
export const stock = (E, S, p) => { const best = E.queries.bestPower(S, p), pool = { ...p.pool }, take = { hybrid: ['coal', 'oil'], flux: ['coal', 'oil', 'garbage', 'uranium'] }, out = Object.fromEntries(p.plants.map((n) => [n, {}]));
  for (const n of [...best, ...p.plants.filter((n) => !best.includes(n))]) { let k = needs(E.PLANTS[n]); for (const r of take[E.PLANTS[n].type] || [E.PLANTS[n].type]) while (k > 0 && pool[r] > 0) { pool[r]--; k--; out[n][r] = (out[n][r] || 0) + 1; } }
  return p.plants.map((n) => ({ n, store: out[n] })); };
/* cities this player can supply in the coming payday, with the fuel in stock */
export const supply = (Q, S, p) => Math.min(p.cities.length, Q.powerOptions(S, p, Q.bestPower(S, p))?.powered || 0);
