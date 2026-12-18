/* Lesson board for Physics Unit 5, day 3: conservation of momentum (ME3).
   Same style as physics-momentum.js: words and checks are preset with covered answers; arrows and numbers are drawn live.
   Frame 0 links the trailer and the live quiz (click the card, then the link icon). Notation: Σp_i, Σp_f, v_f.
   Numbers match the Day 3 notes (4.0 kg and 2.0 kg; 1.0 kg and 3.0 kg; 3.0 kg and 1.0 kg; START 2.0 kg and 2.0 kg; exit 2.0 kg and 3.0 kg). */

import { BLUE, GREEN, GRAY, rect, text, labeled, ORANGE, F, title, note, words, check, answer, row, floor, crate, vel, card, finish } from '../momentum-kit.js';

var FRAMES = ['0 Question', '1 Draw', '2 Add', '3 Solve', '4 Elastic', '5 Why it works', '6 Exit check'];
var SHELVES = ['Free-body diagrams'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Conservation of Momentum'));
  E.push(rect(x0 + 40, 100, 1420, 130, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 115, 'Essential question', 26, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 160, 'What stays the same when two objects collide?', 30));
  E.push(note(x0 + 40, 280, 'The opening review is running on the quiz host.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 360, 'START: a 2.0 kg cart at 3.0 m/s hits a 2.0 kg cart at rest. They stick. How fast do they go?', 26));
  E.push(note(x0 + 40, 410, 'Think, Pair, Share. Tally the votes here:', 26, { strokeColor: GRAY }));
  ['6.0 m/s', '3.0 m/s', '1.5 m/s', '0 m/s'].forEach(function (t, i) { E.push(rect(x0 + 40 + i * 320, 460, 290, 130, { strokeWidth: 2 })); E.push(note(x0 + 60 + i * 320, 470, t, 26)); });
  E.push(card(x0 + 40, 680, 400, 150, 'Play the trailer', 32, '/physics/conservation-trailer.html'));
  E.push(card(x0 + 500, 680, 400, 150, 'Live quiz', 32, '/quiz/host.html', '#fff4e6'));

  x0 = F(1); E = E.concat(title(x0, 1, 'Part 1: Draw'));
  E = E.concat(words(x0, ['system', 'initial', 'velocity arrow', 'right is +']));
  E.push(note(x0 + 60, 110, 'Draw both carts just before they touch. Box, mass inside, arrow on any cart that moves, [+] marked.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: a 4.0 kg cart at +3.0 m/s hits a 2.0 kg cart at rest', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 360, 900)); E.push(crate(x0 + 200, 270, 160, 90, '4.0 kg')); E.push(crate(x0 + 520, 270, 160, 90, '2.0 kg', GREEN));
  E.push(note(x0 + 60, 410, 'We do: a 1.0 kg cart at +4.0 m/s meets a 3.0 kg cart at −1.0 m/s', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 580, 900)); E.push(crate(x0 + 200, 490, 160, 90, '1.0 kg')); E.push(crate(x0 + 520, 490, 160, 90, '3.0 kg', GREEN));
  E.push(note(x0 + 60, 620, 'You do: a 3.0 kg cart at +2.0 m/s meets a 1.0 kg cart at −6.0 m/s', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 790, 900)); E.push(crate(x0 + 200, 700, 160, 90, '3.0 kg')); E.push(crate(x0 + 520, 700, 160, 90, '1.0 kg', GREEN));
  E = E.concat(check(x0, 1, 'Why does the cart at rest get no arrow?', 'Its velocity is zero, so there is nothing to draw.'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Part 2: Add'));
  E = E.concat(words(x0, ['Σp_i', 'total momentum', 'keep the sign']));
  E.push(note(x0 + 60, 110, 'Σp_i = p_Ai + p_Bi. Find each p = m v, then add. Keep the signs.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: 4.0 kg at +3.0, 2.0 kg at rest', 26)); E = E.concat(row(x0 + 60, 240, 'p_Ai  /  p_Bi  /  Σp_i', ['+12', '0', '+12']).concat([]));
  E.push(note(x0 + 60, 340, 'We do: 1.0 kg at +4.0, 3.0 kg at −1.0', 26)); E = E.concat(row(x0 + 60, 390, 'p_Ai  /  p_Bi  /  Σp_i', ['+4.0', '−3.0', '+1.0']));
  E.push(note(x0 + 60, 490, 'You do: 3.0 kg at +2.0, 1.0 kg at −6.0', 26)); E = E.concat(row(x0 + 60, 540, 'p_Ai  /  p_Bi  /  Σp_i', ['+6.0', '−6.0', '0']));
  E = E.concat(check(x0, 2, 'The total is 0 and the carts stick. What do they do after?', 'They stop. Total momentum stays 0.'));

  x0 = F(3); E = E.concat(title(x0, 3, 'Part 3: Solve (stick together)'));
  E = E.concat(words(x0, ['Σp_f = Σp_i', 'conserved', 'perfectly inelastic', 'v_f']));
  E.push(note(x0 + 60, 110, 'Carts that stick act as one object: (m_A + m_B) v_f = Σp_i.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: 4.0 kg + 2.0 kg, Σp_i = +12', 26)); E = E.concat(row(x0 + 60, 240, '(6.0) v_f = 12', ['v_f = +2.0 m/s']));
  E.push(note(x0 + 60, 340, 'We do: 1.0 kg + 3.0 kg, Σp_i = +1.0', 26)); E = E.concat(row(x0 + 60, 390, '(4.0) v_f = 1.0', ['v_f = +0.25 m/s']));
  E.push(note(x0 + 60, 490, 'You do: 3.0 kg + 1.0 kg, Σp_i = 0', 26)); E = E.concat(row(x0 + 60, 540, '(4.0) v_f = 0', ['v_f = 0']));
  E.push(note(x0 + 60, 640, 'START again: Σp_i = (2.0)(3.0) = 6.0, (4.0) v_f = 6.0', 26, { strokeWidth: 2 })); E = E.concat(answer(x0 + 960, 632, 400, 52, 'v_f = +1.5 m/s'));
  E = E.concat(check(x0, 3, 'Most of the class guessed 3.0 m/s. Why does that fail?', 'The momentum is shared by twice the mass, so the speed is half.'));

  x0 = F(4); E = E.concat(title(x0, 4, 'Part 4: Solve (elastic, bounce apart)'));
  E = E.concat(words(x0, ['elastic', 'one v_f given', 'bounced back']));
  E.push(note(x0 + 60, 110, 'Σp_f = Σp_i with two terms on the right. One final velocity is given; solve for the other.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: 3.0 kg at +4.0 hits 1.0 kg at rest. The 3.0 kg keeps +2.0 m/s.', 26)); E = E.concat(row(x0 + 60, 240, '(3.0)(4.0) = (3.0)(2.0) + (1.0) v', ['v = +6.0 m/s']));
  E.push(note(x0 + 60, 340, 'We do: 2.0 kg at +3.0 hits 4.0 kg at rest. The 2.0 kg bounces back at −1.0 m/s.', 26)); E = E.concat(row(x0 + 60, 390, '(2.0)(3.0) = (2.0)(−1.0) + (4.0) v', ['v = +2.0 m/s']));
  E.push(note(x0 + 60, 490, 'You do: 1.0 kg at +6.0 hits 2.0 kg at rest. The 1.0 kg bounces back at −2.0 m/s.', 26)); E = E.concat(row(x0 + 60, 540, '(1.0)(6.0) = (1.0)(−2.0) + (2.0) v', ['v = +4.0 m/s']));
  E = E.concat(check(x0, 4, 'In every case, which cart leaves with the bigger velocity, the one that hit or the one that was hit?', 'The one that was hit.'));

  x0 = F(5); E = E.concat(title(x0, 5, 'Part 5: Why it works'));
  E = E.concat(words(x0, ['3rd law', 'equal and opposite', 'same time']));
  E.push(note(x0 + 60, 110, 'During the hit the two forces are equal and opposite, for the same time.', 26, { strokeColor: GRAY }));
  E.push(crate(x0 + 200, 250, 180, 100, 'A')); E.push(crate(x0 + 500, 250, 180, 100, 'B', GREEN));
  E = E.concat(floor(x0 + 100, 350, 700));
  E.push(note(x0 + 60, 430, 'START: the change in p for each cart', 26, { strokeWidth: 2 }));
  E = E.concat(row(x0 + 60, 480, 'A: before 6.0, after 3.0. Change?', ['−3.0']));
  E = E.concat(row(x0 + 60, 550, 'B: before 0, after 3.0. Change?', ['+3.0']));
  E = E.concat(row(x0 + 60, 620, 'The changes add up to', ['0']));
  E = E.concat(check(x0, 5, 'Why can the total p not change in a collision?', 'The forces are equal and opposite for the same time, so one cart loses what the other gains.'));

  x0 = F(6); E = E.concat(title(x0, 6, 'Exit check'));
  E.push(note(x0 + 40, 110, 'A 2.0 kg cart at +5.0 m/s meets a 3.0 kg cart at −1.0 m/s. They stick. Right is +.', 26));
  E.push(note(x0 + 40, 170, 'a.  Σp_i', 28)); E = E.concat(answer(x0 + 40, 220, 1300, 56, '(2.0)(5.0) + (3.0)(−1.0) = +7.0 kg·m/s'));
  E.push(note(x0 + 40, 320, 'b.  v_f', 28)); E = E.concat(answer(x0 + 40, 370, 1300, 56, '(5.0) v_f = 7.0, v_f = +1.4 m/s, to the right'));
  E.push(rect(x0 + 40, 520, 1420, 200, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 535, 'Summary', 28, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 585, 'What stays the same when two objects collide? Two or three sentences. Use the words “system” and “conserved.”', 26));
  E.push(card(x0 + 40, 780, 420, 110, 'Live quiz (if time)', 30, '/quiz/host.html', '#fff4e6'));

  return finish(E, convert);
}

export { build, FRAMES, SHELVES };
export var ID = 'momentum3';
export var TITLE = 'Physics Unit 5 · Day 3 · Conservation of Momentum';
