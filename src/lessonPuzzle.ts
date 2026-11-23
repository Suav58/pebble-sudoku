/**
 * lessonPuzzle.ts
 *
 * The puzzle a lesson serves. Lessons with a new idea come from the bank
 * (puzzles that really need it), disguised by a random Felgenhauer-Jarvis
 * symmetry; the others are dug on the spot.
 */
import bank from './bank.json';
import { type Lesson, bankKey } from './curriculum';
import { applySymmetry, randomSymmetry } from './generate';
import { dig, type Puzzle } from './puzzle';
import type { Rng } from './random';
import { TECHNIQUE_ORDER, solveWith } from './solver';

const BANK = bank as Record<string, { givens: string; solution: string }[]>;

const parse = (s: string) => [...s].map(Number);

export function puzzleFor(l: Lesson, r: Rng): Puzzle {
  const entries = l.focus ? BANK[bankKey(l)] : undefined;
  if (entries?.length) {
    const e = entries[Math.floor(r() * entries.length)];
    const g = randomSymmetry(l.shape, r);
    const givens = applySymmetry(l.shape, parse(e.givens), g);
    const solution = applySymmetry(l.shape, parse(e.solution), g);
    const path = solveWith(l.shape, givens, l.allowed);
    return { shape: l.shape, givens, solution, holes: l.holes, hardest: TECHNIQUE_ORDER[path.hardest] ?? null };
  }
  return dig({ shape: l.shape, holes: l.holes, allowed: l.allowed }, r);
}
