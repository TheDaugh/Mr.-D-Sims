// Day 4 equations. Checked by tests/unit/chem-unit5.test.js.
const code = [ // crack the code: the coefficient pattern of each balanced equation spells NO ATOM LOST
  { skel: 'Na + O₂ → Na₂O', eq: '4Na + O₂ → 2Na₂O', letter: 'N' },
  { skel: 'Ba + O₂ → BaO', eq: '2Ba + O₂ → 2BaO', letter: 'O' },
  { skel: 'Al + Cl₂ → AlCl₃', eq: '2Al + 3Cl₂ → 2AlCl₃', letter: 'A' },
  { skel: 'H₂ + Br₂ → HBr', eq: 'H₂ + Br₂ → 2HBr', letter: 'T' },
  { skel: 'Na + Br₂ → NaBr', eq: '2Na + Br₂ → 2NaBr', letter: 'O' },
  { skel: 'Mg + N₂ → Mg₃N₂', eq: '3Mg + N₂ → Mg₃N₂', letter: 'M' },
  { skel: 'KI + Cl₂ → KCl + I₂', eq: '2KI + Cl₂ → 2KCl + I₂', letter: 'L' },
  { skel: 'C + O₂ → CO', eq: '2C + O₂ → 2CO', letter: 'O' },
  { skel: 'H₂O → H₂ + O₂', eq: '2H₂O → 2H₂ + O₂', letter: 'S' },
  { skel: 'N₂ + O₂ → NO', eq: 'N₂ + O₂ → 2NO', letter: 'T' },
];
// decoder: real patterns plus decoys that catch the usual mistakes (all 1s, not reduced, a missed recount)
const decoys = { '1-1-1': 'X', '2-1-1': 'R', '1-3-2': 'K', '4-2-4': 'Z', '2-2-2': 'V', '1-2-1-2': 'E', '2-1-2-2': 'U', '3-1-2': 'G', '1-1-1-1': 'Q', '2-1-4': 'W' };
module.exports = {
  code, decoys,
  balanced: [...code.map(x => ({ eq: x.eq, skel: x.skel })),
    { eq: '4K + O₂ → 2K₂O', skel: 'K + O₂ → K₂O' },            // who is right
    { eq: '6Li + N₂ → 2Li₃N', skel: 'Li + N₂ → Li₃N' },         // find and fix
    { eq: '2Li + Cl₂ → 2LiCl', word: 'lithium + chlorine -> lithium chloride' }, // review
    { eq: '2Al + 3S → Al₂S₃', word: 'aluminum + sulfur -> aluminum sulfide' },   // finisher
    { eq: '2Fe + 3Cl₂ → 2FeCl₃' }, { eq: 'C + 2H₂ → CH₄' }, { eq: '2SO₂ + O₂ → 2SO₃' }, { eq: '2H₂O₂ → 2H₂O + O₂' },
    { eq: 'Ca + Cl₂ → CaCl₂', word: 'calcium + chlorine -> calcium chloride' },  // Set B
    { eq: '2Li + Br₂ → 2LiBr' }, { eq: '2Al + 3I₂ → 2AlI₃' },  // exit
    { eq: '3NaHCO₃ + H₃C₆H₅O₇ → Na₃C₆H₅O₇ + 3H₂O + 3CO₂' },    // the tablet (lab)
    { eq: '2Mg + O₂ → 2MgO' }, { eq: '3Ca + N₂ → Ca₃N₂' }, { eq: '2H₂ + O₂ → 2H₂O' }],  // board rounds
  unbalanced: ['K + O₂ → K₂O₂', '2K + O₂ → 2K₂O', '3Li + N₂ → Li₃N'],
};
