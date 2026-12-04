# The virtual lab standard

Every virtual lab (chemistry, physics, any course) follows this. A "sim" day IS a virtual lab: never a guided lesson page (that format is retired for physics and chemistry; Ian, 2026-11-11). If a lab or a note disagrees, this file wins; where it disagrees with `docs/LESSON-STANDARD.md` on huddles, labs follow the guided lessons (two huddle codes, one daily code, called by the clock).

## What lives here (`shared/virtual-lab/`)

| File | Purpose |
|---|---|
| `clock.js` | The global huddle clock: huddle 1 at minute 3, huddle 2 at minute 25 of the period, from the bell, never from when a student started. A lab may set `clock.huddle1AtMin` / `clock.huddle2AtMin` later in its content (lab days that need the data first do). |
| `quests.js`, `room.js`, `hazards.js`, `active.js`, `integrity.js`, `log.js`, `mode.js` | Generic engine: quest rules, the tile room and PPE door, hazards, active time, the event log, guided / consequences / sandbox mode. No chemistry or physics facts. |
| `dom.js`, `fit.js`, `guide.js`, `chest.js`, `roomview.js`, `icons.js`, `badge.js`, `stage.css` | The one-screen stage, tutorial arrows, chest screens, the isometric room, icons. |

The host page is still `chemistry/virtual-lab/src/ui/app.js`. Labs from another folder plug in through `window.VLAB_HOST` (see `physics/virtual-lab/src/host.js`). Lab-specific code, content and tests stay in the lab's own folder.

## What every lab has

1. **A demo.** An intro button "Watch the demo" that plays a scripted tour on the real room and bench and keeps nothing (`src/ui/demo.js`, or `demo()` in the lab module). Students need it.
2. **A creative mode: `#key`.** Add `#key` to the address: no name screen, no pre-lab, no huddle stops, goggles and apron on, locked mode off, everything open, a Key button with the answers and the huddle guide. Adding or removing `#key` on an open page restarts it in the right mode. The host does this for every lab; a lab only supplies its Key rows and, if it needs, what "everything open" means (for example, unknown bottles unlocked).
3. **The global huddle clock** (if the lab has huddles). Two codes, both `MrD.codes.gate(...)` (one code a day). Huddle 1 is called at minute 3, huddle 2 at minute 25, by the bell. Outside class (home, after 3 PM) a huddle is a note, never a stop. Labs 1 to 3 (unknown solids, heating, gold foil) predate huddles and do not have them yet; add them when Ian asks for those labs to be rebuilt.
4. **A teacher guide in the Key**: both codes, the huddle 1 script, the huddle 2 definitions, worked solutions, crux questions with the wrong answers to expect, the exit ticket, and the answers to every item. Copied from the day sheet, not invented.
5. **Locked mode** (`lock: true`; `shared/lock.js`), no stamp, no report code, no tiers on the student page, three hidden bands where there are items.
6. **A paper fallback page** if the sheet asks for one.
7. **A word rule test**: chemistry (or physics) words on a student screen must be in the sheet's term list.

8. **Checkpoints: no click-through, a lock, and today's code** (Ian, 2026-11-12; `shared/virtual-lab/checkpoint.js`, first built in the photoelectron lab). Every lab that asks questions follows this:
   - A checkpoint needs **3 right in a row**. A miss resets the streak, shows a hint that points at the student's own data or slip (never the answer), and serves a **freshly generated question** (seeded by student and question number, never the same twice in a row), so nothing can be clicked through or memorized. Guessable questions (yes/no, two choices) never stand alone: use a typed number, a drawing, a pick from the whole table, or a pick plus a reason.
   - **3 misses in a row, or the "I need Mr. D" button, lock the screen.** The lock survives a reload and "Start over".
   - **The unlock code is today's code**, `MrD.codes.override()`: the same "Unlock any locked student" code shown on `teacher/index.html` and, with the huddle codes, on `chemistry/virtual-lab/teacher.html`. No per-lab PIN, no hash in a config file. Only the question type that locked resets; the student then needs **2 fresh ones** right in a row.
   - Every attempt (with the hint code), lock, unlock and help request goes in the record; the lab's Key has an "Unlock code" row. The lab JSON has `"checkpoints": [types]`. `tests/unit/lab-checkpoints.test.js` enforces that the lab imports the shared module and has the lock strings. `"legacy"` marks the labs not yet converted (unknown solids, heating, gold foil, flame, fan cart): do not add to that list, shrink it. A lab with no questions says `"none"` and `checkpointsWhy`.
   - The lab supplies only a question generator, a grader and a hint diagnosis per type (see `zeff-lab.js` `question`/`gradeAnswer`/`diagnose`, or `pes-practice.js`), and its own question screen and lock overlay (`CK.lockScreen`). A lab's own e2e walks: a miss gives a hint and a new question, 3 right pass, 3 misses lock, reload keeps the lock, a wrong code fails, today's code opens it and resets only that type, "I need Mr. D" locks.

## Before you say a lab is done

- `cd chemistry/virtual-lab && npm test`, `cd physics/virtual-lab && npm test`, `node --test tests/unit/*.test.js`.
- `TZ=America/New_York node tests/vlab-standard.e2e.js` (demo, `#key`, the huddle clock, on every lab) and `TZ=America/New_York node tests/lock.e2e.js "virtual lab"`; add the new lab to the `LABS` list in the first and the `TARGETS` in the second.
- The lab's own e2e, and `node tests/smoke.js`. If the lab asks questions, its e2e covers the checkpoint rule (item 8).
- A card in the hub list (`chemistry/labs.js` or `physics/sims.js`), a `PLAN.md` line, a `PROGRESS.md` entry.
- It is live only when merged to `main` (Netlify deploys `main` only). Say so, and give the direct URL.

## Length is Ian's call, per lab

A lab is as long or as short as Ian says for that day. Put it in the lab JSON as `lengthMin` (slot 15 is 20) and let it drive everything else: `minActiveMin`, and where the huddle falls (the middle, `lengthMin / 2`). `?min=NN` on the address overrides it for one class without a code change (`engine/zeff-lab.js`, `lengthOf`). Never hard-code 30 to 35 minutes, 42 minutes or a 50-minute table into a lab's text. A short lab is shorter in what it asks (fewer required quests, one idea), never rushed.

## One huddle on a sim day

A sim day has ONE huddle, in the middle, as a notes huddle: students look up and copy what Mr. D writes on the lesson board (`chemistry/whiteboard/index.html#lesson=<id>`) into blanks. Nothing is taught at minute 3 or 25. Set `clock: { huddle1AtMin: 999, huddle2AtMin: mid }` on the kind (huddle 1 never fires; the single huddle uses the shared huddle-2 slot) and use the day's first code (`MrD.codes.gateV3(id, "h1")`), labeled "Huddle code". See `chemistry/virtual-lab/src/ui/zeff.js`.

## Choosing how students interact (use only what the lab needs)

Pick the interaction from the idea, not from a menu habit. One or two per lab is plenty; most labs need no drag and drop. All of these must work with a mouse, a trackpad and the keyboard on a Chromebook.

| Interaction | Use it when | Not when |
|---|---|---|
| **Drag and drop** (move a piece, a weight, an electron, a block onto a target; snap to slots; click-to-place as the fallback) | The idea is about placing or arranging: filling an energy ladder, building an atom or molecule, stacking, balancing, sorting into groups, wiring a circuit | The idea is a number changing. A slider is quicker |
| **Slider or dial** that changes one variable live | The idea is "what happens as this goes up": force, charge, light color, distance, temperature | There is nothing to see change in real time |
| **Pick from a grid or carousel** (elements, samples, objects) | Many similar things to compare; the student chooses the order | The order matters and must be taught |
| **Drag a handle on a graph or diagram** (move a point, a line, a bar, a peak) | The student should draw or fit a relationship before it is shown: sketch the spectrum, move the best-fit line | The graph is only for reading |
| **Click to mark or label** (click a ring, a bar, a peak, a part) | The idea is identifying which part counts: core rings, a peak, a force on a free-body diagram | Labels would give the answer away |
| **Hold to run, release to stop** (press and hold to heat, push, fire) | A process the student controls in time: heating, a push, a launch | The result does not depend on duration |
| **Aim or throw** (drag back to set angle and speed, release) | Projectiles, collisions, scattering, anything with a launch | Nothing is launched |
| **Zoom in and out** (macro to particle view) | The idea lives at the particle level and the observation at the bench | The bench view already shows it |
| **Predict, lock, then reveal** (choose before measuring; the choice is logged) | There is a likely misconception and the data can contradict it. Use at most two per lab | Nothing can surprise the student |
| **Free play with a goal-free sandbox** | The first minutes: let them see what the controls do before any task | The lab is short; spend the time on the tasks |

Rules for all of them: the control says what it does; one idea per screen; every action is logged for the record; show results as pictures first and numbers second; a wrong move gives a hint that points at the student's own data, never the answer; nothing student-facing says extension, challenge, optional or stars.

## Lessons from the first class to test Lab 7 (Ian, 2026-12-03): check these before any lab goes to students

Students found these in a live class. Each is now a rule.

1. **A tutorial arrow never blocks and never lingers.** It lets clicks through, has its own close button, and hides when the student presses the thing it points at. This lives in `guide.js`, so every lab gets it. Test: press the target and press the close button; the arrow is hidden both times.
2. **Every step says why and how.** One line of why (the idea) and one line of how (the control), above the action. A student who is stuck on the interface or on the concept needs to find help on the card without asking.
3. **Test every picker from blank.** A dot builder, grid or slider starts empty, shows empty, and shows what a press did. Test the first screen with no input, not only after the happy path.
4. **A lock teaches.** The first time a student is locked on a type, the unlock opens with a slow worked example of that type (same pictures, same steps), then asks for double the usual run of fresh questions. After two misses a "Show me how" button replays it. A lock that only repeats the question frustrates students.
5. **A concept part needs a guided visual, not text.** If the lab introduces a number or a rule (for example EN and the difference), give a page for each idea with a picture, one worked example, one for the student, and a plain instruction on each page. A reference picture of the rule stays on screen in the checkpoint, so nobody has to guess.
6. **Never put typed input or a pressed button's state in the render signature**, and never re-render while a student is typing. Numbers, pictures and the meter stay on screen after any button. Test: type, press a button, check the typed value and the picture are still there.
7. **A tool that is usually blocked explains itself the first time it is needed.** "Add an electron" and "Pull" show a picture of why and what, and say why they are off when they are off.
8. **Written findings are fill-in-the-blank**, graded against the student's own notebook, with an explicit Finish button. Typing the last keyword never advances or closes the tab.
9. **A calculation part has a movable calculator**, on screen for the whole part.
10. **Run a first-class test before the first class.** One person who has never seen the lab does the whole route with no help and reads every card out loud. Fix every place they pause. Do not use the first class as the test.
11. **The demo shows a pointer.** Every demo step that presses a control moves the pointer to it first (`api.point(selector)` from `shared/virtual-lab/democursor.js`: the arrow glides, a ring flashes, the control gets a yellow outline), and keyboard moves show a key badge (`api.keys("E")`; `walk` does it for you). A caption alone does not show students what is pressed. Test: during the demo the pointer shows, a control is outlined, and the pointer is gone afterward.
12. **The teacher key can open any part.** In `#key` (and the bundled teacher key) the lab shows a "Teacher QA" bar: a part list that jumps straight to any section (resetting that part so it can be tried fresh), a Next part button, and on every checkpoint ◀ Question / Question ▶ buttons with the question number and its answer, so each section and each question type can be checked without playing through. The lab kind exposes `jump(id)`. Test: jump to every part from a fresh key page and draw a new question on each checkpoint.
