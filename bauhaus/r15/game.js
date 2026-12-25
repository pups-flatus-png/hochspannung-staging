/* GM2 Bauhaus round 6 — the whole game, start to end.
   Start screen → setup → round poster → Auction, Resources, Build, Power (each behind its gate) → round poster → … → win.
   The rules come from the engine; each phase is its own screen, mounted fresh and destroyed when the phase ends. */
import { gameRecord } from './stats13.js';
import { panel } from './home.js';
import { createController } from '../../studio/play.js';
import { mountScreen, phaseOf } from './screen.js';
import { warmBoard } from './board15.js';
import { flat } from './gl15.js';
const FORCE_FLAT = new URLSearchParams(location.search).has('flat'); /* test and audit: play on the flat board from the start */
import { place } from './stores15.js';
import { SAVE_V, BACKUP, migrate, sane } from './saves15.js';
import { mountStart, LEVELS } from './start.js';
import { mountMoment } from './moments.js';
import { mountEnding } from './ending.js';
import { CO_BH, MODE, MAP, RES_BH, PLANT_BH } from './tokens.js';
import { MAPS } from './maps.js';
import { D } from '../../studio/director.js';
import { MAP_ID } from './mapdata.js';
import { PROMOS } from '../../engine/engine.js';
import { scenOf } from './scen18.js';
import { tutorialReset } from './tutorial.js';
import { setLang } from './i18n.js';
/* round 15 (user): on the deluxe maps garbage is natural gas, so every label says so */
if (MAPS.find(m => m.id === MAP_ID)?.rules?.some(r => /natural gas/i.test(r.t))) { RES_BH.garbage.name = 'Natural gas'; PLANT_BH.garbage.label = 'Gas'; }

/* Round 9: one saved game (gm2-save), settings (gm2-prefs) and lifetime records (gm2-stats) live in localStorage. */
const REC = new WeakSet();
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };

/* the stores every screen shows come from stores15.js: a company's fuel stays on the plant it was bought for (C.split, saved with
   the game) and changes only by what the pool forces, so stores never reshuffle between phases and no unit is missing */
function storeView(C, split = {}) { const v0 = C.view; C.split = split;
  C.view = () => { const V = v0(); V.players.forEach((P, i) => { const p = C.ES.players[i], o = C.split[i] = place(C.E.PLANTS, p, p.pool, [C.split[i]]); P.plants = p.plants.map(n => ({ n, store: o[n] })); P.wh = o.w || null; }); return V; }; return C; }
export function mountGame(host, o = {}) {
  let cur = null, C = null, cfg = null;
  const prefs = { rivals: 'watch', ...(LS.get('gm2-14-prefs') || {}), ...(o.rivals ? { rivals: o.rivals } : {}), ...(o.opening != null ? { opening: o.opening } : {}) };
  /* round 11: Monument is the opening (the other four stay reachable from the concept page's Opening buttons) */
  prefs.opening = o.opening != null ? o.opening : 6; /* DEC-119: Line, outline, body; the Sun stays reachable as 1 */
  if (prefs.motion === 'reduced') D.reduced = true;
  setLang(prefs.lang);
  if (['cream', 'tone', 'color'].includes(prefs.map)) MAP.style = prefs.map; /* round 13 (q06): map style lives in Settings */
  const save = () => { if (/[?&]nosave\b/.test(location.search)) return; /* a look from the review studio must not overwrite your game */ if (C && cfg && phaseOf(C.ES) !== 'over') LS.set('gm2-14-save', { v: SAVE_V, cfg, ES: C.ES, split: C.split, log: tally(), init: C.init, acts: C.acts /* GM-58: a game is its first state plus its moves */ }); };
  /* the game's record for the ending (DEC-136): only what it counts, so it survives a reload without growing the save much */
  const tally = () => C.log.map(L => ({ round: L.round, ev: (L.ev || []).filter(e => /^(IncomePaid|ResourcesBought|CityConnected|PlantWon)$/.test(e.type)).map(({ type, pid, income, powered, got, price, plant, discount, cost, slot, conn }) => ({ type, pid, income, powered, got, price, plant, discount, cost, slot, conn })) })).filter(L => L.ev.length);
  const load = () => { let s = LS.get('gm2-14-save'); if (!s?.ES || !s.cfg) return false;
    if (s.v === SAVE_V && !sane(s)) { LS.set(BACKUP, s); LS.del('gm2-14-save'); return false; } /* damaged file: kept as a backup, never opened */
    if (s.v !== SAVE_V) { LS.set(BACKUP, s); s = migrate(s); if (!s) return false; LS.set('gm2-14-save', s); } /* GM-59 */
    try { cfg = s.cfg; C = createController({ players: s.ES.players.length, humans: s.ES.players.filter(p => !p.ai).map(p => p.id), seed: s.ES.seed, level: cfg.level }); C.ES = s.ES; C.log = s.log || []; C.init = s.init || null; C.acts = s.init && s.acts || null; /* older saves cannot be replayed */ storeView(C, s.split || {}); C.lastSeen = { ...C.ES.resMarket }; T.mode = cfg.mode; MODE.classic = cfg.mode !== 'founders'; return phaseOf(C.ES) !== 'over'; }
    catch { C = null; LS.set(BACKUP, s); LS.del('gm2-14-save'); return false; } };
  const resumeInfo = () => { let ES = C && phaseOf(C.ES) !== 'over' ? C.ES : null; if (!ES) { const s = LS.get('gm2-14-save'); if (s?.v === SAVE_V && !sane(s)) return null; ES = s?.ES; } if (!ES?.players) return null;
    const me = ES.players[0], rk = C ? C.E.queries.rankPlayers(ES) : ES.players.map(p => p.id).sort((a, b) => ES.players[b].cities.length - ES.players[a].cities.length || ES.players[b].money - ES.players[a].money);
    return { co: me.co, map: MAPS.find(m => m.id === ((C ? cfg : LS.get('gm2-14-save')?.cfg)?.map || 'de'))?.name, round: ES.round, cities: me.cities.length, cash: me.money, rank: rk.indexOf(me.id) + 1, of: ES.players.length }; };
  const record = () => { const ES = C.ES, me = ES.players[0], rk = ES.ranking || C.E.queries.rankPlayers(ES), rank = rk.indexOf(me.id) + 1;
    const s = LS.get('gm2-14-stats') || { played: 0, wins: 0, bestCities: 0, bestCash: 0, bestRank: 0 };
    if (C.humans?.size > 1) { /* DEC-118: a game shared on one iPad goes on its own list; your records count solo games only */
      const w = ES.players[rk[0]]; s.shared = [...(s.shared || []), { d: Date.now(), co: w.co, ai: !C.humans.has(rk[0]), people: C.humans.size, n: ES.players.length, map: cfg?.map || 'de', classic: cfg?.mode !== 'founders', round: ES.round, cities: w.cities.length }].slice(-50);
      try { if (localStorage.getItem('gm2-18-guide') === 'on') localStorage.removeItem('gm2-18-guide'); } catch {}
      LS.set('gm2-14-stats', s); LS.del('gm2-14-save'); return; }
    s.played++; if (rank === 1) s.wins++; s.bestCities = Math.max(s.bestCities, me.cities.length); s.bestCash = Math.max(s.bestCash, me.money); s.bestRank = s.bestRank ? Math.min(s.bestRank, rank) : rank;
    if (cfg?.tutorial) s.tutDone = true; s.last = { win: rank === 1, rank, co: me.co, cities: me.cities.length, round: ES.round }; if (cfg?.daily) { s.daily = s.daily || {}; const was = s.daily[cfg.daily]; if (!was || rank < was.rank || (rank === was.rank && ES.round < was.round)) s.daily[cfg.daily] = { win: rank === 1, rank, round: ES.round, cities: me.cities.length }; } /* q38: your best result of each day */ if (cfg?.scenario) { const x = scenOf(cfg.scenario), r = x?.check(ES, C); if (r) { s.scen = s.scen || {}; if (!s.scen[x.id]?.ok) s.scen[x.id] = { ok: r.ok, why: r.why || '', round: ES.round }; T.scenRes = { name: x.name, ...r }; } } s.hist = [...(s.hist || []), { ...s.last, ...gameRecord(C, cfg) }].slice(-150); try { if (localStorage.getItem('gm2-18-guide') === 'on') localStorage.removeItem('gm2-18-guide'); } catch {} /* DEC-084: a guided game asked for in How to play guides once */ LS.set('gm2-14-stats', s); LS.del('gm2-14-save'); };
  const T = { host, prefs, get cur() { return cur; }, get C() { return C; }, get root() { return cur?.root; }, get R() { return cur?.R || { resize() {} }; }, kind: null };
  /* GM-71 (DEC-159): the round poster drops in from the top and, after Start, leaves through the bottom; phase posters move left to right */
  /* round 14: the next phase screen is built ahead (behind the poster or the finished phase), so a tap on Start or
     Continue moves at once instead of freezing while the 3D table is built */
  const swap = (kind, make, push) => { const prev = cur; const pre = T.pre; T.pre = null; let olds = push && !D.reduced && !o.preserve ? [...host.children] : null;
    const next = make === 'pre' ? pre : null; if (pre && !next) pre.destroy?.();
    if (!olds) { prev?.destroy?.(); [...host.children].forEach(e => e !== next?.root && e.remove()); }
    else { olds = olds.filter(e => e !== next?.root); olds.forEach(e => Object.assign(e.style, { position: 'absolute', left: '0', top: '0', zIndex: push === 'out' || push === 'away' ? '3' : '1' })); }
    if (olds) prev?.R?.still?.(); T.kind = kind; cur = next || make(); if (next) Object.assign(next.root.style, { visibility: '', zIndex: '' }); o.onMount?.(T);
    if (olds) { const nEl = cur.root || host.lastElementChild; nEl.style.position = 'absolute'; nEl.style.left = '0'; nEl.style.top = '0'; nEl.style.zIndex = '2'; const ez = 'cubic-bezier(.7, 0, .2, 1)', ms = 760;
      const an = push === 'under' ? [nEl.animate([], { duration: 1400 })] /* DEC-136: the last table stays until the ending's colours cover it */
        : push === 'gate' ? [nEl.animate([{ translate: '-100% 0' }, { translate: '0 0' }], { duration: ms, easing: ez }), ] /* DEC-111: only the poster moves; the table under it stays where it is */
        : push === 'clear' ? clear(prev.root, nEl) /* DEC-223 (T1 "Clear table", at half speed): the desk slides under the table, the next one comes out */
        : push === 'in' ? [nEl.animate([{ translate: '0 -100%' }, { translate: '0 0' }], { duration: ms, easing: ez }), ]
        : olds.map(e => e.animate([{ translate: '0 0' }, { translate: push === 'away' ? '100% 0' : '0 100%' }] /* GM-38: back to the menu the table slides off to the right, the menu stands still */, { duration: ms, easing: ez, fill: 'forwards' })); /* 'out': only the poster moves, as in DEC-111 */
      const done = Promise.all(an.map(x => x.finished.catch(() => {}))); if (push === 'clear') { const me = cur; nEl.style.pointerEvents = 'none'; Promise.race([done, new Promise(r => setTimeout(r, 2600))]).then(() => { nEl.style.pointerEvents = ''; if (cur === me) me.begin?.(); }); } /* nobody moves or is paid before the new desk lies on the table */
      done.then(() => { prev?.destroy?.(); olds.forEach(e => e.remove()); nEl.style.zIndex = ''; }); }
    if (push && D.reduced && !o.preserve) (cur.root || host.lastElementChild)?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }); /* GM-38: reduced motion fades where the others move */
    if (!(olds && push === 'clear')) cur.begin?.(); return cur; };
  const clear = (from, to) => { const ez = 'cubic-bezier(.7, 0, .2, 1)', off = 'translateX(-104%)', a = from.querySelector('.desk'), b = to.querySelector('.desk'); Object.assign(from.style, { zIndex: '3', pointerEvents: 'none', background: 'var(--paper)' }); /* opaque: desks differ in width, and the next table must not show beside this one */
    return [a?.animate([{ transform: 'none' }, { transform: off }], { duration: 760, easing: ez, fill: 'forwards' }), from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, delay: 760, fill: 'forwards' }), b?.animate([{ transform: off }, { transform: 'none' }], { duration: 920, delay: 1120, easing: ez, fill: 'backwards' })].filter(Boolean); };
  /* a fuel move between plants is kept at once; the rest of the save stays as the phase left it */
  const onSplit = () => { const s = LS.get('gm2-14-save'); if (s) LS.set('gm2-14-save', { ...s, split: C.split }); };
  const screenOpts = (r0, hold, gate) => ({ C, onSplit, prefs, mode: cfg.mode, tutorial: cfg.tutorial, preserve: o.preserve, gate: gate === false ? false : o.gate, hold,
      onLeave: () => start(), onQuit: () => quit(), onUndo: () => phase(true), onFail: fail, onReady: () => prebuild(), onDone: (nx) => { if (nx === 'over') win(); else if (C.ES.round !== r0) round(); else phase(); } });
  /* build the coming phase's screen hidden behind what is on screen; the round poster already names the phase, so the screen after it has no gate */
  function prebuild(afterPoster) { if (o.preserve || !C || T.pre || phaseOf(C.ES) === 'over') return; if (!afterPoster && C.ES.round !== T.r0) return;
    cur?.R?.still?.(); /* one live 3D board at a time: two of them made the iPad drop the page */
    let sc; try { sc = mountScreen(host, screenOpts(C.ES.round, true, false)); } catch (e) { console.error(e); return; } /* phase() tries again and can tell the player */
    Object.assign(sc.root.style, { position: 'absolute', left: '0', top: '0', zIndex: '0', visibility: 'hidden' }); host.prepend(sc.root); T.pre = sc; T.preFor = phaseOf(C.ES); }
  function start() { MODE.classic = (C && cfg ? cfg.mode : LS.get('gm2-14-save')?.cfg?.mode) === 'classic'; swap('start', () => mountStart(host, { still: o.still, prefs, menu: T.played, poster: T.opening, setup: undefined, /* user, 10 Dec: New game always starts at step 1, nothing carried over from the last game */ resume: resumeInfo(), onQuit: () => quit(), onResume: () => { if (C && phaseOf(C.ES) !== 'over' || load()) resume(); }, onPrefs: () => LS.set('gm2-14-prefs', prefs), onPlay: (s) => newGame(s) }), T.kind && T.kind !== 'start' ? 'away' : null); warm(); }
  /* the board's shared geometry is built off the main thread, so the home menu answers from the first tap */
  const warm = () => T.warm ??= warmBoard();
  /* Continue goes through the round poster, as a new round does: it answers the tap at once and the table is built behind it */
  function resume() { if (phaseOf(C.ES) === 'over') win(); else round(phaseOf(C.ES)); }
  function newGame(s) { if (s.map && s.map !== MAP_ID) { LS.set('gm2-15-next', s); window.mapSplash?.(MAPS.find(m => m.id === s.map)?.name || s.map); setTimeout(() => location.reload(), 60); return; } /* round 15: another map needs its data loaded first */
    cfg = s; if (s.tutorial) tutorialReset(); MODE.classic = s.mode !== 'founders'; const cos = [s.me, ...s.rivals].slice(0, s.players); const seed = s.seed ?? o.seed ?? (Date.now() >>> 0);
    const H = Math.max(1, Math.min(cos.length, s.humans || 1)); /* DEC-086 hot-seat: the first H seats are people */
    C = storeView(createController({ players: cos.length, humans: Array.from({ length: H }, (_, i) => i), seed, level: s.level })); T.recorded = false;
    C.ES = C.E.newGame({ seed, promos: Array.isArray(s.promos) ? s.promos : s.promos ? Object.keys(PROMOS) : undefined /* DEC-074: a chosen subset; true from older saves means all */, regions: s.regions?.length ? s.regions.slice() : undefined, players: cos.map((co, i) => ({ name: CO_BH[co].name, co, ai: i >= H ? s.level : null })) });
    { const x = scenOf(s.scenario); if (x?.setup) C.ES = x.setup(C.ES); } /* DEC-086: a scenario may change the start */ C.init = structuredClone(C.ES); C.acts = []; /* GM-58 */
    T.mode = s.mode; save(); round(); }
  function round(at) { document.getElementById('mapload')?.remove(); flat.on = FORCE_FLAT; const fromTable = !!T.kind; /* from the menu too: every round poster comes from the top */ T.played = true; let ready; const built = new Promise(r => { ready = r; });
    swap('round', () => mountMoment(host, 'round', { C, at, auto: !!prefs.auto, ready: built, onDone: () => phase(true) }), fromTable ? 'in' : null);
    /* the next 3D scene is built while the poster comes in, and Start appears only once it is ready: a tap during the
       build used to land on a frozen page and seemed lost (user, 30 Nov: "buttons react only after repeated presses") */
    /* DEC-123: round 1's names are drawn as the disc lands, whether the table stands or not. It is built before the draw if its
       geometry is ready by then, otherwise after it: never during it, which made the flaps stutter (DEC-032) */
    const r1 = C.ES.round === 1 && !at, t0 = performance.now(), poster = cur; Promise.all([warm(), new Promise(r => setTimeout(r, D.reduced ? 0 : r1 ? 700 : 950))]).then(() => performance.now() - t0 > 850 ? poster.drawn : null).then(() => { if (T.kind === 'round') prebuild(true); ready(); }); }
  function phase(fromPoster) { const r0 = C.ES.round; T.r0 = r0; save(); T.played = true; const usePre = T.pre && T.preFor === phaseOf(C.ES);
    try { swap(phaseOf(C.ES), usePre ? 'pre' : () => mountScreen(host, screenOpts(r0, true, false)), fromPoster ? 'out' : T.kind && T.kind !== 'start' && T.kind !== 'round' ? 'clear' : null); } catch (e) { console.error(e); fail(); } }
  /* a screen that cannot go on says so instead of standing still; the game itself is safe in the engine's state */
  function fail() { if (!C || host.querySelector('.fl20')) return; save(); const g = document.createElement('div'); g.className = 'bh3 bh4 fl20'; g.setAttribute('role', 'alertdialog'); g.setAttribute('aria-label', 'The table stopped');
    g.innerHTML = `<div><span class="lbl">Round ${C.ES.round}</span><h2>The table stopped</h2><p>Your game is saved and it is still your move. Try again, or play on without the 3D picture.</p><button class="btn go">Try again</button><button class="btn ghost">Play without the 3D board</button></div>`;
    const [again, move] = g.querySelectorAll('button'); again.onclick = () => { g.remove(); phase(true); };
    move.onclick = () => { g.remove(); flat.on = true; phase(true); }; /* never hand a person's turn to the computer: the board loses its picture, not the player its move */
    host.appendChild(g); again.focus({ preventScroll: true }); }
  function quit() { C = null; LS.del('gm2-14-save'); T.played = true; start(); }
  function next() { if (phaseOf(C.ES) === 'over') win(); else phase(); }
  function win() { if (!REC.has(C)) { REC.add(C); record(); } /* GM-117: one record per game object, so a resumed or restarted game counts too */ swap('win', () => mountEnding(host, { C, level: LEVELS.find(l => l[0] === cfg?.level)?.[1], scen: cfg?.scenario ? T.scenRes : null, onStats: (box) => { let r = box.querySelector('.eg15-stats'); if (!r) { r = document.createElement('div'); r.className = 'bh3 bh4 bh5 bh6 bh7 bh8 start5 home8 eg15-stats'; box.appendChild(r); } if (!r.firstChild) panel(r, 'stats', { game: gameRecord(C, cfg) }); }, onAgain: () => { C = null; T.recorded = false; start(); } }), T.kind && T.kind !== 'start' && T.kind !== 'win' ? 'under' : null); }
  Object.assign(T, { opening: false, replay: () => { T.opening = true; start(); T.opening = false; }, start, newGame, round, phase, win, next, destroy: () => { cur?.destroy?.(); host.replaceChildren(); } });
  /* round 18 (q33): a lost WebGL context rebuilds the screen from the saved state instead of leaving a blank board. GM-14: whatever is
     showing. Under the round poster only the board built behind it goes: a tap on Start before the new one stands mounts it then.
     A context that keeps going (the third loss within a minute) is not rebuilt again: the player is told instead */
  const lost = []; let lostT = 0;
  /* GM-144: never rebuild a screen that is in the middle of a move or a hand-over: the old screen would finish applying the move and then stand destroyed
     (no hand-over to the next phase), while the rebuilt one never notices that the state moved on. Wait (at most 12 s), then rebuild from the state. */
  const rebuildLost = (waited = 0) => { lostT = setTimeout(() => { if (cur?.settling?.() && waited < 40) return rebuildLost(waited + 1); lostT = 0;
      const done = (k = 0) => setTimeout(() => { if (cur?.settling?.() && k < 40) return done(k + 1); host.querySelectorAll('.rec21').forEach(n => n.remove()); }, 200); /* the notice goes on every way out, including the give-up one */
      if (!C || T.kind === 'start') return done(); const now = Date.now(); lost.push(now);
      if (lost.filter(t => now - t < 60000).length > 2 && T.kind !== 'win') { lost.length = 0; fail(); return done(); }
      try { if (T.kind === 'round') prebuild(true); else if (T.kind === 'win') win(); else phase(true); }
      catch (e) { console.error('rebuild after lost context failed', e); fail(); } /* never a silent dead end: the guard tells the player */
      done(); }, 300); };
  addEventListener('gm2-gl-lost', () => { if (!C || !T.kind || T.kind === 'start') return;
    T.pre?.destroy?.(); T.pre = null; if (lostT) return; /* several boards lost at once are one loss */
    /* the board is rebuilt in a moment: say so, and refuse taps visibly instead of letting them fall into the screen that is about to go (the swap removes this) */
    if (!host.querySelector('.rec21')) { const n = document.createElement('div'); n.className = 'rec21'; n.setAttribute('role', 'status'); n.textContent = 'Restoring the board…'; host.appendChild(n); setTimeout(() => n.remove(), 15000); }
    rebuildLost(); });
  flat.on = FORCE_FLAT; const next15 = LS.get('gm2-15-next'); LS.del('gm2-15-next');
  if (o.autostart) newGame(o.autostart); else if (next15) newGame(next15); else start();
  return T;
}
