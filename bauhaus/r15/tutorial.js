/* Tutorial (GM-97): a taught first game. Lesson cards pause play the first time each idea comes up (goal, auction, fuel,
   build, power, turn order, Step 2, full plant slots); the yellow tag of the guided game (screen.js GUIDE) says what to tap.
   Each string is [English, German] and stands alone as a text node, so i18n.js can swap it (TUT_WORDS feeds its table).
   Seen lessons live in localStorage gm2-19-tut, cleared when a tutorial starts. */
const K = 'gm2-19-tut', OFF = 'gm2-19-tut-off';
const rd = () => { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; } };
export const tutorialReset = () => { try { localStorage.removeItem(K); localStorage.removeItem(OFF); } catch {} };
export const TUTORIAL = { map: 'de', players: 3, level: 'normal', seed: 1949 }; /* the table: Germany, you and two rivals; the same deal every time */

/* when: (S, phase, me) => bool. shape: the Bauhaus mark on the card. pages: [title, [paragraphs]] */
const LESSONS = [
  { id: 'welcome', shape: 'disc', when: (S, ph) => ph === 'auction' && S.round === 1, pages: [
    [['Welcome, engineer', 'Willkommen, Ingenieur'], [['You run a power company. You buy power plants, connect cities to your network and power them with fuel.', 'Du führst ein Stromunternehmen. Du kaufst Kraftwerke, verbindest Städte mit deinem Netz und versorgst sie mit Brennstoff.'], ['This lesson plays a real game against two rivals. Cards like this one stop the game the first time something new comes up.', 'Diese Lektion ist ein echtes Spiel gegen zwei Rivalen. Karten wie diese halten das Spiel an, sobald etwas Neues vorkommt.']]],
    [['How you win', 'So gewinnst du'], [['When one company has connected 17 cities, the game ends at the end of that round.', 'Hat eine Firma 17 Städte verbunden, endet das Spiel am Ende dieser Runde.'], ['The winner is the company that can power the most cities. Ties go to the one with more cash.', 'Gewinner ist, wer die meisten Städte mit Strom versorgen kann. Bei Gleichstand gewinnt, wer mehr Bargeld hat.']]],
    [['One round, four phases', 'Eine Runde, vier Phasen'], [['Auction: buy a power plant. Resources: buy its fuel. Build: connect new cities. Power: burn fuel, power cities and get paid.', 'Auktion: Kraftwerk kaufen. Rohstoffe: Brennstoff kaufen. Bauen: neue Städte verbinden. Strom: Brennstoff verbrennen, Städte versorgen, Geld einnehmen.'], ['A plant is worth nothing without cities to power, and cities earn nothing without a plant to power them. Grow both.', 'Ein Kraftwerk nützt ohne Städte nichts, und Städte bringen ohne Kraftwerk nichts ein. Wachse mit beidem.']]],
    [['Your desk', 'Dein Pult'], [['On the left is the desk: the phases across the top, the plants for sale, and your company with your cash at the bottom. The map on the right shows the network.', 'Links liegt das Pult: oben die Phasen, in der Mitte die Kraftwerke im Angebot, unten deine Firma mit deinem Bargeld. Rechts zeigt die Karte das Netz.'], ['The order of play is along the top, with “Market” for fuel prices and “Race” for the cities left to the end. The yellow tag points at the next thing to tap. You start with €50.', 'Oben läuft die Spielreihenfolge, daneben „Market“ für die Rohstoffpreise und „Race“ für die Städte bis zum Ende. Das gelbe Schild zeigt auf das, was du als Nächstes antippst. Du startest mit 50 €.']]],
  ] },
  { id: 'auction', shape: 'disc', when: (S, ph) => ph === 'auction' && S.round === 1, pages: [
    [['The plant market', 'Der Kraftwerksmarkt'], [['The top row can be bought now. The row below shows what comes next and cannot be bought yet.', 'Die obere Reihe kann jetzt gekauft werden. Die Reihe darunter zeigt, was als Nächstes kommt, und ist noch nicht kaufbar.'], ['Every plant is a number, the fuel it burns, and how many cities it can power.', 'Jedes Kraftwerk hat eine Nummer, den Brennstoff, den es verbrennt, und die Zahl der Städte, die es versorgt.']]],
    [['Reading a plant', 'Ein Kraftwerk lesen'], [['The number is the lowest bid. The fuel is what it burns in one round. After the arrow: the cities it can power.', 'Die Nummer ist das Mindestgebot. Der Brennstoff ist, was es in einer Runde verbrennt. Nach dem Pfeil: die Zahl der Städte, die es versorgt.'], ['Wind and sun plants need no fuel at all, but they are rarer and often weaker.', 'Wind- und Solarkraftwerke brauchen keinen Brennstoff, sind aber seltener und oft schwächer.']]],
    [['Bidding', 'Bieten'], [['Pick a plant and open the bidding. Rivals may raise; the highest bid wins and pays the bank. Pass to keep your money.', 'Wähle ein Kraftwerk und eröffne die Auktion. Rivalen dürfen überbieten; das höchste Gebot gewinnt und zahlt an die Bank. Wer passt, behält sein Geld.'], ['In round 1 you may not pass: everyone must buy a plant. A cheap one is a fine start.', 'In Runde 1 darfst du nicht passen: jeder muss ein Kraftwerk kaufen. Ein günstiges ist ein guter Start.']]],
  ] },
  { id: 'resources', shape: 'square', when: (S, ph) => ph === 'resources', pages: [
    [['Fuel', 'Brennstoff'], [['Coal, oil, garbage and uranium are sold from a market. The cheapest units sit at the bottom and sell first, so prices rise as the market empties.', 'Kohle, Öl, Müll und Uran werden vom Markt verkauft. Die günstigsten Einheiten liegen unten und gehen zuerst weg, die Preise steigen also, wenn der Markt sich leert.'], ['Buy only what your plants burn. A plant stores up to twice what it burns in one round.', 'Kaufe nur, was deine Kraftwerke verbrennen. Ein Kraftwerk lagert höchstens das Doppelte seines Rundenverbrauchs.']]],
    [['Last place buys first', 'Der Letzte kauft zuerst'], [['In this phase the order is reversed. The company with the fewest cities buys first and gets the cheap fuel.', 'In dieser Phase ist die Reihenfolge umgekehrt. Die Firma mit den wenigsten Städten kauft zuerst und bekommt den günstigen Brennstoff.']]],
  ] },
  { id: 'build', shape: 'triangle', when: (S, ph) => ph === 'build', pages: [
    [['Building your network', 'Dein Netz bauen'], [['You pay twice for a new city: the city itself and the line from your network to it. Longer lines cost more.', 'Für eine neue Stadt zahlst du doppelt: für die Stadt selbst und für die Leitung von deinem Netz dorthin. Längere Leitungen kosten mehr.'], ['Your first city needs no line. The first company in a city pays €10, the second €15, the third €20.', 'Deine erste Stadt braucht keine Leitung. Die erste Firma in einer Stadt zahlt 10 €, die zweite 15 €, die dritte 20 €.']]],
    [['Do not build past your plants', 'Nicht über die Kraftwerke hinaus bauen'], [['Only cities your plants can power earn money. With a plant for 2 cities, a third city pays nothing yet.', 'Nur Städte, die deine Kraftwerke versorgen können, bringen Geld. Mit einem Kraftwerk für 2 Städte bringt eine dritte noch nichts.'], ['Early on, only one company may own each city. Last place builds first.', 'Anfangs darf jede Stadt nur eine Firma besitzen. Der Letzte baut zuerst.']]],
  ] },
  { id: 'power', shape: 'diamond', when: (S, ph) => ph === 'power', pages: [
    [['Power and income', 'Strom und Einkommen'], [['Switch your plants on. Each burns its fuel and powers cities up to its number. You may power fewer cities and save fuel.', 'Schalte deine Kraftwerke ein. Jedes verbrennt seinen Brennstoff und versorgt bis zu seiner Städtezahl Städte. Du darfst weniger Städte versorgen und Brennstoff sparen.'], ['Income depends on cities powered: none pays €10, one pays €22, three pay €44.', 'Das Einkommen hängt von den versorgten Städten ab: keine bringen 10 €, eine 22 €, drei 44 €.']]],
    [['The round ends', 'Das Rundenende'], [['After you are paid, fuel is refilled in the market and the plant market is updated. Then the next round starts with a new order.', 'Nach der Auszahlung wird der Brennstoffmarkt aufgefüllt und der Kraftwerksmarkt aktualisiert. Dann beginnt die nächste Runde mit neuer Reihenfolge.']]],
  ] },
  { id: 'order', shape: 'disc', when: (S, ph) => ph === 'auction' && S.round === 2, pages: [
    [['Leading is a handicap', 'Führen ist ein Nachteil'], [['Turn order is set each round: the company with the most cities goes first.', 'Die Reihenfolge wird jede Runde neu bestimmt: Die Firma mit den meisten Städten ist zuerst dran.'], ['That is a disadvantage. The leader chooses plants first, but buys fuel and builds last, when the best is gone. Trailing companies get cheaper fuel and the first pick of cities.', 'Das ist ein Nachteil. Der Führende wählt zuerst Kraftwerke, kauft aber Brennstoff und baut zuletzt, wenn das Beste weg ist. Wer zurückliegt, bekommt günstigeren Brennstoff und die erste Wahl bei Städten.']]],
  ] },
  { id: 'full', shape: 'square', when: (S, ph, me) => ph === 'auction' && S.players[me]?.plants.length >= 3, pages: [
    [['Plant slots are full', 'Alle Plätze belegt'], [['You can own three plants. To buy a fourth you must give one up, so the new one has to be better.', 'Du kannst drei Kraftwerke besitzen. Für ein viertes musst du eines abgeben, das neue muss also besser sein.']]],
  ] },
  { id: 'step2', shape: 'triangle', when: (S) => S.step >= 2, pages: [
    [['Stage 2 begins', 'Stufe 2 beginnt'], [['Someone has connected 7 cities. The smallest plant leaves the market and a new one comes in.', 'Jemand hat 7 Städte verbunden. Das kleinste Kraftwerk verlässt den Markt, ein neues kommt hinein.'], ['Now every city has room for a second company, at €15. The fuel market is refilled faster.', 'Jetzt hat jede Stadt Platz für eine zweite Firma, für 15 €. Der Brennstoffmarkt wird schneller aufgefüllt.']]],
  ] },
];
export const TUT_WORDS = Object.fromEntries(LESSONS.flatMap(L => L.pages.flatMap(([t, ps]) => [t, ...ps])).map(([en, de]) => [en, de]));

const SHAPE = { disc: 'border-radius:50%;background:#D7301F', square: 'background:#1E4D9F', triangle: 'background:#F1BE00;clip-path:polygon(50% 0,100% 100%,0 100%)', diamond: 'background:#161616;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)' };
const CSS = `.tu19{position:absolute;inset:0;z-index:60;display:grid;place-items:center;background:rgba(22,22,22,.55)}
.tu19-c{width:560px;max-width:92%;background:var(--paper,#F4F1E8);color:var(--ink,#161616);box-shadow:inset 0 0 0 3px var(--ink,#161616),8px 8px 0 var(--ink,#161616);display:grid;gap:14px;padding:28px 32px 24px}
.tu19-h{display:flex;gap:16px;align-items:center}.tu19-m{flex:none;width:44px;height:44px;display:block}
.tu19-h h2{margin:0;font:700 28px/1.1 var(--f-d,inherit)}.tu19-k{font:700 12px/1 var(--f-t,inherit);letter-spacing:.14em;text-transform:uppercase;opacity:.6}
.tu19-c p{margin:0;font:500 18px/1.4 var(--f-t,inherit)}
.tu19-f{display:flex;gap:10px;align-items:center;margin-top:6px}.tu19-d{display:flex;gap:6px;flex:1}.tu19-d i{width:10px;height:10px;background:var(--ink,#161616);opacity:.25}.tu19-d i.on{opacity:1}
.tu19-s{background:none;font:600 14px/1 var(--f-t,inherit);text-decoration:underline;min-height:44px;padding:0 8px}`;

/* Shows every lesson that is due and unseen, one card with pages each; resolves when the player has read them (or skipped) */
export async function lessons(root, { S, phase, me }) {
  try { if (localStorage.getItem(OFF)) return; } catch {}
  const seen = rd(); const due = LESSONS.filter(L => !seen.includes(L.id) && L.when(S, phase, me));
  if (!due.length) return;
  if (!document.getElementById('tu19-css')) { const st = document.createElement('style'); st.id = 'tu19-css'; st.textContent = CSS; document.head.appendChild(st); }
  for (const L of due) {
    try { localStorage.setItem(K, JSON.stringify([...rd(), L.id])); } catch {}
    const skipped = await new Promise((res) => {
      let i = 0; const ov = document.createElement('div'); ov.className = 'tu19'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      const draw = () => { const [t, ps] = L.pages[i], last = i === L.pages.length - 1;
        ov.innerHTML = `<div class="tu19-c"><div class="tu19-h"><i class="tu19-m" style="${SHAPE[L.shape]}" aria-hidden="true"></i><div><span class="tu19-k">Tutorial</span><h2>${t[0]}</h2></div></div>${ps.map(p => `<p>${p[0]}</p>`).join('')}
          <div class="tu19-f"><span class="tu19-d" aria-hidden="true">${L.pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span>
            <button class="tu19-s">Skip lessons</button>${i ? '<button class="btn ghost tu19-b">Back</button>' : ''}<button class="btn go tu19-n">${last ? 'Got it' : 'Next'}</button></div></div>`;
        ov.querySelector('.tu19-n').onclick = () => { if (last) { ov.remove(); res(false); } else { i++; draw(); } };
        ov.querySelector('.tu19-b')?.addEventListener('click', () => { i--; draw(); });
        ov.querySelector('.tu19-s').onclick = () => { try { localStorage.setItem(OFF, '1'); } catch {} ov.remove(); res(true); };
        ov.querySelector('.tu19-n').focus({ preventScroll: true }); };
      root.appendChild(ov); draw(); ov.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    });
    if (skipped) return;
  }
}
