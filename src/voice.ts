/**
 * voice.ts
 *
 * The child hears recorded sentences when they exist, the browser's own
 * voice when they do not, and silence (the text stays on screen) when
 * neither works. Recordings live in public/audio/<lang>/<id>.<ext> and are
 * listed in public/audio/manifest.json, which the studio (studio.html) and
 * `npm run audio-manifest` keep up to date.
 *
 * Browser voices are unreliable: Chrome on Linux has none unless
 * speech-dispatcher is installed, and some embedded pages refuse speech.
 */
import { type Lang, type LineId, text } from './words';

export type Manifest = Record<Lang, Partial<Record<LineId, string>>>;

/** A sentence from the catalogue, or a clip such as a child's own name. */
export type Said = LineId | { clip: string };

let enabled = true;
let manifest: Manifest = { en: {}, ru: {} };
let playing: HTMLAudioElement | null = null;
let queue: { items: Said[]; lang: Lang; done: () => void } | null = null;

export function setVoice(on: boolean) {
  enabled = on;
  if (!on) stop();
}

export async function loadManifest(): Promise<void> {
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = { en: {}, ru: {}, ...(await r.json()) };
  } catch { /* no recordings: browser voice */ }
}

export function recordedCount(lang: Lang): number {
  return Object.keys(manifest[lang] ?? {}).length;
}

export function browserVoices(lang: Lang): number {
  try { return speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang)).length; } catch { return 0; }
}

function stop() {
  const q = queue;
  queue = null;
  if (playing) { playing.pause(); playing = null; }
  try { speechSynthesis.cancel(); } catch { /* none */ }
  q?.done();
}

/**
 * Say the sentences one after another. The promise settles when they are
 * all said, or when something else is said instead.
 */
export function speak(items: Said[], lang: Lang): Promise<void> {
  stop();
  if (!enabled || !items.length) return Promise.resolve();
  return new Promise(done => {
    queue = { items: items.slice(), lang, done };
    next();
  });
}

function next(): void {
  const q = queue;
  if (!q) return;
  if (!q.items.length) { queue = null; q.done(); return; }
  const item = q.items.shift()!;
  const file = typeof item === 'string' ? manifest[q.lang]?.[item] : undefined;
  const url = typeof item === 'string' ? (file ? `audio/${file}` : null) : item.clip;
  if (url) {
    const a = new Audio(url);
    playing = a;
    let fellBack = false;
    const fallBack = () => {
      if (fellBack || queue !== q) return;
      fellBack = true;
      if (typeof item === 'string') synth(item, q); else next();
    };
    a.onended = () => { if (queue === q) setTimeout(next, 350); };
    a.onerror = fallBack;
    a.play().catch(fallBack);
    return;
  }
  synth(item as LineId, q);
}

function synth(id: LineId, q: NonNullable<typeof queue>): void {
  // Some browsers never end an utterance they cannot say (no voices):
  // move on after a generous reading time all the same.
  let moved = false;
  const go = (after: number) => { if (!moved && queue === q) { moved = true; setTimeout(next, after); } };
  setTimeout(() => go(0), 2500 + text(id, q.lang).length * 110);
  try {
    const s = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text(id, q.lang));
    u.lang = q.lang === 'en' ? 'en-GB' : 'ru-RU';
    const v = s.getVoices().find(x => x.lang.toLowerCase().startsWith(q.lang));
    if (v) u.voice = v;
    u.rate = 0.82;
    u.onend = () => go(250);
    u.onerror = () => go(0);
    // Chrome drops an utterance spoken in the same tick as cancel().
    setTimeout(() => s.speak(u), 60);
  } catch { go(0); }
}

let ctx: AudioContext | null = null;

/** A stone-on-stone click; lower and duller for a pebble that rolls back. */
export function clack(ok: boolean): void {
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(ok ? 1250 : 320, t);
    o.frequency.exponentialRampToValueAtTime(ok ? 700 : 180, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(ok ? 0.35 : 0.25, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.12 : 0.25));
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.3);
  } catch { /* no audio here */ }
}
