// Lab 7 (the Materials Test Lab): the model against its formulas, the planted faults, and the sign-off questions
// (fresh each time, never the same twice in a row, graded right, and every slip gets a hint that names it).
import { test } from "node:test";
import assert from "node:assert/strict";
import * as E from "../src/engine/testlab.js";

const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
test("friction tester: friction = μ × m × 9.8, plus the offset until it is zeroed", () => {
  for (const mu of E.MU_POOL) for (const m of E.ARM_KG) {
    assert.ok(close(E.fricRead(mu, m, true), Math.round(mu * m * 9.8 * 100) / 100));
    assert.ok(close(E.fricRead(mu, m, false) - E.fricRead(mu, m, true), E.OFFSET, 0.011));
  }
  assert.equal(E.fricRead(0.4, 0, false), E.OFFSET); assert.equal(E.fricRead(0.4, 0, true), 0);
  assert.ok(E.muOk(0.35, "0.35") && E.muOk(0.35, "0.36") && !E.muOk(0.35, "0.4"));
  assert.equal(E.muHint(0.4, "2.5"), "flip"); assert.equal(E.muHint(0.4, "3.92"), "mass"); assert.equal(E.muHint(0.4, "abc"), "num");
});
test("bend rig: needle = 10 × load ÷ k, past 6 weights the bar stays bent, and the needle stays inside its 60 mm scale", () => {
  for (const k of E.BAR_K) {
    for (let w = 1; w <= E.MAX_W; w++) assert.ok(close(E.dialMm(k, w), Math.round(100 * w * 2 / k) / 10));
    assert.ok(E.dialMm(k, E.MAX_W) + E.SET_MM <= 60, "k " + k);
    assert.ok(E.kOk(k, String(k)) && !E.kOk(k, String(k / 10)));
    assert.equal(E.kHint(k, String(k / 10)), "lever");
  }
  assert.ok(E.SAFE_W < E.MAX_W);
});
test("hoist: hook = m(g + a); only the 40 kg crate speeding up goes over the rating", () => {
  assert.equal(E.hookN(20, "rest"), 196); assert.equal(E.hookN(30, "up"), 384); assert.equal(E.hookN(40, "slow"), 272);
  const over = []; for (const m of E.CRATES) for (const mo of E.MOTIONS) if (E.over(m, mo)) over.push(m + mo);
  assert.deepEqual(over, ["40up"]);
  assert.equal(E.predRight("up"), "more"); assert.equal(E.predRight("slow"), "less"); assert.equal(E.predRight("steady"), "same");
});
test("sign-off questions: fresh, never twice in a row, the answer grades right, and slips get named hints", () => {
  for (let s = 0; s < 60; s++) for (const t of E.CK_TYPES) {
    let prev = null;
    for (let n = 0; n < 12; n++) {
      const q = E.question(t, n, "seed" + s); assert.ok(Number.isFinite(q.ans) && q.ans > 0, JSON.stringify(q));
      assert.ok(E.grade(q, String(q.ans)), "its own answer grades right " + JSON.stringify(q)); assert.ok(!E.grade(q, String(q.ans * 2 + 3)));
      if (prev) assert.notEqual(q.key, prev.key); prev = q;
      assert.equal(E.diagnose(q, "x"), "num");
    }
  }
  const f = { type: "friction", form: "findMu", m: 2, F: 7.84, ans: 0.4 }; assert.equal(E.diagnose(f, String(7.84 / 2)), "fMass"); assert.equal(E.diagnose(f, String(19.6 / 7.84)), "fFlip");
  const b = { type: "bend", form: "findK", F: 6, D: 15, ans: 4 }; assert.equal(E.diagnose(b, "0.4"), "bLever");
  const h = { type: "hoist", form: "upFast", m: 30, a: 3, ans: 384 }; assert.equal(E.diagnose(h, "294"), "hRest"); assert.equal(E.diagnose(h, "204"), "hSign"); assert.equal(E.diagnose(h, "90"), "hMa");
  assert.equal(E.hoistAcc("downSlow", 2), 2); assert.equal(E.hoistAcc("downFast", 2), -2); assert.equal(E.hoistAcc("upSlow", 2), -2);
});
test("length is the lab's or ?min=NN", () => { assert.equal(E.lengthOf({ lengthMin: 40 }, ""), 40); assert.equal(E.lengthOf({ lengthMin: 40 }, "?min=30"), 30); assert.equal(E.lengthOf({}, "?min=2"), 40); });
