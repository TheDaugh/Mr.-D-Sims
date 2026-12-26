/* Unit 5, Day 6 practice: recoil and explosions (after the Day 5 notes).
   node make.js sheet|setb|slips|key|run   (run python3 ../figs.py first for broadside.png)
   Numbers kept off: the Day 5 notes and live-quiz numbers (50/100 kg skaters at 4.0, 40/80 at 3.0, 1.0/3.0 carts at 0.50, 60/40 at 2.0,
   200 kg cannon with 5.0 kg at 40, 500 kg boat with 10 kg at 30, 80 kg astronaut with 2.0 kg at 10, 60 kg at 4.0 off a wall). */
const L = require('../lib.js'); const { P, H, ln, img, grid, head, item, sub, eqBox, side, page, save, slipsPage, ans, sec, AlignmentType } = L;
const MODE = process.argv[2] || 'sheet', TITLE = 'Practice: Kickback';
const EQ = eqBox([[{ b: 'Equations   ' }, 'p = m v        Σp_{i} = Σp_{f}        from rest:  Σp_{i} = 0,  so  m_{A} v_{Af} = −m_{B} v_{Bf},  equal and opposite'], ['Right is +, left is −. Units: kg·m/s for momentum, m/s for velocity.']]);

function sheet() {
  const c = [...head(TITLE), EQ,
  H('Review'),
  item(1, 'A 2.5 kg cart rolls right at 4.0 m/s and sticks to a 1.5 kg cart at rest. Find v_{f}.'), ...ln(1),
  item(2, 'A 0.060 kg tennis ball moves left at 30 m/s. Right is +. Find its momentum.'), ...ln(1),
  item(3, 'A 3.0 kg cart moves right at 2.0 m/s. A 1.0 kg cart moves left at 4.0 m/s. They hit and stick. Find v_{f}.'), ...ln(1),
  H('Concepts'),
  item(4, 'A 50 kg skateboarder stands still on a board and throws a 5.0 kg bag forward. Who is right? Explain.'),
  sub('Ava: “The bag moves, so the total momentum after is the bag’s momentum.”'),
  sub('Jonah: “The total is still zero, so the skateboarder rolls backward.”'), ...ln(2, 150),
  item(5, 'A big cannon and a small cannon fire the same ball at the same speed. Which one recoils faster? Explain with momentum.'), ...ln(2, 150),
  item(6, 'An object at rest breaks into two pieces. True or false? Give a reason for each.'),
  sub('(a)  The two pieces fly apart at the same speed.'), ...ln(1, 150),
  sub('(b)  The two pieces have momenta of the same size.'), ...ln(1, 150),
  H('Practice'),
  item(7, 'Two skaters, 45 kg and 75 kg, stand at rest on ice and push apart. The 75 kg skater moves right at 1.2 m/s. Draw the before and after pictures, then find the velocity of the 45 kg skater.'), ...ln(3, 150),
  item(8, 'A 6.0 kg firework shell is at rest at the top of its flight when it bursts into two pieces. A 2.0 kg piece flies left at 30 m/s. Find the velocity of the other piece.'), ...ln(3, 150),
  item(9, 'A spring pushes two carts apart from rest. The 0.50 kg cart moves left at 3.0 m/s. The other cart moves right at 1.0 m/s. Find the mass of the other cart.'), ...ln(3, 150),
  item(10, 'A 60 kg student stands on frictionless ice and throws a 0.45 kg football forward at 20 m/s. Find the student’s recoil velocity.'), ...ln(3, 150),
  H('The battleship broadside'),
  side([P(['In 1984 the Navy photographed the battleship USS Iowa firing all nine of its 16-inch guns at once. The picture made a myth famous: that the blast shoves the whole ship sideways through the water. Was it true?'], { after: 0 })], [img(__dirname + '/broadside.png', 330, 112, AlignmentType.CENTER)], 4600),
  P(['Use these values: each shell had a mass of about 1220 kg and left the gun at about 760 m/s. The loaded ship had a mass of about 58 000 000 kg. Suppose all nine guns point straight out to the side and the ship starts at rest.'], { after: 40, before: 60, size: 20 }),
  item(11, 'Find the momentum of one shell.'), ...ln(2, 150),
  item(12, 'Find the momentum of all nine shells together, then the ship’s recoil velocity.'), ...ln(3, 150),
  item(13, 'The myth says the ship slid about 10 m sideways. At your speed from 12, how many seconds would the ship need to keep sliding to go 10 m? Water slows a sideways ship quickly. Was the myth right?'), ...ln(3, 150),
  item(14, 'A 50 kg skater at rest throws a 2.0 kg ball forward at 10 m/s. A 30 kg friend, also at rest on the ice, catches it. Find the velocity of each skater afterward.'), ...ln(3, 170)];
  return save([page(c, 600)], 'day-06-practice-sheet.docx');
}
function setB() {
  const c = [...head('Practice Set B: Kickback'), EQ,
  item(1, 'A 10 kg crate at rest explodes into three pieces that fly along one line. A 2.0 kg piece moves right at 12 m/s and a 3.0 kg piece moves left at 6.0 m/s. Find the velocity of the 5.0 kg piece.', { before: 200 }), ...ln(5, 190),
  item(2, 'A 4.0 kg cart rolls right at 2.0 m/s carrying a 1.0 kg block. A spring on the cart launches the block forward, and the block then moves right at 6.0 m/s. Find the cart’s velocity. Hint: this time Σp_{i} is not zero.', { before: 240 }), ...ln(5, 190),
  item(3, 'A 60 kg student jumps straight up at 3.0 m/s. The Earth (6.0 × 10^{24} kg) recoils the other way. Find the Earth’s recoil speed.', { before: 240 }), ...ln(5, 190)];
  return save([page(c)], 'day-06-practice-sheet-b.docx');
}
function slips() {
  const slip = () => [P([{ b: 'Exit check' }, '      Name: ________________________'], { after: 100 }),
  P([{ b: '1.  ' }, 'A 50 kg skater and a 25 kg skater push apart from rest. The 50 kg skater moves left at 1.5 m/s. Find the velocity of the 25 kg skater.'], { after: 40 }), ...ln(2, 170),
  P([{ b: '2.  ' }, 'A 400 kg cannon on frictionless wheels fires an 8.0 kg ball forward at 45 m/s. Find the cannon’s recoil velocity.'], { after: 40, before: 80 }), ...ln(2, 170),
  P([{ b: '3.  ' }, 'A 6.0 kg toy at rest breaks into two pieces. A 2.0 kg piece flies right at 6.0 m/s. Find the velocity of the other piece.'], { after: 40, before: 80 }), ...ln(2, 170)];
  return save([page([slipsPage(slip)], 500)], 'day-06-practice-exit-slips.docx');
}
function key() {
  const c = [P([{ b: 'KEY' }], { size: 28, after: 20 }), P([{ b: TITLE }], { size: 30, after: 100 }),
  sec('Review'),
  ...ans('1.', 'Σp_{i} = (2.5)(4.0) = 10. v_{f} = 10 ÷ 4.0 = +2.5 m/s.', 'Dividing by 2.5: 4.0 m/s.'),
  ...ans('2.', 'p = (0.060)(−30) = −1.8 kg·m/s.', 'Sign dropped.'),
  ...ans('3.', 'Σp_{i} = 6.0 − 4.0 = +2.0. v_{f} = 2.0 ÷ 4.0 = +0.50 m/s.', '10 ÷ 4.0 = 2.5 (sign dropped on the 1.0 kg cart).'),
  sec('Concepts'),
  ...ans('4.', 'Jonah. Before the throw nothing moves, so Σp_{i} = 0, and Σp_{f} = 0 too. The bag’s momentum forward is matched by the skateboarder’s momentum backward.', 'Siding with Ava.'),
  ...ans('5.', 'The small cannon. Both balls carry the same momentum, so each cannon gets the same size momentum backward. p = m v, so the cannon with less mass needs the bigger v.', '“The big one, it has more power.”'),
  ...ans('6.', '(a) False, unless the masses are equal: the lighter piece is faster. (b) True: Σp_{f} = 0, so the two momenta are equal and opposite.', 'Swapping (a) and (b).'),
  sec('Practice'),
  ...ans('7.', 'Before: both at rest, no arrows. p_{75} = (75)(+1.2) = +90, so p_{45} = −90 and v = −90 ÷ 45 = −2.0 m/s (left).', 'No minus sign: +2.0 m/s.'),
  ...ans('8.', 'p of the 2.0 kg piece = (2.0)(−30) = −60, so the 4.0 kg piece has +60: v = 60 ÷ 4.0 = +15 m/s (right).', 'Dividing by 6.0 (the whole shell): 10 m/s.'),
  ...ans('9.', 'p = (0.50)(−3.0) = −1.5, so the other cart has +1.5 = m(1.0): m = 1.5 kg.', '0.17 kg (dividing the wrong way).'),
  ...ans('10.', 'Ball: (0.45)(20) = +9.0. Student: −9.0 = 60 v, v = −0.15 m/s (backward).', '−0.15 written as 0.15 with no direction; or 1.5.'),
  sec('The battleship broadside'),
  ...ans('11.', 'p = (1220)(760) = 927 200 ≈ 9.3 × 10^{5} kg·m/s.', 'Using the ship’s mass.'),
  ...ans('12.', 'Nine shells: 9 × 927 200 = 8 344 800 ≈ 8.3 × 10^{6} kg·m/s. Ship: v = −8 344 800 ÷ 58 000 000 = −0.14 m/s, about 14 cm each second, the other way.', 'Forgetting the factor of 9 (−0.016 m/s).'),
  ...ans('13.', 't = 10 ÷ 0.14 ≈ 70 s. Water stops a sideways ship long before that, so it slides far less than 10 m. The myth is wrong: the ship barely moves.', 'Saying “yes, 0.14 m/s is fast”.'),
  ...ans('14.', 'Ball: (2.0)(10) = +20. Thrower: −20 = 50 v, v = −0.40 m/s. The catch sticks: 20 = (2.0 + 30) v, v = +0.63 m/s.', 'Catcher: 20 ÷ 30 = 0.67 (leaving out the ball’s mass).'),
  sec('Practice Set B'),
  ...ans('B1.', '(2.0)(12) + (3.0)(−6.0) = 24 − 18 = +6.0, so the 5.0 kg piece has −6.0: v = −1.2 m/s (left).', 'Forgetting the third piece must cancel the other two.'),
  ...ans('B2.', 'Σp_{i} = (5.0)(2.0) = 10. Σp_{f} = (1.0)(6.0) + (4.0) v = 10, so v = +1.0 m/s: the cart keeps going, slower.', 'Setting Σp_{f} = 0: v = −1.5 m/s.'),
  ...ans('B3.', 'p = (60)(3.0) = 180. v_{Earth} = 180 ÷ (6.0 × 10^{24}) = 3.0 × 10^{−23} m/s.', 'Power of ten slips.'),
  sec('Exit check: answers'),
  ...ans('1.', 'p = (50)(−1.5) = −75, so the 25 kg skater has +75: v = +3.0 m/s (right).', '0.75 m/s (dividing the wrong way).'),
  ...ans('2.', 'Ball: (8.0)(45) = +360. Cannon: v = −360 ÷ 400 = −0.90 m/s.', '+0.90 (no direction).'),
  ...ans('3.', '(2.0)(6.0) = +12, so the 4.0 kg piece has −12: v = −3.0 m/s (left).', '−2.0 m/s (dividing by the whole toy, 6.0).'),
  sec('The 4-of-5 decision'),
  P(['Sort the slips into two piles: all three right, and one or more missed. If 4 of every 5 slips are in the first pile, the next notes day goes ahead as planned. Fewer than that: open it with five minutes on the item most often missed. Where each item lives:'], { after: 40 }),
  P([{ b: 'Items 1 and 3: ' }, 'Day 5 board (#lesson=momentum5), frames for Set up and Solve: equal and opposite momenta, then divide by the other mass.'], { indent: 360, after: 20 }),
  P([{ b: 'Item 2: ' }, 'Day 5 board, the recoil frame: the launcher gets −p of what it fires.'], { indent: 360, after: 20 })];
  return save([page(c)], 'day-06-practice-key.docx');
}
function run() {
  const rows = [['Clock', 'Up', 'Do', 'Watch for'],
  ['0:00–6:00', 'Quiz host (/quiz/host.html), set “Physics: recoil and explosions (Unit 5, Day 5)”.', 'Opening review: students join on their devices; play the 10 questions.', '“Zero total” before and after; the lighter object is faster.'],
  ['6:00–22:00', 'Proving Ground, Day 6 rounds: physics/sandbox/proving-ground.html?day=6', 'Students drive up to a target, stop against it, and fire a spring ram on ice. Four tiers: launch, recoil, how fast?, mix. Two right in a row to move up.', 'The shopping cart recoils absurdly fast and the truck barely moves: ask why out loud. Open ?day=6#key on your screen for answers and to jump tiers.'],
  ['22:00–43:00', 'Practice sheet, items 1 to 14.', 'Walk the room. Items 4, 8 and 12 show the most. Set B goes to students who finish; it has no label.', 'Item 8: dividing by the whole shell. Item 12: the factor of 9. Item 14: the catcher’s mass without the ball.'],
  ['43:00–50:00', 'Exit slips.', 'Slips on paper, alone, silent. Collect at the bell.', 'Do not review the answers; the slips decide tomorrow.']];
  const c = [P([{ b: 'Momentum, Day 6: practice run sheet' }], { size: 30, after: 60 }),
  P(['Recoil and explosions (after the Day 5 notes). Review game first, then the Proving Ground, then paper. The real thing today: the USS Iowa broadside myth.'], { after: 100, size: 20 }),
  grid(rows, [1300, 2600, 3800, 3100], { rowH: 600, size: 20 }),
  P([{ b: 'The 4-of-5 decision. ' }, 'Sort the exit slips into all three right and one or more missed. If 4 of every 5 are all right, the next notes day goes ahead as planned. Fewer: open it with five minutes on the item most missed (the key says where each one lives).'], { before: 140, after: 60 }),
  P([{ b: 'Tomorrow opens with ' }, 'the new set “Physics: recoil practice (Unit 5, Day 6)” on the quiz host.'], { after: 60 }),
  P([{ b: 'If you run short. ' }, 'Stop the Proving Ground at 18:00. Cut sheet items 6 and 14. Never cut the exit slip.'], { after: 60 }),
  P([{ b: 'If you run long. ' }, 'Whiteboard rounds with items 4, 5 and 13: one student answers, the class says right or wrong and why.'], { after: 60 }),
  P([{ b: 'Values used. ' }, 'The 1984 photo of USS Iowa firing a full broadside is real, and so is the myth. The shell (about 1220 kg at about 760 m/s) and the loaded ship (about 58 000 tonnes) are round values close to the published ones; the sheet says “about”. The guns pointing straight out sideways is a “suppose”. No item copies a Day 5 notes or live-quiz number.'], { after: 60 })];
  return save([page(c)], 'day-06-practice-run-sheet.docx');
}
({ sheet, setb: setB, slips, key, run })[MODE]();
