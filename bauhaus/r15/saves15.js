/* GM-59 (DEC-164): a saved game from an older build is converted, and the file it came from is kept beside it.
   When the save format changes: raise SAVE_V and add STEPS[old] = (save) => the same game in the next format. */
export const SAVE_V = 1, KEY = 'gm2-14-save', BACKUP = 'gm2-14-save-before';
export const STEPS = {};
/* enough of a game to open: a damaged file must not reach the board or the home screen */
export function sane(s) { const E = s?.ES, a = Array.isArray;
  return !!(s?.cfg && E && a(E.players) && E.players.length >= 2 && E.players.every(p => p && a(p.plants) && a(p.cities) && p.pool && p.money >= 0) && a(E.market) && a(E.deck) && a(E.regions) && a(E.order) && E.resMarket && E.owners && E.fsm); }
/* returns a save this build can open, or null. A save from a newer build is left alone */
export function migrate(s, steps = STEPS, to = SAVE_V) {
  try { let x = structuredClone(s);
    while (x?.v !== to) { const f = steps[x?.v]; if (!f) return null; const v = x.v; x = { ...f(x), v: v + 1 }; }
    return x.ES && x.cfg ? x : null;
  } catch { return null; }
}
