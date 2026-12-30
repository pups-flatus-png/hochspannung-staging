import alt from '../werkzehn/szenen.js';
import { ST } from '../werk/stand.js';
import kern from './kern.js';
import material from './material.js';
import auktion from './auktion.js';
import markt from './markt.js';
import karte from './karte.js';
import strom from './strom.js';
import ablauf from './ablauf.js';
/* words that are engraved in this round; the letter plate is cut when the stage is built */
const WEG = 'Québec|Russland|Iberien|Korea|Benelux|Mitteleuropa|Nordeuropa|Umspannwerk|Freizeitpark|Lagerhalle|Liefervertrag|Rohstoffmangel|Flux-Generator|Industriespionage|Rohstoffüberschuss|Freisprung|Inseln|Baden|Neues Spiel|Schnellstart|Aufgaben|Pflicht|Nordamerika|Australien|Brasilien'.split('|'); /* the plate holds 188 words */
ST.WORDS.splice(0, ST.WORDS.length, ...ST.WORDS.filter((w) => !WEG.includes(w)));
ST.WORDS.push(...['bleiben', 'Voll', 'voll', 'Nur noch 2', 'Verbinde Städte, solange dein Geld reicht', 'Du bist dran', 'Warten', 'Fertig', 'Kauft Werk 26', 'Holt 2 Kohle', 'Baut Hannover', 'Gelb: Hannover', 'Noch einmal?', 'Gleiches Land', 'Neues Land', 'Wer spielt mit?', '0', '+1', '+2', '+3', '+4', '+5', ...ST.DE.cities.filter((_, i) => i < 21 || i > 28).map((c) => c.name)].filter((w) => !ST.WORDS.includes(w)));
export default [...alt, kern, material, auktion, markt, karte, strom, ablauf];
