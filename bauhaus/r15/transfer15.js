/* Moving fuel between your own plants (the official rule, at any time): tap a filled slot and then the plant it goes to,
   or drag it there. The rules live in stores15.js; this is only the hands. */
import { movable, transfer } from './stores15.js';
const SLOT = '.po[data-n] .po-sl i.on, .ws13-p[data-n] .ws13-sl i.on', CARD = '.mine-r .po[data-n], .ws13-p[data-n]';

export function mountTransfer(root, { PL, fuel, name, player, held, apply }) {
  let arm = null, down = null, ghost = null, eat = false;
  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
  const loc = (x, y) => { const r = root.getBoundingClientRect(), s = r.width / root.offsetWidth; return [(x - r.left) / s, (y - r.top) / s]; };
  const room = (to) => movable(PL, player(), held(), arm.from, to, arm.r);
  const shake = (e) => e.animate?.([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 220);

  function cancel() { if (!arm) return; arm = null; root.querySelector('.xf-bar')?.remove();
    root.querySelectorAll('.xf-ok, .xf-no, .xf-src').forEach(c => { c.classList.remove('xf-ok', 'xf-no', 'xf-src'); c.querySelector('.xf-b')?.remove(); if (c.dataset.xfTab) { c.removeAttribute('tabindex'); delete c.dataset.xfTab; } }); }
  /* every plant says whether the fuel fits: how many, or why not */
  function mark() { root.querySelectorAll(CARD).forEach(c => { const n = c.dataset.n; if (n === arm.from) { c.classList.add('xf-src'); return; }
      const k = Math.min(arm.k, room(n)), burns = c.querySelector('.po-sl, .ws13-sl') && (n === 'w' || movable(PL, player(), { ...held(), [n]: {} }, arm.from, n, arm.r) > 0);
      c.classList.remove('xf-ok', 'xf-no'); c.classList.add(k ? 'xf-ok' : 'xf-no'); c.querySelector('.xf-b')?.remove();
      c.insertAdjacentHTML('beforeend', `<span class="xf-b">${k ? `+${k}` : burns ? 'Full' : 'Can’t burn'}</span>`); if (!c.hasAttribute('tabindex') && c.tagName !== 'BUTTON') { c.tabIndex = 0; c.dataset.xfTab = 1; } }); }
  function pick(slot) { const card = slot.closest(CARD) || slot.closest('.po[data-n]'); const r = slot.dataset.r, from = card.dataset.n, have = held()[from]?.[r] || 0; if (!have) return;
    cancel(); arm = { from, r, k: 1, have };
    const bar = document.createElement('div'); bar.className = 'xf-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', `Move ${name(r)}`);
    bar.innerHTML = `<span>Move</span>${have > 1 ? '<button data-d="-1" aria-label="One unit less">−</button>' : ''}<b class="num" aria-live="polite">1</b>${fuel(r, 20)}${have > 1 ? '<button data-d="1" aria-label="One unit more">+</button>' : ''}<button data-x aria-label="Cancel">✕</button>`;
    root.appendChild(bar); const b = card.getBoundingClientRect(), [x, y] = loc(b.left, b.top);
    Object.assign(bar.style, { left: Math.max(6, x) + 'px', top: Math.max(6, y - bar.offsetHeight - 8) + 'px' });
    bar.querySelectorAll('[data-d]').forEach(k => k.onclick = () => { arm.k = Math.max(1, Math.min(arm.have, arm.k + +k.dataset.d)); bar.querySelector('b').textContent = arm.k; mark(); });
    bar.querySelector('[data-x]').onclick = cancel; mark(); }
  function move(card) { const to = card.dataset.n, k = Math.min(arm.k, room(to)); if (!k) { shake(card); return; }
    const next = transfer(PL, player(), held(), arm.from, to, arm.r, k), r = arm.r; cancel(); if (!next) return; apply(next);
    /* the units seat themselves: a short overshoot into the slot */
    root.querySelectorAll(CARD).forEach(c => { if (c.dataset.n !== to) return; [...c.querySelectorAll(`i.on[data-r="${r}"]`)].slice(-k).forEach(i => i.animate?.([{ transform: 'translateY(-10px) scale(1.35)' }, { transform: 'translateY(1px) scale(.94)', offset: .7 }, { transform: 'none' }], 240)); }); }

  root.addEventListener('click', (e) => { if (eat) { stop(e); return; } if (e.target.closest('.xf-bar')) return;
    const slot = e.target.closest(SLOT), card = e.target.closest(CARD);
    if (arm) { if (card) { stop(e); if (card.dataset.n === arm.from) cancel(); else move(card); } else cancel(); return; }
    if (slot) { stop(e); pick(slot); } }, true);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cancel(); return; } if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest(arm ? CARD : SLOT); if (t && !e.target.closest('.xf-bar')) { stop(e); t.click(); } }, true);
  root.addEventListener('pointerdown', (e) => { const slot = e.target.closest(SLOT); if (slot && e.button <= 0) down = { slot, x: e.clientX, y: e.clientY }; }, true);
  const end = () => { down = null; ghost?.remove(); ghost = null; };
  root.addEventListener('pointermove', (e) => { if (!down) return;
    if (!ghost) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) return; const c = down.slot.closest(CARD) || down.slot.closest('.po[data-n]');
      if (!arm || arm.from !== c.dataset.n || arm.r !== down.slot.dataset.r) pick(down.slot); if (!arm) { end(); return; }
      ghost = document.createElement('i'); ghost.className = 'xf-g'; ghost.innerHTML = fuel(arm.r, 28); root.appendChild(ghost); root.setPointerCapture?.(e.pointerId); }
    const [x, y] = loc(e.clientX, e.clientY); ghost.style.left = x + 'px'; ghost.style.top = y + 'px'; });
  root.addEventListener('pointerup', (e) => { if (!ghost) { down = null; return; } end(); eat = true; setTimeout(() => { eat = false; });
    const card = document.elementFromPoint(e.clientX, e.clientY)?.closest(CARD); if (card && arm && card.dataset.n !== arm.from) move(card); else cancel(); });
  root.addEventListener('pointercancel', () => { end(); cancel(); });

  /* filled slots are keys: reachable and named */
  const prime = () => root.querySelectorAll(SLOT).forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', `Move ${name(i.dataset.r)} to another plant`); });
  return { cancel, prime };
}
