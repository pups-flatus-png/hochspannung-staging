/* The opening: "Night shift" (picked 25 Dec 2026, Atelier E5, DEC-226). A film of the real scene: the red plant lands in Essen, the light runs out from it city by city,
   and the camera rises until the name and PLAY stand in the picture. Then only the switch is live. Pulling it turns the cube and shrinks it to its plant size; at the stop
   the light goes down and comes up on the menu, three wells in the same table (DEC-231). Pictures and film: tools/render-opening.mjs.
   A tap skips to the resting picture; so do reduced motion and a film that cannot play. */
import { D } from '../../studio/director.js';

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

const at = (f) => new URL(f, import.meta.url).href;
/* where things stand in the 1180 × 820 picture, as tools/render-opening.mjs prints it; the two sheets hold FR pictures of the pull, COLS in a row */
const SWITCH = [16, 628, 352, 100], CUBE = [628, 272, 208, 168], KEY = [44, 634, 300, 76], SLAB = [50, 136], TRAV = 151, FR = 48, COLS = 7;
const sheet = (src, [x, y, w, h]) => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url(${src}) 0 0/${w * COLS}px auto;pointer-events:none;visibility:hidden`;
  return { e, to(s) { const i = Math.round(clamp(s) * (FR - 1)); e.style.backgroundPosition = `${-(i % COLS) * w}px ${-Math.floor(i / COLS) * h}px`; e.style.visibility = i ? 'visible' : 'hidden'; } }; };

/* DEC-160: PLAY is a throw switch. It lags the finger, meets a detent a third of the way, meets the end stop (the game opens 160 ms later) and falls back if let
   go early. A tap nudges it; Enter or Space throws it. The button is only the grip: the slab itself is in the picture. */
function throwSwitch(host, onPlay, onMove) {
  const [bx, by, bw, bh] = KEY, b = document.createElement('button'); b.setAttribute('aria-label', 'Play'); b.className = 'd17-sw';
  b.style.cssText = `position:absolute;left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px;padding:0;border:0;border-radius:6px;background:none;touch-action:none;cursor:grab;pointer-events:none`; host.appendChild(b);
  let sx = 0, sv = 0, tg = 0, drag = false, ox = 0, past = false, thrown = false, raf = 0, last = 0;
  /* reaching the stop opens the game at any speed: a slow pull used to rest there and do nothing */
  const step = (now) => { const dt = clamp((now - last) / 1000, 0, .05); last = now; /* a frame's time can lie before the touch that asked for it: a negative dt made the loop below endless and froze the page */
    for (let n = Math.ceil(dt * 240), h = dt / n; n--;) { sv += (-230 * (sx - tg) - 24 * sv) * h; sx += sv * h;
      if (sx > 1) { sx = 1; if (!thrown) { thrown = true; setTimeout(onPlay, 160); } sv = -sv * .28; } if (sx < 0) { sx = 0; sv = -sv * .28; } }
    onMove(sx); raf = Math.abs(sv) > .002 || Math.abs(sx - tg) > .0008 ? requestAnimationFrame(step) : 0; };
  const run = () => { if (D.reduced) { sx = tg; sv = 0; onMove(sx); if (tg >= 1 && !thrown) { thrown = true; onPlay(); } } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const px = (e) => { const r = b.getBoundingClientRect(); return (e.clientX - r.left) * bw / r.width + bx - SLAB[0]; }; /* from the slab's left edge at rest, in stage pixels */
  const aim = (e) => { const p = clamp((px(e) - ox) / TRAV, 0, 1.15); if (!past && p > .42) past = true; tg = past ? p : Math.min(p, .33); };
  b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (thrown) return; drag = true; b.setPointerCapture(e.pointerId); ox = clamp(px(e) - sx * TRAV, 10, SLAB[1] - 10); past = false; aim(e); run(); });
  b.addEventListener('pointermove', (e) => { if (drag) { aim(e); run(); } });
  const lift = () => { if (!drag) return; drag = false; tg = sx > .96 ? 1.1 : 0; run(); };
  b.addEventListener('pointerup', lift); b.addEventListener('pointercancel', lift);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!thrown && e.detail === 0) { past = true; tg = 1.1; run(); } });
  return { nudge() { if (!thrown && !drag) { tg = .3; run(); setTimeout(() => { if (!drag && !thrown) { tg = 0; run(); } }, 260); } }, live(on) { b.style.pointerEvents = on ? '' : 'none'; } };
}

const NIGHT = '#0f1218';

export function mountIntro(root, o = {}) {
  const el = document.createElement('div'); el.className = 'h8-poster d17'; el.style.cssText = `position:absolute;inset:0;background:${NIGHT};cursor:pointer;overflow:hidden;user-select:none;-webkit-user-select:none`;
  const full = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none', pic = Object.assign(new Image(), { alt: 'Grid Master', src: at('./night/end.jpg') }), film = Object.assign(document.createElement('video'), { muted: true, playsInline: true, disableRemotePlayback: true });
  pic.style.cssText = film.style.cssText = full; pic.style.opacity = 0; const key = sheet(at('./night/switch.jpg'), SWITCH), cube = sheet(at('./night/cube.jpg'), CUBE); el.append(pic, key.e, cube.e, film); root.appendChild(el);
  document.body.style.background = NIGHT; /* the strips beside a 4:3 screen belong to the night too */
  const st = { el, live: true, done: false }; let url = '', late = 0;
  const sw = throwSwitch(el, () => o.onPlay?.(), (s) => { if (!st.done) st.finish(); key.to(s); cube.to(s); });
  st.finish = () => { if (st.done) return; st.done = true; new Image().src = at('./night/menu-b0.jpg'); /* the menu comes next */ clearTimeout(late); film.pause(); pic.style.opacity = 1; sw.live(true); (pic.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => film.remove()); };
  st.destroy = () => { st.live = false; clearTimeout(late); film.pause(); if (url) URL.revokeObjectURL(url); document.body.style.background = ''; el.remove(); };
  if (D.reduced || o.still) st.finish();
  else { film.onended = film.onerror = st.finish; late = setTimeout(() => { if (!film.currentTime) st.finish(); }, 3000);
    /* fetched whole: Safari asks a video address for byte ranges, which the service worker's cache does not answer */
    fetch(at('./night/film.mp4')).then((r) => { if (!r.ok) throw new Error('film ' + r.status); return r.blob(); }).then((b) => { if (st.done || !st.live) return; film.src = url = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); return film.play(); }).catch(st.finish); }
  el.onclick = () => st.done ? sw.nudge() : st.finish();
  return st;
}

/* opening → menu: the light goes down on the opening and comes up on the menu, which is the same table (DEC-231) */
export async function morphIntro(root, poster, makeMenu) {
  if (D.reduced) { const m = makeMenu(0); await m.ready; poster.destroy(); return m; }
  const dark = document.createElement('div'); dark.style.cssText = 'position:absolute;inset:0;z-index:6;background:#07080b'; root.appendChild(dark); poster.el.style.zIndex = 5;
  const menu = makeMenu(0), down = dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.4,0,1,1)' }).finished.catch(() => {});
  await Promise.all([down, Promise.race([menu.ready, new Promise((r) => setTimeout(r, 2500))])]); poster.destroy();
  await dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, easing: 'cubic-bezier(0,0,.3,1)' }).finished.catch(() => {}); dark.remove(); return menu;
}
