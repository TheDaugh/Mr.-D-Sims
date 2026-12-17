# Lesson tests

Run from the repo root with a static server (`python3 -m http.server 8123`). Playwright is the only dependency.

| Command | What it checks |
|---|---|
| `node tests/validate-items.js physics/lessons/content/n2l-items.js N2L` | Item bank: cloze placeholders vs blanks, option indexes, hint/worked text present, numeric answers against their independent `chk`, prediction answer at index 0, prompt variety (warning only). |
| `node tests/e2e-lesson.js newtons-second-law 1 2 3 4` | Whole lesson in Chromium at each starting band: no JS errors, every step reachable, codes, practice before the end mark, stamp at the end. The browser clock is pinned to a Wednesday 9:00 AM. `KEY=1` runs in `#key` mode. |

| `node --test tests/unit/` | Pure logic and specs: IDs (every single-character typo is caught), pacing, placement, keypad inserts, huddle blanks, and every `spec.js` (pacing valid, targets one sentence, each generator checkable at every band). |
| `TEMPLATE=physics\|chem\|calc\|stats node tests/template.e2e.js` | A simulated class period through a template: ID check, placement, timed huddle, pace trim, keypad, `#key`, full run to the stamp. `PAGE=<path>` tests a lesson made from the template. |
| `node tests/lock.e2e.js` | Locked mode in every guided lesson and virtual lab that uses it: fullscreen from Start, warning then lock on repeat exits, per-student and unlock-any codes, a code after closing the page, and never locked in `#key`, the teacher build, after 3 PM or with `#nolock`. Add a target to its `TARGETS` list when a new lesson or lab opts in. Run it with `TZ=America/New_York`; in UTC the pinned class times land outside the period and the virtual-lab targets fail on an unmodified checkout too. |
| `node chemistry/virtual-lab/test/flame.e2e.js` | Lab 4 (flame tests) through a whole period in Chromium: pre-lab, huddle 1, the seven salts, a reused splint, locked unknowns, spectroscope and Tutorial 2, practice hints, CER, huddle 2, resume, the paper page. Every screen's text goes through the word rule. |
| `node physics/virtual-lab/test/fancart.e2e.js` and `fancart.demo.e2e.js` | Lab 5 (the fan cart) in Chromium at 1280x720: pre-lab, hold screen, door, bars, balance, track, nine runs, both tutorials, graphs, Checks, CER, huddle 2 and code 2, hand-in, download, resume, teacher key, the clock at minutes 3 and 28; then the demo (nine captions, state byte-identical). `SHOTS=<dir>` writes screenshots. Unit side: `cd physics/virtual-lab && npm test`. |
| `TZ=America/New_York node tests/vlab-standard.e2e.js [lab]` | The virtual lab standard on all seven labs (six chemistry labs and the physics fan cart): the demo plays to the end, `#key` skips the name screen and pre-lab, the hash restarts the page, and (labs with huddles) the bell calls huddle 1 at minute 3 and huddle 2 at minute 25. |
| `node tests/ramp-pulley.e2e.js` and `node --test tests/unit/ramp-pulley*.test.js` | The ramp-and-pulley sandbox (`physics/sandbox/ramp-pulley.html`): start card, free play, right and wrong predictions logged to the table, tally and `MrD.profile`, sliders locked during a predicted run, copy and CSV, rain, Moon and elevator, #key (the teacher key page: code, three checkpoint sections, computed tables, Load buttons, never shown to a student), the rig never leaves its limits, and the three checkpoints (3 right in a row, miss resets, 3 misses lock, today's code, reload keeps the lock); the unit tests check the physics and every generated question against the model. Locked mode is a target in `tests/lock.e2e.js`. |
| `PLAYWRIGHT_DIR=<path> node tests/friction-push.e2e.js` | The friction sandbox (`physics/sandbox/friction-push.html`): start card, a right and a wrong prediction logged (table, tally, profile), growing the push draws friction to μs N then flat at μk N, a crate stops below μk N and keeps sliding between μk N and μs N, the Moon, the mystery crate hides μ, checkpoints (3 right pass, misses lock, wrong code, reload keeps the lock, today's code, 2 right after), `#key`. |
| `PLAYWRIGHT_DIR=<path> node tests/spring-hang.e2e.js` and `node --test tests/unit/spring-hang.test.js` | The spring sandbox (`physics/sandbox/spring-hang.html`): start card, numeric predictions right and wrong logged (table, tally, profile), a snap on the bounce graded against where it would settle, Record refuses until settled, lower gently lands on m g / k, elevator and Moon, a snap past the limit, the mystery spring hides k and the spring force, checkpoints (3 right, misses lock, wrong code, reload keeps the lock, today's code, 2 right after), `#key` with Load. The unit tests check the physics and every generated question against the model. |
| `node tests/stats-kit.e2e.js` | The shared stats widgets on `stats/shared/kit-demo.html`: curve (hidden readout, snap, keyboard), z-table (wrong row/column/side, inverse), tiles (mouse, touch, tap, keyboard), ruler, dot plot, histogram, and the Concepts tabs. `SHOTS=<dir>` writes 1366×768 screenshots. |
| `node tools/build-toolkit.mjs` | Writes the one-page printable (`keys/stats/toolkit.pdf`) and fails if it spills past one page. |
| `[LESSON=3.5\|3.6] PLAYWRIGHT_DIR=<path> node tests/lesson-board.e2e.js` | The stats lesson board (`stats/whiteboard/index.html#lesson=<id>`, default 3.4; 3.4 has seven frames, 3.5 and 3.6 five): answer covers, frame buttons scroll, a revealed answer survives a reload, the lesson saves under its own key, Start over redraws it, no console errors or outside requests. |
| `PLAYWRIGHT_DIR=<path> node tests/boards-page.e2e.js` | The teacher whiteboard page (`teacher/boards.html`): class tabs list the right lesson boards in day order, search narrows the list, a frame button opens the board at that frame, a second click reuses the board tab, no page errors. |
| `PLAYWRIGHT_DIR=<path> node tests/physics-board.e2e.js` | The physics board (`physics/whiteboard/index.html`): five shelves, each shelf loads its stencils into the Library panel (62 in all, laid out in `#all` with no NaN positions), a stencil can be placed, the board autosaves under its own key and does not touch the chem or stats keys, no console errors, no outside requests. |
| `TZ=America/New_York node tests/labs-display.e2e.js` | Opens every virtual-lab card from `chemistry/labs.js` and `physics/sims.js` at its own address and checks that the lab shows (its key is known, the title and room appear, nothing fails to load), so an unknown `?lab=` key or a broken shared import is caught. |
| `TZ=America/New_York node tests/assessment.e2e.js` | The calculus Unit 3 Review + Quiz and Review + Test pages: review needs every item, the pass mark, a retake with different questions, the next-lesson link only on a pass, no hints in the scored part. |
| `cd chemistry/virtual-lab && npm test`, and the e2e files in `chemistry/virtual-lab/test/` (`pes.e2e.js`, `pes-guide.e2e.js`, `zeff.e2e.js`) | The photoelectron and Pull Bench labs, including the checkpoint rule (3 right, 3 misses lock, today's unlock code). |
| `node tests/smoke.js` | Every lesson, hub, teacher page and the portal load with no JavaScript errors (`KEY=1` also opens each lesson at `#key`). |
| `node tests/quiz.e2e.js` | Live quiz: projector plus four students through a local PeerJS server (`npm i peer`, then `npx peerjs --port 9000 --host 127.0.0.1`). |

## New lesson checklist (spec-based, preferred)

See `templates/README.md`: `node tools/new-lesson.mjs ...`, edit the spec, run the three commands above, `node tools/build-keys.mjs <spec>`.

## New lesson checklist (older engine-only physics lessons)

1. Build the content file with `LK.for({ id, prefix, title, lib })` from `physics/lessons/engine/lesson-kit.js`: it supplies `codeBox`, `morePractice`, `notesStep`, `stamp` and `profileRecord`.
2. In the lesson config set `lib`, `stamp`, `predNames` and `investKey`. `teacher.html` then lists its codes, key and report reader with no edit.
3. Add one line to `shared/lessons.js`, an entry in `physics/sims.js`, and skills in `portal/standards.json`. `portal/adapters.js` needs a line in `physLessons`.
4. Copy `tests/lessons/newtons-second-law.js` and rewrite its `investigate` function. Run both commands above.

## Mixed reviews
`stats/unit-3-normal-distribution/unit-3-review-1-3` is a review: its own steps (Start, Warm-up with six items, interleaved Practice, Wrap-up), no huddle. Run it with `PAGE=stats/unit-3-normal-distribution/unit-3-review-1-3.html TEMPLATE=stats node tests/template.e2e.js`; its overrides are in `tests/lessons/unit-3-review-1-3.e2e.js`, and `tests/unit/review-1-3.test.js` recomputes every answer from the picture and the prompt.

## Per-lesson overrides
`tests/template.e2e.js` loads `tests/lessons/<page-basename>.e2e.js` when it exists. `tests` replaces a template test by name; `extra` adds tests. Slot 4 (`fbd-net-force`) uses it for its six-item check, huddle gate, projector page and portal decode.

## Slot 4 (fbd-net-force)

`PAGE=physics/lessons/fbd-net-force.html TEMPLATE=physics node tests/template.e2e.js` runs the standard tests plus `tests/lessons/fbd-net-force.e2e.js`: the Model problems tab, the shrunken huddle, the six-band ladder (two misses stay at band 1, clean answers reach band 5, Build capped at band 4), derive-first clozes, sims offered only for their bands, banned words on every student page and sim, and the report decode. The tests pin a Wednesday in Eastern time, so run them with `TZ=America/New_York` (or the clock-driven checks fail). `tools/build-keys.mjs` needs `pdflatex`.
