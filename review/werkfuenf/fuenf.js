/* Round 5: one physical board and everything round it, built from the round 4 answers (DEC-249 to DEC-253). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your design opens on the way of joining you chose */
start({ key: 'gm2-werk-atelier-5', titel: 'Werk-Atelier 5', szenen, fragen, brett: (W, best) => W.gefuege5[best('gefuege')], vorher: 'Runde 4', links: '<a href="../werksechs/index.html">Runde 6</a><a href="../werkvier/index.html">Runde 4</a><a href="../index.html">Studio</a>' });
