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

  it('starts every new board short: no longer than the lesson before it', () => {
    for (let k = 1; k < LESSONS.length; k++) {
      const [a, b] = [LESSONS[k - 1].shape, LESSONS[k].shape];
      if (a.rows !== b.rows || a.cols !== b.cols) {
        expect(expectedSeconds(LESSONS[k]), LESSONS[k].id).toBeLessThanOrEqual(expectedSeconds(LESSONS[k - 1]) * 1.1);
      }
    }
  });

  it('brings colours first, in a line, and structure after: every structure\'s colours were met in a line of them', () => {
    const seen = new Set<number>();
    for (const l of LESSONS) {
      if (l.shape.rows === 1) { seen.add(l.shape.n); continue; }
      expect(seen.has(l.shape.n), `${l.id}: a line of ${l.shape.n} before it`).toBe(true);
    }
    // One colour at a time: 3, 4, 5, 6, 7, 8, 9.
    expect(LESSONS.filter(l => l.shape.rows === 1).map(l => l.shape.n)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    // And a structure right after its last line: the square after 3, the bed after 4, the 6×6 after 6, the 9×9 after 9.
    const after = LESSONS.map((l, i) => (l.shape.rows > 1 && LESSONS[i - 1].shape.rows === 1 ? `${LESSONS[i - 1].shape.n}→${l.shape.rows}×${l.shape.cols}` : '')).filter(Boolean);
    expect(after).toEqual(['3→3×3', '4→2×2', '6→6×6', '9→9×9']);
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
