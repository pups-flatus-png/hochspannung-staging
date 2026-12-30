/* The questions of round 13. The slate board has been played for a day: how it reads, how the stage turns, and what is still small, empty or silent. * is the recommendation. */
export const KAPITEL = [['brett', 'Brett'], ['buehne', 'Drehbühne'], ['handeln', 'Handeln'], ['karte', 'Karte'], ['rivalen', 'Rivalen'], ['weg', 'Anfang, Ende']];
const T = `
#brett
landton: Das Land auf dem Schiefer: Wie farbig ist es? > !Diese Frage war in Runde 12 offen geblieben.
Zarte Farben | So wie jetzt im Spiel. | Regionen und Häuser mischen sich leicht.
Kräftige Farben | Jede Region in satter, matter Keramik. | Farbe gehört dann nicht mehr nur den Spielern.
*Ein heller Stein | Alle Regionen gleich hell, nur Grenzen trennen sie. Farbig sind die Häuser. | Regionen erkennst du nur an der Linie.
meerton: Das Meer: Wie tief ist sein Ton?
Helles Graublau | So wie jetzt im Spiel, in flachen Stufen. | Die hellste große Fläche auf dem Brett.
*Tiefes Blau | Die Stufen fallen ins Dunkle ab, das Land leuchtet davor. | Das Bild wird in der Mitte dunkler.
Schiefer | Kein Meer. Das Land liegt direkt auf dem Brett. | Die Küste verliert ihre Stufen.
helligkeit: Das Licht: Wie hell steht das Brett? > !„Etwas zu dunkel.“
So wie jetzt | Morgensonne, seit gestern etwas heller. | Schwarze Teile verlieren Zeichnung.
*Heller Morgen | Gleiche Sonne, mehr Licht vom Himmel. | Die Schatten werden weicher.
Mittag | Neutrales, hohes Licht mit kurzen Schatten. | Weniger Stimmung.
messing: Metall: Wie viel Messing trägt das Brett?
Feine Linien | So wie jetzt: Kasten, Phasenleiste, Städte. | Auktion und Markt sind ohne Fassung.
*Jedes Teil gefasst | Auch Auktion, Markt und Leiste sitzen in einem schmalen Messingrahmen. | Mehr Linien im Bild.
Stahl statt Messing | Dieselben Linien in kühlem Metall. | Technischer, weniger warm.
schieferton: Schiefer: Welchen Ton hat er?
Blaugrau | So wie jetzt im Spiel. | Nah am Blau eines Spielers.
*Fast schwarz | Die hellen Teile stehen am klarsten davor. | Schatten auf dem Brett sieht man kaum.
Warmes Graubraun | Näher an Messing und Elfenbein. | Weniger Abstand zu den hellen Teilen.
#buehne
drehart: Drehbühne: Wie wechselt sie die Seite? > !„Drehbühne“ war deine Wahl in Runde 12.
*Um die Längsachse | So wie jetzt: Die Platte hebt sich und dreht sich wie eine Buchseite. | Sie braucht viel Höhe.
Auf dich zu | Sie kippt über die Kante, die dir am nächsten ist. | Verdeckt kurz mehr vom Brett.
Wie eine Schraube | Die Karte dreht sich in den Boden hinab, die Auktion dreht sich herauf. | Bleibt flach, zeigt aber keine Rückseite.
drehanlass: Drehbühne: Wann beginnt sie zu drehen?
Nach der Ansage | So wie jetzt: Erst das Band, dann die Drehung. | Vier Sekunden je Phase.
Mit deiner Taste | Du drückst „Weiter“, dann dreht sie sich. | Ein Tipp mehr in jeder Phase.
*Zusammen mit der Ansage | Das Band zieht über das Brett, während sich darunter die Bühne dreht. | Zwei Bewegungen zugleich.
leerraum: Brennstoffmarkt: Was liegt auf dem leeren Schiefer dahinter?
Nichts | So wie jetzt im Spiel. | Ein Drittel der Bühne bleibt leer.
Die Karte | Das kleine Modell von rechts liegt hier und ist größer. | Nur zum Ansehen.
*Deine Kraftwerke | Groß, mit allem, was ihnen für eine Runde fehlt und was es kostet. | Doppelt sich mit deiner Matte.
ansageort: Neue Phase: Wo steht ihr Name?
Auf einem Band | So wie jetzt: Es fährt über die Mitte. | Verdeckt Karte und Matten.
Die Tafel wächst | Das Schild aus der oberen Leiste kommt groß nach vorn und geht zurück. | Kürzer, ohne die Reihenfolge.
*Auf der Rückseite | Die Bühne dreht sich, der Name steht im Schiefer. Dann steigen die Teile auf. | Der Name ist schnell wieder weg.
phasenleiste: Phasen ganz oben: Wie stehen sie da? > !„Sollte symbolischer und erhebender sein, with more premium craftsmanship feel.“
Vier Tafeln | So wie jetzt: Zeichen und Wort, die laufende steht höher. | Vier gleiche Kästen.
*Vier Zeichen | Große Zeichen in Messing gefasst. Nur die laufende Phase trägt ihr Wort. | Die Zeichen musst du kennen.
Ein Würfel wandert | Eine Messingschiene mit vier Stationen, ein roter Würfel rollt weiter. | Die Wörter sind kleiner.
#handeln
werkzahlen: Kraftwerke in der Auktion: Wie liest du, was sie brauchen und leisten?
Kleine Zeichen | So wie jetzt im Spiel, am Fuß jedes Werks. | Auf dem iPad sehr klein.
*Große Zahlen | Vorn am Werk: so viel Brennstoff, so viele Städte. | Die Modelle treten etwas zurück.
Eine Tafel | Klein wie jetzt, das gewählte Werk zeigt seine Zahlen groß daneben. | Vergleichen geht nur nacheinander.
gewaehlt: Werk gewählt: Wie hebt es sich ab?
Es steigt | So wie jetzt im Spiel. | Ein kleiner Unterschied.
*Es tritt vor | Es kommt nach vorn und wächst, die anderen sinken ein Stück. | Mehr Bewegung bei jedem Tipp.
Licht liegt darauf | Eine warme Fläche leuchtet unter dem Werk. | Ähnelt dem Licht beim Strom.
alleswarnung: „Alles“ gedrückt: Wie schützt dich das Brett vor einem teuren Versehen?
Eine Zahl | So wie jetzt: In der Leiste steht €0. | Leicht zu übersehen.
*Deine Häuser verschwinden | Wie beim Kaufen stehen neben deinem Geld die Häuser, die du noch bauen kannst. Hier bleibt keines. | Eine Schätzung.
Zweimal drücken | Die Taste wird rot, erst der zweite Tipp gilt. | Ein Tipp mehr.
kommendes: Nachschub: Wie siehst du, was am Rundenende kommt?
Zahlen am Rand | So wie jetzt: +5 am Ende jeder Reihe. | Welcher Preis frei wird, musst du abzählen.
*Schatten auf den Plätzen | Wo ein Stück landen wird, liegt schon ein heller Abdruck. | Die Reihen wirken voller.
Die Stücke selbst | Statt der Zahl liegen sie am Rand bereit. | Zählen statt lesen.
pultruhe: Andere sind dran: Was macht deine große Taste?
„Warten“ | So wie jetzt: Sie wird grau. | Eine leere Taste.
*Sie zeigt, wer dran ist | Sein Haus steht auf der Taste, bis du wieder an der Reihe bist. | Man könnte sie antippen wollen.
Alles sinkt | Dein ganzes Pult senkt sich in den Schiefer. | Dein Geld liegt dann etwas tiefer.
#karte
stadtpreis: Freie Städte: Wann siehst du den Preis?
Nur für erreichbare | So wie jetzt: Die Zahl steht im Ring, wenn du bauen kannst. | Teure Städte bleiben stumm.
*Alle Nachbarn | Auch was zu teuer ist, zeigt seinen Preis, nur blasser. | Mehr Zahlen auf der Karte.
Höhe statt Zahl | Je günstiger, desto höher steht der Ring. | Der genaue Preis fehlt.
leitungswert: Leitungskosten: Wie genau sagt es die Linie? > !Du hast die Linienbreite gewählt.
Nur die Breite | So wie jetzt im Spiel. | €7 und €9 sehen gleich aus.
*Breite und Zahl | Beim Antippen erscheint die Zahl auf der Linie. | Ein Schild mehr.
Knoten auf der Linie | Für je fünf Euro ein Messingknoten. | Zählen statt lesen.
fahrten: Mehrere Städte in einem Zug: Was macht der Blick?
Er fährt jedes Mal | So wie jetzt: hin und zurück für jede Stadt. | Bei drei Städten sechs Sekunden.
*Eine Fahrt für alle | Er fasst alle neuen Städte in ein Bild, die Häuser landen nacheinander. | Etwas weiter weg.
Er bleibt stehen | Das ganze Brett ist im Bild. | Die Häuser sind klein.
stadtring: Dein Haus steht: Was wird aus dem Messingring?
Er verschwindet | So wie jetzt im Spiel. | Besetzte Städte haben keine Fassung.
Er bleibt | Das Haus sitzt wie ein Stein in seiner Fassung. | Freie und besetzte Städte ähneln sich.
*Er nimmt deine Farbe an | Ein farbiger Ring liegt um jedes Haus. | Bei mehreren Spielern liegen mehrere Ringe umeinander.
abend: Strom: Wie dunkel wird der Abend? > !„Etwas zu dunkel“ sagtest du schon zum Morgen.
So wie jetzt | Tiefes Blau, die Städte leuchten stark. | Zahlen auf den Matten sind schwächer.
*Dämmerung | Halb so dunkel, die Lichter bleiben gut sichtbar. | Weniger Kontrast.
Es bleibt Tag | Nur die Fenster gehen an. | Der Abend fehlt als Moment.
#rivalen
mattenzahl: Matten der Rivalen: Wie liest du sie ohne hinzusehen?
Alles gleich groß | So wie jetzt im Spiel. | Geld und Städte sind sehr klein.
*Geld und Städte groß | Kraftwerke stehen kleiner darunter. | Der Brennstoff ist nur noch als Punkte zu sehen.
Nur wer dran ist | Seine Matte wächst, die anderen werden schmal. | Die Matten ändern ständig ihre Größe.
rivalname: Rivalen: Haben sie einen Namen?
Nur die Farbe | So wie jetzt: „Blau bietet €14“. | Sachlich, aber ohne Gesicht.
*Ein Vorname | Ada, Otto, Emil und Frieda stehen auf ihren Matten. | Vier Namen, die du dir merkst.
Name und Spielart | Dazu ein Wort: spart, sammelt, baut früh. | Verrät etwas über ihren Plan.
rivalgrund: Ein Rivale kauft: Wie viel erklärt dir das Brett?
Nur was | „Blau kauft 3 Kohle.“ So wie jetzt. | Warum, bleibt offen.
*Was und wofür | Dazu leuchtet auf seiner Matte das Werk, für das er kauft. | Etwas mehr Licht links.
Was und warum | „Blau kauft 3 Kohle und sichert zwei Runden.“ | Mehr zu lesen.
neuseitdem: Du bist wieder dran: Woran siehst du, was neu gebaut wurde?
Gar nicht | So wie jetzt im Spiel. | Du musst es dir merken.
*Neue Häuser leuchten | Bis dein Zug vorbei ist, sind ihre Fenster an. | Einige Lichter am Tag.
Zahl auf der Matte | „+2“ steht bei jedem, der gebaut hat. | Wo gebaut wurde, fehlt.
steuerzeichen: Tasten rechts unten: Wort oder Zeichen?
Beides | So wie jetzt: Pfeile, dazu „Rat“ und „Regeln“ als Wort. | Fünf Tasten in zwei Größen.
Nur Zeichen | Fünf gleiche runde Tasten. | „Rat“ musst du einmal ausprobieren.
*Drei große Tasten | Zurück, Rat und Menü. Regeln und Tempo liegen im Menü. | Schneller geht es dann mit zwei Tipps.
#weg
startseite: Die drei Türen: Woraus sind sie, jetzt wo das Brett aus Schiefer ist?
Auf hellem Grund | So wie jetzt im Spiel. | Danach wechselt das Bild ins Dunkle.
*Im Schieferkasten | Dieselben farbigen Türen liegen schon im Kasten mit Messingrand. | Der Start ist dunkler.
Elfenbein mit Farbe | Helle Türen, nur die Figuren darauf sind farbig. | Weniger kräftig als heute.
landinfo: Land wählen: Was erfährst du auf der Tafel?
Name und Regeln | So wie jetzt: Die Sonderregeln stehen links unten. | Du vergleichst nur Umrisse.
*Drei Maße | Größe, Wegpreise und Regeln als kleine Balken. | Etwas mehr auf der Tafel.
Nur der Umriss | Alles andere erscheint nach „Weiter“. | Am ruhigsten, du wählst blind.
letztesmal: Neues Spiel: Womit fängt der Aufbau an?
Immer mit Schritt 1 | So wie jetzt: vier Schritte bis zum Start. | Fünf Tipps, auch wenn alles gleich bleibt.
*Wie letztes Mal | Vorn liegt deine letzte Wahl, ein Tipp startet sie. Darunter geht es zum Aufbau. | Eine Seite mehr vor Schritt 1.
Drei letzte Spiele | Drei Tafeln mit Land, Spielern und Stärke. | Erst nach drei Spielen gefüllt.
siegerblick: Sieg: Was macht der Blick bei den Podesten?
Das ganze Brett | So wie jetzt im Spiel. | Der Sieger bleibt klein.
*Er sinkt herab | Er kommt tief und nah vor die Podeste. | Die Matten sind nicht mehr im Bild.
Er geht herum | Ein halber Bogen um den Sieger, dann zurück. | Die längste Bewegung.
podestzahl: Podeste: Was steht auf ihnen?
Nur der Platz | So wie jetzt im Spiel. | Wie knapp es war, siehst du nicht.
*Städte und Geld | Vorn auf jedem Podest: versorgte Städte, darunter das Geld. | Zwei Zahlen mehr.
Abstand zum Sieger | „−2“ sagt, wie viele Städte gefehlt haben. | Bei Gleichstand hilft es nicht.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
