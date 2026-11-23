/**
 * A crude model child walks the real curriculum under the real mastery
 * rules (mastery.ts): one session a day, sessions ending when the budget
 * says so. It answers "how long does the whole path take, and how does the
 * time of one puzzle grow?" for children who learn fast, typically, slowly.
 *
 * The model: for each idea the child has a skill in [0, 1], low until the
 * idea is met. A well costs the curriculum's seconds-per-well, stretched
 * when skill is low; each try at a well is wrong with probability
 * (1 - skill) * 0.35. Every well solved with an idea nudges that skill up
 * by `rate`. Only the shape of the results means anything.
 *
 *   npm run simulate
 */
import { CHAPTERS, LESSONS, secondsPerHole } from '../src/curriculum';
import { freshProgress, record, shouldRest, type Progress } from '../src/mastery';
import { rng, type Rng } from '../src/random';
import type { Technique } from '../src/solver';

interface Result { days: number; dayReached: number[]; solves: number; oldGames: number; minutesPerDay: number[]; lastPuzzleMin: number[] }

function child(rate: number, r: Rng): Result {
  const skill: Record<Technique, number> = { 'full-house': 0.2, 'hidden-box': 0.05, 'hidden-line': 0.05, naked: 0.02 };
  let p: Progress = freshProgress();
  const dayReached = CHAPTERS.map(() => -1);
  dayReached[0] = 0;
  const minutesPerDay: number[] = [];
  const lastPuzzleMin: number[] = [];
  let solves = 0, oldGames = 0;
  for (let day = 0; day < 1000; day++) {
    let elapsed = 0;
    while (!shouldRest(p, elapsed)) {
      const l = LESSONS[p.lesson];
      const idea = l.allowed[l.allowed.length - 1];
      const sk = skill[idea];
      let seconds = 0, mistakes = 0;
      for (let h = 0; h < l.holes; h++) {
        seconds += secondsPerHole(l) * (0.7 + 1.1 * (1 - sk)) * (0.75 + 0.5 * r());
        while (r() < (1 - sk) * 0.35) { mistakes++; seconds += 4; }
      }
      // Practice: most wells use the easiest idea, some the newest one.
      skill['full-house'] += rate * (1 - skill['full-house']) * l.holes * 0.5;
      skill[idea] += rate * (1 - skill[idea]) * l.holes * 0.5;
      elapsed += seconds;
      solves++;
      const before = p.lesson;
      const res = record(p, { lessonId: l.id, seconds: Math.round(seconds), mistakes, shown: 0, holes: l.holes });
      p = res.progress;
      if (res.events.some(e => e.kind === 'old-game')) oldGames++;
      if (p.lesson !== before && LESSONS[p.lesson].chapter !== LESSONS[before].chapter && dayReached[LESSONS[p.lesson].chapter] < 0) dayReached[LESSONS[p.lesson].chapter] = day;
      lastPuzzleMin[day] = seconds / 60;
      if (p.lesson === LESSONS.length - 1 && p.streak >= 1) {
        minutesPerDay.push(elapsed / 60);
        return { days: day + 1, dayReached, solves, oldGames, minutesPerDay, lastPuzzleMin };
      }
    }
    minutesPerDay.push(elapsed / 60);
    p = { ...p, sessions: p.sessions + 1 };
  }
  return { days: 1000, dayReached, solves, oldGames, minutesPerDay, lastPuzzleMin };
}

const median = (xs: number[]) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const q = (xs: number[], f: number) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.floor((s.length - 1) * f)]; };

console.log(`${LESSONS.length} lessons in ${CHAPTERS.length} chapters\n`);
for (const [label, rate] of [['learns fast', 0.03], ['typical', 0.012], ['learns slowly', 0.005]] as [string, number][]) {
  const runs = Array.from({ length: 200 }, (_, k) => child(rate * (0.8 + 0.4 * rng(k)()), rng(k * 13 + 1)));
  console.log(`${label} (200 children)`);
  console.log(`  days to the real 9×9 Sudoku: median ${median(runs.map(x => x.days))} (quartiles ${q(runs.map(x => x.days), 0.25)}–${q(runs.map(x => x.days), 0.75)})`);
  CHAPTERS.forEach((c, i) => console.log(`  reaches “${c.name}” on day ${median(runs.map(x => x.dayReached[i]))}`));
  console.log(`  puzzles solved: median ${median(runs.map(x => x.solves))}; "old game" detours: median ${median(runs.map(x => x.oldGames))}`);
  const mid = runs[0];
  const marks = [0, 6, 13, 27, 55, 111, 223, mid.days - 1].filter(d => d < mid.days);
  console.log('  one child, day by day:  ' + marks.map(d => `day ${d + 1}: ${mid.minutesPerDay[d].toFixed(1)} min, last puzzle ${mid.lastPuzzleMin[d].toFixed(1)} min`).join('\n                          '));
  console.log('');
}
