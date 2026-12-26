# Physics Unit 5: Momentum and Energy (Honors)

Built day by day from the learning targets (the UbD slots were dropped, Ian 2026-12-17), with a practice day after every notes day. The day plan lives in the Physics project's memory; this file lists what is in the repo.

| Day | Type | What | Files |
|---|---|---|---|
| 1 | Notes | Momentum, p = mv | `day-01-momentum/`, trailer `physics/momentum-trailer.html`, board `#lesson=momentum`, quiz set `physics-momentum-1` |
| 2 | Practice | Proving Ground (Day 2 rounds) | `physics/sandbox/proving-ground.html` |
| 3 | Notes | Conservation of momentum (stick, elastic) | `day-03-conservation/`, trailer `physics/conservation-trailer.html`, board `#lesson=momentum3`, quiz set `physics-momentum-3` (opens Day 4) |
| 4 | Practice | Collisions that stick and bounce; real thing: Conway Yard | `day-04-practice/`, Proving Ground `?day=4`, board `#lesson=momentum4`, quiz set `physics-momentum-4` (opens Day 5) |
| 5 | Notes | Recoil and explosions | `day-05-recoil/`, trailer `physics/recoil-trailer.html`, board `#lesson=momentum5`, quiz set `physics-momentum-5` (opens Day 6) |
| 6 | Practice | Recoil; real thing: the USS Iowa broadside myth | `day-06-practice/`, Proving Ground `?day=6`, board `#lesson=momentum6`, quiz set `physics-momentum-6` (opens Day 7) |

## Practice days (4 and 6)

Same shape as the Unit 3 practice days: opening review on the live quiz (the previous notes day's set), the Proving Ground for about 16 minutes, then the sheet (review, concepts, practice, the real thing, a finisher on the sheet), Set B on its own sheet with no label, exit slips four to a page (4-of-5 decides the next day), a key with the likely error for every item, and a run sheet. Sources: `src/practice/` (`build.sh` runs `figs.py`, then `node make.js sheet|setb|slips|key|run` in `day-04/` and `day-06/`, then LibreOffice for the PDFs). No item reuses a Day 3 or Day 5 notes or quiz number.

The Proving Ground takes `?day=2|4|6`. Day 4: STICK (glued bumper), STICK HEAD ON, BOUNCE (the card gives your speed after; e = 0.4), MIX. Day 6: you stop against the target on ice and fire a spring ram: LAUNCH, RECOIL, HOW FAST?, MIX. `#key` shows a Day switch and the answers.
