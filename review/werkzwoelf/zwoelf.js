/* Round 12: the ivory game as it is played now. What the board is made of, how a phase takes the stage, how a game is set up, and what is still open. Your board (first question) carries into every other film. */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-12', titel: 'Werk-Atelier 12', szenen, fragen, kunst: (W, ans) => { W.stoff12 = ans.brettstoff?.o || null; }, brett: (W) => W.brett12film, vorher: 'Du', links: '<a href="../werkelf/index.html">Runde 11</a><a href="../index.html">Studio</a>' });
