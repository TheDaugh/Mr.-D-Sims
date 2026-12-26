/* Unit 5, Day 4 practice: collisions that stick and bounce (after the Day 3 conservation notes).
   node make.js sheet|setb|slips|key|run   (run python3 ../figs.py first for hump.png)
   Numbers kept off: the Day 3 notes and live-quiz numbers (4.0/2.0, 1.0/3.0, 3.0/1.0, 2.0+2.0 at 3.0, 1.0/2.0 at 6.0, 2.0/4.0 at 3.0, 3.0/1.0 at 4.0, 2.0 at 5.0 with 3.0 at -1.0). */
const L = require('../lib.js'); const { P, H, ln, img, grid, head, item, sub, eqBox, side, page, save, slipsPage, ans, sec, AlignmentType } = L;
const MODE = process.argv[2] || 'sheet', TITLE = 'Practice: Crashes, Couplings and What Comes Out';
const EQ = eqBox([[{ b: 'Equations   ' }, 'p = m v        Σp_{i} = Σp_{f}        stick:  Σp_{i} = (m_{A} + m_{B}) v_{f}        bounce:  Σp_{i} = m_{A} v_{Af} + m_{B} v_{Bf}'], ['Right is +, left is −. Units: kg·m/s for momentum, m/s for velocity.']]);

function sheet() {
  const c = [...head(TITLE), EQ,
  H('Review'),
  item(1, 'A 0.40 kg ball moves left at 15 m/s. Right is +. Find its momentum.'), ...ln(1),
  item(2, 'Cart A (3.0 kg) moves right at 2.0 m/s. Cart B (2.0 kg) moves left at 4.0 m/s. Find Σp_{i}.'), ...ln(1),
  item(3, 'A 1500 kg car moves at 12 m/s. A 6000 kg truck has the same momentum. How fast is the truck going?'), ...ln(1),
  H('Concepts'),
  item(4, 'A fast car hits a parked car and they lock bumpers. Who is right? Explain.'),
  sub('Maya: “Some of the momentum is lost in the crash, so the cars slow down.”'),
  sub('Theo: “Σp_{f} = Σp_{i}. The cars slow down because more mass is moving now.”'), ...ln(2, 150),
  item(5, 'Two identical carts roll toward each other at the same speed, hit and stick. Without numbers, find v_{f} and explain.'), ...ln(2, 150),
  item(6, 'True or false? Give a reason for each.'),
  sub('(a)  Two carts stick. The stuck pair moves slower than the faster cart moved before.'), ...ln(1, 150),
  sub('(b)  In a collision, the lighter cart gets the bigger change in momentum.'), ...ln(1, 150),
  H('Practice'),
  item(7, 'A 5.0 kg cart rolls right at 4.0 m/s and sticks to a 3.0 kg cart at rest. Draw the before picture, then find v_{f}.'), ...ln(3, 150),
  item(8, 'A 2.0 kg cart rolls right at 6.0 m/s. A 4.0 kg cart rolls left at 2.0 m/s. They hit and stick. Find v_{f}, with its sign.'), ...ln(3, 150),
  item(9, 'A 1.0 kg cart rolls right at 4.0 m/s and hits a 3.0 kg cart at rest. The 1.0 kg cart bounces back at 2.0 m/s. Find the velocity of the 3.0 kg cart.'), ...ln(3, 150),
  item(10, 'A 2.0 kg cart rolls right at 5.0 m/s and hits a 0.50 kg cart at rest. The 0.50 kg cart shoots off right at 8.0 m/s. Find the velocity of the 2.0 kg cart. Does it keep going or bounce back?'), ...ln(3, 150),
  H('Conway Yard, Pennsylvania'),
  side([P(['Conway Yard, on the Ohio River northwest of Pittsburgh, is one of the largest rail yards in the country. Freight cars are pushed over a small hill, the hump, and roll down one at a time onto the right track. There they couple to the cars already waiting. The couplers latch, so the cars move off together.'], { after: 0 })], [img(__dirname + '/hump.png', 330, 101, AlignmentType.CENTER)], 4600),
  P(['The masses and speeds below are made up, but close to real ones.'], { after: 40, before: 60, size: 20 }),
  item(11, 'A loaded hopper car (100 000 kg) rolls in at 2.0 m/s and couples to an empty car (30 000 kg) at rest. Find their velocity together.'), ...ln(3, 150),
  item(12, 'The same hopper rolls in at 1.6 m/s and couples to a string of four loaded cars at rest, 100 000 kg each. Find the velocity of the whole string. Why is it so much slower than in 11?'), ...ln(3, 150),
  item(13, 'Suppose the yard wants each car to hit at no more than 1.8 m/s (about 4 mph), and slows fast cars with brakes on the track. A string of cars at rest has a total mass of 360 000 kg. A 90 000 kg car couples to it, and the whole string moves at 0.40 m/s. How fast was the car going when it hit? Was it under the limit?'), ...ln(3, 150),
  item(14, 'A 60 000 kg car rolling at 2.0 m/s catches up to a 90 000 kg car rolling the same way at 1.0 m/s and couples to it. Find their velocity together.'), ...ln(3, 170)];
  return save([page(c, 600)], 'day-04-practice-sheet.docx');
}
function setB() {
  const c = [...head('Practice Set B: Crashes, Couplings and What Comes Out'), EQ,
  item(1, 'A 1200 kg car drives right at 15 m/s. An 1800 kg SUV drives left at 10 m/s. They hit head on and lock together. Find v_{f}. What does your answer mean?', { before: 200 }), ...ln(5, 190),
  item(2, 'A cue ball (0.17 kg) rolls right at 2.0 m/s and hits another pool ball of the same mass, at rest, head on. The cue ball stops dead. Find the velocity of the other ball.', { before: 240 }), ...ln(5, 190),
  item(3, 'A 4.0 kg cart rolls right at 3.0 m/s and sticks to a cart at rest. Together they move at 1.0 m/s. Find the mass of the second cart.', { before: 240 }), ...ln(5, 190)];
  return save([page(c)], 'day-04-practice-sheet-b.docx');
}
function slips() {
  const slip = () => [P([{ b: 'Exit check' }, '      Name: ________________________'], { after: 100 }),
  P([{ b: '1.  ' }, 'A 6.0 kg cart rolls right at 3.0 m/s and sticks to a 3.0 kg cart at rest. Find v_{f}.'], { after: 40 }), ...ln(2, 170),
  P([{ b: '2.  ' }, 'A 1.0 kg cart moves right at 5.0 m/s. A 4.0 kg cart moves left at 2.0 m/s. They hit and stick. Find v_{f}, with its sign.'], { after: 40, before: 80 }), ...ln(2, 170),
  P([{ b: '3.  ' }, 'A 2.0 kg cart rolls right at 3.0 m/s and hits a 1.0 kg cart at rest. Afterward the 2.0 kg cart still moves right at 1.0 m/s. Find the velocity of the 1.0 kg cart.'], { after: 40, before: 80 }), ...ln(2, 170)];
  return save([page([slipsPage(slip)], 500)], 'day-04-practice-exit-slips.docx');
}
function key() {
  const c = [P([{ b: 'KEY' }], { size: 28, after: 20 }), P([{ b: TITLE }], { size: 30, after: 100 }),
  sec('Review'),
  ...ans('1.', 'p = (0.40)(−15) = −6.0 kg·m/s.', 'Dropping the sign: +6.0.'),
  ...ans('2.', 'Σp_{i} = (3.0)(+2.0) + (2.0)(−4.0) = 6.0 − 8.0 = −2.0 kg·m/s (the total points left).', 'Adding sizes: +14.'),
  ...ans('3.', 'p = (1500)(12) = 18 000 kg·m/s. v = 18 000 ÷ 6000 = 3.0 m/s.', 'Multiplying by 6000 again.'),
  sec('Concepts'),
  ...ans('4.', 'Theo. Nothing outside pushes along the road during the hit, so Σp_{f} = Σp_{i}. The same momentum is now shared by twice the moving mass, so v_{f} is smaller.', 'Siding with Maya (“momentum gets used up”). Energy turns to heat and sound; momentum does not.'),
  ...ans('5.', 'v_{f} = 0. The two momenta are equal and opposite, so Σp_{i} = 0, and Σp_{f} must be 0 too: the stuck carts stop.', '“They bounce” or “they keep going at half speed”.'),
  ...ans('6.', '(a) True: v_{f} is a weighted average of the two velocities, so it cannot beat the faster one. (b) False: each cart pushes the other with the same force for the same time (3rd law), so the changes in momentum are the same size, opposite signs. The lighter cart only gets the bigger change in velocity.', '(b) True, mixing up change in momentum with change in velocity.'),
  sec('Practice'),
  ...ans('7.', 'Σp_{i} = (5.0)(4.0) + 0 = 20. (5.0 + 3.0) v_{f} = 20, so v_{f} = +2.5 m/s (right).', 'Dividing by 5.0 only (v = 4.0).'),
  ...ans('8.', 'Σp_{i} = (2.0)(6.0) + (4.0)(−2.0) = 12 − 8.0 = +4.0. v_{f} = 4.0 ÷ 6.0 = +0.67 m/s (right).', '−2.0 left out as +2.0: 20 ÷ 6.0 = 3.3 m/s.'),
  ...ans('9.', 'Σp_{i} = (1.0)(4.0) = 4.0. 4.0 = (1.0)(−2.0) + (3.0) v_{Bf}, so 3.0 v_{Bf} = 6.0 and v_{Bf} = +2.0 m/s.', 'Using +2.0 for the bounce: v = 0.67 m/s.'),
  ...ans('10.', 'Σp_{i} = (2.0)(5.0) = 10. 10 = (2.0) v_{Af} + (0.50)(8.0), so 2.0 v_{Af} = 6.0 and v_{Af} = +3.0 m/s. It keeps going right, slower.', 'Expecting it to bounce back because it was hit.'),
  sec('Conway Yard'),
  ...ans('11.', 'Σp_{i} = (100 000)(2.0) = 200 000. v_{f} = 200 000 ÷ 130 000 = +1.5 m/s.', 'Dividing by 100 000 (forgetting the empty car).'),
  ...ans('12.', 'Σp_{i} = (100 000)(1.6) = 160 000. Total mass 500 000 kg. v_{f} = 0.32 m/s. The same momentum is spread over five times the mass.', 'Using four cars’ mass and leaving out the hopper: 0.40 m/s.'),
  ...ans('13.', 'Σp_{f} = (360 000 + 90 000)(0.40) = 180 000 kg·m/s = Σp_{i}. v = 180 000 ÷ 90 000 = 2.0 m/s. Over the 1.8 m/s limit: too fast.', 'Using 360 000 kg only (v = 1.6 m/s, “under the limit”).'),
  ...ans('14.', 'Σp_{i} = (60 000)(2.0) + (90 000)(1.0) = 210 000. v_{f} = 210 000 ÷ 150 000 = 1.4 m/s.', 'Treating the second car as at rest: 0.80 m/s.'),
  sec('Practice Set B'),
  ...ans('B1.', 'Σp_{i} = (1200)(15) + (1800)(−10) = 18 000 − 18 000 = 0. v_{f} = 0: the wreck stops where they meet.', 'Adding sizes: 36 000 ÷ 3000 = 12 m/s.'),
  ...ans('B2.', 'Σp_{i} = (0.17)(2.0) = 0.34. The cue ball has p = 0 after, so the other ball has 0.34 ÷ 0.17 = +2.0 m/s: it takes all the momentum.', ''),
  ...ans('B3.', '(4.0)(3.0) = (4.0 + m)(1.0), so 12 = 4.0 + m and m = 8.0 kg.', 'Answering 12 kg (the total mass).'),
  sec('Exit check: answers'),
  ...ans('1.', 'Σp_{i} = 18. v_{f} = 18 ÷ 9.0 = +2.0 m/s.', '3.0 m/s (dividing by 6.0).'),
  ...ans('2.', 'Σp_{i} = 5.0 − 8.0 = −3.0. v_{f} = −3.0 ÷ 5.0 = −0.60 m/s (left).', '+2.6 m/s (sign dropped on the 4.0 kg cart).'),
  ...ans('3.', 'Σp_{i} = 6.0. 6.0 = (2.0)(1.0) + (1.0) v, so v = +4.0 m/s.', '6.0 m/s (forgetting the 2.0 kg cart is still moving).'),
  sec('The 4-of-5 decision'),
  P(['Sort the slips into two piles: all three right, and one or more missed. If 4 of every 5 slips are in the first pile, Day 5 (recoil and explosions) goes ahead as planned. Fewer than that: open Day 5 with five minutes on the item most often missed, then the notes. Where each item lives:'], { after: 40 }),
  P([{ b: 'Item 1: ' }, 'Day 3 board (#lesson=momentum3), frame 3 (Solve), the stick case.'], { indent: 360, after: 20 }),
  P([{ b: 'Item 2: ' }, 'Day 3 board, frames 2 and 3: circle each sign before adding.'], { indent: 360, after: 20 }),
  P([{ b: 'Item 3: ' }, 'Day 3 board, frame 4 (Elastic): write Σp_{f} with both carts in it.'], { indent: 360, after: 20 })];
  return save([page(c)], 'day-04-practice-key.docx');
}
function run() {
  const rows = [['Clock', 'Up', 'Do', 'Watch for'],
  ['0:00–6:00', 'Quiz host (/quiz/host.html), set “Physics: conservation of momentum (Unit 5, Day 3)”.', 'Opening review: students join on their devices; play the 10 questions.', 'The sign on the stuck pair; “mass doubles, speed halves”.'],
  ['6:00–22:00', 'Proving Ground, Day 4 rounds: physics/sandbox/proving-ground.html?day=4', 'Students drive into targets. Time stops before each hit; they answer, then watch the crash. Four tiers: stick, stick head on, bounce, mix. Two right in a row to move up.', 'Bounce rounds: the card gives YOUR speed after; they solve for the target’s. Open ?day=4#key on your screen for answers and to jump tiers.'],
  ['22:00–43:00', 'Practice sheet, items 1 to 14.', 'Walk the room. Items 4, 8 and 13 show the most. Set B goes to students who finish; it has no label.', 'Item 8: the −2.0 m/s dropped. Item 12: the hopper left out of the total mass. Item 13: only the waiting string’s mass used.'],
  ['43:00–50:00', 'Exit slips.', 'Slips on paper, alone, silent. Collect at the bell.', 'Do not review the answers; the slips decide tomorrow.']];
  const c = [P([{ b: 'Momentum, Day 4: practice run sheet' }], { size: 30, after: 60 }),
  P(['Collisions that stick and bounce (after the Day 3 notes on conservation of momentum). Review game first, then the Proving Ground, then paper. The real thing today: coupling freight cars at Conway Yard.'], { after: 100, size: 20 }),
  grid(rows, [1300, 2600, 3800, 3100], { rowH: 600, size: 20 }),
  P([{ b: 'The 4-of-5 decision. ' }, 'Sort the exit slips into all three right and one or more missed. If 4 of every 5 are all right, Day 5 goes ahead as planned. Fewer: open Day 5 with five minutes on the item most missed (the key says where each one lives).'], { before: 140, after: 60 }),
  P([{ b: 'Tomorrow opens with ' }, 'the new set “Physics: collisions (Unit 5, Day 4)” on the quiz host.'], { after: 60 }),
  P([{ b: 'If you run short. ' }, 'Stop the Proving Ground at 18:00. Cut sheet items 6 and 14. Never cut the exit slip.'], { after: 60 }),
  P([{ b: 'If you run long. ' }, 'Whiteboard rounds with items 4, 5 and 13: one student answers, the class says right or wrong and why.'], { after: 60 }),
  P([{ b: 'Values used. ' }, 'Conway Yard is a real hump yard on the Ohio River. The car masses and speeds on the sheet are made-up round numbers, and the 1.8 m/s limit is labeled “suppose”. No item copies a Day 3 notes or live-quiz number.'], { after: 60 })];
  return save([page(c)], 'day-04-practice-run-sheet.docx');
}
({ sheet, setb: setB, slips, key, run })[MODE]();
