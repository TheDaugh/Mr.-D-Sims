// Day 2 word equations. word: names only (checked against Unit 4 naming in tests/unit/chem-unit5.test.js); eq: the skeleton with states.
module.exports = {
  example: { text: 'Solid sodium reacts with chlorine gas to make solid sodium chloride.', word: 'sodium + chlorine -> sodium chloride', eq: 'Na(s) + Cl₂(g) → NaCl(s)' },
  practice: [
    { text: 'hydrogen + chlorine → hydrogen chloride', word: 'hydrogen + chlorine -> hydrogen chloride', eq: 'H₂ + Cl₂ → HCl', mol: true },
    { text: 'magnesium + oxygen → magnesium oxide', word: 'magnesium + oxygen -> magnesium oxide', eq: 'Mg + O₂ → MgO' },
    { text: 'potassium + bromine → potassium bromide', word: 'potassium + bromine -> potassium bromide', eq: 'K + Br₂ → KBr' },
    { text: 'calcium + nitrogen → calcium nitride', word: 'calcium + nitrogen -> calcium nitride', eq: 'Ca + N₂ → Ca₃N₂' },
    { text: 'Solid carbon burns in oxygen gas to make carbon dioxide gas.', word: 'carbon + oxygen -> carbon dioxide', eq: 'C(s) + O₂(g) → CO₂(g)' },
    { text: 'Solid aluminum reacts with liquid bromine to make solid aluminum bromide.', word: 'aluminum + bromine -> aluminum bromide', eq: 'Al(s) + Br₂(l) → AlBr₃(s)' },
    { text: 'Dinitrogen tetroxide gas breaks down into nitrogen dioxide gas.', word: 'dinitrogen tetroxide -> nitrogen dioxide', eq: 'N₂O₄(g) → NO₂(g)' },
    { text: 'Potassium iodide dissolved in water reacts with chlorine gas to make potassium chloride dissolved in water and solid iodine.', word: 'potassium iodide + chlorine -> potassium chloride + iodine', eq: 'KI(aq) + Cl₂(g) → KCl(aq) + I₂(s)' },
  ],
  finisher: { text: 'Methane gas burns in oxygen gas to make carbon dioxide gas and liquid water.', word: 'methane + oxygen -> carbon dioxide + water', eq: 'CH₄(g) + O₂(g) → CO₂(g) + H₂O(l)', counts: 'C 1 | 1,  H 4 | 2,  O 2 | 3' },
  setB: [
    { text: 'Solid lithium reacts with nitrogen gas to make solid lithium nitride.', word: 'lithium + nitrogen -> lithium nitride', eq: 'Li(s) + N₂(g) → Li₃N(s)' },
    { text: 'Liquid phosphorus trichloride reacts with chlorine gas to make solid phosphorus pentachloride.', word: 'phosphorus trichloride + chlorine -> phosphorus pentachloride', eq: 'PCl₃(l) + Cl₂(g) → PCl₅(s)' },
    { text: 'Solid aluminum oxide breaks down into solid aluminum and oxygen gas.', word: 'aluminum oxide -> aluminum + oxygen', eq: 'Al₂O₃(s) → Al(s) + O₂(g)' },
    { text: 'Solid barium reacts with solid sulfur to make solid barium sulfide.', word: 'barium + sulfur -> barium sulfide', eq: 'Ba(s) + S(s) → BaS(s)' },
  ],
  exit: { text: 'Solid sodium reacts with oxygen gas to make solid sodium oxide.', word: 'sodium + oxygen -> sodium oxide', eq: 'Na(s) + O₂(g) → Na₂O(s)' },
  // equations printed whole on the station cards and the review; these must balance (tests)
  printed: ['MgSO₄(aq) + Na₂CO₃(aq) → MgCO₃(s) + Na₂SO₄(aq)', '2H₂O₂(aq) → 2H₂O(l) + O₂(g)', '4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)', 'NH₄NO₃(s) → NH₄NO₃(aq)', '2Mg(s) + O₂(g) → 2MgO(s)', 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)'],
};
