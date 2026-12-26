# Progress

Update this at the end of every session. Newest entry first.

## 2026-12-26: Physics textbook, Chapter 5 Momentum (branch `claude/physics-textbook-ch5`, built on `chem-textbook-unit5`)

- Ian (2026-12-25): textbooks for chemistry and physics modeled on the FHSST texts, with sim spots and an end-of-chapter review that students answer, get feedback on and retry. Phone first, for home study.
- Uses the shared template from the chemistry book (`shared/textbook/`, `<body class="book phys">`), laid out like `chemistry/textbook/unit-5/`: `physics/textbook/unit-5/` has `index.html` (contents with best scores), `5-1.html` (what is momentum), `5-2.html` (conservation of momentum), `5-3.html` (recoil and explosions), `review.html` (summary, quantities table, 10 key words, 12 exercises), `checks.js` (exercise makers) and `figs.css` (styles for the 4 code-drawn SVG figures). Each section: figure with a Look for list, a Predict first question, Definition and Watch out boxes, three worked examples that fade (tap through, you do one step, your turn), Say it, Sim box, a 6-item exercise and a summary. Sims linked: the three Unit 5 trailers, Proving Ground, Two Carts, Exploding Projectile. Hub card first in a new Unit 5 block in `physics/sims.js`.
- Typed items carry an optional `hint(value)` for known mistakes (wrong sign, traps such as not adding the masses). `shared/textbook/book.js` ignores it until the chemistry thread adds it to #112; the items work either way.
- Original text, figures and questions; FHSST (GFDL) supplies the layout only, credited on the contents page. Wikimedia was not reachable, so no photos.
- Checks: `tests/unit/physics-textbook.test.js` (every maker over 300 seeds; typed answers accepted, traps and wrong sign hinted, each question's numbers conserve momentum; every worked-example question lists its answer once); `node --test tests/unit/*.test.js` 529 pass; all five pages driven in jsdom with the shared book.js (every ask step, tap-through, full exercise runs, key words). Not run: Playwright smoke (no browser in the session), a real phone. Merges cleanly after #112; not on the site until both are merged to `main`.

## 2026-12-26: Chemistry textbook, Chapter 5 sections 5.1 and 5.2 (branch `chem-textbook-unit5`)

- Built from the Unit 5 online textbook plan (Claude Doc, Dec 18): a web chapter, phone first, for home study. No lock, huddle or clock. Scores stay in the student's localStorage (`mrdbook:<id>`), shown to nobody else.
- Shared template for every course's book (Ian 2026-12-26: physics gets one too): `shared/textbook/book.css` (one column, 46 px tap targets, FHSST boxes: Definition, Say it, Watch out, Sim, Summary, On the site; `body.chem` teal or `body.phys` navy; print stylesheet shows every step) and `shared/textbook/book.js` (`topBar`, `workedExamples` with tap-to-reveal and fading question steps, `check` with feedback, score, "Redo the ones I missed" and "New set", `vocab` key-word matching, `score`). Header comment in `book.js` is the how-to.
- Chemistry: `chemistry/textbook/unit-5/` with `index.html` (contents with best scores; 5.3 to 5.8 listed as coming), `5-1.html` (from the Day 1 notes on branch `claude/chem-unit5-day01-change`: same terms, worked examples and summary), `5-2.html` (conservation of mass and balancing, written before its Day 3 notes, so copy its terms into those notes), `review.html` (summary, 12 key words, 12 end-of-chapter exercises). `chem.js` (formula parser, tallies, balance check and solver, molecule shapes, particle boxes, atom pairing), `checks.js` (8 generated items per section, new numbers each visit), `sims.js` (particle viewer, equation labeler, balancer with locked subscripts). Hub card under a new Unit 5 block in `chemistry/labs.js`.
- Pictures: the campfire and steel wool images are generated (Z-Image), labeled as illustrations in their captions; Wikimedia Commons was blocked from the sandbox. Swap in real openly licensed photos with credit lines when possible.
- Checks: `node --test tests/unit/*.test.js` all pass (new `chem-textbook.test.js`: parser, every bank equation balanced and smallest, shapes keep atom counts, boxes stay inside, 400 seeds of every Check yourself item have their answer among the options). Not run: any browser check (no Chromium in the sandbox), lock and smoke e2e. Not on the site until merged to `main`.

## 2026-12-18: Unit 5 Days 3 and 5 (conservation of momentum; recoil and explosions)

- Added for each day: a trailer (`physics/conservation-trailer.html`, 61 s; `physics/recoil-trailer.html`, 70 s; same player as `momentum-trailer.html`), a lesson board (`tools/whiteboard/src/lessons/physics-momentum3.js`, `physics-momentum5.js`, shared pieces in `tools/whiteboard/src/momentum-kit.js`; frame 0 links the trailer and `/quiz/host.html`; bundle and `shared/whiteboard/lessons.js` rebuilt), a live-quiz set for the NEXT day's opening review (`quiz/sets/physics-momentum-3.txt`, `-5.txt`, 10 must-know items each, listed in `quiz/host.html`), and the Cornell notes and keys in `physics/Unit 5 - Momentum and Energy/day-03-conservation/` and `day-05-recoil/` (Ian's Word comments applied: Σp_i, Σp_f, v_f; no warm-up row; no game references).
- Boards: `physics/whiteboard/index.html#lesson=momentum3` and `#lesson=momentum5`.
- Not on the site until merged to `main`. Audio was rendered offline but not listened to.

## 2026-12-17: Unit 5 Day 2 practice sandbox (branch `claude/unit5-day01-momentum`)

- Ian (2026-12-17): practice day 2 is an application lab with Doom-style movement and camera (first-person 3D), meme targets, no 2D free-play start, and a calculation before each hit. Built `physics/sandbox/proving-ground.html` (single file, no engine, no network): a canvas raycaster (textured corridor, floor and ceiling, billboard targets) with a cart, car or truck. When the player is about to hit the target the view freezes and cuts to a side-on camera inside the same 3D corridor (vehicle, rider and target are sprites in the world), and the student answers (Day 1 only: p = m v, signs, who has more, total before). Four tiers (at rest, same way, head on, mix incl. equal and opposite), two in a row to move up, a miss clears the streak. The crash then plays from that side camera as a bouncy collision (restitution 0.4): the target flies and tumbles, belted drivers snap forward, a cart rider is thrown in a hard hit. After tier 4: free drive (1/2/3 vehicle, R new target, momentum on the bar). Characters are painted sprites rendered from Ian's low-poly STL models (`physics/sandbox/img/`, `src/build.py`; front and three-quarter side views; toilet, tpose, bean, chad, megamind, mrd with Ian's face on the head, plus doge and chungus built from boxes). The page loads `img/<name>.png` and `<name>_side.png`, keys out a plain background and trims margins. `#key` shows teacher notes and a skip button. Checked with Playwright: all 8 rounds solved by keyboard, no page errors. Replaces the Matter.js 2D sandbox (deleted). Not done: real character images, lock mode, checkpoints, hub card.
- Ian (2026-12-18) red-team of the Proving Ground: sprites too small and unrealistic, cut came too far away, no floppy people. Rebuilt `proving-ground.html`: time stops 3 m before the hit and the side camera frames the pair tightly (pixel-square zoom, follows the flying target); the target is a ragdoll of separate parts (head, torso, arms, legs; Verlet with distance limits) loaded from `img/parts/parts.json` + part PNGs (`img/src/parts.py` builds them from the STLs, replacing the whole-body sprites and `build.py`); the bumper only hits the parts it reaches, then the body is shifted so its total momentum is exactly m2 v2' from the equation. The rider is a small ragdoll too (belted in car/truck, thrown from the cart in a hard hit). A right answer cuts back to the driver's view for the crash; a wrong answer replays it from the side with the worked solution. `#key` is now a full teacher panel: jump to any tier, force vehicle and target, show the answer on each question card, skip round, free drive, restart. Checked with Playwright (all 8 rounds by keyboard, key panel, free-drive crash, no page errors) and the unit tests. Not done: lock mode, checkpoints, hub card, a first-person view of rotation (the ragdoll moves in the vertical plane, so from behind it reads as a fall away rather than a tumble).
- Shortcuts: no lock mode, checkpoints or huddle clock (it is a sandbox like the other three in `physics/sandbox/`, but unlike them has no `-model.js` or `-checkpoints.js`); not linked from the hub or teacher page; flight is slowed for the screen and says so in the key.
- Checks: Playwright run of all four quests by solution (all open the gate), no page errors, screenshots of warm-up, gate, hit and flight. Not run: repo unit tests for this page, lock e2e, smoke.

## 2026-12-17: Unit 5 (Momentum and Energy) Day 1 (branch `claude/unit5-day01-momentum`)

- Ian is building Unit 5 day by day from the learning targets (UbD slots dropped), a practice day after every notes day. Plan is in project memory, not in the repo. Day 1 = momentum (ME1).
- Added: `physics/momentum-trailer.html` (69 s, same player as `springs-trailer.html`; the bowling ball vs baseball sled test, p = mv, the tie at 93 m/s); quiz set `quiz/sets/physics-momentum-1.txt` (12 questions, listed in `quiz/host.html`); physics lesson board `tools/whiteboard/src/lessons/physics-momentum.js` (7 frames, links to the trailer and quiz; bundle rebuilt); Day 1 Cornell notes and key in `physics/Unit 5 - Momentum and Energy/day-01-momentum/`.
- Checks: `node --test tests/unit/*.test.js` 519 pass; trailer every-frame run and controls checked in Playwright; board frames screenshotted. Not run: lock/smoke e2e, no teacher-page row yet, no hub card. Not on the site until merged to `main`.

## 2026-12-17: Live quiz for student devices (branch `claude/live-quiz`)

- Ian asked for a free Kahoot-style game: students join on their own devices by QR code or link, the projector shows the questions and a live leaderboard, and questions come from plain text he pastes in. New `quiz/`: `host.html` (projector: pick a set or paste text, Open game, QR and code, Start, question with timer and answer count, answer bars, top-5 leaderboard, podium, CSV of scores), `index.html` (student: code and first name, four colored answer buttons with shapes and text, right or wrong with points and place). Space bar or a presenter clicker moves the game on.
- Question format is in the header of `quiz/quiz-core.js` and on the host page: question line, `*` right answer, `-` wrong, blank line between questions, optional `Title:` and `Time:`. Digits after letters become subscripts, `^` makes charges, `->` an arrow. Answers are shuffled each game. First set: `quiz/sets/chem-reactions.txt` (18 questions); add a set by dropping a .txt in `quiz/sets/` and a line in `SETS` in host.html.
- Network: each student device connects straight to the projector browser with WebRTC (PeerJS, vendored in `quiz/vendor/` with the QR library). The free PeerJS cloud server only introduces them, and PeerJS's default TURN relay covers most strict networks. No account, no server of ours. Risk: a school network that blocks WebRTC stops students joining; the student page says so after 15 s. The fix then is to carry the messages on the Cloudflare worker in `live/`. Scores live only in the projector tab: refreshing it ends the game.
- Students who reload or whose phone sleeps rejoin with the same name and keep their score. Duplicate names are refused; the teacher can click a name in the lobby to remove it. Teacher hub links the host page under Today.
- Checks: `node --test tests/unit/*.test.js` 519 pass (new `quiz-core.test.js`); `node tests/quiz.e2e.js` 21 of 21 (local PeerJS server, host plus four students: join, duplicate, removal, right, wrong, no answer, reload rejoin, auto reveal when all answer, clicker to the end, podium, CSV, no page errors); smoke: both quiz pages and the teacher hub load clean (the three whiteboard pages fail on an `unload` permissions-policy message from `shared/whiteboard/app/app.js`, not touched here); `check-lessons --strict` 0 errors. Not tested: the public PeerJS server and a real school network (this sandbox cannot reach them).

## 2026-12-15: `#key` gated to the teacher, teacher hub reorganized (branch `claude/key-gate-teacher-hub`)
- `netlify/edge-functions/teacher-gate.js`: on the live site, anyone not signed in at `/teacher-unlock` (passphrase = Netlify env var `TEACHER_KEY`, scope includes Functions) gets a script first in `<head>` that removes any hash part containing "key" or "preview". No env var set means `#key` is off for everyone. Local servers and tests are untouched. Test: `tests/unit/teacher-gate.test.js`.
- `teacher/index.html` is now one hub with a side menu (Today, Lessons and keys, Students, Live view, Virtual labs, Bell schedule); the two duplicate lesson tables are one, filtered by class. `shared/teachernav.js` puts the same top bar on every teacher page (hub, boards, four course pages, lab records).
- Not done: teacher pages and the key PDFs under `keys/` are still public URLs, and answers still ship inside the student page scripts. Codes are computed in public JS (`shared/codes.js`).

## 2026-12-10: Unit 4 quizzes, review and test (branch `calc-4-4-to-4-7-visual-tutorials`, same PR as 4.4 to 4.7)

Ian asked for quizzes for each related group of lessons, a review and a test at the end ("maybe 2 quizzes + 1 review + test"). Four self-paced pages in `calculus/unit-4-contextual-applications/`, all built on `LK.assessment` with the lessons' own skill generators (no new question bank): `unit-4-quiz-1` (4.1 to 4.3, 15 problems, next goes to 4.4 Part 1), `unit-4-quiz-2` (4.4 to 4.7, 16 problems, 2 per lesson part, next goes to the review), `unit-4-review` (all 11 lessons, two hinted problems each, not scored, next goes to the test) and `unit-4-test` (all 11, 22 problems, 2 per lesson part, next goes back to the calculus hub). Quizzes and test: one try each, no hints, band 3, pass mark 85% (13 of 15, 14 of 16, 19 of 22), next link only on a pass, retake draws different skills and numbers, scores recorded with `MrD.profile.record`, locked mode on.

Split is my call: 4.1 to 4.3 (rates in context and motion) and 4.4 to 4.7 (related rates, linearization, L'Hôpital) so every lesson is on one quiz. It is a `sources` list in each `.content.js`, so moving 4.4 and 4.5 to their own quiz is a small edit. The review and test are not tied to any CED exam item list.

Engine: `assess.js` gained `review:false` (no Review tab; used by the quizzes and test because a separate review page exists) and `reviewOnly:true` (Start, Review, Ready). Its result line "Show Mr. D this page" now says "your teacher".

Checks run: `node --test tests/unit/*.test.js` 441 pass (new Unit 4 cases: every lesson on a quiz, review and test; counts split evenly; next links exist; every scored item well formed over four attempts and 25 seeds); `TZ=America/New_York node tests/assessment.e2e.js` all passed (extended: the three Unit 4 scored pages fail one over the line, retake differs, pass mark passes with the link, #key; the review page needs all 22 problems then shows Ready with the test link); `node tests/lock.e2e.js` Unit 4 targets 4 of 4; `node tests/smoke.js` all 61 pages load clean; `node tools/check-lessons.mjs --strict` 0 errors; review, quiz 2 and test result viewed in screenshots at 1366x768.

Not done: the pass mark is enforced on the result page only (a student can open the next page by address). No key PDFs for these pages (Unit 3's have none either; the teacher view is `#key`). The teacher bar still shows the "Huddle code" chips here.

Not on `main` until Ian merges. Direct URLs after merge: `/calculus/unit-4-contextual-applications/unit-4-quiz-1.html`, `unit-4-quiz-2.html`, `unit-4-review.html`, `unit-4-test.html` (add `#key` for the teacher view).

## 2026-12-10: Practice day for 4.6 alone, with five star tabs (branch `stats-checker-4-6`)

- New `stats/unit-4-two-variable/practice-4-6.html` and `checker/day-4-6.js` (on the shared engine), built from Ian's 4.6 practice and exit slip key (ice cream line ŷ = −50 + 4x, data 60 to 90°F). Hub card in Unit 4, lock target in `tests/lock.e2e.js`. `day-4-5-4-6.js` now exports its lines and helpers so the two days share stories.
- Warm-up (3 items from 4.5), six-card picture Notes (predict, where is the data, extrapolation, random residual plot, curved residual plot, say it with both checks), parts: Inside or outside, Predict, Can you trust it, Bend the data (slider sim: make the residual plot random scatter, then a curve), Why not, Is the line a good model.
- Stars: Spot the mistake (Lia-style claims), Undo it twice (find x from actual and residual), A reasonable-looking answer (extrapolation even when the number looks fine), How many can you trust, Which prediction can you trust (two predictions, two residual plots; Only A / Only B / Both / Neither, balanced).
- Residual plots are generated and resampled until the pattern is clear for the band (random: |r with the squared distance from centre| under 0.3; curve: at least 0.85).
- Checks: every generator at bands 1-3, 300 runs each (answers finite, in `opts`, no repeated options, counts 1-4, no negative predictions in the "looks reasonable" tab); a student walk-through (ID, begin, warm-up, notes, six parts including the sim, five stars, practice, end, saved score) with no console errors; an old save missing the star and sim state opens every new tab.
- Fix found on the way: closing the page in the 1.6 s after the bend sim's last task reopened onto a crash; the sim now finishes instead.
- Known, not changed: the 4.3-4.4 "make the scatterplot" sim has the same pattern (`order[ST.k]` after the last task).

## 2026-12-15: Level Check rubric and progress panel (branch `stats-level-rubric`)

- Rubric, 10 points per check (`portal/level-rubric.js`, tested in `tests/unit/level-rubric.test.js`): Completion 0-3 (finished, retested the misses), Growth 0-3 (retest gain; a first try already at 210 earns full marks), Achievement 0-4 (final level against the student's own goal level, default On target; only an unfinished check scores 0). Totals: 9-10 Exceeds, 7-8 Meets, 5-6 Approaching, 0-4 Beginning. The written rubric is a doc in the project ("Level Check Rubric (Stats, Unit 4)").
- Level checks now save their scaled scores in the profile record (`rec.lv`: score, first try, level, counts, per-target scores); `MrD.profile.clean()` used to drop them. Records made before this carry no `lv`: the portal's "Use the scores saved on this device" fills them in from the check's own `lv:history` on that laptop.
- Portal: a "Level checks" panel (class table by check with score, level, first try, gain, rubric total and parts; per-student goal select kept in `mrd.lvgoals` on the teacher's computer; per-student chart against the 210 line and the lowest targets of the latest check). Level-check records no longer feed the standards tally (adaptive, so first-try share means nothing there).
- Students see their own Finishing and Growth points (of 6) on each check's results screen (`pointsCard` in `level.js`, uses `portal/level-rubric.js`, loaded by the three check pages); the teacher adds the Level points (0-4) from the portal, since the goal lives on the teacher's computer. A student-facing rubric PDF is for Google Classroom.
- Checked: unit tests 507 pass, strict lessons 0 errors, lock e2e stats pass, browser runs of the portal (class and student views, old-record backfill, export keeps `lv`) and a real check writing `lv`.

## 2026-12-10: Level Checks for 4.4-4.6 and the whole of Unit 4 (branch `stats-level-4-4-unit`)

- Two new checks on the `level.js` engine (check, review, retest, level and change): `level-4-4-4-6.html` (5 targets x 4 = 20 questions, for Fri Dec 11) and `level-unit-4.html` (7 targets x 3 = 21, for Mon Dec 14). "Full unit" is taken as 4.1-4.6; the repo has no 4.7 content.
- Targets are defined once in `checker/level-unit-4-targets.js` and both checks pick from it; every question type comes from the practice-day files. Hub cards for all three level checks are in the Unit 4 block (the 4.1-4.3 card had been dropped from `stats/sims.js` upstream; restored).
- Bug fixed in `level.js` (it affected the live 4.1-4.3 check): `overallB()` took `max(overall, base())` and `base()` is -0.5 with no earlier attempt, so every final score was floored at 190 (Nearly there) after review, even all wrong with every retest wrong. The floor now applies only when there is an earlier attempt.
- Checked: unit tests 496 pass, `check-lessons --strict` 0 errors, `lock.e2e.js stats` all pass (two new targets), each type's `make` run 300 times per band on all three checks (finite, MC answer in options), Playwright walks on both pages (half then right, half then wrong with retry, perfect, reload mid-review and after done, `#key`), smoke has the same 3 whiteboard errors as main.

## 2026-12-08: Real statistics bell (branch `stats-bell-times`)

- Stats is 1:00-1:50 Monday to Thursday and 1:20-2:00 Friday (Ian). The 10:00 placeholder meant stats pages never went full screen in class. Older notes calling the times placeholders are out of date.

## 2026-12-08: Three more star questions each in the 4.3-4.4 and 4.5-4.6 checkers (branch `stats-unit4-more-stars`)

- Both now have five star tabs, like 4.1-4.2. 4.3-4.4: Pick the plot, The whole description, Spot the mistake about r. 4.5-4.6: Find x, How much does it change, Who beat the prediction.
- Also carries the saved-state fix for blank new tabs (commit 9f24b24), pushed after PR #72 merged and so never on main.
- Checks: each new generator run 400 times; new tabs opened from `#key` and from an old save, no console errors; unit tests 485 pass; `lock.e2e.js stats` pass; check-lessons 0 errors; smoke 3 errors (the three whiteboard pages).

## 2026-12-08: Level Check 4.1-4.3 gets review and retest (branch `stats-level-retest`)

- Ian: students did not know what they got right or wrong. Same day as the check, the student now reviews and retests. After the 20 questions: REVIEW up to 6 missed types (lowest band first, one per target and type) with the answer and a "How to get it" line (the generator's own hint), RETEST each on fresh numbers with no hints, then see their level word, score and the change ("moved up from Starting (169) to Nearly there: +25 points"). "Try the N you still missed" repeats review and retest, as often as the student likes. A perfect first try skips review.
- Scoring: each retest replaces the miss it came from (`effective()` in level.js), so the level can only stay or rise; the displayed difference is clamped at 0 to hide a 1-point rounding wobble. `pickMissed()` and `effective()` are exported and unit tested.
- This supersedes the 2026-12-04 rule that the student screen shows no number or level word: Ian asked to show the level and the difference. The scale bar, per-target table (now with retest marks), last-time and first-versus-final line stay behind "For your teacher" (today's unlock code) and in `#key`. Locked mode now ends at the results screen, so retries are unlocked.
- Saved state gains `phase`, `slots`, `queue`, `rounds`, `first`; a reload mid-review or mid-retest resumes (the review of a question shown before the reload is a fresh question of the same type). History keeps `first` and final score per day. `MrD.profile.record` gets the first-try items plus the retest items (`firstTry: false`).
- Bug found and fixed while testing: the retest list was recomputed from the still-missed slots, so a right answer shifted the list and skipped the next question; each round's list (`ST.queue`) is now frozen.
- Checks run: unit tests 487 pass; `check-lessons --strict` 0 errors; `lock.e2e.js stats` all pass; smoke 3 errors, the same three whiteboard pages as main; Playwright walk of: half right then all retests right (169 to 194, +25), half right then all retests wrong with a second try (no change, retry loop works), perfect (no review), reload mid-review, reload after done, `#key` reaches review; no console errors.

## 2026-12-04: Day 5 springs trailer and two board sims (branch `physics-forces-day5-trailer-sim`)

- Ian asked for a very exaggerated myth-buster trailer for Day 5, and a whiteboard simulation based on what the springs board already had: a spring with its graph, then the connected spring system.
- `physics/springs-trailer.html`: 80 s, pixel opener to full resolution and back to pixels for the title card. Myth "twice the stretch, twice the pull", bricks, then a bowling ball, anvil, piano, cow and elephant, a straight-line graph, one more elephant snaps it (elastic limit), CONFIRMED and BUSTED stamps, "A spring is a force meter." Hub card in `physics/sims.js`, teacher row in `teacher/index.html`.
- Springs board now has 8 frames. Frame 6: hanging mass on a spring (mass slider, spring choice, Record) drawing the F-vs-x graph live. Frame 7: Day 4 cart and hanging mass with a spring in the rope, Release shows the held stretch mg/k shrink to T/k once it moves. The board app got a small sim layer (`sim-*` element ids patched without touching student ink; panel above the frame buttons). Service-worker cache bumped in physics, chemistry and stats.
- Checks run: trailer every-frame run 0 to 80 s every 0.25 s (no throws), 40+ stills viewed, controls (play, +5, pause stays paused, back while paused, scrubber drag, arrow key), offline audio render (80 s, not silent; not listened to). Board frames 6 and 7 driven in Chromium (sliders, Record, Release).
- Not run or not verified: listening to the audio; the live site (not reachable from the sandbox). `tests/lesson-board.e2e.js` always fails one check on a Chromium "unload" message, which was true before this change.
- Not on the site until Ian merges.

## 2026-12-04: Physics Forces cycle 1, practice after every notes day and a day-5 quiz (branch `physics-forces-cycle1`)

- Ian: the notes need a clear objective, a hook that works, a method to memorize and practice inside them; the class forgets by day 3, so practice after every day; "quizzes on the 5th day after DI 1 and 2 and practice 1 and 2". His pick: build cycle 1 (friction, inclines) as notes, practice 1, notes, practice 2, quiz.
- Built: do-now strips for days 2 to 4 (spaced: yesterday, two days ago, earlier), Practice 1 (friction; wet sand and the Egyptian sled) and Practice 2 (inclines; the 1-in-12 wheelchair ramp) sheets, exit slips, key, run sheet, and a 23-point quiz with key. README section; sources in `src/cycle1/`. Every answer recomputed in Python; every page rendered and read.
- Not built: boards for the two practice days; the rebuilt Day 4 systems notes and the board animations Ian also asked about (still waiting on his go-ahead); the notes-day template (target, hook, method card, practice inside) is not yet applied to Days 1 and 2.
- Found: the Day 7 commit (quiz, flex sheet, run sheet; f9fd171) is on `physics-forces-day6-scales` on the remote but is not in `main`. Day 6 is in `main`; Day 7 is not live.

## 2026-12-04: Level Check for stats 4.1 to 4.3, a new adaptive scaled-score format (branch `stats-level-check-4-1-4-3`)

- Ian asked for a concept checker for 4.1-4.3 that is not graded on right/wrong but gives a level, like the elementary-school online tests (MAP / i-Ready), with questions tied to learning targets and changing with how the student is scoring. Not linked from the hub on purpose: Ian does not want it published for students yet. Direct URL only once merged: `stats/unit-4-two-variable/level-4-1-4-3.html`.
- New shared engine `stats/shared/checker/level.js` (reusable for other units: one content file per check). 3-parameter logistic model (guessing floor 1/options on multiple choice), EAP estimate on a grid; band difficulties 1 = -1.5, 2 = -0.5, 3 = 0.5, star = 1.5; scale 200 + 20θ clamped 140-260, so the regular-level standard (band 3) sits at 210. Levels: Starting < 170, Building 170-189, Nearly there 190-209, On target 210-229, Beyond 230+. Each target gets its own estimate (shrunk toward the overall one) and the next question for that target is the band nearest it.
- Content `stats/unit-4-two-variable/checker/level-4-1-4-3.js`: five learning targets (read a two-way table; percent from a table; association; read a scatterplot; describe a scatterplot), four questions each, 20 in all, rounds in a fresh target order. Every question comes from the practice-day generators (day-4-1-4-2.js, day-4-3-4-4.js), so bands mean the same thing; 4.1-4.2 star types are the top rung for the percent and association targets.
- No hints or marks during the check; "I don't know yet" counts as a miss. End screen: Stats Level number, level word, a coloured scale bar, and a per-target table with a next step that points to the matching practice-day part. Locked mode from Begin. Uses "teacher", not a name. Score, level and per-target scores go to `MrD.profile.record`. `#key`: answer, band and live estimate on every question, answer-right/answer-wrong buttons, and a key desk explaining the scale.
- Checks run: new `tests/unit/stats-level.test.js` (simulated students at θ -2 to 2 land within 0.6 of their true ability on average; all right = Beyond, all wrong = Starting); unit tests 484 pass, 0 fail; `lock.e2e.js stats` all pass incl. the new target; `check-lessons --strict` 0 errors; smoke 3 errors, the same three whiteboard pages as on main. Playwright walk of three students: all right 255 (climbed to star items), all wrong 140 (dropped to band 1), half right 197 (settled in bands 2-3); finished state survives a reload; no console errors. Question and end screens screenshotted.
- Same day, Ian: 3 of 5 students are low (one very low) and should not be made self-conscious; solid at band 1 is good for them. Changes: (1) questions are picked one step easy (the band nearest θ - 1), so students get about 3 in 4 right; (2) the student end screen shows only can-do statements (a band is claimed only where θ ≥ its difficulty + 1, and "Building" earns the first) and one next step, with no number, level word or bar; the number, level, bar, per-target bands and last score are behind "For your teacher" (today's unlock code) and in `#key`; (3) each student's level-check scores are kept on the device (`lv:history`) and "You are up from last time" shows when the score rises, nothing when it does not. Checked: unit tests pass (incl. pickBand), lock e2e passes, browser walk of three students found no score or level words on the student screen before the code, the up message shows after a seeded lower score, no console errors.
- The shared `MrD.profile` store keeps only items (its `clean()` drops extra fields), so the portal sees per-item results, not the scaled score; the score is on the student's computer behind the teacher code.
- Not on the site until Ian merges, and even then not on the hub.

## 2026-12-02: Three more star questions in the 4.1 and 4.2 concept checker (branch `stats-4-1-4-2-more-stars`)

- Ian asked for more challenge questions in the 4.1 and 4.2 checker. `stats/unit-4-two-variable/checker/day-4-1-4-2.js` now has five star tabs (was two): ★3 "Make it equal" (how many would have to ...for no association, by undoing the other group's percent), ★4 "Put the groups together" (two bars plus group sizes, the percent of everyone; the average of the two bars is the trap), ★5 "Which is stronger?" (two tables, the bigger percent gap wins; generated so the table with the bigger count difference is the weaker one). Star tables use group sizes in twenties and percents in fives, so every count is whole and every answer computed from the table drawn. Day intro and key-desk timing updated (stars 15-20 min). No engine change except `asType` keeping a question's own pictures.
- Checks run: 500 generated questions per star type in Chromium (answers finite, whole where required, the multiple-choice answer among its options, no console errors); `lock.e2e.js stats` all pass (incl. the 4.1-4.2 checker); unit tests 481 pass, 0 fail; `check-lessons --strict` 0 errors; smoke 66 pages, 3 errors (the three whiteboard pages' Chromium "unload" message), the same 3 on main. ★3, ★4 and ★5 screenshotted in `#key` and the keys worked by hand.
- CLAUDE.md still says no stars or extensions on the student page; the checkers keep star tabs by Ian's 2026-11-19 decision, so that line still disagrees with them.
- Stats bell times in `shared/bell.js` are still placeholders (TODO), so the 42-minute end mark depends on them.
- Not on the site until Ian merges.

## 2026-12-01: Lesson boards redraw after "Reset the canvas" (branch `fix-board-reset`)

- Bug: wiping a lesson board with the menu's "Reset the canvas" saved an empty scene under the lesson's key, so reopening `#lesson=<id>` showed a blank board instead of the lesson.
- Fix (`tools/whiteboard/src/app.jsx`, all lesson boards, every course): a saved lesson scene with no lesson frames counts as no save (the key is removed and the lesson is drawn again), and an empty lesson scene is never saved. Drawings on an intact board still save as before. Board caches bumped (chem v19, physics v5, stats v10).
- Checked in Playwright on chem trends and bonding, physics friction, stats 3.4: frames come back after wipe and reopen; a drawing still persists.

## 2026-11-26: Physics Forces Day 6, Virtual Lab 6 (the Spring Scale Bench) and the practice kit (branch `physics-forces-day6-scales`, from `physics-forces-day5-springs`)
- Ian: base Day 6 on the photoelectron virtual lab (tutorial, help, application, beyond the everyday). His picks: the spring scales lab (A calibrate, B table and hanging mass, C Hyatt skywalks, D hanging chain, three checks), 25 minutes.
- Built: `physics/virtual-lab/src/engine/scales.js` (model, generated checks, hints, huddle blanks), `src/ui/scales.js` (kind `scales`, on the PES and Pull Bench interface: one bench dialog with four SVG rigs, step card, tutorial arrows, help lock, demo of 10 captions, `#key` key rows, one notes huddle at the middle), `content/labs/06-spring-scales.json` (every student word, a term list), room `content/rooms/physics-scales.json`, `scale_rig` art and icon; registered in `src/host.js`. Hub card in `physics/sims.js`. Lock and vlab-standard e2e targets added; smoke now includes the lab and its `#key` page (and skips query strings when checking a file exists).
- Found and fixed while testing: the Record button's handler shared its name with the lab's `record(base)` export, so Record did nothing; and events logged `{ type }` in their data, which overwrote the event's own type in the log (the lab now logs `check`). The Pull Bench (`zeff.js`) has the same `type` collision in `zeff_attempt`, `zeff_lock`, `zeff_pass` and `zeff_unlock`; not changed here.
- Day 6 paper kit: sheet (2 pages), Set B, exit slips, key with likely errors and the 4-of-5 decision, run sheet; board `physics/whiteboard/index.html#lesson=practice6` (4 frames; frame 1 is the lab's huddle). Board caches bumped (physics v4, chem v18, stats v9). README Day 6 section; PLAN.md entry.
- Checks run: physics virtual-lab `npm test` 55 pass (19 new across `scales.test.js`, `scales-words.test.js`, `scales-room.test.js`; `room.test.js` now expects the new art key); chemistry virtual-lab `npm test` 106 pass; unit tests 481 pass; `check-lessons --strict` 0 errors; `physics/virtual-lab/test/scales.e2e.js` all pass (route with arrows, all four parts, the three checks: hint without the answer, a new question after a miss, three right pass, three misses lock, reload keeps the lock, wrong code fails, today's code resets only that check, help locks; huddle at minute 13 and none at minute 3; record; demo leaves state unchanged); `vlab-standard.e2e.js physics`: lab 6 all pass, fan cart fails "huddle 2 at minute 25", which fails the same way with this branch's changes stashed; `lock.e2e.js "physics 0"` both pass; `boards-page.e2e.js` all pass; lesson-board e2e physics practice6: 1 fail, the Chromium "unload" message every board logs; smoke 66 pages clean. All four rigs, the demo frames, all four board frames and every page of the kit screenshotted and read.
- Not on the site until Ian merges.

## 2026-11-26: Physics Forces Day 5 (springs) and the Spring Sandbox (branch `physics-forces-day5-springs`, from main after PR #67)
- Day 5: Cornell notes and key (2 pages each, `physics/Unit 3 - Forces/src/day-05-notes/`), board `physics/whiteboard/index.html#lesson=springs` (`tools/whiteboard/src/lessons/physics-springs.js`), board script (3 pages). README Day 5 section; e2e frame count 6. PR #67 is live, so the three board caches were bumped again (physics v3, chem v17, stats v8).
- Spring Sandbox for Day 6, the sim the plan was missing: `physics/sandbox/spring-hang.html` with `spring-hang-model.js` and `spring-hang-checkpoints.js`, on the friction sandbox's pattern (same checkpoint and locked-mode code). Damped Hooke's law (zeta 0.30, author_set), elastic limit 45 cm (snaps, the mass falls to the base), elevator acceleration, planets, ruler, numeric predictions, Record only when settled, force-against-stretch graph from the table, three typed checkpoints, `#key` with Load. Hub card in `physics/sims.js`; lock e2e target; smoke now 64 pages.
- Found while testing: a released mass overshoots, so with less damping a correct settling prediction could snap on the bounce and be marked wrong. Damping raised to 0.30 and a bounce-snap is graded against where it would settle, with a message saying so.
- Checks run: unit tests 481 pass, 0 fail (11 new in `spring-hang.test.js`); `tests/spring-hang.e2e.js` all pass (new); `tests/friction-push.e2e.js` all pass; `TZ=America/New_York tests/lock.e2e.js spring` pass; smoke 64 pages clean; `boards-page.e2e.js` all pass (18 boards); `check-lessons --strict` 0 errors; lesson-board e2e for physics springs: 1 fail, the Chromium "unload" message every board logs. Notes, key, script and all six board frames read; the sandbox, its graph, a snap and its key page screenshotted and read.
- Not on the site until Ian merges.

## 2026-11-25: Physics Forces Day 4, connected objects (same branch, `physics-forces-friction-day1`)
- Built: Cornell notes and key (2 pages each, `physics/Unit 3 - Forces/src/day-04-notes/`, figures for two carts, a table with a hanging mass and an Atwood machine); board `physics/whiteboard/index.html#lesson=systems` (`tools/whiteboard/src/lessons/physics-systems.js`); board script (3 pages, xelatex). Every tension checked from both objects by code. README Day 4 section; e2e frame count 6.
- Checks run: unit tests 470 pass, 0 fail; smoke 62 pages clean; `boards-page.e2e.js` all pass (17 boards); lesson-board e2e for physics systems: 1 fail, the Chromium "unload" message every board logs. All six frames screenshotted and read (the table's leg ran through the hanging mass; fixed and re-read); every page of the notes, key and script read; no missing characters.
- Not on the site until Ian merges.

## 2026-11-25: Friction Sandbox and Physics Forces Day 3 practice (same branch, `physics-forces-friction-day1`)
- Ian: the old Friction Ramp sim (`physics/lessons/sims/friction.html`) "is not up to snuff." It had no scene (a free-body box only), nothing moved, its one question named a push the page never showed, and a sliding block could never stop (a push below μk N gave a negative acceleration forever). Replaced for the Forces unit by a sandbox built on the ramp-pulley pattern: `physics/sandbox/friction-push.html` with `friction-push-model.js` and `friction-push-checkpoints.js`. The old page is unchanged inside the slot 4 FBD lesson.
- The sandbox: warehouse floor, push machine, five surfaces (`author_set` textbook values) or your own μs and μk, mass 1 to 40 kg, four planets; steady push or Grow the push (10 N/s); force arrows, instruments with a speed graph, the friction-against-push graph (records the exact break point); Predict, then push (logged, tallied, saved with `MrD.profile.record`, lesson `friction-sandbox`); Record table, copy and CSV; three checkpoints on the shared rule (how big is friction; read μ from a mystery crate, μ hidden; find a), every answer typed, generated from the student ID, the generator keeps every push 20% from the limit and a holding push 15% away from μk N so a wrong method cannot land on the right number; `#key` teacher key with Load buttons; locked mode. Hub card in `physics/sims.js`; lock e2e target added.
- Day 3 practice kit: sheet (2 pages, Canton Avenue items 9 to 13), Set B, exit slips, key with likely errors and the 4-of-5 decision, run sheet, board `physics/whiteboard/index.html#lesson=practice3`. Canton Avenue's 37% is the city's sign figure; dry 0.70 and icy 0.10 are typical textbook values, labeled as such on the run sheet.
- Smoke now includes both sandboxes and their `#key` pages (they were not in it before).
- Checks run: unit tests 470 pass, 0 fail (12 new in `friction-push.test.js`); `tests/friction-push.e2e.js` all pass (new, 30 checks); `TZ=America/New_York tests/lock.e2e.js friction` pass; `tests/ramp-pulley.e2e.js` all pass; smoke 62 pages clean; `check-lessons --strict` 0 errors; `boards-page.e2e.js` all pass; lesson-board e2e for physics practice3: 1 fail, the Chromium "unload" message every board logs. Sandbox, its checkpoint card and key page, and all four board frames screenshotted and read; every page of the sheet, Set B, slips, key and run sheet read.
- Not on the site until Ian merges.

## 2026-11-25: Physics Forces Day 2, inclines (same branch, `physics-forces-friction-day1`)
- Built: Cornell notes and key (2 pages each, `physics/Unit 3 - Forces/src/day-02-notes/`); board `physics/whiteboard/index.html#lesson=inclines` (`tools/whiteboard/src/lessons/physics-inclines.js`, a ramp drawn to its angle with a rotated block); board script (4 pages, xelatex). One 5.0 kg block on 20° all day; none are test numbers. README Day 2 section; e2e frame count 6.
- `tests/lesson-board.e2e.js`: the covers check is now `>=` (it wanted more than 10 and the chem and physics boards have exactly 10, so it failed on every one of them).
- Checks run: unit tests 458 pass, 0 fail; `boards-page.e2e.js` all pass (the page now lists 15 boards); smoke 58 pages clean; lesson-board e2e for physics friction and inclines, chem bonding and stats 3.4: covers now pass, 1 fail each, the Chromium "unload is not allowed" permissions message, which every board logs in this browser. All six inclines frames screenshotted and read; every page of the notes, key and script read; no missing characters in either script.
- Not on the site until Ian merges.

## 2026-11-25: Teacher whiteboard page (same branch, `physics-forces-friction-day1`)
- Built `teacher/boards.html`: one tab per class (physics, chemistry, statistics, calculus), each with the blank board, every lesson board grouped by unit in day order, a search box, and a button for every frame. Links open in one named tab per class, so the pen display reuses the same tab. Linked from `teacher/index.html` and from the physics, chem and stats teacher pages (`boards.html#<class>`).
- Board changes (`tools/whiteboard/src/app.jsx`): `#lesson=<id>&frame=<n>` opens a lesson at frame n; a hash change reloads the board (pagehide saves first), so switching lessons in an open tab works.
- `tools/whiteboard/build.mjs` now writes `shared/whiteboard/lessons.js` (the lesson-board index) from `app.jsx` and each lesson's ID, TITLE and FRAMES (`tools/whiteboard/lesson-index.mjs`). New boards appear on the page after a rebuild; `tests/unit/board-index.test.js` fails if the index is stale. Lesson TITLEs should read `<Course> Unit N · Day N · Topic` so the page sorts them. The friction board's title now has "Day 1".
- Checks run: unit tests 458 pass, 0 fail; `tests/boards-page.e2e.js` all 12 pass (new); smoke all 58 pages load clean (boards.html added). Page screenshotted on the physics and chem tabs.
- Not on the site until Ian merges.

## 2026-11-25: Physics Forces, last block: plan, test, equation sheet, Day 1 friction (branch `physics-forces-friction-day1`)
- Plan: `physics/Unit 3 - Forces/README.md` right-sizes the UbD v3 targets F10 to F16 and F19 into standards 3.10 to 3.15 (core and stretch, cut list), a 10-day map (notes, notes, practice; quiz; cargo-ramp practice; review; test) and one real thing per practice day (Canton Avenue, Hyatt skywalks, hanging chain, cargo ramp). Practice days are online sim first, then a worksheet (no lab gear yet). The third law already had its quiz.
- Built: test and key (39 points, `src/test/test.tex`, pdflatex with `mode.tex`); equation sheet (`src/eq-sheet/`); Day 1 Cornell notes and key (2 pages each, `src/day-01-notes/`); board script (4 pages, xelatex); the first physics lesson board, `physics/whiteboard/index.html#lesson=friction` (`tools/whiteboard/src/lessons/physics-friction.js`, registered in `app.jsx`). Shared bundle rebuilt, so all three board caches bumped (physics v2, chem v16, stats v7). `tests/lesson-board.e2e.js`: friction 6 frames; MINCOVERS is 10 for every board but stats.
- Checks run: `node --test tests/unit/*.test.js` 456 pass, 0 fail; `tests/smoke.js` all 57 pages load clean; `BOARD=physics LESSON=friction tests/lesson-board.e2e.js` 6 of 8 pass. The two fails also fail on `BOARD=chem LESSON=bonding` before this change: the covers check wants more than 10 and the boards have exactly 10, and Chromium logs an "unload is not allowed" permissions message. All six frames screenshotted and read; every page of the notes, key, test, key and script read.
- Not run: check-lessons, template and lock e2e (no lesson page changed).
- Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 bundle 3, Days 7 to 9, and Quiz 1 (same branch, not pushed)
- Built: Quiz 1 (after Days 1 to 6; 28 points, key); Day 7 notes (covalent bonds), Day 8 notes (naming molecules, bond types), each with key (2 pages each), board (`#lesson=covalent`, `#lesson=naming`) and board script (3 pages each); Day 9 practice kit (sheet, Set B, slips, key, run sheet) and board `#lesson=practice9`. sw.js cache v15; e2e frame counts 6, 6, 4.
- Standing rule recorded in the unit README: a quiz after every two notes-and-practice blocks.
- Checks run: board bundle builds; check-lessons and unit tests (see below); notes and key pages read for Days 7 and 8; Day 9 sheet read; quiz and key read.
- Not run: board frames not screenshotted, lesson-board e2e and smoke (no local server); Trends Lab hydrogen pairs and the dish stage not opened in a browser; the Day 7 and 8 script pages were not all read; the Day 9 key and slips pages were not read.
- Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 day 6, practice for ionic bonds, formulas and names (same branch, not pushed)
- Built: sheet (2 pages), Set B, exit slips, key, run sheet, board `#lesson=practice6` (sw.js cache v12, e2e frame count 4).
- Checks run: board bundle builds; sheet and key pages read; every PDF converted.
- Not run: board frames not screenshotted, lesson-board e2e and smoke (no local server); the Trends Lab stages 2 and 3 were not opened in a browser. Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 day 5, ionic formulas and names (same branch, not pushed)
- Built: notes and key (2 pages each), board `#lesson=formulas` (sw.js cache v11, e2e frame count 6), board script (2 pages).
- Checks run: board bundle builds; both notes PDFs are 2 pages and the key was read; script compiles and page 1 was read.
- Not run: board frames not screenshotted, lesson-board e2e and smoke (no local server). Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 day 4, ionic bonds and ion charges (same branch, not pushed)
- Built: notes and key (2 pages each), board `#lesson=ionic` (sw.js cache v10, e2e frame count 6), board script (3 pages).
- Checks run: board bundle builds; both notes PDFs are 2 pages and were read page by page; script compiles and pages 1 and 2 were read.
- Not run: board frames not screenshotted, lesson-board e2e and smoke (no local server). Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 day 2, why atoms bond and Lewis dot symbols (branch `chem-unit4-day2-bonding`)

- Cornell notes (`day-02-bonding-notes.docx`, key, PDF; two pages): valence electrons, the octet rule, Lewis dot symbols, unpaired electrons; a check at the foot of each part; exit check and summary. Built with the Day 1 template (docx-js, matplotlib figures in `src/day-02-notes/`).
- Lesson board `chemistry/whiteboard/index.html#lesson=bonding` (`tools/whiteboard/src/lessons/chem-bonding.js`, registered in `app.jsx`): six frames, preset only the bare table, the Ne/Na/Cl shell pictures, empty Lewis boxes and the empty unpaired-electron row; Words box per frame; covered checks. Chem board cache bumped to v9; `tests/lesson-board.e2e.js` knows the frame counts for `trends` and `bonding`.
- Board script `chemistry/unit-4-bonding/day-02-bonding-board-script.pdf` (and .tex): SAY / DRAW with a picture / ASK / WORDS / CHECK, time checkpoints, behind and ahead plans.
- Dot convention matches the Unit 4 test (Ca two singles; P a top pair and three singles).
- Day 3 practice (same branch): `day-03-practice-sheet` (two pages), `-sheet-b`, `-exit-slips`, `-key` (likely error per item, exit answers, 4-of-5 decision), `-run-sheet` in `chemistry/unit-4-bonding/`; board `#lesson=practice3` (`chem-practice-3.js`, four frames: warm-up, Trends Lab prompt, whiteboard rounds, exit check). The online half is the existing Trends Lab (4.0 only); Lewis symbols and unpaired electrons are on paper. Every sheet was rendered and read; the board frames were not screenshotted.
- Checks run: `node --test tests/unit/*.test.js` (456 pass), `node tools/check-lessons.mjs --strict` (0 errors), notes and key rendered to PDF at two pages and read page by page, board script compiled with xelatex and read page by page. Not run: the board frames were not screenshotted and `tests/lesson-board.e2e.js` (`BOARD=chem LESSON=bonding`) and `tests/smoke.js` were not run, because they need a local server on port 8123. Not on the site until Ian merges.

## 2026-11-24: Chem Unit 4 day 1 board, hybrid style (branch `chem-unit4-day1-hybrid`)

- `#lesson=trends` rebuilt: preset pictures only (bare tables, atoms to scale, empty reactivity grid), empty space to draw in, a green Words box per frame to tick off, a check question with a covered answer at the foot of each part, an exit-check frame. Pen colors fixed for the lesson (legend on frame 0): blue shells/distance, red protons/pull, green new words, purple shared electrons.
- Board script rewritten as SAY / DRAW (in the pen color) / ASK / WORDS / CHECK with the 4-of-5 rule; `chemistry/unit-4-bonding/day-01-trends-board-script.pdf`.
- Chem board cache bumped to v8 so browsers drop the old offline copy.

## 2026-11-21: Chem Unit 4 day 1, trailer v3 and Trends Lab (branch `chem-unit4-trends-v2`; the trailer v2 is on `main`, this is not)

- Trailer: no Beyblade plane, no K.O.; keeps VS. Subshell-colored 3-D clouds (`atom-cloud.js`), a core-charge tug (Na +1, Cl +7), the electron cloud travels to Cl's open spot, numeric gauges (radius pm, ionization energy kJ/mol, electronegativity 0 to 4), an energy magnitude meter (411 kJ per mole of NaCl). Flat navy background, no neon grid (Ian, 11-21).
- Explore rebuilt as the Trends Lab (`trends-explorer.html`): stage 1 one atom (size on pick, ionization energy by removing an outer electron), stage 2 one of each (electron moves or is shared, electronegativity measured), stage 3 a dish of up to 12 atoms. The periodic table stays dark until measured; "Find the pattern" is graded from the student's own tiles. `bond-engine.js` holds the gives/shares rules (unit test: 8). Locked mode, black at 20 minutes, `#key`.
- Energy Diorama (`energy-diorama.html`): flat isometric town, 11 textbook reactions, amount slider, log magnitude meter (kJ to TJ), glow/flatten/burn by amount, locked mode, `#key`. Hub card added. Hyperdoc updated to the Trends Lab.
- Checks run: `node --test tests/unit/*.test.js` (454 pass), `node tools/check-lessons.mjs --strict` (0 errors), `tests/trends-explorer.e2e.js` (all pass). Audio not listened to.

## 2026-11-20: Chem Unit 4 day 1, periodic trends board (branch `chem-unit4-day1-trends`)

- Lesson board `chemistry/whiteboard/index.html#lesson=trends` (`tools/whiteboard/src/lessons/chem-trends.js`): six frames (question and warm-up, two big ideas, atomic size, reactivity, electronegativity, practice and summary). College prep: no numbers, no Z_eff. Every blank under an orange cover; the periodic tables are bare so the arrows are drawn live.
- Board script: `chemistry/unit-4-bonding/day-01-trends-board-script.pdf` (and .tex), in the slot 17 two-column format, blank for blank with the board.
- Unit 4 standards (4.0 to 4.7) and test are in Ian's chat files, not yet in the repo.

## 2026-11-20: Stats textbook, Chapter 3 (branch `stats-unit3-practice-days`)

- `stats/textbook/Unit3_The_Normal_Distribution.pdf`, 16 pages: sections 3.1 to 3.6 and answers, in the Chapter 4 layout, with the Unit 3 notes' stories and figures (push-ups, elevator rides, bus rides N(30, 4), sleep N(7.5, 1)) and Worked Examples 1 to 19. Source in `stats/textbook/src3/`; every number asserted with scipy. Hub card first in the "Unit 3 · Textbook and practice days" block.
- Checks run: `node --test tests/unit/*.test.js`, `tests/smoke.js`, the PDF serves, and the hub shows the link with no JS errors (results in the commit message).

## 2026-11-20: Stats practice days 3.3-3.4 and 3.5-3.6 (branch `stats-unit3-practice-days`, includes 3.1-3.2)

- `practice-3-3-3-4.html` (`checker/day-3-3-3-4.js`): area on a flat curve, shape and center, label the axis, shade the area (sim: two edges in whole hops, 3 tasks), 68-95-99.7, tails. Stars: near the peak, is it approximately normal. Practice mixes in 3.1-3.2.
- `practice-3-5-3-6.html` (`checker/day-3-5-3-6.js`): area to the left, to the right, between, find the cutoff (sim: slide a line until the area left of it is the percent asked, 3 tasks), percentile to value, top and bottom percents. Stars: from a z-score, find the mean.
- `stats/shared/checker/util.js` gains `phi`, `normalcdf`, `invNorm` (checked against scipy: error under 4e-7) and `normalSvg`, `uniformSvg`.
- Hub cards in "Unit 3 · Practice days"; both in `tests/lock.e2e.js`.
- Checks run: `node tests/lock.e2e.js stats` (all seven stats targets pass), `node --test tests/unit/*.test.js` (437 pass), `node tools/check-lessons.mjs --strict` (0 errors), `tests/smoke.js` (57 pages clean); scripted runs on both new pages (#key opens all 11 tabs; a student goes through every tab, both sims included, to practice, 8 mixed questions, End, score saved) and again on every Unit 4 checker and the 3.1-3.2 checker (all pass).

## 2026-11-20: Stats practice day 3.1-3.2, and the checker engine moved to stats/shared/checker (branch `stats-unit3-practice-3-1-3-2`)

- Engine, util and CSS moved from `stats/unit-4-two-variable/checker/` to `stats/shared/checker/`; Unit 4 pages and day files point there. New units keep only their day files in `<unit>/checker/`. util.js gains `dotplotSvg` and `hopsSvg`.
- `stats/unit-3-normal-distribution/practice-3-1-3-2.html` with `checker/day-3-1-3-2.js`: percentile from a dotplot, find the z-score, say the z-score, hop to the value (sim, 3 tasks), add or subtract a constant, multiply every value. Stars: value from z, who stands out more. Notes cards use the push-up class from the 3.1 and 3.2 notes.
- Hub: a separate "Unit 3 · Practice days" block in `stats/sims.js`, because the Unit 3 plan list is held at 9 entries by `tests/unit/stats-course.test.js` (its titles are an old guess that does not match Math Medic; not changed without Ian).
- Checks run: `node tests/lock.e2e.js stats` (all five stats targets pass), `node --test tests/unit/*.test.js` (437 pass), `node tools/check-lessons.mjs --strict` (0 errors), `tests/smoke.js` (57 pages clean), scripted runs on the new page (#key opens all 11 tabs; a student goes through every tab, the hop sim included, to practice, 8 mixed questions, End, score saved) and the Unit 4 checkers' runs again after the move (all pass).

## 2026-11-20: Stats textbook, Chapter 4 (branch `stats-unit4-textbook`)

- `stats/textbook/Unit4_Two-Variable_Data.pdf`, 21 pages: sections 4.1 to 4.6 and answers. FHSST layout (from `chemistry/resources/Chemistry_Grade_10-12.pdf`), adapted: picture first with a reading guide, the class notes' stories, fading worked examples (Worked Examples 1 to 19), Definition, Say it and Watch out boxes, exercises, an "On the site" pointer to each practice checker, a summary per section. Original text (FHSST is GFDL; only its format is used).
- Source in `stats/textbook/src/` (build.py, sections.py, lib.py, fig/); every number asserted. Hub card first in Unit 4 (`stats/sims.js`).
- Checks run: `node --test tests/unit/*.test.js` (437 pass), `tests/smoke.js` (all 57 pages clean), the PDF serves as application/pdf, and the stats hub shows the link with no JS errors. Every page rendered and looked at.

## 2026-11-20: Stats practice days 4.3-4.4 and 4.5-4.6, and one checker engine (branch `stats-unit4-practice-days`)

- The 4.1-4.2 checker is split into `stats/unit-4-two-variable/checker/engine.js` (every rule: tabs, warm-up, Notes tutorial, checkpoints with 3 in a row and the override lock, hidden bands, star tabs, practice to the end mark, locked mode, #key and key desk, profile scores), `checker/util.js` (seeded random, r and least squares, table, bar, scatter and residual pictures) and one content file per day: `checker/day-4-1-4-2.js`, `day-4-3-4-4.js`, `day-4-5-4-6.js`. Each page is a thin shell that runs its day. A rule change now goes in the engine once.
- 4.3-4.4: read a point, explanatory or response, describe a scatterplot (direction, strength, form, outlier), make the scatterplot (sim: slide until r fits the task, three tasks), estimate r, correlation is not causation (lurking variable). Stars: what one dot does to r (answer computed from the dots), which r is stronger. Practice mixes in 4.1-4.2.
- 4.5-4.6: predict with the line, find the residual, above or below the line, fit the line (sim: intercept and slope sliders with red residual bars, done within 10% of the least-squares error, two lines), say the slope, can you trust it (extrapolation or a curved residual plot). Stars: undo it (actual = predicted + residual), what the intercept means.
- Every r, residual and best line is computed from the dots shown, never assumed.
- Hub cards for both in `stats/sims.js`; both added to `tests/lock.e2e.js`.
- Checks run: `node tests/lock.e2e.js stats` (all four stats targets pass), `node --test tests/unit/*.test.js` (437 pass, 0 fail), `node tools/check-lessons.mjs --strict` (0 errors), `tests/smoke.js` (57 pages clean), and scripted runs: on each new page `#key` opens all 11 tabs with no errors, and a student goes through every tab (both sims included) to practice, answers 8 mixed questions, ends and saves a score; the 4.1-4.2 checker still passes its 10 checks after the split.

## 2026-11-19: Stats practice day 4.1 and 4.2, concept checker (branch `stats-4-1-4-2-checker`)

- New standalone page `stats/unit-4-two-variable/practice-4-1-4-2.html`, in the look of Ian's 2.4 and 3.4 Google Sites checkers, with the site's teacher controls.
- Six parts: read the table, pick the out-of, percent from a table, build the segmented bars (two sliders per table, two tables), is there an association (pick the sentence), read a segmented bar graph.
- Third pass (2026-11-19, Ian): tabs across the top are buttons (reached tabs for students, all of them in `#key`). The huddles are gone: Notes is a self-paced picture tutorial in the calculus visual-tutorial shape (six cards, a picture, one line, one question each; no code, no teacher input). Two star tabs (★1 undo it: percent to count; ★2 spot the mistake), gold, after the six parts and before practice. Ian asked for the star tabs, which overrides the "no tiers" standing decision for this page; `CLAUDE.md` is not changed. Kept: warm-up of 3 easy items, three hidden bands, mixed practice until the end mark, End opens at the mark, `MrD.profile.record`, no stamp or report code.
- Every question is generated (six contexts, random tables). Checkpoints use `shared/virtual-lab/checkpoint.js`: 3 right in a row; a miss gives a hint from the student's own table and a fresh question; 3 misses or "I need Mr. D" lock until today's `MrD.codes.override()`; after an unlock, 2 fresh ones. The lock and progress survive a reload.
- Locked mode from the Begin click (`shared/lock.js`, stats period). `#key` shows the teacher bar (with both huddle codes), skips the start page, marks answers and band on every question, has skip buttons, and a key desk: day timings, codes, the band table, huddle 2 with answers, and two sample problems per band per part. Adding `#key` to an open page now reloads it (that was why `#key` seemed stuck on the start page). The key desk lists about how long each tab takes.
- Hub card added under a new Unit 4 in `stats/sims.js` (after Unit 3, so the hub test still finds Unit 3 first). Target added to `tests/lock.e2e.js`.
- Checks run: `node tests/lock.e2e.js stats` (both stats targets pass), `node --test tests/unit/*.test.js` (437 pass, 0 fail), `node tools/check-lessons.mjs --strict` (0 errors), `tests/smoke.js` (all 57 pages load clean), plus scripted runs (third pass, 10 checks: #key opens all 11 tabs and the Notes tutorial; a student can click only reached tabs, goes warm-up, notes, six parts, both stars, practice, clicks back to part 3, ends and saves a score; no JS errors). Second pass (21 checks, huddles since removed): `#key` skips the start page and works when added to an open page; a home run goes warm-up, six parts, practice, End, and saves a score; bands reach 3; in class, huddle 1 fires at minute 3 and huddle 2 at minute 25, wrong codes hold, right codes free, and End stays locked until the end mark. No JS errors.

## 2026-11-17: Unit 4 visual-tutorial lessons, 4.4 to 4.7, two parts each (branch `calc-4-4-to-4-7-visual-tutorials`)

Ian asked for the rest of Unit 4's guided lessons with no huddles, fully independent, a visual tutorial (concept, then "I do") before "You do", and each day split into two parts. Built eight lessons: 4.4, 4.5, 4.6 and 4.7, each Part 1 and Part 2 (`calculus/unit-4-contextual-applications/4-N-ptM-*.html`). The content comes from the CED topic list for 4.4 to 4.7, not from his pack, so check it against his materials.

Each lesson: Start, Warm-up (3 easy items), Predict, Concept (picture slide show, one question per picture, Next locks until it is answered, two misses show the answer), I do (one problem worked move by move with a "my work so far" board, then a second problem and a named common slip), You do (generated problems, three hidden bands), Practice (at least four, endless), Check (two), Wrap-up. No huddle, no codes, no teacher talk, no stamp. Locked mode on. New engine pieces: `calculus/shared/vtut.js`, `vtut.css`, `scenes.js` (14 scenes), and a `SPEC.tutorial` branch in `physics/lessons/engine/standard.js`. `tools/build-keys.mjs` now writes the tutorial script with every question and answer into both key PDFs when a spec has `tutorial`.

Checks run: `node --test tests/unit/*.test.js` 437 pass (two new files: structure, and independent recomputation of every skill answer); `node tests/unit4-tutorial.e2e.js` (new) 8 of 8 pass: #key opens every tab with a picture, a student walks Start to Wrap-up with Continue and Next gated, no codes or stamp, no teacher name; `node tests/lock.e2e.js "v3 lesson"` 8 of 8 pass (targets added); `PLAYWRIGHT_DIR=... node tests/smoke.js` all 57 pages load clean; `node tools/check-lessons.mjs --strict` 0 errors, 0 gaps (the 10 unregistered and the name-asking warnings were already there). Key PDFs built for all eight (make-up and teacher). Screenshots at 1366x768 checked for the Concept and I do tabs.

Not run: `tests/template.e2e.js` (it assumes the placement warm-up, huddle and stamp that these lessons drop). Not done: no outline `.md` files; the teacher bar still shows the "Huddle code" chips on these pages (they do nothing here); the Explore and answer content was not reviewed against Ian's own pack.

Not on `main`: branch `calc-4-4-to-4-7-visual-tutorials`. Netlify deploys when it merges. Direct URLs after merge: `/calculus/unit-4-contextual-applications/4-4-pt1-setup.html` (and `4-4-pt2-differentiate`, `4-5-pt1-triangles`, `4-5-pt2-volumes`, `4-6-pt1-local-linearity`, `4-6-pt2-approximating`, `4-7-pt1-lhopital-once`, `4-7-pt2-lhopital-more`); add `#key` to any of them for the teacher view.

## 2026-11-17: Physics board for the Forces unit (branch `physics-whiteboard`)

Ian asked for a physics board like the chem one, for the Forces unit. `physics/whiteboard/` (page, `sw.js`, manifest, icon) runs on the same shared Excalidraw bundle; the stencils are `tools/whiteboard/src/physics.js` and `app.jsx` has a `physics` entry in `BOARDS` (keys `mrd-physics-whiteboard-v1`, `mrd-physics-library-v1`). 62 stencils on five shelves: Free-body diagrams (9 FBDs with net force, 8 colour-coded force arrows and the colour key, FBD in five moves, FBD check, force catalog), Net force and motion (3 cases, force strip, tip to tail, components, motion maps), Graphs (blank v-t, a-t, x-t; a vs F; a vs 1/m; friction-bent; drag curve; Hooke), Newton's laws (three law cards, ΣF = ma moves, weight on other worlds, third-law pairs including book-on-table and two scales), Inclines and systems (ramps at 15, 25 and 35 degrees drawn from the angle, incline FBDs with components, cart and hanging mass, Atwood, ramp and pulley, two blocks, spring). Stencils were chosen from the slot plan: FBD days 4, 6, 7; second law 8 to 11; weight 13; drag 14; third law 17, 18, 24; inclines, friction, systems and springs 19 to 29.

Linked from `physics/lessons/teacher.html` and `teacher/index.html`; documented in `shared/whiteboard/README.md`. `#all` now spaces stencils at least 330 wide so the names of narrow stencils do not overlap. Chem and stats board service-worker caches bumped (v7, v6) because the shared bundle changed. No physics lesson board yet (the chem and stats boards have them); a DI day such as slot 4 or 11 would be the first.

Checks run: `node tests/physics-board.e2e.js` all pass (new; 62 stencils, shelves, place, autosave, no errors, no outside requests); `BOARD=chem LESSON=zeff` and `LESSON=3.4` lesson-board tests 0 failures (shared bundle rebuilt); `node tests/smoke.js` 49 pages load clean (physics board added); `node tools/check-lessons.mjs --strict` 0 errors. Every stencil viewed in a screenshot of `#all`. Not run: the unit tests and the lock/template e2e (no lesson was touched).

Not on `main`: branch `physics-whiteboard`. Netlify deploys when it merges. Direct URL after merge: `/physics/whiteboard/index.html`.

## 2026-11-16: Ramp-and-pulley sandbox, UbD slot 19 (branch `physics-ramp-pulley-sandbox`)

Ian asked for the slot 19 sim: "Ramp-and-pulley sandbox: play and predict" (also slots 25, 26, 29). Built as one standalone page, `physics/sandbox/ramp-pulley.html`, with its physics in `physics/sandbox/ramp-pulley-model.js` (no drawing, so tests and the page share it).

What it does: a crate on a hinged ramp, a rope over an ideal pulley to a counterweight (0 kg means no rope). Sliders: angle, crate mass, counterweight, mu_s, mu_k (never above mu_s), planet. Conditions: rain (halves both mu, an `author_set` value) and an elevator speeding up or down (scales g, so the slip verdict does not change but the acceleration does). Toggles: force arrows, weight split along and across the ramp, instruments and graphs (numbers stay hidden until they are on). Buttons: Release (free play), Predict then release (a pick of stays put, slides up or slides down, logged before the run), Pause, Slow-mo, Reset, Record. A record table copies to a spreadsheet and downloads as CSV. A prediction tally is kept and saved on the student's device with `MrD.profile.record` (course physics, lesson `ramp-pulley-sandbox`, skill `ramp.predict`; not mapped in `portal/standards.json`). A miss points at the force arrows and gives the student's own settings, never the answer. Three checkpoints (✔ button or C): 1 Call it (a call plus a reason), 2 Find the slip angle (typed, found with the sandbox), 3 Same ramp, new world (Moon, Mars, Jupiter, elevator or rain, a call plus a reason). They use the shared rule from `shared/virtual-lab/checkpoint.js` (STANDARD item 8): 3 right in a row, a miss resets and gives a hint that points at the student's own settings, every question is freshly generated from student ID + type + question number (`physics/sandbox/ramp-pulley-checkpoints.js`, truth from the same `forces()` the sim runs), 3 misses or "I need Mr. D" lock the screen (survives a reload), today's `MrD.codes.override()` unlocks it and then 2 right in a row are needed. Passes go into the `MrD.profile` record (skills `ramp.cp1` to `ramp.cp3`); in `#key` each question shows its answer. Locked mode (`shared/lock.js`) from the Begin click, student ID and period, `#nolock=<code>` and resume-by-code as in the lessons. `#key` (same URL, no separate page) skips the start card and opens a full teacher key page: today's unlock code, how a period can run, seven setups with Load buttons (each row's verdict, acceleration and tension computed from the model), the answer, worked solution and wrong answers to expect for each checkpoint, a slip-angle table (tan⁻¹ mu_s for 12 values), the g and elevator table for checkpoint 3, the model's assumptions, and how to read student records; it prints. "Open the sandbox" closes it; the header has a Teacher key button to bring it back and a Live numbers panel for the settings on screen.

Checks run (re-run after the key page): `node --test tests/unit/*.test.js` 309 pass (14 in `ramp-pulley.test.js`: static criterion, kinetic slide, Atwood, ramp with counterweight, Moon, rain, elevator, stops, floor limit; 6 in `ramp-pulley-checkpoints.test.js`: keys recomputed from the physics, margins, coverage of every verdict and world, no hint gives the answer, seeding); `node tests/ramp-pulley.e2e.js` all pass, including the checkpoint rule end to end (3 in a row, a miss resets, 3 misses lock, wrong code fails, reload keeps the lock, today's code unlocks then 2 in a row, "I need Mr. D", the record); `TZ=America/New_York node tests/lock.e2e.js ramp-pulley` pass (new target); `node tests/smoke.js` 50 pages load clean (page and `#key` added with PAGES=); `node tests/labs-display.e2e.js` pass; `node tools/check-lessons.mjs --strict` 0 errors. Screenshots at 1280x720 viewed.

Not done, on purpose: it is a standalone page, not a kind in the shared lab room, so it has none of the lab-standard items that need the room (the "Watch the demo" tour, the notes huddle in the middle, `lengthMin`). Predictions are logged and tallied, not graded or locked; the checkpoints are what is graded and locked. Checkpoint questions can be checked by trying them in the sandbox; that is allowed (it is a sandbox), and the typed slip angle needs real experimenting. The friction sim (slot 22) could share `ramp-pulley-model.js`. Hub card is in `physics/sims.js` (type `sim`). Ian to decide: whether he wants it moved into the lab room, and whether rain and elevator should be hidden until he announces the late data point in slot 29 (today they are always visible). Not on the site until merged to `main`.


## 2026-11-12: Docs refresh (branch `docs/readme-refresh-2026-11-12`)

Ian asked for the README and the other deprecated files to be brought up to date. Docs only; no code, test or content file changed.

- `README.md` rewritten: it now covers stats, the whiteboards, the shared virtual-lab room, the FBD lesson and the physics virtual lab, the calculus and chemistry unit lists, templates, tools, keys and tests; the "which rules apply" order; Netlify deploys `main` only (it said GitHub Pages); templates ARE locked by default (it said they were not); statistics bell times are placeholders; v3 two-huddle day.
- `CLAUDE.md`: added two Supersedes bullets: sim days are virtual labs (2026-11-11), and the Physics Forces unit direction (UbD v3: sandbox sims replace the fan-cart lab and the built apparatus days; planned, not built).
- `docs/LESSON-STANDARD.md`: the "What each class changes in its next lesson" section (it says to copy older lessons) is marked legacy; v3 table gets a sim-day row.
- `docs/DAY-RULES.md`: "State of the build" updated from 2026-10-27 to today; resolved open decisions marked (huddle times in `pace.js`, lab-day shape, three bands).
- `templates/README.md`: status note (describes v2; v3 supersedes). `tests/README.md`: seven labs not six, rows for `labs-display.e2e.js`, `assessment.e2e.js` and the chem lab e2e files. `.claude/skills/guided-lessons/SKILL.md`: sim days are virtual labs.

For Ian: not changed, because they are code or data, not docs: `physics/sims.js` still labels the fan cart "Virtual Lab 5, Slot 7" and `shared/lessons.js` still lists Newton's First and Second Law (the UbD v3 plan has no slot 7 lab). `chemistry/virtual-lab/PLAN.md` is the original build plan and has not been reviewed against the six labs now built. Nothing was deleted. Not on the site until merged to `main`.

## 2026-11-09: Calculus Unit 3 Review + Quiz and Review + Test (branch `calc-unit3-assessments`, stacked on `calc-4-1-to-4-3`)

Two self-paced pages in `calculus/unit-3-composite-implicit-inverse/`: `unit-3-quiz.html` (Review + Quiz, 3.1 to 3.3, 15 problems, next link goes to 3.4) and `unit-3-test.html` (Review + Test, all of 3.1 to 3.5, 20 problems, next link goes to 4.1). Tabs: Start, Review (two problems per lesson with hints, plus each lesson's own concept lines), Quiz or Test (scored: one try each, no hints, band 3 = the regular standard, lessons mixed), Result. The pass mark is 85% of first-try rights (13 of 15, 17 of 20). The next-lesson link only shows on a pass. A miss lists the lessons where problems were missed (links to redo them) and a Retake button draws a new set (different skills and numbers); every try is kept and the score is recorded with `MrD.profile.record`.

New engine file `physics/lessons/engine/assess.js` (`LK.assessment`), no new question bank: it reuses the five lessons' own skill generators (`window.SPECS`). `plan()`, `need()` and `reviewPlan()` are pure and tested. Registered in `shared/lessons.js` (no huddle gates), hub cards with teacher `#key` links in `calculus/sims.js`, lock e2e targets added.

Checks run: `node tools/check-lessons.mjs --strict` 0 errors; `node --test tests/unit/*.test.js` 286 pass (new `assessment.test.js`); `TZ=America/New_York node tests/assessment.e2e.js` (new: review needs every item; a miss one over the line fails with a retake of different questions; exactly the pass mark passes and shows the next link; both tries kept; #key tabs; no hint button in the scored part) all passed; `node tests/lock.e2e.js` all passed; `node tests/smoke.js` 48 pages load clean; quiz, review and a failing result viewed in screenshots.

Not done: the 85% is enforced on the result page only. The next lesson's own page (3.4 or 4.1) does not check for a pass, so a student can open it by its address or the hub. Locked mode releases when the student reaches Result. The test links to 4.1, which is on `calc-4-1-to-4-3` (PR #47), so merge that first. Not live until Ian merges.

## 2026-11-09: Calculus 4.1, 4.2, 4.3 as online self-paced guided lessons (branch `calc-4-1-to-4-3`)

Ian asked for the first half of Unit 4 as online guided lessons students can do on their own. Read as 4.1 to 4.3 of 4.1 to 4.7 (4.4 Straight-line motion extras / related rates is the next one if "first half" meant four). Built from the calc template, not copied: `4-1-derivative-context` (Interpreting Derivatives in Context), `4-2-motion` (Position, Velocity and Acceleration), `4-3-rates-other` (Rates of Change in Other Contexts). Each is self-paced like 3.5: no clock, no huddle, no stamp; four Explore stations with named wrong-try messages; three hidden bands. New shared helper `calculus/shared/xkit.js` (plot, tangent, slider, shuffled choices). Registered in `shared/lessons.js`, hub group "Unit 4" in `calculus/sims.js` (teacher links), keys in `keys/calc/`, outlines beside each page.

Checks run: `node tools/check-lessons.mjs --strict` 0 errors; `node --test tests/unit/*.test.js` 282 pass (new derivative-context, motion, rates-other tests recompute every answer from the item data; they caught duplicate options in a 4.1 band 3 item, fixed); `TEMPLATE=calc PAGE=... node tests/template.e2e.js` all passed for each of the three; `node tests/lock.e2e.js` all passed; `node tests/smoke.js` 46 pages load clean; Explore tabs viewed in screenshots; keys built with pdflatex. Not done: the earlier Unit 4 print PDFs were not available, so content was rebuilt from the lesson titles, so check it against Ian's own pack. CLAUDE.md's one-lesson-per-session rule was exceeded at Ian's request. Not live until Ian merges.

## 2026-11-05: Stats lesson boards for 3.5 and 3.6 (branch `stats-lesson-boards`)

Added `stats/whiteboard/index.html#lesson=3.5` (percent below, above, between with normalcdf; hops and the standard normal) and `#lesson=3.6` (area or boundary, percentile, invNorm; hops and a lost mean or SD, the Could-tier segment). Five frames each: launcher and story, Parts 1-3, feedback key / exit slip / transfer. Answers under orange covers; numbers match the printed packs (generated and asserted with scipy). New `tools/whiteboard/src/lessons/stats-3-5.js`, `stats-3-6.js` and a small shared `stats-kit.js` (3.4 keeps its own copy). Registered in `app.jsx`, linked from `stats/teacher.html`, both boards' service-worker caches bumped to v5, bundle rebuilt (`shared/whiteboard/app/app.js`). `tests/lesson-board.e2e.js` now takes `LESSON=3.4|3.5|3.6`.

Checks run: `LESSON=3.4/3.5/3.6 node tests/lesson-board.e2e.js` 8 of 8 each; `node tools/check-lessons.mjs --strict` (0 errors); `node --test tests/unit/*.test.js` 210 pass; `node tests/smoke.js` 40 pages load clean. Not run: template e2e and lock e2e (no guided lesson was added).

Context: the 3.5 and 3.6 print packs (thinking notes, board script, R3.5/R3.6, practice, key, exit slips) were built outside the repo. Margin of error (T10) stays in slot 9. Not live until Ian merges.

## 2026-11-04: Stats lesson board for 3.4 (branch `stats-lesson-boards`)

Added the lesson-board mode to the shared whiteboard: `stats/whiteboard/index.html#lesson=3.4` opens the whole 3.4 day pre-drawn in seven frames (warm-up and big question, percent out of 100, hops, predict, the rule and tails, examples, exit ticket and up next). Answers sit under orange covers (select, Delete). Saves under its own key; Start over redraws. Built from `tools/whiteboard/src/lessons/stats-3-4.js`; `app.jsx` has a `LESSONS` registry; `stats.js` now exports `graph`, `normal`, `ctext`. Linked from `stats/teacher.html`. Both boards' service-worker caches bumped to v4.

Checks run: `node tests/lesson-board.e2e.js` (new) 8 of 8; `node tools/check-lessons.mjs --strict`; `node --test tests/unit/*.test.js`; `node tests/smoke.js`. Results are in the session reply.

Context: Ian's feedback on 3.3 (students could not follow area = 1, the algebra, or copy-and-explain at once) led to the 3.4 pack built outside the repo: thinking notes, board script, R3.4, practice sheet, key and exit slips. Margin of error (T10) moved from slot 8 to slot 9; the slot 9 checker has not been changed. Not live until Ian merges.

## 2026-11-03: Stats board, and the chem board rebuilt as a shared board

Ian asked for a whiteboard like the chem one for statistics, after the word-definition problem in 3.3: students do not get a definition from a sentence or from math, so the board has **word cards** (a term, one plain sentence, two examples with a check and one non-example with a cross) for the stats vocabulary, plus curve and routine stencils for direct-instruction days.

- **Stats board**: `stats/whiteboard/` (page, `sw.js`, manifest, icon). 29 stencils on five shelves: Word cards (8), Density curves (9), Normal curve (11), Graph tools (6), Routines (4). Curves come from formulas, and the mean and median lines on the skewed stencils are computed, not placed by eye.
- **One bundle, several boards**: the code moved to `tools/whiteboard/src/` (`app.jsx`, `draw.js`, `chem.js`, `stats.js`); the build writes `shared/whiteboard/app/`. A page sets `window.MRD_BOARD` to choose the stencils. The chem board keeps its address, its saved-board key and its shelf key, so what Ian already saved in a browser still loads. Docs moved to `shared/whiteboard/README.md`.
- **Stats teacher page (new)**: `stats/teacher.html` (codes, unlock code, periods, Stats board card, lessons table). `teacher/index.html` linked "Statistics course hub" to `stats/index.html`, which is the student lesson page, so there was no stats teacher page to land on; it now links both. The statistics bell times in `shared/bell.js` are still placeholders (10:00 to 10:50); the teacher page says so.
- **Red team of the chem board** (run in a browser against the live pages): it loaded, restored the board and shelves on reload, made no calls to other sites, and the service worker went active. Found and fixed: (1) the main menu listed GitHub, social links and an Excalidraw+ ad; replaced by a short menu. (2) The Library's "Browse libraries" button goes to excalidraw.com, against the "no outside calls" claim; hidden. (3) A tab closed within 800 ms of an edit could lose the edit; saving now also runs when the tab is hidden or closed (tested: edit, leave within 200 ms, reopen, the edit is there). (4) A full or blocked browser store failed silently; a red bar now says so. (5) Text labels were measured before the Nunito font loaded and could clip the last letters; every text box now gets 30% more room. Not changed: the shelf tabs sit over the canvas at the bottom (they wrap to two rows on a 1024-wide screen but do not hide the toolbar).
- **Checked**: every stats stencil rendered in the `#all` grid and looked at (first pass found overlapping labels, a left-skew curve too narrow, and word-card pictures running off the card; all fixed); drag from the Library onto the board on both boards; reload keeps the board; fast close keeps the last edit; no console errors; no requests to other sites; service worker active. Not run: the lesson checks (`check-lessons`, e2e), which do not cover this page. See the notes below for what did run.
- Not on `main`: branch `stats-whiteboard`. Netlify deploys when it merges. The shared `app.js` is about 8.5 MB (one copy for both boards, where two would have been 17 MB).
- Next: stencils for the later units as they come (z-score and area pictures), and the 3.3 `di-day-builder` pack is the figure vocabulary for the word cards.

## 2026-11-02: Chem board (whiteboard with chemistry stencils)

For direct-instruction chem days: Ian writes the board notes on a whiteboard and pastes premade organizers instead of drawing them. Built on Excalidraw 0.18.1 (MIT), vendored so it runs from the site: `chemistry/whiteboard/` (`index.html`, `src/app.jsx`, `src/stencils.js`, built `app/`, `sw.js`, README). Build: `node tools/whiteboard/build.mjs` (needs `npm install` in `tools/whiteboard`). Linked from `chemistry/teacher.html`.

- 36 stencils, all drawn in code: electron config rows, s/p/d boxes and 1s-3p / 1s-4p ladders; spin arrows; Bohr shells and six atoms; three blank periodic tables; energy level ladders and emission, absorption and photon arrows.
- Autosave in the browser (localStorage); Save/Open `.excalidraw` as backup; service worker caches it for offline.
- Checked: every stencil rendered in a grid and looked at; drag from the Library onto the board; reload restores the board and the library; service worker active; no console errors. Not run: the repo's lesson checks apply to lessons, not this page.
- Not on `main` yet: branch `chem-whiteboard`. Netlify deploys when it merges. `app/app.js` is 8.1 MB (Excalidraw is big); Netlify serves it compressed.
- Next: a chem version of the `di-day-builder` skill (script, notes, sheet, key, exit slip), using these stencils as the figure vocabulary.

## 2026-11-05: calculus 3.4 Inverse Trig and 3.5 Higher-Order Derivatives (self-paced, interactive)

Ian asked for 3.4 and 3.5 built as guided lessons from the Unit 3 files. (CLAUDE.md says one lesson per session; he asked for two, so both are here.) Both are made with `tools/new-lesson.mjs` and use the self-paced shape from 3.3. Files per lesson: `calculus/unit-3-composite-implicit-inverse/<id>.{html,spec.js,content.js}`, a 300-word outline `<id>-outline.md`, keys `keys/calc/<id>-{makeup,teacher}.pdf`, hub cards in `calculus/sims.js`, registry lines in `shared/lessons.js`, lock target in `tests/lock.e2e.js`.

- 3.4 (`3-4-inverse-trig`): stations are the triangle behind arcsin, steepness of arcsin, steepness of arctan, arcsin vs arccos. Skills: deriv (typed), slope, inside (choice), tangent (typed).
- 3.5 (`3-5-higher-order`): stations are slope of the slope (f and f′), match f/f′/f″, sine wheel, three machines. Skills: second (typed f″), nth, read, implicit (d²y/dx²).
- Engine: `askExpr` in `lesson.js` now passes `q.domain` to the typed field, so answers with square roots are sampled where they are defined.
- Tests: `tests/unit/inverse-trig.test.js` and `higher-order.test.js` check every answer against numeric derivatives of the function in the item, never the lesson's rules. `tests/lessons/<id>.e2e.js` replace the pacing tests and add stations, wrong-try messages, resume and a #key sweep.
- Checks run: unit tests 240 of 240, `check-lessons --strict` 0 errors, calc template e2e all passed for both pages, lock e2e all passed, smoke 43 pages clean, Explore tabs looked at in screenshots at 1366 wide. Keys built with pdflatex.
- Not checked: nobody has played the Build/Practice items by hand beyond the automated run; the term-list rule (DAY-RULES 13) has no coder test; the answer key PDFs were not opened to read.
- Not on `main` yet: branch `calc-3-4-3-5`. Netlify deploys when it merges.

## 2026-11-04: calculus 3.3 Derivatives of Inverse Functions (self-paced, interactive)

Ian asked for the next lesson to be more interactive than calculating, with the skipping removed so a student goes at his own pace and can finish the next day. Files: `calculus/unit-3-composite-implicit-inverse/3-3-inverse.{html,spec.js,content.js}`, keys `keys/calc/3-3-inverse-{makeup,teacher}.pdf`, hub card in `calculus/sims.js`, registry line in `shared/lessons.js`.

- Engine: new opt-in `SPEC.selfPaced` in `standard.js`. No `pacing` at all: no clock, trim, skip, huddle code, end banner (`lesson.js` hides it when `cfg.selfPaced`), stamp or report code. Every tab is required, in order. Warm-up is the spec's 3 review items (`SPEC.review`), no placement; band starts at 1, three bands (`maxBand` 3). The Huddle tab keeps Mr. D's notes plus a required mid-lesson check (`SPEC.mid`). Wrap-up keeps endless practice and `MrD.profile.record`. Locked mode releases when the student reaches Wrap-up. Lessons without `selfPaced` are unchanged.
- Solo student, 2026-11-05: Ian is making these for one student working alone, so the Huddle tab is renamed Notes (read the definitions and example, fill the blanks; no teacher talk). The step id stays `huddle`. The mid-lesson check stays.
- Resume: progress is the existing `le.<id>.v1` localStorage record, so the same device picks up where it stopped on any later day. The student ID reseeds the numbers on any device, but answers do not travel between devices.
- Explore is four required stations built in `content.js` (custom items X1 to X4): mirror a point onto stars, swap rise and run in an orange triangle, a flat tangent turns vertical, and match slope partners. Each has a "How to read it" line. Two observe questions follow.
- Skills: flip the slope (num, band 3 reads a table with decoy rows), where f′ goes (choice), slope of the inverse (num), tangent to the inverse (typed). Hints name a step card, do the first step, and show the same move on another example.
- Tests: `tests/unit/inverse.test.js` checks each answer against f with a numeric derivative, never the inverse formula. `tests/lessons/3-3-inverse.e2e.js` replaces the five standard tests that assume placement, the clock huddle, trim and stamp, and adds stations, wrong-try messages, resume next evening and a #key tab sweep. `specs.test.js` skips pacing validation for self-paced specs; `build-keys.mjs` prints a self-paced outline.
- Checks run: unit tests 220 of 220, `check-lessons --strict` 0 errors, lesson e2e 10 of 10, calc template e2e all passed, lock e2e (target added), smoke 41 pages. Screenshot of the Explore tab at 1366x768 looked at.
- Not checked: the "term list" rule (DAY-RULES 13) has no coder test in this repo yet, so content words were not machine-checked. The three-band ramp is decided by the same bands code; whether the top band should equal the regular standard is Ian's call.
- Not on `main` yet: branch `calc-3-3-inverse`. Netlify deploys when it merges.

## 2026-10-28: calculus 3.2 Implicit Differentiation (v2)

Built from the calc template: `calculus/unit-3-composite-implicit-inverse/3-2-implicit.{html,spec.js,content.js}`, keys in `keys/calc/3-2-implicit-{makeup,teacher}.pdf`. Listed in both places: `shared/lessons.js` (teacher hub, added by the scaffolder) and `calculus/sims.js` (the student page). `templates/README.md` now says so as step 5.

- Skills, in this order (the template keypad test needs the first item to be typed): find dy/dx (typed in x and y, four bands, named traps), differentiate a y-term (choice), slope at a point (clean decimals only: the digit keypad has no fraction key), tangent line (typed, exact fractions; band 4 keeps radicals exact).
- Explore: x² + y² = 25 with one slider; the upper and lower point share an x, each has its own tangent and slope, so −x/y needs both coordinates.
- `tests/unit/implicit.test.js` checks every generated item against the curve itself, never against implicit differentiation: each item carries `F(x,y)` and the true slope is −Fx/Fy from numeric partials. Checked: dy/dx answers at several (x, y); points lie on the curve; tangent lines pass through the point with the true slope; the marked y-term option equals Tx + Ty·p and every wrong option differs. I broke two answers on purpose and the test failed on both.
- Engine: the Predict teacher line printed `$...$` options raw. `standard.js` now renders them with the same `opt()` the student page uses. No effect on lessons without math options.
- Choice-skill options are plain text and unicode; the typed labels use `\tfrac` so the dy/dx fraction clears the input box.
- Checks run: unit tests 200 of 200, `check-lessons --strict` 0 errors, template e2e on the lesson and on the calc template, lock e2e (target added), smoke 36 pages, screenshots of Predict, Explore, Huddle and Build at 1366x768.
- Source for scope: the Unit 3 concept summary and the Math Medic 3.2 packet (circle, product-rule term, tangent line). Questions, numbers and wording are original.
- Not on `main` yet: branch `calc-3-2-implicit`, PR open. Netlify deploys when it merges.

## 2026-10-28: Lab 4 (Flame Tests) teacher key, creative mode, student demo, hub card

Ian could not use `#key` on lab 4 (nothing changed on the name screen), the students had no demo, and there was no huddle script or worked solutions for him.

- `#key` is now a creative mode like the fan cart lab: no name screen, goggles and apron on, unknowns open, codes skipped, Key button shown. Adding or removing `#key` on an open page restarts it in the right mode.
- The Key dialog lists both codes (the one daily code), the huddle 1 script, pre-lab answers, the huddle 2 picture, definitions, three worked problems with the think-aloud lines, three crux questions with the wrong answers to expect, the exit ticket and what to look for, the wrong-answers table, and the practice answers. All copied from the sheet into `content/labs/04-flame-tests.json` (`huddle`); not shown to students.
- Student demo (nine captions on the real bench, nothing kept): `flameScript` in `src/ui/demo.js`.
- Hub card added in `chemistry/labs.js`. `CLAUDE.md` now has a done-checklist for virtual labs.
- Tests: `test/flame.e2e.js` covers the demo, `#key`, and the restart on hash change. Lock e2e (with `TZ=America/New_York`), chemistry and physics virtual-lab suites and the fan cart e2e pass.

## 2026-10-27: Chemistry virtual lab 4, Flame Tests (slot 8, lab day)

Built as a new module in `chemistry/virtual-lab` (`?lab=flame`), from the slot 8 sheet. Nothing in the three content files was rewritten.

- Content: `content/flame-data.json`, `flame-items.json`, `flame-lab-content.json` (byte for byte; hashes pinned in `test/flame.test.js`), `content/labs/04-flame-tests.json` (wiring, `ui` wording, step card and captions copied from the sheet), `content/rooms/flame-lab.json` (the lab 1 room with the bench relabelled Flame bench and one UNKNOWNS shelf).
- Engine and UI: `src/engine/flame.js`, `src/ui/flame.js`, hooks in `app.js`, `stages.js` (theory optional, `keyRows`, `evidenceItems`, `cerUi`), `quests.js` (`flame` state), `index.html`, `stage.css`. Paper page: `flame-explore.html`.
- Built: bench with burner, bottles, splints; 10-second ring; results table; unknowns locked until all seven are recorded; reused-splint rule (sodium yellow first, run flagged); spectroscope drawn from the data; Tutorial 1 (hint pictures on the first five quests) and Tutorial 2 (four frames, opens on first use); step card always on screen; practice hints from items.json (hint k opens after the k-th miss, the answer is never shown); two huddle codes; three hidden bands. Not built: stamps, report codes, board reveal.
- Tests: `test/flame.test.js`, `test/flame-words.test.js` (the word rule), `test/slot-08-content.test.cjs` (the sheet's test, two paths changed), `test/flame.e2e.js`; `tests/lock.e2e.js` has a flame target.

Doubts for Ian (nothing guessed silently):
1. **Code 2 and the one-code rule.** Both gates use `MrD.codes.gate`, which is the one daily code, so code 1 also opens gate 2. Gate 2 only shows a code box when seven flame tests are recorded and both unknowns are answered (the sheet's rule, still marked pending). It does not open by itself, so early finishers keep working; a Huddle 2 button appears when the record is complete. The lab ends when code 2 and the CER are both in.
2. **Practice items.** The data says the practice set is not run in class on a lab day. You asked for hints from items.json, so a Practice tab opens in the notebook once the seven salts are recorded (in class and at home). Say if it should be home only.
3. **Bands.** Hidden. Start at band 1, up one only on a first-try right answer, never down; the band only picks the next item. The sheet says bands change hint depth and the number of extra unknowns but gives no numbers, so every student gets three hints per item and endless extra bottles.
4. **Hint cost.** Hint 1 opens after the first miss, hint 2 after the second, hint 3 after the third; a fourth miss closes the item as missed (the answer is not shown, and the record says so).
5. **b3-4 (explain).** Grading is pending your decision. The sentence is saved in the record and not scored; the model answer is not shown.
6. **Reused splint.** A splint is spent after a hold; a second dip on one splint also counts as reuse. The flash lasts 2 s, read from the K masking text in the data. A flagged run still counts as recorded; a clean retest clears the flag.
7. **Ca.** Marked needs_review in the data; the teacher key (`#key`, Key button) repeats it. Students see Ca's NIST lines like the other rows.
8. **Wording of mine** (all in `content/labs/04-flame-tests.json`, `ui`): button labels, status lines, intro, the huddle screens, the exit-ticket hand-off. The pre-lab pictures, Tutorial 1 pictures and Tutorial 2 frames are drawn by me from the sheet's one-line picture descriptions.
9. **Brightness order** (faint, moderate, bright, very bright) drives the flame glow only; it is an author-set display choice in the wiring file.
10. **Word rule.** The test lists the sheet's 15 words plus a few it would be easy to leak (photon, quantum, orbital...). Slot 7 review words (electron, shell, charge...) may appear in the pre-lab only. Salt and element names and the units the sheet's items use are not checked.
11. **Not done:** no hub link in `chemistry/labs.js`, no reader for lab 4 records in `teacher.html` or the gradebook, no teacher key PDF, no teacher bundle entry. The swatch row is on the paper page, not in the simulator (you show it at huddle 1).
12. `node tests/lock.e2e.js` needs `TZ=America/New_York`; without it the virtual-lab targets fail on an unmodified checkout too. `node tools/review.js --gate` still fails on the unreviewed lab 1 content (unchanged).

## 2026-10-27: docs only, v3 day rules (branch docs/day-rules-v3)

Added `docs/DAY-RULES.md`, a "Standard v3" section in `docs/LESSON-STANDARD.md`, and a "Supersedes" block in `CLAUDE.md`. No code, tests or templates changed. The clock itself (huddles at minute 3 and 25) is a separate code branch. Chem slot 9 and stats 3.6 are already on main from the earlier Day Cards and predate these rules.

## 2026-10-27: Opt-in v3 clock (huddle 1 at minute 3, huddle 2 at minute 25)

Branch `feat/clock-v3`, not merged. A lesson opts in with `pacing: { budgetMin: 42, clock: 'v3' }`; lab days override with `huddles: [{key:'h1',atMin:3},{key:'h2',atMin:33}]`.

- `shared/pace.js`: `isV3`, `huddlesOf`, `huddleMode` ("hold" for v3 huddle 1, else "write"). v3 validates the huddles only and never trims or skips (no 60% rule).
- `shared/codes.js`: `huddle2()` and `gateV3()`. Legacy `gate()` is unchanged, so every old lesson keeps one code and its own `atMin`.
- Engine: `lesson.js` picks `gateV3` for v3; `standard.js` uses `huddlesOf`; `lesson-kit.js` shows a hold screen at v3 huddle 1 and the writable tab at huddle 2. Teacher page and bar show a Huddle 2 code.
- Not done: templates still use `atMin: 18` (new lessons set `clock:'v3'` themselves); `LESSON-STANDARD.md` v3 table covers the rules.
- Checks run: unit 186/186, `check-lessons --strict` 0 errors, template e2e passed for physics, chem, calc and stats, lock e2e passed, smoke 35 pages clean.

## 2026-10-27: Unit 3 slot 11, stats 3.6 Finding Boundary Values (first v2 stats lesson from a Day Card)

Built from `node tools/new-lesson.mjs stats 3-6-boundary-values ... --unit unit-3-normal-distribution`, wiring `day-cards/stats-11.card.md` and `stats-11.content.js`. Nothing in the content was rewritten.

- Page, spec, Explore and wiring: `3-6-boundary-values.{html,spec.js,content.js}`; Models tab: `.models.js`; board page: `3-6-boundary-values-board.html`.
- New shared files: `stats/shared/normal-figure.js` (normal curve on the data axis as an SVG string, Node-safe; draws every item `figure`, the huddle label and the board) and `stats/shared/boundary-kit.js` (`NK.boundary`, the minutes-axis target-area sim). `normal-kit.js` is untouched.
- Tests: `tests/unit/stats-11-content.test.js` (card test, require paths only), `tests/unit/stats-11-wiring.test.js`, `tests/lessons/3-6-boundary-values.e2e.js`, `tests/fixtures/ppf-scipy.json`, lock target. `specs.test.js` now accepts 2-option choice items (the card's Area-or-boundary sort has two).
- Hub and portal: `stats/sims.js` PLAN id `3-6-percentiles` became `3-6-boundary-values` (it had to match the registry id); skills mapped to `STAT-NORMAL-5`.
- Engine: none. Card `tol` is absolute, the engine's is relative, so `dress()` puts it in `abs`.

Doubts for Ian:
1. Models: the card words no questions for typed moves. M2 moves 2 and 3, M3 all five, M5 moves 3 and 4 are asked from the model's numbers (area, the `invNorm(...)` entry, the equation `40 = 30 + (1.28)(SD)`, SD). Wrong tries show the card's misconception `fix` text.
2. Models have no pacing step, so they are unbudgeted (same as chem slot 9).
3. Huddle: definitions are `board.reveal` 1 to 3, the example is M1 with three blanks. The three label lines on the curve are mine. Concepts (four) are built from the card's lines; their equations are mine.
4. Explore: start at 18 min, match within 0.01 of the target area, arrows move 0.5 min, a drag snaps to 0.1. The wording of the target line and the miss/match messages is mine.
5. Build: item i is card part i; the tail parts pick a seeded boundary item on that side where the band allows (bands 3 and 4 may give a two-answer or error-find item).
6. Two-answer items accept either order (engine); the card says lower then upper.
7. Warm-up placement follows chem slot 9: band 2 only if all six are first try, else band 1.
8. Flag 2 (Table tab in the Concepts panel) left as the kit default pending your decision. Gate rule and board ink are pending too.
9. Added after review: the Concepts panel has a Calculator tab (invNorm; normalcdf from a value or z, with percentile) and a Table backward tutorial (`NK.boundaryTabs` in `boundary-kit.js`), ahead of the kit's Table, Routine and Example. This answers flag 2 the other way: the table stays, as a back-up to technology.
10. Not done: `tools/build-keys.mjs` (no `pdflatex` here), so no key PDFs; the board page is not linked from any hub.

## 2026-10-27: Unit 3 slot 9, Electron Configurations I (first v2 chemistry lesson)

Built from `node tools/new-lesson.mjs chem electron-config-1 ... --unit unit-3-atoms-ions`, wiring the Day Card (`chemistry/unit-3-atoms-ions/day-cards/slot-09.card.md`, `slot-09.content.js`). Nothing in the content was rewritten.

- Page, spec, Explore and wiring: `electron-config-1.{html,spec.js,content.js}`; Models tab: `electron-config-1.models.js`; board page: `electron-config-1-board.html`.
- New shared figure `chemistry/shared/energy-ladder.js` (rules, SVG, drag widget; also draws question pictures, the huddle figure and the board). Not `ladder.js`, which is the difficulty ladder.
- Engine (additive): `config` answer type and `answer2` in `lesson.js`; `SPEC.buildTarget` in `standard.js` (Build hard-coded "I can use a = F / m" for every course, so the chem template shows a physics sentence too; left as is).
- Tests: `tests/unit/slot-09-content.test.js` (require path only changed), `tests/unit/energy-ladder.test.js`, `tests/lessons/electron-config-1.e2e.js`, lock target, `specs.test.js` accepts `config` items.

Doubts for Ian (the card's list of what I added or interpreted):
1. Target T7 was 113 characters; the spec rule is under 110. "(full form)" became "full" before "ground-state".
2. Huddle: the card gives none. Definitions and the phosphorus example come from `board.reveal` and M1 verbatim (counts and the final total are blanks). Three label lines on the ladder are mine. Concepts (three) come from `hint0` and the board writes; their equations are mine.
3. Warm-up: W1 to W6 replace the placement ladder. Band 2 if W1 to W4 and W5, W6 are all first try, else band 1. Only bands 1 and 2 are placed.
4. Models sit after the Huddle. The pace plan has no `models` step, so they are unbudgeted (the 38 planned minutes do not include them).
5. M3 moves 1, 2, 3 and 6 need questions the card does not word; I asked them from the model's numbers (electron count, order, electrons left after 3p, sum of superscripts). Move 5 "draw the boxes" is click-to-cycle and passes any arrangement with the right counts.
6. Explore: "filling order hidden until the student commits an order" is built as: the order numbers appear on the ladder only when all electrons are placed. Rule priority on a bad drop: Pauli, then Aufbau, then Hund. Prompts for the `rec` items and the three capacities are mine.
7. "Give both" (rules band 4, answer2) has no separator in the prompt; the box says to separate with a comma.
8. Check tab is the card's exit (X1 to X3) and the report code field 7 is now the three first-try bits (`1-1-1`). Exit labels (secure, developing, not yet) are teacher-only.
9. The gate uses the standard huddle code; `gate.items` are listed in the Huddle teacher panel only. Ink on the board is not built (decision 2).
10. Not done: `portal/standards.json` has no strand for electron configurations, so write/read/rules are unmapped. `tools/build-keys.mjs` was not run (no `pdflatex` here), so no key PDFs. The board page is not linked from any hub.
## 2026-10-27: calculus 3.1 The Chain Rule (v2), first lesson of Unit 3

Built from the calc template: `calculus/unit-3-composite-implicit-inverse/3-1-chain-rule.{html,spec.js,content.js}`, registered in `shared/lessons.js`, keys in `keys/calc/3-1-chain-rule-{makeup,teacher}.pdf`.

- Skills: differentiate a composite (typed, four bands, named traps), name the inside (choice), read a table (inside/outside swap at band 3, tangent estimate at band 4), slope at a point.
- Explore: `y = sin(x²)` with a movable point; the readout splits the slope into dy/du and du/dx.
- `tests/unit/chain-rule.test.js` checks every generated answer against a numeric derivative of the function itself (no chain rule used), and every trap against its answer.
- `tests/lock.e2e.js` has a target for the lesson.
- Engine: `standard.js` hardcoded the Build target as "I can use a = F / m on a new problem." for every lesson. It now reads an optional `SPEC.buildTarget` and keeps the old text as the default, so 2.6, 2.8 and the other lessons are unchanged. Set `buildTarget` in each new spec; the old default is wrong for everything outside physics.
- Choice-skill options do not render `$...$`; write them as plain text or unicode.
- Checks run: unit tests (123 of 123), `check-lessons --strict` (0 errors), template e2e on the lesson and on the calc template, lock e2e, smoke (33 pages), screenshots of Start, Explore, Huddle and Build at 1366x768.
- Not on `main` yet: pushed on branch `calc-3-1-chain-rule` with a PR. Netlify deploys only when Ian merges.
- Source for the content was the Unit 3 concept summary and the Math Medic lesson packets; the questions, numbers and wording are original.

## 2026-10-26 (later): locked mode on for every spec-built lesson

Ian's decision: every guided lesson is locked. Done for Standard v2:

- `physics/lessons/engine/standard.js` now sets `lock: true` for every lesson it builds, so a lesson made from a template is locked without anyone remembering to add it.
- `shared/lock.js` is loaded on the seven v2 pages and templates that lacked it: the four templates, `2-6-exp-log`, `2-8-quotient-rule`, `unit-3-review-1-3` (`fbd-net-force` already had it). New lessons copy the template page, so they inherit the tag.
- `tests/lock.e2e.js` has a target for each of the four templates (the lock engages, one exit warns, the second locks, codes unlock, reopening asks for a code, `#key` and after-3-PM never lock, `#nolock` switches it off).
- `node tools/check-lessons.mjs --strict` now passes: 0 errors, 0 gaps.

Verified, all passing: lock e2e (10 of 10 targets), template e2e for all four courses, page e2e for `fbd-net-force`, `2-6-exp-log`, `2-8-quotient-rule` and `unit-3-review-1-3`, unit tests (114 of 114), smoke (32 pages load clean).

**Needs Ian:** the stats period in `shared/bell.js` is still a placeholder (marked `TODO(Ian)`), and locked mode only turns on inside a class period. Until the real stats times are entered, stats lessons lock at the wrong hours. The new stats lock test pins the placeholder time and should move with it.

## 2026-10-26: harness setup

Added `CLAUDE.md`, `tools/check-lessons.mjs`, and a scope note at the top of `.claude/skills/guided-lessons/SKILL.md`. Baseline: `node --test tests/unit/*.test.js` passes (114 of 114).

### Why new lessons kept coming out different

The skill told builders to copy `coulombs-law.html` (the single-file chemistry build). The standard and the templates say to generate from a spec. Both lived in the repo, and a session that read the skill first built the old way. The skill now points at the standard for new lessons.

### Migration baseline (`node tools/check-lessons.mjs`)

15 registered lessons: 4 on v2, 4 templates, 7 legacy.

| Generation | Lessons |
|---|---|
| v2 | `2-6-exp-log`, `2-8-quotient-rule`, `fbd-net-force`, `unit-3-review-1-3` |
| legacy, physics | `newtons-first-law`, `newtons-second-law` |
| legacy, chemistry | `atom-discovery`, `rutherford-gold-foil`, `counting-particles`, `coulombs-law` (none are on v2) |
| legacy, calculus | `product-rule-v2` (still has its own gate hash or PREVIEW flag) |

Nine pages in lesson folders are not registered in `shared/lessons.js`: six sims under `physics/lessons/sims/`, `calculus/.../2-5-sine-cosine.html`, and the two chemistry unit-2 pages `heating-curve` and `specific-heat`. `projectile-concept-checker` (physics/projectiles) also has its own gate and name screen, as the standard notes.

### Still open (needs Ian)

- **The Day 1 / Day 2 split and the mid-lesson formative check are not in `LESSON-STANDARD.md`.** The standard has pacing and a timed huddle but no two-day structure. Proposed: Ian describes the intended shape in a few sentences and it goes into the standard as rule 22 before the next lesson is built.
- `.claude/skills/ispy-art-pipeline` belongs to the Mandarin repo. Proposed: move it there and merge it with `docs/skills.md`.

### Suggested order

1. Rebuild the next chemistry lesson from the chem template, not from `coulombs-law`. It becomes the first v2 chemistry lesson and the new golden example.
2. Enter the real stats bell times.
3. Register or retire the nine unregistered pages.
4. Migrate legacy lessons one at a time as they come up for rebuild.

## 2026-10-28: virtual lab 5, the fan cart (slot 7), branch `slot-07-fan-cart`

Built from `docs/slot-07/` (the sheet's three JSON files and the content test are copied unchanged into `physics/virtual-lab/content/` and `test/`; content test 39 of 39). Lives in `physics/virtual-lab/` (`index.html?lab=05-fan-cart`), runs on the shared lab app in `chemistry/virtual-lab` through `window.VLAB_HOST` (`src/host.js`).

- Chemistry files touched, hooks only: `src/ui/app.js` (host registry, lab-kind calls, shared content base, course, `gateV3` codes, door/welcome/tutorial strings via `fl.text`), `roomview.js` (art keyed by tile id), `icons.js` (extra icons), `quests.js` (`huddle2` state), `demo.js` (kind script), `chest.js` and `stages.js` (ids on controls). `tests/lock.e2e.js` has a physics target.
- Day rules: hold screen forced at minute 3, huddle 2 at minute 28 with blanks, code 2 never blocked by the record, no stamp or report code, `MrD.profile.record` kept, three hidden bands, three-hint ladder, predictions logged and locked.
- Judgment calls for Ian: huddle 2's third blank and W3 contain 1/m, so they appear only once code 2 is entered; generated Checks problems have no hints in the sheet, so they borrow the bank item's hints 1 and 3 and template hint 2; bars 0 on setting 4 would roll past the 2 m rail (the picture stops the cart; the sheet never asks for it); flame lab still uses legacy `gate()` so its two codes are equal.
- Paper fallback: `physics/virtual-lab/fan-cart-paper.html`. `slot-07.sheet.pdf` was not attached and pdflatex is not installed, so only the `.tex` is in `docs/slot-07/`.

## 2026-10-28: shared slides exemplar (chem Unit 3, slot 10), branch `shared-slides-exemplar`

Added `shared-slides/` with `README.md`, `WORKFLOW.md` and the first exemplar `chem-unit3-lesson10/` (26-slide Claude Slides deck, 2-page notes sheet with key and `.tex`, formula font). Not part of the site and not linked anywhere; nothing here is live until Ian merges. Open for Ian: the three Stretch items and the "why does 4s leave first" question conflict with the no-extension rule and the regular-level standard; "isoelectronic" appears only in speaker notes.

## 2026-11-02: slot 11 photoelectron spectroscopy, data layer only (branch `claude/relaxed-faraday-aclf1z`)

Built: `chemistry/shared/pes-data.js` (Z = 1 to 20; electron counts from Aufbau in code; energies in eV, MJ/mol by 1 eV = 0.0964853), `chemistry/shared/pes-data-sources.md` (one citation id per value), `tests/unit/pes-data.test.js` (6 tests, all pass). Not built yet: the page, the practice generator, the walkthrough, the key, the outline, the hub and standards entries.

Blocked on sources: gas-phase core-level values exist for H, He, Li, Mg, Ne, Ar only. The NIST handbook gives every first ionization energy; the Tartu gas-phase database (repo `UT-XPS/gas-phase-database`, read access) has atomic 1s/2s/2p only for Li, Na (1s, 2s), Mg, Ne, Ar; the X-ray Data Booklet's other rows are solid-state (Fermi level), not gas phase. So Na (no gas-phase 2p), S and P are not in the sim, and the worksheet's Na and S runs and phosphorus exit cannot be built as written. Decision needed from Ian (see the list in the session reply).

## 2026-11-02: slot 11 photoelectron spectroscopy page (branch `claude/relaxed-faraday-aclf1z`)

Built: `chemistry/unit-3-atoms-ions/photoelectron-spectroscopy.html` (single page; screens Start → Warm-up → Huddle 1 → Part 1–4 with Huddle 2 → Exit → Practice; `#key` panel), `chemistry/shared/pes-practice.js` (endless `spec(n, band, seed)`, recomputed from data), `photoelectron-spectroscopy-outline.md` (299 words). Registered on the chemistry hub (`chemistry/labs.js`, type "lesson", day 11) and in `portal/standards.json` (`CHEM-PES-1`, skills `chem.pes.*`).

Checks run: `node --test tests/unit/*.test.js` 210/210 pass (includes the 10 PES tests); `tests/lessons/photoelectron-spectroscopy.js` walkthrough passes at 1366×768 with no JavaScript errors; screenshot of Part 1 top saved to the session scratchpad.

Not done or changed: `shared/lessons.js` not registered (that registry needs a spec file this page does not have, and the spec tests would fail on it); no `details.kt` block (the teacher key lives in the page's `#key` panel); sodium, sulfur and phosphorus are out of the sim, so the worksheet's Na and S runs and phosphorus exit are not built as written; Mg replaces Na, Mg replaces Al in the huddle; quick items show before the task without gating it; student ID is a stub pending the ID system; huddle 1 code is not gated by the gate question (huddle 2 is).

## 2026-11-05: slot 11 photoelectron spectroscopy as a virtual lab (`?lab=pes`)

Built: lab 5 in the room app. `chemistry/virtual-lab/content/labs/05-photoelectron.json` + `content/rooms/spectroscopy.json` (art in `shared/virtual-lab/roomview.js`), station module `src/ui/pes.js` + `pesview.js`, pure model `src/engine/pes.js`, endless generator `spec(n, type, seed)` in `chemistry/shared/pes-practice.js` (read, draw, match; the old `spec(n, band, seed)` still works), calculated fill-ins in `chemistry/shared/pes-data.js` (`labSpectrum`), teacher page roster, key, hub card, PLAN section, outline `chemistry/virtual-lab/photoelectron-lab-outline.md`. `node tools/pes-pin.mjs <pin>` sets the unlock PIN (hash in `content/config.json`).

Decision (Ian, 5 Nov): the 42 subshell energies with no gas-phase measurement come from NIST SRD 141 (LDA free-atom calculation), marked `calculated` in the data, sources file and key. The earlier lesson page does not read them (`simElements()` is still the measured six).

Checks run: `npm test` in chemistry/virtual-lab 98/98 and physics/virtual-lab 39/39; `node --test tests/unit/*.test.js` 232/232; `check-lessons --strict` 0 errors; `tests/smoke.js` 41 pages clean; `test/pes.e2e.js` (whole period, lock, PIN, help, teacher page, bundled key over file://) and `test/pes-guide.e2e.js` (10-caption demo, 53 s, state unchanged; tutorial arrows) pass; `tests/vlab-standard.e2e.js "chem 5"` and `tests/lock.e2e.js "virtual lab pes"` pass. Failing on a clean checkout too, not touched: `npm run gate` (unreviewed content), `flame.e2e.js` line 96, and `vlab-standard` physics huddle 2.

Not done: no word-rule test (no term list for slot 11 in the repo); the lab is live only when `main` deploys.

## 2026-11-09: Unit 3 slot 15, Effective Nuclear Charge and Shielding (v3 sim day)

Built from `node tools/new-lesson.mjs chem effective-nuclear-charge ... --unit unit-3-atoms-ions`. Data and generators in `day-cards/slot-15.content.js`; design in `day-cards/slot-15.card.md`.

- Page, spec, Explore (Pull Meter) and wiring: `effective-nuclear-charge.{html,spec.js,content.js}`; Models tab `.models.js`; shared model and atom picture `chemistry/shared/zeff.js`.
- v3: two huddles (hold at minute 3, writable at 25), 3-item warm-up with no placement, three hidden bands, no stamp and no report code (own Notes step; scores still saved via `MrD.profile.record`).
- Registered: `shared/lessons.js`, hub card (`chemistry/labs.js`, day 15), `portal/standards.json` (CHEM-ATOM-7).
- Tests: `tests/unit/slot-15-content.test.js` (model recomputed independently; dip pairs recomputed against `PESData`), `tests/lessons/effective-nuclear-charge.e2e.js` (overrides the v2 placement, minute-18 huddle, pace-trim and stamp tests with v3 versions; adds Pull Meter, Models, banned words), lock target.
- Worksheet (30 points, scales printed) and key: `effective-nuclear-charge-worksheet{,-key}.{docx,pdf}`. Outline and key in `.md`. `keys/chem/effective-nuclear-charge-makeup.*` built; `build-keys.mjs` teacher key does not support a v3 pace plan (it expects `P.steps`), so it is not built.

For Ian: pull = Z_eff ÷ n² is my classroom number. The 13 pairs where it contradicts measured first ionization energy are left out of every item (slot 17). No projector page. Not on the site until merged to `main`.

## 2026-11-09: Unit 3 slot 14, The table as a map of configurations (DI day bundle)

Built by `docs/slot-14/build_slot14.py` (one source; every number computed from an independent shell-filling model and asserted). Outputs in `docs/slot-14/out/`: typed notes (pdflatex), board script (xelatex, red margin remarks), problem sheet and key, exit slips (docx, one page of six), each with its `.tex` or `.docx` source.

- Big question: if I tell you only where an element sits on the table, what can you say about its electrons? Two chunks (build the table from the ladder; valence configuration from position). Nine keepers, three live questions, a core of eight sheet items (14 of 15 minutes, asserted). Clock sums to 50.
- Table figure through Z = 36 drawn in TikZ; exit slips carry a blank grid (matplotlib) for the drawing.
- Not taught: Cr, Cu, transition-metal ions, the f block (named only). Slot 10 owns valence, shorthand and Lewis dots; today only uses them.
- Not done: the Excalidraw stencils (blank table, energy ladder) are named in the script but not drawn; typed notes and script have no ladder figure (the row-by-row filling table stands in).
- Nothing here is on the site; the files are for printing.

## 2026-11-10 — Slot 15 as a notes huddle; chem lesson board
- Sim days have ONE huddle at minute 21, mode `write` (DAY-RULES 8d; `pace.js` per-huddle `mode`). No minute-3 or minute-25 huddle on slot 15. Other v3 sim days (e.g. slot 9) still use two huddles until rebuilt.
- New lesson board `chemistry/whiteboard/index.html#lesson=zeff` (4 frames, answers under covers) and Z_eff stencil shelf. Board script: `day-cards/slot-15.board.md`.

## 2026-11-11 — Slot 14 sheet rebuilt to the four modules
- Sheet now follows problem-sheet-modules: Review L1-L4, Concept C1-C6 (C1-C3 are the live questions), Practice P1-P9 (core C4-C6 + P1-P5 = 14.0 of 15 min), Challenge H1-H4, spice meter, hint ladders in the key only. "Watch for" lines moved off the student sheet into the key. Board script updated to call items by number.

## 2026-11-11 — Slot 15 rebuilt as a virtual lab (the guided lesson is retired)
- Ian: a sim is a virtual lab, not a guided lesson; its length is his call; shorter and more exploratory. The slot-15 lesson page, its spec/models/content, key, outline, lesson e2e and unit test are deleted. New: `?lab=zeff` (the Pull Bench): `chemistry/virtual-lab/src/ui/zeff.js`, `src/engine/zeff-lab.js`, `content/labs/06-effective-nuclear-charge.json`, room `pull-bench.json`. 20 minutes by default (`lengthMin`), `&min=NN` overrides; one notes huddle at the middle (seven blanks, day's first code); predict Na vs Mg; mystery atom; demo (9 captions); tutorial arrows on the first two quests.
- Display bug (the URL works, the lab does not show): (1) an unknown `?lab=` key used to fall back silently to the default lab; it now says so. (2) A kind module that read `window.Zeff` at import broke the physics lab page (the shared app imports every kind); caught by the new `tests/labs-display.e2e.js`, which opens every hub card's own address. (3) `.gitignore` ignores `out` and `dist`: `docs/slot-14/out` had never been committed (now force-added).
- STANDARD.md: length is Ian's call, one huddle on a sim day, and a menu of interaction styles (drag and drop and others) to use only when they fit. DAY-RULES 8d rewritten. Hub card, portal map and lock/standard tests point at the lab. Worksheet (27 points) and key rebuilt for the lab: `docs/slot-15/build_worksheet.py`.
- Not verified: the live site (Netlify), a real student session, the lab on a Chromebook. Mr. D's board still has four frames; the lab uses frames 1, 2 and 4.

## 2026-11-11 — The Pull Bench reworked (interactive, demo and tutorial that work, a real room)
- Ian: the Z_eff lab was bare bones, not interactive, no demo, boring room. Still short (`lengthMin` 20, `?min=NN`), but fewer parts, not thinner ones. `chemistry/virtual-lab/src/ui/zeff.js` rewritten; lab JSON, room and tests updated.
- Bench screen: the table is the pull map (a cell lights up, paler to darker, when measured); a proton slider builds the atom; the atom picture has a pulsing outer electron and, after Measure, a blue arrow as thick as the pull; click the inner rings (or the Ring buttons) and a tug-of-war strip cancels that many protons; the estimate (left over ÷ ring squared) is checked against the meter and a miss only says bigger or smaller. Predict (Na or Mg; Mg can be viewed but not measured until you predict) and the mystery atom stay. Before the huddle the strip says "in the way", after it says "core electrons".
- Fixed: the old lab had no Hand in button (the "hand in" quest could never finish). The tutorial had no arrows for the door and the bench (`guide()` returned null). During any demo the caption bar was hidden behind the open bench dialog (shared `stage.css`: bar above dialogs, dialogs drop below it).
- Quests: door, bench, measure Na, mark Na's rings until the estimate matches (tutorial route), match three atoms, Li-Na-K, predict, mystery, hand in. Demo is 10 captions and drives the real controls.
- Room `pull-bench.json`: windows, rugs, an animated model atom and dial on the bench, a Van de Graaff with sparks, a magnet table, model shelves, plants. New shared room features (opt-in): `windows` in the room JSON, `rug` colour on a floor tile, art ids `pull_rig`, `vdg`, `magnet_table`, `model_shelf`, `plant` in `shared/virtual-lab/roomview.js`. Props sit on the left half so the Tasks panel does not cover them.
- Tests: `test/zeff-lab.test.js` (marking step for all 18 atoms, room reachability), `test/zeff.e2e.js` (whole route with arrows, every control, huddle, hand-in, record, demo with state restored). `dist/teacher-key.html` rebuilt.
- Not verified: the live site, a real student session, a Chromebook. Not on the site until merged to `main`.

## 2026-11-12 — Checkpoints standardized: no click-through, a lock, unlocked by today's code
- Ian: the photoelectron lab's rule (enough misses locks the screen until Mr. D comes and resets the question type; questions cannot be clicked through) must apply to every lab, with the unlock code on the teacher page beside the lock and huddle codes, and the standards and skills updated.
- New `shared/virtual-lab/checkpoint.js`: 3 right in a row, 3 misses lock, "I need Mr. D", unlock resets only that type (2 fresh needed), lock survives a reload, lock screen. Unlock = `MrD.codes.override()`, the "Unlock any locked student" code. No per-lab PIN.
- `pes.js` now uses it (the PIN card, `pesPinHash` and `tools/pes-pin.mjs` are gone). The Pull Bench (`zeff.js`) has two generated checks (protons left over: type a number; mystery atom: rings and pull given, click the atom), the lock overlay and an I need Mr. D button; Hand in needs the prediction and both checks. The old one-shot mystery (unlimited free guesses) is retired.
- Teacher: `chemistry/virtual-lab/teacher.html` shows today's unlock, huddle 1 and huddle 2 codes; `teacher/index.html` unlock card says it covers lab lock screens.
- Standard: `STANDARD.md` item 8, `CLAUDE.md` line and standing decision, lab JSON field `checkpoints` (list, "legacy" or "none"), `tests/unit/lab-checkpoints.test.js`. Legacy, not yet converted: unknown solids, heating, gold foil, flame, fan cart.

## 2026-11-24 — Release checks for DI days (verifier script, not a lesson)
- Ian asked what QA/QC practice beyond red teaming belongs in his skills, with the limit that checks must not slow builds. Chosen: one deterministic script, a failure-modes section, risk-tiered use of heavier checks (fresh-context checker, traceability) only on tests, keys and graded work.
- Added `tools/di_verify.py` (clock sum, content budget, big-question shape, notes/script agreement, banned items on student files, exit slips at six per page, `close()` for two-way answer checks), fixtures in `tests/di-verify/`, `tests/unit/di-verify.test.js`, and `docs/DI-DAY-QA.md` with the proposed `di-day-builder` skill edits.
- Not done: the skill edits are proposed, not saved; the script has not yet run against a real slot generator (the slot 11 and slot 10 generators were not available here). On branch `qa-di-verifier`, not merged to `main`.

## 2026-11-24 — Chem Unit 4 Day 10 review and Unit 4 stickers
- Built the Day 10 study guide (mirrors the test, Know-this box per part), key and run sheet as PDFs under `chemistry/unit-4-bonding/`. Compiled with pdflatex and the pages viewed (guide 4 pages, key 3, run sheet 1).
- Not built: the Day 10 board. Board frames for Days 2 to 9, the lesson-board e2e and the smoke test are still unrun (the local server was refused here).
- Added 24 stickers #121 to #144 (hand-authored SVG, 3 rare) with a one-page PDF; contact sheet viewed, no text under 40 units. Old stickers #1 to #120 were not available in this session, so duplicates of earlier jokes were not checked.
- Nothing is committed or on the site until Ian merges.

## 2026-12-02 — Virtual lab: The Atom Bench (Unit 4 trends and bonding practice day)
- Built Lab 7 in the shared lab room: `chemistry/virtual-lab/index.html?lab=atombench` (kind `atombench`, `07-atom-bench.json`, room `atom-bench.json`), on the PES pattern: demo (10 captions), yellow-arrow tutorial, three checkpoints with lock and today's unlock code, one notes huddle in the middle, teacher key, record, hub card in `chemistry/labs.js`. Length assumed 40 minutes (`lengthMin`, override `?min=NN`), with paper practice the next day.
- Red team (college prep): cut from about 80 minutes at 2x to a lighter route: one free atom, three compared pairs, two mystery atoms (was three), sandbox goals of two per group and period; added a modeled unpaired count in Part C before Checkpoint 3.
- Checks run: `node --test` in chemistry/virtual-lab (116 pass), `node --test tests/unit/*.test.js` (481 pass), `atombench.e2e.js` (all pass), `labs-display.e2e.js`, `vlab-standard.e2e.js` for the lab, `lock.e2e.js` virtual-lab targets. Known and not mine: the bundled key over file:// 404s `shared/zeff.js` (lab 6).
- Not on the site until Ian merges branch `atom-bench-lab`.

## 2026-12-03 — Atom Bench v2 (Ian's feedback after testing online)
- Branch `atom-bench-v2` (PR #71 was already merged). Rewrote `src/ui/atombench.js`, `07-atom-bench.json`, the engine and tests. Changes: "Tug" is now "Remove an electron" with a force slider; "Pull test" is "Test the pull"; the two atoms sit side by side in one picture and the shared electron moves toward the harder pull; the size-to-scale panel, the "Lets go" reading and the how-to-read guide are gone; Pull shows EN numbers; instructions cut to one line per step; no huddle (board script deleted); new Part D (three pages: EN numbers, subtract, the 0.4 and 1.0 rule) and a bond checkpoint (EN difference plus what the pair does) replace the mystery atoms, claims and the unpaired checkpoint; the real-atom cloud view (Trends Lab picture) is for one atom only, never the pair.
- Checks run: `node --test` in chemistry/virtual-lab (115 pass), `tests/unit` (481 pass), `atombench.e2e.js`, `labs-display.e2e.js`, `vlab-standard.e2e.js "chem 7 atom bench"`, `lock.e2e.js "virtual lab atombench"`: all pass. `dist/teacher-key.html` rebuilt.
- Not on the site until Ian merges `atom-bench-v2`.

## 2026-12-03 (later) — Atom Bench v3 and the first-class-test rules
Ian's 11:58 bug list: arrows that block and linger (shared `guide.js`: click-through, ✕, hides on press); a why line on every step; Lewis dots start blank; first lock gives a worked-example coach page then double fresh questions, plus "Show me how"; Part D is a visual guided lesson (EN bars, difference bracket, behavior meter) with a reference meter in Checkpoint 3 and numbers that stay; fill-in-the-blank finding graded by `fitbCheck` with a Finish button (no auto-close); a movable calculator in Part D. New rules: "Lessons from the first class to test Lab 7" in `shared/virtual-lab/STANDARD.md`, one line in `CLAUDE.md`. Ran: atombench e2e, unit tests (116 lab, 481 tests/unit), labs-display, vlab-standard (chem 7), lock e2e (fan-cart and spring-scales fail on a clean checkout too). Not yet merged.

## 2026-12-03 (afternoon) — demo pointer and teacher QA bar
Shared `shared/virtual-lab/democursor.js` (+ stage.css): a pointer that glides to and presses each control in a demo, plus a key badge for keyboard moves (`api.point`, `api.keys`; `walk` shows keys automatically). Atom Bench demo uses it on every press. Teacher key (`#key` and the bundled key) now has a "Teacher QA" bar in the step card: jump to any part (resets that part), Next part, New question on each checkpoint (`hk.jump`). STANDARD.md items 11 and 12, CLAUDE.md line. Ran: atombench e2e (pointer seen, QA jump), labs-display, vlab-standard chem 7, lab unit tests 116, repo unit tests 481, pes e2e (only the known bundled-key file:// failure). Other labs' demos can opt in by calling `api.point`; only Atom Bench does today.

## 2026-12-04 — QA bar reached main late
PR #75 merged 2026-12-03 13:52, before the demo-pointer and teacher-QA commit, so those shipped in PR #76 instead. QA bar now has ◀ Question / Question ▶ (question number, answer shown) on each checkpoint. Lesson: after a merge, check `git merge-base --is-ancestor <last commit> origin/main` before telling Ian it is live.

## 2026-12-10: Forces Level Check (local, not pushed)
- `physics/forces-level-check.html` + `physics/checker/forces-level.js`: adaptive check on 3.10 to 3.14, four bands each, 25-minute clock from Begin, equation sheet, picture questions (friction arrows, ramp, ruler, F-x graph), "Try again" retakes with the best try reported. Teacher view behind `MrD.codes.override()`; `#key` for the teacher.
- Engine `stats/shared/checker/level.js` extended additively (LV.course, minutes, maxQuestions, retake, extras, scoreName, picture options); stats pages unchanged.
- Class-wide view needs live reporting (`liveUrl` is empty) or the per-device teacher panel. No hub card until Ian says to post.
- 2026-12-10, batch 1 of more questions: `physics/checker/forces-level-more.js` adds about 35 types (real-life, engineering, creative contexts) and four small simulations (slip slider, ramp-angle slider, spring masses, cart run). The engine now serves the type a student has met least (`leastSeen`, kept per student on the device), so questions stop repeating while others are unused.
- Batch 2: `forces-level-more2.js` adds about 25 more types and two more simulations (ramp-slip slider, Atwood run); 82 types in all across the five standards.
- Batch 3: `forces-level-steps.js` adds method questions: lower bands choose the system, forces and equation then solve (q.pick must be right too); band 4 finds the error in a worked solution or carries a solved case into a new situation. Engine gains optional q.after and q.pick.

## 2026-12-10 — Virtual lab: The Bond Builder (Unit 4 days 4, 5, 7: ions, ionic formulas, covalent bonds)
Lab 8, `?lab=bondbuilder` (`content/labs/08-bond-builder.json`, kind `src/ui/bondbuilder.js`, pure engine `src/engine/bondbuilder-lab.js`). One question: how do these atoms join? One bench, three views. Make an ion (Mg²⁺, O²⁻: lose or gain until the shell is full; blocked wrong moves show a picture). Build a compound (add ions until the charges cancel in the smallest numbers: MgCl₂, Al₂O₃ and its name). Share pairs (H₂O, NH₃, O₂, N₂; lone pairs and free electrons drawn). Checkpoints: ion charge, formula subscripts, lone pairs or shared pairs and bond name; the Atom Bench lock, coach and unlock rules. Part E sandbox notebook with four goals and a fill-in-the-blank finding with a Finish button. Demo with the pointer, teacher QA bar, no huddle. Atoms H and Li to Ca only; no bromine, no polyatomic ions.
Atom Bench's `atomG` and `CSS` are now exported for reuse. Ran: lab unit tests 123 pass, repo unit tests 491 pass, `check-lessons --strict`, `bondbuilder.e2e.js`, `atombench.e2e.js`, `labs-display.e2e.js`, `vlab-standard.e2e.js "chem 8 bond builder"`. Not run: red-team of the item pitch beyond the notes' own examples; no transcript/cue sheet yet. Not on the site until merged to `main`.

## 2026-12-10 — Chem Unit 4 Day 8 guided lesson: Naming Molecules and Bond Types (calc-style picture tutorial)
`chemistry/unit-4-bonding/day-08-naming.html` (spec, content, id `day-08-naming`, no huddle, `lock: true` via the engine). Built on the calc visual-tutorial mode (`SPEC.tutorial`): Start (the trailer opens there and must be watched to the end before Continue), Warm-up, Predict, Concept (13 picture frames), I do (worked on a board), You do, endless Practice, Check, Wrap-up notes that fill in. Four generated skills (name, formula, bond, sea of electrons) from the pure `chemistry/shared/naming.js`, so a name, formula and bond never disagree. Pictures and build items (build-the-name, build-the-formula, "pantry" sort of real things, sea-of-electrons bend/crack) are in `chemistry/shared/naming-scenes.js`, registered on the calc `VT` slide show. Trailer `naming-trailer.html` (100 s, CO2 vs CO, name counts atoms, foil bends / salt cracks); it also plays in the Start tab through a new optional `trailer` in `K.startStep`. Engine: `SPEC.trailer` and `SPEC.checkSkills` (default `[0,1]`, so existing lessons are unchanged). Hub cards for the lesson and the trailer; teacher row for the trailer. Not on the site until merged.

## 2026-12-10: physics hub cleanup
- `physics/sims.js`: the long Newton's Laws list is split into "Forces (Unit 3)" (level check, friction sandbox, ramp and pulley, spring trailer, spring sandbox, lab 6, in day order) and "Newton's Laws" (first law, second law, FBD, lab 5: fan cart). Forces Level Check gets its hub card and a teacher-page row.

## 2026-12-10: Virtual Lab 7, the Materials Test Lab (Forces, the Monday after the Level Check); Level Check is one 35-minute sitting
- Ian: the Forces Level Check should not run two days straight. It is now one sitting: `minutes: 35` in `physics/checker/forces-level.js` (fits Friday's 40-minute period after the Do Now), intro text and hub blurb to match. Day 2 (Monday) is this lab.
- Lab 7, `physics/virtual-lab/index.html?lab=07-test-lab` (`content/labs/07-test-lab.json`, kind `src/ui/testlab.js`, pure engine `src/engine/testlab.js`, room `content/rooms/physics-testlab.json`, three new rig tiles in `src/ui/art.js`). Inspired by the "on the job" VPLab Xtras sims (Pin on Disc, Three Point Bend) a retired professor gave Ian, scaled down for Honors Physics. The student is a new tech who needs a sign-off from the lead of each rig; each rig hides one fault a new tech misses:
  - A, friction tester (pin on a spinning disc): the empty arm reads 0.40 N until Zero; three weights; μ for the student's pin (seeded); friction sign-off.
  - B, bend rig (bar on two supports, ×10 lever to a needle): three loads, the bar's spring constant in N/mm (needle ÷ 10 is the bend); 7 weights bend it for good, the needle stays up unloaded, Replace the bar; bend sign-off.
  - C, hoist (crate on a hook with a force sensor, 500 N plate): predict, then hold, speed up and slow down going up; find the lift that goes over the plate (40 kg speeding up, 512 N); hoist sign-off.
- Scope modeled on the recent chem labs (Bond Builder): short steps each with a why and a how, no huddle (both marked done), 40 minutes (`lengthMin`), three checkpoints on the shared rule, coach page after an unlock (then 4 in a row) and "Show me how" after two misses, a movable calculator (`calcPanel`, now exported from `chemistry/virtual-lab/src/ui/atombench.js`), a sign-off card on the right, a Teacher QA bar in `#key`, a 10-caption demo with the pointer, tutorial arrows for the first rig.
- Hub card in `physics/sims.js` (Forces block, after lab 6). Added to `tests/vlab-standard.e2e.js`, `tests/lock.e2e.js`, `tests/smoke.js`.
- Ran: `physics/virtual-lab` unit tests 65 pass (new `testlab.test.js`, `testlab-room.test.js`; `room.test.js` and `scales-room.test.js` updated for the new art keys and host line), repo unit tests 500 pass, `physics/virtual-lab/test/testlab.e2e.js` all ok (full route, faults, locks, reload, codes, coach, calculator, QA bar, record, demo), `labs-display.e2e.js` all passed, `vlab-standard.e2e.js "physics 7"` all passed, `lock.e2e.js` all targets pass (with `PLAYWRIGHT_DIR=/opt/node-tools/node_modules/playwright`), `scales.e2e.js` all ok. Known, not from this change: `vlab-standard` fan-cart huddle-2 check fails; `atombench.e2e.js` fails only its `tools/bundle.mjs` step because `esbuild` is not installed here.
- Not done: no paper practice sheet or teacher cue sheet yet; nobody new has walked the whole route (STANDARD lesson 10). Not on the site until merged to `main`.

## 2026-12-12 Lab 7 (Materials Test Lab) revision
- Demo is click-to-progress (Next, Enter or Space), follows the pointer, and Start stays locked until it has been watched once (`vlab:test-lab:demoSeen`). "Play by itself" slows to reading speed. Shared opt-in via `demoSteps` in `chemistry/virtual-lab/src/ui/{demo,app}.js`; other labs are unchanged.
- Each rig opens with a 3-page station lesson (try-it buttons, one question per page, must be right to go on); logged as `tl_lesson` and kept in the record.
- "Look inside" microscopic view per rig (bumps, bonds, cable). Eased animation: wobbling needle, turning disc, rising crate.
- Student text rewritten as plain if/then sentences.
- Checks run: unit 500 pass, physics/virtual-lab 64 pass, testlab.e2e all ok, vlab-standard (physics 7, chem 3) pass, labs-display pass. `tests/lock.e2e.js` fails for every virtual lab in this container, also with these changes stashed; smoke fails only on the three whiteboard pages (unload permissions policy).

## 2026-12-17: level checks show students everything, goal and retake, highlighted rubric
- Students now see the whole results screen (scale bar, first vs final, per-target table). The code-gated "For your teacher" box is gone on checks that set `goal`.
- New "What you missed and why": every missed question (not only the 6 retested) with the student's answer, the answer, the generator's hint and the retest status. Miss detail is kept in `ST.resp[i].m`.
- New grade card: the condensed rubric (Finishing, Growth, Level) with the earned cell highlighted, "N of 10", and the Exceeds / Meets / Approaching / Beginning strip with the earned one highlighted.
- Goal and retake: a content file with `goal: 3` (On target) sends a student who finishes below it to "Take the check again" until they reach it; best try counts. The teacher can change one student's goal on that computer behind today's `MrD.codes.override()` (`localStorage lv:goal:<id>`). `lv.goal` is saved in the record and the portal uses it as the default goal.
- Applied to the three Unit 4 checks and the physics Forces level check (`goal: 3`, loads `portal/level-rubric.js`). A check without `goal` keeps the old gated teacher view.
