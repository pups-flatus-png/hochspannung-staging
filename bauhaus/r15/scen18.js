/* round 18 (q43, DEC-086): scenarios, short games with a brief. Each sets the table (map, players, level), may change the
   start (setup), and is judged at the end (check): you must win, and keep its condition. Results live in gm2-14-stats.scen. */
const won = (S) => (S.ranking?.[0] ?? -1) === 0;
/* shortcut: a resumed game has no log of earlier rounds, so plants bought and given up before the reload go unseen; keep the log in the save if that matters */
const plantsBought = (C) => [...new Set([...(C.log || []).flatMap(L => (L.ev || []).filter(e => e.type === 'PlantWon' && e.pid === 0).map(e => e.plant)), ...C.ES.players[0].plants])];
export const SCEN = [
  { id: 'green', name: 'Green turn', de: 'Grüne Wende', map: 'bx', players: 4, level: 'hard',
    text: 'Win Benelux buying only green plants (wind, sun, fusion).',
    check: (S, C) => { const bad = plantsBought(C).filter(n => !['eco', 'fusion'].includes(C.E.PLANTS[n]?.type));
      return won(S) && !bad.length ? { ok: true } : { ok: false, why: bad.length ? `you bought plant ${bad[0]}, not green` : 'another company won' }; } },
  { id: 'late', name: 'Late starter', de: 'Spätstarter', map: 'de', players: 4, level: 'hard',
    text: 'Win Germany starting with €30 less than every rival.',
    setup: (S) => ({ ...S, players: S.players.map((p, i) => i === 0 ? { ...p, money: p.money - 30 } : p) }),
    check: (S) => won(S) ? { ok: true } : { ok: false, why: 'another company won' } },
  { id: 'atomfrei', name: 'No nuclear', de: 'Atomfrei', map: 'fr', players: 4, level: 'expert',
    text: 'Win France against Expert rivals without ever owning a uranium plant.',
    check: (S, C) => { const bad = plantsBought(C).filter(n => C.E.PLANTS[n]?.type === 'uranium');
      return won(S) && !bad.length ? { ok: true } : { ok: false, why: bad.length ? `you bought uranium plant ${bad[0]}` : 'another company won' }; } },
];
export const scenOf = (id) => SCEN.find(x => x.id === id);
