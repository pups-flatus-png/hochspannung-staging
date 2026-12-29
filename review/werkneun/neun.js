/* Round 9: every answer on the whole board of a real game, the notes of round 8 and the special rules of all 19 maps (DEC-279 to DEC-286). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-9', titel: 'Werk-Atelier 9', szenen, fragen, brett: (W, best) => W.brett9film[best('rechts')], vorher: 'Runde 8', links: '<a href="../werkzehn/index.html">Runde 10</a><a href="../werkacht/index.html">Runde 8</a><a href="../index.html">Studio</a>' });
