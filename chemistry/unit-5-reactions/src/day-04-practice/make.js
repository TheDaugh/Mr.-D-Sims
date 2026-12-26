// Unit 5 Day 4 practice: the sealed-bottle lab (conservation of mass) and balancing reps (crack the code).
// Run: node make.js sheet|lab|setb|slips|key|run|materials   (writes into the unit folder)
const path = require('path');
const MODE = process.argv[2] || 'sheet';
const K = require('../lib/kit')({ key: MODE === 'key' });
const C = require('../lib/chem');
const d = require('./data');
const OUT = process.env.DOC_OUT || path.join(__dirname, '../..');
const { P, H, ln, item, grid, frame, kans, sheetHead, page, save, W, AlignmentType } = K;
const file = n => path.join(OUT, 'day-04-practice-' + n + '.docx');
const pat = eq => C.coefs(eq).join('-');
const blankEq = skel => skel.split(/ (\+|→) /).map(t => t === '+' || t === '→' ? '  ' + t + '  ' : '____ ' + t).join('');

/* decoder: every real pattern and the decoys, sorted so position gives nothing away */
function decoder() {
  const m = {}; d.code.forEach(x => { m[pat(x.eq)] = x.letter; }); Object.assign(m, d.decoys);
  const ks = Object.keys(m).sort(), half = Math.ceil(ks.length / 2);
  const rows = [['Coefficients', 'Letter', 'Coefficients', 'Letter']];
  for (let i = 0; i < half; i++) rows.push([ks[i], m[ks[i]], ks[i + half] || '', ks[i + half] ? m[ks[i + half]] : '']);
  return grid(rows, [2000, 900, 2000, 900], { size: 20, center: true, centerAll: true });
}

/* ---------------- the student sheet (two pages) ---------------- */
function sheet() {
  const { Table, TableRow, TableCell, WidthType, borders } = K;
  const msg = new Table({ width: { size: 10 * 900, type: WidthType.DXA }, columnWidths: Array(10).fill(900), rows: [
    new TableRow({ height: { value: 700, rule: 'atLeast' }, children: d.code.map(() => new TableCell({ width: { size: 900, type: WidthType.DXA }, borders, children: [P([''], { after: 0 })] })) }),
    new TableRow({ children: d.code.map((x, i) => new TableCell({ width: { size: 900, type: WidthType.DXA }, borders, children: [P([String(i + 1)], { size: 18, after: 0, al: AlignmentType.CENTER })] })) })] });
  const c = [...sheetHead('Practice: Balancing Equations'),
    H('Review', { before: 60 }),
    item(1, 'A tablet is dropped into water and fizzes. Name the sign. Is it a chemical change?', { before: 160 }), ...ln(2),
    item(2, 'Write the skeleton equation for  lithium + chlorine → lithium chloride.  Then balance it.', { before: 160 }), ...ln(2),
    item(3, 'In 2Al₂O₃, how many aluminum atoms are there? How many oxygen atoms?', { before: 160 }), ...ln(1),
    H('Concepts'),
    item(4, 'Three students balance  K + O₂ → K₂O.'),
    P(['Ava:  K + O₂ → K₂O₂            Ben:  4K + O₂ → 2K₂O            Cal:  2K + O₂ → 2K₂O'], { indent: 360, size: 21, after: 40 }),
    P(['Who is right? Say what each of the other two did wrong.'], { indent: 360, after: 0 }), ...ln(4),
    item(5, 'A student balances  Li + N₂ → Li₃N  as  3Li + N₂ → Li₃N.  Find the mistake and fix it.', { before: 160 }), ...ln(3),
    item(6, 'A candle burns on a scale and the reading goes down. A classmate says this breaks the law of conservation of mass. What would you tell them?', { before: 160 }), ...ln(3),
    H('Crack the code', { pageBreak: true, before: 0 }),
    P(['Balance each equation. Write every coefficient, 1s too. Find the coefficients in the decoder and write the letter in the box with the same number.'], { after: 80 }),
    ...d.code.flatMap((x, i) => [P([{ bold: (i + 1) + '.  ' }, blankEq(x.skel)], { size: 23, after: 150, before: 40 })]),
    P([{ bold: 'Decoder' }], { before: 60, after: 40 }), decoder(),
    P([{ bold: 'The message' }], { before: 120, after: 40 }), msg,
    item(7, 'Write and balance: solid aluminum and solid sulfur make solid aluminum sulfide.', { before: 200 }), ...ln(2)];
  return save([page(c, 640)], file('sheet'));
}

/* ---------------- lab sheet: sealed or open (one page, front and back) ---------------- */
function lab() {
  const c = [...sheetHead('Lab: Sealed or Open?'),
    P([{ bold: 'Question. ' }, 'Does the mass change when a fizzing tablet reacts in an open cup? In a sealed bottle?'], { after: 60 }),
    P([{ bold: 'Predict. ' }, 'Open cup: the mass will  ☐ go down  ☐ stay the same  ☐ go up.     Sealed bottle:  ☐ go down  ☐ stay the same  ☐ go up.'], { after: 100 }),
    H('Trial 1: open cup', { before: 80 }),
    ...['Pour 100 mL of water into a clear cup.', 'Put the cup and half a tablet side by side on the balance. Record the mass.', 'Drop the tablet into the water. Leave the cup on the balance.', 'When the fizzing stops, record the mass.'].map((t, i) => P([{ bold: (i + 1) + '.  ' }, t], { indent: 200, after: 40 })),
    H('Trial 2: sealed bottle'),
    ...['Pour 100 mL of water into the bottle. Break the other half tablet into two pieces.', 'Put the bottle, its cap and both tablet pieces on the balance. Record the mass.', 'Drop both pieces in and screw the cap on tight at once.', 'Leave it on the balance. When the fizzing stops, record the mass.', 'Point the bottle away from faces. Unscrew the cap slowly. Put the cap back on the balance beside the bottle and record the mass.'].map((t, i) => P([{ bold: (i + 1) + '.  ' }, t], { indent: 200, after: 40 })),
    H('Data'),
    grid([['', 'Mass before (g)', 'Mass after (g)', 'Change (g)'], ['Trial 1: open cup', '', '', ''], ['Trial 2: sealed bottle', '', '', ''], ['Trial 2: after opening', '', '', '']], [3000, 2600, 2600, 2600], { rowH: 560, shadeCol0: true }),
    H('Questions'),
    item(1, ['In Trial 1 the mass went down because ', '__________________', ' left the cup as a ', '__________', '.']), 
    item(2, ['In Trial 2 the mass stayed the same because the cap kept the ', '__________', ' in, so no atoms ', '__________________', '.'], { before: 160 }),
    item(3, 'What happened to the mass when you opened the bottle? Why?', { before: 160 }), ...ln(1),
    item(4, 'The tablet’s reaction:', { before: 160 }),
    P(['3NaHCO₃ + H₃C₆H₅O₇ → Na₃C₆H₅O₇ + 3H₂O + 3CO₂'], { size: 26, al: AlignmentType.CENTER, after: 40 }),
    P(['Count the carbon and oxygen atoms on each side.'], { indent: 360, after: 40 }),
    grid([['', 'Left', 'Right'], ['C', '', ''], ['O', '', '']], [1200, 1600, 1600], { rowH: 480, center: true }),
    item(5, 'Is mass conserved in a chemical reaction? Use your data from Trial 2 as evidence.', { before: 160 }), ...ln(2)];
  return save([page(c, 640)], file('lab'));
}

/* ---------------- set B ---------------- */
function setB() {
  const B = ['Fe + Cl₂ → FeCl₃', 'C + H₂ → CH₄', 'SO₂ + O₂ → SO₃', 'H₂O₂ → H₂O + O₂'];
  const c = [...sheetHead('Practice Set B: Balancing Equations'),
    P(['Balance each equation.'], { before: 60 }),
    ...B.flatMap((s, i) => [P([{ bold: (i + 1) + '.  ' }, blankEq(s)], { size: 24, before: 200, after: 200 })]),
    item(5, 'A sealed flask reads 125.0 g before and after a reaction. A student opens it and it reads 123.8 g. What left the flask, and how much?', { before: 240 }), ...ln(2, 200),
    item(6, 'Write and balance: solid calcium reacts with chlorine gas to make solid calcium chloride. What do you notice?', { before: 240 }), ...ln(3, 200)];
  return save([page(c)], file('sheet-b'));
}

/* ---------------- exit slips ---------------- */
const EXIT = [['A sealed bag has a mass of 64.5 g before a reaction. What is its mass after? Why?', 2], ['Balance:   ____ Li  +  ____ Br₂  →  ____ LiBr', 1], ['Balance:   ____ Al  +  ____ I₂  →  ____ AlI₃', 1]];
function slips() {
  const { Table, TableRow, TableCell, WidthType, VerticalAlign } = K;
  const slip = () => [P([{ bold: 'Exit check' }, '      Name: ________________________'], { after: 100 }), ...EXIT.flatMap(([q, n], i) => [P([{ bold: (i + 1) + '.  ' }, q], { after: 30, before: 120 }), ...ln(n, 190)])];
  const cw = 5400, mk = () => new TableCell({ children: slip(), width: { size: cw, type: WidthType.DXA }, borders: K.thinB, margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: VerticalAlign.TOP });
  return save([page([new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [cw, cw], rows: [0, 1].map(() => new TableRow({ cantSplit: true, height: { value: 7100, rule: 'atLeast' }, children: [mk(), mk()] })) })], 500)], file('exit-slips'));
}

/* ---------------- key ---------------- */
function key() {
  const errs = ['4-1-2 needs the recount: after 2Na₂O, Na is 1 | 4.', '', 'Br and Cl: 2 and 3 go into 6.', 'Putting 2 in front of H₂ as well (2-1-2).', '', 'Writing 3-1-2 (Mg₃N₂ has only 2 N).', 'Forgetting I₂ (2-1-2 has no fourth number).', '', 'Writing 2-1-1 (H not recounted).', 'Writing 2-1-2 by habit.'];
  const c = [P([{ bold: 'KEY' }], { size: 28, after: 20 }), P([{ bold: 'Practice: Balancing Equations, and the lab' }], { size: 30, after: 100 }),
    P([{ bold: 'Review' }], { size: 24, before: 60 }),
    ...kans('1.', 'Gas (bubbles). Yes: a new substance, carbon dioxide, forms.', 'Calling it physical because it “dissolves.”'),
    ...kans('2.', 'Li + Cl₂ → LiCl, balanced 2Li + Cl₂ → 2LiCl.', 'LiCl₂ (changing the formula to match the Cl₂).'),
    ...kans('3.', '4 Al and 6 O.', '2 and 3 (forgetting the coefficient).'),
    P([{ bold: 'Concepts' }], { size: 24, before: 100 }),
    ...kans('4.', 'Ben. Ava changed a subscript (K₂O₂ is a different substance). Cal did not recount: K is 2 on the left and 4 on the right.', 'Picking Cal because 2-1-2 “looks right.”'),
    ...kans('5.', 'N is 2 on the left, 1 on the right. Make it 2Li₃N, then Li is 6: 6Li + N₂ → 2Li₃N.', 'Changing N₂ to N.'),
    ...kans('6.', 'The candle’s atoms leave as gases (carbon dioxide and water vapor). They still exist; the scale just cannot weigh them. In a sealed jar the mass would stay the same.', '“The wax is destroyed.”'),
    P([{ bold: 'Crack the code: NO ATOM LOST' }], { size: 24, before: 100 }),
    ...d.code.flatMap((x, i) => kans((i + 1) + '.', x.eq + '    (' + pat(x.eq) + ', ' + x.letter + ')', errs[i] || '')),
    P([{ i: 'Decoys: ' }, Object.entries(d.decoys).map(([k, v]) => k + ' ' + v).join(',  ') + '. A decoy letter in the message points to the item to check: X is the unbalanced 1-1-1, Z is 4-2-4 not reduced.'], { size: 20, indent: 360, after: 40 }),
    ...kans('7.', 'Al + S → Al₂S₃, balanced 2Al + 3S → Al₂S₃.', 'AlS (charges not balanced).'),
    P([{ bold: 'Lab: Sealed or Open?' }], { size: 24, before: 100 }),
    ...kans('Data', 'Open cup: the mass drops by about 0.3 to 0.6 g. Sealed bottle: the same before and after (within 0.1 g). After opening: it drops by about the same as the open cup.', 'Not counting the cap or the tablet in the before mass.'),
    ...kans('1.', 'carbon dioxide (the gas); a gas.', ''),
    ...kans('2.', 'gas; were lost (left).', ''),
    ...kans('3.', 'It went down: the carbon dioxide escaped when the cap came off.', ''),
    ...kans('4.', 'C: 3 + 6 = 9 on the left; 6 + 3 = 9 on the right.  O: 9 + 7 = 16 on the left; 7 + 3 + 6 = 16 on the right.', 'Forgetting the 3 in front of NaHCO₃ and CO₂.'),
    ...kans('5.', 'Yes. In Trial 2 nothing could get in or out, and the mass before equaled the mass after.', 'Using Trial 1 as evidence that mass is lost.'),
    P([{ bold: 'Practice Set B' }], { size: 24, before: 100 }),
    ...kans('B1.', '2Fe + 3Cl₂ → 2FeCl₃', ''), ...kans('B2.', 'C + 2H₂ → CH₄', ''), ...kans('B3.', '2SO₂ + O₂ → 2SO₃', ''), ...kans('B4.', '2H₂O₂ → 2H₂O + O₂', 'Writing H₂O₂ → H₂ + O₂ by changing the product.'),
    ...kans('B5.', 'A gas, 1.2 g.', ''),
    ...kans('B6.', 'Ca + Cl₂ → CaCl₂. It is balanced already: every coefficient is 1.', 'Adding 2s anyway.'),
    P([{ bold: 'Exit check: answers' }], { size: 24, before: 140 }),
    ...kans('1.', '64.5 g. The bag is sealed, so no atoms get in or out: mass is conserved.', '“Less, because a gas forms.”'),
    ...kans('2.', '2Li + Br₂ → 2LiBr', 'LiBr₂.'),
    ...kans('3.', '2Al + 3I₂ → 2AlI₃', '1-3-1 or 2-3-1 (no recount).'),
    P([{ bold: 'The 4-of-5 decision' }], { size: 24, before: 140 }),
    P(['Sort the slips into all three right and one or more missed. If 4 of every 5 are all right, Day 5 is new material (balancing B: polyatomic ions and harder cases). Fewer: another balancing practice before Day 5. Reteach by the item most often missed:'], { after: 40 }),
    P([{ bold: 'Item 1: ' }, 'Day 3 board frame 1 (count; conservation of mass) and today’s Trial 2.'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 2: ' }, 'Day 3 board frame 2 (coefficient, never subscript).'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 3: ' }, 'Day 3 board frame 3 (recount; two coefficients that meet at 6).'], { indent: 360, after: 20 })];
  return save([page(c)], file('key'));
}

/* ---------------- run sheet ---------------- */
function run() {
  const rows = [['Clock', 'Up', 'Do', 'Watch for'],
    ['0:00–7:00', 'Live quiz, set 5-2 (if not played on Day 3).', 'Review game as students walk in.', 'Who picks “change the subscripts.”'],
    ['7:00–10:00', 'Board frame 0 (#lesson=reactions4).', 'Goggles. Groups of 2 or 3. Show the bottle and the tablet halves; hand out the lab sheet.', 'Open the tablet packets at the station, not before.'],
    ['10:00–25:00', 'Lab: Sealed or Open?', 'Trial 1, then Trial 2, then the opening. Lab questions 1 to 5 at the bench.', 'Groups that leave the cap or the tablet off the balance for the before mass.'],
    ['25:00–29:00', 'Board frame 1.', 'Each group calls out its three changes; write them in the grid. Count C and O on the tablet equation together.', '“The sealed bottle lost a little.” Within 0.1 g is the same.'],
    ['29:00–44:00', 'Practice sheet; board frame 2 for two quick rounds first.', 'Two whiteboard rounds, then alone: review, concepts, crack the code. Set B to students who finish; it has no label.', 'A decoy letter in the message: ask which item it came from.'],
    ['44:00–50:00', 'Board frame 3. Exit slips.', 'Alone, silent. Collect at the bell.', 'Do not review the answers; the slips decide Day 5.']];
  const c = [P([{ bold: 'Unit 5, Day 4: practice run sheet' }], { size: 30, after: 60 }),
    P(['Conservation of mass and balancing (5.3). A lab, then paper. Board: ', { i: 'chemistry/whiteboard/index.html#lesson=reactions4' }], { after: 100, size: 20 }),
    grid(rows, [1300, 2400, 4000, 3100], { rowH: 600, size: 18 }),
    P([{ bold: 'Split. ' }, 'About 21 minutes alone (sheet, exit), 15 in groups (lab), 14 whole class (quiz, briefing, debrief, rounds).'], { after: 60, before: 100, size: 20 }),
    P([{ bold: 'Why a bottle and not a zip bag. ' }, 'A zip bag puffs up as the gas forms. A bigger bag pushes aside more air and the balance reads it a few tenths of a gram light, about as much as the gas weighs. A capped soda bottle does not swell, so the sealed mass really stays the same. If you prefer bags, use ½ teaspoon of baking soda and 10 mL of vinegar, and tell students a loss under 0.3 g counts as “the same.”'], { after: 60, size: 20 }),
    P([{ bold: 'Safety. ' }, 'Goggles. Use a soda bottle (made for pressure), not a thin water bottle. Half a tablet only. Open the cap slowly, pointed away from faces. The fizzy water goes down the sink.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run short. ' }, 'Cut review items 1 to 3, then sheet item 6. Never cut the exit slip.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run long. ' }, 'Skip the whiteboard rounds; go straight to the sheet after the debrief.'], { after: 60, size: 20 }),
    P([{ bold: 'The 4-of-5 decision. ' }, 'If 4 of every 5 slips are all right, Day 5 is the balancing B notes. Fewer: another practice round (the key lists where to reteach each item).'], { after: 60, size: 20 })];
  return save([page(c)], file('run-sheet'));
}

/* ---------------- materials ---------------- */
function materials() {
  const rows = [['Item', 'For each group', 'For 5 groups', 'Where'],
    ['Digital balance, 0.1 g or better (0.01 g is best)', '1', '5', 'Lab'],
    ['Effervescent antacid tablets (Alka-Seltzer Original)', '1 tablet (two halves)', '1 box of 12', 'Pharmacy'],
    ['Empty plastic soda bottle with its cap, 16 to 20 oz, label off', '1', '5 (plus spares)', 'Recycling'],
    ['Clear plastic cup, 9 oz', '1', '5', 'Classroom'],
    ['Graduated cylinder, 100 mL (or a marked cup)', '1', '5', 'Lab'],
    ['Tap water', '200 mL', '', 'Sink'],
    ['Goggles, paper towels, a tray', '1 set', '5 sets', 'Classroom']];
  const c = [P([{ bold: 'Unit 5, Day 4: materials and prep' }], { size: 30, after: 80 }), grid(rows, [4600, 2000, 1800, 2400], { size: 19 }),
    P([{ bold: 'The day before' }], { size: 24, before: 160, after: 40 }),
    P(['Rinse the bottles and let them dry. Check every cap screws on tight. Try one sealed trial yourself: the bottle should feel firm, the mass should not change, and opening it should drop the mass by a few tenths of a gram.'], { size: 20, after: 30, indent: 200 }),
    P(['Zero (tare) each balance. If a balance reads only to 1 g, pair two groups at a 0.1 g balance instead.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Clean-up' }], { size: 24, before: 160, after: 40 }),
    P(['Liquids down the sink. Bottles can be rinsed and kept for Day 6 or next year.'], { size: 20, after: 30, indent: 200 })];
  return save([page(c)], file('materials'));
}
({ sheet, lab, setb: setB, slips, key, run, materials })[MODE]();
