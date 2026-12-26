// Day 6 equations. Checked by tests/unit/chem-unit5.test.js.
// domino: in loop order; card k shows the answer to question k-1 on top and question k below (card 1 shows the last answer)
const domino = [
  { q: 'Balance:  K + O₂ → K₂O', eq: '4K + O₂ → 2K₂O' },
  { q: 'Write and balance:  lithium + oxygen → lithium oxide', eq: '4Li + O₂ → 2Li₂O', word: 'lithium + oxygen -> lithium oxide' },
  { q: 'Balance:  Zn + HCl → ZnCl₂ + H₂', eq: 'Zn + 2HCl → ZnCl₂ + H₂' },
  { q: 'Write and balance:  aluminum + chlorine → aluminum chloride', eq: '2Al + 3Cl₂ → 2AlCl₃', word: 'aluminum + chlorine -> aluminum chloride' },
  { q: 'Balance:  C₂H₆ + O₂ → CO₂ + H₂O', eq: '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O' },
  { q: 'Balance:  BaCl₂ + K₂SO₄ → BaSO₄ + KCl', eq: 'BaCl₂ + K₂SO₄ → BaSO₄ + 2KCl' },
  { q: 'Write and balance:  magnesium + nitrogen → magnesium nitride', eq: '3Mg + N₂ → Mg₃N₂', word: 'magnesium + nitrogen -> magnesium nitride' },
  { q: 'Balance:  Fe + O₂ → Fe₃O₄', eq: '3Fe + 2O₂ → Fe₃O₄' },
  { q: 'Write and balance:  hydrogen + nitrogen → ammonia (NH₃)', eq: '3H₂ + N₂ → 2NH₃', word: 'hydrogen + nitrogen -> ammonia' },
  { q: 'Balance:  Ca(OH)₂ + HCl → CaCl₂ + H₂O', eq: 'Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O' },
  { q: 'Write and balance:  potassium + bromine → potassium bromide', eq: '2K + Br₂ → 2KBr', word: 'potassium + bromine -> potassium bromide' },
  { q: 'Balance:  Al + CuCl₂ → AlCl₃ + Cu', eq: '2Al + 3CuCl₂ → 2AlCl₃ + 3Cu' },
];
const practice = [
  { text: 'hydrogen + oxygen → water', word: 'hydrogen + oxygen -> water', eq: '2H₂ + O₂ → 2H₂O' },
  { text: 'calcium + oxygen → calcium oxide', word: 'calcium + oxygen -> calcium oxide', eq: '2Ca + O₂ → 2CaO' },
  { text: 'lithium + nitrogen → lithium nitride', word: 'lithium + nitrogen -> lithium nitride', eq: '6Li + N₂ → 2Li₃N' },
  { text: 'Solid aluminum and liquid bromine make solid aluminum bromide.', word: 'aluminum + bromine -> aluminum bromide', eq: '2Al(s) + 3Br₂(l) → 2AlBr₃(s)' },
  { text: 'Methane gas burns in oxygen gas to make carbon dioxide gas and water vapor.', word: 'methane + oxygen -> carbon dioxide + water', eq: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)' },
  { text: 'Potassium iodide dissolved in water and chlorine gas make potassium chloride dissolved in water and solid iodine.', word: 'potassium iodide + chlorine -> potassium chloride + iodine', eq: '2KI(aq) + Cl₂(g) → 2KCl(aq) + I₂(s)' },
  { text: 'Balance:  Na₃PO₄ + CaCl₂ → Ca₃(PO₄)₂ + NaCl', eq: '2Na₃PO₄ + 3CaCl₂ → Ca₃(PO₄)₂ + 6NaCl' },
  { text: 'Balance:  C₂H₅OH + O₂ → CO₂ + H₂O', eq: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O' },
];
module.exports = {
  domino, practice,
  finisher: { text: 'Dinitrogen pentoxide gas breaks down into nitrogen dioxide gas and oxygen gas.', word: 'dinitrogen pentoxide -> nitrogen dioxide + oxygen', eq: '2N₂O₅(g) → 4NO₂(g) + O₂(g)' },
  setB: [{ text: 'Solid iron and chlorine gas make solid iron(III) chloride, FeCl₃.', eq: '2Fe(s) + 3Cl₂(g) → 2FeCl₃(s)' },
    { text: 'Balance:  Al₂(SO₄)₃ + Ca(OH)₂ → Al(OH)₃ + CaSO₄', eq: 'Al₂(SO₄)₃ + 3Ca(OH)₂ → 2Al(OH)₃ + 3CaSO₄' },
    { text: 'Balance:  C₄H₁₀ + O₂ → CO₂ + H₂O', eq: '2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O' },
    { text: 'Balance:  Fe₂O₃ + C → Fe + CO₂', eq: '2Fe₂O₃ + 3C → 4Fe + 3CO₂' }],
  exit: [{ text: 'Solid potassium and chlorine gas make solid potassium chloride.', word: 'potassium + chlorine -> potassium chloride', eq: '2K(s) + Cl₂(g) → 2KCl(s)' },
    { text: 'Na + N₂ → Na₃N', eq: '6Na + N₂ → 2Na₃N' }, { text: 'Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + NaNO₃', eq: 'Ba(NO₃)₂ + Na₂SO₄ → BaSO₄ + 2NaNO₃' }],
  balanced: null, // filled below
};
const m = module.exports;
m.balanced = [...domino, ...practice, m.finisher, ...m.setB, ...m.exit,
  { eq: 'Pb(NO₃)₂ + 2KI → PbI₂ + 2KNO₃' }, { eq: '2AgNO₃ + CaCl₂ → 2AgCl + Ca(NO₃)₂' }, { eq: '4K + O₂ → 2K₂O' }, { eq: '4Al + 3O₂ → 2Al₂O₃' },
  { eq: '2Na + Cl₂ → 2NaCl' }, { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O' }, { eq: '2Al + 3Cl₂ → 2AlCl₃' }, { eq: 'Na₂SO₄ + CaCl₂ → CaSO₄ + 2NaCl' }, { eq: '4P + 5O₂ → 2P₂O₅' }]
  .map(x => ({ eq: x.eq, word: x.word }));
