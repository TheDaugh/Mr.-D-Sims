/* Lesson board for Chem Unit 5, day 5 (college prep): balancing B. Groups as one unit, odd? double it, lone element last.
   Preset: the equations and empty count grids; loops, coefficients and counts go on live. Built on chem-u5-kit.js. */
import { F, INK, BLUE, GRAY, title, note, words, answer, check, grid, pens, finish } from './chem-u5-kit.js';

var FRAMES = ['0 Question', '1 Groups', '2 Odd? Double it', '3 Lone element last', '4 Exit check'];
var SHELVES = ['Periodic table', 'Ion cards'];
function countGrid(x, y, els) { return grid(x, y, [120, 110, 110], 48, [['', 'left', 'right']].concat(els.map(function (e) { return [e, '', '']; }))); }

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Balancing harder equations'));
  E.push(note(x0 + 40, 100, 'How do I balance an equation when it gets harder?', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 190, 'A gas grill burns propane:   C₃H₈ + O₂ → CO₂ + H₂O', 30));
  E.push(note(x0 + 40, 260, 'How many O₂ does one propane molecule need?    1     2     5     10', 28));
  E.push(note(x0 + 40, 360, 'Votes:   1 ____    2 ____    5 ____    10 ____', 26));
  E.push(note(x0 + 40, 460, 'Answer, after Part 3:', 24)); E = E.concat(answer(x0 + 330, 450, 620, 50, '5: the products hold 10 O atoms'));
  E.push(note(x0 + 1000, 500, 'Pens', 26, { strokeWidth: 2 })); E = E.concat(pens(x0 + 1000, 550));

  x0 = F(1); E = E.concat(title(x0, 1, '1 Groups'));
  E = E.concat(words(x0, ['polyatomic ion', 'parentheses', 'one unit']));
  E.push(note(x0 + 40, 100, 'I do   CaCl₂ + AgNO₃ → AgCl + Ca(NO₃)₂', 32));
  E = E.concat(countGrid(x0 + 40, 170, ['Ca', 'Cl', 'Ag', 'NO₃']));
  E.push(note(x0 + 480, 190, 'We do   Na₂SO₄ + BaCl₂ → BaSO₄ + NaCl', 26)); E = E.concat(answer(x0 + 480, 240, 600, 50, 'Na₂SO₄ + BaCl₂ → BaSO₄ + 2NaCl'));
  E.push(note(x0 + 480, 330, 'You do   Pb(NO₃)₂ + KI → PbI₂ + KNO₃', 26)); E = E.concat(answer(x0 + 480, 380, 600, 50, 'Pb(NO₃)₂ + 2KI → PbI₂ + 2KNO₃'));
  E.push(note(x0 + 480, 480, 'I do answer:', 24, { strokeColor: GRAY })); E = E.concat(answer(x0 + 680, 470, 600, 50, 'CaCl₂ + 2AgNO₃ → 2AgCl + Ca(NO₃)₂'));
  E = E.concat(check(x0, 1, 'How many NO₃ groups are in 3Ca(NO₃)₂?', '3 × 2 = 6'));

  x0 = F(2); E = E.concat(title(x0, 2, '2 Odd? Double it'));
  E = E.concat(words(x0, ['pairs', 'double it', 'whole numbers']));
  E.push(note(x0 + 40, 100, 'I do   Al + O₂ → Al₂O₃', 34));
  E.push(note(x0 + 40, 180, 'even?', 26, { strokeColor: BLUE })); E.push(note(x0 + 300, 180, 'odd?', 26, { strokeColor: BLUE }));
  E = E.concat(countGrid(x0 + 40, 240, ['Al', 'O']));
  E.push(note(x0 + 600, 260, 'We do   P + O₂ → P₂O₅', 26)); E = E.concat(answer(x0 + 600, 310, 420, 50, '4P + 5O₂ → 2P₂O₅'));
  E.push(note(x0 + 600, 400, 'You do   Fe + O₂ → Fe₂O₃', 26)); E = E.concat(answer(x0 + 600, 450, 420, 50, '4Fe + 3O₂ → 2Fe₂O₃'));
  E = E.concat(check(x0, 4, 'Balance:  N₂ + O₂ → N₂O₅', '2N₂ + 5O₂ → 2N₂O₅'));

  x0 = F(3); E = E.concat(title(x0, 3, '3 Lone element last'));
  E = E.concat(words(x0, ['combustion', 'lone element', 'order: C, H, O']));
  E.push(note(x0 + 40, 100, 'I do   CH₄ + O₂ → CO₂ + H₂O', 30));
  E = E.concat(grid(x0 + 40, 160, [140, 520], 56, [['Step', 'What I write'], ['C', ''], ['H', ''], ['O', ''], ['Check', '']]));
  E.push(note(x0 + 760, 300, 'We do   C₃H₈ + O₂ → CO₂ + H₂O', 26)); E = E.concat(answer(x0 + 760, 350, 600, 50, 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O'));
  E.push(note(x0 + 760, 440, 'You do   C₂H₄ + O₂ → CO₂ + H₂O', 26)); E = E.concat(answer(x0 + 760, 490, 600, 50, 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O'));
  E = E.concat(check(x0, 5, 'In C₃H₈ + 5O₂ → 3CO₂ + 4H₂O, how many O atoms are on the right?', '3 × 2 + 4 × 1 = 10'));

  x0 = F(4); E = E.concat(title(x0, 4, 'Exit check'));
  E.push(note(x0 + 40, 110, '1.  How many oxygen atoms are in 2Ca(NO₃)₂?', 28)); E = E.concat(answer(x0 + 40, 160, 600, 56, '2 × 2 × 3 = 12'));
  E.push(note(x0 + 40, 260, '2.  Balance  N₂ + O₂ → N₂O₃', 28)); E = E.concat(answer(x0 + 40, 310, 600, 56, '2N₂ + 3O₂ → 2N₂O₃'));
  E.push(note(x0 + 40, 410, '3.  Balance  AgNO₃ + MgCl₂ → AgCl + Mg(NO₃)₂', 28)); E = E.concat(answer(x0 + 40, 460, 900, 56, '2AgNO₃ + MgCl₂ → 2AgCl + Mg(NO₃)₂'));
  E.push(note(x0 + 40, 570, 'Summary: use the words “group” and “double.”', 28));
  E.push(note(x0 + 40, 650, 'Alone. Silent.', 28, { strokeWidth: 2 }));

  return finish(convert, E);
}

export { build, FRAMES, SHELVES };
export var ID = 'balance2';
export var TITLE = 'Chem Unit 5 · Day 5 · Balancing harder equations';
