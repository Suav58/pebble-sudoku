/**
 * Print the recording scripts of the vanilla narrative: RECORDING_SCRIPT.md
 * (English and Russian, as it always was) and RECORDING_SCRIPT.<lang>.md for
 * every other language, beside the English. Every sentence with its file
 * name and when the child hears it.
 *
 * The enriched narrative's script is written by hand, as a copy of
 * RECORDING_SCRIPT.md (RECORDING_SCRIPT_text_versions_and_enrichment.md);
 * this never touches it.
 *
 *   npm run recording-script
 */
import { writeFileSync } from 'node:fs';
import { type Lang, BASE_IDS, LANGS, LINES, vanillaText } from '../src/words';

const name = (l: Lang) => LANGS.find(x => x.code === l)!.name;

function script(other: Lang): string {
  const rows = BASE_IDS.map((id, k) => `| ${k + 1} | \`${id}\` | ${vanillaText(id, 'en')} | ${vanillaText(id, other)} | ${LINES[id].when} |`);
  return `# Recording script${other === 'ru' ? '' : ` · ${name(other)}`}

${BASE_IDS.length} sentences per language. Files: \`public/audio/vanilla/<language>/<narrator>/<sentence>.webm\`
(or .ogg, .mp3, .m4a, .wav), where the narrator is a short name of the
reader's own. The studio (\`npm run dev\`, then open /studio.html) names and
places them for you.

Read slowly and warmly, as to a five-year-old; leave a breath of silence
before and after. The lines avoid gendered verb forms and adjectives, so
any speaker fits any child.

| # | Sentence (file name) | English | ${name(other)} | When the child hears it |
|---|---|---|---|---|
${rows.join('\n')}
`;
}

writeFileSync(new URL('../RECORDING_SCRIPT.md', import.meta.url), script('ru'));
// RECORDING_SCRIPT.zh.md is made by hand (Kimi's, with pinyin for the readers): never overwritten here.
for (const l of LANGS) if (l.code !== 'en' && l.code !== 'ru' && l.code !== 'zh') writeFileSync(new URL(`../RECORDING_SCRIPT.${l.code}.md`, import.meta.url), script(l.code));
console.log(`${BASE_IDS.length} sentences written to RECORDING_SCRIPT.md and RECORDING_SCRIPT.{fr,pl,es}.md`);
