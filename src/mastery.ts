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
 *  - Slow: a session ends after a puzzle (never in the middle of one) once
 *    its budget is spent. The budget starts at 6 minutes and grows by one
 *    minute every third session, to 15. A puzzle the child's own pace says
 *    would not fit in what is left is saved for next time.
 *  - Progress is shown, never scored: every solved puzzle drops a pebble
 *    into the jar, every passed lesson lights a stepping stone, and every
 *    fifth stone the child is shown the very first board again, to see how
 *    small it was.
 */

import { LESSONS, type Lesson, expectedSeconds, secondsPerHole } from './curriculum';

export interface Attempt {
  lessonId: string;
  seconds: number;
  /** Wrong pebbles tried. */
  mistakes: number;
  /** Pebbles shown by "show me". */
  shown: number;
  holes: number;
}

export interface Progress {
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
  sessions: number;
  /** The child's own seconds per well, per board size n (moving average). */
  pace: Record<number, number>;
  history: Attempt[];
}

export function freshProgress(): Progress {
  return { lesson: 0, streak: 0, hardRounds: 0, returnTo: null, furthest: 0, jar: 0, sessions: 0, pace: {}, history: [] };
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
    if (p.streak >= l.cleanToPass && p.lesson < LESSONS.length - 1) {
      p.lesson++;
      p.streak = 0;
      if (p.lesson > p.furthest) {
        p.furthest = p.lesson;
        events.push({ kind: 'stone', lesson: p.lesson - 1 });
        if (LESSONS[p.lesson].chapter !== l.chapter) events.push({ kind: 'chapter', chapter: LESSONS[p.lesson].chapter });
        if (p.furthest % 5 === 0) events.push({ kind: 'look-back' });
      }
    } else {
      events.push({ kind: 'again', streak: p.streak, need: l.cleanToPass });
    }
    return { progress: p, events };
  }

  p.streak = 0;
  if (isHard(l, a, p)) p.hardRounds++;
  if (p.hardRounds >= 2 && p.lesson > 0 && p.returnTo === null) {
    p.returnTo = p.lesson;
    p.lesson--;
    p.hardRounds = 0;
    events.push({ kind: 'old-game', lesson: p.lesson });
  } else {
    events.push({ kind: 'again', streak: 0, need: l.cleanToPass });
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
