import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as L from "../src/engine/atombench-lab.js";
import { validateQuests } from "../../../shared/virtual-lab/quests.js";
import { huddleTimes, huddleDue } from "../../../shared/virtual-lab/clock.js";
const TD = createRequire(import.meta.url)("../../unit-4-bonding/trends-data.js");
const lab = JSON.parse(readFileSync(new URL("../content/labs/07-atom-bench.json", import.meta.url)));

test("the atoms: rings add up to Z, group and period follow from the rings, and the numbers match the Unit 4 trends data", () => {
  for (const z of L.ZS) {
    const a = L.atom(z), t = TD.BY[a.sym]; assert.equal(a.rings.reduce((s, c) => s + c, 0), z);
    assert.equal(a.period, t.period, a.sym); assert.equal(a.group, t.group, a.sym); assert.equal(a.valence, t.valence, a.sym);
    assert.equal(a.r, t.r, a.sym); assert.equal(a.ie, t.ie, a.sym); assert.equal(a.en, t.en, a.sym);
  }
  assert.deepEqual(L.atom(11).rings, [2, 8, 1]); assert.deepEqual(L.atom(17).rings, [2, 8, 7]); assert.deepEqual(L.atom(19).rings, [2, 8, 8, 1]);
  assert.throws(() => L.atom(2)); assert.throws(() => L.atom(21));
});
test("the readings: potassium lets go easiest, neon hardest; fluorine pulls hardest and the noble gases do not pull", () => {
  const ease = L.ZS.map((z) => [z, L.easeBar(L.atom(z))]).sort((x, y) => y[1] - x[1]); assert.equal(ease[0][0], 19); assert.equal(ease.at(-1)[0], 10);
  const pulls = L.ZS.filter((z) => L.atom(z).en != null).map((z) => [z, L.pullBar(L.atom(z))]).sort((x, y) => y[1] - x[1]); assert.equal(pulls[0][0], 9);
  assert.equal(L.pullBar(L.atom(10)), null); assert.equal(L.pullBar(L.atom(18)), null);
  assert.equal(L.sizeBar(L.atom(19)), 1); for (const z of L.ZS) for (const f of [L.sizeBar, L.easeBar]) { const v = f(L.atom(z)); assert.ok(v >= 0 && v <= 1); }
  assert.ok(L.tugLeaves(L.atom(19), 0.05)); assert.ok(!L.tugLeaves(L.atom(11), 0.05)); assert.ok(L.tugLeaves(L.atom(10), 1)); assert.ok(!L.tugLeaves(L.atom(10), 0.99));
});
test("the octet moves: sodium loses one to a full ring, chlorine gains one, neon has no room and fluorine is one short", () => {
  assert.deepEqual(L.ringState(L.tug(L.atom(11))), { n: 2, have: 8, cap: 8, full: true });
  assert.deepEqual(L.ringState(L.tug(L.atom(3))), { n: 1, have: 2, cap: 2, full: true });   // lithium goes to the helium-like ring
  assert.deepEqual(L.ringState(L.addOne(L.atom(17))), { n: 3, have: 8, cap: 8, full: true });
  assert.equal(L.addOne(L.atom(10)), null); assert.equal(L.addOne(L.atom(18)), null);
  assert.deepEqual(L.addOne(L.atom(11)), [2, 8, 2]);   // adding one to sodium does not help
  assert.deepEqual(L.toFull(L.atom(11)), { gain: 7, lose: 1, closer: "lose" }); assert.equal(L.toFull(L.atom(17)).closer, "gain"); assert.equal(L.toFull(L.atom(6)).closer, "either"); assert.equal(L.toFull(L.atom(18)).closer, "none");
});
test("dot symbols: one on each side first, then pair up from the top; unpaired is the single dots", () => {
  assert.deepEqual(L.dotsCanonical(1), [1, 0, 0, 0]); assert.deepEqual(L.dotsCanonical(4), [1, 1, 1, 1]); assert.deepEqual(L.dotsCanonical(5), [2, 1, 1, 1]);
  assert.deepEqual(L.dotsCanonical(6), [2, 2, 1, 1]); assert.deepEqual(L.dotsCanonical(7), [2, 2, 2, 1]); assert.deepEqual(L.dotsCanonical(8), [2, 2, 2, 2]);
  for (let v = 1; v <= 8; v++) { const c = L.dotsCanonical(v); assert.equal(L.dotsTotal(c), v); assert.ok(L.gradeDots(v, c)); assert.equal(L.unpaired(v), c.filter((x) => x === 1).length); }
  assert.ok(!L.gradeDots(4, [2, 2, 0, 0]));   // right number, paired too soon
  assert.equal(L.diagnoseDots(6, [2, 2, 1, 0]), "few"); assert.equal(L.diagnoseDots(2, [1, 1, 1, 0]), "many"); assert.equal(L.diagnoseDots(4, [2, 2, 0, 0]), "rule");
  assert.deepEqual([L.unpaired(5), L.unpaired(6), L.unpaired(7), L.unpaired(8)], [3, 2, 1, 0]);
});
test("trend pairs: every question pair is a period pair or a group pair, the two ideas agree with the data, and the known dips are never used", () => {
  assert.ok(L.TREND_ITEMS.length > 50);
  for (const t of L.TREND_ITEMS) { const a = L.atom(t.a), b = L.atom(t.b); assert.notEqual(L.pairKind(a, b), "other"); assert.equal(L.dataWinner(t.prop, a, b), L.ruleWinner(t.prop, a, b), `${a.sym} ${b.sym} ${t.prop}`); }
  const has = (p, x, y) => L.TREND_ITEMS.some((t) => t.prop === p && ((t.a === x && t.b === y) || (t.a === y && t.b === x)));
  assert.ok(!has("size", 15, 16)); assert.ok(!has("size", 16, 17));   // Be/B and N/O dip; P, S, Cl are the same size
  assert.ok(has("size", 11, 17)); assert.ok(has("size", 11, 19)); assert.ok(has("pulls", 9, 17)); assert.ok(L.PROPS.length === 2 && !L.PROPS.includes("lets"));
  for (const t of L.TREND_ITEMS) if (t.prop === "pulls") { assert.notEqual(L.atom(t.a).en, null); assert.notEqual(L.atom(t.b).en, null); }
});
test("questions: generated from the data, never the same one twice in a row, graded right and wrong, with a hint code that never carries the answer", () => {
  for (const type of L.CK_TYPES) { let prev = null; for (let n = 0; n < 40; n++) { const q = L.question(type, n, "stu|atom-bench"), id = JSON.stringify([q.prop, q.A, q.B, q.Z]); assert.notEqual(id, prev); prev = id; assert.deepEqual(L.question(type, n, "stu|atom-bench"), q); } }
  for (let n = 0; n < 60; n++) {
    const q = L.question("trend", n, "s"), A = L.atom(q.A), B = L.atom(q.B);
    assert.ok(L.gradeAnswer(q, { z: q.ans.z, reason: q.ans.reason })); const other = q.ans.z === q.A ? q.B : q.A;
    assert.ok(!L.gradeAnswer(q, { z: other, reason: q.ans.reason })); assert.equal(L.diagnose(q, { z: other, reason: q.ans.reason }), "atom");
    assert.equal(L.diagnose(q, { z: q.ans.z, reason: "electrons" }), "electrons");
    const wrong = q.ans.reason === "shells" ? "protons" : "shells"; assert.ok(!L.gradeAnswer(q, { z: q.ans.z, reason: wrong })); assert.equal(L.diagnose(q, { z: q.ans.z, reason: wrong }), q.kind === "period" ? "sameShells" : "difShells");
    assert.equal(q.ans.reason, q.kind === "period" ? "protons" : "shells"); assert.ok([A, B].some((x) => x.Z === q.ans.z));
  }
  for (let n = 0; n < 20; n++) { const q = L.question("dots", n, "s"), v = L.atom(q.Z).valence; assert.ok(L.gradeAnswer(q, q.ans)); assert.ok(!L.gradeAnswer(q, [0, 0, 0, 0])); assert.equal(L.diagnose(q, [0, 0, 0, 0]), "few"); assert.equal(L.dotsTotal(q.ans), v); }
  for (let n = 0; n < 40; n++) { const q = L.question("bond", n, "s"), a = L.atom(q.A), b = L.atom(q.B); assert.equal(q.ans.diff, Math.round(Math.abs(a.en - b.en) * 100) / 100);
    assert.ok(L.gradeAnswer(q, { diff: String(q.ans.diff), kind: q.ans.kind })); assert.ok(!L.gradeAnswer(q, { diff: String(q.ans.diff), kind: q.ans.kind === "even" ? "uneven" : "even" })); assert.equal(L.diagnose(q, { diff: String(q.ans.diff), kind: "x" }), "kind");
    assert.equal(L.diagnose(q, { diff: String(a.en), kind: "even" }), "oneValue"); assert.equal(L.diagnose(q, { diff: "", kind: "" }), "num"); assert.equal(L.diagnose(q, { diff: String(+(a.en + b.en).toFixed(2)), kind: "even" }), "added"); }
  assert.notDeepEqual(L.question("trend", 0, "one"), L.question("trend", 0, "two"));   // seeded by the student
});
test("bond rules follow the unit: metals hand over at 1.0 or more, nonmetals share, evenly under 0.4, noble gases and metal pairs never ask", () => {
  const k = (x, y) => L.bondKind(L.atom(x), L.atom(y)); assert.equal(k(11, 17), "gives"); assert.equal(k(17, 17), "even"); assert.equal(k(8, 9), "uneven"); assert.equal(k(10, 11), null); assert.equal(k(11, 12), null); assert.equal(k(5, 9), "uneven");   // boron is a nonmetal
  assert.equal(L.bondDiff(L.atom(11), L.atom(17)), 2.23); assert.ok(L.BOND_ITEMS.length >= 20);
  for (const [x, y] of L.BOND_ITEMS) { const d = L.bondDiff(L.atom(x), L.atom(y)), kd = k(x, y); assert.ok(kd); assert.ok(Math.abs(d - (kd === "gives" ? 1.0 : 0.4)) >= 0.1); }
  const kinds = new Set(L.BOND_ITEMS.map(([x, y]) => k(x, y))); assert.deepEqual([...kinds].sort(), ["even", "gives", "uneven"]);
});
test("the finding needs the four words, a recorded atom and 15 words; the sandbox goals read the notebook", () => {
  const rows = [3, 11, 19].map((z) => L.rowOf(L.atom(z)));
  const good = "Going down group 1 from lithium to sodium to potassium, each atom has one more shell, so it gets bigger. Across a period more protons pull the shell in. Valence electrons decide the octet.";
  assert.ok(L.findingCheck(good, rows).ok); assert.ok(!L.findingCheck(good.replace("octet", "goal"), rows).ok); assert.ok(!L.findingCheck(good.replace(/lithium|sodium|potassium/g, "x"), rows).ok); assert.ok(!L.findingCheck("shell proton valence octet sodium", rows).ok);
  assert.deepEqual(L.sandboxGoals(rows), { group: true, period: false, lose: true, gain: false });
  const more = [...rows, ...[17, 9, 16].map((z) => L.rowOf(L.atom(z)))]; assert.deepEqual(L.sandboxGoals(more), { group: true, period: true, lose: true, gain: true });
  assert.deepEqual(L.sandboxGoals([]), { group: false, period: false, lose: false, gain: false });
});
test("the fill-in-the-blank finding is graded against the notebook and fitbSolve finds a right fill", () => {
  const rows = [3, 11, 17, 8].map((z) => L.rowOf(L.atom(z)));
  assert.equal(L.fitbCheck(rows, {}).ok, false);
  const f = L.fitbSolve(rows); assert.ok(f); assert.ok(L.fitbCheck(rows, f).ok);
  assert.ok(!L.fitbCheck(rows, { ...f, w2: f.w2 === "closer" ? "farther" : "closer" }).ok);
  assert.ok(!L.fitbCheck(rows, { ...f, v3: String(+f.v3 + 1) }).ok);
  assert.ok(!L.fitbCheck(rows, { ...f, a1: "99" }).ok, "an atom that is not in the notebook fails");
  assert.equal(L.fitbSolve([]), null);
});
test("length is Ian's call: the lab's lengthMin, overridden by ?min", () => {
  assert.equal(L.lengthOf(lab, ""), lab.lengthMin); assert.equal(L.lengthOf(lab, "?lab=atombench&min=30"), 30); assert.equal(L.lengthOf(lab, "?min=2"), lab.lengthMin); assert.equal(L.lengthOf(lab, "?min=99"), lab.lengthMin);
});
test("the lab JSON: valid quests, ten demo captions, every ui string the code reads, no tier words on the student page", () => {
  assert.equal(lab.kind, "atombench"); assert.equal(lab.demo.length, 10); assert.ok(!lab.ui.huddleTitle, "no huddle"); assert.ok(lab.lock); assert.deepEqual(lab.checkpoints, L.CK_TYPES); assert.ok(lab.lengthMin >= 8);
  assert.deepEqual(validateQuests(lab.quests, ["flame", "entered_lab"]), []); const ids = lab.quests.map((q) => q.id); assert.equal(new Set(ids).size, ids.length);
  for (const w of ["extension", "challenge", "optional", "stars", "bonus"]) assert.ok(!JSON.stringify(lab).toLowerCase().includes(w), w);
  assert.ok(lab.tutorial && lab.quests.filter((q) => q.tutorial).length >= 8);
  for (const k of ["lockHead", "lockMiss", "lockHelp", "lockBody", "unlockWord", "pinWrong"]) assert.ok(lab.ui[k], k);
});
