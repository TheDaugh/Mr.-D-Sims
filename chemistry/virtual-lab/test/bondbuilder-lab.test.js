import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../src/engine/bondbuilder-lab.js";

const a = L.atom;
test("ion charges follow the unit's rule: metals lose their valence electrons, nonmetals gain enough for 8", () => {
  const want = { 3: 1, 11: 1, 19: 1, 12: 2, 20: 2, 13: 3, 7: -3, 15: -3, 8: -2, 16: -2, 9: -1, 17: -1 };
  for (const [z, q] of Object.entries(want)) assert.equal(L.ionCharge(a(+z)), q, L.SYM[z]);
  assert.equal(L.ionCharge(a(6)), null); assert.equal(L.ionCharge(a(1)), null);
});
test("losing and gaining electrons walks to the octet and stops with a reason", () => {
  let d = 0; const mg = a(12);
  d = L.ionStep(mg, d, -1).d; assert.ok(!L.ionDone(mg, d)); d = L.ionStep(mg, d, -1).d; assert.ok(L.ionDone(mg, d)); assert.deepEqual(L.ionRings(mg, d), [2, 8]);
  assert.equal(L.ionStep(mg, d, -1).why, "innerShell"); assert.equal(L.ionStep(mg, 0, 1).why, "metalGain");
  const o = a(8); d = 0; d = L.ionStep(o, d, 1).d; d = L.ionStep(o, d, 1).d; assert.ok(L.ionDone(o, d)); assert.equal(L.ionStep(o, d, 1).why, "full"); assert.equal(L.ionStep(o, 0, -1).why, "nonmetalLose");
  assert.deepEqual(L.readout(mg, -2), { protons: 12, electrons: 10, charge: 2 }); assert.equal(L.ionStep(a(6), 0, 1).why, "neither");
});
test("formulas balance and use the smallest whole numbers", () => {
  const cases = [[11, 17, "NaCl"], [12, 17, "MgCl₂"], [11, 8, "Na₂O"], [13, 16, "Al₂S₃"], [12, 8, "MgO"], [20, 7, "Ca₃N₂"], [13, 9, "AlF₃"]];
  for (const [c, n, t] of cases) { const f = L.formulaOf(a(c), a(n)); assert.equal(f.text, t); const s = L.saltState(a(c), a(n), f.x, f.y); assert.ok(s.balanced && s.simplest); }
  assert.equal(L.nameOf(a(13), a(8)), "aluminum oxide"); assert.ok(!L.saltState(a(11), a(17), 2, 2).simplest); assert.ok(L.saltState(a(11), a(17), 2, 2).balanced); assert.ok(!L.saltState(a(12), a(17), 1, 1).balanced);
});
test("molecules: every listed molecule is complete, recognized and has the right lone pairs and bond orders", () => {
  for (const [id, m] of Object.entries(L.MOLS)) { assert.ok(L.molComplete(m), id); assert.equal(L.molId(m), id); }
  assert.equal(L.lonePairs(a(8)), 2); assert.equal(L.lonePairs(a(7)), 1); assert.equal(L.lonePairs(a(6)), 0); assert.equal(L.lonePairs(a(17)), 3);
  assert.equal(L.maxOrder(L.MOLS.N2), 3); assert.equal(L.maxOrder(L.MOLS.CO2), 2);
});
test("sharing: a pair needs an unpaired electron on both atoms; the second press makes a double bond", () => {
  let mol = { atoms: [8, 1, 1], bonds: [] }; mol = L.shareStep(mol, 0, 1).mol; mol = L.shareStep(mol, 0, 2).mol;
  assert.ok(L.molComplete(mol)); assert.equal(L.molId(mol), "H2O"); assert.equal(L.shareStep(mol, 0, 1).why, "none");
  let o2 = { atoms: [8, 8], bonds: [] }; o2 = L.shareStep(o2, 0, 1).mol; assert.ok(!L.molComplete(o2)); o2 = L.shareStep(o2, 0, 1).mol; assert.ok(L.molComplete(o2)); assert.equal(L.molId(o2), "O2");
  assert.equal(L.shareStep({ atoms: [8, 8], bonds: [] }, 0, 0).why, "pick");
});
test("checkpoint questions are generated, graded and diagnosed; none repeats the one before", () => {
  for (const t of L.CK_TYPES) { let prev = ""; for (let n = 0; n < 40; n++) { const it = L.question(t, n, "stu|lab"), k = JSON.stringify([it.Z, it.C, it.A, it.mol, it.ask]); assert.notEqual(k, prev); prev = k; assert.ok(L.gradeAnswer(it, answerFor(it)), t + n); } }
  const mg = { type: "ion", Z: 8, ans: { sign: "-", n: 2 } }; assert.equal(L.diagnose(mg, { sign: "+", n: "2" }), "sign"); assert.equal(L.diagnose(mg, { sign: "-", n: "6" }), "valence"); assert.equal(L.diagnose(mg, { sign: "-", n: "3" }), "count");
  const f = { type: "formula", C: 12, A: 17, ans: { x: 1, y: 2 } }; assert.equal(L.diagnose(f, { x: "2", y: "1" }), "swapped"); assert.equal(L.diagnose(f, { x: "1", y: "1" }), "ones"); assert.equal(L.diagnose(f, { x: "2", y: "4" }), "reduce"); assert.equal(L.diagnose(f, { x: "1", y: "3" }), "charges"); assert.equal(L.diagnose(f, { x: "", y: "2" }), "num");
  assert.ok(!L.gradeAnswer(f, { x: "", y: "2" }));
  const c = { type: "cov", ask: "shared", mol: "N2", ans: { n: 3, kind: "triple" } }; assert.ok(!L.gradeAnswer(c, { n: "3", kind: "double" })); assert.equal(L.diagnose(c, { n: "3", kind: "double" }), "kind");
});
function answerFor(it) { return it.type === "ion" ? { sign: it.ans.sign, n: String(it.ans.n) } : it.type === "formula" ? { x: String(it.ans.x), y: String(it.ans.y) } : it.ask === "lone" ? { n: String(it.ans.n) } : { n: String(it.ans.n), kind: it.ans.kind }; }
test("the notebook goals and the fill-in-the-blank finding are read from the student's own rows", () => {
  const rows = [L.rowOfSalt(a(12), a(17), 1, 2), L.rowOfSalt(a(11), a(17), 1, 1), L.rowOfMol(L.MOLS.H2O), L.rowOfMol(L.MOLS.O2)];
  assert.deepEqual(L.sandboxGoals(rows), { ionic: true, uneven: true, single: true, multiple: true }); assert.deepEqual(L.sandboxGoals([rows[1]]), { ionic: false, uneven: false, single: false, multiple: false });
  const f = L.fitbSolve(rows); assert.ok(f && L.fitbCheck(rows, f).ok);
  assert.ok(!L.fitbCheck(rows, { ...f, p1: "3" }).ok); assert.ok(!L.fitbCheck(rows, { ...f, k3: "triple" }).ok); assert.ok(!L.fitbCheck(rows, { ...f, i1: "KBr" }).ok); assert.equal(L.fitbSolve(rows.slice(0, 2)), null);
});
