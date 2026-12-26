// Unit 5 Day 5 Cornell notes: balancing B (groups as units, odd numbers, lone element last). Day 1 layout and chemistry look.
// Run: python3 figs.py; node make.js; node make.js key
const path = require('path');
const KEY = process.argv[2] === 'key';
const FIG = process.env.FIG_OUT || '/tmp/u5fig/d5/';
const K = require('../lib/kit')({ key: KEY, fig: FIG });
const OUT = process.env.DOC_OUT || path.join(__dirname, '../..');
const { P, gap, ans, img, row, full, cueHead, cueQ, term, chk, trio, frame, header, cutLine, notesBody, page, save, W, AlignmentType, Table, TableRow, TableCell, WidthType, borders, ShadingType } = K;

function countTab(rows) {
  const cw = [700, 560, 560], c = (t, i, head) => new TableCell({ width: { size: cw[i], type: WidthType.DXA }, borders, margins: { top: 20, bottom: 20, left: 60, right: 60 }, shading: head ? { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' } : undefined, children: [P(t, { size: 18, after: 0, al: AlignmentType.CENTER })] });
  return new Table({ width: { size: 1820, type: WidthType.DXA }, columnWidths: cw, rows: [new TableRow({ children: [c([{ bold: '' }], 0, 1), c([{ bold: 'left' }], 1, 1), c([{ bold: 'right' }], 2, 1)] }),
    ...rows.map(r => new TableRow({ height: { value: 300, rule: 'atLeast' }, children: [c([{ bold: r[0] }], 0), c([{ key: String(r[1]) }], 1), c([{ key: String(r[2]) }], 2)] }))] });
}
const coefLine = parts => P(parts.map(p => typeof p === 'number' ? { b: String(p), w: 3 } : p), { size: 19, after: 30 });
function work(rows, labels = true) {
  const cw = [1080, 1500], c = (t, i) => new TableCell({ width: { size: cw[i], type: WidthType.DXA }, borders, margins: { top: 20, bottom: 20, left: 50, right: 50 }, children: [P(t, { size: 17, after: 0 })] });
  return new Table({ width: { size: 2580, type: WidthType.DXA }, columnWidths: cw, rows: rows.map(r => new TableRow({ height: { value: 480, rule: 'atLeast' }, children: [c(labels ? [{ bold: r[0] }] : [], 0), c([{ key: r[1] }], 1)] })) });
}
const workBox = (lines) => new Table({ width: { size: 2580, type: WidthType.DXA }, columnWidths: [2580], rows: [new TableRow({ height: { value: 1950, rule: 'atLeast' }, children: [new TableCell({ width: { size: 2580, type: WidthType.DXA }, borders, margins: { top: 40, bottom: 40, left: 60, right: 60 }, children: lines.map(l => P([{ key: l }], { size: 17, after: 20 })).concat(KEY ? [] : [P([''])]) })] })] });

const hdr = header('Balancing Harder Equations', 'How do I balance an equation when it gets harder?',
  ['Count a polyatomic group as one unit when it stays the same on both sides.', 'Double the odd side when it meets a pair like O₂.', 'Balance a combustion equation: C, then H, then O last.']);
const start = row([P([{ bold: 'START' }], { size: 20, after: 40 }), cueQ('Think, Pair, Share')], [
  P(['A gas grill burns propane:  C₃H₈ + O₂ → CO₂ + H₂O.']),
  P([{ bold: 'How many O₂ molecules does one propane molecule need?     1   /   2   /   5   /   10' }], { before: 40, after: 60 }),
  P([{ bold: 'Think: ' }, 'Why do you think so?'], { after: 40 }), ...ans('5. Three CO₂ and four H₂O hold 6 + 4 = 10 O atoms, which is 5 O₂.', 2),
  P([{ bold: 'Pair: ' }, 'What did your partner predict, and why?'], { after: 40 }), ...gap(1),
  P([{ bold: 'Share: ' }, 'What did the class decide?'], { after: 40 }), ...gap(1)]);
const method = full([P([{ bold: 'THE METHOD' }], { after: 60 }), img('method', 7.1, 2.35, AlignmentType.CENTER)]);

const p1 = row([...cueHead('PART 1: GROUPS', 1), cueQ('What if a group of atoms moves together?'),
  term('Polyatomic ion', 'a group of atoms with a charge that stays together, like NO₃⁻ (nitrate) or SO₄²⁻ (sulfate).'),
  term('Parentheses', '(NO₃)₂ means two NO₃ groups: 2 N and 6 O.'),
  term('One unit', 'if a group is the same on both sides, count it like one element.'),
  ...chk('How many NO₃ groups are in 3Ca(NO₃)₂?', [], '3 × 2 = 6'),
  ...chk('In Na₂SO₄ + BaCl₂ → BaSO₄ + NaCl, may you count SO₄ as one unit? Why?', [], 'Yes: SO₄ is on both sides, unchanged.')], [
  img('p1_groups', 3.2, 1.0),
  P(['Count each element or group. Then add coefficients.'], { before: 30, after: 30 }),
  trio([['I do', 'CaCl₂ + AgNO₃ → AgCl + Ca(NO₃)₂', [countTab([['Ca', 1, 1], ['Cl', 2, 1], ['Ag', 1, 1], ['NO₃', 1, 2]]), coefLine([1, 'CaCl₂ + ', 2, 'AgNO₃ → ', 2, 'AgCl + ', 1, 'Ca(NO₃)₂'])]],
    ['We do', 'Na₂SO₄ + BaCl₂ → BaSO₄ + NaCl', [countTab([['Na', 2, 1], ['SO₄', 1, 1], ['Ba', 1, 1], ['Cl', 2, 1]]), coefLine([1, 'Na₂SO₄ + ', 1, 'BaCl₂ → ', 1, 'BaSO₄ + ', 2, 'NaCl'])]],
    ['You do', 'Pb(NO₃)₂ + KI → PbI₂ + KNO₃', [countTab([['Pb', 1, 1], ['NO₃', 2, 1], ['K', 1, 1], ['I', 1, 2]]), coefLine([1, 'Pb(NO₃)₂ + ', 2, 'KI → ', 1, 'PbI₂ + ', 2, 'KNO₃'])]]])]);

const p2 = row([...cueHead('PART 2: ODD? DOUBLE IT', 2), cueQ('What if one side is odd and the other comes in pairs?'),
  term('Pairs', 'O₂ always brings O in twos: 2, 4, 6, 8.'),
  term('Double it', 'when the other side has an odd number, put a 2 in front of it first. Then balance the rest.'),
  term('Whole numbers', 'a coefficient is never a fraction like 1½.'),
  ...chk('Why can you not get 3 oxygen atoms with a coefficient in front of O₂?', [], 'O₂ gives O in twos; 3 would need 1½ O₂. Double the other side instead.'),
  ...chk('Balance:  N₂ + O₂ → N₂O₅', [], '2N₂ + 5O₂ → 2N₂O₅')], [
  img('p2_pairs', 3.2, 1.18),
  P(['Al₂O₃ has 3 O, an odd number. O₂ only makes even numbers. Double the odd side first.'], { before: 30, after: 30 }),
  trio([['I do', 'Al + O₂ → Al₂O₃', [work([['Count', 'Al 1 | 2,  O 2 | 3 (odd)'], ['Double', '2Al₂O₃: O 6, Al 4'], ['Coefficient', '3O₂, then 4Al'], ['Check', '4Al + 3O₂ → 2Al₂O₃']])]],
    ['We do', 'P + O₂ → P₂O₅', [work([['Count', 'P 1 | 2,  O 2 | 5 (odd)'], ['Double', '2P₂O₅: O 10, P 4'], ['Coefficient', '5O₂, then 4P'], ['Check', '4P + 5O₂ → 2P₂O₅']])]],
    ['You do', 'Fe + O₂ → Fe₂O₃', [work([['', 'Fe 1 | 2,  O 2 | 3'], ['', '2Fe₂O₃: O 6, Fe 4'], ['', '3O₂, then 4Fe'], ['', '4Fe + 3O₂ → 2Fe₂O₃']], false)]]])]);

const p3 = row([...cueHead('PART 3: LONE ELEMENT LAST', 3), cueQ('Where do I start on a long one?'),
  term('Combustion', 'a fuel burns in O₂ and makes CO₂ and H₂O.'),
  term('Lone element', 'an element on its own, like O₂. Changing its coefficient changes nothing else, so do it last.'),
  term('Order', 'C first, then H, then O.'),
  ...chk('In C₃H₈ + 5O₂ → 3CO₂ + 4H₂O, how many O atoms are on the right?', [], '3 × 2 + 4 × 1 = 10'),
  ...chk('Why leave O₂ for last?', [], 'It is on its own, so its coefficient fixes O without changing C or H.')], [
  P(['Balance C, then H, then O. Recount at the end.'], { after: 30 }),
  trio([['I do', 'CH₄ + O₂ → CO₂ + H₂O', [work([['C', 'C 1 | 1: done'], ['H', 'H 4 | 2: 2H₂O'], ['O', 'O 2 | 4: 2O₂'], ['Check', 'CH₄ + 2O₂ → CO₂ + 2H₂O']])]],
    ['We do', 'C₃H₈ + O₂ → CO₂ + H₂O', [work([['C', 'C 3 | 1: 3CO₂'], ['H', 'H 8 | 2: 4H₂O'], ['O', 'O 2 | 10: 5O₂'], ['Check', 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O']])]],
    ['You do', 'C₂H₄ + O₂ → CO₂ + H₂O', [workBox(['C 2 | 1: 2CO₂', 'H 4 | 2: 2H₂O', 'O 2 | 6: 3O₂', 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O'])]]]),
  frame([P([{ bold: 'Assess your prediction' }], { after: 40 }),
    P(['My prediction was   ☐ right   ☐ wrong.   One propane molecule needs ', { b: '5', w: 5 }, ' O₂ molecules, because the products hold ', { b: '10', w: 5 }, ' O atoms.'], { after: 20 })])]);

const app = row([P([{ bold: 'APPLICATION' }], { size: 20, after: 40 }), cueQ('Why do burners and engines need air?')], [
  P(['A gas stove burns methane. A grill burns propane. A car burns gasoline. Each fuel needs many O₂ molecules for every fuel molecule.']),
  P([{ bold: 'Choose: ' }, 'pick one and finish the sentence.'], { after: 40 }),
  P(['A ', { b: 'grill', w: 8 }, ' has air holes because each fuel molecule needs ', { b: '5', w: 4 }, ' O₂ molecules to burn all the way to ', { b: 'CO₂ and H₂O', w: 12 }, '.'], { after: 20 }),
  ...(KEY ? [P([{ key: 'Stove: methane needs 2 O₂ (CH₄ + 2O₂ → CO₂ + 2H₂O). Car: gasoline needs even more (about 12 O₂ per molecule); not asked.' }], { size: 18 })] : [])]);

const ex3 = new Table({ width: { size: W - 240, type: WidthType.DXA }, columnWidths: [3280, 3280, 4000], rows: [new TableRow({ cantSplit: true, children:
  [['1 COUNT', 'Ag 1 | 1,  NO₃ 1 | 2,  Mg 1 | 1,  Cl 2 | 1'], ['2 COEFFICIENT', '2AgNO₃ fixes NO₃; 2AgCl fixes Ag and Cl.'], ['3 CHECK', '2AgNO₃ + MgCl₂ → 2AgCl + Mg(NO₃)₂']].map(([t, k], i) => new TableCell({ width: { size: i === 2 ? 4000 : 3280, type: WidthType.DXA }, borders, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [P([{ bold: t }], { after: 20 }), ...(KEY ? [P([{ key: k }], { size: 18 })] : gap(3))] })) })] });
const exit = full([P([{ bold: 'EXIT CHECK' }], { after: 60 }),
  P(['1.  How many oxygen atoms are in 2Ca(NO₃)₂?   ', { key: '2 × 2 × 3 = 12' }], { after: KEY ? 60 : 200 }),
  P(['2.  Balance:   N₂ + O₂ → N₂O₃   ', { key: '2N₂ + 3O₂ → 2N₂O₃' }], { after: KEY ? 60 : 240 }),
  P(['3.  Balance  AgNO₃ + MgCl₂ → AgCl + Mg(NO₃)₂,  one box at a time.'], { after: 50 }), ex3,
  P([{ bold: 'Summary. ' }, 'How do I balance an equation when it gets harder? Answer in two or three sentences. Use the words “group” and “double.”'], { before: 100, after: 30 }),
  ...ans('If a group like NO₃ is the same on both sides, I count it as one unit. If one side has an odd number against a pair like O₂, I double the odd side first. I save a lone element like O₂ for last and recount.', 3)]);

const rows = [start, method, p1, p2, p3, app, exit];
if (process.env.TWO_EXITS && !KEY) rows.push(cutLine(), exit);
save([page([...(KEY ? [P([{ bold: 'KEY' }], { size: 24 })] : []), hdr, new K.Paragraph({ children: [], spacing: { after: 80 } }), notesBody(rows)])], path.join(OUT, KEY ? 'day-05-balancing-b-notes-key.docx' : 'day-05-balancing-b-notes.docx'));
