# Chemistry Unit 5: Chemical reactions (college prep)

Everything for the unit lives here. FHSST *Chemistry Grades 10–12* (`chemistry/resources/Chemistry_Grade_10-12.pdf`, chapters 11 and 12) is only a light guide. Notes days follow the physics notes layout (Cornell table, the method strip, I do / We do / You do) in the teal chemistry look Ian approved on Day 1, minus heavy equations. Notes days run short, so a practice day follows each one.

## Standards

| # | Core: the student can… | Stretch |
|---|---|---|
| 5.1 | tell a chemical change from a physical change by the signs (gas, color, solid, temperature, light), knowing a sign is a clue and not proof | |
| 5.2 | read an equation (reactants, products, arrow, coefficients, subscripts, s/l/g/aq) and turn a word equation into formulas with Unit 4 naming (diatomic elements, ionic charges, prefixes) | |
| 5.3 | state conservation of mass, count atoms on each side, and balance with coefficients, never by changing subscripts | keep a polyatomic ion as one unit; odd-even; combustion |

Cut: net ionic equations, oxidation numbers, moles and masses (Unit 6), reaction types as a classification scheme.

## Day map

| Day | Type | Standards | Status |
|---|---|---|---|
| 1 | Notes: from change to equations (review into reading equations) | 5.1, 5.2 | built (notes and key, quiz set 5-1; no board, no board script) |
| 2 | Practice: evidence stations, word equations to formula equations | 5.1, 5.2 | built |
| 3 | Notes: conservation of mass, balancing A (COUNT / COEFFICIENT / CHECK) | 5.3 | built |
| 4 | Practice: sealed-or-open lab on a balance, balancing reps | 5.3 | built |
| 5 | Notes: balancing B (groups as units, odd? double it, lone element last) | 5.3 stretch | built |
| 6 | Practice: write and balance | 5.2, 5.3 | built |
| 7 | Quiz 1 | 5.1–5.3 | built (below) |

Unit test, review day and the rest of the unit are not planned yet.

## Day 2: practice, signs of change and word equations

| File | What it is |
|---|---|
| `day-02-practice-sheet` (.docx, .pdf) | Station record table, review, method box, word equations to skeleton equations, finisher. Two pages |
| `day-02-practice-stations` | Four station cards, one page each (A Foam, B Cloud, C Color, D Hot and cold), container labels to cut at the bottom |
| `day-02-practice-sheet-b`, `-exit-slips`, `-key`, `-run-sheet`, `-materials` | Set B (no label), slips four to a page, key with likely errors and the 4-of-5 decision, run sheet, shopping and prep list |
| Board | `#lesson=reactions2` (`tools/whiteboard/src/lessons/chem-u5-practice-2.js`) |

## Day 3: conservation of mass and balancing A

| File | What it is |
|---|---|
| `day-03-balancing-notes.docx` / `.pdf`, `-notes-key.docx` / `.pdf` | Cornell notes, 3 pages: start (fizzing tablet on a scale), method strip, count, coefficient, check, application (log vs nail), exit check |
| `day-03-balancing-board-script.tex` / `.pdf` | Numbered, color-coded script (xelatex; preamble `src/tex/u5-script.sty`) |
| `day-03-balancing-teacher.pdf` | The key and the board script in one teacher document |
| Board | `#lesson=balance1` (`chem-u5-balance-1.js`) |
| Live quiz | `quiz/sets/chem-reactions-5-2.txt` (12 questions; 3 review) |

## Day 4: practice, sealed or open

| File | What it is |
|---|---|
| `day-04-practice-lab` | Lab sheet: open cup vs capped soda bottle with half an antacid tablet each, data table, sentence-frame questions, atom count on the tablet's equation |
| `day-04-practice-sheet` | Review, who-is-right, find-the-mistake, crack the code (10 equations spell NO ATOM LOST; decoys catch 1-1-1 and unreduced answers), finisher |
| `day-04-practice-sheet-b`, `-exit-slips`, `-key`, `-run-sheet`, `-materials` | As Day 2 |
| Board | `#lesson=reactions4` (`chem-u5-practice-4.js`) |

The sealed container is a capped soda bottle, not a zip bag: a puffing bag displaces air and reads a few tenths of a gram light (the run sheet explains, with a bag fallback).

## Day 5: balancing B

| File | What it is |
|---|---|
| `day-05-balancing-b-notes.docx` / `.pdf`, `-notes-key` | Cornell notes, 3 pages: groups as one unit, odd? double it, lone element last (combustion), exit check |
| `day-05-balancing-b-board-script.tex` / `.pdf`, `day-05-balancing-b-teacher.pdf` | Script, and key plus script in one document |
| Board | `#lesson=balance2` (`chem-u5-balance-2.js`) |
| Live quiz | `quiz/sets/chem-reactions-5-3.txt` (12 questions; 3 review) |

## Day 6: practice, write and balance

| File | What it is |
|---|---|
| `day-06-practice-dominoes` | 12-card domino loop (print on card stock, cut, one envelope a pair) |
| `day-06-practice-sheet` | Review, concepts, eight write-and-balance items with fading help, finisher |
| `day-06-practice-sheet-b`, `-exit-slips`, `-key`, `-run-sheet` | As Day 2; the key has the loop order |
| Board | `#lesson=reactions6` (`chem-u5-practice-6.js`) |

## Quiz 1 (Day 7)

| File | What it is |
|---|---|
| `unit-5-quiz-1.pdf` / `unit-5-quiz-1-key.pdf` | 9 questions, 32 points, 5.1 to 5.3 (Q9 is the polyatomic stretch). The key has the scoring and where to reteach each item. No item repeats a Day 2 to 6 sheet, slip or board item |
| Source | `src/day-07-quiz/quiz.tex`; `./build.sh` writes `mode.tex` and runs pdflatex for both |

## Sources and checks

- Each day's source is in `src/day-NN-*/`: `make.js` (docx-js; `node make.js <mode>`), `figs.py` (matplotlib, Patrick Hand; `FIG_OUT` sets the folder), and `data.js` (every equation the day prints). Shared code: `src/lib/kit.js` (docx helpers from Day 1), `src/lib/figkit.py` (figures), `src/lib/chem.js` (atom counts, balance, smallest coefficients, Unit 4 naming).
- `tests/unit/chem-unit5.test.js` checks every equation in the `data.js` files: balanced, lowest whole numbers, the smallest set, skeletons and word equations matching Unit 4 names, and the right answers in quiz sets 5-2 and up.
- Docx to PDF: `soffice --headless --convert-to pdf`. Board scripts: `xelatex` twice, from this folder.
