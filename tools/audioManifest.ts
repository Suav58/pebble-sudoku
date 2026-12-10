/**
 * Rebuild public/audio/manifest.json from the files present, so recordings
 * added by hand (or cleaned up elsewhere and put back) are found.
 * A file is public/audio/<narrative>/<lang>/<narrator>/<sentence id>.<webm|ogg|mp3|m4a|wav>,
 * where narrative is vanilla or enriched and narrator is any short name
 * (a folder per reader). The older public/audio/<lang>/<sentence id>.<ext>
 * still counts, as the vanilla narrator "main".
 *
 *   npm run audio-manifest
 */
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { LANGS, LINE_IDS } from '../src/words';

const root = new URL('../public/audio/', import.meta.url);
const langs = LANGS.map(l => l.code as string);
const manifest: Record<string, Record<string, string>> = {};
const dirs = (u: URL) => (existsSync(u) ? readdirSync(u).filter(f => statSync(new URL(f, u)).isDirectory()) : []);

function scan(rel: string, key: string, lang: string) {
  const dir = new URL(`${rel}/`, root);
  for (const f of readdirSync(dir).sort()) {
    const m = /^(.+)\.(webm|ogg|mp3|m4a|wav)$/.exec(f);
    if (!m) continue;
    const id = m[1].replace(new RegExp(`^${lang}-`), '');
    if (!(LINE_IDS as string[]).includes(id.replace(/~\d$/, '')) && !id.startsWith('colour.')) { console.warn(`  ${rel}/${f}: no sentence called "${id}"`); continue; }
    (manifest[key] ??= {})[id] = `${rel}/${f}`;
  }
}

for (const lang of langs) if (existsSync(new URL(`${lang}/`, root))) scan(lang, `vanilla/${lang}/main`, lang);
for (const narrative of ['vanilla', 'enriched'])
  for (const lang of dirs(new URL(`${narrative}/`, root)).filter(d => langs.includes(d)))
    for (const who of dirs(new URL(`${narrative}/${lang}/`, root))) scan(`${narrative}/${lang}/${who}`, `${narrative}/${lang}/${who}`, lang);

for (const [key, m] of Object.entries(manifest)) console.log(`${key}: ${Object.keys(m).length} of ${LINE_IDS.length} recorded`);
if (!Object.keys(manifest).length) console.log('no recordings yet');
writeFileSync(new URL('manifest.json', root), JSON.stringify(manifest, null, 1) + '\n');
