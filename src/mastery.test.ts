import { describe, expect, it } from 'vitest';
import { LESSONS } from './curriculum';
import { PATH, ontoPath, freshProgress, need, nextSitting, paceSignal, record, sessionBudget, shouldRest, whenToRest, type Attempt, type Progress } from './mastery';

const clean = (p: Progress): Attempt => {
  const l = LESSONS[p.lesson];
  return { lessonId: l.id, seconds: 10, mistakes: 0, shown: 0, holes: l.holes };
};
const hard = (p: Progress): Attempt => ({ ...clean(p), mistakes: 9, shown: 2, seconds: 999 });

describe('mastery', () => {
  it('asks for three clean solves on a lesson that brings something new', () => {
    let p = freshProgress();
    for (let k = 0; k < 2; k++) p = record(p, clean(p)).progress;
    expect(p.lesson).toBe(0);
    const r = record(p, clean(p));
    expect(r.progress.lesson).toBe(1);
    expect(r.events.map(e => e.kind)).toContain('stone');
  });

  it('a slip resets the streak but never the stones or the jar', () => {
    let p = freshProgress();
    for (let k = 0; k < 3; k++) p = record(p, clean(p)).progress;
    p = record(p, clean(p)).progress;
    p = record(p, { ...clean(p), mistakes: 1 }).progress;
    expect(p.streak).toBe(0);
    expect(p.furthest).toBe(1);
    expect(p.jar).toBe(5);
  });

  it('two hard rounds send the child one old game back, then on again', () => {
    let p: Progress = { ...freshProgress(), lesson: 4, furthest: 4 };
    p = record(p, hard(p)).progress;
    const r = record(p, hard(p));
    expect(r.events.map(e => e.kind)).toContain('old-game');
    expect(r.progress.lesson).toBe(3);
    const back = record(r.progress, clean(r.progress));
    expect(back.progress.lesson).toBe(4);
    expect(back.events.map(e => e.kind)).toContain('back-on-track');
  });

  it('sessions grow from 6 to 15 minutes, slowly', () => {
    expect(sessionBudget(0)).toBe(360);
    expect(sessionBudget(3)).toBe(420);
    expect(sessionBudget(100)).toBe(900);
  });

  it('never stops before the first puzzle, saves a puzzle that would not fit', () => {
    const p = { ...freshProgress(), lesson: LESSONS.length - 1 };
    expect(shouldRest(p, 30)).toBe(false);
    expect(shouldRest(p, 200)).toBe(true);
  });

  it('lets the child choose one more, or one fewer, clean solve per lesson', () => {
    const l = LESSONS[0];
    expect(need(l, freshProgress())).toBe(3);
    expect(need(l, { ...freshProgress(), tempo: 1 })).toBe(4);
    expect(need(l, { ...freshProgress(), tempo: -1 })).toBe(2);
    let p: Progress = { ...freshProgress(), tempo: -1 };
    for (let k = 0; k < 2; k++) p = record(p, clean(p)).progress;
    expect(p.lesson).toBe(1);
  });

  it('rests after a sitting, stops after the day, and knows no limit when there is none', () => {
    const p = freshProgress();
    const noon = new Date(2026, 10, 27, 12, 0);
    const lim = { sitting: 10, daily: 20, rest: 30 };
    expect(whenToRest(p, lim, 30, 30, noon)).toBe('go');
    expect(whenToRest(p, lim, 601, 601, noon)).toBe('later');
    expect(whenToRest(p, lim, 100, 1201, noon)).toBe('tomorrow');
    expect(whenToRest(p, { sitting: 'growing', daily: 0, rest: 30 }, 361, 5000, noon)).toBe('later');
    expect(whenToRest(p, { sitting: 0, daily: 0, rest: 30 }, 99999, 99999, noon)).toBe('go');
  });

  it('ends the playing day at its hour, and says when the next sitting can be', () => {
    const p = freshProgress();
    const at = (h: number, m = 0) => new Date(2026, 10, 27, h, m);
    const lim = { sitting: 10, daily: 0, rest: 60, endOfDay: 19 };
    expect(whenToRest(p, lim, 0, 0, at(18, 30))).toBe('go');
    expect(whenToRest(p, lim, 0, 0, at(19, 5))).toBe('go');
    expect(whenToRest(p, lim, 0, 300, at(19, 5))).toBe('tomorrow');
    expect(whenToRest(p, lim, 300, 300, at(19, 5))).toBe('go');
    expect(whenToRest(p, lim, 601, 601, at(18, 15))).toBe('tomorrow');
    expect(whenToRest(p, lim, 601, 601, at(16, 30))).toBe('later');
    expect(nextSitting(at(10), lim, 'later')).toBe('morning');
    expect(nextSitting(at(11, 30), lim, 'later')).toBe('afternoon');
    expect(nextSitting(at(17, 30), { ...lim, endOfDay: 21 }, 'later')).toBe('evening');
    expect(nextSitting(at(18, 30), lim, 'later')).toBe('tomorrow');
    expect(nextSitting(at(10), lim, 'tomorrow')).toBe('tomorrow');
    expect(nextSitting(at(23, 30), { ...lim, endOfDay: 0 }, 'later')).toBe('tomorrow');
  });

  it('reads a hard round or racing as too fast, three quick clean ones as too slow', () => {
    const p = freshProgress();
    expect(paceSignal(p, clean(p), false)).toBe(null);
    expect(paceSignal(p, clean(p), true)).toBe('too-fast');
    expect(paceSignal(p, hard(p), false)).toBe('too-fast');
    const quick = { ...clean(p), seconds: 1 };
    expect(paceSignal({ ...p, history: [quick, quick, quick] }, quick, false)).toBe('too-slow');
    expect(paceSignal({ ...p, history: [quick, quick] }, quick, false)).toBe('too-slow');
    expect(paceSignal({ ...p, history: [quick] }, quick, false)).toBe(null);
  });

  it('lights the last stone once, then lets the child go on with real Sudoku', () => {
    let p: Progress = { ...freshProgress(), lesson: LESSONS.length - 1, furthest: LESSONS.length - 1 };
    const said: string[] = [];
    for (let k = 0; k < 6; k++) { const r = record(p, clean(p)); p = r.progress; said.push(r.events.filter(e => e.kind !== 'jar').map(e => e.kind).join(',')); }
    expect(said.filter(x => x === 'stone')).toHaveLength(1);
    expect(said.slice(said.indexOf('stone') + 1).every(x => x === '')).toBe(true);
    expect(p.furthest).toBe(LESSONS.length);
    expect(p.lesson).toBe(LESSONS.length - 1);
    // A slip later, then a clean garden: no "one more and you cross a stone".
    p = record(p, { ...clean(p), mistakes: 1 }).progress;
    expect(record(p, clean(p)).events.filter(e => e.kind === 'again')).toHaveLength(0);
  });
});

describe('a child on the first path keeps their place', () => {
  const key = (i: number) => { const l = LESSONS[i]; return `${l.shape.rows}x${l.shape.cols}:${l.holes}:${l.focus ?? ''}`; };
  it('moves each place to the same board, wells and idea', () => {
    // First path: 9 was the 3×3 with the hidden single in a line; 16 the 4×4 hidden single in a room; 20 the 4×4, 6 wells, after it.
    const p = ontoPath({ ...freshProgress(), path: undefined, lesson: 16, furthest: 20, returnTo: 9 });
    expect(p.path).toBe(PATH);
    expect(key(p.lesson)).toBe('4x4:4:hidden-box');
    expect(key(p.furthest)).toBe('4x4:6:');
    expect(LESSONS.slice(0, p.furthest).some(l => l.focus === 'hidden-box')).toBe(true);
    expect(key(p.returnTo!)).toBe('3x3:4:hidden-line');
  });

  it('leaves a child already on this path, and a new one, where they are', () => {
    expect(ontoPath({ ...freshProgress(), lesson: 7, furthest: 9 })).toMatchObject({ lesson: 7, furthest: 9 });
    expect(ontoPath({ ...freshProgress(), path: undefined })).toMatchObject({ lesson: 0, furthest: 0, path: PATH });
  });

  it('keeps a child who finished the path at its end', () => {
    expect(ontoPath({ ...freshProgress(), path: undefined, lesson: 60, furthest: 61 })).toMatchObject({ lesson: LESSONS.length - 1, furthest: LESSONS.length });
  });
});
