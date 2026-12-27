/* Round 3: what you accepted in round 2 is the ground, every note and open question is a new film (DEC-240 to DEC-243). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your board: the table and the ending you chose, on the houses and lines of round 2 */
const brett = (W, best) => { const { spiel, licht, part, ST } = W, box = [-3.9, 3.9, .7, -5.1, 4.7], F = ST.SNAP.final; return { len: 11, cam: [[0, { box: [-1.7, 1.7, .8, .3, 2.6], pitch: .60, yaw: -.25 }], [5.5, { box, pitch: .92 }], [7, { box, pitch: .92 }], [11, { box, pitch: .80, yaw: .12 }]], draw(t, L) { licht(L, 'karte', 'blau', part(t, 7, 1.6)); spiel(W.tisch3(best('tisch'), t), { S: F, p: (id, i) => part(t, .4 + i * .42, .6), c: (id, n) => part(t, .1 + n * .42, .6, 'out'), em: (id) => .7 * part(t, 7.4 + id * .3, .4), lit: (id, c, n) => part(t, 7.5 + id * .3 + n * .06, .3) }); } }; };
start({ key: 'gm2-werk-atelier-3', titel: 'Werk-Atelier 3', szenen, fragen, brett, vorher: 'Runde 2', links: '<a href="../werkvier/index.html">Runde 4</a><a href="../werkzwei/index.html">Runde 2</a><a href="../index.html">Studio</a>' });
