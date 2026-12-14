// The flow of words and play, with real clicks in Chrome and a stand-in
// voice that takes three seconds for every sentence: the forward pebble
// waits for the words; tapped early twice, short words; nothing scheduled
// is said while the supervisory controls are open; the panel's header.
//   npx vite preview --port 4179 &  node tools/flow.mjs [outdir]
import puppeteer from 'puppeteer-core';
const out = process.argv[2] ?? '.';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'], defaultViewport: { width: 900, height: 950 } });
const page = await browser.newPage();
const log = [];
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
await page.evaluateOnNewDocument(() => {
  // A voice that speaks every sentence for three seconds, and keeps a list of what it said.
  window.__spoken = [];
  const s = window.speechSynthesis;
  let timer = 0;
  s.speak = u => { window.__spoken.push(u.text); setTimeout(() => u.onstart?.(), 10); timer = setTimeout(() => u.onend?.(), 3000); };
  s.cancel = () => clearTimeout(timer);
  s.getVoices = () => [];
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = sel => page.$eval(sel, e => !e.hidden && !e.closest('[hidden]')).catch(() => false);
const say = () => page.$eval('#bubble-text', e => e.textContent);
const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(150); } return false; };
const filled = () => page.$$eval('#board .well', w => `${w.filter(x => x.querySelector('.pebble')).length}/${w.length}`);

async function fill() {
  for (;;) {
    const move = await page.evaluate(() => {
      const wells = [...document.querySelectorAll('#board .well')];
      const hole = wells.findIndex(w => !w.querySelector('.pebble'));
      if (hole < 0) return null;
      const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
      // The colour the board is short of: missing from a line, or one fewer in a square with one empty well.
      const count = k => have.filter(x => x === k).length;
      const piles = [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k);
      return { hole, k: piles.reduce((a, b) => (count(b) < count(a) ? b : a)) };
    });
    if (!move) break;
    await until(async () => !(await page.$('.listening')), 15000);
    await page.click(`#tray .pile[data-k="${move.k}"]`);
    await wait(150);
    await page.click(`#board .well[data-i="${move.hole}"]`);
    await wait(700);
  }
  // Pebble magic, when a lesson ends the board's run, comes before the forward pebble.
  await page.waitForSelector('#next:not([hidden])', { timeout: 30000 });
}
/** Tap the forward pebble the moment it shows, while the praise is still being said. */
async function hurry() {
  await fill();
  const at = Date.now();
  await page.click('#next');
  await wait(200);
  const board = await filled();
  const waiting = await page.$eval('#next', e => e.classList.contains('waiting'));
  await until(async () => !(await visible('#next')), 15000);
  return { board, waiting, ms: Date.now() - at };
}

await page.goto(URL);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('pebble-sudoku-v1', JSON.stringify({ settings: { remember: false } })); });
await page.reload();
// ---- the supervisory controls can be held on the welcome screen
{
  const box = await (await page.$('#gu-open')).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await wait(1200); await page.mouse.up(); await wait(400);
  console.log('panel from the welcome screen:', await visible('#grownups'));
  await page.click('#gu-close');
  await wait(300);
}
await page.click('#hello-play');
await until(async () => (await page.$$('#board .well')).length > 0);
await wait(3500);

const h1 = await hurry();
console.log('forward tapped early: the full garden stays while the words end:', h1.board, '| waiting:', h1.waiting, '| next garden after', Math.round(h1.ms / 100) / 10, 's');
await wait(4000);
await hurry();
await wait(4000);
await fill();
await wait(300);
console.log('after two early taps, the words:', await say());
await wait(5000);
await page.click('#next');
await wait(4000);
await fill();
await wait(6000);
await page.click('#next');
await wait(4000);
await fill();
await wait(300);
console.log('after a slow tap, the full words again:', await say());

// ---- the panel: nothing scheduled is said, and the clock stops
await wait(5000);
const hold = async sel => { const box = await (await page.$(sel)).boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await wait(1200); await page.mouse.up(); await wait(400); };
await page.click('#next');
await wait(100);
await hold('#gu-open');
const n = await page.evaluate(() => window.__spoken.length);
await wait(7000);
console.log('panel open:', await visible('#grownups'), '| sentences said meanwhile:', (await page.evaluate(() => window.__spoken.length)) - n);
console.log('header:', await page.$eval('#gu-build', e => e.textContent));
await page.evaluate(() => { document.querySelector('#gu-sec-about').open = true; });
await page.screenshot({ path: `${out}/panel-header.png` });
await page.click('#gu-close');
await wait(4000);
console.log('panel closed, said:', (await page.evaluate(() => window.__spoken.slice(-1)[0] ?? '')).slice(0, 50));

// ---- a nine-colour garden: pale wells for the grey; an empty pile is a ring
await page.goto(URL + '#l60');
await page.reload();
await wait(2500);
console.log('9×9 wells pale:', await page.$eval('#board', e => e.classList.contains('pale')), '| well colour:', await page.$eval('#board .well', e => getComputedStyle(e).backgroundImage.slice(0, 60)));
await page.screenshot({ path: `${out}/pale-wells.png` });

console.log(log.length ? log.join('\n') : 'no page errors');
await browser.close();
