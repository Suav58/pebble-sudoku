/**
 * mastery.ts
 *
 * Slow, loving, demanding. The rules, all pure:
 *
 *  - Demanding: a lesson is passed only by clean solves in a row
 *    (cleanToPass, 3 when the lesson brings something new, else 2). Clean
 *    means no pebble was shown by the grown-up's "show me", and at most
 *    one wrong try per dozen wells. A wrong pebble is never placed; it
 *    rolls back to its pile and the pebble that says "no" glows.
 *  - Loving: two hard rounds in a row (many wrong tries, a shown pebble,
 *    or more than three times the expected time) send the child one lesson
 *    back for a single "old game", then on again. Nothing is ever lost:
 *    stones already crossed stay lit and the jar never empties.
 *  - Slow: a sitting ends after a puzzle (never in the middle of one) once
 *    its budget is spent. The budget starts at 6 minutes and grows by one
 *    minute every third day played, to 15 (or is whatever a grown-up set).
 *    A daily limit, when set, counts all the sittings of a day. A puzzle
 *    the child's own pace says would not fit in what is left is saved for
 *    next time.
 *  - The child's own say: asked "how is my pace?", a child who wants it
 *    slower needs one more clean solve per lesson, a child who wants it
 *    faster one fewer (never fewer than one).
 *  - Progress is shown, never scored: every solved puzzle drops a pebble
 *    into the jar, every passed lesson lights a stepping stone, and every
 *    fifth stone the child is shown the very first board again, to see how
 *    small it was.
 */

import { LESSONS, type Lesson, expectedSeconds, secondsPerHole } from './curriculum';

export interface Attempt {
  lessonId: string;
  /** The path the lesson id belongs to (PATH); none: the first path. */
  path?: number;
  seconds: number;
  /** Wrong pebbles tried. */
  mistakes: number;
  /** Pebbles shown by "show me". */
  shown: number;
  holes: number;
  /** When it was finished (ms since 1970); kept only with consent. */
  at?: number;
  /** The child raced (many quick wrong tries). */
  raced?: boolean;
  /** The pace question, when it was asked after this garden. */
  pace?: { signal: 'too-fast' | 'too-slow'; answer: 'slower' | 'right' | 'faster' };
}

export interface Progress {
  /** The path the lesson numbers belong to (PATH); none: the first path. */
  path?: number;
  lesson: number;
  /** Clean solves in a row on this lesson. */
  streak: number;
  /** Hard rounds in a row on this lesson. */
  hardRounds: number;
  /** When set, the child is on an old game and returns here after one clean solve. */
  returnTo: number | null;
  /** Highest lesson index ever reached; stones up to it stay lit. */
  furthest: number;
  jar: number;
  /** Days played (a grown-up's "play on" the same day is not a new day). */
  sessions: number;
  /** The last day a session ended, as YYYY-MM-DD. */
  lastDay?: string;
  /** The child's own choice of pace: +1 one more clean solve per lesson, -1 one fewer. */
  tempo?: number;
  /** Seconds played today, all sittings together. */
  today?: { day: string; seconds: number };
  /** The sitting going on: its seconds, and when the child last played (ms since 1970). */
  sitting?: { seconds: number; last: number };
  /** A day a supervisor let the child play on past the day's limit. */
  dailyWaived?: string;
  /** Which chapter the child is in, and how many gardens of it came after its first (for what is said as one starts). */
  inChapter?: { chapter: number; rounds: number };
  /** The day the child was last asked about the pace. */
  paceAsked?: string;
  /**
   * How often the rich narrative has explained something to this child, so
   * that it says less once it has been said: "well:4x4" the colours named
   * for a well that could take only one colour, on a 4×4 board; "brilliant"
   * the one "Brilliant!" of the whole game.
   */
  told?: Record<string, number>;
  /** The child's own seconds per well, per board size n (moving average). */
  pace: Record<number, number>;
  history: Attempt[];
}

/**
 * The order of the lessons. 1: every line first, then every structure.
 * 2 (2026-12-13): colours first, then structure (curriculum.ts). A record
 * names each garden's lesson by its id on its own path.
 */
export const PATH = 2;

/** The first path's lessons, by board, wells and idea: where a child stood on it. */
const PATH1 = ['1x3:1:full-house', '1x4:1:', '1x5:1:', '1x6:1:', '1x7:1:', '1x9:1:', '3x3:1:', '3x3:2:', '3x3:3:', '3x3:4:hidden-line', '3x3:5:', '3x3:6:',
  '4x4:2:', '4x4:3:', '4x4:4:', '4x4:5:', '4x4:4:hidden-box', '4x4:5:', '4x4:6:', '4x4:7:', '4x4:6:', '4x4:7:', '4x4:8:', '4x4:10:', '4x4:11:',
  '6x6:3:', '6x6:4:', '6x6:5:', '6x6:6:', '6x6:7:', '6x6:8:', '6x6:7:hidden-box', '6x6:8:', '6x6:10:', '6x6:12:', '6x6:13:', '6x6:14:hidden-line', '6x6:17:', '6x6:18:', '6x6:20:naked', '6x6:22:',
  '9x9:3:', '9x9:4:', '9x9:5:', '9x9:6:', '9x9:7:', '9x9:8:', '9x9:10:', '9x9:8:hidden-box', '9x9:10:', '9x9:12:', '9x9:15:', '9x9:18:', '9x9:20:', '9x9:22:hidden-line', '9x9:27:', '9x9:30:', '9x9:30:naked', '9x9:37:', '9x9:46:', '9x9:48:'];

const keyOf = (l: Lesson) => `${l.shape.rows}x${l.shape.cols}:${l.holes}:${l.focus ?? ''}`;

/** The same lesson on this path: the same board, wells and idea, after the same idea's start. */
function onThisPath(old: number): number {
  const key = PATH1[Math.max(0, Math.min(PATH1.length - 1, old))];
  // A lesson that repeats a board and wells (4×4, 6 wells, before and after a new idea) is the one after the same ideas.
  const ideasBefore = PATH1.slice(0, old + 1).filter(k => k.endsWith(':hidden-box') || k.endsWith(':hidden-line') || k.endsWith(':naked')).length;
  const at = LESSONS.findIndex((l, i) => keyOf(l) === key && LESSONS.slice(0, i + 1).filter(x => x.focus && x.focus !== 'full-house').length === ideasBefore);
  return at >= 0 ? at : Math.max(0, LESSONS.findIndex(l => keyOf(l) === key));
}

/** A child's progress, moved onto this path: each place to the same lesson. */
export function ontoPath<T extends Partial<Progress>>(p: T): T {
  if (p.path === PATH || (!p.lesson && !p.furthest && p.returnTo == null)) return { ...p, path: PATH };
  return {
    ...p, path: PATH,
    ...(p.lesson != null ? { lesson: onThisPath(p.lesson) } : {}),
    ...(p.furthest ? { furthest: p.furthest >= PATH1.length ? LESSONS.length : onThisPath(p.furthest) } : {}),
    ...(p.returnTo != null ? { returnTo: onThisPath(p.returnTo) } : {}),
    inChapter: undefined,
  };
}

/** The lesson an attempt was on, when it was on this path. */
export const lessonOf = (a: Attempt) => ((a.path ?? 1) === PATH ? LESSONS.find(x => x.id === a.lessonId) : undefined);

export function freshProgress(): Progress {
  return { path: PATH, lesson: 0, streak: 0, hardRounds: 0, returnTo: null, furthest: 0, jar: 0, sessions: 0, pace: {}, history: [] };
}

export type ProgressEvent =
  | { kind: 'jar'; jar: number }
  | { kind: 'again'; streak: number; need: number }
  | { kind: 'stone'; lesson: number }
  | { kind: 'chapter'; chapter: number }
  | { kind: 'look-back' }
  | { kind: 'old-game'; lesson: number }
  | { kind: 'back-on-track'; lesson: number };

export function allowance(l: Lesson): number {
  return Math.floor(l.holes / 12);
}

/** Clean solves in a row this child needs to pass this lesson. */
export function need(l: Lesson, p: Progress): number {
  return Math.max(1, Math.min(4, l.cleanToPass + (p.tempo ?? 0)));
}

export function isClean(l: Lesson, a: Attempt): boolean {
  return a.shown === 0 && a.mistakes <= allowance(l);
}

/** Expected seconds for this child on this lesson: their own pace when
 *  known (scaled by the lesson's idea), else the model. */
export function predictedSeconds(p: Progress, l: Lesson): number {
  const own = p.pace[l.shape.n];
  if (!own) return expectedSeconds(l);
  return Math.round(l.holes * own * (secondsPerHole(l) / baseSecondsPerHole(l)));
}

function baseSecondsPerHole(l: Lesson): number {
  return secondsPerHole({ shape: l.shape, allowed: ['full-house'] });
}

export function isHard(l: Lesson, a: Attempt, p: Progress): boolean {
  return a.shown >= 2 || a.mistakes >= 2 * allowance(l) + 3 || a.seconds > 3 * predictedSeconds(p, l);
}

/** Record a finished puzzle; returns the new progress and what to tell the child. */
export function record(p0: Progress, a: Attempt): { progress: Progress; events: ProgressEvent[] } {
  const p: Progress = { ...p0, pace: { ...p0.pace }, history: [...p0.history, a] };
  const l = LESSONS[p.lesson];
  const events: ProgressEvent[] = [];

  p.jar++;
  events.push({ kind: 'jar', jar: p.jar });

  // Judged against the pace as it was before this garden, not one this garden already moved.
  const hard = isHard(l, a, p0);

  // The child's pace, per well, in full-house terms.
  const perHole = a.seconds / Math.max(1, a.holes) / (secondsPerHole(l) / baseSecondsPerHole(l));
  const old = p.pace[l.shape.n];
  p.pace[l.shape.n] = old ? 0.7 * old + 0.3 * perHole : perHole;

  if (isClean(l, a)) {
    p.hardRounds = 0;
    if (p.returnTo !== null) {
      p.lesson = p.returnTo;
      p.returnTo = null;
      p.streak = 0;
      events.push({ kind: 'back-on-track', lesson: p.lesson });
      return { progress: p, events };
    }
    p.streak++;
    // The last lesson, mastered: its stone lights up once; after that, real Sudoku for as long as the
    // child likes, with no more counting towards a stone (not even after a slip).
    if (p.lesson === LESSONS.length - 1 && (p.furthest >= LESSONS.length || p.streak >= need(l, p))) {
      if (p.furthest < LESSONS.length) {
        p.furthest = LESSONS.length;
        events.push({ kind: 'stone', lesson: p.lesson });
      }
      return { progress: p, events };
    }
    if (p.streak >= need(l, p)) {
      p.lesson++;
      p.streak = 0;
      if (p.lesson > p.furthest) {
        p.furthest = p.lesson;
        events.push({ kind: 'stone', lesson: p.lesson - 1 });
        if (LESSONS[p.lesson].chapter !== l.chapter) events.push({ kind: 'chapter', chapter: LESSONS[p.lesson].chapter });
        if (p.furthest % 5 === 0) events.push({ kind: 'look-back' });
      }
    } else {
      events.push({ kind: 'again', streak: p.streak, need: need(l, p) });
    }
    return { progress: p, events };
  }

  p.streak = 0;
  // In a row: a round that was not hard starts the count again.
  p.hardRounds = hard ? p.hardRounds + 1 : 0;
  if (p.hardRounds >= 2 && p.lesson > 0 && p.returnTo === null) {
    p.returnTo = p.lesson;
    p.lesson--;
    p.hardRounds = 0;
    events.push({ kind: 'old-game', lesson: p.lesson });
  } else {
    events.push({ kind: 'again', streak: 0, need: need(l, p) });
  }
  return { progress: p, events };
}

/** Session budget in seconds. */
export function sessionBudget(sessions: number): number {
  return 60 * Math.min(15, 6 + Math.floor(sessions / 3));
}

/** After a puzzle: go on, or say goodbye for today? */
export function shouldRest(p: Progress, elapsedSeconds: number): boolean {
  const left = sessionBudget(p.sessions) - elapsedSeconds;
  if (left <= 0) return true;
  // Save a puzzle that would not fit, unless nothing has been played yet.
  return elapsedSeconds > 60 && predictedSeconds(p, LESSONS[p.lesson]) > left;
}

// ---------- limits a grown-up sets ----------

export interface Limits {
  /** Minutes per sitting: 'growing' (6 to 15, see sessionBudget), a number, or 0 for none. */
  sitting: 'growing' | number;
  /** Minutes per day, all sittings together; 0 for none. */
  daily: number;
  /** Minutes of rest after a sitting before the next one may start. */
  rest: number;
  /** The end of the playing day: from this hour (0–23) until 5 next morning no new sitting starts, once the child has played that day; 0 or none for no end. */
  endOfDay?: number;
  /** After a rest, may the child go on alone, or does a grown-up say yes? */
  afterRest?: 'child' | 'grown-up';
}

export const NO_LIMITS: Limits = { sitting: 0, daily: 0, rest: 0 };

export function sittingBudget(p: Progress, lim: Limits): number {
  if (lim.sitting === 'growing') return sessionBudget(p.sessions);
  return lim.sitting > 0 ? lim.sitting * 60 : Infinity;
}

export type Rest = 'go' | 'later' | 'tomorrow';

/**
 * After a puzzle: go on, rest a while (the sitting is over, the day is
 * not), or stop until tomorrow. A puzzle that would not fit what is left
 * is saved for next time, unless nothing has been played yet.
 */
export function whenToRest(p: Progress, lim: Limits, sittingSeconds: number, todaySeconds: number, now = new Date()): Rest {
  const want = predictedSeconds(p, LESSONS[p.lesson]);
  const over = (left: number, played: number) => left <= 0 || (played > 60 && want > left);
  if (lim.daily > 0 && over(lim.daily * 60 - todaySeconds, todaySeconds)) return 'tomorrow';
  // No new sitting after the end of the playing day, once the child has
  // played today; the day's first sitting, and one under way, play on.
  if (sittingSeconds === 0 && todaySeconds > 0 && pastEndOfDay(now, lim)) return 'tomorrow';
  if (over(sittingBudget(p, lim) - sittingSeconds, sittingSeconds)) return nextSitting(now, lim, 'later') === 'tomorrow' ? 'tomorrow' : 'later';
  return 'go';
}

function pastEndOfDay(t: Date, lim: Limits): boolean {
  const h = t.getHours() + t.getMinutes() / 60;
  return Boolean(lim.endOfDay) && (h >= lim.endOfDay! || h < 5);
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'tomorrow';

/** When the child can play again after this goodbye: the part of today the rest ends in, or tomorrow. */
export function nextSitting(now: Date, lim: Limits, rest: Rest): DayPart {
  if (rest === 'tomorrow') return 'tomorrow';
  const t = new Date(now.getTime() + lim.rest * 60000);
  if (t.toDateString() !== now.toDateString() || pastEndOfDay(t, lim) || t.getHours() < 5) return 'tomorrow';
  const h = t.getHours();
  return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
}

// ---------- is the pace right for this child? ----------

export type PaceSignal = 'too-fast' | 'too-slow' | null;

/**
 * What the last puzzle says about the pace, for asking the child (never
 * for deciding alone): a hard round or racing says the path may be too
 * fast; three clean solves in a row, each in under half the time expected,
 * that it may be too slow.
 */
export function paceSignal(p: Progress, a: Attempt, raced: boolean): PaceSignal {
  const l = lessonOf(a) ?? LESSONS[p.lesson];
  if (raced || isHard(l, a, p)) return 'too-fast';
  // The garden just finished counts too.
  const last = [...p.history, a].slice(-3);
  if (last.length === 3 && last.every(x => {
    const xl = lessonOf(x) ?? l;
    return x.mistakes === 0 && x.shown === 0 && x.seconds < 0.5 * expectedSeconds(xl);
  })) return 'too-slow';
  return null;
}
