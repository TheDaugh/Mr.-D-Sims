// Day 5 equations (balancing B). Checked by tests/unit/chem-unit5.test.js.
module.exports = {
  balanced: [
    { eq: 'CaCl₂ + 2AgNO₃ → 2AgCl + Ca(NO₃)₂', skel: 'CaCl₂ + AgNO₃ → AgCl + Ca(NO₃)₂' },   // Part 1 I do
    { eq: 'Na₂SO₄ + BaCl₂ → BaSO₄ + 2NaCl', skel: 'Na₂SO₄ + BaCl₂ → BaSO₄ + NaCl' },       // Part 1 We do
    { eq: 'Pb(NO₃)₂ + 2KI → PbI₂ + 2KNO₃', skel: 'Pb(NO₃)₂ + KI → PbI₂ + KNO₃' },          // Part 1 You do
    { eq: '4Al + 3O₂ → 2Al₂O₃', skel: 'Al + O₂ → Al₂O₃' },                                 // Part 2 I do
    { eq: '4P + 5O₂ → 2P₂O₅', skel: 'P + O₂ → P₂O₅' },                                     // Part 2 We do
    { eq: '4Fe + 3O₂ → 2Fe₂O₃', skel: 'Fe + O₂ → Fe₂O₃' },                                 // Part 2 You do
    { eq: '2N₂ + 5O₂ → 2N₂O₅', skel: 'N₂ + O₂ → N₂O₅' },                                   // Part 2 check
    { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', skel: 'CH₄ + O₂ → CO₂ + H₂O' },                        // Part 3 I do
    { eq: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', skel: 'C₃H₈ + O₂ → CO₂ + H₂O' },                     // Part 3 We do, start
    { eq: 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O', skel: 'C₂H₄ + O₂ → CO₂ + H₂O' },                     // Part 3 You do
    { eq: '2N₂ + 3O₂ → 2N₂O₃', skel: 'N₂ + O₂ → N₂O₃' },                                   // exit 2
    { eq: '2AgNO₃ + MgCl₂ → 2AgCl + Mg(NO₃)₂', skel: 'AgNO₃ + MgCl₂ → AgCl + Mg(NO₃)₂' },   // exit 3
    { eq: '2K₃PO₄ + 3MgCl₂ → Mg₃(PO₄)₂ + 6KCl' }, { eq: '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O' },       // script extras / board
    { eq: '3Ca(OH)₂ + 2H₃PO₄ → Ca₃(PO₄)₂ + 6H₂O' }, { eq: '2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu' }, { eq: '4Na + O₂ → 2Na₂O' },
  ],
};
