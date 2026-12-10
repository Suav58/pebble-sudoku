/**
 * voice.ts
 *
 * The child hears recorded sentences when they exist, the browser's own
 * voice when they do not, and silence (the text stays on screen) when
 * neither works. Recordings live in
 * public/audio/<narrative>/<lang>/<narrator>/<id>.<ext> (the older
 * public/audio/<lang>/<id>.<ext> counts as the vanilla narrator "main") and
 * are listed in public/audio/manifest.json, which the studio (studio.html)
 * and `npm run audio-manifest` keep up to date. Several narrators can read
 * the same language; a grown-up picks one. The enriched narrative uses the
 * vanilla recording of any sentence it leaves unchanged.
 *
 * Browser voices are unreliable: Chrome on Linux has none unless
 * speech-dispatcher is installed, and some embedded pages refuse speech.
 */
import { type Lang, type LineId, LANGS, LINE_IDS, NARRATIVE, filled, piecesOf, text, vanillaText } from './words';

/** "<narrative>/<lang>/<narrator>" → sentence → file under audio/. */
export type Manifest = Record<string, Record<string, string>>;

/** A sentence from the catalogue, one with a colour in its slot, or a clip such as a child's own name. */
export type Said = LineId | { line: LineId; colour: string | null } | { clip: string };

let enabled = true;
let manifest: Manifest = {};
/** The chosen narrator; '' is whoever recorded most, 'browser' the browser's voice. */
let narrator = '';
let playing: HTMLAudioElement | null = null;
let queue: { items: Said[]; lang: Lang; done: () => void } | null = null;

/** The browser voice chosen for each language, by name; none: the first that fits. */
let synthChoice: Partial<Record<Lang, string>> = {};

export function setSynthVoices(choice: Partial<Record<Lang, string>>) {
  synthChoice = choice;
}

/** The names of the browser's voices for a language (system voices such as Piper among them). */
export function synthVoiceNames(lang: Lang): string[] {
  try { return speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang)).map(v => v.name); } catch { return []; }
}

export function setVoice(on: boolean) {
  enabled = on;
  if (!on) stop();
}

export async function loadManifest(): Promise<void> {
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = normalise(await r.json());
  } catch { /* no recordings: browser voice */ }
}

/** The first manifests had one voice per language: {en: {...}, ru: {...}}. */
function normalise(m: Manifest): Manifest {
  const out: Manifest = {};
  for (const [k, v] of Object.entries(m)) out[k.includes('/') ? k : `vanilla/${k}/main`] = v;
  return out;
}

export function setNarrator(name: string) { narrator = name; }

/** The narrators who recorded anything in this language. */
export function narrators(lang: Lang): string[] {
  const names = Object.keys(manifest).filter(k => k.split('/')[1] === lang && Object.keys(manifest[k]).length).map(k => k.split('/')[2]);
  return [...new Set(names)];
}

function who(lang: Lang): string {
  if (narrator === 'browser') return '';
  const all = narrators(lang);
  if (all.includes(narrator)) return narrator;
  return all.sort((a, b) => LINE_IDS.filter(id => fileFor(id, lang, b)).length - LINE_IDS.filter(id => fileFor(id, lang, a)).length)[0] ?? '';
}

/** A recorded sentence, part of one (id~1) or colour phrase (colour.<name>). */
function fileFor(id: string, lang: Lang, name: string): string | undefined {
  const own = manifest[`${NARRATIVE}/${lang}/${name}`]?.[id];
  if (own || NARRATIVE === 'vanilla' || !(LINE_IDS as string[]).includes(id)) return own;
  return text(id as LineId, lang) === vanillaText(id as LineId, lang) ? manifest[`vanilla/${lang}/${name}`]?.[id] : undefined;
}

/** How many sentences the chosen narrator has recorded for this narrative. */
export function recordedCount(lang: Lang): number {
  const name = who(lang);
  return name ? LINE_IDS.filter(id => fileFor(id, lang, name)).length : 0;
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
  const name = who(q.lang);
  if (typeof item === 'object' && 'line' in item) {
    // Recorded in pieces around the colour: play them close together; else the voice says it whole.
    const files = name ? piecesOf(item.line, item.colour, q.lang)?.map(k => fileFor(k, q.lang, name)) : undefined;
    if (files?.length && files.every(Boolean)) { pieces(files.map(f => `audio/${f}`), q, filled(text(item.line, q.lang), item.colour, q.lang)); return; }
    synth(filled(text(item.line, q.lang), item.colour, q.lang), q);
    return;
  }
  const file = typeof item === 'string' && name ? fileFor(item, q.lang, name) : undefined;
  const url = typeof item === 'string' ? (file ? `audio/${file}` : null) : item.clip;
  if (url) {
    const a = new Audio(url);
    playing = a;
    let fellBack = false;
    const fallBack = () => {
      if (fellBack || queue !== q) return;
      fellBack = true;
      if (typeof item === 'string') synth(text(item, q.lang), q); else next();
    };
    a.onended = () => { if (queue === q) setTimeout(next, 350); };
    a.onerror = fallBack;
    a.play().catch(fallBack);
    return;
  }
  synth(text(item as LineId, q.lang), q);
}

/** The recorded pieces of one sentence, one after another with hardly a gap. */
function pieces(urls: string[], q: NonNullable<typeof queue>, whole: string): void {
  const [url, ...rest] = urls;
  const a = new Audio(url);
  playing = a;
  let fellBack = false;
  const fallBack = () => { if (!fellBack && queue === q) { fellBack = true; synth(whole, q); } };
  a.onended = () => { if (queue !== q) return; if (rest.length) pieces(rest, q, whole); else setTimeout(next, 350); };
  a.onerror = fallBack;
  a.play().catch(fallBack);
}

function synth(said: string, q: NonNullable<typeof queue>): void {
  // Some browsers never end an utterance they cannot say (no voices): move
  // on after a generous reading time all the same. Once the voice has
  // started, wait for its end instead: a slow voice (Piper loads its model
  // for every sentence) must not be cut off by the next sentence.
  let moved = false, started = false;
  const go = (after: number) => { if (!moved && queue === q) { moved = true; setTimeout(next, after); } };
  const reading = 2500 + said.length * 110;
  setTimeout(() => { if (!started) go(0); }, reading);
  setTimeout(() => go(0), 4 * reading + 15000);
  try {
    const s = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(said);
    u.lang = LANGS.find(l => l.code === q.lang)!.speech;
    const fits = s.getVoices().filter(x => x.lang.toLowerCase().startsWith(q.lang));
    const v = fits.find(x => x.name === synthChoice[q.lang]) ?? fits[0];
    if (v) u.voice = v;
    u.rate = 0.82;
    u.onstart = () => { started = true; };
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
