// Lab 7's room, words and wiring: every rig can be reached, the renderer draws each rig with this folder's art, the host and hub register the lab,
// every UI string the code asks for is in the lab file (and none is unused), and no student string names the teacher or a tier.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { parseRoom, reachable } from "../../../shared/virtual-lab/room.js";
import { createRoomRenderer } from "../../../shared/virtual-lab/roomview.js";
import { art, icons } from "../src/ui/art.js";
import * as E from "../src/engine/testlab.js";

const rd = (f) => readFileSync(new URL(f, import.meta.url), "utf8"), J = (f) => JSON.parse(rd("../content/" + f));
const def = J("rooms/physics-testlab.json"), lab = J("labs/07-test-lab.json"), room = parseRoom(def), U = lab.ui;
const flat = (o) => (o == null ? [] : typeof o === "string" ? [o] : Array.isArray(o) ? o.flatMap(flat) : typeof o === "object" ? Object.values(o).flatMap(flat) : []);

test("every object can be reached, each rig is two tiles, and the demo's walk (UUUU from the start) faces the friction tester", () => {
  const spots = []; room.rows.forEach((r, y) => [...r].forEach((ch, x) => { const t = room.legend[ch]; if (t.id) spots.push({ id: t.id, x, y }); }));
  assert.deepEqual([...new Set(spots.map((s) => s.id))].sort(), ["bend_rig", "door", "friction_rig", "hoist_rig", "notice", "stepcard"]);
  for (const s of spots) assert.ok(reachable(room, room.start, s, { goggles: true, apron: true }), s.id);
  for (const id of ["friction_rig", "bend_rig", "hoist_rig"]) assert.equal(spots.filter((s) => s.id === id).length, 2, id);
  assert.equal(room.legend[def.rows[def.start.y - 5][def.start.x]].id, "friction_rig");
  assert.equal(room.legend[def.rows[def.start.y - 2][def.start.x]].id, "door");
});
test("the renderer draws every rig with this folder's art, and each rig has a hover picture", () => {
  let n = 0; const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : typeof k === "string" && /fill|stroke|arc|lineTo|moveTo|rect|beginPath|closePath|save|restore|translate|scale|setTransform|fillText|measureText|drawImage|createLinearGradient|createRadialGradient|clip|quadraticCurveTo|ellipse/.test(k) ? (...a) => { n++; return k === "measureText" ? { width: 10 } : k.startsWith("create") ? { addColorStop() {} } : undefined; } : undefined), set: (o, k, v) => { o[k] = v; return true; } });
  const e = createRoomRenderer({ width: 0, height: 0, getContext: () => ctx }, room, art); e.draw({ x: 6, y: 4, face: "u" }, {}, false, { tile: room.legend.F, x: 6, y: 3 }, 1);
  assert.ok(n > 100); for (const id of ["friction_rig", "bend_rig", "hoist_rig"]) assert.equal(typeof icons[id], "function", id);
});
test("the lab file, the host and the hub register lab 7: kind, room, locked mode, 40 minutes, three sign-offs, no huddle", () => {
  assert.equal(lab.kind, "testlab"); assert.equal(lab.roomFile, "physics-testlab"); assert.equal(lab.lock, true); assert.equal(lab.noPPE, true);
  assert.equal(lab.lengthMin, 40); assert.deepEqual(lab.checkpoints, E.CK_TYPES); assert.ok(lab.minActiveMin < lab.lengthMin);
  const host = rd("../src/host.js"); assert.match(host, /"07-test-lab": "07-test-lab\.json"/); assert.match(host, /kinds: \{[^}]*testlab[^}]*\}/);
  const ui = rd("../src/ui/testlab.js"); assert.match(ui, /huddle1AtMin: 999, huddle2AtMin: 999/); assert.match(ui, /shared\/virtual-lab\/checkpoint\.js/);
  const win = {}; vm.runInNewContext(rd("../../sims.js"), { window: win }); const e = win.UNITS.flatMap((u) => u.entries).find((x) => /lab=07-test-lab/.test(x.href));
  assert.ok(e && e.type === "lab" && e.teacher.some((t) => /#key/.test(t.href)));
});
test("every string the code asks for is in the lab file, none is unused, and every step has a why and a how", () => {
  const own = rd("../src/ui/testlab.js"), app = rd("../../../chemistry/virtual-lab/src/ui/app.js");
  const used = new Set([...own.matchAll(/\bU\.([A-Za-z0-9_]+)/g)].map((m) => m[1]));
  for (const [, pre] of own.matchAll(/U\["([A-Za-z_]+)" \+/g)) for (const k of Object.keys(U)) if (k.startsWith(pre)) used.add(k);
  for (const m of app.matchAll(/fl\.text\("([A-Za-z0-9]+)"\)/g)) used.add(m[1]); for (const k of ["doneInfo", "exitHead"]) if (app.includes("lab.ui." + k)) used.add(k);
  assert.deepEqual([...used].filter((k) => !(k in U) && own.includes("U." + k)), [], "keys the code uses but the lab file lacks");
  assert.deepEqual(Object.keys(U).filter((k) => !used.has(k)), [], "strings nobody shows");
  for (const c of ["fMass", "fFlip", "fMu", "fF", "bLever", "bFlip", "bK", "bDial", "hRest", "hSign", "hMa", "hMass", "hT", "num"]) assert.ok(U["cpHint_" + c], c);
  for (const f of E.HOIST_FORMS) assert.ok(U["cpHow_" + f], f);
  for (const [id, s] of Object.entries(lab.steps)) if (id !== "done") assert.ok(s.do && s.why && s.how, id);
  assert.equal(lab.demo.length, 14);
});
test("no student string names the teacher, a tier, or a word above this course (stress, strain, modulus, elastic limit)", () => {
  const strings = flat([lab.title, lab.intro, lab.introSteps, lab.hook, lab.goal, lab.cards, lab.steps, lab.arrows, lab.demo, lab.quests.map((q) => [q.text, q.hint]),
    Object.entries(U).filter(([k]) => !["coachKey", "keyLock"].includes(k)).map(([, v]) => v), Object.values(def.legend).map((l) => [l.label, l.name, l.text])]);
  const bad = strings.filter((s) => /Mr\. D|\bIan\b|extension|challenge|optional|bonus|\btier|★|stress|strain|modulus|elastic limit|Young/i.test(s));
  assert.deepEqual(bad, []); assert.ok(strings.length > 150);
});
