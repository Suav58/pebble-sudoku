import { describe, expect, it } from 'vitest';
import { LESSONS } from './curriculum';
import { freshProgress, record, sessionBudget, shouldRest, type Attempt, type Progress } from './mastery';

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
});
