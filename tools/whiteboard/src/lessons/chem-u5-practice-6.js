/* Lesson board for Chem Unit 5, day 6 (college prep) practice: the domino loop in pairs, whiteboard rounds (write and balance),
   exit check. Built on chem-u5-kit.js. */
import { F, title, note, answer, round, finish } from './chem-u5-kit.js';

var FRAMES = ['0 Domino loop', '1 Whiteboard rounds', '2 Exit check'];
var SHELVES = ['Periodic table', 'Ion cards'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Practice: write and balance'));
  E.push(note(x0 + 40, 100, 'Domino loop, in pairs', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 160, '1  Pick any card. Write and balance the question at its bottom.', 28));
  E.push(note(x0 + 40, 220, '2  Find the card whose top shows your answer. Lay it next.', 28));
  E.push(note(x0 + 40, 280, '3  Keep going until the last card leads back to the first.', 28));
  E.push(note(x0 + 40, 380, 'Stuck on one? Leave a gap and come back to it.', 26));
  E.push(note(x0 + 40, 480, 'Loop order:', 26)); E = E.concat(answer(x0 + 220, 470, 900, 50, 'B G K D I A L F J C H E, then back to B'));

  x0 = F(1); E = E.concat(title(x0, 1, 'Whiteboard rounds'));
  E.push(note(x0 + 40, 100, 'Formulas first. Then count, coefficient, check.', 26, { strokeWidth: 2 }));
  E = E.concat(round(x0, 170, 'A  sodium + chlorine → sodium chloride', '2Na + Cl₂ → 2NaCl'));
  E = E.concat(round(x0, 250, 'B  aluminum + oxygen → aluminum oxide', '4Al + 3O₂ → 2Al₂O₃'));
  E = E.concat(round(x0, 330, 'C  CH₄ + O₂ → CO₂ + H₂O', 'CH₄ + 2O₂ → CO₂ + 2H₂O'));
  E = E.concat(round(x0, 410, 'D  Na₂SO₄ + CaCl₂ → CaSO₄ + NaCl', 'Na₂SO₄ + CaCl₂ → CaSO₄ + 2NaCl'));
  E = E.concat(round(x0, 490, 'E  phosphorus + oxygen → P₂O₅', '4P + 5O₂ → 2P₂O₅'));
  E = E.concat(round(x0, 570, 'F  2K + O → K₂O balances. What is wrong?', 'O₂, not O: 4K + O₂ → 2K₂O', 640));

  x0 = F(2); E = E.concat(title(x0, 2, 'Exit check'));
  E.push(note(x0 + 40, 110, '1.  Solid potassium + chlorine gas → solid potassium chloride. Write with states, balance.', 26)); E = E.concat(answer(x0 + 40, 160, 800, 56, '2K(s) + Cl₂(g) → 2KCl(s)'));
  E.push(note(x0 + 40, 260, '2.  Na + N₂ → Na₃N', 28)); E = E.concat(answer(x0 + 40, 310, 600, 56, '6Na + N₂ → 2Na₃N'));
  E.push(note(x0 + 40, 410, '3.  Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + NaNO₃', 28)); E = E.concat(answer(x0 + 40, 460, 800, 56, 'Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + 2NaNO₃'));
  E.push(note(x0 + 40, 600, 'Alone. Silent. Slips on paper.', 28, { strokeWidth: 2 }));

  return finish(convert, E);
}

export { build, FRAMES, SHELVES };
export var ID = 'reactions6';
export var TITLE = 'Chem Unit 5 · Day 6 · Practice: write and balance';
