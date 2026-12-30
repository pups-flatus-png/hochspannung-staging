/* The questions of round 14: thirty on look and feel, twenty on the game itself. * is the recommendation. Answer A is always the game as it is today. */
export const KAPITEL = [['brett', 'Brett'], ['karte', 'Karte'], ['markt', 'Markt'], ['strom', 'Strom'], ['anfang', 'Anfang'], ['hand', 'Bedienung'], ['rivalen', 'Rivalen'], ['laender', 'Länder'], ['ordnung', 'Ordnung']];
const T = `
#brett
leerematte: Leere Matten: Was liegt in Runde 1 auf ihnen?
Nichts | So wie jetzt im Spiel. | Vier fast leere Flächen am linken Rand.
*Eingelassene Plätze | Drei Mulden zeigen, wo Kraftwerke und Brennstoff hinkommen. | Ein paar Linien mehr.
Sie wachsen | Die Matten sind schmal, bis das erste Kraftwerk kommt. | In Runde 1 verschiebt sich die linke Seite.
nebenauktion: Die kleine Auktion rechts: Was zeigt sie, wenn gerade nicht geboten wird?
Werke und Tasten | So wie jetzt, auch die Tasten stehen da. | Tasten, die nichts tun.
*Den letzten Kauf | Wo die Tasten waren, steht, wer was zu welchem Preis gekauft hat. | Etwas Neues zu lesen.
Einen Deckel | Eine Schieferplatte deckt alles zu. | Du siehst nicht, welche Werke als Nächstes kommen.
spur: Städte aller Spieler: Wie liest du den Stand über der Karte?
Feine Linie | So wie jetzt, mit kleinen Steinen. | Die Steine sind auf dem iPad sehr klein.
*Schiene mit Feldern | Ein Feld je Stadt, die Häuser stehen groß darauf. | Braucht etwas mehr Höhe.
Balken je Spieler | Fünf Balken wachsen nach rechts. | Weniger Spielbrett, mehr Diagramm.
deinschild: Dein Platz in der Reihe links: Was steht dort?
Das Wort „Du“ | So wie jetzt im Spiel. | Viel Fläche für ein Wort.
*Haus, Geld, Städte | Dieselben Angaben wie bei den anderen, so vergleichst du direkt. | Dein Geld steht zweimal auf dem Brett.
Nur dein Haus | Ein schmaler Stein in deiner Farbe. | Kein Vergleich möglich.
handelort: Du bist dran: Wie zeigt das Brett, wo du handeln kannst?
Vier Winkel | So wie jetzt: Stahlecken um den Bereich. | Leicht zu übersehen.
*Der Rahmen leuchtet | Der Messingrahmen des Bereichs wird warm. | Ein Licht mehr am Tag.
Der Bereich steigt | Er hebt sich ein Stück aus dem Schiefer. | Mehr Bewegung bei jedem Zug.
landhoehe: Das Land auf dem Schiefer: Wie liegt es da?
Eine Platte | So wie jetzt, alle Regionen gleich hoch. | Regionen trennt nur eine Linie.
*Regionen in Stufen | Jede Region ist etwas anders hoch, die Kanten werfen Schatten. | Leitungen steigen und fallen leicht.
Eingelegt | Flach im Schiefer wie eine Einlegearbeit. | Kaum Schatten, weniger Gewicht.
#karte
wegruhe: Freie Leitungen: Wie sehen sie aus?
Feine graue Linie | So wie jetzt im Spiel. | Wirkt gezeichnet, nicht gebaut.
*Messing, eingelegt | Dünne Messinglinien liegen im Stein. | Mehr Messing auf der Karte.
Nur in deiner Nähe | Du siehst nur Wege, die an dein Netz anschließen. | Weite Pläne sind schwerer zu machen.
mehrhaus: Zwei oder drei Spieler in einer Stadt: Wie stehen ihre Häuser?
Nebeneinander | So wie jetzt im Spiel. | Bei drei Häusern wird es eng.
Übereinander | Jeder Spieler ist ein Stockwerk eines Turms. | Wer unten steht, wird leicht verdeckt.
*Im Dreieck | Drei feste Plätze um die Mitte, freie bleiben sichtbar. | Die Häuser werden etwas kleiner.
stufezwei: Stufe 2 beginnt: Was geschieht?
Ein Satz | So wie jetzt: „Stufe 2 beginnt“ steht unten links. | Ein wichtiger Moment geht unter.
*Zweite Plätze öffnen sich | Neben jeder Stadt steigt ein zweiter Ring auf, in einer Welle über das Land. | Zwei Sekunden warten.
Ein Band | „Stufe 2“ fährt groß über die Mitte. | Sagt nicht, was sich ändert.
endnaehe: Das Ende rückt näher: Woran merkst du es?
Rote Marke | So wie jetzt: ein roter Strich über der Karte. | Du musst selbst abzählen.
*„Noch 2 Städte“ | Ab drei Städten vor Schluss steht der Abstand groß neben der Marke. | Ein Schild mehr.
Der Brettrand wird rot | Die Messinglinie um das Brett färbt sich. | Sagt nicht, wie viele Städte fehlen.
fernziel: Zu teure Stadt antippen: Was hilft dir beim Sparen?
Ein Satz | So wie jetzt: was sie kostet und was dir fehlt. | Nach dem nächsten Tipp ist er weg.
*Ein Fähnchen bleibt stehen | Es zeigt dir jede Runde, wie viel noch fehlt. | Nur ein Ziel zur Zeit.
Der Weg in Etappen | Hell: was heute geht. Blass: was später kommt. | Mehr Farbe auf der Karte.
#markt
nachzug: Ein neues Kraftwerk kommt: Wie erscheint es?
Es fliegt vom Stapel | So wie jetzt, direkt an seinen Platz. | Du siehst es erst, wenn es liegt.
*Aufgedeckt in der Mitte | Es dreht sich groß vor dir um und setzt sich dann. | Eine Sekunde länger.
Es steigt auf | Der Platz fährt mit dem neuen Werk aus dem Brett hoch. | Woher es kommt, bleibt offen.
spaeter: Die Reihe „Später“: Wie viel Platz bekommt sie?
Fast so groß wie „Jetzt“ | So wie jetzt im Spiel. | Beide Reihen wirken gleich wichtig.
*Deutlich kleiner | Die vordere Reihe tritt klar hervor. | Hinten liest du etwas schwerer.
Nur Zahl und Brennstoff | Flache Karten ohne Gebäude. | Weniger zu entdecken.
betriebskosten: Kraftwerk wählen: Siehst du, was es jede Runde verbraucht?
Nein | So wie jetzt: Du rechnest es mit dem Markt aus. | Der wichtigste Unterschied bleibt unsichtbar.
*Euro je Runde | Vor jedem Werk steht, was seine Ladung heute kostet. | Der Preis ändert sich jede Runde.
Euro je Stadt | Gerechnet auf die Städte, die es versorgt. | Eine Zahl zum Nachdenken.
leereplaetze: Leere Plätze im Brennstoffmarkt: Wie sehen sie aus?
Glatter Stein | So wie jetzt im Spiel. | Wie viele fehlen, siehst du nicht.
*Kleine Mulden | Jeder Platz hat seine eigene Vertiefung. | Feinere Fläche.
Großer Preis | Auf leeren Plätzen steht der Preis groß. | Lenkt von den Stücken ab.
nachschubort: Nachschub: Wo steht er? > !Du wolltest: „Was kommt“ als Übersicht beim Kaufen.
Zweimal | So wie jetzt: am Ende jeder Reihe und auf der Tafel rechts. | Dieselbe Zahl doppelt.
*Nur am Ende der Reihe | Rechts liegt dann nur noch die Karte. | Die Tafel aus Runde 12 entfällt.
Nur auf der Tafel | Die Reihen im Markt werden ruhiger. | Der Blick muss nach rechts.
kaufzeichen: Beim Kaufen: Woran siehst du am Markt, was du genommen hast?
Die Plätze sind leer | So wie jetzt, die Stücke liegen schon bei dir. | Vorher leere Plätze sehen gleich aus.
*Plätze in deiner Farbe | Sie bleiben markiert, bis du „Kaufen“ drückst. | Mehr Farbe im Markt.
Stücke bleiben stehen | Sie heben sich und wandern erst beim Kauf. | Dein Werk füllt sich nicht sofort.
#strom
anschalten: Kraftwerke einschalten: Womit?
Auf das Werk drücken | So wie jetzt: Es sinkt ein und leuchtet. | Kein richtiger Schalter.
*Ein Hebel je Werk | Du legst Messinghebel um, einen nach dem anderen. | Kleinere Ziele für den Finger.
Ein großer Hebel | Er schaltet alle passenden Werke zusammen ein. | Einzelne Werke gehen nur mit einem zweiten Tipp.
ertragstreppe: Strom: Siehst du, was eine Stadt mehr bringt?
Nein | So wie jetzt: Du siehst nur, was du bekommen hast. | Du lernst die Stufen nicht.
*Eine Treppe | Jede Stadt ist eine Stufe mit ihrem Lohn, deine leuchtet. | Verdeckt kurz den Süden der Karte.
Eine Zahl | „Nächste Stadt: +€9“ steht an deinem Pult. | Nur ein Schritt voraus.
sparen: Mehr Strom als Städte: Hilft dir das Spiel beim Sparen?
Nein | So wie jetzt: „Alle an“ schaltet ein, was läuft. | Du verbrennst Brennstoff umsonst.
*Das Werk bleibt aus | Was du nicht brauchst, bleibt stehen, sein Brennstoff bleibt liegen. | Du kannst es trotzdem einschalten.
Nur ein Hinweis | Ein Satz sagt, welches Werk ruhen darf. | Ein Tipp mehr für dich.
bilanzform: Rundenende: Wo steht, was alle verdient haben?
Auf einer Tafel | So wie jetzt: Sie liegt über der Karte. | Verdeckt das halbe Land.
*Auf den Matten | Jeder Lohn erscheint bei seinem Spieler, die Karte bleibt frei. | Vier Orte statt einem.
Als Häuserreihen | Je Spieler eine Reihe Häuser, dahinter der Lohn. | Braucht am meisten Platz.
#anfang
spielerseite: Aufbau, Schritt 2: Wie sitzt ihr am Tisch?
In einer Reihe | So wie jetzt: sechs Scheiben nebeneinander. | Viel leerer Schiefer.
*Um das Brett | Ein kleines Spielbrett liegt in der Mitte, die Häuser stehen herum. | Die Farben rücken an den Rand.
Große Zahl | Die Zahl in der Mitte, die Häuser davor. | Weniger Tisch, mehr Einstellung.
extrasort: Aufbau, Schritt 3: Wo liegen die neun Zusatzkarten?
Neben der Stärke | So wie jetzt: 13 Felder auf einer Seite. | Die vollste Seite im Aufbau.
*In einer Reihe darunter | Vier große Türme, darunter neun kleine Modelle. | Die Modelle sind kleiner.
Auf einer eigenen Seite | Erst die Rivalen, dann die Karten. | Ein Schritt mehr bis zum Start.
regionenrand: Aufbau, Schritt 4: Was liegt neben der Karte?
Nur der Würfel | So wie jetzt. | Links und rechts bleibt es leer.
*Eure Partie | Links die Spieler, rechts, wann das Spiel endet. | Mehr zu lesen vor dem Start.
Die Regeln des Landes | Links und rechts steht, was hier anders ist. | Das kennst du schon aus Schritt 1.
rueckblick: Nach dem Sieg: Wie blickst du zurück?
Eine Liste | So wie jetzt: Plätze, Geld, Städte und drei Sätze. | Liest sich wie eine Abrechnung.
*Linien auf dem Brett | Die Städte jeder Runde als Linien, du siehst, wann es kippte. | Einen Moment hinsehen.
Drei Fundstücke | Dein bestes Werk, deine beste Runde, deine größte Stadtreihe. | Die anderen kommen nicht vor.
gleichstand: Gleich viele Städte: Wie entscheidet das Geld?
Auf der Tafel | So wie jetzt: Beide Zahlen stehen vor den Podesten. | Der knappe Sieg geht unter.
*Münzen heben den Sieger | Beide Podeste sind gleich hoch, dann entscheiden die Münzen. | Zwei Sekunden länger.
Ein Satz | „Gleich viele Städte, €7 mehr für Blau.“ | Schnell, aber ohne Spannung.
#hand
satzort: Der Satz, der dir hilft: Wo steht er?
Unten links | So wie jetzt. | Weit weg von deiner Hand.
*Über deinem Pult | Schmal und direkt über der Taste, die du drückst. | Liegt knapp über dem Brett.
Dort, wo etwas passiert | Neben dem Werk oder der Stadt. | Er steht jedes Mal woanders.
drucktaste: Taste gedrückt: Wie fühlt sie sich an?
Sie sinkt | So wie jetzt im Spiel. | Unter dem Finger siehst du es kaum.
*Sie sinkt, die Fuge glüht | Ein warmer Rand bleibt um den Finger sichtbar. | Ein Licht mehr.
Sie kippt | Sie neigt sich zu der Seite, die du triffst. | Passt nicht zu runden Tasten.
regelhilfe: Du verstehst ein Teil nicht: Wie fragst du?
Im Regelbuch | So wie jetzt: Taste drücken, Seite suchen. | Du verlässt das Brett.
*Finger liegen lassen | Halte ein Teil gedrückt, dann erklärt es sich. | Muss man einmal gezeigt bekommen.
Fragezeichen | Jedes Teil trägt ein kleines Messingzeichen. | Viele Zeichen auf dem Brett.
haendigkeit: Linke oder rechte Hand: Wo liegen die runden Tasten?
Immer rechts | So wie jetzt. | Wer links tippt, greift über das Brett.
*Du wählst die Seite | Im Menü tauschen Tasten und Satz die Plätze. | Eine Einstellung mehr.
Auf beide Seiten geteilt | Zurück liegt links, Rat und Menü liegen rechts. | Nicht mehr alles an einem Ort.
#rivalen
staerkesicht: Stärke wählen: Was sagt dir das Spiel über die vier Stufen?
Nur den Namen | So wie jetzt: Leicht, Normal, Schwer, Experte. | Was sie unterscheidet, bleibt offen.
*Was sie können | Ein Satz je Stufe: wie sie bieten und wie weit sie planen. | Vier Sätze zu lesen.
Deine Bilanz | Wie oft du gegen jede Stufe gewonnen hast. | Beim ersten Spiel ist sie leer.
staerkemix: Sind alle Rivalen gleich stark?
Ja | So wie jetzt: Eine Stufe gilt für alle. | Jede Partie fühlt sich ähnlich an.
*Jeder einzeln | Du tippst jedes Haus an und stellst seine Stufe ein. | Mehr Tipps im Aufbau.
Gemischte Runde | Das Spiel mischt einen Starken unter die anderen. Du erfährst nicht, wen. | Weniger Kontrolle.
anpassung: Du gewinnst dreimal in Folge: Was macht das Spiel?
Nichts | So wie jetzt. | Es wird leicht zu einfach.
*Es schlägt die nächste Stufe vor | Du entscheidest beim nächsten Aufbau. | Eine Frage mehr.
Es wird von selbst stärker | Die Rivalen wachsen still mit. | Du weißt nie, wie stark sie gerade sind.
charakter: Jeder Rivale hat schon heute eine Eigenart. Erfährst du sie? > !Beim Namen wolltest du in Runde 13 nur die Farbe.
Nein | So wie jetzt: Bauen, Sparen, Ökostrom oder Blockieren, aber keiner sagt es dir. | Ihr Verhalten wirkt zufällig.
*Nach der Partie | Am Ende wird aufgedeckt, wer wie gespielt hat. | Hilft erst beim nächsten Mal.
Von Anfang an | Ein Wort auf jeder Matte. | Du kannst sie leichter ausrechnen.
fehlerart: Leichte Rivalen: Welche Fehler machen sie?
Zufällige | So wie jetzt: Sie schätzen falsch und passen manchmal ohne Grund. | Wirkt unlogisch.
*Menschliche | Zu viel Brennstoff, zu lange an alten Werken gehangen. Du kannst es sehen und nutzen. | Muss neu abgestimmt werden.
Keine, aber weniger Geld | Sie spielen gut und starten mit €40. | Fühlt sich nicht nach leicht an.
ruecksicht: Wem bauen die Rivalen in den Weg?
Einem festen Ziel | So wie jetzt: Der Blockierer nimmt dir Städte und Werke weg. | Trifft dich auch, wenn du hinten liegst.
*Dem, der führt | Egal ob du oder ein anderer. | Führst du, wird es enger.
Niemandem | Jeder baut nur für sich. | Weniger Spannung auf der Karte.
ratgeber: „Rat“ gedrückt: Wie viel verrät er?
Den Zug | So wie jetzt: „Werk 26, bis €31“. | Du lernst nicht, warum.
*Den Zug und den Grund | Dazu ein Satz: „Versorgt fünf Städte und Kohle ist billig.“ | Etwas mehr zu lesen.
Erst einen Hinweis | Der zweite Druck zeigt den Zug. | Zwei Tipps bis zur Antwort.
#laender
regelmoment: Sonderregeln eines Landes: Wann erinnert dich das Spiel daran?
Einmal am Anfang | So wie jetzt: ein Blatt vor der ersten Runde. | Ein paar Runden später ist es vergessen.
*Wenn sie gilt | Ein Messingschild liegt an dem Teil, das die Regel verändert. | Erscheint in jeder Runde wieder.
Immer sichtbar | Alle Regeln liegen dauerhaft als kleine Tafel bereit. | Kostet Platz am Rand.
landschwere: 19 Länder: Erfährst du, wie anspruchsvoll sie sind?
Nein | So wie jetzt: Name und Regeln. | Ein Anfänger landet leicht in Japan.
*Ein bis drei Punkte | Messingpunkte neben dem Namen. | Eine Einschätzung von uns.
Du schaltest sie frei | Ein Sieg öffnet die nächsten Länder. | Am Anfang fehlt viel Auswahl.
landzeichen: Hat jedes Land etwas Eigenes auf dem Brett?
Nur die Form | So wie jetzt: derselbe helle Stein für alle. | Länder fühlen sich ähnlich an.
*Ein Wahrzeichen | Ein kleines Modell aus Keramik steht neben dem Land. | 19 Modelle zu bauen.
Ein eigener Steinton | Sand für Australien, Rot für China, Grau für Deutschland. | Rührt an deine Wahl: ein heller Stein.
atomausstieg: Deutschland und Italien: Nach Werk 39 kommt kein Uran mehr. Wann erfährst du es?
Wenn es passiert | So wie jetzt: Ein Satz meldet es. | Zu spät, um zu planen.
*Schild am Uran | Sobald Werk 39 zu sehen ist, liegt eine 39 neben dem Uran. | Ein Schild mehr im Markt.
Der Rest liegt bereit | Alles Uran, das noch kommt, liegt sichtbar am Rand. | Nur in zwei Ländern anders.
stromausfall: Indien: Bei zu vielen neuen Städten fällt der Strom aus. Wann warnt dich das Spiel?
Gar nicht | So wie jetzt: Danach zahlt jeder €3 je Stadt. | Kommt überraschend.
*Zehn Lämpchen | Jede neue Stadt der Runde löscht eines. | Noch eine Anzeige über der Karte.
Vor deiner Taste | Ein Satz warnt, bevor du die Grenze überschreitest. | Was die anderen planen, siehst du nicht.
regionenwert: Regionen wählen: Siehst du, wie teuer eine Region ist?
Nein | So wie jetzt: Name und Form. | Teure Regionen erkennst du erst beim Bauen.
*Der mittlere Wegpreis | Eine Zahl in jeder Region. | Fünf Zahlen auf der Karte.
Höhe zeigt den Preis | Teure Regionen stehen höher, wie Berge. | Eine genaue Zahl fehlt.
partielaenge: Wie lang ist eine Partie?
Immer ganz | So wie jetzt: etwa zehn Runden. | Zu lang für zwischendurch.
*Ganz oder kurz | Kurz: Jeder startet mit einem Kraftwerk und zwei Städten, Schluss ist fünf Städte früher. | Ein eigener kleiner Abgleich nötig.
Mit Uhr | Du gibst 20, 40 oder 60 Minuten vor. | Das Ende kommt nicht aus dem Spiel.
#ordnung
festerplatz: Breite und schmale Länder: Bleibt alles an seinem Platz?
Es passt sich an | So wie jetzt: Bei schmalen Ländern werden Matten und Tafeln größer. | Jedes Land sieht etwas anders aus.
*Alles bleibt fest | Nur das Land in der Mitte wechselt. | Bei schmalen Ländern bleibt Schiefer frei.
Zwei feste Bretter | Eines für breite, eines für schmale Länder. | Zwei Anordnungen zu lernen.
wenigspieler: Weniger Mitspieler: Was geschieht mit den freien Plätzen links?
Sie bleiben leer | So wie jetzt: Die Matten stehen oben. | Unten links ist nichts.
*Die Matten wachsen | Drei Spieler bekommen größere Matten. | Bei sechs sind sie wieder klein.
Sechs feste Plätze | Leere Plätze bleiben als Umriss im Schiefer. | Wirkt unvollständig.
stammplatz: Eine Phase kommt in die Mitte: Was bleibt an ihrem Platz rechts?
Karte und Übersicht | So wie jetzt. | Rechts wechselt der Inhalt in jeder Phase.
*Ein Rahmen mit Namen | Der leere Platz bleibt sichtbar, die Übersicht liegt darin. | Etwas mehr Messing.
Nur die Karte | Sie liegt allein da, ohne Zahlen. | Die Übersicht fehlt.
geldbild: Geld steht an vier Orten: Sieht es überall gleich aus?
Mal so, mal so | So wie jetzt: schwarze Tafel bei dir, nackte Zahl bei den anderen. | Du suchst es jedes Mal.
*Immer schwarze Tafel | Weiße Zahl auf Schwarz heißt überall Geld. | Mehr dunkle Flecken.
Immer mit Münze | Eine Messingmünze steht vor jeder Zahl. | Sehr klein auf den Matten.
rotzeichen: Rot steht für Taste, Phase, Uran und einen Spieler. Ist das zu viel?
Es bleibt so | So wie jetzt. | Rot bedeutet vier Dinge.
*Der Spieler wird violett | Rot bleibt für Taste, Phase und Uran. | Eine neue Spielerfarbe.
Deine Taste trägt deine Farbe | Rot bleibt für Phase, Uran und Spieler. | Die Taste fällt weniger auf.
menueform: Menü, Regeln, Statistik: Woraus sind sie?
Blätter über dem Brett | So wie jetzt, aus heller Fläche mit Text. | Sieht aus wie eine Webseite.
*Teile des Bretts | Eine Platte in Messing steigt aus dem Schiefer, mit echten Tasten. | Lange Texte brauchen Seiten zum Blättern.
Eine Schublade rechts | Sie fährt aus dem Kasten, die Karte bleibt sichtbar. | Verdeckt den Markt.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: `${t}: ${q.join(': ')}`, deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
