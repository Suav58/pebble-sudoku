// Builds the one-file preview (everything inlined) for publishing as a page.
//   node tools/singleFile.mjs [out.html] [--enriched]
import { execSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const args = process.argv.slice(2);
const mode = args.includes('--enriched') || process.env.MODE === 'enriched' ? 'enriched' : 'production';
const out = args.find(a => !a.startsWith('--')) ?? 'dist-single/pebble-sudoku.html';
const build = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'pebble-'));
execSync(`npx vite build -c tools/single.config.ts --mode ${mode}`, { stdio: 'inherit', env: { ...process.env, OUT: build } });
const assets = join(build, 'assets');
const pick = ext => readFileSync(join(assets, readdirSync(assets).find(f => f.endsWith(ext))), 'utf8');
const css = pick('.css');
const js = pick('.js').replace(/<\/script/g, '<\\/script');
const src = readFileSync('index.html', 'utf8');
const body = src.slice(src.indexOf('<body>') + 6, src.indexOf('<script type="module"'));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `<title>Pebble Sudoku</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Atkinson+Hyperlegible:wght@400;700&display=swap">
<style>${css}</style>
${body}
<script type="module">${js}</script>
`);
console.log(`wrote ${out}`);
