// A guest is not kept: the same garden within 15 minutes without a touch,
// a fresh one after, and nothing of the guest in localStorage. With real
// clicks in Chrome; the page's clocks are made to jump.
//   npx vite preview --port 4179 &  node tools/guestForget.mjs
import puppeteer from 'puppeteer-core';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const log = [];
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
await page.evaluateOnNewDocument(() => {
  const perf = performance.now.bind(performance), date = Date.now;
  window.__skew = 0;
  performance.now = () => perf() + window.__skew;
  Date.now = () => date() + window.__skew;
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = sel => page.$eval(sel, e => !e.hidden && !e.closest('[hidden]')).catch(() => false);
const say = () => page.$eval('#bubble-text', e => e.textContent);
const skew = m => page.evaluate(x => { window.__skew += x * 60000; }, m);
const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(200); } return false; };
/** The guest's jar in this tab, and whether localStorage holds anything of a guest but the clock. */
const kept = () => page.evaluate(() => {
  const g = JSON.parse(sessionStorage.getItem('pebble-sudoku-guest') ?? 'null');
  const s = JSON.parse(localStorage.getItem('pebble-sudoku-v1') ?? '{}');
  return `tab: jar ${g?.progress?.jar ?? '-'} | localStorage: ${Object.keys(s).join(', ')}${s.guestClock ? ` (clock: ${Object.keys(s.guestClock).join(', ')})` : ''}`;
});
const garden = () => page.$$eval('#board .well', w => w.map(x => x.querySelector('.pebble')?.dataset.k ?? '_').join(''));
const playing = () => until(async () => (await page.$$('#board .well')).length > 0 && !(await visible('#meet')));

async function solveOne() {
  for (;;) {
    const move = await page.evaluate(() => {
      const wells = [...document.querySelectorAll('#board .well')];
      const hole = wells.findIndex(w => !w.querySelector('.pebble'));
      if (hole < 0) return null;
      const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
      return { hole, k: [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k).find(k => !have.includes(k)) };
    });
    if (!move) break;
    await page.click(`#tray .pile[data-k="${move.k}"]`);
    await wait(200);
    await page.click(`#board .well[data-i="${move.hole}"]`);
    await wait(900);
  }
  await page.waitForSelector('#next:not([hidden])', { timeout: 10000 });
  await page.click('#next');
  await wait(1500);
}

/** Someone new, who says no: a guest. */
async function asGuest() {
  await page.click('#hello-play');
  await until(() => visible('#meet-no'));
  await page.click('#meet-no');
  await playing();
}

await page.goto(URL);
await page.evaluate(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify({ settings: { remember: true, privacy: Date.now() }, progress: { lesson: 7, jar: 40 } }));
});
await page.reload();
await asGuest();
console.log('an old guest progress in localStorage is dropped:', await kept());
await solveOne();
console.log('one garden as a guest:', await kept());

// ---- 6 minutes without a touch: the faces; the guest goes on
const before = await garden();
await skew(6);
console.log('faces after 6 minutes:', await until(() => visible('#meet-faces')), '|', await page.$$eval('#meet-faces .face', f => f.length), 'faces |', await say());
await page.click('#meet-faces .face.guest');
await wait(400);
const again = await say();
await until(async () => !(await visible('#meet')));
console.log('the guest again:', again, '| same garden:', (await garden()) === before);

// ---- a reload within the 15 minutes keeps the garden's place
await page.reload();
await asGuest();
console.log('after a reload:', await kept());

// ---- 16 minutes: forgotten, the faces stay
await skew(16);
console.log('faces after 16 minutes:', await until(() => visible('#meet-faces')), '|', await kept());
await page.evaluate(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.querySelector('#bubble-text').textContent.slice(0, 30))).observe(document.querySelector('#bubble-text'), { childList: true, characterData: true, subtree: true }); });
await page.click('#meet-faces .face.guest');
await until(async () => !(await visible('#meet')));
await wait(1000);
// Headless Chrome has no voice, so one sentence follows the other at once: the order is what counts.
console.log('the guest afresh:', (await page.evaluate(() => window.__said)).join(' … / '), '… |', await kept());

// ---- 6 minutes again: the guest hears the garden is not kept, and asks to be remembered: the garden's place goes along
await solveOne();
await skew(6);
await until(() => visible('#meet-faces'));
console.log('the warning:', await say());
await page.click('#meet-faces .face.new');
await until(() => visible('#meet-yes'));
await page.click('#meet-yes');
// No microphone here: the name is skipped; no picture; a pebble of their own.
await until(() => visible('#meet-no'), 30000);
await page.click('#meet-no');
await until(() => visible('#meet-pick'), 30000);
await page.click('#meet-pick button');
await playing();
console.log('remembered now:', await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('pebble-sudoku-children'))[0]; return `jar ${JSON.parse(localStorage.getItem('pebble-sudoku-child-' + c.id)).jar}`; }), '|', await kept());

// ---- without remembering, 16 minutes: back to the first screen
await solveOne();
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('pebble-sudoku-v1'));
  s.settings.remember = false;
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify(s));
});
await page.reload();
await page.click('#hello-play');
await playing();
console.log('not remembering, playing:', await kept());

// ---- a sitting ends; a grown-up's hold lets the guest play on, garden and all
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('pebble-sudoku-v1'));
  s.settings.limits = { sitting: 5, daily: 0, rest: 60, endOfDay: 0 };
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify(s));
});
await page.reload();
await page.click('#hello-play');
await playing();
await skew(6);
await solveOne();
console.log('asleep:', await until(() => visible('#sleep')), '|', await kept());
const box = await (await page.$('#sleep-again')).boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await wait(1200);
await page.mouse.up();
await playing();
console.log('after the hold, the guest goes on:', await kept());
await skew(16);
console.log('back to the first screen:', await until(() => visible('#hello')), '|', await kept(), '| board empty:', (await garden()) === '');

console.log(log.length ? log.join('\n') : 'no page errors');
await browser.close();
