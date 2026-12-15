/* GM2 Bauhaus — design tokens shared by the 3D world and the interface.
   Refined primaries (red, yellow, blue) plus black and paper, with three secondaries for companies.
   Shape language (Kandinsky-adjacent): every resource and company has a primitive of its own,
   so nothing depends on colour alone. */
export const PAL = {
  paper: '#F2EFE7', paper2: '#E7E2D6', paper3: '#D9D3C5', stone: '#B9B3A6', grey: '#7D7972', ink: '#161616', ink2: '#3A3936',
  red: '#D7301F', yellow: '#F1BE00', blue: '#1E4D9F', green: '#1D7F55', orange: '#E26B12', violet: '#653C93', white: '#FFFFFF',
};

/* resources: colour + primitive (2D glyph / 3D solid) */
export const RES = ['coal', 'oil', 'garbage', 'uranium'];
export const RES_BH = {
  coal:    { name: 'Coal',    col: PAL.ink,    ink: PAL.white, shape: 'square',   solid: 'cube' },
  oil:     { name: 'Oil',     col: PAL.blue,   ink: PAL.white, shape: 'circle',   solid: 'cylinder' },
  garbage: { name: 'Garbage', col: PAL.orange, ink: PAL.ink,   shape: 'triangle', solid: 'prism' },
  uranium: { name: 'Uranium', col: PAL.yellow, ink: PAL.ink,   shape: 'diamond',  solid: 'octahedron' },
};

/* plant types: the band colour of a plant card */
export const PLANT_BH = {
  coal: { col: PAL.ink, ink: PAL.white, label: 'Coal' }, oil: { col: PAL.blue, ink: PAL.white, label: 'Oil' },
  hybrid: { col: `linear-gradient(135deg, ${PAL.ink} 0 50%, ${PAL.blue} 50% 100%)`, ink: PAL.white, label: 'Coal or oil' },
  garbage: { col: PAL.orange, ink: PAL.ink, label: 'Garbage' }, uranium: { col: PAL.yellow, ink: PAL.ink, label: 'Uranium' },
  eco: { col: PAL.green, ink: PAL.white, label: 'Renewable' }, fusion: { col: PAL.violet, ink: PAL.white, label: 'Fusion' },
};

/* Founders' Era companies (names per ROSTER.md); Bauhaus marks: a coloured tile with a paper primitive cut out */
export const CO_BH = {
  kohle: { name: 'Kohle & Stahl', col: PAL.ink,    ink: PAL.white, mark: 'square',   ability: 'Coal and hybrid plants store 3× fuel' },
  eco:   { name: 'EcoStar',       col: PAL.green,  ink: PAL.white, mark: 'semi',     ability: 'Renewable plants −3 €' },
  petro: { name: 'Petronord',     col: PAL.blue,   ink: PAL.white, mark: 'circle',   ability: 'Oil −1 € per purchase' },
  atom:  { name: 'Atomix',        col: PAL.yellow, ink: PAL.ink,   mark: 'diamond',  ability: 'Uranium plants −6 €, uranium −1 € per unit' },
  netz:  { name: 'Netzbau',       col: PAL.red,    ink: PAL.white, mark: 'cross',    ability: 'One connection up to 3 € free each round' },
  recy:  { name: 'Recycla',       col: PAL.orange, ink: PAL.ink,   mark: 'triangle', ability: 'Garbage plants −2 €' },
};

/* the four phases of a round, each with its own primitive */
export const PHASES = [
  { id: 'auction', name: 'Auction', shape: 'circle' },
  { id: 'resources', name: 'Resources', shape: 'square' },
  { id: 'build', name: 'Build', shape: 'triangle' },
  { id: 'power', name: 'Power', shape: 'diamond' },
];

/* SVG primitives on a 24-unit box */
export function shapeSVG(shape, fill, size = 24, extra = '') {
  const p = {
    square: `<rect x="3" y="3" width="18" height="18"/>`,
    circle: `<circle cx="12" cy="12" r="9.5"/>`,
    triangle: `<path d="M12 2.5 22 21H2z"/>`,
    diamond: `<path d="M12 1.5 22.5 12 12 22.5 1.5 12z"/>`,
    semi: `<path d="M2 17a10 10 0 0 1 20 0z"/>`,
    cross: `<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>`,
    ring: `<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm0 5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/>`,
  }[shape];
  return `<svg class="shp" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" aria-hidden="true" ${extra}>${p}</svg>`;
}
export const resGlyph = (r, size = 24, empty = false) => {
  const d = RES_BH[r]; return empty ? shapeSVG(d.shape, 'none', size, `stroke="${PAL.stone}" stroke-width="2"`) : shapeSVG(d.shape, d.col, size);
};
export function coMark(co, size = 40) {
  const d = CO_BH[co];
  return `<span class="mark" style="--c:${d.col};--k:${d.ink};width:${size}px;height:${size}px" aria-label="${d.name}">${shapeSVG(d.mark, d.ink, Math.round(size * .62))}</span>`;
}
