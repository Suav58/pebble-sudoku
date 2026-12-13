/**
 * curriculum.ts
 *
 * The lessons, in order. One new thing at a time: a longer line, a new
 * board, a new idea, or a few more wells — never two of these at once.
 *
 * Colours first, then structure: a new colour (or a few) is met in a line,
 * where the child gets to know its look and its name; only then is a new
 * structure built from colours the child already knows. Row of 3, the 3×3
 * square; row of 4, one bed of four, the 4×4 garden; rows of 5 and 6, the
 * 6×6 garden; rows of 7, 8 and 9, the big garden. (From the field test of
 * 2026-12-13; before it, every line came first and every structure after.)
 *
 * A chapter is a kind of board (lines, the square, rooms of four, rooms of
 * six, the big garden), so the lines come back as their chapter between
 * the others.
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

import { type Shape, BED, LINE, LATIN, SUDOKU4, SUDOKU6, SUDOKU9 } from './grid';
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

/** A stretch of lessons on one board with one set of ideas. A stretch
 *  with startHoles begins there; any other begins at the effort of the
 *  lesson before it (so a new board starts short, and a new idea with
 *  fewer wells, each costing more), then grows by GROWTH until untilHoles. */
interface Stretch {
  chapter: number;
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

/** A line of k colours, one well empty: the first with three, else a new colour. */
const line = (k: number): Stretch => ({
  chapter: 0, shape: LINE(k), allowed: FH, focus: k === 3 ? 'full-house' : undefined, startHoles: 1, untilHoles: 1,
  note: k === 3 ? 'Three colours, one empty well. Which pebble is missing?' : `A new colour: ${k} in a line, one missing.`,
});

const PLAN: Stretch[] = [
  line(3),
  { chapter: 1, shape: LATIN(3), allowed: FH, startHoles: 1, untilHoles: 3, note: 'A square of the three colours: every row and every column holds each colour once.' },
  { chapter: 1, shape: LATIN(3), allowed: LINES, focus: 'hidden-line', minHoles: 4, untilHoles: 6, note: 'Where can blue go in this row? Ask the columns.' },
  line(4),
  { chapter: 2, shape: BED, allowed: FH, startHoles: 1, untilHoles: 1, note: 'One bed of the four colours: each colour once.' },
  { chapter: 2, shape: SUDOKU4, allowed: FH, untilHoles: 5, note: 'Four beds: each room holds every colour once, and every row and column too.' },
  { chapter: 2, shape: SUDOKU4, allowed: HB, focus: 'hidden-box', untilHoles: 7, note: 'Where can red go in this room?' },
  { chapter: 2, shape: SUDOKU4, allowed: ALL, untilHoles: 11, note: 'Every idea is allowed; the rooms still do most of the work.' },
  line(5),
  line(6),
  { chapter: 3, shape: SUDOKU6, allowed: FH, untilHoles: 8, note: 'Six colours, six rooms of two rows.' },
  { chapter: 3, shape: SUDOKU6, allowed: HB, focus: 'hidden-box', untilHoles: 13, note: 'Rooms again: where can it go?' },
  { chapter: 3, shape: SUDOKU6, allowed: HL, focus: 'hidden-line', minHoles: 14, untilHoles: 18, note: 'Rows and columns ask too.' },
  { chapter: 3, shape: SUDOKU6, allowed: ALL, focus: 'naked', minHoles: 20, untilHoles: 22, note: 'Every idea is allowed.' },
  line(7),
  line(8),
  line(9),
  { chapter: 4, shape: SUDOKU9, allowed: FH, untilHoles: 10, note: 'All 81 pebbles: nine of each colour.' },
  { chapter: 4, shape: SUDOKU9, allowed: HB, focus: 'hidden-box', untilHoles: 20, note: 'Where can it go in this room?' },
  { chapter: 4, shape: SUDOKU9, allowed: HL, focus: 'hidden-line', minHoles: 22, untilHoles: 30, note: 'Rows and columns ask too.' },
  { chapter: 4, shape: SUDOKU9, allowed: ALL, focus: 'naked', minHoles: 30, untilHoles: 48, note: 'Every idea is allowed. The last lesson is a real Sudoku.' },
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
  /** Lessons so far in each chapter, for the ids ("3.2"): a chapter's lines keep counting. */
  const count: number[] = [];
  let prevTime = 0;
  for (const st of PLAN) {
    const sph = secondsPerHole(st);
    let holes = st.startHoles ?? Math.max(st.minHoles ?? 1, Math.round(prevTime / sph));
    holes = Math.min(holes, st.untilHoles);
    let first = true;
    for (;;) {
      count[st.chapter] = (count[st.chapter] ?? 0) + 1;
      out.push({
        id: `${st.chapter + 1}.${count[st.chapter]}`, chapter: st.chapter, shape: st.shape, holes, allowed: st.allowed,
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
