/* Round 11: the finished ivory game, how it reads and feels while you play. Your board colour (first question) carries into every other film. */
import { start } from '../werk/rahmen.js';
import * as fragen from './fragen.js';
import szenen from './szenen.js';
start({ key: 'gm2-werk-atelier-11', titel: 'Werk-Atelier 11', szenen, fragen, kunst: (W, ans) => { W.grund11 = { A: W.lin('#A8A296'), B: W.lin('#8E9290'), C: W.lin('#5B6468') }[ans.brett?.o || 'A']; }, brett: (W) => W.brett11film, vorher: 'Du', links: '<a href="../werkzehn/index.html">Runde 10</a><a href="../index.html">Studio</a>' });
