/* The questionnaire: eight questions, each answered on the running game. f = features (skin.css, skin.js); r marks my recommendation. '0' is always today's screen. */
export const PH = [
  { id: 'mat', kind: 'auction', s: 'auction', t: 'Material', q: 'Wie stark darf das Material auftragen?' },
  { id: 'order', kind: 'round', s: 'auction', t: 'Reihenfolge', q: 'Wie soll eine Runde beginnen?' },
  { id: 'auction', kind: 'auction', s: 'auction', t: 'Auktion', q: 'Was soll die Auktion zeigen?', also: [['auction', 'Wählen'], ['bid', 'Bieten']] },
  { id: 'fuel', kind: 'resources', s: 'fuel', t: 'Brennstoff', q: 'Wie soll man den Brennstoffpreis lesen?' },
  { id: 'build', kind: 'build', s: 'build', t: 'Bauen', q: 'Was soll dir beim Bauen helfen?' },
  { id: 'power', kind: 'power', s: 'power', t: 'Strom', q: 'Wie soll sich das Einschalten anfühlen?' },
  { id: 'end', kind: 'win', s: 'end', t: 'Ende', q: 'Womit soll eine Partie enden?' },
  { id: 'moves', kind: 'auction', s: 'auction', t: 'Übergänge', q: 'Wie soll eine Phase in die nächste übergehen?' }];
export const IDS = ['0', 'A', 'B', 'C', 'D', 'E'], FIT = ['Zu wenig', 'Genau richtig', 'Zu viel'];
const SHOW = 'mat model bldg unit';
export const P = {
  mat: {
    A: { t: 'Zart', f: SHOW + ' soft', i: 'Flache Kanten und kurze Schatten. Der Schirm wirkt fast wie heute, nur aus einem anderen Stoff.', g: 'Auf dem iPad bei Tageslicht sieht man den Unterschied kaum.' },
    B: { t: 'Mittel', f: SHOW, i: 'Karten stehen sichtbar auf, Wannen sind eingelassen, Tasten haben Hub. Zahlen und Aufbau bleiben die heutigen.', g: 'Die Kanten brauchen etwas Platz zwischen den Karten.', r: 1 },
    C: { t: 'Kräftig', f: SHOW + ' strong', i: 'Dicke Platten, tiefe Wannen, lange Schatten. Am nächsten am Ivory Atelier.', g: 'Die Schatten konkurrieren mit den Zahlen.' } },
  moves: {
    A: { t: 'Teile setzen sich', f: 'tset', i: 'Der Tisch fährt wie heute herein. Danach setzen sich Karten und Mulden von oben nach unten auf ihren Platz.', g: 'Eine halbe Sekunde länger, bis alles steht.' },
    B: { t: 'Aus der Fläche', f: 'trise', i: 'Alles liegt zuerst bündig in der Platte und hebt sich dann heraus, bis Kante und Schatten da sind.', g: 'Die leiseste Bewegung, man kann sie übersehen.' },
    C: { t: 'Modelle fahren hoch', f: 'tlift', i: 'Die Kacheln kommen leer, dann fahren die Kraftwerke aus ihnen hoch.', g: 'Wirkt nur in Phasen, die Kraftwerke zeigen.', r: 1 },
    D: { t: 'Beides', f: 'trise tlift', i: 'Erst hebt sich die Fläche, dann fahren die Modelle hoch.', g: 'Die längste Fassung, rund eine Sekunde.' } },
  order: {
    A: { t: 'Nur das Material', f: 'mat', i: 'Alles bleibt, wo es ist. Die schwarze Scheibe bekommt eine gedrehte Kante, die fünf Balken werden glasierte Platten, der Start wird eine Taste mit Hub.', g: 'Keine neue Information. Der kleinste Schritt.' },
    B: { t: 'Gebäude auf den Balken', f: 'mat stand', i: 'Statt des flachen Zeichens steht auf jedem Balken das Gebäude der Firma, das du später auf der Karte wiederfindest.', g: 'Die flachen Zeichen sind bei sechs Spielern schneller zu lesen.' },
    C: { t: 'Warum diese Reihenfolge', f: 'mat stand why', i: 'Jeder Balken zeigt jetzt auch die Kraftwerke der Firma. Das größte ist umrandet, denn es entscheidet bei gleicher Städtezahl.', g: 'Mehr Zahlen auf einem Schirm, der heute sehr ruhig ist.', r: 1 },
    D: { t: 'Wer wann dran ist', f: 'mat tracks', i: 'Die vier Phasen zeigen als kleine Steine, wer in welcher Reihenfolge handelt. So sieht man, dass Brennstoff und Bauen rückwärts laufen, statt es nur zu lesen.', g: 'Die Steine sind klein, sie arbeiten allein über Farbe und Platz.' },
    E: { t: 'Alles zusammen', f: 'mat stand why tracks', i: 'Material, Gebäude, Kraftwerke und Zugfolge in einem Schirm.', g: 'Der dichteste Schirm dieser Phase.' } },
  auction: {
    A: { t: 'Nur das Material', f: 'mat', i: 'Die Karten werden glasierte Kacheln auf Elfenbein, die Zukunft liegt in einer gefrästen Wanne, die Gebotstasten haben Hub. Bilder und Zahlen bleiben die heutigen.', g: 'Die Kraftwerke bleiben flache Zeichnungen.' },
    B: { t: 'Modelle auf den Karten', f: 'mat model bldg unit', i: 'Jede Karte behält Farbe, Nummer und Werte. Statt der Zeichnung steht das Elfenbeinmodell darauf. Die Fenster zählen die Städte, die es versorgt.', g: 'Auf den kleinen Zukunftskarten sieht man vom Modell nur das Dach.' },
    C: { t: 'Zwei Ebenen', f: 'mat model bldg shelf deck unit', i: 'Der aktuelle Markt steht vorn auf einem Bord, die Zukunft liegt eine Stufe tiefer im Schatten. Der Stapel ist so dick, wie er Karten hat.', g: 'Die Zukunftskarten sind etwas dunkler als heute.' },
    D: { t: 'Preise im Blick', f: 'mat model bldg prices unit', i: 'Neben der Überschrift stehen die vier Brennstoffpreise mit ihrer Preistreppe. Jede Karte sagt, was eine Runde Betrieb heute kostet. Beides musst du heute im Markt nachsehen und selbst ausrechnen.', g: 'Die Überschrift wird kleiner und muss sich die Zeile teilen.', r: 1 },
    E: { t: 'Alles zusammen', f: 'mat model bldg shelf deck prices unit', i: 'Modelle, zwei Ebenen, Stapel und Brennstoffpreise zugleich.', g: 'Der dichteste Schirm dieser Phase.' } },
  fuel: {
    A: { t: 'Nur das Material', f: 'mat unit', i: 'Der Tisch bleibt Feld für Feld gleich. Brennstoff wird zum Gegenstand mit Schatten, und die Plätze sind Mulden, in die er fällt.', g: 'In den Brennstoffkarten bleibt die Mitte leer wie heute.' },
    B: { t: 'Preisleiter in jeder Karte', f: 'mat unit model ladder', i: 'Die leere Mitte jeder Brennstoffkarte zeigt den ganzen Markt: jede Preisstufe, jede Einheit, die nächste in Gelb, deinen Korb umrandet und den Nachschub gestrichelt.', g: 'Die Einheiten sind klein, bei Uran mit zwölf Stufen sehr schmal.', r: 1 },
    C: { t: 'Preistreppe', f: 'mat unit model stairs', i: 'Dieselben Angaben als Treppe: Je höher die Stufe, desto teurer die Einheit, die darauf steht.', g: 'Die Einheiten sind nur noch farbige Steine.' },
    D: { t: 'Preis über die Runden', f: 'mat unit model history', i: 'Jede Karte zeigt, was die nächste Einheit zu Beginn jeder Runde gekostet hat, was sie jetzt kostet und wohin der Nachschub den Preis bringt, wenn sonst niemand kauft.', g: 'Zeigt den Verlauf, aber nicht, wie viele Einheiten auf jeder Stufe liegen.' },
    E: { t: 'Leiter und Verlauf', f: 'mat unit model both', i: 'Die ganze Preisleiter, dazu der Verlauf aller Runden als kleine Säulen neben dem Preis.', g: 'Der Verlauf hat hier keine Zahlen.' } },
  build: {
    A: { t: 'Nur das Material', f: 'mat', i: 'Liste, Budget und Tasten bekommen Kante, Hub und Schatten. Aufbau und Karte bleiben gleich.', g: 'Keine neue Information.' },
    B: { t: 'Kraftwerke und Gebäude', f: 'mat model bldg slots unit', i: 'Deine Kraftwerke stehen als Modelle auf ihren Kacheln, dein Gebäude auf seinem Sockel. Die drei Bauplätze sind Platten: offen erhaben, geschlossen versenkt.', g: 'Drei Platten fallen stärker auf als die heutige kleine Leiste.' },
    C: { t: 'Kosten als Maß', f: 'mat model bldg cost unit', i: 'Unter jeder Stadt liegt ein Maßstab deines Geldes: Stahl ist die Leitung, Gelb die Stadt, der Rest bleibt dir. Rechts steht, wie viel übrig ist oder fehlt.', g: 'Eine zweite Zahl in jeder Zeile.', r: 1 },
    D: { t: 'Die Karte im Rahmen', f: 'mat model board unit', i: 'Das Spielbrett liegt in einem Elfenbeinrahmen und wirft seinen Schatten hinein. Tisch und Karte werden ein Gegenstand.', g: 'Der Rahmen nimmt der Karte ringsum 8 Pixel.' },
    E: { t: 'Alles zusammen', f: 'mat model bldg slots cost board unit', i: 'Modelle, Bauplätze, Kostenmaß und Rahmen.', g: 'Der dichteste Schirm dieser Phase.' } },
  power: {
    A: { t: 'Nur das Material', f: 'mat', i: 'Karten, Tasten und Ertragstafel bekommen Kante und Schatten. Alles andere bleibt.', g: 'Keine neue Information.' },
    B: { t: 'Modelle, die leuchten', f: 'mat model light unit', i: 'Schaltest du ein Kraftwerk ein, gehen in seinem Modell die Fenster an, eines je versorgter Stadt.', g: 'Bei fünf Kraftwerken werden die Bilder sehr klein.' },
    C: { t: 'Schwere Schalter', f: 'mat model light lever unit', i: 'Der Schalter wird ein geriffelter Schieber in einer gefrästen Führung. Er läuft langsamer und rastet unten ein.', g: 'Der Weg dauert einen Drittelsekunde statt einer Viertelsekunde.', r: 1 },
    D: { t: 'Ertrags­treppe', f: 'mat model light steps unit', i: 'Die Ertragstafel wird eine Treppe aus Elfenbein. Darunter steht neu, was die nächste versorgte Stadt zusätzlich bringt.', g: 'Die Treppe ist etwas unruhiger als die flachen Balken.' },
    E: { t: 'Alles zusammen', f: 'mat model light lever steps board unit', i: 'Leuchtende Modelle, schwere Schalter, Ertragstreppe und die Karte im Rahmen.', g: 'Der dichteste Schirm dieser Phase.' } },
  end: {
    A: { t: 'Nur das Material', f: 'endmat', i: 'Das Schlussplakat bleibt, wie es ist. Balken, Karte und Tafeln werden Platten mit Kante und Schatten.', g: 'Keine neue Information.' },
    B: { t: 'Das Netz aus Gebäuden', f: 'endmat endcity', i: 'Auf der Karte stehen die beleuchteten Gebäude des Siegers statt der Quadrate.', g: 'Bei dicht liegenden Städten überdecken sich die Gebäude.' },
    C: { t: 'Womit gewonnen wurde', f: 'endmat endcity endplants', i: 'Neben jedem Platz stehen die Kraftwerke, mit denen die Firma geendet hat.', g: 'Die Rangliste wird voller.', r: 1 },
    D: { t: 'Die Preise der Partie', f: 'endmat endprice', i: 'Eine eingelassene Tafel zeigt, wie sich die vier Brennstoffpreise über alle Runden entwickelt haben.', g: 'Nimmt der großen Farbfläche etwas Ruhe.' },
    E: { t: 'Alles zusammen', f: 'endmat endcity endplants endprice', i: 'Gebäude, Kraftwerke und Preisverlauf in einem Bild.', g: 'Der dichteste Schirm dieser Phase.' } } };
for (const k in P) P[k]['0'] = { t: 'Wie heute', f: '', i: 'Der Schirm, wie er jetzt im Spiel ist.', g: 'Nichts von der neuen Haptik.' };
export const ids = (p) => IDS.filter((i) => P[p][i]), rec = (p) => IDS.find((i) => P[p][i]?.r);
