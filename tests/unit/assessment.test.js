/* The Unit 3 quiz and test (physics/lessons/engine/assess.js): the plan is balanced across lessons, a retake is different, the pass mark is 85% of first-try rights,
   and every item the plan draws (any attempt, any seed) is a well-formed question from the lessons' own skills. */
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { plan, need, reviewPlan } = require(path.resolve(__dirname, '../../physics/lessons/engine/assess.js')).exports || require(path.resolve(__dirname, '../../physics/lessons/engine/assess.js'));
const dir = path.resolve(__dirname, '../../calculus/unit-3-composite-implicit-inverse');
const IDS = ['3-1-chain-rule', '3-2-implicit', '3-3-inverse', '3-4-inverse-trig', '3-5-higher-order'], SP = IDS.map(i => require(path.join(dir, i + '.spec.js')));
function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const Q = { id: 'unit-3-quiz', count: 15 }, T = { id: 'unit-3-test', count: 20 };

test('pass mark: 85% rounded up, first try only', () => {
  assert.strictEqual(need(15, 0.85), 13); assert.strictEqual(need(20, 0.85), 17); assert.strictEqual(need(20, 0.85) / 20 >= 0.85, true); assert.strictEqual(16 / 20 >= 0.85, false);
  assert.strictEqual(12 / 15 >= 0.85, false); assert.strictEqual(13 / 15 >= 0.85, true);
});

test('plan: every lesson gets an equal share, ids are unique, skills rotate on a retake', () => {
  for (const [A, specs] of [[Q, SP.slice(0, 3)], [T, SP]]) for (let att = 0; att < 6; att++) {
    const P = plan(A, specs, att), per = A.count / specs.length;
    assert.strictEqual(P.length, A.count); assert.strictEqual(new Set(P.map(p => p.id)).size, A.count); assert.strictEqual(new Set(P.map(p => p.tag)).size, A.count);
    specs.forEach((sp, l) => assert.strictEqual(P.filter(p => p.lesson === l).length, per));
    specs.forEach((sp, l) => assert.ok(new Set(P.filter(p => p.lesson === l).map(p => p.sk.id)).size >= Math.min(per, sp.skills.length), 'a lesson repeats a skill needlessly'));
    assert.ok(P.every(p => specs[p.lesson].skills.includes(p.sk)));
  }
  const a0 = plan(Q, SP.slice(0, 3), 0).map(p => p.tag).join(), a1 = plan(Q, SP.slice(0, 3), 1).map(p => p.tag).join(); assert.notStrictEqual(a0, a1);
  const k0 = plan(Q, SP.slice(0, 3), 0).map(p => p.sk.id).join(), k1 = plan(Q, SP.slice(0, 3), 1).map(p => p.sk.id).join(); assert.notStrictEqual(k0, k1, 'a retake draws different skills');
});

test('review plan: two items per lesson, band 2 then band 3, different skills', () => {
  const R = reviewPlan(SP); assert.strictEqual(R.length, 10);
  SP.forEach((sp, l) => { const r = R.filter(p => p.lesson === l); assert.deepStrictEqual(r.map(p => p.band), [2, 3]); assert.notStrictEqual(r[0].sk.id, r[1].sk.id); });
});

test('every scored item is a well-formed question: an answer, a worked line, and no hint-only remember', () => {
  for (let att = 0; att < 4; att++) for (const [A, specs] of [[Q, SP.slice(0, 3)], [T, SP]]) for (let s = 0; s < 25; s++) plan(A, specs, att).forEach(p => {
    const q = p.sk.gen(3, rng(s * 31 + att)), w = `${p.sk.id} att ${att} seed ${s}`;
    assert.ok(q.prompt, w); assert.ok(q.worked, w + ': worked line is shown after a miss');
    if (q.type === 'choice') { assert.ok(q.answer >= 0 && q.answer < q.options.length, w); assert.strictEqual(new Set(q.options.map(String)).size, q.options.length, w + ': duplicate options'); }
    else if ((q.type || 'num') === 'expr') assert.ok(typeof q.answer === 'string' && q.answer.length, w); else assert.ok(Number.isFinite(q.answer), w);
  });
});

/* Unit 4: two quizzes, a review and a test, built from the pages' own LK.assessment calls (the content files are read, not copied). */
const fs = require('fs'), vm = require('vm'), d4 = path.resolve(__dirname, '../../calculus/unit-4-contextual-applications');
const cfg4 = id => { let A; vm.runInNewContext(fs.readFileSync(path.join(d4, id + '.content.js'), 'utf8'), { LK: { assessment: a => { A = a; } } }); return A; };
const U4 = fs.readdirSync(d4).filter(f => /^4-\d.*\.spec\.js$/.test(f)).map(f => f.replace('.spec.js', '')).sort();
const SP4 = Object.fromEntries(U4.map(i => [i, require(path.join(d4, i + '.spec.js'))]));
const PAGES4 = ['unit-4-quiz-1', 'unit-4-quiz-2', 'unit-4-review', 'unit-4-test'].map(cfg4);

test('unit 4: eleven lessons, every one is on a quiz and on the review and the test', () => {
  assert.strictEqual(U4.length, 11);
  const by = Object.fromEntries(PAGES4.map(A => [A.id, A.sources]));
  U4.forEach(i => { assert.ok(by['unit-4-quiz-1'].includes(i) || by['unit-4-quiz-2'].includes(i), i + ' has no quiz'); assert.ok(by['unit-4-review'].includes(i) && by['unit-4-test'].includes(i), i + ' missing from review or test'); });
  assert.strictEqual(by['unit-4-quiz-1'].filter(i => by['unit-4-quiz-2'].includes(i)).length, 0, 'a lesson is on both quizzes');
});

test('unit 4 pages: scored counts split evenly, the pass mark is 85%, next links point at real pages', () => {
  PAGES4.forEach(A => {
    A.sources.forEach(i => assert.ok(SP4[i], A.id + ' source ' + i));
    assert.ok(fs.existsSync(path.join(d4, A.id + '.html')), A.id + ' page');
    assert.ok(fs.existsSync(path.resolve(d4, A.next.href.split('#')[0])), A.id + ' next link target');
    if (A.reviewOnly) return assert.strictEqual(A.count, undefined);
    assert.strictEqual(A.count % A.sources.length, 0, A.id + ': count is not a multiple of the lessons'); assert.strictEqual(A.pass, 0.85); assert.strictEqual(A.review, false);
    assert.ok(need(A.count, A.pass) / A.count >= 0.85 && (need(A.count, A.pass) - 1) / A.count < 0.85);
  });
});

test('unit 4 scored items: balanced, a retake differs, every item well formed at band 3 (four attempts, 25 seeds)', () => {
  PAGES4.filter(A => !A.reviewOnly).forEach(A => { const specs = A.sources.map(i => SP4[i]);
    for (let att = 0; att < 4; att++) {
      const P = plan(A, specs, att); assert.strictEqual(P.length, A.count); assert.strictEqual(new Set(P.map(p => p.tag)).size, A.count);
      specs.forEach((sp, l) => assert.strictEqual(P.filter(p => p.lesson === l).length, A.count / specs.length));
      for (let s = 0; s < 25; s++) P.forEach(p => { const q = p.sk.gen(3, rng(s * 31 + att)), w = A.id + ' ' + p.sk.id + ' att ' + att + ' seed ' + s;
        assert.ok(q.prompt && q.worked, w);
        if (q.type === 'choice') { assert.ok(q.answer >= 0 && q.answer < q.options.length, w); assert.strictEqual(new Set(q.options.map(String)).size, q.options.length, w + ': duplicate options'); }
        else if (q.type === 'expr') assert.ok(typeof q.answer === 'string' && q.answer.length, w); else assert.ok(Number.isFinite(q.answer), w); });
    }
    assert.notStrictEqual(plan(A, specs, 0).map(p => p.sk.id).join(), plan(A, specs, 1).map(p => p.sk.id).join(), A.id + ': a retake draws different skills'); });
});

test('unit 4 review: two items per lesson, band 2 then 3', () => {
  const R = reviewPlan(cfg4('unit-4-review').sources.map(i => SP4[i])); assert.strictEqual(R.length, 22); assert.ok(R.every((p, k) => p.band === (k % 2 ? 3 : 2)));
});
