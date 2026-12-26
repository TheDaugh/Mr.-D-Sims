/* Lesson board for Chem Unit 5, day 2 (college prep) practice: evidence stations, the debrief (hand warmer and cold pack),
   word equation to formula equation with whiteboard rounds, exit check. Built on chem-u5-kit.js. */
import { F, BLUE, RED, GREEN, GRAY, title, note, words, answer, round, check, grid, finish, rect, arrow, ctext } from './chem-u5-kit.js';

var FRAMES = ['0 Stations', '1 Debrief', '2 Word to formula', '3 Exit check'];
var SHELVES = ['Periodic table', 'Ion cards'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Practice: signs of change and writing equations'));
  E.push(note(x0 + 40, 100, 'Goggles on. Groups of 2 or 3. 4 minutes a station, then move.', 28));
  E = E.concat(grid(x0 + 40, 170, [220, 220, 220, 220, 220], 70, [['Group', 'Round 1', 'Round 2', 'Round 3', 'Round 4'], ['1', 'A', 'B', 'C', 'D'], ['2', 'B', 'C', 'D', 'A'], ['3', 'C', 'D', 'A', 'B'], ['4', 'D', 'A', 'B', 'C']]));
  E.push(note(x0 + 40, 560, 'At each station: tick every sign you see. Is there a new substance?', 28));
  E.push(note(x0 + 40, 620, 'A Foam     B Cloud     C Color     D Hot and cold', 28, { strokeWidth: 2 }));

  x0 = F(1); E = E.concat(title(x0, 1, 'Debrief: a clue, not proof'));
  E = E.concat(words(x0, ['clue', 'new substance']));
  E.push(note(x0 + 40, 110, 'Hand warmer', 28, { strokeWidth: 2 })); E.push(note(x0 + 40, 160, '4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)', 34));
  E.push(note(x0 + 40, 280, 'Cold pack', 28, { strokeWidth: 2 })); E.push(note(x0 + 40, 330, 'NH₄NO₃(s) → NH₄NO₃(aq)', 34));
  E.push(note(x0 + 40, 450, 'Station B', 28, { strokeWidth: 2 })); E.push(note(x0 + 40, 500, 'MgSO₄(aq) + Na₂CO₃(aq) → MgCO₃(s) + Na₂SO₄(aq)', 30));
  E.push(note(x0 + 40, 570, 'The cloud is:', 26)); E = E.concat(answer(x0 + 260, 562, 520, 50, 'MgCO₃, the one marked (s)'));
  E = E.concat(check(x0, 1, 'Both packs changed temperature. Which one is a chemical change? How does the equation show it?', 'Hand warmer: Fe₂O₃ is new. The cold pack keeps NH₄NO₃; only (s) → (aq).'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Word equation to formula equation'));
  E = E.concat(words(x0, ['skeleton equation', 'come in pairs', 'H₂ N₂ O₂ F₂', 'Cl₂ Br₂ I₂']));
  E.push(note(x0 + 40, 100, '1 Formulas    2 Places    3 States', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 160, 'Solid sodium reacts with chlorine gas to make solid sodium chloride.', 26));
  E.push(rect(x0 + 40, 210, 1100, 130, { strokeWidth: 1, strokeColor: GRAY }));
  E.push(note(x0 + 40, 380, 'Whiteboards. Formulas only, no big numbers.', 26, { strokeWidth: 2 }));
  E = E.concat(round(x0, 430, 'A  potassium + chlorine → potassium chloride', 'K + Cl₂ → KCl'));
  E = E.concat(round(x0, 500, 'B  magnesium + nitrogen → magnesium nitride', 'Mg + N₂ → Mg₃N₂'));
  E = E.concat(round(x0, 570, 'C  sulfur + oxygen → sulfur dioxide', 'S + O₂ → SO₂'));
  E = E.concat(round(x0, 640, 'D  Hydrogen gas and iodine solid make hydrogen iodide gas.', 'H₂(g) + I₂(s) → HI(g)', 600));
  E = E.concat(round(x0, 710, 'E  A student writes Al + O → AlO. Fix it.', 'Al + O₂ → Al₂O₃', 600));

  x0 = F(3); E = E.concat(title(x0, 3, 'Exit check'));
  E.push(note(x0 + 40, 110, '1.  Chemical change? A butter melts  B milk + lemon juice make lumps  C a puddle dries', 26)); E = E.concat(answer(x0 + 40, 160, 900, 56, 'B: a solid forms, a new substance.'));
  E.push(note(x0 + 40, 260, '2.  Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g): reactants? the gas?', 26)); E = E.concat(answer(x0 + 40, 310, 900, 56, 'Zn and HCl; H₂ is the gas.'));
  E.push(note(x0 + 40, 410, '3.  Solid sodium + oxygen gas make solid sodium oxide.', 26)); E = E.concat(answer(x0 + 40, 460, 900, 56, 'Na(s) + O₂(g) → Na₂O(s)'));
  E.push(note(x0 + 40, 600, 'Alone. Silent. Slips on paper.', 28, { strokeWidth: 2 }));

  return finish(convert, E);
}

export { build, FRAMES, SHELVES };
export var ID = 'reactions2';
export var TITLE = 'Chem Unit 5 · Day 2 · Practice: signs of change and writing equations';
