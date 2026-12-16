/* GM-42 (DEC-141): changed numbers run like a mechanical counter. Mark an element data-roll="key"; when its number differs
   from the one last shown under that key, each changed digit turns up (more) or down (less) to the new value. */
import { D } from '../../studio/director.js';

const seen = new WeakMap(); /* per game: key → number last shown */
const MECH = 'cubic-bezier(.7,0,.2,1)', STEPS = 8, MS = 60; /* at most eight clicks, under half a second */
const read = (el) => { const m = el.textContent.match(/\d+/); return m ? +m[0] : null; };

function reel(el, from, to) { const node = [...el.childNodes].reverse().find(n => n.nodeType === 3 && /\d/.test(n.data));
  if (!node) return; const [, pre, , post] = node.data.match(/^(\D*)(\d+)(.*)$/s);
  const n = Math.min(STEPS, Math.abs(to - from)), vals = Array.from({ length: n + 1 }, (_, i) => String(Math.round(from + (to - from) * i / n)));
  const len = Math.max(...vals.map(v => v.length)), end = String(to).padStart(len, ' '), up = to > from;
  const make = (t) => document.createElement(t); /* own element names: no screen style can catch them */
  const box = make('rl-n'); box.setAttribute('aria-label', node.data);
  const runs = []; box.append(pre);
  for (let p = 0; p < len; p++) { const col = vals.map(v => v.padStart(len, ' ')[p]); const d = make('rl-d'), hold = make('rl-h'); d.setAttribute('aria-hidden', 'true');
    hold.textContent = end[p] === ' ' ? '' : end[p]; d.append(hold); box.append(d); if (col.every(c => c === col[0])) continue;
    const strip = make('rl-s'); const list = up ? col : [...col].reverse(); /* up: the strip climbs; down: it falls */
    list.forEach(c => { const i = make('rl-i'); i.textContent = c === ' ' ? ' ' : c; strip.appendChild(i); }); hold.style.visibility = 'hidden'; d.appendChild(strip);
    const at = (i) => `translateY(${-(up ? i : n - i) / (n + 1) * 100}%)`;
    runs.push(() => strip.animate(Array.from({ length: n + 1 }, (_, i) => ({ transform: at(i), easing: MECH })), { duration: Math.max(180, n * MS), fill: 'both' }).finished); }
  box.append(post); const text = node.data; node.replaceWith(box);
  Promise.all(runs.map(r => r())).then(() => box.replaceWith(text), () => {}); }

export function watchRoll(root, game) { const last = seen.get(game) || seen.set(game, new Map()).get(game);
  const scan = () => { const next = [], turn = [];
    root.querySelectorAll('[data-roll]').forEach(el => { if (el.querySelector('rl-n')) return; const v = read(el); if (v == null) return;
      const k = el.dataset.roll, was = last.get(k); next.push([k, v]);
      if ('still' in el.dataset) { el._r15 = v; return; } /* GM-68: the figure is counting by itself; only remember where it stands */ if (el._r15 === v) return; el._r15 = v;
      if (was != null && was !== v && !D.reduced) turn.push([el, was, v]); });
    turn.filter(([el]) => el.getClientRects().length).forEach(t => reel(...t)); /* all measuring before the first write: one layout */
    next.forEach(([k, v]) => last.set(k, v)); }; /* after the walk, so two places showing one number both turn */
  let due = 0; /* once per frame, before it is painted, however often the screen changed */
  const mo = new MutationObserver(() => { due ||= requestAnimationFrame(() => { due = 0; scan(); }); }); mo.observe(root, { childList: true, subtree: true, characterData: true }); scan(); return () => { cancelAnimationFrame(due); mo.disconnect(); }; }
