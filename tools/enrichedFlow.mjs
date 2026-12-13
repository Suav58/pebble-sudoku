// The enriched narrative's upgrade, with real clicks in Chrome and a
// stand-in voice that keeps what it is asked to say: the first line with
// the piles' places, "try again", the colours named, "you found it", a
// stone with how far, a new colour on a longer line, the hint on a line,
// the hidden single explained, the mistakes ladder, the rule at 6×6, and
// the Munsell twins.
//   npm run build:enriched && npx vite preview --outDir dist-enriched --port 4180 &  node tools/enrichedFlow.mjs
import puppeteer from 'puppeteer-core';
const URL = process.env.PAGE ?? 'http://localhost:4180/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'], defaultViewport: { width: 900, height: 950 } });
const page = await browser.newPage();
const log = [];
page.on('pageerror', e => log.push(`PAGE ERROR: ${e.message}`));
await page.evaluateOnNewDocument(() => {
  window.__spoken = [];
  const s = window.speechSynthesis;
  let timer = 0;
  s.speak = u => { window.__spoken.push(u.text); setTimeout(() => u.onstart?.(), 10); timer = setTimeout(() => u.onend?.(), 600); };
  s.cancel = () => clearTimeout(timer);
  s.getVoices = () => [];
  const perf = performance.now.bind(performance);
  window.__perf = 0;
  performance.now = () => perf() + window.__perf;
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = sel => page.$eval(sel, e => !e.hidden && !e.closest('[hidden]')).catch(() => false);
const until = async (f, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await wait(150); } return false; };
const spoken = () => page.evaluate(() => window.__spoken.splice(0));
const short = xs => xs.map(x => (x.length > 90 ? x.slice(0, 90) + '…' : x)).join(' / ');
const free = () => until(async () => !(await page.$('.listening')) && !(await page.$('#board.busy')), 30000);

/** The hole, the right pile and a wrong one, for the first empty well that has a single answer. */
const move = () => page.evaluate(() => {
  const wells = [...document.querySelectorAll('#board .well')];
  const hole = wells.findIndex(w => !w.querySelector('.pebble'));
  return { hole };
});
async function put(k, hole) {
  await free();
  if (!(await page.$(`#tray .pile.held[data-k="${k}"]`))) await page.click(`#tray .pile[data-k="${k}"]`);
  await wait(150);
  await page.click(`#board .well[data-i="${hole}"]`);
  await wait(1300);
}
/** The answer of a well, read from the page's own puzzle. */
const answer = i => page.evaluate(j => window.__answer?.(j), i);

async function open(hash) {
  await page.goto(URL + hash);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('pebble-sudoku-v1', JSON.stringify({ settings: { remember: false, ...(location.hash.includes('munsell') ? { palette: 'munsell' } : {}) } })); });
  await page.reload();
  await until(async () => (await page.$$('#board .well')).length > 0);
  await wait(800);
  await free();
  await wait(300);
}

// ---- the first line: where the piles are; try again; the colours named; found
await open('#l0');
console.log('the first line:', short(await spoken()));
const line = await page.evaluate(() => {
  const wells = [...document.querySelectorAll('#board .well')];
  const hole = wells.findIndex(w => !w.querySelector('.pebble'));
  const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
  const piles = [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k);
  return { hole, right: piles.find(k => !have.includes(k)), wrong: have[0] };
});
await put(line.wrong, line.hole);
console.log('first wrong pebble:', short(await spoken()));
await wait(2500);
await put(line.wrong, line.hole);
console.log('second wrong pebble:', short(await spoken()));
await wait(2500);
await put(line.right, line.hole);
await wait(1500);
console.log('right pebble:', short(await spoken()));

// ---- a stone crossed on a line of three
for (let g = 0; g < 8; g++) {
  if (await visible('#next')) { await page.click('#next'); await wait(2500); await spoken(); }
  const m = await page.evaluate(() => {
    const wells = [...document.querySelectorAll('#board .well')];
    const hole = wells.findIndex(w => !w.querySelector('.pebble'));
    const have = wells.map(w => w.querySelector('.pebble')?.dataset.k).filter(Boolean);
    return { hole, right: [...document.querySelectorAll('#tray .pile')].map(p => p.dataset.k).find(k => !have.includes(k)), n: wells.length };
  });
  if (m.n !== 3) break;
  await put(m.right, m.hole);
  await wait(1500);
  const said = await spoken();
  if (said.some(x => x.includes('You crossed'))) { console.log('a stone on a line:', short(said)); break; }
}
await until(() => visible('#next'));
await page.click('#next');
await wait(3000);
console.log('the first line of four:', short(await spoken()));
// Three quick clean gardens in a row: the pace question. "Just right", and on.
if (await until(() => visible('#pace'), 4000)) { await page.click('#pace-right'); await wait(2500); console.log('pace answered:', short(await spoken())); await free(); }

// ---- stuck on a line: the piles to look at, then the colours named
await page.evaluate(() => { window.__perf += 26000; });
await wait(1500);
console.log('stuck on a line:', short(await spoken()));

// ---- the 4×4 hidden single, stuck: explained, with the pebbles that keep it out
await open('#l14');
await spoken();
// The new idea is said first; the 25 seconds of a stuck child start once the words end.
await page.evaluate(() => { window.__perf += 26000; });
await wait(1500);
console.log('the idea, said:', short(await spoken()));
await free();
await wait(800);
await page.evaluate(() => { window.__perf += 26000; });
await wait(1500);
console.log('stuck in 4×4:', short(await spoken()), '| glowing:', await page.$$eval('#board .well.says-no', w => w.length), 'pebbles keep it out');

// ---- a wrong pebble in 4×4, three times
const wrong4 = await page.evaluate(() => {
  const n = 4, wells = [...document.querySelectorAll('#board .well')];
  const at = i => wells[i].querySelector('.pebble')?.dataset.k;
  for (let i = 0; i < 16; i++) {
    if (at(i)) continue;
    const r = Math.floor(i / n);
    for (let c = 0; c < n; c++) { const k = at(r * n + c); if (k) return { hole: i, k }; }
  }
  return null;
});
if (wrong4) {
  for (let t = 0; t < 3; t++) { await put(wrong4.k, wrong4.hole); await wait(2200); console.log(`wrong in 4×4 (${t + 1}):`, short(await spoken())); }
}

// ---- a wrong pebble in the 3×3 bed (no beds inside it): this used to freeze the board
await open('#l4');
await spoken();
const wrong3 = await page.evaluate(() => {
  const n = 3, wells = [...document.querySelectorAll('#board .well')];
  const at = i => wells[i].querySelector('.pebble')?.dataset.k;
  for (let i = 0; i < 9; i++) {
    if (at(i)) continue;
    const r = Math.floor(i / n);
    for (let c = 0; c < n; c++) { const k = at(r * n + c); if (k) return { hole: i, k }; }
  }
  return null;
});
await put(wrong3.k, wrong3.hole);
await wait(1500);
console.log('wrong in 3×3:', short(await spoken()), '| board free again:', !(await page.evaluate(() => document.querySelector('#board .well:not(:disabled)') === null)));

// ---- six colours: the rule
await open('#l25');
console.log('6×6 opens:', short(await spoken()), '| yes/no shown:', await until(() => visible('#meet-yes')));
await page.click('#meet-yes');
await wait(2500);
console.log('after yes:', short(await spoken()));

// ---- colours first, then structure: the bed of four opens, then four beds; a line of eight
await open('#l8');
console.log('the bed opens:', short(await spoken()));
await open('#l9');
console.log('four beds open:', short(await spoken()));
await open('#l44');
console.log('line of eight:', short(await spoken()));
await open('#l45');
console.log('line of nine:', short(await spoken()));

// ---- the Munsell twins
await open('#l0-munsell');
console.log('Munsell first line:', short(await spoken()));
await open('#l7-munsell');
console.log('Munsell line of four:', short(await spoken()));

console.log(log.length ? log.join('\n') : 'no page errors');
await browser.close();
