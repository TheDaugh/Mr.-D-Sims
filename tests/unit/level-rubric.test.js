const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), vm = require("node:vm");
const R = require("../../portal/level-rubric.js");
const lv = (o) => Object.assign({ score: 190, first: 170, level: "Nearly there", answered: 20, of: 20, missed: 5, retested: 5, targets: {} }, o);

test("levels follow the score cuts", () => {
  assert.deepStrictEqual([140, 169, 170, 189, 190, 209, 210, 229, 230, 260].map(R.levelIndex), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
});
test("completion: unfinished 0, no retest 1, half 2, all or nothing missed 3", () => {
  const c = (o) => R.score({ lv: lv(o) }).completion;
  assert.strictEqual(c({ answered: 12 }), 0); assert.strictEqual(c({ retested: 0 }), 1); assert.strictEqual(c({ retested: 3 }), 2);
  assert.strictEqual(c({ retested: 5 }), 3); assert.strictEqual(c({ missed: 0, retested: 0 }), 3);
});
test("growth: the retest gain, and a strong first try needs none", () => {
  const g = (o) => R.score({ lv: lv(o) }).growth;
  assert.deepStrictEqual([g({ score: 170 }), g({ score: 175 }), g({ score: 180 }), g({ score: 185 }), g({ score: 190 })], [0, 1, 2, 3, 3]);
  assert.strictEqual(g({ first: 215, score: 215 }), 3); assert.strictEqual(g({ missed: 0, first: 250, score: 250, retested: 0 }), 3);
});
test("achievement is against the goal, default On target", () => {
  const a = (score, goal) => R.score({ lv: lv({ score }) }, goal).achievement;
  assert.deepStrictEqual([a(215), a(195), a(180), a(150)], [4, 3, 2, 1]);          // default goal On target (3)
  assert.deepStrictEqual([a(150, 0), a(180, 1), a(150, 1), a(250, 1)], [4, 4, 3, 4]);   // a lower goal counts the same way
  assert.strictEqual(a(150, 4), 1);   // four levels short still earns 1; only an unfinished check scores 0
});
test("total, label and an unfinished check scores zero", () => {
  const s = R.score({ lv: lv({ score: 220, first: 190, retested: 5 }) }); assert.deepStrictEqual([s.total, s.label, s.level, s.gain], [10, "Exceeds", "On target", 30]);
  const z = R.score({ lv: lv({ answered: 5 }) }); assert.strictEqual(z.total, 0); assert.strictEqual(z.label, "Beginning");
  assert.strictEqual(R.score({}).total, 0);
});
test("trend keeps one row per check (latest day), oldest first", () => {
  const rs = [{ lesson: "b", day: "2026-12-14", lv: lv({}) }, { lesson: "a", day: "2026-12-10", lv: lv({}) }, { lesson: "a", day: "2026-12-11", lv: lv({}) }, { lesson: "x", day: "2026-12-09" }];
  assert.deepStrictEqual(R.trend(rs).map(r => r.lesson + r.day), ["a2026-12-11", "b2026-12-14"]);
});
test("MrD.profile keeps a level check's lv and drops anything else", () => {
  const store = {}, win = { MrD: {}, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => delete store[k] } };
  vm.runInNewContext(fs.readFileSync("shared/profile.js", "utf8"), { window: win, localStorage: win.localStorage });
  win.MrD.profile.record({ course: "stats", lesson: "L", day: "2026-12-14", first: "A", period: "3", items: [{ skill: "s", ok: true }], lv: { score: 195, first: 171, level: "Nearly there", attempt: 0, answered: 20, of: 20, missed: 4, retested: 4, targets: { t1: 180 }, junk: "x" } });
  const r = win.MrD.profile.all()[0]; assert.strictEqual(JSON.stringify(r.lv), JSON.stringify({ score: 195, first: 171, level: "Nearly there", attempt: 0, answered: 20, of: 20, missed: 4, retested: 4, targets: { t1: 180 } }));
  win.MrD.profile.record({ course: "stats", lesson: "G", day: "2026-12-15", first: "A", period: "3", items: [{ skill: "s", ok: true }], lv: { score: 195, first: 171, level: "Nearly there", attempt: 0, goal: 3, answered: 20, of: 20, missed: 4, retested: 4, targets: { t1: 180 } } });
  assert.strictEqual(win.MrD.profile.all().find(x => x.lesson === "G").lv.goal, 3);   // a goal is kept when the check has one
  win.MrD.profile.record({ course: "stats", lesson: "M", day: "2026-12-14", first: "A", period: "3", items: [{ skill: "s", ok: true }] }); assert.strictEqual(win.MrD.profile.all().find(x => x.lesson === "M").lv, undefined);
});
