import { describe, expect, it } from 'vitest';
import { LESSONS, GROWTH, expectedSeconds } from './curriculum';
import { puzzleFor } from './lessonPuzzle';
import { rng } from './random';
import { countSolutions, rank, solveWith } from './solver';
import { isConsistent } from './grid';

describe('the curriculum builds time to completion slowly', () => {
  it('never grows by more than a quarter or one well, and dips only when a new idea comes', () => {
    for (let k = 1; k < LESSONS.length; k++) {
      const a = LESSONS[k - 1], b = LESSONS[k];
      if (a.chapter !== b.chapter) continue;
      const ta = expectedSeconds(a), tb = expectedSeconds(b);
      const oneMore = b.holes === a.holes + 1 || b.shape.n !== a.shape.n;
      expect(tb <= ta * GROWTH + 1 || oneMore, `${b.id}`).toBe(true);
      if (!b.focus) expect(tb, `${b.id}`).toBeGreaterThanOrEqual(ta * 0.95);
    }
  });

  it('starts every chapter shorter than the last chapter ended', () => {
    for (let k = 1; k < LESSONS.length; k++) {
      if (LESSONS[k].chapter !== LESSONS[k - 1].chapter && LESSONS[k].chapter > 1) {
        expect(expectedSeconds(LESSONS[k])).toBeLessThan(expectedSeconds(LESSONS[k - 1]));
      }
    }
  });

  it('ends on a real 9×9 Sudoku', () => {
    const last = LESSONS[LESSONS.length - 1];
    expect(last.shape.n).toBe(9);
    expect(last.holes).toBeGreaterThanOrEqual(45);
  });
});

describe('every lesson can be built as promised', () => {
  for (const l of LESSONS) {
    it(`${l.id}: ${l.holes} wells, ${l.focus ?? 'no new idea'}`, () => {
      const p = puzzleFor(l, rng(1000 + l.holes * 7 + l.chapter));
      expect(p.holes).toBe(l.holes);
      expect(isConsistent(l.shape, p.solution)).toBe(true);
      const path = solveWith(l.shape, p.givens, l.allowed);
      expect(path.solved).toBe(true);
      if (l.focus) expect(path.hardest).toBe(rank(l.focus));
      expect(countSolutions(l.shape, p.givens)).toBe(1);
    });
  }
});
