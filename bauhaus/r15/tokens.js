/* GM2 Bauhaus round 3 — tokens (review 2: one fuel unit per icon, initials-only marks, literal plant motifs).
   Round 2 notes: Paper control desk, dark stage for the world.
   Changes from round 1 (review 2026-11-24): Kohle & Stahl brown, garbage yellow, uranium red,
   fuel drawn as objects (briquettes, barrel, bale, rod), company marks carry initials, Werkbund type. */
export const PAL = {
  paper: '#EEEDE8', paper2: '#E3E0D7', paper3: '#D5D1C6', stone: '#B3AD9F', grey: '#6A665F', ink: '#161616', ink2: '#3A3936',
  stage: '#18181A', stage2: '#232325', stage3: '#3A3A3C',
  red: '#D7301F', yellow: '#F1BE00', blue: '#1E4D9F', green: '#1D7F55', orange: '#E26B12', violet: '#653C93', brown: '#7A4A2A', white: '#FFFFFF',
};
export const RES = ['coal', 'oil', 'garbage', 'uranium'];
export const RES_BH = {
  coal:    { name: 'Coal',    col: PAL.ink,    ink: PAL.white, obj: 'briquettes' },
  oil:     { name: 'Oil',     col: PAL.blue,   ink: PAL.white, obj: 'barrel' },
  garbage: { name: 'Garbage', col: PAL.yellow, ink: PAL.ink,   obj: 'bale' },
  uranium: { name: 'Uranium', col: PAL.red,    ink: PAL.white, obj: 'rod' },
};
/* plant posters: ground colour, ink, and a motif per type */
export const PLANT_BH = {
  coal:    { bg: PAL.ink,    ink: PAL.white, label: 'Coal',        motif: 'stack' },
  oil:     { bg: PAL.blue,   ink: PAL.white, label: 'Oil',         motif: 'rings' },
  hybrid:  { bg: `linear-gradient(135deg, ${PAL.ink} 0 50%, ${PAL.blue} 50% 100%)`, ink: PAL.white, label: 'Coal or oil', motif: 'split' }, /* coal black meets oil blue; bg is a gradient, so use it only in background, never as a colour */
  garbage: { bg: PAL.yellow, ink: PAL.ink,   label: 'Garbage',     motif: 'tri' },
  uranium: { bg: PAL.red,    ink: PAL.white, label: 'Uranium',     motif: 'rod' },
  eco:     { bg: PAL.green,  ink: PAL.white, label: 'Renewable',   motif: 'sun' },
  fusion:  { bg: PAL.violet, ink: PAL.white, label: 'Fusion',      motif: 'rings' },
  flux:    { bg: PAL.ink2,   ink: PAL.white, label: 'Any fuel',    motif: 'flux' }, /* DEC-057: promo plant 33⅓ */
};
export const CO_BH = {
  kohle: { name: 'Kohle & Stahl', ini: 'KS', col: PAL.brown,  ink: PAL.white, mark: 'square',   malus: 'Eco plants +2 €', ability: 'Coal and hybrid plants store 3× fuel', strategy: 'Grab cheap coal plants early; your big stores let you buy fuel when it is cheapest and ride out shortages.' },
  eco:   { name: 'EcoStar',       ini: 'ES', col: PAL.green,  ink: PAL.white, mark: 'semi',     malus: 'Coal +1 € per purchase', ability: 'Renewable plants −3 €', strategy: 'Go green: renewable plants burn nothing, so your cash goes into cities instead of fuel.' },
  petro: { name: 'Petronord',     ini: 'PN', col: PAL.blue,   ink: PAL.white, mark: 'circle',   malus: 'Uranium +1 € per unit', ability: 'Oil −1 € per purchase', strategy: 'Live on oil: buy every round at a discount and keep rivals short when the market runs thin.' },
  atom:  { name: 'Atomix',        ini: 'AX', col: PAL.yellow, ink: PAL.ink,   mark: 'diamond',  malus: 'Oil plants +2 €', ability: 'Uranium plants −6 €, uranium −1 € per unit', strategy: 'Wait for the big uranium plants; one reactor powers many cities on very little fuel.' },
  netz:  { name: 'Netzbau',       ini: 'NB', col: PAL.red,    ink: PAL.white, mark: 'cross',    malus: 'Every plant +1 € at auction', ability: 'One connection up to 3 € free each round', strategy: 'Expand fast: a free connection every round makes long routes cheap. Claim the centre first.' },
  recy:  { name: 'Recycla',       ini: 'RC', col: PAL.orange, ink: PAL.ink,   mark: 'triangle', malus: 'Uranium plants +3 €', ability: 'Garbage plants −2 €', strategy: 'Use the garbage nobody wants; cheap garbage plants keep your fuel bill low all game.' },
};
export const PHASES = [
  { id: 'auction', name: 'Auction', shape: 'circle', rule: 'Buy one power plant. Bid against the others or pass.' },
  { id: 'resources', name: 'Resources', shape: 'square', rule: 'Buy fuel for your plants. Last place buys first.' },
  { id: 'build', name: 'Build', shape: 'triangle', rule: 'Connect new cities to your network. Last place builds first.' },
  { id: 'power', name: 'Power', shape: 'diamond', rule: 'Burn fuel, power your cities, collect your income.' },
];

const SH = {
  square: '<rect x="3" y="3" width="18" height="18"/>', circle: '<circle cx="12" cy="12" r="9.5"/>', triangle: '<path d="M12 2.5 22 21H2z"/>',
  diamond: '<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>', semi: '<path d="M2 17a10 10 0 0 1 20 0z"/>', cross: '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
};
export const shapeSVG = (s, fill, size = 24) => `<svg class="shp" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" aria-hidden="true">${SH[s]}</svg>`;

/* fuel as Bauhaus objects, always ONE unit: a coal briquette, an oil barrel, a garbage bale, a uranium rod */
export function fuel(r, size = 24, state = 'on') {
  const c = state === 'empty' ? 'none' : RES_BH[r].col, st = state === 'empty' ? `stroke="${PAL.stone}" stroke-width="1.6"` : '', k = state === 'empty' ? PAL.stone : (r === 'garbage' ? PAL.ink : PAL.paper);
  const b = {
    coal: `<path d="M4 8 12 4 20 8 20 17 12 21 4 17Z" fill="${c}" ${st}/><path d="M4 8 12 12 20 8M12 12V21" fill="none" stroke="${k}" stroke-width="1.3" stroke-opacity=".55"/>`,
    oil: `<rect x="5" y="2.5" width="14" height="19" rx="1.5" fill="${c}" ${st}/><rect x="5" y="8" width="14" height="1.6" fill="${k}"/><rect x="5" y="14.4" width="14" height="1.6" fill="${k}"/>`,
    garbage: `<rect x="3" y="4" width="18" height="16" fill="${c}" ${st}/><path d="M3 4 21 20M21 4 3 20" stroke="${k}" stroke-width="1.6"/>`,
    uranium: `<rect x="8" y="5" width="8" height="17" fill="${c}" ${st}/><circle cx="12" cy="5" r="4" fill="${c}" ${st}/><rect x="8" y="12" width="8" height="1.6" fill="${k}"/>`,
  }[r];
  return `<svg class="fuel" viewBox="0 0 24 24" width="${size}" height="${size}" aria-label="${RES_BH[r].name}" role="img">${b}</svg>`;
}
/* round 11: in Classic the companies are just colours, as in the board game: no names, no initials.
   The game sets MODE.classic; names and marks everywhere follow it. */
/* round 12: which of the three paper maps is shown (cream, tone, color) */
export const MAP = { style: 'color' }; /* round 13 (q05): Coloured is the default */
export const MODE = { classic: false };
const COLN = { kohle: 'Brown', eco: 'Green', petro: 'Blue', atom: 'Yellow', netz: 'Red', recy: 'Orange' };
for (const [k, d] of Object.entries(CO_BH)) { d.fullName = d.name; d.colName = COLN[k]; Object.defineProperty(d, 'name', { get() { return MODE.classic ? COLN[k] : d.fullName; }, enumerable: true, configurable: true }); }
export function coMark(co, size = 40) {
  const d = CO_BH[co];
  if (MODE.classic) return `<span class="mark mark-c" style="--c:${d.col};--k:${d.ink};width:${size}px;height:${size}px;font-size:${size}px" aria-label="${d.name}"><b></b>${shapeSVG(d.mark, d.ink, Math.round(size * .56))}</span>`;
  return `<span class="mark" style="--c:${d.col};--k:${d.ink};width:${size}px;height:${size}px;font-size:${size}px" aria-label="${d.name}"><b>${d.ini}</b></span>`;
}
/* the poster motif: the plant itself, drawn from rectangles, circles and triangles, set into the bottom-right of a 100×100 box */
export function motif(type) {
  const k = PLANT_BH[type].ink, Y = PAL.yellow, R = PAL.red, P = PAL.paper, B = PAL.blue, I = PAL.ink;
  const m = {
    /* coal: a works hall with two chimneys and round smoke */
    coal: `<rect x="44" y="70" width="56" height="30" fill="${k}" opacity=".9"/><path d="M44 70 58 60 58 70 72 60 72 70 86 60 86 70Z" fill="${k}" opacity=".9"/><rect x="88" y="34" width="8" height="36" fill="${k}"/><rect x="76" y="44" width="7" height="26" fill="${k}" opacity=".75"/><circle cx="92" cy="24" r="7" fill="${k}" opacity=".35"/><circle cx="82" cy="14" r="5" fill="${k}" opacity=".22"/><rect x="50" y="80" width="10" height="8" fill="${R}"/>`,
    /* oil: two storage tanks and a derrick */
    oil: `<rect x="48" y="74" width="26" height="26" rx="3" fill="${k}" opacity=".9"/><rect x="48" y="70" width="26" height="6" rx="3" fill="${k}"/><rect x="76" y="82" width="20" height="18" rx="3" fill="${k}" opacity=".75"/><path d="M84 30 94 70H74Z" fill="none" stroke="${Y}" stroke-width="3"/><path d="M78 56H90M80 46H88" stroke="${Y}" stroke-width="2.5"/>`,
    /* hybrid: a hall with a chimney and a tank beside it, drawn in ink like coal and oil; the split ground carries the blue */
    hybrid: `<rect x="44" y="72" width="34" height="28" fill="${k}" opacity=".9"/><rect x="64" y="40" width="8" height="32" fill="${k}"/><circle cx="68" cy="30" r="6" fill="${k}" opacity=".3"/><rect x="80" y="76" width="18" height="24" rx="3" fill="${k}" opacity=".75"/><rect x="80" y="72" width="18" height="6" rx="3" fill="${k}" opacity=".75"/>`,
    /* garbage: an incinerator, a tall chimney, a bale going in */
    garbage: `<path d="M44 100V68L70 56V100Z" fill="${k}" opacity=".85"/><rect x="70" y="62" width="26" height="38" fill="${k}" opacity=".7"/><rect x="88" y="26" width="8" height="36" fill="${k}"/><rect x="50" y="86" width="12" height="12" fill="${R}"/>`,
    /* uranium: a cooling tower with a reactor dome */
    uranium: `<path d="M50 100C56 82 56 66 52 50H82C78 66 78 82 84 100Z" fill="${k}" opacity=".9"/><path d="M58 50C62 40 72 38 76 50" fill="${k}" opacity=".3"/><path d="M84 100V82A9 9 0 0 1 100 82V100Z" fill="${Y}"/>`,
    /* renewables: a wind turbine under the sun */
    eco: `<circle cx="84" cy="30" r="12" fill="${Y}"/><rect x="66" y="52" width="4" height="48" fill="${k}"/><path d="M68 52 68 22 72 26ZM68 52 42 64 46 59ZM68 52 92 68 88 70Z" fill="${k}"/><circle cx="68" cy="52" r="4" fill="${k}"/><rect x="40" y="94" width="60" height="6" fill="${k}" opacity=".5"/>`,
    /* fusion: a torus seen from the side */
    /* flux (promo): the four fuel colours in one block */
    flux: `<rect x="48" y="60" width="16" height="16" fill="${P}" opacity=".85"/><rect x="66" y="60" width="16" height="16" fill="${B}"/><rect x="48" y="78" width="16" height="16" fill="${Y}"/><rect x="66" y="78" width="16" height="16" fill="${R}"/>`,
    fusion: `<ellipse cx="72" cy="80" rx="26" ry="14" fill="none" stroke="${k}" stroke-width="7" opacity=".9"/><circle cx="72" cy="80" r="6" fill="${Y}"/>`,
  }[type] || '';
  return `<svg class="motif" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">${m}</svg>`;
}
