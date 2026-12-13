// One garden, every language: the colour said is the pebble that glows.
// The clock (the game's seed) starts at the same moment and Math.random is
// seeded, so each language gets the very same 4×4 garden;
// the new idea is said, then the child is "stuck" and the hint names the
// colour. Checked: the same well, the same pile called in every language;
// the phrase said is that pile's colour in that language (one or several);
// the pebbles shown keeping it out are that colour too. Both pebble sets.
//   npm run build:enriched && npx vite preview --outDir dist-enriched --port 4180 &  npx vite-node tools/colourCheck.ts
//   PAGE=https://suav58.github.io/pebble-sudoku/ npx vite-node tools/colourCheck.ts
import puppeteer from 'puppeteer-core';
import { type Lang, LANGS, pebblePhrase } from '../src/words';

const URL = process.env.PAGE ?? 'http://localhost:4180/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'], defaultViewport: { width: 900, height: 950 } });
const page = await browser.newPage();
const errors: string[] = [];
page.on('pageerror', e => errors.push(e.message));
await page.evaluateOnNewDocument(() => {
  // The same garden every time: the clock starts at the same moment (the game
  // seeds its gardens from it), and Math.random is seeded (mulberry32).
  const realNow = Date.now.bind(Date), t0 = realNow();
  // In whole minutes: a page loads within one, so every load reads the same moment.
  Date.now = () => Date.UTC(2026, 11, 11, 10) + Math.floor((realNow() - t0) / 60000) * 60000;
  let a = 20261211;
  Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  (window as any).__spoken = [];
  const s = window.speechSynthesis;
  let timer = 0;
  s.speak = (u: SpeechSynthesisUtterance) => { (window as any).__spoken.push(u.text); setTimeout(() => u.onstart?.(new Event('start') as SpeechSynthesisEvent), 10); timer = window.setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 300); };
  s.cancel = () => clearTimeout(timer);
  s.getVoices = () => [];
  const perf = performance.now.bind(performance);
  (window as any).__perf = 0;
  performance.now = () => perf() + (window as any).__perf;
});
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const spoken = (): Promise<string[]> => page.evaluate(() => (window as any).__spoken.splice(0));
/** The English colour name in an aria-label: "sky blue, 3 left" or "sky blue". */
const nameOf = (label: string | null) => (label ?? '').split(',')[0];
const says = (text: string, colour: string, lang: Lang) =>
  [false, true].some(many => [false, true].some(cap => text.includes(pebblePhrase(colour, lang, cap, many))));

let failures = 0;
const check = (ok: boolean, what: string) => { if (!ok) { failures++; console.log(`  ✗ ${what}`); } };

for (const set of ['', '-munsell']) {
  const seen: { lang: Lang; target: number; called: string[] }[] = [];
  for (const { code: lang } of LANGS) {
    await page.goto(`${URL}#l14${set}`);
    await page.evaluate((l, munsell) => {
      localStorage.clear(); sessionStorage.clear();
      localStorage.setItem('pebble-sudoku-v1', JSON.stringify({ settings: { remember: false, lang: l, ...(munsell ? { palette: 'munsell' } : {}) } }));
    }, lang, set !== '');
    await page.reload({ waitUntil: 'networkidle0' });
    await wait(6000);
    const opening = await spoken();
    const idea = opening.find(t => t !== opening[0] && /\S/.test(t)) ?? '';
    // Stuck: the hint, and what glows with it.
    await page.evaluate(() => { (window as any).__perf += 26000; });
    let hint = '', called: string[] = [], target = -1, blockers: string[] = [];
    for (let k = 0; k < 30 && !hint; k++) {
      await wait(150);
      const said = await spoken();
      if (said.length) {
        hint = said[0];
        ({ called, target, blockers } = await page.evaluate(() => ({
          called: [...document.querySelectorAll('#tray .pile.call')].map(p => p.getAttribute('aria-label')),
          target: [...document.querySelectorAll('#board .well')].findIndex(w => w.classList.contains('target')),
          blockers: [...document.querySelectorAll('#board .well.says-no')].map(w => w.getAttribute('aria-label')),
        })) as { called: string[]; target: number; blockers: string[] });
      }
    }
    const colour = nameOf(called[0]);
    const blockerNames = [...new Set(blockers.map(nameOf))];
    console.log(`${set || '-okabe-ito'} ${lang}: called ${colour || '—'} at well ${target}; blockers ${blockerNames.join(', ') || '—'}\n   idea: ${idea.slice(0, 90)}\n   hint: ${hint.slice(0, 110)}`);
    check(called.length === 1, `${lang}: one pile called (got ${called.length})`);
    check(says(idea, colour, lang), `${lang}: the idea names ${colour}`);
    check(says(hint, colour, lang), `${lang}: the hint names ${colour}`);
    check(blockerNames.every(b => b === colour), `${lang}: the pebbles keeping it out are ${colour}`);
    seen.push({ lang, target, called });
  }
  const first = seen[0];
  check(seen.every(x => x.target === first.target && x.called[0] === first.called[0]), `${set || 'okabe-ito'}: the same well and pile in every language`);
}
console.log(failures ? `${failures} check(s) failed` : 'every language names the pebble that glows');
console.log(errors.length ? errors.join('\n') : 'no page errors');
await browser.close();
process.exit(failures ? 1 : 0);
