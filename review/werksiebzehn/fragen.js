/* Round 17: key moments and key interactions on the board as it is today. Each topic names what it is about: handling, feel, mechanics, design, layout, type, wording.
   id: topic: question | then three answers, * marks the recommendation, the first is always today */
export const KAPITEL = [['stadt', 'Stadt setzen'], ['netz', 'Netz'], ['kraft', 'Markt und Strom'], ['wende', 'Wendepunkte'], ['flaeche', 'Layout'], ['schrift', 'Schrift'], ['wort', 'Beschriftung']];
const T = `
#stadt
zgriff: Bedienung: Du ziehst ein Haus auf die Karte: Wie liegt es am Finger?
Über dem Finger | So wie jetzt: Das Haus steht gerade über deinem Finger. | Du schätzt, wo es landet.
*Mit Lot | Es neigt sich beim Ziehen, ein Messinglot zeigt den genauen Platz darunter. | Ein Teil mehr im Bild.
Die Stadt wächst | Der Platz unter dir wird groß und kommt dir entgegen. | Verdeckt kurz die Nachbarn.
zziel: Design: Ein Haus in der Hand: Wie zeigt die Karte, wohin es darf?
Preise | So wie jetzt: Erreichbare Städte stehen hoch und tragen ihren Preis. | Du musst sie suchen.
*Licht auf die Ziele | Nur die erreichbaren Städte leuchten, das übrige Land tritt zurück. | Die Gegner sind kurz schwächer zu sehen.
Leitungen greifen | Von deinem Netz wachsen Leitungen zu jeder Stadt, die geht. | Bei vielen Zielen wird es voll.
znein: Gefühl: Die Stadt ist schon belegt: Wie weist sie dein Haus ab?
Es verschwindet | So wie jetzt: Das Haus ist weg, ein Satz sagt den Grund. | Fühlt sich an wie ein Fehler.
*Es rutscht ab | Das Haus kippt an der Kante ab und gleitet zurück zur Konsole. | Dauert eine Sekunde.
Die Stadt schließt sich | Vier Messingwinkel klappen zu, bevor du loslässt. | Hebt auch die Stadt des Gegners hervor.
zpreis: Beschriftung: Was es kostet, während du ziehst: Wo steht es?
In der Stadt | So wie jetzt: Die Zahl liegt auf dem freien Platz. | Dein Haus verdeckt sie beim Ankommen.
*Am Haus | Ein schwarzes Geldschild wandert mit und zählt hoch. | Liegt nah am Finger.
An deinem Geld | Dein Geld unten zählt schon herunter. | Der Blick muss hin und her.
zumzug: Bedienung: Ein geplantes Haus soll in eine andere Stadt: Wie?
Wegnehmen und neu setzen | So wie jetzt: erst Minus, dann die neue Stadt. | Zwei Schritte.
*Hinüberziehen | Du fasst das Haus an und ziehst es weiter. | Du musst es genau treffen.
Neue Stadt antippen | Das letzte Haus springt von selbst dorthin. | Wer zwei Städte will, muss umdenken.
zwucht: Gefühl: Dein Haus setzt auf: Wie schwer ist es?
Ruhig | So wie jetzt: Es kommt an, die Winkel schließen sich. | Wirkt leicht.
*Der Platz gibt nach | Die Platte sinkt kurz ein und federt zurück. | Nur aus der Nähe gut zu sehen.
Die Nachbarn hüpfen | Der Stoß läuft durch das Land, Häuser ringsum heben kurz ab. | Passt weniger zu schwerem Stein.
zfolge: Gefühl: Drei neue Städte: In welchem Takt landen sie?
Eine nach der anderen | So wie jetzt: Jede Stadt bekommt ihren eigenen Moment. | Dauert am längsten.
*Kurz, kurz, lang | Zwei fallen schnell, die letzte landet schwer. | Die ersten zwei bekommen weniger Gewicht.
Alle zugleich | Ein einziger Schlag. | Du siehst nicht jede einzeln.
zerstes: Design: Dein allererstes Haus: Ist es etwas Besonderes?
Wie jedes andere | So wie jetzt: Es landet und steht. | Der Beginn geht unter.
*Platte aus Messing | Deine Startstadt steht die ganze Partie auf einer Messingplatte. | Ein Zeichen mehr auf der Karte.
Licht im ganzen Land | Von dort läuft einmal Licht durch alle Leitungen. | Danach ist nichts mehr davon zu sehen.
#netz
zleitung: Design: Deine fertige Leitung: Wie sieht sie aus?
Masten | So wie jetzt: kleine Masten mit Draht in deiner Farbe. | Auf der ganzen Karte sehr fein.
Farbe in der Nut | Ein kräftiges Band liegt bündig im Stein. | Verliert die Masten.
*Beides | Masten oben, darunter füllt deine Farbe die Nut. | Die stärkste Farbe von allen dreien.
zkette: Bedienung: Mehrere Städte hintereinander: Wie planst du sie?
Stadt für Stadt | So wie jetzt: Jede Stadt ein Tipp. | Viele Tipps bei einem großen Zug.
*In einem Strich | Du ziehst den Finger durch die Städte, jede wird geplant. | Muss man einmal entdecken.
Nur das Ziel | Du tippst die letzte an, alle auf dem Weg kommen mit. | Plant vielleicht mehr, als du willst.
zschwelle: Mechanik: Diese Stadt löst Stufe 2 aus: Wann erfährst du es?
Danach | So wie jetzt: Das große Band kommt, wenn du gebaut hast. | Vielleicht wolltest du noch warten.
*Auf der Leiste | Schon beim Planen rückt dein Stein auf die gelbe Marke. | Die Leiste liegt weit oben.
An der Stadt | Ein Zettel an der Stadt sagt, was sich ändert. | Verdeckt ein Stück Karte.
zfertig: Mechanik: „Fertig“ gedrückt: Ist es sofort endgültig?
Ja, sofort | So wie jetzt: Ein Tipp, und die Häuser landen. | Ein falscher Tipp tut weh.
Taste halten | Erst wenn der Balken voll ist, wird gebaut. | Bremst dich jede Runde.
*Kurz zurück möglich | Die Häuser landen, drei Sekunden lang heißt die Taste „Zurück“. | Die Gegner warten so lange.
#kraft
zueberboten: Gefühl: Du wirst überboten: Was passiert mit deinem Gebot?
Die Zahl wechselt | So wie jetzt: Ein neuer Block liegt da. | Geht leicht vorbei.
*Dein Block kippt weg | Der neue schiebt ihn zur Seite. | Bei langem Bieten oft zu sehen.
Das Werk rückt weg | Es gleitet ein Stück von dir fort, hin zum neuen Gebot. | Bei mehreren Bietern viel Hin und Her.
zraus: Mechanik: „Passen“ ist endgültig: Wie schützt dich das Brett vor einem falschen Tipp?
Gar nicht | So wie jetzt: Ein Tipp, und du bist raus. | Ein Versehen kostet das Werk.
Zweiter Tipp | Die Taste wird rot und fragt „Nochmal“. | Ein Tipp mehr in jeder Auktion.
*Taste halten | Ein Balken läuft eine Sekunde, dann bist du raus. | Muss man einmal lernen.
zstueck: Bedienung: Brennstoff kaufen: Wie nimmst du ihn?
Antippen | So wie jetzt: Ein Tipp, ein Stück fliegt zum Werk. | Viele Tipps bei vollem Lager.
Ziehen | Du ziehst das Stück selbst in dein Werk. | Langsam bei mehreren Stücken.
*Über die Reihe streichen | Jedes Stück, das dein Finger berührt, kommt mit. Tippen geht weiter. | Leicht eins zu viel.
zfall: Gefühl: Kohle, Öl, Müll, Uran: Fallen sie alle gleich?
Ja | So wie jetzt: Alle vier federn kurz nach. | Der Stoff ist nur an der Farbe zu spüren.
*Jeder auf seine Art | Kohle fällt hart, Öl taumelt, Müll federt, Uran senkt sich langsam. | Uran dauert etwas länger.
Nur Uran anders | Das teuerste Stück bekommt seinen eigenen Moment. | Die anderen bleiben gleich.
zquelle: Design: Der Strom geht an: Woher kommt er?
Die Städte gehen an | So wie jetzt: Licht an Licht, ohne sichtbare Herkunft. | Werk und Stadt gehören nicht zusammen.
*Aus deinen Werken | Der Strom läuft aus der Konsole über den Rand auf die Karte. | Dauert etwas länger.
Von der ersten Stadt | Er beginnt am Anfang deines Netzes und läuft weiter. | Die Werke bleiben außen vor.
#wende
zzug: Gefühl: Dein Zug ist zu Ende: Wie geht er an den Nächsten?
Die Taste wechselt | So wie jetzt: Auf ihr steht das Haus des Nächsten. | Auf der Karte geschieht nichts.
*Der Lichtrahmen wandert | Er zieht von der Karte zur Matte des Nächsten. | Jedes Mal eine große Bewegung.
Deine Konsole geht zurück | Sie sinkt ab, das Brett wird an den Rändern dunkler. | Zeigt nicht, wer dran ist.
zdrei: Design: Die Karte für Stufe 3 wird aufgedeckt: Wie groß ist der Moment?
Das Band | So wie jetzt: „Stufe 3“ zieht einmal quer über das Brett. | Sieht aus wie jede andere Ansage.
*Die Karte selbst | Sie steigt aus dem Stapel, dreht sich um und zeigt sich groß. | Verdeckt kurz das Land.
Die Auktion baut sich um | Zwei Werke gehen, sechs rücken zusammen: Du siehst, was neu ist. | Kein großer Auftritt.
zfuehrung: Mechanik: Wer führt, baut in der nächsten Runde als Letzter: Sagt es dir das Brett?
Nein | So wie jetzt: Du siehst es erst, wenn die Runde beginnt. | Überrascht neue Spieler.
*Ein Pfeil an deiner Matte | Er zeigt auf den Platz, an den du rückst. | Ein Zeichen mehr links.
Ein Zettel | Er erklärt es, wenn du in Führung gehst. | Auf Dauer bekannt.
zletzte: Gefühl: Du baust die Stadt, die das Spiel beendet: Wie fühlt sie sich an?
Wie jede andere | So wie jetzt: Sie landet und steht. | Der größte Moment geht unter.
Dein Netz leuchtet auf | Alle deine Leitungen und Häuser gehen einmal an. | Sieht aus wie die Stromphase.
*In Zeitlupe | Der Blick geht nah heran, das Haus sinkt langsam. | Zwei Sekunden länger.
#flaeche
zkarte: Layout: Du baust: Wie viel Platz bekommt die Karte?
So viel wie jetzt | Alles bleibt an seinem Platz. | Städte sind klein für den Finger.
*Etwas größer | Die Leiste oben fährt hinaus, Matten und Markt werden etwas kleiner. | Die Zahlen links werden kleiner.
Fast alles | Nur Karte, Geld, Taste und vier kleine Schilder der Gegner. | Werke und Markt sind weg.
zpult: Layout: Du baust: Was liegt auf deiner Konsole?
Werke, Geld, Taste | So wie jetzt: Ein Haus steht klein daneben. | Die Werke brauchst du hier kaum.
*Häuser vorn | Drei große Häuser zum Ziehen, die Werke klein daneben. | Die Konsole sieht in jeder Phase anders aus.
Für beide Daumen | Häuser in der linken Ecke, Taste in der rechten. | Der Hilfesatz braucht einen neuen Platz.
zliste: Layout: Du baust: Was steht rechts neben der Karte?
Stapel und Auktion | So wie jetzt: Die nächste Auktion bleibt zu sehen. | Hilft dir beim Bauen wenig.
*Deine Bauliste | Jede geplante Stadt mit Preis, darunter die Summe. | Die Auktion ist so lange weg.
Alle Ziele | Jede erreichbare Stadt mit Preis, geplante mit Haus. | Kann in großen Ländern lang werden.
#schrift
zschrift: Schriftart: Welche Schrift trägt das Brett?
Futura, kräftig | So wie jetzt: breit und schwer. | Wirkt auf kleinen Flächen gedrängt.
*Futura, schlank | Dieselbe Schrift, feiner und ruhiger. | Kleine Wörter sind etwas schwächer.
DIN | Die Schrift der Straßenschilder und der Technik. | Weniger Bauhaus.
zziffer: Ziffern: Preise, Geld und Werke: Wie sehen die Zahlen aus?
Breit | So wie jetzt: Futura, breit und schwer. | Große Beträge brauchen viel Platz.
*Schmal und größer | Mehr Höhe auf derselben Fläche. | Passt weniger zu den breiten Wörtern.
Alle gleich breit | Ziffern der DIN, beim Zählen springt nichts. | Eine zweite Schrift auf dem Brett.
zform: Schreibweise: Groß oder klein?
Bauen | So wie jetzt: großer Anfang, kleiner Rest. | Ganz normal.
BAUEN | Alles groß und weit gesetzt, wie graviert. | Lange Wörter werden klein.
*bauen | Alles klein, wie es das Bauhaus 1925 eingeführt hat. | Im Deutschen ungewohnt.
zpraeg: Material: Wie sitzt die Schrift im Stein?
Aufgedruckt | So wie jetzt: schwarz und flach. | Wirkt wie ein Aufkleber.
In Messing | Jede Zahl ist als Metall eingelegt. | Auf Elfenbein schwächer zu lesen.
*Eingeschnitten | Die Zeichen liegen vertieft, die Kante fängt Licht. | Etwas heller als Schwarz.
#wort
zstadt: Stadtnamen: Welche Städte tragen beim Bauen ihren Namen?
Nur die berührte | So wie jetzt: Der Name kommt unter deinem Finger. | Ohne Tipp bleibt die Karte stumm.
*Die du bauen kannst | Jede erreichbare Stadt trägt ihren Namen. | Bei viel Geld werden es viele.
Alle | Jede Stadt auf der Karte. | Dicht, Namen liegen auf Leitungen.
ztaste: Große Taste: Drei Städte sind geplant: Was steht darauf?
Fertig | So wie jetzt. | Sagt nicht, was geschieht.
*Bauen, €48 | Was du tust und was es kostet, wie beim Kaufen. | Kleinere Buchstaben.
3 Städte, €48 | Was du bekommst und was es kostet. | Sagt nicht, was die Taste tut.
zsatz: Ton: Du planst eine Stadt: Wie spricht das Brett mit dir?
Genau | So wie jetzt: Platz, Leitung, Summe und Rest in einem Satz. | Viel zu lesen.
*Knapp | „Lübeck, €15“. Der Rest steht schon auf der Konsole. | Leitung und Platz nicht getrennt.
Erzählend | „Mit Lübeck reicht dein Netz bis an die Ostsee“. | Der Preis fehlt.
zfehl: Zu teuer: Dein Geld reicht nicht: Wie sagt es dir das Brett?
Was fehlt | So wie jetzt: „Hamburg kostet €18, dir fehlen €6“. | Klingt nach Absage.
Was noch nötig ist | „Noch €6, dann gehört Hamburg dir“. | Etwas länger.
*An der Stadt | Ein rotes Schild mit −6, direkt wo du tippst. Kein Satz. | Erklärt sich nur über die Zahl.
zeinheit: Zahlen der Rivalen: Auf jeder Matte stehen zwei kleine Zahlen: Wie verstehst du sie?
Gar nicht beschriftet | So wie jetzt: zwei Zahlen nebeneinander. | Neue Spieler raten.
*Mit Zeichen | Das Haus steht für Städte, ein Blitz für den Strom. | Etwas enger.
Finger darauf | Ein Zettel erklärt beide Zahlen. | Du musst danach fragen.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
