// The sitting limit and the supervisor's key, with real clicks in Chrome. The
// page's clock is made to jump seven minutes, so the limit comes at once.
//   npx vite preview --port 4179 &  node tools/sleepKey.mjs
import puppeteer from 'puppeteer-core';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
const log = [];
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
await page.evaluateOnNewDocument(() => {
  const real = performance.now.bind(performance);
  window.__skew = 0;
  performance.now = () => real() + window.__skew;
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = sel => page.$eval(sel, e => !e.hidden);
/** What the tab holds of the guest, and the device's clock of the limits. */
const guest = () => page.evaluate(() => `jar ${JSON.parse(sessionStorage.getItem('pebble-sudoku-guest') ?? '{}').progress?.jar ?? '-'}, clock kept: ${!!JSON.parse(localStorage.getItem('pebble-sudoku-v1')).guestClock?.today}`);

async function solveOneGarden(skewMinutes) {
  await page.evaluate(m => { window.__skew += m * 60000; }, skewMinutes);
  await wait(700);
  for (;;) {
    const move = await page.evaluate(() => {
      const wells = [...document.querySelectorAll('#board .well')];
      const hole = wells.findIndex(w => !w.querySelector('.pebble'));
      if (hole < 0) return null;
      const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
      const k = [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k).find(k => !have.includes(k));
      return { hole, k };
    });
    if (!move) break;
    await page.click(`#tray .pile[data-k="${move.k}"]`);
    await wait(200);
    await page.click(`#board .well[data-i="${move.hole}"]`);
    await wait(900);
  }
  await page.waitForSelector('#next:not([hidden])', { timeout: 10000 });
  await page.click('#next');
  await wait(800);
}

async function hold(sel, ms) {
  const b = await page.$(sel);
  const box = await b.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await wait(ms);
  await page.mouse.up();
  await wait(400);
}

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.click('#hello-play');
await wait(3500);
await solveOneGarden(7);
console.log('after 7 minutes, sleepy:', await visible('#sleep'), '| the guest kept through the goodbye:', await guest());
await page.click('#sleep-again');
await wait(500);
console.log('a child\'s tap, still sleepy:', await visible('#sleep'));
await hold('#sleep-again', 1200);
console.log('a grown-up\'s hold, sleepy:', await visible('#sleep'));
await wait(3000);
await solveOneGarden(7);
console.log('limit again the same day, sleepy:', await visible('#sleep'), '| the guest kept through the goodbye:', await guest());
await hold('#sleep-again', 1200);
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('pebble-sudoku-v1'));
  s.settings.limits = { sitting: 0, daily: 0, rest: 60 };
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify(s));
});
await page.reload();
await page.click('#hello-play');
await wait(3500);
await solveOneGarden(30);
console.log('no limit, 30 minutes on, sleepy:', await visible('#sleep'), '| next garden:', await page.$$eval('#board .well', w => w.length) > 0);
console.log(log.length ? log.join('\n') : 'no page errors');
await browser.close();
