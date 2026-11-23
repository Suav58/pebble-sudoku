/**
 * Rebuild public/audio/manifest.json from the files present, so recordings
 * added by hand (or cleaned up elsewhere and put back) are found.
 * A file is public/audio/<lang>/<sentence id>.<webm|ogg|mp3|m4a|wav>.
 *
 *   npm run audio-manifest
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { LINE_IDS } from '../src/words';

const root = new URL('../public/audio/', import.meta.url);
const manifest: Record<string, Record<string, string>> = { en: {}, ru: {} };
for (const lang of ['en', 'ru']) {
  const dir = new URL(`${lang}/`, root);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).sort()) {
    const m = /^(.+)\.(webm|ogg|mp3|m4a|wav)$/.exec(f);
    if (!m) continue;
    const id = m[1].replace(/^(en|ru)-/, '');
    if (!(LINE_IDS as string[]).includes(id)) { console.warn(`  ${lang}/${f}: no sentence called "${id}"`); continue; }
    manifest[lang][id] = `${lang}/${f}`;
  }
  const missing = LINE_IDS.filter(id => !manifest[lang][id]);
  console.log(`${lang}: ${Object.keys(manifest[lang]).length} of ${LINE_IDS.length} recorded${missing.length ? `; missing: ${missing.join(', ')}` : ''}`);
}
writeFileSync(new URL('manifest.json', root), JSON.stringify(manifest, null, 1) + '\n');
