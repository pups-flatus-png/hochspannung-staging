/* Round 2 of the questionnaire: your answers from round 1 are the ground, your notes and the open questions are the new films (DEC-236 to DEC-239). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
const FEST = ['form', 'zusammen', 'anschluss', 'strecke', 'staedte'], kunst = (W, ans) => { W.art2 = Object.fromEntries(FEST.map((k) => [k === 'strecke' ? 'geteilt' : k, ans[k]?.o || fragen.rec(k)])); };
/* your board: built from the answers of both rounds */
const brett = (W, best) => { const { feld, spiel, licht, part, ST } = W, box = [-3.7, 3.7, .7, -5.1, 4.6], F = ST.SNAP.final; return { len: 11, cam: [[0, { box: [-1.7, 1.7, .8, .3, 2.6], pitch: .60, yaw: -.25 }], [5.5, { box, pitch: .92 }], [7, { box, pitch: .92 }], [11, { box, pitch: .80, yaw: .12 }]], draw(t, L) { const M = W.unter(best('tisch'), best('ebene'), t); licht(L, 'karte', 'blau', part(t, 7, 1.6)); spiel(M, { S: F, p: (id, i) => part(t, .4 + i * .42, .6), c: (id, n) => part(t, .1 + n * .42, .6, 'out'), em: (id) => .7 * part(t, 7.4 + id * .3, .4), lit: (id, c, n) => part(t, 7.5 + id * .3 + n * .06, .3) }); } }; };
start({ key: 'gm2-werk-atelier-2', titel: 'Werk-Atelier 2', szenen, fragen, kunst, brett, links: '<a href="../werk/index.html">Runde 1</a><a href="../werkdrei/index.html">Runde 3</a><a href="../index.html">Studio</a>' });
