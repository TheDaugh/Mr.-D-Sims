// Unit 5 Day 3 Cornell notes: conservation of mass, balancing A (COUNT / COEFFICIENT / CHECK). Day 1 layout and chemistry look.
// Run: python3 figs.py; node make.js; node make.js key   (TWO_EXITS=1 prints the exit check twice on the student sheet)
const path = require('path');
const KEY = process.argv[2] === 'key';
const FIG = process.env.FIG_OUT || '/tmp/u5fig/d3/';
const K = require('../lib/kit')({ key: KEY, fig: FIG });
const OUT = process.env.DOC_OUT || path.join(__dirname, '../..');
const { P, gap, ans, img, kimg, row, full, cueHead, cueQ, term, chk, trio, frame, header, cutLine, notesBody, page, save, NOTE, W, AlignmentType, Table, TableRow, TableCell, WidthType, borders, ShadingType } = K;

// a small element | left | right count table; cells blank on the student sheet unless given
function countTab(rows, given = false) {
  const cw = [620, 560, 560], c = (t, i, head) => new TableCell({ width: { size: cw[i], type: WidthType.DXA }, borders, margins: { top: 20, bottom: 20, left: 60, right: 60 }, shading: head ? { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' } : undefined, children: [P(t, { size: 18, after: 0, al: AlignmentType.CENTER })] });
  return new Table({ width: { size: 1740, type: WidthType.DXA }, columnWidths: cw, rows: [new TableRow({ children: [c([{ bold: '' }], 0, 1), c([{ bold: 'left' }], 1, 1), c([{ bold: 'right' }], 2, 1)] }),
    ...rows.map(r => new TableRow({ height: { value: 300, rule: 'atLeast' }, children: [c([{ bold: r[0] }], 0), c(given ? [String(r[1])] : [{ key: String(r[1]) }], 1), c(given ? [String(r[2])] : [{ key: String(r[2]) }], 2)] }))] });
}
const yesno = yes => P([{ box: 'balanced', on: yes }, { box: 'not yet', on: !yes }], { size: 17, after: 20 });
// "__H₂ + __O₂ → __H₂O": coefficient blanks, key shows the number (1 shown as "1")
const coefLine = (parts) => P(parts.map(p => typeof p === 'number' ? { b: String(p), w: 3 } : p), { size: 20, after: 30 });

const hdr = header('Conservation of Mass and Balancing Equations', 'If atoms are never lost, how do I make both sides of an equation match?',
  ['State the law of conservation of mass.', 'Count each kind of atom on both sides of an equation.', 'Balance an equation with coefficients, never by changing subscripts.']);
const start = row([P([{ bold: 'START' }], { size: 20, after: 40 }), cueQ('Think, Pair, Share')], [
  P(['A fizzing tablet is dropped into a cup of water on a scale. Before: 152.0 g. When the fizzing stops: 151.4 g.']),
  P([{ bold: 'Where did the 0.6 g go?    it was destroyed   /   it left as a gas   /   it turned into heat' }], { before: 40, after: 60 }),
  P([{ bold: 'Think: ' }, 'Why do you think so?'], { after: 40 }), ...ans('It left as a gas (carbon dioxide) into the air. The atoms still exist; they just left the cup.', 2),
  P([{ bold: 'Pair: ' }, 'What did your partner predict, and why?'], { after: 40 }), ...gap(1),
  P([{ bold: 'Share: ' }, 'What did the class decide?'], { after: 40 }), ...gap(1)]);
const method = full([P([{ bold: 'THE METHOD' }], { after: 60 }), img('method', 7.1, 2.35, AlignmentType.CENTER)]);

// PART 1: COUNT
const p1 = row([...cueHead('PART 1: COUNT', 1), cueQ('Does each side have the same atoms?'),
  term('Law of conservation of mass', 'atoms are not made or destroyed in a reaction, so the mass before equals the mass after.'),
  term('Balanced equation', 'the same number of each kind of atom on both sides.'),
  term('Counting atoms', 'coefficient × subscript. In 2H₂O there are 2 × 2 = 4 H.'),
  ...chk('In 2NH₃, how many hydrogen atoms are there?', [], '2 × 3 = 6'),
  ...chk('A sealed jar holds 80.0 g before a reaction. Nothing gets in or out. What does it hold after?', [], '80.0 g: mass is conserved.')], [
  P(['Count each element on both sides. Is it balanced?'], { after: 30 }),
  trio([['I do', 'H₂ + O₂ → H₂O', [kimg('p1_ido', 1.7, 1.65), countTab([['H', 2, 2], ['O', 2, 1]]), yesno(false)]],
    ['We do', 'Na + Cl₂ → NaCl', [kimg('p1_wedo', 1.7, 1.65), countTab([['Na', 1, 1], ['Cl', 2, 1]]), yesno(false)]],
    ['You do', 'CH₄ + 2O₂ → CO₂ + 2H₂O', [P(['Use coefficient × subscript.'], { size: 18, after: 30 }), countTab([['C', 1, 1], ['H', 4, 4], ['O', 4, 4]]), yesno(true)]]]),
  frame([P([{ bold: 'Assess your prediction' }], { after: 40 }),
    P(['My prediction was   ☐ right   ☐ wrong.   The 0.6 g left the cup as ', { b: 'a gas (CO₂)', w: 12 }, '.'], { after: 40 }),
    P(['The atoms were not destroyed. In a sealed container, the mass ', { b: 'stays the same', w: 14 }, '. This is the law of ', { b: 'conservation of mass', w: 18 }, '.'], { after: 20 })])]);

// PART 2: COEFFICIENT
const p2 = row([...cueHead('PART 2: COEFFICIENT', 2), cueQ('How do I fix a side that is short?'),
  term('Coefficient', 'the big number in front. It adds whole molecules.'),
  term('Subscript', 'the small number. Changing it makes a different substance, so never change it.'),
  ...chk('A student “balances” H₂ + O₂ → H₂O by writing H₂ + O₂ → H₂O₂. What is wrong?', [], 'They changed a subscript. H₂O₂ is hydrogen peroxide, not water. Use 2H₂ + O₂ → 2H₂O.'),
  ...chk('In 3Cl₂, which number is the coefficient?', ['A. 3     B. 2'], 'A')], [
  P(['Why not change the small number? The formula would name a different substance.'], { after: 20 }), img('p2_subs', 2.9, 1.18),
  P(['Put a coefficient in each blank. A 1 counts too.'], { before: 40, after: 30 }),
  trio([['I do', [''], [coefLine([2, 'H₂ + ', 1, 'O₂ → ', 2, 'H₂O']), img('p2_ido', 1.7, 1.65)]],
    ['We do', ['Draw the after box.'], [coefLine([2, 'Na + ', 1, 'Cl₂ → ', 2, 'NaCl']), kimg('p2_wedo', 1.7, 1.65)]],
    ['You do', ['Draw both boxes.'], [coefLine([2, 'Mg + ', 1, 'O₂ → ', 2, 'MgO']), kimg('p2_you', 1.7, 1.65)]]])]);

// PART 3: CHECK: a work table per example
function work(rows) { // rows: [label, eq, counts]
  const cw = [1080, 1500], c = (t, i) => new TableCell({ width: { size: cw[i], type: WidthType.DXA }, borders, margins: { top: 20, bottom: 20, left: 50, right: 50 }, children: [P(t, { size: 17, after: 0 })] });
  return new Table({ width: { size: 2580, type: WidthType.DXA }, columnWidths: cw, rows: rows.map(r => new TableRow({ height: { value: 520, rule: 'atLeast' }, children: [c([{ bold: r[0] }], 0), c(r[1] === null ? [] : [{ key: r[1] }], 1)] })) });
}
const p3 = row([...cueHead('PART 3: CHECK', 3), cueQ('How do I know I am done?'),
  term('Recount', 'after every new coefficient, count every element again.'),
  term('Lowest whole numbers', 'if every coefficient divides by the same number, divide.'),
  term('A coefficient of 1', 'is not written.'),
  ...chk('Is 4H₂ + 2O₂ → 4H₂O done?', [], 'It balances, but divide by 2: 2H₂ + O₂ → 2H₂O.'),
  ...chk('Balanced or not yet?  CH₄ + O₂ → CO₂ + 2H₂O', [], 'Not yet: O is 2 on the left, 4 on the right. Make it 2O₂.')], [
  P(['Count, add one coefficient, recount. Repeat until every element matches.'], { after: 30 }),
  trio([['I do', 'N₂ + H₂ → NH₃', [work([['Count', 'N 2 | 1,  H 2 | 3'], ['Coefficient', '2NH₃: N 2 | 2, H 2 | 6'], ['Coefficient', '3H₂: H 6 | 6'], ['Check', 'N₂ + 3H₂ → 2NH₃']])]],
    ['We do', 'Al + Br₂ → AlBr₃', [work([['Count', 'Al 1 | 1,  Br 2 | 3'], ['Coefficient', '3Br₂ and 2AlBr₃: Br 6 | 6'], ['Coefficient', '2Al: Al 2 | 2'], ['Check', '2Al + 3Br₂ → 2AlBr₃']])]],
    ['You do', 'H₂ + Cl₂ → HCl', [work([['Count', 'H 2 | 1,  Cl 2 | 1'], ['Coefficient', '2HCl: H 2 | 2, Cl 2 | 2'], ['Coefficient', 'none needed'], ['Check', 'H₂ + Cl₂ → 2HCl']])]]])]);

const app = row([P([{ bold: 'APPLICATION' }], { size: 20, after: 40 }), cueQ('Why do some things gain mass and others lose it?')], [
  P(['A log burns to a small pile of ash: it gets lighter. An iron nail rusts: it gets heavier.']),
  P(['Rusting:  4Fe + 3O₂ → 2Fe₂O₃.   Burning wood gives off carbon dioxide and water vapor.'], { after: 40 }),
  P([{ bold: 'Choose: ' }, 'pick the log or the nail and finish the sentence.'], { after: 40 }),
  P(['The ', { b: 'nail', w: 8 }, ' gets ', { b: 'heavier', w: 8 }, ' because atoms of ', { b: 'oxygen', w: 10 }, ' from the air ', { b: 'join it', w: 12 }, '. No atoms are made or lost.'], { after: 20 }),
  ...(KEY ? [P([{ key: 'Or: the log gets lighter because atoms of carbon, hydrogen and oxygen leave as gases (CO₂ and H₂O).' }], { size: 18 })] : [])]);

const ex3 = new Table({ width: { size: W - 240, type: WidthType.DXA }, columnWidths: [2400, 2400, 2400, 3360], rows: [new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: 2400, type: WidthType.DXA }, borders: K.nob, children: [img('exit_pic', 1.6, 1.55)] }),
  ...[['1 COUNT', 'Ca 1 | 1,  O 2 | 1. O is short.'], ['2 COEFFICIENT', '2CaO, then 2Ca: Ca 2 | 2, O 2 | 2.'], ['3 CHECK', '2Ca + O₂ → 2CaO. Lowest whole numbers.']].map(([t, k], i) => new TableCell({ width: { size: i === 2 ? 3360 : 2400, type: WidthType.DXA }, borders, margins: { top: 50, bottom: 50, left: 100, right: 100 }, children: [P([{ bold: t }], { after: 20 }), ...(KEY ? [P([{ key: k }], { size: 18 })] : gap(3))] }))] })] });
const exit = full([P([{ bold: 'EXIT CHECK' }], { after: 60 }),
  P(['1.  Why can you not balance an equation by changing H₂O to H₂O₂?   ', { key: 'That changes a subscript: H₂O₂ is a different substance (hydrogen peroxide).' }], { after: KEY ? 60 : 240 }),
  P(['2.  Calcium burns in oxygen:  Ca + O₂ → CaO.  The picture shows the particles. Balance it, one box at a time.'], { after: 50 }), ex3,
  P([{ bold: 'Summary. ' }, 'If atoms are never lost, how do I make both sides of an equation match? Answer in two or three sentences. Use the words “coefficient” and “conserved.”'], { before: 100, after: 30 }),
  ...ans('Mass is conserved because atoms are only rearranged, so each element must have the same count on both sides. I count each element, then put coefficients in front to add whole molecules, never changing a subscript, and recount.', 3)]);

const rows = [start, method, p1, p2, p3, app, exit];
if (process.env.TWO_EXITS && !KEY) rows.push(cutLine(), exit);
save([page([...(KEY ? [P([{ bold: 'KEY' }], { size: 24 })] : []), hdr, new K.Paragraph({ children: [], spacing: { after: 80 } }), notesBody(rows)])], path.join(OUT, KEY ? 'day-03-balancing-notes-key.docx' : 'day-03-balancing-notes.docx'));
