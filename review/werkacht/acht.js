/* Round 8: what was „fast“ or open in round 7 comes back in new directions, plus moments without a design so far (DEC-271 to DEC-278). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your design opens on the larger board */
start({ key: 'gm2-werk-atelier-8', titel: 'Werk-Atelier 8', szenen, fragen, brett: (W, best) => W.brett8film[best('brettgross')], vorher: 'Runde 7', links: '<a href="../werkneun/index.html">Runde 9</a><a href="../werksieben/index.html">Runde 7</a><a href="../index.html">Studio</a>' });
