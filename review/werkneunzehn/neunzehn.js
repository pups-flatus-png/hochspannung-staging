/* Round 19: parts grow out of the floor, in the running game (game16.html in a frame, ?wandel= and ?richten= choose the idea).
   Address: #<question>, #antworten. Answers stay in this browser until you copy them; what is played here never touches your saved game. */
import { S, TAKT } from './fragen.js';
const $ = (q) => document.querySelector(q), KEY = 'gm2-werk-atelier-19', esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ans = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(), save = () => { try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch {} };
const probe = {}, rec = (x) => Object.keys(x.o).find((k) => x.o[k][3]), wert = (id) => { const x = S.find((q) => q.id === id); return probe[id] || ans[id]?.o || rec(x); }, fertig = () => S.filter((x) => ans[x.id]?.o).length;
const f = $('#spiel'), schlaf = (ms) => new Promise((r) => setTimeout(r, ms)); let hier = null, lauf = 0, lupe = false, geladen = '', seite = 1;

/* ---------- the game in the frame ---------- */
const brett = (id) => id === 'richten' || id === 'bautakt';
async function lade(n) { const src = `../../game16.html?still&wandel=${wert('wandel')}&richten=${wert('richten')}`; if (geladen === src) return f.contentWindow.gm16;
  document.body.classList.remove('on'); $('#wait').textContent = 'Das Spiel wird geladen'; geladen = ''; seite = null; f.src = src; await new Promise((r) => f.addEventListener('load', r, { once: true })); for (let i = 0; i < 400 && f.contentDocument?.documentElement.dataset.ready !== '1' && !f.contentWindow.gm16?.bau; i++) await schlaf(50); if (n !== lauf) return null;
  const w = f.contentWindow, G = w.gm16; if (!G) throw new Error('game not ready');
  /* own store: a game begun here must not replace the one you saved */
  for (const m of ['getItem', 'setItem', 'removeItem']) { const alt = w.Storage.prototype[m]; w.Storage.prototype[m] = function (k, ...r) { return alt.call(this, 'wa19:' + k, ...r); }; }
  const T = G.tisch.T; let innen = T.tempo ?? 1; Object.defineProperty(T, 'tempo', { get: () => innen * TAKT[wert(brett(hier) ? 'bautakt' : 'takt')] * (lupe ? .3 : 1), set: (v) => { innen = v; } });
  geladen = src; return G; }
async function spiele() { const n = ++lauf; try { const G = await lade(n); if (!G || n !== lauf) return; const w = { map: 'de', n: 4, level: 'normal', farbe: 'eco', promos: [] };
  if (brett(hier)) { await G.neu({ ...w, seed: 15 }, 2); await schlaf(120); if (n === lauf) document.body.classList.add('on'); return; }
  if (G.spiel || !G.bau.wahl || seite === null) { G.aufbau(); G.bau.wahl.n = 4; seite = 0; await schlaf(120); document.body.classList.add('on'); await schlaf(1400 / TAKT[wert('takt')]); if (n !== lauf) return; }
  /* there and on: map, players, rivals, regions, so that small and large parts are seen */ seite = seite === 0 ? 1 : seite === 1 ? 4 : 0; G.bau.geh(seite); document.body.classList.add('on'); } catch (e) { fehler(e); } }
const fehler = (e) => { console.error(e); $('#wait').textContent = 'Das Spiel konnte nicht geladen werden. Bitte die Seite neu laden.'; document.body.classList.remove('on'); };

/* ---------- the room ---------- */
const nav = () => { $('#nav').innerHTML = `<h1>Werk-Atelier 19</h1>${S.map((x) => `<button data-to="${x.id}" aria-current="${x.id === hier}">${x.t}${ans[x.id]?.o ? ' <i>✓</i>' : ''}</button>`).join('')}<button data-to="antworten" aria-current="${hier === 'antworten'}">Antworten <i>${fertig()}/${S.length}</i></button><button data-gross>Groß</button><a href="../index.html">Studio</a>`; };
const text = (x) => { const a = ans[x.id] || {}, i = S.indexOf(x), k = wert(x.id), o = x.o[k];
  $('#side').innerHTML = `<div class="txt"><p class="of">${i + 1} von ${S.length}</p><h3>${x.frage}</h3>${o[3] ? '<p class="rec">Empfehlung, läuft im Spiel</p>' : ''}<p><b>${o[0]}.</b> ${o[1]}</p><p><b>Dagegen spricht:</b> ${o[2]}</p></div><div class="ver"><button class="btn take" data-nimm="${k}" aria-pressed="${a.o === k}">${a.o === k ? 'Das ist deine Wahl' : 'Das nehme ich'}</button><textarea placeholder="Was würdest du ändern?" aria-label="Was würdest du ändern?">${esc(a.c || '')}</textarea><button class="btn" data-to="${S[i - 1]?.id || ''}" ${i ? '' : 'disabled'}>Zurück</button><button class="btn ${a.o ? 'key' : ''}" data-to="${S[i + 1]?.id || 'antworten'}">${S[i + 1] ? 'Weiter' : 'Zum Ergebnis'}</button></div>`; };
const unten = (x) => { const L = Object.entries(x.o); $('#wahl').style.setProperty('--n', L.length); $('#wahl').innerHTML = L.map(([k, o]) => `<button data-k="${k}" aria-current="${k === wert(x.id)}"><b>${o[0]}</b><small>${ans[x.id]?.o === k ? 'Deine Wahl' : o[3] ? 'Empfehlung' : ''}</small></button>`).join(''); };
const alsText = () => 'Werk-Atelier 19, aus dem Boden, meine Antworten\n' + S.map((x, i) => { const a = ans[x.id] || {}; return `${i + 1}. ${x.frage} ${a.o ? `${x.o[a.o][0]} (${x.id}/${a.o})` : 'offen'}${a.c ? `. ${a.c}` : ''}`; }).join('\n');
const blatt = () => { const n = S.length - fertig(); $('#all').innerHTML = `${S.map((x, i) => { const a = ans[x.id] || {}; return `<button class="c ${a.o ? 'mine' : ''}" data-to="${x.id}"><small>${i + 1}. ${x.frage}</small><b>${a.o ? x.o[a.o][0] : 'offen'}</b>${a.c ? `<small>${esc(a.c)}</small>` : ''}</button>`; }).join('')}<div class="end"><p>${n ? `${n} von ${S.length} noch offen.` : 'Alles beantwortet.'}</p><button class="btn key" data-copy>Antworten kopieren</button></div>`; };
function route() { const id = location.hash.slice(1), x = S.find((q) => q.id === id) || (id === 'antworten' ? null : S[0]); hier = x?.id || 'antworten'; for (const k in probe) delete probe[k]; document.body.classList.toggle('sheet', !x); $('#all').hidden = !!x; nav(); if (!x) { lauf++; return blatt(); } text(x); unten(x); spiele(); }
document.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b) return; const x = S.find((q) => q.id === hier), { to, nimm, k } = b.dataset; if (to) { location.hash = to; return; }
  if (nimm) { const a = (ans[hier] ??= {}); a.o = a.o === nimm ? null : nimm; probe[hier] = nimm; save(); nav(); text(x); unten(x); $('#side [data-nimm]').focus({ preventScroll: true }); }
  if (k) { probe[hier] = k; text(x); unten(x); $(`#wahl [data-k="${k}"]`).focus({ preventScroll: true }); spiele(); }
  if (b.id === 'los') spiele(); if ('lupe' in b.dataset) { lupe = !lupe; b.setAttribute('aria-pressed', lupe); spiele(); } if ('gross' in b.dataset) gross(true);
  if ('copy' in b.dataset) { let ok = false; try { await navigator.clipboard.writeText(alsText()); ok = true; } catch {} b.textContent = ok ? 'Kopiert' : 'Kopieren wurde blockiert'; } });
$('#side').addEventListener('input', (e) => { if (e.target.matches('textarea')) { (ans[hier] ??= {}).c = e.target.value; save(); } });
const gross = (an) => { document.body.classList.toggle('full', an); (an ? $('#klein') : $('[data-gross]')).focus({ preventScroll: true }); }; $('#klein').onclick = () => gross(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('full')) gross(false); });
new ResizeObserver(([e]) => { const { width: b, height: h } = e.contentRect, k = Math.min(b / 1180, h / 820); if (k) f.style.transform = `scale(${k}) translate(-50%, -50%)`; }).observe($('#stage'));
addEventListener('hashchange', route); route(); window.WA19 = { S, alsText, spiele, get G() { return f.contentWindow.gm16; } }; document.documentElement.dataset.ready = '1';
