/* The endgame's drawing kit: copied once from the approved Endgame Design Studio (DEC-136), now the game's own. One 2D canvas,
   every frame a pure function of t. */
export const W = 1180, H = 820;
export const C = { paper: '#EEEDE8', paper2: '#E3E0D7', paper3: '#D5D1C6', stone: '#B3AD9F', grey: '#6A665F', ink: '#161616', ink2: '#3A3936', red: '#D7301F', yellow: '#F1BE00', blue: '#1E4D9F', white: '#FFFFFF' };
export const FD = "Futura, 'Futura PT', 'Century Gothic', 'Avenir Next', sans-serif", FT = "Barlow, 'Avenir Next', sans-serif", FN = "'IBM Plex Mono', 'SF Mono', ui-monospace, monospace";

/* ---------- time ---------- */
export const clamp = (k, a = 0, b = 1) => k < a ? a : k > b ? b : k, lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
export const bez = (x1, y1, x2, y2) => (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, u = x; const f = (p, q, s) => 3 * (1 - s) ** 2 * s * p + 3 * (1 - s) * s * s * q + s ** 3;
  for (let i = 0; i < 22; i++) { u = (a + b) / 2; if (f(x1, x2, u) < x) a = u; else b = u; } return f(y1, y2, u); };
/* MECH: the approved direction for GM2 motion (DEC-118). DRAW: the opening's pen. DROP: free fall. */
export const MECH = bez(.7, 0, .2, 1), DRAW = bez(.16, 1, .3, 1), OUT = (k) => 1 - (1 - clamp(k)) ** 3, IN = (k) => clamp(k) ** 3, IO = (k) => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, DROP = (k) => clamp(k) ** 2;
/* eased segment: E(t, from, to, ease) runs 0 → 1 */
export const E = (t, a, b, e = MECH) => e(seg(t, a, b));
/* step response of a damped spring: 0 at s = 0, settles on 1. f in Hz, z = damping (1 = no overshoot) */
export const spring = (s, f = 2.2, z = .45) => { if (s <= 0) return 0; const w = 2 * Math.PI * f; if (z >= 1) return 1 - Math.exp(-w * s) * (1 + w * s); const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + z * w / d * Math.sin(d * s)); };
/* a knock: a short decaying push after something heavy lands (px) */
export const knock = (s, px = 4, f = 9) => s <= 0 || s > .5 ? 0 : px * Math.exp(-s * 11) * Math.sin(2 * Math.PI * f * s);

/* ---------- colour ---------- */
const hx = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const alpha = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${clamp(a)})`; };

/* fewer points for drawings that repeat the coast many times */
export const thin = (p, d) => { const o = [p[0]]; for (const q of p) { const l = o[o.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > d) o.push(q); } return o; };

/* map plan coordinates into a rectangle, aspect kept, centred */
export function fit(M, [bx, by, bw, bh]) { const [x0, y0, x1, y1] = M.box, s = Math.min(bw / (x1 - x0), bh / (y1 - y0)), ox = bx + (bw - (x1 - x0) * s) / 2, oy = by + (bh - (y1 - y0) * s) / 2; const f = (x, y) => [ox + (x - x0) * s, oy + (y - y0) * s]; f.s = s; return f; }
/* ---------- drawing ---------- */
export const poly = (g, pts, close = true) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };
export const landPath = (g, P, land) => { g.beginPath(); for (const pl of land) { pl.forEach(([x, y], i) => { const q = P(x, y); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); } };
/* a line drawn up to k of its length; pts is a polyline */
export function trace(g, pts, k) { if (k <= 0 || pts.length < 2) return; const L = []; let sum = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); sum += d; }
  let left = sum * clamp(k); g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < L.length && left > 0; i++) { const q = Math.min(1, left / (L[i] || 1)); g.lineTo(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)); left -= L[i]; } g.stroke(); }
/* text. o: size, font (FD|FT|FN), weight, col, align, base, track (px), up (capitals), stroke (outline width instead of a fill), a (opacity) */
export function text(g, s, x, y, o = {}) { const { size = 16, font = FD, weight = 700, col = C.ink, align = 'left', base = 'alphabetic', track = 0, up = false, stroke = 0, a = 1 } = o; if (a <= 0) return 0; s = String(s); if (up) s = s.toUpperCase();
  g.save(); g.globalAlpha *= a; g.font = `${weight} ${size}px ${font}`; g.textBaseline = base; g.textAlign = 'left'; const ch = track ? [...s] : [s], ws = ch.map(c => g.measureText(c).width + track), w = ws.reduce((p, q) => p + q, 0) - track;
  let px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; if (stroke) { g.strokeStyle = col; g.lineWidth = stroke; g.lineJoin = 'miter'; g.miterLimit = 3; } else g.fillStyle = col;
  ch.forEach((c, i) => { stroke ? g.strokeText(c, px, y) : g.fillText(c, px, y); px += ws[i]; }); g.restore(); return w; }
export function textW(g, s, { size = 16, font = FD, weight = 700, track = 0, up = false } = {}) { g.save(); g.font = `${weight} ${size}px ${font}`; s = String(s); if (up) s = s.toUpperCase(); const w = g.measureText(s).width + track * ([...s].length - 1); g.restore(); return w; }
/* the largest size at which s fits into w (and at most max) */
export const fitSize = (g, s, w, max, o = {}) => Math.min(max, 100 * w / textW(g, s, { ...o, size: 100 }));
/* clip to a rectangle while fn draws: the mask for wipes and letters rising out of a line */
export const clip = (g, x, y, w, h, fn) => { if (w <= 0 || h <= 0) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
/* letters rise one after another out of their own line (P-M17). k 0 → 1 over the whole word */
export function rise(g, s, x, y, k, o = {}) { const ch = [...(o.up ? String(s).toUpperCase() : String(s))], n = ch.length, size = o.size || 16; let px = x; const ws = ch.map(c => textW(g, c, { ...o, up: false }) + (o.track || 0)); if (o.align === 'right') px -= ws.reduce((a, b) => a + b, 0) - (o.track || 0); if (o.align === 'center') px -= (ws.reduce((a, b) => a + b, 0) - (o.track || 0)) / 2;
  ch.forEach((c, i) => { const q = MECH(clamp(k * (1 + .12 * (n - 1)) - .12 * i)); if (q > 0) clip(g, px - size * .06, y - size * .86, ws[i] + size * .12, size * 1.12, () => text(g, c, px, y + (1 - q) * size * 1.1, { ...o, up: false, align: 'left', track: 0 })); px += ws[i]; }); return px - x; }
/* a soft contact shadow, one blurred sprite made once and stretched: cheap at any size */
let SOFT; export function soft(g, x, y, w, h, a = .3) { if (a <= 0 || w <= 0 || h <= 0) return; if (!SOFT) { SOFT = document.createElement('canvas'); SOFT.width = SOFT.height = 128; const s = SOFT.getContext('2d'); s.shadowColor = '#000'; s.shadowBlur = 26; s.shadowOffsetX = 400; s.fillStyle = '#000'; s.fillRect(28 - 400, 28, 72, 72); }
  g.save(); g.globalAlpha *= a; g.drawImage(SOFT, x - w * .39, y - h * .39, w * 1.78, h * 1.78); g.restore(); }
/* flat side view of a piece with the same material: face, light top edge, shaded foot */
export function slab(g, x, y, w, h, col, { r = 0 } = {}) { if (w <= 0 || h <= 0) return; g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = alpha('#FFFFFF', .28); g.fillRect(x, y, w, Math.min(2, h / 3)); g.fillStyle = alpha('#000000', .16); g.fillRect(x, y + h - Math.min(3, h / 3), w, Math.min(3, h / 3)); }
export const paper = (g, col = C.paper) => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
export const photo = (g, im, a = 1) => { if (a <= 0 || !im) return; g.save(); g.globalAlpha *= a; g.drawImage(im, 0, 0, W, H); g.restore(); };
export const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
export const plural = (n, a, b = a === 'city' ? 'cities' : a + 's') => `${n} ${n === 1 ? a : b}`;

/* the screens are drawn, so the game's text translator cannot reach them: each string carries its German */
export const L = (en, de) => document.documentElement.lang === 'de' ? de : en;

/* ---------- the rule: would this action end the game? ---------- */
const end = (E, S) => E.queries.rules(S).end;
const most = (S) => Math.max(...S.players.map(p => p.cities.length));
const canPower = (E, S, p) => { const o = E.queries.powerOptions(S, p, E.queries.bestPower(S, p)); return o ? o.powered : 0; };

/* Would this action trigger the end? null = no. Ask before E.apply: Cancel means not applying it. The same result, kept
   from a rival's action, is what the notice tells everyone else. */
export function endgameCheck(E, S, a) {
  if (S.fsm !== 'PHASE_4_BUILD_CITIES' || a?.type !== 'BUILD' || !E.validate(S, a).ok) return null;
  const after = S.seq.slice(S.seqIdx + 1), p = S.players[a.pid], list = a.cities || [], lim = end(E, S);
  if (most(S) >= lim) return null; // already triggered this phase
  if (p.cities.length + list.length >= lim) { const T = E.apply(S, a).state, q = T.players[a.pid]; // apply works on a copy
    return { kind: 'cities', pid: a.pid, city: list[lim - p.cities.length - 1], count: p.cities.length + list.length, end: lim, after, power: canPower(E, T, q) }; }
  /* the quiet end: the last builder of the phase passes and nobody has built for three rounds */
  const tot = S.players.reduce((x, q) => x + q.cities.length, 0) + list.length;
  if (!after.length && tot === S.lastTot && E.queries.idleEnd(S, S.idle + 1)) return { kind: 'idle', pid: a.pid, city: null, count: most(S), end: lim, after, power: canPower(E, S, p) };
  return null;
}

/* ---------- words: what the rules say, nothing about who is ahead ---------- */
const list = (ps) => { const n = [...ps].sort((a, b) => b.you - a.you).map(p => p.you ? L('You', 'Du') : p.name); return n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + L(' and ', ' und ') + (n.at(-1) === 'You' ? 'you' : n.at(-1) === 'Du' ? 'du' : n.at(-1)); };
export function copy(M) { const T = M.trig, by = T.by, own = by.you, idle = T.kind === 'idle', k = T.after.length, one = k === 1 && !T.after[0].you; const ord = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const cap = (s) => s[0].toUpperCase() + s.slice(1), all = T.power >= T.count;
  return { title: idle ? L('The game ends now', 'Das Spiel endet jetzt') : own ? L('This ends the game', 'Das beendet das Spiel') : L(`${by.name} ends the game`, `${by.name} beendet das Spiel`),
    why: idle ? L('Nobody has connected a city for many rounds, so the game is counted now.', 'Seit vielen Runden hat niemand eine Stadt angeschlossen, deshalb wird jetzt gewertet.') : own ? L(`${T.cityName} is your ${ord(T.end)} city. Connecting it makes this the last round.`, `${T.cityName} ist deine ${T.end}. Stadt. Mit ihr wird dies die letzte Runde.`) : L(`${by.name} has connected ${T.cityName}, its ${ord(T.end)} city. This is the last round.`, `${by.name} hat ${T.cityName} angeschlossen, die ${T.end}. Stadt. Dies ist die letzte Runde.`),
    next: [k ? L(`${cap(list(T.after))} still ${one ? 'builds' : 'build'}.`, `${cap(list(T.after))} ${one ? 'baut' : T.after.length === 1 ? 'baust' : 'bauen'} noch.`) : L('Nobody builds after this.', 'Danach baut niemand mehr.'), L('Every company powers its cities once. No more income.', 'Jede Firma versorgt ihre Städte einmal. Kein Einkommen mehr.'), L('Most cities powered wins. If level, most cash.', 'Die meisten versorgten Städte gewinnen. Bei Gleichstand das meiste Geld.')],
    nb: idle ? L('Nobody has won yet. The final power count decides.', 'Noch hat niemand gewonnen. Die letzte Wertung entscheidet.') : own ? L(`Ending the game does not mean winning it. You can power ${all ? `all ${T.count}` : T.power} of your ${T.count} cities.`.replace(/all (\d+) of your \d+ cities/, 'all $1 of your cities'), `Das Spiel zu beenden heißt nicht, es zu gewinnen. Du kannst ${all ? `alle ${T.count}` : `${T.power} von ${T.count}`} Städten versorgen.`) : L(`${by.name} has not won yet. The final power count decides.`, `${by.name} hat noch nicht gewonnen. Die letzte Wertung entscheidet.`),
    ok: !own && T.after.some(p => p.you) ? L('To my last build', 'Zu meinem letzten Bauzug') : L('Continue', 'Weiter'), no: own ? L('Cancel', 'Abbrechen') : null }; }

/* ---------- the notice (Every Sheet style) ---------- */
const INK = C.ink;
export const noticeDraw = (g, t, M) => { const R = M.round, TR = M.trig, step = Math.min(3, 24 / R), SH = [14, 22, 452, 760];
  const idle = TR.kind === 'idle' || !TR.city, byc = TR.by.col, f = fit(M, [44, 52, 240, 232]);
  for (let i = R; i >= 0; i--) { const a = i === 0 ? .3 : (R - i) / R * .2, k = E(t, a, a + .75); if (k <= 0) continue; const o = i * step;
    g.save(); g.translate(14 + o - 540 * (1 - k), 782 + o); g.rotate(-2 * Math.PI / 180 * (1 - k)); g.translate(-14, -782);
    g.fillStyle = i === 0 ? '#FBFAF7' : C.paper; g.fillRect(SH[0], SH[1], SH[2], SH[3]); g.strokeStyle = i === 0 ? INK : alpha(INK, .6); g.lineWidth = i === 0 ? 2 : 1; g.strokeRect(SH[0], SH[1], SH[2], SH[3]);
    if (i === 0) { const km = E(t, .7, 1.15), kd = seg(t, 1.05, 1.4), cityP = TR.city && TR.by.cities.find(c => c.id === TR.city);
      g.lineJoin = 'miter'; const outl = (dx, dy, a2) => { g.strokeStyle = alpha(INK, a2); g.lineWidth = 1; for (const pl of M.landLo) { const pts = pl.map(([x, y]) => { const q = f(x, y); return [q[0] + dx, q[1] + dy]; }); pts.push(pts[0]); trace(g, pts, km); } };
      if (idle) { outl(30, 18, .35); outl(15, 9, .5); outl(0, 0, .8); } else outl(0, 0, .8);
      if (!idle) { const P = (c) => f(c.x, c.y); g.lineWidth = 1; g.strokeStyle = alpha(INK, .35);
        for (const p of M.players) if (p !== TR.by) { g.beginPath(); for (const [a, b] of p.links) { const A = M.cities[a], B = M.cities[b]; if (!A || !B) continue; g.moveTo(...f(A.x, A.y)); g.lineTo(...f(B.x, B.y)); } g.globalAlpha = km; g.stroke(); g.globalAlpha = 1; }
        g.strokeStyle = byc; g.lineWidth = 2.2; g.beginPath(); for (const [a, b] of TR.by.links) { const A = M.cities[a], B = M.cities[b]; if (!A || !B || a === TR.city || b === TR.city) continue; g.moveTo(...f(A.x, A.y)); g.lineTo(...f(B.x, B.y)); } g.globalAlpha = km; g.stroke(); g.globalAlpha = 1;
        g.fillStyle = byc; for (const c of TR.by.cities) { if (c.id === TR.city) continue; const q = P(c); g.fillRect(q[0] - 3.5, q[1] - 3.5, 7 * km, 7 * km); }
        if (cityP && kd > 0) { const q = P(cityP), dy = -(1 - DROP(kd)) * 150 + knock(t - 1.4, 3), s = 13; g.strokeStyle = byc; g.lineWidth = 2.2; g.beginPath(); for (const [a, b] of TR.by.links) { const A = M.cities[a], B = M.cities[b]; if (!A || !B) continue; if (a === TR.city || b === TR.city) { g.moveTo(...f(A.x, A.y)); g.lineTo(...f(B.x, B.y)); } } g.globalAlpha = seg(t, 1.4, 1.6); g.stroke(); g.globalAlpha = 1;
          g.fillStyle = byc; g.fillRect(q[0] - s / 2, q[1] - s / 2 + dy, s, s); g.fillStyle = alpha('#FFFFFF', .35); g.fillRect(q[0] - s / 2, q[1] - s / 2 + dy, s, 2);
          if (t > 1.42) text(g, TR.cityName, q[0] + 12, q[1] + 24 > 282 ? q[1] - 10 : q[1] + 24, { size: 15, font: FT, weight: 600, a: seg(t, 1.42, 1.55) }); } }
      /* title block */
      g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(310, 50, 136, 96); g.beginPath(); g.moveTo(310, 112); g.lineTo(446, 112); g.stroke(); text(g, R, 438, 101, { size: 50, align: 'right' }); text(g, L('Last sheet', 'Letztes Blatt'), 322, 135, { size: 16, font: FT, weight: 600, col: INK }); }
    g.restore(); } };


/* ---------- highlights, grid and poster ---------- */
/* ---------- highlights, from the game's own record ---------- */
export function highlights(M) {
  const top = (f) => M.players.map(p => ({ p, v: f(p) })).sort((a, b) => b.v.n - a.v.n)[0];
  const big = top(p => p.hist.reduce((m, v, r) => { const d = v - (p.hist[r - 1] || 0); return d > m.n ? { n: d, r: r + 1 } : m; }, { n: 0, r: 1 }));
  const inc = top(p => ({ n: p.earned })), fuel = top(p => ({ n: p.fuel }));
  let lead = null, changes = 0; for (let r = 0; r < M.round; r++) { const m = Math.max(...M.players.map(p => p.hist[r] || 0)), who = M.players.filter(p => (p.hist[r] || 0) === m); if (who.length === 1 && who[0] !== lead) { if (lead) changes++; lead = who[0]; } }
  return [{ label: L('Biggest build', 'Größter Ausbau'), value: `+${big.v.n}`, note: `${big.p.name}, ${L('round', 'Runde')} ${big.v.r}`, col: big.p.col },
    { label: L('Most income', 'Meiste Einnahmen'), value: `€${inc.v.n}`, note: inc.p.name, col: inc.p.col },
    { label: L('Most fuel bought', 'Meister Brennstoff'), value: `${fuel.v.n}`, note: `${fuel.p.name}, ${L('units', 'Einheiten')}`, col: fuel.p.col },
    { label: L('Lead changes', 'Führungswechsel'), value: `${changes}`, note: L(`in ${plural(M.round, 'round')}`, `in ${M.round} Runden`), col: C.ink }];
}

/* ---------- the grid on the map ---------- */
export function gridMap(g, M, box, k, wide = 1) {
  const f = fit(M, box); g.save(); g.lineJoin = 'round';
  g.translate(0, 9); landPath(g, f, M.land); g.fillStyle = C.paper3; g.fill(); g.translate(0, -9); landPath(g, f, M.land); g.fillStyle = C.paper2; g.fill(); g.strokeStyle = INK; g.lineWidth = 2 * wide; g.stroke();
  const line = (a, b, q) => { const A = M.cities[a], B = M.cities[b]; if (!A || !B || q <= 0) return; const [x, y] = f(A.x, A.y), [u, v] = f(B.x, B.y); g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, u, q), lerp(y, v, q)); g.stroke(); };
  for (const p of M.players) if (p !== M.winner) { g.strokeStyle = alpha(p.col, .55); g.lineWidth = 2 * wide; for (const [a, b] of p.links) line(a, b, seg(k, 0, .4)); }
  const w = M.winner, n = w.links.length || 1;
  g.strokeStyle = w.col; g.lineWidth = 7 * wide; w.links.forEach(([a, b], i) => line(a, b, seg(k, .25 + .5 * i / n, .25 + .5 * (i + 1.5) / n)));
  g.strokeStyle = w.col === C.yellow ? INK : C.yellow; g.lineWidth = 2.2 * wide; w.links.forEach(([a, b]) => line(a, b, seg(k, .75, 1)));
  for (const p of M.players) if (p !== w) for (const c of p.cities) { const [x, y] = f(c.x, c.y); g.fillStyle = p.col; g.fillRect(x - 3 * wide, y - 3 * wide, 6 * wide, 6 * wide); }
  w.cities.forEach((c, i) => { const q = seg(k, .25 + .5 * i / n, .35 + .5 * i / n); if (q <= 0) return; const [x, y] = f(c.x, c.y), z = 15 * wide * q; if (c.powered) { slab(g, x - z / 2, y - z / 2, z, z, w.col); g.strokeStyle = INK; g.lineWidth = 1.2 * wide; g.strokeRect(x - z / 2, y - z / 2, z, z); } else { g.fillStyle = C.paper; g.fillRect(x - z / 2, y - z / 2, z, z); g.strokeStyle = w.col; g.lineWidth = 2 * wide; g.strokeRect(x - z / 2, y - z / 2, z, z); } });
  g.restore();
}
export const statCell = (g, s, x, y, w, k) => { if (k <= 0) return; clip(g, x, y, w, 112, () => { const dy = (1 - MECH(k)) * 112; g.fillStyle = C.white; g.fillRect(x, y + dy, w - 10, 112); g.fillStyle = s.col; g.fillRect(x, y + dy, w - 10, 6); text(g, s.label, x + 12, y + 30 + dy, { size: 14, font: FT, weight: 600, col: C.grey }); text(g, s.value, x + 12, y + 76 + dy, { size: Math.min(40, fitSize(g, s.value, w - 34, 40)) }); text(g, s.note, x + 12, y + 99 + dy, { size: 14, font: FT, weight: 500, col: C.ink2 }); }); };
/* ---------- the poster (GM-92): a drawing sheet. The winner's colour is the slab, the count of powered cities is the hero,
   the grid sits on a raised map plate, the standings are counted in squares, one per city. ---------- */
export function drawPoster(g, M) {
  const w = M.winner, SW = 1200, SH = 1600, X0 = 70, ruleY = (y, a = .9) => { g.fillStyle = alpha(INK, a); g.fillRect(X0, y, SW - 2 * X0, 2); };
  g.fillStyle = C.paper; g.fillRect(0, 0, SW, SH);
  /* slab */
  g.fillStyle = w.col; g.fillRect(0, 0, SW, 920); g.fillStyle = alpha('#000000', .16); g.fillRect(0, 920, SW, 6);
  text(g, 'GRID MASTER', X0, 96, { size: 26, col: w.ink, track: 9 }); text(g, `${M.mapName.toUpperCase()}  ·  ${M.round} ${L('ROUNDS', 'RUNDEN')}`, SW - X0, 96, { size: 20, font: FT, weight: 600, col: w.ink, align: 'right', track: 3 });
  g.fillStyle = alpha(w.ink, .9); g.fillRect(X0, 118, 120, 6);
  /* headline, stacked */
  const words = M.headline.map(s => s.toUpperCase()), hs = Math.min(104, ...words.map(s => fitSize(g, s, 470, 104)));
  words.forEach((s, i) => text(g, s, X0 - 4, 240 + i * hs * .92, { size: hs, col: w.ink }));
  /* the hero number */
  const n = String(w.powered), ns = Math.min(560, fitSize(g, n, 440, 560)), base = 790;
  text(g, n, X0 - 12, base, { size: ns, col: w.ink }); text(g, L('CITIES POWERED', 'STÄDTE VERSORGT'), X0, base + 52, { size: 26, font: FT, weight: 700, col: w.ink, track: 5 });
  if (M.tie) text(g, L(`Level on ${M.tie.level}: most cash wins`, `Gleichstand bei ${M.tie.level}: Geld entscheidet`), X0, base + 86, { size: 20, font: FT, weight: 600, col: w.ink });
  /* the map plate: raised, hard offset shadow, ruled frame */
  const px = 560, py = 170, pw = 580, ph = 800; g.fillStyle = alpha('#000000', .28); g.fillRect(px + 16, py + 16, pw, ph);
  g.fillStyle = C.paper; g.fillRect(px, py, pw, ph); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(px, py, pw, ph);
  g.lineWidth = 1; g.strokeStyle = alpha(INK, .25); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(px + i * pw / 8, py + 14); g.lineTo(px + i * pw / 8, py + 28); g.moveTo(px + i * pw / 8, py + ph - 14); g.lineTo(px + i * pw / 8, py + ph - 28); g.stroke(); }
  gridMap(g, M, [px + 30, py + 60, pw - 60, ph - 150], 1, 1.4);
  text(g, L('THE GRID', 'DAS NETZ'), px + 24, py + ph - 26, { size: 18, font: FT, weight: 700, col: INK, track: 4 }); text(g, `${w.cities.length} ${L('CITIES BUILT', 'STÄDTE GEBAUT')}`, px + pw - 24, py + ph - 26, { size: 18, font: FT, weight: 700, col: INK, align: 'right', track: 4 });
  /* standings: one square per city, filled when powered */
  text(g, L('STANDINGS', 'RANGLISTE'), X0, 1052, { size: 22, font: FT, weight: 700, track: 6 }); ruleY(1068);
  const rh = Math.min(54, 318 / M.n), most = Math.max(...M.ranking.map(p => p.built), 1), st = Math.min(26, 470 / most);
  M.ranking.forEach((p, i) => { const y = 1068 + (i + 1) * rh, cy = y - rh / 2;
    text(g, L(ORD[i], `${i + 1}.`), X0, cy + 11, { size: 30 }); g.fillStyle = p.col; g.fillRect(168, cy - 14, 28, 28); text(g, p.name, 212, cy + 9, { size: 26, font: FT, weight: 700 });
    for (let c = 0; c < p.built; c++) { const x = 440 + c * st, z = st - 5; if (c < p.powered) { g.fillStyle = p.col; g.fillRect(x, cy - z / 2, z, z); } else { g.strokeStyle = p.col; g.lineWidth = 2; g.strokeRect(x + 1, cy - z / 2 + 1, z - 2, z - 2); } }
    text(g, `€${p.money}`, SW - X0, cy + 8, { size: 24, font: FN, weight: 500, align: 'right' }); g.fillStyle = alpha(INK, .18); g.fillRect(X0, y, SW - 2 * X0, 1); });
  /* highlights, four columns between rules */
  const hy = 1068 + M.n * rh + 46; ruleY(hy - 18, .9);
  const cw = (SW - 2 * X0) / 4; highlights(M).forEach((s, i) => { const x = X0 + i * cw + (i ? 22 : 0), cwid = cw - (i ? 22 : 0) - 16; if (i) { g.fillStyle = alpha(INK, .25); g.fillRect(X0 + i * cw, hy - 6, 1, 130); }
    g.fillStyle = s.col; g.fillRect(x, hy - 2, 36, 6); text(g, s.label.toUpperCase(), x, hy + 28, { size: 15, font: FT, weight: 700, col: C.grey, track: 2 });
    text(g, s.value, x, hy + 80, { size: Math.min(54, fitSize(g, s.value, cwid, 54)) }); text(g, s.note, x, hy + 108, { size: Math.min(17, fitSize(g, s.note, cwid, 17, { font: FT, weight: 500 })), font: FT, weight: 500, col: C.ink2 }); });
  /* footer */
  g.fillStyle = INK; g.fillRect(0, SH - 54, SW, 54); text(g, L('A GAME OF CURRENT AND CONTRACT', 'EIN SPIEL UM STROM UND VERTRAG'), X0, SH - 20, { size: 16, font: FT, weight: 600, col: C.paper, track: 5 }); text(g, `${M.n} ${L('PLAYERS', 'SPIELER')}`, SW - X0, SH - 20, { size: 16, font: FT, weight: 600, col: C.paper, align: 'right', track: 5 });
}
/* GM-91: the key opens the poster large; nothing is saved or shared until Save is tapped. */
export function poster(M, btn) {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 1600; drawPoster(cv.getContext('2d'), M);
  cv.style.cssText = 'height:100%;max-width:100%;aspect-ratio:3/4;box-shadow:0 18px 50px rgba(0,0,0,.45);background:#fff';
  const ov = document.createElement('div'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;gap:14px;padding:18px;background:rgba(20,20,20,.82)';
  const box = document.createElement('div'); box.style.cssText = 'flex:1;min-height:0;display:flex;justify-content:center;width:100%'; box.append(cv);
  const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:12px';
  const mk = (t, c) => { const k = document.createElement('button'); k.textContent = t; k.className = c; k.style.cssText = 'min-height:52px;padding:0 22px;border:0;font:700 18px/1 system-ui,sans-serif;background:#EEEDE8;color:#161616;cursor:pointer'; return k; };
  const save = mk(L('Save', 'Speichern'), 'go'), close = mk(L('Close', 'Schließen'), '');
  const done = () => { ov.remove(); btn?.focus?.(); };
  close.onclick = done; ov.onclick = (e) => { if (e.target !== cv && !row.contains(e.target)) done(); }; /* a tap beside the sheet closes it too */ ov.addEventListener('keydown', e => { if (e.key === 'Escape') done(); });
  save.onclick = async () => {
    save.disabled = true;
    try { const blob = await new Promise(r => cv.toBlob(r, 'image/png')), name = `grid-master-${M.map}-${M.round}-rounds.png`, file = new File([blob], name, { type: 'image/png' });
      if (navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Grid Master' }).catch(() => {});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      save.textContent = L('Poster saved', 'Plakat gespeichert'); } catch { save.textContent = L('Could not save', 'Speichern fehlgeschlagen'); }
    setTimeout(() => { save.textContent = L('Save', 'Speichern'); save.disabled = false; }, 2200);
  };
  row.append(save, close); ov.append(row, box); /* buttons first: they stay on screen whatever size the sheet takes */ document.body.append(ov); save.focus();
}


/* ---------- the winner's name ---------- */
/* ---------- the winner's name, on the winner's colour ---------- */
export function crown(g, M, t, { drop = false } = {}) {
  const w = M.winner, k = w.ink; const words = M.headline.map(s => s.toUpperCase()), size = Math.min(250, ...words.map(s => fitSize(g, s, 1040, 250)));
  words.forEach((s, i) => { const y = 300 + i * size * .86, a = .12 + i * .14;
    if (!drop) return rise(g, s, W / 2, y, E(t, a, a + .55, x => x), { size, col: k, align: 'center' });
    let x = W / 2 - textW(g, s, { size }) / 2; [...s].forEach((c, j) => { const t0 = a + j * .07, f = seg(t, t0, t0 + .34); if (f > 0) text(g, c, x, y - (1 - DROP(f)) * 620 + knock(t - t0 - .34, 9), { size, col: k }); x += textW(g, c, { size }); }); });
  const n = Math.round(w.powered * E(t, .75, 1.45)), y = 300 + size * .86 + 180;
  if (t > .75) { const nw = textW(g, w.powered, { size: 150 }), lw = textW(g, L('cities powered', 'Städte versorgt'), { size: 34, font: FT, weight: 600 }), x0 = W / 2 - (nw + 24 + lw) / 2; text(g, n, x0, y, { size: 150, col: k }); text(g, L('cities powered', 'Städte versorgt'), x0 + nw + 24, y, { size: 34, font: FT, weight: 600, col: k }); }
  if (M.tie) text(g, L(`Level on ${M.tie.level}. Most cash wins: €${w.money}.`, `Gleichstand bei ${M.tie.level}. Das meiste Geld gewinnt: €${w.money}.`), W / 2, y + 56, { size: 26, font: FT, weight: 600, col: k, align: 'center', a: seg(t, 1.3, 1.6) });
}

