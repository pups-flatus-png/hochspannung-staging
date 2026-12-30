/* Round 13: the slate board after its first day. What can be read and felt better, chapter by chapter. The land you choose in the first question lies on the board in every later film. */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-13', titel: 'Werk-Atelier 13', szenen, fragen, kunst: (W, ans) => { W.land13 = ans.landton?.o || null; }, brett: (W) => W.brett13film, vorher: 'Du', links: '<a href="../werkzwoelf/index.html">Runde 12</a><a href="../index.html">Studio</a>' });
