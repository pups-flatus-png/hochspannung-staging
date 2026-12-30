import alt from '../werkzwoelf/szenen.js';
import zwei from '../werkzwei/werke.js';
import { ST } from '../werk/stand.js';
import { karteWerk } from './stein14.js';
import kern from './kern.js';
import brett from './brett.js';
import karte from './karte.js';
import markt from './markt.js';
import strom from './strom.js';
import anfang from './anfang.js';
import hand from './hand.js';
import rivalen from './rivalen.js';
import laender from './laender.js';
import ordnung from './ordnung.js';
/* words that are engraved in this round; the plate holds 188 */
const WEG = 'Farbe|Steuern|Bedarf|Umspannwerk|Lagerhalle|Freizeitpark|Brasilien|Korea|Nordamerika|Firma|Rang|Plan|Vorher|Jeder|Wende|Alle öffnen|Beste|Verbinde Städte, solange dein Geld reicht|Du bist dran|Startstadt|Gas|Aus|An'.split('|');
ST.WORDS.splice(0, ST.WORDS.length, ...ST.WORDS.filter((w) => !WEG.includes(w)));
ST.WORDS.push(...['?', 'Reicht', 'Deine Farbe', 'Letzte Runde', 'Schnell', 'Voll'].filter((w) => !ST.WORDS.includes(w)));
/* the cards of the plants as the game prints them since round 13 */
const i = alt.indexOf(zwei), karten = (W) => { W.werk = karteWerk(W); return {}; };
export default [...alt.slice(0, i + 1), karten, ...alt.slice(i + 1), kern, brett, karte, markt, strom, anfang, hand, rivalen, laender, ordnung];
