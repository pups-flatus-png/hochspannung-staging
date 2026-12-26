/* Lays a proposal over the real game running in the frame. The game itself is not touched: this file only marks its elements (which plant, which fuel, whose company),
   adds the few new facts a proposal brings, and switches the material on by naming its features in <html data-r="…">. skin.css does the rest. */
export const RES = ['coal', 'oil', 'garbage', 'uranium'];
const here = new URL('./', import.meta.url).href;

export function createSkin(win, { kind, features, prices, de }) {
  const doc = win.document, root = doc.documentElement, L = (g, e) => (de() ? g : e), E = () => win.game.C.E, S = () => win.game.C.ES, has = (f) => (root.dataset.r || '').split(' ').includes(f);
  const link = doc.createElement('link'); link.rel = 'stylesheet'; link.href = here + 'skin.css'; doc.head.append(link); root.style.setProperty('--img', `url(${here}img/)`);
  const $$ = (s) => [...doc.querySelectorAll(s)], put = (host, cls, html, where = 'beforeend', tag = 'div') => { let e = host.parentNode && where.startsWith('after') ? [...host.parentNode.children].find((n) => n.classList.contains(cls.split(' ')[0])) : host.querySelector(`:scope > .${cls.split(' ')[0]}`); if (!e) { e = doc.createElement(tag); e.className = cls + ' rlf'; host.insertAdjacentElement(where, e); } if (e._h !== html) { e.innerHTML = html; e._h = html; } return e; };
  const src = (n) => `url("${here}img/${n}.webp")`, set = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); }, attr = (e, k, v) => { if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
  const TC = { coal: '#2A2A29', hybrid: '#2A2A29', oil: '#1E4D9F', garbage: '#F1BE00', uranium: '#D7301F', eco: '#1D7F55', fusion: '#653C93', flux: '#3A3936' };
  const CO = { '#7a4a2a': 'kohle', '#1d7f55': 'eco', '#1e4d9f': 'petro', '#f1be00': 'atom', '#d7301f': 'netz', '#e26b12': 'recy' };

  /* ---------- naming what is on the screen ---------- */
  const fuelOf = (h) => (/^<path d="M4 8/.test(h) ? 'coal' : /^<rect x="5"/.test(h) ? 'oil' : /^<rect x="3"/.test(h) ? 'garbage' : /^<rect x="8"/.test(h) ? 'uranium' : '');
  /* the order in which things arrive: top to bottom, left to right */
  /* a transition belongs to the desk that comes in: it waits (data-in=pre) while the game slides it to its place, then plays once (go) */
  let coming = false; function arrive() { if (coming || !root.dataset.r) return; coming = true; const t0 = win.performance.now(); let desk = null, x = NaN, still = 0;
    const end = () => { desk?.removeAttribute('data-in'); $$('[data-go]').forEach((e) => e.removeAttribute('data-go')); coming = false; }, look = () => { const all = $$('.desk'), d = all.at(-1), nx = d ? Math.round(d.getBoundingClientRect().x * 2) : NaN; if (win.performance.now() - t0 > 5000) return end();
      if (d !== desk) { desk?.removeAttribute('data-in'); desk = d; still = 0; if (d) attr(d, 'data-in', 'pre'); } still = d && all.length === 1 && nx === x && nx > -20 ? still + 1 : 0; x = nx; if (still < 4) return win.requestAnimationFrame(look); for (const e of desk.querySelectorAll('.mk-fut, .bid9, .ws13-p, .ws13-r, .rs6-c, .op, .budget, .pv-p, .pay, .you, .rf10-row, .btn, .mine-r .po, [data-pn]')) attr(e, 'data-go', ''); attr(desk, 'data-in', 'go'); win.setTimeout(end, 2600); }; look(); }
  const count = () => { $$('.mk, .mk-fut, .bid9, .ws13-p, .ws13-r, .rs6-c, .op, .budget, .pv-p, .pay, .you, .btn').forEach((e, i) => set(e, '--rk', String(Math.min(i, 14)))); $$('[data-pn]').forEach((e, i) => set(e, '--rk', String(Math.min(i, 10)))); $$('.mr10-bar').forEach((e, i) => set(e, '--rb', String(i % 6))); };
  function name() {
    count();
    for (const s of $$('svg.fuel:not([data-f])')) { const f = fuelOf(s.innerHTML); s.dataset.f = f && !/fill="none" stroke="#B3AD9F"/i.test(s.innerHTML.slice(0, 160)) ? f : 'none'; if (s.dataset.f !== 'none') s.style.setProperty('--f', src('f-' + f)); }
    for (const b of $$('.po-n, .ws13-pa > b.num')) { const n = +b.textContent, h = b.closest('.po-top, .ws13-pa'); if (h && E().PLANTS[n]) { set(h, '--p', src('p' + n)); set(h, '--pl', src('p' + n + 'l')); attr(h, 'data-pn', String(n)); attr(h, 'data-ty', E().PLANTS[n].type); set(h, '--tc', TC[E().PLANTS[n].type]); } }
    for (const m of $$('.mark')) { const c = CO[m.style.getPropertyValue('--c').trim().toLowerCase()]; if (c) { attr(m, 'data-co', c); set(m, '--b', src('b-' + c)); set(m, '--bl', src('b-' + c + 'l')); } }
  }

  /* ---------- fuel: what the engine knows about price, stock and refill ---------- */
  const cart = (r) => $$(`.ws13-r[data-r="${r}"] .ws13-tray i.buy`).length;
  const slots = (r) => { const s = S(), c = E().CAP[r], left = s.resMarket[r], b = Math.min(left, cart(r)), up = Math.min(c - left, E().queries.resupply(s, r)); return E().PRICES[r].slice(0, c).map((p, i) => ({ p, st: i >= c - left + b ? 'on' : i >= c - left ? 'cart' : i >= c - left - up ? 'new' : 'off' })); };
  const cols = (r) => { const o = []; for (const x of slots(r)) { const l = o.at(-1); l?.p === x.p ? l.u.push(x.st) : o.push({ p: x.p, u: [x.st] }); } const n = o.find((c) => c.u.includes('on')); if (n) n.next = 1; return o; };
  const nextRound = (r) => { const s = S(); return E().queries.nextPrice({ ...s, resMarket: { ...s.resMarket, [r]: Math.min(E().CAP[r], s.resMarket[r] - cart(r) + E().queries.resupply(s, r)) } }, r); };
  const unit = (r) => `<i class="u3" style="background-image:${src('f-' + r).replace(/"/g, "'")}"></i>`;
  const ladder = (r) => `<div class="ld" data-n="${cols(r).length}" role="img" aria-label="${L('Preise und Vorrat', 'Prices and stock')}">${cols(r).map((c) => `<span class="${c.next ? 'next' : ''}"><em>${c.u.map((u) => `<b class="${u}">${u === 'on' || u === 'cart' ? unit(r) : ''}</b>`).join('')}</em><small>${c.p}</small></span>`).join('')}</div>`;
  const stairs = (r) => { const C = cols(r), m = C.at(-1).p; return `<div class="sr" data-n="${C.length}" role="img" aria-label="${L('Preise und Vorrat', 'Prices and stock')}">${C.map((c) => `<span class="${c.next ? 'next' : ''}" style="--h:${(c.p / m).toFixed(3)}"><em>${c.u.map((u) => `<b class="${u}" data-c="${r}"></b>`).join('')}</em><small>${c.p}</small></span>`).join('')}</div>`; };
  /* the opening price of every round so far, today's, and the next round's if nobody else buys */
  const track = (r) => { const s = S(), i = RES.indexOf(r), P = (prices() || []).slice(0, s.round - 1).map((x) => x[i][1]).concat(E().queries.nextPrice(s, r, cart(r)) ?? 0), f = nextRound(r), all = [...P, f].filter((v) => v != null), hi = Math.max(...all, 2), lo = Math.min(...all), n = P.length + 1, X = (k) => 9 + k * 166 / Math.max(1, n - 1), Y = (v) => 40 - (v - lo) / Math.max(1, hi - lo) * 22; const pts = P.map((v, k) => [X(k), Y(v ?? hi)]);
    return `<svg class="tr" viewBox="0 0 184 62" role="img" aria-label="${L('Preis je Runde', 'Price per round')}: ${P.map((v) => '€' + v).join(', ')}; ${L('nächste Runde', 'next round')} €${f}"><path class="g" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/><path class="l" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/><path class="fc" d="M${pts.at(-1).map((v) => v.toFixed(1)).join(' ')}L${X(n - 1).toFixed(1)} ${Y(f ?? hi).toFixed(1)}"/>${pts.map((p, k) => `<circle class="${k === n - 2 ? 'now' : ''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${k === n - 2 ? 4.6 : 3.2}"/><text x="${p[0].toFixed(1)}" y="${(p[1] - 8).toFixed(1)}">${P[k]}</text><text class="rd${k === n - 2 ? ' nw' : ''}" x="${p[0].toFixed(1)}" y="60">${k + 1}</text>`).join('')}<circle class="f" cx="${X(n - 1).toFixed(1)}" cy="${Y(f ?? hi).toFixed(1)}" r="4"/><text x="${X(n - 1).toFixed(1)}" y="${(Y(f ?? hi) - 8).toFixed(1)}">${f ?? '–'}</text><text class="rd" x="${X(n - 1).toFixed(1)}" y="60">${n}</text></svg>`; };
  /* the cheapest way to run one plant for one round, bought on its own today */
  const runs = (n) => { const q = E().PLANTS[n], s = S(); if (!q.need) return 0; const ks = q.type === 'hybrid' ? ['coal', 'oil'] : q.type === 'flux' ? RES : [q.type]; let best = Infinity; const go = (i, left, sum) => { if (i === ks.length - 1) { const c = E().queries.buyCost(s, ks[i], left); best = Math.min(best, sum + c); return; } for (let k = 0; k <= left; k++) go(i + 1, left - k, sum + E().queries.buyCost(s, ks[i], k)); }; go(0, q.need, 0); return best; };

  /* ---------- the new facts, phase by phase ---------- */
  const DO = {
    auction() {
      const h = doc.querySelector('.dec > .d-h'); if (has('prices') && h) { put(h, 'fp', RES.map((r) => { const C = cols(r), m = C.at(-1).p; return `<span class="fp-c" role="img" aria-label="${r}: €${E().queries.nextPrice(S(), r) ?? '–'}">${unit(r)}<b class="num">€${E().queries.nextPrice(S(), r) ?? '–'}</b><em>${C.map((c) => `<i class="${c.u.includes('on') ? 'on' : ''}${c.next ? ' next' : ''}" style="--h:${(c.p / m).toFixed(2)};--n:${c.u.filter((u) => u === 'on').length / c.u.length}"></i>`).join('')}</em></span>`; }).join(''));
        for (const t of $$('.mk-now .po-top[data-pn]')) { if (!E().PLANTS[+t.dataset.pn].need) { t.querySelector('.rn')?.remove(); continue; } const c = runs(+t.dataset.pn); put(t, 'rn', `<b class="num">€${c === Infinity ? '–' : c}</b><small>/${L('Rd.', 'rd')}</small>`).title = L('Brennstoff für eine Runde, heute gekauft', 'Fuel for one round, bought today'); } }
      const dk = doc.querySelector('.mk-dk-s'); if (has('deck') && dk) set(dk, '--dk', src('deck'));
    },
    resources() {
      for (const c of $$('.ws13-r[data-r]')) { const r = c.dataset.r, hd = c.querySelector('.ws13-rh'); if (!hd) continue;
        if (has('ladder') || has('stairs')) put(hd, 'rlx rlx-l', has('ladder') ? ladder(r) : stairs(r), 'afterend');
        if (has('history')) put(hd, 'rlx rlx-h', track(r), 'afterend');
        if (has('both')) { put(hd, 'rlx rlx-b', ladder(r), 'afterend'); const s = S(), i = RES.indexOf(r), P = (prices() || []).slice(0, s.round - 1).map((x) => x[i][1]).concat(E().queries.nextPrice(s, r, cart(r)) ?? 0), m = Math.max(...P); put(hd, 'sp', P.map((v, k) => `<i style="--h:${(v / m).toFixed(2)}" class="${k === P.length - 1 ? 'now' : ''}"></i>`).join(''), 'beforeend').setAttribute('aria-label', P.map((v) => '€' + v).join(', ')); } }
    },
    build() {
      if (has('cost')) { const money = S().players[0].money; for (const o of $$('.op')) { const d = o.querySelector('.op-d'), m = /(\d+)\D+(\d+)\D*$/.exec(d?.textContent || ''); if (!m) continue; const a = +m[1], b = +m[2], M = Math.max(money, a + b), sel = o.matches('.on, .sel14, [aria-pressed=true]'), left = +(doc.querySelector('.budget > b.num')?.textContent.replace(/\D/g, '') ?? money) - (sel ? 0 : a + b); put(o, 'cb', `<i style="width:${a / M * 100}%"></i><i class="c" style="width:${b / M * 100}%"></i>${left >= 0 ? `<small>${L('bleiben', 'left')} €${left}</small>` : `<small class="no">${L('fehlen', 'short')} €${-left}</small>`}`, 'beforeend', 'span'); } }
      if (has('slots')) { const s = S(), st = s.step || 1; for (const [i, e] of $$('.st16 > span').entries()) attr(e, 'data-st', i < st ? 'open' : 'shut'); }
    },
    power() { if (has('steps')) { const P = E().PAY || [10, 22, 33, 44, 54, 64, 73, 82, 90, 98, 105, 112, 118, 124, 129, 134, 138, 142, 145, 148, 150]; const cur = $$('.pw16 .pc.cur, .pw16 .pc.tgt').length; const f = doc.querySelector('.pw15-i'); if (f) put(f, 'nxt', `<small>${L('+1 Stadt', '+1 city')}</small><b class="num">€${(P[cur + 1] ?? P.at(-1)) - P[cur]}</b>`); } },
    round() { const s = S(), bars = $$('.mr10-bar').slice(-s.order.length); /* a leaving poster can still be there */ if (has('why')) bars.forEach((b, i) => { const p = s.players[s.order[i]], top = Math.max(...p.plants); const n = b.querySelector('.mr-nm'); if (n && p.plants.length) put(n, 'wy', [...p.plants].sort((x, y) => x - y).map((v) => `<b class="num${v === top ? ' top' : ''}" data-ty="${E().PLANTS[v].type}">${v}</b>`).join(''), 'afterend', 'span'); });
      if (has('tracks')) { const co = (id) => bars[s.order.indexOf(id)]?.style.getPropertyValue('--c'); const rev = [...s.order].reverse(); $$('.mr10-ph li').slice(-4).forEach((li, i) => put(li, 'od', (i === 0 ? s.order : i === 3 ? null : rev)?.map((id) => `<i style="--c:${co(id)}" class="${id === 0 ? 'me' : ''}"></i>`).join('') || `<small>${L('alle zugleich', 'all at once')}</small>`)); } },
    win() { const box = doc.querySelector('.eg15-end .eg15-box'); if (!box || !doc.querySelector('.eg15-acts')) return; const s = S();
      if (has('endplants')) { const order = s.ranking || E().queries.rankPlayers?.(s) || s.order; put(box, 'ep', order.map((id, i) => `<span style="--i:${i};--n:${order.length}">${s.players[id].plants.map((v) => `<i data-ty="${E().PLANTS[v].type}"><b class="num">${v}</b><em style="background-image:${src('p' + v + 'l').replace(/"/g, "'")}"></em></i>`).join('')}</span>`).join('')); }
      if (has('endprice')) { const P = prices() || [], X = (k) => 5 + k * 150 / Math.max(1, P.length - 1); put(box, 'eq', `<small>${L('Brennstoffpreise je Runde', 'Fuel prices by round')}</small>${RES.map((r, i) => { const v = P.map((x) => x[i][1] ?? 0), hi = Math.max(...v), lo = Math.min(...v), Y = (n) => 24 - (n - lo) / Math.max(1, hi - lo) * 18, dd = 'M' + v.map((n, k) => `${X(k).toFixed(1)} ${Y(n).toFixed(1)}`).join('L'); return `<p>${unit(r)}<svg viewBox="0 0 160 30" role="img" aria-label="${v.map((n) => '€' + n).join(', ')}"><path class="g" d="${dd}"/><path class="l ${r}" d="${dd}"/><circle class="${r}" cx="${X(v.length - 1)}" cy="${Y(v.at(-1))}" r="4"/></svg><b class="num">€${v[0]}</b><span>→</span><b class="num">€${v.at(-1)}</b></p>`; }).join('')}`); }
      /* the drawing is only made once: draw it again when the features change (its own map key does that, there and back) */
      if (box._r !== root.dataset.r) { box._r = root.dataset.r; const m = doc.querySelector('.eg15-acts button:nth-child(2)'); m.click(); m.click(); } },
  };

  /* ---------- the final poster is a drawing: its blocks get the same edge and shadow while it is painted ---------- */
  const proto = win.CanvasRenderingContext2D.prototype, rect = proto.fillRect, fill = proto.fill, isEnd = (g) => g.canvas.isConnected && g.canvas.closest?.('.eg15'), IM = {}; for (const c of ['kohle', 'eco', 'petro', 'atom', 'netz', 'recy']) { const i = new win.Image(); i.src = `${here}img/b-${c}l.webp`; IM[c] = i; }
  proto.fillRect = function (x, y, w, h) { const f = this.fillStyle, on = typeof f === 'string' && isEnd(this); if (!on || !has('endmat')) return rect.call(this, x, y, w, h); const co = CO[f];
    if (co && has('endcity') && w === h && w > 6 && w < 40) { const s = w * 3.1, i = IM[co]; if (i.complete && i.width) return this.drawImage(i, 0, 0, 300, 240, x + w / 2 - s * .36, y + w - s * .80 + 3, s * 1.25, s); }
    if (h > 700 && w > 200 && w < 500) { this.save(); this.shadowColor = 'rgba(50,36,14,.42)'; this.shadowBlur = 26; this.shadowOffsetX = 10; rect.call(this, x, y, w, h); this.restore(); this.save(); this.fillStyle = 'rgba(255,255,255,.22)'; rect.call(this, x + w - 2, y, 2, h); this.restore(); return; }
    if (w > 40 && h > 30 && h < 130 && w < 440) { this.save(); this.shadowColor = 'rgba(50,36,14,.36)'; this.shadowBlur = 16; this.shadowOffsetX = 5; this.shadowOffsetY = 8; rect.call(this, x, y, w, h); this.restore(); this.save(); this.fillStyle = 'rgba(255,255,255,.34)'; rect.call(this, x, y, w, 2); this.fillStyle = 'rgba(0,0,0,.20)'; rect.call(this, x, y + h - 5, w, 5); this.restore(); return; }
    rect.call(this, x, y, w, h); };
  proto.fill = function (...a) { if (isEnd(this) && has('endmat') && /^#(d5d1c6)$/i.test(this.fillStyle)) { this.save(); this.shadowColor = 'rgba(50,36,14,.45)'; this.shadowBlur = 30; this.shadowOffsetX = 14; this.shadowOffsetY = 20; fill.apply(this, a); this.restore(); return; } return fill.apply(this, a); };

  /* ---------- keeping up with the game ---------- */
  let q = 0, last = null; const run = () => { q = 0; if (!win.game?.C?.ES) return; const k = win.game.kind; if (k !== last) { last = k; root.dataset.r = features(k); arrive(); kind(k); } name(); if (root.dataset.r || k === 'win') try { DO[k]?.(); } catch (e) { console.error('relief', k, e); } };
  const later = () => { if (!q) q = win.requestAnimationFrame(run); }; const obs = new win.MutationObserver((m) => { if (m.some((x) => !(x.target.closest?.('.rlf') || x.target.classList?.contains('rlf')))) later(); }); obs.observe(doc.body, { childList: true, subtree: true, characterData: true });
  return { run, arrive, apply() { $$('.rlf').forEach((e) => e.remove()); root.dataset.r = features(win.game.kind); run(); } };
}
