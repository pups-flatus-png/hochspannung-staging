/* One place that wires core.js to the browser: maps come over fetch, older AI builds from ./ai/ (staging copies them there). */
import { createAudit } from './core.js';
export const ROOT = new URL('../', import.meta.url);
export const AI_VERSIONS = ['0847035', '4daf15b', '4c149fc', 'a7fbc45'];
export async function makeAudit() {
  const ai = {}; for (const v of AI_VERSIONS) { try { ai[v] = await import(`./ai/ai-${v}.js`); } catch { /* not staged: only "current" is available */ } }
  return createAudit({ loadMap: (id) => fetch(new URL(`bauhaus/r15/maps/${id}.json`, ROOT)).then((r) => { if (!r.ok) throw new Error('map ' + id + ' ' + r.status); return r.json(); }), ai });
}
