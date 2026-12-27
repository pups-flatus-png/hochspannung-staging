/* Round 4, from the round 3 answers of 27 December (DEC-244 to DEC-247). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 3. */
export const KAPITEL = [['ober', 'Oberfläche'], ['karte', 'Karte'], ['stadt', 'Städte'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['ende', 'Ende']];
const T = `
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
#ende
finale: Finale: Wie endet das Spiel? > Viel kreativer und vielleicht abstrakter.
*Türme aus Licht | Jede Stadt schickt ihr Licht los. Daraus wachsen fünf Türme, deiner zuletzt. | Die Karte verschwindet.
Schwebende Netze | Nur die Netze bleiben. Sie steigen auf fünf Ebenen, das beste ganz nach oben. | Am schwersten zu lesen.
Farbflut | Deine Farbe nimmt Region um Region, dann steht deine Zahl aus der Karte auf. | Die anderen verschwinden fast.
Sonnenaufgang | Alles wird dunkel, nur dein Netz leuchtet. Dahinter geht eine rote Sonne auf. | Die Punkte stehen nur klein unten.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
