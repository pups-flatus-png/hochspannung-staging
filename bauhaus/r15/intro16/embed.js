/* The opening film as the game plays it (replaces intro15.js's board film, DEC-146/147). Same contract as intro15.run:
   tell('play') as the first frame is up, tell('end') when it has finished, tell('fail') if it cannot be drawn; window.intro.skip/destroy. */
import { createDraw, RW, CX, CY } from './draw.js';
import { scene, cubeToSphere, MORPH, SKIP, toOrig, TAKEOVER, FPS } from './film.js';
import { ending, makeNet, END } from './ending.js';

const LEN = (END - SKIP) / FPS;

export async function run(canvas, home, tell) {
  const ready = await new Promise((res, rej) => { const t0 = performance.now(), poll = () => home.contentWindow?.homeReady ? res(home.contentWindow) : performance.now() - t0 > 3000 ? rej(new Error('home')) : setTimeout(poll, 30); poll(); });
  const d = createDraw(canvas); if (!d) return tell('fail');
  const k = 1180 / RW, pos = Object.fromEntries(Object.entries(ready.cities()).map(([id, [x, y]]) => [id, [CX + (x - 590) / k, CY + (y - 410) / k]]));
  const net = makeNet(pos, ready.edges(), ready.root());
  const size = () => { const w = innerWidth, kd = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * kd); canvas.height = Math.round(innerHeight * kd); home.style.transform = `scale(${w / 1180})`; };
  const paint = (t) => {
    const F = Math.min(END - SKIP, t * FPS), f = toOrig(F);
    d.begin(); if (F >= MORPH[0] && F < MORPH[1]) cubeToSphere(d, F); else if (f < TAKEOVER) scene(d, f); else ending(d, f, net);
    d.end(null, true); ready.drive(f);
  };
  let t = 0, done = false, last = 0;
  const finish = () => { if (done) return; done = true; paint(LEN); tell('end'); };
  window.intro = { skip: finish, destroy() { done = true; d.gl?.getExtension?.('WEBGL_lose_context')?.loseContext(); } };
  size(); addEventListener('resize', () => { size(); paint(t); });
  paint(0); tell('play'); last = performance.now();
  requestAnimationFrame(function tick(now) {
    if (done) return;
    t += Math.max(0, Math.min(now - last, 50)) / 1000; last = now; /* a hitch pauses the film, it never jumps */
    if (t >= LEN) return finish();
    paint(t); requestAnimationFrame(tick);
  });
}
