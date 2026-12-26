/* Lesson board for Chem Unit 5, day 3 (college prep): conservation of mass, balancing A (count, coefficient, check).
   Preset only what is slow or exact: the particle boxes, the count grids, the work table. Coefficients go on live in purple.
   Built on chem-u5-kit.js; covers only on the checks and the exit. */
import { F, FW, INK, BLUE, RED, GREEN, GRAY, PURPLE, title, note, words, answer, check, grid, pens, partBox, finish, rect, arrow, ctext } from './chem-u5-kit.js';

var FRAMES = ['0 Question', '1 Count', '2 Coefficient', '3 Check', '4 Exit check'];
var SHELVES = ['Periodic table', 'Ion cards'];
function countGrid(x, y, els) { return grid(x, y, [110, 110, 110], 50, [['', 'left', 'right']].concat(els.map(function (e) { return [e, '', '']; }))); }

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Conservation of mass and balancing'));
  E.push(note(x0 + 40, 100, 'If atoms are never lost, how do I make both sides of an equation match?', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 190, 'A fizzing tablet in a cup of water on a scale.', 28));
  E.push(note(x0 + 40, 240, 'Before: 152.0 g        After the fizzing: 151.4 g', 28));
  E.push(note(x0 + 40, 300, 'Where did the 0.6 g go?', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 350, 'A  it was destroyed      B  it left as a gas      C  it turned into heat', 26));
  E.push(note(x0 + 40, 460, 'Votes:   A ____     B ____     C ____', 26));
  E.push(note(x0 + 40, 560, 'Answer, after Part 1:', 24)); E = E.concat(answer(x0 + 330, 550, 640, 50, 'B: it left as a gas (CO₂). No atom was destroyed.'));
  E.push(note(x0 + 1000, 500, 'Pens', 26, { strokeWidth: 2 })); E = E.concat(pens(x0 + 1000, 550));

  x0 = F(1); E = E.concat(title(x0, 1, '1 Count'));
  E = E.concat(words(x0, ['conservation of mass', 'balanced equation', 'count atoms']));
  E.push(note(x0 + 40, 90, 'I do   H₂ + O₂ → H₂O', 28, { strokeWidth: 2 }));
  E = E.concat(partBox(x0 + 40, 170, 180, 180, ['H2', 'O2'], 'before')); E.push(arrow(x0 + 235, 260, [[0, 0], [50, 0]], { strokeWidth: 2 }));
  E = E.concat(partBox(x0 + 300, 170, 180, 180, ['H2O'], 'after')); E = E.concat(countGrid(x0 + 40, 400, ['H', 'O']));
  E.push(note(x0 + 600, 90, 'We do   Na + Cl₂ → NaCl', 28, { strokeWidth: 2 }));
  E = E.concat(partBox(x0 + 600, 170, 180, 180, ['Na', 'Cl2'], 'before')); E.push(arrow(x0 + 795, 260, [[0, 0], [50, 0]], { strokeWidth: 2 }));
  E = E.concat(partBox(x0 + 860, 170, 180, 180, ['NaCl'], 'after')); E = E.concat(countGrid(x0 + 600, 400, ['Na', 'Cl']));
  E.push(note(x0 + 1100, 400, 'You do', 26, { strokeWidth: 2 })); E.push(note(x0 + 1100, 440, 'CH₄ + 2O₂ → CO₂ + 2H₂O', 22)); E = E.concat(answer(x0 + 1100, 490, 340, 120, 'C 1|1  H 4|4\nO 4|4  balanced'));
  E = E.concat(check(x0, 1, 'In 2NH₃, how many hydrogen atoms are there?', '2 × 3 = 6'));

  x0 = F(2); E = E.concat(title(x0, 2, '2 Coefficient'));
  E = E.concat(words(x0, ['coefficient', 'subscript', 'different substance']));
  E.push(note(x0 + 40, 100, '___ H₂  +  ___ O₂  →  ___ H₂O', 40));
  E.push(rect(x0 + 40, 190, 220, 220, { strokeWidth: 2, backgroundColor: '#fffdf5' })); E.push(ctext(x0 + 150, 160, 'before', 22, { strokeColor: GRAY }));
  E.push(arrow(x0 + 280, 300, [[0, 0], [60, 0]], { strokeWidth: 2 }));
  E.push(rect(x0 + 360, 190, 220, 220, { strokeWidth: 2, backgroundColor: '#fffdf5' })); E.push(ctext(x0 + 470, 160, 'after', 22, { strokeColor: GRAY }));
  E.push(note(x0 + 650, 220, 'We do   Na + Cl₂ → NaCl', 26)); E = E.concat(answer(x0 + 1000, 212, 300, 50, '2Na + Cl₂ → 2NaCl'));
  E.push(note(x0 + 650, 290, 'You do   Mg + O₂ → MgO', 26)); E = E.concat(answer(x0 + 1000, 282, 300, 50, '2Mg + O₂ → 2MgO'));
  E.push(note(x0 + 650, 400, 'H₂O → H₂O₂ ?', 34, { strokeColor: RED }));
  E = E.concat(check(x0, 3, 'A student writes H₂ + O₂ → H₂O₂. What is wrong?', 'A subscript changed: H₂O₂ is hydrogen peroxide. Use 2H₂ + O₂ → 2H₂O.'));

  x0 = F(3); E = E.concat(title(x0, 3, '3 Check'));
  E = E.concat(words(x0, ['recount', 'lowest whole numbers', '1 is not written']));
  E.push(note(x0 + 40, 100, 'I do   N₂ + H₂ → NH₃', 30, { strokeWidth: 2 }));
  E = E.concat(grid(x0 + 40, 160, [220, 380, 160, 160], 60, [['Step', 'Equation', 'N', 'H'], ['Count', '', '', ''], ['Coefficient', '', '', ''], ['Coefficient', '', '', ''], ['Check', '', '', '']]));
  E.push(note(x0 + 40, 500, 'We do   Al + Br₂ → AlBr₃', 28)); E = E.concat(answer(x0 + 420, 492, 330, 50, '2Al + 3Br₂ → 2AlBr₃'));
  E.push(note(x0 + 800, 500, 'You do   H₂ + Cl₂ → HCl', 28)); E = E.concat(answer(x0 + 1150, 492, 300, 50, 'H₂ + Cl₂ → 2HCl'));
  E.push(note(x0 + 40, 580, 'Done?   4H₂ + 2O₂ → 4H₂O', 28, { strokeColor: INK }));
  E = E.concat(check(x0, 5, 'Is 4H₂ + 2O₂ → 4H₂O done?', 'It balances, but divide by 2: 2H₂ + O₂ → 2H₂O.'));

  x0 = F(4); E = E.concat(title(x0, 4, 'Exit check'));
  E.push(note(x0 + 40, 110, '1.  Why can you not balance by changing H₂O to H₂O₂?', 28)); E = E.concat(answer(x0 + 40, 160, 1100, 56, 'It changes a subscript: H₂O₂ is a different substance.'));
  E.push(note(x0 + 40, 270, '2.  Balance Ca + O₂ → CaO in three boxes: count, coefficient, check.', 28)); E = E.concat(answer(x0 + 40, 320, 1100, 56, 'Ca 1|1, O 2|1 → 2CaO → 2Ca:  2Ca + O₂ → 2CaO'));
  E.push(note(x0 + 40, 440, 'Summary: use the words “coefficient” and “conserved.”', 28));
  E.push(note(x0 + 40, 560, 'Alone. Silent.', 28, { strokeWidth: 2 }));

  return finish(convert, E);
}

export { build, FRAMES, SHELVES };
export var ID = 'balance1';
export var TITLE = 'Chem Unit 5 · Day 3 · Conservation of mass and balancing';
