/**
 * puzzle.ts
 *
 * Digging wells into a garden. A lesson asks for a number of holes and
 * the ideas the child may use; the puzzle must be solvable with those
 * ideas alone (hence unique: every step is forced), and when the lesson
 * introduces an idea, that idea must actually be needed somewhere.
 */

import { type Cells, type Shape, size } from './grid';
import { randomFill } from './generate';
import { type Rng, shuffle } from './random';
import { type Technique, findMoves, rank, solveWith } from './solver';

export interface Puzzle {
  shape: Shape;
  givens: Cells;
  solution: Cells;
  holes: number;
  /** The hardest idea the child's path needs. */
  hardest: Technique | null;
}

export interface DigRequest {
  shape: Shape;
  holes: number;
  allowed: Technique[];
  /** When set, the hardest idea needed must be exactly this one. */
  focus?: Technique;
}

function digOnce(req: DigRequest, r: Rng): Puzzle {
  const solution = randomFill(req.shape, r);
  const givens = solution.slice();
  let holes = 0;
  for (const i of shuffle(Array.from({ length: size(req.shape) }, (_, k) => k), r)) {
    if (holes >= req.holes) break;
    const v = givens[i];
    givens[i] = 0;
    if (solveWith(req.shape, givens, req.allowed).solved) holes++;
    else givens[i] = v;
  }
  const path = solveWith(req.shape, givens, req.allowed);
  return {
    shape: req.shape, givens, solution, holes,
    hardest: path.hardest >= 0 ? (['full-house', 'hidden-box', 'hidden-line', 'naked'] as Technique[])[path.hardest] : null,
  };
}

/** How well a puzzle serves the lesson: the hardest idea its path needs
 *  (it must reach the focus), then how often the focus is needed. */
function focusScore(req: DigRequest, givens: Cells): number {
  const cells = givens.slice();
  const focus = req.focus ? rank(req.focus) : -1;
  let offered = 0;
  let focusMoves = 0;
  for (;;) {
    if (cells.every(v => v)) break;
    const moves = findMoves(req.shape, cells).filter(m => req.allowed.includes(m.technique));
    if (!moves.length) return -1e6;
    const easier = moves.filter(m => rank(m.technique) < focus).length;
    offered += easier;
    if (easier === 0) focusMoves++;
    const m = moves[0];
    cells[m.cell] = m.value;
  }
  // Needed at least once: reward how often. Not yet: the number of easier
  // moves on offer along the way is the slope to climb down.
  return focusMoves > 0 ? 1000 + focusMoves : -offered;
}

/**
 * A new idea is rarely needed by a randomly dug puzzle: some easier move
 * is almost always available. So when the lesson has a focus, the dug
 * puzzle is improved by moving wells: refill one, dig another, keep the
 * change when the puzzle still solves with the allowed ideas and needs the
 * new idea at least as much.
 */
export function dig(req: DigRequest, r: Rng, steps = 3000): Puzzle {
  let p = digOnce(req, r);
  for (let t = 0; p.holes < req.holes && t < 10; t++) p = digOnce(req, r);
  if (!req.focus) return p;
  const target = 1000;
  const givens = p.givens.slice();
  let score = focusScore(req, givens);
  for (let t = 0; t < steps && score < target + 2; t++) {
    const holes = givens.flatMap((v, i) => (v ? [] : [i]));
    const full = givens.flatMap((v, i) => (v ? [i] : []));
    if (!holes.length || !full.length) break;
    const a = holes[Math.floor(r() * holes.length)];
    const b = full[Math.floor(r() * full.length)];
    givens[a] = p.solution[a];
    givens[b] = 0;
    const next = focusScore(req, givens);
    if (next >= score) score = next;
    else { givens[b] = p.solution[b]; givens[a] = 0; }
  }
  const path = solveWith(req.shape, givens, req.allowed);
  return { ...p, givens, hardest: path.hardest >= 0 ? (['full-house', 'hidden-box', 'hidden-line', 'naked'] as Technique[])[path.hardest] : null };
}
