/* The questionnaire: 42 single decisions in eight groups, each answered on the running game. Every question owns its features (f: skin.css, skin.js), so all answers add up to one game.
   s = the moment shown, flat = the bold words this question must do without to be seen, at = where to look, hand = what the fingertip taps, r = my recommendation; '0' is today's version of this one thing. */
export const WHEN = { order: ['auction', 'round'], auction: ['auction', 'auction'], bid: ['bid', 'auction'], fuel: ['fuel', 'resources'], build: ['build', 'build'], power: ['power', 'power'], end: ['end', 'win'] };
export const GROUPS = [['mat', 'Material'], ['order', 'Reihenfolge'], ['auction', 'Auktion'], ['fuel', 'Brennstoff'], ['build', 'Bauen'], ['power', 'Strom'], ['end', 'Ende'], ['moves', 'Bewegung']];
export const IDS = ['0', 'A', 'B', 'C', 'D'], FIT = ['Zu wenig', 'Genau richtig', 'Zu viel'];
const CARDS = [['.mk:nth-child(3)'], ['.mk:nth-child(2)'], ['.mk:nth-child(1)']], BIDS = [['.b-st:nth-child(2)'], ['.b-st.p5'], ['.b-st:nth-child(1)']], FUEL = [['.rf10'], ['.ws13-sl button.nx'], ['.ws13-sl button.nx']], CITY = [['.op:not(.no)'], ['.op.sel14'], ['.op:not(.no)', 1]], PLANT = [['.pv-p:nth-child(2)'], ['.pv-p:nth-child(3)'], ['.pv-p:nth-child(2)'], ['.pv-p:nth-child(2)']];
export const PH = [], P = {};
const ask = (g, id, s, t, q, at, hand, o, flat = '') => { PH.push({ g, id, s: WHEN[s][0], kind: WHEN[s][1], t, q, at, hand, flat }); P[id] = Object.fromEntries(Object.entries(o).map(([k, [t, f, i, g2, r]]) => [k, { t, f, i, g: g2, r: r ? 1 : 0 }])); };
const today = (f = '') => ['Wie heute', f, 'So sieht diese eine Stelle jetzt im Spiel aus. Alles andere auf dem Schirm bleibt beim Vorschlag.', 'Diese Stelle bekommt nichts von der neuen Haptik.'];

/* ---------- Material ---------- */
ask('mat', 'mat', 'auction', 'Kanten und Schatten', 'Wie stark darf das Material auftragen?', '.mk-now, .mk-fut', CARDS, { 0: today(),
  A: ['Zart', 'mat soft', 'Flache Kanten und kurze Schatten. Der Schirm wirkt fast wie heute, nur aus einem anderen Stoff.', 'Auf dem iPad bei Tageslicht sieht man den Unterschied kaum.'],
  B: ['Mittel', 'mat', 'Karten stehen sichtbar auf, Wannen sind eingelassen. Zahlen und Aufbau bleiben die heutigen.', 'Die Kanten brauchen etwas Platz zwischen den Karten.', 1],
  C: ['Kräftig', 'mat strong', 'Dicke Platten, tiefe Wannen, lange Schatten. Am nächsten am Ivory Atelier.', 'Die Schatten konkurrieren mit den Zahlen.'] });
ask('mat', 'tone', 'auction', 'Ton des Tisches', 'Welche Farbe hat der Tisch?', '.desk', CARDS, { 0: today('tgrey'),
  A: ['Kühles Porzellan', 'tcool', 'Fast weiß mit einem Hauch Grau. Die Spielerfarben wirken am klarsten.', 'Verliert die Wärme, die dir am Ivory Atelier gefiel.'],
  B: ['Warmes Elfenbein', '', 'Der Ton des Ivory Ateliers, etwas zurückgenommen.', 'Gelb hebt sich etwas schwächer ab als auf Weiß.', 1],
  C: ['Sandstein', 'tsand', 'Dunkler und wärmer. Karten und Tasten heben sich am stärksten vom Tisch ab.', 'Der ganze Schirm wird schwerer.'] });
ask('mat', 'corner', 'auction', 'Ecken', 'Wie rund sind Karten und Tasten?', '.mk-now, .bid9', CARDS, { 0: today('r0'),
  A: ['Gebrochene Kante', 'r3', 'Ein kleiner Radius, wie eine gefräste Platte, der man die Schärfe genommen hat.', 'Man sieht ihn erst beim zweiten Blick.'],
  B: ['Weich gefräst', '', 'Ein mittlerer Radius, der zu Schatten und Kante passt.', 'Etwas weniger streng als heute.', 1],
  C: ['Kiesel', 'r12', 'Deutlich runde Ecken, wie geschliffene Spielsteine.', 'Am weitesten von der heutigen Bauhaus-Strenge entfernt.'] });
ask('mat', 'keys', 'bid', 'Tasten', 'Wie viel Hub haben die Tasten?', '.bid9, .btn', BIDS, { 0: today(),
  A: ['Kurzer Hub', 'keys k3', 'Die Tasten stehen knapp über dem Tisch und geben wenig nach.', 'Der Druck ist weniger deutlich.'],
  B: ['Mittlerer Hub', 'keys', 'Eine sichtbare Unterkante, die beim Drücken verschwindet.', 'Die Taste wandert unter dem Finger um vier Pixel.', 1],
  C: ['Tiefer Hub', 'keys k8', 'Schwere Tasten wie an einem Schaltpult.', 'Bei schnellem Bieten mehr Unruhe.'] });
ask('mat', 'things', 'fuel', 'Brennstoff', 'Wie sieht Brennstoff aus?', '.ws13-p, .ws13-r', FUEL, { 0: today(),
  A: ['Gegenstände', 'unit', 'Kohle, Fass, Ballen und Uranstab werden kleine Körper mit eigenem Licht.', 'In den kleinsten Größen erkennt man sie eher an der Farbe.', 1],
  B: ['Größer', 'unit unitx', 'Dieselben Körper, so groß, wie ihr Platz es zulässt.', 'Sie stoßen fast an den Rand ihrer Mulde.'] }, 'xfk');
ask('mat', 'marks', 'auction', 'Firmenzeichen', 'Wie zeigt sich deine Firma?', '.you', CARDS, { 0: today(),
  A: ['Geprägtes Zeichen', 'marks', 'Das heutige Zeichen als kleine glasierte Kachel mit Kante.', 'Kein Bezug zu deinen Häusern auf der Karte.'],
  B: ['Dein Gebäude', 'marks bldg', 'Statt des Zeichens steht dein Gebäude auf seinem Sockel, dasselbe wie auf der Karte.', 'Das abstrakte Zeichen ist schneller zu lesen.', 1] });

/* ---------- Reihenfolge ---------- */
ask('order', 'podium', 'order', 'Firmen in 3D', 'Wie treten die Firmen zur Runde an?', '.mr-circle', [], { 0: today(),
  A: ['Treppe', 'x3 xo', 'Eine Elfenbeintreppe über der Scheibe. Jede Firma steht auf ihrer Stufe, ein Stockwerk je Stadt, davor ihr stärkstes Kraftwerk.', 'Die Scheibe rückt nach unten und verliert Größe.'],
  B: ['Trommel', 'x3 xok', 'Die Scheibe wird eine schwere schwarze Trommel. Oben drehen sich die Firmen auf ihren Sockeln auf ihren Platz, die Runde steht auf der Stirnseite.', 'Der größte Eingriff in diesen Schirm.', 1] });
ask('order', 'disc', 'order', 'Die Scheibe', 'Wie sieht die große Scheibe aus?', '.mr-circle', [], { 0: today(),
  A: ['Gedreht', 'disc', 'Ein schwarzer, gedrehter Körper mit Lichtkante und Schatten.', 'Mehr Gewicht am linken Rand.', 1],
  B: ['Mit Rillen', 'disc groove', 'Feine Drehrillen, wie auf einer Schallplatte.', 'Die Rillen liegen hinter der Rundenzahl.'] }, 'xo xok');
ask('order', 'stand', 'order', 'Zeichen auf den Balken', 'Was steht auf den fünf Balken?', '.mr10-bar', [], { 0: today(),
  A: ['Gebäude auf Sockel', 'stand', 'Jede Firma mit ihrem Gebäude auf einer Elfenbeinplatte.', 'Bei sechs Spielern sind die flachen Zeichen schneller zu lesen.', 1],
  B: ['Gebäude direkt', 'stand standf', 'Das Gebäude steht ohne Platte auf dem farbigen Balken.', 'Gebäude und Balken haben dieselbe Farbe, der Umriss ist schwächer.'] });
ask('order', 'why', 'order', 'Kraftwerke der Rivalen', 'Soll man sehen, warum die Reihenfolge so ist?', '.mr10-bar', [], { 0: today(),
  A: ['Nummern', 'why', 'Jeder Balken zeigt die Kraftwerke der Firma. Das größte ist umrandet, es entscheidet bei gleicher Städtezahl.', 'Mehr Zahlen auf einem heute ruhigen Schirm.', 1],
  B: ['Kleine Modelle', 'why whym', 'Dieselben Nummern auf kleinen Kacheln mit Modell. So siehst du auch die Brennstoffart.', 'Der dichteste Balken.'] });
ask('order', 'tracks', 'order', 'Zugfolge', 'Wie zeigt sich, wer wann dran ist?', '.mr10-ph', [], { 0: today(),
  A: ['Farbige Steine', 'tracks', 'Unter jeder Phase liegen die Firmen in ihrer Zugfolge. Man sieht, dass Brennstoff und Bauen rückwärts laufen.', 'Arbeitet allein über Farbe und Platz.', 1],
  B: ['Steine mit Platz', 'tracks tracksn', 'Auf jedem Stein steht zusätzlich der Platz in der Reihenfolge.', 'Sehr kleine Ziffern.'] });

/* ---------- Auktion ---------- */
ask('auction', 'console', 'auction', 'Markt in 3D', 'Wie stehen die Kraftwerke im Markt?', '.mk-now, .mk-fut', CARDS, { 0: today(),
  A: ['Sockel', 'x3 xa', 'Jedes Kraftwerk ist ein großes Modell auf eigenem Elfenbeinsockel. Nummer, Verbrauch, Städte und Betriebskosten stehen auf der Vorderseite.', 'Die Zukunft steht jetzt hinter dem Markt, nicht darunter.'],
  B: ['Konsole', 'x3 xa xak', 'Zwei gefräste Stufen, in jeder ein Fach je Kraftwerk. Das gewählte fährt auf rotem Hubtisch heraus und schaltet seine Fenster ein.', 'Die farbigen Kartenflächen fallen weg, die Farbe tragen die Modelle.', 1] });
ask('auction', 'plants', 'auction', 'Bild auf der Karte', 'Was zeigt eine Kraftwerkskarte?', '.mk-now', CARDS, { 0: today(),
  A: ['Elfenbeinmodell', 'model', 'Farbe, Nummer und Werte bleiben. Statt der Zeichnung steht das Modell auf der Karte.', 'Auf den kleinen Zukunftskarten sieht man nur das Dach.', 1],
  B: ['Modell mit Licht', 'model lit', 'Dasselbe Modell mit leuchtenden Fenstern, eines je Stadt, die es versorgt.', 'Nimmt dem Einschalten in der Stromphase etwas Wirkung.'] }, 'xa xak');
ask('auction', 'shelf', 'auction', 'Markt und Zukunft', 'Wie trennen sich heutiger und künftiger Markt?', '.mk-now, .mk-fut', CARDS, { 0: today(),
  A: ['Zukunft liegt tiefer', 'deep', 'Die Zukunft liegt eine Stufe tiefer im Schatten, der Markt bleibt auf dem Tisch.', 'Die Zukunftskarten sind etwas dunkler.'],
  B: ['Bord und Tiefe', 'deep shelf', 'Der Markt steht zusätzlich vorn auf einem Bord.', 'Das Bord ist eine weitere Linie auf dem Schirm.', 1] }, 'xa xak');
ask('auction', 'lift', 'auction', 'Gewählte Karte', 'Wie zeigt sich deine Auswahl?', '.mk-now', CARDS, { 0: today(),
  A: ['Hebt sich', 'lift', 'Die gewählte Karte hebt sich vom Tisch und wirft einen längeren Schatten.', 'Sie ragt oben etwas über die Reihe.', 1],
  B: ['Hebt sich, andere treten zurück', 'lift dim', 'Dazu werden die übrigen Karten etwas kleiner und matter.', 'Der Vergleich mit den anderen Karten fällt schwerer.'] }, 'xa xak');
ask('auction', 'deck', 'auction', 'Stapel', 'Wie zeigt sich der Stapel der kommenden Kraftwerke?', '.mk-fut', CARDS, { 0: today(),
  A: ['Kleiner Kartenblock', 'deck', 'Ein Kartenblock mit Prägung, daneben die Zahl der Karten.', 'Der Block bleibt immer gleich hoch.'],
  B: ['Stapel, der schrumpft', 'pile', 'Der Stapel ist so hoch, wie er Karten hat. Mit jedem neuen Kraftwerk wird er flacher.', 'Gegen Ende bleibt nur ein schmaler Rest.', 1] }, 'xa xak');
ask('auction', 'prices', 'auction', 'Brennstoffpreise', 'Sollen Brennstoffpreise beim Bieten sichtbar sein?', '.dec > .d-h', CARDS, { 0: today(),
  A: ['Nur der Preis', 'prices pricesn', 'Vier Preise neben der Überschrift.', 'Zeigt nicht, wie schnell es teurer wird.'],
  B: ['Preis und Treppe', 'prices', 'Dazu die ganze Preistreppe: wie viel auf jeder Stufe noch liegt.', 'Die Überschrift muss sich die Zeile teilen.', 1] });
ask('auction', 'run', 'auction', 'Kosten im Betrieb', 'Soll jede Karte ihre Betriebskosten nennen?', '.mk-now', CARDS, { 0: today(),
  A: ['Pro Runde', 'run', 'Was der Brennstoff für eine Runde heute kostet.', 'Ein Schild mehr auf jeder Karte.', 1],
  B: ['Pro Stadt', 'run runc', 'Dieselben Kosten, geteilt durch die versorgten Städte. So lassen sich Karten direkt vergleichen.', 'Nachkommastellen sind im Spiel sonst selten.'] });
ask('auction', 'bidf', 'bid', 'Gebotsfeld', 'Was zeigt das Gebotsfeld?', '.bid9', BIDS, { 0: today(),
  A: ['Versenkte Anzeige', 'bidr', 'Die Leiste wird eine Platte, dein Gebot steht in einer versenkten schwarzen Anzeige.', 'Keine neue Information.'],
  B: ['Mit Restgeld', 'bidr left', 'Dazu steht dort, wie viel Geld dir nach dem Gebot bleibt.', 'Eine Zahl mehr neben dem Gebot.', 1] });

/* ---------- Brennstoff ---------- */
ask('fuel', 'desk', 'fuel', 'Brennstoff in 3D', 'Wie sieht der Brennstofftisch aus?', '.ws13', FUEL, { 0: today(),
  A: ['Sockel', 'x3 xf', 'Deine Kraftwerke stehen als große Modelle auf Sockeln, der Brennstoff liegt sichtbar in ihren Mulden. Der Markt bleibt daneben.', 'Der Markt selbst bleibt flach.'],
  B: ['Konsole', 'x3 xf xfk', 'Oben der ganze Markt als vier gefräste Rinnen: jede Einheit steht an ihrem Preis, ein Schieber zeigt die billigste. Darunter deine Kraftwerke in Fächern.', 'Der Aufbau ändert sich: Der Markt liegt oben statt rechts.', 1] });
ask('fuel', 'price', 'fuel', 'Preisentwicklung', 'Wie soll man den Brennstoffpreis lesen?', '.ws13-r', FUEL, { 0: today(),
  A: ['Preisleiter', 'ladder', 'Jede Preisstufe mit jeder Einheit. Die nächste ist gelb, dein Korb umrandet, der Nachschub gestrichelt.', 'Bei Uran mit zwölf Stufen sehr schmal.', 1],
  B: ['Preistreppe', 'stairs', 'Dieselben Angaben als Treppe: je höher, desto teurer.', 'Die Einheiten sind nur noch farbige Steine.'],
  C: ['Verlauf der Partie', 'history', 'Der Preis zu Beginn jeder Runde, der Preis jetzt und die Aussicht nach dem Nachschub.', 'Zeigt nicht, wie viel auf jeder Stufe liegt.'] }, 'xfk');
ask('fuel', 'beside', 'fuel', 'Neben dem Preis', 'Was steht neben dem aktuellen Preis?', '.ws13-r', FUEL, { 0: today(),
  A: ['Verlauf in Säulen', 'spark', 'Eine kleine Säule je Runde, die rote ist jetzt.', 'Ohne Zahlen, nur die Richtung.', 1],
  B: ['Wer ihn braucht', 'demand', 'Ein Stein je Firma, deren Kraftwerke diesen Brennstoff verbrennen, mit der Menge je Runde.', 'Hybride zählen bei Kohle und Öl mit.'],
  C: ['Preis nächste Runde', 'ahead', 'Was die nächste Einheit nach dem Nachschub kostet, wenn sonst niemand kauft.', 'Eine Schätzung: Rivalen kaufen meist mit.'] }, 'xfk');
ask('fuel', 'drop', 'fuel', 'Ankunft im Lager', 'Wie kommt Brennstoff ins Kraftwerk?', '.ws13-p', FUEL, { 0: today(),
  A: ['Fällt hinein', 'fall', 'Die Einheit fällt in ihre Mulde, setzt auf und bleibt liegen.', 'Eine knappe halbe Sekunde je Einheit.', 1],
  B: ['Gleitet vom Markt', 'glide', 'Die Einheit kommt flach von rechts, wo der Markt liegt.', 'Zeigt die Herkunft, hat aber weniger Gewicht.'] });
ask('fuel', 'cash', 'fuel', 'Kasse', 'Wie sieht deine Kasse aus?', '.rf14-cash', FUEL, { 0: today(),
  A: ['Gelbe Platte', 'cashp', 'Die gelbe Fläche wird eine erhabene Platte mit Kante.', 'Bleibt die lauteste Fläche des Schirms.', 1],
  B: ['Kassenzettel', 'slip', 'Ein heller Beleg in gelbem Rahmen, auf dem jede Position steht.', 'Dein Geld fällt weniger auf.'] });
ask('fuel', 'riv', 'fuel', 'Die Rivalen', 'Wie liegen die Rivalen auf dem Tisch?', '.rs6-c', FUEL, { 0: today(),
  A: ['Erhabene Karten', 'riv', 'Jede Firma ist eine Karte mit ihrer Farbe an der Unterkante.', 'Vier weitere erhabene Flächen.', 1],
  B: ['Eingelassen', 'riv rivsink', 'Die Rivalen liegen in Mulden, nur dein eigener Bereich steht auf.', 'Ihre Zahlen wirken etwas leiser.'] });

/* ---------- Bauen ---------- */
ask('build', 'rack', 'build', 'Dein Platz in 3D', 'Wie steht dein Besitz auf dem Tisch?', '.you', CITY, { 0: today(),
  A: ['Sockel', 'x3 xb', 'Deine Kraftwerke stehen als Modelle auf Sockeln, mit so vielen hellen Fenstern, wie sie Städte versorgen.', 'Die Farbflächen der Karten fallen weg.'],
  B: ['Konsole mit Häusern', 'x3 xb xbk', 'Dazu steht jede deiner Städte als Haus in der Konsole. Wählst du eine neue Stadt, wächst dort ein Haus aus dem Tisch.', 'Ab etwa zwölf Städten werden die Häuser klein.', 1] });
ask('build', 'cost', 'build', 'Kosten einer Stadt', 'Wie liest man, was eine Stadt kostet?', '.opts', CITY, { 0: today(),
  A: ['Nur der Rest', 'cost costn', 'Rechts steht, wie viel Geld dir bleibt oder fehlt.', 'Leitung und Stadt stehen nur im Text.'],
  B: ['Maßstab und Rest', 'cost', 'Dazu ein Maßstab deines Geldes: Stahl ist die Leitung, Gelb die Stadt.', 'Jede Zeile wird dichter.', 1] });
ask('build', 'gain', 'build', 'Nutzen einer Stadt', 'Soll man sehen, was die Stadt einbringt?', '.opts', CITY, { 0: today(),
  A: ['Mehr Einkommen', 'gain', 'Neben dem Namen steht, was eine weitere versorgte Stadt je Runde bringt, oder dass dir der Strom dafür fehlt.', 'Gilt nur, wenn du sie auch versorgst.', 1],
  B: ['Runden bis bezahlt', 'gain gainr', 'Nach wie vielen Runden sich die Stadt bezahlt hat.', 'Eine Rechnung, die das Spiel dir bisher überlässt.'] });
ask('build', 'slots', 'build', 'Bauplätze', 'Wie zeigen sich die drei Bauplätze einer Stadt?', '.st16', CITY, { 0: today(),
  A: ['Platten', 'slots', 'Offene Plätze stehen auf, geschlossene sind versenkt.', 'Fällt stärker auf als die heutige Leiste.'],
  B: ['Platten mit Preis', 'slots slotsp', 'Auch die geschlossenen Plätze nennen schon ihren Preis.', 'Zeigt Preise, die erst später gelten.', 1] });
ask('build', 'frame', 'build', 'Rand der Karte', 'Wie liegt die Karte neben dem Tisch?', '.stage', CITY, { 0: today(),
  A: ['Im Rahmen', 'board', 'Das Spielbrett liegt in einem Elfenbeinrahmen.', 'Der Rahmen nimmt der Karte ringsum acht Pixel.', 1],
  B: ['Schattenfuge', 'gap', 'Kein Rahmen, nur eine Fuge: Die Karte liegt etwas tiefer als der Tisch.', 'Auf dunklem Meer kaum zu sehen.'] });

/* ---------- Strom ---------- */
ask('power', 'panel', 'power', 'Schaltpult in 3D', 'Womit schaltest du deine Kraftwerke ein?', '.pw', PLANT, { 0: today(),
  A: ['Sockel', 'x3 xp', 'Über jedem Schalter steht das Kraftwerk als Modell. Beim Einschalten gehen seine Fenster an.', 'Die Ertragstafel wird 40 Pixel niedriger.'],
  B: ['Schaltpult', 'x3 xp xpk', 'Ein durchgehendes Pult: oben die Modelle in ihren Fächern, vorn schwere Schieber, die wirklich aus der Fläche ragen.', 'Dieselbe niedrigere Ertragstafel.', 1] });
ask('power', 'light', 'power', 'Eingeschaltet', 'Woran sieht man, dass ein Kraftwerk läuft?', '.pw', PLANT, { 0: today(),
  A: ['Fenster gehen an', 'light', 'Im Modell gehen die Fenster an, eines je versorgter Stadt.', 'Bei fünf Kraftwerken sehr klein.', 1],
  B: ['Farbe kommt zurück', 'light bright', 'Ausgeschaltete Kraftwerke sind grau. Beim Einschalten kommen Farbe und Licht zurück.', 'Die Brennstofffarbe ist vorher schlechter zu erkennen.'] }, 'xp xpk');
ask('power', 'lever', 'power', 'Schalter', 'Wie fühlt sich der Schalter an?', '.pw', PLANT, { 0: today(),
  A: ['Schwerer Schieber', 'lever', 'Ein geriffelter Schieber in einer gefrästen Führung. Er läuft langsamer und rastet unten ein.', 'Dauert eine Drittelsekunde.', 1],
  B: ['Kippschalter', 'rocker', 'Eine Wippe, die auf die andere Seite kippt.', 'Kürzerer Weg, weniger Gewicht.'] }, 'xpk');
ask('power', 'steps', 'power', 'Ertragstafel', 'Wie zeigt sich dein Einkommen?', '.pay', PLANT, { 0: today(),
  A: ['Treppe', 'steps', 'Die Balken werden Stufen aus Elfenbein.', 'Etwas unruhiger als flache Balken.', 1],
  B: ['Erreichbare Stufen', 'steps stepsr', 'Stufen, die deine Kraftwerke heute nicht erreichen, treten zurück.', 'Das Ziel am Ende wird leiser.'] });
ask('power', 'nxt', 'power', 'Ausblick', 'Was steht unter der Ertragstafel?', '.pay', PLANT, { 0: today(),
  A: ['Die nächste Stadt', 'nxt', 'Was eine weitere versorgte Stadt zusätzlich bringt.', 'Eine Zahl mehr.', 1],
  B: ['Volle Leistung', 'nxt nxtf', 'Was du bekommst, wenn alle deine Kraftwerke laufen und du genug Städte hast.', 'Sagt nichts über den nächsten Schritt.'] });

/* ---------- Ende ---------- */
ask('end', 'winners', 'end', 'Podest in 3D', 'Wie zeigt sich der Sieger?', '', [], { 0: today(),
  A: ['Podest', 'x3 xe', 'Unter dem Siegertitel stehen die ersten drei auf einem Podest, ein Stockwerk je versorgter Stadt. Das Haus des Siegers leuchtet.', 'Die Preistafel rückt enger zusammen.', 1] });
ask('end', 'endmat', 'end', 'Schlussplakat', 'Woraus ist das Schlussplakat?', '.eg15-box', [], { 0: today(),
  A: ['Platten', 'endmat', 'Balken, Karte und Tafeln werden Platten mit Kante und Schatten.', 'Weniger Plakat, mehr Gegenstand.', 1] });
ask('end', 'endcity', 'end', 'Das Netz des Siegers', 'Was steht auf der Schlusskarte?', '.eg15-box', [], { 0: today(),
  A: ['Gebäude', 'endcity', 'Die beleuchteten Gebäude des Siegers stehen in seinen Städten.', 'Bei dicht liegenden Städten überdecken sie sich.', 1],
  B: ['Steine', 'endstone', 'Die Quadrate bleiben, werden aber glasierte Steine mit Schatten.', 'Kein Bezug zu den Gebäuden auf der Karte.'] });
ask('end', 'endplants', 'end', 'Womit gewonnen wurde', 'Sollen die Kraftwerke der Firmen dabeistehen?', '.eg15-box', [], { 0: today(),
  A: ['Neben jedem Platz', 'endplants', 'Neben jeder Firma stehen die Kraftwerke, mit denen sie geendet hat.', 'Die Rangliste wird voller.', 1] });
ask('end', 'endprice', 'end', 'Preise der Partie', 'Soll das Ende die Brennstoffpreise zeigen?', '.eg15-box', [], { 0: today(),
  A: ['Tafel mit vier Linien', 'endprice', 'Eine eingelassene Tafel zeigt die vier Preise über alle Runden.', 'Nimmt der großen Farbfläche etwas Ruhe.', 1] });

/* ---------- Bewegung ---------- */
ask('moves', 'moves', 'auction', 'Von Phase zu Phase', 'Wie soll eine Phase in die nächste übergehen?', '', [], { 0: today(),
  A: ['Teile setzen sich', 'tset', 'Der Tisch fährt wie heute herein. Danach setzen sich Karten und Mulden von oben nach unten.', 'Eine halbe Sekunde länger, bis alles steht.'],
  B: ['Aus der Fläche', 'trise', 'Alles liegt zuerst bündig in der Platte und hebt sich dann heraus.', 'Die leiseste Bewegung, man kann sie übersehen.'],
  C: ['Modelle fahren hoch', 'tlift', 'Die Kacheln kommen leer, dann fahren die Kraftwerke aus ihnen hoch.', 'Wirkt nur in Phasen, die Kraftwerke zeigen.', 1],
  D: ['Beides', 'trise tlift', 'Erst hebt sich die Fläche, dann fahren die Modelle hoch.', 'Die längste Fassung, rund eine Sekunde.'] });
ask('moves', 'tempo', 'auction', 'Tempo', 'Wie schnell bewegen sich die neuen Teile?', '', [], {
  A: ['Zügig', 'tfast', 'Knapp und sachlich, die Teile stehen fast sofort.', 'Das Gewicht der Teile geht etwas verloren.'],
  B: ['Ruhig', '', 'Man sieht jede Bewegung ankommen, ohne zu warten.', 'In der zehnten Runde vielleicht schon zu lang.', 1],
  C: ['Schwer', 'tslow', 'Langsam wie massive Teile.', 'Verlängert jeden Phasenwechsel spürbar.'] });

export const ids = (p) => IDS.filter((i) => P[p][i]), rec = (p) => IDS.find((i) => P[p][i]?.r);
