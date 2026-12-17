/* SPEC (chemistry Unit 4, Day 8): Naming Molecules and Bond Types. The lesson page, the key PDFs and the unit tests all read this one file.
   A fully independent visual-tutorial lesson (SPEC.tutorial, the calculus 4.x model): no huddle, no teacher talk. Tabs: Start (with the trailer), Warm-up, Predict, Concept (pictures + questions),
   I do (problems worked on a board, move by move), You do (generated problems), Practice (endless), Check, Wrap-up. Notes fill in from the student's own work.
   The anchor is Day 8's Cornell notes (four parts: prefixes, name and formula, three kinds of bond, sea of electrons) and nothing beyond them.
   Prefixes run mono to penta. Every generated item comes from chemistry/shared/naming.js, so a name, a formula and a bond kind can never disagree. */
(function (root) {
  'use strict';
  var N = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('../shared/naming.js') : root.NAMING;
  var pick = function (r, arr) { return arr[Math.floor(r() * arr.length)]; };
  var shuffle = function (r, arr) { var a = arr.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  /* mix: options (the first is right) and a message per option; returns shuffled options, the right index and the messages in the new order */
  function mix(r, opts, msgs) { var order = shuffle(r, opts.map(function (_, i) { return i; })); return { options: order.map(function (i) { return opts[i]; }), answer: order.indexOf(0), why: order.map(function (i) { return msgs && msgs[i] ? msgs[i] : ''; }) }; }
  var M = function (f, nf, s, ns) { return [f, nf, s, ns]; };
  var find = function (f) { return N.MOLS.filter(function (m) { return N.formula(m) === f; })[0]; };
  var BANDS = {
    1: ['CO₂', 'SO₂', 'SO₃', 'NF₃', 'OF₂'],
    2: ['CO', 'NO', 'NO₂', 'PCl₃', 'NI₃', 'CS₂', 'CO₂', 'SO₃'],
    3: ['N₂O', 'N₂O₃', 'CO', 'NO₂', 'PBr₃', 'SO₂', 'NF₃'],
    4: ['N₂O', 'N₂O₃', 'CCl₄', 'PCl₅', 'CO', 'NI₃', 'PBr₃', 'CS₂']
  };
  var molFor = function (b, r) { return find(pick(r, BANDS[Math.min(b, 4)])); };

  /* ----- skill: name ----- */
  function nameItem(b, r) {
    var m = molFor(b, r), right = N.name(m), cand = [['monoFirst', 'Mono- is never used on the first element.'], ['noSecondPrefix', 'The second element always gets a prefix, even for one atom.'], ['swap', 'Match each prefix to the element right after it.'], ['noIde', 'The second element ends in -ide.']], opts = [right], msgs = [''];
    cand.forEach(function (c) { var o = {}; o[c[0]] = true; var n = N.nameWith(m, o); if (opts.indexOf(n) < 0 && opts.length < 4) { opts.push(n); msgs.push(c[1]); } });
    var mx = mix(r, opts, msgs), real = m[4] && b <= 2 ? N.formula(m) + ' is ' + m[4] + '. ' : '';
    return { type: 'choice', prompt: real + 'What is the name of ' + N.formula(m) + '?', options: mx.options, answer: mx.answer, why: mx.why,
      hint: 'Step card: (1) count each atom, (2) say the first element (a prefix only if it has more than one atom), (3) say the second with its prefix and -ide. First step: ' + N.formula(m) + ' has ' + m[1] + ' ' + N.NAME[m[0]] + ' and ' + m[3] + ' ' + N.NAME[m[2]] + '. Same move: ' + (N.formula(m) === 'CO₂' ? 'SO₃ is one sulfur and three oxygen, so sulfur trioxide.' : 'CO₂ is one carbon and two oxygen, so carbon dioxide.'),
      worked: N.formula(m) + ' has ' + m[1] + ' ' + N.NAME[m[0]] + ' and ' + m[3] + ' ' + N.NAME[m[2]] + '. So the name is ' + right + '.' };
  }
  /* ----- skill: formula ----- */
  function formulaItem(b, r) {
    var m = molFor(b, r), right = N.formula(m), alt = [[M(m[0], m[3], m[2], m[1]), 'The prefix goes with the element right after it. Read the prefix before each element name.'], [M(m[0], 1, m[2], 1), 'A prefix says how many atoms. Read each prefix.'], [M(m[0], m[1], m[2], m[3] + 1), 'Check the prefix on the second element.'], [M(m[0], m[1] + 1, m[2], m[3]), 'Check the first element: no prefix means 1.']], opts = [right], msgs = [''];
    alt.forEach(function (a) { var f = N.formula(a[0]); if (opts.indexOf(f) < 0 && opts.length < 4) { opts.push(f); msgs.push(a[1]); } });
    var mx = mix(r, opts, msgs);
    return { type: 'choice', prompt: 'What is the formula for ' + N.name(m) + '?', options: mx.options, answer: mx.answer, why: mx.why,
      hint: 'Step card: (1) read the prefix before each element, (2) a prefix is the subscript of the element right after it, (3) no prefix on the first element means 1. First step: here the first element is ' + N.NAME[m[0]] + '. Same move: ' + (N.formula(m) === 'N₂O₃' ? 'carbon disulfide has di- on sulfur, so CS₂.' : 'dinitrogen trioxide has di- on nitrogen and tri- on oxygen, so N₂O₃.'),
      worked: 'The prefix goes with the element after it. No prefix on the first element means 1. ' + N.name(m) + ' is ' + right + '.' };
  }
  /* ----- skill: bond ----- */
  var BOND = [
    { b: 1, f: 'NaCl' }, { b: 1, f: 'KF' }, { b: 1, f: 'MgO' }, { b: 1, f: 'H₂O' }, { b: 1, f: 'CO₂' }, { b: 1, f: 'HCl' }, { b: 1, f: 'Cu' }, { b: 1, f: 'Fe' }, { b: 1, f: 'Al' },
    { b: 2, f: 'CaCl₂' }, { b: 2, f: 'LiBr' }, { b: 2, f: 'HI' }, { b: 2, f: 'H₂S' }, { b: 2, f: 'SO₂' }, { b: 2, f: 'Mg' }, { b: 2, f: 'Au' }, { b: 2, f: 'Na' },
    { b: 3, f: 'Na₂S' }, { b: 3, f: 'AlCl₃' }, { b: 3, f: 'Al₂O₃' }, { b: 3, f: 'NF₃' }, { b: 3, f: 'PCl₃' }, { b: 3, f: 'CCl₄' }, { b: 3, f: 'Zn' }, { b: 3, f: 'Ag' }
  ];
  var KIND = { ionic: 'Ionic', covalent: 'Covalent', metallic: 'Metallic' };
  function bondItem(b, r) {
    var pool = BOND.filter(function (x) { return x.b === Math.min(b, 3) || (b >= 4 && x.b >= 2); }), it = pick(r, pool), k = N.bond(it.f), els = N.parts(it.f).map(function (p) { return p[0]; });
    var tag = els.map(function (e) { return e + ' is a ' + (N.METALS[e] ? 'metal' : 'nonmetal'); }).join(', ');
    var msg = { ionic: 'Metal plus nonmetal is ionic. Check each element in the table.', covalent: 'Two nonmetals share electrons: covalent. Check each element in the table.', metallic: 'A metal on its own is metallic. Check each element in the table.' };
    var wrongMsg = { ionic: 'There is a metal and a nonmetal here, so the bond is ionic.', covalent: 'Both are nonmetals, so the atoms share electrons. A word like sulfur or oxygen in the name does not make it ionic.', metallic: 'Metallic is for a metal alone. This one has more than one kind of element.' };
    var opts = ['Ionic', 'Covalent', 'Metallic'], ans = opts.indexOf(KIND[k]), why = opts.map(function (o, i) { return i === ans ? '' : (k === 'metallic' ? msg.metallic : wrongMsg[k]); });
    return { type: 'choice', fixed: true, prompt: 'What kind of bond holds ' + it.f + ' together?', options: opts, answer: ans, why: why,
      hint: 'Step card: (1) list the elements, (2) call each a metal or a nonmetal, (3) metal + nonmetal is ionic, nonmetal + nonmetal is covalent, a metal alone is metallic. First step: ' + els.join(' and ') + '. Same move: ' + (it.f === 'KF' ? 'HCl is two nonmetals, so covalent.' : 'KF is a metal and a nonmetal, so ionic.'),
      worked: it.f + ': ' + tag + '. ' + msg[k].replace(' Check each element in the table.', '') };
  }
  /* ----- skill: sea ----- */
  var SEA = [
    { b: 1, q: 'A copper wire carries electricity. What moves through it?', right: 'The free electrons of the sea', wrong: ['The copper atoms, flowing along the wire', 'The positive copper ions', 'The protons'], msg: ['The atoms stay in place. The free electrons are what move.', 'The ions stay in place. Only the free electrons move.', 'Protons stay in the nucleus.'] },
    { b: 1, q: 'What is the sea of electrons?', right: 'The valence electrons of a metal, free to move through all of it', wrong: ['The electrons shared by two nonmetals', 'Water between metal atoms', 'The electrons stuck on one ion'], msg: ['That is a covalent bond. In a metal, the electrons are not tied to one pair of atoms.', 'There is no water. The sea is the metal’s own valence electrons.', 'The sea electrons are free to move through the whole metal.'] },
    { b: 2, q: 'Why can a metal be bent without breaking?', right: 'The ions slide past each other and the sea stays around them', wrong: ['The electrons leave when it bends', 'Metals have no bonds at all', 'Each atom bonds to only one neighbor'], msg: ['The sea stays around the ions, so the metal holds together.', 'A metal has the metallic bond: ions held by the sea.', 'Each ion sits in the same sea as all the others.'] },
    { b: 2, q: 'When metal atoms give up their valence electrons to the sea, what are the atoms left as?', right: 'Positive ions', wrong: ['Negative ions', 'Neutral atoms', 'Molecules'], msg: ['Losing electrons makes the charge positive.', 'They gave up electrons, so they are no longer neutral.', 'There are no molecules in a metal. There are ions in a sea.'] },
    { b: 3, q: 'Aluminum foil and table salt are both solids. Salt cracks when you bend it, but foil does not. What is different?', right: 'In salt, sliding puts like charges side by side. In foil, the sea stays around the sliding ions.', wrong: ['Salt has no electrons', 'Foil has no ions', 'Salt’s atoms are lighter'], msg: ['Every atom has electrons.', 'Foil is made of positive ions in a sea of electrons.', 'Mass is not the reason. Look at the charges.'] }
  ];
  function seaItem(b, r) {
    var pool = SEA.filter(function (x) { return x.b === Math.min(b, 3) || (b >= 4 && x.b >= 2); }), it = pick(r, pool), mx = mix(r, [it.right].concat(it.wrong), [''].concat(it.msg));
    return { type: 'choice', prompt: it.q, options: mx.options, answer: mx.answer, why: mx.why,
      hint: 'Step card: (1) a metal is positive ions in a sea of free electrons, (2) the electrons move, the ions stay, (3) ions can slide and the sea stays around them. First step: which part of the metal is free to move? Same move: a sheet of tin bends because its ions slide and the sea stays around them.',
      worked: 'A metal is positive ions in a sea of free electrons. ' + it.right + '.' };
  }

  var PANTRY = [['Table salt', 'NaCl', 'Sodium is a metal and chlorine is a nonmetal: ionic.'], ['Aluminum foil', 'Al', 'Aluminum is a metal on its own: metallic.'], ['Dry ice', 'CO₂', 'Carbon and oxygen are both nonmetals: covalent.'], ['Copper wire', 'Cu', 'Copper is a metal on its own: metallic.'], ['Water', 'H₂O', 'Hydrogen and oxygen are both nonmetals: covalent.'], ['Road salt', 'CaCl₂', 'Calcium is a metal and chlorine is a nonmetal: ionic.']];
  var SO3 = M('S', 1, 'O', 3), N2O = M('N', 2, 'O', 1), N2O3 = M('N', 2, 'O', 3), NF3 = M('N', 1, 'F', 3);
  var Q = function (prompt, options, answer, why, traps, hint) { var o = { type: 'choice', prompt: prompt, options: options, answer: answer, why: why }; if (traps) o.traps = traps; if (hint) o.hint = hint; return o; };

  var SPEC = {
    id: 'day-08-naming', course: 'chem', unit: 'Unit 4 · Trends, Bonding and Naming', title: '4.8 · Naming Molecules and Bond Types',
    selfPaced: true, math: false,
    trailer: { href: 'naming-trailer.html', label: 'Watch the trailer: naming molecules and bond types', length: 'about 100 seconds' },
    question: 'How do we name a molecular compound, and how do the elements in a substance tell us which kind of bond holds it together?',
    targets: ['I can name a molecular compound with prefixes.', 'I can write a formula from a name.', 'I can tell the bond from the elements: ionic, covalent or metallic.', 'I can use the sea of electrons to explain why metals conduct and bend.'],
    tabs: ['Warm-up', 'Predict', 'Concept (pictures)', 'I do (watch)', 'You do', 'Practice', 'Check', 'Wrap-up'],
    buildTarget: 'I can name a compound, write its formula and tell its bond.',
    checkSkills: [0, 2],

    concepts: [
      { title: 'Prefixes', points: ['A prefix tells how many atoms: mono 1, di 2, tri 3, tetra 4, penta 5.', 'Never put mono on the first element.', 'The second element ends in -ide.'], eq: 'N₂O = dinitrogen monoxide' },
      { title: 'Name and formula', points: ['A prefix is the subscript of the element right after it.', 'No prefix on the first element means 1.'], eq: 'dinitrogen trioxide = N₂O₃' },
      { title: 'Three kinds of bond', points: ['Metal + nonmetal: ionic.', 'Nonmetal + nonmetal: covalent.', 'A metal alone: metallic.'], eq: 'Mg metallic · HI covalent · KF ionic' },
      { title: 'Sea of electrons', points: ['A metal’s valence electrons are free to move through all of it.', 'The atoms are left as positive ions.', 'Free electrons carry current; sliding ions let it bend.'], eq: 'positive ions in a sea of electrons' }
    ],

    review: [
      { id: 'W1', title: 'Charge of an ion', prompt: 'A magnesium atom loses 2 electrons. What charge does the ion have?', options: ['2+', '2−', '0', '1+'], answer: 0, why: 'Losing electrons makes the ion positive. Two lost means 2+.' },
      { id: 'W2', title: 'Who gains electrons', prompt: 'Which kind of atom gains electrons to make a negative ion?', options: ['A nonmetal', 'A metal', 'A noble gas', 'Neither'], answer: 0, why: 'Nonmetals gain electrons to fill their outer shell, so they become negative.' },
      { id: 'W3', title: 'A covalent bond', prompt: 'In a covalent bond, the two atoms…', options: ['share electrons', 'give electrons away for good', 'sit in a sea of electrons', 'share protons'], answer: 0, why: 'A covalent bond is a shared pair of electrons.' }
    ],

    predicts: [
      { id: 'P1', title: 'What does di- say?', prompt: 'Dry ice is CO₂. Its name is carbon dioxide. What do you think the di- tells us?', options: ['There are 2 oxygen atoms', 'There are 2 kinds of atoms', 'There is a double bond', 'The gas is cold'], answer: 0, why: 'A prefix tells how many atoms. Di- means 2, so CO₂ has 2 oxygen atoms.' },
      { id: 'P2', title: 'Foil and salt', prompt: 'Aluminum foil bends and does not crack. Table salt cracks when it is hit. What do you think is different inside them?', options: ['In foil the atoms can slide and stay held together; in salt they cannot', 'Foil has no atoms', 'Salt is lighter', 'Nothing is different inside'], answer: 0, why: 'In a metal the atoms slide while a sea of electrons keeps them together. In salt, sliding puts like charges side by side and the crystal cracks.' }
    ],

    tutorial: {
      moves: ['Count each atom', 'Name the first element (no mono)', 'Say the second with its prefix and -ide'],
      concept: { title: 'Names, formulas and bonds', target: 'I can name a molecular compound, write its formula and tell which bond holds a substance.', frames: [
        { head: 'Same two elements, two different gases', show: 'atoms', st: { title: 'CO₂', groups: [['C', 1], ['O', 2]] }, guide: 'A bag of atoms: dry ice, CO₂. The label under each group says how many atoms of that element.',
          say: 'Dry ice and the fizz in soda is CO₂. A carbon monoxide alarm detects CO. Both are only carbon and oxygen. The name tells them apart.',
          ask: { type: 'choice', prompt: 'How many oxygen atoms are in one CO₂?', options: ['2', '1', '3', '0'], answer: 0, why: 'The subscript 2 says two oxygen atoms. One carbon has no subscript.' } },
        { head: 'A prefix counts atoms', show: 'prefixes', st: { hi: 2 }, guide: 'The number of atoms on the left, the prefix in the middle, an example on the right. The gold row is di-.',
          say: 'A prefix is the start of a name that tells how many atoms. Di- means 2. Tri- means 3.',
          ask: { type: 'choice', prompt: 'What does the prefix tri- tell us?', options: ['There are 3 atoms of that element', 'There are 3 kinds of atoms', 'There are 3 bonds', 'It is the third element'], answer: 0, why: 'A prefix counts atoms of the element right after it. Tri- means 3.' } },
        { head: 'Read the formula, then say it', show: 'atoms', st: { title: 'NF₃', groups: [['N', 1], ['F', 3]], tags: true, name: 'nitrogen trifluoride' }, guide: 'One nitrogen and three fluorine atoms. The red label over each group is the prefix.',
          say: 'Say the first element, then the second with its prefix and -ide. NF₃ is nitrogen trifluoride.',
          ask: { type: 'choice', prompt: 'Which prefix goes on fluorine in NF₃?', options: ['tri-', 'di-', 'mono-', 'no prefix'], answer: 0, why: 'There are three fluorine atoms, so tri-.' } },
        { head: 'Leave mono off the first', show: 'atoms', st: { title: 'SO₃', groups: [['S', 1], ['O', 3]], tags: true, name: 'sulfur trioxide' }, guide: 'One sulfur, three oxygen. The first group shows no prefix.',
          say: 'One sulfur atom gets no prefix. We never write mono- on the first element.',
          ask: { type: 'choice', prompt: 'What is the name of SO₃?', options: ['sulfur trioxide', 'monosulfur trioxide', 'sulfur oxide', 'sulfur trioxygen'], answer: 0, why: 'No prefix on the first element, tri- on the second, and oxygen becomes oxide.', traps: { 1: 'Mono- is never used on the first element.', 2: 'The second element needs a prefix to say how many.', 3: 'The second element ends in -ide: oxide.' } } },
        { head: 'One atom of the second element still gets mono', show: 'prefixes', st: { hi: 1, ends: true }, guide: 'The gold row is mono-. The little table shows how the second element changes its ending to -ide.',
          say: 'The second element always gets a prefix, even for one atom. Mono and oxide join as monoxide.',
          ask: { type: 'choice', prompt: 'N₂O has two nitrogen atoms and one oxygen atom. What is its name?', options: ['dinitrogen monoxide', 'nitrogen monoxide', 'dinitrogen oxide', 'mononitrogen dioxide'], answer: 0, why: 'Di- on nitrogen for two atoms, mono- on oxide for one atom: dinitrogen monoxide (laughing gas).', traps: { 1: 'There are two nitrogen atoms, so the first element needs di-.', 2: 'The second element always gets a prefix, even for one atom.', 3: 'The prefixes are on the wrong elements.' } } },
        { head: 'From a name back to a formula', show: 'atoms', st: { title: 'N₂O₃', groups: [['N', 2], ['O', 3]], tags: true, name: 'dinitrogen trioxide' }, guide: 'Read the prefix over each group and write that number as the subscript.',
          say: 'A prefix gives the subscript of the element right after it. A missing prefix on the first element means 1.',
          ask: { type: 'choice', prompt: 'What is the formula for dinitrogen trioxide?', options: ['N₂O₃', 'N₃O₂', 'NO₃', 'N₂O₂'], answer: 0, why: 'Di- is on nitrogen and tri- is on oxygen: N₂O₃.', traps: { 1: 'The prefix goes with the element after it. Di- is on nitrogen.', 2: 'Dinitrogen has two nitrogen atoms, not one.', 3: 'Tri- means 3 oxygen atoms.' } } },
        { head: 'Three kinds of bond', show: 'sorter', st: { f: 'NaCl' }, guide: 'The chips tell you whether each element is a metal or a nonmetal. The gold row is the rule that fits.',
          say: 'Look at what the substance is made of. A metal and a nonmetal: ionic. Two nonmetals: covalent. A metal alone: metallic.',
          ask: { type: 'choice', prompt: 'NaCl is a metal and a nonmetal. What bond holds it?', options: ['Ionic', 'Covalent', 'Metallic'], answer: 0, why: 'Metal plus nonmetal is ionic.', fixed: true } },
        { head: 'Two nonmetals', show: 'sorter', st: { f: 'H₂S' }, guide: 'Both chips say nonmetal, so the gold row is covalent.',
          say: 'Hydrogen and sulfur are both nonmetals. The word sulfur does not make it ionic.',
          ask: { type: 'choice', prompt: 'What bond holds H₂S?', options: ['Covalent', 'Ionic', 'Metallic'], answer: 0, fixed: true, why: 'Two nonmetals share electrons: covalent.', traps: { 1: 'Ionic needs a metal. Hydrogen and sulfur are both nonmetals.', 2: 'Metallic is for a metal alone.' } } },
        { head: 'A metal alone', show: 'sorter', st: { f: 'Al' }, guide: 'One chip: a metal, with nothing else. The gold row is metallic.',
          say: 'Aluminum foil is only aluminum atoms. A metal on its own has the metallic bond.',
          ask: { type: 'choice', prompt: 'What bond holds the atoms of aluminum foil together?', options: ['Metallic', 'Ionic', 'Covalent'], answer: 0, fixed: true, why: 'A metal alone: metallic.' } },
        { head: 'Real things from home', show: 'sorter', st: {}, guide: 'The three rules again. Use them on each thing in the list.',
          say: 'Sort six real things. Look at the elements in each formula first.',
          ask: { type: 'custom', custom: 'pantry', items: PANTRY, prompt: 'Which bond holds each thing together?', why: 'Metal plus nonmetal: ionic. Two nonmetals: covalent. A metal alone: metallic.' } },
        { head: 'A metal is a sea of electrons', show: 'sea', st: { mode: 'metal', battery: true }, guide: 'Blue circles are positive ions. Yellow dots are the sea of electrons. Press Connect a battery.',
          say: 'Each metal atom gives up its valence electrons to a shared sea. The atoms are left as positive ions.',
          ask: { type: 'choice', prompt: 'A current flows through aluminum foil. What moves?', options: ['The free electrons in the sea', 'The aluminum atoms along the foil', 'The positive ions', 'The protons'], answer: 0, why: 'The atoms stay in place. The free electrons in the sea are what move.', traps: { 1: 'The atoms stay in place. The free electrons move.', 2: 'The ions stay in place. Only the electrons are free to move.', 3: 'Protons stay in the nucleus.' } } },
        { head: 'Why a metal bends', show: 'sea', st: { mode: 'metal' }, guide: 'Slide the top row to the right. The sea of electrons stays around the ions.',
          say: 'The ions slide past each other and the sea stays around them. The metal bends without breaking.',
          ask: { type: 'choice', prompt: 'Why can foil be bent without breaking?', options: ['The ions slide and the sea stays around them', 'The electrons leave the metal', 'Foil has no bonds', 'The atoms are very small'], answer: 0, why: 'The sea keeps holding the ions as they slide.', traps: { 1: 'The sea stays around the ions.', 2: 'Foil has the metallic bond.', 3: 'Size is not the reason. Look at what the sea does.' } } },
        { head: 'Salt is different', show: 'sea', st: { mode: 'salt' }, guide: 'Positive and negative ions alternate. Slide the top row past the halfway mark.',
          say: 'In salt the ions alternate. Slide a row and like charges end up side by side. They push apart and the crystal cracks.',
          ask: { type: 'choice', prompt: 'After the top row slides one ion, which charges sit side by side?', options: ['Like charges', 'Opposite charges', 'No charges', 'Electrons only'], answer: 0, why: 'Like charges push apart, so the crystal cracks. A metal’s sea keeps it together.' } }
      ] },
      ido: { target: 'I can watch two names, one formula and two common slips worked, move by move.',
        problem: 'Name NF₃.',
        frames: [
          { head: 'Count each atom', move: 'Move 1 · Count each atom', show: 'atoms', st: { title: 'NF₃', groups: [['N', 1], ['F', 3]] }, guide: 'The formula NF₃ drawn as atoms.',
            say: 'Read the subscripts. No subscript means 1.', work: ['Atoms: 1 N, 3 F'],
            ask: { type: 'choice', prompt: 'How many atoms of each are in NF₃?', options: ['1 nitrogen, 3 fluorine', '3 nitrogen, 1 fluorine', '1 nitrogen, 1 fluorine', '3 nitrogen, 3 fluorine'], answer: 0, why: 'No subscript on N means 1. The 3 is on F.' } },
          { head: 'Name the first element', move: 'Move 2 · Name the first element (no mono)', show: 'atoms', st: { title: 'NF₃', groups: [['N', 1], ['F', 3]], tags: true }, guide: 'The first group has one atom, so it shows no prefix.',
            say: 'One atom of the first element: just its name.', work: ['First: nitrogen'],
            ask: { type: 'choice', prompt: 'What do we write for the first element?', options: ['nitrogen', 'mononitrogen', 'dinitrogen', 'nitride'], answer: 0, why: 'One atom: no prefix. Never mono- on the first element.' } },
          { head: 'Say the second with its prefix and -ide', move: 'Move 3 · Say the second with its prefix and -ide', show: 'atoms', st: { title: 'NF₃', groups: [['N', 1], ['F', 3]], tags: true, name: 'nitrogen trifluoride' }, guide: 'Three fluorine atoms: tri-. Fluorine becomes fluoride.',
            say: 'Three atoms: tri-. The ending changes to -ide.', work: ['Second: trifluoride', 'Name: nitrogen trifluoride'],
            ask: { type: 'choice', prompt: 'What is the second part of the name?', options: ['trifluoride', 'trifluorine', 'fluoride', 'monofluoride'], answer: 0, why: 'Tri- for three atoms, and fluorine ends in -ide.' } },
          { head: 'Problem 2: N₂O', move: 'Move 1 · Count each atom', workClear: true, show: 'atoms', st: { title: 'N₂O', groups: [['N', 2], ['O', 1]] }, guide: 'Two nitrogen atoms and one oxygen atom.',
            problem: 'Name N₂O.', say: 'This time the first element has two atoms.', work: ['Atoms: 2 N, 1 O'],
            ask: { type: 'choice', prompt: 'Which prefix goes on nitrogen?', options: ['di-', 'mono-', 'tri-', 'no prefix'], answer: 0, why: 'Two nitrogen atoms: di-. A prefix is only left off when the first element has one atom.' } },
          { head: 'Build the name', move: 'Move 3 · Say the second with its prefix and -ide', show: 'atoms', st: { title: 'N₂O', groups: [['N', 2], ['O', 1]], tags: true }, guide: 'Pick each piece. The name builds underneath.',
            say: 'Build the name from the pieces: first prefix, first element, second prefix, ending.', work: ['Name: dinitrogen monoxide'],
            ask: { type: 'custom', custom: 'namebuild', m: ['N', 2, 'O', 1], prompt: 'Build the name of N₂O.' } },
          { head: 'The common slip', move: 'Move 2 · Name the first element (no mono)', slip: true, show: 'atoms', st: { title: 'SO₃', groups: [['S', 1], ['O', 3]], tags: true, name: 'sulfur trioxide' }, guide: 'One sulfur atom, so no prefix on it.',
            say: 'Slip: a student names SO₃ “monosulfur trioxide.” Mono- is never used on the first element.', work: ['Wrong: monosulfur trioxide', 'Right: sulfur trioxide'],
            ask: { type: 'choice', prompt: 'Which name do we carry forward?', options: ['sulfur trioxide', 'monosulfur trioxide', 'sulfur oxide', 'trisulfur monoxide'], answer: 0, why: 'No prefix on the first element when it has one atom.' } },
          { head: 'Problem 3: a name to a formula', move: 'Move 1 · Count each atom', workClear: true, show: 'atoms', st: { title: 'dinitrogen trioxide', groups: [['N', 2], ['O', 3]], tags: true }, guide: 'The prefix over each group is the number of atoms.',
            problem: 'Write the formula for dinitrogen trioxide.', say: 'Read each prefix. It gives the subscript of the element right after it.', work: ['di- on nitrogen: N₂', 'tri- on oxygen: O₃'],
            ask: { type: 'choice', prompt: 'What does di- tell us in dinitrogen trioxide?', options: ['2 nitrogen atoms', '2 oxygen atoms', '2 kinds of atoms', '2 bonds'], answer: 0, why: 'A prefix goes with the element right after it. Di- is on nitrogen.' } },
          { head: 'Write the formula', move: 'Move 3 · Say the second with its prefix and -ide', show: 'atoms', st: { title: 'N₂O₃', groups: [['N', 2], ['O', 3]] }, guide: 'The finished formula as atoms.',
            say: 'Set each subscript from its prefix.', work: ['Formula: N₂O₃'],
            ask: { type: 'custom', custom: 'formbuild', m: ['N', 2, 'O', 3], prompt: 'Set the subscripts for dinitrogen trioxide.' } },
          { head: 'The common slip', slip: true, show: 'atoms', st: { title: 'N₃O₂ ?', groups: [['N', 3], ['O', 2]] }, guide: 'This picture has three nitrogen and two oxygen. That is not dinitrogen trioxide.',
            say: 'Slip: writing N₃O₂. The prefix goes with the element after it: di- is on nitrogen, tri- is on oxygen.', work: ['Wrong: N₃O₂', 'Right: N₂O₃'],
            ask: { type: 'choice', prompt: 'Which formula do we keep?', options: ['N₂O₃', 'N₃O₂', 'N₅O₅', 'NO'], answer: 0, why: 'Di- is on nitrogen (N₂) and tri- is on oxygen (O₃).' } },
          { head: 'Problem 4: which bond?', move: 'Move 1 · Count each atom', workClear: true, show: 'sorter', st: { f: 'H₂S' }, guide: 'The chips say what each element is.',
            problem: 'A student says H₂S is ionic because it contains sulfur. Check it.', say: 'List the elements and call each a metal or a nonmetal.', work: ['Elements: H (nonmetal), S (nonmetal)'],
            ask: { type: 'choice', prompt: 'Are hydrogen and sulfur metals or nonmetals?', options: ['Both nonmetals', 'Both metals', 'One of each', 'Neither'], answer: 0, why: 'Hydrogen and sulfur are both nonmetals.' } },
          { head: 'The common slip', slip: true, show: 'sorter', st: { f: 'H₂S' }, guide: 'Two nonmetals: the gold row is covalent.',
            say: 'Slip: calling H₂S ionic because the name has sulfur in it. Two nonmetals share electrons.', work: ['Wrong: ionic', 'Right: covalent'],
            ask: { type: 'choice', prompt: 'What bond holds H₂S?', options: ['Covalent', 'Ionic', 'Metallic'], answer: 0, fixed: true, why: 'Two nonmetals: covalent.' } }
        ] },
      summary: ['A prefix tells how many atoms: mono 1, di 2, tri 3, tetra 4, penta 5. Leave mono off the first element, and end the second element in -ide.', 'A prefix is the subscript of the element after it. No prefix on the first element means 1.', 'Metal plus nonmetal is ionic. Two nonmetals is covalent. A metal alone is metallic.', 'In a metal, the valence electrons form a sea. The free electrons carry current, and the ions slide so the metal bends.']
    },

    skills: [
      { id: 'name', title: 'Name the compound', gen: nameItem },
      { id: 'formula', title: 'Write the formula', gen: formulaItem },
      { id: 'bond', title: 'Which bond?', gen: bondItem },
      { id: 'sea', title: 'Sea of electrons', gen: seaItem }
    ],

    misconceptions: [
      { say: 'SO₃ is “monosulfur trioxide.”', fix: 'Mono- is never used on the first element. It is sulfur trioxide.' },
      { say: 'Dinitrogen trioxide is N₃O₂.', fix: 'The prefix goes with the element after it: di- is on nitrogen (N₂), tri- is on oxygen (O₃).' },
      { say: 'H₂S is ionic because it contains sulfur.', fix: 'Hydrogen and sulfur are both nonmetals, so the bond is covalent.' },
      { say: 'Aluminum foil carries current because its atoms flow along it.', fix: 'The atoms stay in place. The free electrons in the sea move.' }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SPEC; else (root.SPECS = root.SPECS || {})[SPEC.id] = SPEC;
})(typeof window !== 'undefined' ? window : globalThis);
