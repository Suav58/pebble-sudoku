/**
 * main.ts
 *
 * The child's screen: the path of stepping stones at the top, the garden
 * in the middle, the piles of pebbles at the bottom, the jar in the corner.
 *
 * Moving a pebble: tap a pile, then tap a well (the pebble flies there), or
 * drag the pebble from its pile onto a well. While a pebble is in hand the
 * empty wells breathe, so the next step shows without words. A pebble that
 * does not belong is never placed: it flies to the well, wobbles, rolls
 * back to its pile, and the pebble that says "no" glows.
 *
 * Nothing moves on by itself. After a full garden a big pebble waits over
 * the board until the child taps it. The only thing time does: after 25
 * seconds without a move, the row, tower or room that answers next glows.
 *
 * Supervisors hold their button for a second (and type a PIN, when one is
 * set): children, the record and score (only with the child's consent),
 * time limits, language and narrator, a walk-through of every lesson that
 * leaves the child's own progress alone, the PIN, and the privacy note.
 *
 * Two things watch the child's own pace. Racing (wrong pebbles in quick
 * succession) brings a gentle word about taking time, while the piles
 * rest. And when a garden says the path may be too fast or too slow, the
 * child is asked, once a day at most: a tortoise, a tick, a hare.
 *
 * Before playing, anyone can watch the tour: the whole path in about four
 * minutes, with the real names of the ideas, then what is underneath
 * (the four rules, constraints and SAT, the symmetries, the count).
 *
 * The child is met, not registered: if a grown-up has allowed it once, the
 * game asks the child whether it may remember them, keeps their name in
 * their own voice and a picture or a pebble of their own, and next time
 * the child finds themselves among the faces. A child who says no plays
 * as a guest, and is asked again next time.
 *
 * Nothing of a guest is kept. Their garden lives in memory and in this
 * tab's sessionStorage (so that a reload does not lose it), and is
 * forgotten after 15 minutes without a touch (asleep or awake), when the tab
 * closes, or when a remembered child plays. Only a clock stays, for the
 * whole device and no one in particular: the minutes guests played today
 * and when the last sitting ended, so that rests still hold.
 */

import './fonts.css';
import './style.css';
import { CHAPTERS, LESSONS, type Lesson, expectedSeconds } from './curriculum';
import { type Cells, type Shape, type UnitKind, boxOf, colOf, conflicts, isComplete, rowOf, size, units } from './grid';
import { swapColours } from './generate';
import { puzzleFor } from './lessonPuzzle';
import { type Child, NO_RECORD, type RecordPrefs, cameraTrouble, eraseRecords, forgetChild, keepName, listenForName, loadChildProgress, loadChildren, nameUrl, openCamera, pictureFromFile, saveChildProgress, saveChildren, snap, updateChild } from './children';
import { type Attempt, type Limits, type PaceSignal, type Progress, type ProgressEvent, PATH, freshProgress, need, ontoPath, nextSitting, paceSignal, predictedSeconds, record, sittingBudget, whenToRest } from './mastery';
import { type PaletteName, palette, pebble } from './palette';
import type { Puzzle } from './puzzle';
import { rng } from './random';
import { type Move, type Technique, candidates, findMoves } from './solver';
import { type Said, browserVoices, clack, loadManifest, narrators, recordedCount, recordedHere, setNarrator, setPebbles, setSynthVoices, setVoice, speak, synthVoiceNames } from './voice';
import { type Lang, type LineId, LANGS, LINE_IDS, NARRATIVE, filled, forPalette, has, hasSlot, labels, text, variant } from './words';
import { PRIVACY_NOTE } from './privacy';

// ---------- persisted state ----------

interface Settings {
  palette: PaletteName; dots: boolean; lang: Lang; voice: boolean;
  /** A grown-up allowed the game to offer to remember children (null: not asked yet). */
  remember: boolean | null;
  /** Time limits a supervisor sets. */
  limits: Limits;
  /** '' whoever recorded most, 'browser' the browser's own voice, else a narrator's name. */
  narrator: string;
  /** The browser voice chosen for each language (by name), when there are several. */
  synthVoice: Partial<Record<Lang, string>>;
  /** A hash of the supervisor's PIN, when one is set. */
  pin: string | null;
  /** When a supervisor agreed to the privacy note (ms since 1970). */
  privacy: number | null;
  /** The picture shown at each stone crossed (public/avatars/<n>.webp); 0 none. */
  avatar: number;
}
const STORE = 'pebble-sudoku-v1';
/** The guest's garden, in this tab only, with when it was last touched. */
// Each narrative its own guest garden, as its own progress (children.ts).
const GUEST_STORE = `pebble-sudoku-guest${NARRATIVE === 'enriched' ? '-rich' : ''}`;
/** A guest's garden is forgotten after this long without a touch. */
const GUEST_FORGET_MS = 15 * 60000;

/** What is kept of guests, for the device and not for anyone: the clock of the limits. */
type GuestClock = Pick<Progress, 'today' | 'sitting' | 'dailyWaived'>;
const clockPart = (p: Partial<Progress>): GuestClock => ({ today: p.today, sitting: p.sitting, dailyWaived: p.dailyWaived });

function load(): { progress: Progress; settings: Settings } {
  const settings: Settings = {
    palette: 'okabe-ito', dots: false, lang: 'en', voice: true, remember: null,
    limits: { sitting: 'growing', daily: 0, rest: 60, endOfDay: 19, afterRest: 'child' }, narrator: '', synthVoice: {}, pin: null, privacy: null, avatar: 0,
  };
  const fallback = { progress: freshProgress(), settings };
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return { ...fallback, progress: { ...fallback.progress, ...ontoPath(recentGuest()) } };
    const v = JSON.parse(raw);
    // Older versions kept the guest's whole progress: only its clock is kept now.
    const clock: GuestClock = v.guestClock ?? clockPart(v.progress ?? {});
    const out = { progress: { ...fallback.progress, ...ontoPath(recentGuest()), ...clock }, settings: { ...settings, ...v.settings } as Settings & { limit?: string; guestRecord?: unknown } };
    // The first versions had one switch: the growing limit, or none.
    if (out.settings.limit === 'off' && !v.settings.limits) out.settings.limits = { ...settings.limits, sitting: 0 };
    delete out.settings.limit;
    // Guests once could have a record; no longer.
    delete out.settings.guestRecord;
    if (!LANGS.some(l => l.code === out.settings.lang)) out.settings.lang = 'en';
    return out;
  } catch { return fallback; }
}

/** The guest's garden from this tab, when it was touched less than 15 minutes ago. */
function recentGuest(): Partial<Progress> {
  try {
    const g = JSON.parse(sessionStorage.getItem(GUEST_STORE) ?? 'null');
    if (g && Date.now() - g.at < GUEST_FORGET_MS) return g.progress;
    sessionStorage.removeItem(GUEST_STORE);
  } catch { /* none */ }
  return {};
}

const loaded = load();
const settings = loaded.settings;
/** The guest's progress: whoever plays without being remembered. */
let guest = loaded.progress;
let progress = guest;
/** The child playing now, when they wanted to be remembered. */
let current: Child | null = null;
setVoice(settings.voice);
setNarrator(settings.narrator);
setPebbles(settings.palette);
setSynthVoices(settings.synthVoice);
document.documentElement.lang = settings.lang;

/** While a grown-up walks through, the child's own progress waits here. */
let childProgress: Progress | null = null;
const walking = () => childProgress !== null;

function save() {
  const mine = childProgress ?? progress;
  if (current) saveChildProgress(current.id, mine); else guest = mine;
  try {
    localStorage.setItem(STORE, JSON.stringify({ guestClock: clockPart(guest), settings }));
  } catch { /* private window */ }
  keepGuestInTab();
}

/** The guest's garden in this tab only, with when it was last touched. */
function keepGuestInTab() {
  try {
    if (current) sessionStorage.removeItem(GUEST_STORE);
    else sessionStorage.setItem(GUEST_STORE, JSON.stringify({ progress: childProgress ?? progress, at: lastTouch }));
  } catch { /* private window */ }
}

/** A new guest each time the last one is forgotten. */
let guestNo = 0;

/** Forget the guest's garden; only the device's clock of the limits stays. */
function forgetGuest() {
  const was = current ? guest : childProgress ?? progress;
  guest = { ...freshProgress(), ...clockPart(was) };
  guestNo++;
  if (!current) {
    if (childProgress) childProgress = guest; else progress = guest;
    recent = [];
  }
  save();
  try { sessionStorage.removeItem(GUEST_STORE); } catch { /* none */ }
}

function useChild(c: Child | null) {
  // A remembered child plays: whatever a guest did here is forgotten.
  if (c && !current) forgetGuest();
  current = c;
  progress = c ? { ...freshProgress(), ...ontoPath(loadChildProgress<Progress>(c.id) ?? {}) } : guest;
  recent = [];
  save();
  renderJar();
  renderPath();
  renderScore();
}

/** The record choices of a child; a guest has none. */
function prefsOf(c: Child | null): RecordPrefs {
  return c ? { ...NO_RECORD, ...c.record } : NO_RECORD;
}

/** A record is kept only with the child's consent and the supervisor's choice. */
const keeping = () => { const r = prefsOf(current); return r.consent && r.keep; };

const today = () => new Date().toLocaleDateString('sv');

/** The limits for today: a supervisor may have waived the day's limit. */
/** The limits in force now: a supervisor's "play on" lifts the day's limit and its end for the rest of today. */
const limitsNow = (): Limits => {
  const lim: Limits = { endOfDay: 19, afterRest: 'child', ...settings.limits };
  return progress.dailyWaived === today() ? { ...lim, daily: 0, endOfDay: 0 } : lim;
};

/** Seconds played today and in this sitting (a long enough rest starts a new sitting). */
function clockOf(p: Progress): { today: number; sitting: number } {
  const t = p.today?.day === today() ? p.today.seconds : 0;
  const s = p.sitting && Date.now() - p.sitting.last < settings.limits.rest * 60000 ? p.sitting.seconds : 0;
  return { today: t, sitting: s };
}

function addPlayed(seconds: number) {
  const c = clockOf(progress);
  progress = { ...progress, today: { day: today(), seconds: c.today + seconds }, sitting: { seconds: c.sitting + seconds, last: Date.now() } };
}

// ---------- the round in play ----------

interface Round {
  puzzle: Puzzle;
  cells: Cells;
  held: number;
  mistakes: number;
  shown: number;
  triesAt: Map<number, number>;
  activeMs: number;
  lastTick: number;
  lastAction: number;
  idleHinted: boolean;
  firstOfLesson: boolean;
  introduced: boolean;
  /** A pebble is in the air; input waits. */
  busy: boolean;
  finished: boolean;
  /** Every try: when (performance.now) and whether it was right. */
  tries: { t: number; ok: boolean }[];
  /** The child raced in this round. */
  raced: boolean;
  /** How many times the game showed where to look in this garden. */
  hints: number;
  /** The colour of the last pebble put in. */
  lastPut?: number;
  /** Wrong tries of a colour in a unit that already holds it: "k:kind:index" → how many. */
  noTries: Map<string, number>;
}

let round: Round | null = null;
/** The last few gardens, for the pace question, kept even without a record. */
let recent: Attempt[] = [];
/** When the child last touched the screen (ms since 1970). */
let lastTouch = Date.now();
/** When the racing word was last said (ms since 1970); the long one once a day. */
let slowSaid = 0;
let slowLongDay = '';
/** A meeting, a login or the pace question is on screen. */
let asking = false;
let seed = Date.now() % 1e9;
let toldHowToPut = false;
/** The tour is playing itself: no praise, no records, no hints. */
let touring = false;

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const app = $('#app');

let lastSaid: Said[] = [];

/** Show and say; settles when it has been said (or something else is). */
function talk(...items: Said[]): Promise<void> {
  const lines = items.flatMap(x => (typeof x === 'string' ? [{ id: x, t: text(x, settings.lang) }] : 'line' in x ? [{ id: x.line, t: filled(text(x.line, settings.lang), x.colour, settings.lang) }] : []));
  const ids = lines.map(x => x.id);
  lastSaid = items;
  $('#bubble-text').textContent = shown(lines);
  $('#bubble-text').dataset.ids = ids.join(' ');
  const b = $('#bubble');
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
  const p = speak(items, settings.lang);
  talking = true;
  void p.then(() => {
    if (saying !== p) return;
    talking = false;
    // Listening is not being stuck: the 25 seconds before a hint start when the words end.
    if (round) round.lastAction = Math.max(round.lastAction, performance.now());
  });
  return (saying = p);
}

/**
 * The words on screen. A list of colours reads as one sentence: "The row has
 * orange, yellow and black." (no comma before the last; in Chinese no spaces).
 */
function shown(lines: { id: LineId; t: string }[]): string {
  const zh = settings.lang === 'zh';
  return lines.map((x, j) => {
    const t = x.id === 'list.on' && lines[j + 1]?.id === 'list.end' ? x.t.replace(/[,、]$/, '') : x.t;
    const joined = j > 0 && /^list\.(on|end|one)$/.test(x.id);
    return (j === 0 ? '' : zh && joined ? '' : ' ') + t;
  }).join('');
}

let saying: Promise<void> = Promise.resolve();
/** Something is being said right now. */
let talking = false;

/** A supervisor has the panel open, or the child is being asked something: the game waits. */
const held = () => asking || !$('#grownups').hidden;

/**
 * A new and important sentence: the piles dim and nothing can be touched
 * until it has been said, and a breath after.
 */
async function teach(...items: Said[]): Promise<void> {
  app.classList.add('listening');
  try { await talk(...items); await sleep(200); } finally { app.classList.remove('listening'); }
}

/**
 * Wait until nothing is being said. A sentence that follows another on its
 * own (not answering the child) waits for it rather than cutting it off;
 * spoken sentences take as long as they take, whatever the voice.
 */
async function quiet(): Promise<void> {
  for (;;) {
    const now = saying;
    await now;
    // Nothing scheduled is said over the supervisory controls or over a question to the child.
    if (held()) { await sleep(300); continue; }
    if (saying === now) return;
  }
}

const lesson = () => LESSONS[progress.lesson];

/**
 * A sentence about pebble k: its colour goes into the sentence's slot, if
 * it has one. `on`: what to do as the colour is said (its pebbles swell).
 */
function about(id: LineId, k: number, on?: () => void): Said {
  return hasSlot(text(id, settings.lang)) ? { line: id, colour: pebble(settings.palette, k).name, ...(on ? { on } : {}) } : id;
}
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

// ---------- pebbles ----------

const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

/** WCAG relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function pebbleEl(k: number, extra = ''): HTMLElement {
  const el = document.createElement('span');
  el.className = `pebble ${extra}`;
  el.style.setProperty('--c', pebble(settings.palette, k).hex);
  el.dataset.k = String(k);
  // Slightly different shapes, as real pebbles are.
  const r = rng(k * 97);
  el.style.setProperty('--r1', `${44 + Math.round(r() * 12)}%`);
  el.style.setProperty('--r2', `${44 + Math.round(r() * 12)}%`);
  if (settings.dots) {
    // White dots where they stand out (3:1 or more), dark ones on light pebbles such as yellow.
    if (1.05 / (luminance(pebble(settings.palette, k).hex) + 0.05) < 3) el.classList.add('light');
    const pips = document.createElement('span');
    pips.className = 'pips';
    for (let s = 0; s < 9; s++) {
      const d = document.createElement('i');
      if (PIPS[k].includes(s)) d.className = 'on';
      pips.append(d);
    }
    el.append(pips);
  }
  return el;
}

// ---------- the path of stones ----------

function renderPath() {
  const path = $('#path');
  path.replaceChildren();
  const cur = lesson();
  // A group of stones for each stretch of one kind of board: the lines come back between the others.
  let group: HTMLDivElement | null = null;
  LESSONS.forEach((l, i) => {
    if (!group || LESSONS[i - 1].chapter !== l.chapter) {
      group = document.createElement('div');
      const here = progress.lesson >= i && LESSONS.slice(i, progress.lesson + 1).every(x => x.chapter === l.chapter);
      group.className = 'chapter' + (here && cur.chapter === l.chapter ? ' here' : '');
      group.title = chapterName(l.chapter);
      path.append(group);
    }
    const s = document.createElement('span');
    s.className = 'stone' + (i < progress.furthest ? ' lit' : '') + (i === progress.lesson ? ' now' : '');
    if (i === progress.lesson) {
      for (let k = 0; k < need(cur, progress); k++) {
        const d = document.createElement('i');
        if (k < progress.streak) d.className = 'got';
        s.append(d);
      }
    }
    group.append(s);
  });
}

function chapterName(i: number): string {
  const l = labels(settings.lang);
  return l ? l.chapters[i] : settings.lang === 'ru' ? CHAPTERS[i].nameRu : CHAPTERS[i].name;
}

// ---------- the jar, and the score (only with consent) ----------

/** Gardens today, gardens with no slips today, stones crossed: never time. */
function renderScore() {
  const btn = $('#score');
  const show = prefsOf(current).consent && !walking() && !touring ? prefsOf(current).show : 'hidden';
  btn.hidden = show === 'hidden';
  btn.classList.toggle('tap', show === 'tap');
  const mine = recentToday();
  const clean = mine.filter(a => a.mistakes === 0 && a.shown === 0).length;
  btn.replaceChildren(
    scoreItem(pebbleEl(1, 'mini'), mine.length, 'gardens today'),
    scoreItem(pebbleEl(3, 'mini'), clean, 'with no slips'),
    scoreItem(Object.assign(document.createElement('span'), { className: 'stone lit' }), progress.furthest, 'stones crossed'),
  );
}

function scoreItem(icon: HTMLElement, n: number, what: string): HTMLElement {
  const el = document.createElement('span');
  el.className = 'score-item';
  el.setAttribute('aria-label', `${n} ${what}`);
  const b = document.createElement('b');
  b.textContent = String(n);
  el.append(icon, b);
  return el;
}

/** Today's gardens: from the record when it is kept, else from this visit. */
function recentToday(): Attempt[] {
  const list = keeping() ? progress.history : recent;
  return list.filter(a => !a.at || new Date(a.at).toLocaleDateString('sv') === today());
}

// ---------- the jar ----------

function renderJar(drop = false) {
  const jar = $('#jar-pebbles');
  jar.replaceChildren();
  const shown = Math.min(progress.jar, 60);
  for (let k = 0; k < shown; k++) {
    const el = pebbleEl((k * 4) % 9 + 1, 'mini');
    if (drop && k === shown - 1) el.classList.add('drop');
    jar.append(el);
  }
  $('#jar-count').textContent = String(progress.jar);
}

// ---------- the board and the tray ----------

function cellClass(s: Shape, i: number): string {
  const r = rowOf(s, i), c = colOf(s, i);
  const out = ['well'];
  if (s.boxW && c % s.boxW === s.boxW - 1 && c < s.cols - 1) out.push('room-right');
  if (s.boxH && r % s.boxH === s.boxH - 1 && r < s.rows - 1) out.push('room-below');
  if (s.boxH && (Math.floor(r / s.boxH) + Math.floor(c / s.boxW)) % 2 === 1) out.push('room-alt');
  if (s.boxH) {
    if (r === 0) out.push('edge-t');
    if (r === s.rows - 1) out.push('edge-b');
    if (c === 0) out.push('edge-l');
    if (c === s.cols - 1) out.push('edge-r');
  }
  return out.join(' ');
}

function renderBoard() {
  if (!round) return;
  const s = round.puzzle.shape;
  const board = $('#board');
  board.replaceChildren();
  board.style.setProperty('--cols', String(s.cols));
  board.style.setProperty('--rows', String(s.rows));
  board.dataset.n = String(s.n);
  // Once the grey pebble is in play, empty wells go paler, so grey is not taken for an empty well.
  const grey = palette(settings.palette).findIndex(p => p.name === 'grey') + 1;
  board.classList.toggle('pale', grey > 0 && s.n >= grey);
  board.classList.toggle('awaiting', round.held > 0);
  for (let i = 0; i < size(s); i++) {
    const b = document.createElement('button');
    b.className = cellClass(s, i);
    b.dataset.i = String(i);
    const v = round.cells[i];
    b.setAttribute('aria-label', v ? pebble(settings.palette, v).name : 'empty well');
    if (v) {
      b.append(pebbleEl(v, round.puzzle.givens[i] ? 'given' : 'placed'));
      b.disabled = true;
    }
    b.addEventListener('click', () => { void placeAt(i); });
    board.append(b);
  }
  renderTray();
}

/**
 * Piles are counted (nine of each colour, and a pile can run out) only
 * once the board has rooms. On a line or a small square an empty pile
 * would give the answer away: the one pile left over is the missing one.
 */
function pilesCounted(s: Shape): boolean {
  return s.boxH > 0;
}

function pebblesLeft(k: number): number {
  if (!round) return 0;
  const s = round.puzzle.shape;
  return pilesCounted(s) ? s.rows - round.cells.filter(v => v === k).length : s.rows;
}

function renderTray() {
  if (!round) return;
  const s = round.puzzle.shape;
  const tray = $('#tray');
  tray.replaceChildren();
  for (let k = 1; k <= s.n; k++) {
    const left = pebblesLeft(k);
    const pile = document.createElement('button');
    pile.className = 'pile' + (round.held === k ? ' held' : '') + (left === 0 ? ' empty' : '');
    pile.disabled = left === 0;
    pile.dataset.k = String(k);
    pile.setAttribute('aria-label', `${pebble(settings.palette, k).name}, ${left} left`);
    pile.append(pebbleEl(k, 'top'));
    const rest = document.createElement('span');
    rest.className = 'rest';
    if (pilesCounted(s)) for (let m = 1; m < left; m++) rest.append(pebbleEl(k, 'mini'));
    pile.append(rest);
    wirePile(pile, k);
    tray.append(pile);
  }
}

function hold(k: number) {
  if (!round || round.busy) return;
  round.held = round.held === k ? 0 : k;
  round.lastAction = performance.now();
  clack(true);
  renderTray();
  $('#board').classList.toggle('awaiting', round.held > 0);
  if (round.held && !toldHowToPut) { toldHowToPut = true; talk('how.put'); }
}

/** Tap to pick up, or drag straight onto a well. */
/** The pointer dragging a pebble now, if any. */
let dragging: number | null = null;

function wirePile(pile: HTMLElement, k: number) {
  pile.addEventListener('pointerdown', down => {
    // One finger at a time: a second touch while a pebble is being dragged is ignored.
    if (!round || round.busy || pile.hasAttribute('disabled') || dragging !== null) return;
    down.preventDefault();
    dragging = down.pointerId;
    const x0 = down.clientX, y0 = down.clientY;
    let float: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      if (!float && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) {
        float = pebbleEl(k, 'floating');
        document.body.append(float);
        if (round && round.held !== k) { round.held = k; renderTray(); $('#board').classList.add('awaiting'); }
      }
      if (float) float.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      dragging = null;
    };
    // The browser took the touch (a scroll, a system gesture): the pebble goes back, nothing is placed.
    const cancel = (e: PointerEvent) => { if (e.pointerId !== down.pointerId) return; end(); float?.remove(); };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== down.pointerId) return;
      end();
      if (!float) { hold(k); return; }
      const rect = float.getBoundingClientRect();
      float.remove();
      const well = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('.well') as HTMLElement | null;
      if (well && round) void placeAt(Number(well.dataset.i), rect);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  });
  // Keyboard: Enter or Space on a pile picks it up.
  pile.addEventListener('click', e => { if (e.detail === 0) hold(k); });
}

const cellEl = (i: number) => $(`#board [data-i="${i}"]`);
const pileEl = (k: number) => $(`#tray [data-k="${k}"]`);

function spotlight(cells: number[], cls = 'lit', ms = 2600) {
  for (const i of cells) cellEl(i)?.classList.add(cls);
  window.setTimeout(() => { for (const i of cells) cellEl(i)?.classList.remove(cls); }, ms);
}

function callPile(k: number, ms = 4000) {
  pileEl(k)?.classList.add('call');
  window.setTimeout(() => pileEl(k)?.classList.remove('call'), ms);
}

function unitCells(s: Shape, kind: UnitKind, index: number): number[] {
  return units(s).find(u => u.kind === kind && u.index === index)!.cells;
}

/** A pebble flies from one place to another (and back, when it does not belong). */
async function fly(k: number, from: DOMRect, to: DOMRect, back: boolean): Promise<void> {
  const el = pebbleEl(k, 'flying');
  const w = Math.min(from.width, to.width) * 0.86;
  el.style.width = `${w}px`;
  document.body.append(el);
  const at = (r: DOMRect) => `translate(${r.left + r.width / 2 - w / 2}px, ${r.top + r.height / 2 - w / 2}px)`;
  const lift = `translate(${(from.left + to.left) / 2 + (from.width + to.width) / 4 - w / 2}px, ${Math.min(from.top, to.top) - 40}px) scale(1.15)`;
  const frames = back
    ? [{ transform: at(from) }, { transform: lift }, { transform: at(to) }, { transform: `${at(to)} rotate(-14deg)` }, { transform: `${at(to)} rotate(14deg)` }, { transform: lift }, { transform: at(from), opacity: 0.6 }]
    : [{ transform: at(from) }, { transform: lift }, { transform: at(to) }];
  try {
    await el.animate(frames, { duration: back ? 1100 : 380, easing: 'ease-in-out', fill: 'forwards' }).finished;
  } catch { /* reduced motion or no animations */ }
  el.remove();
}

// ---------- playing ----------

function ideaOf(t: Technique): string {
  return t === 'full-house' ? 'missing' : t === 'hidden-box' ? 'room' : t === 'hidden-line' ? 'line' : 'well';
}

async function placeAt(i: number, from?: DOMRect) {
  if (!round || round.busy || round.finished || round.cells[i]) return;
  const r = round;
  r.lastAction = performance.now();
  r.idleHinted = false;
  const s = r.puzzle.shape;
  if (!r.held) {
    talk('how.pick');
    $('#tray').classList.add('nudge');
    setTimeout(() => $('#tray').classList.remove('nudge'), 900);
    return;
  }
  const k = r.held;
  const start = from ?? pileEl(k)?.getBoundingClientRect();
  const target = cellEl(i).getBoundingClientRect();
  r.busy = true;
  if (r.puzzle.solution[i] === k) {
    // A well can be found more than one way: the lesson's own idea first, then the one colour that fits.
    const easiest = findMoves(s, r.cells).find(m => m.cell === i);
    const move: Move | undefined = easiest && easiest.technique !== lesson().focus && candidates(s, r.cells, i).length === 1
      ? { cell: i, value: k, technique: 'naked' } : easiest;
    if (start) await fly(k, start, target, false);
    r.busy = false;
    if (round !== r) return;
    r.cells[i] = k;
    r.lastPut = k;
    clack(true);
    if (pebblesLeft(k) === 0) r.held = 0;
    renderBoard();
    cellEl(i).classList.add('landed');
    if (isComplete(s, r.cells)) { finish(); return; }
    r.tries.push({ t: performance.now(), ok: true });
    if (!touring && move?.technique === 'naked' && has('list.row', settings.lang)) praiseWell(i, k);
    else if (!touring && move && has('list.row', settings.lang)) praiseIdea(move, k);
    else if (!touring && move && (move.technique !== 'full-house' || Math.random() < 0.3) && Math.random() < 0.55) talk(about(variant(`praise.${ideaOf(move.technique)}`), k));
    maybeIntroduce();
    return;
  }
  r.mistakes++;
  r.tries.push({ t: performance.now(), ok: false });
  r.triesAt.set(i, (r.triesAt.get(i) ?? 0) + 1);
  const no = conflicts(s, r.cells, i, k);
  // Whatever goes wrong in the words, the pebble rolls back and the board is free again.
  try {
  if (s.rows === 1 && has('try.again', settings.lang) && r.mistakes <= 2) {
    // A line: first "try again"; then the colours named, left to right.
    spotlight(no, 'says-no', 2600);
    if (r.mistakes === 1) talk('try.again');
    else { r.hints = Math.max(r.hints, 1); for (let c = 1; c <= s.n; c++) callPile(c, 6000); talk(forPalette(`names.${s.n}` as LineId, settings.palette, settings.lang)); }
  } else if (no.length) {
    const j = no[0];
    const kind: UnitKind = rowOf(s, j) === rowOf(s, i) && s.cols === s.n ? 'row' : colOf(s, j) === colOf(s, i) && s.rows === s.n ? 'col' : 'box';
    const index = kind === 'row' ? rowOf(s, i) : kind === 'col' ? colOf(s, i) : boxOf(s, i);
    spotlight(unitCells(s, kind, index), 'lit', 2600);
    spotlight(no, 'says-no', 2600);
    talk(...whyNot(r, i, k, kind, index));
  } else {
    talk('no.other');
  }
  } catch (e) { console.error(e); }
  if (start) { setTimeout(() => clack(false), 450); await fly(k, start, target, true); }
  r.busy = false;
  if (round !== r) return;
  if (!walking() && racing(r)) { await slowDown(r); return; }
  if ((r.triesAt.get(i) ?? 0) >= 3) lookHere(i);
}

/**
 * Why a colour cannot go into a well. The vanilla narrative says where it
 * already lives. The enriched one says it too, and where it can still go;
 * tried again in the same row, column or bed: "Is there any well…?", and
 * then "I don't think any well… can be good for this colour."
 */
function whyNot(r: Round, i: number, k: number, kind: UnitKind, index: number): LineId[] {
  const s = r.puzzle.shape;
  const name = unitName(kind);
  if (!has(`no.any.${name}` as LineId, settings.lang)) return [`no.${name}` as LineId];
  const key = `${k}:${kind}:${index}`;
  const n = (r.noTries.get(key) ?? 0) + 1;
  r.noTries.set(key, n);
  if (n === 2) return [`no.any.${name}` as LineId];
  if (n > 2) return [`no.none.${name}` as LineId];
  // Another unit of this well that still needs the colour: it glows too.
  const mine = ([['box', boxOf(s, i)], ['row', rowOf(s, i)], ['col', colOf(s, i)]] as [UnitKind, number][])
    .filter(([u]) => u !== kind && (u === 'box' ? s.boxH > 0 : u === 'row' ? s.cols === s.n : s.rows === s.n));
  const needs = mine.find(([u, x]) => !unitCells(s, u, x).some(c => r.cells[c] === k));
  if (!needs) return [`no.${name}` as LineId];
  spotlight(unitCells(s, needs[0], needs[1]), 'lit', 4000);
  return [`no.but.${name}.${unitName(needs[0])}` as LineId];
}

/**
 * The child is sure of this lesson: a garden of it without slips. Then the
 * rich narrative says less: a pebble put in right gets only its click.
 */
const sure = () => progress.streak > 0;
/** Whether the child was sure of the lesson before the garden just finished. */
let wasSure = false;

/** "4x4": a kind of board, for what has been told on it. */
const boardKind = (s: Shape) => `${s.rows}x${s.cols}`;

function tell(key: string) {
  progress = { ...progress, told: { ...progress.told, [key]: (progress.told?.[key] ?? 0) + 1 } };
}

/** The right pebbles put in this garden, by idea: the praise for each is said twice at most. */
let ideaPraise = { round: null as Round | null, said: new Map<string, number>() };

/**
 * Rich: the praise for an idea, specific and short, while the child is not
 * yet sure of the lesson. A colour put in the one well of a row, column or
 * bed left for it is explained instead, as a well with one colour is: the
 * first two times on each kind of board, and after wrong tries.
 */
function praiseIdea(m: Move, k: number) {
  if (!round) return;
  const t = m.technique;
  if ((t === 'hidden-box' || t === 'hidden-line') && m.unit) {
    const key = `hidden:${boardKind(round.puzzle.shape)}`;
    const unsure = (round.triesAt.get(m.cell) ?? 0) > 0;
    if ((progress.told?.[key] ?? 0) < 2 || unsure) {
      tell(key);
      talk(...(unsure ? [about('list.why', k)] : []), ...onlyPlace(round, m.cell, k, m.unit));
      return;
    }
  }
  if (sure()) return;
  if (ideaPraise.round !== round) ideaPraise = { round, said: new Map() };
  const idea = ideaOf(t), n = ideaPraise.said.get(idea) ?? 0;
  if (n >= 2) return;
  ideaPraise.said.set(idea, n + 1);
  talk(about(variant(`praise.${idea}`), k));
}

/** Naked singles found in this lesson without the colours named: "Row, column, bed…", then "Yes!". */
let wellPraise = { lesson: '', n: 0 };

/**
 * A well that could take only one colour, filled. The first two times on
 * each kind of board, and whenever the child found it only after wrong
 * tries ("How do we know it is the sky blue pebble?"), the colours are
 * named: those of its row, then those of its column not named yet, then
 * those of its bed, and the one left. Each colour's pebbles swell as it is
 * said. Later: "Row, column, bed… only sky blue fits", then "Sky blue?
 * Yes!", and nothing once the child is sure of the lesson.
 */
function praiseWell(i: number, k: number) {
  if (!round) return;
  const r = round, s = r.puzzle.shape;
  const key = `well:${boardKind(s)}`;
  const told = progress.told?.[key] ?? 0;
  const unsure = (r.triesAt.get(i) ?? 0) > 0;
  if (told < 2 || unsure) {
    const first = !progress.told?.brilliant && !unsure;
    tell(key);
    if (first) tell('brilliant');
    talk(...(unsure ? [about('list.why', k)] : []), ...colourList(r, i, k, told === 0), ...(first ? ['list.brilliant' as LineId] : []));
    return;
  }
  if (sure()) return;
  const l = lesson().id;
  if (wellPraise.lesson !== l) wellPraise = { lesson: l, n: 0 };
  const n = wellPraise.n++;
  talk(about(n === 0 ? 'praise.fits' : 'praise.yes', k));
  if (n === 0) {
    const parts = ([['row', rowOf(s, i)], ['col', colOf(s, i)], ['box', boxOf(s, i)]] as [UnitKind, number][]).filter(([u]) => u !== 'box' || s.boxH > 0);
    parts.forEach(([u, x], t) => setTimeout(() => spotlight(unitCells(s, u, x), 'lit', 1400), 600 + t * 1200));
  }
}

/**
 * "The row has orange, yellow and black. Now I will name only the colours
 * that are not in the row. The column has red and grey. … Only sky blue is
 * left." Each part glows or swells as it is said. `note`: say which
 * colours are left out (the first time on a kind of board).
 */
function colourList(r: Round, i: number, k: number, note: boolean): Said[] {
  const s = r.puzzle.shape;
  const name = (c: number) => pebble(settings.palette, c).name;
  const mine = ([['row', rowOf(s, i)], ['col', colOf(s, i)], ['box', boxOf(s, i)]] as [UnitKind, number][])
    .filter(([u]) => (u === 'box' ? s.boxH > 0 : u === 'row' ? s.cols === s.n : s.rows === s.n));
  const named = new Set<number>([k]);
  const before: UnitKind[] = [];
  const out: Said[] = [];
  for (const [u, x] of mine) {
    const cells = unitCells(s, u, x).filter(c => c !== i && r.cells[c]);
    const colours = [...new Set(cells.map(c => r.cells[c]))].filter(c => !named.has(c));
    if (!colours.length) continue;
    if (note && before.length) out.push(before.length === 2 ? 'list.new.both' : before[0] === 'row' ? 'list.new.row' : 'list.new.tower');
    out.push({ line: `list.${unitName(u)}` as LineId, colour: null, on: () => spotlight(unitCells(s, u, x), 'lit', 2200) });
    colours.forEach((c, j) => out.push({
      line: colours.length === 1 ? 'list.one' : j === colours.length - 1 ? 'list.end' : 'list.on',
      colour: name(c),
      on: () => swell(cells.filter(w => r.cells[w] === c)),
    }));
    for (const c of colours) named.add(c);
    before.push(u);
  }
  out.push(about('list.left', k, () => swell([i])));
  return out;
}

/**
 * "Where can the sky blue pebble go in this bed? Not here: the sky blue
 * pebble is already in this column. Not here: … in this row. Only one well
 * is left. The sky blue pebble goes here." Each pebble that shuts wells
 * swells as it is named, and the wells it shuts are marked; one sentence
 * for all the wells one pebble shuts.
 */
function onlyPlace(r: Round, i: number, k: number, u: { kind: UnitKind; index: number }): Said[] {
  const s = r.puzzle.shape;
  const unit = unitCells(s, u.kind, u.index);
  let left = unit.filter(c => c !== i && !r.cells[c]);
  const out: Said[] = [about(`why.hidden.${unitName(u.kind)}` as LineId, k, () => spotlight(unit, 'lit', 2600))];
  const others = units(s).filter(v => v.kind !== u.kind);
  while (left.length) {
    let best: { kind: UnitKind; by: number; shut: number[] } | null = null;
    for (const v of others) {
      const by = v.cells.find(c => c !== i && r.cells[c] === k);
      if (by === undefined) continue;
      const shut = left.filter(c => v.cells.includes(c));
      if (shut.length > (best?.shut.length ?? 0)) best = { kind: v.kind, by, shut };
    }
    if (!best) break;
    const { kind, by, shut } = best;
    out.push(about(`why.not.${unitName(kind)}` as LineId, k, () => { spotlight(shut, 'shut', 2400); swell([by], 2400); }));
    left = left.filter(c => !shut.includes(c));
  }
  out.push(about('why.here', k, () => swell([i])));
  return out;
}

/** The pebbles in these wells grow and shine for a moment: their colour is being said. */
function swell(cells: number[], ms = 1300) {
  spotlight(cells, 'swell', ms);
}

/** Racing: of the last five tries, three or more wrong, all within ten seconds. */
function racing(r: Round): boolean {
  const last = r.tries.slice(-5);
  return last.length === 5 && last.filter(x => !x.ok).length >= 3 && last[4].t - last[0].t < 10000;
}

/**
 * The words said to a real child who raced, while the piles rest. The
 * long version once a day; later a short one, at most every two minutes.
 */
async function slowDown(r: Round) {
  r.raced = true;
  r.tries = [];
  const long = slowLongDay !== today();
  if (!long && Date.now() - slowSaid < 120000) return;
  slowSaid = Date.now();
  if (long) slowLongDay = today();
  const line: LineId = long ? 'slow.down' : 'slow.short';
  r.busy = true;
  r.held = 0;
  renderTray();
  $('#board').classList.remove('awaiting');
  $('#tray').classList.add('resting');
  await Promise.all([talk(line), sleep(Math.min(12000, text(line, settings.lang).length * 40))]);
  $('#tray').classList.remove('resting');
  r.busy = false;
  r.lastAction = performance.now();
}

function nextMove(): Move | undefined {
  if (!round) return undefined;
  const allowed = lesson().allowed;
  return findMoves(round.puzzle.shape, round.cells).find(m => allowed.includes(m.technique));
}

/** Light the unit that decides a well: help, but the child still places it. */
function lookHere(i?: number) {
  if (!round) return;
  const s = round.puzzle.shape;
  const allowed = lesson().allowed;
  const moves = findMoves(s, round.cells).filter(m => allowed.includes(m.technique));
  const m = (i !== undefined ? moves.find(x => x.cell === i) : undefined) ?? moves[0];
  if (!m) return;
  round.hints++;
  // A line has nothing to compare: the piles below are what to look at.
  if (s.rows === 1) {
    spotlight([m.cell], 'target', 5000);
    for (let k = 1; k <= s.n; k++) callPile(k, 5000);
    talk(round.hints === 2 && has(`names.${s.n}` as LineId, settings.lang) ? forPalette(`names.${s.n}` as LineId, settings.palette, settings.lang) : 'look.line');
    return;
  }
  if (m.unit) {
    const unit = unitCells(s, m.unit.kind, m.unit.index);
    const name = unitName(m.unit.kind);
    // The first two times in a garden, the enriched narrative says why, and shows the pebbles that keep the colour out.
    const why: LineId = m.technique === 'full-house' ? `look.last.${name}` : `look.hidden.${name}`;
    if (round.hints <= 2 && has(why, settings.lang)) {
      spotlight(unit, 'lit', 9000);
      spotlight([m.cell], 'target', 9000);
      let no: number[] = [];
      if (m.technique !== 'full-house') {
        no = blockers(s, round.cells, unit, m);
        spotlight(no, 'says-no', 9000);
        callPile(m.value, 9000);
      }
      // "The sky blue pebbles in the rows and columns…": they swell as they are named.
      talk(about(why, m.value, no.length ? () => swell(no, 2400) : undefined));
      return;
    }
    spotlight(unit, 'lit', 5000);
    talk(`look.${name}`);
  } else {
    spotlight(units(s).filter(u => u.cells.includes(m.cell)).flatMap(u => u.cells), 'lit', 5000);
    spotlight([m.cell], 'target', 5000);
    talk('idea.well');
  }
}

/** What the sentences call a unit: a row, a tower (a column) or a room (a bed). */
const unitName = (kind: UnitKind): 'row' | 'tower' | 'room' => (kind === 'row' ? 'row' : kind === 'col' ? 'tower' : 'room');

/** The pebbles of colour m.value that keep it out of the unit's other empty wells. */
function blockers(s: Shape, cells: Cells, unit: number[], m: Move): number[] {
  const out = new Set<number>();
  for (const c of unit) {
    if (c === m.cell || cells[c]) continue;
    for (const u of units(s)) if (u.cells.includes(c) && !u.cells.every(x => unit.includes(x))) for (const x of u.cells) if (cells[x] === m.value) out.add(x);
  }
  return [...out];
}

/** On the first round of a lesson that brings a new idea, the moment the
 *  easier ideas run out the unit that answers is lit and the idea said. */
function maybeIntroduce() {
  if (!round || touring || round.introduced || !round.firstOfLesson) return;
  const l = lesson();
  if (!l.focus || l.focus === 'full-house') return;
  const s = round.puzzle.shape;
  const moves = findMoves(s, round.cells).filter(m => l.allowed.includes(m.technique));
  if (!moves.length || moves.some(m => m.technique !== l.focus)) return;
  const m = moves[0];
  round.introduced = true;
  const r = round;
  setTimeout(async () => {
    await quiet();
    if (round !== r || r.finished) return;
    // The idea first, then its real name: children take words seriously.
    const idea: LineId = !m.unit ? 'idea.well' : m.unit.kind === 'box' ? 'idea.room' : m.unit.kind === 'row' ? 'idea.row' : 'idea.tower';
    void teach(about(idea, m.value), m.unit ? 'term.hidden' : 'term.naked');
    // The words swell slowly while the child's eyes are elsewhere, breathe
    // out, and then the place to look lights up, and stays lit a good while.
    const bubble = $('#bubble');
    bubble.classList.remove('swell');
    void bubble.offsetWidth;
    bubble.classList.add('swell');
    await sleep(1500);
    if (round !== r || r.finished) return;
    const lit = 11000;
    if (m.unit) spotlight(unitCells(s, m.unit.kind, m.unit.index), 'lit', lit);
    else spotlight(units(s).filter(u => u.cells.includes(m.cell)).flatMap(u => u.cells), 'lit', lit);
    spotlight([m.cell], 'target', lit);
    if (m.unit) callPile(m.value, lit);
  }, 1200);
}

/** Show me / walk-through: put the next pebble in, as the child would. */
async function playOnePebble(counts: boolean) {
  if (!round || round.busy || round.finished) return;
  const m = nextMove();
  if (!m) return;
  if (counts) round.shown++;
  round.held = m.value;
  renderTray();
  await sleep(250);
  await placeAt(m.cell);
}

function startRound(firstOfLesson: boolean) {
  const l = lesson();
  const puzzle = puzzleFor(l, rng(seed++));
  round = {
    puzzle, cells: puzzle.givens.slice(), held: 0, mistakes: 0, shown: 0, triesAt: new Map(),
    activeMs: 0, lastTick: performance.now(), lastAction: performance.now(), idleHinted: false,
    firstOfLesson, introduced: false, busy: false, finished: false, tries: [], raced: false, hints: 0, noTries: new Map(),
  };
  $('#next').hidden = true;
  app.dataset.chapter = String(l.chapter);
  renderPath();
  renderBoard();
  const opens = firstOfLesson && opensBoard(l);
  if (!touring && !walking()) {
    const n = !opens && progress.inChapter?.chapter === l.chapter ? progress.inChapter.rounds + 1 : 0;
    progress = { ...progress, inChapter: { chapter: l.chapter, rounds: n } };
  }
  const r = round;
  if (!touring) void quiet().then(async () => {
    if (round !== r) return;
    const line = startLine(l, opens, firstOfLesson);
    if (!opens && !line.startsWith('colours.')) { void talk(line); return; }
    await teach(line);
    // Six colours, six beds: "Do you remember the rule?"
    if (opens && l.chapter === 3 && has('rule', settings.lang) && round === r && !walking()) await askRule();
  });
  maybeIntroduce();
  renderGrownups();
  renderWalk();
  renderScore();
}

/** The first lesson on a board: a chapter's first, and the first 4×4 garden after the bed. */
function opensBoard(l: Lesson): boolean {
  const i = LESSONS.indexOf(l);
  return l.id.endsWith('.1') || (i > 0 && LESSONS[i - 1].chapter === l.chapter && LESSONS[i - 1].shape.rows !== l.shape.rows);
}

/** The bed of four: one room on its own. */
const isBed = (l: Lesson) => l.shape.rows === 2;

/**
 * What is said as a garden starts. A chapter opens with its own sentence.
 * In the enriched narrative the next few name the board ("Here is a new
 * pebble bed."), and then the variety takes over.
 */
function startLine(l: Lesson, opens: boolean, firstOfLesson = false): LineId {
  const starts: LineId[] = ['start.line', 'start.square', 'start.rooms4', 'start.rooms6', 'start.garden'];
  // The bed of four has its own, in the enriched narrative; else the rooms' sentence opens it, and again the four beds.
  if (opens && isBed(l) && has('start.bed', settings.lang)) return forPalette('start.bed', settings.palette, settings.lang);
  if (opens) return forPalette(starts[l.chapter], settings.palette, settings.lang);
  // A longer line: its new colour, by name (the enriched narrative).
  const colours = `colours.${l.shape.n}` as LineId;
  if (firstOfLesson && l.chapter === 0 && LINE_IDS.includes(colours) && has(colours, settings.lang)) return forPalette(colours, settings.palette, settings.lang);
  const name = `start.name.${l.chapter + 1}` as LineId, more = `start.more.${l.chapter + 1}` as LineId;
  if (has(name, settings.lang) && (progress.inChapter?.rounds ?? 99) <= 3) return name;
  const pool = LINE_IDS.filter(id => id.startsWith('start.other.')).concat(has(more, settings.lang) ? [more] : []);
  return pool[Math.floor(Math.random() * pool.length)];
}

function finish() {
  if (!round) return;
  if (touring) {
    round.finished = true;
    round.held = 0;
    renderTray();
    $('#board').classList.remove('awaiting');
    $('#board').classList.add('wave');
    setTimeout(() => $('#board').classList.remove('wave'), 1400);
    return;
  }
  round.finished = true;
  round.held = 0;
  renderTray();
  const l = lesson();
  const attempt: Attempt = {
    lessonId: l.id, path: PATH, seconds: Math.round(round.activeMs / 1000), mistakes: round.mistakes, shown: round.shown, holes: round.puzzle.holes,
    at: Date.now(), ...(round.raced ? { raced: true } : {}),
  };
  const before = progress.lesson;
  const signal = walking() ? null : paceSignal({ ...progress, history: recent }, attempt, round.raced);
  wasSure = sure();
  const r = record(progress, attempt);
  progress = r.progress;
  recent = [...recent, attempt].slice(-5);
  // Without consent, nothing is kept beyond where the child is on the path.
  if (!keeping()) progress = { ...progress, history: [] };
  save();
  renderScore();
  $('#board').classList.remove('awaiting');
  $('#board').classList.add('wave');
  setTimeout(() => $('#board').classList.remove('wave'), 1400);
  renderJar(true);
  renderPath();
  const passed = LESSONS[before];
  tellEvents(r.events, async () => {
    if (!walking()) {
      const c = clockOf(progress);
      const rest = whenToRest(progress, limitsNow(), c.sitting, c.today);
      if (rest !== 'go') { goodbye(rest); return; }
      await maybeAskPace(signal);
    }
    startRound(progress.lesson !== before);
  }, passed);
}

/** "Do you remember the rule?" Yes or no, and the rule all the same: the answer chooses how it is led in. */
async function askRule() {
  asking = true;
  $('#meet').hidden = false;
  meetPanel(null, true);
  const yes = await yesNo();
  meetPanel(null);
  $('#meet').hidden = true;
  asking = false;
  await teach(yes ? 'rule.yes' : 'rule.no', 'rule');
}

/** "How is my pace?": when a garden says it may not suit, once a day at most. */
async function maybeAskPace(signal: PaceSignal) {
  if (!signal || touring || progress.jar < 3 || progress.paceAsked === today()) return;
  progress = { ...progress, paceAsked: today() };
  asking = true;
  $('#pace').hidden = false;
  void talk('pace.ask');
  const answer = await new Promise<'slower' | 'right' | 'faster'>(r => {
    for (const a of ['slower', 'right', 'faster'] as const) $(`#pace-${a}`).onclick = () => { clack(true); r(a); };
  });
  $('#pace').hidden = true;
  const tempo = Math.max(-1, Math.min(1, (progress.tempo ?? 0) + (answer === 'slower' ? 1 : answer === 'faster' ? -1 : 0)));
  progress = { ...progress, tempo };
  if (keeping()) progress = { ...progress, history: [...progress.history.slice(0, -1), { ...progress.history[progress.history.length - 1], pace: { signal, answer } }] };
  save();
  renderPath();
  await talk(answer === 'slower' ? 'pace.slower' : answer === 'faster' ? 'pace.faster' : 'pace.right');
  asking = false;
}

/**
 * How often in a row the child tapped the forward pebble before the words
 * were over. Twice: short words ("Yes!") instead of the praise, until the
 * child takes their time again.
 */
let hurried = 0;

function tellEvents(events: ProgressEvent[], then: () => void, passed: Lesson = lesson()) {
  const short = hurried >= 2;
  const s = round?.puzzle.shape;
  // A line, in the rich narrative: "The orange pebble was missing, and you found it." Its praise is
  // specific or none: nothing on a line once the child is sure of it, and no "Good!" for going on quickly.
  const last = round?.lastPut;
  const rich = has('list.row', settings.lang);
  const lines: Said[] = rich && s?.rows === 1 && last ? (wasSure ? [] : [about('found', last)])
    : short ? (rich ? [] : [variant('quick')]) : [variant('done')];
  let magic = false, lookBack = false;
  for (const e of events) {
    // What is new is said in full all the same: a stone, a chapter, an old game.
    if (e.kind === 'again' && !short) lines.push(e.streak === 0 ? 'again.slip' : e.need - e.streak === 1 ? 'again.one' : e.need - e.streak === 2 ? 'again.two' : 'again.more');
    if (e.kind === 'stone') { lines.push(e.lesson === LESSONS.length - 1 ? 'last.stone' : stoneLine(passed)); showAvatar(); }
    // "A new garden is waiting": not when a line comes next; the pebble magic all the same.
    if (e.kind === 'chapter') { if (e.chapter !== 0) lines.push('chapter'); magic = true; }
    if (e.kind === 'look-back') lookBack = true;
    if (e.kind === 'old-game') lines.push('old-game');
    if (e.kind === 'back-on-track') lines.push('back-on-track');
  }
  talk(...lines);
  const next = () => (lookBack ? showLookBack(then) : then());
  const magicLine: LineId = s?.rows === 1 && has('magic.line', settings.lang) ? 'magic.line' : 'magic';
  setTimeout(() => (magic ? pebbleMagic(() => showNext(next), magicLine) : showNext(next)), short ? 600 : 2200);
}

/** The children a grown-up can choose for the stones: one scene, the first step on the path (public/avatars/). */
const AVATARS = [
  'A child with short brown hair',
  'A child with a brown plait',
  'A child with short dark curls',
  'A child with dark hair in two buns',
  'A child with short fair hair',
  'A child with a fair plait',
  'A child with short black hair',
  'A child with a black plait',
  'A child with short black hair, darker skin',
  'A child with a long black plait, darker skin',
  'A child in a white cap and long shirt',
  'A child in a white headscarf',
];
const avatarSrc = (n: number, small = false) => `${import.meta.env.BASE_URL}avatars/${n}${small ? '-small' : ''}.webp`;

/**
 * A stone crossed: the chosen picture, 350 ms in, 500 ms held, 900 ms out.
 * It never takes a tap (pointer-events: none), so nothing waits for it.
 */
function showAvatar() {
  if (!settings.avatar) return;
  const img = $('#stone-picture') as HTMLImageElement;
  img.src = avatarSrc(settings.avatar);
  img.hidden = false;
  const t = 350 + 500 + 900;
  img.animate([{ opacity: 0 }, { opacity: 1, offset: 350 / t }, { opacity: 1, offset: 850 / t }, { opacity: 0 }], { duration: t, easing: 'linear' })
    .finished.then(() => { img.hidden = true; }, () => {});
}

/**
 * "You crossed a stone!": in the rich narrative, the first two stones of a
 * board say what the child now manages (a line of five, a bed, a garden);
 * later ones on the same board only "You crossed a stone."
 */
function stoneLine(l: Lesson): LineId {
  const i = LESSONS.indexOf(l);
  const same = (x: Lesson) => x.chapter === l.chapter && x.shape.rows === l.shape.rows && x.shape.cols === l.shape.cols;
  let start = i;
  while (start > 0 && same(LESSONS[start - 1])) start--;
  if (i - start >= 2) return 'stone';
  const ids: LineId[] = [`stone.line.${l.shape.n}` as LineId, 'stone.square', isBed(l) ? 'stone.bed' : i === start ? 'stone.rooms4.first' : 'stone.rooms4', 'stone.rooms6', 'stone.garden'];
  const id = ids[l.chapter];
  return has(id, settings.lang) ? id : 'stone';
}

/** A big pebble over the board; the child decides when to go on. */
function showNext(then: () => void) {
  const btn = $('#next');
  btn.hidden = false;
  btn.classList.remove('waiting');
  const shown = Date.now();
  btn.onclick = async () => {
    if (btn.classList.contains('waiting')) return;
    // Tapped while the words go on: they are finished, over the full garden, before the next one.
    if (talking) hurried++;
    else if (Date.now() - shown > 4000) hurried = 0;
    btn.classList.add('waiting');
    await quiet();
    await sleep(200);
    btn.classList.remove('waiting');
    btn.hidden = true;
    then();
  };
  if (progress.jar <= 2) setTimeout(async () => { await quiet(); if (!btn.hidden) void talk('next'); }, 3500);
}

/** Felgenhauer & Jarvis' relabelling, shown: two colours swap everywhere. */
function pebbleMagic(then: () => void, line: LineId = 'magic') {
  if (!round) return then();
  const r = round;
  const n = r.puzzle.shape.n;
  const a = 1 + Math.floor(Math.random() * n);
  const b = 1 + ((a + Math.floor(Math.random() * (n - 1))) % n);
  r.busy = true;
  // The praise first; the magic is told and shown together.
  void quiet().then(async () => {
    if (round === r) {
      void talk(line);
      callPile(a, 7000);
      callPile(b, 7000);
      await swapShown(r, a, b);
    }
    r.busy = false;
    then();
  });
}

/** A point on the curve from p to q that bends by `bend` px (up when negative). */
function arc(p: DOMRect, q: DOMRect, w: number, bend: number, scale: number, steps = 14): Keyframe[] {
  const x0 = p.left + p.width / 2 - w / 2, y0 = p.top + p.height / 2 - w / 2;
  const x1 = q.left + q.width / 2 - w / 2, y1 = q.top + q.height / 2 - w / 2;
  const cy = (y0 + y1) / 2 + bend;
  return Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps, u = 1 - t;
    const x = x0 + (x1 - x0) * t, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    return { transform: `translate(${x}px, ${y}px) scale(${1 + (scale - 1) * Math.sin(Math.PI * t)})` };
  });
}

/**
 * The swap as a real change of places, one pebble after another: every pebble
 * of colour a flies high over its partner of colour b (the one in the same
 * row) and hovers there; they blink three times, asking for room; the b
 * pebbles slip away underneath into the wells just freed; the a pebbles drop.
 */
async function swapShown(r: Round, a: number, b: number) {
  const s = r.puzzle.shape;
  const solved = r.puzzle.solution.slice();
  const finish = () => { if (round !== r) return; r.cells = swapColours(solved, a, b); renderBoard(); };
  r.cells = solved.slice();
  renderBoard();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { await sleep(1500); finish(); return; }
  const as = solved.flatMap((v, i) => (v === a ? [i] : []));
  const bs = solved.flatMap((v, i) => (v === b ? [i] : []));
  const pairs = as.map((i, k) => [i, bs.find(j => rowOf(s, j) === rowOf(s, i)) ?? bs[k]] as const);
  const rect = (i: number) => cellEl(i).getBoundingClientRect();
  const w = rect(0).width * 0.86;
  const gap = Math.min(420, 2400 / pairs.length), flight = 700;
  const made: HTMLElement[] = [];
  const lift = (k: number, cls: string) => {
    const el = pebbleEl(k, `flying ${cls}`);
    el.style.width = `${w}px`;
    document.body.append(el);
    made.push(el);
    return el;
  };
  const empty = (i: number) => cellEl(i)?.querySelector('.pebble')?.remove();
  const hover = (q: DOMRect): DOMRect => new DOMRect(q.left, q.top - q.height * 0.55, q.width, q.height);
  const run = async (el: HTMLElement, frames: Keyframe[], ms: number) => {
    try { await el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished; } catch { /* no animations */ }
  };
  const one = (k: number, job: (k: number) => Promise<void>) => sleep(k * gap).then(() => (round === r ? job(k) : undefined));
  try {
    // 1. Over: the a pebbles rise and hover above their partners.
    const over = pairs.map(() => lift(a, 'over'));
    over.forEach(el => { el.style.opacity = '0'; });
    await Promise.all(pairs.map((_, k) => one(k, async () => {
      const [i, j] = pairs[k];
      const from = rect(i), to = hover(rect(j));
      over[k].style.opacity = '';
      empty(i);
      await run(over[k], arc(from, to, w, -from.height * 1.6, 1.25), flight);
    })));
    // 2. Three blinks: may we come in?
    const blink = [1, 0.35, 1, 0.35, 1, 0.35, 1].map(opacity => ({ opacity }));
    await Promise.all(over.map(el => run(el, blink, 1200)));
    // 3. Under: the b pebbles slip away below into the wells the a pebbles left.
    await Promise.all(pairs.map((_, k) => one(k, async () => {
      const [i, j] = pairs[k];
      const el = lift(b, 'under');
      const from = rect(j), to = rect(i);
      empty(j);
      await run(el, arc(from, to, w, from.height * 1.4, 0.85), flight);
      el.remove();
      if (round === r) cellEl(i)?.append(pebbleEl(b, 'placed'));
      clack(true);
    })));
    // 4. Down: the a pebbles drop into theirs.
    await Promise.all(pairs.map((_, k) => one(k, async () => {
      const [, j] = pairs[k];
      const q = rect(j);
      await run(over[k], arc(hover(q), q, w, 0, 1, 4), 260);
      over[k].remove();
      if (round === r) cellEl(j)?.append(pebbleEl(a, 'placed'));
      clack(true);
    })));
  } finally {
    for (const el of made) el.remove();
    finish();
  }
}

function showLookBack(then: () => void) {
  const dlg = $('#lookback');
  $('#lookback-board').replaceChildren(pebbleEl(1), pebbleEl(2), pebbleEl(3));
  dlg.hidden = false;
  asking = true;
  talk('look-back');
  $('#lookback-ok').onclick = () => { dlg.hidden = true; asking = false; then(); };
}

let resting: 'later' | 'tomorrow' | null = null;

function goodbye(rest: 'later' | 'tomorrow') {
  // A day counts once, however often a supervisor lets the child play on.
  if (progress.lastDay !== today()) progress = { ...progress, sessions: progress.sessions + 1, lastDay: today() };
  save();
  round = null;
  resting = rest;
  $('#rest-over').hidden = true;
  $('#sleep').hidden = false;
  // The goodbye says when, as the clock and the limits really allow: this
  // afternoon, this evening, tomorrow (the enriched narrative); later or
  // tomorrow (the vanilla one). And whether the grown-ups have a say.
  const lim = limitsNow();
  const again = `again.${nextSitting(new Date(), lim, rest)}` as LineId;
  const lines: LineId[] = has(again, settings.lang) ? ['sleepy', again] : [rest === 'later' ? 'sleepy.later' : 'sleepy'];
  if (rest === 'later' && lim.afterRest === 'grown-up') lines.push('rest.ask');
  talk(...lines);
}

/** Wake up from sleep: after the rest (the child may), or a supervisor's say. */
function wake(bySupervisor: boolean) {
  if (bySupervisor) {
    // Playing on starts a fresh sitting; past the day's limit, it gives way for the rest of today.
    progress = { ...progress, sitting: { seconds: 0, last: Date.now() }, ...(resting === 'tomorrow' ? { dailyWaived: today() } : {}) };
    save();
  }
  resting = null;
  $('#sleep').hidden = true;
  startRound(true);
  if (!bySupervisor) void talk('rest.over');
}

/** While the pebbles sleep for a rest, the moon turns into a pebble once it is over. */
setInterval(() => {
  if (resting !== 'later' || $('#sleep').hidden) return;
  const c = clockOf(progress);
  const over = c.sitting === 0 && whenToRest(progress, limitsNow(), 0, c.today) === 'go';
  // When the grown-ups want to be asked, only the supervisor's hold wakes the pebbles.
  $('#rest-over').hidden = !over || limitsNow().afterRest === 'grown-up';
}, 5000);

// ---------- the clock: active time only, and a quiet look-here when idle ----------

let unsaved = 0;
setInterval(() => {
  const now = performance.now();
  // Only time with hands on the game counts: a minute without a touch stops the clock.
  if (round && !round.finished && atScreen() && !held() && Date.now() - lastTouch < 60000) {
    const dt = now - round.lastTick;
    round.activeMs += dt;
    if (!walking() && !touring) {
      addPlayed(dt / 1000);
      if ((unsaved += dt) > 15000) { unsaved = 0; save(); }
    }
    if (!walking() && !round.idleHinted && !talking && now - round.lastAction > 25000) { round.idleHinted = true; lookHere(); }
  }
  if (round) round.lastTick = now;
  $('#board').classList.toggle('idle', !!round && !round.finished && !round.busy && round.held > 0 && now - round.lastAction > 2500);
  // Five minutes without a touch: someone else may be here now.
  if (atScreen() && longAway()) void login();
  // Fifteen: the guest is forgotten.
  if (!current && !walking() && !touring && lastTouch > guestForgotAt && Date.now() - lastTouch > GUEST_FORGET_MS) guestGone();
}, 500);

/** When the guest was last forgotten for want of a touch (ms since 1970). */
let guestForgotAt = 0;

/**
 * The guest's garden is forgotten. The faces, or the sleeping pebbles,
 * when they are on screen, stay: the guest then starts afresh. Otherwise
 * the game goes back to its first screen, as if just opened.
 */
function guestGone() {
  guestForgotAt = Date.now();
  forgetGuest();
  renderJar();
  renderPath();
  renderScore();
  // Asleep, or the faces on screen: they stay; the next to play starts afresh.
  if (asking || !started || resting !== null) return;
  void speak([], settings.lang);
  round = null;
  $('#board').replaceChildren();
  $('#next').hidden = true;
  $('#lookback').hidden = true;
  started = false;
  hello.hidden = false;
}
/**
 * The window has the screen: shown, and not behind a lock screen or another
 * window. A locked screen often leaves the page "visible" (Linux), but the
 * window loses focus all the same; a touch or a key gives it back.
 */
let away = false;
const atScreen = () => !document.hidden && !away;
/** Five minutes without a touch, in a game, with no grown-up in the panel. */
const longAway = () => !!round && !walking() && !touring && !asking && settings.remember
  && Date.now() - lastTouch > 5 * 60000 && $('#grownups').hidden;
window.addEventListener('blur', () => { away = true; });
// Back at the screen after a long while: now there is someone to greet.
window.addEventListener('focus', () => { away = false; if (longAway() && !document.hidden) void login(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) keepGuestInTab(); });
document.addEventListener('pointerdown', () => { away = false; lastTouch = Date.now(); $('#board').classList.remove('idle'); }, true);
document.addEventListener('keydown', () => { away = false; lastTouch = Date.now(); }, true);

// ---------- the supervisor ----------

/** Which build this is, for the panel's header and the About section. */
/** As the published addresses call the narratives: the rich one at the root, the slim one at /slim/. */
const MODE = NARRATIVE === 'enriched' ? 'rich' : 'slim';

function buildLine(): string {
  const b = __BUILD__;
  const when = (iso: string) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '');
  const mode = MODE;
  const commit = b.commit ? `last commit ${b.commit}, ${when(b.committed)}` : 'not from a git checkout';
  return `Pebble Sudoku ${b.version} · mode: ${mode} · ${commit} · ${b.uncommitted ? 'with changes not committed yet · ' : ''}built ${when(b.built)}`;
}

function renderGrownups() {
  $('#gu-build').textContent = buildLine();
  $('#gu-about-build').textContent = buildLine();
  const l = lesson();
  const c = clockOf(childProgress ?? progress);
  const sit = sittingBudget(progress, settings.limits);
  $('#gu-lesson').textContent = `${l.id} · ${CHAPTERS[l.chapter].name} · ${l.shape.rows}×${l.shape.cols}, ${l.holes} wells.${/^\d+ wells\.$/.test(l.note) ? '' : ' ' + l.note}`;
  $('#gu-numbers').textContent =
    `Clean solves in a row: ${progress.streak} of ${need(l, progress)}${progress.tempo ? ` (the child asked for ${progress.tempo > 0 ? 'a slower' : 'a faster'} pace)` : ''}. Expected ${expectedSeconds(l)} s; this child ~${predictedSeconds(progress, l)} s. ` +
    `This sitting ${Math.round(c.sitting / 60)} min${sit === Infinity ? '' : ` of ${sit / 60}`}; today ${Math.round(c.today / 60)} min${limitsNow().daily ? ` of ${limitsNow().daily}` : ''}. Days played: ${progress.sessions}. Jar: ${progress.jar}.`;
  ($('#gu-show') as HTMLButtonElement).disabled = !round;
  renderVoices();
  ($('#gu-palette') as HTMLSelectElement).value = settings.palette;
  ($('#gu-dots') as HTMLInputElement).checked = settings.dots;
  const avatars = $('#gu-avatars');
  if (avatars.querySelectorAll('input').length === 1) avatars.append(...AVATARS.map((what, i) => {
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="gu-avatar" value="${i + 1}" /><img src="${avatarSrc(i + 1, true)}" alt="${what}" />`;
    return label;
  }));
  avatars.querySelectorAll<HTMLInputElement>('input').forEach(r => { r.checked = Number(r.value) === settings.avatar; });
  const lang = $('#gu-lang') as HTMLSelectElement;
  if (!lang.options.length) lang.replaceChildren(...LANGS.map(x => new Option(x.name, x.code)));
  lang.value = settings.lang;
  renderNarrators();
  ($('#gu-voice') as HTMLInputElement).checked = settings.voice;
  ($('#gu-sitting') as HTMLSelectElement).value = String(settings.limits.sitting);
  ($('#gu-daily') as HTMLSelectElement).value = String(settings.limits.daily);
  ($('#gu-rest') as HTMLSelectElement).value = String(settings.limits.rest);
  ($('#gu-end') as HTMLSelectElement).value = String(settings.limits.endOfDay ?? 19);
  ($('#gu-after') as HTMLSelectElement).value = settings.limits.afterRest ?? 'child';
  ($('#gu-remember') as HTMLInputElement).checked = settings.remember === true;
  $('#gu-pin-state').textContent = settings.pin ? 'A PIN is set: it is asked for the controls and for playing on.' : 'No PIN is set.';
  ($('#gu-pin-clear') as HTMLButtonElement).disabled = !settings.pin;
  $('#gu-privacy-text').innerHTML = PRIVACY_NOTE;
  $('#gu-privacy-state').textContent = settings.privacy ? `Agreed on ${new Date(settings.privacy).toLocaleString()}.` : 'Not agreed yet: the game will not offer to remember a child until a supervisor agrees.';
  renderChildrenList();
  renderNextChoice();
  renderRecord();
}

/** Who recorded this language: published narrators, and those recorded on this device. */
function renderNarrators() {
  const nar = $('#gu-narrator') as HTMLSelectElement;
  nar.replaceChildren(new Option('Whoever recorded most', ''), ...narrators(settings.lang).map(n => new Option(recordedHere(n) ? `${n} (recorded here)` : n, n)), new Option('The browser\'s own voice', 'browser'));
  nar.value = [...nar.options].some(o => o.value === settings.narrator) ? settings.narrator : '';
  ($('#gu-studio') as HTMLAnchorElement).href = `studio.html?lang=${settings.lang}&narrative=${NARRATIVE}`;
}

/** What can speak: the recordings and the browser's voices (which arrive late). */
function renderVoices() {
  const voices = LANGS.map(x => `${x.name} ${recordedCount(x.code)}`).join(', ');
  $('#gu-voices').textContent =
    `Recorded sentences (of ${LINE_IDS.length}, chosen narrator): ${voices}. Browser voices for ${LANGS.find(x => x.code === settings.lang)!.name}: ${browserVoices(settings.lang)}. ` +
    (recordedCount(settings.lang) + browserVoices(settings.lang) === 0 ? 'Nothing can speak this language here, so the child only sees the words.' : '');
  const synth = $('#gu-synth') as HTMLSelectElement;
  const names = synthVoiceNames(settings.lang);
  synth.replaceChildren(new Option(names.length ? 'The first one' : 'None here', ''), ...names.map(n => new Option(n, n)));
  synth.value = names.includes(settings.synthVoice[settings.lang] ?? '') ? settings.synthVoice[settings.lang]! : '';
  synth.disabled = names.length < 2;
}

const kids = () => loadChildren();
const childLabel = (c: Child, k: number) => `Child ${k + 1} (met ${new Date(c.created).toLocaleDateString()})`;

function renderNextChoice() {
  const sel = $('#gu-next') as HTMLSelectElement;
  const was = sel.value;
  sel.replaceChildren(
    new Option('Ask the child who is playing', 'ask'),
    new Option('Go on as now', 'keep'),
    ...kids().map((c, k) => new Option(`${childLabel(c, k)} plays`, c.id)),
    new Option('A guest plays', 'guest'),
  );
  sel.value = was && [...sel.options].some(o => o.value === was) ? was : (settings.remember && kids().length ? 'ask' : 'keep');
}

function faceEl(c: Child | 'new' | 'guest'): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = 'face';
  if (c === 'new') {
    b.classList.add('new');
    b.setAttribute('aria-label', 'Someone new');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>';
  } else if (c === 'guest') {
    b.classList.add('guest');
    b.setAttribute('aria-label', 'Just play, without being remembered');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12c2.5 3 5.2 4.5 8 4.5s5.5-1.5 8-4.5M7 15.5l-1.5 2M17 15.5l1.5 2M12 16.5V19" /></svg>';
  } else if (c.photo) {
    const img = document.createElement('img');
    img.src = c.photo;
    img.alt = '';
    b.append(img);
  } else {
    b.append(pebbleEl(c.pebble ?? 1));
  }
  return b;
}

/** A button that asks for a second tap before it acts. */
function armed(label: string, again: string, act: () => void | Promise<void>): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = 'quiet';
  b.textContent = label;
  b.onclick = async () => {
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = again; return; }
    await act();
  };
  return b;
}

function small(label: string, act: () => void | Promise<void>): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = () => { void act(); };
  return b;
}

function renderChildrenList() {
  const list = kids();
  $('#gu-who').textContent = current
    ? `Playing now: ${childLabel(current, list.findIndex(c => c.id === current!.id))}, at lesson ${LESSONS[(childProgress ?? progress).lesson].id}.`
    : `Playing now: a guest, at lesson ${LESSONS[guest.lesson].id}.` + (list.length ? '' : ' No child is remembered yet.');
  $('#gu-children').replaceChildren(...list.map((c, k) => {
    const box = document.createElement('div');
    box.className = 'gu-child';
    const f = faceEl(c);
    if (current?.id === c.id) f.classList.add('now');
    f.setAttribute('aria-label', 'Hear their name');
    f.title = 'Hear their name';
    f.onclick = async () => { const url = await nameUrl(c.id); if (url) void talk({ clip: url }); };
    const stored = loadChildProgress<Progress>(c.id);
    const p = stored && ontoPath(stored);
    const at = document.createElement('span');
    at.textContent = `${childLabel(c, k)} · ${MODE}: lesson ${LESSONS[p?.lesson ?? 0].id} · jar ${p?.jar ?? 0}${c.hasName ? '' : ' · no name recorded'}`;
    const tools = document.createElement('div');
    tools.className = 'gu-child-tools';
    tools.append(
      small('Plays now', () => { closePanel(); leaveHello(); switchTo(c); }),
      small('New name', () => editChild(c, 'name')),
      small('New picture', () => editChild(c, 'camera')),
      small('Picture from a file', () => pictureFile(c)),
      small('A pebble instead', () => editChild(c, 'pebble')),
      armed(`Erase ${MODE} progress`, 'Tap again to erase', () => {
        // This narrative's progress; the clock of the day stays.
        saveChildProgress(c.id, { ...freshProgress(), ...clockPart(loadChildProgress<Progress>(c.id) ?? {}) });
        if (current?.id === c.id) { if (walking()) stopWalk(false); childProgress = null; useChild(c); startRound(true); }
        renderGrownups();
      }),
      armed('Delete', 'Tap again to delete the child', async () => {
        await forgetChild(c.id);
        if (current?.id === c.id) { if (walking()) stopWalk(false); childProgress = null; useChild(null); }
        renderGrownups();
      }),
    );
    box.append(f, at, tools);
    return box;
  }), guestRow());
}

function guestRow(): HTMLElement {
  const box = document.createElement('div');
  box.className = 'gu-child';
  const f = faceEl('guest');
  if (!current) f.classList.add('now');
  const at = document.createElement('span');
  const g = current ? guest : childProgress ?? progress;
  at.textContent = `The guest · lesson ${LESSONS[g.lesson].id} · jar ${g.jar} · forgotten after 15 minutes without a touch, when the tab closes, or when a remembered child plays`;
  const tools = document.createElement('div');
  tools.className = 'gu-child-tools';
  tools.append(
    small('Plays now', () => { closePanel(); leaveHello(); switchTo(null); }),
    armed('End the guest\'s play', 'Tap again to forget the guest', () => {
      if (!current && walking()) stopWalk();
      forgetGuest();
      if (!current) { renderJar(); renderPath(); startRound(true); }
      renderGrownups();
    }),
  );
  box.append(f, at, tools);
  return box;
}

// ---------- the record and the score ----------

let recordWho = '';

function prefsFor(id: string): RecordPrefs {
  return prefsOf(kids().find(c => c.id === id) ?? null);
}

function setPrefs(id: string, r: RecordPrefs) {
  const c = kids().find(x => x.id === id);
  if (c) { updateChild({ ...c, record: r }); if (current?.id === id) current = { ...current, record: r }; }
  save();
  renderScore();
  renderRecord();
}

function historyOf(id: string): Attempt[] {
  if (current?.id === id) return (childProgress ?? progress).history;
  return loadChildProgress<Progress>(id)?.history ?? [];
}

function renderRecord() {
  const sel = $('#gu-record-who') as HTMLSelectElement;
  const list = kids();
  sel.replaceChildren(...list.map((c, k) => new Option(childLabel(c, k), c.id)));
  if (!recordWho || !list.some(c => c.id === recordWho)) recordWho = current?.id ?? list[0]?.id ?? '';
  sel.value = recordWho;
  // Only a remembered child can have a record; a guest is forgotten.
  $('#gu-record-none').hidden = !!list.length;
  $('#gu-record-some').hidden = !list.length;
  const r = prefsFor(recordWho);
  ($('#gu-consent') as HTMLInputElement).checked = r.consent;
  $('#gu-consent-when').textContent = r.consent && r.consentAt ? `Consent given on ${new Date(r.consentAt).toLocaleString()}. Untick if the child changes their mind: the record is then erased.` : 'Without consent nothing is kept beyond where the child is on the path, and no score is shown.';
  const keep = $('#gu-keep') as HTMLSelectElement, show = $('#gu-show-score') as HTMLSelectElement;
  keep.value = r.keep ? 'on' : 'off';
  show.value = r.show;
  keep.disabled = show.disabled = !r.consent;
  const hist = historyOf(recordWho);
  ($('#gu-export') as HTMLButtonElement).disabled = !hist.length;
  $('#gu-history').replaceChildren(...hist.slice(-12).reverse().map(a => {
    const tr = document.createElement('tr');
    for (const v of [a.at ? new Date(a.at).toLocaleString() : '', a.lessonId, `${a.holes}`, `${a.seconds} s`, `${a.mistakes}${a.raced ? ' (raced)' : ''}`, `${a.shown}${a.pace ? ` · pace: ${a.pace.answer}` : ''}`]) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    return tr;
  }));
}

function exportRecord() {
  // Each narrative keeps its own record: the file says which.
  const rows = [['narrative', 'path', 'finished', 'lesson', 'wells', 'seconds', 'wrong tries', 'shown', 'raced', 'pace signal', 'pace answer'],
    ...historyOf(recordWho).map(a => [MODE, a.path ?? 1, a.at ? new Date(a.at).toISOString() : '', a.lessonId, a.holes, a.seconds, a.mistakes, a.shown, a.raced ? 1 : 0, a.pace?.signal ?? '', a.pace?.answer ?? ''])];
  const csv = rows.map(r => r.join(',')).join('\n') + '\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  // The file carries no name: the child is a number, as in the panel.
  const k = kids().findIndex(c => c.id === recordWho);
  a.download = `pebble-sudoku-record-child-${k + 1}-${MODE}-${today()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function wireRecord() {
  $('#gu-record-who').onchange = e => { recordWho = (e.target as HTMLSelectElement).value; renderRecord(); };
  $('#gu-consent').onchange = e => {
    const yes = (e.target as HTMLInputElement).checked;
    const r = prefsFor(recordWho);
    if (yes) { setPrefs(recordWho, { ...r, consent: true, consentAt: Date.now() }); return; }
    // Consent withdrawn: the record goes, and so does the score.
    setPrefs(recordWho, { ...NO_RECORD });
    eraseHistory(recordWho);
  };
  $('#gu-keep').onchange = e => {
    const on = (e.target as HTMLSelectElement).value === 'on';
    setPrefs(recordWho, { ...prefsFor(recordWho), keep: on });
    if (!on) eraseHistory(recordWho);
  };
  $('#gu-show-score').onchange = e => setPrefs(recordWho, { ...prefsFor(recordWho), show: (e.target as HTMLSelectElement).value as RecordPrefs['show'] });
  $('#gu-export').onclick = exportRecord;
  // On demand: a tap shows the score for five seconds.
  $('#score').onclick = () => {
    const b = $('#score');
    if (!b.classList.contains('tap')) return;
    b.classList.add('open');
    clearTimeout(Number(b.dataset.t));
    b.dataset.t = String(setTimeout(() => b.classList.remove('open'), 5000));
  };
}

function eraseHistory(id: string) {
  if (current?.id === id) {
    if (childProgress) childProgress = { ...childProgress, history: [] }; else progress = { ...progress, history: [] };
    save();
  }
  eraseRecords(id);
  renderRecord();
}

// ---------- the supervisor's login: a hold, and a PIN when one is set ----------

/** A lock against small fingers, not a safe: a plain hash in this browser. */
function pinHash(pin: string): string {
  let h = 0x811c9dc5;
  for (const ch of `pebble-sudoku:${pin}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

function typePin(title: string): Promise<string | null> {
  return new Promise(done => {
    let pin = '';
    const dots = () => { $('#pin-dots').textContent = pin ? '●'.repeat(pin.length) : ' '; };
    $('#pin-title').textContent = title;
    $('#pin-keys').replaceChildren(...['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map(k => {
      const b = document.createElement('button');
      b.textContent = k;
      b.onclick = () => { pin = k === '⌫' ? pin.slice(0, -1) : (pin + k).slice(0, 8); dots(); };
      return b;
    }));
    dots();
    $('#pin').hidden = false;
    const end = (v: string | null) => { $('#pin').hidden = true; done(v); };
    $('#pin-ok').onclick = () => end(pin);
    $('#pin-cancel').onclick = () => end(null);
  });
}

/** After the hold: the PIN, when there is one. */
async function supervisor(): Promise<boolean> {
  if (!settings.pin) return true;
  for (let tries = 0; tries < 3; tries++) {
    const pin = await typePin(tries ? 'Not that one. Supervisor PIN' : 'Supervisor PIN');
    if (pin === null) return false;
    if (pinHash(pin) === settings.pin) return true;
  }
  return false;
}

function jumpTo(index: number) {
  progress = { ...progress, lesson: Math.max(0, Math.min(LESSONS.length - 1, index)), streak: 0, returnTo: null };
  progress.furthest = Math.max(progress.furthest, progress.lesson);
  save();
  startRound(true);
}

/** A supervisor's key: the button acts only when held for most of a second. */
function wireHold(btn: HTMLElement, act: () => void) {
  let t = 0;
  btn.addEventListener('pointerdown', () => { t = window.setTimeout(act, 900); btn.classList.add('holding'); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, () => { clearTimeout(t); btn.classList.remove('holding'); });
  btn.addEventListener('keydown', e => { if (e.key === 'Enter') act(); });
}

function openPanel() { renderGrownups(); $('#grownups').hidden = false; }
function closePanel() { $('#grownups').hidden = true; }

/** Closing the panel: the supervisor's choice of who plays next. */
async function leavePanel() {
  const next = ($('#gu-next') as HTMLSelectElement).value;
  closePanel();
  if (walking() || touring || !round) return;
  if (next === 'ask' && settings.remember && kids().length) await login();
  else if (next === 'guest') switchTo(null);
  else if (next !== 'keep' && next !== 'ask') { const c = kids().find(x => x.id === next); if (c) switchTo(c); }
}

function switchTo(c: Child | null) {
  const same = (c?.id ?? null) === (current?.id ?? null);
  if (walking()) stopWalk(same);
  if (same && round) return;
  useChild(c);
  startRound(true);
}

/** A supervisor changes a child's name or sign; the child does the speaking and smiling. */
async function editChild(c: Child, what: 'name' | 'camera' | 'pebble') {
  let trouble = '';
  closePanel();
  asking = true;
  $('#meet').hidden = false;
  let next = { ...c };
  if (what === 'name') {
    const clip = await askName();
    if (clip) { try { await keepName(c.id, clip); next.hasName = true; } catch { /* no IndexedDB */ } }
  } else if (what === 'camera') {
    const shot = await askPicture(false);
    if (shot) next = { ...next, photo: shot, pebble: undefined };
    else trouble = cameraTrouble && cameraNote(cameraTrouble);
  } else {
    void talk('pebble.ask');
    next = { ...next, photo: undefined, pebble: await pickPebble() };
  }
  updateChild(next);
  if (current?.id === c.id) current = next;
  meetPanel(null);
  $('#meet').hidden = true;
  asking = false;
  openPanel();
  // Said in the panel, so a picture that was not taken does not look taken.
  const note = $('#gu-children-note');
  note.textContent = trouble;
  note.hidden = !trouble;
}

/** Why the camera did not start, for the supervisor, by the browser's error. */
function cameraNote(name: string): string {
  const why =
    name === 'NotAllowedError' ? 'the browser was not allowed to use it. Firefox asks once and, if the question is closed or refused, keeps refusing for a while: click the camera icon at the left of the address bar, allow the camera for this page, and try again (in Chrome or Edge, the icon is at the right of the address bar).'
    : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'the browser found no camera.'
    : name === 'NotReadableError' || name === 'AbortError' ? 'the camera is busy or blocked: another programme may be using it, or the system has not given it to the browser.'
    : name === 'SecurityError' ? 'this page is not secure (a camera needs https, or an address on this computer).'
    : `the browser said: ${name}.`;
  return `No new picture: the camera did not start, because ${why} Or help the child to choose a picture from a file: take the picture first (with a phone, or the computer's own camera programme), then find the file here, with Picture from a file.`;
}

function pictureFile(c: Child) {
  const input = $('#photo-file') as HTMLInputElement;
  input.value = '';
  input.onchange = async () => {
    const f = input.files?.[0];
    const shot = f ? await pictureFromFile(f) : null;
    if (!shot) return;
    const next = { ...c, photo: shot, pebble: undefined };
    updateChild(next);
    if (current?.id === c.id) current = next;
    renderGrownups();
  };
  input.click();
}

function wireGrownups() {
  // Not again over the panel or the PIN pad themselves.
  wireHold($('#gu-open'), async () => { if (!$('#grownups').hidden || !$('#pin').hidden) return; if (await supervisor()) openPanel(); });
  $('#gu-close').onclick = () => { void leavePanel(); };
  // Only on a garden: from the welcome screen there is none to put a pebble in.
  $('#gu-show').onclick = () => { if (!round) return; closePanel(); void playOnePebble(!walking()); };
  $('#gu-walk').onclick = () => { closePanel(); leaveHello(); startWalk(); };
  $('#gu-test').onclick = () => talk('welcome');
  $('#gu-tour').onclick = () => { closePanel(); leaveHello(); void startTour('game'); };
  $('#gu-add').onclick = async () => {
    if (!settings.privacy) { ($('#gu-sec-privacy') as HTMLDetailsElement).open = true; $('#gu-privacy-state').scrollIntoView({ block: 'center' }); return; }
    closePanel();
    leaveHello();
    if (walking()) stopWalk(false);
    round = null;
    await meetNew();
    startRound(true);
  };
  const limit = (k: keyof Limits) => (e: Event) => {
    const v = (e.target as HTMLSelectElement).value;
    settings.limits = { ...settings.limits, [k]: v === 'growing' ? 'growing' : Number(v) };
    save();
    renderGrownups();
  };
  $('#gu-sitting').onchange = limit('sitting');
  $('#gu-daily').onchange = limit('daily');
  $('#gu-rest').onchange = limit('rest');
  $('#gu-end').onchange = limit('endOfDay');
  $('#gu-after').onchange = e => {
    settings.limits = { ...settings.limits, afterRest: (e.target as HTMLSelectElement).value as 'child' | 'grown-up' };
    save();
    renderGrownups();
  };
  $('#gu-remember').onchange = e => {
    const on = (e.target as HTMLInputElement).checked;
    if (on && !settings.privacy) { (e.target as HTMLInputElement).checked = false; ($('#gu-sec-privacy') as HTMLDetailsElement).open = true; $('#gu-privacy-state').scrollIntoView({ block: 'center' }); return; }
    settings.remember = on;
    save();
    renderNextChoice();
  };
  $('#gu-privacy-ok').onclick = () => { settings.privacy = Date.now(); save(); renderGrownups(); };
  $('#gu-pin-set').onclick = async () => {
    const a = await typePin('A new PIN (4 to 8 digits)');
    if (!a || a.length < 4) return;
    const b = await typePin('The same PIN again');
    if (a === b) { settings.pin = pinHash(a); save(); }
    renderGrownups();
  };
  $('#gu-pin-clear').onclick = () => { settings.pin = null; save(); renderGrownups(); };
  $('#gu-palette').onchange = e => { settings.palette = (e.target as HTMLSelectElement).value as PaletteName; setPebbles(settings.palette); save(); renderBoard(); renderJar(); renderNarrators(); };
  $('#gu-avatars').onchange = e => { settings.avatar = Number((e.target as HTMLInputElement).value); save(); showAvatar(); };
  $('#gu-dots').onchange = e => { settings.dots = (e.target as HTMLInputElement).checked; save(); renderBoard(); renderJar(); };
  $('#gu-lang').onchange = e => {
    settings.lang = (e.target as HTMLSelectElement).value as Lang;
    document.documentElement.lang = settings.lang;
    save(); renderPath(); renderGrownups();
  };
  $('#gu-narrator').onchange = e => { settings.narrator = (e.target as HTMLSelectElement).value; setNarrator(settings.narrator); save(); renderGrownups(); };
  $('#gu-synth').onchange = e => {
    const v = (e.target as HTMLSelectElement).value;
    settings.synthVoice = { ...settings.synthVoice, [settings.lang]: v || undefined };
    setSynthVoices(settings.synthVoice);
    save();
  };
  $('#gu-voice').onchange = e => { settings.voice = (e.target as HTMLInputElement).checked; setVoice(settings.voice); save(); };
  wireRecord();
}

// ---------- the walk-through: every lesson, without touching the child's record ----------

let autoplay = false;

function startWalk() {
  if (!walking()) childProgress = progress;
  progress = { ...progress, history: [] };
  $('#walk').hidden = false;
  app.classList.add('walking');
  const sel = $('#walk-lesson') as HTMLSelectElement;
  sel.replaceChildren(...LESSONS.map((l, i) => {
    const o = document.createElement('option');
    o.value = String(i);
    o.textContent = `${l.id} · ${l.shape.rows}×${l.shape.cols} · ${l.holes} wells${l.focus && l.focus !== 'full-house' ? ' · new: ' + l.focus : ''}`;
    return o;
  }));
  jumpTo(progress.lesson);
}

function stopWalk(restart = true) {
  autoplay = false;
  if (childProgress) progress = childProgress;
  childProgress = null;
  $('#walk').hidden = true;
  app.classList.remove('walking');
  renderJar();
  if (restart) startRound(true);
}

function renderWalk() {
  if (!walking()) return;
  ($('#walk-lesson') as HTMLSelectElement).value = String(progress.lesson);
  $('#walk-state').textContent = `clean ${progress.streak}/${lesson().cleanToPass}`;
}

async function playGarden() {
  autoplay = !autoplay;
  $('#walk-garden').textContent = autoplay ? 'Stop' : 'Fill the garden';
  while (autoplay && round && !round.finished) {
    await playOnePebble(false);
    await sleep(500);
  }
  autoplay = false;
  $('#walk-garden').textContent = 'Fill the garden';
}

function wireWalk() {
  $('#walk-prev').onclick = () => jumpTo(progress.lesson - 1);
  $('#walk-next').onclick = () => jumpTo(progress.lesson + 1);
  $('#walk-lesson').onchange = e => jumpTo(Number((e.target as HTMLSelectElement).value));
  $('#walk-one').onclick = () => { void playOnePebble(false); };
  $('#walk-garden').onclick = () => { void playGarden(); };
  $('#walk-wrong').onclick = () => {
    // Show what a wrong pebble looks like: a colour the well cannot take.
    if (!round || round.busy || round.finished) return;
    const m = nextMove();
    if (!m) return;
    const s = round.puzzle.shape;
    const wrong = Array.from({ length: s.n }, (_, k) => k + 1).find(k => k !== m.value && conflicts(s, round!.cells, m.cell, k).length) ?? (m.value % s.n) + 1;
    round.held = wrong;
    renderTray();
    void placeAt(m.cell);
  };
  $('#walk-exit').onclick = () => stopWalk();
}

// ---------- the tour: the whole path, then what is underneath ----------

interface TourStep {
  title: Record<'en' | 'ru', string>;
  line: LineId;
  lesson?: () => number;
  /** Fill the garden, one pebble every so many ms. */
  fill?: number;
  magic?: boolean;
  rules?: boolean;
  figure?: Record<'en' | 'ru', string> & { key: 'rules' | 'csp' | 'count' };
}

function tourTitle(i: number): string {
  const l = labels(settings.lang);
  return l ? l.tourTitles[i] : TOUR[i].title[settings.lang as 'en' | 'ru'];
}

function tourFigure(step: TourStep): string | undefined {
  if (!step.figure) return undefined;
  const l = labels(settings.lang);
  return l ? l.tourFigures[step.figure.key] : step.figure[settings.lang as 'en' | 'ru'];
}

const firstWith = (f: (l: Lesson) => boolean) => Math.max(0, LESSONS.findIndex(f));
const lastWith = (f: (l: Lesson) => boolean) => LESSONS.reduce((at, l, i) => (f(l) ? i : at), 0);

const TOUR: TourStep[] = [
  { title: { en: 'A walk through the garden', ru: 'Прогулка по саду' }, line: 'tour.intro', lesson: () => 0, fill: 900 },
  { title: { en: 'Here you learn: who is missing (a full house)', ru: 'Здесь учатся: кого не хватает («фулл-хаус»)' },
    // The line just before the square: colours first, then structure, as on the path.
    line: 'tour.missing', lesson: () => lastWith(l => l.chapter === 0 && l.shape.n === 3), fill: 650 },
  { title: { en: 'Here you learn: rows and towers, the hidden single', ru: 'Здесь учатся: ряды и башни, скрытый одиночка' },
    line: 'tour.square', lesson: () => firstWith(l => l.chapter === 1 && l.focus === 'hidden-line'), fill: 750 },
  { title: { en: 'Here you learn: rooms, a hidden single in a room', ru: 'Здесь учатся: комнаты, скрытый одиночка в комнате' },
    line: 'tour.rooms', lesson: () => firstWith(l => l.chapter === 2 && l.focus === 'hidden-box'), fill: 600 },
  { title: { en: 'Here you learn: the naked single', ru: 'Здесь учатся: голый одиночка' },
    line: 'tour.naked', lesson: () => firstWith(l => l.chapter === 3 && l.focus === 'naked'), fill: 380 },
  { title: { en: 'Here you learn: a real Sudoku', ru: 'Здесь учатся: настоящее судоку' },
    line: 'tour.garden', lesson: () => LESSONS.length - 1, fill: 90 },
  { title: { en: 'Here you learn: symmetry', ru: 'Здесь учатся: симметрия' }, line: 'tour.magic', magic: true },
  { title: { en: 'Under the hood: four rules', ru: 'Под капотом: четыре правила' }, line: 'tour.rules', rules: true,
    figure: { key: 'rules', en: 'one pebble per well · each colour once per row · per tower · per room', ru: 'один камешек в ямке · каждый цвет по разу в ряду · в башне · в комнате' } },
  { title: { en: 'Under the hood: constraints and SAT', ru: 'Под капотом: ограничения и SAT' }, line: 'tour.csp',
    figure: { key: 'csp', en: '81 wells × 9 colours = 729 yes-or-no questions\n4 rules × 81 = 324 constraints, each met exactly once', ru: '81 ямка × 9 цветов = 729 вопросов «да или нет»\n4 правила × 81 = 324 ограничения, каждое ровно один раз' } },
  { title: { en: 'Counting every garden', ru: 'Сколько всего садов' }, line: 'tour.count',
    figure: { key: 'count', en: '6 670 903 752 021 072 936 960 full gardens (Felgenhauer & Jarvis, 2005)\n5 472 730 538 essentially different (Russell & Jarvis, 2006)', ru: '6 670 903 752 021 072 936 960 полных садов (Фельгенхауэр и Джарвис, 2005)\n5 472 730 538 по-настоящему разных (Рассел и Джарвис, 2006)' } },
  { title: { en: 'Now: play!', ru: 'А теперь — играть!' }, line: 'tour.end' },
];

let tourRun = 0;
let stepToken = 0;
let skipStep: (() => void) | null = null;
let tourFrom: 'hello' | 'game' = 'game';

async function fillGarden(gap: number, alive: () => boolean) {
  await sleep(1200);
  while (alive() && round && !round.finished) {
    await playOnePebble(false);
    await sleep(gap);
  }
}

/** A row, then a tower, then a room glow; then one well and all three. */
async function showRules(alive: () => boolean) {
  if (!round) return;
  const s = round.puzzle.shape;
  const mid = Math.floor(s.n / 2);
  const well = mid * s.cols + mid;
  await sleep(2600);
  for (const kind of ['row', 'col', 'box'] as UnitKind[]) {
    if (!alive()) return;
    spotlight(unitCells(s, kind, kind === 'box' ? boxOf(s, well) : mid), 'lit', 2400);
    await sleep(2800);
  }
  if (!alive()) return;
  spotlight(units(s).filter(u => u.cells.includes(well)).flatMap(u => u.cells), 'lit', 4000);
  spotlight([well], 'target', 4000);
}

async function startTour(from: 'hello' | 'game') {
  const run = ++tourRun;
  tourFrom = from;
  autoplay = false;
  if (!walking()) childProgress = progress;
  progress = { ...progress, history: [] };
  touring = true;
  renderScore();
  $('#walk').hidden = true;
  $('#next').hidden = true;
  $('#tour').hidden = false;
  app.classList.add('walking', 'touring');
  for (let i = 0; i < TOUR.length; i++) {
    if (run !== tourRun) return;
    const step = TOUR[i];
    const tok = ++stepToken;
    const alive = () => run === tourRun && tok === stepToken;
    $('#tour-step').textContent = `${i + 1} / ${TOUR.length}`;
    $('#tour-title').textContent = tourTitle(i);
    const fig = tourFigure(step);
    $('#tour-figure').textContent = fig ?? '';
    $('#tour-figure').hidden = !fig;
    if (step.lesson) {
      progress = { ...progress, lesson: step.lesson(), streak: 0, returnTo: null };
      startRound(true);
    }
    const skipped = new Promise<void>(r => { skipStep = r; });
    const work = (async () => {
      const said = step.magic
        ? new Promise<void>(done => pebbleMagic(done, step.line))
        : talk(step.line);
      // Without a voice, leave time to read.
      const reading = sleep(1500 + text(step.line, settings.lang).length * 45);
      if (step.fill) await fillGarden(step.fill, alive);
      if (step.rules) await showRules(alive);
      await Promise.all([said, reading]);
      if (alive()) await sleep(1000);
    })();
    await Promise.race([work, skipped]);
  }
  if (run === tourRun) endTour(false);
}

function endTour(silence: boolean) {
  tourRun++;
  stepToken++;
  skipStep?.();
  touring = false;
  renderScore();
  $('#tour').hidden = true;
  app.classList.remove('walking', 'touring');
  if (childProgress) progress = childProgress;
  childProgress = null;
  if (silence) void speak([], settings.lang);
  renderJar();
  renderPath();
  if (tourFrom === 'hello') {
    round = null;
    $('#board').replaceChildren();
    $('#tray').replaceChildren();
    $('#hello').hidden = false;
    started = false;
  } else {
    startRound(true);
  }
}

function wireTour() {
  $('#tour-skip').onclick = () => { stepToken++; skipStep?.(); };
  $('#tour-stop').onclick = () => endTour(true);
}

// ---------- meeting a child ----------

type Panel = '#meet-faces' | '#meet-mic' | '#meet-camera' | '#meet-pick';

function meetPanel(which: Panel | null, yesno = false) {
  for (const id of ['#meet-faces', '#meet-mic', '#meet-camera', '#meet-pick'] as Panel[]) $(id).hidden = id !== which;
  $('#meet-yesno').hidden = !yesno;
}

function yesNo(): Promise<boolean> {
  return new Promise(r => {
    $('#meet-yes').onclick = () => { clack(true); r(true); };
    $('#meet-no').onclick = () => { clack(false); r(false); };
  });
}

function pickFace(list: Child[], ...lines: LineId[]): Promise<Child | 'new' | 'guest'> {
  return new Promise(r => {
    const faces = [...list, 'new' as const, 'guest' as const].map(c => {
      const f = faceEl(c);
      f.onclick = () => { clack(true); r(c); };
      return f;
    });
    $('#meet-faces').replaceChildren(...faces);
    meetPanel('#meet-faces');
    void talk(...(lines.length ? lines : ['who.ask' as LineId]));
  });
}

function pickPebble(): Promise<number> {
  return new Promise(r => {
    $('#meet-pick').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', pebble(settings.palette, k).name);
      b.append(pebbleEl(k));
      b.onclick = () => { clack(true); r(k); };
      return b;
    }));
    meetPanel('#meet-pick');
  });
}

/** Meet whoever is playing; afterwards `current` is that child or null (a guest). */
async function meet(): Promise<void> {
  const list = kids();
  if (!list.length) return meetNew();
  asking = true;
  $('#meet').hidden = false;
  const who = await pickFace(list);
  await met(who, 'met.before');
}

/**
 * Coming back: a greeting for the time of day, "can you remind me your
 * name?", and the faces. Asked after a supervisor leaves the panel without
 * choosing a child, and after five minutes without a touch.
 */
async function login(): Promise<void> {
  if (asking) return;
  asking = true;
  save();
  const before = current?.id ?? null;
  const guestBefore = guestNo;
  const h = new Date().getHours();
  const greet: LineId = h >= 5 && h < 12 ? 'greet.morning' : h >= 12 && h < 18 ? 'greet.afternoon' : h >= 18 && h < 22 ? 'greet.evening' : 'greet.hello';
  $('#meet').hidden = false;
  const who = await pickFace(kids(), greet, kids().length ? 'name.remind' : 'who.ask', ...(before === null ? ['guest.warn' as LineId] : []));
  // A guest within the fifteen minutes finds the garden still here.
  const guestOn = who === 'guest' && before === null && guestNo === guestBefore;
  await met(who, 'back.again', guestOn ? 'guest.on' : 'remember.no');
  lastTouch = Date.now();
  // The pause was not being stuck: the 25 seconds before a hint start again.
  if (round) { round.lastAction = performance.now(); round.idleHinted = false; }
  // The same child (or guest) goes on with the garden in play; someone else starts afresh.
  if ((current?.id ?? null) !== before || (!current && guestNo !== guestBefore) || !round) startRound(true);
}

async function met(who: Child | 'new' | 'guest', line: LineId, asGuest: LineId = 'remember.no'): Promise<void> {
  if (who === 'new') return meetNew();
  meetPanel(null);
  if (who === 'guest') {
    useChild(null);
    await talk(asGuest);
  } else {
    useChild(who);
    const url = await nameUrl(who.id);
    await talk(...(url ? [{ clip: url }] : []), line);
  }
  $('#meet').hidden = true;
  asking = false;
}

/** The child says their name; null when they did not, or cannot (no microphone). */
async function askName(): Promise<Blob | null> {
  for (let tries = 0; tries < 3; tries++) {
    meetPanel(null);
    await talk(tries ? 'name.again' : 'name.ask');
    meetPanel('#meet-mic');
    const mic = $('#meet-mic');
    const tapped = new Promise<void>(r => { mic.onclick = () => r(); });
    const heard = await listenForName(tapped, x => mic.style.setProperty('--level', x.toFixed(2)));
    mic.style.setProperty('--level', '0');
    if (!heard) { meetPanel(null); await talk('name.nomic'); return null; }
    const u = URL.createObjectURL(heard);
    meetPanel(null, true);
    void talk({ clip: u }, 'name.check');
    const yes = await yesNo();
    URL.revokeObjectURL(u);
    if (yes) return heard;
  }
  return null;
}

/** A picture, if the child wants one (asked first unless `ask` is false). */
async function askPicture(ask = true): Promise<string | undefined> {
  if (ask) {
    meetPanel(null, true);
    void talk('picture.ask');
    if (!(await yesNo())) return undefined;
  }
  const video = $('#meet-video') as HTMLVideoElement;
  const img = $('#meet-photo') as HTMLImageElement;
  for (let tries = 0; tries < 2; tries++) {
    img.hidden = true;
    video.hidden = false;
    meetPanel('#meet-camera');
    const stream = await openCamera(video);
    if (!stream) return undefined;
    await Promise.all([talk('picture.smile'), sleep(3200)]);
    const shot = snap(video);
    stream.getTracks().forEach(t => t.stop());
    if (!shot) return undefined;
    img.src = shot;
    img.hidden = false;
    video.hidden = true;
    meetPanel('#meet-camera', true);
    void talk('picture.check');
    if (await yesNo()) return shot;
  }
  return undefined;
}

/** Someone new: may I remember you? Then a name, a picture or a pebble. */
async function meetNew(): Promise<void> {
  asking = true;
  $('#meet').hidden = false;
  meetPanel(null, true);
  void talk('remember.ask');
  if (!(await yesNo())) {
    meetPanel(null);
    useChild(null);
    await talk('remember.no');
    $('#meet').hidden = true;
    asking = false;
    return;
  }
  const child: Child = { id: `c${Date.now().toString(36)}`, created: Date.now(), hasName: false };
  const name = await askName();
  child.photo = await askPicture();
  if (!child.photo) {
    void talk('pebble.ask');
    child.pebble = await pickPebble();
  }
  if (name) {
    try { await keepName(child.id, name); child.hasName = true; } catch { /* no IndexedDB: no name kept */ }
  }
  saveChildren([...kids(), child]);
  // A guest who wants to be remembered keeps the garden's place on the path.
  if (!current && !walking()) saveChildProgress(child.id, { ...(childProgress ?? progress), history: [] });
  useChild(child);
  $('#meet-faces').replaceChildren(faceEl(child));
  meetPanel('#meet-faces');
  const said = child.hasName ? await nameUrl(child.id) : undefined;
  await talk(...(said ? [{ clip: said }] : []), 'nice.meet');
  $('#meet').hidden = true;
  asking = false;
}

// ---------- start ----------

$('#bubble-say').addEventListener('click', () => { void speak(lastSaid, settings.lang); });
wireHold($('#sleep-again'), async () => { if (await supervisor()) wake(true); });
$('#rest-over').onclick = () => wake(false);
wireGrownups();
wireWalk();
wireTour();
renderJar();
renderPath();
renderScore();
$('#hello-privacy').innerHTML = PRIVACY_NOTE;
void loadManifest();
// The studio made a narration recorded here the default on this device.
window.addEventListener('storage', e => {
  if (e.key !== STORE) return;
  try {
    const n = JSON.parse(e.newValue ?? '{}').settings?.narrator;
    if (typeof n === 'string' && n !== settings.narrator) { settings.narrator = n; setNarrator(n); }
  } catch { /* not ours */ }
});
// Back from the studio: what was just recorded can be chosen and heard.
window.addEventListener('focus', () => {
  void loadManifest().then(() => { if (!$('#grownups').hidden) { renderNarrators(); renderVoices(); } });
});
try {
  speechSynthesis.getVoices();
  // The browser's voices arrive late; the voice choice lists them once they do.
  // Only that part of the panel changes, so nothing a supervisor is doing there is undone.
  speechSynthesis.addEventListener('voiceschanged', () => { if (!$('#grownups').hidden) renderVoices(); });
} catch { /* none */ }

const hello = $('#hello');
let started = false;
/** Something started from the panel on the welcome screen: the welcome steps aside. */
function leaveHello() {
  started = true;
  hello.hidden = true;
}
$('#hello-play').addEventListener('click', async () => {
  if (started) return;
  started = true;
  hello.hidden = true;
  if (settings.remember) {
    await meet();
    begin();
    return;
  }
  void talk(forPalette('welcome', settings.palette, settings.lang));
  setTimeout(begin, 2600);
});

/** Start playing, unless the pebbles are still asleep (a rest, or the day's limit). */
function begin() {
  const c = clockOf(progress);
  const rest = whenToRest(progress, limitsNow(), c.sitting, c.today);
  if (rest === 'go') startRound(true); else goodbye(rest);
}
$('#hello-tour').addEventListener('click', () => {
  if (started) return;
  hello.hidden = true;
  void startTour('hello');
});
// Once, for a grown-up: may the game offer to remember children?
$('#hello-allow').hidden = settings.remember !== null;
$('#allow-yes').onclick = () => { settings.remember = true; settings.privacy = Date.now(); save(); $('#hello-allow').hidden = true; };
$('#allow-no').onclick = () => { $('#hello-allow').hidden = true; };
$('#hello-pebbles').replaceChildren(...[1, 2, 3].map(k => pebbleEl(k)));

// A plain anchor such as #l40 opens lesson 40 directly (for grown-ups and
// screenshots); #l40-dots shows the dots, #l40-munsell the Munsell set;
// #walk opens the walk-through, #tour the tour.
const deep = /^#(?:l(\d+))?(-dots)?(-munsell)?(walk|tour)?$/.exec(location.hash);
if (deep && location.hash.length > 1) {
  started = true;
  hello.hidden = true;
  if (deep[2]) settings.dots = true;
  if (deep[3]) { settings.palette = 'munsell'; setPebbles('munsell'); }
  const at = deep[1] ? Math.min(LESSONS.length - 1, Number(deep[1])) : null;
  if (deep[4] === 'tour') {
    void startTour('hello');
  } else if (deep[4]) {
    // The walk-through keeps the child's record apart, so jump inside it.
    startWalk();
    if (at !== null) jumpTo(at);
  } else {
    if (at !== null) progress = { ...progress, lesson: at, furthest: Math.max(progress.furthest, at) };
    startRound(true);
  }
}
