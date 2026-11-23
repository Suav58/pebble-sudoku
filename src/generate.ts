/**
 * generate.ts
 *
 * Full, valid boards ("gardens") of any shape.
 *
 * Felgenhauer & Jarvis count 6 670 903 752 021 072 936 960 9×9 grids and
 * Russell & Jarvis show that, up to the validity-preserving symmetries
 * (relabelling the digits, permuting rows within a band, bands, columns
 * within a stack, stacks, and transposing), only 5 472 730 538 essentially
 * different ones remain. Two uses of that here:
 *
 *  - randomFill draws a garden by randomised backtracking, so the child is
 *    not shown one essentially-same grid forever;
 *  - disguise applies a random F&J symmetry to a finished puzzle: the same
 *    puzzle, the same reasoning, a different look. That is how a lesson is
 *    repeated without the child memorising the picture, and the same
 *    symmetries are the "pebble magic" the child is shown after a chapter.
 */

import { type Cells, type Shape, size, peers } from './grid';
import { type Rng, shuffle } from './random';

/** A garden by randomised backtracking. Fast for every shape used here. */
export function randomFill(s: Shape, r: Rng): Cells {
  const cells: Cells = new Array(size(s)).fill(0);
  const peerList = Array.from({ length: size(s) }, (_, i) => peers(s, i));
  const symbols = Array.from({ length: s.n }, (_, k) => k + 1);
  const fill = (i: number): boolean => {
    if (i === cells.length) return true;
    for (const v of shuffle(symbols, r)) {
      if (peerList[i].some(j => cells[j] === v)) continue;
      cells[i] = v;
      if (fill(i + 1)) return true;
    }
    cells[i] = 0;
    return false;
  };
  fill(0);
  return cells;
}

export interface Symmetry {
  /** relabel[v] is the new colour of colour v (index 0 keeps 0). */
  relabel: number[];
  /** New row r reads old row rowPerm[r]; likewise columns. */
  rowPerm: number[];
  colPerm: number[];
  transpose: boolean;
}

/** Permutation of 0..len-1 that keeps blocks of `block` together and
 *  only shuffles within and between blocks (bands/stacks). */
function blockPerm(len: number, block: number, r: Rng): number[] {
  if (!block) return shuffle(Array.from({ length: len }, (_, i) => i), r);
  const bands = shuffle(Array.from({ length: len / block }, (_, i) => i), r);
  const out: number[] = [];
  for (const b of bands) for (const k of shuffle(Array.from({ length: block }, (_, i) => i), r)) out.push(b * block + k);
  return out;
}

export function randomSymmetry(s: Shape, r: Rng): Symmetry {
  const relabel = [0, ...shuffle(Array.from({ length: s.n }, (_, k) => k + 1), r)];
  const square = s.rows === s.cols && s.boxH === s.boxW;
  return {
    relabel,
    rowPerm: s.rows === 1 ? [0] : blockPerm(s.rows, s.boxH, r),
    colPerm: blockPerm(s.cols, s.boxW, r),
    transpose: square && r() < 0.5,
  };
}

export function applySymmetry(s: Shape, cells: Cells, g: Symmetry): Cells {
  const out: Cells = new Array(size(s)).fill(0);
  for (let r = 0; r < s.rows; r++) {
    for (let c = 0; c < s.cols; c++) {
      const [sr, sc] = g.transpose ? [g.colPerm[c], g.rowPerm[r]] : [g.rowPerm[r], g.colPerm[c]];
      out[r * s.cols + c] = g.relabel[cells[sr * s.cols + sc]];
    }
  }
  return out;
}

/** Recolour only: swap two colours everywhere. The child's "pebble magic". */
export function swapColours(cells: Cells, a: number, b: number): Cells {
  return cells.map(v => (v === a ? b : v === b ? a : v));
}
