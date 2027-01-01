/* Round 17, lettering: between W.schriftart(fn) and W.schriftart(null), every word and number of the board is set in HTML at the same place, in any typeface, instead of coming from the engraving plate. Must be the first scene module, before the others take W.word and W.num. */
export default (W) => {
  const roh = { word: W.word, num: W.num }; let n = 0; W.lettern = null; W.schriftart = (f) => { n = 0; W.lettern = f; };
  const g = document.createElement('canvas').getContext('2d');
  const setze = (t, x, y, z, h, o, zahl) => { const f = W.lettern, a = f(t, zahl, h, o); if (!a) return 0; const p = W.at([x, y, z]), q = W.at([x + 1, y, z]), v = W.at([x, y, z + 1]), [x0, y0] = W.UI.auf(p), [x1, y1] = W.UI.auf(q), [x2, y2] = W.UI.auf(v), ex = Math.hypot(x1 - x0, y1 - y0), ez = Math.hypot(x2 - x0, y2 - y0); if (x0 < -200 || x0 > 1400 || y0 < -60 || y0 > 880) return 1;
    const px = h * ex * (zahl ? 1.12 : 1.36) * (a.k || 1), s = a.t ?? t; g.font = `${a.w || 800} 100px ${a.f}`; const b = (g.measureText(s).width / 100 + (a.ls || 0) * s.length) * px, max = (a.max || 9) * ex, e = Math.min(1, max / b), l = o.align === 'left' ? x0 : o.align === 'right' ? x0 - b * e : x0 - b * e / 2;
    W.UI.teil('le' + n++, [l, y0 - px * .5, b * e, px], s, { cls: 'lettern', z: 3, t: `rotate(${Math.atan2(y1 - y0, x1 - x0)}rad) scaleY(${Math.min(1, ez / ex)})`, css: `font:${a.w || 800} ${(px * e).toFixed(1)}px/1 ${a.f};letter-spacing:${a.ls || 0}em;color:${o.white ? a.hell || '#F2EDE0' : a.c || '#1C1B1A'};${a.css || ''}` }); return 1; };
  W.word = (t, x, y, z, h, o = {}) => (W.lettern && !o.up ? setze(t, x, y, z, h, o, 0) : roh.word(t, x, y, z, h, o));
  W.num = (v, x, y, z, h, o = {}) => (W.lettern && !o.up ? setze((o.e ? '€' : '') + String(Math.round(v)).replace('-', '−'), x, y, z, h, o, 1) : roh.num(v, x, y, z, h, o));
  return {};
};
