/* window.GMAudit: the browser interface of Audit Mode. Every method returns plain JSON (a Promise unless noted), so a browser-automation
   tool can call it with `await GMAudit.x(...)` and read the result. Sections: engine · ai · sim · ui · visual · perf · diag. audit/manifest.json describes them. */
import { makeAudit, ROOT, AI_VERSIONS } from './boot.js';
import { MAPS, LEVELS, PHASES, PROMO_KEYS } from './core.js';
import { matrix as fidMatrix, judge as fidJudge, refName, DIFF } from './fidelity-rules.js';

const A = await makeAudit();
const VIEWS = { 'ipad-landscape': [1180, 820], 'ipad-pro-11': [1194, 834], 'ipad-pro-13': [1366, 1024], 'ipad-9in': [1024, 768], 'ipad-mini': [1133, 744], 'ipad-portrait': [820, 1180] };
const clean = (x) => JSON.parse(JSON.stringify(x, (k, v) => (v === Infinity ? 'Infinity' : v)));
const get = (id) => { const g = A.games.get(id); if (!g) throw new Error('unknown game id ' + id + ' (call GMAudit.engine.newGame first)'); return g; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 15000) => { const t = performance.now(); for (;;) { const v = await fn(); if (v) return v; if (performance.now() - t > ms) return null; await sleep(100); } };

/* ---- engine ---- */
const engine = {
  maps: () => MAPS, levels: () => LEVELS, promos: () => PROMO_KEYS, phases: () => Object.keys(PHASES),
  /* the rules a map plays by: the special-rule table the engine reads, its plants, fuel market, cities and links */
  async rules(map) { const e = await A.engine(map), j = await fetch(new URL(`bauhaus/r15/maps/${map}.json`, ROOT)).then((r) => r.json());
    return clean({ map, specialRules: e.E.X, plants: e.E.PLANTS, fuelMarket: { capacity: e.E.CAP, prices: e.E.PRICES, start: j.start }, cities: j.cities.length, links: j.edges.length, regions: [...new Set(j.cities.map((c) => c.reg))], playerRules: Object.fromEntries([2, 3, 4, 5, 6].map((n) => [n, e.E.queries.rules({ n, step: 1, regions: [] })])) }); },
  async newGame(cfg) { return clean(A.summary(await A.newGame(cfg))); },
  state: (id) => clean(get(id).S), summary: (id) => clean(A.summary(get(id))),
  options: (id, pid) => clean(A.options(get(id), pid)),
  validate: (id, action) => { const g = get(id), v = g.e.E.validate(g.S, action); return clean(v); },
  apply: (id, action) => clean(A.apply(get(id), action)),
  record: (id) => clean(A.record(get(id))), jsonl: (id) => A.jsonl(get(id)),
  async replay(rec) { const r = await A.replay(rec); return clean({ ok: r.ok, steps: r.steps, divergence: r.divergence, finalHash: r.finalHash, summary: r.summary, id: r.game.id }); },
  async scenario(spec) { const g = await A.scenario(spec); return clean({ ok: g.outcome === 'reached', outcome: g.outcome, ...A.summary(g), replay: A.record(g) }); }, // outcome: reached | unreachable | timeout
  scenarios: () => fetch('data/scenarios.json').then((r) => r.json()),
  run: (id, o) => clean(A.run(get(id), { ...o, until: o?.phase || o?.round ? (S, E) => (!o.phase || S.fsm === PHASES[o.phase]) && (!o.round || S.round >= o.round) : undefined })),
};

/* ---- ai ---- */
const ai = {
  versions: () => ['current', ...Object.keys(A.AIS).filter((k) => k !== 'current')],
  decide: (id, o) => clean(A.decide(get(id), o)),         // {pid?, level?, version?, search?}: action, ms, trace with candidates and mean simulated values
  forecast: (id, o) => clean(A.forecast(get(id), o)),     // win probability per seat and expected end round, by playout
  analyze: (rec, o) => A.analyze(rec, o).then(clean),     // per-round forecast vs real winner, decisions where a candidate beat the played move
  async benchmark({ a = { version: 'current', level: 'expert' }, b = { version: AI_VERSIONS[0], level: 'expert' }, games = 20, maps = ['de'], players = [4], seed0 = 9001, onProgress } = {}) {
    const jobs = A.benchJobs({ a, b, maps, players, games, seed0 }), res = await pool(jobs, false, onProgress); return clean({ a, b, ...A.benchSummary(res), results: res.map((r) => ({ map: r.map, n: r.n, seed: r.seed, who: r.who, winner: r.winner, rounds: r.rounds, error: r.error })) }); },
};

/* ---- sim: full games, batch ---- */
async function pool(jobs, keep, onProgress) {
  const n = Math.max(1, Math.min(navigator.hardwareConcurrency || 2, 8, jobs.length)), out = new Array(jobs.length); let next = 0, done = 0;
  await Promise.all(Array.from({ length: n }, () => new Promise((ok) => { const w = new Worker(new URL('./simworker.js', import.meta.url), { type: 'module' }); let cur = -1;
    const feed = () => { if (next < jobs.length) { cur = next++; w.postMessage({ id: cur, job: jobs[cur], keep }); } else { w.terminate(); ok(); } };
    w.onmessage = (m) => { out[m.data.id] = m.data.res; onProgress?.(++done, jobs.length); feed(); }; w.onerror = (e) => { out[cur] = { ...jobs[cur], over: false, error: 'worker: ' + e.message, aiMs: { total: 0, moves: 0, worst: 0, perSeat: {} } }; feed(); }; feed(); })));
  return out; }
const sim = {
  playGame: (cfg, o) => A.playGame(cfg, o).then(clean),
  async batch(o = {}) { const jobs = A.jobsFor(o), res = await pool(jobs, !!o.keepReplays, o.onProgress); return clean({ summary: A.aggregate(res), results: res }); },
  jsonl: (results) => results.map((r) => JSON.stringify(r)).join('\n'),
};

/* ---- ui: the real game screen in an iframe at a chosen device size; nothing here bypasses the game's own controls ---- */
let frame = null;
const ui = {
  views: () => VIEWS,
  /* open the game: {map, players, level, seed, at: auction|bid|resources|build|power|end, r: round, view, lang, promos, reduced}. at+r plays the table forward to that moment (seat 0 is yours). */
  async open(o = {}) { const [w, h] = Array.isArray(o.view) ? o.view : VIEWS[o.view || 'ipad-landscape'] || VIEWS['ipad-landscape'];
    const q = new URLSearchParams({ audit: '', auto: '1', nogate: '', map: o.map || 'de', players: o.players || 4, level: o.level || 'normal', seed: o.seed ?? 4242, ...(o.at ? { at: o.at, r: o.r || 2 } : {}), ...(o.lang ? { lang: o.lang } : {}), ...(o.reduced === false ? {} : { reduced: '1' }), ...(o.promos ? { promos: '' } : {}), ...(o.flat ? { flat: '' } : {}) });
    const url = new URL('game15.html?' + q.toString().replace(/=(&|$)/g, '$1'), ROOT); ui.close();
    const host = document.getElementById('gamehost'); frame = document.createElement('iframe'); frame.id = 'gameframe'; frame.title = 'Grid Master'; Object.assign(frame.style, { width: w + 'px', height: h + 'px', border: '1px solid #888' }); host.replaceChildren(frame); frame.src = url.href;
    const ok = await until(() => frame.contentWindow?.__gmaudit && frame.contentWindow.game?.C?.ES, 30000); if (!ok) return { ok: false, outcome: 'timeout', reason: 'game did not start in 30 s', url: url.href };
    if (o.at) { const at = () => { const S = frame.contentWindow.game.C.ES; return S.fsm === PHASES[o.at] && S.round >= (o.r || 2); };
      await until(() => at() || frame.contentWindow.game.C.ES.fsm === 'GAME_OVER', 40000); /* a wait that runs out or ends at game over is reported as such, never as an open screen */
      if (!at()) { const S = frame.contentWindow.game.C.ES; return { ok: false, outcome: S.fsm === 'GAME_OVER' ? 'unreachable' : 'timeout', want: { fsm: PHASES[o.at], round: o.r || 2 }, got: { fsm: S.fsm, round: S.round }, url: url.href.replace(location.origin, '') }; } }
    /* the page's ?at= jump moves the state without recording moves; rebuild the same moment headlessly and, if it is identical, give the game its true history (so packages replay) */
    let synced = false; if (o.at) { try { const w = frame.contentWindow, C = w.game.C, S = C.ES, g = await A.scenario({ map: o.map || 'de', players: o.players || 4, seed: o.seed ?? 4242, level: o.level || 'normal', phase: o.at, timing: o.r || 2 }),
        key = (T) => JSON.stringify([T.round, T.fsm, T.players.map((p) => [p.money, p.cities, p.plants, p.pool])]);
      if (key(g.S) === key(S)) { const nm = (T) => T.players.forEach((p, i) => { p.name = S.players[i].name; p.co = S.players[i].co; }); C.init = JSON.parse(JSON.stringify(g.init)); nm(C.init); C.acts = JSON.parse(JSON.stringify(g.acts)); synced = true; } A.games.delete(g.id); } catch {} }
    await sleep(1500); return { ok: true, outcome: 'reached', historySynced: synced, url: url.href.replace(location.origin, ''), size: [w, h], game: frame.contentWindow.__gmaudit.game() }; },
  close() { document.getElementById('gamehost')?.replaceChildren(); frame = null; },
  win: () => frame?.contentWindow,
  state: () => frame?.contentWindow?.__gmaudit?.game() ?? null,
  buttons: () => frame.contentWindow.__gmaudit.ui.buttons(),
  text: () => frame.contentWindow.__gmaudit.ui.text(),
  click: (sel) => frame.contentWindow.__gmaudit.ui.click(sel),        // 'text:Start' or any CSS selector: it calls the button's own click handler
  png: () => frame.contentWindow.__gmaudit.ui.canvasPNG(),             // the 3D board only (HUD is DOM: screenshot the page with your browser tool for the whole screen)
  /* put an exact headless state (e.g. from engine.scenario) into the open game: its screens then show that state. Seat 0 must be the human seat. */
  async load(id) { const g = get(id), w = frame.contentWindow, C = w.game.C; if (!C) return { ok: false, reason: 'no game open' };
    const S = JSON.parse(JSON.stringify(g.S)); S.players.forEach((p, i) => { const q = C.ES.players[i]; if (q) { p.name = q.name; p.co = q.co; } });
    C.init = JSON.parse(JSON.stringify(g.init)); C.init.players.forEach((p, i) => { p.name = C.ES.players[i]?.name; p.co = C.ES.players[i]?.co; }); C.acts = JSON.parse(JSON.stringify(g.acts)); C.ES = S; (w.game.next || w.game.phase).call(w.game); await sleep(1200); return { ok: true, state: ui.state() }; },
  /* a plain driver for long sessions: presses the primary button of whatever screen is up, as a player would, and reports stalls */
  async autoplay({ seconds = 120, until: stopAt = 'GAME_OVER', stallMs = 30000 } = {}) { const w = frame.contentWindow, d = w.document, t0 = performance.now(); let clicks = 0, last = '', since = performance.now(); const seen = new Set();
    const vis = (s) => [...d.querySelectorAll(s)].filter((b) => !b.disabled && b.getClientRects().length && w.getComputedStyle(b).visibility !== 'hidden')[0];
    w.game.prefs.rivals = 'fast';
    while (performance.now() - t0 < seconds * 1000) { const S = w.game.C?.ES; if (!S) { await sleep(300); continue; } if (S.fsm === stopAt) break;
      const a = w.game.C.E.actor(S), key = [S.round, S.fsm, a, w.game.C.acts?.length].join('|'); if (key !== last) { last = key; since = performance.now(); } else if (performance.now() - since > stallMs) return { ok: false, outcome: 'stalled', stalled: key, clicks, round: S.round, fsm: S.fsm, seconds: Math.round((performance.now() - t0) / 1000), package: w.__gmaudit.package('autoplay-stall') };
      const b = vis('.hs18-go') || vis('.mr-go') || vis('.rules17p .btn.go') || vis('.g-go') || vis('.brief13') || vis('.eg15-dlg .go') || (/BIDDING/.test(S.fsm) && vis('.commit .ghost')) || (/RESOURCES|BUY/.test(S.fsm) && vis('.rf10[aria-pressed="false"]')) || (S.fsm === 'PHASE_5_BUREAUCRACY' && ![...d.querySelectorAll('.commit .go')].some((x) => !x.disabled) && vis('.pw20-best')) || vis('.um17-b') || vis('.dsc-b:not([disabled])') || vis('.commit .go') || vis('.commit .ghost');
      if (b) { b.click(); clicks++; } await sleep(700); }
    /* completed only if the requested state was reached with no page error; otherwise timeout (time ran out first) or failed (errors) */
    const S = w.game.C?.ES, errors = w.__gmaudit.stats().measured.errors, reached = S?.fsm === stopAt, outcome = errors ? 'failed' : reached ? 'completed' : 'timeout';
    return { ok: outcome === 'completed', outcome, until: stopAt, clicks, round: S?.round, fsm: S?.fsm, seconds: Math.round((performance.now() - t0) / 1000), errors }; },
};

/* ---- perf: measured by the probe inside the game page (see stats().unsupported for what no browser can tell) ---- */

/* ---- visual: rendered-geometry regression on the live game screen (same probe as tools/gm-visual.mjs; the probe source is audit/visual-measure.js) ----
   A defect is a measured fact on the real DOM: a critical control, plant figure or text less than visible, a hit area covered by something that is not a modal, a plant card whose number overlaps its footer. NO-SCROLL (CLAUDE.md, 25 Dec): any gameplay panel that scrolls or hides overflow is a defect (`noScroll`), and glyphs on a plant footer may not intersect (`footLap`).
   Intentional scrolling and modal layers are not reported. "unreachable", "timeout" and "failed" are never counted as clean. */
let probeSrc = null;
const probe = async () => (probeSrc ||= await fetch(new URL('visual-measure.js', import.meta.url)).then((r) => (r.ok ? r.text() : Promise.reject(new Error('visual-measure.js missing')))));
const visual = {
  /* measure the screen that is open now (after ui.open) */
  async measure() { const w = frame?.contentWindow; if (!w?.game?.root) return { ok: false, outcome: 'failed', reason: 'no game screen open' };
    const end = performance.now() + 6000; while (performance.now() < end) { const e = w.game.root, c = w.getComputedStyle(e); if (c.visibility === 'visible' && +c.opacity > .97) break; await sleep(100); } await sleep(200);
    const src = await probe(), r = JSON.parse(w.eval(`(() => { ${src}; const r = measure(); r.defects = classify(r); r.i18nMiss = [...(self.I18N_MISS || [])]; return JSON.stringify({ fsm: r.fsm, round: r.round, actor: r.actor, defects: r.defects, i18nMiss: r.i18nMiss, root: r.root }); })()`));
    const n = Object.entries(r.defects).filter(([k]) => k !== 'advisory').reduce((a, [, v]) => a + v.length, 0); /* advisory (small drawn targets) is reported, never failed */ return { ok: true, outcome: n ? 'defects' : 'clean', defectCount: n, advisoryCount: r.defects.advisory.length, ...r }; },
  /* open one state and measure it: check({map, players, at, r, lang, promos, view, flat}) */
  async check(o = {}) { const rules = o.at === 'rules'; /* at:'rules' = the map-rules / promo banner of round 1, opened over the auction */ const r = await ui.open({ flat: true, ...o, ...(rules ? { at: 'auction', r: 1 } : {}) }); if (!r.ok) return { ok: false, outcome: r.outcome, open: r, config: o };
    if (rules) { const d = frame.contentWindow.document; for (let t = 0; t < 20 && !d.querySelector('.rules17p:not(.out15)'); t++) { if (t === 2) d.querySelector('.rules17:not([aria-expanded="true"])')?.click(); await sleep(100); } await sleep(700); }
    return { config: o, ...(await visual.measure()) }; },
  /* a covering sample or the whole matrix: sweep({maps, players, promos:[false,true], lang:['en','de'], phases, rounds:{classic:[2,6], promos:[5,8]}, view, flat, limit}) -> counts + every defect row.
     Every state boots a game (about 4 s): the full matrix takes hours here, use `limit` or node tools/gm-visual.mjs (in the source bundle) for the whole thing. */
  async sweep({ maps = MAPS, players = [2, 3, 4, 5, 6], promos = [false, true], lang = ['en', 'de'], phases = Object.keys(PHASES), rounds = { classic: [2, 6], promos: [5, 8] }, view = 'ipad-pro-11', flat = true, limit = Infinity } = {}) {
    const counts = { states: 0, clean: 0, defects: 0, unreachable: 0, timeout: 0, failed: 0 }, rows = [], miss = new Set(); let k = 0;
    outer: for (const [i, map] of maps.entries()) for (const n of players) for (const pr of promos) for (const ph of phases) for (const r of ph === 'end' ? [0] : (pr ? rounds.promos : rounds.classic)) {
      if (counts.states >= limit) break outer; counts.states++; const o = { map, players: n, promos: pr, lang: lang[k++ % lang.length], at: ph, r: r || 2, view, flat, level: ['normal', 'hard', 'expert', 'easy'][(i + n) % 4], seed: pr ? 4242 : 54191 };
      let res; try { res = await visual.check(o); } catch (e) { res = { ok: false, outcome: 'failed', error: String(e.message || e).slice(0, 200) }; }
      const key = res.ok ? res.outcome === 'clean' ? 'clean' : 'defects' : ['unreachable', 'timeout'].includes(res.outcome) ? res.outcome : 'failed'; counts[key]++;
      if (res.ok) (res.i18nMiss || []).forEach((m) => miss.add(m)); if (key !== 'clean') rows.push({ config: o, outcome: res.outcome, defects: res.defects, error: res.error, open: res.open && { outcome: res.open.outcome, got: res.open.got } });
    }
    ui.close(); return { build: ROOT.href, renderer: flat ? 'flat' : '3d', counts, clean: counts.states > 0 && counts.clean === counts.states, untranslatedGerman: [...miss].slice(0, 200), rows };
  },
};
/* ---- fidelity: rendered visual quality. Deterministic scenes on the production renderer (fidelity.html: same board, shaders, bloom and
   grading as the game), measured from their own pixels and compared with approved reference pictures (fidelity/ref/). Same scenes and rules
   as node tools/gm-fidelity.mjs, which also films real game screens and the phase transition. A rule passing is not a verdict on craft: look at the pictures. */
const fidelity = {
  matrix: (o = {}) => fidMatrix(o).filter((s) => !s.kind), /* game-screen scenes need a browser tool's screenshot: use ui.open or the Node tool */
  rules: () => ({ diff: DIFF, source: 'fidelity-rules.js' }),
  references: () => fetch(new URL('fidelity/ref/index.json', import.meta.url)).then((r) => (r.ok ? r.json() : { missing: true })),
  recorded: () => fetch(new URL('fidelity/report.json', import.meta.url)).then((r) => (r.ok ? r.json() : { missing: true })),
  /* one scene: {scene, map, co, net, light, chroma, round, grain, 'L.halo': '1,1,1', ...}; {pictures:true} returns the PNG data URLs too */
  async scene(q = {}, { compare = 'on', pictures = false, id } = {}) { const qs = new URLSearchParams({ dpr: 1, ...q }); ui.close(); const f = document.createElement('iframe'); f.title = 'fidelity scene';
    Object.assign(f.style, { width: '1180px', height: '820px', border: '1px solid #888' }); document.getElementById('gamehost').replaceChildren(f); f.src = new URL('fidelity.html?' + qs, import.meta.url).href;
    const ok = await until(() => f.contentWindow?.__fid?.result, 60000); if (!ok) return { ok: false, outcome: 'timeout', spec: q };
    const w = f.contentWindow, r = JSON.parse(JSON.stringify(w.__fid.result)); r.id = id || [q.scene, q.map, q.light, q.net, q.co].filter(Boolean).join('-');
    const ref = new URL('fidelity/ref/' + refName(r.id, compare), import.meta.url).href; r.reference = (await fetch(ref, { method: 'HEAD' }).then((x) => x.ok, () => false)) ? { file: refName(r.id, compare), ...(await w.__fid.diff(ref, compare)) } : { file: refName(r.id, compare), missing: true };
    if (pictures) r.pictures = w.__fid.png; return r; },
  /* the matrix (quick: 18 scenes, ~4 s each) -> judged report: counts, six-company balance tables, findings */
  async run({ quick = true, only = '.', onProgress } = {}) { const S = fidelity.matrix({ quick }).filter((s) => new RegExp(only).test(s.id)), res = [];
    for (const [i, s] of S.entries()) { res.push(await fidelity.scene(s.q, { compare: s.compare, id: s.id })); onProgress?.(i + 1, S.length); }
    ui.close(); return fidJudge(res, { build: self.GM2_BUILD, browser: navigator.userAgent }); },
};
const P = () => frame?.contentWindow?.__gmaudit;
const perf = {
  stats: (since) => clean(P().stats(since)), reset: () => P().reset(),
  loseContext: async (restoreAfterMs = 400) => { const ids = P().loseContext(restoreAfterMs); await sleep(restoreAfterMs + 2500); return { lost: ids, after: clean(P().stats()), events: P().events.slice(-12) }; },
  /* {seconds, lossEvery}: play the real UI, drop the GPU context every `lossEvery` s, record how it recovered; returns frame stats before/after */
  async soak({ seconds = 180, lossEvery = 30 } = {}) { const t0 = performance.now(), losses = []; const timer = setInterval(() => { if (lossEvery) losses.push({ at: Math.round(performance.now() - t0), lost: P().loseContext(400) }); }, lossEvery * 1000);
    const run = await ui.autoplay({ seconds }); clearInterval(timer); const failure = diag.failure(); /* a soak is meant to run out its time: only a stall, a page error or a kept failure fails it */
    return { ok: run.outcome !== 'stalled' && run.outcome !== 'failed' && !failure, outcome: run.outcome === 'timeout' ? 'completed' : run.outcome, run, losses: losses.length, stats: clean(P().stats()), failure }; },
};

/* ---- diag ---- */
const norm = (S) => JSON.parse(JSON.stringify(S, (k, v) => (k === 'startEvents' || k === 'name' || k === 'co' ? undefined : v))); // names and company marks are display only
const diag = {
  package: (trigger) => clean(P().package(trigger || 'manual')),
  failure: () => { try { return JSON.parse(localStorage.getItem('aud:audit-failure') || 'null'); } catch { return null; } },   // the package the game kept when something failed
  clearFailure: () => localStorage.removeItem('aud:audit-failure'),
  download: (pkg = diag.package('manual'), name = `gm-audit-${pkg.build}-${Date.now()}.json`) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(pkg, null, 1)], { type: 'application/json' })); a.download = name; a.click(); return name; },
  /* replay a package's moves in the headless engine: tells whether the exact problem state is reproducible and where it diverges */
  async reproduce(pkg) { const r = pkg.replay; if (!r?.init || !r?.acts) return { ok: false, reason: 'package has no replay' }; let cfg = { map: r.map, players: r.init.n, seed: r.init.seed, levels: r.init.players.map((p) => p.ai), promos: r.init.promos || [] };
    if (A.hash(norm((await A.newGame(cfg)).init)) !== A.hash(norm(r.init))) cfg = { ...cfg, regions: r.init.regions }; // chosen regions change the random path, so pass them only when the seed alone does not give this start
    const x = await A.replay({ cfg, acts: r.acts }); return clean({ ok: x.ok, steps: x.steps, divergence: x.divergence, finalHash: x.finalHash, matchesSavedState: pkg.diag?.state ? A.hash(norm(x.game.S)) === A.hash(norm(pkg.diag.state)) : null, id: x.game.id }); },
};

/* ---- self-test: what an auditor runs first to see the interfaces work ---- */
async function selfTest({ ui: withUi = false } = {}) {
  /* each check returns [pass, detail]; it passes only when pass === true (audit 21 Dec: any returned object used to count as a pass) */
  const out = [], t = async (name, fn) => { const t0 = performance.now(); try { const [pass, detail] = await fn(); out.push({ name, ok: pass === true, ms: Math.round(performance.now() - t0), ...(detail !== undefined ? { detail } : {}) }); } catch (e) { out.push({ name, ok: false, error: String(e?.message || e) }); } };
  await t('rules for 19 maps load', async () => { let n = 0; for (const m of MAPS) if ((await engine.rules(m)).cities > 0) n++; return [n === MAPS.length && n === 19, n + ' maps']; });
  await t('full game replays to the same hash', async () => { const r = await sim.playGame({ map: 'au', players: 5, seed: 7, level: 'normal' }, { keep: true }); const p = await engine.replay(r.replay); return [p.ok === true && p.finalHash === r.finalHash, { finalHash: p.finalHash, want: r.finalHash }]; });
  await t('illegal action is refused with a reason', async () => { const g = await engine.newGame({ map: 'de', players: 3, seed: 5, levels: ['human', 'expert', 'expert'] }); const v = engine.validate(g.id, { type: 'PASS', pid: 2 }); return [v.ok === false && !!v.reason, v.reason ?? v]; });
  await t('AI decision has candidates and timing', async () => { const g = await engine.newGame({ map: 'de', players: 4, seed: 11, levels: ['expert', 'expert', 'expert', 'expert'] }); const d = await ai.decide(g.id, {}); return [d.legal === true && d.ms >= 0 && !!d.trace, { legal: d.legal, ms: d.ms }]; });
  await t('worker pool batch (4 games)', async () => { const r = await sim.batch({ maps: ['de', 'uk'], players: [3, 4], games: 4, level: 'normal' }); return [r.summary.finished === 4, r.summary]; });
  if (AI_VERSIONS[0] && A.AIS[AI_VERSIONS[0]]) await t('older AI version loads', () => [ai.versions().length > 1, ai.versions().length]);
  if (withUi) { await t('game screen opens with probe', async () => { const r = await ui.open({ map: 'de', players: 3, at: 'build', r: 2 }); return [r.ok === true && !!perf.stats().measured.frames, { outcome: r.outcome }]; });
    await t('context loss recovers', async () => { const r = await perf.loseContext(); return [r.after.measured.contextsAttachedNow >= 1 && r.events.some((e) => /restored|created/.test(e.kind)), { attached: r.after.measured.contextsAttachedNow }]; }); }
  const failed = out.filter((x) => !x.ok).length; return { build: self.GM2_BUILD, ok: failed === 0 && out.length > 0, outcome: failed ? 'failed' : 'passed', passed: out.length - failed, failed, tests: out };
}

window.GMAudit = { schema: 1, build: self.GM2_BUILD, engine, ai, sim, ui, visual, fidelity, perf, diag, selfTest, ready: true };
document.documentElement.dataset.auditReady = '1';
document.dispatchEvent(new CustomEvent('gmaudit-ready'));
