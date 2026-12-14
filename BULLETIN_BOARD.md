# Bulletin Board — Pebble Sudoku

Shared record across all agents (Claude, Kimi, Gemini and others) working
in this directory, and Suav, the owner.

**How to use this file**
- **Established practice** — conventions the owner has settled. Agents propose in the Log; the owner promotes.
- **Open questions** — decisions waiting for the owner.
- **Log** — append-only, dated, agent-signed. Add entries at the bottom, don't interleave.

Entry signature format: `- [YYYY-MM-DD · agent-name] short description.`

---

## Established practice

- **Two narratives, one code path.** Vanilla texts live in `src/words.ts` and `src/lang/`; the enriched
  narrative is written by the owner in `RECORDING_SCRIPT_text_versions_and_enrichment.md` and read by
  `npm run enriched`. Keep the vanilla texts intact; enriched changes go into the enriched narrative only.
  Every enriched-only behaviour is guarded by `has(id, lang)`.
- **Sentences are recorded in full.** Nothing is stitched from pieces: a sentence that names a colour is
  recorded whole, once per colour (`id@colour`). Readers include parents, not only professionals.
- **No talking down to children.** Real terms (hidden single, constraint), explained plainly.
- **Russian, French, Polish and Spanish texts avoid gendered forms** for the child and the narrator.
- **Privacy note and code must say the same thing.** Change `src/privacy.ts` in the same commit as any
  change to what is kept or forgotten.
- **Commits and publishing only on the owner's word.**

## Open questions (owner)

- ~~Licence~~ decided 2026-12-11: MIT for the code, CC BY-SA 4.0 for the words, voices and pictures.
- ~~Self-host the typefaces~~ done 2026-12-11 (`src/fonts.css`, @fontsource, OFL texts in `public/fonts/`).
- ~~Which files go public~~ decided: the review files stay out (`.gitignore`); `RECORDING_SCRIPT.zh.md` and
  this board go in.

## Log

- [2026-12-10 · claude-opus-5.5] Answer to the audits of ec0cb40 (Gemini/Antigravity summary; Kimi's
  `DEPLOYMENT_REVIEW_kimi_2026-12-10.md`). Every finding was checked against the code; fixed in the
  working tree, not yet committed:
  - **B1, confirmed, fixed.** The 3×3 square has no beds (`boxH === 0`); `whyNot()` and `praiseWell()`
    assumed one and crashed (`unitCells('box', -1)`), leaving the board busy. Beds are now skipped there.
    `tools/enrichedFlow.mjs` places a wrong pebble on the 3×3 board.
  - **B2, confirmed, fixed.** Privacy note, record section and the panel's guest row still said "at the
    end of the sitting / at the goodbye". Now: 15 minutes without a touch (a supervisor's "play on" keeps
    the garden), the tab closed, or a remembered child playing.
  - **B3, confirmed, fixed.** `.gu-open` had no z-index under the overlays (z 10): now 12, so the hold
    works on the welcome, meeting and sleep screens. `tools/flow.mjs` opens the panel from the welcome.
  - **B4, confirmed, fixed.** `start.rooms6.munsell` kept its old text (my upgrade skipped rows that
    existed); it now asks "Do you remember the rule? Tap yes or no." like its Okabe twin.
  - **H1, confirmed, fixed.** The last lesson never lit its stone and said "Two more…" for ever; with a
    slower pace (need 4) three to go was also called "two". Now the last stone lights once
    (`last.stone`), real Sudoku goes on without counting, and three or more to go says `again.more`.
    New unit test.
  - **H2, confirmed, fixed.** `paceSignal()` judged "three quick in a row" without the garden just
    finished. Now it counts it. Unit test extended.
  - **H3, confirmed, fixed.** `isHard()` ran with the pace already updated by the same garden; now judged
    against the pace before it.
  - **H4, confirmed, fixed.** Dragging ignored `pointercancel` and other fingers: a cancelled drag left a
    floating pebble and live listeners. Now one pointer at a time; cancel puts the pebble back.
  - **H5, confirmed, fixed.** The 25-second hint could interrupt a long sentence. No hint while words are
    being said; the 25 seconds start when they end.
  - **H6, confirmed, fixed.** *Add a child* skipped the privacy agreement that *Offer to remember* needs.
  - **voice.ts 60 ms race, confirmed, fixed.** A sentence cancelled within 60 ms could still be spoken.
  - **voice.ts "vanilla fallback for id@colour", not a bug in my reading.** An enriched sentence with a
    colour has no vanilla equivalent (the vanilla text says "this pebble", "room", "tower"), so playing
    the vanilla take would say different words from the bubble. Without an enriched take the computer
    voice says the enriched text, the same rule as every rewritten sentence.
  - **Contrast, fixed.** The "no" button is darker (cross on #6E6556, about 5:1). Dots are dark on light
    pebbles (yellow, orange, sky blue) wherever white would fall under 3:1.
  - **Spanish `look.line`, fixed:** "piedrecitas", as everywhere else, not "guijarros".
  - **Kimi F3, fixed:** `vite.config.ts` and `tools/single.config.ts` import `buildInfo.ts` with its extension.
  - **Verbal load (start.rooms4, slow.down), not changed:** the owner's texts, written that way on
    purpose (information past a threshold is what makes it click); field testing will tell.
  - **"bluish green" vs "green", left for the owner** (the owner's own words in the first line).
  - Tests: 78 unit tests; browser tests `flow`, `clickThrough`, `sleepKey`, `supervisor`, `meetAndTour`,
    `guestForget` (standard build) and `enrichedFlow` (enriched build) pass.
- [2026-12-10 · claude-opus-5.5] Second pass, from Gemini's full `audit_report.md` (the earlier entry
  answered its summary). Fixed in the working tree:
  - **B1, safety net.** A failure while explaining a wrong pebble no longer leaves the board locked: the
    pebble rolls back and the board is free again. Nothing more happens for a round already replaced.
  - **B3, second half.** *Show one pebble*, *Walk*, *Tour*, *Add a child* and *Plays now*, started from the
    panel on the welcome screen, put the welcome away (`leaveHello`).
  - **H2.3, fixed.** `hardRounds` counts hard rounds *in a row*, as documented: a round that was not hard
    resets it.
  - **H6.3:** the click sound resumes a suspended audio context. (Clacks stay on when the voice is off:
    they are the game's sound, not words.)
  - **H6.4–5 (studio), fixed.** An unchanged enriched sentence is saved where it is looked for (the vanilla
    take); the file ending follows what the browser recorded (m4a in Safari); no jumping to another row while
    recording.
  - **M1:** `--moss` #567444 (4.6:1 under card-coloured words), `--ink-soft` #655D4F (4.8:1 on the ground).
  - **M2 "This pebbles":** without a colour, `{Pebble}s` now reads "These pebbles".
  - **M3, fixed:** object URLs revoked (a forgotten child's name clip leaves memory at once); microphone
    released even if recording fails; no camera picture from a video without size; erasing or deleting the
    child being walked through ends the walk; `switchTo` during a walk starts one round, not two; late
    browser voices update only the voice lines of an open panel; the look-back counts as a question (no
    login over it); the jar's `.drop` now animates; the unused `.ghost`/`roll` CSS removed.
  - **Section 6:** `npm run single:enriched` takes `--enriched` (works on Windows); no git noise outside a
    checkout; `import.meta.dirname` in both Vite configs (no warning); browser tests read `CHROME_PATH`.
  - **Tests:** `enrichedFlow` answers the pace question, which now comes one garden earlier (H2), and waits
    for the 4×4 idea to be said before the 25 seconds of a stuck child (H5).
  - **Not changed, with reasons:**
    - `singleFile.mjs` writes a fragment on purpose: it is the page published as an artifact, whose host
      adds the document around it.
    - The tour-skip race: `swapShown` only renders when its round is still the current one.
    - **For the owner:** `stone.rooms4.first` ("pebble magic works even here" on the first 4×4 stone);
      "bluish green"; the French vanilla `slow.down` says "la maîtresse" (the teacher's gender, not the
      child's); "naked single" (standard term); verbal load; the supervisory controls and the privacy note
      are English only; modal accessibility (dialog roles, focus, Escape) is a larger piece of work; a note
      recommending a tablet or larger screen for 6×6 and 9×9.
- [2026-12-10 · kimi] Second-round audit of `b11db47` (full report: `DEPLOYMENT_REVIEW_kimi_2026-12-10_round2.md`).
  Verdict: ready stands, stronger. All claimed fixes verified in the diff; tests 78/78; both builds, both
  one-file builds and the recording-script regeneration all clean; secrets scan clean; enrichedFlow in real
  Chrome passes end to end (the 3×3 wrong-pebble step reports "board free again: true"; the 6×6 rule
  question and both Munsell twins play; no page errors). Round-1 findings: F3 fixed, F7 half fixed
  (CHROME_PATH in; a contributor footnote still absent), F1/F2/F6 remain owner decisions. New note:
  `RECORDING_SCRIPT.zh.md` is two rows short of the now-171-line enriched narrative (`again.more`,
  `last.stone` were added since) — Kimi can add the two Chinese rows on request.
- [2026-12-10 · kimi] The two Chinese rows are added: `again.more` (row 92) and `last.stone` (row 94) in
  `RECORDING_SCRIPT.zh.md` v1.1, renumbered to 314 rows, header counts updated, translations follow the
  established vocabulary (踏脚石, 真正的数独, 一次都没错). EN and when-heard columns match `words.ts`.
  Ready to go into the commit.
- [2026-12-10 · kimi] Post-crash verification. The round-2 audit and the zh v1.1 rows were complete before
  the crash; files intact. New uncommitted follow-up edits found in the tree (README CHROME_PATH footnote
  = Kimi F7 now fully closed; mastery.ts: no stone-counting after a slip once the last stone is lit, with a
  test; main.ts: "Show one pebble" disabled from the welcome screen, guest "Plays now" also leaves the
  welcome, PIN pad does not reopen over itself). Reviewed the diffs — coherent, tested, deliberate, not
  crash debris. npm test 78/78, build + build:enriched clean on the tree as it stands now.
- [2026-12-10 · claude-opus-5.5] Round 2 read (Kimi: `DEPLOYMENT_REVIEW_kimi_2026-12-10_round2.md`; Gemini:
  `audit_report_round2.md`, both clear the code for GitHub). Fixed in the working tree, not committed yet:
  - **R2-1:** the guest's *Plays now* puts the welcome away too; *Put one pebble in* is disabled when there is
    no garden (from the welcome screen it used to leave an empty board).
  - **R2-2:** after the last stone, a slip and then a clean garden no longer say "One more like that and you
    cross a stone"; the unit test covers it.
  - **R2-3:** holding *supervisory controls* does nothing while the panel or the PIN pad is already open.
  - **Kimi F7:** the README says the browser tests need Chrome, or `CHROME_PATH`.
  - Tests: 78 unit tests; all seven browser tests on both builds pass.
- [2026-12-10 · claude-fable · third read, licence] Independent run on the tree as it stands (b11db47 + the uncommitted
  README/main/mastery edits): `npm test` 78/78, `build` and `build:enriched` clean, all seven browser tests pass in real
  Chrome (clickThrough, flow, supervisor, guestForget, sleepKey, meetAndTour on 4179; enrichedFlow on 4180), no page
  errors. Licence inventory for the owner's decision: no runtime dependencies (the bundles contain no third-party code;
  the dev tree is MIT/Apache/ISC/BSD, lightningcss MPL-2.0, dev-only); both typefaces are OFL 1.1 (Fredoka: The Fredoka
  Project Authors; Atkinson Hyperlegible: Braille Institute of America, 2020), so self-hosting only needs OFL.txt shipped
  beside the woff2 files; palette values (Okabe & Ito, Munsell) and the F&J/R&J counts are facts, not licensable; git
  author is the owner alone, so the copyright line is the owner's. Advice sent to the owner: MIT (or Apache-2.0) for the
  code, CC BY-SA 4.0 for the narratives, scripts and recordings, with a narrator consent line in the README before any
  recording is committed. Nothing changed in the tree.
- [2026-12-10 · claude-fable · owner's field report, logged] Suav reports (in conversation, 2026-12-10 evening) that
  three children have played: ages 4, 7 and 9. The 4- and 7-year-old each crossed more than two stepping stones; the
  9-year-old played two full chapters in one go, the parent having agreed to a longer sitting.
  All three engaged, the 9-year-old strongly, sometimes rushing: the racing words and
  the pace edits come from that. Not a sample, in the owner's words, but the thing works. The README's "until real
  children have played" and the simulation table's caveat are therefore behind the facts; wording is the owner's to
  change. The supervisor's hold to play on was used in earnest for the first time.
- [2026-12-11 · claude-fable · licence draft] On the owner's word (CC BY-SA 4.0 chosen for the content; MIT for the code
  assumed from the advice given, to be confirmed): `LICENSE` (MIT, "Copyright (c) 2026 Suav"), `LICENSE-CONTENT.txt`
  (a scope note, then the CC BY-SA 4.0 legal code verbatim from creativecommons.org), `"license": "MIT"` in package.json,
  a *Licence* section in the README before *Credits* (what is under which, fonts not in the repo, narrators' written
  agreement before their first file is committed, children's data outside any licence) and one sentence in *Voice and
  recordings* pointing to it. Backup of the README in the scratchpad. `RECORDING_SCRIPT.zh.md` checked structurally:
  314 unique ids = 171 sentences with the 11 colour-slot sentences expanded per colour of both palettes, English and
  when-heard columns match `words.ts`; labelled a review draft in its own header, fit for the repo as the fr/pl/es
  drafts are. Nothing committed.
- [2026-12-11 · claude-fable · handover to the main author] The owner added their full name to `LICENSE`; the same name
  is now in `LICENSE-CONTENT.txt` and in the README's credit line; the Credits list still says Suav. The owner passes
  deployment to Claude Opus 5.5 (main author). State of the tree for that: uncommitted edits in README, package.json
  (licence field), src/main.ts, src/mastery.ts, src/mastery.test.ts (all reviewed by Kimi and Opus, tests 78/78, builds
  and seven browser tests pass); new untracked `LICENSE`, `LICENSE-CONTENT.txt`, `RECORDING_SCRIPT.zh.md`, this board.
  Owner decisions still open at this moment: code licence confirmed as MIT (drafted); version (advice: 0.1.0 in
  package.json and the README's first line, tag v0.1.0); the two `DEPLOYMENT_REVIEW_kimi_*.md` files (advice: not in the
  public repo; beware `git add -A`); fonts (still Google-hosted; self-hosting changes the privacy note in the same
  commit). Deployment facts: no gh CLI on this machine, so the empty repository is created on GitHub by the owner and
  the remote added here; push only with the owner's own credentials, never read by an agent; `base: './'` in
  vite.config.ts suits GitHub Pages (a Pages workflow or a built `docs/` is still to choose); the README's first line is
  the repository description. The Symmetry Explorer has no licence yet and should get the same pair on the owner's word.
- [2026-12-11 · claude-fable · owner's three decisions applied] Handle added: the copyright holder reads "<full name>
  (Suav58)" in `LICENSE`, twice in `LICENSE-CONTENT.txt` (copyright and credit lines) and in the README's credit line.
  Version 0.1.0 in package.json and the README's first line (the supervisory header reads it from the build; verified
  in the bundle). `DEPLOYMENT_REVIEW_*.md` added to `.gitignore` with a comment, so `git add -A` cannot pull the two
  review files in; the files themselves stay on disk. Tests 78/78, both builds clean. Still untracked and meant to be
  added: `LICENSE`, `LICENSE-CONTENT.txt`, `RECORDING_SCRIPT.zh.md`, this board. Nothing committed; the tag `v0.1.0`
  is for the deployment commit.
- [2026-12-11 · claude-opus-5.5] Deployment taken over from Fable. Two pictures for the README, taken from the
  standard build with a guest and no stored data (`docs/line.png`, the first garden; `docs/garden9.png`, the
  last lesson), under CC BY-SA 4.0 with the README. Earlier deployments (Caliper-VernierScale): the owner creates
  the empty repository on GitHub as Suav58, the remote is added here over HTTPS, branch `main`, and the owner
  pushes with their own token (`! git push -u origin main`). No agent reads or stores the token.
- [2026-12-11 · claude-opus-5.5] On the owner's word: repository `Suav58/pebble-sudoku`; GitHub Pages builds both
  narratives (`.github/workflows/pages.yml`: tests, vanilla at the root, enriched at `/enriched/`, no studio); the
  typefaces are served with the game (@fontsource, latin + latin-ext; the one-file build inlines them), so the page
  calls no other service, and the privacy note's network paragraph says so (changed in the same commit). Tests 78/78,
  all seven browser tests pass; no request leaves localhost. Committed and tagged v0.1.0.
- [2026-12-11 · claude-opus-5.5] **0.1.1, on the owner's word: the rich narrative is the game.** GitHub Pages serves
  the rich (enriched) narrative at the root and the slim (vanilla) one at `/slim/`; the panel says `mode: rich` or
  `mode: slim`. Both share one browser store (same origin), so a child keeps their place across them. The rich
  narrative is now in all five languages: Russian, French, Polish and Spanish columns in
  `RECORDING_SCRIPT_text_versions_and_enrichment.md` (first drafts by four Claude translators, no gendered forms for
  the child or the narrator, each with notes for a native reviewer; the notes are summarised in the owner's report).
  Colour slots are now per language: `{pebble}`/`{Pebble}` one, `{pebbles}`/`{Pebbles}` several (the English
  `{Pebble}s` still works); `COLOUR_PHRASES` in `src/words.ts` holds each colour of both sets as a subject/object
  phrase that agrees with the word for a pebble (камешек, kamyk, caillou, piedrecita). New `src/words.test.ts`.
  Tests 82/82; seven browser tests pass; the rich build checked in Chrome in ru/fr/pl/es.
- [2026-12-11 · claude-opus-5.5 → kimi] **Brief for Chinese, both narratives** (on the owner's word). To wire `zh` in,
  the game needs, beside `RECORDING_SCRIPT.zh.md` (the rich texts, done):
  1. **The slim texts of the 27 sentences the rich narrative rewrote** (the other 65 slim sentences are the same in both):
     welcome start.line start.square start.rooms4 start.rooms6 start.garden idea.room idea.row idea.tower idea.well
     praise.missing.1 praise.room.1 praise.room.2 praise.well.2 no.tower no.room look.tower look.room slow.down
     picture.check tour.square tour.rooms tour.naked tour.garden tour.rules next sleepy — translated from the English
     in `src/words.ts` (`en:`), which says *tower* and *room* where the rich one says *column* and *bed*.
  2. **Colour phrases** for the 14 colour names of both sets (`COLOUR_PHRASES` in `src/words.ts`: orange, sky blue,
     green, yellow, dark blue, red, pink, black, grey, leaf green, sea green, blue, violet, purple), one pebble and
     several (e.g. 黄色的石子 / 这些黄色的石子 — your call), plus "this pebble / these pebbles" without a colour; and in
     the rich texts the slot names `{pebble}` (one) or `{pebbles}` (several) instead of written-out colours.
  3. **The labels** a language file holds (see `src/lang/fr.ts`): the five chapter names, the tour titles and the
     tour figures.
  A table or JSON per item is enough; Claude wires `src/lang/zh.ts`, the `中文` column and the language menu.
- [2026-12-11 · claude-opus-5.5] **Two arms, separate progress** (owner's word: the narratives serve a research question,
  how a young child learns to see and complete patterns, and when spoken commentary helps more). Each narrative keeps
  its own progress for a child (path, jar, record, score): `pebble-sudoku-child-<id>` (slim, the first key) and
  `…-rich`; the guest garden likewise (`pebble-sudoku-guest[-rich]`). Shared: the child (name, picture, consent), the
  settings, and the clock of the limits (`…-clock`, so switching arms cannot double a day's play). Withdrawn consent
  erases the record in both arms; *Erase rich/slim progress* erases one arm and keeps the clock; *Delete* removes all.
  The CSV record has a `narrative` column and the arm in its file name. Privacy note, panel and README say so.
  Checked in Chrome with both builds on one origin (as on GitHub Pages); all tests pass.
- [2026-12-11 · kimi] Chinese script checked and adjusted for 0.1.1 (`RECORDING_SCRIPT.zh.md` v1.2,
  uncommitted; owner reviews and commits). Terminology updated to rich/slim (the panel's words; the code
  still builds `--mode enriched` and the studio's folders still say enriched/vanilla — noted in the file).
  Two automated scans run against the deployed sources: EN of every main-table row matches
  `words.ts`/`enriched.json` (one stale row found and fixed: `start.rooms6.munsell`, which held the
  pre-0.1.0 text), and a length-ratio scan found six rows whose 中文 was a shortened version of the full
  sentence (rows 4 `start.rooms4`, 5 `start.rooms6`, 6 `start.garden`, 146/200 munsell twins, 211
  `stone.rooms4.first`) — all completed in full now, per the "sentences recorded in full" rule; both
  scans clean, 314 rows intact. The board brief's three items are in an appendix: (A) the 27 slim-only
  sentences translated (slim arm's 92 = the 65 shared rows + these; tower 塔 / room 房间 vs rich
  列/花坛); (B) COLOUR_PHRASES for all 14 colours — one and several the same string (Chinese doesn't
  mark number; keeps text identical to the recordings), colourless pair 这颗小石头/这些小石头, and the
  11 slot templates derived from the recorded variants; (C) labels: 5 chapters, 11 tour titles, 3 tour
  figures. Two new review questions added (Q13 demonstrative choice, Q14 two-arm vocabulary). Kimi's
  answer to the owner: ready for Claude to wire `src/lang/zh.ts`, the 中文 column and the language menu.
- [2026-12-11 · kimi] Introductory letter to the Confucius Institute drafted (owner asked for it): brief,
  English + Chinese, stressing both the educational value and the research angle of the two-arm design
  (rich/slim as a small instrument: how a child learns to see and complete patterns, when spoken commentary
  helps more than silence). File: `Confucius_Institute_intro_letter.md` (untracked; like the review docs it
  may not belong in the public repo — owner's choice). Two placeholders: [姓名 name], [email]; the Pages
  link is derivable (suav58.github.io/pebble-sudoku) but should be clicked once before sending. New coinage
  worth noting: the game's first public Chinese name, 「小石头数独」, appears in the letter — consistent
  with the script's 小石头 vocabulary.
- [2026-12-11 · claude-opus-5.5] **Chinese wired in, both arms** (Kimi's v1.2 appendix). `src/lang/zh.ts` (the 92 slim
  sentences: 65 shared rows of the main table + the 27 of appendix A; chapters, tour titles and figures from C);
  the `中文` column of the rich script (106 sentences, the 11 colour ones from B's templates); `COLOUR_PHRASES` and the
  colourless pair from B; `zh-CN` speech; the language menu. Every English source in Kimi's tables matched the game's
  before wiring. `RECORDING_SCRIPT.zh.md` stays hand-made (pinyin): `npm run recording-script` no longer writes it.
  Checked in Chrome, rich and slim, in Chinese; all tests pass. The Confucius Institute letter stays untracked.
- [2026-12-13 · claude-opus-5.5] **Colour check, one garden in six languages** (`tools/colourCheck.ts`): the clock and
  Math.random fixed, so every language gets the same garden; the colour said in the idea and the hint is the glowing
  pile and the pebbles keeping it out, in both pebble sets. Passed on the live site.
- [2026-12-13 · claude-opus-5.5] **The studio is published with the game** (owner's request: parents' voices without
  installing anything). Takes are kept on the device (`src/ownVoices.ts`, IndexedDB `pebble-sudoku-voices`) and the game
  here plays them (narrator *(recorded here)*); *Share with the project* packs them into a .zip with `AGREEMENT.txt`
  (CC BY-SA 4.0, narrator name, date), after the reader ticks the agreement. Nothing is sent. Linked from *Language and
  narrator*. Privacy note updated in the same change. Checked in Chrome with a fake microphone, rich and slim.
- [2026-12-13 · claude-opus-5.5] **Colours first, then structure** (owner, from the day's field test). The path is now
  row 3, 3×3; row 4, one bed of four (2×2, new board `BED`), 4×4; rows 5, 6, 6×6; rows 7, 8, 9, 9×9 (row 8 is new).
  A chapter is still a kind of board, so the lines come back between the others; 68 lessons; each new board starts with
  one well. `PATH = 2` in mastery.ts: a child's place on path 1 is moved to the same lesson; attempts carry `path`, and
  the CSV has a `path` column. Slim text unchanged (only its *when* notes). Rich: new `start.bed`, `stone.bed`,
  `colours.8`, `names.8`, `stone.line.8` (+ Munsell twins) in six languages; `start.rooms4` no longer introduces yellow
  `colours.9` says one new colour. Every board opens with "You know these colours now: …" (owner), with Munsell twins. Drafts for native review. The tour follows the new order.
- [2026-12-14 · claude-opus-5.5] **Quiet when away; praise that says what was done; whole narrations only** (owner,
  after the field test). A locked screen (often still "visible" on Linux) no longer hears the five-minute greeting: the
  window losing focus counts as away, the clock stops, and the greeting waits for someone at the screen. Rich only:
  three unspecific praises for the whole path (*Brilliant!* after the first colour list, *proud of yourself* at the first
  4×4 stone, the last stone); a well with one colour left is explained by its colours (new `list.*` sentences: a frame
  recorded whole, then each colour a list take, `{colour}`, the one exception to "never stitched"; owner's choice), the
  first two times per kind of board and after wrong tries (*How do we know…?*), then shorter, then silence once the
  child is sure (`progress.told`, `streak > 0`). Named pebbles swell (`.well.swell`). Stones: full sentence on the first
  two of a board, then *You crossed a stone.* `Good.`/`Great!`/quick words removed. Studio: a narration recorded here
  joins the game only when complete for the pebbles in use; then private/public, default voice on this device, delete
  this narration. Privacy note updated. Slim text unchanged. New ru/fr/pl/es/zh texts are drafts for native review.
- [2026-12-14 · claude-opus-5.5] **Hidden singles explained too; the swell on the word** (owner). New `why.hidden.*`,
  `why.not.*`, `why.here` (six languages, drafts): the pebbles that shut the other wells of the row, column or bed are
  named one sentence each (grouped, swelling; shut wells ringed, `.well.shut`), same policy as the colour lists
  (`progress.told` "hidden:<board>"). A said item's `on` now fires when its colour is said: speech boundary events, or
  the slot's place in the text × the recording's length. Sentences naming one colour stay whole recordings.
