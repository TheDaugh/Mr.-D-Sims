// Live quiz core: question parsing, chemistry formatting, scoring, ranking, shuffling.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const Q = require('../../quiz/quiz-core.js');

test('parses title, time and questions; blank lines split questions', () => {
  const q = Q.parse('Title: Demo\nTime: 30\n\n1. First?\n* yes\n- no\n\nSecond\nwraps here?\n- a\n+ b\n* c\n- d');
  assert.deepStrictEqual(q.errors, []);
  assert.strictEqual(q.title, 'Demo'); assert.strictEqual(q.time, 30);
  assert.deepStrictEqual(q.questions[0], { text: 'First?', opts: ['yes', 'no'], right: [0] });
  assert.strictEqual(q.questions[1].text, 'Second wraps here?');
  assert.deepStrictEqual(q.questions[1].right, [1, 2]);
});

test('reports bad questions and clamps time', () => {
  const q = Q.parse('Time: 999\n\nNo right?\n- a\n- b\n\nOne answer?\n* a\n\nFive?\n* a\n- b\n- c\n- d\n- e');
  assert.strictEqual(q.time, 120);
  assert.strictEqual(q.questions.length, 0);
  assert.strictEqual(q.errors.length, 3);
  assert.ok(/no right answer/.test(q.errors[0]));
  assert.deepStrictEqual(Q.parse('').errors, ['No questions found.']);
});

test('chemistry formatting escapes first, then adds sub, sup and arrows', () => {
  assert.strictEqual(Q.fmt('2H2O'), '2H<sub>2</sub>O');
  assert.strictEqual(Q.fmt('Ca(OH)2'), 'Ca(OH)<sub>2</sub>');
  assert.strictEqual(Q.fmt('SO4^2-'), 'SO<sub>4</sub><sup>2-</sup>');
  assert.strictEqual(Q.fmt('Na^+'), 'Na<sup>+</sup>');
  assert.strictEqual(Q.fmt('A -> B'), 'A → B');
  assert.ok(!/<img|<script/i.test(Q.fmt('<img src=x onerror=alert(1)><script>')));
});

test('points: 500 to 1000 for right answers, faster is more', () => {
  assert.strictEqual(Q.points(20000, 20000), 1000);
  assert.strictEqual(Q.points(0, 20000), 500);
  assert.strictEqual(Q.points(-50, 20000), 500);
  assert.ok(Q.points(15000, 20000) > Q.points(5000, 20000));
});

test('rank shares ties', () => {
  const r = Q.rank([{ name: 'b', score: 5 }, { name: 'a', score: 9 }, { name: 'c', score: 5 }]);
  assert.deepStrictEqual(r.map(p => p.name + p.rank), ['a1', 'b2', 'c2']);
});

test('shuffle keeps the right answers right', () => {
  const qs = Q.parse(fs.readFileSync(path.join(__dirname, '../../quiz/sets/chem-reactions.txt'), 'utf8')).questions;
  for (let n = 0; n < 50; n++) {
    Q.shuffle(qs).forEach((s, i) => {
      assert.deepStrictEqual(s.opts.slice().sort(), qs[i].opts.slice().sort());
      assert.deepStrictEqual(s.right.map(k => s.opts[k]).sort(), qs[i].right.map(k => qs[i].opts[k]).sort());
    });
  }
});

test('game codes avoid look-alike characters', () => {
  for (let n = 0; n < 200; n++) assert.match(Q.code(), /^[A-HJKMNP-Z2-9]{5}$/);
});

test('the chemical reactions set parses cleanly', () => {
  const q = Q.parse(fs.readFileSync(path.join(__dirname, '../../quiz/sets/chem-reactions.txt'), 'utf8'));
  assert.deepStrictEqual(q.errors, []);
  assert.strictEqual(q.title, 'Chemical reactions');
  assert.ok(q.questions.length >= 15);
  q.questions.forEach(x => assert.strictEqual(x.right.length, 1));
});
