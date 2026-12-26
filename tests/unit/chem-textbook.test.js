// Unit 5 chemistry textbook: formula reading, atom counts, the balancing bank, particle boxes and every Check yourself item.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, tally, balanced, solve, sub, readEq, shape, box, pairAtoms, expand, EL } from "../../chemistry/textbook/unit-5/chem.js";
import { BANK, S51, S52, sides, makeSet } from "../../chemistry/textbook/unit-5/checks.js";

test("parse reads subscripts and brackets", () => {
  assert.deepEqual(parse("H2O"), { H: 2, O: 1 });
  assert.deepEqual(parse("Ca(OH)2"), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(parse("H₂O₂"), { H: 2, O: 2 });
  assert.throws(() => parse("h2o"));
});
test("sub keeps coefficients big", () => {
  assert.equal(sub("2H2O"), "2H₂O");
  assert.equal(sub("4Fe + 3O2 → 2Fe2O3"), "4Fe + 3O₂ → 2Fe₂O₃");
});
test("readEq keeps coefficients and states", () => {
  const { L, R } = readEq("2H2(g) + O2(g) -> 2H2O(l)");
  assert.deepEqual(L, [{ coef: 2, f: "H2", state: "(g)" }, { coef: 1, f: "O2", state: "(g)" }]);
  assert.deepEqual(R, [{ coef: 2, f: "H2O", state: "(l)" }]);
});
test("every bank equation is balanced and is the smallest whole-number solution", () => {
  for (const q of BANK) {
    const [L, R] = sides(q, q[2]);
    assert.ok(balanced(L, R), q.join(" "));
    assert.deepEqual(solve(L.map(([, f]) => [1, f]), R.map(([, f]) => [1, f])), q[2], q.join(" "));
  }
  assert.equal(balanced([[1, "H2"], [1, "O2"]], [[1, "H2O"]]), false);
  assert.deepEqual(tally([[2, "H2O"], [1, "O2"]]), { H: 4, O: 4 });
});
test("every element used has a color, and shapes keep the atom count", () => {
  const all = new Set();
  for (const q of BANK) for (const f of [...q[0], ...q[1]]) { const p = parse(f); Object.keys(p).forEach((e) => all.add(e)); assert.equal(shape(f).length, Object.values(p).reduce((a, b) => a + b), f); }
  for (const f of ["CuCl2", "Cu", "Cl2", "H2O2", "CH4", "CO2"]) Object.keys(parse(f)).forEach((e) => all.add(e));
  for (const e of all) assert.ok(EL[e], e);
});
test("particle boxes stay inside the box and conserve atoms through a reaction", () => {
  for (const q of BANK) {
    const [L, R] = sides(q, q[2]), a = box(expand(L), 300, 180, { seed: 3 }), b = box(expand(R), 300, 180, { seed: 5 });
    for (const p of [...a, ...b]) assert.ok(p.x > -1 && p.x < 301 && p.y > -1 && p.y < 181, q.join(" ") + " " + p.el);
    assert.equal(pairAtoms(a, b).length, a.length);
  }
  assert.throws(() => pairAtoms(box(["H2", "O2"], 300, 180), box(["H2O"], 300, 180)));
});
test("Check yourself: 8 items a section, answers among the options, numbers finite, no NaN or undefined", () => {
  assert.equal(S51.length, 8); assert.equal(S52.length, 8);
  for (let seed = 1; seed < 400; seed++) {
    let s = seed; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (const it of [...makeSet(S51, R), ...makeSet(S52, R)]) {
      const blob = JSON.stringify(it);
      assert.ok(!/NaN|undefined/.test(blob), blob);
      assert.ok(it.text && it.why, blob);
      if (it.opts) { assert.ok(it.opts.includes(it.answer), blob); assert.equal(new Set(it.opts).size, it.opts.length, blob); }
      else assert.ok(Number.isFinite(it.answer), blob);
    }
  }
});
test("the atom-count item hints when the numbers are added instead of multiplied", () => {
  let s = 7; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 50; i++) {
    const it = S51[4](R), [, k] = /in (\d)\S+ in all/.exec(it.text);
    assert.equal(it.hint(it.answer), null);
    const sum = +k + it.answer / +k;
    if (sum !== it.answer) assert.match(it.hint(sum), /Multiply/);
  }
});
