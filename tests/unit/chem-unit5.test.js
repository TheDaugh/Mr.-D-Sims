// Chem Unit 5 (reactions): every equation printed on the Day 2+ sheets, keys, boards and quiz sets is checked here.
// Word equations must match Unit 4 naming; balanced equations must balance with the lowest whole numbers.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const U5 = path.join(__dirname, '../../chemistry/unit-5-reactions/src');
const C = require(path.join(U5, 'lib/chem.js'));
const has = d => fs.existsSync(path.join(U5, d, 'data.js'));

test('chem checker works', () => {
  assert.deepStrictEqual(C.atoms('Mg3(PO4)2'), { Mg: 3, P: 2, O: 8 });
  assert.ok(C.balanced('C3H8 + 5O2 -> 3CO2 + 4H2O'));
  assert.ok(!C.balanced('C3H8 + 5O2 -> 3CO2 + 3H2O'));
  assert.deepStrictEqual(C.solve('Al + O2 -> Al2O3'), [4, 3, 2]);
});

test('Day 2: word equations give the printed skeletons', () => {
  const d = require(path.join(U5, 'day-02-practice/data.js'));
  for (const x of [d.example, ...d.practice, d.finisher, ...d.setB, d.exit]) assert.ok(C.same(C.wordToSkeleton(x.word), C.skeleton(x.eq)), x.eq + ' vs ' + C.wordToSkeleton(x.word));
  for (const e of d.printed) assert.ok(C.balanced(e) && C.lowest(e), e);
});

// Days 3 to 6 export balanced equations as { eq } (the balanced form) and optional { skel } (as printed before balancing)
for (const day of ['day-03-notes', 'day-04-practice', 'day-05-notes', 'day-06-practice', 'day-07-quiz']) {
  if (!has(day)) continue;
  test(day + ': every balanced equation balances with the lowest whole numbers', () => {
    const d = require(path.join(U5, day, 'data.js'));
    assert.ok(d.balanced && d.balanced.length, 'no equations listed');
    for (const x of d.balanced) {
      assert.ok(C.balanced(x.eq), 'not balanced: ' + x.eq);
      assert.ok(C.lowest(x.eq), 'not lowest: ' + x.eq);
      assert.deepStrictEqual(C.coefs(x.eq), C.solve(C.skeleton(x.eq)), 'not the smallest set: ' + x.eq);
      if (x.skel) assert.ok(C.same(C.skeleton(x.eq), x.skel), 'skeleton differs: ' + x.skel);
      if (x.word) assert.ok(C.same(C.wordToSkeleton(x.word), C.skeleton(x.eq)), 'word equation differs: ' + x.word);
    }
    for (const e of d.unbalanced || []) assert.ok(!C.balanced(e), 'shown as unbalanced but balances: ' + e);
  });
}

// quiz sets: any line with "->" in a right answer (starting "*") that looks like a balanced equation must balance
test('Unit 5 quiz sets: equations marked right balance', () => {
  const dir = path.join(__dirname, '../../quiz/sets');
  for (const f of fs.readdirSync(dir).filter(f => /^chem-reactions-5-[2-9]\.txt$/.test(f))) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of txt.matchAll(/^\* (.*->.*)$/gm)) if (/^\s*\d/.test(m[1]) || /\s\d[A-Z]/.test(m[1])) assert.ok(C.balanced(m[1]), f + ': ' + m[1]);
  }
});
