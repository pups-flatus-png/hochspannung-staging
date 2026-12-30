/* Round 14: the slate board with the answers of round 13. Thirty questions on how it looks and feels, twenty on the game itself: how rivals play, what makes a country different, and one order for everything. */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-14', titel: 'Werk-Atelier 14', szenen, fragen, kunst: () => {}, brett: (W) => W.brett14film, vorher: 'Du', links: '<a href="../werkdreizehn/index.html">Runde 13</a><a href="../index.html">Studio</a>' });
