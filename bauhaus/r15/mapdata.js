/* Round 15: every module that imports studio/data-de.js gets this module instead (import map in bauhaus15.html), so the
   chosen map's cities, links, regions, coast and resource market replace Germany everywhere at once. Which map: ?map=,
   else a new game waiting to start (gm2-15-next), else the saved game, else Germany. Changing maps reloads the page. */
const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export const MAP_ID = new URLSearchParams(location.search).get('map') || get('gm2-15-next')?.map || get('gm2-14-save')?.cfg?.map || 'de';
const load = (id) => fetch(new URL(`./maps/${id}.json`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const de = load('de').catch(() => null);
export const DE = (MAP_ID !== 'de' && await load(MAP_ID).catch(() => null)) || await de || await load('de');
/* DEC-121: the opening and the New game door always show Germany, whatever map is loaded */
export const GERMANY = await de || DE;
