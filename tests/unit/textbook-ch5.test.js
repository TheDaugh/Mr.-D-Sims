/* Physics textbook Chapter 5 (physics/textbook): every generated question conserves momentum when its own numbers are read back,
   the checker accepts the answer and rejects its traps and the wrong sign, and typed answers with units or a typographic minus parse. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.resolve(__dirname, '../../physics/textbook');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['book.js', 'ch5-momentum.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx);
const B = ctx.window.Book, { G, REV } = ctx.window.CH5;
const nums = q => (q.replace(/<[^>]+>/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
const near = (a, b) => Math.abs(a - b) <= 1e-9 + 1e-9 * Math.abs(b);

test('parse: units, commas and the typographic minus', () => {
  assert.strictEqual(B.parse('−1.0 m/s'), -1); assert.strictEqual(B.parse('12,000'), 12000); assert.strictEqual(B.parse('+3000kg·m/s'), 3000);
  assert.ok(Number.isNaN(B.parse('fast'))); assert.ok(Number.isNaN(B.parse('')));
});

test('every generator, many seeds: answer accepted, traps and wrong sign rejected', () => {
  for (const g of Object.keys(G)) for (let s = 1; s < 400; s++) {
    const it = G[g](B.rng(s));
    assert.ok(Number.isFinite(it.answer), g);
    assert.ok(B.judge(it.answer, it).ok, g + ' answer');
    assert.ok(B.judge(Number(B.fmt(it.answer, 3).replace('\u2212', '-')), it).ok, g + ' rounded answer');
    if (it.answer !== 0) assert.ok(!B.judge(-it.answer, it).ok, g + ' sign');
    for (const [v] of it.traps || []) if (!B.close(it.answer, v)) assert.ok(it.traps.some(t => B.close(v, t[0]) && t[1] === B.judge(v, it).msg), g + ' trap');
  }
});

test('the numbers in each question conserve momentum', () => {
  for (let s = 1; s < 400; s++) {
    let n = nums(G.stick(B.rng(s)).q), a = G.stick(B.rng(s)).answer;            // m1 v1 m2
    assert.ok(near(n[0] * n[1], (n[0] + n[2]) * a), 'stick');
    n = nums(G.headon(B.rng(s)).q); a = G.headon(B.rng(s)).answer;              // m1 v1 m2 v2
    assert.ok(near(n[0] * n[1] - n[2] * n[3], (n[0] + n[2]) * a), 'headon');
    n = nums(G.bounce(B.rng(s)).q); a = G.bounce(B.rng(s)).answer;              // m v m2
    assert.ok(near(n[0] * n[1], n[2] * a), 'bounce');
    n = nums(G.pushapart(B.rng(s)).q); a = G.pushapart(B.rng(s)).answer;        // m1 m2 m1 v1 m2
    assert.ok(near(-n[0] * n[3] + n[1] * a, 0) && a > 0, 'pushapart');
    n = nums(G.recoil(B.rng(s)).q); a = G.recoil(B.rng(s)).answer;              // M m v
    assert.ok(near(n[0] * a + n[1] * n[2], 0) && a < 0, 'recoil');
    n = nums(G.momentum(B.rng(s)).q); assert.ok(near(n[0] * n[1], G.momentum(B.rng(s)).answer), 'momentum');
    n = nums(G.velocity(B.rng(s)).q); assert.ok(near(n[1] / n[0], G.velocity(B.rng(s)).answer), 'velocity');
  }
});

test('review: multiple-choice items are well formed and every wrong choice has its own hint', () => {
  for (const it of REV.filter(x => x.type === 'mc')) {
    assert.ok(it.answer >= 0 && it.answer < it.choices.length);
    it.choices.forEach((_, i) => { if (i !== it.answer) assert.ok(it.miss[i], it.q); });
  }
});
