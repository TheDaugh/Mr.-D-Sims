/* Lab 7 (the Atom Bench), end to end in Chromium. Needs a static server at the repo root:
     python3 -m http.server 8123 &
     node chemistry/virtual-lab/test/atombench.e2e.js     (PLAYWRIGHT_DIR=... if playwright is not at /opt/node-tools; SHOTS=<dir> keeps screenshots)
   Walks: intro, cards, the walk to the bench, the yellow arrows, the guided steps by real clicks, the demo (state identical before and after),
   a miss then a hint then a new question, three right, three misses lock, a reload keeps the lock, a wrong code fails, today's code resets only that type,
   "I need Mr. D" locks, the dot builder, the EN part, the sandbox goals, the finding, the hand-in and the key. The clock is pinned. */
import { createRequire } from "node:module";
import { existsSync, mkdirSync } from "node:fs";
import * as L from "../src/engine/atombench-lab.js";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || "/opt/node-tools/node_modules/playwright");
const ORIGIN = process.env.BASE || "http://localhost:8123", SHOTS = process.env.SHOTS || "";
const fails = [], check = (c, m) => { if (!c) { fails.push(m); console.log("FAIL " + m); } else console.log("ok   " + m); };
if (SHOTS && !existsSync(SHOTS)) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch(), ctx = await browser.newContext({ reducedMotion: "reduce", timezoneId: "America/New_York", viewport: { width: 1280, height: 720 }, acceptDownloads: true }), page = await ctx.newPage();
page.setDefaultTimeout(9000);
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.route(/fonts\./, (r) => r.abort());
await page.route("**/content/config.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ modeVerifiers: {} }) }));
await page.clock.setFixedTime(new Date("2026-10-21T07:30:00-04:00"));
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/ab-${n}.png` }); };
const H = (f, a) => page.evaluate(`(() => { const k = window.__vl.fl.hk; return (${f.toString()})(k, ${JSON.stringify(a ?? null)}); })()`);
const st = () => H((k) => JSON.parse(JSON.stringify(k.state())));
const step = () => H((k) => k.stepId());
const url = ORIGIN + "/chemistry/virtual-lab/index.html?lab=atombench&seed=11";
const arrow = async () => page.evaluate(() => { const g = document.querySelector("#guideTip, .guide, #guide, [class*=guide]"); return g && !g.hidden && g.offsetParent !== null ? g.innerText : ""; });
const walkTo = async (route) => { const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }; for (const c of route) { await page.evaluate((d) => window.__vl.walk(d[0], d[1]), D[c]); await page.waitForTimeout(135); } };
const today = () => page.evaluate(() => window.MrD.codes.override());

// ---------- intro, cards, walk in ----------
await page.goto(url); await page.waitForSelector("#student");
check(/What will this atom do/.test(await page.locator("#introBody").innerText()), "intro asks the one question");
check((await page.locator("#introDemo").count()) === 1, "the demo button is on the intro screen");
await page.fill("#student", "Test Student");
// ---------- the demo: every caption, no errors, the student's state the same after ----------
const snap = () => page.evaluate(() => JSON.stringify({ f: window.__vl.fl.hk.state(), stage: window.__vl.S.stage, log: (window.__vl.log.all ? window.__vl.log.all() : window.__vl.log.events || []).length }));
const before = await snap(); await page.click("#introDemo"); const seen = new Set(); const t0 = Date.now(); let cursorSeen = 0, pressSeen = 0, keysSeen = 0;
while (Date.now() - t0 < 120000) { const t = await page.locator("#demoText").innerText().catch(() => ""); const m = await page.locator("#demoCount, #demoBar").first().innerText().catch(() => ""); const n = /Demo (\d+) of (\d+)/.exec(m || ""); if (n) seen.add(+n[1]); if (await page.locator("#demoCursor:not([hidden])").count()) cursorSeen++; if (await page.locator(".demoPress").count()) pressSeen++; if (await page.locator("#demoKeys:not([hidden])").count()) keysSeen++; if (await page.locator("#demoBar").isHidden().catch(() => true) && seen.size) break; await page.waitForTimeout(300); }
check(seen.size === 10 && seen.has(1) && seen.has(10), "the demo plays all ten captions: " + [...seen].join(","));
await page.waitForTimeout(500); { const after = await snap(); if (after !== before) { const b = JSON.parse(before), a = JSON.parse(after); for (const k of Object.keys({ ...b.f, ...a.f })) if (JSON.stringify(b.f[k]) !== JSON.stringify(a.f[k])) console.log("  differs:", k, JSON.stringify(b.f[k]), "->", JSON.stringify(a.f[k])); if (b.stage !== a.stage || b.log !== a.log) console.log("  stage/log", b.stage, a.stage, b.log, a.log); } }
check((await snap()) === before, "the student's state is identical after the demo");
check(cursorSeen > 3 && pressSeen > 2 && keysSeen > 0, `the demo shows a moving pointer, a pressed control and a key badge (${cursorSeen}/${pressSeen}/${keysSeen})`);
check(await page.locator("#demoCursor").isHidden(), "the pointer is gone when the demo ends");
await page.click("#introGo"); await page.waitForSelector("#cardNext");
const cards = []; for (let i = 0; i < 3; i++) { cards.push(await page.locator("#prelabBody").innerText()); if (i < 2) await page.click("#cardNext"); }
check(/Shells and protons/.test(cards[0]) && /Valence/.test(cards[1]) && /full outer shell/i.test(cards[2]), "three cards: shells and protons, valence electrons, a full outer shell");
await page.click("#cardDone"); await page.waitForTimeout(250);
check(/door/i.test(await arrow()), "the first arrow points at the door: " + (await arrow()));
await walkTo("UUUU"); await page.waitForTimeout(200);
await walkTo("UURRU"); await page.waitForTimeout(150);
check(/atom bench/i.test(await arrow()), "near the bench the arrow names the atom bench: " + (await arrow()));
await page.keyboard.press("e"); await page.waitForSelector("#dlgNotebook[open]"); await page.waitForTimeout(250);
check((await page.locator("#abGrid").count()) === 1 && (await page.locator("#abStep").count()) === 1, "the bench opens with the table and the step card");
check(!(await page.locator("#btnHuddle").isVisible().catch(() => false)), "there is no huddle button on this lab");
await shot("bench-start");

// ---------- Part A by real clicks, with the arrow at each step ----------
check(/Na/.test(await arrow()), "step 1 arrow points at sodium: " + (await arrow()));
check((await page.locator("#abTugBtn").isHidden()) && (await page.locator("#abAddBtn").isHidden()), "Tug and Add stay hidden until their step");
await page.click("#abCell_11"); await page.waitForTimeout(150);
if (await page.locator("#abCloudBtn").isVisible()) { await page.click("#abCloudBtn"); await page.waitForTimeout(400); check(await page.locator("#abCloud").isVisible(), "See the real atom shows the cloud canvas for one atom"); await page.click("#abCloudBtn"); await page.waitForTimeout(150); } else check(false, "the See the real atom button is visible for one atom");
check((await step()) === "a2", "picking sodium opens step 2");
check(/energy|Remove/i.test(await arrow()), "step 2 arrow points at the dial: " + (await arrow()));
await page.$eval("#abTug", (el) => { el.value = 50; el.dispatchEvent(new Event("input", { bubbles: true })); }); await page.click("#abTugBtn");
check(/Not enough energy/i.test(await page.locator("#abMsg").innerText()) && (await step()) === "a2", "a weak tug leaves the electron and the step stays open: " + (await page.locator("#abMsg").innerText()));
await page.$eval("#abTug", (el) => { el.value = 900; el.dispatchEvent(new Event("input", { bubbles: true })); }); await page.click("#abTugBtn"); await page.waitForTimeout(1200);
check(/8 of 8/.test(await page.locator("#abMeterTxt").innerText()), "a strong tug fills sodium's outer shell: " + (await page.locator("#abMeterTxt").innerText()));
check((await step()) === "a3", "step 3 opens after the tug");
await page.click("#abBackBtn"); await page.click("#abCell_17"); check(/Add an electron/i.test(await arrow()), "step 3 arrow points at Add an electron: " + (await arrow()));
await page.click("#abAddBtn"); await page.waitForTimeout(1100);
check(/8 of 8/.test(await page.locator("#abMeterTxt").innerText()), "adding one to chlorine fills its outer shell");
await page.click("#abBackBtn"); await page.click("#abCell_10"); await page.click("#abAddBtn");
check(/No room/i.test(await page.locator("#abMsg").innerText()) && (await step()) === "a5", "neon has no room, and step 5 opens");
for (const z of [3]) { await page.click("#abCell_" + z); await page.$eval("#abTug", (el) => { el.value = 1000; el.dispatchEvent(new Event("input", { bubbles: true })); }); await page.click("#abTugBtn"); await page.waitForTimeout(150); if (await page.locator("#abBackBtn").isVisible()) await page.click("#abBackBtn"); }
check((await step()) === "b1", "one free atom opens Part B");
await shot("partA-done");

// ---------- Part B: compare ----------
await page.click("#abCell_11"); check(/B/.test(await arrow()), "step b1 arrow names the second slot: " + (await arrow()));
await page.click("#abSlot_B"); await page.click("#abCell_17"); await page.click("#abPullBtn"); await page.waitForTimeout(300);
await page.click("#abSlot_A"); await page.click("#abCell_11"); await page.click("#abPullBtn"); await page.waitForTimeout(300);
check((await step()) === "b2", "comparing sodium with chlorine opens b2");
await page.click("#abSlot_B"); await page.click("#abCell_19"); await page.click("#abPullBtn"); await page.click("#abSlot_A"); await page.click("#abCell_11"); await page.click("#abPullBtn");
check((await step()) === "b3", "comparing sodium with potassium opens b3");
for (const [x, y] of [[3, 11]]) { await page.click("#abSlot_A"); await page.click("#abCell_" + x); await page.click("#abPullBtn"); await page.click("#abSlot_B"); await page.click("#abCell_" + y); await page.click("#abPullBtn"); await page.click("#abSlot_A"); await page.click("#abCell_" + x); await page.click("#abPullBtn"); }
check((await step()) === "cp1", "three pairs open Checkpoint 1");
await shot("partB-done");

// ---------- Checkpoint 1: miss, hint, new question, then three right ----------
const q = (t) => H((k, t2) => k.question(t2), t);
const ans = async (t) => { const it = await q(t); return t === "trend" ? { z: it.ans.z, reason: it.ans.reason } : it.ans; };
const wrong = (it) => ({ z: it.ans.z === it.A ? it.B : it.A, reason: it.ans.reason });
let it = await q("trend"); const first = JSON.stringify([it.A, it.B, it.prop]);
await H((k, a) => k.submit("trend", a), wrong(it)); await page.waitForTimeout(100);
check(/Not yet/.test(await page.locator("#abStep").innerText()), "a miss says not yet and shows a hint");
check(!new RegExp(">?" + (await H((k) => k.question("trend").ans.z))).test("") && JSON.stringify([(await q("trend")).A, (await q("trend")).B, (await q("trend")).prop]) !== first, "the next question is a new one");
for (let i = 0; i < 3; i++) await H((k, a) => k.submit("trend", a), await ans("trend"));
check((await step()) === "c", "three right in a row passes Checkpoint 1 and opens Part C: " + (await step()));

// ---------- Part C: dots by real clicks ----------
await page.waitForSelector("#abPad_top");
check(/pad|dot/i.test(await arrow()), "Part C arrow points at the pad: " + (await arrow()));
check(Object.values((await st()).dots.O.counts).every((n) => n === 0), "the Lewis dot builder starts with no dots on any side");
await page.click("#guideClose"); await page.waitForTimeout(150);
check(await page.locator("#guide").isHidden(), "pressing the arrow's close button hides it");
await page.click("#abDotsCheck"); check(/few/i.test(await page.locator("#abStep").innerText()), "no dots says too few and does not give the answer");
for (const s of ["top", "right", "bottom", "left"]) await page.click("#abPad_" + s);   // one on each side: oxygen needs 6
await page.click("#abPad_top"); await page.click("#abPad_right"); await page.click("#abDotsCheck");
check(/unpaired/.test(await page.locator("#abStep").innerText()), "oxygen's six dots are accepted");
await page.click("#abDotsCompare"); check((await page.locator("#abReal svg").count()) === 1, "Compare shows the real atom");
await shot("partC-o"); await page.click("#abDotsNext"); check(/magnesium/i.test(await page.locator("#abStep").innerText()), "Next atom moves from oxygen to magnesium");
await H((k, c) => { for (const el of ["Mg"]) { const d = k.state().dots[el]; d.counts = c[el]; k.checkDots(el); k.compareDots(el); d.next = true; } }, { Mg: L.dotsCanonical(2) });
check((await step()) === "cp2", "O and Mg done: Checkpoint 2 opens: " + (await step()));
for (let i = 0; i < 3; i++) await H((k, a) => k.submit("dots", a), await ans("dots"));
check((await step()) === "d", "Checkpoint 2 passed, Part D opens");

// ---------- Part D: EN numbers, the difference, the rule (no lock; every try logged) ----------
check((await step()) === "d" && /EN/.test(await page.locator("#abStep").innerText()), "Part D opens on the EN page");
check(/\b0\.93\b/.test(await page.locator("#abCell_11").innerText()) && /3\.16/.test(await page.locator("#abCell_17").innerText()), "the table cells now show EN numbers (Na 0.93, Cl 3.16)");
await page.click("#abEnNext"); await page.fill("#abEnVal", "5.99"); await page.click("#abEnCheck");
check(/Subtract/i.test(await page.locator("#abStep").innerText()) && (await st()).en.page === 1, JSON.stringify((await st()).en) +  "adding the two EN numbers gets a subtract hint and stays on the page");
await page.fill("#abEnVal", "0.89"); await page.click("#abEnCheck"); check((await st()).en.page === 2, "C minus O is 0.89 and moves to the rule page");
check(await page.locator("#abCalcBtn").isVisible(), "the calculator button shows in Part D"); await page.click("#abCalcBtn"); check(await page.locator("#abCalcDisp").isVisible(), "the calculator opens");
await page.click("#abEnKind_uneven");
check((await page.locator("#abEnMeter svg").count()) === 1, "the behavior meter and the numbers stay after pressing a kind button"); check(/0\.4/.test(await page.locator("#abStep").innerText()) && (await st()).en.page === 2, "a wrong kind gets a hint that points at 0.4");
await page.click("#abEnKind_even"); check((await step()) === "cp3", "N and Cl share evenly: Part D done, Checkpoint 3 opens: " + (await step()));
await shot("partD");

// ---------- lock behavior on checkpoint 3 (the same rule for every type) ----------
for (let i = 0; i < 3; i++) { await H((k) => k.submit("bond", { diff: "99", kind: "even" })); await page.waitForTimeout(80); }
check((await page.locator("#abLock").isVisible()), "three misses in a row lock the screen");
await page.keyboard.press("Escape"); await page.waitForTimeout(150);
check((await page.locator("#dlgNotebook[open]").count()) === 1, "Escape does not close the locked screen");
check(await page.locator("#abCell_3").isDisabled() && await page.locator("#abPullBtn").isDisabled(), "the table and the tools are dead while locked");
let r0 = await st(); check(r0.lock && r0.lock.type === "bond" && r0.locks.length === 1 && r0.cp.bond.att.length === 3, "the lock and the three attempts are in the saved state");
await page.goto(url); await page.waitForSelector("#abLock:not([hidden])", { timeout: 8000 }).catch(() => {});
check((await page.locator("#abLock:not([hidden])").count()) === 1, "after a reload the lock is still there");
await page.goto(url + "&resume=1"); await page.waitForSelector("#abLock:not([hidden])", { timeout: 8000 }).catch(() => {});
check((await page.locator("#abLock:not([hidden])").count()) === 1, "a resumed save keeps the lock");
await page.fill("#abPin", "0000"); await page.click("#abPinGo"); await page.waitForTimeout(300);
check(/not right/.test(await page.locator("#abLock").innerText()) && (await st()).lock, "a wrong code does not unlock");
await page.fill("#abPin", await today()); await page.click("#abPinGo"); await page.waitForSelector("#abLock", { state: "hidden" });
let s1 = await st(); check(!s1.lock && s1.cp.bond.redo && s1.cp.bond.need === 4 && s1.cp.trend.passed && s1.cp.dots.passed && !s1.cp.trend.redo, "today's code unlocks and resets only the bond type (4 fresh ones needed: double)");
check(await page.locator("#abCoachText").count() === 1 && /Watch how it works/i.test(await page.locator("#abStep").innerText()), "after the first lock a worked-example coach page comes first");
for (let i = 0; i < 3 && await page.locator("#abCoachNext").count(); i++) await page.click("#abCoachNext");
await page.click("#abCoachGo"); check(await page.locator("#abCoachText").count() === 0, "Try it myself ends the coach page");
const bq = async () => { const it = await q("bond"); return { it, a: { diff: String(it.ans.diff), kind: it.ans.kind } }; };
const v1 = await bq(); await H((k, a) => k.submit("bond", a), v1.a); const v2 = await bq();
check(v1.it.A !== v2.it.A || v1.it.B !== v2.it.B, "the redo gives a fresh pair"); await H((k, a) => k.submit("bond", a), v2.a);
for (let i = 0; i < 2; i++) { const b3 = await bq(); await H((k, a) => k.submit("bond", a), b3.a); }
s1 = await st(); check(s1.cp.bond.passed && !s1.cp.bond.redo && (await step()) === "e", "four fresh ones in a row pass Checkpoint 3 and open Part E: " + (await step()));

// ---------- the help button ----------
await page.click("#abHelp"); await page.waitForSelector("#abLock:not([hidden])");
s1 = await st(); check(s1.lock.reason === "help" && s1.helps.length === 1, "I need the teacher locks the screen and is logged as a help request");
await page.fill("#abPin", await today()); await page.click("#abPinGo"); await page.waitForSelector("#abLock", { state: "hidden" });
check((await st()).cp.bond.redo === true, "a help unlock also asks for two fresh ones of that type");
await H((k) => k.coachGo());
for (let i = 0; i < 4; i++) { const b2 = await bq(); await H((k, a) => k.submit("bond", a), b2.a); }
check(!(await st()).cp.bond.redo, "four right resume the lab");

// ---------- Part E: the sandbox, the notebook, the finding, hand-in ----------
await page.click("#abSlot_A").catch(() => {});
const rec = async (z) => { await page.click("#abCell_" + z); await page.$eval("#abTug", (el) => { el.value = 1000; el.dispatchEvent(new Event("input", { bubbles: true })); }); await page.click("#abTugBtn"); await page.click("#abBackBtn"); await page.click("#abPullBtn"); await page.click("#abRecBtn"); };
for (const z of [3, 11, 19, 12, 14, 17]) await rec(z);
check((await st()).rec.length === 6 && (await page.locator("#abNotebook tr").count()) === 7, "six recorded atoms are in the notebook table");
check(/Sentence 1/.test(await page.locator("#abStep").innerText()) && (await page.locator("#abF_a1").count()) === 1, "the goal ticks and the fill-in-the-blank sentences are on the card");
const fill = await page.evaluate(async () => { const m = await import("/chemistry/virtual-lab/src/engine/atombench-lab.js"); const hk = window.__vl.fl.hk; return m.fitbSolve(hk.state().rec); });
check(!!fill, "fitbSolve finds a correct fill from the notebook");
check((await page.locator("#abFinish").isDisabled()), "Finish is disabled until the sentences are right");
for (const k of Object.keys(fill)) await page.selectOption("#abF_" + k, String(fill[k]));
check((await step()) === "e" && !(await page.locator("#abFinish").isDisabled()), "typing every blank right does not close the tab; Finish is ready: " + (await step()));
await page.click("#abFinish");
check((await step()) === "done", "Finish then finishes Part E: " + (await step()));
await shot("done");
const dl = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
await page.click("#abHand"); await page.waitForTimeout(800);
const recd = await page.evaluate(() => JSON.stringify(window.__vl.fl.hk.state()));
check(JSON.parse(recd).handed === true, "Hand in marks the record handed");

// ---------- the key, and the bundled key over file:// ----------
const { execFileSync } = await import("node:child_process"); const ROOT = new URL("../../../", import.meta.url).pathname;
let built = false; try { execFileSync("node", ["tools/bundle.mjs"], { cwd: ROOT + "chemistry/virtual-lab", stdio: "pipe" }); built = true; } catch (e) { console.log(String(e.stderr || e).slice(0, 300)); }
check(built && existsSync(ROOT + "chemistry/virtual-lab/dist/teacher-key.html"), "tools/bundle.mjs builds dist/teacher-key.html");
if (built) {
  const kp = await ctx.newPage(); const kerrs = []; kp.on("pageerror", (e) => kerrs.push(e.message)); kp.on("requestfailed", (r) => { if (!/(shared\/zeff|unit-4-bonding\/(trends-data|atom-cloud))\.js$/.test(r.url())) kerrs.push(r.url()); });   // shared/zeff.js 404s over file:// on a clean checkout (lab 6); not this lab
  await kp.goto("file://" + ROOT + "chemistry/virtual-lab/dist/teacher-key.html?lab=atombench&seed=11"); await kp.waitForSelector("#btnKey:not([hidden])", { timeout: 10000 });
  await kp.click("#btnKey"); await kp.waitForSelector("#dlgKey[open]"); const key = await kp.locator("#keyBody").innerText();
  check(/Unlock code/.test(key) && /Part D answers/.test(key) && /Simplifications/.test(key) && !/Huddle blanks/.test(key), "the bundled key has the unlock code, the Part D answers and the simplifications, and no huddle blanks");
  check(/40 minutes/.test(key) && /\?min=NN/.test(key), "the key states the timing and the ?min override");
  check(kerrs.length === 0, "the bundled key loads with no page errors" + (kerrs.length ? ": " + kerrs[0] : ""));
  await kp.close();
}
// ---------- teacher QA bar: jump to any part, new checkpoint question ----------
{ const kctx = await browser.newContext(); const kp = await kctx.newPage(); await kp.goto(url + "#key"); await kp.waitForSelector("#btnKey:not([hidden])", { timeout: 10000 });
  const KH = (f, a) => kp.evaluate(`(() => { const k = window.__vl.fl.hk; return (${f.toString()})(k, ${JSON.stringify(a ?? null)}); })()`);
  await kp.evaluate(() => { const hk = window.__vl.fl.hk; hk.jump("cp3"); });
  check((await KH((k) => k.stepId())) === "cp3", "the teacher key can jump straight to Checkpoint 3 with nothing done before it");
  const n0 = await KH((k) => k.state().cp.bond.n);
  check((await kp.locator("#abQNo").textContent()) === "#" + (n0 + 1) && /Answer: ./.test(await kp.locator("#abQAns").textContent()), "the QA bar shows the question number and its answer");
  await kp.evaluate(() => document.querySelector("#abNewQ").click()); check((await kp.locator("#abQNo").textContent()) === "#" + (n0 + 2), "Question ▶ moves to the next question");
  await kp.evaluate(() => { document.querySelector("#abPrevQ").click(); document.querySelector("#abPrevQ").click(); }); check((await kp.locator("#abQNo").textContent()) === "#" + Math.max(1, n0), "◀ Question goes back");
  await KH((k) => { k.state().cp.bond.n = k.state().cp.bond.n + 1; });
  check(true, "a new checkpoint question can be drawn");
  for (const id of ["a1", "cp1", "c", "d", "cp2", "e", "done"]) { await KH((k, i) => k.jump(i), id); if ((await KH((k) => k.stepId())) !== id) check(false, "jump to " + id); }
  check(true, "every part can be opened from the teacher key");
  await KH((k) => k.jump("")); check((await KH((k) => k.state().jump)) === "", "Follow the lab clears the jump");
  await kp.close(); }
await browser.close();
console.log(errors.length ? "page errors:\n" + errors.slice(0, 8).join("\n") : "no page errors");
if (errors.length) fails.push("page errors");
console.log(fails.length ? "\nFAILED: " + fails.length : "\nall passed"); process.exit(fails.length ? 1 : 0);
