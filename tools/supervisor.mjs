// The supervisory controls, racing, the pace question, the login after a
// pause and the rest between sittings, with real clicks in Chrome. Both
// clocks of the page can be made to jump.
//   npx vite preview --port 4179 &  node tools/supervisor.mjs
import puppeteer from 'puppeteer-core';
const URL = process.env.PAGE ?? 'http://localhost:4179/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const log = [];
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
await page.evaluateOnNewDocument(() => {
  const perf = performance.now.bind(performance), date = Date.now;
  window.__skew = 0;
  window.__perf = 0;
  performance.now = () => perf() + window.__skew + window.__perf;
  Date.now = () => date() + window.__skew;
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = sel => page.$eval(sel, e => !e.hidden && !e.closest('[hidden]')).catch(() => false);
const say = () => page.$eval('#bubble-text', e => e.textContent);
const store = () => page.evaluate(() => JSON.parse(localStorage.getItem('pebble-sudoku-v1')));
/** Played time only (the wall clock stays, so no login is due). */
const played = m => page.evaluate(x => { window.__perf += x * 60000; }, m);
const skew = m => page.evaluate(x => { window.__skew += x * 60000; }, m);
const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(200); } return false; };

async function hold(sel, ms = 1200) {
  const box = await (await page.$(sel)).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await wait(ms);
  await page.mouse.up();
  await wait(400);
}
async function typePin(pin) {
  for (const d of pin) await page.evaluate(k => [...document.querySelectorAll('#pin-keys button')].find(b => b.textContent === k).click(), d);
  await page.click('#pin-ok');
  await wait(300);
}
async function select(sel, value) {
  await page.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('change')); }, sel, value);
  await wait(200);
}
/** On a line: the hole, the right pile and a wrong one. */
const line = () => page.evaluate(() => {
  const wells = [...document.querySelectorAll('#board .well')];
  const hole = wells.findIndex(w => !w.querySelector('.pebble'));
  const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
  const piles = [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k);
  return { hole, right: piles.find(k => !have.includes(k)), wrong: have[0] };
});
async function put(k, hole) {
  // A second tap on the pile in hand would put the pebble down again.
  if (!(await page.$(`#tray .pile.held[data-k="${k}"]`))) await page.click(`#tray .pile[data-k="${k}"]`);
  await wait(120);
  await page.click(`#board .well[data-i="${hole}"]`);
}

// One remembered child five gardens along (so the pace may be asked); a guest plays first.
const child = () => page.evaluate(() => JSON.parse(localStorage.getItem('pebble-sudoku-child-ctest')));
await page.goto(URL);
await page.evaluate(() => {
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify({ settings: { remember: false, privacy: null } }));
  localStorage.setItem('pebble-sudoku-children', JSON.stringify([{ id: 'ctest', created: Date.now(), hasName: false, pebble: 4 }]));
  localStorage.setItem('pebble-sudoku-child-ctest', JSON.stringify({ lesson: 0, streak: 0, hardRounds: 0, returnTo: null, furthest: 0, jar: 5, sessions: 0, history: [] }));
});
await page.reload();
await page.click('#hello-play');
await wait(3500);

// ---- the panel, and a PIN
await hold('#gu-open');
console.log('panel opens with a hold:', await visible('#grownups'), '| sections:', await page.$$eval('#grownups summary', s => s.map(x => x.textContent).join(' · ')));
await page.evaluate(() => { document.querySelector('#gu-sec-login').open = true; document.querySelector('#gu-sec-privacy').open = false; });
await page.click('#gu-pin-set');
await typePin('1234');
await typePin('1234');
console.log('PIN:', await page.$eval('#gu-pin-state', e => e.textContent));
await page.click('#gu-close');
await wait(300);
await hold('#gu-open');
console.log('a hold now asks for the PIN:', await visible('#pin'), '| panel:', await visible('#grownups'));
await typePin('9999');
console.log('wrong PIN:', await page.$eval('#pin-title', e => e.textContent), '| panel:', await visible('#grownups'));
await typePin('1234');
console.log('right PIN, panel:', await visible('#grownups'));

// ---- remembering needs the privacy note agreed
await page.evaluate(() => { document.querySelector('#gu-sec-privacy').open = false; });
await page.click('#gu-remember');
console.log('remember before the privacy note:', await page.$eval('#gu-remember', e => e.checked), '| privacy open:', await page.$eval('#gu-sec-privacy', e => e.open));
await page.click('#gu-privacy-ok');
await page.click('#gu-remember');
console.log('remember after agreeing:', await page.$eval('#gu-remember', e => e.checked));

// ---- consent, record, score: only for a remembered child
await page.evaluate(() => { document.querySelector('#gu-sec-record').open = true; });
console.log('record choices:', await page.$$eval('#gu-record-who option', o => o.map(x => x.textContent).join(' · ')));
console.log('record choices before consent disabled:', await page.$eval('#gu-keep', e => e.disabled));
await page.click('#gu-consent');
await select('#gu-keep', 'on');
await select('#gu-show-score', 'tap');
console.log('after consent:', await page.$eval('#gu-consent-when', e => e.textContent.slice(0, 40)), '…');

// ---- Polish
await page.evaluate(() => { document.querySelector('#gu-sec-voice').open = true; });
await select('#gu-lang', 'pl');
await page.click('#gu-test');
await wait(300);
console.log('Polish:', await say());
await select('#gu-lang', 'en');
await select('#gu-next', 'ctest');
await page.click('#gu-close');
await wait(500);
console.log('score on demand, shown:', await visible('#score'), '| numbers hidden until a tap:', await page.$eval('#score b', e => getComputedStyle(e).display === 'none'));
await page.click('#score');
await wait(200);
console.log('after a tap:', await page.$eval('#score', e => e.getAttribute('class')), '| numbers:', await page.$$eval('#score b', b => b.map(x => x.textContent).join(' ')));

// ---- racing: five quick tries, mostly wrong
const L = await line();
for (let k = 0; k < 5; k++) { await put(L.wrong, L.hole); await wait(1250); }
await wait(400);
console.log('racing:', (await say()).slice(0, 70), '… | piles rest:', await page.$eval('#tray', e => e.classList.contains('resting')));
await until(async () => !(await page.$eval('#tray', e => e.classList.contains('resting'))), 30000);
await put(L.right, L.hole);
await page.waitForSelector('#next:not([hidden])', { timeout: 10000 });
await page.click('#next');
console.log('pace asked:', await until(() => visible('#pace')), '|', (await say()).slice(0, 40), '…');
await page.click('#pace-slower');
await wait(500);
const s1 = await child();
console.log('tempo:', s1.tempo, '| record kept:', s1.history.length, 'garden(s), raced:', s1.history[0]?.raced, ', pace:', JSON.stringify(s1.history[0]?.pace));
console.log('nothing of a guest in localStorage:', !('progress' in (await store())), '| no guest record setting:', !('guestRecord' in (await store()).settings));
await wait(4000);

// ---- five minutes without a touch: who is here?
await skew(6);
console.log('login after a pause:', await until(() => visible('#meet-faces')), '|', await say());
await page.click('#meet-faces .face.guest');
await until(async () => !(await visible('#meet')));
await wait(3000);

// ---- a sitting of 5 minutes and a 10-minute rest
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('pebble-sudoku-v1'));
  s.settings.limits = { sitting: 5, daily: 0, rest: 10, endOfDay: 0 };
  s.settings.pin = null;
  localStorage.setItem('pebble-sudoku-v1', JSON.stringify(s));
});
await page.reload();
await page.click('#hello-play');
await until(() => visible('#meet-faces'));
await page.click('#meet-faces .face.guest');
await until(async () => (await page.$$('#board .well')).length > 0 && !(await visible('#meet')));
await wait(2500);
await played(6);
await wait(800);
const M = await line();
await put(M.right, M.hole);
await page.waitForSelector('#next:not([hidden])', { timeout: 10000 });
await page.click('#next');
await until(() => visible('#sleep'));
console.log('after the sitting:', await visible('#sleep'), '|', await say(), '| pebble to go on:', await visible('#rest-over'));
await skew(11);
console.log('after the rest, the pebble:', await until(() => visible('#rest-over'), 12000));
await page.click('#rest-over');
await wait(600);
console.log('playing again:', !(await visible('#sleep')), '|', await say());

console.log(log.length ? log.join('\n') : 'no page errors');
await browser.close();
