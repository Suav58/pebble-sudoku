# Pebble Sudoku

**Version 0.0.1: preliminary.** A sibling of *Sudoku Symmetry Explorer*,
for a child who cannot read yet. The child gets 81 pebbles, nine of each of
nine colours, and a long, slow path that starts with "which one of three is
missing?" and ends, weeks later, on a real 9×9 Sudoku with 33 pebbles given.

No digits, no words to read, no score, no clock on the screen. The child
hears every sentence (English or Russian, slowly) and can tap the speaker to
hear it again. A grown-up holds the small *Grown-ups* button for a second to
open the settings, the record and the walk-through.

## The tour

*Watch the walk through the garden* on the first screen (or *Watch the
tour* for grown-ups, or `#tour` at the end of the address) plays the whole
path by itself in about four minutes: a line, a small square, rooms, the
big garden filling up, the pebble magic, then what lies underneath:

1. who is missing: a **full house**;
2. rows and towers: a **hidden single**;
3. rooms: a hidden single in a room;
4. the **naked single**;
5. a real Sudoku, 81 pebbles;
6. **symmetry**: two colours swap and the garden is still right;
7. the four rules (one pebble per well; each colour once per row, tower,
   room);
8. these as a **constraint satisfaction problem**: 729 yes-or-no questions
   for a **SAT solver**, 324 constraints each met exactly once (exact cover);
9. the count: 6 670 903 752 021 072 936 960 full grids (Felgenhauer &
   Jarvis), 5 472 730 538 essentially different (Russell & Jarvis).

*Skip ›* moves to the next part, *Stop the tour* goes back. The tour never
touches anyone's progress.

The ideas keep their real names in the game too: when a lesson first shows
a hidden or a naked single, the voice says what Sudoku solvers call it.
Children take words seriously; there is no reason to give them smaller ones.

## Meeting the child

The child is met, not registered, and the grown-up is a companion, not a
supervisor. Once, on the first screen, a grown-up may *Allow* the game to
offer remembering (or switch it any time in the grown-ups' panel). After
that, the child decides, every time:

- "May I remember you? … Tap yes or no." Two big pebbles: a green yes, a
  grey no. Nothing has to be read.
- **No**: "Then I will be blind, deaf and forgetful. Next time I will ask
  your name again, and you do not have to answer." The child plays as a
  guest.
- **Yes**: "Tell me your name." The game listens while a pebble glows (it
  stops by itself a moment after the child stops speaking), then plays the
  name back in the child's own voice: "Is that your name?" Three tries.
- "Shall I take a picture of you?" If yes, the camera counts down and shows
  the picture: "Do you like this picture?" If not, the child picks a
  pebble of their own as their sign.
- "[their own name] … Nice to meet you!"

Next time the first thing is the faces: every remembered child, a dashed
**+** for someone new, and a closed eye for "just play, don't remember me".
The child finds themselves and taps; the game says their name in their own
voice and goes on where they stopped. Each child has their own path, jar
and pace.

The name is **never turned into text**, and nothing is recognised by a
machine: the child recognises themselves. Speech recognition of a
five-year-old saying a name works badly, worse with accents and in Russian,
and in Chrome it would send the child's voice to Google. Here everything
(names in IndexedDB, pictures and progress in localStorage) stays in this
browser, on this device. The grown-ups' panel lists the children and can
forget any of them.

Without a microphone or camera (refused, absent, or inside the claude.ai
preview, which refuses both) the game says "My ears do not work here" and
the child picks a pebble instead.

## How the child plays

- **Moving a pebble:** tap a pile, then tap a well; the pebble flies there.
  Or drag the pebble from its pile onto a well. While a pebble is in hand,
  the empty wells breathe, so the next step shows without words.
- **A wrong pebble** flies to the well, wobbles and rolls back. The pebble
  that says "no" glows, and so does its row, tower or room.
- **Nothing moves on by itself.** After a full garden a big green pebble
  with an arrow waits over the board until the child taps it. The only
  thing time does: after 25 seconds without a move, the row, tower or room
  that answers next glows ("Look at this room"). The pebble is never put in
  for the child.
- **Piles** are counted (nine of each colour, a pile can run out) only once
  the board has rooms. On a line or a small square, an empty pile would give
  the answer away, so the piles there never run out.

## For grown-ups

Hold *Grown-ups* for a second:

- **Walk through the lessons:** a bar at the bottom to pick any of the 61
  lessons, put in one pebble, show a wrong pebble, or fill the whole garden.
  Everything the child would see after a garden happens too: the jar, the
  stones, the pebble magic at a chapter's end. The child's own progress is
  set aside and comes back when you press *Back to the child's game*.
  `#walk` (or `#l40walk`) at the end of the address opens it directly.
- **Put one pebble in:** help for a stuck child (counted as help, so that
  garden is not clean).
- **Children:** who is playing now, every remembered child (tap a face to
  hear their name), *Forget*, *Who is playing?*, and whether the game may
  offer to remember.
- **Watch the tour.**
- **Voice:** which sentences are recorded, how many browser voices exist,
  and *Test the voice*. Pebble colours, dots, language.

## Voice and recordings

The child hears, in this order of preference: a **recorded sentence**, the
**browser's voice**, or nothing (the words stay on screen). Browser voices
are unreliable: Chrome on Linux has none unless speech-dispatcher is
installed, and some embedded pages refuse speech.

All the speech is 69 fixed sentences per language (`src/words.ts`;
`RECORDING_SCRIPT.md` lists them with when the child hears each). No colour
is ever named, because the pebble that matters glows instead. So nothing is
pieced together from fragments, and every sentence can be recorded whole.

Recording:

1. `npm run dev`, open `/studio.html` (the microphone works on localhost).
2. Choose the language, then *Choose the folder public/audio* (Chrome and
   Edge write straight into it; other browsers download each file instead).
3. For each sentence press **R**, read, press **R** again; it plays back.
   **↓** goes to the next sentence. Re-record any time.
4. Files land in `public/audio/<en|ru>/<sentence>.webm`, and
   `public/audio/manifest.json` is updated.

Recordings cleaned up or re-voiced elsewhere (an accent smoothed by an AI
voice tool, say) only have to keep their file names. Put them back into
`public/audio/<lang>/` as .webm, .ogg, .mp3, .m4a or .wav and run
`npm run audio-manifest`, which also lists any sentence still missing.
The Russian sentences avoid gendered verb forms, so any reader fits any
child.

## The teaching, in three answers

**Split into lessons?** Yes: 61 lessons in 5 chapters, one new thing at a
time: a longer line, a new board, a new idea, or a few more wells, never
two at once.

| Chapter | Board | What is new |
|---|---|---|
| Who is missing? | a line of 3, 4, 5, 6, 7, 9 | one empty well: which colour is missing (the *full house*) |
| Little squares | 3×3, rows and "towers" | two directions at once; then *where can blue go in this row?* (hidden single in a line) |
| Four rooms | 4×4, 2×2 rooms | rooms; *where can red go in this room?* (hidden single in a box) |
| Six rooms | 6×6, 2×3 rooms | the box, line and naked ideas, each in a puzzle that really **needs** it |
| The big garden | 9×9, all 81 pebbles | the same ideas again, up to 48 wells |

The order of the ideas is the child's, not the textbook's: the hidden single
in a room (one colour, one room: Berthier's *bn* space) comes before the
naked single (one well, all colours: *rc* space), because "where can the red
one go?" is a question a five-year-old can hold, and "what can go here?"
needs all colours held at once.

**Tell them they are making progress?** Yes, all the time, and never as a
score:

- every finished garden drops a pebble into the **jar** (top right). It never
  empties;
- every passed lesson lights a **stepping stone** on the path (top). The
  current stone shows little dots for the clean solves still needed;
- the voice praises what the child *did* ("you looked at the whole room"),
  never what the child *is*;
- every fifth stone the child is shown the first garden again (three
  pebbles): "Look at you now";
- after each chapter, **pebble magic**: two colours swap places everywhere
  and the garden is still right. These are Felgenhauer & Jarvis's
  relabelling symmetries, shown before they are named.

**Demanding?** A lesson is passed only by clean solves in a row (three when
the lesson brings something new, else two). Clean means no pebble shown by
a grown-up and at most one wrong try per dozen wells. A wrong pebble is
never placed: it rolls back, and the pebble that says "no" glows. **Loving?**
Two hard rounds in a row lead to one "old game" (the lesson before), then
straight back. Nothing already earned is ever taken away.

**Build up the time to completion slowly?** Yes, and it is a rule the tests
hold:

- within a chapter the expected time of a puzzle grows by **at most a quarter**
  (or by one well) from one lesson to the next;
- a new idea arrives at the **same effort** as the lesson before it, so with
  fewer wells, since each well is harder;
- every new board starts short (a 9×9 begins with 3 wells, 39 s);
- the **session** starts at 6 minutes and grows by one minute every third
  day, up to 15. A session ends after a puzzle, never in the middle of
  one, and a puzzle that would not fit in what is left is kept for tomorrow.

The expected times come from a rough model of a five-year-old's pace;
as soon as the child has played, their own measured pace replaces it.

## Mathematics used

- **Felgenhauer & Jarvis**: the validity-preserving symmetries (relabelling,
  row/band/column/stack permutations, transposition). A lesson repeated is
  the same puzzle under a random symmetry: the same reasoning, a new look.
  The pebble magic is the relabelling, shown.
- **Berthier**: singles as cells of the four 2-D spaces *rc*, *rn*, *cn*,
  *bn*. The solver (`src/solver.ts`) tags every move with the easiest idea
  that finds it, in the child's order: full house, hidden single in a room,
  hidden single in a row/tower, naked single.
- **Small boards cannot teach every idea** (exhaustive, `npm run small-boards`,
  about 90 s; grids are taken up to relabelling, which changes no idea a
  puzzle needs):
  - 3×3 Latin square, 5 580 singles-solvable puzzles: the naked single is
    **never needed**; a hidden single in a line is always there first.
  - 4×4 Sudoku, 13 579 392 singles-solvable puzzles (565 808 for each of the
    24 relabellings): **only the full house and the hidden single in a room
    are ever needed**. Whenever a row or column hidden single, or a naked
    single, is available, a room hidden single or a full house is too.

  So the line hidden single is demanded on the 3×3 square (no rooms there),
  the naked single and the line hidden single on 4×4 are only *met*, and
  both are *demanded* from 6×6 on, where a puzzle that really needs them is
  found by hill-climbing (`src/puzzle.ts`) and kept in a small bank
  (`src/bank.json`, `npm run bank`).

## Preliminary results (`npm run simulate`)

A crude model child (skills per idea that grow with practice, wrong tries
when skill is low) walking the real curriculum under the real mastery rules,
one session a day, 200 children per row:

| Child | 4×4 reached | 6×6 reached | 9×9 reached | Real Sudoku (days) | Puzzles solved | "Old game" detours |
|---|---|---|---|---|---|---|
| learns fast | day 5 | day 14 | day 20 | 35 (34–36) | 217 | 2 |
| typical | day 8 | day 22 | day 30 | 45 (44–47) | 305 | 5 |
| learns slowly | day 12 | day 35 | day 49 | 70 (65–74) | 460 | 14 |

One typical child: day 1 is 6 minutes of puzzles of 20 seconds; day 28 is
13 minutes, puzzles of a minute and a half; the last day is one 11-minute
Sudoku. Only the shape of these numbers means anything until real children
have played.

## Commands

```sh
npm run dev           # play it
npm test              # curriculum, puzzles, mastery, symmetries (73 tests)
npm run curriculum    # print every lesson with its expected time and growth
npm run simulate      # the model children above
npm run small-boards  # which ideas small boards can ever need (exhaustive, ~90 s)
npm run bank          # rebuild the puzzles of the new-idea lessons
npm run recording-script  # rewrite RECORDING_SCRIPT.md from src/words.ts
npm run audio-manifest    # rebuild public/audio/manifest.json from the files
npm run build         # type-check and build
npm run single        # the one-file preview, dist-single/pebble-sudoku.html
npx vite preview --port 4179 & node tools/clickThrough.mjs  # real clicks in Chrome
node tools/meetAndTour.mjs    # the tour and the meeting, with Chrome's fake camera and microphone
```

`#l40` at the end of the address opens lesson 40 directly (`#l40-dots`,
`#l40-munsell` for the dotted pebbles or the Munsell colours).

## Not done yet

- The recordings themselves (69 sentences each in English and Russian; the
  tour and meeting lines are new).
- Saying yes or no aloud instead of tapping (possible offline, with a small
  on-device model, later).
- A guided demonstration of each new idea; now the answering row, tower or
  room and the pebble's pile glow, and the idea is said once, at the moment
  the easier ideas run out.
- The pace model is invented; the times need watching a real child.

## Credits

- **Suav**: initiator of the idea; directed the pedagogical side of
  development.
- **Claude (Opus 5.5, Anthropic)**: design and code of this project, in
  Claude Code.
- **Parent project, *Sudoku Symmetry Explorer***: Kimi (initial
  contributor), Claude Fable and Gemini; advice from DeepSeek and ChatGPT.
- **Voices**: English, Suav (AI-rectified); Russian, *[to be added]*;
  Polish, *[to be added]*.
- **Mathematics**: Felgenhauer & Jarvis, *Mathematics of Sudoku I* (2005);
  Russell & Jarvis, *Mathematics of Sudoku II* (2006); Berthier, *The
  Hidden Logic of Sudoku*.
- **Colours**: Okabe & Ito, *Color Universal Design* (2002, extended);
  Munsell.
