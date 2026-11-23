import { LESSONS, CHAPTERS, expectedSeconds } from '../src/curriculum';
let prev = 0;
for (const l of LESSONS) {
  const t = expectedSeconds(l);
  const first = l.id.endsWith('.1');
  if (first) console.log(`\n${CHAPTERS[l.chapter].name}`);
  const ratio = prev && !first ? (t / prev).toFixed(2) : '  — ';
  console.log(`${l.id.padEnd(5)} ${`${l.shape.rows}x${l.shape.cols}`.padEnd(5)} holes ${String(l.holes).padStart(2)}  ${String(t).padStart(4)} s  x${ratio}  ${l.focus ?? ''}`);
  prev = t;
}
