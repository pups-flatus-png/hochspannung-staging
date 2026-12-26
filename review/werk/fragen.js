/* The questions and what every direction means. One line per answer: title | what it does | what speaks against it. * marks my recommendation. */
export const KAPITEL = [['karte', 'Karte'], ['stadt', 'Städte'], ['netz', 'Netz'], ['werk', 'Kraftwerke'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['ablauf', 'Ablauf']];
const T = `
#karte
brett: Karte: Was für ein Objekt ist die Karte?
*Einlegekarte | Jede Region ist ein eigenes Steinteil. Zu Beginn fallen sie nacheinander in den Tisch, danach wächst das Netz. | Am nächsten an heute, also der kleinste Sprung.
Höhenrelief | Die Regionen stehen wie Terrassen unterschiedlich hoch. Leitungen klettern über Masten von Stufe zu Stufe. | Hohe Stufen können Städte dahinter verdecken.
Schwebende Inseln | Die Karte öffnet sich, jede Region steht auf Metallstiften über Schiefer. Leitungen überbrücken die Spalten. | Die Lücken kosten Platz, die Städte werden etwas kleiner.
Intarsie | Alles liegt bündig in einer Elfenbeinplatte, wie Farbe im Holz. Nur deine Bauten ragen heraus. | Kaum Tiefe, solange noch niemand gebaut hat.
Nachttafel | Dunkle Karte, die nur durch das leuchtet, was gebaut ist. Mit jeder Stadt wird es heller. | Im frühen Spiel ist es sehr dunkel, Regionen sind schwerer zu unterscheiden.
region: Regionen: Woran erkennst du eine Region?
*An der ganzen Fläche | Jede Region trägt ein eigenes, gedecktes Pigment im Stein. | Sechs Flächenfarben stehen neben den Farben der Spieler.
An den Stadtplatten | Das Land bleibt Elfenbein, nur die Bauplätze tragen die Farbe ihrer Region. | Unter einer gebauten Stadt sieht man wenig von der Farbe.
Am farbigen Rand | Ein farbiger Steinrand fasst jede Region ein, innen bleibt alles hell. | Schmale Ränder verlieren sich an zerklüfteten Küsten.
An Höhe und Name | Keine Farbe. Höhe, Schatten und Schrift trennen die Regionen. | Die Farbe gehört allein den Spielern, aber der schnelle Blick kostet mehr Zeit.
bauplatz: Bauplätze: Wie sieht eine freie Stadt aus?
Leere Platte | Ein schlichter heller Stein, der auf dich wartet. | Was der Platz kostet, steht nicht darauf.
*Drei Mulden | Drei Plätze mit 10, 15 und 20. Du siehst sofort, wie viele noch frei sind. | Drei kleine Zahlen an jeder Stadt machen die Karte dichter.
Drei Säulen | Der teurere Platz steht höher. Der Preis wird zur Form. | Aus der Ferne wirken die Säulen wie kleine Bauten.
Weißes Stadtmodell | Kleine ungestrichene Häuser, wie im Architekturbüro. Dein Bau bringt die Farbe. | Schön, sagt aber nichts über den Preis.
gesperrt: Gesperrt: Was passiert mit einer Region, die nicht mitspielt?
*Sie sinkt ab | Die Region fährt in den Tisch und verliert ihre Farbe. | Sie bleibt als graue Fläche im Bild.
Schieferdeckel | Eine dunkle Platte fällt darauf und schließt sie ab. | Das dunkelste Teil der Karte ist das, was du nicht brauchst.
Sie fährt weg | Die Region gleitet vom Tisch. Übrig bleibt nur, was mitspielt. | Deutschland ist dann nicht mehr ganz.
Blasse Skizze | Sie wird flach und hell, die Städte schrumpfen zu Punkten. | Der Unterschied ist leise und leicht zu übersehen.
licht: Licht: In welchem Licht spielst du?
Morgensonne | Die Runde beginnt im Blau, dann streift warmes Licht über die Karte. | Warmes Licht verschiebt die Farben der Spieler.
*Klarer Tag | Neutrales Fensterlicht mit weichen, langen Schatten. Alle Farben stimmen. | Weniger Stimmung als die anderen drei.
Blaue Stunde | Es wird Abend, während die Fenster angehen. | Schwarz und Dunkelblau rücken näher zusammen.
Nacht | Nur Netz und Fenster tragen das Bild. | Schwächster Kontrast für Preise und Namen. Eher für die Stromphase.
kamera: Kamera: Von wo schaust du auf die Karte?
Senkrecht | Wie ein Plan auf dem Tisch. Nichts verdeckt etwas. | Türme werden zu Dächern, die dritte Dimension geht verloren.
*Schräg von vorn | Die ganze Karte, dazu Höhe und Schatten. | Der Norden rückt etwas weiter weg.
Tischkante | Tief und seitlich, wie mit dem Kinn auf dem Tisch. Das stärkste Bild. | Hinten wird es eng. Eher für besondere Momente als zum Planen.
Flug zur Stadt | Die Kamera fliegt an den Ort, an dem du gerade baust. | Während des Flugs fehlt dir der Überblick.
unterlage: Tisch: Worauf liegt die Karte?
Elfenbeinplatte | Ton in Ton. Ruhig, die Farben der Spieler führen. | Die Küste hebt sich nur durch Schatten ab.
*Schiefer | Dunkler Stein. Das helle Land springt sofort heraus. | Dunkle Fläche nimmt viel Platz ein.
Blaupause | Tiefes Blau wie ein technischer Plan, das Land wirkt wie eine Insel. | Blau ist auch eine Spielerfarbe.
Eichentisch | Ein warmer Werktisch mit sichtbaren Dielen. | Die Maserung lenkt ab und ist am wenigsten Bauhaus.
#stadt
haus: Gebäude: Welche Form hat eine Stadt?
*Stockwerkturm | Gestapelte Etagen mit Lichtbändern. Der Grundriss ist das Zeichen des Spielers. | Der heutigen Form am ähnlichsten.
Stufenturm | Nach oben schmaler, wie ein Hochhaus der Zwanziger. Klare Silhouette. | Die Spitze ist klein, von oben sieht man wenig Farbe.
Stadtviertel | Türme und Flachbauten rund um einen Hof. Aus einer Figur wird ein Ort. | Viele kleine Teile, bei 40 Städten wird es unruhig.
Elfenbeinturm | Weißer Stein mit farbigem Dach und einem Lichtschlitz. | Weniger Farbe, also schwerer einem Spieler zuzuordnen.
Farbzeichen | Kein Haus, sondern das große Zeichen der Firma auf einem Sockel. | Sehr klar, erzählt aber keine Stadt.
wachsen: Bauen: Wie entsteht ein neues Gebäude?
Es wächst aus dem Boden | Der Turm fährt in einem Zug aus der Platte. | Weich, aber ohne Gewicht.
Es wird aufgesetzt | Das fertige Haus kommt von oben und setzt satt auf. | Kurz verdeckt es, was dahinter liegt.
*Etage für Etage | Jedes Stockwerk fällt einzeln und rastet ein. Zuletzt geht das Licht an. | Dauert länger, bei vielen Städten müsste es schneller laufen.
Es faltet sich auf | Ein flacher Bogen klappt zu vier Wänden hoch, das Dach schließt ab. | Wirkt nach Papier und passt schlecht zum Stein.
Scheiben schieben sich ein | Die Etagen gleiten aus drei Richtungen zusammen. | Braucht rundum Platz, zwischen Nachbarn wird es eng.
nachbarn: Zu dritt: Wie teilen sich drei Firmen eine Stadt?
*Nebeneinander | Die Platte wird breiter, jeder hat seinen Platz. | Braucht am meisten Breite auf der Karte.
Übereinander | Ein gemeinsamer Turm mit einer Schicht je Firma. | Die Zeichen der Firmen gehen verloren, es zählt nur noch die Farbe.
Um einen Platz | Drei Türme im Dreieck, wie um einen Markt. | Der vordere kann die hinteren verdecken.
Auf Preisstufen | Wer 10 bezahlt hat, steht oben, dann 15, dann 20. | Man könnte die höchste Stufe für einen Vorteil halten.
leuchten: Licht: Wie geht in einer Stadt das Licht an?
*Etage für Etage | Von unten nach oben, als käme jemand nach Hause. | Klein, von weitem kaum zu sehen.
Dachlaterne | Das Dach glüht auf, auch von oben gut zu sehen. | Viele Laternen konkurrieren miteinander.
Lichthof | Das Licht breitet sich auf dem Boden um das Haus aus. | Das stärkste Leuchten und nah an Dekoration.
Ruck und Ring | Das Haus hebt sich kurz, rastet ein, ein Ring läuft weg. | Bei zwölf Städten nacheinander sehr viel Bewegung.
vorschau: Vorschau: Was siehst du, bevor du bezahlst?
*Gipsmodell | Das Haus steht schon da, nur ohne Farbe. Mit dem Kauf wird es bunt. | Kann mit dem Elfenbeinturm verwechselt werden.
Gehobene Platte | Der Bauplatz fährt hoch, darunter schaut deine Farbe hervor. | Man sieht noch nicht, was dort stehen wird.
Steinring | Kleine Steine in deiner Farbe umrunden den Platz. | Eher eine Auswahl als ein Bauwerk.
Baugerüst | Stäbe zeichnen das künftige Haus in die Luft. | Dünne Linien, aus der Ferne schwach.
alter: Reife: Verändern sich deine Städte im Lauf des Spiels?
*Nein, alle gleich | Jede Stadt zählt gleich viel, also sieht sie gleich aus. | Das Ende sieht aus wie der Anfang, nur voller.
Sie werden höher | Wer früh baut, hat am Ende die höchsten Türme. | Höhe könnte man für mehr Punkte halten.
Sie werden zur Stadt | Vom Haus über den Turm zum ganzen Viertel. | Drei Formen für dieselbe Sache.
Das Dach füllt sich | Gärten, Technik und Antenne kommen nach und nach dazu. | Ein Detail, das man nur aus der Nähe bemerkt.
#netz
leitung: Leitung: Woraus besteht dein Netz?
*Schiene | Ein massiver Farbbalken in einer Rinne. Am besten zu lesen. | Die ruhigste Lösung, wenig Technik.
Strommasten | Echte Masten mit durchhängenden Seilen und Schatten auf dem Land. | Dünn, bei drei Firmen auf einer Strecke wird es voll.
Rohrleitung | Farbiges Rohr mit Metallmuffen auf kleinen Stützen. | Sieht eher nach Gas als nach Strom aus.
Zählplatten | Eine Platte je Elektro. Du siehst, was die Strecke gekostet hat. | Lange Strecken wirken kleinteilig.
Leuchtfuge | Eine leuchtende Linie, bündig im Boden. Am stärksten bei Nacht. | Bei Tag fehlt ihr der Körper.
verlegen: Ausbau: Wie kommt die Leitung in den Boden?
Sie wächst vor | Die Schiene schiebt sich mit glühender Spitze zur nächsten Stadt. | Schnell, aber ohne Handwerk.
Masten richten sich auf | Einer nach dem anderen klappt hoch, dann spannen sich die Seile. | Verlangt die Strommasten als Leitung.
Platten klappen um | Eine Welle dreht jede Platte auf deine Farbe. | Verlangt die Zählplatten als Leitung.
Graben und Schiene | Der Boden öffnet sich, die Schiene füllt ihn. | Der Graben ist nur kurz zu sehen.
*Kabeltrommel | Eine Trommel rollt die Strecke entlang und legt die Leitung ab. | Mehrere Trommeln zugleich könnten ablenken.
geteilt: Gemeinsam: Wie liegen mehrere Firmen auf einer Strecke?
*Nebeneinander | Parallele Schienen in einer breiteren Rinne. | Drei Schienen machen kurze Strecken sehr breit.
Übereinander | Etagen an Metallpfosten, immer gleich schmal. | Die Leitung ganz unten ist schwer zu sehen.
Verdrillt | Die Farben winden sich umeinander wie ein Seil. | Schön, aber mühsam zu zählen.
Ringe am Rohr | Ein Rohr, jede Firma hat eigene Ringe. | Wer zuerst da war, ist dominanter.
strom: Strom: Wie fließt der Strom durch dein Netz?
Lichtpakete | Helle Pakete laufen von Stadt zu Stadt. | Dauernde Bewegung auf der ganzen Karte.
*Die Leitung glüht auf | Strecke für Strecke wird hell, dann folgt die Stadt. | Leiser als die Pakete.
Lampenkette | Lämpchen auf der Leitung gehen der Reihe nach an. | Erinnert an Lichterketten.
Alles auf einen Schlag | Ein Schalter, das ganze Netz ist da. | Der Weg des Stroms ist nicht zu sehen.
ausbau: Zeitraffer: Wie erzählt das Spiel, wie das Netz gewachsen ist?
Runde für Runde | Alle Firmen bauen im selben Takt, dazwischen kurze Ruhe. | Wer zuerst gebaut hat, ist innerhalb der Runde nicht zu sehen.
Ein Fluss aus Masten | Ohne Pause wächst Mast um Mast. | Viel zugleich, der Blick findet schwer Halt.
Nur dein Netz in Farbe | Du siehst deinen Weg, die anderen bleiben weiß. | Die Rivalen verlieren ihre Rolle.
*Die Kamera folgt dir | Sie beginnt nah an deiner ersten Stadt und zieht mit deinem Netz auf. | Rivalen kommen erst spät ins Bild.
Lichter in der Nacht | Aus einzelnen Punkten wird ein leuchtendes Land. | Wer wem gehört, ist im Dunkeln schwerer zu sehen.
reichweite: Reichweite: Wie zeigt die Karte, wohin du bauen kannst?
*Preisschilder | Der volle Preis steht über jeder erreichbaren Stadt. | Viele Schilder zugleich.
Preissäulen | Je teurer, desto höher. Goldene Säulen kannst du leicht bezahlen. | Hohe Säulen verdecken Städte dahinter.
Lichtwelle | Von deinem Netz aus leuchten erst die billigen, dann die teuren Städte. | Alles leuchtet am Ende gleich, der Preis muss dabeistehen.
Gehobene Plätze | Die Bauplätze fahren hoch, der Preis ist eingraviert. | Zahlen ohne Hintergrund sind etwas schwächer.
#werk
kraftwerk: Kraftwerk: Welche Sprache sprechen die Kraftwerke?
*Baukasten | Halle, Schlot, Tank und Windrad. Jedes Werk ist aus denselben Teilen gebaut. | Am detailreichsten, klein wird es dicht.
Monolith | Weißer Block mit Lamellen, nur die Haube trägt die Farbe. | Kohle und Öl unterscheiden sich nur durch die Farbe.
Grundform | Würfel, Zylinder, Kugel, Trichter, Rad. Eine Form je Brennstoff. | Sehr abstrakt, man muss die Formen lernen.
Schnittmodell | Vorn offen, du siehst Kessel, Kamin und Turbinen. | Die Werke ähneln sich stark.
Apparat | Wie ein Gerät von Braun: Gitter, Drehknopf, Griff. | Sieht eher nach Radio als nach Kraftwerk aus.
kennzahl: Zahlen: Wo stehen Nummer, Verbrauch und Leistung?
*Auf dem Sockel | Nummer groß vorn, Brennstoff daneben, ein Fenster je Stadt. | Die Leistung muss man an den Fenstern abzählen.
Pultschild | Eine dunkle Tafel klappt vor dem Werk hoch und zeigt alles. | Jedes Werk braucht mehr Tiefe.
Massive Ziffer | Die Nummer steht als farbiger Block vor dem Werk. | Die Leistung zeigen weiterhin nur die Fenster.
Zählsteine | Fässer in einer Reihe, kleine Städte in der anderen. | Viele kleine Teile bei starken Werken.
zuenden: Zünden: Wie geht ein Kraftwerk ans Netz?
*Fenster nacheinander | Der Brennstoff verschwindet, ein Fenster nach dem anderen geht an. | Ruhig, ohne Berührung.
Hebel | Ein Hebel am Werk fällt um, alles leuchtet auf einmal. | Der Hebel ist klein.
Hub und Glut | Das Werk hebt sich, darunter glüht der Ofen. | Zusätzliche Bewegung bei jedem Werk.
Dampfringe | Aus dem Kamin steigen helle Ringe auf. | Nah an Dekoration.
groesse: Größe: Sieht man einem Werk seine Stärke an?
Alle gleich groß | Ein Rahmen für alle. Die Fenster zeigen die Leistung. | Ein starkes Werk wirkt nicht stark.
Stärker heißt größer | Das Werk wächst mit der Zahl der Städte. | Kleine Werke werden schwer zu lesen.
Ein Modul je Stadt | Das Werk ist aus so vielen Blöcken gebaut, wie es Städte versorgt. | Der Charakter des Brennstoffs geht zurück.
*Der Sockel wächst | Gleiche Werke auf Sockeln mit einer Stufe je Stadt. | Hohe Sockel brauchen Platz nach oben.
park: Dein Park: Wie stehen deine eigenen Kraftwerke bei dir?
*Auf einer Bank | Alle drei nebeneinander, alles auf einen Blick. | Schlicht.
Auf Stufen | Das stärkste steht oben. | Die Reihenfolge wechselt, wenn du ein neues kaufst.
Auf einer Drehscheibe | Das aktive Werk dreht sich nach vorn. | Zwei stehen immer etwas weiter hinten.
In der Schublade | Der Park fährt auf, wenn du ihn brauchst. | Zugeschoben siehst du deine Werke nicht.
#auktion
buehne: Bühne: Wo stehen die Kraftwerke der Auktion?
*Regal mit Sockel | Vorn die vier käuflichen, dahinter erhöht die nächsten vier. Rechts der Stapel. | Der heutigen Ordnung am nächsten.
Drehscheibe | Das Werk, um das es geht, dreht sich nach vorn. In der Mitte liegt der Stapel. | Hinten stehen Werke klein und halb verdeckt.
Treppe | Acht Stufen, jede Nummer steht höher als die davor. | Sehr breit, die Werke werden kleiner.
Setzkasten | Acht Fächer. Das gewählte Werk hebt sich aus seinem Fach. | Strenger und flacher als das Regal.
Podium | Das umkämpfte Werk steht groß in der Mitte, die anderen warten an den Seiten. | Die wartenden Werke sind klein.
stapel: Stapel: Wie kommt ein neues Kraftwerk aus dem Stapel?
*Karte wird Modell | Die oberste Karte hebt ab, dreht sich um und wächst zum Kraftwerk. | Der aufwendigste Ablauf.
Aufzug | Der Sockel öffnet sich, das Werk fährt von unten hoch. | Die Karte selbst kommt nicht vor.
Trommel | Ein Rundregal dreht sich und gibt ein Werk frei. | Hoch, nimmt dem Regal Platz.
Schublade | Ein Fach fährt auf, das Werk liegt darin. | Der Sockel braucht Platz nach vorn.
Rollenbahn | Das Werk rollt aus dem Lager wie aus einer Fabrik. | Braucht Breite neben dem Regal.
einreihen: Einreihen: Wie findet das neue Kraftwerk seinen Platz?
*Schieben | Die Reihe rückt auf, das neue Werk gleitet in die Lücke. | Das neue Werk fällt weniger auf.
Umsetzen | Jedes Werk wird angehoben und neu hingestellt. | Unruhig, weil sich vieles zugleich hebt.
Von oben | Erst öffnet sich die Lücke, dann kommt das neue Werk herunter. | Kurz schwebt es ohne Halt.
Durch den Boden | Alle versinken und tauchen neu sortiert wieder auf. | Einen Moment lang ist der Markt leer.
bieten: Bieten: Woran siehst du, wer wie viel bietet?
Münzstapel | Vor jedem Spieler wächst ein Stapel. Wer aussteigt, verblasst. | Drei Euro Unterschied sieht man einem Stapel kaum an.
Türme der Firmen | Jedes Gebot baut den eigenen Turm höher. | Türme stehen sonst für Städte.
*Preistreppe | Die Figuren steigen Stufe um Stufe. Wer zuletzt oben steht, gewinnt. | Bei sehr hohen Geboten muss die Treppe nachrücken.
Zeiger | Ein großes Messgerät, der Zeiger springt in der Farbe des Bietenden. | Zeigt nur das höchste Gebot.
Fallblatt | Große Ziffern klappen um, wie am Bahnhof. | Wer noch dabei ist, steht nur klein darunter.
zuschlag: Zuschlag: Wie wird das Kraftwerk deins?
*Stempel | Dein Zeichen wird mit Gewicht auf den Sockel gedrückt. | Kurz verdeckt der Stempel das Werk.
Portalkran | Ein Kran hebt es an und setzt es in deinen Park. | Dauert am längsten.
Podest dreht sich | Das Podest dreht das Werk zu dir. | Leise für einen Sieg in der Auktion.
Plattenwelle | Von dem Werk aus klappt der Boden in deine Farbe um. | Sehr viel Bewegung für einen Kauf.
zukunft: Vorschau: Wie zeigt sich, was als Nächstes auf den Markt kommt?
*Zweiter Rang | Fertige Werke auf einem höheren Sockel dahinter. | Braucht am meisten Tiefe.
Gipsmodelle | Weiße Rohlinge, die erst auf dem Markt Farbe bekommen. | Der Brennstoff ist vorher nicht zu erkennen.
Liegende Karten | Flache Karten, die sich beim Nachrücken zum Werk aufrichten. | Zwei Darstellungen für dieselbe Sache.
Im Boden | Nur die Dächer schauen heraus, dann fahren sie hoch. | Nummern sind erst zu lesen, wenn sie oben sind.
#stoff
markt: Markt: Was für ein Möbel ist der Brennstoffmarkt?
*Konsole | Vier Rillen mit Schieber. Je leerer die Rille, desto teurer. | Breit, braucht den ganzen Tisch.
Silos | Hohe Schächte, der Füllstand ist der Vorrat. Preise stehen am Rand. | Von schräg oben schwerer abzuzählen.
Preistreppe | Jede Stufe ist ein Preis, der Brennstoff liegt darauf. | Die hinteren Reihen sind klein.
Rechenrahmen | Kugeln auf Stäben. Gekauftes wandert nach links. | Der Preis steht nicht an der einzelnen Kugel.
Schubladen | Vier offene Fächer mit großem Preis auf der Front. | Preisstufen sind nicht zu sehen, nur der aktuelle Preis.
preis: Preise: Wie siehst du, wie sich ein Preis entwickelt hat?
Schieber mit Spur | Der Schieber steht beim heutigen Preis, Kerben zeigen, wo er schon war. | Die Reihenfolge der Kerben ist nicht zu erkennen.
*Säulenrelief | Neun Runden als Säulen, je Brennstoff eine Reihe. Der ganze Verlauf zum Anfassen. | Vordere Säulen können niedrige dahinter verdecken.
Gespannter Faden | Farbige Fäden laufen über Metallstifte. | Liegen Preise nah beieinander, überdecken sich die Fäden.
Massive Ziffern | Der heutige Preis steht groß da, der frühere klein davor. | Nur zwei Zeitpunkte statt des ganzen Verlaufs.
kaufen: Kaufen: Wie kommt der Brennstoff zu deinem Kraftwerk?
*Im Bogen | Er hebt ab und fällt in das Lager am Werk. | Ohne Mechanik.
Rutsche | Er gleitet über eine Metallrinne hinunter. | Die Rutsche steht immer im Bild.
Schieber | Ein roter Schieber drückt ihn aus der Rille. | Der letzte Weg bleibt ein Sprung.
Greifer | Ein Greifer fährt an der Schiene, packt zu und setzt ab. | Langsam, wenn du viel kaufst.
nachschub: Nachschub: Wie füllt sich der Markt am Ende der Runde?
*Güterzug | Ein kleiner Zug fährt vorbei und lädt ab. | Braucht eine Strecke am Markt.
Von oben | Die Steine fallen nacheinander in ihre Plätze. | Klingt nach Überfluss, auch wenn wenig kommt.
Aus dem Boden | Der neue Vorrat steigt aus der Rille auf. | Leise und leicht zu übersehen.
Von der Seite | Neuer Brennstoff schiebt sich vom teuren Ende herein. | Wie viel neu ist, sieht man nur in der Bewegung.
knapp: Knappheit: Wie warnt dich der Markt, wenn etwas fast weg ist?
Der Boden wird rot | Leere Plätze glühen rot nach. | Uran ist auch rot.
*Der Rest steht hoch | Leere Stufen sinken ab, das Letzte bleibt oben beim hohen Preis stehen. | Braucht Höhe im Markt.
Der Rest wird groß | Die letzten Stücke rücken in die Mitte und wachsen. | Verlässt die gewohnte Ordnung.
Der Preis wächst | Die Ziffer wird größer, je teurer es wird. | Die Menge selbst bleibt klein.
#ablauf
schalten: Schalten: Wie schaltest du deine Kraftwerke ein?
*Hebel | Ein kräftiger Hebel vor jedem Werk. | Drei Hebel brauchen Platz.
Drehknopf | Ein Vierteldreh, der Strich zeigt an oder aus. | Drehen ist mit dem Finger unklarer als Drücken.
Stecker | Du steckst das Kabel in die Dose. | Erinnert eher an den Haushalt.
Niederdrücken | Du drückst das ganze Werk herunter, der Rand leuchtet. | Kein eigenes Bedienteil zu sehen.
einkommen: Einkommen: Wie zeigt sich, was du verdienst?
*Münzreihe | Für jede Zahl von Städten ein Stapel. Deine Figur läuft bis zu deinem. | Zeigt viel mehr als deinen eigenen Betrag.
Lohntreppe | Du steigst eine Stufe je versorgter Stadt. | Die Stufen werden nach oben flacher, das irritiert erst.
Zählwerk | Große Ziffern zählen mit jeder Stadt hoch. | Wie viel eine Stadt mehr brächte, steht nicht da.
Münzen aus den Städten | Jede beleuchtete Stadt wirft ihren Ertrag auf den Tisch. | Der genaue Betrag steht nur im Text.
reihenfolge: Reihenfolge: Wie siehst du, wer wann dran ist?
*Podest | Fünf Stufen. Wer führt, steht oben. | Wer oben steht, ist beim Kaufen zuletzt dran.
Rangiergleis | Die Firmen stehen auf Wagen und rangieren aneinander vorbei. | Kein Unterschied in der Höhe.
Drehscheibe | Alle stehen im Kreis und wechseln die Plätze. | Kein klarer Anfang.
Stecktafel | Farbige Balken rutschen, mit Name und Städtezahl. | Weniger Figur, mehr Tabelle.
runde: Rundenuhr: Woran merkst du, wie weit das Spiel ist?
Wählscheibe | Eine Scheibe dreht sich mit jeder Runde weiter. | Die Phase steht nicht darauf.
Rundensäule | Jede Runde legt eine Scheibe dazu. | Wie viel noch kommt, ist nicht zu sehen.
Rinne | Deine Figur wandert von Mulde zu Mulde. | Wann das Spiel endet, ist nie ganz sicher.
*Phasentasten | Fünf Tasten, die aktive steht hoch und leuchtet. | Der Verlauf über die Runden fehlt.
sieg: Finale: Wie endet das Spiel?
Podium der Türme | Alle versorgten Städte stapeln sich zu einem Turm je Firma. | Man verlässt die Karte.
*Die Karte leuchtet | Eine Firma nach der anderen lässt ihr Netz angehen, der Sieger zuletzt. | Die Zahlen stehen nur daneben.
Bahnen | Fünf Rillen füllen sich Stadt für Stadt, ein Wettlauf bis zum Schluss. | Sachlicher als die anderen.
Eine Säule aus allen | Vom Letzten zum Ersten stapeln sich die Zeichen, der Sieger setzt den Schluss. | Der Abstand zwischen den Firmen ist nicht zu sehen.
wechsel: Übergang: Wie kommst du von der Auktion zum Brennstoff?
*Der Tisch wendet sich | Die Platte dreht sich, unten hängt schon der Markt. | Beim ersten Mal überraschend groß.
Kamerafahrt | Beide Tische stehen hintereinander, du fährst hinüber. | Kostet jedes Mal Zeit.
Schublade | Ein Fach nimmt die Werke mit und bringt den Markt. | Ein großes Gehäuse, das sonst nichts tut.
Licht aus, Licht an | Das Licht geht kurz aus, dann steht der Markt da. | Kein Weg, nur ein Schnitt.
Feld für Feld | Einzelne Felder versinken und kommen neu hoch. | Unruhig, weil vier Dinge nacheinander fahren.`;
export const F = [], O = {}; { let g = '', q = null, n = 0; for (const l of T.trim().split('\n')) { if (l[0] === '#') { g = l.slice(1); continue; } const m = l.match(/^([a-z]+): ([^:|]+): ([^|]+)$/); if (m) { q = { id: m[1], g, t: m[2], q: m[3] }; F.push(q); O[q.id] = {}; n = 0; continue; } const [t, i, d] = l.replace(/^\*/, '').split(' | '); O[q.id]['ABCDE'[n++]] = { t, i, d, r: l[0] === '*' }; } }
export const rec = (q) => Object.keys(O[q]).find((o) => O[q][o].r), PASST = ['passt', 'fast', 'nicht ganz'];
