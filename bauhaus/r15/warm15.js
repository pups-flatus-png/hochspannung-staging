/* Worker: builds the board's three costly geometries (seconds on an iPad) away from the page, so menus and posters stay live.
   It gets the chosen map from the page, because import maps do not reach workers. */
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
globalThis.document ??= { createElement: (t) => t === 'canvas' ? new OffscreenCanvas(1, 1) : {} };
onmessage = async ({ data }) => { try { const { DE } = await import('../../studio/data-de.js'); for (const k in DE) delete DE[k]; Object.assign(DE, data);
  const { buildMemo } = await import('./board15.js'), m = buildMemo(); postMessage(m, [...new Set([m.board, m.chan.out, ...m.types].flatMap(o => Object.values(o)).concat(m.chan.groove).filter(ArrayBuffer.isView).map(a => a.buffer))]); }
  catch (e) { postMessage({ error: String(e) }); } };
