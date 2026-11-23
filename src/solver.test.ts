import { describe, expect, it } from 'vitest';
import { SUDOKU4, SUDOKU9, LATIN, isComplete, isConsistent, units } from './grid';
import { applySymmetry, randomFill, randomSymmetry, swapColours } from './generate';
import { rng } from './random';
import { findMoves } from './solver';

describe('gardens and their symmetries (Felgenhauer & Jarvis)', () => {
  it('randomFill makes valid gardens of every shape', () => {
    for (const s of [LATIN(3), SUDOKU4, SUDOKU9]) expect(isComplete(s, randomFill(s, rng(3)))).toBe(true);
  });

  it('every symmetry keeps a garden a garden', () => {
    const r = rng(7);
    const g = randomFill(SUDOKU9, r);
    for (let k = 0; k < 50; k++) expect(isComplete(SUDOKU9, applySymmetry(SUDOKU9, g, randomSymmetry(SUDOKU9, r)))).toBe(true);
    expect(isComplete(SUDOKU9, swapColours(g, 2, 7))).toBe(true);
  });

  it('there are 4 + 4 + 4 = 12 units on a 4×4 board and 27 on 9×9', () => {
    expect(units(SUDOKU4).length).toBe(12);
    expect(units(SUDOKU9).length).toBe(27);
  });
});

describe('the child-order solver', () => {
  it('calls a unit with one empty well a full house first', () => {
    const g = randomFill(SUDOKU9, rng(5));
    g[0] = 0;
    const [m] = findMoves(SUDOKU9, g);
    expect(m.technique).toBe('full-house');
    expect(isConsistent(SUDOKU9, g)).toBe(true);
  });
});
