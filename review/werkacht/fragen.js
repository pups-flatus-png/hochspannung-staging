/* Round 8, from the round 7 answers of 29 December (DEC-271 to DEC-278). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 7; a question without it closes a gap. */
export const KAPITEL = [['brett', 'Brett'], ['start', 'Promos'], ['karte', 'Karte'], ['auktion', 'Auktion'], ['strom', 'Strom'], ['zurueck', 'Zurück'], ['lauf', 'Dazwischen']];
const T = `
#brett
brettgross: Größe: Wie wird das ganze Spielbrett größer? > Das ganze Spielbrett kann größer werden.
*Bis an den Bildschirmrand | Die Leiste mit den Phasen liegt jetzt auf dem Brett, der Streifen darüber fällt weg. | Fast kein Tisch mehr ringsum.
Größer als der Schirm | Das Brett gleitet zu dem Teil, der gerade dran ist. | Du siehst nie alles auf einmal.
Vier einzelne Platten | Karte, Matten, Auktion und Konsole liegen mit Fugen nebeneinander. | Wirkt weniger wie ein Stück.
luft: Luft: Wie bekommen die Spielermatten mehr Platz? > Matten nicht so gedrängt, mehr Platz, auch zum Rand.
*Überall die gleiche Fuge | Gleicher Abstand zwischen den Matten, zur Karte und zum Rand. | Die Matten werden etwas niedriger.
Jede in ihrem Fach | Vertiefungen mit Stahlkanten halten die Matten auseinander. | Mehr Linien am linken Rand.
Platz für den, der dran ist | Seine Matte wird größer, die anderen rücken zusammen. | Die Reihe bewegt sich bei jedem Zug.
atmen: Wachsen: Wie wächst der Teil, der gerade dran ist?
*Langsam und in Ruhe | Er wird größer, die Karte rückt ein Stück zur Seite. | Die Karte ist so lange kleiner.
Er hebt sich | Die Platte steigt, eine warme Fuge leuchtet darunter. | Er wird kaum größer.
Nur die Kamera | Dein Blick geht näher heran, das Brett bleibt liegen. | Der Rest rutscht aus dem Bild.
klappinfo: Klappe: Was steht auf der Klappe einer Spielermatte? > Gute Idee, die Darstellung auf der Klappe sollte hochwertiger und informativer sein.
*Drei Instrumente | Städte, Strom und Lohn als Anzeigen aus Stahl. | Weniger genaue Zahlen.
Rechnung der nächsten Runde | Lohn, Brennstoff und was übrig bleibt, Zeile für Zeile. | Mehr zu lesen.
Vergleich mit allen | Balken zeigen, wer bei Geld, Städten und Strom vorn liegt. | Sagt weniger über den einen Mitspieler.
klappmat: Klappe, Material: Woraus ist die Klappe?
*Elfenbein im Stahlrahmen | Passt zum Brett, der Rahmen gibt ihr eine klare Kante. | Hebt sich wenig ab.
Schwarzes Emaille | Weiße Zahlen, sehr gut zu lesen. | Dunkle Fläche auf dem hellen Brett.
Gebürsteter Stahl | Wirkt wie ein Messgerät. | Zahlen haben weniger Kontrast.
klappweg: Klappe öffnen: Wie öffnest du die Klappe?
*Hochziehen | Du fasst die Kante an und ziehst sie auf. | Braucht eine kleine Bewegung.
Umdrehen | Du tippst, die ganze Matte dreht sich um. | Die Vorderseite ist so lange weg.
Von selbst | Sie öffnet sich kurz, wenn die Zahlen für die Phase wichtig sind. | Du bestimmst den Moment nicht.
alleauf: Alle Matten offen: Wo liegen die Matten, wenn alle offen sind? > Könnte auch die Option „alle ausklappen“ geben, als kleiner Button.
In der Reihe | Sie bleiben links und klappen dort auf, etwas kleiner. | Bei sechs Spielern sehr klein.
*In der Mitte | Sie legen sich groß über die Karte. | Die Karte ist kurz verdeckt.
Links und rechts | Die Auktion weicht, jede Matte ist groß. | Viel Bewegung für einen Blick.
alleknopf: Alle öffnen: Wo sitzt die kleine Taste für alle Matten?
*Unter den Matten | Am Fuß der Reihe, nah am linken Daumen. | Braucht dort eine Zeile Platz.
Oben in der Leiste | Neben den Phasen, immer am gleichen Ort. | Weiter weg von den Matten.
Zwei Finger | Du spreizt die Reihe auf, ganz ohne Taste. | Muss man wissen.
amzug: Am Zug: Woran siehst du im ganzen Brett, wer am Zug ist?
*Die Matte hebt sich | Sie steigt und bekommt eine warme Fuge. | Nur am linken Rand zu sehen.
Haus auf der Leiste | Oben bei der Phase steht das Haus der Firma. | Kleiner.
Stahlzeiger | Er fährt an den Matten entlang und hält bei der Firma. | Ein Teil mehr am Brett.
#start
kartenname: Kartennamen: Wie sehen die Namen der Sonderkarten aus? > Die Namen wirken bisher blass, finde eine schönere und hochwertige Darstellungsform.
*Typenschild aus Stahl | Name graviert auf Metall, wie an einer Maschine. | Wenig Farbe.
Plakat | Große Schrift auf der Farbe ihrer Art. | Lauter als der Rest des Brettes.
Dunkle Keramik | Elfenbeinschrift auf einer schwarzen Leiste. | Alle Karten sehen ähnlich aus.
kartenneun: Alle neun Karten: Wie wählst du unter allen Sonderkarten aus? > Stelle sicher, dass alle Sonderkarten berücksichtigt sind.
*Setzkasten | Neun Fächer auf einen Blick. Ein Tipp nimmt die Karte ins Spiel. | Jedes Modell ist klein.
Drei Schubladen | Bauten, Verträge und Ereignisse, eine Lade nach der anderen. | Du siehst nur ein Drittel.
Drehteller | Eine Karte steht groß vor dir, du drehst weiter. | Vergleichen dauert länger.
kartekurz: Wirkung: Wie erfährst du, was eine Sonderkarte tut?
*Sie macht es einmal vor | Das Modell zeigt die Wirkung in drei Sekunden. | Für manche Regel fehlt ein Wort.
Sie dreht sich um | Auf dem Rücken steht die Regel in zwei Sätzen. | Text statt Bild.
Zeichen und Zahl | Nur das Nötigste, zum Beispiel ein Haus und eine 2. | Beim ersten Mal rätselhaft.
fluxbau: Flux-Generator: Wie sieht der Flux-Generator aus?
Vier Scheiben | Eine für jeden Brennstoff, übereinander wie ein Isolator. | Erinnert wenig an ein Kraftwerk.
*Turbine mit vier Zuläufen | Kohle, Öl, Müll und Uran laufen von außen hinein. | Braucht viel Grundfläche.
Schwebender Kern | Eine Kugel hängt zwischen zwei Polen. | Das kühnste Bild, das am wenigsten nach Bauhaus aussieht.
ereignis: Ereignis: Wie trifft ein Ereignis wie „Rohstoffmangel“ den Markt?
*Die Karte holt sich die Stücke | Sie fliegt über den Markt und nimmt sie mit. | Dauert am längsten.
Sie versinken | Klappen öffnen sich, die Stücke fallen ins Brett. | Die Karte wirkt unbeteiligt.
Sie glühen und erlöschen | Kurzes Licht, dann sind die Plätze leer. | Weniger körperlich.
spionblick: Industriespionage: Wie schaust du heimlich in den Stapel?
*Die oberste Karte kippt | Nur zu dir, nur einen Spalt. | An einem Gerät sehen alle zu.
Lupe | Du schiebst eine Lupe über den Stapel. | Ein Werkzeug nur für eine Karte.
Karte kommt zu dir | Sie legt sich verdeckt auf deine Matte. | Der Stapel ist kurz unvollständig.
kartenlegen: Mischen: Wie kommen die Sonderkarten ins Spiel?
Stapel öffnet sich | Die Karte wird mitten hinein gesteckt. | Man ahnt, wo sie liegt.
*Oben drauf und mischen | Der Stapel mischt sich sichtbar einmal durch. | Etwas länger.
Neben dem Stapel | Sie stehen offen da, mit der Runde, in der sie kommen. | Keine Überraschung.
#karte
ziellicht: Ziel im Visier: Wie zeigt Licht, dass dein Haus eine Stadt erfasst hat? > Wo ist das Target-Lock-Licht?
*Rahmen zieht sich zu | Ein Lichtrahmen schließt sich um den Bauplatz. | Erinnert an eine Kamera.
Licht aus der Fuge | Der Spalt um den Bauplatz leuchtet auf. | Ruhiger, leichter zu übersehen.
Licht läuft die Leitung entlang | Es kommt am Ziel an und umrundet den Platz. | Braucht einen Moment länger.
zielzu: Einrasten: Was macht das Licht, wenn das Haus einrastet?
*Es schnappt an den Fuß | Der Rahmen schließt sich genau um das Haus und bleibt kurz stehen. | Sehr kurzer Moment.
Es steigt nach oben | Stockwerk für Stockwerk geht das Licht an. | Dauert bei jedem Haus.
Es wird deine Farbe | Aus warmem Licht wird Grün, Rot oder Blau. | Farbiges Licht ist neu im Spiel.
zielweg: Ziel wechseln: Was passiert, wenn du zu einer anderen Stadt ziehst?
Aus und wieder an | Das Licht geht hier aus und dort an. | Kann beim Suchen flackern.
*Der Rahmen gleitet mit | Er bleibt an deinem Finger und springt von Platz zu Platz. | Immer etwas in Bewegung.
Alle möglichen glimmen | Jede Stadt, die du bezahlen kannst, leuchtet leise. | Viel Licht auf einmal.
stufenhoch: Städte mit mehreren: Wie wachsen die Stufen, wenn mehrere Firmen in einer Stadt sind? > Sollte eine umgekehrte Höhenentwicklung haben.
*Drei Scheiben | Wer zuerst kam, steht niedrig. Jeder Spätere steht höher. | Der Erste verschwindet leicht.
Um eine Ecke | Der Gründer steht vorn und niedrig, die anderen dahinter. | Drei Größen auf engem Raum.
Treppe ohne Fuge | Ein einziger Sockel aus einem Guss. | Firmen sind weniger getrennt.
stufenallein: Allein in der Stadt: Wie steht das erste Haus, solange niemand sonst da ist?
*Voll in der Mitte | Kommt jemand dazu, rückt das Haus auf seine Stufe. | Häuser bewegen sich später noch.
Gleich auf seiner Stufe | Die freien Stufen zeigen schon, was sie kosten. | Städte wirken halb leer.
Auf dem ganzen Sockel | Das Haus ist breit und gibt später Platz ab. | Es ändert seine Form.
rennplatz: Städtezähler: Wo über der Karte liegt der Städtezähler? > Er soll oben über der Karte bleiben, aber mit mehr Abstand zur Karte.
*Eigenes Stück mit Luft | Er liegt frei zwischen Leiste und Karte. | Kostet oben etwas Höhe.
Brücke | Er steht auf zwei Füßen und wirft Schatten. | Kann Schrift dahinter streifen.
In die Leiste eingelassen | Phasen und Zähler sind ein Teil. | Mehr Inhalt an einer Stelle.
rennbau: Zähler, Bau: Wie wird der Städtezähler hochwertig? > Der City Tracker braucht ein hochwertiges Gefühl.
*Stahl in Elfenbein | Eine geschliffene Schiene mit gravierten Kerben. | Sehr zurückhaltend.
Schwarzes Emaille | Deine Spur füllt sich mit deiner Farbe. | Dunkler Streifen über der Karte.
Treppe | Fünfzehn Stufen, wer führt, steht höher. | Braucht mehr Platz.
rennstein: Spielstein: Welcher Stein fährt für dich?
Kleine Häuser | Dieselben wie auf der Karte. | Sehr klein, viele Details.
*Form deiner Firma | Kreis, Kreuz, Raute, aus farbiger Keramik. | Kein Bezug zum Haus.
Stahlnadeln | Schlanker Stift mit farbigem Kopf. | Farbe ist nur ein Punkt.
rennzug: Vorrücken: Wie rückt dein Stein weiter, wenn du baust?
*Er gleitet und rastet ein | Du siehst jede Kerbe. | Schlicht.
Er hebt ab | Eine halbe Drehung, dann sitzt er. | Bei fünf Städten viel Bewegung.
Licht schiebt ihn | Ein Lichtpunkt kommt aus der neuen Stadt und stößt ihn an. | Dauert länger.
rennziel: Kurz vor Schluss: Wie merkst du am Zähler, dass das Spiel bald endet?
*Die letzten Kerben glühen | Ab drei Städten vor Schluss. | Sagt nicht genau, wie viele fehlen.
Zahl | Es steht da, wie viele Städte noch fehlen. | Noch eine Zahl im Bild.
Tor | Am Ende der Schiene steht ein Tor, durch das der Stein muss. | Ragt nach oben.
rennstufe: Stufe zwei: Wie zeigt der Zähler den Beginn von Stufe 2?
*Gelbe Marke | Sie steht von Anfang an bei der siebten Stadt. | Immer sichtbar, auch wenn es unwichtig ist.
Zwei Höhen | Ab der siebten Stadt läuft die Schiene höher. | Beide Teile sind schwerer zu vergleichen.
Erst im Moment | Licht läuft durch die Schiene, sobald es passiert. | Keine Vorwarnung.
#auktion
marktbild: Überblick: Wie siehst du Stapel, kommende und aktuelle Werke auf einmal? > Winkel zu flach, man braucht die Übersicht über aktuellen und zukünftigen Markt.
*Steil von oben | Vorn die aktuellen, dahinter die kommenden, hinten der Stapel. | Du siehst die Werke mehr von oben.
Von links nach rechts | Stapel, kommend, aktuell: Neue Werke wandern immer in dieselbe Richtung. | Je zwei Reihen, Werke etwas kleiner.
Drei Stufen | Was weiter hinten steht, steht höher. | Hohe Bühne neben der Karte.
einsortiert: Neues Werk: Wie findet ein neues Werk seinen Platz in der Reihe?
*Dreht sich im Flug | Die Karte wird zum Werk und landet in der Lücke. | Die Lücke verrät den Platz schon.
Sucht seinen Platz | Es fährt an der Reihe entlang, bis die Zahl passt. | Dauert am längsten.
Wächst aus der Karte | Die Karte legt sich hin, das Werk steigt heraus. | Weniger Schwung.
morgen: Kommende Werke: Wie unterscheiden sich kommende Werke von aktuellen?
*Kleiner und dahinter | Gleiche Modelle, eine Reihe weiter hinten. | Der Unterschied ist fein.
Auf dunkler Keramik | Was aufrückt, tritt aus dem Dunkel ins Helle. | Schwarzer Block im Bild.
Noch als Karte | Zahl, Brennstoff, Städte. Erst beim Aufrücken entsteht das Werk. | Weniger Modelle zu sehen.
promoplatz: Platz für Sonderkarten: Wo wird eine Sonderkarte versteigert, ohne die Karte zu verdecken? > Finde einen besseren Platz neben dem Kartenstapel und dem Auktionsbereich.
*Neben dem Stapel | Auf einem Sockel, der nur dafür da ist. | Der Platz ist sonst leer.
Statt der hinteren Reihe | Die kommenden Werke versinken so lange. | Du siehst sie beim Bieten nicht.
Schublade | Sie kommt zwischen Auktion und Markt heraus. | Der Markt rutscht nach unten.
promokommt: Aufdecken: Wie kommt eine Sonderkarte aus dem Stapel?
*Sie dreht sich und klappt auf | Aus der Karte entfaltet sich das Modell. | Kurz zwei Bewegungen.
Aufzug | Der Stapel hebt seinen Deckel, das Modell fährt hoch. | Der Stapel wird zur Maschine.
Lade | Sie schiebt das fertige Modell unter dem Stapel hervor. | Kein Moment des Umdrehens.
wertbild: Was ein Werk bringt: Wie zeigt ein Werk, was es dir bringt? > Braucht Verfeinerung.
*Kosten und Bringt | Links der Brennstoff in Euro, rechts die Städte. | Vier dunkle Felder.
Rang | Ein Ring und eine Zahl: Wer versorgt eine Stadt am günstigsten? | Sagt nicht, warum.
Heute und nachher | So viele Städte versorgst du heute, so viele mit diesem Werk. | Immer nur ein Werk auf einmal.
wertwann: Wann: Wann siehst du, was ein Werk bringt?
*Wenn du es anhebst | Das Feld kommt unter dem Werk hervor. | Ein Tipp pro Werk.
Immer | Kleine Zahlen an der Kante unter jedem Werk. | Mehr Zahlen im Bild.
Beim Halten einer Taste | Alle vier vergleichen, solange du drückst. | Noch eine Taste.
anschlag: Letzter Euro: Was passiert, wenn du mehr bietest, als du hast? > Die Zahl schlägt an.
*Roter Anschlag | Ein Riegel kommt heraus, die Zahl stößt dagegen. | Kleiner Moment, leicht zu übersehen.
Die Taste sperrt | Plus bleibt unten, ein Satz sagt warum. | Ein Satz mehr.
Dein Geld als Balken | Er füllt sich und stößt am Ende an. | Braucht Platz unter den Tasten.
runderaus: Rundenende: Wie kommt das größte Werk unter den Stapel?
*Der Stapel hebt sich | Die Karte schiebt sich darunter. | Der große Stapel bewegt sich jede Runde.
Es versinkt | Ein Aufzug bringt es im Brett nach unten. | Den Weg dazwischen siehst du nicht.
Kurz und trocken | Es klappt flach und schnellt unter den Stapel. | Weniger feierlich.
#strom
anaus: An und aus: Wie schaltest du ein Kraftwerk an? > Es sollte umgekehrt sein.
*Sockel hoch heißt an | Das Werk steigt, warmes Licht in der Fuge. Aus liegt es flach. | Verdeckt etwas von der Karte.
Hebel | Vor jedem Werk ein Hebel aus Stahl. Oben ist an. | Kleineres Ziel für den Finger.
Nach vorn | Was läuft, steht vorn auf der Lichtschiene. | Vorn und hinten sind schwerer zu unterscheiden.
alletaste: Zwei kleine Tasten: Wo liegen „Alle an“ und „Beste“? > Auch ein Button für alle Kraftwerke anschalten, und das beste Setup sollte einen kleinen Button haben.
*Neben der Haupttaste | Übereinander, zwischen Werken und Strom. | Bei vier Werken wird es eng.
Unter den Werken | Eine schmale Leiste am vorderen Rand. | Das Brett bekommt eine Nase.
Ein Schieber | Oben alle, unten die beste Wahl. | Zwei Tasten sind schneller zu verstehen.
bestzeigt: Beste Wahl: Was passiert, wenn du „Beste“ drückst?
*Es schaltet sofort | Die Werke gehen an, ein Satz sagt, was du sparst. | Kein Blick vorher.
Erst ein Vorschlag | Ein warmer Rand zeigt die Wahl, der zweite Druck schaltet. | Ein Druck mehr.
Schon eingestellt | Die Phase beginnt mit der besten Wahl. | Nimmt dir das Denken ab.
lohntafel: Lohn: Wie siehst du, was eine Stadt mehr bringt?
Treppe aller Löhne | Deine Stufe leuchtet, die nächste sagt den Unterschied. | Viele Zahlen.
*Heute und nachher | Zwei Felder, zwei Beträge. | Weiter voraus siehst du nicht.
Auf dem Städtezähler | An jeder Kerbe steht der Lohn. | Zählt Städte und Geld in einem.
hybrid: Kohle oder Öl: Wie wählst du bei einem Werk, das beides verbrennt?
*Halb schwarz, halb blau | Jeder Platz nimmt beides, auch gemischt. | Zweifarbige Plätze sind neu.
Schalter | Du stellst einmal auf Kohle oder Öl. | Mischen geht nur mit Umstellen.
Das Günstigere | Das Spiel nimmt, was heute weniger kostet. | Du musst für das andere eingreifen.
zweimarkt: Korea: Wie liegen die zwei Märkte von Korea auf dem Brett?
*Norden links, Süden rechts | Die Karte in der Mitte. Was du nicht wählst, wird blass. | Links ist kein Platz für Matten.
Ein Markt zum Umdrehen | Vorn Norden, hinten Süden. | Du siehst nie beide Preise.
Ein Markt mit Naht | Beide Seiten nebeneinander, gleiche Reihen. | Ein sehr breites Feld.
#zurueck
rueckort: Platz: Wo liegt die Taste zum Zurücknehmen? > Finde einen entsprechenden Platz für die Taste.
*Neben der Haupttaste | Da, wo der Daumen schon ist. | Nah an der wichtigsten Taste.
Unter dem Markt | Groß und allein auf der freien Fläche. | Weiter weg von deiner Matte.
Oben in der Leiste | Neben den Regeln, immer am gleichen Ort. | Klein und weit oben.
rueckform: Form: Wie sieht die Taste zum Zurücknehmen aus?
*Taste mit Pfeil | Wie die anderen Tasten, nur kleiner. | Schlicht.
Schieber aus Stahl | Du ziehst ihn nach links, er läuft von selbst zurück. | Braucht mehr als einen Tipp.
Drehrad | Ein Klick zurück ist ein Schritt zurück. | Ungewohnt auf einem Bildschirm.
rueckfilm: Rückwärts: Was siehst du, wenn ein Haus zurückgenommen wird?
*Der Film läuft rückwärts | Haus hoch, Leitung ein, Geld zurück, nur schneller. | Dauert eine Sekunde.
Es verblasst | Ohne Bewegung, sofort erledigt. | Du siehst weniger, was sich ändert.
Es fliegt zu dir zurück | Das Haus landet auf deiner Matte, dann zählt das Geld. | Längster Weg.
rueckweit: Wie weit: Wie weit kannst du zurückgehen? > Es sollte immer möglich sein, einen Zug zurückzunehmen.
*Schritt für Schritt | Ein Druck, ein Schritt. Kleine Punkte zeigen, wie viele noch gehen. | Viele Schritte, viele Drucke.
Zeitleiste | Du schiebst zu jeder Stelle deines Zuges, auch wieder vor. | Braucht mehr Platz.
Kurz und lang | Kurz ist ein Schritt, Halten der ganze Zug. | Das Halten muss man wissen.
rueckrival: Nach einem Mitspieler: Was passiert, wenn schon jemand nach dir gezogen hat?
*Beide Züge gehen zurück | Erst der andere, dann deiner. | Unter Menschen vielleicht unfair.
Du gibst deinen Zug frei | Erst wenn du „Weiter“ drückst, spielt der Nächste. | Ein Druck mehr pro Zug.
Die anderen stimmen zu | Ihre Matten leuchten, wenn sie einverstanden sind. | Alle müssen kurz reagieren.
#lauf
satzort: Der eine Satz: Wo steht der Satz, der sagt, was gerade passiert?
*Immer unten links | Du weißt, wo du hinschauen musst. | Weit weg vom Geschehen.
An deiner Konsole | Auf einem dunklen Streifen über deinen Werken. | Noch ein Teil an der Konsole.
Dort, wo es passiert | An der Matte, am Werk, an der Taste. | Springt durchs Bild.
menue: Menü: Wo findest du Pause, Regeln und Einstellungen?
*Oben rechts in der Leiste | Eine kleine Taste neben den Regeln. | Unauffällig.
Das G ist die Taste | Das Zeichen in der Ecke öffnet das Menü. | Muss man einmal entdecken.
Schublade | Du ziehst sie rechts aus dem Brett. | Verdeckt unten rechts das Brett.
grosswerk: Werk aus der Nähe: Wie schaust du dir ein Kraftwerk genau an?
*Es kommt zu dir | Du hältst es, es schwebt groß vor dir. | Verdeckt so lange die Karte.
Du beugst dich hin | Die Kamera geht tief und nah heran. | Der Rest ist nicht zu sehen.
Ein Blatt daneben | Modell und Zahlen auf einer großen Karte. | Weniger spektakulär.
ruhe: Ruhe: Was macht das Brett, wenn lange niemand spielt?
*Es wird Abend | Das Brett dunkelt ab, die Städte leuchten weiter. | Muss beim Antippen schnell zurück.
Der Blick wandert | Langsam über die Netze. | Braucht mehr Akku.
Nur das G | Alles steht still, das Zeichen zeichnet sich nach. | Sehr leise.
erstspiel: Erstes Spiel: Wie lernst du das Spiel beim ersten Mal?
*Ein Finger zeigt es | Ein echtes Spiel. In der ersten Runde siehst du jeden ersten Griff. | Lenkt dich eine Runde lang.
Das Brett füllt sich | Es steht nur da, was du gerade brauchst. | Der Überblick kommt spät.
Übungsland | Sechs Städte, zwei Firmen, dann das echte Spiel. | Kostet ein paar Minuten vorab.
zweispieler: Zu zweit: Was passiert mit dem freien Platz, wenn ihr nur zu zweit spielt?
Große Matte links | Du siehst jedes Werk des anderen so groß wie deines. | Viel Raum für einen Gegner.
*Die Karte wächst | Die Matte bleibt klein, die Karte nimmt den Platz. | Links wird es schmaler.
Gegenüber | Der andere sitzt oben, du unten, dazwischen die Karte. | Die Leiste mit den Phasen braucht einen anderen Ort.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
