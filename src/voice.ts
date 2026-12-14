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
 * Recordings made in the studio on this device (ownVoices.ts) join them
 * once a narration is whole: every sentence, with the pebbles in use. The
 * game then plays them as any other narrator's; a narration half recorded
 * is never mixed with another voice.
 *
 * Browser voices are unreliable: Chrome on Linux has none unless
 * speech-dispatcher is installed, and some embedded pages refuse speech.
 */
import { type Lang, type LineId, LANGS, LINE_IDS, NARRATIVE, filled, narrationTakes, slotAt, text, vanillaText, withColour } from './words';
import type { PaletteName } from './palette';
import { getTake, ownKeys } from './ownVoices';

/** "<narrative>/<lang>/<narrator>" → sentence → file under audio/. */
export type Manifest = Record<string, Record<string, string>>;

/**
 * A sentence from the catalogue, one with a colour in its slot, or a clip
 * such as a child's own name. `on` runs as the colour is said (as the
 * sentence starts, when it names none): its pebbles swell just then.
 */
export type Said = LineId | { line: LineId; colour: string | null; on?: () => void } | { clip: string };

/** "The row has", "orange,": what a list of colours goes on from, said close to what follows. */
const goesOn = (item: Said) => /^list\.(row|tower|room|on)$/.test(idOf(item));
/** A colour in such a list: "orange,", "and black.", or the only one, "red.". */
const listed = (item: Said) => /^list\.(on|end|one)$/.test(idOf(item));
const idOf = (item: Said) => (typeof item === 'string' ? item : 'line' in item ? item.line : '');

let enabled = true;
let manifest: Manifest = {};
/** The chosen narrator; '' is whoever recorded most, 'browser' the browser's voice. */
let narrator = '';
let playing: HTMLAudioElement | null = null;
let queue: { items: Said[]; lang: Lang; done: () => void } | null = null;
/** The breath after the sentence being said, in ms: short inside a list of colours. */
let breath = 350;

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

/** A file under audio/, or a take kept on this device. */
const LOCAL = 'local:';
/** Playable URLs of the takes kept on this device. */
const ownUrls = new Map<string, string>();
/** The narrators with takes on this device. */
let here = new Set<string>();

export const recordedHere = (name: string) => here.has(name);

/** The pebbles in use: a narration is whole when it has their colour sentences. */
let pebbleSet: PaletteName = 'okabe-ito';
export function setPebbles(p: PaletteName) { pebbleSet = p; }

/** Every sentence of the narrative in this language, recorded by this narrator. */
export const whole = (lang: Lang, name: string) =>
  narrationTakes(NARRATIVE, lang, pebbleSet).every(t => fileFor(t.key, lang, name));

export async function loadManifest(): Promise<void> {
  let m: Manifest = {};
  try {
    const r = await fetch('audio/manifest.json', { cache: 'no-cache' });
    if (r.ok) m = normalise(await r.json());
  } catch { /* no recordings: browser voice */ }
  // Takes kept on this device; one of a published narrator's sentences recorded here is said from here.
  here = new Set();
  for (const k of await ownKeys()) {
    here.add(k.split('/')[2]);
    const at = k.lastIndexOf('/');
    (m[k.slice(0, at)] ??= {})[k.slice(at + 1)] = LOCAL + k;
  }
  manifest = m;
  // A take re-recorded meanwhile is played anew.
  for (const u of ownUrls.values()) URL.revokeObjectURL(u);
  ownUrls.clear();
}

/** The first manifests had one voice per language: {en: {...}, ru: {...}}. */
function normalise(m: Manifest): Manifest {
  const out: Manifest = {};
  for (const [k, v] of Object.entries(m)) out[k.includes('/') ? k : `vanilla/${k}/main`] = v;
  return out;
}

export function setNarrator(name: string) { narrator = name; }

/** The narrators who recorded this language; one recorded on this device, once the narration is whole. */
export function narrators(lang: Lang): string[] {
  const names = Object.keys(manifest).filter(k => k.split('/')[1] === lang && Object.keys(manifest[k]).length).map(k => k.split('/')[2]);
  return [...new Set(names)].filter(n => !here.has(n) || whole(lang, n));
}

function who(lang: Lang): string {
  if (narrator === 'browser') return '';
  const all = narrators(lang);
  if (all.includes(narrator)) return narrator;
  return all.sort((a, b) => LINE_IDS.filter(id => fileFor(id, lang, b)).length - LINE_IDS.filter(id => fileFor(id, lang, a)).length)[0] ?? '';
}

/** A recorded sentence, or one said with a colour (id@colour). */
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
  breath = goesOn(item) && q.items.length && listed(q.items[0]) ? 60 : 350;
  if (typeof item === 'object' && 'line' in item) {
    // A sentence with a colour is recorded whole, once for every colour; else the voice says it.
    const raw = text(item.line, q.lang);
    const whole = filled(raw, item.colour, q.lang);
    const c = item.on ? cue(item.on, slotAt(raw), whole.length) : undefined;
    // (Without a colour, the sentence's own recording: a slot left empty has none.)
    const file = name ? fileFor(item.colour ? withColour(item.line, item.colour) : item.line, q.lang, name) : undefined;
    if (file) { play(file, q, () => synth(whole, q, c), c); return; }
    synth(whole, q, c);
    return;
  }
  const file = typeof item === 'string' && name ? fileFor(item, q.lang, name) : undefined;
  const url = typeof item === 'string' ? (file ?? null) : item.clip;
  if (url) { play(url, q, () => (typeof item === 'string' ? synth(text(item, q.lang), q) : next())); return; }
  synth(text(item as LineId, q.lang), q);
}

/** Something to do as a sentence reaches its colour: at `at` of its `length` characters. Done once. */
interface Cue { at: number; length: number; fire: () => void }

function cue(on: () => void, at: number, length: number): Cue {
  let done = false;
  return { at, length, fire: () => { if (!done) { done = true; on(); } } };
}

/** The cue, as far into something `seconds` long as its colour is into the text. */
const cueIn = (c: Cue, seconds: number) => {
  if (!c.at) c.fire(); else setTimeout(c.fire, (c.at / Math.max(1, c.length)) * seconds * 1000);
};

/** One recording (a file of the manifest, or a clip's URL); when it cannot be played, `fallBack`. */
function play(file: string, q: NonNullable<typeof queue>, fallBack: () => void, c?: Cue): void {
  if (file.startsWith(LOCAL)) {
    const k = file.slice(LOCAL.length);
    if (ownUrls.has(k)) { play(ownUrls.get(k)!, q, fallBack, c); return; }
    void getTake(k).then(b => {
      if (queue !== q) return;
      if (!b) { fallBack(); return; }
      ownUrls.set(k, URL.createObjectURL(b));
      play(ownUrls.get(k)!, q, fallBack, c);
    });
    return;
  }
  const url = /^(blob:|data:)/.test(file) ? file : `audio/${file}`;
  const a = new Audio(url);
  playing = a;
  let fellBack = false;
  const fail = () => { if (!fellBack && queue === q) { fellBack = true; fallBack(); } };
  a.onended = () => { if (queue === q) setTimeout(next, breath); };
  // A recording's words are spread over it about as its letters are over the text.
  if (c) a.onplaying = () => cueIn(c, Number.isFinite(a.duration) ? a.duration : c.length * 0.07);
  a.onerror = fail;
  a.play().catch(fail);
}

function synth(said: string, q: NonNullable<typeof queue>, c?: Cue): void {
  // Some browsers never end an utterance they cannot say (no voices): move
  // on after a generous reading time all the same. Once the voice has
  // started, wait for its end instead: a slow voice (Piper loads its model
  // for every sentence) must not be cut off by the next sentence.
  let moved = false, started = false;
  const go = (after: number) => { if (!moved && queue === q) { moved = true; setTimeout(next, after); } };
  const reading = 2500 + said.length * 110;
  setTimeout(() => { if (!started) go(0); }, reading);
  // No voice at all: the pebbles still swell, while the words are on screen.
  if (c) setTimeout(() => { if (!started && queue === q) c.fire(); }, 1500);
  setTimeout(() => go(0), 4 * reading + 15000);
  try {
    const s = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(said);
    u.lang = LANGS.find(l => l.code === q.lang)!.speech;
    const fits = s.getVoices().filter(x => x.lang.toLowerCase().startsWith(q.lang));
    const v = fits.find(x => x.name === synthChoice[q.lang]) ?? fits[0];
    if (v) u.voice = v;
    u.rate = 0.82;
    u.onstart = () => {
      started = true;
      // The voice says which word it has reached; an estimate stands in where it does not.
      if (c) cueIn(c, (said.length * 0.075) / u.rate);
    };
    if (c) u.onboundary = e => { if (e.charIndex >= c.at) c.fire(); };
    u.onend = () => go(breath === 350 ? 250 : 0);
    u.onerror = () => go(0);
    // Chrome drops an utterance spoken in the same tick as cancel().
    // …and something else may have been said meanwhile: then this one is not.
    setTimeout(() => { if (queue === q) s.speak(u); }, 60);
  } catch { go(0); }
}

let ctx: AudioContext | null = null;

/** A stone-on-stone click; lower and duller for a pebble that rolls back. */
export function clack(ok: boolean): void {
  try {
    ctx ??= new AudioContext();
    // A context made before the first tap starts out suspended.
    if (ctx.state === 'suspended') void ctx.resume();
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
