/* Lesson board for Physics Unit 5, day 5: recoil and explosions (ME5).
   Same style as physics-momentum.js. Frame 0 links the trailer and the live quiz. Notation: Σp_i, Σp_f, v_f.
   Numbers match the Day 5 notes (skaters 50/100 kg, 40/80 kg, carts 1.0/3.0 kg; boat cannon 500 kg; astronaut 80 kg; exit 60/40 kg). */

import { BLUE, GRAY, rect, note, title, words, check, answer, row, floor, crate, card, finish, F } from '../momentum-kit.js';
import { GREEN } from '../momentum-kit.js';

var FRAMES = ['0 Question', '1 Draw', '2 Set up', '3 Solve', '4 Recoil', '5 Unstoppable vs immovable', '6 Exit check'];
var SHELVES = ['Free-body diagrams'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Recoil and Explosions'));
  E.push(rect(x0 + 40, 100, 1420, 130, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 115, 'Essential question', 26, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 160, 'When two objects push against each other, why does the lighter one move faster?', 30));
  E.push(note(x0 + 40, 280, 'The opening review is running on the quiz host.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 360, 'START: you stand on frozen ice holding a cannon (200 kg together). It fires a 5.0 kg ball at 40 m/s. What happens to you?', 26));
  E.push(note(x0 + 40, 410, 'Think, Pair, Share. Tally the votes here:', 26, { strokeColor: GRAY }));
  ['you do not move', 'you slide back slowly', 'you slide back fast', 'you slide forward'].forEach(function (t, i) { E.push(rect(x0 + 40 + i * 320, 460, 290, 130, { strokeWidth: 2 })); E.push(note(x0 + 60 + i * 320, 470, t, 24)); });
  E.push(card(x0 + 40, 680, 400, 150, 'Play the trailer', 32, '/physics/recoil-trailer.html'));
  E.push(card(x0 + 500, 680, 400, 150, 'Live quiz', 32, '/quiz/host.html', '#fff4e6'));

  x0 = F(1); E = E.concat(title(x0, 1, 'Part 1: Draw'));
  E = E.concat(words(x0, ['at rest', 'opposite directions', 'lighter, longer']));
  E.push(note(x0 + 60, 110, 'Draw the initial picture (both at rest, no arrows), then the final picture with the arrows.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: skaters, 50 kg and 100 kg, push against each other', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 360, 900)); E.push(crate(x0 + 200, 270, 160, 90, '50 kg')); E.push(crate(x0 + 360, 270, 160, 90, '100 kg', GREEN));
  E.push(note(x0 + 60, 410, 'We do: skaters, 40 kg and 80 kg', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 580, 900)); E.push(crate(x0 + 200, 490, 160, 90, '40 kg')); E.push(crate(x0 + 360, 490, 160, 90, '80 kg', GREEN));
  E.push(note(x0 + 60, 620, 'You do: carts, 1.0 kg and 3.0 kg, spring between them', 26, { strokeWidth: 2 })); E = E.concat(floor(x0 + 60, 790, 900)); E.push(crate(x0 + 200, 700, 160, 90, '1.0 kg')); E.push(crate(x0 + 360, 700, 160, 90, '3.0 kg', GREEN));
  E = E.concat(check(x0, 1, 'Which object gets the longer arrow, and why?', 'The lighter one. The same push gives it more speed.'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Part 2: Set up'));
  E = E.concat(words(x0, ['Σp_i = 0', 'Σp_f = 0', 'p_Bf = −p_Af']));
  E.push(note(x0 + 60, 110, 'Both start at rest, so Σp_i = 0. Then Σp_f = 0, so the two final momenta are equal and opposite.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: the 50 kg skater leaves at −4.0 m/s', 26)); E = E.concat(row(x0 + 60, 240, 'p_Af  /  p_Bf', ['−200', '+200']));
  E.push(note(x0 + 60, 340, 'We do: the 40 kg skater leaves at −3.0 m/s', 26)); E = E.concat(row(x0 + 60, 390, 'p_Af  /  p_Bf', ['−120', '+120']));
  E.push(note(x0 + 60, 490, 'You do: the 3.0 kg cart leaves at +0.50 m/s', 26)); E = E.concat(row(x0 + 60, 540, 'p_Af  /  p_Bf', ['+1.5', '−1.5']));
  E = E.concat(check(x0, 2, 'The two momenta add to what? Why?', 'Zero. They started at zero and nothing outside pushed.'));

  x0 = F(3); E = E.concat(title(x0, 3, 'Part 3: Solve'));
  E = E.concat(words(x0, ['v_f = p_f ÷ m', 'same p, smaller m', 'bigger v']));
  E.push(note(x0 + 60, 110, 'Divide the other object’s momentum by its mass. Keep the sign.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: the 100 kg skater', 26)); E = E.concat(row(x0 + 60, 240, 'v_f = +200 ÷ 100', ['+2.0 m/s']));
  E.push(note(x0 + 60, 340, 'We do: the 80 kg skater', 26)); E = E.concat(row(x0 + 60, 390, 'v_f = +120 ÷ 80', ['+1.5 m/s']));
  E.push(note(x0 + 60, 490, 'You do: the 1.0 kg cart', 26)); E = E.concat(row(x0 + 60, 540, 'v_f = −1.5 ÷ 1.0', ['−1.5 m/s']));
  E = E.concat(check(x0, 3, 'Finish: when two objects push against each other, the lighter one moves ___ because ___.', 'faster; the momenta are the same size, so a smaller mass means a bigger velocity.'));

  x0 = F(4); E = E.concat(title(x0, 4, 'Part 4: Recoil'));
  E = E.concat(words(x0, ['recoil', 'launcher', 'big mass, slow']));
  E.push(note(x0 + 60, 110, 'A launcher and what it shoots follow the same three steps.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'I do: a 500 kg boat with a cannon fires a 10 kg ball at +30 m/s', 26)); E = E.concat(row(x0 + 60, 240, 'p_ball  /  p_boat  /  v_boat', ['+300', '−300', '−0.60 m/s']));
  E.push(note(x0 + 60, 340, 'We do: the START. You and the cannon (200 kg) fire a 5.0 kg ball at +40 m/s', 26)); E = E.concat(row(x0 + 60, 390, 'p_ball  /  p_you  /  v_you', ['+200', '−200', '−1.0 m/s']));
  E.push(note(x0 + 60, 490, 'You do: an 80 kg astronaut throws a 2.0 kg tool at +10 m/s', 26)); E = E.concat(row(x0 + 60, 540, 'p_tool  /  p_astronaut  /  v_astronaut', ['+20', '−20', '−0.25 m/s']));
  E = E.concat(check(x0, 4, 'Why does a cannon barely move but the ball flies?', 'Same size momentum. The cannon has a much bigger mass, so a much smaller velocity.'));

  x0 = F(5); E = E.concat(title(x0, 5, 'Part 5: Unstoppable vs. immovable'));
  E = E.concat(words(x0, ['unstoppable force', 'no immovable object']));
  E.push(note(x0 + 60, 110, 'You push off a wall and glide away at 4.0 m/s. p = 240. What does the wall do?', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 60, 190, 'Mass of the wall  →  its speed (p = 240)', 26, { strokeWidth: 2 }));
  E = E.concat(row(x0 + 60, 250, '60 kg', ['4.0 m/s']));
  E = E.concat(row(x0 + 60, 320, '120 kg', ['2.0 m/s']));
  E = E.concat(row(x0 + 60, 390, '240 kg', ['1.0 m/s']));
  E = E.concat(row(x0 + 60, 460, '2400 kg', ['0.10 m/s']));
  E = E.concat(row(x0 + 60, 530, 'The Earth', ['about 4 × 10⁻²³ m/s']));
  E = E.concat(check(x0, 5, 'What happens when an unstoppable ball meets an immovable wall?', 'It cannot happen. The wall moves a tiny bit, and the Earth moves a tiny bit when you jump.'));

  x0 = F(6); E = E.concat(title(x0, 6, 'Exit check'));
  E.push(note(x0 + 40, 110, 'A 60 kg skater and a 40 kg skater stand at rest and push against each other. The 60 kg skater leaves at +2.0 m/s. Right is +.', 26));
  E.push(note(x0 + 40, 170, 'a.  p_Af and p_Bf', 28)); E = E.concat(answer(x0 + 40, 220, 1300, 56, 'p_Af = (60)(+2.0) = +120.   p_Bf = −120 kg·m/s'));
  E.push(note(x0 + 40, 320, 'b.  v_f of the 40 kg skater', 28)); E = E.concat(answer(x0 + 40, 370, 1300, 56, 'v_f = −120 ÷ 40 = −3.0 m/s, to the left'));
  E.push(rect(x0 + 40, 520, 1420, 200, { strokeWidth: 2, backgroundColor: '#e7f5ff' }));
  E.push(note(x0 + 60, 535, 'Summary', 28, { strokeWidth: 2, strokeColor: BLUE }));
  E.push(note(x0 + 60, 585, 'Why does the lighter object move faster? Two or three sentences. Use the words “momentum” and “mass.”', 26));
  E.push(card(x0 + 40, 780, 420, 110, 'Live quiz (if time)', 30, '/quiz/host.html', '#fff4e6'));

  return finish(E, convert);
}

export { build, FRAMES, SHELVES };
export var ID = 'momentum5';
export var TITLE = 'Physics Unit 5 · Day 5 · Recoil and Explosions';
