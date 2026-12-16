/* The endgame (DEC-136, "Scorecard"): the warning before a move ends the game, the notice when a rival ends it, and the ending
   itself: the colours come down over the last table, the game's record drops in row by row, the deciding row turns over, the
   winner's column takes the stage and draws back into the end screen (standings, grid on the map, highlights, poster). */
import { W, H, C, FT, clamp, lerp, seg, MECH, E, knock, mix, fit, text, fitSize, clip, rise, paper, thin, ORD, plural, L, endgameCheck, copy, noticeDraw, highlights, gridMap, statCell, poster, crown } from './endkit.js';
import { CO_BH } from './tokens.js';
import { PERSONAS, personaOf } from './ai15.js';
import { DE } from '../../studio/state.js';
import { D } from '../../studio/director.js';
import { RES } from './tokens.js';
import { tr } from './i18n.js';

export { endgameCheck };

/* ---------- the model the drawing reads, from the live game ---------- */
export function model(Cx, { trig = null, level = null, scen = null } = {}) {
  const S = Cx.ES, E2 = Cx.E, solo = S.players.filter(p => !p.ai).length < 2;
  const cities = Object.fromEntries(DE.cities.map(c => [c.id, { ...c, name: c.name, inPlay: S.regions.includes(c.reg) }]));
  const land = DE.land.slice().sort((a, b) => b.length - a.length), xs = land.flat().map(p => p[0]), ys = land.flat().map(p => p[1]);
  const rec = S.players.map(() => ({ earned: 0, fuel: 0, built: [] }));
  for (const L of Cx.log || []) for (const e of L.ev || []) { const r = rec[e.pid]; if (!r) continue;
    if (e.type === 'IncomePaid') r.earned += e.income; if (e.type === 'ResourcesBought') r.fuel += RES.reduce((a, x) => a + (e.got?.[x] || 0), 0); if (e.type === 'CityConnected') r.built[L.round] = (r.built[L.round] || 0) + 1; }
  const order = S.ranking || Cx.Q.rankPlayers(S), lim = E2.queries.rules(S).end, word = (s) => L(s, tr(s) || s);
  const players = S.players.map((p, i) => { const k = CO_BH[p.co], powered = S.fsm === 'GAME_OVER' ? p.lastPowered : 0;
    /* total cities per round, counted back from today so a game resumed without its log still adds up */
    const hist = []; let n = p.cities.length; for (let r = S.round; r >= 1; r--) { hist[r - 1] = n; n -= rec[i].built[r] || 0; }
    return { i, co: p.co, you: i === 0 && solo, name: i === 0 && solo ? L('You', 'Du') : word(k.name), colour: word(k.name), col: k.col, ink: k.ink, rank: order.indexOf(i) + 1, powered, built: p.cities.length, money: p.money, hist, earned: rec[i].earned, fuel: rec[i].fuel,
      links: p.links.map(l => l.slice()), persona: p.ai ? PERSONAS[personaOf(S, i)]?.[L('en', 'name')] : null,
      /* the engine counts how many cities are powered, not which: the first ones connected are drawn as the powered ones */
      cities: p.cities.map((c, j) => ({ ...cities[c], id: c, powered: j < powered })) }; });
  const ranking = order.map(i => players[i]), winner = ranking[0], level2 = ranking.filter(p => p.powered === winner.powered);
  const M = { map: (DE.id || 'map'), mapName: word(DE.name || ''), level, scen, n: players.length, round: S.round, end: lim, players, ranking, winner, cities, land, landLo: land.filter(p => p.length > 8).map(p => thin(p, 16)),
    box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], tie: level2.length > 1 ? { level: winner.powered, players: level2 } : null,
    headline: winner.you ? [L('You', 'Du'), L('win', 'gewinnst')] : [...winner.colour.split(/(?<=&) /), L('wins', 'gewinnt')],
    strip: [...players.filter(p => p.i !== 0), players[0]] };
  if (trig) M.trig = { ...trig, by: players[trig.pid], cityName: cities[trig.city]?.name || null, after: trig.after.map(i => players[i]) };
  return M;
}

/* ---------- the stage: a canvas of 1180×820 and the DOM that belongs to it ---------- */
function stage(host, cls) {
  const el = document.createElement('div'); el.className = `eg15 ${cls}`; el.innerHTML = '<div class="eg15-box"><canvas></canvas></div>';
  const box = el.firstChild, cv = box.firstChild, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); host.appendChild(el);
  let raf = 0; return { el, box, g,
    /* draw(t) every frame up to dur, then end() once; a tap on Skip jumps there */
    run(dur, draw, end) { cancelAnimationFrame(raf); const t0 = performance.now(); let over = false;
      const at = (t) => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); draw(t); };
      const finish = () => { if (over) return; over = true; cancelAnimationFrame(raf); at(dur); end?.(); };
      const step = (now) => { const t = (now - t0) / 1000; if (t >= dur) return finish(); at(t); raf = requestAnimationFrame(step); };
      if (D.reduced) finish(); else { at(0); raf = requestAnimationFrame(step); } return finish; },
    paint(draw) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); draw(); },
    destroy() { cancelAnimationFrame(raf); el.remove(); } };
}
const btn = (label, cls, onclick) => { const b = document.createElement('button'); b.textContent = label; b.className = cls; b.onclick = onclick; return b; };

/* ---------- the notice. own: true asks Continue or Cancel; false tells, with one key. Resolves true to go on ---------- */
export function endNotice(host, Cx, trig) {
  return new Promise(res => {
    const M = model(Cx, { trig }), x = copy(M), st = stage(host, 'eg15-nt');
    st.run(1.6, (t) => noticeDraw(st.g, t, M));
    const d = document.createElement('div'); d.className = 'eg15-dlg'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', x.title);
    d.innerHTML = `<h2>${x.title}</h2><p>${x.why}</p><ol>${x.next.map((s, i) => `<li><b>${i + 1}</b><span>${s}</span></li>`).join('')}</ol><p class="nb">${x.nb}</p><div class="b"></div>`;
    const done = (v) => { st.destroy(); res(v); };
    const go = btn(x.ok, 'go', () => done(true)); d.lastChild.appendChild(go); let no = null; if (x.no) d.lastChild.appendChild(no = btn(x.no, 'no', () => done(false)));
    st.box.appendChild(d); d.onkeydown = (e) => { if (e.key === 'Escape' && no) done(false); };
    if (!D.reduced) [...d.children].forEach((e, i) => e.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(14px)' }, { clipPath: 'inset(-4px)', transform: 'none' }], { duration: 340, delay: 1000 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    setTimeout(() => (no || go).focus({ preventScroll: true }), D.reduced ? 0 : 1100);
  });
}

/* ---------- the record, in columns ---------- */
const GW = 248, FALL = 1.15;
const equal = (M) => M.strip.map((_, i) => [GW + i * (W - GW) / M.n, (W - GW) / M.n]);
const column = (g, p, x, w, h) => { if (h <= 0) return; g.fillStyle = p.col; g.fillRect(x, 0, w + .6, h); clip(g, x, 0, w, h, () => text(g, p.name, x + 14, h - 762, { size: Math.min(40, fitSize(g, p.name, w - 24, 40)), col: p.ink })); };
/* 0 → FALL: the colours come down from the player cards; then the ink gutter pushes in and they make room */
function arrive(g, t, M) {
  const k = E(t, FALL, FALL + .7), eq = equal(M);
  M.strip.forEach((p, i) => { const x = lerp(i * W / M.n, eq[i][0], k), w = lerp(W / M.n, eq[i][1], k), h = H * E(t, .05 + i * .06, .75 + i * .06);
    column(g, p, x, w, h); if (h > 0 && k < 1) { const a = 1 - k; text(g, p.built, x + 14, h - 640, { size: Math.min(120, w * .5), col: p.ink, a }); text(g, L('cities connected', 'Städte am Netz'), x + 14, h - 610, { size: 15, font: FT, weight: 600, col: p.ink, a }); } });
  if (k > 0) { g.fillStyle = C.ink; g.fillRect(-GW * (1 - k), 0, GW, H); }
}
const rows = () => [{ label: [L('Income', 'Ein-'), L('earned', 'nahmen')], v: p => p.earned, f: v => `€${v}` }, { label: [L('Fuel', 'Brennstoff'), L('bought', 'gekauft')], v: p => p.fuel }, { label: [L('Biggest', 'Größter'), L('build', 'Ausbau')], v: p => p.hist.reduce((m, x, r) => Math.max(m, x - (p.hist[r - 1] || 0)), 0), f: v => `+${v}` }, { label: [L('Cities', 'Städte'), L('connected', 'am Netz')], v: p => p.built }];
const STEP = 1.15, T2 = .25 + 4 * STEP, TF = T2 + .9, RECORD = TF + 2.6, RH = 112;
function record(g, t, M) {
  const ws = equal(M); M.strip.forEach((p, i) => column(g, p, ...ws[i], H));
  g.fillStyle = C.ink; g.fillRect(0, 0, GW, H); text(g, t < T2 ? L('the record', 'die Bilanz') : L('what decides:', 'es zählt:'), 20, 750, { size: 19, font: FT, weight: 600, col: C.paper });
  rows().forEach((r, k) => { const at = .25 + k * STEP, q = E(t, at, at + .4), y = 92 + k * RH; if (q <= 0) return; const best = Math.max(...M.players.map(r.v));
    g.fillStyle = C.paper; g.fillRect(20, y, (GW - 40) * q, 2); r.label.forEach((l, j) => text(g, l, 20, y + 36 + j * 28, { size: 25, col: C.paper, a: q }));
    M.strip.forEach((p, i) => { const [x, w] = ws[i], a = E(t, at + i * .05, at + i * .05 + .4), v = r.v(p), s = r.f ? r.f(v) : String(v), top = v === best && t > at + .6, size = Math.min(52, fitSize(g, s, w - 34, 52));
      clip(g, x, y, w, RH, () => { const dy = (1 - a) * -RH; g.fillStyle = p.ink; g.globalAlpha = .5; g.fillRect(x + 12, y + dy, w - 24, 2); g.globalAlpha = 1; if (top) { g.fillStyle = p.ink; g.fillRect(x + 8, y + 18 + dy + knock(t - at - .6, 4), w - 16, 72); } text(g, s, x + w / 2, y + 54 + dy + size * .37, { size, col: top ? p.col : p.ink, align: 'center' }); }); }); });
  const q = E(t, T2, T2 + .4), y = 92 + 4 * RH; if (q <= 0) return;
  g.fillStyle = C.yellow; g.fillRect(20, y, (GW - 40) * q, 6); [L('Cities', 'Städte'), L('powered', 'versorgt')].forEach((l, j) => text(g, l, 20, y + 52 + j * 40, { size: 36, col: C.paper, a: q }));
  M.strip.forEach((p, i) => { const [x, w] = ws[i], a = E(t, TF, TF + .55); g.fillStyle = p.ink; g.fillRect(x + 12, y, (w - 24) * q, 6); if (a > 0) rise(g, p.powered, x + w / 2, y + 150, a, { size: Math.min(150, w * .68), col: p.ink, align: 'center' });
    const c = E(t, TF + .8, TF + 1.2); if (M.tie && M.tie.players.includes(p) && c > 0) rise(g, `€${p.money}`, x + w / 2, 790, c, { size: Math.min(36, w / 4.2), col: p.ink, align: 'center' }); });
}

/* ---------- the end screen ---------- */
function finale(g, t, M) {
  const w = M.winner, ink = w.ink, c = E(t, 0, .75), pw = lerp(W, 370, c); paper(g);
  if (c > .5) {
    gridMap(g, M, [748, 30, 400, 545], seg(t, .6, 2.6));
    M.ranking.forEach((p, i) => { const q = E(t, .7 + i * .1, 1.2 + i * .1); if (q <= 0) return; const rh = Math.min(104, 545 / M.n), y = 36 + i * rh, bw = Math.max(150, 330 * p.powered / Math.max(1, w.powered)), bh = rh - 46, sub = `${L('of', 'von')} ${p.built} · €${p.money}${p.persona ? ` · ${p.persona}` : ''}`;
      clip(g, 385, y, 350 * q, rh, () => { text(g, L(ORD[i], `${i + 1}.`), 392, y + 16, { size: 15, col: C.ink }); g.fillStyle = p.col; g.fillRect(392, y + 22, bw, bh); text(g, p.name, 404, y + 22 + bh / 2 + 8, { size: Math.min(22, fitSize(g, p.name, bw - 60, 22)), col: p.ink });
        text(g, p.powered, 392 + bw - 10, y + 22 + bh / 2 + 11, { size: 30, col: p.ink, align: 'right' }); text(g, sub, 392, y + rh - 8, { size: 14, font: FT, weight: 500, col: C.ink2 }); }); });
    highlights(M).forEach((s, i) => statCell(g, s, 385 + i * 194, 612, 194, seg(t, 1.5 + i * .12, 2 + i * .12)));
  }
  g.fillStyle = w.col; g.fillRect(0, 0, pw, H);
  const a = E(t, .45, 1.0, x => x); if (a <= 0) return;
  const words = M.headline.map(s => s.toUpperCase()), size = Math.min(150, ...words.map(s => fitSize(g, s, 310, 150)));
  words.forEach((s, i) => rise(g, s, 30, 44 + size * .8 + i * size * .88, a, { size, col: ink }));
  rise(g, w.powered, 30, 660, a, { size: 250, col: ink });
  rise(g, L('cities powered', 'Städte versorgt'), 32, 700, a, { size: 27, font: FT, weight: 600, col: ink });
  rise(g, M.tie ? L(`Level on ${M.tie.level}: cash decided.`, `${M.tie.level} zu ${M.tie.level}: Geld entscheidet.`) : `${L(`in ${plural(M.round, 'round')}`, `in ${M.round} Runden`)}${M.level ? ` · ${M.level}` : ''}`, 32, 734, a, { size: 20, font: FT, weight: 500, col: ink });
  if (M.scen) rise(g, `${M.scen.name}: ${M.scen.ok ? L('achieved', 'geschafft') : L('missed', 'verfehlt')}`, 32, 766, a, { size: Math.min(20, fitSize(g, `${M.scen.name}: achieved  `, 310, 20)), font: FT, weight: 600, col: ink });
}
/* the winner's column takes the stage, its name lands, and it draws back */
const TR = FALL + .8 + RECORD, TC = TR + 2.9, DUR = TC + 3;
function ending(g, t, M) {
  if (t >= TC) return finale(g, t - TC, M);
  if (t < FALL + .8) return arrive(g, t, M);
  record(g, Math.min(t - FALL - .8, RECORD), M);
  if (t < TR) return; const u = t - TR, k = E(u, 0, .65), [x, w] = equal(M)[M.strip.indexOf(M.winner)];
  g.fillStyle = M.winner.col; g.fillRect(lerp(x, 0, k), 0, lerp(w, W, k), H); if (u > .45) crown(g, M, u - .45, { drop: true });
}

/* ---------- the mounted screen ---------- */
export function mountEnding(host, { C: Cx, level = null, scen = null, onAgain, onStats } = {}) {
  const M = model(Cx, { level, scen }), st = stage(host, 'eg15-end'); let mapOnly = false;
  const final = () => st.paint(() => { if (!mapOnly) return ending(st.g, DUR, M); paper(st.g); gridMap(st.g, M, [40, 30, 1100, 700], 1, 1.3); });
  const say = document.createElement('div'); say.className = 'eg15-sr'; say.setAttribute('role', 'status'); st.el.appendChild(say);
  const skip = btn(L('Skip', 'Überspringen'), 'eg15-skip', () => finish()), acts = document.createElement('div'); acts.className = 'eg15-acts';
  const map = btn(L('See the final map', 'Die Schlusskarte ansehen'), '', () => { mapOnly = !mapOnly; map.textContent = mapOnly ? L('Back to the result', 'Zurück zum Ergebnis') : L('See the final map', 'Die Schlusskarte ansehen'); final(); });
  acts.append(btn(L('Play again', 'Noch einmal'), 'go', () => onAgain?.()), map, btn(L('Save as poster', 'Als Plakat speichern'), '', (e) => poster(M, e.currentTarget)), btn(L('Statistics', 'Statistik'), '', () => onStats?.(st.box)));
  st.box.appendChild(skip);
  const finish = st.run(DUR, (t) => ending(st.g, t, M), () => { skip.remove(); st.box.appendChild(acts);
    say.textContent = `${M.headline.join(' ')}. ` + M.ranking.map(p => `${p.rank}. ${p.name}: ${L(`${plural(p.powered, 'city')} powered`, `${p.powered} Städte versorgt`)}, €${p.money}.`).join(' '); acts.firstChild.focus({ preventScroll: true }); });
  return { root: st.el, kind: 'win', destroy: () => st.destroy() };
}
