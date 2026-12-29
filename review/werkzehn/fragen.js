/* The questions of round 10: four openings, the twelve notes of round 9, then moments nobody has seen on the whole board yet. * is the recommendation. */
export const KAPITEL = [['auftakt', 'Intros'], ['notizen', 'Notizen'], ['tisch', 'Tisch'], ['stoff', 'Markt'], ['karte', 'Karte'], ['land', 'Länder'], ['lauf', 'Ablauf']];
const T = `
#auftakt
auftakt: Vier neue Intros: Womit beginnt Grid Master? > „Drei Türen, und der rote Cube wird zur Deutschlandkarte.“
*Drei Türen | Ein roter Würfel rollt über Elfenbein und fällt durch die erste Tür. Aus ihm wächst Deutschland. | Der ruhigste Auftakt, 13 Sekunden lang.
Der Turm | Ein Turm aus glatten Platten mit einem roten Würfel darin gleitet auseinander und wird zum Brett. | Zeigt das Spielbrett schon im Ansatz.
Die Kugelbahn | Eine Stahlkugel läuft durch eine Rille in Form eines G, warmes Licht folgt ihr bis zum roten Würfel. | Die Karte kommt erst ganz am Ende.
Ein einziger Blick zurück | Nachts glüht ein roter Würfel. Die Kamera fährt zurück, bis das Brett im Tageslicht liegt. | Fast nur Kamera, wenig Mechanik.
#notizen
trennung: Auktion und Brennstoff: Wie wird der Markt eine eigene Sache? > „Der Markt soll seine eigene Sache sein.“
*Mehr Abstand | Der Markt rückt ein deutliches Stück nach unten. | Unten rechts wird die freie Fläche kleiner.
Eigener Sockel | Der Markt steht erhöht auf einem Block mit dunkler Fuge. | Ein Block mehr auf der rechten Seite.
Stahlrahmen | Eine schmale Stahlleiste fasst den Markt ein. | Noch eine Linie auf dem Brett.
stoffwerk: Matte der Rivalen: Wie liegt der Brennstoff unter seinem Werk? > „Der Brennstoff muss unter sein Kraftwerk.“
*Ein Fach je Werk | Unter jedem Werk eine eigene Mulde, genau so breit wie das Werk. | Volle Lager werden zweireihig.
Schublade am Werk | Unter jedem Werk schaut eine Lade mit Stahlgriff heraus. | Die Matte wird etwas unruhiger.
Regal nach oben | Der Brennstoff stapelt sich zwischen zwei Stahlstäben. | Hintere Stücke sind schwerer zu zählen.
rennzahl: Städterennen: Wie zählt die feine Linie mit? > „Braucht einen Zähler oder Striche.“
*Ein Strich je Stadt | Fünfzehn Striche mit Zahlen, 5, 10 und 15 größer. | Die kleinen Zahlen liest du nur von Nahem.
Zahl unter dem Stein | Unter jedem Stein steht, wie viele Städte er hat. | Liegen Steine zusammen, teilen sie sich eine Zahl.
Zähler am Anfang | Links steht deine Zahl groß, rechts das Ziel. | Die Zahlen der Rivalen musst du schätzen.
stoffpreis: Kosten für Brennstoff: Wie liest du sie direkt am Markt? > „Kosten unten am Rohstoffmarkt.“
*Preis am Reihenanfang | Die Stücke heben sich, vorn steht die Summe. | Einzelpreise liest du an der Reihe ab.
Rechnung unter dem Markt | Eine schwarze Leiste zeigt Werk, Stücke und Summe. | Ersetzt so lange das Länderschild.
Klammer um die Stücke | Ein Stahlrahmen fasst die Stücke, die Summe hängt daran. | Verdeckt kurz die Reihe dahinter.
uranweg: Uran verkaufen: Wie gehören die Tasten zur Mine? > „Näher ans Uran.“
Zwei rote Tasten | Verkaufen und Halten glühen im Rot des Urans, eine Ader verbindet sie mit der Mine. | Zwei leuchtende Flächen nebeneinander.
Direkt am Preis | Du drückst auf den Preis im Markt, eine Ader führt von der Mine dorthin. | Die Taste ist kleiner.
*Eine Lore auf Schienen | Drückst du Verkaufen, fährt eine Lore mit dem Uran zum Markt. | Braucht am meisten Platz.
seitenname: Korea: Wo stehen Norden und Süden? > „Es müsste Norden und Süden dran stehen.“
*Auf der Vorderkante | Der Name steht breit vor jeder Hälfte und hebt sich mit ihr. | Der Markt wird etwas tiefer.
Schilder dahinter | Zwei Stahlschilder stehen schräg hinter den Reihen. | Rückt nah an die Auktion.
Ein Drehschalter | Eine Nadel zeigt auf die Seite, bei der du kaufst. | Ein weiteres Bedienteil.
faehrweg: Fähre: Wie fährt sie nur über Wasser? > „Sie muss auf dem Wasser fahren.“
*Um die Küste herum | Sie folgt dem Ufer und berührt nie Land. | Der Weg dauert etwas länger.
Auf blauem Meer | Das Meer bekommt Farbe und feine Wellen, an beiden Städten liegt ein Steg. | Mehr Farbe auf dem Brett.
Auf gestrichelter Linie | Der Seeweg ist als feine Stahllinie eingelegt. | Weniger Gefühl von Wasser.
wienplatz: Wien: Wo sitzt der Vorteil „Müll €1 billiger“? > „Super, muss aber richtig passen.“
*Block am Reihenanfang | Ein Stein in deiner Farbe sitzt bündig vor der Müllreihe. | Die Reihe rückt ein Stück nach rechts.
Leiste an der Kante | Eine Linie in deiner Farbe läuft an der ganzen Reihe entlang. | Die Zahlen bleiben die alten.
Die Preise ändern sich | Du siehst sofort deine Preise, darunter ein Strich in deiner Farbe. | Für Rivalen gelten andere Zahlen.
torplatz: Baden-Württemberg: Wie bleibt die Schranke im Land? > „Nichts überdecken.“
*Klein auf der Bauplatte | Eine kleine Schranke steht auf der Platte der Stadt. | Nah am Haus, das dort später steht.
Auf der Leitung | An jeder Leitung zur Grenzstadt geht eine Schranke hoch. | Mehrere kleine Teile je Stadt.
Poller | Rund um die Stadt versinken kleine Stahlstifte. | Man denkt weniger an eine Grenze.
falltuer: Ein Werk verlässt den Markt: Wie sieht das echt aus? > „Sieht billig aus und physikalisch nicht glaubhaft.“
*Aufzug | Eine Stahlplatte fährt mit dem Werk hinab, dann schließen zwei Schieber. | Dauert knapp zwei Sekunden.
Kippplatte | Eine dicke Platte kippt an einer Achse, das Werk rutscht hinein. | Der heftigste Moment.
Wendeplatte | Die Platte dreht sich um ihre Mitte und nimmt das Werk nach unten mit. | Von unten sieht sie kurz leer aus.
einzelwerk: China: Wie sticht das gewählte Werk heraus? > „Nichts überlappt, nichts doppelt.“
*Eine Stufe höher hinten | Es steht groß hinten, die drei anderen vorn. | Alle vier bewegen sich beim Wechsel.
Größer in der Reihe | Es wächst an seinem Platz, die Nachbarn rücken zur Seite. | Die Nachbarn werden kleiner.
Drehteller | Alle vier stehen auf einer runden Scheibe, sie dreht das Werk nach vorn. | Die hinteren sind schwerer zu lesen.
rundenlicht: Eine volle Runde: Wie führt dich das Brett weiter? > „Zu dominant, Rot ist auch ein Spieler.“
*Schmaler Stahlrahmen | Er gleitet leise von Platz zu Platz. | Fällt weniger auf als Rot.
Dunkle Linie | Eine feine schwarze Linie blendet am nächsten Platz auf. | Kein Weg, der dich mitnimmt.
Vier Ecken | Nur vier Stahlwinkel fassen den Platz, der dran ist. | Man muss die Ecken zusammendenken.
#tisch
streifen: Sechs Spieler: Wie passen alle Matten auf das Brett?
Alle offen, etwas kleiner | Jede Matte zeigt alles, dafür enger. | Die kleinsten Zahlen im Spiel.
*Schmale Streifen | Jeder Rivale ist ein Streifen mit Haus, Geld, Städten und Werken. | Brennstoff siehst du erst beim Öffnen.
Schräg gestellt | Die Matten stehen wie Karten in einem Kasten, die aktive kommt hoch. | Untere Teile sind halb verdeckt.
sechsauf: Sechs Spieler: Wann öffnet sich ein Streifen?
Beim Zug | Wer am Zug ist, dessen Matte öffnet sich von selbst. | Andere kannst du nicht nachsehen.
Beim Antippen | Du öffnest, was du sehen willst. | Du musst jedes Mal tippen.
*Beides | Der Zug öffnet, und dein Tipp hält eine weitere offen. | Kurz sind zwei Matten offen.
sechsrennen: Sechs Spieler: Alle haben gleich viele Städte. Wohin mit den Steinen?
Zwei Reihen | Drei Steine über und drei unter der Linie. | Die Linie wird kurz verdeckt.
Ein Turm | Die Steine stapeln sich, wer vorn liegt, ist unten. | Untere Farben sind von oben schwer zu sehen.
*Reihe mit Faden | Sie stehen nebeneinander vor der Linie, ein Faden zeigt auf die Zahl. | Braucht etwas Platz unter der Linie.
dreier: Drei Spieler: Was geschieht mit dem freien Platz links?
Er bleibt frei | Die Matten stehen oben, darunter ist Ruhe. | Die Seite wirkt leer.
*Ein Vergleich | Unten zeigen Säulen Geld, Städte und Strom aller drei. | Bei fünf Spielern gibt es ihn nicht.
Weiter auseinander | Die drei Matten verteilen sich über die ganze Höhe. | Der Weg für den Blick wird länger.
auslosen: Spielbeginn: Wie wird die erste Reihenfolge gelost?
*Der Becher | Ein Stahlbecher kippt, die Häuser springen auf ihre Matten. | Verdeckt kurz die Karte.
Die Matten mischen | Alle Matten tauschen dreimal die Plätze. | Viel Bewegung auf einmal.
Zahlenplättchen | Fünf Plättchen drehen sich und landen auf den Matten. | Fühlt sich weniger nach Los an.
ersterkauf: Runde 1: Jeder muss kaufen. Was zeigt die Taste „Passen“?
*Ein Riegel davor | Eine Stahlleiste liegt quer über „Passen“. | Verdeckt das Wort.
Versenkt | Die Taste liegt tief, darauf steht „Pflicht“. | Kleine Schrift.
Schild darunter | „Passen“ gibt nicht nach, unter der Auktion steht „Pflicht“. | Man drückt vielleicht erst vergeblich.
ersetzen: Ein viertes Werk: Welches gibst du ab?
Der Platz sinkt | Alle vier stehen nebeneinander, das gewählte versinkt. | Vier Werke sind enger.
Das neue schiebt | Es schwebt über deiner Reihe und drückt das alte nach vorn heraus. | Du siehst das neue nicht in der Reihe.
*Alle drei heben sich | Die drei alten schweben, das gewählte fliegt zum Stapel zurück. | Etwas mehr Bewegung.
umladen: Altes Werk weg: Wie zieht sein Brennstoff um?
*Direkt hinüber | Jedes Stück springt einzeln zum neuen Werk. | Nichts erklärt, wann ein Stück nicht passt.
Über eine Ablage | Erst liegt alles auf einem Stahltablett, dann verteilt es sich. | Ein Schritt mehr.
Auf einer Schiene | Die Stücke gleiten vor den Werken entlang. | Braucht eine Schiene in der Konsole.
sechswerke: Stufe 3: Sechs Werke, alle sofort zu haben. Wie stehen sie?
*Zwei Reihen auf einer Höhe | Drei hinten, drei vorn, alle gleich groß. | Die hintere Reihe wirkt noch wie „später“.
Eine einzige Reihe | Alle sechs nebeneinander. | Die Werke werden kleiner.
Versetzt | Die hinteren stehen höher und in den Lücken. | Wirkt etwas unruhiger.
stapelrest: Der Stapel: Woran siehst du, wie viele Werke noch kommen?
*Eine Zahl daneben | Eine schwarze Tafel zählt mit. | Noch eine Zahl auf dem Brett.
Die gelbe Kante | Unten im Stapel steckt sichtbar die Karte für Stufe 3. | Man schätzt, statt zu zählen.
Ein Messstab | Ein Zeiger sinkt an einem Stahlstab. | Braucht einen zweiten Blick.
fertig: Auktion: Woran siehst du, wer schon fertig ist?
Die Matte senkt sich | Wer fertig ist, sinkt etwas ins Brett. | Von oben nur am Schatten zu sehen.
*Ein Riegel | Eine Stahlleiste mit „Fertig“ schiebt sich über die Matte. | Verdeckt den Brennstoff.
Sie rückt zur Seite | Die Matte gleitet ein Stück nach außen. | Nicht jeder deutet das sofort richtig.
veraltet: Werk 11 ist überholt: Wie erklärt das Brett, warum es geht?
*Zahl und Aufzug | Am Rennen erscheint die 11, das Werk sinkt mit dem Aufzug. | Zwei Orte zugleich.
Zahl am Werk | Dieselbe 11 erscheint am Rennen und am Werk, dann geht es nach vorn weg. | Die Nummer steht kurz zweimal da.
Durchgestrichen | Zwei Stahlstäbe kreuzen sich vor dem Werk. | Wirkt wie ein Fehler.
#stoff
leerreihe: Eine Sorte ist ausverkauft: Was zeigt die Reihe?
Die Reihe versinkt | Sie liegt flach im Markt, bis Nachschub kommt. | Die Stufen des Marktes ändern sich.
Leere Mulden | Jeder Platz zeigt eine dunkle Mulde. | Sagt nicht ausdrücklich „leer“.
*Schild „Leer“ | Eine Stahlleiste schiebt sich über die Plätze. | Verdeckt die ganze Reihe.
vorrat: Nachschub: Siehst du ihn schon vorher?
Schatten der Stücke | Blasse Umrisse liegen dort, wo die Stücke landen. | Auf Elfenbein sehr zart.
*Zahl am Reihenanfang | „+7“, „+5“, „+3“ stehen vor jeder Reihe. | Welche Plätze sich füllen, siehst du nicht.
Eine Ablage darunter | Die Stücke warten sichtbar auf einem Tablett. | Verdrängt das Länderschild.
wegkaufen: Ein Rivale kauft vor dir: Wie merkst du, dass es teurer wird?
*Dein Rahmen wandert | Er liegt um deine nächsten drei Stücke und trägt den Preis. | Zeigt nur eine Sorte zugleich.
Sein Haus am Markt | Das Haus des Rivalen steht an der Lücke, ein Schild nennt deinen Preis. | Verdeckt kurz einen Preis.
Ein Balken steigt | Vorn in der Reihe wächst ein Balken von Gelb nach Rot. | Weniger genau als eine Zahl.
vergessen: Ein Werk hat keinen Brennstoff: Wie hält dich das Brett auf?
*Das Werk meldet sich | Es hebt sich, seine Mulden färben sich in der Farbe des Öls. | Nur auf der Konsole zu sehen.
Schild vor dem Werk | „Leer“ schiebt sich vor das Werk. | Verdeckt kurz, wie viele Städte es versorgt.
Schild auf der Taste | „Leer“ legt sich über „Kaufen“. | Sagt nicht, welches Werk gemeint ist.
#karte
geldradius: Bauen: Wie siehst du, wie weit dein Geld reicht?
*Plätze heben sich | Alles, was du bezahlen kannst, steht höher und trägt deine Farbe. | Viele Platten bewegen sich zugleich.
Zu teure Plätze dunkel | Was du nicht bezahlen kannst, wird grau. | Die Karte wirkt schwerer.
Preisschilder | Jede erreichbare Stadt zeigt ihren Preis. | Viele Schilder auf der Karte.
umweg: Eine Leitung führt durch fremde Städte: Wie zeigen wir den Weg?
*Leuchtende Linie | Dein Weg läuft auf der Karte entlang, mit Preis an jedem Stück. | Liegt zum Teil hinter Häusern.
Bögen darüber | Die Leitung springt in Bögen über die Städte. | Sieht nicht mehr nach Leitung aus.
Punkte | Eine Kette kleiner Punkte zeigt den Weg. | Auf vollen Karten schwer zu sehen.
weggeschnappt: Die Stadt ist weg: Was geschieht mit deinem geplanten Haus?
Es fliegt zurück | Dein durchsichtiges Haus kehrt zur Konsole zurück. | Du planst neu.
*Es rückt daneben | Dein Haus rückt auf den zweiten Platz, der neue Preis steht dabei. | Geht erst ab Stufe 2.
Es kippt um | Der Rivale stößt es von der Platte. | Etwas grob.
meinnetz: Dein Netz allein: Wie hebst du es hervor?
*Rivalen werden flach | Ihre Häuser schrumpfen zu niedrigen Steinen. | Viel Bewegung auf der Karte.
Dein Netz leuchtet | Deine Leitungen glühen, fremde Plätze werden dunkel. | Fremde Häuser bleiben hoch.
Nur du | Alles Fremde verschwindet kurz. | Du siehst nicht mehr, was belegt ist.
dicht: Japan: Viele Städte auf engem Raum. Wie triffst du die richtige?
*Die Kamera fährt heran | Tippst du in die Enge, wird sie groß. | Das restliche Brett ist kurz weg.
Runde Lupe | Ein Ausschnitt erscheint groß im Meer daneben. | Der Blick springt hin und her.
Nachbarn ducken sich | Die Häuser ringsum werden flach. | Die Plätze bleiben klein.
umgekehrt: Der Letzte beginnt: Wie zeigen wir die Reihenfolge?
*Der Reiter fährt nach oben | Er startet unten an den Matten, ein Pfeil zeigt die Richtung. | Der Reiter ist rot wie eine Firma.
Die Matten drehen sich um | Wer beginnt, liegt oben. | Alle Matten wandern zweimal je Runde.
Nummern | Jede Matte bekommt eine Zahl von 1 bis 5. | Fünf weitere Zahlen.
dunkel: Zu wenig Strom: Wie zeigen wir Städte ohne Licht?
*Dunkler Rand mit Schild | Um die Platte liegt ein schwarzer Rahmen mit „Dunkel“. | Zusätzliche Schilder auf der Karte.
Das Haus sinkt ein | Unversorgte Häuser werden niedrig. | Sieht aus wie ein kleineres Haus.
Schwarzer Stein daneben | Ein kleiner dunkler Block steht neben dem Haus. | Bei vollen Städten eng.
#land
startstadt: Japan: Wo darf dein Netz beginnen?
*Startstädte stehen höher | Nur dort sind die Platten angehoben. | In der Mitte der Karte eng beieinander.
Nur sie sind da | Alle anderen Platten kommen erst später hoch. | Du siehst die übrigen Städte zunächst schlecht.
Gelbe Fahnen | An jeder Startstadt steht eine Fahne. | Gelb ist auch eine Firma.
dreivorn: Russland: Nur drei Werke zu haben, in Stufe 3 vier. Wie sieht das aus?
*Freier Platz mit Ecken | Vier Plätze, der vierte bleibt bis Stufe 3 leer. | Man fragt sich anfangs, was fehlt.
Zahlenschild | Links steht eine 3, später eine 4. | „Jetzt“ und „Später“ fallen weg.
Ein Tablett, das wächst | Die drei stehen auf einem Tablett, es wird für vier breiter. | Fällt nur beim Wechsel auf.
zweigehen: Baden-Württemberg: Alle passen, zwei Werke gehen. Wie?
*Zusammen im Aufzug | Beide sinken auf einer Platte, zwei neue rücken nach. | Braucht eine breite Öffnung.
Nacheinander | Erst das kleinste, dann das nächste, beide zur Seite. | Dauert länger.
Ein Schieber | Eine Stahlleiste schiebt beide auf einmal hinaus. | Sie laufen über den Kartenrand.
elf: Frankreich: Werk 11 liegt immer aus, 13 fehlt. Wie siehst du das?
Ein Stahlrahmen | Er legt sich um Werk 11, die 13 versinkt. | Der Rahmen erklärt sich nicht selbst.
*Vom Stapel gesetzt | Werk 11 fliegt sichtbar an seinen Platz, die 13 geht zur Seite. | Nur beim Aufbau zu sehen.
Schild „Bleibt“ | Hinter Werk 11 liegt ein kleines Schild. | Kleine Schrift hinten im Markt.
biobleibt: Brasilien: Biogas geht nie verdeckt weg. Wie zeigen wir das?
*Grüne Kanten | Im Stapel sind Biogas-Karten grün, sie bleiben liegen. | Verrät, wo sie liegen.
Einmal aufgefächert | Der Stapel fächert sich kurz auf, drei graue gehen. | Braucht Platz neben dem Stapel.
Schild „Bleibt“ | Ein Stahlschild mit Biogas liegt neben dem Stapel. | Erklärt es nur mit Worten.
nordtausch: Nordeuropa: Regionen bringen Werke mit. Wie kommen sie dazu?
Aus der Region | Das Werk steigt aus der Region auf und fliegt zum Stapel. | Eins nach dem anderen.
*Erst auf der Karte | Alle stehen erst in ihrer Region, dann ziehen sie zusammen los. | Verdeckt kurz einige Städte.
Neben dem Stapel | Die eigenen Werke stehen aufgereiht beim Stapel. | Zeigt nicht, woher sie kommen.
chinaplan: China: Die nächsten Werke stehen fest. Wo siehst du sie?
*In der hinteren Reihe | Die nächsten zwei stehen klein unter „Später“. | Weicht vom Originalbrett ab.
Neben dem Stapel | Sie stehen schon neben dem Stapel bereit. | Weiter weg von der Auktion.
Nur die Nummern | Ein Stahlschild nennt die zwei Nummern. | Du siehst nicht, was sie verbrauchen.
mehrregeln: Australien: Drei eigene Regeln. Wie lernst du sie?
*Nummern auf dem Brett | 1, 2 und 3 erscheinen dort, wo die Regel gilt. | Drei Schilder zugleich.
Drei Tasten | Unter dem Markt liegen drei Tasten, jede nennt eine Regel. | Du musst sie antippen.
Ein Rahmen wandert | Er zeigt nacheinander auf jedes Stück. | Du siehst immer nur eine Regel.
minenzahl: Australien: Jede Mine liefert Uran. Wie siehst du, wie viel kommt?
Minen unter dem Markt | Alle Minen stehen dort mit der Farbe ihres Besitzers. | Verdrängt das Länderschild.
Eine Zahl | „+3“ mit drei Uranstücken daneben. | Du siehst nicht, wem die Minen gehören.
*Von den Matten | Das Uran fliegt von jeder Mine zum Markt. | Die Zahl steht nur im Satz.
#lauf
letzterunde: Die letzte Runde: Wie erfährst du davon?
*Schild am Ziel | Aus der roten Marke am Rennen wird das Schild „Ende“. | Klein, oben am Rand.
Abendlicht | Das ganze Brett wird wärmer. | Verändert alle Farben ein wenig.
Rahmen um das Brett | Ein Stahlrand fährt hoch, auf der Taste steht „Ende“. | Der Rand ist fein.
endstrom: Am Ende zählt nur Strom: Wie gehen die Steine zurück?
Sie rutschen zurück | Jeder Stein gleitet auf die Zahl der versorgten Städte. | Der alte Stand ist weg.
Erst die Karte | Dunkle Häuser sinken, danach bewegen sich die Steine. | Zwei Schritte statt einem.
*Mit Spur | Ein farbiger Strich zeigt, wie viele Städte dunkel blieben. | Bis zu fünf Striche übereinander.
zeitraffer: Nach dem Spiel: Wie siehst du die Partie noch einmal?
*Das ganze Brett | Netze, Rennen und Runden laufen in sieben Sekunden durch. | Die Karte ist kleiner.
Nah an der Karte | Die Netze wachsen groß, ein schwarzer Block zählt die Runden. | Matten und Markt sind nicht im Bild.
Drei Bilder | Anfang, Mitte und Schluss, mit einer kurzen Pause. | Es fehlt, was dazwischen geschah.
verpasst: Nach einer Pause: Wie holt dich das Brett ab?
Schilder an neuen Städten | Die vier neuen Städte leuchten nacheinander auf. | Zeigt keine Käufe.
Eine Liste | Eine Tafel nennt, was geschehen ist. | Text statt Bild.
*Noch einmal gebaut | Die neuen Häuser setzen sich vor deinen Augen. | Du wartest ein paar Sekunden.
vorspulen: Die Rivalen sind dran: Wie machst du sie schneller?
Eine Taste, die an bleibt | Einmal tippen, dann laufen alle Züge schneller. | Rot wie die rote Firma.
*Gedrückt halten | Schnell, solange dein Finger auf der Taste liegt. | Dein Finger bleibt am Rand.
Ein Schalter | Links normal, rechts schnell. | Du vergisst vielleicht, ihn zurückzustellen.
rat: Ein Tipp auf „Rat“: Wie antwortet das Brett?
Ein Lichtkreis | Die günstigste Stadt leuchtet auf. | Sagt nicht, warum.
Ein Pfeil | Er senkt sich auf die Stadt. | Verdeckt die Stadt dahinter.
*Haus mit Begründung | Ein durchsichtiges Haus steht dort, das Schild nennt Preis und Grund. | Ein Satz mehr auf der Karte.
brettauf: Nach dem Intro: Wie entsteht das Spielbrett?
*Es hebt sich heraus | Ein Teil nach dem anderen steigt aus der Platte. | Vier Sekunden bis zum ersten Zug.
Es gleitet herein | Alles kommt von den Seiten an seinen Platz. | Verlässt kurz den Bildrand.
Es wird aufgelegt | Jedes Teil fällt von oben und sitzt. | Zwölfmal derselbe Aufschlag.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d: d.replace(/^Dagegen spricht:? ?/, ''), r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
