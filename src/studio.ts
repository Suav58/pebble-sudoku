/**
 * studio.ts
 *
 * Records every sentence the child hears, one take at a time. It is
 * published with the game, so a parent, a teacher or a volunteer needs
 * nothing but a browser and a microphone. Each reader gives a short name
 * of their own, so several narrators can read the same language. Recording
 * the enriched narrative, only the sentences it rewrites need a new take:
 * the others are the vanilla ones.
 *
 * The takes are kept on this device (ownVoices.ts), and nothing is sent
 * anywhere. Once a narration is complete (every sentence of a narrative in
 * a language), the game in this browser can use it, and the reader chooses:
 * - private: it stays here;
 * - public: the narration packed into a .zip, with the reader's agreement
 *   to the licence, which the reader sends by their own hand. Unpacked into
 *   public/audio/, `npm run audio-manifest` lists it;
 * and whether it is the game's default voice on this device. The reader
 * can delete the narration, or all their recordings, at any time.
 * In Chrome or Edge a developer can also write straight into a folder
 * (public/audio of the repository), which keeps manifest.json up to date.
 *
 * A recording later cleaned up or re-voiced elsewhere (an accent smoothed
 * by an AI voice tool, say) only has to keep its file name; any of webm,
 * ogg, mp3, m4a or wav will do after `npm run audio-manifest`.
 */
import './fonts.css';
import './studio.css';
import { type Lang, type LineId, type Narrative, type Take, LANGS, NARRATIVE, narrationTakes, textIn, vanillaText, whenSaid } from './words';
import { type PaletteName } from './palette';
import { dropTake, ending, forgetNarrator, getTake, keepTake, ownKeys, zip } from './ownVoices';

type Manifest = Record<string, Record<string, string>>;

/** One thing to read aloud: a sentence, or a sentence with one of the colours in it. */
interface Item extends Take { id: LineId }

/**
 * Everything to record in this language and narrative, in order. A
 * sentence that names a colour is read whole, once for every colour of the
 * chosen pebbles: a reader never has to stitch a sentence together.
 */
const items = (): Item[] => narrationTakes(narrative, lang, pebbles);

interface DirHandle {
  getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<DirHandle>;
  getFileHandle(name: string, o?: { create?: boolean }): Promise<{ getFile(): Promise<File>; createWritable(): Promise<{ write(d: Blob | string): Promise<void>; close(): Promise<void> }> }>;
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

const asked = new URLSearchParams(location.search);
let lang: Lang = LANGS.some(l => l.code === asked.get('lang')) ? asked.get('lang') as Lang : 'en';
let narrative: Narrative = asked.get('narrative') === 'vanilla' || asked.get('narrative') === 'enriched' ? asked.get('narrative') as Narrative : NARRATIVE;
/** The reader's name for themselves, remembered in this browser for the next visit. */
let reader = '';
try { reader = localStorage.getItem('pebble-sudoku-studio-reader') ?? ''; } catch { /* private */ }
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
/** Takes kept on this device, by key "<narrative>/<lang>/<narrator>/<sentence>". */
let own = new Set<string>();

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
  return Boolean(manifest[k]?.[it.key]) || takes.has(`${k}/${it.key}`) || own.has(`${k}/${it.key}`);
}

/** The game's own storage: the studio sets the default narrator there. */
const GAME = 'pebble-sudoku-v1';

function gameNarrator(): string {
  try { return JSON.parse(localStorage.getItem(GAME) ?? '{}').settings?.narrator ?? ''; } catch { return ''; }
}

function setGameNarrator(name: string) {
  try {
    const v = JSON.parse(localStorage.getItem(GAME) ?? '{}');
    v.settings = { ...v.settings, narrator: name };
    localStorage.setItem(GAME, JSON.stringify(v));
  } catch { /* private window */ }
}

/** Every take of this narration, where it is kept. */
const narrationKeys = () => items().map(it => `${keyOf(it)}/${it.key}`);

function render() {
  const all = items();
  at = Math.min(at, all.length - 1);
  const it = all[at];
  const when = whenSaid(it.id);
  const part = it.colour ? ` · said with ${it.colour}` : '';
  $('#st-when').textContent = `${at + 1} of ${all.length} · ${it.key} · ${when}${part}${same(it) ? ' · unchanged in the enriched narrative: the vanilla take is used' : ''}`;
  $('#st-text').textContent = it.text;
  $('#st-other').textContent = lang === 'en' ? vanillaText(it.id, 'ru') : textIn(narrative, it.id, 'en');
  const language = LANGS.find(l => l.code === lang)!.name;
  const recorded = all.filter(done).length;
  const complete = Boolean(reader) && recorded === all.length;
  $('#st-count').textContent = !reader ? 'Give yourself a narrator name first.'
    : complete ? `All ${all.length} recorded in ${language}, ${narrative}, by “${reader}”.`
    : `${recorded} of ${all.length} recorded in ${language}, ${narrative}, by “${reader}”. The game uses this narration once all ${all.length} are recorded.`;
  $('#st-finished').hidden = !complete || Boolean(dir);
  const set = pebbles === 'both' ? 'both pebble sets' : pebbles === 'munsell' ? 'the Munsell pebbles' : 'the Okabe & Ito pebbles';
  $('#st-finished-what').textContent = `Every sentence of the ${narrative} narration in ${language} is recorded by “${reader}”, with ${set}. The game on this device can use it now: choose “${reader}” under Language and narrator in the supervisory controls, or make it the default below.`;
  const pub = ($('input[name="st-public"]:checked') as HTMLInputElement | null)?.value === 'public';
  $('#st-share').hidden = !complete || !pub || Boolean(dir);
  ($('#st-default') as HTMLInputElement).checked = Boolean(reader) && gameNarrator() === reader;
  const mine = [...own].filter(k => k.split('/')[2] === reader).length;
  $('#st-own').textContent = reader ? `${mine} take${mine === 1 ? '' : 's'} by “${reader}” kept on this device.` : '';
  ($('#st-zip') as HTMLButtonElement).disabled = !mine || !($('#st-agree') as HTMLInputElement).checked;
  ($('#st-forget') as HTMLButtonElement).disabled = !mine;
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
    try {
      await keepTake(`${k}/${id}`, blob);
      own.add(`${k}/${id}`);
    } catch {
      $('#st-folder-state').textContent = 'This browser would not keep the recording (a private window, or no room left). It can be played now, but not later.';
    }
  }
}

async function toggleRecord() {
  const btn = $('#st-rec');
  if (recorder) { recorder.stop(); return; }
  if (!reader) { $('#st-reader').focus(); render(); return; }
  try {
    stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    $('#st-folder-state').textContent = 'The microphone is not available. Allow it for this page in the browser\'s address bar, then try again.';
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

async function play() {
  const it = items()[at];
  const k = keyOf(it);
  const take = takes.get(`${k}/${it.key}`) ?? (own.has(`${k}/${it.key}`) ? await getTake(`${k}/${it.key}`) : undefined);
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
($('#st-lang') as HTMLSelectElement).value = lang;
($('#st-narrative') as HTMLSelectElement).value = narrative;
($('#st-reader') as HTMLInputElement).value = reader;
$('#st-reader').onchange = e => {
  // A name that is also a folder name and a part of a web address: letters, digits and dashes.
  reader = (e.target as HTMLInputElement).value.trim().toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-|-$/g, '');
  (e.target as HTMLInputElement).value = reader;
  try { localStorage.setItem('pebble-sudoku-studio-reader', reader); } catch { /* private */ }
  render();
};
$('#st-agree').onchange = render;
$('#st-zip').onclick = async () => {
  const mine: [string, Blob][] = [];
  for (const k of narrationKeys()) { const b = takes.get(k) ?? await getTake(k); if (b) mine.push([k, b]); }
  if (!mine.length) return;
  const day = new Date().toISOString().slice(0, 10);
  const agreement = [
    'Pebble Sudoku: recordings',
    '',
    `Narrator: ${reader}`,
    `Date: ${day}`,
    '',
    'I recorded these sentences myself, and I agree that they are published under',
    `the Creative Commons Attribution-ShareAlike 4.0 International licence (CC BY-SA 4.0),`,
    `credited to "${reader}".`,
    '',
    'https://creativecommons.org/licenses/by-sa/4.0/',
    '',
    'For the project: unpack into public/audio/ and run npm run audio-manifest.',
    '',
  ].join('\n');
  const file = await zip([['AGREEMENT.txt', agreement], ...mine.map(([k, b]) => [`${k}.${ending(b)}`, b] as [string, Blob])]);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = `pebble-sudoku-voice-${narrative}-${lang}-${reader}-${day}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#st-forget').onclick = async () => {
  if (!confirm(`Delete every recording by “${reader}” from this device? This cannot be undone.`)) return;
  await forgetNarrator(reader);
  if (gameNarrator() === reader) setGameNarrator('');
  own = new Set(await ownKeys());
  for (const k of [...takes.keys()]) if (k.split('/')[2] === reader) takes.delete(k);
  render();
};
for (const r of document.querySelectorAll('input[name="st-public"]')) (r as HTMLInputElement).onchange = render;
$('#st-default').onchange = e => { setGameNarrator((e.target as HTMLInputElement).checked ? reader : ''); render(); };
$('#st-delete').onclick = async () => {
  const shared = narrative === 'enriched' ? ' The sentences it shares with the vanilla narration go with it.' : '';
  if (!confirm(`Delete the ${narrative} narration in ${LANGS.find(l => l.code === lang)!.name} by “${reader}” from this device?${shared} This cannot be undone.`)) return;
  for (const k of narrationKeys()) { await dropTake(k).catch(() => undefined); takes.delete(k); }
  if (gameNarrator() === reader) setGameNarrator('');
  own = new Set(await ownKeys());
  render();
};
$('#st-rec').onclick = () => { void toggleRecord(); };
$('#st-play').onclick = () => { void play(); };
$('#st-next').onclick = () => go(1);
$('#st-prev').onclick = () => go(-1);
$('#st-folder').onclick = async () => {
  const pick = (window as unknown as { showDirectoryPicker?: (o?: object) => Promise<DirHandle> }).showDirectoryPicker;
  if (!pick) {
    $('#st-folder-state').textContent = 'This browser cannot write into a folder (Chrome and Edge can). The recordings are kept on this device instead.';
    return;
  }
  try {
    dir = await pick({ id: 'pebble-audio', mode: 'readwrite' });
    await loadManifest();
    $('#st-folder-state').textContent = 'Recordings go straight into the chosen folder, not to this device.';
    render();
  } catch { /* cancelled */ }
};
document.addEventListener('keydown', e => {
  if (['SELECT', 'INPUT'].includes((e.target as HTMLElement).tagName)) return;
  if (e.key === 'r' || e.key === 'R') { e.preventDefault(); void toggleRecord(); }
  if (e.key === 'p' || e.key === 'P') { e.preventDefault(); void play(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
});

void Promise.all([loadManifest(), ownKeys().then(k => { own = new Set(k); })]).then(render);
