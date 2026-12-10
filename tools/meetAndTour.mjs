// Drives the tour and the meeting with real clicks in Chrome, with a fake
// camera and microphone (Chrome's test devices: a moving picture, a beep).
//   npx vite preview --port 4179 &  node tools/meetAndTour.mjs [outdir]
import puppeteer from 'puppeteer-core';
const out = process.argv[2] ?? '.';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  defaultViewport: { width: 900, height: 950 },
});
const page = await browser.newPage();
const log = [];
page.on('console', m => log.push(`console.${m.type()}: ${m.text()}`));
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
const wait = ms => new Promise(r => setTimeout(r, ms));
const say = () => page.$eval('#bubble-text', e => e.textContent);
const visible = sel => page.$eval(sel, e => !e.hidden && !e.closest('[hidden]')).catch(() => false);
const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(200); } return false; };
const board = () => page.evaluate(() => {
  const b = document.querySelector('#board');
  const wells = [...b.querySelectorAll('.well')];
  return `${b.style.getPropertyValue('--rows')}×${b.style.getPropertyValue('--cols')} ${wells.filter(w => w.querySelector('.pebble')).length}/${wells.length}`;
});

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
console.log('allow block shown:', await visible('#hello-allow'));
await page.click('#allow-yes');
console.log('allow block after Allow:', await visible('#hello-allow'));

// ---- the tour: skip through, but let the big garden fill and the end play out
await page.click('#hello-tour');
for (let i = 0; i < 11; i++) {
  await wait(1800);
  const title = await page.$eval('#tour-title', e => e.textContent);
  const fig = await page.$eval('#tour-figure', e => (e.hidden ? '' : e.textContent.replace(/\n/g, ' / ')));
  if (title.includes('real Sudoku')) {
    await until(async () => (await board()).startsWith('9×9 81/81'), 40000);
    await page.screenshot({ path: `${out}/tour-garden.png` });
  }
  if (title.includes('four rules')) { await wait(5500); await page.screenshot({ path: `${out}/tour-rules.png` }); }
  if (title.includes('Counting')) await page.screenshot({ path: `${out}/tour-count.png` });
  console.log(`tour ${i + 1}: ${title} | ${await board()} | ${(await say()).slice(0, 60)}…${fig ? ' | ' + fig : ''}`);
  if (i < 10) await page.click('#tour-skip');
}
console.log('tour returns to hello:', await until(() => visible('#hello'), 40000));

// ---- meeting someone new
await page.click('#hello-play');
await until(() => visible('#meet-yesno'));
console.log('meet:', await say());
await page.click('#meet-yes');
await until(() => visible('#meet-mic'));
console.log('listening:', await say());
await until(() => visible('#meet-yesno'), 15000);
console.log('name played back:', await say());
await page.click('#meet-yes');
await until(async () => (await say()).includes('picture'));
console.log('then:', await say());
await page.click('#meet-yes');
await until(() => visible('#meet-photo'), 20000);
await page.screenshot({ path: `${out}/meet-photo.png` });
console.log('photo shown:', await say());
await page.click('#meet-yes');
await until(() => page.$eval('#meet', e => e.hidden), 20000);
await until(async () => (await board()).length > 0);
console.log('playing:', await board(), '|', await say());
const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('pebble-sudoku-children') ?? '[]').map(c => ({ hasName: c.hasName, photo: (c.photo ?? '').length, pebble: c.pebble })));
console.log('children kept:', kept);

// ---- next time: find yourself among the faces
await page.reload();
await page.click('#hello-play');
await until(() => visible('#meet-faces'));
console.log('faces:', await page.$$eval('#meet-faces .face', fs => fs.map(f => f.className).join(', ')), '|', await say());
await page.screenshot({ path: `${out}/meet-faces.png` });
await page.click('#meet-faces .face:first-child');
await until(() => page.$eval('#meet', e => e.hidden), 20000);
console.log('met again:', (await say()).slice(0, 60));

// ---- grown-ups see the children
await page.evaluate(() => { document.querySelector('#gu-open').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); });
await wait(300);
console.log('grown-ups:', await page.$eval('#gu-who', e => e.textContent), '|', await page.$$eval('.gu-child', c => c.length), 'child(ren) listed');
await page.screenshot({ path: `${out}/grownups.png` });

console.log(log.length ? log.join('\n') : 'no console messages');
await browser.close();
