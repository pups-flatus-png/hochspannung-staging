/* Round 6: the board of round 5 taken further, built from its answers (DEC-256 to DEC-262). */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
/* your design opens on the arrangement you chose */
start({ key: 'gm2-werk-atelier-6', titel: 'Werk-Atelier 6', szenen, fragen, brett: (W, best) => W.anordnung6[best('anordnung')], vorher: 'Runde 5', links: '<a href="../werksieben/index.html">Runde 7</a><a href="../werkfuenf/index.html">Runde 5</a><a href="../index.html">Studio</a>' });
