/**
 * curriculum.ts
 *
 * The lessons, in order. One new thing at a time: a longer line, a new
 * board, a new idea, or a few more wells — never two of these at once.
 *
 * Time to completion is built slowly, like stamina. expectedSeconds is a
 * deliberately rough model of a five-year-old's pace (a few seconds to
 * pick up and place a pebble, plus scanning that grows with the unit's
 * length and the idea's difficulty). The rule, held by the tests: within a
 * chapter the expected time never falls and never jumps by more than a
 * third from one lesson to the next; a new chapter (a new board) begins
 * with a short puzzle, so the new thing is met when the child is fresh.
 *
 * The child's own measured pace replaces the model as soon as there is
 * one (mastery.ts); the model only orders and spaces the lessons.
 */

import { type Shape, LINE, LATIN, SUDOKU4, SUDOKU6, SUDOKU9 } from './grid';
import type { Technique } from './solver';

export interface Lesson {
  id: string;
  chapter: number;
  shape: Shape;
  holes: number;
  allowed: Technique[];
  /** The idea this lesson introduces, which must be needed. */
  focus?: Technique;
  /** Clean solves in a row needed to step onward. */
  cleanToPass: number;
  /** What the grown-up reads; the child hears the narration instead. */
  note: string;
}

export interface Chapter {
  index: number;
  name: string;
  nameRu: string;
}

export const CHAPTERS: Chapter[] = [
  { index: 0, name: 'Who is missing?', nameRu: 'Кого не хватает?' },
  { index: 1, name: 'Little squares', nameRu: 'Маленькие квадраты' },
  { index: 2, name: 'Four rooms', nameRu: 'Четыре комнаты' },
  { index: 3, name: 'Six rooms', nameRu: 'Шесть комнат' },
  { index: 4, name: 'The big garden', nameRu: 'Большой сад' },
];

const FH: Technique[] = ['full-house'];
const HB: Technique[] = ['full-house', 'hidden-box'];
const HL: Technique[] = ['full-house', 'hidden-box', 'hidden-line'];
const ALL: Technique[] = ['full-house', 'hidden-box', 'hidden-line', 'naked'];
const LINES: Technique[] = ['full-house', 'hidden-line'];

/** A stretch of lessons on one board with one set of ideas. The first
 *  lesson of a chapter starts at startHoles; a stretch that brings a new
 *  idea starts at the effort of the lesson before it (so fewer wells, the
 *  new idea costing more each), then grows by GROWTH until untilHoles. */
interface Stretch {
  shape: Shape;
  allowed: Technique[];
  focus?: Technique;
  startHoles?: number;
  /** Fewest wells with which the new idea can be needed at all. */
  minHoles?: number;
  untilHoles: number;
  note: string;
}

/** Expected time may grow by at most a quarter from one lesson to the
 *  next (or by one well, whichever is more). */
export const GROWTH = 1.25;

const PLAN: Stretch[][] = [
  [3, 4, 5, 6, 7, 9].map((k, i) => ({
    shape: LINE(k), allowed: FH, focus: i === 0 ? 'full-house' as Technique : undefined, startHoles: 1, untilHoles: 1,
    note: i === 0 ? 'Three colours, one empty well. Which pebble is missing?' : `${k} colours in a line, one missing.`,
  })),
  [
    { shape: LATIN(3), allowed: FH, startHoles: 1, untilHoles: 3, note: 'A square: every row and every column holds each colour once.' },
    { shape: LATIN(3), allowed: LINES, focus: 'hidden-line', minHoles: 4, untilHoles: 6, note: 'Where can blue go in this row? Ask the columns.' },
  ],
  [
    { shape: SUDOKU4, allowed: FH, startHoles: 2, untilHoles: 5, note: 'Rooms appear: each room holds every colour once.' },
    { shape: SUDOKU4, allowed: HB, focus: 'hidden-box', untilHoles: 7, note: 'Where can red go in this room?' },
    { shape: SUDOKU4, allowed: ALL, untilHoles: 11, note: 'Every idea is allowed; the rooms still do most of the work.' },
  ],
  [
    { shape: SUDOKU6, allowed: FH, startHoles: 3, untilHoles: 8, note: 'Six colours, six rooms of two rows.' },
    { shape: SUDOKU6, allowed: HB, focus: 'hidden-box', untilHoles: 13, note: 'Rooms again: where can it go?' },
    { shape: SUDOKU6, allowed: HL, focus: 'hidden-line', minHoles: 14, untilHoles: 18, note: 'Rows and columns ask too.' },
    { shape: SUDOKU6, allowed: ALL, focus: 'naked', minHoles: 20, untilHoles: 22, note: 'Every idea is allowed.' },
  ],
  [
    { shape: SUDOKU9, allowed: FH, startHoles: 3, untilHoles: 10, note: 'All 81 pebbles: nine of each colour.' },
    { shape: SUDOKU9, allowed: HB, focus: 'hidden-box', untilHoles: 20, note: 'Where can it go in this room?' },
    { shape: SUDOKU9, allowed: HL, focus: 'hidden-line', minHoles: 22, untilHoles: 30, note: 'Rows and columns ask too.' },
    { shape: SUDOKU9, allowed: ALL, focus: 'naked', minHoles: 30, untilHoles: 48, note: 'Every idea is allowed. The last lesson is a real Sudoku.' },
  ],
];

const FACTOR: Record<Technique, number> = { 'full-house': 1, 'hidden-box': 1.6, 'hidden-line': 2, naked: 2.6 };

/** Rough seconds per well for a five-year-old: picking up and placing a
 *  pebble, plus about 0.9 s per pebble scanned, multiplied by the idea.
 *  When several ideas are allowed most wells still fall to the easy ones,
 *  so the hardest idea counts half. */
export function secondsPerHole(l: Pick<Lesson, 'shape' | 'allowed'>): number {
  const hardest = FACTOR[l.allowed[l.allowed.length - 1]];
  const factor = l.allowed.length > 1 ? (1 + hardest) / 2 : hardest;
  return 5 + 0.9 * l.shape.n * factor;
}

function build(): Lesson[] {
  const out: Lesson[] = [];
  PLAN.forEach((stretches, chapter) => {
    let k = 0;
    let prevTime = 0;
    for (const st of stretches) {
      const sph = secondsPerHole(st);
      let holes = st.startHoles ?? Math.max(st.minHoles ?? 1, Math.round(prevTime / sph));
      holes = Math.min(holes, st.untilHoles);
      let first = true;
      for (;;) {
        out.push({
          id: `${chapter + 1}.${++k}`, chapter, shape: st.shape, holes, allowed: st.allowed,
          focus: first ? st.focus : undefined,
          cleanToPass: first ? 3 : 2,
          note: first ? st.note : `${holes} wells.`,
        });
        prevTime = holes * sph;
        first = false;
        if (holes >= st.untilHoles) break;
        holes = Math.min(st.untilHoles, Math.max(holes + 1, Math.floor((prevTime * GROWTH) / sph)));
      }
    }
  });
  return out;
}

export const LESSONS: Lesson[] = build();

export function expectedSeconds(l: Lesson): number {
  return Math.round(l.holes * secondsPerHole(l));
}

/** The bank's key for a lesson: board, wells and idea, not the lesson's
 *  place in the list, so reordering lessons keeps the bank valid. */
export function bankKey(l: Lesson): string {
  return `${l.shape.rows}x${l.shape.cols}:${l.holes}:${l.focus}`;
}
