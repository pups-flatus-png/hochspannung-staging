/* Round 4, from the round 3 answers of 27 December (DEC-244 to DEC-247). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 3; a question without it closes a gap (DEC-248). */
export const KAPITEL = [['vor', 'Vor dem Spiel'], ['ober', 'Oberfläche'], ['karte', 'Karte'], ['stadt', 'Städte'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['lauf', 'Zwischendurch'], ['ende', 'Ende']];
const T = `
#vor
aufbau: Neues Spiel: Wie stellst du ein Spiel ein?
*Alles auf einem Blatt | Sechs Zeilen rechts, links das Land. Jede Wahl ändert die Karte sofort. | Viel auf einen Blick beim ersten Mal.
Schritt für Schritt | Eine Frage nach der anderen, wie heute. Der Tisch deckt sich dabei selbst. | Sechs Seiten bis zum Start.
Drei fertige Tische | Kurz, Klassisch oder Groß antippen und los. Selbst einstellen geht daneben. | Eigene Wünsche brauchen einen Schritt mehr.
land: Karte wählen: Wie wählst du unter 19 Ländern?
Globus | Der Globus dreht sich zum Land, das du antippst. Rechts steht, was dort anders ist. | Die Form des Landes siehst du erst später.
*Setzkasten | Alle 19 Länder liegen als kleine Modelle nebeneinander. Eins antippen, und die Kamera fährt hin. | Jedes Modell ist klein.
Blättern | Ein Land füllt den Tisch, du wischst zum nächsten. | 19 Länder sind viele Wischer.
gebiet: Regionen: Wie legst du das Spielgebiet fest?
*Am Modell antippen | Regionen sinken weg oder kommen hoch. Oben steht, wie viele noch fehlen. | Du musst wissen, was du willst.
Fertige Vorschläge | Drei passende Gebiete mit Städten und Leitungen zum Vergleich. | Zeigt nicht alle Möglichkeiten.
Das Los entscheidet | Ein Licht springt über die Regionen, die letzte fällt weg. | Du bestimmst nicht selbst.
firma: Deine Firma: Wie suchst du dir Farbe und Firma aus?
Sechs Häuser | Jede Farbe steht als Haus auf einem Sockel. Deins kommt nach vorn und geht an. | Vorteile der Gründerzeit fehlen hier.
*Haus mit Karteikarte | Unter jedem Haus stehen Name, Vorteil und Nachteil. Ohne Gründerzeit bleibt nur die Farbe. | Mehr zu lesen.
Platz am Tisch | Du setzt dich an einen Platz, die anderen setzen sich dazu. | Sagt nichts über die Firma.
rivalen: Mitspieler: Wie bestimmst du die anderen?
*Sechs Plätze | Jeder Platz ist leer, Computer oder Mensch. So geht auch Spielen zu zweit am iPad. | Eine Stärke für alle Computer.
Zwei Regler | Einer für die Anzahl, einer für die Stärke. Die Karte wächst mit. | Menschen am selben iPad fehlen.
Ein Feld antippen | Anzahl und Stärke in einem Griff auf einer Tafel. | Fünfzehn Felder auf einmal.
#ober
konzept: Konzept: Wie ist der Bildschirm aufgebaut? > Alle Informationen von heute zusammenziehen und mehrere Konzepte zeigen.
Karte und Pult | Links die Karte, rechts das Pult der Phase. Alles steht immer offen da, nichts verdeckt etwas. | Die 3D-Modelle bleiben klein.
*Große Bühne | Die Kamera fährt vom Regal zum Markt und zur Karte. Deine Leiste hebt sich bei Bedarf. | In Auktion und Brennstoff siehst du die Karte nicht.
Tischrunde | Jeder Gegner hat seinen Platz mit allen Werken und Lagern. Die Mitte gehört der Phase. | Die Mitte wird eng.
Karte mit Schublade | Die Karte füllt den Schirm. Die Phase kommt als Schublade von rechts. | Phasen und Gegner stehen schmal.
gegner: Gegner: Wie siehst du, was die anderen haben? > Informationen über Gegner müssen zum neuen Layout passen.
*Leiste, dann Akte | Oben immer Reihenfolge, Geld und Städte. Antippen öffnet Werke, Lager und Einkommen. | Nur ein Gegner auf einmal.
Immer offen | Vier Karten mit allen Werken und Vorräten stehen dauernd da. | Karte und Markt werden kleiner.
Vergleich | Eine Tabelle fährt herunter: Geld, Städte, Einkommen und Lager aller fünf nebeneinander. | Verdeckt kurz das Spiel.
Da, wo es zählt | Beim Bieten siehst du ihr Limit, beim Kaufen ihren Bedarf, beim Bauen ihr Geld an der Stadt. | Du siehst nur, was gerade passt.
wechsel: Phasenwechsel: Wie geht es zur nächsten Phase? > Der Flow zwischen den Phasen soll stimmen.
*Bilanz, dann weiter | Eine Karte zeigt, wer was gekauft hat. Du kannst zurücknehmen oder weitergehen. | Ein Tipp mehr pro Phase.
Der Tisch wechselt | Der Markt fährt in den Tisch, die Karte kommt herauf. | Braucht zwei Sekunden.
Laufband | Es geht sofort weiter. Was alle gekauft haben, läuft oben durch. | Leicht zu übersehen.
Farbwand | Eine rote Fläche mit Ziffer und Namen wischt über das Bild. | Unterbricht vier Mal pro Runde.
schild: Schild am Werk: Was steht an deinem Kraftwerk? > Preis fehlt, alle Lagerplätze immer zeigen, mehr Tiefe, edler.
Kurz und klar | Städte, alle Plätze mit Reserve, Preis je Einheit und ein Satz, was fehlt. | Gekaufter Preis steht nicht da.
Tankuhr | Der Zeiger zeigt, wie viele Runden dein Vorrat reicht. | Zählen dauert länger als bei Plätzen.
*Volle Auskunft | Dazu: was es gekostet hat, was eine Runde kostet und was es dir einbringt. Die Werte sind Beispiele. | Braucht den meisten Platz.
#karte
grenze: Spielgebiet: Woran siehst du, was nicht mitspielt? > Schwer zu erkennen. Miniatur-Globus prüfen.
*Versenkt | Die Region sinkt in den Tisch, bis nur ihr Umriss als Schatten bleibt. Keine Städte mehr darauf. | Der Umriss ist noch zu sehen.
Weggehoben | Die Region wird vor dem Spiel vom Tisch genommen. | Das Land wirkt angeschnitten.
Mit Globus | Ein Globus dreht sich zum Land, dann sinkt die Region. Er bleibt als kleines Modell stehen. | Der Globus nimmt der Karte Platz.
Blanke Platte | Die Region bleibt liegen, aber weiß, leer und beschriftet. | Zieht den Blick auf sich.
preis: Kosten: Wie verstehst du Platz und Leitung schneller? > Kosten von Leitung und Stadt müssen schneller verständlich sein.
*Nur der Unterschied | Der Bauplatz kostet überall gleich und steht oben. Sonst siehst du nur die Leitung. | Den Gesamtpreis liest du rechts.
Auf der Karte | Platz steht an der Stadt, Leitung an der Leitung, die Summe daneben. | Städte lassen sich schlechter vergleichen.
Rechnung | Tippst du eine Stadt an, steht oben die Rechnung und was dir bleibt. | Die Liste wird kürzer.
#stadt
schnapp: Einrasten: Wie fühlt sich der Aufprall an? > Zu viele dünne Quadrate. Wuchtiger, magnetischer, befriedigender.
*Schwerer Schlag | Haus und Sockel ziehen sich an und fallen als eine Masse. Der ganze Tisch gibt nach. | Am lautesten von allen.
Vier Backen | Vier Stahlbacken klappen hoch und packen das Haus. | Die Backen bleiben sichtbar.
Welle im Stein | Der Schlag läuft als Welle durch die Karte, die Häuser hüpfen nacheinander. | Bewegt viel auf einmal.
Erst Abstoßen | Das Haus schwebt auf dem Magnetfeld, dreht sich um und wird dann gepackt. | Dauert am längsten.
licht4: Bauen im Licht: Wie kommt der Scheinwerfer dazu? > Spotlight-Elemente einbauen.
*Zwei Scheinwerfer | Zwei Stative fahren am Bauplatz hoch und leuchten ihn aus, der Rest wird dunkel. | Die Stative stehen auf der Karte.
Ein Kegel von oben | Ein Lichtkegel öffnet sich über dem Bauplatz wie auf einer Bühne. | Schlichter als die anderen.
Suchlichter | Zwei Strahlen wandern über die Karte, finden den Platz und bleiben stehen. | Der Anfang wirkt unruhig.
#auktion
himmel: Kommen und Gehen: Wie verlässt ein Kraftwerk den Markt? > Kraftwerke sollen in den Himmel verschwinden.
Lichtschacht | Ein Lichtstrahl fällt ein, das Werk steigt darin auf. Das neue kommt genauso herab. | Wirkt am wenigsten schwer.
*Am Haken | Ein Greifer kommt herunter, packt das Werk und zieht es hoch. | Dauert etwas länger.
Ballon | Ein Ballon in deiner Farbe trägt das Werk davon. | Verspielter als der Rest.
kran: Kranabbau: Wie verschwindet der Kran? > Der Abbau muss auch hochwertig aussehen.
*Zusammengelegt | Katze, Träger und Masten fahren Teil für Teil ein, dann klappt er als Karte zum Stapel zurück. | Dauert zwei Sekunden.
In den Tisch | Zwei Klappen öffnen sich, der Kran fährt hinunter, die Klappen schließen. | Der Tisch braucht eine Öffnung.
Abgeholt | Ein Seil hebt den ganzen Kran nach oben weg, wie die Kraftwerke. | Weniger zu sehen.
#stoff
markt: Markt: Wie sieht die Preisbahn ruhiger aus? > Zu viel Gelb und Gold, Namen feiner, Nachschub fehlt.
Stein in Stein | Kein Metall, nur Mulden im hellen Stein. Dunkle Mulden werden nächste Runde gefüllt. | Müll bleibt gelb.
Dunkles Bett | Die Einheiten liegen auf Schiefer, die Zahlen auf hellem Stein. | Kohle hebt sich weniger ab.
*Nachschub steht bereit | Rechts liegen schon die Einheiten für nächste Runde und fliegen dann an ihren Platz. | Die Bahn wird etwas schmaler.
Eigener Block | Jeder Stoff hat seinen Block mit Namen, Preis und Nachschub. | Preise stehen drei Mal da.
#lauf
runde: Neue Runde: Wie beginnt eine Runde?
*Podest | Die Häuser springen auf ihre neuen Stufen. Darunter Städte und größtes Werk. | Ein Tipp mehr pro Runde.
Nebenbei | Nur die Leiste oben sortiert sich um, eine Zeile sagt, wer beginnt. | Leicht zu übersehen.
Große Ziffer | Die Rundenzahl steht als Block aus dem Tisch auf, daneben Reihenfolge und Phasen. | Zeigt viel, was schon bekannt ist.
gebot: Bieten: Womit gibst du dein Gebot ab?
*Tasten | Minus 1, plus 1 und plus 5 wie heute, dazu dein Rest und das Geld der anderen. | Große Sprünge brauchen mehrere Tipps.
Schieber | Du ziehst den Rahmen auf den Preis. Was schon geboten ist, liegt dunkel. | Auf den Euro genau zielen ist schwerer.
Bis zu | Du nennst deine Grenze, das Spiel bietet für dich mit. | Du entscheidest nur einmal.
abgeben: Viertes Kraftwerk: Wie gibst du eins ab?
Aus der Reihe heben | Alle vier stehen da. Das angetippte hebt sich und fliegt weg. | Die Folgen stehen nur als Satz da.
Im Vergleich | Eine Tabelle zeigt für jedes Werk, was dir ohne es bleibt. | Weniger Modell, mehr Zahlen.
*Draufsetzen | Du ziehst das neue Werk auf das alte. Das alte weicht aus. | Ziehen ist weniger genau als Tippen.
zusehen: Züge der Rivalen: Wie siehst du, was sie tun?
*Kamera fährt mit | Jeder Bau wird kurz groß gezeigt, mit Name und Preis. Du kannst überspringen. | Dauert bei sechs Firmen.
Protokoll | Rechts schreibt eine Liste mit, die Karte bleibt ruhig. | Der Blick wechselt hin und her.
Alles auf einmal | Alle Züge landen zusammen, Schilder nennen Stadt und Preis. | Die Reihenfolge ist nicht zu sehen.
stufe: Stufe 2: Wie erfährst du, dass sich die Regeln ändern?
*Die Städte wachsen | Aus jeder Stadt fährt ein zweiter Platz heraus, als Welle über das Land. | Das kleinste Werk im Markt kommt nicht vor.
Karte aus dem Stapel | Eine Karte dreht sich um, daneben stehen die drei Änderungen. | Die Karte des Landes verschwindet kurz.
Ziffer über dem Land | Es wird dunkel, eine große 2 steht aus der Karte auf. | Verdeckt kurz die Mitte.
regelblatt: Regeln der Karte: Wo stehen Sonderregeln und Promokarten?
*Klammer an der Karte | Ein Schild links oben, antippen öffnet die Regel und zeigt die Stelle im Spiel. | Zu, solange du nicht tippst.
Schild am Ort | Die Regel steht als Tafel dort, wo sie wirkt, und klappt um, wenn sie eintritt. | Nicht jede Regel hat einen Ort.
Blatt vor dem Start | Alles steht vor Runde 1 auf einem Blatt, danach bleibt nur das Schild. | Vor dem Spiel ist viel zu lesen.
pause: Pause: Wie sehen Menü und Einstellungen aus?
*Schublade | Alles kommt von rechts, das Spiel bleibt dahinter zu sehen. | Am wenigsten besonders.
Schaltpult | Echte Tasten auf Schiefer. Was gilt, ist gedrückt und leuchtet. | Braucht für jede neue Einstellung Platz.
Unter dem Tisch | Das Brett dreht sich um, auf der Rückseite stehen die Einstellungen. | Du siehst das Spiel nicht mehr.
hilfe: Hilfe: Wie lernst du das Spiel?
*Lernspiel | Zwölf Schritte an einem echten Spiel. Ein Finger zeigt, wohin. | Dauert eine ganze Runde.
Finger drauf | Halte irgendetwas gedrückt, und es erklärt sich. | Muss man einmal wissen.
Regelheft | Ein Heft auf dem Tisch, die Modelle stehen auf den Seiten. | Lesen statt spielen.
geben: Weitergeben: Wie wechselt das iPad zum Nächsten?
*Farbige Wand | Der ganze Schirm wird zur Farbe des Nächsten, nichts ist zu verraten. | Ein Tipp mehr pro Zug.
Tisch dreht sich | Die Karte dreht sich einmal, dann sitzt der Nächste davor. | Dein Geld bleibt offen liegen.
Rahmen | Nur der Rand wechselt die Farbe, der Name steht kurz in der Mitte. | Beim Weitergeben leicht zu übersehen.
#ende
warnung: Kurz vor Schluss: Wie merkst du, dass dein Bau das Spiel beendet?
*Rennbahn | Alle Firmen stehen auf ihrer Bahn, du ein Feld vor Rot. Dann fragt das Spiel nach. | Unterbricht den Bau.
Gedrückt halten | Die Bautaste füllt sich erst rot. Loslassen bricht ab. | Der Stand der anderen fehlt.
Es wird Abend | Fehlt jemandem eine Stadt, wird das Licht warm und die Schatten lang. | Eine Stimmung, keine Rückfrage.
finale: Finale: Wie endet das Spiel? > Viel kreativer und vielleicht abstrakter.
*Türme aus Licht | Jede Stadt schickt ihr Licht los. Daraus wachsen fünf Türme, deiner zuletzt. | Die Karte verschwindet.
Schwebende Netze | Nur die Netze bleiben. Sie steigen auf fünf Ebenen, das beste ganz nach oben. | Am schwersten zu lesen.
Farbflut | Deine Farbe nimmt Region um Region, dann steht deine Zahl aus der Karte auf. | Die anderen verschwinden fast.
Sonnenaufgang | Alles wird dunkel, nur dein Netz leuchtet. Dahinter geht eine rote Sonne auf. | Die Punkte stehen nur klein unten.
tabelle: Auswertung: Was siehst du nach dem Finale?
Tabelle | Versorgt, Geld, Städte und Kraftwerke aller Firmen, daneben die Karte bei Nacht. | Am trockensten.
Verlauf | Eine Linie pro Firma zeigt, wann sich das Spiel entschieden hat. | Geld und Kraftwerke fehlen.
*Siegertreppe | Fünf Sockel, so hoch wie die versorgten Städte. Davor stehen die Kraftwerke. | Weniger Zahlen auf einen Blick.
danach: Danach: Wie geht es weiter?
Der Tisch wird leer | Städte und Leitungen gehen vom Brett, dein Ergebnis steht neben der Revanche. | Kein Rückblick.
Deine Sammlung | Das Spiel wird klein und kommt zu deinen anderen ins Regal. | Zeigt die Statistik nur nach und nach.
*Rückblick | Du ziehst durch alle Runden und siehst das Netz wachsen. Revanche steht darunter. | Statistik liegt eine Seite weiter.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
