/* The existing home screen (bauhaus/r15/draft15.js), mounted finished and then taken over: every part is a pure function of the
   intro's frame number, so the preview can scrub it. Timings are those of draft15's own flat drawing (its `flat()`), in frames. */
import { mountDraft } from '../draft15.js';
import { GERMANY as DE } from '../mapdata.js';
import { L0, HAND, BG } from './ending.js';

const root = document.getElementById('root');
mountDraft(root, { still: true });
const el = root.querySelector('.d15');
el.getAnimations({ subtree: true }).forEach(a => a.cancel()); /* the finished animations would override what we set */
const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
const land = $('.d15-land'), outline = $('.d15-out'), side = $('.d15-side'), shadow = $('.d15-sh'), src = $('.d15-src');
const sx = +src.getAttribute('x') + 10, sy = +src.getAttribute('y') + 10, W = 820;
const lit = $$('.d15-lit rect:not(.d15-src)'), cities = $$('.d15-city rect'), nets = $('.d15-net'), cityG = $('.d15-city');
const clamp = (x) => x < 0 ? 0 : x > 1 ? 1 : x, io = (p) => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lerpHex = (a, b, p) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * p).toString(16).padStart(2, '0')).join('');
const essen = (DE.cities.find(c => c.name === 'Essen') || DE.cities[0]).id;

window.edges = () => DE.edges;
window.root = () => essen;
/* each city's centre on the 1180 × 820 sheet */
window.cities = () => Object.fromEntries(DE.cities.map((c, i) => [c.id, [+cities[i].getAttribute('x') + 6, +cities[i].getAttribute('y') + 6]]));

window.drive = (f) => {
  const k = (a, b) => clamp((f - a) / (b - a)), bg = lerpHex('#F7EAE1', '#EEEDE8', io(k(BG[0], BG[1])));
  el.style.background = bg; document.body.style.background = bg;
  const net = k(HAND[0], HAND[1]); /* the intro's own drawn network hands over to this one */
  nets.style.opacity = net; cityG.style.opacity = net; src.style.opacity = net;
  land.style.clipPath = `circle(${W * io(k(L0, L0 + 30))}px at ${sx}px ${sy}px) view-box`;
  outline.style.strokeDashoffset = 1 - io(k(L0 + 2, L0 + 28));
  const sd = io(k(L0 + 22, L0 + 32)); side.style.opacity = sd; side.style.transform = `translateY(${-14 * (1 - sd)}px)`;
  shadow.style.opacity = k(L0 + 23, L0 + 33);
  lit.forEach(e => { e.style.opacity = k(L0 + 18 + e.dataset.d * 3, L0 + 22 + e.dataset.d * 3); });
  const t0 = L0 + 32, wipe = (a, b) => `inset(0 ${100 * (1 - io(k(a, b)))}% 0 0)`;
  $('.d15-wo').style.clipPath = wipe(t0, t0 + 15); $('.d15-dim').style.clipPath = wipe(t0 + 4, t0 + 17); $('.d15-wf').style.clipPath = wipe(t0 + 8, t0 + 21);
  $('.d15-tag').style.opacity = k(t0 + 14, t0 + 21); $('.d15-hint').style.opacity = k(t0 + 19, t0 + 26);
};
window.drive(0);
window.homeReady = true;
