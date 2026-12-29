/* The questions of round 9. First what was marked in round 8, then how a country's rules are shown, then every special rule of the 19 maps, then moments of the whole board. * is the recommendation. */
export const KAPITEL = [['brett', 'Aus Runde 8'], ['land', 'Landesregeln'], ['sued', 'Südost'], ['insel', 'Inseln'], ['europa', 'Europa'], ['markt', 'Märkte'], ['ganz', 'Ganzes Brett']];
const T = `
#brett
rechts: Rechte Seite: Wie bekommt sie mehr Luft? > „Rechte Seite könnte etwas entzerrt werden, wirkt gedrängt.“
*Gleiche Breite, gleiche Lücken | Stapel, Auktion und Markt sind gleich breit und haben gleich viel Abstand. | Unten rechts bleibt eine freie Fläche.
Der Stapel zieht nach unten | Oben die Auktion, unten rechts der Stapel, dazwischen Luft. | Neue Werke kommen von weiter her.
Breitere Spalte | Die Matten werden schmaler, rechts wird alles größer. | Die Matten der Rivalen verlieren etwas Platz.
gegnerstoff: Brennstoff der Rivalen: Wie bekommt er auf ihrer Matte mehr Platz? > „Rohstoffe müssen mehr Platz haben auf der Gegnermatte.“
*Eine Rinne über die ganze Breite | Jedes Stück liegt einzeln, nach Werken gruppiert. | Bei sehr vollem Lager wird es eng.
Häufchen mit Zahl | Je Sorte höchstens drei Stück, daneben die Menge. | Du siehst nicht, zu welchem Werk es gehört.
In die Höhe gestapelt | Bis zu drei übereinander, dafür große Stücke. | Verdeckte Stücke muss man abschätzen.
klappinstrument: Klappe: Womit vergleichst du alle fünf Spieler? > „Not sure the dial is the right instrument choice.“
*Säulen | Geld, Städte und Strom als Säulen in den Farben der Firmen. | Genaue Zahlen sind klein.
Schieber auf Stahl | Jede Firma ist ein Stein auf einer Messlatte. | Steine können dicht beieinander stehen.
Zählwerk | Alle Werte als Zahlen auf schwarzen Rollen. | Vergleichen dauert länger als bei Säulen.
klappbau: Klappe: Wie ist sie mit der Matte verbunden? > „Die Klappe schwebt etwas odd über der Matte, muss sich hochwertiger anfühlen.“
Stahlscharnier | Ein Scharnier über die ganze Breite hält sie sichtbar fest. | Sie verdeckt kurz die Matte dahinter.
Schublade | Sie gleitet auf zwei Schienen seitlich heraus. | Sie liegt kurz über dem Kartenrand.
*Aus dem Schlitz | Ein Blatt fährt hinten aus der Matte hoch. | Braucht einen Schlitz in jeder Matte.
rennruhe: Städterennen: Wie wird es ruhiger und passt zur oberen Kante? > „Zu unruhig, needs to be more aligned with the top without being too busy.“
*In der Leiste | Die Steine laufen direkt unter den Phasen, so breit wie diese. | Die Leiste wird etwas tiefer.
Nur eine Linie | Eine feine Linie, die Steine und zwei Marken. | Einzelne Schritte musst du schätzen.
Am Kartenrahmen | Die Steine laufen auf der oberen Stahlschiene der Karte. | Rückt näher an die Karte heran.
markterklaert: Auktion: Wie erklärt sie, was jetzt und was später zu haben ist? > „Kleine Erklärung mit aktuellem und zukünftigem Markt on the side.“
*Stahlschilder am Rand | „Jetzt“ und „Später“ stehen links neben ihrer Reihe. | Die Werke werden dafür ein wenig kleiner.
Kurze Sätze | „Jetzt zu haben“ und „Rückt später nach“ direkt an den Reihen. | Text, den du nach drei Runden nicht mehr brauchst.
Pfeil mit Marke | Ein Pfeil zeigt von hinten nach vorn, die Marke fährt beim Nachrücken mit. | Muss man einmal gesehen haben.
kostenklar: Heute und nachher: Wie zeigen wir die Kosten für Brennstoff klar? > „Finde die Darstellung der Kosten für Rohstoff verwirrend.“
Stücke im Markt | Die nötigen Stücke heben sich, darunter steht die Rechnung. | Der Blick geht an zwei Orte.
*Kleine Rechnung | Strom, Lohn, Brennstoff, Rest: links heute, rechts nachher. | Vier Zeilen zum Lesen.
Nur das Ergebnis | Eine Zahl: so viel mehr bleibt dir je Runde. | Der Weg dahin bleibt verborgen.
druck: Strom: Was passiert, wenn du ein Werk hinunterdrückst? > „Umgekehrt. Runterdrücken aktiviert das Kraftwerk.“
*Es rastet ein | Es bleibt unten, seine Fuge leuchtet, seine Städte gehen an. | Unten und oben sind nur ein kleiner Unterschied.
Der Brennstoff fällt hinein | Die Stücke rutschen vor deinen Augen in das Werk. | Dauert einen Moment länger.
Das Licht läuft los | Von deiner Konsole wandert es von Stadt zu Stadt. | Bei drei Werken viel Bewegung.
rueckedel: Rückgängig: Wie wirkt die Taste hochwertiger? > „Little bit more premium feel.“
*Stahltaste in schwarzer Fassung | Der Pfeil ist eingelassen, die Taste versinkt bündig. | Kühler als das Elfenbein ringsum.
Rändelrad | Ein Rad aus Elfenbein, das du zurückdrehst. | Drehen ist ungenauer als Drücken.
Stahlschieber | Du ziehst ihn nach links, er federt zurück. | Braucht mehr Platz in der Leiste.
meer: Schmale Länder: Was füllt den Platz neben Korea, Japan oder Italien?
Ein ruhiges Meer | Blaugrauer Stein mit feinen Wellen. | Blau ist auch die Farbe einer Firma.
*Der Rahmen rückt heran | Die Karte wird schmaler, Matten und Markt werden größer. | Das Brett sieht je nach Land anders aus.
Feine Gradlinien | Ein Netz aus Linien wie auf einer Landkarte. | Bleibt leerer Platz.
#land
landesplatz: Landesregel: Wo steht, was in diesem Land besonders ist?
*Eigene Ecke unten rechts | Ein kleines Modell, der Name und ein Satz. | Weit weg von der Stelle, an der die Regel wirkt.
Schild am betroffenen Stück | Es hängt am Markt, an der Karte oder an der Auktion. | Der Ort wechselt mit dem Land.
Zeichen in der Leiste | Ein Modell oben rechts, der Satz klappt darunter auf. | Klein, man muss es kennen.
landsuche: Länderwahl: Wie suchst du dir eines der 19 Länder aus?
*Alle 19 auf dem Brett | Du tippst eines an, es wächst zum Spielbrett. | Jedes Land ist anfangs klein.
Eines groß in der Mitte | Du blätterst, die Nachbarn schauen am Rand hervor. | Bis zum letzten Land ist es weit.
Nach Regeln sortiert | Drei Reihen: wo das Land die Regeln ändert. | Dein Lieblingsland musst du suchen.
regelstart: Spielbeginn: Wie erfährst du die Regeln des Landes?
*Das Brett macht es vor | Erst leuchtet der Norden, dann der Süden, dazu ein Satz. | Kostet ein paar Sekunden vor dem Start.
Drei Tafeln | Alles auf einmal, bevor es losgeht. | Schnell gelesen, schnell vergessen.
Erst wenn es zählt | Beim ersten Einkauf erscheint der Hinweis. | Zu spät, um dafür zu planen.
regelruf: Regel greift: Wie merkst du, dass eine Landesregel gerade wirkt?
*Das Stück leuchtet auf | Die Uranreihe bekommt einen warmen Rahmen, dazu ein Satz. | Danach ist nichts mehr zu sehen.
Ein Stempel | Er schlägt „Kein Uran“ unter die Reihe, und das bleibt stehen. | Laut für eine kleine Regel.
Ein Stahlschild fliegt hin | Es kommt aus der Ecke des Landes und bleibt liegen. | Braucht diese Ecke.
regelland: Nachschlagen: Was zeigt „Regeln“ in einem besonderen Land?
*Ein Blatt daneben | Die Regeln des Landes stehen zuerst. | Verdeckt den rechten Teil des Bretts.
Zettel am Ort | Jede Regel steht dort, wo sie gilt. | Bei vielen Regeln wird es voll.
Die Ecke kommt näher | Die Kamera fährt zur Ecke des Landes. | Nur Platz für zwei Sätze.
kartenwechsel: Neues Spiel: Wie kommt das nächste Land auf den Tisch?
*Es versinkt, das neue steigt auf | Region für Region. | Dauert etwa drei Sekunden.
Die ganze Platte wird getauscht | Links hinaus, von rechts herein. | Fährt kurz über Matten und Markt.
Das Brett klappt um | Wie eine Seite: vorn Deutschland, hinten Japan. | Wirft kurz einen großen Schatten.
#sued
mine: Uranmine: Wie sieht sie aus? Sie verkauft Uran und macht keinen Strom.
*Tagebau | Eine Grube in Stufen, unten liegt das Uran. | Flacher als die anderen Werke.
Förderturm | Stahlgerüst, ein Korb fährt auf und ab. | Feine Teile, klein schwer zu sehen.
Ader im Fels | Zwei graue Blöcke, dazwischen eine rote Schicht. | Erinnert weniger an ein Bergwerk.
minenort: Uranmine: Wo steht sie? Sie zählt nicht zu deinen drei Werken.
*Rechts neben deiner Konsole | Ein eigenes Feld mit deiner Farbe. | Nur Platz für eine Mine.
In der Ecke des Landes | Alle Minen des Spiels an einem Ort. | Weit weg von deinen Werken.
Hinter deinen Werken | Eine zweite, höhere Reihe. | Ragt in die Karte hinein.
uranverkauf: Uran verkaufen: Wie entscheidest du am Ende der Runde?
Es passiert von selbst | Der beste Preis leuchtet, das Uran fliegt hin, Geld kommt zurück. | Du kannst nicht auf einen besseren Preis warten.
*Zwei Tasten | „Verkaufen“ oder „Halten“ mit der fertigen Rechnung. | Jede Runde eine Frage mehr.
Ein Schieber | Er steht auf „Halten“, bis du ihn umlegst. | Leicht zu vergessen.
flach20: Fester Preis: Wie zeigt Australien, dass kein Anschluss mehr als €20 kostet?
*Ein Bogen durch die Luft | Das Kabel spannt sich über das Land zur neuen Stadt. | Verdeckt kurz andere Städte.
Ein Kabel am Boden | Es legt sich Stück für Stück durch die Wüste. | Kreuzt vorhandene Leitungen.
Münzen auf den Städten | Auf jeder dieser Städte liegt eine 20. | Nur sichtbar, wenn du baust.
co2: CO₂-Abgabe: Wie zeigt der Markt die €2 mehr ab Stufe 3?
*Neue Preise | Die Zahlen springen um und leuchten kurz auf. | Später sieht man nicht mehr, warum es teurer ist.
Schwarze Platte „+2“ | Sie liegt auf Kohle, Öl und Müll. | Du musst selbst rechnen.
Ein Block an der Seite | „CO₂“ steht neben den drei Reihen, die Preise stimmen schon. | Braucht Platz am linken Rand.
nordsued: Zwei Märkte: Wie wählst du zwischen Norden und Süden?
*Deine Seite hebt sich | Die andere bleibt unten und wird grau. | Der Markt wirkt kurz geteilt.
Ein Deckel schließt die andere | Du siehst sofort, was für dich zu ist. | Die Preise darunter sind verdeckt.
Nur Licht | Deine Preise leuchten, die anderen werden grau. | Weniger deutlich.
nordleer: Kein Uran im Norden: Was steht an der leeren Stelle?
Rauer Stein | Ein geriffelter Block ohne Zahlen. | Sagt nicht, warum.
*Schild „Nur im Süden“ | Eine verschraubte Stahlplatte. | Etwas mehr Text auf dem Markt.
Uran über die ganze Breite | Die Reihe läuft durch, die Naht endet darüber. | Sieht aus, als gäbe es Uran auf beiden Seiten.
korrest: Nachschub in Korea: Wie zeigen wir, dass der Norden zuerst gefüllt wird?
*Stück für Stück | Erst fallen die Stücke im Norden, dann im Süden. | Dauert am längsten.
Zwei Tabletts | Eines für jede Seite, nacheinander. | Verdeckt kurz die unterste Reihe.
Licht zeigt die Seite | Die Preise leuchten auf, die Reihe ist gefüllt. | Man sieht nicht, wie viel dazukam.
reihum: Indien, Brennstoff: Wie siehst du, wer als Nächster ein Stück nimmt?
Ein roter Reiter | Er fährt an den Matten entlang. | Klein am Rand.
*Die Matte hebt sich | Wer dran ist, steht höher und leuchtet. | Bei schnellen Zügen viel Bewegung.
Ein Zeiger in der Ecke | Er dreht sich von Firma zu Firma. | Weit weg von den Matten.
preisdeckel: Indien, Preisdeckel: Wie zeigen wir, was zu teuer ist und gesperrt bleibt?
*Steinblöcke | Sie liegen auf den teuren Feldern und rücken mit jeder Stufe weg. | Was darunter liegt, sieht man nicht.
Kleiner und grau | Gesperrte Stücke schrumpfen, ihre Preise werden dunkel. | Leicht mit „fast leer“ zu verwechseln.
Rote Schranke | Eine Grenze in jeder Reihe, oben steht der Höchstpreis. | Vier Schranken stehen nicht auf einer Linie.
blackout: Indien, Stromausfall: Wie kündigt er sich an, wenn alle zu viel bauen?
*Zehn Sicherungen | Mit jeder neuen Stadt geht eine an, die elfte ist rot. | Steht in der Ecke.
Der Kartenrahmen füllt sich | Er glüht immer weiter hoch und wird rot. | Keine genaue Zahl.
Eine große Zahl | Sie zählt bis zehn, danach fliegen die Münzen weg. | Eher Anzeige als Gegenstand.
#insel
sprung: Freisprung: Wie springst du in Japan einmal kostenlos in eine andere Stadt?
Eine Marke | Sie liegt am Kartenrand, du schickst sie los, dann ist sie weg. | Braucht einen eigenen Platz.
*Dein Haus springt | Im Bogen über die Karte, die Bahn verblasst. | Man sieht vorher nicht, dass es geht.
Die Startstädte leuchten | Alle möglichen Ziele zeigen ihren Namen. | In der Mitte stehen vier dicht zusammen.
engestadt: Enge Städte: Wie sieht eine Stadt mit nur zwei Plätzen aus?
*Schmaler Sockel | Zwei Plätze nebeneinander, beide Preise dran. | Etwas breiter als normale Städte.
Verstellter Platz | Ein Stahlzylinder steht auf dem dritten Platz. | Wirkt wie ein eigenes Gebäude.
Runder Sockel | Enge Städte sind rund, die anderen eckig. | Muss man lernen.
insel: Inseln: Wie beginnt dein zweites Netz auf der anderen Insel?
*Eine Fähre | Sie bringt dein Haus über das Meer. | Dauert zwei Sekunden.
Ein Seekabel | Es legt sich auf den Meeresboden. | Sieht aus wie eine normale Leitung.
Eine Brücke | Sie baut sich Stück für Stück hinüber. | Bleibt groß im Bild.
tiefkarte: Stufe-3-Karte: Wie zeigt der Stapel, dass sie als dritte von unten liegt?
*Rote Kante | Eine dünne rote Linie im Stapel. | Aus der Ferne klein.
Die Karte schaut heraus | Sie liegt schräg, ihr roter Rand steht über. | Der Stapel wirkt unordentlich.
Messlatte daneben | Ein Strich je Karte, der dritte ist rot. | Ein Teil mehr auf dem Brett.
#europa
wien: Wien: Wie merkst du, dass Müll für dich €1 weniger kostet?
*Deine Preise | Die Zahlen der Müllreihe ändern sich und werden grün wie du. | Nur in deinem Zug zu sehen.
Ein Euro kommt zurück | Nach jedem Kauf fliegt eine Münze zu dir. | Vorher rechnest du mit dem alten Preis.
Schild „−1 Wien“ | Es hängt in deiner Farbe an der Reihe. | Du musst selbst abziehen.
atomnein: Uranverbot: Wie erfährst du, dass du dieses Werk nicht kaufen darfst?
Zeichen auf der Karte | Die Regionen färben sich und tragen ein Verbotszeichen. | Verdeckt kurz Städte.
Ein Schloss am Werk | Ein Stahlbügel hält das Uranwerk fest. | Sagt nicht, was dir fehlt.
*Der Ausweg leuchtet | Deine Städte sind rot umrandet, die erlaubten Regionen leuchten. | Viel Farbe auf einmal.
atomfrei: Uran wird frei: Was passiert, wenn du die erste erlaubte Stadt baust?
*Das Schloss springt auf | Der Bügel öffnet sich und fällt weg. | Passt nur, wenn es vorher ein Schloss gab.
Ein Funke läuft hinüber | Von der neuen Stadt zum Uranwerk, dort geht das Licht an. | Kreuzt das halbe Brett.
Das Werk steigt auf | Es stand versenkt und kommt auf die Höhe der anderen. | Leise, leicht zu übersehen.
regionalwerk: Nordeuropa: Wie erkennst du Werke, die zu einer Region gehören?
Eine Fahne | Sie trägt die Farbe der Region. | Verdeckt das Werk dahinter.
*Ein farbiger Sockel | Das Werk steht auf der Farbe seiner Region. | Eine Farbe mehr in der Auktion.
Farbige Kante | Die Karte dreht sich um, ihre Vorderkante trägt die Farbe. | Regionen und Firmen haben ähnliche Farben.
grenzstadt: Grenzstädte: Wie öffnen sich Basel, Straßburg und die anderen in Stufe 2?
*Eine Schranke geht hoch | Rot und weiß, neben jeder Grenzstadt. | Bleibt danach stehen.
Ein Deckel gleitet zur Seite | Darunter kommt der Bauplatz hervor. | Der Deckel liegt neben der Stadt.
Der Platz steigt auf | Er lag dunkel im Boden und wird hell. | Vorher kaum zu sehen.
spaetreihe: Neue Reihenfolge: Wie ordnen sich die Matten nach der Auktion?
*Alle gleiten zugleich | Sie heben sich leicht und fahren aneinander vorbei. | Kurz ein Gedränge.
Eine nach der anderen | Jede fährt hinaus und an ihrem Platz wieder herein. | Dauert länger.
Versenken und auftauchen | Alle gehen unter und kommen neu geordnet hoch. | Man sieht nicht, wer wohin ging.
#markt
werkgeht: Werk verschwindet: Wie verlässt das kleinste Werk die Auktion?
*Eine Klappe öffnet sich | Es kippt nach unten weg. | Dunkles Loch im Elfenbein.
Es fliegt davon | Im Bogen über den Rand. | Verdeckt kurz die Tasten.
Zurück zur Karte | Das Modell sinkt ein, die Karte geht unter den Stapel. | Sieht aus, als käme es wieder.
oekostapel: Iberien: Wo warten die drei Ökowerke bis Stufe 2?
Hinter einer Stange | Als Modelle neben dem Stapel, die Stange hebt sich. | Drei Werke mehr im Blick.
Grüne Karten unter dem Stapel | Nur ihr Rand schaut heraus. | Man sieht nicht, welche Werke es sind.
*Offene Karten mit Schild | Nummern und „Ab Stufe 2“. | Keine Modelle.
erstpass: Russland: Wie warnen wir dich, dass dein Passen ein Werk hinauswirft?
*Eine rote Linie | Sie verbindet das Werk mit der Taste „Passen“. | Rot ist auch die Farbe zum Bieten.
Schild „Geht weg“ | Es liegt vor dem kleinsten Werk. | Verdeckt fast dessen Vorderkante.
Das Werk zittert | Solange du noch nicht gepasst hast. | Unruhig bei langem Nachdenken.
reihenlos: China: Was passiert mit dem Platz, wenn es keinen Zukunftsmarkt gibt?
Vier große Werke | Zwei Reihen zu zweit, alle größer. | Sieht aus wie zwei Reihen mit Zukunft.
Eine Stahlplatte schließt ihn | Vorn alles wie gewohnt. | Verschenkter Platz.
*Bühne für das gewählte Werk | Was du antippst, steht hinten groß. | Vorn bleibt ein Loch.
leerplatz: China: Was steht dort, wo ein Werk verkauft wurde?
*Eine leere Mulde | Am Ende der Runde wächst das neue Werk heraus. | Sagt nicht, dass etwas kommt.
Eine verdeckte Karte | Sie wartet und dreht sich am Ende um. | Man möchte sie antippen.
Die Lücke schließt sich | Neben dem Stapel steht, wie viele warten. | Alle Werke verrutschen.
fuenfter: Benelux: Wie zeigt das Ökowerk auf Platz fünf, dass du es sofort kaufen kannst?
Es steht höher | Ein grüner Sockel hebt es aus der hinteren Reihe. | Bleibt hinten.
*Es kommt nach vorn | Fünf in der vorderen Reihe. | Alle vorn werden kleiner.
Grüner Rahmen mit „Jetzt“ | Es bleibt, wo es ist. | Ein Zeichen mehr.
schutzwerk: Québec: Wie zeigen wir, dass Ökowerke nie verschwinden?
*Verschraubt | Vier Stahlschrauben halten den Sockel. | Klein im Ganzen.
Im Stahlrahmen | Eine Fassung an drei Seiten. | Wirkt eher gesperrt als geschützt.
Grüner Sockel | Er leuchtet, wenn das Werk eigentlich gehen müsste. | Erklärt sich erst dann.
biogas: Brasilien: Wie sieht Biogas aus? Es ersetzt den Müll.
Ballen mit grünem Deckel | Fast wie Müll, nur mit Grün. | Leicht zu verwechseln.
*Gebündeltes Zuckerrohr | Drei grüne Stangen mit gelbem Band. | Kleinteiliger als die anderen Stücke.
Gärkuppel | Grüne Kuppel auf Stahl. | Ähnelt dem Öko-Grün der Werke.
gasform: Nordamerika und Europa: Wie sieht Erdgas aus?
Gasflasche | Gelb mit Ventil. | Erinnert an Camping.
*Kugeltank | Eine gelbe Kugel mit schwarzem Ring. | Rundlich wie das Öl.
Rohrstück | Gelbes Rohr mit zwei Stahlflanschen. | Liegt flacher als alles andere.
neunwerke: Europa: Wie stehen neun Werke statt acht?
*Vier vorn, fünf hinten | Alles wie gewohnt, hinten etwas enger. | Hinten werden die Werke kleiner.
Drei Stufen | Vier, zwei, drei. | Mehr Höhe, mehr Unruhe.
Hinten nur Karten | Nummer, Brennstoff und Städte flach. | Die Modelle der Zukunft fehlen.
beiseite: Nordamerika: Wo liegt das Werk, das als Erstes nachkommt?
*Quer auf dem Stapel | Man sieht, dass es besonders ist. | Sieht kurz nach Versehen aus.
Auf eigenem Platz | Daneben steht „Wartet“. | Ein Feld mehr.
Geklammert auf dem Stapel | Zwei Stahlkanten halten es. | Unauffällig.
#ganz
paris: Frankreich: Wie zeigt die Karte, dass Paris immer dabei ist?
*Verschraubt | Die Mitte steht schon oben, vier Schrauben halten sie. | Klein auf der großen Karte.
Stahlring um Paris | Die Stadt ist gefasst. | Könnte wie ein Bonus wirken.
Warmes Licht | Paris leuchtet, während ihr die anderen wählt. | Licht heißt sonst Strom.
uranaus: Deutschland und Italien: Wie zeigt der Markt, dass Uran nicht mehr nachkommt?
*Ein Deckel rückt nach | Mit jedem Kauf schließt er mehr von der Reihe. | Verdeckt die billigen Preise.
Stopfen | Jeder leere Platz wird einzeln verschlossen. | Viele kleine Punkte.
Tafel „Übrig“ | Sie zählt die letzten Stücke. | Eine Zahl mehr auf dem Markt.
stufezwei: Stufe 2: Wie öffnet sich überall der zweite Platz?
*Eine Welle | Sie geht von der Stadt aus, die Stufe 2 ausgelöst hat. | Am Rand kommt sie spät an.
Region für Region | Jede leuchtet kurz und zeigt „×2“. | Dauert am längsten.
Ein Stahlbalken fährt darüber | Von links nach rechts, dahinter ist alles größer. | Wirkt wie eine Maschine.
stromwelle: Strom: Wie geht das Licht auf der ganzen Karte an?
*Durch die Leitungen | Es läuft von der ersten Stadt jeder Firma nach außen. | Bei allen fünf zugleich.
Firma für Firma | Erst leuchtet die Matte, dann ihr Netz. | Fünfmal warten.
Vom Rand her | Eine Front zieht von deiner Konsole nach oben. | Folgt nicht den Leitungen.
ganzerunde: Eine volle Runde: Wie führt dich das Brett von Phase zu Phase?
*Das nächste Stück hebt sich | Auktion, Markt und Konsole steigen auf, wenn sie dran sind. | Die Karte selbst hebt sich nicht.
Eine warme Fuge | Licht rund um das Stück, das jetzt zählt. | Auf hellem Grund zart.
Ein roter Rahmen wandert | Er gleitet von Stück zu Stück und passt sich an. | Sehr deutlich, fast streng.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes(' | ')) { const [t, i, d] = z.split(' | ').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d: d.replace(/^Dagegen spricht:? ?/, ''), r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
