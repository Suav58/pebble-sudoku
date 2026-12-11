/**
 * Read the enriched narrative from its script into src/narrative/enriched.json.
 * The script is a copy of RECORDING_SCRIPT.md whose texts are rewritten:
 * every sentence whose text differs from the vanilla one is taken; empty
 * cells and unchanged ones keep the vanilla text. Columns are found by
 * their heading (English, Русский, Français, Polski, Español, 中文), so a
 * language can be added as a column.
 *
 *   npm run enriched [script.md]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { type Lang, type LineId, LINE_IDS, vanillaText } from '../src/words';

const file = process.argv[2] ?? 'RECORDING_SCRIPT_text_versions_and_enrichment.md';
const HEADINGS: Record<string, Lang> = { English: 'en', 'Русский': 'ru', 'Français': 'fr', Polski: 'pl', 'Español': 'es', '中文': 'zh' };

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
const rows = readFileSync(file, 'utf8').split('\n').filter(r => r.trim().startsWith('|'));
const head = cells(rows[0] ?? '');
const cols = head.map(h => HEADINGS[h]);

const out: Partial<Record<Lang, Partial<Record<LineId, string>>>> = {};
const notes: string[] = [];
for (const row of rows.slice(2)) {
  const c = cells(row);
  const id = /`([^`]+)`/.exec(c[1] ?? '')?.[1] as LineId | undefined;
  if (!id) { if (c.some(x => x && !/^[\d.]+$/.test(x))) notes.push(`row "${c[0]}" has no sentence name; skipped`); continue; }
  if (!LINE_IDS.includes(id)) { notes.push(`"${id}" is not a sentence of the game; skipped`); continue; }
  c.forEach((v, k) => {
    const lang = cols[k];
    const t = v.replace(/\s+/g, ' ').trim();
    if (!lang || !t || t === vanillaText(id, lang)) return;
    (out[lang] ??= {})[id] = t;
  });
}
writeFileSync('src/narrative/enriched.json', JSON.stringify(out, null, 1) + '\n');
for (const [lang, m] of Object.entries(out)) console.log(`${lang}: ${Object.keys(m!).length} enriched sentences`);
for (const n of notes) console.log(`  ${n}`);
