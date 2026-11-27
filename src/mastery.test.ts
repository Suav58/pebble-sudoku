import { describe, expect, it } from 'vitest';
import { LESSONS } from './curriculum';
import { freshProgress, need, paceSignal, record, sessionBudget, shouldRest, whenToRest, type Attempt, type Progress } from './mastery';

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
    const lim = { sitting: 10, daily: 20, rest: 30 };
    expect(whenToRest(p, lim, 30, 30)).toBe('go');
    expect(whenToRest(p, lim, 601, 601)).toBe('later');
    expect(whenToRest(p, lim, 100, 1201)).toBe('tomorrow');
    expect(whenToRest(p, { sitting: 'growing', daily: 0, rest: 30 }, 361, 5000)).toBe('later');
    expect(whenToRest(p, { sitting: 0, daily: 0, rest: 30 }, 99999, 99999)).toBe('go');
  });

  it('reads a hard round or racing as too fast, three quick clean ones as too slow', () => {
    const p = freshProgress();
    expect(paceSignal(p, clean(p), false)).toBe(null);
    expect(paceSignal(p, clean(p), true)).toBe('too-fast');
    expect(paceSignal(p, hard(p), false)).toBe('too-fast');
    const quick = { ...clean(p), seconds: 1 };
    expect(paceSignal({ ...p, history: [quick, quick, quick] }, quick, false)).toBe('too-slow');
  });
});
