/* Round 2, from the answers of 27 December. One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 1. */
export const KAPITEL = [['karte', 'Karte'], ['stadt', 'Städte'], ['netz', 'Netz'], ['werk', 'Kraftwerke'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['ende', 'Ende']];
const T = `
#karte
ebene: Ebene: Wie hebt sich das Spielfeld ab? > Nur die bespielten Regionen erheben sich und bilden eine Ebene.
*Eine Tafel | Alle Regionen im Spiel stehen gleich hoch, ganz in ihrer Farbe. Der Rest sinkt ab. | Die Grenzen zwischen den Regionen sind nur feine Fugen.
Eingelegte Farbe | Ein Elfenbeinkörper, in den jede Region als Farbfläche eingelassen ist. | Der helle Rand kostet etwas Fläche.
Hohe Bühne | Das Spielfeld steht mehr als doppelt so hoch, der Rest verschwindet fast im Tisch. | Der lange Schatten zieht den Blick nach außen.
namen: Schrift: Wo stehen Stadtname und Leitungskosten? > Städtenamen und Verbindungskosten müssten mitgedacht werden.
*Steine auf der Strecke | Der Name steht unter der Platte, die Kosten liegen als Stein auf der Leitung. | Auf der Karte sind das viele Steine.
Stehende Schilder | Der Name steht auf weißem Grund, die Kosten stehen als Kilometerstein auf. | Die Steine können kleine Städte dahinter verdecken.
Erst beim Antippen | Die Karte bleibt ruhig. Tippst du eine Stadt an, leuchten ihre Kosten auf. | Für einen Vergleich musst du mehrmals tippen.
tisch: Tisch: Worauf liegt die Karte? > Hier müssen wir weitere kreative Vorschläge erarbeiten.
Zeichentisch | Eine Schneidematte mit Raster, das sich beim Start aufzeichnet, und ein Stahllineal. | Das Raster bringt eine zweite, grüne Fläche ins Bild.
Tiefes Wasser | Blaue Terrassen fallen rund um das Land ab, wie auf einer Seekarte. | Rund um Deutschland liegt eigentlich fast überall Land.
Leitstand | Ein Pult aus Graphit. Links stehen die Firmen mit ihrem Geld, rechts liegt der Brennstoff. | Die Karte wird etwas kleiner.
*Höhenlinien | Das Land wächst aus hellen Schichten, wie ein Architekturmodell aus Pappe. | Sehr leise, der Tisch selbst sagt nichts aus.
Drehteller | Eine runde Elfenbeinplatte mit Stahlrand und Teilstrichen. Zu Beginn dreht sie sich ein. | Der Kreis braucht viel Platz im Querformat.
#stadt
setzen: Einrasten: Wie rastet ein Gebäude ein? > Ohne viereckige Gebäude funktioniert das wunderbare Einrasten nicht mehr.
*Magnet | Der Rahmen leuchtet, das Fundament dreht sich ein, zittert und schlägt ein. Danach fallen die Etagen. | Am nächsten am heutigen Spiel.
Vier Riegel | Das Fundament senkt sich, vier Stahlriegel fahren zu. Danach fallen die Etagen. | Die Riegel bleiben sichtbar und brauchen Platz.
Führungsstifte | Vier Stifte fahren aus, das Fundament gleitet daran herab, die Stifte verschwinden. | Der ruhigste Weg, ohne harten Schlag.
Drehverschluss | Das Fundament setzt auf, dreht sich um neunzig Grad und sinkt ein. | Die Drehung sieht man auf der ganzen Karte kaum.
form: Form: Woran erkennst du die Firma, wenn alle Häuser quadratisch sind? > Alle Häuser brauchen denselben Grundriss.
*Zeichen auf dem Dach | Alle Häuser gleich, das Firmenzeichen liegt als heller Stein obenauf. | Die Silhouette ist bei allen gleich.
Quadratischer Sockel | Unten quadratisch zum Einrasten, darüber die Form der Firma. | Das Fundament wirkt etwas fremd unter dem Turm.
Eigener Umriss | Gleicher Grundriss, aber jede Firma staffelt ihre Etagen anders. | Die Umrisse musst du erst lernen.
zusammen: Gemeinsam: Was wird aus einer Stadt mit zwei oder drei Firmen? > Die Stadt soll zu einer eigenen Form zusammenwachsen.
Brücken | Beleuchtete Brücken verbinden die Türme. Bei drei Firmen schließt sich ein Ring. | Von oben sieht man die Brücken nur zum Teil.
*Ein Hof | Jede Firma baut einen Flügel. Erst zu dritt entsteht ein Hof mit leuchtendem Platz. | Das erste Haus wird breiter, wenn die zweite Firma kommt.
Ein Hochhaus | Alle bauen an denselben hellen Kern. Er wächst mit jeder Firma. | Die Häuser sind verschieden hoch, obwohl alle gleich viel zählen.
Gemeinsames Erdgeschoss | Die Türme stehen auf einer leuchtenden Halle, die alle verbindet. | Die Halle hebt die Häuser an und verdeckt mehr dahinter.
leben: Wachstum: Wie verändert sich eine Stadt im Lauf des Spiels? > Das soll zusammen mit mehreren Firmen überdacht werden.
*Umland wächst mit | Mit jeder neuen Firma entstehen kleine helle Häuser rundherum. | Auf der ganzen Karte sind sie sehr klein.
Etagen für Strom | Wer eine Stadt oft versorgt, baut höher. | Hohe Häuser könnten wie Vorteile wirken, die es nicht gibt.
Stadt auf Stufen | Mit Stufe 2 und 3 steht die Stadt auf einer neuen Terrasse. | Sagt etwas über das Spiel, aber wenig über die Stadt.
waehlen: Auswahl: Wie wählst du die Stadt, die du kaufst? > Die Auswahl der Stadt muss ebenfalls bedacht werden.
*Platte hebt sich | Du tippst, die Platte kommt dir entgegen, Modell und Masten erscheinen. Daneben steht der Preis. | Du siehst immer nur eine Stadt.
Modell in der Hand | Ein großes Modell fährt vor die Karte und dreht sich zu dir. | Es verdeckt einen Teil der Karte.
Leitung ziehen | Du ziehst vom eigenen Netz zur Stadt, der Preis läuft am Finger mit. | Bei langen Wegen ziehst du weit über das iPad.
Liste und Karte | Alle bezahlbaren Städte stehen nach Preis in einer Liste. Die Karte zeigt die Auswahl. | Der Blick wandert zwischen Liste und Karte.
angehen: Licht: Wie geht das Licht an? > Mutiger, aufregender, befriedigender.
Drei Schläge | Jede Etage springt mit einem Lichtstoß an, der über den Boden läuft. | Bei zwanzig Städten wird das viel.
*Der Strom kommt an | Ein Lichtstoß läuft durchs Kabel, dann füllen sich die Etagen bis zum Dach. | Dauert etwas länger als bisher.
Das Land leuchtet mit | Haus und Dach gehen an, die ganze Region wird warm. | Bei mehreren Firmen in einer Region ist unklar, wessen Licht es ist.
#netz
anschluss: Anschluss: Wie kommt das Kabel an der Stadt an? > Die Verbindung zur Stadt muss glaubhaft sein.
*Stahlbock | Ein kleines Portal am Rand des Podests hält die Kabel über Isolatoren. | Bei vielen Leitungen stehen mehrere Böcke am Podest.
Muffe | Das Kabel fällt zum Boden und steckt in einem Stahlblock am Podest. | Aus der Ferne sieht man den Block kaum.
Trafohaus | Ein kleines helles Haus nimmt die Leitung auf und gibt sie ans Podest weiter. | Braucht Platz neben jeder Stadt.
strecke: Mehrere Firmen: Wie teilen sich Firmen eine Strecke? > Es soll weiter die Strommasten geben.
Eine Mastreihe | Alle Kabel hängen übereinander am selben Mast. | Untere Kabel verschwinden leicht hinter dem Mast.
Eigene Masten | Jede Firma stellt ihre eigene schmale Reihe auf. | Auf kurzen Strecken wird es eng.
Breites Portal | Ein Stahltor trägt alle nebeneinander, jede Firma hat ihr Feld. | Das Tor steht in voller Breite, auch wenn erst eine Firma da ist.
*Der Mast wächst | Die erste Firma baut den Mast. Jede weitere setzt ein Stück obenauf. | Bei drei Firmen wird er recht hoch.
fluss: Stromfluss: Wie versetzt fließt der Strom? > Der Strom soll etwas versetzt durch das Netz fließen.
Stadt für Stadt | In allen Netzen gleichzeitig, jede Stadt kurz nach der vorigen. | Große Netze sind später fertig als kleine.
Firma für Firma | Ein Netz nach dem anderen, in Zugreihenfolge. | Dauert am längsten.
*Vom Ursprung nach außen | Eine Welle läuft von der ersten Stadt jeder Firma nach außen. | Der Ursprung ist vielen Spielern nicht bewusst.
wohin: Bauplätze: Wie erfährst du, welche Stadt was kostet? > Namen der Städte müssen auf einer Seitentafel stehen.
*Säulen und Tafel | Die Säulen zeigen den Preis, rechts steht die Liste. Beide heben dieselbe Stadt hervor. | Die Tafel nimmt der Karte Breite.
Nummern | Jede Säule trägt eine Nummer, die Tafel sagt, welche Stadt es ist. | Du musst zwischen Nummer und Name übersetzen.
Namen am Rand | Feine Linien führen von jeder Säule zu Name und Preis am Tischrand. | Bei sehr vielen Städten kreuzen sich Linien.
#werk
staedte: Leistung: Woran liest du ab, wie viele Städte ein Werk versorgt? > Die Menge an Städten muss einfach ablesbar sein.
*Eine Häuserzeile | Vorn auf dem Sockel steht für jede Stadt ein kleines Haus. Sie gehen mit an. | Sechs Häuser muss man kurz zählen.
Schild mit Zahl | Eine dunkle Tafel mit Häusern und großer Zahl. | Noch eine Zahl neben der Nummer des Werks.
Zahl auf dem Dach | Die Zahl steht als heller Körper auf der Halle. | Nummer und Leistung sind leicht zu verwechseln.
Leitungen nach vorn | Für jede Stadt verlässt ein Kabel das Werk. | Braucht vor dem Sockel zusätzlich Platz.
bank: Deine Werke: Was zeigt deine Bank über den Betrieb? > Mehr Betriebsdaten und Informationen.
*Instrumentenleiste | Unter jedem Werk: Vorrat, Kosten für einmal Laufen und Städte. | Kleine Anzeigen, bei fünf Werken wird es eng.
Schubladen | Jedes Werk hat ein Fach mit seinem Vorrat, vorn stehen Menge und Kosten. | Die Fächer brauchen Platz nach vorn.
Bank und Tabelle | Die Bank bleibt ruhig, daneben steht alles in einer Tabelle mit Summe. | Modell und Zahlen sind getrennt.
#auktion
reihen: Markt: Woran erkennst du, was jetzt und was später zu haben ist? > Hierarchie klarer, Ziehstapel sichtbar.
*Vorn und oben | Groß und hell vorn: jetzt. Kleiner auf dunkler Galerie: später. Der Stapel steht daneben. | Die Galerie macht das Möbel höher.
Schranke | Alle in einer Linie. Eine Schranke trennt jetzt von später, hinten steht der Stapel. | Acht Werke nebeneinander werden klein.
Vitrine | Die späteren Werke stehen in einem dunklen Schrank mit vier Fächern. | Der Schrank nimmt ihnen etwas Licht.
promo: Sonderkarten: Was passiert, wenn eine Sonderkarte gezogen wird? > Auch Promokarten müssen animiert werden.
Karte stellt sich auf | Eine rote Karte dreht sich um und richtet sich auf, darunter steht die Wirkung. | Bleibt eine Karte zwischen lauter Modellen.
*Karte wird Modell | Die Karte klappt auf und wird, was sie ist: hier ein Riesenrad. | Jede Sonderkarte braucht ihr eigenes Modell.
Du siehst die Wirkung | Die Karte tritt zurück, der Markt fährt vor, und die Kohle verschwindet vor deinen Augen. | Für Karten zum Ersteigern allein reicht das nicht.
bieten: Bieten: Woran siehst du Spielerreihenfolge, Bietreihenfolge und Gebote? > Beide Reihenfolgen müssen nachvollziehbar sein.
*Bieterkreis | Alle sitzen im Kreis, der gelbe Zeiger wandert zum Nächsten. Auf jedem Platz steht die Zugnummer. | Braucht mehr Fläche als eine Reihe.
Reihe mit Schritt | Alle stehen in Bietreihenfolge. Wer dran ist, tritt vor. | Dass es am Ende wieder vorn beginnt, muss man wissen.
Treppe der Gebote | Jedes Gebot bleibt als Stufe in der Farbe der Firma stehen. | Bei langen Auktionen wird die Treppe breit.
Zwei Ränge | Hinten die feste Spielerreihenfolge, vorn nur, wer noch mitbietet. | Jede Firma steht zweimal im Bild.
mitnehmen: Übergabe: Wie kommt das Kraftwerk auf deinen Tisch? > Wie sieht die Animation des Übertragens aus?
*Die Tische wechseln | Nach dem Stempel weicht der Markt zurück, deine Bank kommt, das Werk gleitet hinüber. | Der Markt ist kurz nur noch halb zu sehen.
Es fährt auf Schienen | Das Stück Tisch mit dem Werk löst sich und dockt an deine Bank an. | Der längste Weg.
Die Bühne dreht sich | Vorn der Markt, hinten deine Bank. Eine halbe Drehung, das Werk bleibt vorn. | Kurz sieht man beide Seiten nur schräg.
#stoff
preise: Preise: Wie trennen sich die Preise auf der Konsole? > Die Abgrenzung des Preises ist nicht präzise genug.
*Ein Fach pro Preis | Jeder Preis ist ein eigenes Fach. Das nächste Fach ist gelb umrandet. | Die Fächer stehen sehr regelmäßig, fast wie ein Setzkasten.
Stege | Metallstege laufen durch Kohle, Öl und Müll, oben steht der Preis groß. | Uran braucht trotzdem eine eigene Leiste.
Reiter | Zwischen den Gruppen stehen Reiter wie in einer Kartei. | Viele kleine Schilder hintereinander.
kaufen: Kaufen: Was siehst du beim Kaufen mit Plus und beim Ziehen? > Kaufen mit dem Plus am Kraftwerk und per Ziehen.
Preis am Stück | Der Preis fliegt mit jeder Einheit mit, die Summe steht rechts. | Bei schnellen Käufen flackern die Schilder.
*Eine Rechnung | Jede Einheit wird eine Zeile, mit Summe und Restgeld. Erst Kaufen macht es fest. | Die Rechnung nimmt der Konsole Breite.
Echtes Geld | Für jede Einheit wandern Münzen von dir zum Markt. | Du musst das Restgeld lesen, statt es zu sehen.
auffuellen: Nachschub: Wie füllt sich der Markt, ohne verspielt zu sein? > Von oben war zu verspielt.
*Ruhig absenken | Eine Sorte nach der anderen senkt sich als Ganzes ab, ohne zu hüpfen. | Du siehst nicht jede Einheit einzeln kommen.
Blende | Ein heller Schieber fährt über die Fächer, dahinter liegt neue Ware. | Der eigentliche Moment ist verdeckt.
Aus dem Boden | Die Ware hebt sich in ihren Fächern nach oben. | Man fragt sich, wo sie herkommt.
minen: Uranminen: Wie sehen die Minen in Australien aus? > Uranminen in Australien müssen dargestellt sein.
Tagebau | Eine Grube in Terrassen, das Uran steigt heraus und geht zum Uranmarkt. | Die Grube ist breiter als ein Kraftwerk.
*Förderturm | Das Rad dreht sich und hebt das Uran aus dem Schacht. | Höher als die meisten Kraftwerke.
Werk mit Förderband | Das Kraftwerk bleibt, ein Band führt vom Sockel zum Uranmarkt. | Eine Mine sieht dann aus wie ein normales Atomkraftwerk.
#ende
finale: Finale: Wie endet das Spiel? > Die Karte leuchtet, noch zu verfeinern.
Firma für Firma | Vom letzten zum ersten Platz geht ein Netz nach dem anderen an. | Der Sieger steht erst ganz am Ende fest.
*Nur eins bleibt an | Alles leuchtet, dann gehen die Netze nacheinander aus. Das des Siegers bleibt, die Kamera fährt hin. | Die anderen Plätze brauchen danach noch eine Tabelle.
Der Morgen danach | Alle Netze leuchten, dann geht die Sonne über dem fertigen Land auf. | Mehr Stimmung als Sieg.`;
export const F = [], O = {}; { let g = '', q = null, n = 0; for (const l of T.trim().split('\n')) { if (l[0] === '#') { g = l.slice(1); continue; } const m = l.match(/^([a-z]+): ([^:|]+): ([^|>]+) > (.+)$/); if (m) { q = { id: m[1], g, t: m[2], q: m[3], deins: m[4] }; F.push(q); O[q.id] = {}; n = 0; continue; } const [t, i, d] = l.replace(/^\*/, '').split(' | '); O[q.id]['ABCDE'[n++]] = { t, i, d, r: l[0] === '*' }; } }
export const rec = (q) => Object.keys(O[q]).find((o) => O[q][o].r), PASST = ['passt', 'fast', 'nicht ganz'];
