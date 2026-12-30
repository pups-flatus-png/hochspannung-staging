/* The questions of round 15. The first chapter shows what a design sample could give the game, always against the board of today; the others are what is still open. * is the recommendation. Answer A is the game as it is today. */
export const KAPITEL = [['vorlage', 'Vorlage'], ['brett', 'Brett'], ['karte', 'Karte'], ['markt', 'Auktion'], ['ende', 'Runde'], ['rivalen', 'Rivalen'], ['laender', 'Länder'], ['ordnung', 'Bedienung']];
const T = `
#vorlage
vstein: Stein des Landes: Wie fühlt sich seine Oberfläche an?
Glatt und hell | So wie jetzt im Spiel. | Im hellen Licht siehst du kaum Körnung.
*Warmer Sandstein | Feines Korn, kleine Poren, wärmerer Ton, wie in deiner Vorlage. | Das Brett wird insgesamt etwas dunkler.
Muschelkalk | Heller Stein mit Einschlüssen, wie ein polierter Boden. | Die Flecken können mit Städten konkurrieren.
vfuge: Freie Leitungen: Wie tief liegen sie?
Aufgemalt | So wie jetzt: eine feine graue Linie. | Sie hat keine Tiefe.
*In einer Nut | Eine schmale Rille mit heller Kante. | Etwas kräftiger als heute.
Nut mit zwei Stäben | Zwei dünne Metallstäbe darin. | Viele Linien.
vlack: Die Häuser: Woraus sind sie?
Glatter Lack | So wie jetzt im Spiel. | Wirkt aus der Nähe wie Kunststoff.
*Matte Keramik | Durchgefärbt, seidig, mit weichem Licht an den Kanten. | Die Farben sind eine Spur ruhiger.
Gefärbter Rohstein | Offenporig und ganz ohne Glanz. | Die Spielerfarben verlieren Kraft.
vlicht: Das Licht auf dem Brett: Woher kommt es?
Heller Morgen | So wie jetzt im Spiel. | Helle Flächen sind fast weiß.
*Tiefe, warme Sonne | Längere Schatten, jede Kante zeichnet sich ab. | Hinter hohen Teilen wird es dunkler.
Großes Fenster | Weiches Licht von der Seite, kaum harte Schatten. | Weniger Tiefe.
vhaus: Dein Haus kommt an: Was macht das Licht?
Es setzt auf | So wie jetzt, ohne Licht. | Der Moment ist schnell vorbei.
*Lot, Ecken, Ringe | Ein Lichtfeld zeigt den Platz, ein Lot die Mitte, beim Aufsetzen laufen Ringe aus. | Eine halbe Sekunde länger.
Nur ein warmer Rand | Unter dem Haus wird der Stein kurz golden. | Leiser, leichter zu übersehen.
vstrom: Deine neue Leitung: Wie kommt der Strom an?
Sie liegt sofort da | So wie jetzt in deiner Farbe. | Du siehst nicht, woher sie kommt.
*Licht läuft hindurch | Ein goldener Kern wandert von deinem Netz zum neuen Haus. | Bei vielen Städten dauert es länger.
Sie glüht kurz auf | Die ganze Leitung wird warm und kühlt ab. | Ohne Richtung.
vwerk: Ein ersteigertes Kraftwerk landet bei dir: Wie?
Es setzt sich | So wie jetzt auf deine Matte. | Sieht aus wie jede andere Bewegung.
*Wie dein Haus | Dieselben Ecken und dasselbe Lot wie beim Bauen. | Ein Licht mehr auf der Matte.
Es sinkt ein | Der Platz öffnet sich, das Werk rastet in der Mulde ein. | Etwas mehr Technik.
vmulde: Brennstoff fällt in seine Mulde: Woran spürst du den Kontakt?
Nur am Fall | So wie jetzt im Spiel. | Still, wenn mehrere fallen.
*Ein goldener Rand | Die Mulde leuchtet genau beim Aufkommen auf. | Kurz und klein.
Eine Welle | Vom Stück läuft ein Ring über die Matte. | Bei sechs Stücken unruhig.
vmatte: Matten und Tafeln: Aus welchem Material?
Elfenbein | So wie jetzt, glatt und hell. | Karte und Matten wären verschieden, wenn das Land Sandstein wird.
*Derselbe Stein wie das Land | Alles ist aus einem Block. | Zahlen stehen auf Körnung.
Ein dunkler Rahmen | Jede Matte liegt in Stein gefasst, das Land leuchtet. | Der farbige Rand der Spieler verschwindet.
vfels: Regionen, die nicht mitspielen: Was steht dort?
Flacher Stein | So wie jetzt, grau und leer. | Viel ungenutzte Fläche.
*Stufenberge | Einfache geschichtete Blöcke, wie ein Architekturmodell. | Sie dürfen keine Stadt verdecken.
Schräge Felsen | Kantige, gekippte Körper wie in der Vorlage. | Wirkt schneller wie eine Landschaft als wie Bauhaus.
vtiefe: Karte und Brett: Wie viel Tiefe hat der Einsatz?
Flach eingelassen | So wie jetzt im Spiel. | Die Karte liegt fast bündig.
*Tief versenkt | Die Karte liegt eine Stufe tiefer, der Rahmen wirft Schatten. | Am unteren Rand liegt etwas Schatten auf dem Land.
Als Block erhöht | Das Land steht über dem Brett. | Verdeckt oben ein wenig den Städtezähler.
vtaste: Deine große Taste: Wie fühlt sie sich an?
Messing | So wie jetzt im Spiel. | Eine große glatte Fläche.
*Stein mit Lichtfuge | Eine Steintaste, um die eine goldene Fuge leuchtet, wenn du dran bist. | Weniger Messing.
Messing in Steinfassung | Die Taste sitzt kleiner in einem Steinrahmen. | Die Fläche zum Drücken bleibt, sieht aber kleiner aus.
vmenge: Wie viel von der Vorlage soll ins Spiel?
Nichts | Das Brett bleibt, wie es ist. | Die Karte bleibt sehr hell.
Nur die Karte | Sandstein, Nuten und matte Häuser, alles andere bleibt. | Zwei Steinsorten auf einem Brett.
*Das ganze Brett | Stein, Nuten, Keramik und warmes Licht überall. | Größter Umbau, auf dem iPad zuerst zu testen.
#brett
restplatz: Rechts unter den Tafeln ist Platz frei: Was kommt dorthin?
Nichts | So wie jetzt, leerer Schiefer. | Ungenutzt.
*Dein Vorhaben | Das Ziel, für das du sparst, bleibt dort stehen. | Leer, solange du kein Ziel hast.
Die letzten Züge | Wer hat gerade was getan, in drei Zeilen. | Mehr zu lesen.
schmalland: Schmale Länder wie Italien: Wie groß siehst du sie beim Bauen?
Immer gleich | So wie jetzt, das Brett bleibt in jedem Land gleich. | Die Städte sind klein.
*Der Blick geht näher heran | Beim Bauen rückt die Karte näher, danach wieder zurück. | Die Matten sind so lange nicht zu sehen.
Nur dein Ausschnitt | Du tippst dein Netz an, es füllt das Bild. | Du siehst nicht mehr das ganze Land.
rivalgross: Zahlen auf den Matten der Rivalen: Welche liest du groß?
Alle gleich klein | So wie jetzt im Spiel. | Auf dem iPad mini wird es eng.
*Geld und Städte groß | Das Wichtigste liest du aus der Ferne, der Rest bleibt klein. | Die Werke rücken etwas zusammen.
Werke groß | Du siehst zuerst, womit sie arbeiten. | Geld suchst du länger.
geldleiste: Das Geld der Rivalen steht links und noch einmal rechts: Brauchst du beides?
Beides | So wie jetzt im Spiel. | Dieselbe Zahl an zwei Orten.
*Rechts nur der Bedarf | Dort steht, welchen Brennstoff jeder braucht. | Geld nur noch links.
Rechts gar nichts | Rechts wird es ruhiger, mit mehr Luft. | Wer was braucht, siehst du nur links.
abendlicht: Du spielst abends: Passt sich das Brett an?
Immer Morgen | So wie jetzt im Spiel. | Im dunklen Zimmer sehr hell.
*Nach der Uhr | Ab dem Abend wird das Licht wärmer und ruhiger. | Farben wirken abends etwas anders.
Ein Schalter im Menü | Du entscheidest selbst. | Eine Einstellung mehr.
#karte
engpass: Ein Rivale kann dir den Weg zubauen: Warnt dich die Karte?
Nein | So wie jetzt im Spiel. | Du merkst es erst, wenn es passiert ist.
*Die Stadt wird markiert | Ein goldener Ring zeigt die eine Stadt, auf die es ankommt. | Verrät dir einen guten Zug.
Nur wenn du „Rat“ drückst | Der Rat nennt den Engpass und den Grund. | Du musst daran denken.
reichweite: Wie viele Städte kannst du diese Runde bezahlen? Siehst du es vorher?
Einzeln | So wie jetzt: Bezahlbare Städte leuchten. | Wie viele zusammen gehen, rechnest du selbst.
*Als Zahl auf dem Pult | „Geld für 3 Städte“ steht neben deinem Geld. | Gilt nur für den günstigsten Weg.
Als Fläche | Alles, was heute möglich ist, liegt in einem hellen Feld. | Mehr Farbe auf der Karte.
stadtinfo: Finger auf einer Stadt liegen lassen: Was erfährst du?
Allgemeine Hilfe | So wie jetzt: eine Erklärung zur Karte. | Nichts über diese eine Stadt.
*Preis heute und später | Was sie jetzt kostet und was in Stufe 2 und 3. | Ein Schild über der Karte.
Ihre Nachbarn | Alle Leitungen dieser Stadt mit ihren Kosten. | Viele Zahlen auf einmal.
planweg: Zwei Städte geplant, eine soll wieder weg: Wie?
Antippen | So wie jetzt: Du tippst sie noch einmal an. | Das musst du wissen.
*Mit einem Minus daran | Jede geplante Stadt trägt eine kleine Taste. | Mehr Tasten auf der Karte.
Vom Brett ziehen | Du schiebst das Haus einfach weg. | Leicht aus Versehen.
regionname: Namen der Regionen: Stehen sie im Spiel auf der Karte?
Nein | So wie jetzt: nur beim Aufbau. | Regeln wie „nur im Süden“ sind schwer zu finden.
In den Stein graviert | Leise Schrift im Land, immer da. | Kann unter Häusern liegen.
*Nur wenn sie zählen | Sie erscheinen, wenn eine Landesregel eine Region nennt. | Sonst fehlen sie.
#markt
raus: Du bist aus der Auktion ausgestiegen: Was machst du, bis sie endet?
Zuschauen | So wie jetzt: Du siehst jedes Gebot. | Kann dauern.
Zeitraffer | Die restlichen Gebote laufen dreimal so schnell. | Du siehst weniger genau, wer wie weit geht.
*Schon Brennstoff planen | Der Markt kommt neben die Auktion, du legst deine Wünsche hin. | Zwei Dinge auf einmal.
startgebot: Dein erstes Gebot: Womit fängt die Zahl an?
Mit dem Mindestpreis | So wie jetzt im Spiel. | Du tippst oft viele Male auf Plus.
*Mindestpreis und Marke | Eine Marke zeigt, was das Werk ungefähr wert ist. | Nimmt dir etwas Schätzen ab.
Mit deinem letzten Limit | Die Zahl merkt sich, wie weit du zuletzt gegangen bist. | Passt nicht zu jedem Werk.
wunsch: Wer will welches Kraftwerk? Siehst du es vor der Auktion?
Nein | So wie jetzt im Spiel. | Du erfährst es erst beim Bieten.
Kleine Häuser am Werk | Wer Interesse hat, stellt sein Haus davor. | Verrät den Rivalen auch deinen Plan.
*Nur eine Andeutung | Bei umkämpften Werken steht „begehrt“. | Du weißt nicht, wer es will.
kaufvorschlag: Brennstoff kaufen: Womit beginnt der Einkauf?
Mit nichts | So wie jetzt: Du legst jedes Stück selbst. | Meistens kaufst du genau eine Ladung.
*Mit einer Ladung | Für jedes Werk liegt schon eine Ladung bereit, du änderst sie nur. | Wer nicht hinsieht, kauft zu viel.
Mit deinem letzten Einkauf | Dasselbe wie in der Runde davor. | Passt nicht nach einem neuen Werk.
horten: Ein Rivale kauft fast das ganze Uran: Wie sagt es dir das Brett?
Gar nicht | So wie jetzt: Die Reihe ist einfach leerer. | Leicht zu übersehen.
*Ein Satz | „Gelb hat fünf Stück Uran, es bleiben zwei.“ | Einer mehr zu lesen.
Die Reihe wird rot | Der Rand der Reihe wechselt die Farbe. | Rot hat schon viele Aufgaben.
werkname: Kraftwerke haben nur Nummern: Bekommen sie Namen?
Nur Nummern | So wie jetzt im Spiel. | Man redet über „die 26“.
Mit Namen | Jedes Werk heißt wie ein Ort des Landes. | 42 Namen je Land.
*Mit ihrer Art | Wer das Werk antippt, liest „Windpark“ oder „Kohlekraftwerk“. | Nur auf Tipp zu sehen.
#ende
nachlicht: Der Strom ist verteilt: Bleiben die Städte hell?
Nein | So wie jetzt: Alle Lichter gehen aus. | Der schöne Moment endet hart.
*Sie glimmen weiter | Versorgte Städte behalten ein leises Licht bis zur nächsten Runde. | Am Tag nur schwach zu sehen.
Nur deine | So erkennst du dein Netz sofort. | Rivalen wirken abgeschaltet.
rundenpause: Zwischen zwei Runden: Wie schnell geht es weiter?
In festem Takt | So wie jetzt: Lohn, neue Reihenfolge, Ansage. | Nach zehn Runden kennst du ihn.
Doppelt so schnell | Alles läuft gleichzeitig ab. | Du siehst nicht mehr jede Änderung.
*Du gibst den Takt | Die Bilanz bleibt stehen, bis du „Weiter“ drückst. | Ein Tipp mehr in jeder Runde.
vorsorge: Rundenende: Siehst du, was du nächste Runde brauchst?
Nein | So wie jetzt im Spiel. | Du gibst leicht zu viel aus.
*Eine Zahl am Geld | „Brennstoff etwa €18“ steht neben deinem Geld. | Der Preis kann sich noch ändern.
Das Geld wird geteilt | Ein Teil der Summe ist als Rücklage abgetrennt. | Eine Zahl wird zu zwei.
lehre: Du hast verloren: Was sagt dir das Spiel?
Die Kurve | So wie jetzt: Städte je Runde. | Den Grund findest du selbst.
*Einen Grund | Ein Satz: „In Runde 6 fehlten dir €12 für zwei Städte.“ | Braucht eine Auswertung aller Runden.
Drei Vorschläge | Was du beim nächsten Mal anders machen kannst. | Klingt schnell nach Lehrer.
aufgeben: Du kannst nicht mehr gewinnen: Was bietet das Spiel an?
Weiterspielen | So wie jetzt im Spiel. | Zieht sich.
*Bis zum Ende vorspulen | Die Rivalen und dein Rat spielen den Rest in zehn Sekunden. | Du gibst die Partie aus der Hand.
Aufgeben | Sofort zum Ergebnis. | Der Schluss fehlt.
#rivalen
stilwechsel: Jeder Rivale hat eine Eigenart: Ist sie in jeder Partie dieselbe?
Immer dieselbe | So wie jetzt: Sie hängt am Platz. | Nach einigen Partien bekannt.
*Jedes Mal neu gemischt | Du findest beim Spielen heraus, wer wer ist. | Du kannst dich nicht vorbereiten.
Passend zum Land | In Australien spielt jemand auf Uran, in Indien sparsam. | Mehr Arbeit je Land.
hochtreiben: Treiben Rivalen den Preis hoch, obwohl sie das Werk nicht wollen?
Nein | So wie jetzt: Sie bieten, was es ihnen wert ist. | Berechenbar.
*Nur Experten | Sie bieten mit, wenn du ein Werk dringend brauchst. | Kann ihnen selbst schaden.
Ab der Stufe Schwer | Du musst öfter bluffen. | Partien werden teurer und länger.
ratquote: Der Rat: Wie oft darfst du fragen?
So oft du willst | So wie jetzt im Spiel. | Man kann sich durchspielen lassen.
Dreimal pro Partie | Jede Frage will überlegt sein. | Anfänger brauchen mehr.
*Frei, am Ende steht es da | „Mit 3 Ratschlägen“. | Nur eine kleine Zahl.
zudritt: Zu zweit ist viel Platz auf der Karte: Spielt jemand Drittes mit?
Nein | So wie jetzt: Ihr seid allein. | Ihr kommt euch selten in die Quere.
*Ein stiller Dritter | Graue Häuser belegen Städte und kaufen Brennstoff nach einer festen Regel. | Eine eigene Regel, vor dem Spiel abschaltbar.
Weniger Regionen | Die Karte wird enger. | Weniger Auswahl.
geldoffen: Das Geld der Rivalen: Siehst du es genau?
Ganz offen | So wie jetzt im Spiel. | Du kannst jedes Gebot ausrechnen.
Verdeckt | Auf den Matten liegt ein Deckel über dem Geld. | Strenger, viel zu merken.
*Zur Wahl beim Aufbau | Offen ist der Normalfall, verdeckt eine Option. | Ein Schalter mehr.
#laender
regionwahl: Wer bestimmt, welche Regionen mitspielen?
Du allein | So wie jetzt im Spiel. | Du kannst dir die leichten aussuchen.
*Alle nacheinander | Jeder Spieler legt eine Region, auch die Rivalen. | Dauert ein paar Sekunden länger.
Das Los | Der Würfel wählt, du kannst einmal neu werfen. | Weniger Einfluss.
regelaus: Landesregeln: Kannst du sie abschalten?
Nein | So wie jetzt: Sie gehören zum Land. | Schwierige Länder schrecken ab.
*In deiner ersten Partie | Beim ersten Mal fragt das Spiel, ob du ohne Sonderregeln beginnen möchtest. | Das Land ist dann nicht ganz es selbst.
Jede einzeln | Schalter für jede Regel im Aufbau. | Viele Schalter.
stadtname: Stadtnamen: In welcher Sprache?
Wie auf dem Spielplan | So wie jetzt: Warszawa, Siracusa. | Manche Namen erkennst du nicht sofort.
*In deiner Sprache | Warschau, Syrakus. Auf Englisch Warsaw, Syracuse. | Nicht mehr wie auf dem Spielplan.
Beides beim Antippen | Klein darunter steht der andere Name. | Mehr Text.
reise: 19 Länder: Wie kommst du von einem zum nächsten?
Alles steht offen | So wie jetzt im Spiel. | Kein Anlass, neue zu probieren.
*Mit einem Vorschlag | Nach einer Partie liegt das nächste passende Land bereit. | Du kannst ihn übergehen.
Als Reise | Ein Sieg öffnet die Nachbarn. | Länder sind am Anfang gesperrt.
zufallsland: Du weißt nicht, welches Land du spielen willst: Was dann?
Du blätterst | So wie jetzt im Spiel. | 19 Tafeln.
*Ein Würfel | Er wählt Land und Regionen in einem Wurf. | Manchmal trifft er ein Land, das du nicht magst.
Drei zur Auswahl | Ein leichtes, ein mittleres, ein schweres. | Weniger Überraschung.
#ordnung
ansagekurz: Die große Ansage vor jeder Phase: Kommt sie immer?
Immer | So wie jetzt im Spiel. | Vier Mal in jeder Runde.
*Ab Runde 3 nur noch klein | Dann hebt sich nur das Zeichen oben. | Wer unterbrochen wurde, liest es oben nach.
Nur vor deinem Zug | Sie kommt, wenn du etwas tun kannst. | Phasen ohne dich gehen still vorbei.
zettelort: Der Zettel mit der Landesregel: Wo liegt er?
Über dem Satz | So wie jetzt: links unten. | Mit sechs Spielern verdeckt er eine Matte.
*Rechts auf dem freien Platz | Dort liegt nie etwas Wichtiges. | Weiter weg vom Satz.
Im Satzfeld selbst | Der Satz macht kurz Platz. | Nur für kurze Regeln.
selbstweiter: Du kannst nichts mehr tun: Endet dein Zug von selbst?
Nein | So wie jetzt: Du drückst „Weiter“. | Manchmal ein leerer Tipp.
*Nach einer kurzen Frist | Die Taste füllt sich, ein Tipp hält sie an. | Etwas Bewegung auf deinem Pult.
Sofort | Das Spiel geht weiter, wenn nichts geht. | Es kann dich überraschen.
ziehen: Ein Haus bauen: Tippst du, oder ziehst du es?
Tippen | So wie jetzt im Spiel. | Weniger Gefühl für das Haus.
Vom Pult ziehen | Du nimmst ein Haus und setzt es in die Stadt. | Langsamer bei drei Städten.
*Beides | Wer will, zieht, wer es eilig hat, tippt. | Zwei Wege für dasselbe.
bewegung: Wie viel darf sich bewegen, während du überlegst?
Kleine Zeichen | So wie jetzt: Lampen und Rahmen leben ein wenig. | Kann ablenken.
*Nichts | Das Brett steht still, bis du etwas tust. | Wirkt ruhiger, fast wie ein Foto.
Rauch und Wind | Kraftwerke arbeiten leise vor sich hin. | Kostet Akku.
restzeit: Wie lange dauert die Partie noch: Sagt es dir das Spiel?
Nein | So wie jetzt im Spiel. | Du schätzt selbst.
*Im Menü | „Noch etwa 5 Minuten“ steht dort, wo du speicherst. | Nur geschätzt.
Oben neben der Runde | „Runde 8 von etwa 10“. | Kann falsch liegen.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
