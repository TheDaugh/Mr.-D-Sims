/* Lesson board for Physics Unit 5, day 6: practice on recoil and explosions (after the Day 5 notes).
   Online first (the live-quiz review, then the Proving Ground with ?day=6), then paper. Real thing: the USS Iowa broadside myth.
   Four frames: open, the broadside, whiteboard rounds, exit check. Numbers match the Day 6 practice sheet and slips. */

import { BLUE, GREEN, GRAY, rect, F, title, note, words, check, answer, row, floor, crate, vel, card, finish } from '../momentum-kit.js';

var FRAMES = ['0 Open', '1 The broadside', '2 Whiteboard rounds', '3 Exit check'];
var SHELVES = ['Free-body diagrams'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Practice: Kickback'));
  E.push(note(x0 + 40, 100, 'The opening review is running on the quiz host.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 160, 'Then: stop against a target on ice and fire the spring ram. Who flies, and how fast?', 26));
  E.push(card(x0 + 40, 240, 420, 150, 'Live quiz', 32, '/quiz/host.html', '#fff4e6'));
  E.push(card(x0 + 520, 240, 520, 150, 'Proving Ground, Day 6', 32, '/physics/sandbox/proving-ground.html?day=6'));
  E.push(rect(x0 + 40, 450, 1420, 300, { strokeWidth: 2, backgroundColor: '#f8f9fa' }));
  E.push(note(x0 + 60, 465, 'From rest:   Σp_i = 0 = Σp_f', 30));
  E.push(note(x0 + 60, 535, 'm_A v_Af = −m_B v_Bf      equal and opposite', 30));
  E.push(note(x0 + 60, 605, 'Ask out loud: why does the cart fly back and the truck barely move?', 26, { strokeColor: GRAY }));
  E = E.concat(words(x0, ['recoil', 'explosion']));

  x0 = F(1); E = E.concat(title(x0, 1, 'Does a battleship slide sideways when it fires?'));
  E.push(note(x0 + 40, 100, 'USS Iowa, 1984: all nine 16-inch guns at once. Shell about 1220 kg at about 760 m/s. Ship about 58 000 000 kg.', 26));
  E = E.concat(row(x0 + 60, 200, 'p of one shell', ['9.3 × 10⁵ kg·m/s']));
  E = E.concat(row(x0 + 60, 270, 'p of nine shells', ['8.3 × 10⁶ kg·m/s']));
  E = E.concat(row(x0 + 60, 340, 'Ship recoil v', ['−0.14 m/s']));
  E = E.concat(row(x0 + 60, 410, 'Time to slide 10 m at that speed', ['about 70 s']));
  E = E.concat(check(x0, 13, 'The myth says the ship slid about 10 m. Was it right?', 'No. Water stops it long before 70 s, so it slides far less than 10 m. A huge mass gets a tiny recoil.'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Whiteboard rounds'));
  E.push(note(x0 + 40, 100, 'One answers on a whiteboard. The class says right or wrong, and why.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 40, 170, 'a.  A skateboarder at rest throws a bag forward. What is the total momentum after?', 28));
  E = E.concat(answer(x0 + 40, 220, 1400, 56, 'Zero, the same as before: the skateboarder rolls back.'));
  E.push(note(x0 + 40, 320, 'b.  Big cannon or small cannon, same ball and speed: which recoils faster?', 28));
  E = E.concat(answer(x0 + 40, 370, 1400, 56, 'The small one: same size momentum, less mass, bigger v.'));
  E.push(note(x0 + 40, 470, 'c.  45 kg and 75 kg skaters push apart; 75 kg at +1.2 m/s. The 45 kg skater?', 28));
  E = E.concat(answer(x0 + 40, 520, 1400, 56, '−90 ÷ 45 = −2.0 m/s'));
  E.push(note(x0 + 40, 620, 'd.  6.0 kg shell bursts at rest; 2.0 kg piece at −30 m/s. The other piece?', 28));
  E = E.concat(answer(x0 + 40, 670, 1400, 56, '+60 ÷ 4.0 = +15 m/s'));

  x0 = F(3); E = E.concat(title(x0, 3, 'Exit check'));
  E.push(note(x0 + 40, 110, 'On paper, alone, silent. Collect at the bell.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 180, '1.  50 kg and 25 kg push apart; 50 kg at −1.5 m/s.', 26)); E = E.concat(answer(x0 + 40, 225, 1300, 56, '+75 ÷ 25 = +3.0 m/s'));
  E.push(note(x0 + 40, 320, '2.  400 kg cannon fires 8.0 kg at +45 m/s.', 26)); E = E.concat(answer(x0 + 40, 365, 1300, 56, '−360 ÷ 400 = −0.90 m/s'));
  E.push(note(x0 + 40, 460, '3.  6.0 kg toy breaks; 2.0 kg piece at +6.0 m/s.', 26)); E = E.concat(answer(x0 + 40, 505, 1300, 56, '−12 ÷ 4.0 = −3.0 m/s'));
  E.push(card(x0 + 40, 780, 420, 110, 'Live quiz (if time)', 30, '/quiz/host.html', '#fff4e6'));

  return finish(E, convert);
}

export { build, FRAMES, SHELVES };
export var ID = 'momentum6';
export var TITLE = 'Physics Unit 5 · Day 6 · Practice: Recoil';
