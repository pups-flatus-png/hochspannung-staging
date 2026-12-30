/* The stage: plays one option as a film. t is the only state, so a film can be stopped, slowed down, dragged and photographed at any moment. */
import { mk } from './bau.js';

export const createBuehne = (canvas, over, szenen) => {
  const W = mk(canvas, over), Q = Object.assign({}, ...szenen.map((s) => s(W))); let sc = null, t = 0, run = false, last = 0, pace = 1, onT = null, views = new Map(), raf = 0;
  /* the question stands at the top left of the picture: a wide scene moves down under it, a tall one keeps its size and leaves the corner free by itself */
  const M = { l: 20, r: 20, t: 16, b: 74 }, view = (v) => { let c = views.get(v); if (!c) { const f = (t) => W.fit(v.box, v.pitch, { ...M, t, r: v.tafel ? 270 : M.r }, v.yaw || 0), a = f(M.t), b = f(Math.min(104, canvas.clientHeight * .15)); views.set(v, (c = b.dist > a.dist * 1.03 ? a : b)); } return c; };
  /* cam: [[0, view], [arrives at, view], [starts at, view, takes]] */
  const cam = () => { if (typeof sc.cam === 'function') { const v = sc.cam(t); return W.fit(v.box, v.pitch, v.m || M, v.yaw || 0); } if (!sc.cam) return view(sc); let v = view(sc.cam[0][1]), p = 0; for (const [a, V, d] of sc.cam.slice(1)) { const k = W.part(t, d ? a : p, d || a - p); if (k <= 0) break; const n = view(V); v = Object.fromEntries(Object.keys(v).map((q) => [q, W.lerp(v[q], n[q], k)])); p = a; } return v; };
  const paint = () => { if (!sc) return; const v = cam(); W.cam(sc.stoss ? { ...v, ty: v.ty + sc.stoss(t) } : v); W.touch(); onT?.(t, sc.len, run); };
  /* a card beside the scene, in HTML: W.tafel(html), gone when a scene does not ask for it */
  const kart = document.createElement('div'); let soll = ''; kart.className = 'tafel'; kart.hidden = true; over.append(kart); W.tafel = (h) => { soll = h; };
  W.live(true); W.scene((L) => { soll = ''; W.uiStart?.(); sc?.draw(t, L); W.uiEnd?.(); if (kart._h !== soll) { kart.innerHTML = kart._h = soll; kart.hidden = !soll; } });
  const tick = (n) => { raf = 0; if (!run) return; t = Math.min(sc.len, t + Math.max(0, Math.min(.05, (n - last) / 1000)) * pace); /* the first frame can carry a time before play() */ last = n; if (t >= sc.len) run = false; paint(); if (run) raf = requestAnimationFrame(tick); };
  /* a scene with a hand can be taken over at any moment: tap a piece, drag to look round. The film bar takes it back */
  let griff = 0, spur = null; const ort = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.clientWidth / r.width, (e.clientY - r.top) * canvas.clientHeight / r.height]; };
  const halten = (n) => { griff = 0; if (!sc?.hand) return; const weiter = sc.hand.takt(Math.min(.05, Math.max(.001, (n - last) / 1000))); last = n; paint(); if (weiter || spur) griff = requestAnimationFrame(halten); }, greifen = () => { if (!griff) { last = performance.now(); griff = requestAnimationFrame(halten); } };
  const film = () => { cancelAnimationFrame(griff); griff = 0; spur = null; sc?.hand?.los(); canvas.style.touchAction = sc?.hand ? 'none' : ''; canvas.style.cursor = sc?.hand ? 'grab' : ''; };
  canvas.addEventListener('pointerdown', (e) => { if (!sc?.hand || spur || !e.isPrimary) return; const [x, y] = ort(e); try { canvas.setPointerCapture(e.pointerId); } catch {} spur = { id: e.pointerId, x, y, zug: 0 }; run = false; sc.hand.nimm(); greifen(); });
  canvas.addEventListener('pointermove', (e) => { if (spur?.id !== e.pointerId) return; const [x, y] = ort(e), dx = x - spur.x, dy = y - spur.y; if (spur.zug || Math.hypot(dx, dy) > 8) { spur.zug = 1; sc.hand.zieh(dx, dy); greifen(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (spur?.id !== e.pointerId) return; if (!spur.zug && n === 'pointerup') sc.hand.tipp(spur.x, spur.y); sc.hand.lass(); spur = null; greifen(); });
  const play = (from = 0) => { if (!sc) return; film(); t = from; if (W.calm) { t = sc.len; run = false; return paint(); } run = true; last = performance.now(); raf ||= requestAnimationFrame(tick); paint(); };
  return { W, Q, show(q, o, go = true) { film(); sc = Q[q][o]; film(); W.mitWahl = !['haus', 'alter', 'leitung', 'verlegen', 'geteilt', 'ausbau', 'kraftwerk'].includes(q); run = false; go ? play() : ((t = sc.len), paint()); }, zeige(s, go = true) { film(); sc = s; film(); W.mitWahl = true; run = false; go ? play() : ((t = sc.len), paint()); }, play, stop() { run = false; paint(); }, seek(v) { film(); run = false; t = Math.max(0, Math.min(sc.len, v)); paint(); }, get t() { return t; }, get run() { return run; }, get len() { return sc?.len; }, set pace(v) { pace = v; }, get pace() { return pace; }, set onT(f) { onT = f; }, resize() { views = new Map(); W.R.resize(); paint(); } };
};
