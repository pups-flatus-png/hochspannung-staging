import alt from '../werkvier/szenen.js';
import brett from './brett.js';
import gefuege from './gefuege.js';
import vor from './vor.js';
import karte5 from './karte.js';
import auktion from './auktion.js';
import stoff from './stoff.js';
import lauf from './lauf.js';
import ende from './ende.js';
/* the scenes of rounds 2 to 4 come first: what they put on W is what round 5 refines */
export default [...alt, brett, gefuege, vor, karte5, auktion, stoff, lauf, ende];
