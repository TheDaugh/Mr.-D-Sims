/* Lesson board for Physics Unit 5, day 4: practice on collisions that stick and bounce (after the Day 3 notes).
   Online first (the live-quiz review, then the Proving Ground with ?day=4), then paper. Real thing: coupling freight cars at Conway Yard.
   Four frames: open, Conway Yard, whiteboard rounds, exit check. Numbers match the Day 4 practice sheet and slips. */

import { BLUE, GREEN, GRAY, rect, F, title, note, words, check, answer, row, floor, crate, vel, card, finish } from '../momentum-kit.js';

var FRAMES = ['0 Open', '1 Conway Yard', '2 Whiteboard rounds', '3 Exit check'];
var SHELVES = ['Free-body diagrams'];

function build(convert) {
  var E = [], x0;

  x0 = F(0); E = E.concat(title(x0, 0, 'Practice: Crashes, Couplings and What Comes Out'));
  E.push(note(x0 + 40, 100, 'The opening review is running on the quiz host.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 160, 'Then: drive into things. Time stops before each hit. Answer, then watch the crash.', 26));
  E.push(card(x0 + 40, 240, 420, 150, 'Live quiz', 32, '/quiz/host.html', '#fff4e6'));
  E.push(card(x0 + 520, 240, 520, 150, 'Proving Ground, Day 4', 32, '/physics/sandbox/proving-ground.html?day=4'));
  E.push(rect(x0 + 40, 450, 1420, 300, { strokeWidth: 2, backgroundColor: '#f8f9fa' }));
  E.push(note(x0 + 60, 465, 'Stick:   Σp_i = (m_A + m_B) v_f', 30));
  E.push(note(x0 + 60, 535, 'Bounce:   Σp_i = m_A v_Af + m_B v_Bf', 30));
  E.push(note(x0 + 60, 605, 'Right is +. Circle every sign before you add.', 26, { strokeColor: GRAY }));
  E = E.concat(words(x0, ['perfectly inelastic', 'elastic']));

  x0 = F(1); E = E.concat(title(x0, 1, 'Conway Yard: coupling freight cars'));
  E = E.concat(floor(x0 + 60, 420, 1360));
  E.push(crate(x0 + 80, 320, 220, 100, '100 000 kg'));
  E = E.concat(vel(x0 + 120, 280, 160, '2.0 m/s'));
  E.push(crate(x0 + 420, 320, 220, 100, '30 000 kg', GREEN));
  E.push(note(x0 + 700, 340, 'The couplers latch: they stick.', 26, { strokeColor: GRAY }));
  E = E.concat(row(x0 + 60, 480, 'Σp_i', ['200 000 kg·m/s']));
  E = E.concat(row(x0 + 60, 550, 'v_f together', ['+1.5 m/s']));
  E = E.concat(row(x0 + 60, 620, 'Into 4 cars at rest (1.6 m/s)', ['0.32 m/s']));
  E = E.concat(check(x0, 13, 'A 90 000 kg car couples to 360 000 kg at rest; together 0.40 m/s. How fast did it hit? Under 1.8 m/s?', '(450 000)(0.40) = 180 000, so v = 2.0 m/s: too fast.'));

  x0 = F(2); E = E.concat(title(x0, 2, 'Whiteboard rounds'));
  E.push(note(x0 + 40, 100, 'One answers on a whiteboard. The class says right or wrong, and why.', 26, { strokeColor: GRAY }));
  E.push(note(x0 + 40, 170, 'a.  A fast car hits a parked car and they lock. Is momentum lost?', 28));
  E = E.concat(answer(x0 + 40, 220, 1400, 56, 'No: Σp_f = Σp_i. The same momentum is shared by more mass, so v_f is smaller.'));
  E.push(note(x0 + 40, 320, 'b.  Equal carts, equal speeds, head on, stick. v_f?', 28));
  E = E.concat(answer(x0 + 40, 370, 1400, 56, '0: the momenta are equal and opposite, so Σp_i = 0.'));
  E.push(note(x0 + 40, 470, 'c.  2.0 kg at +6.0 m/s sticks to 4.0 kg at −2.0 m/s. v_f?', 28));
  E = E.concat(answer(x0 + 40, 520, 1400, 56, '(12 − 8.0) ÷ 6.0 = +0.67 m/s'));
  E.push(note(x0 + 40, 620, 'd.  Who gets the bigger change in momentum, the light cart or the heavy one?', 28));
  E = E.concat(answer(x0 + 40, 670, 1400, 56, 'Neither: the same size, opposite signs (3rd law). The light one gets the bigger change in velocity.'));

  x0 = F(3); E = E.concat(title(x0, 3, 'Exit check'));
  E.push(note(x0 + 40, 110, 'On paper, alone, silent. Collect at the bell.', 28, { strokeWidth: 2 }));
  E.push(note(x0 + 40, 180, '1.  6.0 kg at +3.0 m/s sticks to 3.0 kg at rest.', 26)); E = E.concat(answer(x0 + 40, 225, 1300, 56, 'v_f = 18 ÷ 9.0 = +2.0 m/s'));
  E.push(note(x0 + 40, 320, '2.  1.0 kg at +5.0 m/s and 4.0 kg at −2.0 m/s stick.', 26)); E = E.concat(answer(x0 + 40, 365, 1300, 56, 'v_f = −3.0 ÷ 5.0 = −0.60 m/s'));
  E.push(note(x0 + 40, 460, '3.  2.0 kg at +3.0 m/s hits 1.0 kg at rest; 2.0 kg goes on at +1.0 m/s.', 26)); E = E.concat(answer(x0 + 40, 505, 1300, 56, 'v = (6.0 − 2.0) ÷ 1.0 = +4.0 m/s'));
  E.push(card(x0 + 40, 780, 420, 110, 'Live quiz (if time)', 30, '/quiz/host.html', '#fff4e6'));

  return finish(E, convert);
}

export { build, FRAMES, SHELVES };
export var ID = 'momentum4';
export var TITLE = 'Physics Unit 5 · Day 4 · Practice: Collisions';
