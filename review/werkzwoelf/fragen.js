/* The questions of round 12. First what you called cheap and horrible: the board and the setup; then the phases on their stage; then what is still open. * is the recommendation. */
export const KAPITEL = [['brett', 'Brett'], ['phasen', 'Phasen'], ['aufbau', 'Aufbau'], ['auktion', 'Auktion'], ['markt', 'Markt'], ['karte', 'Karte'], ['rahmen', 'Ablauf']];
const T = `
#brett
brettstoff: Das Spielbrett: Woraus ist es? > !„Board looks cheap and boring.“
*Dunkler Schiefer | Grauschwarzer Stein mit einer Messinglinie am Rand. Die hellen Teile stehen klar davor. | Der größte Schritt weg vom heutigen Bild.
Terrazzo | Heller Stein mit Splittern in den Farben der Regionen. | Der Grund ist lebhaft, die Teile heben sich weniger ab.
Nussholz | Dielen aus dunklem Holz, wie ein Möbelstück. | Wohnlicher, weniger Bauhaus.
teilstoff: Auktion, Markt und Matten: Wie sind sie gefasst?
Reines Elfenbein | So wie jetzt im Spiel. | Alle Teile sehen gleich aus.
*Mit Stahlrahmen | Jedes Teil sitzt in einer schmalen Fassung aus Metall. | Mehr Kanten im Bild.
Auf Farbsockeln | Auktion blau, Markt ocker, Karte grün. | Diese Farben gehören dann nicht mehr nur den Spielern.
meerstoff: Rund um das Land: Was liegt dort?
Dunkles Emaille | Tiefes, glänzendes Blaugrün. Das Land leuchtet davor. | Die kräftigste Fläche auf dem Brett.
*Tiefenstufen | Rund um die Küste fällt der Grund in flachen Stufen ab, wie auf einer Seekarte. | Etwas mehr Linien neben dem Land.
Stahlraster | Ein feines Gitter aus Metall, wie auf einem Plan. | Technisch und kühl.
landstoff: Das Land: Wie kräftig ist es?
*Farbige Keramik | Jede Region in einer satten, matten Farbe. | Farbige Häuser brauchen einen hellen Sockel.
Zwei Schichten | Eine dunkle Platte unten, eine helle darüber. Die Küste bekommt Tiefe. | Die Regionen bleiben blass.
Dunkles Land | Graues Land, helle Städte, farbige Netze. | Regionen erkennst du nur an den Grenzen.
kante: Rand des Bretts: Wie endet es?
Schlichte Platte | So wie jetzt im Spiel. | Wirkt wie ein Stück Pappe.
Messingleiste | Eine schmale Schiene läuft rundum. | Glänzt je nach Licht.
*Ein Kasten | Ein erhöhter Rahmen fasst alles ein, das Brett liegt darin. | Braucht rundum etwas Platz.
stadtplatz: Leere Städte: Wie sehen sie aus?
Weiße Kachel | So wie jetzt im Spiel. | Viele gleiche weiße Quadrate.
*Fassung aus Messing | Ein runder Ring, in den das Haus gesetzt wird. | Der Preis steht im Ring.
Dunkle Mulde | Ein Loch im Land, das auf ein Haus wartet. | Wirkt schnell wie gesperrt.
licht: Licht: Woher kommt es?
Von oben | So wie jetzt, gleichmäßig und klar. | Wenig Stimmung.
*Tiefe Morgensonne | Warmes Licht von der Seite, lange Schatten. | Schatten reichen auf Nachbarteile.
Lampe über dem Tisch | In der Mitte hell, außen dunkel. | Matten am Rand sind dunkler.
tisch: Unter dem Brett: Worauf liegt es?
Heller Beton | So wie jetzt im Spiel. | Brett und Tisch haben fast denselben Ton.
*Dunkler Filz | Ein tiefes Grüngrau. Das Brett steht klar davor. | Das Bild wird insgesamt dunkler.
Zeichentisch | Helles Papier mit blauen Linien. | Mehr Muster neben dem Brett.
flaechen: Freie Flächen: Was steht auf dem Brett zwischen den Teilen?
Nichts | Das Brett bleibt leer. | So wie jetzt.
Farbfelder | Große ruhige Flächen in Rot, Blau und Gelb unter den Teilen. | Bauhaus sehr direkt.
*Eine Leitung | Eine gravierte Linie verbindet Auktion, Markt, Karte und Matte in der Reihenfolge der Runde. | Eine Linie, die man einmal erklären muss.
#phasen
buehnengroesse: Die Phase in der Mitte: Wie groß wird sie? > !„Die Phasen müssen viel prominenter in Szene gesetzt werden.“
Wie jetzt | Seit heute im Spiel: Auktion und Markt rücken in die Mitte. | Die Seiten behalten ihre Größe.
*Sie füllt die Mitte | Die Seiten werden schmaler, die Leiste mit dem Geld rückt nach rechts. | Die Zahlen der Gegner werden kleiner.
Der Blick fährt hin | Die Phase füllt das Bild. | Die Seiten sind angeschnitten.
umgebung: Alles andere: Was macht es so lange?
Es bleibt, wie es ist | So wie jetzt im Spiel. | Die Mitte hebt sich nur durch ihre Größe ab.
*Es tritt ins Dunkle | Das Licht liegt auf der Phase, außen wird es dämmrig. | Seiten sind etwas schwerer zu lesen.
Es sinkt ein | Matten und Leiste fahren ein Stück ins Brett. | Von oben ein kleiner Unterschied.
kartenweg: Auktion läuft: Wo ist die Karte?
Unter dem Brett | So wie jetzt: Sie sinkt und macht der Auktion Platz. | Du siehst sie nicht.
*Klein auf dem freien Platz | Rechts, wo die Auktion stand, liegt sie als kleines Modell. | Nur zur Orientierung, nicht zum Tippen.
Unter der Auktion | Die Auktion schwebt darüber, die Karte schaut heraus. | Unruhig.
auktionsblick: Beim Bieten: Welche Übersicht wird eingeblendet? > !„Dabei Übersichten einblenden, damit man nicht immer rauszoomen muss für Kontext.“
Keine | Die Leiste mit Geld und Brennstoff reicht. | Der freie Platz rechts bleibt leer.
*Werke aller Spieler | Eine Tafel mit allen Kraftwerken, Zeile für Zeile. | Noch eine Tafel.
Wer noch mitkann | Balken zeigen, wie weit jeder bieten könnte. | Verrät nichts über die Werke.
marktblick: Beim Kaufen: Welche Übersicht wird eingeblendet?
Keine | Preise und deine Matte reichen. | Der freie Platz rechts bleibt leer.
*Was die anderen brauchen | Je Spieler die fehlenden Stücke für eine Runde. | Eine Schätzung, keine Regel.
Was nachkommt | Wie viele Stücke am Ende der Runde aufgefüllt werden. | Steht schon klein am Markt.
baublick: Beim Bauen: Welche Übersicht wird eingeblendet?
Keine | Die Karte steht allein. | Du zählst selbst.
*Städte und Strom | Ein Streifen über der Karte: so viele Städte hast du, so viele können deine Werke versorgen. | Verdeckt etwas vom Norden.
Der Stand aller | Balken mit den Städten jedes Spielers. | Doppelt sich mit der Zählleiste oben.
wechsel: Nächste Phase: Wie kommt sie auf die Bühne?
Sie gleitet hinein | So wie jetzt, von ihrem Platz rechts in die Mitte. | Ruhig.
*Sie steigt aus dem Brett | Die Karte sinkt, die Auktion kommt an derselben Stelle hoch. | Der Weg von rechts fehlt.
Drehbühne | Der Boden dreht sich, auf der Rückseite steht die Auktion. | Die größte Bewegung, jede Phase.
strombuehne: Strom: Was steht in der Mitte?
Die Karte | So wie jetzt: Es wird Abend, Städte leuchten auf. | Deine Kraftwerke bleiben klein.
*Erst Werke, dann Karte | Deine Kraftwerke stehen groß vorn und laufen an, dann leuchtet dein Netz. | Dauert zwei Sekunden länger.
Dein Netz ganz nah | Der Blick fährt zu deinen Städten. | Die Gegner siehst du dann nicht.
#aufbau
aufbauform: Spielaufbau: Wie ist er gebaut? > !„Game setup looks horrible.“
*Alles auf einem Tisch | Land in der Mitte, Mitspieler davor, eine rote Taste. Alles ist aus Spielteilen. | Viel auf einmal.
Schritt für Schritt | Erst das Land, dann die Spieler, dann die Rivalen. | Drei Seiten statt einer.
Am Spielbrett | Du setzt dich an das echte Brett und stellst dort alles ein. | Weniger Platz für die Länderwahl.
landwahl: Land wählen: Wie blätterst du durch 19 Länder?
*Regal | Alle Umrisse stehen nebeneinander, wie Formen in einem Setzkasten. | Kleine Umrisse.
Drehscheibe | Fünf Länder im Halbkreis, das vordere ist groß. | Du siehst nie alle.
Stapel | Tafeln wie Schallplatten, du kippst sie nach vorn. | Langsam bei 19 Ländern.
spielerzahl: Mitspieler: Wie bestimmst du, wie viele?
*Häuser hinstellen | Sechs Plätze am Tisch, ein Tipp stellt ein Haus darauf. | Braucht mehr Platz als Zahlen.
Schieber | Ein Reiter fährt von 2 bis 6. | Eine Bewegung statt eines Tipps.
Zahlen | Fünf Tasten: 2, 3, 4, 5, 6. | So wie jetzt, nur als echte Tasten.
farbwahl: Deine Farbe: Wie nimmst du sie?
Farbtasten | Sechs kleine Felder. | So wie jetzt im Spiel.
*Dein Haus | Du nimmst eines von sechs Häusern, deine Matte färbt sich mit. | Größer als Farbtasten.
Drehen | Ein großes Haus dreht sich und wechselt dabei die Farbe. | Bis zu fünf Tipps.
gegnerstaerke: Rivalen: Wie stellst du ihre Stärke ein?
*Stockwerke | Ein Stock ist leicht, vier Stöcke sind Experte. | Ohne Wort nicht sofort klar, deshalb steht es darunter.
Drehregler | Ein Zeiger aus Stahl mit vier Stufen. | Technisch.
Jeder für sich | Du stellst jeden Rivalen einzeln ein. | Neu im Spiel, mehr zu entscheiden.
regionenwahl: Regionen: Wie wählst du sie?
*Sie heben sich | Ein Tipp hebt eine Region an, eine andere sinkt. | So wie jetzt, aber ohne schwarze Schilder.
Teile herausnehmen | Was nicht mitspielt, liegt neben der Karte. | Braucht Platz am Rand.
Drei Vorschläge | Drei kleine Karten, du nimmst eine. | Weniger Freiheit.
extras: Promo-Karten: Wo findest du sie?
Alle sichtbar | Neun Tasten untereinander, so wie jetzt. | Füllt die halbe Seite.
*Ein Kartenfächer | Ein Stapel liegt am Rand, ein Tipp fächert ihn auf. | Ein Tipp mehr.
Kleine Modelle | Freizeitpark, Lagerhalle und Umspannwerk stehen als Figuren da. | Nicht jede Karte hat ein Gebäude.
startmoment: Spiel starten: Was geschieht?
Schnitt | Das Brett steht da. | So wie jetzt.
*Das Land zieht ein | Dein gewähltes Land senkt sich in das Brett, die Teile kommen dazu. | Zwei Sekunden.
Ein Hebel | Du legst ihn um, dann geht das Licht an. | Eine Bewegung statt eines Tipps.
#auktion
gebotwahl: Höchstgebot: Womit stellst du es ein? > !Du wolltest das Höchstgebot. Der Schieber aus dem Film fehlt im Spiel noch.
Minus und Plus | So wie jetzt, gedrückt halten geht schneller. | Dauert bei hohen Beträgen.
Schieber | Ein Reiter fährt über die Preise bis zu deinem Geld. | Ein Euro mehr braucht eine ruhige Hand.
*Drei Tasten | +1, +5 und Alles. | Zurück geht es nur über die Zahl.
fuerdich: Das Brett bietet für dich: Was siehst du davon?
Jeden Schritt | Der Block auf dem Werk wechselt zwischen euren Farben. | Wie viel dir bleibt, siehst du nicht.
Nur das Ergebnis | Kurze Stille, dann steht fest, wer es hat. | Keine Spannung.
*Schritte und Grenze | Dazu füllt sich ein Balken bis zu deinem Höchstgebot. | Ein Teil mehr in der Auktion.
bietfolge: Bieterfolge: Woran siehst du, wer als Nächster bietet? > !„Fast. Wo wird hier die Bieterreihenfolge angezeigt?“
Licht wandert | Der Platz des Bietenden leuchtet, von links nach rechts. | Die Folge musst du kennen.
*Nummern | Über jedem Haus steht sein Platz in der Reihe, dazu das Licht. | Fünf kleine Zahlen mehr.
Ein Pfeil | Ein Zeiger aus Stahl läuft an der Leiste mit. | Zeigt nur einen Schritt.
gegnernah: Gegner antippen: Wie siehst du seine Kraftwerke? > !„Kann man auf die Gegner klicken, um mehr über die Kraftwerke zu erfahren?“
Seine Matte kommt groß | So wie jetzt im Spiel. | Verdeckt die halbe Karte.
Drei große Werke | Nur die Kraftwerke, dafür doppelt so groß. | Geld und Städte fehlen.
*Neben deinen | Oben seine Werke, unten deine. | Zwei Reihen auf einmal.
spannung: Langes Bieten: Wie steigt die Spannung?
Gleichmäßig | Nur die Zahl steigt. | Jedes Gebot fühlt sich gleich an.
*Das Werk steigt mit | Mit jedem Gebot hebt es sich ein Stück. | Verdeckt am Ende die Reihe dahinter.
Es wird dunkler | Rundum tritt alles zurück, das Werk leuchtet. | Ähnelt dem Abend beim Strom.
zuteuer: Zu teuer: Wie zeigen sich Werke, die du nicht bezahlen kannst?
Wie alle anderen | Ein Tipp sagt dir, dass es nicht reicht. | Du merkst es erst danach.
*Sie liegen tiefer | Kleiner und abgesenkt, was du kaufen kannst, steht vorn. | Verändert jede Runde das Bild.
Schild mit der Lücke | Ein Schild sagt, wie viele Euro dir fehlen. | Mehr Zahlen.
#markt
wippe: Plus und Minus: Wie sitzen sie in deiner Matte? > !„Plus minus sollte nicht schweben, sondern klug auf die Matte integriert werden.“
Wippe | So wie jetzt: eine Taste, links weniger, rechts mehr. | Nimmt den Mulden etwas Platz.
Schieber | Ein Stahlreiter unter den Mulden, nach rechts wird es mehr. | Kleiner Weg für den Finger.
*Zwei bündige Knöpfe | Gleich unter den Mulden, eben mit der Matte. | Die Knöpfe sind kleiner.
preisblock: Nächster Preis: Wie groß ist der Farbblock? > !„Kleiner.“
Block | So wie jetzt im Spiel. | Noch immer kräftig.
*Schmaler Block | Halb so breit, die Zahl steht quer darin. | Die Zahl ist kleiner.
Nur Zahl und Farbstrich | Der Preis steht auf dem hellen Stein. | Die Farbe tritt zurück.
reichtnoch: Beim Kaufen: Woran siehst du, ob das Geld noch zum Bauen reicht?
Selbst rechnen | Dein Geld steht auf der Matte. | Leicht vergessen.
*Häuser neben dem Geld | So viele Häuser, wie du dir danach leisten kannst. | Es ist eine Schätzung.
Im Textfeld | „Danach reicht es noch für zwei Städte.“ | Du musst lesen.
vorratsreihe: Mulden: Wie trennst du den Bedarf vom Vorrat?
Dunkel und hell | So wie jetzt: vorn eine Runde, hinten der Vorrat. | Sieht man erst beim zweiten Blick.
*Stahllinie | Eine Linie trennt die beiden Reihen. | Noch eine Linie.
Nur der Bedarf | Du siehst nur die Mulden für eine Runde, der Vorrat erscheint beim Kaufen. | Wie viel noch passt, ist erst dann zu sehen.
gegnerkauf: Ein Gegner kauft: Wie wandert der Brennstoff?
*Er fliegt | So wie jetzt, Stück für Stück zur Matte. | Quer über die Karte.
Er leuchtet und wechselt | Erst farbig markiert, dann liegt er auf der Matte. | Der Weg fehlt.
Ein Tablett fährt | Alle Stücke zusammen, unten an der Karte vorbei. | Dauert länger.
#karte
bauflug: Du baust: Was macht der Blick? > !„Die Kamera fährt nicht aufs Brett.“
Er fährt hin und zurück | Seit heute im Spiel: zur Stadt, das Haus setzt auf, zurück. | Zwei Sekunden je Stadt.
Er bleibt beim Ganzen | Nur ein Lichtrahmen zeigt die Stelle. | Ruhiger, weniger Nähe.
*Ganz nah, dann zurück | Doppelt so nah, das Haus füllt das Bild. | Die Nachbarstädte siehst du kurz nicht.
wegzahl: Leitungskosten: Wie stehen sie an der Leitung?
*Schwarzes Schild | So wie jetzt im Spiel. | Viele kleine Schilder.
Nur an der Stadt | Dort steht schon die Summe. | Was die Leitung kostet, siehst du nicht.
Dicke der Linie | Je dicker, desto teurer. | Ungenau.
planhaus: Geplante Stadt: Wie sieht dein Haus aus, bevor du „Fertig“ drückst?
Es steht schon | So wie jetzt im Spiel. | Geplant und gebaut sehen gleich aus.
Durchsichtig | Ein Haus aus Glas, bis du bestätigst. | Auf hellem Grund blass.
*Es schwebt | Mit „Fertig“ setzen alle Häuser auf. | Etwas Unruhe beim Planen.
netzstaerke: Leitungen: Wie kräftig ist die Farbe eines Netzes?
Feine Masten | So wie jetzt im Spiel. | Von Weitem kaum zu sehen.
Farbiges Band | Eine flache breite Linie statt der Masten. | Weniger Modell, mehr Plan.
*Masten auf Farbstreifen | Unter den Masten liegt ein schmaler Streifen. | Etwas mehr Farbe auf dem Land.
rivalnetze: Du baust: Was machen die Netze der Gegner?
*Nichts | Alle Häuser bleiben gleich. | Dein Netz suchst du selbst.
Sie werden klein | Deine Häuser stehen groß davor. | Volle Städte erkennst du schlechter.
Nur Nachbarn bleiben | Groß bleibt, wer dir im Weg steht. | Das Bild ändert sich mit jeder Stadt.
regionrand: Regionen: Wie trennst du sie?
Feine Linie | So wie jetzt im Spiel. | Nah an den Leitungen.
*Offene Fuge | Zwischen den Regionen liegt ein schmaler Spalt, wie bei einem Puzzle. | Leitungen laufen darüber.
Stahlkante | Eine Metalllinie läuft an jeder Grenze. | Glänzt neben den Leitungen.
#rahmen
gegnerstrom: Strom bei den Gegnern: Was geschieht mit ihrem Brennstoff? > !Deiner sinkt schon in die Mulden, ihrer verschwindet noch einfach.
Er ist weg | So wie jetzt im Spiel. | Du merkst es kaum.
*Er sinkt wie deiner | Ein Spieler nach dem anderen. | Dauert je Spieler eine Sekunde.
Alle zugleich | Ein Moment für alle vier Matten. | Einzelne Gegner gehen unter.
neueordnung: Neue Reihenfolge: Wie wird sie angesagt? > !„Needs a bigger announcement and then neue Reihenfolge.“
Rundenzahl, dann die Matten | So wie jetzt im Spiel. | Zwei Orte nacheinander.
*Auf dem Band | Nach der Zahl ordnen sich die Häuser in der Mitte neu. | Das Band steht länger.
Nur die Matten | Jede bekommt groß ihre neue Nummer. | Am linken Rand, nicht in der Mitte.
bilanzinhalt: Rundenende: Was steht auf der Tafel?
Städte und Lohn | So wie jetzt im Spiel. | Sagt nicht, wer vorne liegt.
*Dazu das Geld | Was jeder jetzt besitzt. | Eine Spalte mehr.
Rangliste | Wer jetzt gewinnen würde, steht oben. | Verrät viel.
siegerweg: Sieg: Wie kommen die Podeste? > !„Fast. Maybe map flips before reveal.“
*Die Karte dreht sich um | So wie jetzt: Auf der Rückseite stehen die Podeste. | Das Netz ist dann weg.
Erst das Netz, dann drehen | Das Netz des Siegers leuchtet, dann dreht sich die Karte. | Der Sieger steht früher fest.
Aus der Karte | Die Podeste wachsen zwischen den Städten. | Etwas unruhig.
satzfeld: Textfeld: Woraus ist die Tafel unten links, die dir sagt, was du tun kannst?
*Elfenbein | Dunkle Schrift auf hellem Stein, wie alle anderen Teile. | Fällt weniger auf als Schwarz.
Schwarz | So wie jetzt im Spiel. | Der dunkelste Fleck auf dem Brett.
Stahl | Eine matte Metallplatte. | Etwas weniger Kontrast zur Schrift.
menueort: Menü: Wo öffnet es sich?
In der Mitte | So wie jetzt im Spiel. | Verdeckt die Karte.
*Über den Tasten | Dort, wo dein Finger gerade war. | Verdeckt den Markt.
Auf deiner Matte | Statt der Kraftwerke stehen dort vier Tasten. | Deine Matte ist so lange weg.
introkurz: Intro: Was siehst du beim zweiten Start? > !„Zum Intro habe ich nichts beantworten müssen?“
Wieder alles | Der rote Würfel rollt, Deutschland wächst. | Sieben Sekunden, jedes Mal.
*Kurzfassung | Die drei Türen steigen auf. | Der Würfel fehlt.
Gleich die Türen | Alles steht schon da. | Kein Auftritt.
tuerfolge: Tür gewählt: Wie kommst du zum Brett?
Die Türen sinken | Sie verschwinden im Tisch, das Brett steigt auf. | Ein harter Wechsel.
*Sie gleiten auseinander | Dahinter liegt schon das Brett. | Die Bedeutung der Tür geht verloren.
Die Tür klappt auf | Wie ein Deckel über dem Spielbrett. | Die größte Bewegung.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
