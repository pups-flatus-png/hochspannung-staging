import alt from '../werkelf/szenen.js';
import { ST } from '../werk/stand.js';
import kern from './kern.js';
import brett from './brett.js';
import phasen from './phasen.js';
import aufbau from './aufbau.js';
import auktion from './auktion.js';
import markt from './markt.js';
import karte from './karte.js';
import rahmen from './rahmen.js';
/* words that are engraved in this round; the plate holds 188 */
const WEG = 'Nur im Süden|Kein Uran|Geschützt|Geht weg|Rückt nach|Ab Stufe 2|Fähre|Wien|Paris|CO₂|Mine|−3|Kauft Werk 26|Holt 2 Kohle|Baut Hannover|Gelb: Hannover|Noch einmal?|Gleiches Land|Neues Land|Wer spielt mit?|Verträge|Ereignisse|Nur noch 2|Noch 3'.split('|');
ST.WORDS.splice(0, ST.WORDS.length, ...ST.WORDS.filter((w) => !WEG.includes(w)));
ST.WORDS.push(...['im Stapel', 'Leicht', 'Farbe', 'Extras', 'Alles', 'Bedarf', 'Nachschub', 'Steuern', 'Umspannwerk', 'Lagerhalle', 'Freizeitpark', 'Neues Spiel', 'Schnellstart', 'Aufgaben', 'Brasilien', 'Korea', 'Nordamerika', 'Menü', '1', '2', '3', '4', '5', '6', 'rid Master', 'Karte, Rivalen, Regionen', 'Zufällige Karte und Rivalen', 'Heutiges Spiel und 3 Aufgaben'].filter((w) => !ST.WORDS.includes(w)));
export default [...alt, kern, brett, phasen, aufbau, auktion, markt, karte, rahmen];
