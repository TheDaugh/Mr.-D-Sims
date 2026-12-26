/* Check yourself items for the Unit 5 textbook. Pure functions: each maker takes a random function and returns
   { text, eq?, opts?, answer, tol?, why }. An item with opts is tapped; one without is typed (a number).
   New numbers every visit. Tested by tests/unit/chem-textbook.test.js. */
import { sub, parse, tally, elementsOf, balanced } from "./chem.js";

const pick = (R, a) => a[Math.floor(R() * a.length)];
const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
const shuffle = (R, a) => a.map((x) => [R(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const NAMES = { H: "hydrogen", O: "oxygen", C: "carbon", N: "nitrogen", Cl: "chlorine", Cu: "copper", Na: "sodium", Mg: "magnesium", Fe: "iron", Al: "aluminum", K: "potassium", Zn: "zinc" };
const name = (e) => NAMES[e] || e;
const bare = (t) => sub(t.trim().replace(/^\d+/, ""));
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

// Balanced classroom equations: [reactants, products, coefficients]. The unit test checks each one.
export const BANK = [
  [["H2", "O2"], ["H2O"], [2, 1, 2]],
  [["N2", "H2"], ["NH3"], [1, 3, 2]],
  [["CH4", "O2"], ["CO2", "H2O"], [1, 2, 1, 2]],
  [["Na", "Cl2"], ["NaCl"], [2, 1, 2]],
  [["Mg", "O2"], ["MgO"], [2, 1, 2]],
  [["H2O2"], ["H2O", "O2"], [2, 2, 1]],
  [["H2", "Cl2"], ["HCl"], [1, 1, 2]],
  [["Fe", "O2"], ["Fe2O3"], [4, 3, 2]],
  [["Al", "O2"], ["Al2O3"], [4, 3, 2]],
  [["KClO3"], ["KCl", "O2"], [2, 2, 3]],
  [["Zn", "HCl"], ["ZnCl2", "H2"], [1, 2, 1, 1]],
];
export const sides = ([l, r], ks) => [l.map((f, i) => [ks[i], f]), r.map((f, i) => [ks[l.length + i], f])];
const term = ([k, f], hide) => (hide ? "?" : k === 1 ? "" : String(k)) + sub(f);
export function eqText(L, R, hideAt = -1) {
  const s = (side, off) => side.map((t, i) => term(t, off + i === hideAt)).join(" + ");
  return s(L, 0) + " → " + s(R, L.length);
}
const tallyLine = (L, R) => { const a = tally(L), b = tally(R); return elementsOf(L, R).map((e) => e + ": " + (a[e] || 0) + " left, " + (b[e] || 0) + " right").join("; "); };

/* ---------------- 5.1 From change to equations ---------------- */
const SPECIES = ["H2O", "CO2", "O2", "H2", "NH3", "CH4", "H2O2", "NaCl", "CuCl2", "Cl2"];
const EQS_51 = ["2H2(g) + O2(g) -> 2H2O(l)", "CuCl2(s) -> Cu(s) + Cl2(g)", "2H2O2(aq) -> 2H2O(l) + O2(g)", "CH4(g) + 2O2(g) -> CO2(g) + 2H2O(l)", "2Na(s) + Cl2(g) -> 2NaCl(s)"];
const STATES = [["(s)", "solid"], ["(l)", "liquid"], ["(g)", "gas"], ["(aq)", "dissolved in water"]];
const CHANGES = [
  ["An egg is fried in a pan.", "chemical", "The clear part turns white and solid, and it cannot change back: a new substance formed."],
  ["A pond freezes over.", "physical", "Ice is still water. Only the phase changed."],
  ["A nail rusts in the rain.", "chemical", "Rust is a new substance, made from iron and oxygen."],
  ["Sugar dissolves in tea.", "physical", "The sugar molecules are still sugar, just spread out in the water."],
  ["A candle wick burns.", "chemical", "Burning makes carbon dioxide and water vapor, which are new substances."],
  ["A glass bottle shatters.", "physical", "The pieces are still glass. Only the shape changed."],
  ["Milk goes sour.", "chemical", "New substances form that change the smell and taste."],
  ["Water boils in a kettle.", "physical", "Steam is still water. The bubbles are water vapor, not a new gas."],
  ["Baking soda fizzes in vinegar.", "chemical", "A new gas, carbon dioxide, forms."],
];
const SIGNS = ["a gas forms (bubbles)", "the color changes", "a solid forms", "the temperature changes", "light is given off"];
const NOT_SIGNS = ["the shape changes", "it gets cut into pieces", "it melts", "it dissolves"];

export const S51 = [
  (R) => { const [s, m] = pick(R, STATES); return { text: "What does " + s + " mean in an equation?", opts: shuffle(R, STATES.map((x) => x[1])), answer: m, why: s + " means " + m + "." }; },
  (R) => { const e = pick(R, EQS_51), [l, r] = e.split(" -> "), prod = pick(R, r.split(" + ")), react = l.split(" + ");
    return { text: "Which one is a product?", eq: sub(e).replace("->", "→"), opts: shuffle(R, [...react, prod].map(bare)), answer: bare(prod), why: "Products are on the right of the arrow: the new substances." }; },
  (R) => { const f = pick(R, SPECIES.filter((x) => /\d/.test(x))), k = ri(R, 2, 5);
    return { text: "In " + k + sub(f) + ", what does the big " + k + " tell you?", opts: shuffle(R, ["there are " + k + " molecules", "each molecule has " + k + " atoms", "it is a gas", "there are " + k + " elements"]), answer: "there are " + k + " molecules", why: "The big number in front is the coefficient: how many molecules." }; },
  (R) => { const f = pick(R, ["H2O", "CO2", "O2", "H2", "Cl2", "CuCl2"]), k = ri(R, 2, 5), p = parse(f), el = Object.keys(p).find((e) => p[e] > 1);
    return { text: "In " + k + sub(f) + ", what does the small " + p[el] + " tell you?", opts: shuffle(R, ["each molecule has " + p[el] + " " + name(el) + " atoms", "there are " + p[el] + " molecules", "the " + name(el) + " is a gas", "there are " + p[el] + " of everything"]), answer: "each molecule has " + p[el] + " " + name(el) + " atoms", why: "The small number is the subscript: atoms in one molecule. It belongs to the symbol just before it." }; },
  (R) => { const f = pick(R, ["H2O", "CO2", "NH3", "CH4", "H2O2", "O2"]), k = ri(R, 2, 6), p = parse(f), el = pick(R, Object.keys(p));
    return { text: "How many " + name(el) + " atoms are in " + k + sub(f) + " in all?", answer: k * p[el], why: k + " molecules × " + p[el] + " " + name(el) + " in each = " + k * p[el] + ".",
      hint: (v) => (v === k + p[el] && k * p[el] !== k + p[el] ? "You added the two numbers. Multiply the coefficient by the subscript." : null) }; },
  (R) => { const [s, a, w] = pick(R, CHANGES); return { text: s + " Physical or chemical change?", opts: ["physical", "chemical"], answer: a, why: w }; },
  (R) => { if (R() < 0.5) { const yes = pick(R, SIGNS); return { text: "Which one is a sign of a chemical change?", opts: shuffle(R, [yes, ...shuffle(R, NOT_SIGNS).slice(0, 3)]), answer: yes, why: "The five signs: gas, color, solid, temperature, light. The others are physical changes." }; }
    const no = pick(R, NOT_SIGNS); return { text: "Which one is NOT a sign of a chemical change?", opts: shuffle(R, [no, ...shuffle(R, SIGNS).slice(0, 3)]), answer: no, why: "When something " + no.replace(/^it /, "") + ", it is still the same substance." }; },
  (R) => { const e = pick(R, EQS_51.slice(2)), { L, R: Rt } = toSides(e), els = elementsOf(L, Rt), el = pick(R, els), n = tally(L)[el];
    return { text: "There are " + plural(n, name(el) + " atom") + " on the left. How many " + name(el) + " atoms are on the right?", eq: sub(e).replace("->", "→"), answer: n, why: "Atoms rearrange; none are made or lost. " + tallyLine(L, Rt) + "." }; },
];
function toSides(e) {
  const [l, r] = e.replace(/\((s|l|g|aq)\)/g, "").split(" -> ");
  const side = (s) => s.split(" + ").map((t) => { const m = /^(\d*)(.+)$/.exec(t.trim()); return [m[1] ? +m[1] : 1, m[2]]; });
  return { L: side(l), R: side(r) };
}

/* ---------------- 5.2 Conservation of mass, balancing ---------------- */
export const S52 = [
  (R) => ({ text: "To balance an equation, what are you allowed to change?", opts: shuffle(R, ["the coefficients (big numbers)", "the subscripts (small numbers)", "both", "the arrow"]), answer: "the coefficients (big numbers)", why: "Changing a subscript makes a different substance. H₂O is water; H₂O₂ is hydrogen peroxide." }),
  (R) => { const q = pick(R, BANK.slice(0, 7)), [L, Rt] = sides(q, q[2]), el = pick(R, elementsOf(L, Rt)), left = R() < 0.5, n = (left ? tally(L) : tally(Rt))[el];
    return { text: "How many " + name(el) + " atoms are on the " + (left ? "left" : "right") + "?", eq: eqText(L, Rt), answer: n, why: "Multiply each coefficient by the subscript, then add: " + tallyLine(L, Rt) + "." }; },
  (R) => { const q = pick(R, BANK), ks = q[2].slice(), off = R() < 0.55;
    if (off) { const i = ri(R, 0, ks.length - 1); ks[i] += ks[i] > 1 && R() < 0.5 ? -1 : 1; }
    const [L, Rt] = sides(q, ks), ok = balanced(L, Rt);
    return { text: "Is this equation balanced?", eq: eqText(L, Rt), opts: ["yes", "no"], answer: ok ? "yes" : "no", why: tallyLine(L, Rt) + (ok ? ". Every element matches." : ". At least one element does not match.") }; },
  (R) => { const q = pick(R, BANK.filter((b) => b[2].some((k) => k > 1))), [L, Rt] = sides(q, q[2]), big = q[2].map((k, i) => [k, i]).filter(([k]) => k > 1), [k, i] = pick(R, big);
    return { text: "What number goes in the box to balance the equation?", eq: eqText(L, Rt, i), answer: k, why: "With " + k + " there: " + tallyLine(L, Rt) + "." }; },
  (R) => { const fe = ri(R, 20, 60) / 10, o = Math.round(fe * 0.43 * 10) / 10;
    return { text: "Steel wool (iron) with a mass of " + fe.toFixed(1) + " g burns in a dish. Afterward the solid has a mass of " + (fe + o).toFixed(1) + " g. What mass of oxygen joined the iron, in grams?", answer: o, tol: 0.05, why: "Mass is conserved: " + (fe + o).toFixed(1) + " − " + fe.toFixed(1) + " = " + o.toFixed(1) + " g of oxygen from the air." }; },
  (R) => { const a = ri(R, 10, 40), b = ri(R, 5, 30), c = a + b;
    return { text: "In a closed jar, " + a + " g of one substance reacts with " + b + " g of another. Nothing gets in or out. What is the mass of the products, in grams?", answer: c, why: "Atoms are not made or lost, so mass is not either: " + a + " + " + b + " = " + c + " g." }; },
  (R) => { const q = pick(R, BANK.slice(0, 6)), [L, Rt] = sides(q, q[2]), dbl = sides(q, q[2].map((k) => k * 2)), wrong = sides(q, q[2].map((k, i) => (i === 0 ? k + 1 : k)));
    const ans = eqText(L, Rt), opts = shuffle(R, [ans, eqText(...dbl), eqText(...wrong)]);
    return { text: "Which one is balanced with the smallest whole numbers?", opts, answer: ans, why: "Doubling every coefficient still balances, but it is not the smallest. Divide back down." }; },
  (R) => { const t = pick(R, [["H2 + O2 → H2O", "H2 + O2 → H2O2", "2H2 + O2 → 2H2O"], ["H2 + Cl2 → HCl", "H2 + Cl2 → H2Cl2", "H2 + Cl2 → 2HCl"], ["Na + Cl2 → NaCl", "Na + Cl2 → NaCl2", "2Na + Cl2 → 2NaCl"]]);
    return { text: "A student balanced " + sub(t[0]) + " by writing " + sub(t[1]) + ". What is the right fix?", opts: shuffle(R, [sub(t[2]), sub(t[1]), sub(t[0])]), answer: sub(t[2]), why: "The student changed a subscript and made a new substance. Change coefficients only: " + sub(t[2]) + "." }; },
];

// Run every maker once: a set of eight, easy to test-style (the order above).
export const makeSet = (makers, R = Math.random) => makers.map((m) => m(R));
