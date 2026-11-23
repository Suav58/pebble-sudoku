/**
 * Which ideas does a small board ever NEED? For every full grid and every
 * set of wells, solve easiest-idea-first and record the hardest idea the
 * path needed. Singles are monotone (a single stays available until its
 * well is filled), so this hardest idea does not depend on the order.
 *
 *   npm run small-boards
 */
import { type Shape, LATIN, SUDOKU4, size, isConsistent } from '../src/grid';
import { solveWith, TECHNIQUE_ORDER, type Technique } from '../src/solver';

/** Every full grid whose first row reads 1, 2, …, n. Relabelling the
 *  colours (a Felgenhauer-Jarvis symmetry) changes no idea a puzzle needs,
 *  so these stand for all n! times as many grids. */
function gridsUpToRelabelling(s: Shape): number[][] {
  const out: number[][] = [];
  const cells = new Array(size(s)).fill(0);
  for (let c = 0; c < s.cols; c++) cells[c] = c + 1;
  const go = (i: number) => {
    if (i === cells.length) { out.push(cells.slice()); return; }
    for (let v = 1; v <= s.n; v++) {
      cells[i] = v;
      if (isConsistent(s, cells)) go(i + 1);
    }
    cells[i] = 0;
  };
  go(s.cols);
  return out;
}

function survey(name: string, s: Shape, allowed: Technique[]) {
  const grids = gridsUpToRelabelling(s);
  const hist = new Map<string, number>();
  let solvable = 0;
  for (const g of grids) {
    for (let mask = 1; mask < 1 << size(s); mask++) {
      const givens = g.map((v, k) => (mask & (1 << k) ? 0 : v));
      const path = solveWith(s, givens, allowed);
      if (!path.solved) continue;
      solvable++;
      const key = TECHNIQUE_ORDER[path.hardest];
      hist.set(key, (hist.get(key) ?? 0) + 1);
    }
  }
  console.log(`${name}: ${grids.length} grids up to relabelling, ${solvable} singles-solvable puzzles among them`);
  for (const t of TECHNIQUE_ORDER) console.log(`  hardest idea needed = ${t.padEnd(11)} ${hist.get(t) ?? 0}`);
}

survey('3×3 Latin square', LATIN(3), ['full-house', 'hidden-line', 'naked']);
survey('4×4 Sudoku (Shidoku)', SUDOKU4, ['full-house', 'hidden-box', 'hidden-line', 'naked']);
