/* Diagnostic export for independent testing: what the game was doing and what went wrong, as one JSON file. Stays on the
   device until the player saves or shares it; no names, no network. */
const log = [], note = (kind, text) => { log.push({ t: Math.round(performance.now()), kind, text: String(text).slice(0, 300) }); if (log.length > 80) log.shift(); };
addEventListener('error', (e) => note('error', `${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', (e) => note('rejection', e.reason?.stack || e.reason));
addEventListener('gm2-gl-lost', () => note('gl', 'context lost'));
{ const w = console.warn; console.warn = (...a) => { note('warn', a.join(' ')); w.apply(console, a); }; }
window.gm2Diag = () => { const C = window.game?.C, S = C?.ES, cv = document.querySelector('.world canvas');
  return { build: self.GM2_BUILD, when: new Date().toISOString(), ua: navigator.userAgent, view: [innerWidth, innerHeight, devicePixelRatio], lang: document.documentElement.lang,
    board: cv ? { px: [cv.width, cv.height], webgl2: !!cv.getContext('webgl2'), lost: !!cv.getContext('webgl2')?.isContextLost() } : null,
    state: S ? { ...S, startEvents: undefined, players: S.players.map((p) => ({ ...p, name: undefined })) } : null, init: C?.init, acts: C?.acts, log }; };
export function saveDiag() {
  const file = new File([JSON.stringify(window.gm2Diag(), null, 1)], `gridmaster-diagnostics-${Date.now()}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) return void navigator.share({ files: [file] }).catch(() => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
