# Pebble Sudoku

**Version 0.1.1: preliminary.** A sibling of *Sudoku Symmetry Explorer*,
for a child who cannot read yet. The child gets 81 pebbles, nine of each of
nine colours, and a long, slow path that starts with "which one of three is
missing?" and ends, weeks later, on a real 9×9 Sudoku with 33 pebbles given.

<p align="center">
  <img src="docs/line.png" width="49%" alt="The first garden: a line of three wells, a sky blue and an orange pebble in two of them, and three piles below: orange, sky blue and green. The words read: Every colour once in the line. One is missing. Which one?">
  <img src="docs/garden9.png" width="40%" alt="The last lesson: a 9×9 garden of nine colours with nine beds, about a third of the wells filled, and nine piles below.">
</p>
<p align="center"><sub>Where the path starts, and where it ends.</sub></p>

**Play it:** <https://suav58.github.io/pebble-sudoku/> (the rich narrative)
or <https://suav58.github.io/pebble-sudoku/slim/> (the slim one). They
are two arms of one question: how a young child learns to see and complete
patterns, and when spoken commentary helps more. They differ in what is
said (and the rich one makes the pebbles it names swell), never in the
gardens or the path. So each keeps its own
progress, record and score for a child; the child (name, picture,
consent) and the clock of the time limits are shared. Nothing leaves the
browser; see *Privacy* in the supervisory
controls.

No digits, no words to read, no clock on the screen, and no score unless
the child agreed to one. The child hears every sentence (English, Russian,
French, Polish, Spanish or Mandarin Chinese, slowly) and can tap the speaker to hear it again.
A supervisor holds the small *supervisory controls* box for a second (and
types a PIN, when one is set) to open the controls.

## Two narratives

One game, two texts, in every language. The **slim** narrative (called
*vanilla* in the code) is the short one in `src/words.ts` and `src/lang/`.
The **rich** narrative (*enriched* in the code) is the one published at the
main address; it is written in
`RECORDING_SCRIPT_text_versions_and_enrichment.md` (a copy of the recording
script whose texts are rewritten); `npm run enriched` reads it into
`src/narrative/enriched.json`, and any sentence it leaves as it was, or
empty, stays vanilla. The game is the same code either way, so every fix
reaches both; only the build differs:

```sh
npm run dev               # vanilla          npm run dev:enriched
npm run build             # dist/            npm run build:enriched   # dist-enriched/
npm run single            # one-file preview npm run single:enriched
```

The supervisory controls say which narrative is playing. Recordings of the
enriched narrative are needed only for the sentences it rewrites; for the
others the vanilla recording plays. Both can be field-tested side by side.

What the enriched narrative adds, beyond its fuller sentences:

- **Columns and beds.** It says *column* where the vanilla one says
  *tower*, and *pebble bed* for a *room*: the 3×3 square is one full pebble
  bed, and from the 4×4 board on we see more of the garden, with many beds.
- **Colours named.** "Where can the yellow pebble go?" A sentence with a
  colour slot (`{pebble}`) is recorded whole, once for every colour of the
  pebbles in use: nothing is stitched together, so any reader, not only a
  trained one, can record it. The studio lists each one written out. The
  one exception is a list of colours (below): its opening is a sentence of
  its own, and each colour a short take read as part of a list (`{colour}`:
  "orange," "and black." "red.").
- **The lines.** The first line says where the piles are (orange on the
  left, sky blue in the centre, bluish green on the right) and how to tap,
  click or drag. A first wrong pebble: *Hm… I think you will have to try
  again.* A second: the colours named from left to right, to repeat
  aloud. The right one: *The orange pebble was missing, and you found
  it.*, until the child has a garden of the lesson without slips. Each longer line names its new colour (*Look! We have a new
  colour…*, then *Another new colour…*), and pebble magic on a line says
  the order does not matter.
- **How far.** The first two stones on each board say what the child now
  manages: *You are managing a line of five pebbles now*, a pebble bed of
  nine, a garden of four beds; at the first stone of the 4×4 garden, *Do
  you still remember your first line of three pebbles?…* Later stones on
  the same board say only *You crossed a stone.*
- **Praise that says what was done.** Praise without content wears thin
  and, piled up, talks down to a child, so the rich narrative keeps three
  such words for the whole path: *This was a lot to check! Brilliant!*
  after the first explanation below, *You can be proud of yourself* at the
  first 4×4 stone, and the last stone. Everything else says what the child
  did. A well that could take only one colour is explained by its colours,
  the first two times on each kind of board: *The row has orange, yellow
  and black. Now I will name only the colours that are not in the row.
  The column has red and grey. The bed has green, dark blue and pink. Only
  the sky blue pebble is left.* (the note about the colours left out comes
  only the first time on a board). A colour put in the one well of a row,
  column or bed left for it is explained the same way, by the pebbles that
  shut the others: *Where can the sky blue pebble go in this bed? Not
  here: the sky blue pebble is already in this column. Not here: … in
  this row. Only one well is left. The sky blue pebble goes here.* (one
  sentence for all the wells one pebble shuts; those wells are ringed).
  As a colour is said, its pebbles swell and shine: on the word itself,
  not when the sentence starts (the browser's voice tells which word it
  has reached; in a recording the word's place in the text stands for its
  time). So do the pebbles a hint names. Then it shortens: *Row, column, bed… Yes, only the sky blue pebble
  fits*, *The sky blue pebble? Yes!*, and nothing but the click once the
  child has a garden of the lesson without slips. The other ideas are
  praised at most twice a garden, and not once the child is sure. When it
  is not sure the child saw why (the well was found after wrong tries),
  it asks: *How do we know it is the sky blue pebble?*, and the colours
  answer. *Good.* and the quick *Yes! / Done it!* are gone.
- **Colours come back by name.** The 4×4, 6×6 and 9×9 openings name the
  colours that come back. At 6×6 the child is asked *Do you remember the
  rule?*: yes leads in with *Let us say it together:*, no with *Here it
  is:*, and the rule follows either way.
- **Hints that explain.** Stuck, the first two times in a garden: *There
  is only one place left in this row…*, or, for a hidden single, *Look at
  the garden. Now focus on this bed. The green pebbles in the rows and
  columns around it keep it out of the other wells…*, with those pebbles
  glowing. Later, the short *Look at this bed.*
- **Mistakes that explain.** *This colour cannot go into this well,
  because it is already in this row. But there is another well in this bed
  where it can go.* Tried again in the same row: *Is there any well in this
  row where this colour can go?*; a third time: *I don't think any well in
  this row can be good for this colour.*
- **Praise that shortens.** A well that could take only one colour: *You
  looked at the row, the column and the bed, and found that only orange
  was missing*, each glowing as it is named; the next time in the lesson
  *Row, column, bed… Yes, only orange fits*; then *The orange pebble?
  Yes!*
- **The palette.** A sentence that names the first colours (the welcome,
  the first line, each board's opening, a new colour on a line) has a
  `.munsell` twin, said when a supervisor
  chose the Munsell pebbles.
- **The board named.** The first few gardens after a chapter opens say
  which board it is ("Here is a new pebble bed."); then "I have one more
  garden for you" joins the variety.
- **When we play again.** The goodbye says *this afternoon*, *this evening*
  or *tomorrow*, as the clock and the limits really allow.
- **A new idea** is introduced with the words swelling slowly and breathing
  out, and then the place to look lights up for eleven seconds (both
  narratives).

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

The child is met, not registered. While the child plays, the grown-up is a
companion; only in the controls are they the supervisor. Once, on the first
screen, a supervisor may agree to the privacy note and *allow* the game to
offer remembering (or switch it any time in the controls). After that, the
child decides, every time:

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
browser, on this device. The supervisory controls list the children and can
forget any of them.

Without a microphone or camera (refused, absent, or inside the claude.ai
preview, which refuses both) the game says "My ears do not work here" and
the child picks a pebble instead.

## How the child plays

- **Stuck on a line** (both narratives): *Look at the pebbles in the piles
  at the bottom, one by one. Which of them is missing in the garden?*, as
  the piles glow. A row has nothing to compare on a line, so *Look at this
  row* is not said there.

- **Moving a pebble:** tap a pile, then tap a well; the pebble flies there.
  Or drag the pebble from its pile onto a well. While a pebble is in hand
  and nothing has happened for two and a half seconds, the empty wells
  glow softly, once every second and a quarter, so the next step shows
  without words.
- **A wrong pebble** flies to the well, wobbles and rolls back. The pebble
  that says "no" glows, and so does its row, tower or room.
- **Nothing moves on by itself.** After a full garden a big green pebble
  with an arrow waits over the board until the child taps it. The only
  thing time does: after 25 seconds without a move, the row, tower or room
  that answers next glows ("Look at this room"). The pebble is never put in
  for the child.
- **Piles** are counted (nine of each colour, a pile can run out) only once
  the board has rooms. On a line or a small square, an empty pile would give
  the answer away, so the piles there never run out. An empty pile keeps
  its colour as a ring (faded, a black pebble would pass for a grey one).
- **The grey pebble:** once it is in play (the nine-colour gardens of the
  Okabe & Ito set), the empty wells go paler, so grey is not taken for an
  empty well.

## Supervisory controls

A small box marked *supervisory controls*, in the corner, held for a second;
then the PIN, when one is set. Under its title, a line says which build it
is: the version, the mode (rich or slim), the last commit and its
date, whether there are changes not committed yet, and when it was built
(the About section says the same, with what the game is and its sources).
The panel folds into sections:

- **Children:** each remembered child (by number and the date they were met,
  never by name; tap the face to hear the name), with *Plays now*, *New
  name* and *New picture* (the child speaks and smiles; the game asks them),
  *Picture from a file* (any format the browser shows, cut to a small
  square), *A pebble instead*, *Erase progress* and *Delete* (when the
  camera does not start, the panel says why: not allowed, none found, busy,
  or a page that is not secure; in Firefox a closed or refused question
  keeps being refused until the camera is allowed at the address bar; or
  the child chooses a picture taken first, found with *Picture from a
  file*); the guest, with
  *End the guest's play*;
  *Add a child*; whether the game may offer to remember; and *When I close
  this panel*: ask the child who is playing (the default), go on as now, or
  a chosen child.
- **Record and score**, per remembered child (a guest has none), consent first: *I asked the child if it
  is all right to keep the score of their progress, and the child gave
  verbal consent.* Only then: the record disabled or enabled (every garden:
  when, lesson, time, wrong tries, help, racing, the pace answers), and the
  child's score hidden, shown always, or on demand (a tap shows it for five
  seconds). The score is gardens today, gardens with no slips, stones
  crossed: never time. Unticking the consent erases the record at once.
  *Download the record (CSV)* names the child by number.
- **Time:** one sitting (growing from 6 to 15 minutes, a fixed length, or
  none), the rest before the next sitting, and a whole day's limit. Only
  time with hands on the game counts. After a sitting the pebbles sleep,
  and when the rest is over the moon turns into a pebble the child can tap
  themselves, or, if the supervisor chose "a grown-up says yes", the
  goodbye adds "If your grown-ups say yes" and only the supervisor's hold
  wakes the pebbles. The playing day ends at 19:00 (or another hour, or
  never): after it no new sitting starts once the child has played that
  day, and the goodbye says when the child can play again. After the day's
  limit, or to cut a rest short, only a supervisor can let the child play
  on (the hold, and the PIN), and that lifts the day's limit and its end
  for the rest of the day.
- **Language and narrator:** six languages, and any narrator who recorded
  that language (or the browser's voice). The computer voice, for sentences
  nobody has recorded, when the browser offers several for the language
  (on Linux these come from speech-dispatcher; Piper voices sound natural).
  Pebble colours, dots. *A picture at each stone crossed*: none (the
  default) or one of twelve children, the same watercolour of a child
  stepping onto the path. Chosen, it
  shows at every stone, 350 ms in, 500 ms held, 900 ms out, over the garden
  but never taking a tap, in both narratives alike.
- **Lessons:** *Put one pebble in* (counted as help), *Walk through the
  lessons* (`#walk`, or `#l40walk`, at the end of the address), *Watch the
  tour*.
- **Supervisor login:** set or remove the PIN. A lock against small fingers,
  not a safe: like everything else it is kept (as a hash) in this browser.
- **Privacy:** the note a supervisor agrees to before the game may offer to
  remember a child (`src/privacy.ts`; approved 27 November 2026, the
  guest's part changed on 28 November).

**Coming back.** When the supervisor closes the panel without choosing a
child, and after five minutes without a touch, the game greets whoever is
there for the time of day (*Good morning!*), asks *Can you remind me what
your name is?* (or *Who is playing today?* when nobody is remembered yet),
and shows the faces. The same child goes on with the garden in play;
someone else starts their own.

**A guest is not kept.** A guest's garden lives in memory, and in the
tab's sessionStorage so that a reload does not lose it. It is forgotten
after 15 minutes without a touch (asleep or awake), when the tab is
closed, when a remembered child plays, or when a supervisor taps *End the
guest's play*. A supervisor's "play on" after a sitting keeps it. After
5 minutes the faces ask who is there, and a guest also hears: *You are
playing as a guest, so I do not keep your garden. If you like, I can
remember you now: tap the plus. Or tap the guest and go on. When you
leave, this garden will be forgotten.* A guest who taps the plus and says
yes keeps the garden's place on the path. A tap on the guest face brings
the same garden back (*Let us go on with the garden that is here.*: the
game cannot know whether it is the same child, so it does not say so);
after 15 minutes, the guest starts afresh at the first lesson. When the
faces are not on screen at 15 minutes, the game goes back to its first
screen. Only a clock is kept for guests, for the device and nobody in
particular: the minutes guests played today and when the last sitting
ended, so that rests and the day's limit still hold. Guests have no record
and no score.

## The child's own pace

**Words before the next garden.** A tap on the big green pebble while the
words are still being said waits: the words end over the full garden, and
the next garden comes a breath later. Two such taps in a row, and the
praise shrinks to a word (*Yes!*, *Good!*, *Done it!*), though a stone, a
new chapter or an old game is still told in full; a tap that comes a few
seconds after the words end brings the full praise back.

**New and important words.** A chapter's first sentence and a new idea
are said with the piles dimmed and the garden still: nothing can be
touched until the sentence is over, and a breath after. Nothing the game
says by itself (the next garden's line, a hint, a reminder) is said while
the supervisory controls are open or the child is being asked something,
and the clock stops meanwhile.

**Racing.** Five quick tries, three or more of them wrong, within ten
seconds: the piles rest, and the child hears the words Suav said to a real
child who raced (*You are trying to fill the garden as fast as you can. …
I have all the patience in the world. I am not grading you at all, least of
all for speed. Take your time. Name the pebbles by their colours. Try to
always take a second look.*). Once a day in full; later, *Take your time.
Take a second look.*, at most every two minutes.

**How is my pace?** When a garden suggests the pace may not suit (a hard
round or racing: maybe too fast; three clean gardens in a row, each in under
half the expected time: maybe too slow), the child is asked, at most once a
day: *How is my pace? Am I walking you too fast? Maybe too slow?* A
tortoise, a tick and a hare. The tortoise asks one more clean garden per
lesson, the hare one fewer (never fewer than one). The signal and the
answer go into the record, when there is one: whether a child's own sense of
the pace agrees with what their play shows is a question worth the data.

## Voice and recordings

The child hears, in this order of preference: a **recorded sentence**, the
**browser's voice**, or nothing (the words stay on screen). Browser voices
are unreliable: Chrome on Linux has none unless speech-dispatcher is
installed, and some embedded pages refuse speech.

The vanilla speech is 92 fixed sentences per language (`src/words.ts`, and
`src/lang/` for French, Polish, Spanish and Chinese; `RECORDING_SCRIPT.md` and
`RECORDING_SCRIPT.<fr|pl|es>.md` list them with when the child hears each;
`RECORDING_SCRIPT.zh.md` is made by hand, with pinyin, and is never regenerated). No colour
is named in it, because the pebble that matters glows instead, so every
sentence is recorded whole. The enriched narrative has 199 sentences (its
script lists them); the ones that name a colour are recorded whole too,
once for every colour: the studio's *Pebbles* choice (Okabe & Ito, Munsell
or both) says which colours to list.

Recording, with nothing but a browser and a microphone: the studio is
published with the game, at
[/studio.html](https://suav58.github.io/pebble-sudoku/studio.html) (and
/slim/studio.html), and the supervisory controls link to it (*Language and
narrator*, *Record your own voice*).

1. Choose the language, the narrative and your narrator name (a short name
   of your own, so several people can read the same language).
2. For each sentence press **R**, read, press **R** again; it plays back.
   **↓** goes to the next sentence. Re-record any time.
3. The takes are **kept on this device** (IndexedDB), over as many visits
   as it takes. Nothing is sent anywhere.
4. The game uses a narration only once it is **complete**: every sentence
   of the narrative in that language, with the pebbles in use. A child
   never hears a recorded voice and the browser's mixed. Then the
   narrator shows in the supervisory controls as *(recorded here)*, and
   the studio asks two things: **private or public**, and whether to make
   it the game's **default voice on this device**. *Delete this narration*
   (and *Delete all my recordings*) are always there.
5. **Public**: the reader ticks their agreement to the licence and
   downloads the narration as one .zip: the takes under
   `<narrative>/<lang>/<narrator>/<sentence>.webm` and an `AGREEMENT.txt`
   with the narrator name and the date. Unpack it into `public/audio/` and
   run `npm run audio-manifest`.

With the repository checked out (`npm run dev`, then /studio.html), Chrome
and Edge can also write each take straight into `public/audio/` (*For the
project's own copy*), which keeps `public/audio/manifest.json` up to date.

Recordings cleaned up or re-voiced elsewhere (an accent smoothed by an AI
voice tool, say) only have to keep their file names. Put them back into
`public/audio/<narrative>/<lang>/<narrator>/` as .webm, .ogg, .mp3, .m4a or .wav and run
`npm run audio-manifest`, which also lists any sentence still missing.
The Russian, French, Polish and Spanish sentences avoid gendered verb
forms and adjectives, so any reader fits any child. The French, Polish and
Spanish ones are first drafts and want a native speaker's ear, above all
the names of the techniques (singleton caché / ukryta jedynka / solitario
oculto) and the racing words. The rich narrative is in all six languages since 0.1.1; its Russian,
French, Polish, Spanish and Chinese texts are first drafts too. They say *column*
and *bed* where the slim ones say *tower* and *room*, as the English does,
and a colour inside a sentence agrees with the word for a pebble
(«жёлтый камешек», „żółte kamyki”, « le caillou jaune », «las piedrecitas
amarillas»).

A recording is the narrator's performance: before a narrator's first file goes
into the repository they agree, in writing, to the licence of the recordings
(see *Licence*), and their name joins the Credits.

## The teaching, in three answers

**Split into lessons?** Yes: 68 lessons, one new thing at a time: a new
colour, a new board, a new idea, or a few more wells, never two at once.

**Colours first, then structure.** A new colour, or a few, is met in a
line, where the child gets to know its look and its name; only then is a
new structure built from colours the child already knows. (From a field
test on 2026-12-13.)

| Step | Board | What is new |
|---|---|---|
| Who is missing? | a line of 3 | one empty well: which colour is missing (the *full house*) |
| Little squares | 3×3, rows and "towers" | two directions at once; then *where can blue go in this row?* (hidden single in a line) |
| Who is missing? | a line of 4 | a new colour |
| Four rooms | one bed of four (2×2), then 4×4 with 2×2 rooms | a room on its own; then rooms, rows and towers together; *where can red go in this room?* (hidden single in a box) |
| Who is missing? | lines of 5 and 6 | a new colour each |
| Six rooms | 6×6, 2×3 rooms | the box, line and naked ideas, each in a puzzle that really **needs** it |
| Who is missing? | lines of 7, 8 and 9 | a new colour each |
| The big garden | 9×9, all 81 pebbles | the same ideas again, up to 48 wells |

The path of the first version (every line first, then every structure) is
path 1 in a record; a child's place on it is carried over to the same
lesson, and the record's *path* column says which path a garden was on.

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
- after each board, **pebble magic**: two colours swap places everywhere
  and the garden is still right. The swap is shown as a real move: the
  pebbles of one colour fly over those of the other, one after another, and
  blink three times, asking for room; the others slip away underneath into
  the wells just freed, and the first ones drop into theirs. These are Felgenhauer & Jarvis's
  relabelling symmetries, shown before they are named.

**Demanding?** A lesson is passed only by clean solves in a row (three when
the lesson brings something new, else two). Clean means no pebble shown by
a grown-up and at most one wrong try per dozen wells. A wrong pebble is
never placed: it rolls back, and the pebble that says "no" glows. **Loving?**
Two hard rounds in a row lead to one "old game" (the lesson before), then
straight back. Nothing already earned is ever taken away.

**Build up the time to completion slowly?** Yes, and it is a rule the tests
hold:

- along one board the expected time of a puzzle grows by **at most a quarter**
  (or by one well) from one lesson to the next;
- a new idea arrives at the **same effort** as the lesson before it, so with
  fewer wells, since each well is harder;
- every new board starts short, no longer than the line before it (a 9×9
  begins with a single empty well, 13 s);
- a **sitting** starts at 6 minutes and grows by one minute every third
  day, up to 15 (or is what a supervisor set). A sitting ends after a
  puzzle, never in the middle of one, and a puzzle that would not fit in
  what is left is kept for next time. Playing on the same day does not
  count as a new day. Screen time is the family's decision, not the
  game's: see *Time* above.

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
npm test              # curriculum, puzzles, mastery, symmetries (78 tests)
npm run curriculum    # print every lesson with its expected time and growth
npm run simulate      # the model children above
npm run small-boards  # which ideas small boards can ever need (exhaustive, ~90 s)
npm run bank          # rebuild the puzzles of the new-idea lessons
npm run recording-script  # rewrite RECORDING_SCRIPT.md and .fr/.pl/.es.md from the sentences
npm run enriched          # read the enriched narrative from its script
npm run audio-manifest    # rebuild public/audio/manifest.json from the files
npm run build         # type-check and build
npm run single        # the one-file preview, dist-single/pebble-sudoku.html
# The browser tests drive Chrome through puppeteer-core: /usr/bin/google-chrome,
# or wherever CHROME_PATH says (Chromium or Edge will do).
npx vite preview --port 4179 & node tools/clickThrough.mjs  # real clicks in Chrome
node tools/meetAndTour.mjs    # the tour and the meeting, with Chrome's fake camera and microphone
node tools/sleepKey.mjs       # the sitting limit and the supervisor's hold to play on
node tools/supervisor.mjs     # PIN, consent and score, Polish, racing, the pace question, login, rest
node tools/guestForget.mjs    # the guest: kept 15 minutes, the warning, remembered now, the hold, forgotten
node tools/flow.mjs           # words before the next garden, short praise, the quiet panel, the header, pale wells
npm run build:enriched && npx vite preview --outDir dist-enriched --port 4180 & node tools/enrichedFlow.mjs  # the enriched upgrade
npx vite-node tools/colourCheck.ts  # one garden in all six languages: the colour said is the pebble that glows (PAGE=… for the live site)
```

`#l40` at the end of the address opens lesson 40 directly (`#l40-dots`,
`#l40-munsell` for the dotted pebbles or the Munsell colours).

## Known issues

- **The camera in Firefox (Linux).** Firefox asks once for the camera; if
  its question is closed or refused, it keeps refusing for a while without
  asking again, and *New picture* fails at once. The panel now says why and
  what to do (allow the camera at the left of the address bar, or help the
  child to choose a picture from a file). Checked with Firefox's test
  camera, allowed, blocked and absent; not yet with a real camera and the
  real question. Windows and Edge, macOS and Safari: not tested.
- **During the meeting** (a child met for the first time) a camera that does
  not start is not explained: the game goes on to *a pebble instead*, as
  it should for the child; a supervisor can add the picture later.

## Not done yet

- The recordings themselves (92 vanilla sentences per language, and the enriched ones).
- Native review of the Russian, French, Polish, Spanish and Chinese drafts (Chinese
  is wired in, from Kimi's drafts).
- Saying yes or no aloud instead of tapping (possible offline, with a small
  on-device model, later).
- A guided demonstration of each new idea; now the answering row, tower or
  room and the pebble's pile glow, and the idea is said once, at the moment
  the easier ideas run out.
- The pace model is invented; the times need watching a real child.

## Licence

Two licences, by the kind of thing:

- **The code** (everything under `src/` and `tools/`, the HTML, the CSS and
  the configuration files) is under the **MIT licence**: `LICENSE`.
- **The words and the voices**: every sentence the child hears, in whichever
  file it is kept (`src/words.ts`, `src/lang/`, `src/narrative/`, the
  `RECORDING_SCRIPT*.md` files), the recordings under `public/audio/`, the
  pictures and this README are under **Creative Commons
  Attribution-ShareAlike 4.0 International** (CC BY-SA 4.0):
  `LICENSE-CONTENT.txt`. Use them, translate them, re-record them, for any
  purpose, with credit to *Pebble Sudoku, by Suav, Sławomir Piotr Krzysztof Wójcik (Suav58)* and a link here; what you
  make from them carries the same licence.

The puzzle bank (`src/bank.json`) is made by the code and goes with the code.
The two typefaces, Fredoka and Atkinson Hyperlegible, are served with the
game (from the `@fontsource` packages, so the page calls no font service);
they are not ours and stay under the SIL Open Font License 1.1, whose text is
in `public/fonts/`.

**Narrators.** A recording is a performance, and its licence is the
narrator's to give. By handing in recordings for Pebble Sudoku a narrator
agrees that they are published under CC BY-SA 4.0, credited to the narrator
by the name they choose (the narrator name in the studio, or another). The
agreement is given in writing (an e-mail will do) before the first file is
committed. Recordings cleaned up or re-voiced by a tool keep the narrator's
credit; the tool's own terms are checked before its output is committed.

**Children.** Nothing a child says or shows to the game is in this
repository or under any licence here: names, pictures and progress stay in
the browser they were made in (see *Privacy* in the supervisory controls).

## Credits

- **Suav**: initiator of the idea; directed the pedagogical side of
  development.
- **Claude (Opus 5.5, Anthropic)**: design and code of this project, in
  Claude Code.
- **Parent project, *Sudoku Symmetry Explorer***: Kimi (initial
  contributor), Claude Fable and Gemini; advice from DeepSeek and ChatGPT.
- **Voices**: English, Suav (AI-rectified); Russian, *[to be added]*;
  Polish, *[to be added]*; French and Spanish, *[to be added]*; Chinese,
  *[to be added]*.
- **Translations**: French, Polish and Spanish drafted by Claude, awaiting
  native speakers; Mandarin Chinese (both narratives, with pinyin) by Kimi,
  awaiting native speakers.
- **Mathematics**: Felgenhauer & Jarvis, *Mathematics of Sudoku I* (2005);
  Russell & Jarvis, *Mathematics of Sudoku II* (2006); Berthier, *The
  Hidden Logic of Sudoku*.
- **Pictures** (`public/avatars/`, at the stones): first sketches made with
  Gemini on Antigravity, for Suav.
- **Colours**: Okabe & Ito, *Color Universal Design* (2002, extended);
  Munsell.
