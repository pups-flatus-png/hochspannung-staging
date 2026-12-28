/* Round 4: whole interfaces first, then every note of round 3 as a new film (DEC-244 to DEC-247). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your design opens with one round on the screen you chose */
start({ key: 'gm2-werk-atelier-4', titel: 'Werk-Atelier 4', szenen, fragen, brett: (W, best) => W.konzepte[best('konzept')], vorher: 'Runde 3', links: '<a href="../werkfuenf/index.html">Runde 5</a><a href="../werkdrei/index.html">Runde 3</a><a href="../index.html">Studio</a>' });
