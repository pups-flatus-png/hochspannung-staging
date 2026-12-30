/* Round 15: the slate board with the answers of round 14. Thirteen ideas taken from a design sample, thirty-seven questions that are still open. */
import './linse.js';
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-15', titel: 'Werk-Atelier 15', szenen, fragen, kunst: () => {}, brett: (W) => W.brett15film, vorher: 'Du', links: '<a href="../werkvierzehn/index.html">Runde 14</a><a href="../index.html">Studio</a>' });
