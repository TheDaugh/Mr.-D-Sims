// Level check scoring (stats/shared/checker/level.js): simulated students of known ability should land in their own level.
import { test } from "node:test";
import assert from "node:assert/strict";
import { eap, B, scale, levelOf } from "../../stats/shared/checker/level.js";

function simulate(trueT, n = 20, seed = 1) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const resp = [];
  for (let i = 0; i < n; i++) {
    const t = eap(resp), band = [1, 2, 3, 4].reduce((a, b) => Math.abs(B[b] - t) < Math.abs(B[a] - t) ? b : a, 1), c = i % 2 ? 0.25 : 0;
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
