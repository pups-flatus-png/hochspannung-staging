import alt from '../werkzwoelf/szenen.js';
import { ST } from '../werk/stand.js';
import kern from './kern.js';
import brett from './brett.js';
import buehne from './buehne.js';
import handeln from './handeln.js';
import karte from './karte.js';
import rivalen from './rivalen.js';
import weg from './weg.js';
/* words that are engraved in this round; the plate holds 188 */
const WEG = 'Leicht|Normal|Schwer|Experte|Extras|Farbe|Steuern|Bedarf|Umspannwerk|Lagerhalle|Freizeitpark|Brasilien|Korea|Nordamerika'.split('|');
ST.WORDS.splice(0, ST.WORDS.length, ...ST.WORDS.filter((w) => !WEG.includes(w)));
ST.WORDS.push(...['Passen', 'Weiter', 'Ada', 'Otto', 'Emil', 'Frieda', 'Spieler', 'Regionen', 'Rivalen', 'Größe', 'Wege', 'Regeln', 'Start', 'Wie letztes Mal', 'Deine Kraftwerke', 'baut früh', 'spart', 'sammelt', 'wartet', 'Reicht', '+2', '+1', '+5'].filter((w) => !ST.WORDS.includes(w)));
export default [...alt, kern, brett, buehne, handeln, karte, rivalen, weg];
