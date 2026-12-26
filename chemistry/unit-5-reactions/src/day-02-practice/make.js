// Unit 5 Day 2 practice: evidence stations + word equations to formula equations.
// Run: node make.js sheet|setb|slips|key|run|stations|materials   (writes into the unit folder)
const path = require('path');
const MODE = process.argv[2] || 'sheet';
const K = require('../lib/kit')({ key: MODE === 'key' });
const d = require('./data');
const OUT = process.env.DOC_OUT || path.join(__dirname, '../..');
const { P, H, ln, item, gap, grid, frame, kans, sheetHead, page, save, W, AlignmentType } = K;
const file = n => path.join(OUT, 'day-02-practice-' + n + '.docx');
const SIGNS = ['gas', 'color', 'solid', 'temperature', 'light'];
const ticks = () => [SIGNS.map(s => ({ box: s }))].flat();

const STATIONS = [
  { id: 'A', name: 'Foam', signs: 'gas, temperature (warm)', kind: 'chemical', why: 'Bubbles of a new gas (oxygen) and the cup warms; the foam keeps growing.',
    kit: ['3% hydrogen peroxide in a labeled bottle', 'dry yeast and a ½ teaspoon', 'dish soap', 'clear plastic cups', '20 mL measuring cup', 'tray, waste tub, paper towels'],
    steps: ['Put a clear cup on the tray. Pour in 20 mL of hydrogen peroxide.', 'Add one drop of dish soap. Swirl.', 'Add ½ teaspoon of yeast. Swirl once, then let go.', 'Watch for one minute. Touch the outside of the cup.', 'Pour the foam into the waste tub and rinse the cup.'],
    eq: 'hydrogen peroxide → water + oxygen', note: 'The yeast speeds the change up. It is not used up, so it is not in the equation.',
    labels: ['Hydrogen peroxide 3%', 'Yeast', 'Dish soap', 'Waste'] },
  { id: 'B', name: 'Cloud', signs: 'solid (a white cloud forms)', kind: 'chemical', why: 'Two clear liquids make a white solid that was not there before.',
    kit: ['cup labeled Solution 1: Epsom salt in water', 'cup labeled Solution 2: washing soda in water', 'two plastic droppers', 'clear plastic cups', 'waste tub, paper towels'],
    steps: ['Look at Solution 1 and Solution 2. Are they clear or cloudy?', 'Put 20 drops of Solution 1 in a clear cup.', 'Add 20 drops of Solution 2. Do not stir.', 'Watch for 30 seconds. Hold the cup up to the light.', 'Pour it into the waste tub and rinse the cup.'],
    eq: 'MgSO₄(aq) + Na₂CO₃(aq) → MgCO₃(s) + Na₂SO₄(aq)', note: 'Epsom salt is MgSO₄. Washing soda is Na₂CO₃.',
    labels: ['Solution 1: Epsom salt', 'Solution 2: washing soda', 'Waste'] },
  { id: 'C', name: 'Color', signs: 'color', kind: 'chemical', why: 'The purple juice turns pink with vinegar and green with baking soda: new substances form.',
    kit: ['red cabbage juice in a labeled bottle', 'vinegar in a dropper bottle', 'baking soda water in a dropper bottle', 'three small clear cups', 'waste tub, paper towels'],
    steps: ['Pour cabbage juice into three cups, about 1 cm deep. Leave cup 1 alone.', 'Add 10 drops of vinegar to cup 2. Swirl.', 'Add 10 drops of baking soda water to cup 3. Swirl.', 'Put the three cups side by side on white paper and compare.', 'Pour them into the waste tub and rinse the cups.'],
    eq: '', note: 'The juice reacts with vinegar and with baking soda. Each makes a new colored substance.',
    labels: ['Red cabbage juice', 'Vinegar', 'Baking soda water', 'Waste'] },
  { id: 'D', name: 'Hot and cold', signs: 'temperature (both)', kind: 'hand warmer chemical, cold pack physical', why: 'Both change temperature. Only the hand warmer makes a new substance (rust); the cold pack only dissolves.',
    kit: ['a hand warmer opened at the start of class', 'one new instant cold pack per group', 'the pack’s box or label'],
    steps: ['Feel the hand warmer. It was opened at the start of class.', 'Squeeze the cold pack hard until you hear the inner bag pop. Shake it.', 'Feel the cold pack after 30 seconds.', 'Read both equations below.', 'Leave the packs at the station. Do not open them.'],
    eq: ['Hand warmer:   4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)', 'Cold pack:   NH₄NO₃(s) → NH₄NO₃(aq)'], note: 'Fe₂O₃ is rust. NH₄NO₃ is the white solid inside the cold pack.',
    labels: [] },
];

/* ---------------- the student sheet (two pages) ---------------- */
function recordTable() {
  const rows = [['Station', 'Signs I saw', 'New substance?', 'Chemical or physical?']];
  for (const s of STATIONS) {
    const sub = s.id === 'D' ? [['D  Hand warmer'], ['D  Cold pack']] : [[s.id + '  ' + s.name]];
    for (const r of sub) rows.push([[{ bold: r[0] }], ticks(), [{ box: 'yes' }, { box: 'no' }], [{ box: 'chemical' }, { box: 'physical' }]]);
  }
  return grid(rows, [1900, 4700, 1900, 2300], { rowH: 680, size: 19 });
}
function sheet() {
  const c = [...sheetHead('Practice: Signs of Change and Writing Equations'),
    H('Stations', { before: 60 }),
    P(['Do the steps on each station card. Tick every sign you see, then decide.'], { after: 60 }), recordTable(),
    item(1, 'The hand warmer and the cold pack both changed temperature. Only one is a chemical change. Which one, and how does its equation show it?', { before: 160 }), ...ln(3),
    item(2, 'At Station B, which product is the white cloud? Which part of the equation tells you?', { before: 160 }), ...ln(2),
    H('Review'),
    item(3, ['Look at  2Mg(s) + O₂(g) → 2MgO(s).  Name the reactants. What state is the product in?'], { before: 160 }), ...ln(2),
    item(4, 'In 3CO₂, how many molecules are there? How many oxygen atoms in all?', { before: 160 }), ...ln(1),
    item(5, 'Write the formula for calcium chloride. Name the compound Na₂O.', { before: 160 }), ...ln(2),
    H('Word equation to formula equation', { pageBreak: true, before: 0 }),
    frame([P([{ bold: '1  Formulas.  ' }, 'Each name becomes a formula. Seven elements come in pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂. Ionic: the charges cancel. Molecular: the prefixes give the numbers.'], { size: 20, after: 40 }),
      P([{ bold: '2  Places.  ' }, 'Reactants on the left, products on the right. A + between substances. The arrow means “makes.”'], { size: 20, after: 40 }),
      P([{ bold: '3  States.  ' }, '(s) solid,  (l) liquid,  (g) gas,  (aq) dissolved in water.'], { size: 20, after: 60 }),
      P([{ bold: 'Example.  ' }, d.example.text], { size: 20, after: 20 }),
      P(['Na(s)  +  Cl₂(g)  →  NaCl(s)'], { size: 24, after: 20, al: AlignmentType.CENTER }),
      P([{ i: 'These are skeleton equations: formulas only, no big numbers in front yet.' }], { size: 18, after: 0 })], W - 200, 'E6FCF5'),
    item(6, 'Who is right? For hydrogen gas, Jordan writes H. Sam writes H₂. Explain.', { before: 140 }), ...ln(1),
    item(7, 'A student writes  aluminum + oxygen → aluminum oxide  as  Al + O → AlO.  Find the two mistakes and fix them.'), ...ln(2),
    item(8, 'Write each as a formula equation. Add states where the words give them.', { before: 140 }),
    ...d.practice.flatMap((x, i) => [P([{ bold: String.fromCharCode(97 + i) + '.  ' }, x.text], { size: 21, after: 0, indent: 360, keep: true }), ...ln(1, 160)]),
    item(9, [d.finisher.text + ' Write the formula equation. Then count each element on both sides. Which elements do not match?'], { before: 140 }), ...ln(3)];
  return save([page(c, 640)], file('sheet'));
}

/* ---------------- set B: its own sheet, no labels ---------------- */
function setB() {
  const c = [...sheetHead('Practice Set B: Writing Equations'),
    P(['Write each as a formula equation with states.'], { before: 60 }),
    ...d.setB.flatMap((x, i) => [item(i + 1, x.text, { before: 160 }), ...ln(1, 200)]),
    item(5, 'Write this equation as a sentence in words, with the states:   Mg(s) + Cl₂(g) → MgCl₂(s)', { before: 160 }), ...ln(2, 200),
    item(6, 'A classmate says the cold pack was a chemical change because it got cold. Use the equation  NH₄NO₃(s) → NH₄NO₃(aq)  to answer.', { before: 200 }),
    P([{ bold: 'Claim: ' }], { indent: 360, after: 0 }), ...ln(1, 200),
    P([{ bold: 'Evidence: ' }], { indent: 360, after: 0 }), ...ln(2, 200),
    P([{ bold: 'Reasoning: ' }], { indent: 360, after: 0 }), ...ln(2, 200)];
  return save([page(c)], file('sheet-b'));
}

/* ---------------- exit slips: four to a page ---------------- */
const EXIT = [
  ['Which one is a chemical change? Name the sign that tells you.', ['A. Butter melts in a pan.', 'B. Milk and lemon juice make white lumps.', 'C. A puddle dries up.']],
  ['In  Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g),  name the reactants. Which product is a gas?', []],
  [d.exit.text + ' Write the formula equation.', []]];
function slips() {
  const { Table, TableRow, TableCell, WidthType, VerticalAlign } = K;
  const slip = () => [P([{ bold: 'Exit check' }, '      Name: ________________________'], { after: 100 }),
    ...EXIT.flatMap(([q, o], i) => [P([{ bold: (i + 1) + '.  ' }, q], { after: 30, before: 60 }), ...o.map(x => P([x], { size: 20, after: 0, indent: 300 })), ...ln(i === 0 ? 1 : 2, 190)])];
  const cw = 5400, mk = () => new TableCell({ children: slip(), width: { size: cw, type: WidthType.DXA }, borders: K.thinB, margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: VerticalAlign.TOP });
  const t = new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [cw, cw], rows: [0, 1].map(() => new TableRow({ cantSplit: true, height: { value: 7100, rule: 'atLeast' }, children: [mk(), mk()] })) });
  return save([page([t], 500)], file('exit-slips'));
}

/* ---------------- the key ---------------- */
function key() {
    const c = [P([{ bold: 'KEY' }], { size: 28, after: 20 }), P([{ bold: 'Practice: Signs of Change and Writing Equations' }], { size: 30, after: 100 }),
    P([{ bold: 'Stations' }], { size: 24, before: 60 }),
    grid([['Station', 'Signs', 'Decision and evidence'], ...STATIONS.map(s => [s.id + ' ' + s.name, s.signs, s.kind + '. ' + s.why])], [1700, 2600, 6500], { size: 19 }),
    ...kans('1.', 'The hand warmer. Its equation has a new substance on the right (Fe₂O₃, rust) that was not on the left. The cold pack has the same formula on both sides, NH₄NO₃: only its state changes, (s) to (aq).', '“Cold means chemical.” A temperature change is a clue, not proof.'),
    ...kans('2.', 'MgCO₃. The (s) after it says it is the solid; every other substance is (aq).', 'Pointing at a reactant, or at Na₂SO₄.'),
    P([{ bold: 'Review' }], { size: 24, before: 100 }),
    ...kans('3.', 'Reactants: Mg and O₂. The product MgO is a solid (s).', 'Calling MgO a reactant; reading 2 as part of the formula.'),
    ...kans('4.', '3 molecules; 3 × 2 = 6 oxygen atoms.', 'Answering 2 (only the subscript) or 5 (adding).'),
    ...kans('5.', 'CaCl₂ (Ca²⁺ needs two Cl⁻). Sodium oxide.', 'CaCl; “disodium oxide.”'),
    P([{ bold: 'Word equation to formula equation' }], { size: 24, before: 100 }),
    ...kans('6.', 'Sam. Hydrogen is one of the seven elements that come in pairs, so hydrogen gas is H₂.', 'Writing every element as a single atom.'),
    ...kans('7.', 'Oxygen gas is O₂, not O. Aluminum oxide is Al₂O₃ (Al³⁺ and O²⁻), not AlO.  Al + O₂ → Al₂O₃.', 'Fixing only one; changing to AlO₂.'),
    P([{ bold: '8.' }], { before: 70, after: 20 }), ...d.practice.map((x, i) => P([{ r: String.fromCharCode(97 + i) + '.  ' + x.eq }], { indent: 360, after: 10 })),
    P([{ i: 'Likely error: ' }, 'single atoms for the pairs (Cl, Br, N, I); ionic formulas whose charges do not cancel (CaN, AlBr); adding big numbers early. In g the prefixes give the numbers.'], { after: 30, indent: 360, size: 20 }),
    ...kans('9.', d.finisher.eq + '.  ' + d.finisher.counts + '. H and O do not match yet; carbon does. The next lesson fixes this.', 'Counting the O in CO₂ and H₂O separately and stopping.'),
    P([{ bold: 'Practice Set B' }], { size: 24, before: 100 }),
    ...d.setB.flatMap((x, i) => kans('B' + (i + 1) + '.', x.eq, ['Li₃N is three Li⁺ for one N³⁻; writing LiN.', 'Missing the prefixes: PCl₃ and PCl₅.', 'Writing O instead of O₂.', 'Ba²⁺ and S²⁻ cancel one to one: BaS, not Ba₂S₂.'][i])),
    ...kans('B5.', 'Solid magnesium reacts with chlorine gas to make solid magnesium chloride.', 'Leaving out the states.'),
    ...kans('B6.', 'Claim: physical. Evidence: the formula is NH₄NO₃ on both sides; only (s) becomes (aq). Reasoning: no new substance formed, and a temperature change is only a clue.', 'Using the cold as the evidence.'),
    P([{ bold: 'Exit check: answers' }], { size: 24, before: 140 }),
    ...kans('1.', 'B. A solid forms (the lumps): a new substance.', 'A, from “it changes.”'),
    ...kans('2.', 'Zn and HCl. H₂ is the gas (g).', 'Naming ZnCl₂ as the gas.'),
    ...kans('3.', d.exit.eq, 'O instead of O₂; NaO instead of Na₂O.'),
    P([{ bold: 'The 4-of-5 decision' }], { size: 24, before: 140 }),
    P(['Sort the slips into all three right and one or more missed. If 4 of every 5 slips are all right, Day 3 is new material (conservation of mass and balancing). Fewer than that: another practice round before Day 3. Reteach by the item most often missed:'], { after: 40 }),
    P([{ bold: 'Item 1: ' }, 'Day 1 notes, Part 1 (the five signs) and Part 2 (same particles or new ones).'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 2: ' }, 'Day 1 notes, Part 3 (reactants, products, states).'], { indent: 360, after: 20 }),
    P([{ bold: 'Item 3: ' }, 'Today’s method box on the sheet (diatomic elements and ionic charges), board frame 2.'], { indent: 360, after: 20 })];
  return save([page(c)], file('key'));
}

/* ---------------- the teacher run sheet ---------------- */
function run() {
  const rows = [['Clock', 'Up', 'Do', 'Watch for'],
    ['0:00–6:00', 'Live quiz, set 5-1 (Day 1).', 'Review game as students walk in. It covers the signs and reading an equation.', 'Who misses “bubbles always prove a chemical change.” Pair them up at stations.'],
    ['6:00–9:00', 'Board frame 0 (#lesson=reactions2).', 'Goggles on. Groups of 2 or 3. Four stations, 4 minutes each, move on the signal. Hand out the sheet.', 'Open the hand warmers now so they are warm by Station D.'],
    ['9:00–27:00', 'Stations A to D.', 'Rotate every 4 minutes with 30 seconds to move and wipe up. Fill the table on page 1 at the station.', 'Station D: students who tick “chemical” for the cold pack. Ask: is there a new substance?'],
    ['27:00–31:00', 'Board frame 1.', 'Debrief: hand warmer and cold pack equations side by side; Station B, circle the (s). Students answer items 1 and 2.', '“Temperature change means chemical.” Say: a clue, not proof.'],
    ['31:00–34:00', 'Board frame 2.', 'Work the method box example (sodium and chlorine) on the board. Say “skeleton equation” and write it in green.', 'Cl instead of Cl₂.'],
    ['34:00–45:00', 'Sheet, items 3 to 9.', 'Alone. Walk the room; items 7 and 8 show the most. Set B to students who finish; it has no label.', 'Item 8d: CaN. Item 8f: AlBr. Item 8h: KCl₂.'],
    ['45:00–50:00', 'Board frame 3. Exit slips.', 'Slips on paper, alone, silent. Collect at the bell.', 'Do not review the answers; the slips decide Day 3.']];
  const c = [P([{ bold: 'Unit 5, Day 2: practice run sheet' }], { size: 30, after: 60 }),
    P(['Signs of change and word equations (5.1, 5.2). Hands-on stations, then paper. Board: ', { i: 'chemistry/whiteboard/index.html#lesson=reactions2' }], { after: 100, size: 20 }),
    grid(rows, [1300, 2300, 4100, 3100], { rowH: 600, size: 18 }),
    P([{ bold: 'Split. ' }, 'About 25 minutes alone (sheet, exit), 18 in groups (stations), 7 whole class (quiz, debrief). The stations run longer than a usual practice day because they are the day’s evidence for 5.1.'], { after: 60, before: 100, size: 20 }),
    P([{ bold: 'Words students meet today. ' }, '“Skeleton equation” (teacher says it, frame 2). “Diatomic” is not needed; the sheet says “come in pairs.” Yeast is a helper that speeds the change up; it is not in the equation.'], { after: 60, size: 20 }),
    P([{ bold: 'More groups than stations. ' }, 'Set up a second Station A or D; both are the quickest to copy. With three groups, run A, B and D and show C as a 1-minute demo in the debrief.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run short. ' }, 'Cut sheet items 3 to 5 (review) first, then 8g and 8h. Never cut the exit slip.'], { after: 60, size: 20 }),
    P([{ bold: 'If you run long. ' }, 'Drop to 3½ minutes a station. The debrief must stay: it is where the cold pack gets settled.'], { after: 60, size: 20 }),
    P([{ bold: 'Safety. ' }, 'Goggles at every station. Hydrogen peroxide (3%) and washing soda sting eyes: rinse with water. No tasting. Hand warmers and cold packs stay sealed. Everything goes down the sink with water, except the packs (trash).'], { after: 60, size: 20 }),
    P([{ bold: 'The 4-of-5 decision. ' }, 'If 4 of every 5 slips are all right, Day 3 is the conservation of mass and balancing notes. Fewer: reteach the item most missed (the key lists where), then go on.'], { after: 60, size: 20 })];
  return save([page(c)], file('run-sheet'));
}

/* ---------------- station cards: one page each, container labels to cut at the bottom ---------------- */
function stations() {
  const { Table, TableRow, TableCell, WidthType, BorderStyle } = K;
  const dash = { style: BorderStyle.DASHED, size: 6, color: '777777' }, dashB = { top: dash, bottom: dash, left: dash, right: dash };
  const labels = ls => !ls.length ? [] : [P(['✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'], { size: 14, before: 200, after: 80 }),
    new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: Array(ls.length).fill(Math.floor(W / ls.length)), rows: [new TableRow({ height: { value: 1100, rule: 'atLeast' }, children: ls.map(l => new TableCell({ width: { size: Math.floor(W / ls.length), type: WidthType.DXA }, borders: dashB, verticalAlign: K.VerticalAlign.CENTER, children: [P([{ bold: l }], { size: 26, al: AlignmentType.CENTER, after: 0 })] })) })] })];
  const secs = STATIONS.map((s, i) => page([
    P([{ bold: 'Station ' + s.id + ': ' + s.name }], { size: 56, after: 160 }),
    P([{ bold: 'At this station' }], { size: 32, after: 60 }), ...s.kit.map(k => P(['•  ' + k], { size: 28, after: 40, indent: 200 })),
    P([{ bold: 'Steps' }], { size: 32, before: 240, after: 60 }), ...s.steps.map((t, j) => P([{ bold: (j + 1) + '.  ' }, t], { size: 30, after: 120, indent: 200 })),
    P([{ bold: 'Record' }], { size: 32, before: 240, after: 60 }),
    P(['Tick every sign you see in your table. Decide: is there a new substance?'], { size: 28, after: 60, indent: 200 }),
    ...(s.eq ? [P([{ bold: s.eq.push ? 'The equations' : 'The equation' }], { size: 32, before: 240, after: 60 }), ...[].concat(s.eq).map(e => P([e], { size: 32, after: 80, indent: 200 }))] : []),
    P([{ i: s.note }], { size: 26, after: 60, indent: 200, before: s.eq ? 0 : 240 }),
    P([{ bold: 'Goggles on. Nothing goes in your mouth.' }], { size: 28, before: 240, after: 0 }),
    ...labels(s.labels)]));
  return save(secs, file('stations'));
}

/* ---------------- materials list ---------------- */
function materials() {
  const rows = [['Station', 'Item', 'For 5 groups', 'Where'],
    ['A Foam', '3% hydrogen peroxide', '1 bottle (16 oz); 20 mL a group', 'Pharmacy'],
    ['A Foam', 'Dry yeast (quick-rise)', '2 packets or a small jar', 'Grocery'],
    ['A Foam', 'Dish soap', 'a few drops', 'Classroom'],
    ['B Cloud', 'Epsom salt (magnesium sulfate)', '1 small bag', 'Pharmacy'],
    ['B Cloud', 'Washing soda (sodium carbonate), e.g. Arm & Hammer Super Washing Soda', '1 box', 'Grocery, laundry aisle (not baking soda)'],
    ['B Cloud', 'Plastic droppers', '2', 'Lab'],
    ['C Color', 'Red cabbage', '¼ head', 'Grocery'],
    ['C Color', 'White vinegar; baking soda', 'small amounts', 'Grocery'],
    ['C Color', 'Two dropper bottles (or cups with droppers)', '2', 'Lab'],
    ['D Hot and cold', 'Air-activated hand warmers (iron powder)', '1 a group, plus 1', 'Pharmacy, sporting goods'],
    ['D Hot and cold', 'Instant cold packs (ammonium nitrate; check the label)', '1 a group', 'Pharmacy'],
    ['All', 'Clear plastic cups (9 oz), trays, waste tub, paper towels, goggles', '~40 cups', 'Classroom']];
  const c = [P([{ bold: 'Unit 5, Day 2: materials and prep' }], { size: 30, after: 80 }), grid(rows, [1700, 4600, 2300, 2200], { size: 19 }),
    P([{ bold: 'The day before' }], { size: 24, before: 160, after: 40 }),
    P([{ bold: 'Solution 1. ' }, '1 tablespoon Epsom salt stirred into 100 mL warm tap water.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Solution 2. ' }, '1 tablespoon washing soda stirred into 100 mL warm tap water. Try 20 drops of each in a cup: a white cloud should form at once. If faint, add more of each solid.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Cabbage juice. ' }, 'Chop ¼ red cabbage, cover with hot tap water for 15 minutes, strain into a bottle. It keeps in a fridge for about 3 days.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Baking soda water. ' }, '1 teaspoon baking soda in 100 mL water.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Test the foam. ' }, 'Yeast older than its date foams slowly. Try one cup the day before.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Start of class' }], { size: 24, before: 160, after: 40 }),
    P(['Open one hand warmer for each Station D group and leave it at the station. Print the station cards (one page each), cut the labels from the bottom and tape them to the containers.'], { size: 20, after: 30, indent: 200 }),
    P([{ bold: 'Clean-up' }], { size: 24, before: 160, after: 40 }),
    P(['Liquids go down the sink with plenty of water. Hand warmers and cold packs go in the trash sealed.'], { size: 20, after: 30, indent: 200 })];
  return save([page(c)], file('materials'));
}
({ sheet, setb: setB, slips, key, run, stations, materials })[MODE]();
