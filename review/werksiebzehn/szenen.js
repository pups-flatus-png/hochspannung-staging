import alt from '../werkzwoelf/szenen.js';
import zwei from '../werkzwei/werke.js';
import { ST } from '../werk/stand.js';
import { karteWerk } from './stein17.js';
import schrift from './schrift.js';
import kern from './kern.js';
import vorlage from './vorlage.js';
import stadt from './stadt.js';
import netz from './netz.js';
import kraft from './kraft.js';
import wende from './wende.js';
import flaeche from './flaeche.js';
import lettern from './lettern.js';
/* words that are engraved in this round; the plate holds 188 */
const WEG = 'Farbe|Steuern|Bedarf|Umspannwerk|Lagerhalle|Freizeitpark|Brasilien|Korea|Nordamerika|Firma|Rang|Plan|Vorher|Jeder|Wende|Alle öffnen|Beste|Verbinde Städte, solange dein Geld reicht|Du bist dran|Startstadt|Gas|Aus|An'.split('|');
ST.WORDS.splice(0, ST.WORDS.length, ...ST.WORDS.filter((w) => !WEG.includes(w)));
ST.WORDS.push(...['?', 'Reicht', 'Letzte Runde', 'Schnell', 'Voll', 'Nord', 'Ost', 'West', 'Mitte', 'Südwest', 'Südost', 'Nochmal', 'Startstadt', 'Abgeben', 'Wählen', 'Bauliste', 'Zusammen', '3 Städte', 'Lübeck'].filter((w) => !ST.WORDS.includes(w)));
/* the cards of the plants as the game prints them since round 13 */
const i = alt.indexOf(zwei), karten = (W) => { W.werk = karteWerk(W); return {}; };
export default [schrift, ...alt.slice(0, i + 1), karten, ...alt.slice(i + 1), kern, vorlage, stadt, netz, kraft, wende, flaeche, lettern];
