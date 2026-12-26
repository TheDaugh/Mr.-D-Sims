// Unit 5 physics textbook (momentum): every exercise item over many seeds is well formed, its typed answer is accepted,
// its traps and the wrong sign get their hint, the numbers in each question conserve momentum, and every worked-example
// question on the pages has its answer among its choices.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../../physics/textbook/unit-5/checks.js";

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../physics/textbook/unit-5");
const rng = (seed) => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const near = (v, it) => Math.abs(v - it.answer) <= (it.tol ?? 1e-9);
const nums = (t) => (t.match(/\d+(\.\d+)?/g) || []).map(Number);
const eq = (a, b) => Math.abs(a - b) <= 0.01 * Math.max(1, Math.abs(b));
const makers = [...new Set([...C.S51, ...C.S52, ...C.S53, ...C.REVIEW])];

test("every item over 300 seeds: tapped items have their answer once; typed items accept the answer and hint the traps", () => {
  for (const m of makers) for (let s = 1; s <= 300; s++) {
    const it = m(rng(s));
    assert.ok(it.text && it.why, m.name);
    if (it.opts) { assert.equal(it.opts.filter((o) => o === it.answer).length, 1, m.name); assert.equal(new Set(it.opts).size, it.opts.length, m.name); continue; }
    assert.ok(Number.isFinite(it.answer) && it.tol > 0, m.name);
    assert.ok(near(it.answer, it), m.name);
    assert.equal(it.hint(it.answer), null, m.name + " no hint for the right answer");
    if (it.answer !== 0) { assert.ok(!near(-it.answer, it)); assert.match(it.hint(-it.answer), /wrong sign/, m.name); }
    for (const [t] of it.traps) if (!near(t, it)) assert.ok(it.traps.some(([u, msg]) => C.close(t, u) && msg === it.hint(t)), m.name + " trap");
  }
});

test("the numbers in each question conserve momentum", () => {
  for (let s = 1; s <= 300; s++) {
    let it = C.stick(rng(s)), n = nums(it.text);         // m1 v1 m2
    assert.ok(eq(n[0] * n[1], (n[0] + n[2]) * it.answer), "stick");
    it = C.headon(rng(s)); n = nums(it.text);            // m1 v1 m2 v2
    assert.ok(eq(n[0] * n[1] - n[2] * n[3], (n[0] + n[2]) * it.answer), "headon");
    it = C.bounce(rng(s)); n = nums(it.text);            // m v m2
    assert.ok(eq(n[0] * n[1], n[2] * it.answer), "bounce");
    it = C.pushapart(rng(s)); n = nums(it.text);         // m1 m2 m1 v1 m2
    assert.ok(eq(n[0] * n[3], n[1] * it.answer) && it.answer > 0, "pushapart");
    it = C.recoil(rng(s)); n = nums(it.text);            // M m v
    assert.ok(eq(-n[1] * n[2], n[0] * it.answer) && it.answer < 0, "recoil");
    it = C.momentum(rng(s)); n = nums(it.text);          // m v
    assert.ok(eq(n[0] * n[1], it.answer), "momentum");
    it = C.velocity(rng(s)); n = nums(it.text);          // m p
    assert.ok(eq(n[1] / n[0], it.answer), "velocity");
  }
});

test("pages: every worked-example question lists its answer exactly once, and every page loads the shared book", () => {
  for (const f of ["index.html", "5-1.html", "5-2.html", "5-3.html", "review.html"]) {
    const html = fs.readFileSync(path.join(dir, f), "utf8");
    assert.match(html, /shared\/textbook\/book\.(css|js)/, f);
    for (const [, choices, answer] of html.matchAll(/data-choices="([^"]+)" data-answer="([^"]+)"/g))
      assert.equal(choices.split(";").filter((c) => c === answer).length, 1, f + ": " + answer);
  }
});
