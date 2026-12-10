// Forces level check content: every generated question has a finite answer that is among its options (mc), no NaN in the text.
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.document = { createElement: () => ({ set innerHTML(v) {}, get firstChild() { return { setAttribute() {}, querySelector() { return null; }, style: {} }; }, append() {}, setAttribute() {}, addEventListener() {} }), createTextNode: () => ({ nodeType: 3 }) };
const LV = (await import("../../physics/checker/forces-level.js")).default;
test("five targets, each with bands 1-3", () => {
  assert.equal(LV.targets.length, 5);
  for (const t of LV.targets) for (const b of [1, 2, 3]) assert.ok(t.types[b].length, `${t.id} band ${b}`);
});
test("every question type makes sound questions", () => {
  for (const t of LV.targets) for (const b of [1, 2, 3, 4]) for (const T of t.types[b] || []) for (let i = 0; i < 200; i++) {
    const q = T.make(Math.min(b, 3));
    assert.ok(!/undefined|NaN/.test(q.text), `${t.id} ${T.title}: ${q.text}`);
    if (T.input === "num") assert.ok(Number.isFinite(q.answer) && q.answer > 0, `${t.id} ${T.title}: ${q.answer}`);
    else assert.ok(q.opts.map(o => (o && o.v != null ? o.v : o)).includes(q.answer), `${t.id} ${T.title}`);
  }
});
test("every type title is unique within its band (review looks a type up by title)", () => {
  for (const t of LV.targets) for (const b of [1, 2, 3, 4]) { const ts = (t.types[b] || []).map(x => x.title); assert.equal(new Set(ts).size, ts.length, `${t.id} band ${b}`); }
});
test("each standard has at least three types in band 2 and band 3", () => {
  for (const t of LV.targets) for (const b of [2, 3]) assert.ok(t.types[b].length >= 3, `${t.id} band ${b}: ${t.types[b].length}`);
});
