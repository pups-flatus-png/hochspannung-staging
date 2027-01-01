/* What is asked in round 19 (DEC-341). o: [name, what happens, what speaks against it, recommended]. url: what the game in the frame is opened with */
const TEMPO = (was) => ({ langsam: ['Langsamer', `${was} dauert etwa anderthalbmal so lang.`, 'Bei der fünften Partie wartest du.'], so: ['So lassen', 'Das Tempo, das jetzt im Spiel läuft.', 'Nichts. Es ist der mittlere Wert.', 1], schnell: ['Schneller', `${was} dauert etwa zwei Drittel der Zeit.`, 'Das Gewicht der Teile geht verloren.'] });
export const TAKT = { langsam: .67, so: 1, schnell: 1.5 };
export const S = [
  { id: 'wandel', t: 'Menüwechsel', frage: 'Wie wechseln die Seiten beim Einrichten?', o: {
    A: ['Aus dem Boden', 'Die alte Seite sinkt in den Schiefer. Feine Linien zeichnen den neuen Grundriss, dann wächst Teil für Teil heraus.', 'Jeder Wechsel braucht knapp drei Sekunden.', 1],
    B: ['Ein Aufzug', 'Der ganze Boden fährt als eine Platte hinunter und kommt mit der neuen Seite wieder herauf.', 'Alles bewegt sich gleich, kein Teil bekommt Gewicht.'],
    C: ['Auf Sockeln', 'Erst wachsen die Sockel, dann hebt sich jedes Teil aus seinem Sockel. Zwei Bewegungen nacheinander.', 'Die längste Lösung, etwa dreieinhalb Sekunden.'],
    D: ['Die Platte dreht', 'Der Boden klappt um, die neue Seite liegt auf seiner Rückseite.', 'Sehr ähnlich wie das Wenden des Bretts im Spiel.'] } },
  { id: 'takt', t: 'Tempo Menü', frage: 'Wie schnell soll der Menüwechsel sein?', o: TEMPO('Der Wechsel') },
  { id: 'richten', t: 'Brett entsteht', frage: 'Wie entsteht das Brett vor der ersten Runde?', o: {
    1: ['Nach Bauplan', 'Der Grundriss wird in Messing gezeichnet. Dann wachsen Matten, Markt, Auktion und zuletzt dein Pult heraus, das Licht folgt.', 'Knapp zehn Sekunden. Ein Tipp kürzt ab.', 1],
    2: ['Von der Karte aus', 'Die Landkarte liegt zuerst, alles andere wächst in Ringen um sie herum.', 'Das Land steht im Mittelpunkt, dein Pult geht unter.'],
    3: ['Teile setzen sich', 'Dieselbe Reihenfolge, aber die Teile kommen von oben und setzen sich auf den Plan.', 'Passt weniger zu den Menüs, die aus dem Boden wachsen.'],
    4: ['Im Ganzen heraus', 'Das komplette Brett hebt sich langsam in einem Zug aus dem Schiefer.', 'Ruhig, aber es gibt am wenigsten zu sehen.'] } },
  { id: 'bautakt', t: 'Tempo Brett', frage: 'Wie schnell soll das Brett entstehen?', o: TEMPO('Der Aufbau') },
];
