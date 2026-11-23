/**
 * Print the recording script (RECORDING_SCRIPT.md): every sentence with its
 * file name, both languages, and when the child hears it.
 *
 *   npm run recording-script
 */
import { writeFileSync } from 'node:fs';
import { LINES, LINE_IDS } from '../src/words';

const rows = LINE_IDS.map((id, k) => `| ${k + 1} | \`${id}\` | ${LINES[id].en} | ${LINES[id].ru} | ${LINES[id].when} |`);
writeFileSync(new URL('../RECORDING_SCRIPT.md', import.meta.url), `# Recording script

${LINE_IDS.length} sentences per language. Files: \`public/audio/en/<sentence>.webm\` and
\`public/audio/ru/<sentence>.webm\` (or .ogg, .mp3, .m4a, .wav). The studio
(\`npm run dev\`, then open /studio.html) names and places them for you.

Read slowly and warmly, as to a five-year-old; leave a breath of silence
before and after. The Russian lines avoid gendered verb forms, so any
speaker fits any child.

| # | Sentence (file name) | English | Русский | When the child hears it |
|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`${LINE_IDS.length} sentences written to RECORDING_SCRIPT.md`);
