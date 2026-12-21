/* Worker: the rivals' search (ai15.js createSearch) runs here, so animations and taps never wait for it. */
import { createEngine } from '../../engine/engine.js';
import { createSearch } from './ai15.js';
const by = {};
onmessage = async ({ data: { id, S, pid, budget } }) => {
  try {
    const s = await (by[S.map] ??= fetch(new URL(`./maps/${S.map}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error('map ' + r.status); return r.json(); }).then(m => createSearch(createEngine({ id: S.map, ...m }))));
    postMessage({ id, a: s.decide(S, pid, undefined, budget) });
  } catch (e) { delete by[S.map]; postMessage({ id, error: String(e) }); }
};
