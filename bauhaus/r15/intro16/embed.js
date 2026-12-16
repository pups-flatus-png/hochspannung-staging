/* The opening as the game plays it: FALTWERK (DEC-172, GM-81), the path-traced film up to the red square seated on paper, then the grid
   activation drawn live over the home screen's map. tell('play') as the first frame is up, tell('end') when it has finished,
   tell('fail') if it cannot be shown; window.intro.skip/destroy. */
import { createDraw, RW, CX, CY } from './draw.js';
import { ending, makeNet, SNAP, END as LAST } from './ending.js';

const FILM = 17.6, LEN = FILM + (LAST - SNAP) / 30;
const span = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

export async function run(canvas, home, tell) {
  const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true });
  video.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none'; canvas.before(video);
  const homeReady = new Promise((res, rej) => { const t0 = performance.now(), poll = () => home.contentWindow?.homeReady ? res(home.contentWindow) : performance.now() - t0 > 3000 ? rej(new Error('home')) : setTimeout(poll, 30); poll(); });
  /* fetched whole: Safari asks a video address for byte ranges, which the service worker's cache does not answer */
  const res = await fetch(new URL('./faltwerk.mp4', import.meta.url)); if (!res.ok) throw new Error('film ' + res.status);
  const url = URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'video/mp4' })); video.src = url;
  const ready = await homeReady;
  const d = createDraw(canvas); if (!d) return tell('fail');
  /* the square is already seated: no rolling sphere, no sinking cube */
  const dp = { ...d, ball() {}, shadow() {}, box: (x, y, w, hh, z, h, ...r) => d.box(x, y, w, hh, z, Math.min(h, 10), ...r) };
  const k = 1180 / RW, net = makeNet(Object.fromEntries(Object.entries(ready.cities()).map(([id, [x, y]]) => [id, [CX + (x - 590) / k, CY + (y - 410) / k]])), ready.edges(), ready.root());
  const size = () => { const w = innerWidth, kd = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * kd); canvas.height = Math.round(innerHeight * kd); home.style.transform = `scale(${w / 1180})`; };
  const paint = (t) => {
    const live = t - FILM, f = SNAP + Math.max(0, live) * 30;
    video.style.opacity = 1 - span(live, .05, .5); canvas.style.opacity = span(live, 0, .3);
    if (live > 0) { d.begin(); ending(dp, f, net); d.end(null, true); }
    ready.drive(live > 0 ? f : 0);
  };
  let t = 0, done = false, last = 0;
  const finish = () => { if (done) return; done = true; video.pause(); paint(LEN); tell('end'); };
  window.intro = { skip: finish, destroy() { done = true; video.pause(); URL.revokeObjectURL(url); d.gl?.getExtension?.('WEBGL_lose_context')?.loseContext(); } };
  size(); addEventListener('resize', () => { size(); paint(t); });
  await video.play();
  paint(0); tell('play'); last = performance.now();
  requestAnimationFrame(function tick(now) {
    if (done) return;
    /* while the film runs it is the clock, so a slow decode never puts the handoff out of step */
    t = t < FILM && !video.ended ? video.currentTime : Math.max(t, FILM) + Math.min(now - last, 50) / 1000; last = now;
    if (t >= LEN) return finish();
    paint(t); requestAnimationFrame(tick);
  });
}
