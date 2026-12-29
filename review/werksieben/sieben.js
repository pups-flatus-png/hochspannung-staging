/* Round 7: what was „fast“ or open in round 6 comes back in new directions, plus moments without a design so far (DEC-263 to DEC-270). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your design opens on the arrangement you chose */
start({ key: 'gm2-werk-atelier-7', titel: 'Werk-Atelier 7', szenen, fragen, brett: (W, best) => W.seiten7[best('seiten')], vorher: 'Runde 6', links: '<a href="../werkacht/index.html">Runde 8</a><a href="../werksechs/index.html">Runde 6</a><a href="../index.html">Studio</a>' });
