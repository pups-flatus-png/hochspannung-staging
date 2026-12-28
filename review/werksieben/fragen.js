/* Round 7, from the round 6 answers of 28 December (DEC-263 to DEC-270). One line per answer: title | what it does | what speaks against it. * marks my recommendation. „deins“ is what you wrote in round 6; a question without it closes a gap. */
export const KAPITEL = [['brett', 'Brett'], ['start', 'Start'], ['karte', 'Karte'], ['auktion', 'Auktion'], ['stoff', 'Brennstoff'], ['lauf', 'Dazwischen'], ['ende', 'Ende']];
const T = `
#brett
seiten: Seiten: Wie bekommen Auktion, Markt und Matten mehr Luft? > Seiten neben der Karte größer, damit es sich nicht so gedrängt anfühlt.
*Es wächst, was dran ist | Was du gerade brauchst, wird größer. | Das Brett bewegt sich bei jeder Phase.
Deine Matte wird flach | Eine Zeile, Karte und Seiten nehmen die Höhe. | Deine Werke sind kleiner.
Seiten klappen hoch | Links und rechts neigen sich zu dir wie Flügel. | Wirkt weniger wie ein flacher Tisch.
ziehstapel: Ziehstapel: Wie wird der Ziehstapel größer und wichtiger? > Der Ziehstapel kann größer sein.
*Große Karten neben der Stufe | So hoch, wie noch Karten da sind. Auf dem Rücken liegt das G. | Braucht rechts eigenen Platz.
Stapel im Brett | Nur die oberste Karte ist zu sehen, ein Aufzug hebt sie heraus. | Du siehst nicht, wie viele noch kommen.
Karten in der Schiene | Sie stehen hochkant wie in einer Kartei, die vorderste kippt heraus. | Unruhigere Form.
ring: Schiene für alle: Wie bleibt die Schiene ruhig, wenn fünf Firmen sie nutzen? > Wie sieht es mit mehreren Spielern aus? Too busy?
*Nur wer dran ist, hat Farbe | Die Linien der anderen ruhen als Stahl. | Fremde Wege liest du erst auf den zweiten Blick.
Eine Schiene für alle | Farbe gibt es nur dort, wo eine Linie hinein- und herausgeht. | Du siehst nicht, wer dazwischen liegt.
Fünf feine Rillen | Jede Firma hat immer dieselbe Rille. | Am vollsten, wenn alle fünf liegen.
rivalmatte: Rivalen lesen: Was siehst du auf den Matten der Rivalen? > Ich benötige noch Infos wie Cash und Städte, die für mich als Spieler strategisch relevant sind.
*Zwei große Zahlen | Geld und Städte stehen zwischen Haus und Werken. | Was sie versorgen können, musst du rechnen.
Reihe aus 15 Plätzen | Jede Stadt ist ein Klötzchen. Du siehst, wie nah das Ende ist. | Das Geld steht kleiner daneben.
Licht sagt, was läuft | Werke mit Brennstoff leuchten, die Summe steht daneben. | Licht hat dann zwei Bedeutungen.
mattinfo: Deine Zahlen: Wo stehen Geld, Städte und Strom bei dir? > Cash, Städte und so weiter sind für mich strategisch relevant.
*Immer dieselbe Zeile | Vier Zahlen, immer am selben Platz. | Eine Reihe mehr auf der Matte.
Zahl an der Sache | Jede Zahl liegt auf dem, was sie zählt. | Der Blick muss springen.
Klappe hinter der Matte | Anheben, und die ganze Rechnung klappt hoch. | Nur auf Wunsch zu sehen.
sechs: Sechs Spieler: Wie passen sechs Matten hin?
*Alle etwas flacher | Jeder bekommt gleich viel Platz. | Alles wird ein wenig kleiner.
Eine offen, Rest als Streifen | Antippen öffnet eine andere. | Du siehst nie alle Werke zugleich.
Wie Karten in der Hand | Die Matten überlappen und neigen sich zu dir. | Teile sind verdeckt.
signet: Das G: Wie sitzt das G in der Ecke? > Vielleicht eher das Grid Master G in die Ecke?
*Bündig eingelegt | Linie für Linie im Stein. Beim Start leuchtet es einmal auf. | Danach bleibt es still.
Stahlplakette | Eine eigene Mulde, wie das Schild eines Herstellers. | Ein weiteres Teil auf dem Brett.
Das G ist die Menütaste | Drücken hält das Spiel an. | Man muss es einmal erklärt bekommen.
tag: Tageslicht: Ändert sich das Licht im Lauf einer Runde?
Immer gleich hell | Alles bleibt jederzeit gleich gut lesbar. | Die Phasen fühlen sich ähnlich an.
Eine Runde ist ein Tag | Morgen bei der Auktion, Dämmerung beim Strom. | Farben wirken abends anders.
*Licht liegt, wo gespielt wird | Hell bleibt es überall, der Schwerpunkt wandert mit. | Feiner Unterschied.
#start
regelwort: Regeln beim Tippen: Wie erklärt sich eine eigene Regel? > Regeln müssen beim Klicken erklärt werden.
*Die Regel hebt sich | Sie bewegt sich, ein Satz steht darüber. | Nur Platz für einen Satz.
Die Karte zeigt es | Was die Regel meint, passiert direkt auf dem Land. | Nicht jede Regel lässt sich so zeigen.
Die Stufe dreht sich um | Auf der Rückseite steht alles, mit Beispiel. | Mehr zu lesen.
haupttaste: Haupttaste: Wie sieht die Haupttaste aus, ohne plump zu sein? > Der rote Button ist etwas zu plakativ und plump und nicht smart designy.
*Elfenbein mit roter Fuge | Rot liegt nur im Spalt und öffnet sich beim Drücken. | Fällt weniger auf.
Schieber aus Stahl | Hinüberschieben löst aus. Nichts passiert aus Versehen. | Langsamer als Drücken.
Taste in deiner Form | Sie trägt die Form deiner Firma. | Sieht bei jedem anders aus.
gleiche: Firmen gleich zeigen: Wie steht keine Firma über der anderen? > Sollte aber keine Hierarchie suggerieren wie jetzt.
Drehteller | Wen du antippst, der kommt nach vorn. | Hinten stehende sind kleiner.
*Ein Regal, sechs gleiche Fächer | Gleiches Licht, gleiche Höhe, gleiche Größe. | Ruhig, fast streng.
Sechseck aus Steinen | Der gewählte Stein steht als Haus auf. | Die Häuser siehst du erst nach dem Tippen.
zahlbrett: Spielerzahl: Wie wählst du die Spielerzahl am echten Brett? > Am echten Brett, fast.
*Leere Plätze antippen | Sie liegen blass da. Antippen, und die Firma dockt an. | Zwei Tipper für zwei Plätze.
Schieber mit fünf Rasten | Jede Raste bringt eine Firma. | Weniger direkt als die Plätze.
Häuser am Kartenrand | Die Karte zeigt gleich, wie groß das Spielfeld wird. | Erklärt mehr, wirkt voller.
stationen: Ablauf: Wie werden die fünf Stationen erwachsen? > Need higher design refinement. Looks too childish.
*Lineal aus Stahl | Fünf gravierte Marken, ein Schieber, deine Wahl bleibt stehen. | Nüchtern.
Fünf Schubladen | Die offene liegt im Licht, die anderen zeigen deine Wahl klein. | Nimmt mehr Höhe.
Das G entsteht | Jede Antwort zieht die Linie weiter, am Ende ist das G fertig. | Der Weg ist weniger gerade.
sonderwahl: Sonderkarten: Wie wählst du Sonderkarten vor dem Spiel?
*Sechs Modelle in Fächern | Antippen, und die Karte ist dabei. | Sechs Entscheidungen.
Drei fertige Sätze | Ohne, wenige oder alle. | Keine eigene Mischung.
In den Stapel schieben | Was du willst, schiebst du selbst hinein. | Dauert am längsten.
stromstart: Strom an: Wie geht das Spiel los? > Strom an, fast.
*Hauptschalter umlegen | Dann geht das Licht der Reihe nach von Platz zu Platz. | Eine Bewegung mehr.
Das G zuerst | Von dort läuft der Strom einmal um das Brett. | Du schaust nur zu.
Region für Region | Zuletzt geht dein Platz an. | Kein eigener Moment für die anderen.
#karte
weichlicht: Licht unter dem Haus: Wie wird das Licht unter dem Haus weich? > Keine vier Light Beams von den Ecken des Hauses?
*Runder, weicher Fleck | Er zieht sich zusammen und bleibt als Hauch. | Bleibt eine Lichtquelle mehr.
Nur im Spalt | Eine warme Linie zwischen Haus und Stein, die sich schließt. | Nur kurz zu sehen.
Aus den Fenstern | Was herausfällt, liegt auf dem Stein. | Bei Tag kaum zu sehen.
aufsetzen: Aufsetzen: Wie landet dein Haus ohne Podest? > Podest ist nicht wirklich notwendig.
*Zieht sich fest | Das letzte Stück schnappt wie ein Magnet zu. | Sehr kurz.
Passt genau hinein | Der Stein hat eine Mulde in deiner Form, die Fuge verschwindet. | Leere Plätze brauchen Mulden.
Vierteldrehung | Es sinkt drehend ein und rastet ein. | Dauert länger.
rangstadt: Drei Firmen: Wie siehst du, welche Firma zuerst da war? > Sollte es nicht hierarchisch sein, je nachdem, wann die Stadt angeschlossen wurde?
Ein Haus, drei Etagen | Unten der Gründer, jeder Spätere baut darauf. | Die Formen der Firmen werden kleiner.
*Drei Scheiben, gestuft | Links am höchsten der Gründer, dann je eine Stufe tiefer. | Die dritte ist recht niedrig.
Platz mit Preis | Alle sind gleich hoch, der Platz sagt, wer zuerst kam. | Drei Zahlen je Stadt.
erststadt: Erste Stadt: Wie findest du eine gute erste Stadt?
*Drei Vorschläge | Das Spiel sagt dazu, warum. | Nimmt Anfängern etwas Entdecken ab.
Das Land zeigt es | Je höher ein Platz, desto günstiger geht es weiter. | Muss man einmal verstehen.
Selbst suchen | Dein Haus hängt am Finger, die Wege antworten. | Keine Hilfe beim Vergleichen.
zweiwege: Zwei Wege: Wie wählst du zwischen zwei Wegen?
*Beide liegen da | Mit Preis. Der angetippte wird fest. | Mehr auf der Karte.
Immer der günstigste | Den anderen siehst du nur auf Wunsch. | Umwege aus Taktik sind versteckt.
Selbst ziehen | Du fährst die Linien nach, der Preis läuft mit. | Braucht eine ruhige Hand.
fremdbau: Rivale baut: Was siehst du, wenn ein Rivale baut?
*Du bleibst, wo du bist | Seine Matte wird hell, die Linie läuft, das Haus landet. | Weit weg ist es klein.
Kurzer Flug hin | Drei Sekunden nah dran, dann zurück. | Bei vier Rivalen viel Bewegung.
Vom Platz aus im Bogen | Das Haus fliegt von seiner Matte los. | Das Auge muss folgen.
vollestadt: Volle Stadt: Woran erkennst du eine volle Stadt?
*Rahmen aus Stahl | Er schließt sich um den Sockel: fertig. | Ein Teil mehr je Stadt.
Sockel versinkt | Es gibt nichts mehr zum Daraufstellen. | Leicht zu übersehen.
Zähler am Rand | Drei Stifte, alle drin. | Klein.
kartenah: Näher heran: Wie holst du die Karte groß? > Ebenso die Karte kann größer sein.
*Zwei Finger | Die Kamera fährt hinein, der Rest gleitet hinaus. | Deine Matte ist kurz weg.
Die Karte hebt sich | Sie kommt dir entgegen, der Rest bleibt liegen. | Sie verdeckt die Seiten.
Eine Region antippen | Nur diese Region kommt näher, mit Namen. | Kein Blick über die Grenze.
wettlauf: Rennen: Wie siehst du, wer dem Ende nah ist?
*Schiene mit Kerben | Fünf Steine wandern, die letzte Kerbe ist rot. | Eine Leiste mehr am Rand.
Turm an jedem Platz | Du vergleichst die Höhen auf einen Blick. | Türme verdecken Werke.
Erst wenn es eng wird | Ab drei Städten vor Schluss wächst eine rote Linie. | Vorher siehst du nichts.
#auktion
wache: Tasten im Warten: Wie liegen die Tasten da, bevor du dran bist? > Tasten sollten schon sichtbar sein, bevor ich dran bin.
*Tiefer und blasser | Lesbar bleiben sie. Bist du dran, steigen sie und die Fuge wird rot. | Bewegung bei jedem Zug.
Immer gleich hoch | Du kannst dein Gebot schon vormerken. | Weniger klar, wann du dran bist.
Stahlleiste davor | Sie gleitet weg, wenn du dran bist. | Verdeckt etwas.
promobiet: Sonderkarte: Wie bietest du auf eine Sonderkarte? > Sicherstellen, dass Promo-Karten auch hierüber geboten werden können.
Eigene Bühne | Sie steht groß neben den Werken, dieselben Tasten gelten. | Verdeckt kurz den Nordosten.
Oben auf dem Stapel | Sie kommt heraus und bleibt dort stehen. | Weiter weg von den Tasten.
*Mitten in der Reihe | Die Werke rücken zusammen, sie steht dazwischen. | Alles in der Reihe wird schmaler.
zeiger: Zeiger: Wie läuft das Bieten im Uhrzeigersinn? > Muss im Uhrzeigersinn sein.
*Zeiger springt weiter | Wer gepasst hat, wird übergangen. | Du musst seinem Weg folgen.
Der Tisch dreht sich | Wer dran ist, steht vorn. | Alle bewegen sich.
Ring aus Licht | Er läuft herum und hält am Platz. | Am leisesten.
restgeld: Restgeld: Wie siehst du klar, was dir bleibt? > Sollte klarer sein, nicht so viele verwirrende vertikale Linien.
*Ein Balken, zwei Zahlen | Dunkel geht weg, grün bleibt. | Zeigt keine Folgen.
Zwei Stapel | Jedes Plus schiebt Geld von rechts nach links. | Mehr Teile.
Nur die Folge | Der Rest und wie viele Städte du damit noch bauen kannst. | Eine Schätzung.
werkbau: Kraftwerke: Wie sind die Modelle gebaut? > Die Kraftwerke sind der Star.
*Feine Architektur | Rohre, Bänder, Dächer. Sie gewinnen aus der Nähe. | Von weit weg sieht man es kaum.
Aufgeschnitten | Du siehst Kessel und Turbine. | Die Form ist unruhiger.
Aus zwei, drei Körpern | Elfenbein, Farbe nur am Brennstoff. | Sagt weniger über den Betrieb.
wertung: Lohnt es sich: Wie hilft dir das Regal beim Vergleichen?
*Was eine Runde kostet | Der Brennstoff liegt davor, mit heutigem Preis. | Rechnen musst du selbst.
Zwei Balken | Kosten links, Städte rechts. | Mehr Teile im Regal.
Erst auf Tippen | Dann sagt es, was das Werk für dich ändert. | Eins nach dem anderen.
zuteuer: Grenze: Was passiert, wenn dein Geld nicht reicht?
*Plus bleibt unten | Es gibt nichts mehr zu drücken. | Nur wer drückt, merkt es.
Die Zahl schlägt an | Ein kurzer, trockener Stoß gegen den Rahmen. | Kann hart wirken.
Dein Geld liegt darunter | Ist die Schale leer, ist sie leer. | Braucht Platz unter den Tasten.
abschluss: Ende der Auktion: Wie geht die Auktion zu Ende?
*Alle Werke gehen heim | Im selben Moment, dann rückt das Regal zusammen. | Preise siehst du nicht mehr.
Das Regal wird zum Ergebnis | Vier Werke, vier Firmen, vier Preise. | Eine Pause mehr.
Ohne Pause weiter | Das letzte Werk fliegt noch, da kommt schon der Markt. | Kein Rückblick.
#stoff
brennmarkt: Brennstofftablett: Wie wird das Brennstofftablett hochwertig? > Das Brennstofftablett sollte hochwertiger wirken. Wirkt aktuell zu tief und zu getränkt.
Eine Platte Elfenbein | Kaum vertieft, die Preise stehen auf einer Stahlleiste. | Uran braucht eigene Preise daneben.
*Vier Terrassen | Jeder Brennstoff hat eine Stufe mit Preis an der Kante. | Am höchsten gebaut.
Stahl mit Einlage | Dünn wie ein Uhrgehäuse. | Kühler als der Rest.
tastenklein: Kleine Tasten: Wie bleibt das Werk der Star? > Plus Minus kann etwas kleiner sein, die Kraftwerke sind der Star.
*Schmales Paar daneben | Zwei kleine Tasten rechts vom Werk. | Kleinere Ziele für den Finger.
In der Vorderkante | Zwei runde Stahlknöpfe im Sockel. | Nah am Namen des Werks.
Das Werk selbst antippen | Minus erscheint nur, wenn etwas da ist. | Muss man einmal wissen.
preisweg: Preis steigt: Wie siehst du, dass mehr teurer wird?
*Treppe im Stein | Jedes Stück steht auf seinem Preis. | Braucht viel Höhe.
Linie aus Stahl | Sie steigt mit jedem Kauf. | Wirkt wie ein Diagramm.
Münzen vor jedem Stück | Du siehst, was jedes einzelne kostet. | Dauert bei vielen Stücken.
geldsteigt: Geld steigt: Wie fühlt sich dein Geldzuwachs richtig gut an? > Steigen des Geldes sollte more satisfying sein.
*Drei schwere Walzen | Einer rollen schnell, Zehner langsam, Hunderter kippen zuletzt. | Sehr mechanisch.
Sechs Städte, sechs Schläge | Mit jeder springt der Stapel höher. | Bei 15 Städten lang.
Die Zahl wird ein Turm | Sie wächst aus dem Brett, das Neue leuchtet nach. | Verdeckt beim Wachsen etwas.
muenzart: Geld: Woraus ist dein Geld?
*Runde Münzen | Zehner groß, Einer klein, aus Stahl. | Klassisch.
Barren | Ein Zehner ist lang, ein Einer ist ein Würfel davon. | Wirkt nach Tresor.
Nur die Zahl | Schwer, aus Stahl, ohne Münzen. | Nichts zum Anfassen.
kassieren: Alle kassieren: In welcher Folge bekommt ihr Geld?
*Alle zugleich | Drei Sekunden, dann steht es überall. | Viel auf einmal.
Der Reihe nach | Du siehst genau, wer was bekommt. | Vier Mal warten.
Nur deins groß | Die anderen bekommen still ihre Zahl. | Rivalen gehen unter.
sparen: Sparen: Wie lässt du ein Werk aus?
*Werk wieder hochdrücken | Unten läuft, oben behält es seinen Brennstoff. | Rechnen musst du selbst.
Sechs Lampen | Du schaltest, bis genau alle Städte leuchten. | Eine Reihe mehr vor den Werken.
Das Spiel schlägt vor | Es sagt, was du sparst. Du stimmst zu oder änderst. | Nimmt dir das Rechnen ab.
lagervoll: Volles Lager: Woran siehst du, dass nichts mehr passt?
*Genau so viele Mulden | Voll ist, wenn keine leer ist. | Braucht Platz neben dem Werk.
Behälter mit Tor | Ist er voll, schließt er sich. | Man sieht die Stücke schlechter.
Zwei Balken, zwei Runden | Sind beide dunkel, läuft es zwei Runden. | Einzelne Stücke zählst du nicht.
#lauf
zurueck: Rückgängig: Wie nimmst du einen Schritt zurück?
*Haus wieder abheben | So lange nach dir niemand gezogen hat. | Man muss es wissen.
Taste, die abläuft | Der Ring zeigt, wie lange es noch geht. | Setzt unter Druck.
Erst am Ende zählt es | Alles bleibt blass, bis du den Zug beendest. | Ein Druck mehr je Zug.
phasenort: Phasen: Wo stehen die Phasen auf dem Brett?
*Leiste mit Schieber | Vier gravierte Worte an der Oberkante. | Das Brett rückt etwas tiefer.
Am Ort der Phase | Jedes Feld trägt sein Wort, das aktive steht auf. | Kein Überblick in einer Reihe.
Ein Balken dreht sich | Groß und langsam neben der Karte. | Du siehst nur das Jetzt und das Nächste.
zeichen: Ohne Farbe: Wie erkennt man die Firmen trotzdem?
Nur die Form | Quadrat, Halbkreis, Kreis, Raute, Kreuz. | Klein auf der Karte schwer zu trennen.
*Zeichen auf dem Dach | Dunkel auf Elfenbein, gut von oben zu sehen. | Weniger Farbe auf der Karte.
Zahl der Lichtbänder | Eins bis fünf, auch nachts. | Man muss zählen.
weiterspielen: Weiterspielen: Wie kommst du in dein Spiel zurück?
*Das Brett wacht auf | Es liegt im Dunkeln, ein Tipp macht Licht. | Nur ein Spiel zur Zeit.
Regal mit drei Spielen | Jedes zeigt, wie es steht. | Eine Seite mehr.
Die letzten drei Züge | Schnell noch einmal, dann bist du dran. | Fünf Sekunden warten.
sicht: Blickwinkel: Wie stellst du den Blickwinkel ein?
*Mit zwei Fingern neigen | Von flach bis tief, es bleibt, wo du loslässt. | Man kann es verstellen.
Taste mit zwei Stellungen | Plan oder Modell, nichts dazwischen. | Keine eigene Wahl.
Das Spiel wählt | Flach beim Rechnen, tief beim Bauen. | Du hast es nicht in der Hand.
warten: Rivale denkt: Was siehst du, während ein Rivale überlegt?
Sein Haus atmet | Die Fenster werden langsam heller und dunkler. | Sagt nichts über seinen Plan.
Du siehst ihn abwägen | Die Städte, die ihn reizen, leuchten auf. | Verrät etwas viel.
*Du planst schon | Dein blasses Haus wartet, bis du dran bist. | Der Platz kann noch weg sein.
gehtnicht: Geht nicht: Wie sagt dir das Spiel Nein?
*Der Stein gibt nach | Er kommt zurück, ein Satz sagt, warum. | Du merkst es erst beim Tippen.
So weit reicht dein Geld | Die Linie läuft los und bleibt stehen. | Dauert zwei Sekunden.
Es kann nicht passieren | Nur was du bezahlen kannst, steht auf. | Die Karte bewegt sich oft.
einstellung: Einstellungen: Wo liegen die Einstellungen?
Schublade im Brett | Fünf echte Schalter gleiten heraus. | Wenig Platz für mehr.
*Blatt neben dem Brett | Das Brett ändert sich sofort mit. | Wirkt am wenigsten wie ein Brettspiel.
Gedrückt halten | Was du ändern willst, zeigt dir seine Wahl. | Muss man entdecken.
#ende
gleich: Gleichstand: Wie entscheidet das Geld?
*Münzen auf den Turm | Zwei gleiche Türme, dann wird gestapelt. | Zählen dauert etwas.
Waage | Gleiche Städte halten sie gerade, das Geld kippt sie. | Mehr Theater.
Zielfoto | Zwei Häuser gleichauf, das Geld gibt den letzten Schritt. | Am schnellsten vorbei.
gewinner: Sieg: Wie zeigt das Brett, dass du gewonnen hast?
*Nur dein Netz leuchtet | Alles andere geht aus. | Die anderen verschwinden kurz.
Deine Matte kommt in die Mitte | Mit allem, was du hast. | Verdeckt die Karte.
Das G in deiner Farbe | Das Brett geht, das Zeichen steht da. | Dein Netz ist nicht mehr zu sehen.
andenken: Andenken: Was bleibt von einem Spiel?
*Platte aus Stahl | Dein Netz ist eingelegt. Sie steht im Regal bei den anderen. | Eine Seite mehr.
Das Land in klein | Es kommt in einen Kasten mit allen 19. | Nur ein Platz je Land.
Eine Karte zum Senden | Datum, Netz, Städte. Behalten oder senden. | Nichts sammelt sich an.
verloren: Verloren: Was siehst du, wenn ein anderer gewinnt? > Die Runde müssen wir nicht zeigen.
Was gefehlt hat | Die eine Stadt und die €4 dazu. | Kann wehtun.
Beide Netze | Nur seins und deins leuchten auf der Karte. | Sagt nicht, woran es lag.
*Was dir gelang | Drei Dinge, die du am besten gemacht hast. | Lernt man weniger daraus.
`;
export const F = [], O = {}, PASST = ['passt', 'fast', 'nicht ganz'];
let g; for (const z of T.trim().split('\n')) { if (!z) continue; if (z[0] === '#') { g = z.slice(1); continue; } if (z.includes('|')) { const [t, i, d] = z.split('|').map((s) => s.trim()), q = F.at(-1).id, k = 'ABCDE'[Object.keys(O[q]).length]; O[q][k] = { t: t.replace(/^\*/, ''), i, d, r: t[0] === '*' ? 1 : 0 }; continue; } const [a, deins] = z.split(' > '), [id, t, ...q] = a.split(': '); F.push({ id, g, t, q: q.join(': '), deins }); O[id] = {}; }
export const rec = (q) => Object.keys(O[q]).find((k) => O[q][k].r);
