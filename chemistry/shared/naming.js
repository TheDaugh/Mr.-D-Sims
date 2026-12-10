/* NAMING: pure helpers for Day 8 (naming molecular compounds and classifying bonds). No DOM. Loaded by the lesson page and required by the spec and its tests.
   Prefixes run mono to penta. Mono is never put on the first element. The vowel of mono and penta is dropped before oxide (monoxide, pentoxide); no pair here needs it for tetra. */
(function (root) {
  'use strict';
  var PREFIX = ['', 'mono', 'di', 'tri', 'tetra', 'penta'];
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  var NAME = { C: 'carbon', N: 'nitrogen', O: 'oxygen', F: 'fluorine', P: 'phosphorus', S: 'sulfur', Cl: 'chlorine', Br: 'bromine', I: 'iodine', H: 'hydrogen' };
  var STEM = { O: 'oxide', F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide', S: 'sulfide', N: 'nitride' };
  var METALS = { Li: 'lithium', Na: 'sodium', K: 'potassium', Mg: 'magnesium', Ca: 'calcium', Al: 'aluminum', Fe: 'iron', Cu: 'copper', Zn: 'zinc', Ag: 'silver', Au: 'gold' };
  var NONMETALS = { H: 1, C: 1, N: 1, O: 1, F: 1, P: 1, S: 1, Cl: 1, Br: 1, I: 1 };
  /* [first, n1, second, n2, real-world line or ''] */
  var MOLS = [
    ['C', 1, 'O', 1, 'the gas a carbon monoxide alarm detects'], ['C', 1, 'O', 2, 'dry ice and the fizz in soda'], ['S', 1, 'O', 2, 'a gas from volcanoes'], ['S', 1, 'O', 3, 'a gas that becomes sulfuric acid in rain'],
    ['N', 1, 'O', 1, 'a gas made in car engines'], ['N', 1, 'O', 2, 'the brown haze of smog'], ['N', 2, 'O', 1, 'laughing gas, used at the dentist'], ['N', 2, 'O', 3, ''],
    ['N', 1, 'F', 3, 'a gas that cleans the machines in computer-chip factories'], ['N', 1, 'I', 3, ''], ['O', 1, 'F', 2, 'a poisonous pale gas'], ['P', 1, 'Cl', 3, 'a liquid used in chemical factories'],
    ['P', 1, 'Cl', 5, 'a solid used in chemical factories'], ['C', 1, 'Cl', 4, 'an old dry-cleaning liquid'], ['C', 1, 'S', 2, 'a smelly liquid'], ['P', 1, 'Br', 3, '']
  ];
  var sub = function (n) { return n === 1 ? '' : String(n).split('').map(function (d) { return SUB[+d]; }).join(''); };
  var formula = function (m) { return m[0] + sub(m[1]) + m[2] + sub(m[3]); };
  function second(p, e) { var s = STEM[e]; return (/[ao]$/.test(p) && s[0] === 'o' ? p.slice(0, -1) : p) + s; }
  var name = function (m) { return (m[1] > 1 ? PREFIX[m[1]] : '') + NAME[m[0]] + ' ' + second(PREFIX[m[3]], m[2]); };
  var nameWith = function (m, o) { /* a deliberately wrong name: o.monoFirst, o.noSecondPrefix, o.noIde, o.swap */
    var n1 = o.swap ? m[3] : m[1], n2 = o.swap ? m[1] : m[3], first = (o.monoFirst && n1 === 1 ? 'mono' : (n1 > 1 ? PREFIX[n1] : '')) + NAME[m[0]];
    var sec = o.noIde ? PREFIX[n2] + NAME[m[2]] : second(o.noSecondPrefix ? '' : PREFIX[n2], m[2]); return first + ' ' + sec;
  };
  var parts = function (f) { var out = [], re = /([A-Z][a-z]?)([₀-₉]*)/g, m; while ((m = re.exec(f))) out.push([m[1], m[2] ? +m[2].split('').map(function (c) { return SUB.indexOf(c); }).join('') : 1]); return out; };
  /* Bond kind from the symbols alone. */
  function bond(f) {
    var els = parts(f).map(function (p) { return p[0]; }), anyM = els.some(function (e) { return METALS[e]; }), anyN = els.some(function (e) { return NONMETALS[e]; });
    if (anyM && anyN) return 'ionic'; if (anyM) return 'metallic'; return 'covalent';
  }
  root.NAMING = { PREFIX: PREFIX, NAME: NAME, STEM: STEM, METALS: METALS, NONMETALS: NONMETALS, MOLS: MOLS, sub: sub, formula: formula, name: name, nameWith: nameWith, parts: parts, bond: bond };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.NAMING;
})(typeof window !== 'undefined' ? window : globalThis);
