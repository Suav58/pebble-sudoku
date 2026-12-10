/**
 * palette.ts
 *
 * Nine pebble colours. Two sets, both chosen to stay distinguishable:
 *
 *  - Okabe-Ito extended: Okabe & Ito's eight colours, safe for the common
 *    colour-vision deficiencies, plus a ninth, a neutral grey.
 *  - Munsell 9 hue: nine hues spaced evenly round the Munsell hue circle
 *    at medium value and strong chroma (sRGB approximations).
 *
 * Every pebble can also show dots (1 to 9, like dice). They are off at
 * first; they help a child who mixes two colours, and they are a quiet
 * bridge to the digits of real Sudoku later.
 */

export interface Pebble {
  hex: string;
  name: string;
  nameRu: string;
}

export const OKABE_ITO_EXTENDED: Pebble[] = [
  { hex: '#E69F00', name: 'orange', nameRu: 'оранжевый' },
  { hex: '#56B4E9', name: 'sky blue', nameRu: 'голубой' },
  { hex: '#009E73', name: 'green', nameRu: 'зелёный' },
  { hex: '#F0E442', name: 'yellow', nameRu: 'жёлтый' },
  { hex: '#0072B2', name: 'dark blue', nameRu: 'синий' },
  { hex: '#D55E00', name: 'red', nameRu: 'красный' },
  { hex: '#CC79A7', name: 'pink', nameRu: 'розовый' },
  { hex: '#1A1A1A', name: 'black', nameRu: 'чёрный' },
  { hex: '#9A9A9A', name: 'grey', nameRu: 'серый' },
];

export const MUNSELL_9: Pebble[] = [
  { hex: '#C0392F', name: 'red', nameRu: 'красный' },
  { hex: '#D2731E', name: 'orange', nameRu: 'оранжевый' },
  { hex: '#D9B500', name: 'yellow', nameRu: 'жёлтый' },
  { hex: '#86A92F', name: 'leaf green', nameRu: 'салатовый' },
  { hex: '#1F9158', name: 'green', nameRu: 'зелёный' },
  { hex: '#00908E', name: 'sea green', nameRu: 'бирюзовый' },
  { hex: '#2A73B8', name: 'blue', nameRu: 'синий' },
  { hex: '#6656AC', name: 'violet', nameRu: 'фиолетовый' },
  { hex: '#AE3F87', name: 'purple', nameRu: 'пурпурный' },
];

export type PaletteName = 'okabe-ito' | 'munsell';

export function palette(name: PaletteName): Pebble[] {
  return name === 'munsell' ? MUNSELL_9 : OKABE_ITO_EXTENDED;
}

/** Colour k (1-based) of a board with n colours. Small boards use the
 *  first n colours, so the first pebbles a child meets stay the same. */
export function pebble(name: PaletteName, k: number): Pebble {
  return palette(name)[k - 1];
}
