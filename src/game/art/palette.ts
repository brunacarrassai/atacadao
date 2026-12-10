/** Paleta quente e coerente (inspirada em jogos de fazenda/simulação 2D). */
export const PAL = {
  outline: '#2b1d16',
  outlineSoft: '#4a3428',

  floorA: '#ddd5c4',
  floorB: '#d2c9b6',
  floorGrout: '#bfb5a1',
  floorShine: '#e9e3d6',

  concrete: '#a39d92',
  concreteDark: '#918b80',
  concreteLight: '#b1ab9f',

  wallTop: '#5a463c',
  wallTopEdge: '#6e5649',
  wallTopDark: '#3a2c25',
  wallTrim: '#6b4b35',
  wallCream: '#efe3c6',
  wallCreamShade: '#e2d3b0',
  brandRed: '#c8372d',
  brandRedDark: '#9a2620',
  brandYellow: '#f0b429',
  baseboard: '#5b4030',

  metal: '#c3cad3',
  metalDark: '#8d96a3',
  metalLight: '#eef1f4',
  priceStrip: '#f5d042',

  rackBlue: '#2f5d8a',
  rackBlueDark: '#1f3f60',
  rackOrange: '#e07b2a',
  rackOrangeDark: '#a8561a',

  card: '#c8955a',
  cardDark: '#9c6b3c',
  cardLight: '#dbab70',
  cardTape: '#ead09c',

  wood: '#a5784a',
  woodDark: '#7a5432',
  woodLight: '#c49461',

  glass: '#9fd0dc',
  glassLight: '#d8f0f4',
  glassFrame: '#6c7a84',

  ui: {
    frameDark: '#3b2416',
    frame: '#a0612f',
    frameLight: '#d8a05a',
    paper: '#f4dfb0',
    paperDark: '#e3c48a',
    ink: '#3b2416',
    inkSoft: '#7a5533',
    green: '#5fae4a',
    yellow: '#f0c43a',
    red: '#d4483b',
  },
} as const;

export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}
