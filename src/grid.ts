/**
 * grid.ts
 *
 * Boards of every size the child meets on the way to 9×9: a single line of
 * pebbles, a small Latin square (rows and columns only), a single room of
 * four (the bed: 2×2, each colour once, no rows or columns), and Sudoku
 * proper with boxes ("rooms"): 4×4 (2×2 rooms), 6×6 (2×3 rooms), 9×9 (3×3 rooms).
 *
 * A board is a flat array of symbols, row-major; 0 is an empty well, 1..n
 * are pebble colours. Nothing here knows about colours or children.
 */

export interface Shape {
  rows: number;
  cols: number;
  /** Number of colours: every unit holds each colour exactly once. */
  n: number;
  /** Room height and width; 0 when the board has no rooms. */
  boxH: number;
  boxW: number;
}

export type Cells = number[];

export type UnitKind = 'row' | 'col' | 'box';

export interface Unit {
  kind: UnitKind;
  index: number;
  cells: number[];
}

export const LINE = (k: number): Shape => ({ rows: 1, cols: k, n: k, boxH: 0, boxW: 0 });
export const LATIN = (k: number): Shape => ({ rows: k, cols: k, n: k, boxH: 0, boxW: 0 });
/** One room of four on its own: its rows and columns, of two, say nothing. */
export const BED: Shape = { rows: 2, cols: 2, n: 4, boxH: 2, boxW: 2 };
export const SUDOKU4: Shape = { rows: 4, cols: 4, n: 4, boxH: 2, boxW: 2 };
export const SUDOKU6: Shape = { rows: 6, cols: 6, n: 6, boxH: 2, boxW: 3 };
export const SUDOKU9: Shape = { rows: 9, cols: 9, n: 9, boxH: 3, boxW: 3 };

export function size(s: Shape): number {
  return s.rows * s.cols;
}

export function rowOf(s: Shape, i: number): number {
  return Math.floor(i / s.cols);
}

export function colOf(s: Shape, i: number): number {
  return i % s.cols;
}

export function boxOf(s: Shape, i: number): number {
  if (!s.boxH) return -1;
  const r = rowOf(s, i), c = colOf(s, i);
  return Math.floor(r / s.boxH) * (s.cols / s.boxW) + Math.floor(c / s.boxW);
}

const unitCache = new Map<string, Unit[]>();

/** Every unit that must hold each colour once. Units of one cell (the
 *  "columns" of a single line) say nothing and are left out. */
export function units(s: Shape): Unit[] {
  const key = `${s.rows}x${s.cols}/${s.boxH}x${s.boxW}`;
  const hit = unitCache.get(key);
  if (hit) return hit;
  const out: Unit[] = [];
  if (s.cols === s.n) {
    for (let r = 0; r < s.rows; r++) {
      out.push({ kind: 'row', index: r, cells: Array.from({ length: s.cols }, (_, c) => r * s.cols + c) });
    }
  }
  if (s.rows === s.n) {
    for (let c = 0; c < s.cols; c++) {
      out.push({ kind: 'col', index: c, cells: Array.from({ length: s.rows }, (_, r) => r * s.cols + c) });
    }
  }
  if (s.boxH) {
    const boxes = (s.rows / s.boxH) * (s.cols / s.boxW);
    for (let b = 0; b < boxes; b++) out.push({ kind: 'box', index: b, cells: [] });
    for (let i = 0; i < size(s); i++) out[out.length - boxes + boxOf(s, i)].cells.push(i);
  }
  unitCache.set(key, out);
  return out;
}

/** The units a cell belongs to. */
export function unitsOf(s: Shape, i: number): Unit[] {
  return units(s).filter(u => u.cells.includes(i));
}

/** Every other cell that shares a unit with cell i. */
const peerCache = new Map<string, number[][]>();

export function peers(s: Shape, i: number): number[] {
  const key = `${s.rows}x${s.cols}/${s.boxH}x${s.boxW}`;
  let all = peerCache.get(key);
  if (!all) {
    all = Array.from({ length: size(s) }, (_, k) => {
      const set = new Set<number>();
      for (const u of unitsOf(s, k)) for (const j of u.cells) if (j !== k) set.add(j);
      return [...set];
    });
    peerCache.set(key, all);
  }
  return all[i];
}

/** True when no unit holds a colour twice (empty wells ignored). */
export function isConsistent(s: Shape, cells: Cells): boolean {
  for (const u of units(s)) {
    const seen = new Set<number>();
    for (const i of u.cells) {
      const v = cells[i];
      if (!v) continue;
      if (seen.has(v)) return false;
      seen.add(v);
    }
  }
  return true;
}

export function isComplete(s: Shape, cells: Cells): boolean {
  return cells.every(v => v > 0) && isConsistent(s, cells);
}

/** The peers of cell i already holding colour v: the pebbles that say "no". */
export function conflicts(s: Shape, cells: Cells, i: number, v: number): number[] {
  return peers(s, i).filter(j => cells[j] === v);
}
