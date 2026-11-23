/**
 * Precompute the puzzles of the lessons that bring a new idea: finding a
 * puzzle that really needs the idea takes seconds (hill-climbing in
 * puzzle.ts), too slow for a child waiting. At run time each bank puzzle
 * is disguised by a random Felgenhauer-Jarvis symmetry, so a repeat looks
 * new and needs exactly the same reasoning.
 *
 *   npm run bank            (writes src/bank.json)
 */
import { writeFileSync } from 'node:fs';
import { LESSONS, bankKey } from '../src/curriculum';
import { dig } from '../src/puzzle';
import { rng } from '../src/random';
import { rank, solveWith } from '../src/solver';

const PER_LESSON = 6;
const bank: Record<string, { givens: string; solution: string }[]> = {};
for (const l of LESSONS) {
  if (!l.focus || l.focus === 'full-house') continue;
  const found: { givens: string; solution: string }[] = [];
  for (let seed = 1; found.length < PER_LESSON && seed < 200; seed++) {
    const p = dig({ shape: l.shape, holes: l.holes, allowed: l.allowed, focus: l.focus }, rng(seed * 7919 + l.holes));
    const path = solveWith(l.shape, p.givens, l.allowed);
    if (p.holes !== l.holes || path.hardest !== rank(l.focus)) continue;
    found.push({ givens: p.givens.join(''), solution: p.solution.join('') });
  }
  console.log(`${l.id} ${l.focus} ${l.holes} wells: ${found.length}`);
  bank[bankKey(l)] = found;
}
writeFileSync(new URL('../src/bank.json', import.meta.url), JSON.stringify(bank, null, 1) + '\n');
