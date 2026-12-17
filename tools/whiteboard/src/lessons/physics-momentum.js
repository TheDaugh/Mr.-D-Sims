/* Lesson board for Physics Unit 5 (Momentum and Energy), day 1: momentum (ME1).
   Hybrid board, same style as physics-systems.js: floors, objects and word lists are preset; the velocity arrows and the numbers
   are drawn live. Each frame has a word list (top right) to tick off; checks and the warm-up have covered answers.
   Frame 0 links the trailer and the live quiz (click the card, then the link icon).
   Pens: blue = objects, axes and motion; orange = velocity arrows; green = new words; black = everything else.
   Numbers match the Day 1 notes (3.0 kg cart, 70 kg cyclist, 1000 kg truck; 1200 kg car and 3000 kg truck; bowling ball and baseball;
   0.15 kg ball; 2.0 kg cart; 2.0 kg cart table; soccer ball and medicine ball). */

import { INK, BLUE, GREEN, GRAY, rect, text, line, arrow, labeled, ellipse } from '../draw.js';

var ORANGE = '#e8590c';
var FW = 1500, FH = 1080, GAP = 480;
var FRAMES = ['0 Question', '1 Picture', '2 List', '3 Multiply', '4 Compare', '5 What changes p', '6 Exit check'];
var SHELVES = ['Free-body diagrams'];

function cover(x, y, w, h) { return labeled(x, y, w, h, '?', 22, { strokeWidth: 2, strokeColor: '#e8590c', backgroundColor: '#ffd8a8' }); }
function answer(x, y, w, h, a) { return [rect(x, y, w, h, { strokeWidth: 1, strokeColor: GRAY }), text(x + 14, y + 12, a, 24, { strokeColor: INK }), cover(x, y, w, h)]; }
function title(x0, y0, i, t) { return [rect(x0, y0, FW, FH, { strokeWidth: 1, strokeColor: '#adb5bd', id: 'lesson-frame-' + i }), text(x0 + 24, y0 + 16, t, 34, { strokeWidth: 2 })]; }
function note(x, y, t, size, o) { return text(x, y, t, size || 28, o || {}); }
function words(x0, list) {
  var x = x0 + FW - 320, y = 20, out = [rect(x, y, 300, 56 + list.length * 40, { strokeWidth: 2, strokeColor: GREEN, backgroundColor: '#ebfbee' }), note(x + 14, y + 10, 'Words', 24, { strokeWidth: 2, strokeColor: GREEN })];
  list.forEach(function (w, i) { out.push(rect(x + 16, y + 56 + i * 40, 22, 22, { strokeWidth: 1, strokeColor: GREEN })); out.push(note(x + 50, y + 50 + i * 40, w, 24, { strokeColor: GREEN })); });
  return out;
}
function check(x0, n, q, a) {
  return [rect(x0 + 40, 700, FW - 80, 190, { strokeWidth: 2, strokeColor: INK, backgroundColor: '#f8f9fa' }), note(x0 + 60, 715, n + '.  ' + q, 26, { strokeWidth: 2 })].concat(answer(x0 + 60, 770, FW - 120, 100, a));
}
function swatch(x, y, col, label) { return [rect(x, y, 60, 30, { strokeColor: col, backgroundColor: col }), note(x + 80, y - 2, label, 28)]; }
function floor(x, y, w) {
  var out = [line(x, y, [[0, 0], [w, 0]], { strokeWidth: 3 })];
  for (var i = 10; i < w; i += 24) out.push(line(x + i, y + 4, [[0, 0], [-14, 18]], { strokeWidth: 1, strokeColor: GRAY }));
  return out;
}
function crate(x, y, w, h, label) { return labeled(x, y, w, h, label, 26, { strokeWidth: 2, strokeColor: BLUE, backgroundColor: '#e7f5ff' }); }
function vel(x, y, len, label) { return [arrow(x, y, [[0, 0], [len, 0]], { strokeColor: ORANGE, strokeWidth: 3 }), note(x + 10, y - 40, label, 24, { strokeColor: ORANGE })]; }
function card(x, y, w, h, t, size, link, fill) { return labeled(x, y, w, h, t, size || 30, { strokeWidth: 3, strokeColor: BLUE, backgroundColor: fill || '#e7f5ff', link: link }); }
/* one line of a table: a label, then covered answers across */
function row(x, y, label, cells) {
  var out = [note(x, y + 8, label, 26)];
  cells.forEach(function (c, i) { out = out.concat(answer(x + 560 + i * 300, y, 270, 52, c)); });
  return out;
}

function build(convert) {
  var E = [], x0, y0 = 0, F = function (k) { return k * (FW + GAP); };

  /* ---- 0 question, warm-up, trailer and quiz ---- */
  x0 = F(0); E = E.concat(title(x0, y0, 0, 'Momentum'));
  E.push(rect(x0 + 40, 100, 1420, 130, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 115, 'Essential question', 26, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 160, 'What makes a moving object hard to stop?', 30));
  E.push(note(x0 + 40, 280, 'Warm-up', 30, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 330, '1  A 2.0 kg cart has a net force of 10 N. Acceleration?', 26)); E = E.concat(answer(x0 + 800, 322, 220, 48, '5.0 m/s²'));
  E.push(note(x0 + 40, 400, '2  A car goes 20 m/s east, then 20 m/s west. Same speed? Same velocity?', 26)); E = E.concat(answer(x0 + 40, 450, 980, 56, 'Same speed. Not the same velocity: the direction changed.'));
  E.push(note(x0 + 40, 540, '3  A wall pushes back on you with 30 N. Which law?', 26)); E = E.concat(answer(x0 + 800, 532, 220, 48, 'The 3rd law'));
  E.push(note(x0 + 40, 640, 'Bowling ball (7.0 kg, 2.0 m/s) or baseball (0.15 kg, 40 m/s): which is harder to stop?', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 690, 'Think, Pair, Share. Tally the votes here:', 26, { strokeColor: GRAY }));
  E = E.concat([rect(x0 + 40, 740, 380, 130, { strokeWidth: 2 }), note(x0 + 60, 750, 'bowling ball', 26), rect(x0 + 460, 740, 380, 130, { strokeWidth: 2 }), note(x0 + 480, 750, 'baseball', 26), rect(x0 + 880, 740, 380, 130, { strokeWidth: 2 }), note(x0 + 900, 750, 'the same', 26)]);
  E.push(card(x0 + 1060, 300, 400, 150, 'Play the trailer', 32, '/physics/momentum-trailer.html'));
  E.push(card(x0 + 1060, 490, 400, 150, 'Live quiz (if time)', 32, '/quiz/host.html', '#fff4e6'));
  E.push(note(x0 + 40, 910, 'Colors', 26, { strokeWidth: 2 }));
  E = E.concat(swatch(x0 + 200, 912, BLUE, 'objects, axes'));
  E = E.concat(swatch(x0 + 560, 912, ORANGE, 'velocity arrows'));
  E = E.concat(swatch(x0 + 960, 912, GREEN, 'new words'));

  /* ---- 1 picture: three objects on floors, arrows drawn live ---- */
  x0 = F(1); E = E.concat(title(x0, y0, 1, 'Part 1: Picture'));
  E = E.concat(words(x0, ['mass', 'velocity', 'longer arrow', 'positive']));
  E.push(note(x0 + 60, 110, 'Draw a box. Draw the velocity arrow. Label m and v. Mark which way is +.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: a cart (3.0 kg) rolls right at 2.0 m/s', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 360, 900)); E.push(crate(x0 + 200, 270, 160, 90, 'cart'));
  E.push(note(x0 + 60, 410, 'We do: a cyclist (70 kg) rides left at 4 m/s', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 580, 900)); E.push(crate(x0 + 500, 490, 160, 90, 'cyclist'));
  E.push(note(x0 + 60, 620, 'You do: a truck (1000 kg) moves left at 5.0 m/s', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 790, 900)); E.push(crate(x0 + 500, 700, 160, 90, 'truck'));
  E = E.concat(check(x0, 1, 'Cart A has a long velocity arrow and cart B a short one, both going right. Which is faster?', 'Cart A. A longer arrow means a bigger speed.').map(function (e) { if (e.y >= 700 && e.y < 900) e.y += 140; return e; }));

  /* ---- 2 list ---- */
  x0 = F(2); E = E.concat(title(x0, y0, 2, 'Part 2: List'));
  E = E.concat(words(x0, ['m', 'v', 'sign', 'left is −']));
  E.push(note(x0 + 60, 110, 'Pull m and v out of the word problem. Right is +.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: A car (1200 kg) drives right at 10 m/s.', 26)); E = E.concat(row(x0 + 60, 240, 'm = ?   v = ?', ['1200 kg', '+10 m/s']));
  E.push(note(x0 + 60, 340, 'We do: A ball (0.15 kg) is thrown left at 40 m/s.', 26)); E = E.concat(row(x0 + 60, 390, 'm = ?   v = ?', ['0.15 kg', '−40 m/s']));
  E.push(note(x0 + 60, 490, 'You do: A cart (2.0 kg) rolls left at 3.5 m/s.', 26)); E = E.concat(row(x0 + 60, 540, 'm = ?   v = ?', ['2.0 kg', '−3.5 m/s']));
  E = E.concat(check(x0, 2, 'Does the mass ever get a minus sign? Why not?', 'No. Mass is an amount of stuff. The direction goes in the sign of v.'));

  /* ---- 3 multiply ---- */
  x0 = F(3); E = E.concat(title(x0, y0, 3, 'Part 3: Multiply'));
  E = E.concat(words(x0, ['momentum', 'p = m v', 'kg·m/s', 'keep the sign']));
  E.push(note(x0 + 60, 110, 'p = m v. Use your list from Part 2. Keep the sign and write the units.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: the car', 26)); E = E.concat(row(x0 + 60, 240, 'p = (1200)(10)', ['12 000 kg·m/s']));
  E.push(note(x0 + 60, 340, 'We do: the ball', 26)); E = E.concat(row(x0 + 60, 390, 'p = (0.15)(−40)', ['−6.0 kg·m/s']));
  E.push(note(x0 + 60, 490, 'You do: the cart', 26)); E = E.concat(row(x0 + 60, 540, 'p = (2.0)(−3.5)', ['−7.0 kg·m/s']));
  E = E.concat(check(x0, 3, 'A cart has v = −3.0 m/s. Is its momentum positive or negative? Why?', 'Negative. The mass is positive, so the sign comes from v.'));

  /* ---- 4 compare ---- */
  x0 = F(4); E = E.concat(title(x0, y0, 4, 'Part 4: Compare'));
  E = E.concat(words(x0, ['size of p', 'ignore the sign', 'harder to stop']));
  E.push(note(x0 + 60, 110, 'Find p for each, then compare the sizes.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 170, 'I do: car 1200 kg at 10 m/s, truck 3000 kg at 3.0 m/s', 26)); E = E.concat(row(x0 + 60, 220, 'car  /  truck', ['12 000', '9000']));
  E.push(note(x0 + 60, 310, 'We do: bowling ball and baseball (the START question)', 26, { strokeWidth: 2 }));
  E = E.concat(floor(x0 + 60, 520, 1000)); E.push(ellipse(x0 + 130, 440, 80, 80, { strokeWidth: 2, strokeColor: BLUE, backgroundColor: '#e7f5ff' })); E.push(note(x0 + 130, 410, '7.0 kg', 24, { strokeColor: BLUE })); E = E.concat(vel(x0 + 220, 480, 50, '2.0 m/s'));
  E.push(ellipse(x0 + 500, 492, 28, 28, { strokeWidth: 2, strokeColor: GREEN, backgroundColor: '#ebfbee' })); E.push(note(x0 + 480, 440, '0.15 kg', 24, { strokeColor: GREEN })); E = E.concat(vel(x0 + 540, 506, 400, '40 m/s'));
  E = E.concat(answer(x0 + 130, 560, 300, 52, '(7.0)(2.0) = 14')); E = E.concat(answer(x0 + 520, 560, 300, 52, '(0.15)(40) = 6.0'));
  E.push(note(x0 + 60, 640, 'You do: A: 3.0 kg, 2.0 m/s right.  B: 1.0 kg, 5.0 m/s left.  Right is +.', 26)); E = E.concat(row(x0 + 60, 690, 'p of A  /  p of B', ['+6.0', '−5.0']));
  E = E.concat(check(x0, 4, 'Which is harder to stop, A or B? What about the minus sign?', 'A: size 6.0 beats size 5.0. The sign only shows the direction.').map(function (e) { if (e.y >= 700) e.y += 140; return e; }));

  /* ---- 5 what changes p ---- */
  x0 = F(5); E = E.concat(title(x0, y0, 5, 'Part 5: What changes p?'));
  E = E.concat(words(x0, ['double the mass', 'double the speed', 'turn around']));
  E.push(note(x0 + 60, 110, 'Start: a 2.0 kg cart at 3.0 m/s to the right, p = 6.0. Change one thing at a time.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 200, 'double the mass (4.0 kg)', 26)); E = E.concat(answer(x0 + 620, 192, 300, 52, '12 kg·m/s'));
  E.push(note(x0 + 60, 290, 'double the speed (6.0 m/s)', 26)); E = E.concat(answer(x0 + 620, 282, 300, 52, '12 kg·m/s'));
  E.push(note(x0 + 60, 380, 'double both', 26)); E = E.concat(answer(x0 + 620, 372, 300, 52, '24 kg·m/s'));
  E.push(note(x0 + 60, 470, 'same cart, turn around (left)', 26)); E = E.concat(answer(x0 + 620, 462, 300, 52, '−6.0 kg·m/s'));
  E.push(note(x0 + 60, 570, 'Did you know? 2.0 kg sugar at 1.5 m/s has the same p as a 0.15 kg baseball at 20 m/s.', 24, { strokeColor: GRAY }));
  E = E.concat(check(x0, 5, 'Doubling the mass or doubling the speed does the same thing to p. What is it?', 'It doubles p. In p = m v, mass and speed count the same.'));

  /* ---- 6 exit check and summary ---- */
  x0 = F(6); E = E.concat(title(x0, y0, 6, 'Exit check'));
  E.push(note(x0 + 40, 110, 'Soccer ball 0.50 kg moves right at 12 m/s. Medicine ball 4.0 kg moves left at 2.0 m/s. Right is +.', 26));
  E.push(note(x0 + 40, 170, 'a.  List m and v for each.', 28)); E = E.concat(answer(x0 + 40, 220, 1300, 56, 'Soccer: 0.50 kg, +12 m/s.   Medicine: 4.0 kg, −2.0 m/s.'));
  E.push(note(x0 + 40, 320, 'b.  Multiply.', 28)); E = E.concat(answer(x0 + 40, 370, 1300, 56, 'Soccer: +6.0 kg·m/s.   Medicine: −8.0 kg·m/s.'));
  E.push(note(x0 + 40, 470, 'c.  Compare. Which is harder to stop?', 28)); E = E.concat(answer(x0 + 40, 520, 1300, 56, 'The medicine ball: size 8.0 beats 6.0.'));
  E.push(rect(x0 + 40, 640, 1420, 200, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 655, 'Summary', 28, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 705, 'What makes a moving object hard to stop? Two or three sentences. Use the words “mass” and “velocity.”', 26));
  E.push(card(x0 + 40, 880, 420, 110, 'Live quiz (if time)', 30, '/quiz/host.html', '#fff4e6'));

  var els = convert(E, { regenerateIds: false });
  els.forEach(function (e) { if (e.type === 'text') e.width = Math.ceil(e.width * 1.3); });
  return els;
}

export { build, FRAMES, SHELVES };
export var ID = 'momentum';
export var TITLE = 'Physics Unit 5 · Day 1 · Momentum';
