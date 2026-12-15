/**
 * children.ts
 *
 * What the game remembers about a child, when the child says yes: their
 * name in their own voice (never turned into text), a picture or a pebble
 * of their own, and how far along the path they are. All of it stays in
 * this browser (localStorage for the small things, IndexedDB for the
 * recording); nothing is ever sent anywhere.
 *
 * A child who says no plays as a guest, and nothing of the guest is kept
 * (see main.ts): the garden is forgotten after 15 minutes without a touch.
 *
 * The two narratives are two arms of one comparison: how a young child
 * learns to see and complete patterns, with fuller or with fewer words.
 * So each keeps its own progress for a child (the path, the jar, the
 * record and the score); the child (name, picture, consent) is the same in
 * both, and so is the clock of the limits, which belongs to the child's
 * day, not to a narrative.
 */
import { NARRATIVE } from './words';

/**
 * Whether a record is kept, and whether the child sees a score: consent
 * first (a supervisor attests that the child agreed, aloud), then the
 * supervisor's choice.
 */
export interface RecordPrefs {
  consent: boolean;
  /** When the consent was given (ms since 1970). */
  consentAt?: number;
  keep: boolean;
  show: 'hidden' | 'always' | 'tap';
}

export const NO_RECORD: RecordPrefs = { consent: false, keep: false, show: 'hidden' };

export interface Child {
  id: string;
  created: number;
  /** A small JPEG data URL, when the child wanted a picture. */
  photo?: string;
  /** Their own pebble (a colour index), when there is no picture. */
  pebble?: number;
  hasName: boolean;
  record?: RecordPrefs;
}

const LIST = 'pebble-sudoku-children';
/** This narrative's progress of a child (the slim one kept the first key). */
const progressKey = (id: string) => `pebble-sudoku-child-${id}${NARRATIVE === 'enriched' ? '-rich' : ''}`;
const otherKeys = (id: string) => [`pebble-sudoku-child-${id}`, `pebble-sudoku-child-${id}-rich`];
/** The clock of the limits, shared by both narratives. */
const clockKey = (id: string) => `pebble-sudoku-child-${id}-clock`;
const CLOCK = ['today', 'sitting', 'dailyWaived'] as const;

export function loadChildren(): Child[] {
  try { return JSON.parse(localStorage.getItem(LIST) ?? '[]'); } catch { return []; }
}

export function saveChildren(list: Child[]) {
  try { localStorage.setItem(LIST, JSON.stringify(list)); } catch { /* full or private */ }
}

/** Replace one child's entry (a new picture, sign or record choice). */
export function updateChild(c: Child) {
  saveChildren(loadChildren().map(x => (x.id === c.id ? c : x)));
}

export function loadChildProgress<T>(id: string): T | null {
  try {
    const raw = localStorage.getItem(progressKey(id));
    const clock = JSON.parse(localStorage.getItem(clockKey(id)) ?? 'null');
    if (!raw) return clock;
    return { ...JSON.parse(raw), ...(clock ?? {}) };
  } catch { return null; }
}

export function saveChildProgress(id: string, progress: object) {
  try {
    localStorage.setItem(progressKey(id), JSON.stringify(progress));
    const p = progress as Record<string, unknown>;
    localStorage.setItem(clockKey(id), JSON.stringify(Object.fromEntries(CLOCK.map(k => [k, p[k]]))));
  } catch { /* full or private */ }
}

/** The record goes from both narratives: consent is the child's, not a narrative's. */
export function eraseRecords(id: string) {
  for (const k of otherKeys(id)) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) localStorage.setItem(k, JSON.stringify({ ...JSON.parse(raw), history: [] }));
    } catch { /* private */ }
  }
}

export async function forgetChild(id: string) {
  saveChildren(loadChildren().filter(c => c.id !== id));
  try { for (const k of [...otherKeys(id), clockKey(id)]) localStorage.removeItem(k); } catch { /* private */ }
  await names('readwrite', s => s.delete(id)).catch(() => undefined);
  // The recording is gone from memory too, not only from the device.
  const url = nameUrls.get(id);
  if (url) URL.revokeObjectURL(url);
  nameUrls.delete(id);
}

// ---------- names, in the child's own voice ----------

function db(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open('pebble-sudoku', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('names');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

async function names<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((ok, fail) => {
    const r = f(d.transaction('names', mode).objectStore('names'));
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}

const nameUrls = new Map<string, string>();

export async function keepName(id: string, clip: Blob) {
  await names('readwrite', s => s.put(clip, id));
  const old = nameUrls.get(id);
  if (old) URL.revokeObjectURL(old);
  nameUrls.set(id, URL.createObjectURL(clip));
}

/** A playable URL of the child's recorded name, if there is one. */
export async function nameUrl(id: string): Promise<string | undefined> {
  if (nameUrls.has(id)) return nameUrls.get(id);
  try {
    const clip = await names<Blob | undefined>('readonly', s => s.get(id));
    if (!clip) return undefined;
    const url = URL.createObjectURL(clip);
    nameUrls.set(id, url);
    return url;
  } catch { return undefined; }
}

// ---------- the microphone and the camera ----------

/**
 * Listen for a name: stop a moment after the child stops speaking, or
 * after a few seconds, or when the glowing pebble is tapped. Null when
 * there is no microphone (or it is refused).
 */
export async function listenForName(stopEarly: Promise<void>, level?: (x: number) => void): Promise<Blob | null> {
  let stream: MediaStream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { return null; }
  // Whatever fails below, the microphone is let go.
  let ctx: AudioContext | null = null;
  try {
  const rec = new MediaRecorder(stream);
  const parts: Blob[] = [];
  rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  const ended = new Promise<void>(r => { rec.onstop = () => r(); });
  ctx = new AudioContext();
  const an = ctx.createAnalyser();
  an.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(an);
  const buf = new Float32Array(an.fftSize);
  const t0 = performance.now();
  let heard = 0, quietSince = 0;
  rec.start();
  await new Promise<void>(done => {
    let over = false;
    const finish = () => { if (!over) { over = true; done(); } };
    void stopEarly.then(finish);
    const tick = () => {
      if (over) return;
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const x of buf) sum += x * x;
      const rms = Math.sqrt(sum / buf.length);
      level?.(Math.min(1, rms * 8));
      const now = performance.now();
      if (rms > 0.04) { heard = heard || now; quietSince = 0; } else if (heard && !quietSince) quietSince = now;
      if ((heard && quietSince && now - quietSince > 900) || now - t0 > 6000) finish();
      else requestAnimationFrame(tick);
    };
    tick();
  });
  rec.stop();
  await ended;
  return parts.length ? new Blob(parts, { type: rec.mimeType || 'audio/webm' }) : null;
  } catch {
    return null;
  } finally {
    stream.getTracks().forEach(t => t.stop());
    void ctx?.close();
  }
}

/** Why the camera last failed to start (the error's name), or '' when it started. */
export let cameraTrouble = '';

/** Start the camera into a video element; null when there is none. */
export async function openCamera(video: HTMLVideoElement): Promise<MediaStream | null> {
  try {
    // Without a secure page (https, or this computer) there is no navigator.mediaDevices at all.
    if (!navigator.mediaDevices) throw new DOMException('', 'SecurityError');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 480, facingMode: 'user' } });
    video.srcObject = stream;
    await video.play();
    cameraTrouble = '';
    return stream;
  } catch (e) { cameraTrouble = (e as Error)?.name || 'Error'; return null; }
}

/** A small square picture from the middle of the video. */
export function snap(video: HTMLVideoElement, px = 160): string {
  if (!video.videoWidth || !video.videoHeight) return '';
  return square(video, video.videoWidth, video.videoHeight, px, true);
}

function square(src: CanvasImageSource, w: number, h: number, px: number, mirror: boolean): string {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const side = Math.min(w, h);
  const g = c.getContext('2d')!;
  // Mirrored, as the child saw it on the screen.
  if (mirror) { g.translate(px, 0); g.scale(-1, 1); }
  g.drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, px, px);
  return c.toDataURL('image/jpeg', 0.82);
}

/**
 * A picture from a file, cut to the same small square: any format the
 * browser can show (JPEG, PNG, WebP, GIF, AVIF, and HEIC on Safari).
 * Only the small square is kept; the file itself is not.
 */
export async function pictureFromFile(f: File, px = 160): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(f);
    const out = square(bmp, bmp.width, bmp.height, px, false);
    bmp.close();
    return out;
  } catch { return null; }
}
