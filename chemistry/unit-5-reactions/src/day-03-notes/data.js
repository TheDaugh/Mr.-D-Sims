// Day 3 equations (balanced forms, with the skeleton as printed). Checked by tests/unit/chem-unit5.test.js.
module.exports = {
  balanced: [
    { eq: '2H₂ + O₂ → 2H₂O', skel: 'H₂ + O₂ → H₂O' },            // Part 1 I do (counted), Part 2 I do
    { eq: '2Na + Cl₂ → 2NaCl', skel: 'Na + Cl₂ → NaCl' },        // Part 1 We do, Part 2 We do
    { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O' },                            // Part 1 You do (already balanced)
    { eq: '2Mg + O₂ → 2MgO', skel: 'Mg + O₂ → MgO' },            // Part 2 You do (Day 2 item 8b)
    { eq: 'N₂ + 3H₂ → 2NH₃', skel: 'N₂ + H₂ → NH₃' },             // Part 3 I do
    { eq: '2Al + 3Br₂ → 2AlBr₃', skel: 'Al + Br₂ → AlBr₃' },     // Part 3 We do (Day 2 item 8f)
    { eq: 'H₂ + Cl₂ → 2HCl', skel: 'H₂ + Cl₂ → HCl' },           // Part 3 You do (Day 2 item 8a)
    { eq: '2Ca + O₂ → 2CaO', skel: 'Ca + O₂ → CaO' },            // exit
    { eq: '4Fe + 3O₂ → 2Fe₂O₃' },                                // application
    { eq: '2K + Cl₂ → 2KCl' }, { eq: '2H₂O₂ → 2H₂O + O₂' },     // board rounds / script extras
    { eq: '4Li + O₂ → 2Li₂O', skel: 'Li + O₂ → Li₂O' }, { eq: 'N₂ + O₂ → 2NO', skel: 'N₂ + O₂ → NO' },
  ],
  unbalanced: ['H₂ + O₂ → H₂O', 'Na + Cl₂ → NaCl', 'CH₄ + O₂ → CO₂ + 2H₂O'],
};
