/* Round 3, from the round 2 answers of 27 December. One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 2. */
export const KAPITEL = [['karte', 'Karte'], ['stadt', 'Städte'], ['werk', 'Dein Pult'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['ende', 'Ende']];
const T = `
#karte
tisch: Tisch: Worauf liegt die Karte? > Viel zu ungemütlich und ablenkend.
*Ein Guss | Der Tisch ist aus demselben hellen Stein wie die Karte. Nichts lenkt ab. | Wirkt leer, wenn wenig gebaut ist.
Ruhige Eiche | Breite helle Dielen ohne Maserung, warm wie ein Esstisch. | Die Fugen laufen quer durch das Bild.
Filz mit Naht | Eine weiche Unterlage mit feiner Steppnaht, wie auf einem Spieltisch. | Die Karte bekommt einen festen Rand.
Passepartout | Leinen in einem Elfenbeinrahmen, die Karte liegt darin wie ein Bild. | Der Rahmen kostet am meisten Platz.
tafel: Preistafel: Wie siehst du, was eine Stadt kostet? > Säulen und Tafel, aber es muss sich hochwertiger anfühlen.
*Messingschieber | Eine gefräste Tafel. Tippst du eine Stadt an, gleitet ein Messingschieber auf ihre Zeile. | Platz und Leitung stehen nicht getrennt da.
Preisbarren | Je Stadt ein Barren: Der graue Teil ist der Bauplatz, der Messingteil die Leitung. | Sechs Barren sind viel auf einmal.
Zahl auf der Säule | Der Preis liegt auf jeder Säule. Die Tafel zeigt nur die gewählte Stadt, Münze für Münze. | Zum Vergleichen schaust du auf die Karte.
#stadt
schnapp: Einrasten: Wie rastet das Haus auf dem quadratischen Sockel ein? > Die Premium-Animation aus dem heutigen Spiel fehlt.
*Wie heute, nur schwerer | Drei Lichtrahmen ziehen sich zu, das Haus zittert, hält still und schlägt ein. | Sehr nah am heutigen Spiel.
Der Sockel kommt entgegen | Der Sockel fährt hoch, fängt das Haus auf und sinkt mit ihm zurück. | Dauert etwas länger.
Etage für Etage | Jede Etage rastet einzeln ein, immer schneller. | Viele Schläge, wenn du mehrere Städte baust.
Magnetfeld | Feine Messingnadeln richten sich auf das Haus aus, bevor es fällt. | Auf der ganzen Karte sind die Nadeln winzig.
bauen: Kamera: Wie erlebst du den Bau einer Stadt? > Filmischer und schöner, mehr Befriedigung beim Einrasten.
Fahrt an der Leitung | Die Kamera fliegt tief an der neuen Leitung entlang bis zum Bauplatz. | Du verlierst kurz den Überblick.
Im Kreis, in Zeitlupe | Die Kamera umrundet das Haus, der Einschlag läuft langsam. | Bei jeder Stadt wäre das zu viel.
Scheinwerfer | Der Raum wird dunkel, nur der Bauplatz leuchtet. Mit dem Einschlag kommt das Licht zurück. | Der Wechsel ist stark, wenn er oft kommt.
*Hin und zurück | Von der ganzen Karte nah heran, Einschlag, wieder zurück. | Die Fahrt braucht gut drei Sekunden.
hof: Gemeinsam: Wie wirkt die Stadt schon mit zwei Firmen fertig? > Der Hof passt erst zur dritten Firma, mit zweien wirkt er unfertig.
*Brücke, dann Hof | Zwei Firmen verbindet eine Brücke. Kommt die dritte, stellen sich alle um einen Hof. | Die Häuser rücken beim dritten Bau um.
Verzahnte Flügel | Zwei Flügel und zwei helle Zwischenbauten bilden schon einen fertigen Hof. | Die hellen Teile gehören niemandem.
Gemeinsames Dach | Ein heller Dachrahmen fasst alle Häuser zusammen. | Verdeckt ein wenig von den Dächern.
licht: Licht: Wie geht in der Stadt das Licht an? > Die explodierenden Quadrate wirken billig.
*Läden öffnen sich | Lamellen fahren hoch, Etage für Etage, dahinter brennt Licht. | Aus der Ferne sieht man nur das Ergebnis.
Zimmer für Zimmer | Die Fenster gehen einzeln an, in einem festen Rhythmus. | Braucht am längsten.
Licht fällt heraus | Die Fenster werfen helle Felder auf Sockel und Boden. | In dichten Städten überlagern sich die Felder.
Das Haus atmet auf | Die Etagen heben sich, Licht quillt hervor, dann setzen sie sich wieder. | Das Haus bewegt sich noch einmal, obwohl es schon steht.
andocken: Anschluss: Wie docken Kabel und Sockel an? > Kabel und Sockel müssen physikalisch logisch und genau andocken.
*Stahlbock mit Klemmen | Ein Bock klappt am Sockelrand auf. Die Kabel klemmen unter die Isolatoren und straffen sich. | Der Bock steht vor dem Haus.
Stecker | Zwei Stecker fahren in gefräste Buchsen und verriegeln mit einer Drehung. | Das Kabel kommt sehr tief an.
Mast auf eigener Platte | Der letzte Mast schiebt eine Messingzunge in den Sockel, zwei Bolzen sichern sie. | Braucht neben der Stadt mehr Platz.
#werk
zahl: Zahlen: Welche Zahl steht wo am Kraftwerk? > Die Zahlen konkurrieren um die Aufmerksamkeit.
Leuchtziffer | Groß steht nur, wie viele Städte das Kraftwerk versorgt. Die Nummer ist klein eingraviert. | In der Auktion brauchst du die Nummer als Mindestgebot.
Namensschild | Das Modell bleibt frei. Ein Schild davor trägt Städtezahl und Lichter. | Etwas tiefer, braucht mehr Platz.
*Die Zahl wechselt | Im Markt steht groß der Preis. Gehört es dir, dreht es sich und zeigt die Städte. | Du musst lernen, dass sich die Bedeutung ändert.
konsole: Dein Pult: Wo siehst du deine Kraftwerke in jeder Phase? > Wie sehe ich meinen Park dauerhaft und nicht erst nach einer Aktion?
*Vorn, immer da | Dein Pult steht in Auktion, Brennstoff und Bau an derselben Stelle. Dahinter wechselt die Bühne. | Die Karte wird etwas kleiner.
Rechts, immer da | Dein Pult steht rechts, die Karte behält ihre volle Höhe. | Die Kraftwerke stehen übereinander und werden kleiner.
Schmale Leiste | Eine flache Leiste vorn. Sie hebt sich, wenn sich etwas ändert oder du sie antippst. | In Ruhe sind die Modelle klein.
Mit den Gegnern | Vorn dein Pult, rechts die kleinen Parks der anderen mit Geld und Städten. | Am vollsten.
lesen: Ablesen: Wie sagt dir das Pult, was läuft und was fehlt? > Verwirrend. Bessere Details für strategische Entscheidungen.
Klartext | Unter jedem Kraftwerk steht „Läuft“ oder was fehlt und was es kostet. | Mehr Text als Modell.
Mulden und Häuser | Leere Mulden blinken gelb. Sind sie voll, leuchten die Häuser davor. | Die Summe musst du selbst bilden.
*Eine Städtereihe | Alle Kraftwerke speisen eine Reihe: So viele deiner Städte haben Strom. | Fehlender Brennstoff steht nur in den Mulden.
#auktion
regal: Regal: Wie stehen heutige und spätere Kraftwerke zusammen? > Nicht die dunklen Farben, es soll wie aus einem Guss wirken.
*Zwei Stufen | Eine Treppe aus Elfenbein: vorn kaufen, oben später. Der Stapel gehört dazu. | Die obere Reihe ist kleiner.
Vorn Podest, hinten Wanne | Die späteren stehen vertieft in einem Rahmen und rücken nach vorn. | Die vordere Reihe verdeckt etwas.
Rund um den Stapel | Alle stehen auf einer runden Platte, der Stapel in der Mitte. | Zwei gebogene Reihen vergleichen sich schwerer.
wirkung: Karten: Wie zeigt „Rohstoffmangel“, was passiert? > Karte wird Modell, dazu soll man die Wirkung sehen.
*Kran | Die Karte klappt zu einem Kran auf, der drei Kohle wegholt. | Der längste der drei Filme.
Güterwagen | Aus der Karte wird ein Wagen. Er lädt die Kohle und fährt davon. | Die Schienen brauchen Platz hinter dem Markt.
Deckel | Die Karte schlägt auf das Fach. Wenn sie sich hebt, ist die Kohle weg. | Am knappsten erzählt.
kreis: Bieterkreis: Wie siehst du, wer führt und wer dran ist? > Noch nicht ganz.
*Zeiger und Reihenfolge | Ein Zeiger wandert zum Nächsten. Außen steht fest, wer in der Spielerreihenfolge wo steht. | Zwei Ringe mit Zahlen.
Halbkreis | Du sitzt vorn, die anderen gegenüber. Eine Marke wandert, unten steht, wer danach kommt. | Weniger Kreis, mehr Tisch.
Der Kreis wird enger | Wer passt, verlässt den Kreis, die anderen rücken zusammen. | Die Plätze verschieben sich.
#stoff
stege: Drei oder vier: Was, wenn auf einem Preis mal vier und mal zwei liegen? > Was passiert, wenn mal 4 und mal 3 Einheiten je Steg liegen?
Der Platz wächst mit | Das Feld ist so breit, wie Einheiten hineinpassen. Hier Indien: Kohle 4, dann 3, dann 2. | Die Preise stehen ungleich weit auseinander.
*Gleich breit, mit Mulden | Mulden zeigen, wie viele hineingehören und was schon verkauft ist. | Bei vier Einheiten wird es eng.
Zweierblöcke | Die Einheiten liegen in zwei Reihen, vier sind ein volles Quadrat. | Der Markt wird tiefer.
nachschub: Nachschub: Wie füllt sich der Markt auf? > Zu plump. Zwei Preisleisten verwirren, die Schrift wirkt billig.
*Hebebühne | Links steht, wie viel kommt. Die Einheiten steigen lautlos aus dem Boden, der Zähler geht auf null. | Vor der Runde siehst du nur die Zahl.
Schon zu sehen | Gelbe Rahmen zeigen die ganze Runde, wo Nachschub kommt. Dann hebt er sich. | Mehr Linien im Markt.
Greifer | Ein Träger bringt jede Sorte von links und setzt sie ab. | Braucht freien Platz links.
#ende
finale: Finale: Wie endet das Spiel? > Viel filmischer und spannender.
Stromausfall | Alles wird dunkel. Netz für Netz kommt zurück, die Kamera ist dabei. Der Sieger kommt zuletzt. | Wer weit hinten liegt, ist zuerst dran.
*Flug durchs Siegernetz | Die Kamera fliegt die Leitungen des Siegers ab. Jede Stadt geht an und zählt. | Die anderen sieht man erst am Schluss.
Das ganze Spiel noch einmal | Runde für Runde wächst das Netz im Zeitraffer durch Tag und Nacht. | Dauert mit der Rundenzahl länger.
Skyline | Die Städte fahren auf Türmen hoch, der Sieger am höchsten. | Türme gibt es sonst nirgends im Spiel.`;
export const F = [], O = {}; { let g = '', q = null, n = 0; for (const l of T.trim().split('\n')) { if (l[0] === '#') { g = l.slice(1); continue; } const m = l.match(/^([a-z]+): ([^:|]+): ([^|>]+) > (.+)$/); if (m) { q = { id: m[1], g, t: m[2], q: m[3], deins: m[4] }; F.push(q); O[q.id] = {}; n = 0; continue; } const [t, i, d] = l.replace(/^\*/, '').split(' | '); O[q.id]['ABCDE'[n++]] = { t, i, d, r: l[0] === '*' }; } }
export const rec = (q) => Object.keys(O[q]).find((o) => O[q][o].r), PASST = ['passt', 'fast', 'nicht ganz'];
