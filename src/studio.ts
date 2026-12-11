/**
 * studio.ts
 *
 * Records every sentence of words.ts into
 * public/audio/<narrative>/<lang>/<narrator>/<id>.webm and keeps
 * public/audio/manifest.json up to date, so the game plays the real voice.
 * Each reader gives a short name of their own, so several narrators can
 * read the same language. Recording the enriched narrative, only the
 * sentences it rewrites need a new take: the others are the vanilla ones. Run it with `npm run dev` and open /studio.html (the microphone
 * works on localhost).
 *
 * In Chrome or Edge the studio writes straight into the chosen folder.
 * Elsewhere each recording is downloaded; put the files into
 * public/audio/<narrative>/<lang>/<narrator>/ and run `npm run audio-manifest`.
 *
 * A recording later cleaned up or re-voiced elsewhere (an accent smoothed
 * by an AI voice tool, say) only has to keep its file name; any of webm,
 * ogg, mp3, m4a or wav will do after `npm run audio-manifest`.
 */
import './fonts.css';
import './studio.css';
import { type Lang, type LineId, type Narrative, type Take, LANGS, LINE_IDS, takesOf, textIn, vanillaText, whenSaid } from './words';
import { type PaletteName } from './palette';

type Manifest = Record<string, Record<string, string>>;

/** One thing to read aloud: a sentence, or a sentence with one of the colours in it. */
interface Item extends Take { id: LineId }

/**
 * Everything to record in this language and narrative, in order. A
 * sentence that names a colour is read whole, once for every colour of the
 * chosen pebbles: a reader never has to stitch a sentence together.
 */
function items(): Item[] {
  // A sentence with a .munsell twin is said with the Okabe & Ito pebbles only; the twin with the Munsell ones.
  const twin = (id: string) => (LINE_IDS as string[]).includes(`${id}.munsell`) && textIn(narrative, `${id}.munsell` as LineId, lang) !== '';
  const needed = (id: LineId) => pebbles === 'both' || (pebbles === 'okabe-ito' ? !id.endsWith('.munsell') : !twin(id));
  return LINE_IDS.filter(needed).flatMap(id => takesOf(narrative, id, lang, pebbles).map(t => ({ ...t, id })));
}

interface DirHandle {
  getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<DirHandle>;
  getFileHandle(name: string, o?: { create?: boolean }): Promise<{ getFile(): Promise<File>; createWritable(): Promise<{ write(d: Blob | string): Promise<void>; close(): Promise<void> }> }>;
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

let lang: Lang = 'en';
let narrative: Narrative = 'vanilla';
let reader = 'main';
/** Whose colours the colour sentences are read with. */
let pebbles: PaletteName | 'both' = 'okabe-ito';
const key = () => `${narrative}/${lang}/${reader}`;
/** Where a sentence's take lives: an unchanged enriched sentence is the vanilla take. */
const keyOf = (it: Item) => (same(it) ? `vanilla/${lang}/${reader}` : key());
let at = 0;
let dir: DirHandle | null = null;
let manifest: Manifest = {};
/** Recordings of this visit, for playback even without a folder. */
const takes = new Map<string, Blob>();

let recorder: MediaRecorder | null = null;
let stream: MediaStream | null = null;
let meterFrame = 0;

async function loadManifest() {
  try {
    if (dir) {
      const f = await (await dir.getFileHandle('manifest.json')).getFile();
      manifest = JSON.parse(await f.text());
    } else {
      const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
      if (r.ok) manifest = await r.json();
    }
  } catch { /* first recording makes it */ }
}

/** In the enriched narrative an unchanged sentence is the vanilla take. */
const same = (it: Item) => narrative === 'enriched' && it.id === it.key && textIn('enriched', it.id, lang) === vanillaText(it.id, lang);

function done(it: Item): boolean {
  const k = keyOf(it);
  return Boolean(manifest[k]?.[it.key]) || takes.has(`${k}/${it.key}`);
}

function render() {
  const all = items();
  at = Math.min(at, all.length - 1);
  const it = all[at];
  const when = whenSaid(it.id);
  const part = it.colour ? ` · said with ${it.colour}` : '';
  $('#st-when').textContent = `${at + 1} of ${all.length} · ${it.key} · ${when}${part}${same(it) ? ' · unchanged in the enriched narrative: the vanilla take is used' : ''}`;
  $('#st-text').textContent = it.text;
  $('#st-other').textContent = lang === 'en' ? vanillaText(it.id, 'ru') : textIn(narrative, it.id, 'en');
  $('#st-count').textContent = `${all.filter(done).length} of ${all.length} recorded in ${LANGS.find(l => l.code === lang)!.name}, ${narrative}, by “${reader}”.`;
  $('#st-rows').replaceChildren(...all.map((x, k) => {
    const tr = document.createElement('tr');
    if (k === at) tr.className = 'here';
    tr.onclick = () => { if (recorder) return; at = k; render(); };
    for (const v of [x.key, x.text, done(x) ? '✓' : '']) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    return tr;
  }));
  $('#st-rows tr.here')?.scrollIntoView({ block: 'nearest' });
}

/** The file ending the browser really recorded in: Safari makes mp4, not webm. */
const ending = (b: Blob) => (/mp4|aac/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : 'webm');

async function save(it: Item, blob: Blob) {
  const id = it.key, k = keyOf(it);
  const name = `${id}.${ending(blob)}`;
  takes.set(`${k}/${id}`, blob);
  if (dir) {
    let sub = dir;
    for (const part of k.split('/')) sub = await sub.getDirectoryHandle(part, { create: true });
    const w = await (await sub.getFileHandle(name, { create: true })).createWritable();
    await w.write(blob);
    await w.close();
    (manifest[k] ??= {})[id] = `${k}/${name}`;
    const m = await (await dir.getFileHandle('manifest.json', { create: true })).createWritable();
    await m.write(JSON.stringify(manifest, null, 1) + '\n');
    await m.close();
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${k.split('/').join('-')}-${name}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}

async function toggleRecord() {
  const btn = $('#st-rec');
  if (recorder) { recorder.stop(); return; }
  try {
    stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    $('#st-folder-state').textContent = 'The microphone is not available. Allow it in the browser, and open the studio from npm run dev (localhost).';
    return;
  }
  const it = items()[at];
  const chunks: Blob[] = [];
  recorder = new MediaRecorder(stream, MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? { mimeType: 'audio/webm;codecs=opus' } : undefined);
  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.onstop = async () => {
    recorder = null;
    btn.textContent = '● Record';
    btn.classList.remove('on');
    cancelAnimationFrame(meterFrame);
    await save(it, new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' }));
    render();
    play();
  };
  recorder.start();
  btn.textContent = '■ Stop';
  btn.classList.add('on');
  meter(stream);
}

function meter(s: MediaStream) {
  const ctx = new AudioContext();
  const an = ctx.createAnalyser();
  ctx.createMediaStreamSource(s).connect(an);
  const data = new Uint8Array(an.fftSize);
  const bar = $('#st-meter i');
  const tick = () => {
    an.getByteTimeDomainData(data);
    let peak = 0;
    for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
    bar.style.width = `${Math.min(100, (peak / 128) * 140)}%`;
    if (recorder) meterFrame = requestAnimationFrame(tick); else { bar.style.width = '0'; void ctx.close(); }
  };
  tick();
}

function play() {
  const it = items()[at];
  const k = keyOf(it);
  const take = takes.get(`${k}/${it.key}`);
  const file = manifest[k]?.[it.key];
  const src = take ? URL.createObjectURL(take) : file ? `audio/${file}` : '';
  if (!src) return;
  const a = new Audio(src);
  if (take) a.onended = () => URL.revokeObjectURL(src);
  void a.play();
}

function go(d: number) {
  if (recorder) return;
  at = Math.max(0, Math.min(items().length - 1, at + d));
  render();
}

($('#st-lang') as HTMLSelectElement).replaceChildren(...LANGS.map(l => new Option(l.name, l.code)));
$('#st-lang').onchange = e => { lang = (e.target as HTMLSelectElement).value as Lang; render(); };
$('#st-narrative').onchange = e => { narrative = (e.target as HTMLSelectElement).value as Narrative; render(); };
$('#st-pebbles').onchange = e => { pebbles = (e.target as HTMLSelectElement).value as PaletteName | 'both'; at = 0; render(); };
$('#st-reader').onchange = e => {
  const v = (e.target as HTMLInputElement).value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  reader = v || 'main';
  (e.target as HTMLInputElement).value = reader;
  render();
};
$('#st-rec').onclick = () => { void toggleRecord(); };
$('#st-play').onclick = play;
$('#st-next').onclick = () => go(1);
$('#st-prev').onclick = () => go(-1);
$('#st-folder').onclick = async () => {
  const pick = (window as unknown as { showDirectoryPicker?: (o?: object) => Promise<DirHandle> }).showDirectoryPicker;
  if (!pick) {
    $('#st-folder-state').textContent = 'This browser cannot write into a folder (Chrome and Edge can). Recordings will be downloaded; move them into public/audio/<narrative>/<language>/<narrator>/ and run npm run audio-manifest.';
    return;
  }
  try {
    dir = await pick({ id: 'pebble-audio', mode: 'readwrite' });
    await loadManifest();
    $('#st-folder-state').textContent = 'Recordings go straight into the chosen folder.';
    render();
  } catch { /* cancelled */ }
};
document.addEventListener('keydown', e => {
  if (['SELECT', 'INPUT'].includes((e.target as HTMLElement).tagName)) return;
  if (e.key === 'r' || e.key === 'R') { e.preventDefault(); void toggleRecord(); }
  if (e.key === 'p' || e.key === 'P') { e.preventDefault(); play(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
});

void loadManifest().then(render);
