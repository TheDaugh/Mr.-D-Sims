# Virtual Lab: build plan

A tile-based chemistry lab. Students walk a lab room, find equipment and reagents, suit up, carry things to a bench, run the experiment, and hand in a record of what they actually did. Inspired by ChemCollective's VLab, but with a room to explore and real consequences for sloppy setup.

Read sections 1 to 3 first. They hold the decisions. The rest is the build order.

---

## 1. Decisions

### Where do assignments live? In the sim, with a printable report out the back.

| | In-sim checkers | PDF handout (PhET style) |
|---|---|---|
| Sees what students *did* | Yes: every action is logged | No: only the answers they wrote |
| Auto-checks setup (right glassware, right order, PPE) | Yes | No |
| Saves progress | Yes (see 3) | No |
| Easy to print / paste into LMS | Needs an export | Native |

The sim is the only place the *procedure* can be graded, and procedure is the point of this lab. So: instructions and checkpoints live in the sim, and the sim produces a one-page lab report (their data, their calculations, a safety summary) that they can print or upload. A PDF handout can still exist for background reading, but it is not where grading happens.

### Safe vs. unsafe: the teacher sets it, the student never toggles it.

Three modes, chosen by the assignment link (`?mode=guided`) and locked by a teacher code:

1. **Guided** (default). An unsafe action is blocked with the reason: *"You can't pour acid into water you haven't labeled. Goggles first."* Nothing blows up.
2. **Consequences.** Unsafe actions are allowed and the sim shows what really happens (splash, burn, fire, shattered glass). The student gets an incident report, loses the run's safety points, and restarts that step. This is the mode that teaches.
3. **Sandbox.** Everything open, explosions included. Off unless the teacher enables it. Recommended use: unlocks only *after* the student submits the assignment, as a reward.

Why not a student toggle at entry: a student who can pick will pick the fun one. The link carries the mode, so you control it per class period.

Why the disruption problem mostly solves itself in Consequences mode: each incident costs a cooldown (8-second "reset the bench" wait), an incident report to fill in, and a logged penalty. Blowing things up stops being free.

### Saving and visibility: static first, with a drop-in upgrade.

GitHub Pages serves files and stores nothing. So:

- **Progress:** autosave to the browser (`localStorage`) every action, plus a **Save code** button that exports the whole run as a text string/file, and **Load** to restore it. Shared Chromebooks work because the code travels with the student.
- **Handing in:** the sim downloads a `lab-record.json` and the printable report. Students upload both to Google Classroom or Drive.
- **Seeing it:** a small static `teacher.html` loads those JSON files and shows each student's timeline, PPE check, incidents, and answers.
- **Live view later:** the event log (section 7) is already a stream of small JSON events. Posting them to a Google Apps Script web app that writes to a Sheet is a ~40-line change, no new server. Design for it now, build it only if you want it.

Be honest about the limit: a static site cannot stop a determined student from editing the URL or the saved file. For a class activity that is acceptable. For high-stakes grading, add the Sheet logging and compare.

### Tile-based room, not tile-based experiments.

Two layers:

1. **Overworld** (tiles): a top-down lab. Walk with arrows/WASD or tap. Find the reagent shelves, the fume hood, balances, hot plates, sink, eyewash, shower, fire extinguisher, first-aid kit, waste containers, the PPE locker by the door. Pick items up into a 6-slot inventory (you cannot carry the whole stockroom).
2. **Bench** (a close-up screen, not tiles): you stand at a station and the view switches to the work surface. Place glassware on slots, pour/transfer, weigh, heat, measure. Drag-and-drop with click-to-place as the mobile fallback.

This keeps the "locate the equipment" fun without making titration a puzzle of moving sprites.

### Explosions: consequences of specific mistakes, from a short vetted list.

Hazards model standard school-lab safety failures, each tied to a real cause: acid added to water the wrong way, flammables near a flame, heating a sealed container, bleach + ammonia cleaners, alkali metal in water, overheating a test tube, no goggles. Each has a trigger condition, a severity, an animation, and a "what went wrong and why" screen. The sim does **not** model synthesis or optimization of energetic materials. That is both a safety line and a scope line.

---

## 2. Chemistry accuracy rules

"It must be accurate" is the hardest requirement, so it gets rules, not hope.

1. **Closed-world stockroom.** Each lab ships a small, fixed list of substances (8 to 12). Every pair is enumerated in a reaction table that you review. 10 substances = 45 pairs. A pair not listed does not silently mean "nothing happens"; the build fails.
2. **Data, not code.** Substances and reactions are JSON. The engine never contains chemistry facts.
3. **Every reaction row has:** reactants, products, balanced equation, ΔH (kJ/mol), observations (color, precipitate, gas, temperature change), speed (instant / slow / needs heat), hazards, and a `source` field (textbook page, CRC, SDS).
4. **Tests.** Node tests assert known results: mass conservation, charge balance, limiting reactant, ΔT for a known calorimetry case, pH of 0.10 M HCl = 1.00, 0.10 M acetic acid ≈ 2.88. A reaction that fails balance cannot ship.
5. **Fidelity tiers per lab.** Tier 1 = qualitative (what you see). Tier 2 = quantitative (moles, ΔT from ΔH, pH from equilibrium). Each lab declares its tier so the engine does not pretend to more precision than the data supports.
6. **Teacher review file.** The build emits a readable table of every reaction and observation for you to check before students see it.

### Engine model

State is plain data:

```js
state = {
  containers: [{ id, type: "beaker250", contents: { H2O_l: 1.39, NaCl_aq: 0.05 }, T: 22.0, V_mL: 50 }],
  inventory: [...], ppe: { goggles: true, apron: true, gloves: false },
  log: [ /* events, section 7 */ ]
}
```

Rule modules, each a pure function `(container) -> container + events`:

- precipitation (solubility rules, Ksp for the labs that need it)
- acid–base (strong; weak via a charge-balance solve for [H⁺])
- single replacement (activity series)
- combustion / decomposition (needs heat)
- thermal (reuse the heating-curve engine already in `heating-curve.html`: specific heat, latent heat)
- calorimetry (energy balance, already built in `specific-heat.html`)

---

## 3. Folder layout

```
chemistry/virtual-lab/
  PLAN.md
  index.html            entry; reads ?lab= and ?mode=
  src/
    engine/             pure logic, no DOM, testable in Node
      species.js  reactions.js  rules/*.js  thermal.js  hazards.js
    ui/
      overworld.js      tile map, player, interactions, inventory
      bench.js          close-up work surface
      hud.js            instructions, checklist, safety status
    save.js  log.js  report.js
  content/
    species.json  reactions.json
    rooms/main-lab.json          tile map + object placement
    labs/01-unknown-solids.json  assignment: steps, checkpoints, questions
  teacher.html          loads lab-record.json files
  test/                 Node tests for the engine
```

One catch: browsers refuse ES modules opened by double-click (`file://`). The existing sims work by double-click; this one will not unless it is bundled. Pick one:
- **Recommended:** a tiny `esbuild` step that outputs one `dist/virtual-lab.html`, committed, so it works anywhere and on Pages.
- Or: no build; use Pages or `python3 -m http.server` locally.

---

## 4. Overworld details

- 16×16 px tiles scaled up, drawn on one `<canvas>`. Sprites drawn in code or a single small sprite sheet, no external assets.
- Map is JSON: layers `floor`, `walls`, `objects` (each with `id`, `type`, `interact`). Collision is a flag per tile type.
- Interactions: stand adjacent, press **E** or tap. Each object type has a handler: `shelf` (pick a reagent bottle, label visible), `station` (open bench), `locker` (PPE), `sink`, `hood`, `eyewash`, `extinguisher`, `waste`.
- **PPE gate:** the lab door is a trigger tile. Without goggles + apron (+ gloves for lab steps that say so), the player is stopped with a message. Hair-tie and closed-toe-shoes checks optional.
- Safety equipment is findable and *usable*: acid on skin → player must reach the eyewash/shower in time, or the incident escalates. Students who scouted the room do better. That rewards exploring.

## 5. Bench details

- Stations: balance, hot plate, fume hood, general bench. Each has slots.
- Equipment catalog (v1): beaker (50/100/250), Erlenmeyer, graduated cylinder, test tubes + rack, dropper, stir rod, thermometer, balance + weigh boat, spatula, hot plate, tongs, watch glass, wash bottle.
- Actions: pour (volume by hold or number entry), add solid (mass on balance first), stir, heat (hot plate dial), measure (thermometer, pH paper/meter, balance), label.
- Mistakes the engine can see: unlabeled container, wrong glassware for the volume, reading a graduated cylinder wrong (meniscus), heating a closed vessel, adding water to acid, cross-contaminating a dropper (dirty-tool flag).

## 6. Hazard system

```js
{ id: "acid_into_water_wrong", when: (ctx) => ..., severity: "burn",
  guided: "Add acid slowly to water, never the reverse.",
  consequence: { anim: "splash", injury: "chemical burn", needs: ["eyewash"] },
  why: "Dilution releases heat. Adding water to concentrated acid can boil locally and spatter." }
```

Mode handling lives in one place: `if (hazard.fires) { mode === "guided" ? block(hazard.guided) : consequence(hazard) }`. Sandbox adds the bigger animations.

## 7. Event log and report

Every action appends one small JSON event. The log is the grading record, the teacher view, and the future live feed.

```json
{ "t": 214.5, "type": "pour", "from": "bottle_HCl", "to": "beaker_1", "mL": 25.0, "ctx": { "ppe": ["goggles","apron"], "station": "bench2" } }
{ "t": 230.1, "type": "hazard", "id": "no_goggles_at_bench", "mode": "guided", "outcome": "blocked" }
{ "t": 410.0, "type": "checkpoint", "id": "s3_mass_recorded", "value": 5.02, "ok": true }
```

`report.js` turns the log + answers into a printable page: setup checklist, data table, calculations, incidents and what caused them.

## 8. Build order (each step is usable on its own)

| # | Milestone | Done when |
|---|---|---|
| 0 | Data format + engine + Node tests, no UI | `npm test` passes; every substance, reaction and pair reviewed by you (`npm run gate` passes). **Status: code and tests done (13 passing); 9 substances, 5 reactions and 36 pairs await your review in `content/REVIEW.md`.** Lab 1 uses 9 substances, so 36 pairs, not 45. |
| 1 | Bench view + one lab, no room yet | A student can complete Lab 1 at the bench; log is produced. **Status: built and browser-tested (17 tests passing). Needs http(s) to run, not a double-click.** |
| 2 | Overworld + inventory + PPE gate | Student walks, suits up, finds reagents, reaches the bench. **Status: built and browser-tested (23 tests passing). Room is isometric (decided by Ian). One bench station for now; separate balance/hot-plate stations can come later.** |
| 3 | Hazards + the three modes + incident report | Same mistake is blocked in Guided, punished in Consequences. **Status: built and browser-tested (26 tests passing). Four hazards so far (no goggles, no apron, hot glass, overflow). Sandbox mode exists but has no big animations; the dangerous-reaction library is still shelved. Make links with `node tools/links.js <your-secret-code> <site-url>`, then commit `content/config.json` (hashes only).** |
| 4 | Save code, lab-record export, report, `teacher.html` | You can open a class's records and see who did what. **Status: built and browser-tested (29 tests passing). Hover names and pictures, autosave plus save/load file, printable report, and `teacher.html` (drop record files, regrades them, timeline, CSV). Records are plain JSON a student could edit.** |
| 5 | More labs, bundling to one file, polish | Unit 3+ labs added by editing JSON only |

**Recommended Lab 1:** *Identify unknown white solids* (density by displacement, solubility in water, conductivity, melting behavior, a simple acid test). It fits Unit 2, exercises the stockroom, balance, and glassware, and needs almost no reaction chemistry, so you can prove the room, bench, log and modes before the reaction engine has to carry weight. Reaction-heavy labs (precipitation, neutralization, single replacement) follow at Milestone 5.

## 9. Risks worth knowing now

- **Scope.** The room + bench + engine + modes is a real application. Milestones 0 to 1 give you something playable quickly; the room is the part you can cut or delay without losing the lab.
- **Accuracy is a content problem, not a coding problem.** The review file in section 2 is where your time goes.
- **No server.** Section 1's limits apply. Decide early if you want the Google Sheet logging.
- **Devices (decided):** school Chromebooks only, no phone support. Keyboard (WASD/arrows + E) for the room, mouse/trackpad drag for the bench, touchscreen taps work as a bonus. No on-screen d-pad, and the layout targets a laptop screen (about 1366×768) instead of a phone.

## 10. Open questions

1. ~~Devices~~ Decided: Chromebooks only.
2. Do you use Google Classroom or Drive for turning work in? (Decides the hand-in path and whether Sheet logging is worth it.)
3. Which class and unit does the first real lab serve? (I assumed Unit 2, unknown solids.)
4. Do you want the teacher code to be a single class code or one per period?

## M5 redesign (task-driven flow)
- Stages: intro (name, controls, scripted demo) → pre-lab (theory, 6 one-attempt questions, prediction) → lab → CER → done. Door and movement stay locked until the pre-lab is finished.
- Tasks list with coach bar replaces the buried lab sheet; event log sits at the bottom (Baldur's Gate style).
- Click-to-zoom microscope per container; unknown identities are anonymized until the notebook is submitted.
- No in-sim answer checking. The teacher grades the record: notebook, pre-lab, CER (rubric 0–3 for claim, evidence, reasoning in `teacher.html`).
- Needs Ian's review: `micro` table in species.json, theory text, pre-lab questions, quests, CER rubric.
- Next: heating-curve lab (students type data and plot by hand), then specific heat; single-file bundle.

## Lab 2: heating curves (same app: `index.html?lab=heating`)
- One app, many labs: `?lab=` picks `content/labs/<file>.json`; `lab.kind` ("heating") switches the bench behavior. Same room, PPE, locker, tongs rack, shelves, inventory, hazards, modes, microscope, tasks, bottom log, demo.
- Samples X and Y (two of lauric acid, naphthalene, p-dichlorobenzene, by seed) are tubes on the UNKNOWNS shelf. Students weigh 10 g on the balance (any mass works and scales the plateau length), move the beaker to the hot plate with tongs, and turn the plate on.
- Constant-power plate; temperature from the sample's enthalpy (`engine/heating.js`). Pause, ×1/×5/×20, "advance one step" (10 or 15 s). The clock pauses when the notebook opens.
- Notebook (`ui/heatbook.js`): students type time, temperature and state; plot dots and lines on a blank graph (snap to minor gridlines). The computer never draws the curve.
- Microscope shows solid / liquid / gas particles from the same state.
- Record holds table, graph image, CER and event log. `teacher.html` shows graphs, data accuracy (within 3 °C), CER and a 4-part rubric (claim, evidence, reasoning, graph).
- Needs Ian's review: substance constants (approximate), theory, pre-lab questions, quests, rubric.
- Next: specific-heat lab (scaffolded, second), single-file bundle.

## M6: one-screen stage, hand-in, teacher key
- **Stage**: fixed 1280x720 `#stage` scaled to fit (`fit.js`), so zoom re-fits instead of enlarging icons. Dialogs live inside the stage. HUD on top, world plus side drawer in the middle, hotbar and log below. Task panel toggles with J.
- **Carry 10**, with Take all on every shelf.
- **Samples**: lab 1 has A, B, C required and D as a challenge. Heating has X, Y required and Z as a challenge. Challenge quests carry `optional:true`. The tutorial sample is fixed per lab (`lab.tutorial`: A = NaCl, X = lauric acid).
- **Tutorial**: quests flagged `tutorial:true` get a yellow arrow (`guide.js`, `guideFor` in app.js) until done. Students can switch arrows off in How to play.
- **Time**: 4-question prelabs, prediction of 20 words, demo about a third of the old length. `minActiveMin` (20) in the lab JSON gates the CER submit on active time (`engine/active.js`: counts only while the tab is visible and the student acted in the last 45 s, or a heating run is going).
- **Hand-in**: badge drawn in code (gold when the challenge is done), Print / Save as PDF, or record JSON for the teacher page. The record carries `activeSec` and a check code (`engine/integrity.js`, FNV over student, lab, seed, active seconds, event count). It deters casual edits. It is not security.
- **Teacher key**: `node tools/bundle.mjs` writes `dist/teacher-key.html` (git-ignored, one file, runs from file://). It skips intro, prelab, timer and gate, and adds a Key button with the answers and a lab and seed switcher. `--student` builds the same file without the teacher flag. Do not publish the teacher file.
- **Later**: teacher page should verify the check code and show minutes; specific-heat lab.

## M7: chest screen, click-to-run, zoom, sublimation challenge
- **Zoom**: `fit.js` fits the stage to the window, then multiplies by browser zoom relative to the first zoom the device loaded at (`vlab:dpr0`), so Ctrl +/- resizes the whole stage and the page scrolls when it overflows. Menu: Full screen, and "Use this browser zoom as normal size".
- **Chest screen** (`chest.js`): shelves, locker and tong rack open a centered grid of picture slots. Arrows or WASD move, Enter or click uses, Q takes all, Esc or E closes. Contents come from the lab JSON, so new labs need no UI work.
- **Click to run**: clicking floor sends the character there (BFS); clicking a shelf, bench, door or other station runs to it and uses it on arrival. Any key press cancels.
- **Inventory keys**: 1-9 and 0 pick the carried item in that hotbar slot; slots show pictures and can be clicked.
- **Heating challenge Z (iodine)**: `profile()` supports `sub` substances (solid, sublime plateau, gas; no liquid). `lab.fixed` pins Z to iodine; X and Y come from the other three. A Cold glass button over the hot plate collects crystals while Z sublimes (deposition) and logs a `deposit` event. CER has an optional Z note. Challenge needs both the plot and the deposit for the gold badge.
- Lab 1 unchanged.

## Lab 3: Rutherford's Gold Foil (`?lab=rutherford`)
- `content/labs/03-rutherford-gold-foil.json`, `kind: "scatter"`. Same room, PPE gate, door, quests, stages, active-time gate, hand-in badge and record as the other labs. No jars or beakers; the bench station opens the foil apparatus (the Notebook dialog).
- `src/engine/foil.js` is an ES copy of `chemistry/shared/foil-model.js` (the guided lesson's model); `test/scatter.test.js` checks the two agree.
- `src/ui/scatter.js`: beam canvas, log-scale histogram, detector table, three data questions (checked against the student's own run, hints point at the table), match, nucleus rebuild, challenge (predict, then change foil thickness or target). State is `S.scat` (saved and restored).
- Prelab swaps the free-text prediction for a 100-particle placement across five zones plus a one-sentence reason (no feedback). The CER (`renderCERScatter`) needs the stem "The plum-pudding model fails because", one ticked count, and a typed number that matches a count from the student's own runs.
- Teacher: key view lists expected counts; `teacher.html` has a gold-foil roster (prediction, real-run counts, tries, challenge, rubric).
- The guided lesson `unit-3-atoms-ions/rutherford-gold-foil.html` stays as a separate, shorter version.

### Lab 3 update: real lab room and atom microscope
- Room: `content/rooms/manchester-lab.json` (`lab.roomFile`, `lab.noPPE`): Manchester 1909, dark room behind a curtain, radon source, vacuum pump, foil apparatus table (station `foil_rig`), chalkboard, log book. `room.theme` recolors the renderer; new art keyed by tile id in `roomview.js`.
- `src/engine/coulomb.js`: real Coulomb dynamics (d0 = 2Z·1.44 MeV·fm / E, tan(θ/2) = d0/2b); `test/coulomb.test.js` checks the integrator against Rutherford's formula.
- `src/ui/atomscope.js`: PhET-style microscope: nuclear or atomic scale, nuclear atom or plum pudding, protons, neutrons, alpha energy, traces, force arrows (red on the alpha, blue on the nucleus), click to aim. Logs `scat_shot` events (quests: fire 5, aim a rebound).
- Detector model now scales with element (Z² and atom density), foil thickness and 1/E². Free challenge: pick metal, thickness and energy, predict, fire. De Broglie wavelength (about 1 fm at 5 MeV) is shown so the particle picture is justified.

## Lab 4: Flame Tests (`?lab=flame`)
- Built from the slot 8 sheet. `content/flame-data.json`, `content/flame-items.json` and `content/flame-lab-content.json` are the sheet's files, byte for byte (`test/flame.test.js` pins their hashes). `content/labs/04-flame-tests.json` only wires them together and holds the wording that is not in the sheet (`ui`), the step card, tutorial captions and reading guides copied from the sheet.
- `src/engine/flame.js` (pure, no chemistry facts): burn phases, splint rule, unknown assignment seeded by the student, record rules and quest rules, the spectroscope picture as an SVG string (lines, bands and colors from the data), the practice item ladder. `src/ui/flame.js`: bench canvas, notebook (results table, spectroscope, practice), Tutorial 2, pre-lab, hint pictures.
- Flow: intro, pre-lab (door shut), huddle 1 code, lab (11 quests, step card always on screen), CER, huddle 2 code (accepted only with a complete record), done. No stamp, badge, report code or board.
- `flame-explore.html` is the paper fallback (swatch row, step card, record table, spectrum picture, card of colors and line positions). It prints from the same data.
- Tests: `test/flame.test.js` (engine), `test/flame-words.test.js` (word rule), `test/slot-08-content.test.cjs` (the sheet's own test), `test/flame.e2e.js` (a whole period in Chromium; needs `python3 -m http.server 8123`).

## Shared virtual lab folder
- Generic engine, stage and UI moved to `shared/virtual-lab/` (see `STANDARD.md` there): `clock.js` (the global huddle clock), `quests.js`, `room.js`, `hazards.js`, `active.js`, `integrity.js`, `log.js`, `mode.js`, `dom.js`, `fit.js`, `guide.js`, `chest.js`, `roomview.js`, `icons.js`, `badge.js`, `stage.css`. Every import was rewritten; `app.js` stays here as the host.
- `#key` is now a creative mode in every lab, and the hash change restarts an open page. The bell calls huddle 1 at minute 3 and huddle 2 at minute 25 in labs with huddles (4 and 5); the fan cart's own clock watcher is gone.

## Lab 5: Photoelectron Spectroscopy (`?lab=pes`), slot 11
- `content/labs/05-photoelectron.json` (`kind: "pes"`, `noPPE: true`, `lock: true`), room `content/rooms/spectroscopy.json` (door, sample carousel, spectrometer, draw bench; art keyed by tile id in `shared/virtual-lab/roomview.js`). One station module, `src/ui/pes.js` (+ `pesview.js` for the pictures), plugged in as a built-in kind like the physics fan cart. The pure model is `src/engine/pes.js` (KE = photon energy - binding energy; a subshell frees electrons only if photon energy beats it; speed from KE), tested against the formula in `test/pes.test.js`.
- Everything is on one screen (the Notebook dialog): sample carousel (Z 1 to 20 and mystery cells A to D), light color (log, MJ/mol, visible / ultraviolet / X-ray) and brightness (rate only), Fire and Stop, the spectrum on AP axes with a reading guide, a zoom view (photon in, electron out at the computed speed, no force arrows) and a step card for Parts A to E.
- Data: `chemistry/shared/pes-data.js` (`labSpectrum`, every element complete) and `pes-data-sources.md`. 42 subshell energies are calculated (NIST SRD 141, LDA, `NISTDFT-LDA`), not measured; Ian chose this on 5 Nov 2026 because no gas-phase measurement exists for them. Each is marked in the data, the sources file and the key. The older lesson page does not read them.
- Questions: `chemistry/shared/pes-practice.js` `spec(n, type, seed)` for read, draw and match (typed, drawn or clicked; never multiple choice). Pass is 3 right in a row; a miss shows a hint built from the student's own answer (never the answer) and a new variant; 3 misses in a row, or I need Mr. D, lock that type and everything after it. The lock is in the autosave and a mirror key, so reload and Start over do not clear it. Mr. D types a PIN on the student's screen (hash in `content/config.json` as `pesPinHash`; set it with the teacher page PIN card or `node tools/pes-pin.mjs <pin>`); that resets only that type and needs 2 fresh variants in a row.
- No huddles, warm-up, bands, finger votes, pre-predictions, typed post-questions, typed CER, print slip or end stamp. The graded record is the paper worksheet. The record JSON (`record.pes`) lists every run, attempt, lock, unlock, help request, mystery result and draw result; the teacher page has a roster card, detail and CSV.
- Tests: `test/pes.test.js` (model), `tests/unit/pes-lab-data.test.js`, `tests/unit/pes-lab-practice.test.js`, `test/pes.e2e.js` (whole period, teacher page, bundled key over file://), `test/pes-guide.e2e.js` (demo and tutorial). Registered in `tests/vlab-standard.e2e.js` and `tests/lock.e2e.js`.

## Lab 6: The Pull Bench (`?lab=zeff`), slot 15
One screen on the bench dialog: the table as a pull map, a proton slider, the atom with clickable inner rings, a tug-of-war strip, the pull meter, predict (Na or Mg), a mystery atom, one notes huddle in the middle, Hand in. Short by design (`lengthMin` 20, `?min=NN`). Room: `content/rooms/pull-bench.json` (windows, rugs, animated bench). Demo: 10 captions on the real controls. Tutorial: door, bench, Na measure, Na ring marks. Tests: `test/zeff-lab.test.js`, `test/zeff.e2e.js`.

## Physics Lab 6: The Spring Scale Bench (`physics/virtual-lab/index.html?lab=06-spring-scales`), Forces Day 6
Hosted from `physics/virtual-lab` like the fan cart (`kinds: { fancart, scales }` in `src/host.js`); built on the PES and Pull Bench pattern (tutorial arrows, step card, help lock, demo, real-world application). One bench dialog, four rigs and one spring scale: A calibrate it (seeded k, find k from three masses), B the scale in the string of a cart on a frictionless table with a hanging mass (held, then predict and release), C the Hyatt skywalk model in both designs (rods read the same; the upper nut doubles as built), D a six-link chain with mass and a bucket (move the scale gap by gap, predict the top). Three checks on the shared rule (spring, string, hang). One notes huddle at the middle (`lengthMin` 25, `?min=NN`). Room `content/rooms/physics-scales.json`, art `scale_rig`. Model and questions `src/engine/scales.js`; UI `src/ui/scales.js`; words in `content/labs/06-spring-scales.json`. Tests: `test/scales.test.js`, `scales-words.test.js`, `scales-room.test.js`, `scales.e2e.js`.

## Lab 7: The Atom Bench (`?lab=atombench`), Unit 4 days 1 and 2 (trends and why atoms bond)
A sandbox-with-a-guide lab on the PES pattern (kind module `src/ui/atombench.js`, pure engine `src/engine/atombench-lab.js`, content `content/labs/07-atom-bench.json`, room `atom-bench.json`). One question stays on screen: what will this atom do? The bench holds Li to Ca as a shell picture (outer ring amber), a second slot to compare, the size drawn to scale, three bars (size, lets go, pulls), the moves Tug (one outer electron, dial against that atom's hold) and Add an electron, a Pull test, a dot-symbol builder and a notebook.
- Parts: A guided moves (Na, Cl, Ne, one free atom), B compare pairs (Na/Cl, Na/K, one free pair), Checkpoint 1 (trend: pick the atom and the reason), C dot symbols for O, Mg, Si with an unpaired count, Checkpoint 2 (dots), D two mystery atoms and two erroneous claims, Checkpoint 3 (unpaired), E the sandbox (record atoms, goals read from the notebook, a finding in words). Every part is open in the teacher key (`#key`).
- One notes huddle in the middle (`lengthMin / 2`; 40 minutes unless `?min=NN`), code `MrD.codes.gateV3(lab.id, "h1")`. Board script: `chemistry/virtual-lab/atom-bench-board.md`; boards `whiteboard/index.html#lesson=trends` and `#lesson=bonding`.
- Checkpoints use `shared/virtual-lab/checkpoint.js` (3 right in a row, hint at the student's slip, fresh question, 3 misses or "I need the teacher" lock, today's `MrD.codes.override()` unlocks, redo needs 2). Types: trend, dots, unpaired.
- Anchor: no ionization-energy equations, no Z_eff numbers, no shielding. Reasons are "more shells" (same group) and "more protons on the same shell" (same period). Be to B and N to O dips are on the map but never in a question; P, S, Cl tie in size and are never a size pair.
- Tests: `test/atombench-lab.test.js` (engine, data match with `unit-4-bonding/trends-data.js`, content), `test/atombench.e2e.js` (demo, tutorial arrows, Parts A to E, lock and unlock, key, bundled key). Also added to `tests/vlab-standard.e2e.js` and `tests/lock.e2e.js`.
