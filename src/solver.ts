/**
 * solver.ts
 *
 * A solver that reasons the way a five-year-old is taught to, easiest
 * idea first. The order is the curriculum's, not the textbook's:
 *
 *   full-house  a row, column or room has one empty well: which colour is
 *               missing? ("Who is missing?" — the first game.)
 *   hidden-box  where can the red pebble go in this room? Every other well
 *               is taken or sees a red pebble.
 *   hidden-line the same question asked of a row or a column.
 *   naked       this well sees every colour but one.
 *
 * In Berthier's terms (The Hidden Logic of Sudoku) every candidate is a
 * point of four 2-D spaces, rc, rn, cn and bn, and a single is a cell of
 * one of them with one candidate left: the naked single lives in rc-space,
 * the hidden singles in bn, rn and cn. Children find the bn question (one
 * colour, one room) far easier than the rc one (one well, all colours),
 * which is why the naked single comes last here, not first.
 */

import { type Cells, type Shape, type Unit, type UnitKind, units, peers, size } from './grid';

export type Technique = 'full-house' | 'hidden-box' | 'hidden-line' | 'naked';

export const TECHNIQUE_ORDER: Technique[] = ['full-house', 'hidden-box', 'hidden-line', 'naked'];

export function rank(t: Technique): number {
  return TECHNIQUE_ORDER.indexOf(t);
}

export interface Move {
  cell: number;
  value: number;
  technique: Technique;
  /** The unit that decides it (absent for a naked single). */
  unit?: { kind: UnitKind; index: number };
}

export function candidates(s: Shape, cells: Cells, i: number): number[] {
  if (cells[i]) return [];
  const seen = new Set(peers(s, i).map(j => cells[j]));
  const out: number[] = [];
  for (let v = 1; v <= s.n; v++) if (!seen.has(v)) out.push(v);
  return out;
}

function hiddenIn(s: Shape, cells: Cells, u: Unit, cand: number[][]): Move[] {
  const out: Move[] = [];
  const present = new Set(u.cells.map(i => cells[i]));
  for (let v = 1; v <= s.n; v++) {
    if (present.has(v)) continue;
    const spots = u.cells.filter(i => cand[i].includes(v));
    if (spots.length === 1) {
      out.push({ cell: spots[0], value: v, technique: u.kind === 'box' ? 'hidden-box' : 'hidden-line', unit: { kind: u.kind, index: u.index } });
    }
  }
  return out;
}

/** Every single on the board, each tagged with the easiest idea that finds it. */
export function findMoves(s: Shape, cells: Cells): Move[] {
  const cand = Array.from({ length: size(s) }, (_, i) => candidates(s, cells, i));
  const best = new Map<number, Move>();
  const offer = (m: Move) => {
    const old = best.get(m.cell);
    if (!old || rank(m.technique) < rank(old.technique)) best.set(m.cell, m);
  };
  for (const u of units(s)) {
    const empty = u.cells.filter(i => !cells[i]);
    if (empty.length === 1) {
      const present = new Set(u.cells.map(i => cells[i]));
      for (let v = 1; v <= s.n; v++) {
        if (!present.has(v)) offer({ cell: empty[0], value: v, technique: 'full-house', unit: { kind: u.kind, index: u.index } });
      }
    }
  }
  for (const u of units(s)) for (const m of hiddenIn(s, cells, u, cand)) offer(m);
  for (let i = 0; i < cells.length; i++) {
    if (cand[i].length === 1) offer({ cell: i, value: cand[i][0], technique: 'naked' });
  }
  return [...best.values()].sort((a, b) => rank(a.technique) - rank(b.technique) || a.cell - b.cell);
}

export interface SolvePath {
  solved: boolean;
  moves: Move[];
  /** The hardest idea the path needed (-1 when nothing was empty). */
  hardest: number;
}

/** Solve with the allowed ideas only, always taking the easiest move. */
export function solveWith(s: Shape, start: Cells, allowed: Technique[]): SolvePath {
  const cells = start.slice();
  const moves: Move[] = [];
  let hardest = -1;
  for (;;) {
    if (cells.every(v => v)) return { solved: true, moves, hardest };
    const m = findMoves(s, cells).find(x => allowed.includes(x.technique));
    if (!m) return { solved: false, moves, hardest };
    cells[m.cell] = m.value;
    moves.push(m);
    hardest = Math.max(hardest, rank(m.technique));
  }
}

/** Number of solutions, stopping at `limit`. Used by the tests. */
export function countSolutions(s: Shape, start: Cells, limit = 2): number {
  const cells = start.slice();
  let count = 0;
  const go = (): void => {
    if (count >= limit) return;
    let best = -1, bestC: number[] = [];
    for (let i = 0; i < cells.length; i++) {
      if (cells[i]) continue;
      const c = candidates(s, cells, i);
      if (c.length === 0) return;
      if (best < 0 || c.length < bestC.length) { best = i; bestC = c; }
    }
    if (best < 0) { count++; return; }
    for (const v of bestC) { cells[best] = v; go(); cells[best] = 0; }
  };
  go();
  return count;
}
