/* No-scroll lists (CLAUDE.md): a list with more rows than room shows explicit pages (‹ 2 / 4 ›), never a scrollbar.
   `state.page` survives re-renders; rows never split across pages; every page holds at least one row. */
export function pageList(list, state, label = 'Page') {
  if (!list) return;
  const rows = [...list.children], pg = document.createElement('div'); pg.className = 'pg25'; pg.hidden = true; list.after(pg);
  list.style.overflow = 'hidden';
  if (list.scrollHeight <= list.clientHeight + 1) return; /* everything fits: no pager */
  pg.hidden = false; /* the pager takes its row first, then the rows are counted against what is left */
  const H = list.clientHeight, gap = parseFloat(getComputedStyle(list).rowGap) || 0, pages = []; let from = 0, used = 0;
  rows.forEach((r, i) => { const h = r.offsetHeight, add = (i > from ? gap : 0) + h; if (i > from && used + add > H) { pages.push([from, i]); from = i; used = 0; } used += (i > from ? gap : 0) + h; });
  pages.push([from, rows.length]);
  state.page = Math.min(state.page || 0, pages.length - 1);
  const show = () => { const [a, b] = pages[state.page]; rows.forEach((r, i) => { r.hidden = i < a || i >= b; });
    pg.innerHTML = `<button type="button" aria-label="Previous page"${state.page ? '' : ' disabled'}>‹</button><span aria-live="polite"><b class="num">${state.page + 1}</b> / ${pages.length}<small>${label}</small></span><button type="button" aria-label="Next page"${state.page < pages.length - 1 ? '' : ' disabled'}>›</button>`;
    const [p, n] = pg.querySelectorAll('button'); p.onclick = () => { state.page--; show(); }; n.onclick = () => { state.page++; show(); }; };
  show();
}
