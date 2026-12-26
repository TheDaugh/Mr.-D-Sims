/* Lesson board for Chem Unit 5, day 4 (college prep) practice: the sealed-or-open lab, class data and the tablet equation count,
   whiteboard balancing rounds, exit check. Built on chem-u5-kit.js. */
import { F, GRAY, title, note, answer, round, grid, finish } from './chem-u5-kit.js';

var FRAMES = ['0 Lab', '1 Class data', '2 Balancing rounds', '3 Exit check'];
var SHELVES = ['Periodic table', 'Ion cards'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Lab: sealed or open?'));
  E.push(note(x0 + 40, 100, 'Does the mass change when a fizzing tablet reacts?', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 170, 'Trial 1: open cup.   Trial 2: capped bottle.   Then open the cap slowly.', 28));
  E.push(note(x0 + 40, 230, 'The before mass includes everything: the cup or bottle, the cap, the tablet.', 28));
  E.push(note(x0 + 40, 330, 'Predict', 28, { strokeWidth: 2 }));
  E = E.concat(grid(x0 + 40, 380, [300, 220, 220, 220], 60, [['', 'goes down', 'same', 'goes up'], ['Open cup', '', '', ''], ['Sealed bottle', '', '', '']]));
  E.push(note(x0 + 40, 620, 'Goggles. Point the bottle away from faces when you open it.', 28, { strokeWidth: 2 }));

  x0 = F(1); E = E.concat(title(x0, 1, 'Class data'));
  E = E.concat(grid(x0 + 40, 100, [200, 300, 300, 300], 56, [['Group', 'Open cup change', 'Sealed change', 'After opening'], ['1', '', '', ''], ['2', '', '', ''], ['3', '', '', ''], ['4', '', '', ''], ['5', '', '', '']]));
  E.push(note(x0 + 40, 470, '3NaHCO₃ + H₃C₆H₅O₇ → Na₃C₆H₅O₇ + 3H₂O + 3CO₂', 30));
  E.push(note(x0 + 40, 540, 'C left | right', 26)); E = E.concat(answer(x0 + 300, 532, 360, 50, '9 | 9'));
  E.push(note(x0 + 40, 610, 'O left | right', 26)); E = E.concat(answer(x0 + 300, 602, 360, 50, '16 | 16'));
  E.push(note(x0 + 40, 700, 'Is mass conserved?', 28, { strokeWidth: 2 })); E = E.concat(answer(x0 + 340, 690, 900, 56, 'Yes: sealed, the mass did not change. Open, the CO₂ escaped.'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Balancing rounds'));
  E.push(note(x0 + 40, 100, 'Whiteboards. Count, coefficient, check.', 26, { strokeWidth: 2 }));
  E = E.concat(round(x0, 170, 'A  Mg + O₂ → MgO', '2Mg + O₂ → 2MgO'));
  E = E.concat(round(x0, 250, 'B  Ca + N₂ → Ca₃N₂', '3Ca + N₂ → Ca₃N₂'));
  E = E.concat(round(x0, 330, 'C  H₂ + O₂ → H₂O', '2H₂ + O₂ → 2H₂O'));
  E = E.concat(round(x0, 410, 'D  Fe + Cl₂ → FeCl₃', '2Fe + 3Cl₂ → 2FeCl₃'));
  E = E.concat(round(x0, 490, 'E  A student writes 2H₂ + O₂ → H₂O₂. Fix it.', 'Do not change H₂O: 2H₂ + O₂ → 2H₂O'));

  x0 = F(3); E = E.concat(title(x0, 3, 'Exit check'));
  E.push(note(x0 + 40, 110, '1.  Sealed bag, 64.5 g before. After? Why?', 28)); E = E.concat(answer(x0 + 40, 160, 1100, 56, '64.5 g: sealed, so no atoms get in or out.'));
  E.push(note(x0 + 40, 260, '2.  Li + Br₂ → LiBr', 28)); E = E.concat(answer(x0 + 40, 310, 600, 56, '2Li + Br₂ → 2LiBr'));
  E.push(note(x0 + 40, 410, '3.  Al + I₂ → AlI₃', 28)); E = E.concat(answer(x0 + 40, 460, 600, 56, '2Al + 3I₂ → 2AlI₃'));
  E.push(note(x0 + 40, 600, 'Alone. Silent. Slips on paper.', 28, { strokeWidth: 2 }));

  return finish(convert, E);
}

export { build, FRAMES, SHELVES };
export var ID = 'reactions4';
export var TITLE = 'Chem Unit 5 · Day 4 · Practice: sealed or open, balancing';
