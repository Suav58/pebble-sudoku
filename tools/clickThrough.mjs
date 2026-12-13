// Drives the real page with clicks in Chrome: the child's first lesson,
// a wrong pebble, a drag, and the walk-through across a chapter's end.
//   npx vite preview --port 4179 &  node tools/clickThrough.mjs [outdir]
import puppeteer from 'puppeteer-core';
const out = process.argv[2] ?? '.';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'], defaultViewport: { width: 900, height: 950 } });
const page = await browser.newPage();
const log = [];
page.on('console', m => log.push(`console.${m.type()}: ${m.text()}`));
page.on('response', r => { if (r.status() >= 400) log.push(`HTTP ${r.status()}: ${r.url()}`); });
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
const wait = ms => new Promise(r => setTimeout(r, ms));
const say = async () => page.$eval('#bubble-text', e => e.textContent);
const state = () => page.evaluate(() => ({
  filled: [...document.querySelectorAll('#board .well')].map(w => w.querySelector('.pebble')?.dataset.k ?? '0').join(''),
  held: document.querySelector('.pile.held')?.dataset.k ?? '-',
  next: !document.querySelector('#next').hidden,
}));

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
// A double click on Play must start one round only.
await page.click('#hello-play', { clickCount: 2 });
await wait(3200);
const s0 = await state();
console.log('lesson 1 start:', s0, '|', await say());
// Which colour is missing, and where?
const { hole, missing, wrong } = await page.evaluate(() => {
  const wells = [...document.querySelectorAll('#board .well')];
  const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
  const hole = wells.findIndex(w => !w.querySelector('.pebble'));
  const all = [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k);
  return { hole, missing: all.find(k => !have.includes(k)), wrong: have[0] };
});
// A wrong pebble first.
await page.click(`#tray .pile[data-k="${wrong}"]`);
await wait(300);
console.log('after picking wrong pile:', await state(), '|', await say());
await page.click(`#board .well[data-i="${hole}"]`);
await wait(1500);
console.log('after wrong well:', await state(), '|', await say());
// The right one, by dragging.
const pile = await (await page.$(`#tray .pile[data-k="${missing}"]`)).boundingBox();
const well = await (await page.$(`#board .well[data-i="${hole}"]`)).boundingBox();
await page.mouse.move(pile.x + pile.width / 2, pile.y + pile.height / 2);
await page.mouse.down();
await page.mouse.move(pile.x + 40, pile.y - 40, { steps: 5 });
await page.mouse.move(well.x + well.width / 2, well.y + well.height / 2, { steps: 8 });
await page.screenshot({ path: `${out}/drag.png` });
await page.mouse.up();
await wait(2600);
console.log('after drag:', await state(), '|', await say());
await page.screenshot({ path: `${out}/next.png` });
await page.click('#next');
await wait(800);
console.log('after next:', await state(), '|', await say());

// Second round by tap-tap.
const t = await page.evaluate(() => {
  const wells = [...document.querySelectorAll('#board .well')];
  const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
  return { hole: wells.findIndex(w => !w.querySelector('.pebble')), missing: [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k).find(k => !have.includes(k)) };
});
await page.click(`#tray .pile[data-k="${t.missing}"]`);
await wait(200);
await page.screenshot({ path: `${out}/held.png` });
await page.click(`#board .well[data-i="${t.hole}"]`);
await wait(2800);
console.log('round 2 done:', await state(), '|', await say());

// Walk-through: from the line of nine across the chapter end, into the big garden.
await page.goto(URL + '#l45walk');
await page.reload();
await wait(800);
for (let g = 0; g < 3; g++) {
  await page.click('#walk-garden');
  for (let k = 0; k < 40 && !(await state()).next; k++) await wait(400);
  console.log(`walk garden ${g + 1}:`, await state(), '|', await say());
  if (g === 2) { await wait(7500); await page.screenshot({ path: `${out}/magic.png` }); console.log('after magic:', await say()); }
  await page.click('#next');
  await wait(900);
}
console.log('now at lesson:', await page.$eval('#walk-lesson', e => e.selectedOptions[0].textContent), '|', await say());
await page.select('#walk-lesson', '55');
await wait(900);
await page.click('#walk-wrong');
await wait(1500);
await page.screenshot({ path: `${out}/walk-9x9.png` });
console.log('walk 9x9 wrong pebble:', await say());
await page.click('#walk-exit');
await wait(600);
console.log('back to child at:', await page.evaluate(() => JSON.parse(sessionStorage.getItem('pebble-sudoku-guest')).progress.lesson));
console.log(log.join('\n') || 'no console messages');
await browser.close();
