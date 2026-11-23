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
 * Grown-ups hold their button for a second: settings, the record, and a
 * walk-through that lets a grown-up step through every lesson without
 * touching the child's own progress.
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
 */

import './style.css';
import { CHAPTERS, LESSONS, type Lesson, expectedSeconds } from './curriculum';
import { type Cells, type Shape, type UnitKind, boxOf, colOf, conflicts, isComplete, rowOf, size, units } from './grid';
import { swapColours } from './generate';
import { puzzleFor } from './lessonPuzzle';
import { type Child, forgetChild, keepName, listenForName, loadChildProgress, loadChildren, nameUrl, openCamera, saveChildProgress, saveChildren, snap } from './children';
import { type Attempt, type Progress, type ProgressEvent, freshProgress, predictedSeconds, record, sessionBudget, shouldRest } from './mastery';
import { type PaletteName, pebble } from './palette';
import type { Puzzle } from './puzzle';
import { rng } from './random';
import { type Move, type Technique, findMoves } from './solver';
import { type Said, browserVoices, clack, loadManifest, recordedCount, setVoice, speak } from './voice';
import { type Lang, type LineId, LINE_IDS, text, variant } from './words';

// ---------- persisted state ----------

interface Settings {
  palette: PaletteName; dots: boolean; lang: Lang; voice: boolean;
  /** A grown-up allowed the game to offer to remember children (null: not asked yet). */
  remember: boolean | null;
}
const STORE = 'pebble-sudoku-v1';

function load(): { progress: Progress; settings: Settings } {
  const fallback = { progress: freshProgress(), settings: { palette: 'okabe-ito' as PaletteName, dots: false, lang: 'en' as Lang, voice: true, remember: null as boolean | null } };
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return { progress: { ...fallback.progress, ...v.progress }, settings: { ...fallback.settings, ...v.settings } };
  } catch { return fallback; }
}

const loaded = load();
const settings = loaded.settings;
/** The guest's progress: whoever plays without being remembered. */
let guest = loaded.progress;
let progress = guest;
/** The child playing now, when they wanted to be remembered. */
let current: Child | null = null;
setVoice(settings.voice);

/** While a grown-up walks through, the child's own progress waits here. */
let childProgress: Progress | null = null;
const walking = () => childProgress !== null;

function save() {
  const mine = childProgress ?? progress;
  if (current) saveChildProgress(current.id, mine); else guest = mine;
  try {
    localStorage.setItem(STORE, JSON.stringify({ progress: guest, settings }));
  } catch { /* private window */ }
}

function useChild(c: Child | null) {
  current = c;
  progress = c ? { ...freshProgress(), ...(loadChildProgress<Progress>(c.id) ?? {}) } : guest;
  save();
  renderJar();
  renderPath();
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
}

let round: Round | null = null;
let sessionMs = 0;
let seed = Date.now() % 1e9;
let toldHowToPut = false;
/** The tour is playing itself: no praise, no records, no hints. */
let touring = false;

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const app = $('#app');

let lastSaid: Said[] = [];

/** Show and say; settles when it has been said (or something else is). */
function talk(...items: Said[]): Promise<void> {
  const ids = items.filter((x): x is LineId => typeof x === 'string');
  lastSaid = items;
  $('#bubble-text').textContent = ids.map(id => text(id, settings.lang)).join(' ');
  $('#bubble-text').dataset.ids = ids.join(' ');
  const b = $('#bubble');
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
  return speak(items, settings.lang);
}

const lesson = () => LESSONS[progress.lesson];
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

// ---------- pebbles ----------

const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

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
  for (const ch of CHAPTERS) {
    const group = document.createElement('div');
    group.className = 'chapter' + (ch.index === cur.chapter ? ' here' : '');
    group.title = settings.lang === 'en' ? ch.name : ch.nameRu;
    LESSONS.forEach((l, i) => {
      if (l.chapter !== ch.index) return;
      const s = document.createElement('span');
      s.className = 'stone' + (i < progress.furthest ? ' lit' : '') + (i === progress.lesson ? ' now' : '');
      if (i === progress.lesson) {
        for (let k = 0; k < cur.cleanToPass; k++) {
          const d = document.createElement('i');
          if (k < progress.streak) d.className = 'got';
          s.append(d);
        }
      }
      group.append(s);
    });
    path.append(group);
  }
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
function wirePile(pile: HTMLElement, k: number) {
  pile.addEventListener('pointerdown', down => {
    if (!round || round.busy || pile.hasAttribute('disabled')) return;
    down.preventDefault();
    const x0 = down.clientX, y0 = down.clientY;
    let float: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      if (!float && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) {
        float = pebbleEl(k, 'floating');
        document.body.append(float);
        if (round && round.held !== k) { round.held = k; renderTray(); $('#board').classList.add('awaiting'); }
      }
      if (float) float.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    };
    const up = (e: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (!float) { hold(k); return; }
      const rect = float.getBoundingClientRect();
      float.remove();
      const well = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('.well') as HTMLElement | null;
      if (well && round) void placeAt(Number(well.dataset.i), rect);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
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
    const move = findMoves(s, r.cells).find(m => m.cell === i);
    if (start) await fly(k, start, target, false);
    r.busy = false;
    if (round !== r) return;
    r.cells[i] = k;
    clack(true);
    if (pebblesLeft(k) === 0) r.held = 0;
    renderBoard();
    cellEl(i).classList.add('landed');
    if (isComplete(s, r.cells)) { finish(); return; }
    if (!touring && move && (move.technique !== 'full-house' || Math.random() < 0.3) && Math.random() < 0.55) talk(variant(`praise.${ideaOf(move.technique)}`));
    maybeIntroduce();
    return;
  }
  r.mistakes++;
  r.triesAt.set(i, (r.triesAt.get(i) ?? 0) + 1);
  const no = conflicts(s, r.cells, i, k);
  if (no.length) {
    const j = no[0];
    const kind: UnitKind = rowOf(s, j) === rowOf(s, i) && s.cols === s.n ? 'row' : colOf(s, j) === colOf(s, i) && s.rows === s.n ? 'col' : 'box';
    spotlight(unitCells(s, kind, kind === 'row' ? rowOf(s, i) : kind === 'col' ? colOf(s, i) : boxOf(s, i)), 'lit', 2600);
    spotlight(no, 'says-no', 2600);
    talk(kind === 'row' ? 'no.row' : kind === 'col' ? 'no.tower' : 'no.room');
  } else {
    talk('no.other');
  }
  if (start) { setTimeout(() => clack(false), 450); await fly(k, start, target, true); }
  r.busy = false;
  if ((r.triesAt.get(i) ?? 0) >= 3) lookHere(i);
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
  if (m.unit) {
    spotlight(unitCells(s, m.unit.kind, m.unit.index), 'lit', 5000);
    talk(m.unit.kind === 'row' ? 'look.row' : m.unit.kind === 'col' ? 'look.tower' : 'look.room');
  } else {
    spotlight(units(s).filter(u => u.cells.includes(m.cell)).flatMap(u => u.cells), 'lit', 5000);
    spotlight([m.cell], 'target', 5000);
    talk('idea.well');
  }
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
  setTimeout(() => {
    if (m.unit) spotlight(unitCells(s, m.unit.kind, m.unit.index), 'lit', 7000);
    else spotlight(units(s).filter(u => u.cells.includes(m.cell)).flatMap(u => u.cells), 'lit', 7000);
    spotlight([m.cell], 'target', 7000);
    if (m.unit) callPile(m.value, 7000);
    // The idea first, then its real name: children take words seriously.
    void talk(!m.unit ? 'idea.well' : m.unit.kind === 'box' ? 'idea.room' : m.unit.kind === 'row' ? 'idea.row' : 'idea.tower',
      m.unit ? 'term.hidden' : 'term.naked');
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
    firstOfLesson, introduced: false, busy: false, finished: false,
  };
  $('#next').hidden = true;
  app.dataset.chapter = String(l.chapter);
  renderPath();
  renderBoard();
  const starts: LineId[] = ['start.line', 'start.square', 'start.rooms4', 'start.rooms6', 'start.garden'];
  if (!touring) void talk(firstOfLesson && l.id.endsWith('.1') ? starts[l.chapter] : variant('start.other'));
  maybeIntroduce();
  renderGrownups();
  renderWalk();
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
    lessonId: l.id, seconds: Math.round(round.activeMs / 1000), mistakes: round.mistakes, shown: round.shown, holes: round.puzzle.holes,
  };
  const before = progress.lesson;
  const r = record(progress, attempt);
  progress = r.progress;
  save();
  $('#board').classList.remove('awaiting');
  $('#board').classList.add('wave');
  setTimeout(() => $('#board').classList.remove('wave'), 1400);
  renderJar(true);
  renderPath();
  tellEvents(r.events, () => {
    if (!walking() && shouldRest(progress, sessionMs / 1000)) { goodbye(); return; }
    startRound(progress.lesson !== before);
  });
}

function tellEvents(events: ProgressEvent[], then: () => void) {
  const lines: LineId[] = [variant('done')];
  let magic = false, lookBack = false;
  for (const e of events) {
    if (e.kind === 'again') lines.push(e.streak === 0 ? 'again.slip' : e.need - e.streak === 1 ? 'again.one' : 'again.two');
    if (e.kind === 'stone') lines.push('stone');
    if (e.kind === 'chapter') { lines.push('chapter'); magic = true; }
    if (e.kind === 'look-back') lookBack = true;
    if (e.kind === 'old-game') lines.push('old-game');
    if (e.kind === 'back-on-track') lines.push('back-on-track');
  }
  talk(...lines);
  const next = () => (lookBack ? showLookBack(then) : then());
  setTimeout(() => (magic ? pebbleMagic(() => showNext(next)) : showNext(next)), 2200);
}

/** A big pebble over the board; the child decides when to go on. */
function showNext(then: () => void) {
  const btn = $('#next');
  btn.hidden = false;
  btn.onclick = () => { btn.hidden = true; then(); };
  if (progress.jar <= 2) setTimeout(() => { if (!btn.hidden) talk('next'); }, 3500);
}

/** Felgenhauer & Jarvis' relabelling, shown: two colours swap everywhere. */
function pebbleMagic(then: () => void, line: LineId = 'magic') {
  if (!round) return then();
  const r = round;
  const a = 1, b = 2;
  void talk(line);
  callPile(a, 7000);
  callPile(b, 7000);
  const solved = r.puzzle.solution.slice();
  const swapped = swapColours(solved, a, b);
  let flip = 0;
  const timer = setInterval(() => {
    if (round !== r) { clearInterval(timer); then(); return; }
    r.cells = flip % 2 ? solved.slice() : swapped.slice();
    renderBoard();
    $('#board').classList.add('magic');
    flip++;
    if (flip === 4) { clearInterval(timer); $('#board').classList.remove('magic'); then(); }
  }, 1700);
}

function showLookBack(then: () => void) {
  const dlg = $('#lookback');
  $('#lookback-board').replaceChildren(pebbleEl(1), pebbleEl(2), pebbleEl(3));
  dlg.hidden = false;
  talk('look-back');
  $('#lookback-ok').onclick = () => { dlg.hidden = true; then(); };
}

function goodbye() {
  progress = { ...progress, sessions: progress.sessions + 1 };
  save();
  round = null;
  $('#sleep').hidden = false;
  talk('sleepy');
}

// ---------- the clock: active time only, and a quiet look-here when idle ----------

setInterval(() => {
  const now = performance.now();
  if (round && !round.finished && !document.hidden) {
    const dt = now - round.lastTick;
    round.activeMs += dt;
    sessionMs += dt;
    if (!walking() && !round.idleHinted && now - round.lastAction > 25000) { round.idleHinted = true; lookHere(); }
  }
  if (round) round.lastTick = now;
}, 500);

// ---------- the grown-ups ----------

function renderGrownups() {
  const l = lesson();
  const hist = (childProgress ?? progress).history.slice(-8).reverse();
  $('#gu-lesson').textContent = `${l.id} · ${CHAPTERS[l.chapter].name} · ${l.shape.rows}×${l.shape.cols}, ${l.holes} wells.${/^\d+ wells\.$/.test(l.note) ? '' : ' ' + l.note}`;
  $('#gu-numbers').textContent =
    `Clean solves in a row: ${progress.streak} of ${l.cleanToPass}. Expected ${expectedSeconds(l)} s; this child ~${predictedSeconds(progress, l)} s. ` +
    `Today ${Math.round(sessionMs / 60000)} of ${sessionBudget(progress.sessions) / 60} min. Sessions so far: ${progress.sessions}. Jar: ${progress.jar}.`;
  $('#gu-voices').textContent =
    `Recorded sentences: English ${recordedCount('en')} of ${LINE_IDS.length}, Russian ${recordedCount('ru')} of ${LINE_IDS.length}. ` +
    `Browser voices: English ${browserVoices('en')}, Russian ${browserVoices('ru')}. ` +
    (recordedCount(settings.lang) + browserVoices(settings.lang) === 0 ? 'Nothing can speak this language here, so the child only sees the words.' : '');
  $('#gu-history').replaceChildren(...hist.map(a => {
    const tr = document.createElement('tr');
    for (const v of [a.lessonId, `${a.holes}`, `${a.seconds} s`, `${a.mistakes}`, `${a.shown}`]) {
      const td = document.createElement('td'); td.textContent = v; tr.append(td);
    }
    return tr;
  }));
  ($('#gu-palette') as HTMLSelectElement).value = settings.palette;
  ($('#gu-dots') as HTMLInputElement).checked = settings.dots;
  ($('#gu-lang') as HTMLSelectElement).value = settings.lang;
  ($('#gu-voice') as HTMLInputElement).checked = settings.voice;
  ($('#gu-remember') as HTMLInputElement).checked = settings.remember === true;
  renderChildrenList();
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

function renderChildrenList() {
  const list = loadChildren();
  $('#gu-who').textContent = current
    ? `Playing now: a remembered child (met ${new Date(current.created).toLocaleDateString()}), at lesson ${LESSONS[(childProgress ?? progress).lesson].id}.`
    : `Playing now: a guest, at lesson ${LESSONS[guest.lesson].id}.` + (list.length ? '' : ' No child is remembered yet.');
  $('#gu-children').replaceChildren(...list.map(c => {
    const box = document.createElement('div');
    box.className = 'gu-child';
    const f = faceEl(c);
    if (current?.id === c.id) f.classList.add('now');
    f.setAttribute('aria-label', 'Hear their name');
    f.onclick = async () => { const url = await nameUrl(c.id); if (url) void talk({ clip: url }); };
    const p = loadChildProgress<Progress>(c.id);
    const at = document.createElement('span');
    at.textContent = `lesson ${LESSONS[p?.lesson ?? 0].id} · jar ${p?.jar ?? 0}`;
    const forget = document.createElement('button');
    forget.className = 'forget';
    forget.textContent = 'Forget';
    forget.onclick = async () => {
      if (!forget.dataset.armed) { forget.dataset.armed = '1'; forget.textContent = 'Tap again to forget'; return; }
      await forgetChild(c.id);
      if (current?.id === c.id) { childProgress = null; useChild(null); }
      renderGrownups();
    };
    box.append(f, at, forget);
    return box;
  }));
}

function jumpTo(index: number) {
  progress = { ...progress, lesson: Math.max(0, Math.min(LESSONS.length - 1, index)), streak: 0, returnTo: null };
  progress.furthest = Math.max(progress.furthest, progress.lesson);
  save();
  startRound(true);
}

function wireGrownups() {
  const btn = $('#gu-open');
  let t = 0;
  const open = () => { renderGrownups(); $('#grownups').hidden = false; };
  btn.addEventListener('pointerdown', () => { t = window.setTimeout(open, 900); btn.classList.add('holding'); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, () => { clearTimeout(t); btn.classList.remove('holding'); });
  btn.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  const close = () => { $('#grownups').hidden = true; };
  $('#gu-close').onclick = close;
  $('#gu-show').onclick = () => { close(); void playOnePebble(!walking()); };
  $('#gu-walk').onclick = () => { close(); startWalk(); };
  $('#gu-test').onclick = () => talk('welcome');
  $('#gu-tour').onclick = () => { close(); void startTour('game'); };
  $('#gu-remember').onchange = e => { settings.remember = (e.target as HTMLInputElement).checked; save(); };
  $('#gu-switch').onclick = async () => {
    close();
    if (walking()) stopWalk();
    round = null;
    await meet();
    startRound(true);
  };
  $('#gu-reset').onclick = () => {
    const b = $('#gu-reset');
    if (b.dataset.armed) {
      childProgress = null; progress = freshProgress(); if (!current) guest = progress; save(); renderJar(); close(); startRound(true);
      delete b.dataset.armed; b.textContent = 'Start over';
      return;
    }
    b.dataset.armed = '1'; b.textContent = 'Tap again to erase all progress';
  };
  $('#gu-palette').onchange = e => { settings.palette = (e.target as HTMLSelectElement).value as PaletteName; save(); renderBoard(); renderJar(); };
  $('#gu-dots').onchange = e => { settings.dots = (e.target as HTMLInputElement).checked; save(); renderBoard(); renderJar(); };
  $('#gu-lang').onchange = e => { settings.lang = (e.target as HTMLSelectElement).value as Lang; save(); renderPath(); renderGrownups(); };
  $('#gu-voice').onchange = e => { settings.voice = (e.target as HTMLInputElement).checked; setVoice(settings.voice); save(); };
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

function stopWalk() {
  autoplay = false;
  if (childProgress) progress = childProgress;
  childProgress = null;
  $('#walk').hidden = true;
  app.classList.remove('walking');
  renderJar();
  startRound(true);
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
  $('#walk-exit').onclick = stopWalk;
}

// ---------- the tour: the whole path, then what is underneath ----------

interface TourStep {
  title: Record<Lang, string>;
  line: LineId;
  lesson?: () => number;
  /** Fill the garden, one pebble every so many ms. */
  fill?: number;
  magic?: boolean;
  rules?: boolean;
  figure?: Record<Lang, string>;
}

const firstWith = (f: (l: Lesson) => boolean) => Math.max(0, LESSONS.findIndex(f));
const lastWith = (f: (l: Lesson) => boolean) => LESSONS.reduce((at, l, i) => (f(l) ? i : at), 0);

const TOUR: TourStep[] = [
  { title: { en: 'A walk through the garden', ru: 'Прогулка по саду' }, line: 'tour.intro', lesson: () => 0, fill: 900 },
  { title: { en: 'Here you learn: who is missing (a full house)', ru: 'Здесь учатся: кого не хватает («фулл-хаус»)' },
    line: 'tour.missing', lesson: () => lastWith(l => l.chapter === 0), fill: 650 },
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
    figure: { en: 'one pebble per well · each colour once per row · per tower · per room', ru: 'один камешек в ямке · каждый цвет по разу в ряду · в башне · в комнате' } },
  { title: { en: 'Under the hood: constraints and SAT', ru: 'Под капотом: ограничения и SAT' }, line: 'tour.csp',
    figure: { en: '81 wells × 9 colours = 729 yes-or-no questions\n4 rules × 81 = 324 constraints, each met exactly once', ru: '81 ямка × 9 цветов = 729 вопросов «да или нет»\n4 правила × 81 = 324 ограничения, каждое ровно один раз' } },
  { title: { en: 'Counting every garden', ru: 'Сколько всего садов' }, line: 'tour.count',
    figure: { en: '6 670 903 752 021 072 936 960 full gardens (Felgenhauer & Jarvis, 2005)\n5 472 730 538 essentially different (Russell & Jarvis, 2006)', ru: '6 670 903 752 021 072 936 960 полных садов (Фельгенхауэр и Джарвис, 2005)\n5 472 730 538 по-настоящему разных (Рассел и Джарвис, 2006)' } },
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
    $('#tour-title').textContent = step.title[settings.lang];
    const fig = step.figure?.[settings.lang];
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

function pickFace(list: Child[]): Promise<Child | 'new' | 'guest'> {
  return new Promise(r => {
    const faces = [...list, 'new' as const, 'guest' as const].map(c => {
      const f = faceEl(c);
      f.onclick = () => { clack(true); r(c); };
      return f;
    });
    $('#meet-faces').replaceChildren(...faces);
    meetPanel('#meet-faces');
    void talk('who.ask');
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
  $('#meet').hidden = false;
  const list = loadChildren();
  if (list.length) {
    const who = await pickFace(list);
    if (who === 'guest') {
      meetPanel(null);
      useChild(null);
      await talk('remember.no');
      $('#meet').hidden = true;
      return;
    }
    if (who !== 'new') {
      meetPanel(null);
      useChild(who);
      const url = await nameUrl(who.id);
      await talk(...(url ? [{ clip: url }] : []), 'met.before');
      $('#meet').hidden = true;
      return;
    }
  }

  meetPanel(null, true);
  void talk('remember.ask');
  if (!(await yesNo())) {
    meetPanel(null);
    useChild(null);
    await talk('remember.no');
    $('#meet').hidden = true;
    return;
  }

  const child: Child = { id: `c${Date.now().toString(36)}`, created: Date.now(), hasName: false };
  let clip: Blob | null = null;
  let url: string | undefined;
  let deaf = false;
  for (let tries = 0; tries < 3 && !clip; tries++) {
    meetPanel(null);
    await talk(tries ? 'name.again' : 'name.ask');
    meetPanel('#meet-mic');
    const mic = $('#meet-mic');
    const tapped = new Promise<void>(r => { mic.onclick = () => r(); });
    const heard = await listenForName(tapped, x => mic.style.setProperty('--level', x.toFixed(2)));
    mic.style.setProperty('--level', '0');
    if (!heard) { deaf = true; break; }
    const u = URL.createObjectURL(heard);
    meetPanel(null, true);
    void talk({ clip: u }, 'name.check');
    if (await yesNo()) { clip = heard; url = u; }
  }
  if (deaf) { meetPanel(null); await talk('name.nomic'); }

  meetPanel(null, true);
  void talk('picture.ask');
  if (await yesNo()) {
    const video = $('#meet-video') as HTMLVideoElement;
    const img = $('#meet-photo') as HTMLImageElement;
    for (let tries = 0; tries < 2 && !child.photo; tries++) {
      img.hidden = true;
      video.hidden = false;
      meetPanel('#meet-camera');
      const stream = await openCamera(video);
      if (!stream) break;
      await Promise.all([talk('picture.smile'), sleep(3200)]);
      const shot = snap(video);
      stream.getTracks().forEach(t => t.stop());
      img.src = shot;
      img.hidden = false;
      video.hidden = true;
      meetPanel('#meet-camera', true);
      void talk('picture.check');
      if (await yesNo()) child.photo = shot;
    }
  }
  if (!child.photo) {
    void talk('pebble.ask');
    child.pebble = await pickPebble();
  }

  if (clip) {
    try { await keepName(child.id, clip); child.hasName = true; } catch { /* no IndexedDB: no name kept */ }
  }
  saveChildren([...loadChildren(), child]);
  useChild(child);
  $('#meet-faces').replaceChildren(faceEl(child));
  meetPanel('#meet-faces');
  await talk(...(url ? [{ clip: url }] : []), 'nice.meet');
  $('#meet').hidden = true;
}

// ---------- start ----------

$('#bubble-say').addEventListener('click', () => { void speak(lastSaid, settings.lang); });
$('#sleep-again').addEventListener('click', () => { $('#sleep').hidden = true; sessionMs = 0; startRound(true); });
wireGrownups();
wireWalk();
wireTour();
renderJar();
renderPath();
void loadManifest();
try { speechSynthesis.getVoices(); } catch { /* none */ }

const hello = $('#hello');
let started = false;
$('#hello-play').addEventListener('click', async () => {
  if (started) return;
  started = true;
  hello.hidden = true;
  if (settings.remember) {
    await meet();
    startRound(true);
    return;
  }
  void talk('welcome');
  setTimeout(() => startRound(true), 2600);
});
$('#hello-tour').addEventListener('click', () => {
  if (started) return;
  hello.hidden = true;
  void startTour('hello');
});
// Once, for a grown-up: may the game offer to remember children?
$('#hello-allow').hidden = settings.remember !== null;
$('#allow-yes').onclick = () => { settings.remember = true; save(); $('#hello-allow').hidden = true; };
$('#allow-no').onclick = () => { $('#hello-allow').hidden = true; };
$('#hello-pebbles').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => pebbleEl(k)));

// A plain anchor such as #l40 opens lesson 40 directly (for grown-ups and
// screenshots); #l40-dots shows the dots, #l40-munsell the Munsell set;
// #walk opens the walk-through, #tour the tour.
const deep = /^#(?:l(\d+))?(-dots)?(-munsell)?(walk|tour)?$/.exec(location.hash);
if (deep && location.hash.length > 1) {
  started = true;
  hello.hidden = true;
  if (deep[2]) settings.dots = true;
  if (deep[3]) settings.palette = 'munsell';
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
