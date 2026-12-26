// Unit 5 Day 6 practice: write and balance (5.2, 5.3). Domino loop in pairs, whiteboard rounds, sheet, exit.
// Run: node make.js sheet|setb|slips|key|run|dominoes   (writes into the unit folder)
const path = require('path');
const MODE = process.argv[2] || 'sheet';
const K = require('../lib/kit')({ key: MODE === 'key' });
const d = require('./data');
const OUT = process.env.DOC_OUT || path.join(__dirname, '../..');
const { P, H, ln, item, grid, kans, sheetHead, page, save, W, AlignmentType } = K;
const file = n => path.join(OUT, 'day-06-practice-' + n + '.docx');
const N = d.domino.length;
// printed order: a fixed shuffle so neighbors on the page are not neighbors in the loop; letter = printed position
const ORDER = [5, 0, 9, 3, 11, 7, 1, 10, 4, 8, 2, 6];
const LET = 'ABCDEFGHIJKL';
const letterOf = k => LET[ORDER.indexOf(k)];

/* ---------------- domino cards: 12 to a page, cut on the dashed lines ---------------- */
function dominoes() {
  const { Table, TableRow, TableCell, WidthType, BorderStyle, VerticalAlign } = K;
  const dash = { style: BorderStyle.DASHED, size: 8, color: '666666' }, dashB = { top: dash, bottom: dash, left: dash, right: dash };
  const card = k => { const prev = d.domino[(k + N - 1) % N]; return new TableCell({ width: { size: 5400, type: WidthType.DXA }, borders: dashB, margins: { top: 100, bottom: 100, left: 160, right: 160 }, verticalAlign: VerticalAlign.CENTER, children: [
    P([{ bold: LET[ORDER.indexOf(k)] }], { size: 16, after: 40, al: AlignmentType.RIGHT }),
    P([prev.eq], { size: 26, after: 120, al: AlignmentType.CENTER }),
    new K.Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 6, color: '0B7285', space: 4 } }, spacing: { before: 60, after: 0 }, children: K.runs([d.domino[k].q], 22), alignment: AlignmentType.CENTER })] }); };
  const rows = []; for (let i = 0; i < N; i += 2) rows.push(new TableRow({ cantSplit: true, height: { value: 2300, rule: 'atLeast' }, children: [card(ORDER[i]), card(ORDER[i + 1])] }));
  return save([page([new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [5400, 5400], rows })], 500)], file('dominoes'));
}

/* ---------------- the student sheet (two pages) ---------------- */
function sheet() {
  const c = [...sheetHead('Practice: Write and Balance'),
    H('Review', { before: 60 }),
    item(1, 'Two clear solutions are mixed. The liquid turns bright yellow and a yellow solid settles:  Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) + 2KNO₃(aq).  Name two signs of a chemical change. Which product is the solid?', { before: 140 }), ...ln(2),
    item(2, 'A sealed bag has a mass of 52.3 g before a reaction. What is its mass after? The same reaction in an open cup loses 0.4 g. Where did it go?', { before: 140 }), ...ln(2),
    item(3, 'How many oxygen atoms are in 3Mg(NO₃)₂?', { before: 140 }), ...ln(1),
    H('Concepts'),
    item(4, 'Two students balance  AgNO₃ + CaCl₂ → AgCl + Ca(NO₃)₂.'),
    P(['Dee:  2AgNO₃ + CaCl₂ → 2AgCl + Ca(NO₃)₂             Eli:  AgNO₃ + CaCl₂ → AgCl + CaNO₃'], { indent: 360, size: 21, after: 40 }),
    P(['Who is right? What did the other student do wrong?'], { indent: 360, after: 0 }), ...ln(2),
    item(5, 'A student writes  potassium + oxygen → potassium oxide  as  2K + O → K₂O.  It balances. What is wrong? Fix it.', { before: 140 }), ...ln(2),
    item(6, 'Why is  Al + O₂ → Al₂O₃  balanced as  4Al + 3O₂ → 2Al₂O₃  and not  2Al + 1½O₂ → Al₂O₃?', { before: 140 }), ...ln(2),
    H('Write and balance', { pageBreak: true, before: 0 }),
    P(['Formulas first. Then count, coefficient, check. Add states where the words give them.'], { after: 60 }),
    ...d.practice.flatMap((x, i) => [P([{ bold: String.fromCharCode(97 + i) + '.  ' }, x.text], { size: 21, after: 0, before: 60, keep: true }), ...ln(2, 160)]),
    item(7, d.finisher.text + ' Write and balance the equation.', { before: 200 }), ...ln(2, 200)];
  return save([page(c, 640)], file('sheet'));
}

function setB() {
  const c = [...sheetHead('Practice Set B: Write and Balance'),
    ...d.setB.flatMap((x, i) => [item(i + 1, x.text, { before: 200 }), ...ln(2, 200)]),
    item(5, '2H₂O has 4 H atoms and 2 O atoms. H₂O₂ has 2 H atoms and 2 O atoms. Use them to explain the difference between a coefficient and a subscript.', { before: 240 }), ...ln(3, 200)];
  return save([page(c)], file('sheet-b'));
}

const EXIT = [[d.exit[0].text + ' Write the formula equation with states, then balance it.', 2], ['Balance:   ' + d.exit[1].text, 1], ['Balance:   ' + d.exit[2].text, 1]];
function slips() {
  const { Table, TableRow, TableCell, WidthType, VerticalAlign } = K;
  const slip = () => [P([{ bold: 'Exit check' }, '      Name: ________________________'], { after: 100 }), ...EXIT.flatMap(([q, n], i) => [P([{ bold: (i + 1) + '.  ' }, q], { after: 30, before: 120 }), ...ln(n, 190)])];
  const cw = 5400, mk = () => new TableCell({ children: slip(), width: { size: cw, type: WidthType.DXA }, borders: K.thinB, margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: VerticalAlign.TOP });
  return save([page([new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [cw, cw], rows: [0, 1].map(() => new TableRow({ cantSplit: true, height: { value: 7100, rule: 'atLeast' }, children: [mk(), mk()] })) })], 500)], file('exit-slips'));
}

function key() {
  const perr = ['H₂O₂ for water; O for oxygen.', 'CaO₂ (copying the 2 from O₂).', 'LiN or Li₃N₂; 3Li + N₂ → Li₃N (no recount).', 'AlBr (charges not balanced); forgetting (l).', 'Balancing O before H.', 'KCl₂; forgetting I₂ is a pair.', 'Splitting PO₄ into P and O and losing count.', 'Forgetting the O already in C₂H₅OH: the right has 7 O, the fuel brings 1, so O₂ brings 6 (3O₂).'];
  const c = [P([{ bold: 'KEY' }], { size: 28, after: 20 }), P([{ bold: 'Practice: Write and Balance' }], { size: 30, after: 100 }),
    P([{ bold: 'Domino loop' }], { size: 24, before: 60 }),
    P(['Loop order by card letter: ' + d.domino.map((_, k) => letterOf(k)).join(' → ') + ' → back to ' + letterOf(0) + '. Each card’s top is the answer to the question on the card before it.'], { size: 20, after: 40 }),
    ...d.domino.map((x, k) => P([{ bold: letterOf(k) + '  ' }, x.q + '   ', { r: x.eq }], { size: 19, after: 10, indent: 200 })),
    P([{ bold: 'Review' }], { size: 24, before: 100 }),
    ...kans('1.', 'Color change (yellow) and a solid forms. PbI₂ is the solid (s).', 'Picking KNO₃ as the solid.'),
    ...kans('2.', '52.3 g: sealed, so mass is conserved. The 0.4 g left the cup as a gas.', '“The gas has no mass.”'),
    ...kans('3.', '3 × 2 × 3 = 18', '6 (ignoring the 3 in front) or 9 (ignoring the 2).'),
    P([{ bold: 'Concepts' }], { size: 24, before: 100 }),
    ...kans('4.', 'Dee. Eli changed the formula Ca(NO₃)₂ to CaNO₃, which is a subscript change (and not a real compound).', 'Choosing Eli because his has fewer numbers.'),
    ...kans('5.', 'Oxygen gas is O₂, not O. With O₂: 4K + O₂ → 2K₂O.', '2K + O₂ → K₂O₂.'),
    ...kans('6.', 'Coefficients count whole molecules, so they must be whole numbers. Doubling everything gives 4Al + 3O₂ → 2Al₂O₃.', '“1½ is fine because it balances.”'),
    P([{ bold: 'Write and balance' }], { size: 24, before: 100 }),
    ...d.practice.flatMap((x, i) => kans(String.fromCharCode(97 + i) + '.', x.eq, perr[i])),
    ...kans('7.', d.finisher.eq, 'Writing NO₂ as the only product; O₂ odd-even (5 O in N₂O₅).'),
    P([{ bold: 'Practice Set B' }], { size: 24, before: 100 }),
    ...d.setB.flatMap((x, i) => kans('B' + (i + 1) + '.', x.eq, ['', 'Keep SO₄ and OH as units: SO₄ 3 | 1, OH 2 | 3.', 'Odd 13: double the fuel.', 'C is the lone element: balance Fe and O first.'][i])),
    ...kans('B5.', 'A coefficient makes more molecules of the same substance (two waters). A subscript changes the substance itself (hydrogen peroxide).', ''),
    P([{ bold: 'Exit check: answers' }], { size: 24, before: 140 }),
    ...d.exit.map(x => x.eq).flatMap((e, i) => kans((i + 1) + '.', e, ['K + Cl → KCl; forgetting states.', '3Na + N₂ → Na₃N (no recount of N).', 'BaSO₄ + NaNO₃ with no 2.'][i])),
    P([{ bold: 'The 4-of-5 decision' }], { size: 24, before: 140 }),
    P(['Sort the slips into all three right and one or more missed. If 4 of every 5 are all right, Day 7 is Quiz 1 (5.1 to 5.3). Fewer: a review day before the quiz. Reteach by the item most often missed:'], { after: 40 }),
    P([{ bold: 'Item 1: ' }, 'Day 2 method box and board frame 2 (word to formula, pairs, states), then Day 3 board frame 2.'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 2: ' }, 'Day 3 board frame 3 (recount) and Day 5 board frame 2 (odd? double it).'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 3: ' }, 'Day 5 board frame 1 (groups as one unit).'], { indent: 360, after: 20 })];
  return save([page(c)], file('key'));
}

function run() {
  const rows = [['Clock', 'Up', 'Do', 'Watch for'],
    ['0:00–7:00', 'Live quiz, set 5-3 (if not played on Day 5).', 'Review game as students walk in.', 'Who still picks “change the subscript.”'],
    ['7:00–10:00', 'Board frame 0 (#lesson=reactions6).', 'Pairs. One envelope of 12 domino cards a pair. Find the card whose top answers the question below it; build one loop.', 'Pairs that match by guessing: ask them to balance the question first.'],
    ['10:00–20:00', 'Domino loop.', 'Walk the room. When a pair closes the loop, check two links against the key, then they start the sheet.', 'C₂H₆ and Ca(OH)₂ are the slow links; let pairs skip and come back.'],
    ['20:00–24:00', 'Board frame 1.', 'Whiteboard rounds A to F, all together. Covers off after each.', 'Single atoms for pairs (O, Cl, N).'],
    ['24:00–43:00', 'Practice sheet.', 'Alone. Set B to students who finish; it has no label.', 'Item e: balancing O before H. Item g: splitting PO₄.'],
    ['43:00–50:00', 'Board frame 2. Exit slips.', 'Alone, silent. Collect at the bell.', 'The slips decide whether Day 7 is the quiz.']];
  const c = [P([{ bold: 'Unit 5, Day 6: practice run sheet' }], { size: 30, after: 60 }),
    P(['Write and balance (5.2, 5.3). Pairs, then whole class, then alone. Board: ', { i: 'chemistry/whiteboard/index.html#lesson=reactions6' }], { after: 100, size: 20 }),
    grid(rows, [1300, 2300, 4100, 3100], { rowH: 600, size: 18 }),
    P([{ bold: 'Split. ' }, 'About 26 minutes alone (sheet, exit), 10 in pairs (dominoes), 14 whole class (quiz, rounds).'], { after: 60, before: 100, size: 20 }),
    P([{ bold: 'Prep. ' }, 'Print the domino page on card stock, one per pair. Cut on the dashed lines and put each set in an envelope. The letter in each card’s corner is only for checking with the key.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run short. ' }, 'Stop the dominoes at 18:00 and cut rounds to three. Cut sheet items 1 to 3 next. Never cut the exit slip.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run long. ' }, 'Ahead: pairs who finish the loop early write one new domino card for another pair.'], { after: 60, size: 20 }),
    P([{ bold: 'The 4-of-5 decision. ' }, 'If 4 of every 5 slips are all right, Day 7 is Quiz 1. Fewer: a review day first, reteaching the item most missed (the key lists where).'], { after: 60, size: 20 })];
  return save([page(c)], file('run-sheet'));
}
({ sheet, setb: setB, slips, key, run, dominoes })[MODE]();
