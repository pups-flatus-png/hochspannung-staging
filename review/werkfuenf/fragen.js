/* Round 5, from the round 4 answers of 28 December (DEC-249 to DEC-253). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 4; a leading ! means it was said after round 5 went live; a question without it closes a gap. */
export const KAPITEL = [['brett', 'Brett'], ['vor', 'Start'], ['karte', 'Karte'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['lauf', 'Dazwischen'], ['ende', 'Ende']];
const T = `
#brett
gefuege: Ein Stück: Wie werden Matten, Markt, Auktion und Karte ein Ganzes? > !Ein stimmiges, hochwertiges Arrangement, fließend in 3D und zum Anfassen.
Einlegearbeit | Jedes Teil sinkt in sein Fach in einer Platte. Was dran ist, hebt sich dir entgegen. | Die Matten haben keine Verbindung zur Karte.
*Am Netz | Jede Matte dockt neben ihren Städten an und versorgt sie über eine echte Leitung. | Fünf Leitungen über der Karte.
Klappflügel | Ein geschlossener Kasten öffnet sich, das Land wächst heraus. Was dran ist, klappt zu dir. | Das Aufklappen dauert drei Sekunden.
brett: Anordnung: Wie liegt alles um die Karte? > !Die Karte muss groß sein, sie ist das zentrale Element.
*Karte in der Mitte | Die Karte ist das Größte auf dem Brett und bleibt in jeder Phase im Bild. Rivalen in den Ecken. | In der Gesamtansicht sind Zahlen klein.
Rivalen links, Preise unten | Alle Brennstoffe liegen auf einer Preisleiste vor dir. Die Rivalen stehen links untereinander. | Die Leiste nimmt der Karte Höhe.
Runder Tisch | Eine Drehscheibe bringt Auktion, Markt und Karte zu dir. | Hier ist die Karte am kleinsten.
blick: Überblick: Wie kommst du zu den anderen Teilen?
Zwei Finger | Zusammenziehen zeigt das ganze Brett. Ein Teil antippen, und du bist dort. | Die Geste muss man kennen.
Kleiner Plan | Ein Plan des Bretts liegt unten links. Antippen bringt dich hin. | Verdeckt immer eine Ecke.
*Nachbarn am Rand | Markt und Auktion schauen links und rechts herein und tragen ein Schild. | Die Karte wird etwas schmaler.
fahrt: Phasenwechsel: Wie kommst du zum nächsten Teil? > Ein Zoom zum anderen Teil des Spielbretts wäre nachvollziehbarer.
Flach hinüber | Die Kamera gleitet tief über das Brett vom Markt zur Karte. | Du siehst unterwegs wenig vom Rest.
*Hoch, dann hinein | Erst das ganze Brett, dann das Ziel. So weißt du immer, wo du bist. | Dauert eine Sekunde länger.
Das Teil kommt zu dir | Die Kamera bleibt, der Markt schiebt sich vor dich und wieder zurück. | Verdeckt kurz den Süden der Karte.
bilanz: Bilanz: Wie siehst du, was alle getan haben? > Bilanz ja, aber mit Zoom zum anderen Teil.
Blatt, dann Zoom | Das Blatt liegt auf dem Markt. Danach hebt die Kamera ab und fährt zur Karte. | Du liest, statt zuzusehen.
*Auf dem Brett | Die Kamera steigt hoch, und jeder Einkauf fliegt zu seiner Firma. Dann geht es zur Karte. | Dauert am längsten.
Streifen oben | Die Bilanz läuft oben mit, während die Kamera schon fährt. | Zwei Dinge auf einmal.
sitze: Rivalen: Wie stehen die Gegner am Brett?
*Offene Pulte | Alle Kraftwerke, Vorräte und Münzen liegen offen, wie bei dir. | Kleine Modelle in der Gesamtansicht.
Mit Blende | Eine Blende in Firmenfarbe verdeckt die Werke. Davor stehen Geld und Städte. | Du musst nachsehen, wer was hat.
Nur ein Turm | Die Höhe zeigt die Städte, daneben liegt das Geld. | Kraftwerke fehlen ganz.
pultort: Dein Pult: Was bleibt von dir immer zu sehen?
*Leiste unten | Werke, Vorrat, Geld und der rote Knopf bleiben, egal wo die Kamera ist. | Kostet überall Höhe.
Hervorziehen | Ein Griff vorn am Brett. Ziehen bringt dein Pult nach vorn. | Ein Griff mehr für jede Zahl.
Klappt hoch | Dein Pult liegt flach und stellt sich beim Antippen schräg auf. | Du verlässt dafür die Karte.
akte: Rivalen-Akte: Wie öffnest du einen Gegner? > Leiste, dann Akte: fast.
Die Kamera geht hin | Antippen fährt an das Pult des Rivalen. Darunter steht der Rest. | Die Karte rückt an den Rand.
*Akte klappt auf | Am Pult des Rivalen klappt eine Akte hoch. Die Karte bleibt stehen. | Weniger Platz für Modelle.
Pult kommt vor | Das Pult fliegt nach vorn neben deins, zum direkten Vergleich. | Viel Bewegung für einen Blick.
rand: Rand: Woraus ist das Brett gebaut?
Reine Platte | Elfenbeinfarbener Stein mit einer feinen Schattenfuge. | Das Brett braucht guten Schatten.
*Kirschholzrahmen | Eine schmale Holzleiste mit dunklen Eckverbindern. | Holz ist ein weiteres Material.
Stahlkante | Dünner Stahl, an jeder Ecke ein Pfosten mit Farbkappe. | Wirkt kühler und technischer.
#vor
laender: Kartenwahl: Wie blätterst du durch die Länder? > Die Karte sieht aus wie ein Klumpen und braucht viel Verbesserung.
*Relief zum Wischen | Jedes Land mit echtem Umriss, Regionen und Städten auf seiner Platte. | 19 Länder sind viele Wischer.
Kartenschrank | Jede Schublade trägt einen Namen. Öffnen zeigt das Modell. | Die Form siehst du erst nach dem Öffnen.
Globus mit Modell | Der Globus dreht sich zum Land, daneben wächst das Modell. | Globus und Land teilen sich den Platz.
relief: Material: Woraus ist ein Land gemacht? > Die Karte braucht viel Verbesserung.
*Gefärbter Stein | Jede Region ist ein eigener Block in einer ruhigen Farbe. | Fünf Farben auf dem Brett.
Elfenbein auf Farbe | Oben helle Platten, die Farbe siehst du nur an den Kanten. | Regionen trennst du schlechter.
Schichten | Jede Region ist verschieden hoch gestapelt, wie ein Geländemodell. | Die Höhe bedeutet nichts im Spiel.
regel: Kartenregeln: Wie lernst du, was auf dieser Karte anders ist? > Extra-Regeln müssen spannend und hochwertig im Bauhaus-Stil gezeigt werden.
Drei Modelle | Jede Regel ist ein kleines Objekt auf einem Farbfeld, darunter ein Satz. | Sechs Regeln brauchen zwei Reihen.
Plakat | Ein Bauhaus-Plakat links, Land und Regeln rechts. | Jede Karte braucht ihr eigenes Plakat.
*Vorgeführt | Regel für Regel bewegt sich das Modell und zeigt, was passiert. | Dauert, lässt sich aber überspringen.
regionen: Regionen: Wie stellst du dein Spielgebiet zusammen? > Das ganze Modell muss sichtbar sein.
*Versenken und heben | Das ganze Land liegt vor dir. Antippen senkt eine Region oder hebt sie. | Die gesenkte Region bleibt als Umriss.
Selbst zusammenlegen | Du legst Region für Region auf die leere Platte. | Fünf Griffe statt zwei.
Vom Start aus | Du tippst eine Region an, die Nachbarn kommen dazu. | Du bestimmst nur den Anfang.
firmen: Deine Firma: Welche Häuser haben Charakter? > Wirkt seelenlos und eines Bauhaus-Designers nicht würdig.
Formenlehre | Jede Firma ist eine Grundform: Kugel, Halbkreis, Kreuz, Würfel. | Sehr abstrakt.
*Sechs Werke | Jede Firma ist ein eigenes Industriegebäude: Gasometer, Förderturm, Sheddach. | Mehr Details auf kleinem Raum.
Bühnenfiguren | Figuren aus Kegeln und Scheiben, wie im Triadischen Ballett. | Kein Bezug zum Strom.
anzahl: Mitspieler: Wie bestimmst du, wie viele spielen? > Die Zahl der Mitspieler braucht eine Darstellung aus dem Bauhaus.
*Stühle am Tisch | Für jede Firma steht ein Freischwinger am runden Tisch. | Die Zahl steht nur im Knopf.
Kugeln auf der Stange | Du schiebst Scheiben wie bei einem Rechenbrett. | Erinnert an die Schule.
Farbkreis | Jede Firma ist ein Teil des Kreises, die Mitte zeigt die Zahl. | Sagt nichts über Personen.
staerke: Schwierigkeit: Woran siehst du, wie stark die Rivalen sind? > Die Schwierigkeit braucht spannendere Darstellungen aus dem Bauhaus.
Gewichte | Drei Gewichte aus Stahl. Je schwerer, desto stärker. | Zeigt nicht, was anders wird.
Räderwerk | Ein Rad, vier Räder, fünf Räder. Mehr Räder denken weiter. | Unterschied zwischen zwei und drei ist klein.
*Balance | Zylinder, Würfel, Pyramide auf der Spitze. Je höher, desto kühner. | Man muss kurz überlegen.
schritte: Neues Spiel: Wie siehst du, wie weit du bist? > Schritt für Schritt mit mehr Handwerk und Gefühl in den Fingern.
*Setzkasten | Jede Antwort fällt als Modell in ihr Fach. Antippen ändert sie. | Sechs kleine Modelle nebeneinander.
Lochkarte | Jede Wahl stanzt ein Loch, am Ende ist die Karte dein Spiel. | Löcher liest du nicht.
Sechs Walzen | Jede Wahl dreht eine Walze in ihrer Farbe an ihren Platz. | Viel Schrift auf den Walzen.
#karte
tief: Gesperrte Region: Wie sieht aus, was nicht mitspielt? > Versenkt: fast.
*Versenkt mit Schatten | Die Region liegt tiefer. Nur ihre Kante zeichnet sich ab. | Die Städte dort sind nicht zu sehen.
Abgedeckt | Eine glatte Platte mit Stahlnieten liegt darüber. | Sieht aus wie ein Bauteil.
Eingeritzt | Städte und Wege sind als feine Linien im Tisch graviert. | Mehr Linien neben der Karte.
preis: Baupreis: Wie zeigt die Karte, was eine Stadt kostet? > Auf der Karte: fast.
Fahnen | Jede Stadt trägt ein Preisschild am Mast. Die gewählte wird rot. | Masten verdecken Nachbarn.
*Zahl im Sockel | Der Preis steht auf dem Bauplatz. Gewählt teilt er sich in Platz und Weg. | Zahlen liegen flach.
Münzen | Neben der Stadt liegt der Stapel, den du bezahlst. | Abzählen dauert, die Zahl steht daneben.
wahl: Stadt wählen: Wie wählst du eine Stadt aus?
Stein ziehen | Du ziehst einen Bauplatz vom Rand auf die Stadt. Er rastet ein. | Lange Wege mit dem Finger.
*Antippen, dann bauen | Ein Tipp hebt die Stadt an und zeigt den Preis. Der Knopf baut. | Zwei Schritte statt einem.
Heran, dann tippen | Die Karte kommt zuerst näher, dann triffst du leicht. | Der Rest der Karte ist kurz weg.
ziel: Ziellichter: Wie zeigen Lichter, wo die Stadt einrastet? > Die Ziellichter beim Einrasten sollen zurückkommen.
*Vier Ecken | Vier Lichtwinkel ziehen sich um den Platz zusammen und blitzen beim Einrasten. | Klar, aber bekannt.
Lauflicht | Lichter laufen den Weg entlang bis zum Bauplatz. | Viel Licht vor dem Einrasten.
Ring füllt sich | Punkt für Punkt schließt sich ein Kreis, dann fällt die Stadt. | Du wartest auf den Kreis.
riegel: Einrasten: Was hält die Stadt fest? > Schwerer Schlag: fast.
*Vier Riegel | Rote Riegel stehen offen und schießen beim Aufsetzen zu. | Mechanik bleibt sichtbar.
Drehverschluss | Die Stadt setzt schräg auf und dreht sich in den Stahlring. | Die Drehung kostet Zeit.
Lichtstoß | Der Schlag schickt Licht durch die Fuge des Bauplatzes. | Weniger Mechanik.
drei: Drei Firmen: Wie passen drei Firmen in eine Stadt? > Wie stellen wir sicher, dass es bei drei Städten keine Platzprobleme gibt?
*Dreiblatt | Drei schmale Türme um einen Mast. Alle 35 Städte voll, keine berührt die andere. | Türme werden kleiner.
Platz wächst mit | Für jede Firma schiebt sich ein Stück Bauplatz an. | In engen Gegenden wird es knapp.
Übereinander | Die Firmen stapeln sich in einem Turm. | Hohe Türme verdecken, was dahinter liegt.
stufedrei: Stufe 3: Wie beginnt die letzte Stufe?
Dritter Platz | An jeder Stadt fährt ein Platz heraus, vom Netz aus nach außen. | Der Kraftwerksmarkt fehlt im Bild.
Neuer Markt | Zwei Werke gehen, sechs rücken vor. Alle kannst du kaufen. | Zeigt die Karte nicht.
*Die Drei steigt auf | Eine große rote Drei hebt sich aus der Karte. | Verdeckt kurz die Mitte.
ortsname: Städtenamen: Wann siehst du Namen?
Immer alle | Alle Namen stehen immer da. | Unruhig, viele kleine Wörter.
*Nur, was zählt | Deine Städte und ihre Nachbarn tragen Namen. | Ferne Städte bleiben stumm.
Beim Berühren | Der Name erscheint groß unter deinem Finger. | Ohne Finger keine Namen.
#auktion
bieten: Bieten: Womit bietest du? > Braucht eine haptischere Art zu bieten, aber die Klarheit gefällt mir.
*Drehrad | Ein schweres Rad mit Rasten. Die rote Mitte zeigt dein Gebot. | Große Sprünge brauchen Schwung.
Münzen schieben | Du schiebst Münzen auf dein Feld, das Gebot zählt mit. | Bei hohen Preisen viele Münzen.
Schieber | Ein Hebel läuft über die Preisleiste. Was schon geboten ist, ist gesperrt. | Die Leiste endet bei einer Zahl.
hoch: Führung: Wie siehst du, wer vorn liegt?
*Sockel wächst | Wer führt, steht am höchsten und trägt die Fahne. | Türme verdecken das Werk nicht, brauchen aber Höhe.
Das Werk wandert | Das Kraftwerk gleitet zu dem, der gerade führt. | Viel Bewegung bei jedem Gebot.
Fallblatt | Eine Tafel klappt um auf Farbe, Name und Preis. | Groß und laut.
passt: Passen: Was passiert, wenn jemand aussteigt?
Kippt um | Das Haus fällt auf die Seite und bleibt liegen. | Wirkt etwas grob.
*Sinkt ein | Das Haus versinkt, ein flaches Feld in seiner Farbe bleibt. | Leise, man kann es übersehen.
Tritt zurück | Das Haus geht einen Schritt nach hinten und wird dunkel. | Bleibt im Bild, obwohl es raus ist.
rest: Reicht es noch: Wie siehst du, was dir nach dem Gebot bleibt?
*Balken | Dein Geld als Balken: Gebot, Brennstoff, eine Stadt, frei. | Vier Farben auf einmal.
Drei Schalen | Münzen verteilen sich auf Gebot, Brennstoff und Rest. | Mengen schätzt man nur.
Ein Satz | Eine große Zahl, darunter steht, wofür sie reicht. | Zeigt nicht, wohin das Geld geht.
holen: Zuschlag: Wie kommt das Kraftwerk zu dir? > Kran, zusammengelegt und am Haken: fast.
*Kran über das Brett | Der Haken greift das Werk, trägt es über die Karte und setzt es auf dein Pult. | Dauert etwa sechs Sekunden.
Hoch und wieder herab | Es hebt aus dem Regal ab und kommt über deinem Pult herunter. | Der Weg fehlt.
Auf Schienen | Das Werk rollt am Rand entlang zu dir. | Schienen auf dem Brett.
stapel: Neues Kraftwerk: Wie wird aus der Karte ein Modell?
*Karte wird Werk | Die oberste Karte dreht sich auf den Platz, daraus wächst das Modell. | Kurzer Trick statt Mechanik.
Aus dem Kasten | Der Stapelkasten öffnet sich und fährt das fertige Werk herauf. | Die Karte siehst du nicht.
Haken bringt es | Die Karte zeigt die Nummer, dann senkt der Kran das Werk ab. | Der Kran kommt sehr oft.
leer: Niemand kauft: Was passiert mit dem billigsten Werk?
Kippt vom Regal | Es fällt nach vorn herunter. | Ein harter Abgang für ein schönes Modell.
Durch die Klappe | Der Boden öffnet sich, das Werk sinkt weg. | Eine Klappe an jedem Platz.
*Alle rücken auf | Es fährt seitlich hinaus, die anderen schließen auf. | Viel Bewegung zugleich.
#stoff
kauf: Einkaufen: Wie holst du Brennstoff vom Markt? > Draufsetzen passt.
*Stück für Stück | Jede Einheit setzt du selbst ins Werk, der Preis steht dabei. | Sechs Einheiten sind sechs Züge.
Menge antippen | Du tippst auf die letzte Einheit, alle davor kommen mit. | Weniger in der Hand.
Schieber | Ein Schieber räumt so viele heraus, wie du ziehst. | Ein Werkzeug mehr.
tank: Tankanzeige: Woran siehst du, ob es reicht? > Tankuhr: braucht mehr Logik und ein magnetisches Einrasten.
*Zwei Runden, vier Fächer | Zwei Fächer für diese Runde, zwei für die nächste. Volle Fächer werden grün. | Nimmt Breite neben dem Werk.
Glasrohr | Ein Rohr füllt sich bis zur Marke für eine und zwei Runden. | Einzelne Stücke zählst du schlechter.
Zwei Blöcke | Jeder Block ist eine Runde. Voll geht er an. | Grün und Orange fehlen.
stecken: Einschnappen: Wie fühlt sich das Einsetzen an? > Ein magnetisches Einrasten, das man spürt.
*Magnet | Das Fass wird schneller, schnappt zu und das Licht geht an. | Du verlierst kurz die Kontrolle.
Klammern | Zwei Stahlbacken greifen zu. | Mehr Teile je Fach.
Klappe dreht | Der Deckel schwingt um und zeigt Licht. | Der Brennstoff verschwindet.
stoffname: Stoffnamen: Wie heißen die Reihen am Markt?
Geprägtes Wort | Kohle, Öl, Müll und Uran stehen groß auf Stein. | Muss für Englisch neu geprägt werden.
Die Stücke selbst | Drei große Stücke vor jeder Reihe, kein Wort. | Neue Spieler raten.
*Farbschild | Ein Emailleschild in der Farbe des Stoffs mit Namen. | Vier starke Farben links.
nachschub: Nachschub: Wie füllt sich der Markt? > Nachschub steht bereit: fast.
*Güterzug | Ein Zug hält am Markt, jeder Wagen lädt seinen Stoff ab. | Gleise am Rand des Markts.
Am Haken | Jeder Stoff kommt als Bündel von oben in seine Fächer. | Viel gleichzeitig in der Luft.
Rutschen | Vier Rinnen kippen, die Stücke rollen an ihren Platz. | Rinnen brauchen links Platz.
uranhandel: Uran verkaufen: Wie verkauft Australien sein Uran?
Waage | Uran links, Geld rechts. Du siehst den Gegenwert sofort. | Wiegt nicht wirklich Geld.
Lastwagen | Zwei Fässer fahren weg, das Geld bleibt liegen. | Der Marktpreis steht nur im Text.
*Preisleiste | Das Uran rückt auf das nächste freie Preisfeld, Münzen kommen zurück. | Etwas nüchterner.
schalter: Einschalten: Womit schaltest du deine Städte an? > Der Scheinwerfer ist gelöscht, er wirkte billig.
*Hebel | Ein schwerer Hebel mit rotem Knauf. Danach gehen die Städte nacheinander an. | Braucht einen Zug statt Tippen.
Drehschalter | Eine Viertelumdrehung, dann läuft der Strom. | Drehen verdeckt der Finger.
Große Taste | Ein Druck, ein Klick, alles an. | Sieht aus wie jede andere Taste.
einkommen: Einnahmen: Wie kommt dein Geld an?
*Vor jeder Stadt | Jede Stadt zahlt ihren Stapel, und du siehst, dass spätere weniger bringen. | Viele Stapel bei 20 Städten.
Fallziffern | Die Zahl klappt hoch bis zu deinem neuen Stand. | Zeigt nicht, woher das Geld kommt.
In deine Schale | Alle Münzen fallen zu denen, die du schon hast. | Bei viel Geld wird es voll.
rundenende: Rundenende: Wie erfährst du, was sich geändert hat? > Ein Zoom zum anderen Teil des Bretts.
Drei Halte | Die Kamera zeigt Markt, Auktion und neue Reihenfolge nacheinander. | Sieben Sekunden jede Runde.
*Alles auf einmal | Du siehst das ganze Brett, drei Schilder sagen, was neu ist. | Kleine Modelle.
Deine Abrechnung | Ein Blatt mit allen Posten der Runde bis zum neuen Stand. | Zeigt nur dich.
#lauf
zahl: Neue Runde: Wie kommt die nächste Runde an? > Große Ziffer mit mehr Bauhaus zum Anfassen.
*Schwerer Block | Die Ziffer fällt auf die Platte, alles darauf hüpft. | Nur beim ersten Mal überraschend.
Würfel kippt | Ein roter Würfel rollt von Sechs auf Sieben. | Jede Seite braucht eine neue Zahl.
Zählwerk | Zwei Walzen drehen weiter, wie bei einem Stromzähler. | Kleiner als die Ziffer.
blatt: Regelblatt: Wo bleibt das Regelblatt im Spiel? > Blatt vor dem Start, zusammen mit einer Klammer an der Karte.
*Blatt wandert in die Klammer | Du liest es, dann fliegt es an den Rand der Karte und bleibt dort. | Klein lesbar erst nach dem Antippen.
Tafel hinter der Karte | Die Regeln stehen auf einer Tafel am Kopf der Karte. | Nimmt der Karte oben etwas Höhe.
Regel als Stein | In der Klammer steckt ein Stein mit Zeichen. Antippen öffnet den Text. | Zeichen muss man lernen.
pause: Pause: Wie öffnest du Pause und Einstellungen? > Schublade mit mehr Premium-Gefühl.
*Schublade im Brett | Vorn fährt eine Holzschublade heraus, die Schalter sind Schieber. | Die Karte rutscht aus dem Bild.
Steinplatte von rechts | Eine schwere Platte schiebt sich über das Brett, mit Tasten zum Drücken. | Verdeckt die rechte Seite.
Drehknopf | Ein großer Knopf wählt das Thema, daneben stehen drei Tasten. | Eine Einstellung nach der anderen.
heft: Regelheft: Wie schlägst du nach? > Regelheft: fast.
*Ringbuch mit Modell | Links der Text, rechts steht das Modell aus der Seite auf. | Du blätterst der Reihe nach.
Faltstreifen | Vier Phasen auf einem langen Streifen, davor die Modelle. | Wenig Platz für Einzelheiten.
Karteikasten | Eine Frage, eine Karte, ein kleines Modell. | Du musst die Frage kennen.
reichen: iPad weitergeben: Wie wechselt der Platz am selben iPad? > Rahmen: fast.
*Rollladen | Der Rahmen nimmt die neue Farbe an, ein Laden schließt das Brett. | Das ganze Brett ist kurz weg.
Brett dreht sich | Das Brett dreht sich zum nächsten Platz. | Geld und Werke bleiben sichtbar.
Sichtschirm | Ein Faltschirm steht vor dem Pult, die Karte bleibt offen. | Verdeckt nur das Pult.
taste: Bestätigen: Wie fühlt sich eine große Entscheidung an? > Gedrückt halten, mit mehr Premium-Gefühl.
*Stahltaste mit Lichtring | Du hältst, der Ring füllt sich, die Taste wird rot. | Dauert anderthalb Sekunden.
Taste mit fünf Rasten | Sie sinkt in fünf Stufen, jede mit einem roten Strich. | Die Stufen spürst du nur mit den Augen.
Schutzklappe | Erst die gelbe Klappe öffnen, dann drücken. | Zwei Griffe, wirkt streng.
laden: Laden: Was siehst du, während das Spiel lädt?
*Das Land entsteht | Region für Region fällt an ihren Platz. | Braucht für jedes Land ein Modell.
Das Netz geht an | Licht läuft von Stadt zu Stadt, bis alles leuchtet. | Zeigt noch keine Regionen.
Grundformen | Würfel, Zylinder, Kugel und ein Haus balancieren aufeinander. | Hat nichts mit deiner Karte zu tun.
ziele: Herausforderungen: Wie zeigen wir Tagesspiel und Aufgaben?
Vier Sockel | Jede Aufgabe ist ein Objekt mit Titel und Satz. | Kein Gefühl von Fortschritt.
Vitrine | Geschaffte Aufgaben stehen auf Gold, offene Plätze bleiben leer. | Lohnt sich erst mit mehr Aufgaben.
*Strecke | Eine Leitung verbindet die Aufgaben und leuchtet bis zur nächsten. | Gibt eine Reihenfolge vor.
#ende
flut: Finale: Wie geht die Farbflut in den Endstand über? > Farbflut weiter verfeinern und bis zum Endbildschirm fortsetzen.
*Podest steigt auf | Das Land wird grün, versinkt, und die Sockel wachsen an seiner Stelle. | Die Karte ist danach weg.
Plakat | Das grüne Land bleibt, daneben steht deine Zahl so groß wie das Land. | Rivalen nur als Zeile.
Verlauf | Aus der Flut steigen alle Runden als Blöcke auf. | Viele Blöcke auf einmal.
treppe: Siegertreppe: Wie steht der Endstand da? > Siegertreppe mit mehr Premium-Gefühl.
Treppe aus Stein | Echte Stufen, oben das beleuchtete Haus. | Höhe zeigt nur den Rang.
*Türme | Ein Geschoss für jede versorgte Stadt. Du siehst den Abstand genau. | Kleine Türme wirken verloren.
Mobile | Die Firmen hängen an Stangen. Wer mehr versorgt, hängt tiefer. | Der Sieger hängt unten.
rueck: Rückblick: Wie erzählen wir das ganze Spiel? > Statistiken zeigen, kreativ und mutig.
*Gebirge | Neun Runden, fünf Firmen: jeder Block ist die Größe eines Netzes. | Vordere Reihen verdecken hintere.
Jahresringe | Jede Runde ist ein Ring, die Farben zeigen den Anteil am Land. | Genaue Zahlen fehlen.
Fünf Momente | Die Karte spielt die wichtigsten Runden nach. | Zeigt vor allem dich.
geld: Geld: Wie zeigen wir, wohin dein Geld ging? > Statistiken zeigen, kreativ und mutig.
*Rohre | Dein Geld fließt in vier Rohre. Je dicker, desto mehr. | Zeigt nicht, wann.
Steine | Jeder Stein sind fünf Euro, vier Stapel nebeneinander. | Viele kleine Steine.
Runde für Runde | Links die Ausgaben, rechts die Einnahmen jeder Runde. | Zwei Säulen und vier Farben.
werkschau: Kraftwerke: Wie würdigen wir deine Kraftwerke? > Statistiken zeigen, kreativ und mutig.
Sockel nach Dienstzeit | Je länger ein Werk lief, desto höher steht es. | Neue Werke stehen ganz unten.
Zeitleiste | Du siehst, welches Werk wann kam und wann es ging. | Eher ein Plan als eine Ehrung.
*Das beste Werk | Ein Kraftwerk auf der Drehscheibe, mit vier Zahlen. | Die anderen liegen eine Seite weiter.
wende: Wendepunkt: Wie zeigen wir, wann du gewonnen hast?
Auf der Karte | Die Kamera fährt zu den vier Städten, die es entschieden haben. | Nur eine Runde.
*Vorsprung | Säulen zeigen Runde für Runde, wie weit du vorn liegst. | Sagt nicht, warum.
Vier Karten | Vier Entscheidungen drehen sich nacheinander um. | Vier sind manchmal zu viele.
nochmal: Nächstes Spiel: Womit endet der Abend?
Abräumen | Alle Häuser gehen zurück in ihre Reihe, das Brett ist bereit. | Kein Ergebnis mehr im Bild.
*Drei Tasten | Revanche, neues Land oder schwerer. Darunter deine vier Zahlen. | Etwas voller.
Deine Sammlung | Das Spiel kommt als kleine Tafel zu deinen anderen Partien. | Lohnt sich erst nach mehreren Spielen.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
