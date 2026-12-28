/* Round 6, from the round 5 answers of 28 December (DEC-256 to DEC-262). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 5; a question without it closes a gap. */
export const KAPITEL = [['brett', 'Brett'], ['start', 'Start'], ['karte', 'Karte'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['lauf', 'Dazwischen'], ['ende', 'Ende']];
const T = `
#brett
anordnung: Anordnung: Wie liegen Auktion, Tasten und Markt übereinander? > Den Rohstoffmarkt würde ich unter die Auktion bringen. Die Karte kann etwas größer sein.
*Drei Felder untereinander | Auktion, Biettasten und Markt liegen rechts, die Karte wächst um 11 %. | Rechts ist jeder Platz belegt.
Auktion auf der Stufe | Die Auktion steht erhöht, die Biettasten liegen schräg davor. | Die Stufe wirft Schatten auf den Norden.
Karte noch größer | Alles rechts wird kleiner, dafür wächst die Karte auf 30 %. | Die Werke rechts sind in der Gesamtansicht klein.
andocken: Andocken: Wie rastet deine Matte an der Karte ein? > Das Andocken kann noch befriedigender sein.
*Zwei Stahlstifte | Die Stifte finden ihre Löcher, das letzte Stück zieht sich selbst fest. | Kleine Teile, die man erst sehen muss.
Gleiche Kante | Matte und Karte haben dieselbe Kante. Die Fuge schließt sich, deine Farbe läuft durch. | Leiser Moment.
Drehschloss | Eine Scheibe dreht sich um ein Viertel und zieht beide zusammen. | Dauert am längsten.
fern: Weite Stadt: Wie kommt Strom zu einer Stadt weit oben? > Wie geht das, wenn die erste Stadt weit entfernt ist?
Bündig in den Wegen | Eine dünne Linie läuft in den Wegen, die es ohnehin gibt. | Kreuzt fremde Regionen.
*Schiene außen herum | Eine Schiene liegt um das Land, nur das letzte Stück geht hinein. | Alle Firmen teilen sich die Schiene.
Zwei halbe Stecker | Keine Leitung. An der Matte und an der Stadt steckt je eine Hälfte. | Die Verbindung muss man sich denken.
reihenfolge: Rangfolge: Wie wechselt links die Reihenfolge? > Mir gefällt, dass so auch die Player Order abgebildet werden kann.
*Matten tauschen | Wer aufsteigt, hebt sich über den anderen hinweg auf seinen Platz. | Matten liegen jede Runde woanders.
Schiene mit Marken | Die Matten bleiben liegen, nur die Nummern wandern auf der Schiene. | Reihenfolge und Lage passen nicht zusammen.
Fünf Stufen | Wer vorn ist, steht höher. Die Matten steigen und sinken. | Hohe Matten verdecken etwas Karte.
nachbarn: Zu den Nachbarn: Wie wechselst du zu Auktion und Markt? > Muss sich intuitiver und hochwertiger anfühlen, ohne den Bildschirm zu überladen.
Steine am Rand | Drei Steine mit Namen stehen am Kartenrand. Drücken fährt hin. | Immer drei Teile mehr im Bild.
*Das Brett ziehen | Du schiebst das Brett mit dem Finger, es rastet am nächsten Teil ein. | Kein sichtbarer Hinweis.
Was dran ist, kommt | Das Feld, das dich braucht, rutscht von selbst ein Stück herein. | Zu anderen Feldern ist es weiter.
phase: Phasenbeginn: Wie führt dich das Spiel in die nächste Phase? > Eine hochwertige Einleitung der nächsten Phase, die Zeit zum Einstellen gibt.
Schild klappt auf | Ein Stahlschild mit Nummer und Name steht auf, ein Satz sagt, wer beginnt. | Verdeckt kurz die Karte.
*Das Feld hebt sich | Der Teil des Bretts, um den es geht, steigt auf einen roten Sockel. | Der Name steht nur im Satz darunter.
Alle stellen sich auf | Die fünf Firmen treten in der Reihenfolge an, in der sie bauen. | Dauert zwei Sekunden länger.
bilanz: Landung: Wie kommt ein Einkauf am Kraftwerk an? > Die Landung soll nach Handwerk aussehen und mehr Gewicht haben.
*Stoppt, dann fällt | Der Brennstoff hält über seinem Fach an und fällt das letzte Stück schwer hinein. | Ruhig, ohne Schwung.
Aufprall | Er schlägt auf, das Werk federt, die Nachbarn zucken mit. | Bei zwölf Teilen unruhig.
Auf der Palette | Alles für eine Firma kommt auf einer Palette in ihrer Farbe. | Einzelne Preise sieht man nicht.
pulte: Offene Pulte: Was zeigt die Matte der Rivalen?
Mit allen Zahlen | Rang, Städte und Geld stehen als Zahl daneben. | Viele Zahlen auf kleinem Raum.
*Auf zwei Ebenen | Die Kraftwerke stehen auf einer Stufe, der Vorrat liegt davor. | Geld und Städte zeigen nur Münzen und Haus.
Farbfeld und Zählsteine | Das Farbfeld trägt die Städtezahl, jeder Euro ist ein Stein. | Steine muss man schätzen.
podest: Deine Matte: Wie steht sie vor dir? > Klappt zu stark, zu starker Schatten. Sie könnte auf einem kleinen Podest stehen.
*Flaches Podest | Die Matte liegt auf einem niedrigen Podest mit weichem Schatten. Nichts klappt. | Sehr ruhig.
Hebt sich leicht | Zieh sie an, und sie hebt sich dir um wenige Grad entgegen. | Eine Geste mehr.
Einzelne Sockel | Jedes Werk, das Geld und die Taste haben ihren eigenen Sockel. | Zerfällt eher in Teile.
akte: Akte: Wie öffnet sich die Akte eines Rivalen? > Sollte auch etwas herangezogen sein, um Fokus sicherzustellen.
*Matte kommt zu dir | Die Matte löst sich vom Brett und schwebt vor dich, daneben steht die Akte. | Verdeckt den Süden.
Kamera geht hin | Die Kamera fährt zum Rivalen, die Akte klappt hinter ihm hoch. | Deine Matte ist nicht mehr zu sehen.
Neben deiner | Seine Matte legt sich neben deine, darunter steht der Vergleich. | Braucht den meisten Platz.
platte: Die Platte: Wie sieht das Brett selbst aus? > Needs more Bauhaus high design refinement.
*Fugen und drei Zeichen | Feine Fugen teilen die Felder, Kreis, Quadrat und Dreieck sitzen an den Ecken. | Die Zeichen sind reiner Schmuck.
Drei Platten | Drei Höhen liegen übereinander, eine rote Linie läuft außen herum. | Mehr Kanten.
Eingelegte Formen | Große flache Formen führen von Phase zu Phase um die Karte. | Mehr Muster unter den Matten.

#start
landwahl: Kartenwahl: Wie zeigen sich Name und eigene Regeln? > Der Name sollte prominenter sein, die eigenen Regeln auch premium dargestellt.
*Name im Sockel | Der Name steht groß auf der Stufe, daneben jede Regel als kleines Modell. | Regeltexte sind kurz.
Name als Kulisse | Der Name steht wie ein Gebäude hinter dem Land, die Regeln stehen darunter. | Braucht viel Höhe.
Vitrine | Links das Land, rechts klappt eine Regel nach der anderen auf. | Das Land wird kleiner.
alle: Alle 19: Was passiert, wenn du „Alle 19 zeigen“ drückst? > Was passiert, wenn ich auf „Alle 19 zeigen“ drücke?
*Setzkasten | Alle 19 Länder liegen als Modelle in einem Kasten, das gewählte hebt sich. | Kleine Modelle.
Nach Regeln sortiert | Oben Länder mit einer eigenen Regel, unten die mit den meisten. | Du suchst nach Schwierigkeit, nicht nach Gegend.
Drehständer | Ein großer Teller dreht sich, das vordere Land steht vor dir. | Du siehst nie alle gleich gut.
taste: Die Taste: Wie fühlt sich jede Auswahltaste an? > Die Auswahlknöpfe sollten sich im ganzen Spiel sehr hochwertig und tactile anfühlen.
*Gegossen in Stahl | Farbe in einem Stahlkragen, das Wort ist eingelassen. Gesperrt liegt sie flach. | Kräftige Farbe an vielen Stellen.
Stahl auf Farbe | Die Oberseite ist Stahl, die Farbe sitzt im Sockel und verschwindet beim Drücken. | Kühler.
Emaille-Wippe | Eine flache Platte, die unter dem Finger leicht kippt. | Weniger Tiefe.
eigenregel: Eigene Regeln: Wie lernst du sie vor dem Spiel? > Eigene Regeln machen jede Karte einzigartig spannend.
Drei Bühnen | Jede Regel spielt sich auf einer runden Bühne vor. Du drehst weiter. | Eine nach der anderen.
*Auf der Karte | Die Regel passiert auf dem Land selbst, rechts steht der Satz dazu. | Braucht für jede Karte einen eigenen Film.
Emailleschilder | Drei Schilder liegen in einer Mappe, das gewählte kommt nach vorn. | Zeigt nicht, wo es passiert.
firmenbild: Deine Firma: Wie werden Name, Zeichen und Haus eins? > Schrift und Modelle haben unterschiedliche Wertigkeit und kreative Komplexität.
Name im Sockel | Jede Firma hat ihr eigenes Haus, der Name ist in den Sockel eingelassen. | Sechs verschiedene Gebäude.
Buchstaben auf dem Dach | Der Name steht groß auf dem Dach wie an alten Fabriken. | Die Häuser sind sich ähnlicher.
*Eine Grundform | Haus, Zeichen und Schild haben dieselbe Form: Quadrat, Halbkreis, Kreis, Raute, Kreuz, Dreieck. | Strenger.
spieler: Spielerzahl: Wie wählst du, wie viele spielen? > Needs different ideas. More bold and high design ideas.
Die Zahl ist ein Haus | Die Ziffer steht als Gebäude da, die Firmen treten davor. | Sagt nichts über das Spiel.
*Am echten Brett | Jede neue Firma schiebt ihre Matte an die Karte. | Kleinere Zahl.
Säulenhalle | Sechs Säulen tragen ein Dach. So viele stehen, so viele spielen. | Eher Bild als Auskunft.
gegner: Stärke: Wie zeigen wir, wie gut die Rivalen sind? > langweilig
Züge im Voraus | Normal plant einen Zug, Schwer zwei, Experte das ganze Netz. | Muss man kurz lesen.
*Drei Köpfe | Drei Bühnenköpfe: einfach, wachsam, durchdringend. | Nicht jeder mag Gesichter.
Kugelstoß | Je stärker der Rivale, desto mehr Kugeln kommen zurück. | Ein Bild, keine Erklärung.
ablauf: Ablauf: Wie führt die Auswahl logisch ans Ziel? > Mehr Optionen, die einen Flow des Auswahlprozesses und einen logischen Abschluss erlauben.
*Das Brett entsteht | Jede Antwort legt ein Stück des echten Bretts hin. Am Ende ist es fertig. | Zurückgehen räumt wieder ab.
Fünf Stationen | Ein langer Tisch, die Kamera geht von Station zu Station. Am Ende siehst du alle. | Der Weg dauert.
Der Spielkasten | Ein Fach nach dem anderen öffnet sich, bis der Kasten offen vor dir liegt. | Kleinere Modelle.
startklar: Startklar: Was siehst du, bevor es losgeht?
*Strom an | Das Brett liegt im Dunkeln. Du drückst Start, der Strom geht an, die Kamera fährt zur Karte. | Keine Zusammenfassung.
Eine Tafel | Land, Firma und Rivalen stehen auf einer Platte mit einer Taste. | Ein Schritt mehr.
Alle treten an | Die Firmen stellen sich nacheinander auf, du siehst die erste Reihenfolge. | Dauert am längsten.

#karte
schatten: Region ohne Spiel: Woher kommt der Schatten? > Der Schatten ist etwas unlogisch.
*Aufgelegt | Das ganze Land ist eine flache Platte, gespielte Regionen liegen als Steine darauf. | Zwei Ebenen.
Dünner Stein | Die Region ist derselbe Stein, nur ganz flach. | Man könnte denken, dort sei Platz.
Nur der Umriss | Eine Linie aus Stahl zeigt, wo die Region wäre. | Das Land hat ein Loch.
sockelpreis: Preis: Wie zeigt der Sockel, was die Stadt kostet?
*Schräge Lippe | Die Zahl steht auf einer schrägen Kante. Sie bleibt lesbar, auch wenn ein Haus steht. | Der Sockel wird höher.
Schublade | Beim Antippen kommt eine Lade heraus: links der Platz, rechts der Weg. | Die Aufteilung siehst du erst danach.
Je günstiger, desto höher | Günstige Städte kommen dir weiter entgegen. | Man muss die Idee kennen.
unterlicht: Licht von unten: Wie leuchtet das Haus auf sein Podest? > Es fehlt noch das Licht von der Unterseite des Hauses auf das Podest.
*Weicher Schein | Die Unterseite leuchtet, der Fleck wird kleiner und kräftiger, je tiefer das Haus sinkt. | Sehr fein.
In der Form des Hauses | Das Licht hat den Umriss deiner Firma und passt sich dem Haus an. | Bei Gelb und Rot sehr verschieden.
Vier Lampen | Unter jeder Ecke sitzt eine Lampe. Vier Punkte zeigen, wo es landet. | Technischer.
ankunft: Ankunft: Wie kommen Haus und Podest zusammen? > Prüfe, ob das Hochkommen des Podestes und das Zittern des Hauses noch zusammen funktionieren.
Nacheinander | Erst zittert das Haus, dann wird es still, und das Podest kommt hoch. | Zwei Effekte bleiben zwei Effekte.
*Podest holt es ab | Das Podest steigt hoch, nimmt das Haus auf und trägt es hinunter. Kein Zittern. | Dauert etwas länger.
Etage für Etage | Drei Etagen setzen sich nacheinander auf, das Podest bleibt ruhig. | Du ziehst kein fertiges Haus mehr.
riegelneu: Verriegeln: Woran merkst du, dass es fest sitzt? > Nur Vorschläge, in denen das Licht nicht clunky und billig aussieht.
Vier Stahlriegel | Vier Riegel schieben sich an den Fuß. Kein Licht. | Kleine Teile am Haus.
*Kragen in deiner Farbe | Ein Stahlrahmen zieht sich zusammen und nimmt deine Farbe an. | Der Fuß wird breiter.
Fenster für Fenster | Nur dort Licht, wo Lampen wären: Etage für Etage, dann die Leitung. | Leiser Moment.
dreifirma: Drei Firmen: Wie teilen sich drei Firmen eine Stadt?
*Drei Flügel | Drei Flügel stehen um ein Treppenhaus. Von oben sofort lesbar. | Die Firmenform fällt weg.
Drei Scheiben | Drei schmale Häuser stehen nebeneinander wie Bücher. | Die hintere Farbe ist oft schmal zu sehen.
Drei Stufen | Die Häuser stehen auf einer Treppe, keins verdeckt das andere. | Die Stadt wird hoch.
leitung: Netz: Wie wächst deine Leitung zur nächsten Stadt?
*Masten | Die Masten stellen sich nacheinander auf, dann spannt sich das Kabel. | Bekannt aus Runde 5.
Kabeltrommel | Eine Trommel rollt zur Stadt und legt das Kabel hinter sich ab. | Verspielter.
Rinne füllt sich | Der Weg ist eine Rinne, deine Farbe läuft hinein. | Ganz flach.
mehrere: Mehrere Städte: Wie baust du drei Städte in einem Zug?
*Blasse Modelle | Alle stehen blass auf der Karte. Antippen nimmt eine zurück, bestätigen baut alle. | Einzelpreise siehst du nur beim Antippen.
Bauliste | Oben rechts sammelt sich, was du baust, mit Preis und Kreuz. | Verdeckt eine Ecke.
Laufende Summe | Über jeder Stadt steht, was es bis hierher kostet. | Drei Schilder über der Karte.

#auktion
bank: Bieten: Wie bietest du unter der Auktion mit? > Der Bietermechanismus sollte unter dem Auktionsteil auf dem Spielfeld sein. Buttons präferiert.
*Minus, Zahl, Plus | Du stellst dein Gebot ein und drückst Bieten. | Zwei Schritte je Gebot.
Drei Gebote | Drei Tasten mit fertigen Preisen, eine Berührung reicht. | Nur drei Beträge.
Deine Grenze | Du sagst einmal, wie weit du gehst. Den Rest macht das Spiel. | Weniger Spannung.
kreis: Reihum: Wie siehst du, wer als Nächster bietet? > Können wir so die Uhrzeiger-Bieterreihenfolge gut darstellen?
*Das Werk wandert im Kreis | Fünf Plätze um einen Ring. Das Werk fährt immer zum nächsten Platz. | Braucht eine eigene Ansicht.
Zeiger | Das Werk steht in der Mitte, ein roter Zeiger geht von Firma zu Firma. | Weniger Bewegung.
Warteschlange | Wer geboten hat, geht nach hinten. Wer passt, fällt heraus. | Der Uhrzeiger ist nicht zu sehen.
restsatz: Dein Rest: Wie siehst du, was dir nach dem Gebot bleibt?
*Satz unter den Tasten | „€42 bleiben: Brennstoff und zwei Städte“, direkt unter den Tasten. | Man liest.
Modelle versinken | Kohle und Häuser liegen da. Mit jedem Euro versinkt das nächste Haus. | Verdeckt den Markt.
Balken | Dein Geld ist ein Balken, das Gebot nimmt sein Stück von rechts. | Verdeckt den Markt.
kartewerk: Neue Karte: Wie wird sie zum Kraftwerk? > Ensure no weird overlaps on the models and podest.
*Karte wird Schild | Die Karte klappt nach vorn und bleibt als Nummernschild. Das Werk kommt dahinter herunter. | Die Nummer steht zweimal da.
Sockel dreht sich | Der ganze Sockel hebt ab und dreht sich, das Werk ist auf der Unterseite. | Große Bewegung.
Die Reihe macht Platz | Die Werke rücken auseinander, das neue kommt an seine Stelle in der Zahlenfolge. | Alles bewegt sich kurz.
zuschlag: Zuschlag: Wie fühlt es sich an, ein Werk zu gewinnen?
*Hammerschlag | Ein roter Hammer fällt, der Sockel nimmt deine Farbe an. | Ein Gegenstand mehr.
Dein Haus steigt auf | Die anderen treten zurück, dein Haus springt zum Werk auf den Sockel. | Dauert drei Sekunden.
Stahlschild | Eine Lade kommt heraus, dein Zeichen und der Preis werden eingeprägt. | Leiser.
dran: Du bist dran: Woran merkst du es?
*Tasten kommen hoch | Solange du wartest, liegen die Tasten flach im Brett. Dann steigen sie auf. | Man muss hinsehen.
Leiste kommt entgegen | Die ganze Leiste hebt sich und neigt sich zu dir, auf deiner Farbe. | Verdeckt etwas Markt.
Der Rest wird dunkler | Die Karte tritt zurück, hell bleibt nur, was du jetzt tun kannst. | Jedes Mal ein Lichtwechsel.

#stoff
plusminus: Kaufen am Werk: Wo liegen Plus und Minus? > Füge am Kraftwerk die Option Plus und Minus hinzu.
*Zwei Tasten je Werk | Jedes Werk hat Minus und Plus, der Brennstoff fliegt vom Markt an seinen Platz. | Sechs Tasten auf der Matte.
Fächer sind Tasten | Tippe aufs dritte Fach, und drei liegen drin. Leere Fächer zeigen den Preis. | Ohne sichtbares Plus.
Ein Werk im Fokus | Das gewählte Werk steht groß da, mit zwei großen Tasten. | Eine Berührung mehr je Werk.
magnet: Magnet: Wie rastet Brennstoff ein? > Schwarz auf schwarz ist zu dunkel, und keine billigen Lichtbalken am Ende.
*Helles Filzbett | Ein heller Grund, das letzte Stück zieht sich von selbst an, die Nachbarn zucken. | Man muss genau hinsehen.
Eigene Mulde | Jedes Fach hat die Form seines Brennstoffs, das Stück sinkt bündig hinein. | Gemischte Werke brauchen eine neutrale Form.
Stahlbacken | Zwei Backen schließen sich um das Stück. | Mehr Teile am Werk.
schild: Namen: Wie heißt der Brennstoff im Markt?
*Emailleschild | Ein Schild in der Farbe des Brennstoffs mit vier Nieten, wie am Werkstor. | Kräftige Farben neben dem Markt.
Großes Stück davor | Vor jeder Reihe liegt ein großes Stück, daneben der Name. | Weniger Farbe.
Schild am Preis | Das Schild fährt dorthin, wo der günstigste Preis gerade liegt. | Verdeckt leere Fächer.
druecken: Strom: Wie schaltest du deine Werke einzeln ein? > Ich dachte, die Kraftwerke sollten einzeln runtergedrückt werden wie vorher?
*Das Werk drücken | Du drückst das Werk selbst hinunter. Es bleibt unten, seine Städte leuchten. | Rückgängig heißt noch einmal drücken.
Taste daneben | Neben jedem Werk liegt eine Stahltaste mit der Zahl der Städte. | Das Werk bewegt sich nicht.
Brennstoff einschieben | Du schiebst den Brennstoff ins Werk, dann läuft es. | Windräder haben keinen Brennstoff.
geldein: Einkommen: Wie kommt das Geld zu dir? > nicht ganz
Drei schwere Platten | Drei Platten drehen sich je einmal um. Nichts flattert. | Zeigt nicht, woher es kommt.
*Jede Stadt zahlt | Jede beleuchtete Stadt schickt ihre Münzen auf deine Matte. | Bei 15 Städten viele Münzen.
Treppe | Dein Haus steigt je Stadt eine Stufe höher. Du siehst, wie die Stufen kleiner werden. | Eine eigene Ansicht.
halte: Rundenende: Wie verstehst du alles, was sich ändert? > Mehr Erklärung, damit der Spieler nicht das Gefühl hat, das Spiel rast an ihm vorbei.
*Drei Halte | Geld, Nachschub, neue Karte. Jeder Halt wartet, bis du weitertippst. | Drei Berührungen jede Runde.
Beleg am Rand | Eine Quittung zeigt vorher und nachher. Tippe eine Zeile, und das Brett fährt hin. | Verdeckt links die Karte.
Drei Steine | Alles ist schon passiert. Drei Steine bleiben liegen, bis du sie gelesen hast. | Man kann sie übersehen.
leerwerk: Es fehlt etwas: Wie siehst du, dass ein Werk nicht läuft?
*Blasses Stück mit Preis | Wo etwas fehlt, liegt es blass da, mit Preis. Antippen kauft es. | Ein Stück, das noch keins ist.
Steht tiefer | Ein Werk ohne Brennstoff steht tiefer als die anderen. | Sagt nicht, was fehlt.
Rote Fahne | Eine kleine Fahne steht daneben und sinkt, sobald es läuft. | Ein Zeichen, das man lernen muss.

#lauf
ankunftrunde: Neue Runde: Wie kommt die nächste Runde an?
*Neun Steine | Der sechste Stein sinkt, der siebte steigt auf. Danach stellen sich alle neu auf. | Wir wissen vorher nicht, wie viele Runden es werden.
Ziffer steht auf | Eine große 7 steht über der Karte auf und geht dann an ihren Platz. | Verdeckt kurz die Karte.
Ein Tag vergeht | Es wird Nacht, die Städte leuchten, dann kommt der Morgen. | Dauert am längsten.
zettel: Kurzregel: Wo liegt der kleine Zettel? > Kann kleiner unten rechts an die Ecke oder woanders, wo es nicht den Spielfluss stört.
*Umgeknickte Ecke | Unten rechts liegt eine Ecke. Antippen faltet drei Sätze auf. | Verdeckt offen den Markt.
Lasche am Rand | Ein Blatt fährt aus dem rechten Rand und wieder zurück. | Die Lasche ist immer zu sehen.
Schilder am Ort | Kein Zettel: Drei kurze Schilder stehen dort, wo die Regel gilt. | Drei Stellen statt einer.
buch: Regelbuch: Wie zeigt es mehr, ohne schwer zu werden? > Kann komplexer mit mehr Info sein.
*Modell und Seite | Links neun Kapitel, in der Mitte ein bewegtes Modell, rechts Zahlen, Beispiel und oft Gefragtes. | Viel Text auf einmal.
Das Brett erklärt sich | Die Kamera fährt am echten Brett zu dem, was du fragst. | Weniger Platz für Beispiele.
Neun Fächer | Neun kleine Modelle zur Auswahl, eins hebt sich, die Seite kommt dazu. | Ein Schritt mehr.
weitergabe: Weitergeben: Was passiert, wenn das iPad wandert? > Need a different, more premium feel solution.
Zwei Türen | Zwei schwere Türen schließen sich. Das nächste Zeichen ist der Türknauf. | Das ganze Brett ist kurz weg.
Der Tisch dreht sich | Deine Matte dreht sich nach hinten, die nächste kommt nach vorn. | Kein Halt für die Übergabe.
*Matte umdrehen | Nur die Matte dreht sich um. Die Karte bleibt für alle offen. | Wer daneben sitzt, sieht die Karte weiter.
entscheid: Großer Schritt: Wie fühlt sich eine Entscheidung mit Folgen an?
*Schieber davor | Ein Stahlschieber liegt über der Taste. Erst wegschieben, dann drücken. | Zwei Handgriffe.
Drehen, dann drücken | Ein Ring dreht sich um ein Viertel, dann kommt die Taste hoch. | Muss man einmal lernen.
Münzen als Gewicht | Der Preis legt sich Münze für Münze auf die Taste und drückt sie zu. | Dauert so lange, wie es kostet.
tempo: Tempo der Rivalen: Wie siehst du, was die anderen tun?
Einer nach dem anderen | Jeder Zug mit einem Satz, weiter geht es auf Antippen. | Viele Berührungen.
Schieber am Tisch | Ein roter Schieber stellt das Tempo ein, jederzeit. | Bei „Schnell“ siehst du wenig.
*Zusammen, dann nachlesen | Alle ziehen gleichzeitig. Danach steht bei jedem, was er getan hat, antippen zeigt es noch einmal. | Du siehst es erst im Nachhinein.

#ende
plakat: Plakat: Wie sieht dein Siegerplakat aus? > Kann ein mehr Design-looking Poster sein.
*Diagonale | Eine riesige Zahl auf deiner Farbe, eine schräge Kante, darüber die echte Karte. | Die Rivalen fehlen.
Kreise | Die Karte liegt in einem Kreis auf Schwarz, jede Firma ist so groß wie ihr Ergebnis. | Dunkel.
Balken | „Du gewinnst“ läuft als Balken über das ganze Blatt, die anderen stehen daneben. | Kleinere Karte.
statistik: Zur Statistik: Wie kommst du vom Plakat zu den Zahlen? > Link to statistics.
*Das Plakat antippen | Tippe auf die Zahl, und sie wird zur Kurve. Jeder Teil öffnet sein Kapitel. | Man muss wissen, dass es geht.
Daneben | Das Plakat rückt zur Seite, alle Zahlen stehen rechts. | Voller Bildschirm.
Rückseite | Das Blatt dreht sich um, hinten stehen die Zahlen. | Plakat und Zahlen nie zusammen.
stroeme: Geldströme: Wie fließt dein Geld? > refine
*Eingelegtes Band | Ein Band teilt sich in vier, bündig in der Elfenbeinplatte, so breit wie die Summe. | Ohne Zeit.
Münzen in Rinnen | Echte Münzen rollen in vier Rinnen, jede sind €10. | Viele kleine Teile.
Runde für Runde | Links das Einkommen, rechts die Ausgaben, davor die Kasse. | Mehr zu lesen.
zeitleiste: Kraftwerke: Wie erzählen wir ihr Leben?
*Drei Bahnen | Jeder Platz hat eine Bahn. Ein neues Werk schiebt das alte hinaus. | Eher ein Plan.
Straße | Jedes Werk steht so hoch, wie es Städte versorgt hat. | Du siehst nie alle auf einmal.
Ring | Die Runden laufen im Kreis, das Werk in der Mitte wechselt mit. | Kurze Zeiten sind schwer zu vergleichen.
wendepunkt: Wendepunkt: Wie zeigen wir die Runde, die alles entschied?
*Selbst ziehen | Du ziehst die Runde vor und zurück, die Städte wachsen mit. | Eine Geste, die man finden muss.
Vorher und nachher | Zwei Bretter nebeneinander. | Kleinere Karten.
Vier Türme | Die vier Städte dieser Runde steigen aus der Karte, der Rest wird blass. | Ohne Vergleich.
schluss: Und jetzt: Wie geht es nach dem Spiel weiter? > Refine and make more premium and interesting.
*Quadrat, Kreis, Dreieck | Drei Tasten, drei Formen, auf jeder steht, was kommt. | Laut.
Drei Bühnen | Was du berührst, steigt auf. Die Taste darunter sagt, was startet. | Zwei Berührungen.
Tasten am Brett | Das fertige Brett bleibt liegen, davor liegen drei schwere Tasten. | Ohne Modelle.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
