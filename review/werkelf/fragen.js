/* The questions of round 11: how the finished game reads and feels while you play. * is the recommendation. */
export const KAPITEL = [['material', 'Material'], ['auktion', 'Auktion'], ['markt', 'Markt'], ['karte', 'Karte'], ['strom', 'Strom'], ['ablauf', 'Ablauf']];
const T = `
#material
brett: Brett: Woraus ist es, damit sich die Teile abheben? > !„Der Großteil des Brettes ist Ton in Ton.“
*Warmer Stein | Nur das Brett wird dunkler. Matten, Markt und Karte stehen hell davor. | Etwas weniger leicht als reines Elfenbein.
Kühles Grau | Mehr Abstand zwischen Brett und Teilen. | Wirkt sachlicher und kühler.
Schiefer | Der stärkste Gegensatz. | Linien auf dem Brett müssten hell werden.
fassung: Ränder: Wie heben sich Auktion, Markt und Matten vom Brett ab? > !„Brett und Aktionen besser abgrenzen.“
*Schattenfuge | Eine feine dunkle Fuge läuft um jedes Teil. | Aus der Ferne kaum zu sehen.
Stahlrahmen | Jedes Teil sitzt in einer schmalen Stahlleiste. | Viele Linien auf einmal.
Eingelassen | Jedes Teil liegt in einer flachen dunkleren Mulde. | Braucht rundum etwas Platz.
mattenfarbe: Matten: Wie viel Farbe zeigt eine Matte?
*Farbiger Sockel | Unter der Matte schaut rundum die Spielerfarbe hervor. | Fünf Farben auf einmal.
Farbige Seite | Links steht eine kräftige Kante in der Spielerfarbe. | Nur von einer Seite sichtbar.
Vier farbige Ecken | Die Ecken halten die Matte wie Klammern. | Kleine Teile, etwas verspielter.
landfarbe: Land: Wie farbig sind die Regionen?
*Fast wie Stein | Das Land tritt zurück, Häuser und Leitungen leuchten hervor. | Regionen unterscheidest du etwas schwerer.
Kräftige Farben | Jede Region sticht sofort heraus. | Konkurriert mit den Spielerfarben.
Hell und farbig im Wechsel | Jede zweite Region bleibt hell wie Stein. | Der Wechsel hat keine Bedeutung im Spiel.
meerfarbe: Meer: Welche Farbe hat der Grund unter dem Land?
*Dunkles Graublau | Ruhig und tief, das Land schwebt hell darüber. | Der dunkelste Teil des Brettes.
Heller Sand | Alles bleibt in einer Farbfamilie. | Das Land hebt sich weniger ab.
Klares Blau | Sofort als Wasser zu erkennen. | Nah an der blauen Firma.
tageslicht: Licht: Ändert es sich im Lauf der Partie?
Immer gleich | Klares Tageslicht vom Anfang bis zum Ende. | Keine Stimmung.
*Abend bei Strom | Es dämmert nur, wenn die Städte ans Netz gehen. | Kehrt jede Runde wieder.
Ein ganzer Tag | Die Partie beginnt am Morgen und endet am Abend. | Am Ende ist es dunkler.
haupttaste: Haupttaste: Wie sieht die Taste aus, die deinen Zug beendet?
Elfenbein mit rotem Rand | Ruhig, das Rot sitzt nur in der Fuge. | Fällt weniger auf.
*Ganz rot | Die einzige rote Fläche auf deiner Matte. | Nah an der roten Firma.
Runder Knopf | Ein großer Knopf wie an einer Maschine. | Weniger Platz für das Wort.
brettrand: Brettrand: Womit schließt das Brett außen ab?
*Dunkle Kante | Eine schmale schwarze Linie rundum. | Sehr zurückhaltend.
Stahlrahmen | Eine erhöhte Leiste aus gebürstetem Stahl. | Fängt etwas Licht.
Holzrahmen | Breites helles Holz wie bei einem Spielkasten. | Ein neues Material, macht das Brett kleiner.
geldbild: Dein Geld: Wie liegt es auf deiner Matte?
Nur die Zahl | So wie jetzt. | Sieht aus wie die anderen Zahlen.
*Weiß auf Schwarz | Eine schwarze Tafel hebt dein Geld heraus. | Noch eine dunkle Fläche.
Münzen und Zahl | Stapel werden sichtbar kleiner. | Die Zahl ist kleiner.
#auktion
gegnerblick: Gegner: Wie siehst du sie, ohne nach links zu schauen? > !„Eine simple Übersicht der Gegner, ohne jedes Mal nach links zoomen zu müssen.“
*Leiste unter der Auktion | Geld und Brennstoffe jedes Gegners, darunter die billigsten Preise. | Der freie Streifen ist dann belegt.
Türme neben der Auktion | Vier kleine Tafeln stehen links am Rand der Auktion. | Verdecken den Rand der Karte.
Die Matten kommen zu dir | Alle vier Matten legen sich während der Auktion auf die Karte. | Die Karte ist so lange verdeckt.
preisblick: Rohstoffpreise: Wo siehst du sie während der Auktion? > !„Gleiches gilt für die aktuellen Rohstoffpreise.“
Stahlleiste | Vier Stoffe mit dem jeweils billigsten Preis. | Rechnen musst du selbst.
*Am Kraftwerk | Unter jedem Werk steht, was eine Füllung heute kostet. | Nur für die vier Werke von heute.
Der Markt rückt heran | Der ganze Markt kommt näher und bleibt im Bild. | Die Auktion ist etwas kleiner.
bietleiter: Bieten: Woran siehst du, wer noch dabei ist?
*Häuser in einer Reihe | Wer passt, wird klein und tritt zurück. | Zeigt keinen Betrag.
Steine auf einer Preisleiter | Jeder Stein rückt mit, wer passt, bleibt stehen. | Braucht am meisten Platz.
Häuser am Werk | Alle stehen um das Werk und gehen, wenn sie passen. | Wird bei fünf Spielern eng.
bietart: Dein Gebot: Wie gibst du es ab?
Minus und Plus | Zwei große Tasten, Euro für Euro. | Viele Tipps bei hohen Preisen.
Schieber | Ein Stahlreiter fährt über die Preise. | Ein Euro mehr braucht eine ruhige Hand.
*Höchstgebot | Du stellst ein, wie weit du gehst. Das Brett bietet für dich. | Du erlebst das Bieten nicht Schritt für Schritt.
zuschlag: Zuschlag: Wie wechselt das Werk den Besitzer?
*Es fliegt auf die Matte | Du siehst, wohin es geht. | Der Weg ist weit.
Ein Stempel | Die Farbe des Käufers und der Preis landen auf dem Werk. | Verdeckt kurz das Werk.
Alle anderen sinken | Nur das verkaufte Werk bleibt oben, seine Fuge leuchtet. | Leiser als die anderen.
geldbleibt: Was dir bleibt: Wo siehst du es beim Bieten?
*Rechnung auf der Matte | Oben dein Geld, durchgestrichen, darunter der Rest. | Zwei Zahlen statt einer.
Ein Balken | Gelb bleibt dir, Rot geht weg. | Den genauen Betrag liest du nicht ab.
Direkt beim Gebot | „Bleiben“ und der Betrag stehen unter der Auktion. | Belegt den freien Streifen.
werkvergleich: Vergleichen: Wie misst du ein neues Werk an deinen eigenen?
Es legt sich neben deine Werke | Du siehst alle vier in einer Reihe. | Das Werk verlässt kurz die Auktion.
Städte als Blöcke | Je Werk so viele Blöcke, wie es Städte versorgt. | Zeigt den Verbrauch nicht.
*Plus am Werk | Jedes Werk sagt, wie viele Städte es dir mehr bringt. | Verrät den Rechenweg nicht.
nachruecken: Nach dem Kauf: Wie rücken die Werke nach?
*Alle zugleich | Eine ruhige Bewegung, das neue Werk kommt vom Stapel. | Einzelne Werke verfolgst du schwerer.
Eins nach dem anderen | Wie auf einem Fließband. | Dauert etwas länger.
Kleine Sprünge | Jedes Werk hebt ab und landet. | Viel Bewegung für einen kleinen Schritt.
rivalgebot: Gebote der Gegner: Wie siehst du, wer gerade bietet?
*Block in der Farbe | Auf dem Werk liegt der Preis in der Farbe des Bietenden. | Verdeckt die Mitte des Werks.
Haus springt auf das Werk | Das Haus des Bietenden löst das vorige ab. | Den Betrag liest du unten.
Linie von der Matte | Ein Strich zeigt von der Matte zum Werk. | Läuft quer über die Karte.
#markt
reihenfarbe: Reihen: Wie erkennst du die vier Brennstoffe schneller?
*Farbblock am Anfang | Links beginnt jede Reihe mit ihrer Farbe. | Die Reihe wird etwas breiter.
Farbige Vorderkante | Die Stirnseite jeder Stufe trägt die Farbe. | Von oben kaum zu sehen.
Farbiger Boden | Unter den Stücken ist die Reihe getönt. | Schwächt den Kontrast der Stücke.
naechsterpreis: Nächster Preis: Wo liest du, was das nächste Stück kostet?
Schwarzes Feld | Der aktuelle Preis wird schwarz hinterlegt. | Die Zahl bleibt klein.
*Große Tafel vorn | Links steht der Preis groß und zählt mit. | Vier dunkle Tafeln.
Reiter aus Stahl | Ein kleiner Reiter steht auf dem aktuellen Preis. | Du musst ihn in der Reihe suchen.
mehrere: Mehrere Stücke: Wie nimmst du vier auf einmal?
Tippen | Jeder Tipp holt ein Stück. | Vier Tipps.
*Streichen | Einmal mit dem Finger über die Stücke fahren. | Musst du einmal gezeigt bekommen.
Plus und Minus am Werk | Du bleibst auf deiner Matte. | Zwei kleine Tasten mehr je Werk.
vollfuellen: Volle Ladung: Wie füllst du ein Werk ganz? > !„Meine Matte soll nicht mit wechselnden Schaltern verwässert werden.“
*Auf das Werk tippen | Es holt sich, was es braucht. | Du siehst vorher keinen Preis.
Vom Werk zum Markt ziehen | Eine Linie verbindet beide, dann kommt der Brennstoff. | Ein langer Weg für den Finger.
Kleine Taste „Voll“ | Sie sitzt fest über jedem Werk in der Farbe seines Stoffs. | Noch eine Taste auf der Matte.
rivalbedarf: Bedarf der Gegner: Wie siehst du, was sie kaufen werden?
*Steine an der Reihe | Rechts stehen alle, die diesen Stoff brauchen. | Sagt nicht, wie viel.
Striche unter den Stücken | Farbige Striche zeigen ihren ganzen Bedarf. | Es bleibt eine Schätzung.
Nur wer dran ist | Unter den Stücken leuchtet die Farbe des Spielers am Zug. | Später Ziehende siehst du nicht.
auffuellen: Nachschub: Wie füllt sich der Markt?
Von unten | Die Stücke steigen aus der Reihe. | Sehr ruhig.
*Von der Seite | Sie rollen herein und bleiben an ihrem Preis stehen. | Dauert am längsten.
Von oben | Sie fallen und sitzen. | Viele kleine Aufschläge.
wirdknapp: Knappheit: Wie warnt dich eine Reihe?
*Rote Kante | Die Vorderkante der Reihe glüht rot. | Rot ist auch ein Spieler.
Stahlschild | „Nur noch 2“ liegt auf den leeren Plätzen. | Text statt Bild.
Größere Stücke | Die letzten Stücke wachsen, ihr Boden wird rot. | Verändert die gewohnte Größe.
lagerplatz: Lager: Wie siehst du, wie viel noch in ein Werk passt?
*Kleine Mulden | Jede Mulde ist ein Platz und füllt sich mit Farbe. | Große Werke haben viele Mulden.
Striche | Eine flache Reihe wie eine Skala. | Weniger greifbar.
Zahl | „4/6“ steht am Werk. | Du musst lesen.
kaufsumme: Summe: Wo steht, was dein Einkauf kostet?
*Auf der Haupttaste | Statt „Kaufen“ steht dort der Betrag. | Das Wort fehlt dann.
Als Abzug bei deinem Geld | Ein roter Streifen mit Minus über deinem Geld. | Klein.
Kassenzettel am Markt | Eine schwarze Leiste zeigt Stücke und Summe. | Liegt weit weg von der Taste.
#karte
wegpreis: Leitungskosten: Wann siehst du sie auf der Karte?
Immer alle | An jeder Leitung steht ihr Preis. | Sehr viele Zahlen.
*Nur erreichbare | Preise erscheinen nur an deinem Netz und nur beim Bauen. | Weiter weg planst du ohne Preis.
Nur die berührte Stadt | Stadt und Leitung nennen ihren Preis, sobald du sie berührst. | Vergleichen dauert länger.
stadtname: Städtenamen: Wie stehen sie auf der Karte?
Graviert | Alle Namen liegen klein im Land. | Nur von Nahem zu lesen.
*Beim Berühren | Ein Schild erscheint nur an deiner Stadt. | Suchen nach Namen geht nicht.
An erreichbaren Städten | Beim Bauen tragen die nächsten Städte ein Schild. | Schilder verdecken etwas Land.
platzfrei: Freie Plätze: Woran siehst du, dass eine Stadt noch Platz hat?
Zwei Punkte | Dunkel ist besetzt, hell ist frei. | Sehr klein.
Leeres Fundament | Neben dem Haus liegt ein markierter Bauplatz. | Leere Städte zeigen nichts.
*Der Preis | Auf dem freien Platz steht, was er kostet. | Viele Zahlen auf der Karte.
hausbau: Hausbau: Wie kommt dein Haus in die Stadt?
Es wächst | Drei Stockwerke schieben sich aus dem Boden. | Ruhig, wenig Gewicht.
*Es wird herabgelassen | Es hängt an einem Seil und setzt auf. | Dauert eine Sekunde.
Stockwerk für Stockwerk | Drei Teile fallen nacheinander aufeinander. | Drei Aufschläge je Haus.
mehrstaedte: Mehrere Städte: Wie baust du drei in einem Zug?
Sofort | Jeder Tipp baut gleich. | Umplanen heißt zurücknehmen.
*Erst planen | Durchsichtige Häuser, die Taste nennt die Summe, dann baut alles auf einmal. | Ein Tipp mehr.
Planen mit Nummern | Wie „Erst planen“, dazu die Reihenfolge am Haus. | Mehr Zeichen auf der Karte.
rivalbaut: Gegner baut: Wie bekommst du es mit?
*Ringe an der Stadt | Zwei Ringe in seiner Farbe laufen auseinander. | Schnell vorbei.
Linie von seiner Matte | Die Matte leuchtet und zeigt auf die Stadt. | Läuft quer über die Karte.
Schild am Kartenrand | Ein farbiges Band nennt Spieler und Stadt. | Text statt Bild.
kartegross: Karte vergrößern: Was passiert?
*Der Blick fährt heran | Alles bleibt an seinem Platz. | Matten sind nicht mehr im Bild.
Die Karte wächst | Sie hebt sich und legt sich über die Matten. | Verdeckt Matten und Markt.
Die Seiten weichen | Matten und Markt fahren auseinander, die Karte füllt den Platz. | Viel Bewegung.
gesperrt: Gesperrte Regionen: Wie sehen sie aus?
*Flach und dunkel | Wie jetzt, tief unter dem Land. | Du siehst Städte, die nicht mitspielen.
Kaum noch da | Sie versinken fast ganz im Grund. | Die Form des Landes verschwindet.
Mit Stahl abgedeckt | Eine glatte Platte deckt sie zu. | Zieht den Blick an.
stadtvoll: Volle Stadt: Wie zeigt sie, dass Schluss ist?
*Stahlrahmen | Die Platte bekommt eine feste Kante. | Mehr Stahl auf der Karte.
Dunkle Platte | Der Boden unter den Häusern wird schwarz. | Von oben halb verdeckt.
Schild „voll“ | Ein kleines Wort vor der Stadt. | Auf jeder vollen Stadt.
#strom
verbrauch: Verbrennen: Was geschieht mit dem Brennstoff?
*Er sinkt ins Werk | Langsam nach unten, dann ist er weg. | Unspektakulär.
Er glüht auf | Jedes Stück leuchtet und verschwindet. | Etwas heller als der Rest.
Zurück in den Vorrat | Die Stücke fliegen zum Markt. | Sieht aus wie ein Verkauf.
lohn: Einkommen: Wie kommt das Geld zu dir?
*Münzen aus den Städten | Aus jeder Stadt mit Strom fliegt eine Münze. | Viele Münzen am Ende der Partie.
Die Zahl zählt hoch | Schnell und still auf deiner Matte. | Du siehst nicht, woher es kommt.
Eine Tafel | „8 Städte, €90“, dann läuft das Geld ein. | Verdeckt kurz die Karte.
werklaeuft: Werke in Betrieb: Woran siehst du, dass sie laufen?
Leichter Dampf | Helle Scheiben steigen auf. | Könnte verspielt wirken.
*Licht aus der Fuge | Der Spalt um das Werk glüht warm. | Bewegt sich kaum.
Ein drehendes Rad | Ein kleiner roter Rotor läuft auf dem Werk. | Zieht den Blick auf sich.
stromfolge: Alle Spieler: In welcher Folge gehen die Netze an?
*Alle zugleich | Ein großer Moment für die ganze Karte. | Einzelne Spieler gehen unter.
Der Reihe nach | Jeder Spieler hat seinen Augenblick. | Dauert fünfmal so lang.
Erst du | Dein Netz zuerst, dann alle anderen. | Entspricht nicht der Spielerfolge.
bilanz: Rundenende: Wie siehst du, was die Runde gebracht hat?
Tafel in der Mitte | Städte und Geld aller fünf untereinander. | Verdeckt die Karte.
*Auf den Matten | Auf jeder Matte steht kurz, was dazukam. | Du musst nach links schauen.
Fünf Säulen | So hoch wie das Einkommen, in Spielerfarbe. | Zeigt keine Städtezahl.
neuerunde: Neue Runde: Wie beginnt sie?
*Die Zahl dreht sich | Oben klappt die Rundenzahl um. | Klein.
Einmal Nacht | Das Licht geht kurz aus und wieder an. | Jede Runde dieselbe Pause.
Neue Reihenfolge | Die Matten ordnen sich neu. | Viel Bewegung links.
#ablauf
tafelart: Ankündigung: Wie kommt sie in die Mitte? > !„Phasenwechsel braucht ein mittiges Announcement-Feld.“
*Sie wächst | So wie jetzt im Spiel, eine Stahltafel mit Runde und Phase. | Verdeckt die Karte kurz.
Sie fährt aus der Leiste | Oben löst sich eine Platte und gleitet herunter. | Sitzt nicht genau in der Mitte.
Ein Band quer | Ein schwarzes Band läuft über das ganze Brett. | Verdeckt kurz auch Matten und Markt.
tafelende: Ankündigung: Wie geht sie wieder?
Von selbst | Nach zwei Sekunden ist sie weg. | Wer wegschaut, verpasst sie.
Mit einem Tipp | Sie bleibt, bis du sie berührst. | Vier Tipps je Runde.
*Sie fliegt an ihren Platz | Sie wird kleiner und landet oben beim Phasennamen. | Etwas längere Bewegung.
tafeltext: Ankündigung: Was steht darauf?
Runde und Phase | Wenig Text, sofort gelesen. | Neulinge wissen nicht, was zu tun ist.
Phase und Aufgabe | Ein Satz sagt, was du jetzt tust. | Nach drei Runden kennst du ihn.
*Phase und Reihenfolge | Fünf Häuser zeigen, wer wann dran ist. | Die Tafel wird höher.
steuerort: Steuerung: Wo liegen Zurück, Schneller, Rat, Regeln und Menü? > !„Sollten an einem gemeinsamen Ort zu finden sein.“
*Oben rechts | So wie jetzt im Spiel. | Weit weg von deiner Hand.
Unten links | Neben deiner Matte, nah am Daumen. | Rückt nah an deine Matte.
Unten rechts | Unter dem Markt in der freien Ecke. | Belegt den Platz des Länderschilds.
steuerbau: Steuerung: Wie sehen die Tasten aus?
Fünf helle Tasten | So wie jetzt, in einer dunklen Schiene. | Wirken wie einzelne Teile.
*Eine Stahlleiste | Die Zeichen sind graviert, feine Fugen trennen sie. | Weniger Tiefe.
Runde Tasten | Fünf glatte Knöpfe mit runden Enden. | Eine neue Form auf dem Brett.
dranzeichen: Du bist dran: Wie sagt es dir das Brett?
*Deine Matte hebt sich | Sie kommt dir ein Stück entgegen. | Aus der Ferne wenig zu sehen.
Licht läuft um deine Matte | Eine warme Linie schließt sich. | Leuchtet deinen ganzen Zug lang.
Tafel „Du bist dran“ | Sie steht kurz über deiner Matte. | Verdeckt den Süden der Karte.
wartezeit: Gegner sind dran: Was macht deine Matte?
Sie wird stumm | Die rote Taste verschwindet, dort steht „Warten“. | Du kannst nichts tun.
Sie sinkt ein | Deine Matte liegt flach im Brett. | Zahlen bleiben, Höhe geht verloren.
*Du planst schon | Du setzt durchsichtige Häuser, während andere bauen. | Der Plan kann platzen.
gegnertempo: Züge der Gegner: Wie schnell laufen sie?
Einzeln und ruhig | Etwa anderthalb Sekunden je Zug. | Viel Warten bei fünf Spielern.
*Zügig nacheinander | Vier Züge in zwei Sekunden, jeder noch erkennbar. | Einzelheiten gehen verloren.
Alle auf einmal | Alle Häuser erscheinen zugleich. | Du siehst keine Reihenfolge.
verlauf: Letzte Züge: Wo schaust du nach, was die Gegner getan haben?
Leiste über der Karte | Die letzten vier Züge stehen immer da. | Noch eine Leiste.
*An ihrer Matte | Ein Tipp öffnet, was dieser Spieler getan hat. | Für jeden Spieler ein Tipp.
Auf der Karte | Nummern an den neuen Städten. | Zeigt keine Käufe.
sieg: Sieg: Wie feiert das Brett?
*Das Netz erstrahlt | Es wird Abend, nur das Netz des Siegers leuchtet. | Der zweite Platz ist nicht zu sehen.
Ein großes Haus | In der Mitte wächst das Haus des Siegers. | Verdeckt das Land.
Fünf Podeste | Alle stehen nach Rang nebeneinander. | Wirkt wie eine Siegerehrung.
endstand: Endstand: Wie liest du die Plätze?
Die Matten ordnen sich | Von oben nach unten, mit einer Zahl davor. | Zahlen stehen verteilt.
Balken | So lang wie die Zahl der versorgten Städte. | Bei Gleichstand fehlt das Geld.
*Tafel | Strom, Städte und Geld in fünf Zeilen. | Am meisten Zahlen.
nochmal: Nach der Partie: Wie beginnt die nächste?
Alle Häuser kehren heim | Das Brett räumt sich selbst auf. | Du wartest kurz.
*Du wirst gefragt | „Gleiches Land“ oder „Neues Land“, dann räumt es auf. | Ein Tipp mehr.
Die Karte dreht sich um | Auf der Rückseite liegt das nächste Land. | Welches kommt, siehst du erst dann.
tischrunde: Spielerzahl: Wie wählst du, wer mitspielt?
*Matten anlegen | Jeder Tipp auf einen freien Platz holt eine Matte. | Freie Plätze musst du erkennen.
Häuser aufstellen | Fünf Plätze auf einer Tafel, jedes Haus ein Spieler. | Eine Tafel über der Karte.
Drehrad | Ein Zeiger steht auf 2 bis 6. | Du siehst nicht, wer mitspielt.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
