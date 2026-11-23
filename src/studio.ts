/**
 * studio.ts
 *
 * Records every sentence of words.ts into public/audio/<lang>/<id>.webm and
 * keeps public/audio/manifest.json up to date, so the game plays the real
 * voice. Run it with `npm run dev` and open /studio.html (the microphone
 * works on localhost).
 *
 * In Chrome or Edge the studio writes straight into the chosen folder.
 * Elsewhere each recording is downloaded; put the files into
 * public/audio/<lang>/ and run `npm run audio-manifest`.
 *
 * A recording later cleaned up or re-voiced elsewhere (an accent smoothed
 * by an AI voice tool, say) only has to keep its file name; any of webm,
 * ogg, mp3, m4a or wav will do after `npm run audio-manifest`.
 */
import './studio.css';
import { type Lang, type LineId, LINES, LINE_IDS } from './words';

type Manifest = Record<Lang, Partial<Record<LineId, string>>>;

interface DirHandle {
  getDirectoryHandle(name: string, o?: { create?: boolean }): Promise<DirHandle>;
  getFileHandle(name: string, o?: { create?: boolean }): Promise<{ getFile(): Promise<File>; createWritable(): Promise<{ write(d: Blob | string): Promise<void>; close(): Promise<void> }> }>;
}

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

let lang: Lang = 'en';
let at = 0;
let dir: DirHandle | null = null;
let manifest: Manifest = { en: {}, ru: {} };
/** Recordings of this visit, for playback even without a folder. */
const takes = new Map<string, Blob>();

let recorder: MediaRecorder | null = null;
let stream: MediaStream | null = null;
let meterFrame = 0;

async function loadManifest() {
  try {
    if (dir) {
      const f = await (await dir.getFileHandle('manifest.json')).getFile();
      manifest = { en: {}, ru: {}, ...JSON.parse(await f.text()) };
    } else {
      const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
      if (r.ok) manifest = { en: {}, ru: {}, ...(await r.json()) };
    }
  } catch { /* first recording makes it */ }
}

function done(id: LineId): boolean {
  return Boolean(manifest[lang][id]) || takes.has(`${lang}/${id}`);
}

function render() {
  const id = LINE_IDS[at];
  const line = LINES[id];
  $('#st-when').textContent = `${at + 1} of ${LINE_IDS.length} · ${id} · ${line.when}`;
  $('#st-text').textContent = line[lang];
  $('#st-other').textContent = lang === 'en' ? line.ru : line.en;
  $('#st-count').textContent = `${LINE_IDS.filter(done).length} of ${LINE_IDS.length} recorded in ${lang === 'en' ? 'English' : 'Russian'}.`;
  $('#st-rows').replaceChildren(...LINE_IDS.map((x, k) => {
    const tr = document.createElement('tr');
    if (k === at) tr.className = 'here';
    tr.onclick = () => { at = k; render(); };
    for (const v of [x, LINES[x][lang], done(x) ? '✓' : '']) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    return tr;
  }));
  $('#st-rows tr.here')?.scrollIntoView({ block: 'nearest' });
}

async function save(id: LineId, blob: Blob) {
  const name = `${id}.webm`;
  takes.set(`${lang}/${id}`, blob);
  if (dir) {
    const sub = await dir.getDirectoryHandle(lang, { create: true });
    const w = await (await sub.getFileHandle(name, { create: true })).createWritable();
    await w.write(blob);
    await w.close();
    manifest[lang][id] = `${lang}/${name}`;
    const m = await (await dir.getFileHandle('manifest.json', { create: true })).createWritable();
    await m.write(JSON.stringify(manifest, null, 1) + '\n');
    await m.close();
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${lang}-${name}`;
    a.click();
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
  const id = LINE_IDS[at];
  const chunks: Blob[] = [];
  recorder = new MediaRecorder(stream, MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? { mimeType: 'audio/webm;codecs=opus' } : undefined);
  recorder.ondataavailable = e => chunks.push(e.data);
  recorder.onstop = async () => {
    recorder = null;
    btn.textContent = '● Record';
    btn.classList.remove('on');
    cancelAnimationFrame(meterFrame);
    await save(id, new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' }));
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
  const id = LINE_IDS[at];
  const take = takes.get(`${lang}/${id}`);
  const src = take ? URL.createObjectURL(take) : manifest[lang][id] ? `audio/${manifest[lang][id]}` : '';
  if (src) void new Audio(src).play();
}

function go(d: number) {
  if (recorder) return;
  at = Math.max(0, Math.min(LINE_IDS.length - 1, at + d));
  render();
}

$('#st-lang').onchange = e => { lang = (e.target as HTMLSelectElement).value as Lang; render(); };
$('#st-rec').onclick = () => { void toggleRecord(); };
$('#st-play').onclick = play;
$('#st-next').onclick = () => go(1);
$('#st-prev').onclick = () => go(-1);
$('#st-folder').onclick = async () => {
  const pick = (window as unknown as { showDirectoryPicker?: (o?: object) => Promise<DirHandle> }).showDirectoryPicker;
  if (!pick) {
    $('#st-folder-state').textContent = 'This browser cannot write into a folder (Chrome and Edge can). Recordings will be downloaded; move them into public/audio/<language>/ and run npm run audio-manifest.';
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
  if ((e.target as HTMLElement).tagName === 'SELECT') return;
  if (e.key === 'r' || e.key === 'R') { e.preventDefault(); void toggleRecord(); }
  if (e.key === 'p' || e.key === 'P') { e.preventDefault(); play(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
});

void loadManifest().then(render);
