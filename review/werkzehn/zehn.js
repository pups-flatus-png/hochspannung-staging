/* Round 10: four openings, the notes of round 9, and the moments without a design so far, on one board that carries every answer (DEC-287 to DEC-293). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-10', titel: 'Werk-Atelier 10', szenen, fragen, brett: (W) => W.brett10film, vorher: 'Runde 9', links: '<a href="../werkneun/index.html">Runde 9</a><a href="../index.html">Studio</a>' });
