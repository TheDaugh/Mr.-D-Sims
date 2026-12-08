// Level check scoring (stats/shared/checker/level.js): simulated students of known ability should land in their own level.
import { test } from "node:test";
import assert from "node:assert/strict";
import { eap, B, scale, levelOf, pickBand, effective, pickMissed } from "../../stats/shared/checker/level.js";

function simulate(trueT, n = 20, seed = 1) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const resp = [];
  for (let i = 0; i < n; i++) {
    const band = pickBand(eap(resp), [1, 2, 3, 4]), c = i % 2 ? 0.25 : 0;
    const p = c + (1 - c) / (1 + Math.exp(-(trueT - B[band])));
    resp.push({ b: B[band], c, ok: r() < p });
  }
  return eap(resp);
}
test("scale and levels line up with the bands", () => {
  assert.equal(scale(0.5), 210); assert.equal(scale(9), 260); assert.equal(scale(-9), 140);
  assert.equal(levelOf(-2), "Starting"); assert.equal(levelOf(0.5), "On target"); assert.equal(levelOf(1.6), "Beyond");
});
test("all right climbs to Beyond, all wrong falls to Starting", () => {
  assert.equal(levelOf(eap(Array(20).fill({ b: 1.5, c: 0, ok: true }))), "Beyond");
  assert.equal(levelOf(eap(Array(20).fill({ b: -1.5, c: 0, ok: false }))), "Starting");
});
test("simulated students land near their true ability on average", () => {
  for (const trueT of [-2, -1, 0, 1, 2]) {
    let sum = 0; for (let k = 1; k <= 60; k++) sum += simulate(trueT, 20, k * 7919);
    const mean = sum / 60;
    assert.ok(Math.abs(mean - trueT) < 0.6, `true ${trueT}, mean estimate ${mean.toFixed(2)}`);
  }
});
test("questions are picked one step easy, so a typical student gets most of them right", () => {
  assert.equal(pickBand(0.5, [1, 2, 3, 4]), 2);    // an on-target student is mostly asked band 2
  assert.equal(pickBand(-1.5, [1, 2, 3]), 1);
  assert.equal(pickBand(3, [1, 2, 3]), 3);         // no star rung: the top band it has
});
test("review picks one miss per target and type, lowest band first, at most 6", () => {
  const R = (target, type, band, ok) => ({ target, type, band, b: B[band], c: 0, ok });
  const resp = [R("a", "x", 3, false), R("a", "x", 1, false), R("a", "y", 2, false), R("b", "x", 1, true), ...[..."cdefgh"].map(t => R(t, "z", 2, false))];
  const m = pickMissed(resp);
  assert.equal(m.length, 6);
  assert.deepEqual(m.slice(0, 2).map(x => x.i), [1, 2]);                // band 1 first, then band 2; the band-3 "a|x" duplicate is skipped
  assert.ok(!m.some(x => x.i === 0));
});
test("a retest replaces the miss it came from, so the level can only stay or rise", () => {
  const miss = { target: "a", type: "x", band: 2, b: B[2], c: 0, ok: false }, hit = { ...miss, ok: true };
  const resp = [{ ...hit, band: 1, b: B[1] }, miss, { ...hit, band: 3, b: B[3] }];
  const slots = pickMissed(resp);
  assert.equal(eap(effective(resp, slots)), eap(resp));                  // before the retest nothing changes
  slots[0].last = hit;
  assert.ok(eap(effective(resp, slots)) > eap(resp));                    // retest right: up
  slots[0].last = miss;
  assert.equal(eap(effective(resp, slots)), eap(resp));                  // retest wrong again: the same
  assert.equal(effective(resp, slots).length, resp.length);
});
