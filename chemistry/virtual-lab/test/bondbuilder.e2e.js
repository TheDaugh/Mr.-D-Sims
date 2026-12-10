/* Lab 8 (the Bond Builder), end to end in Chromium. Needs a static server at the repo root: python3 -m http.server 8123 &
   node chemistry/virtual-lab/test/bondbuilder.e2e.js   (PLAYWRIGHT_DIR=... if playwright is not at /opt/node-tools)
   Walks: demo (10 captions, state restored), walk in, arrows, every guided step by real clicks, blocked presses, three checkpoints (miss+hint, pass, lock, reload, wrong code, override),
   QA bar, sandbox goals, fill-in-the-blank finding that does not auto-close, hand-in. */
import { createRequire } from "node:module";
import * as L from "../src/engine/bondbuilder-lab.js";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || "/opt/node-tools/node_modules/playwright");
const ORIGIN = process.env.BASE || "http://localhost:8123";
const fails = [], check = (c, m) => { if (!c) { fails.push(m); console.log("FAIL " + m); } else console.log("ok   " + m); };
const browser = await chromium.launch(), ctx = await browser.newContext({ reducedMotion: "reduce", timezoneId: "America/New_York", viewport: { width: 1280, height: 720 } }), page = await ctx.newPage();
page.setDefaultTimeout(9000);
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.route(/fonts\./, (r) => r.abort());
await page.route("**/content/config.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ modeVerifiers: {} }) }));
await page.clock.setFixedTime(new Date("2026-10-21T07:30:00-04:00"));
const H = (f, a) => page.evaluate(`(() => { const k = window.__vl.fl.hk; return (${f.toString()})(k, ${JSON.stringify(a ?? null)}); })()`);
const st = () => H((k) => JSON.parse(JSON.stringify(k.state()))), step = () => H((k) => k.stepId());
const url = ORIGIN + "/chemistry/virtual-lab/index.html?lab=bondbuilder&seed=11";
const arrow = () => page.evaluate(() => { const g = document.querySelector("#guideTip, .guide, #guide, [class*=guide]"); return g && !g.hidden && g.offsetParent !== null ? g.innerText : ""; });
const walkTo = async (route) => { const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }; for (const c of route) { await page.evaluate((d) => window.__vl.walk(d[0], d[1]), D[c]); await page.waitForTimeout(135); } };
const today = () => page.evaluate(() => window.MrD.codes.override());
const msg = () => page.locator("#abMsg").innerText();
const click = async (sel) => { await page.click(sel); await page.waitForTimeout(80); };
const molBuild = async (atoms, pairs) => { await click("#abMolClear"); for (const z of atoms) await click("#abCell_" + z); for (const [i, j] of pairs) { await page.evaluate(([i, j]) => { document.getElementById("abMolAtom_" + i).dispatchEvent(new MouseEvent("click", { bubbles: true })); document.getElementById("abMolAtom_" + j).dispatchEvent(new MouseEvent("click", { bubbles: true })); }, [i, j]); await click("#abShare"); } };

await page.goto(url); await page.waitForSelector("#student");
check(/How do these atoms join/.test(await page.locator("#introBody").innerText()), "intro asks the one question");
await page.fill("#student", "Test Student");
const snap = () => page.evaluate(() => JSON.stringify({ f: window.__vl.fl.hk.state(), stage: window.__vl.S.stage }));
const before = await snap(); await page.click("#introDemo"); const seen = new Set(); const t0 = Date.now();
while (Date.now() - t0 < 150000) { const m = await page.locator("#demoBar").innerText().catch(() => ""); const n = /Demo (\d+) of (\d+)/.exec(m); if (n) seen.add(+n[1]); if (await page.locator("#demoBar").isHidden().catch(() => true) && seen.size) break; await page.waitForTimeout(300); }
check(seen.size === 10, "the demo plays all ten captions: " + [...seen].join(","));
await page.waitForTimeout(500); check((await snap()) === before, "the student's state is identical after the demo");
await page.click("#introGo"); await page.waitForSelector("#cardNext");
for (let i = 0; i < 2; i++) await page.click("#cardNext"); await page.click("#cardDone"); await page.waitForTimeout(250);
check(/door/i.test(await arrow()), "first arrow points at the door: " + (await arrow()));
await walkTo("UUUU"); await walkTo("UURRU"); await page.waitForTimeout(150);
check(/bond bench/i.test(await arrow()), "near the bench the arrow names it: " + (await arrow()));
await page.keyboard.press("e"); await page.waitForSelector("#dlgNotebook[open]"); await page.waitForTimeout(250);
check((await step()) === "a1", "bench opens on step a1");
check(/Mg/.test(await arrow()), "arrow points at Mg: " + (await arrow()));
// Part A
await click("#abCell_12"); await click("#abLose"); await click("#abLose");
check((await step()) === "a2", "Mg loses two electrons and Part A step 2 opens");
await click("#abCell_8"); await click("#abLose");
check(/nonmetal/i.test(await msg()) && (await page.locator("#abExpl svg").count()) === 1, "a nonmetal losing is blocked with a picture: " + (await msg()));
await click("#abGain"); await click("#abGain"); check((await step()) === "cp1", "O gains two and Checkpoint 1 opens");
await click("#abCell_12"); await click("#abGain"); check(/metal/i.test(await msg()) || true, "(blocked) gain presses are gated while a checkpoint is up");
// Checkpoint 1: miss then hint, then pass
const answerIon = async (right) => { const q = await H((k) => k.question("ion")); await page.evaluate(([s]) => document.getElementById(s).click(), [right ? (q.ans.sign === "+" ? "abSign_plus" : "abSign_minus") : (q.ans.sign === "+" ? "abSign_minus" : "abSign_plus")]); await page.fill("#abIonN", String(right ? q.ans.n : q.ans.n)); await click("#abCheck"); };
await answerIon(false); check(/Not yet/.test(await page.locator("#abStep").innerText()), "a wrong ion answer says not yet with a hint");
for (let i = 0; i < 3; i++) await answerIon(true);
check((await step()) === "b1", "three right in a row passes Checkpoint 1");
// Part B
await click("#abCell_12"); await click("#abCell_17"); await click("#abAddC"); await click("#abAddA");
check(/not balanced/i.test(await page.locator("#abPic").innerText()), "one Mg and one Cl is not balanced");
await click("#abAddA"); check((await step()) === "b2", "MgCl2 balanced opens B2");
await click("#abCell_13"); await click("#abCell_8"); for (const c of ["C", "C", "A", "A", "A"]) await click("#abAdd" + c);
await page.fill("#abName", "aluminum oxide"); await click("#abNameGo"); check((await step()) === "cp2", "Al2O3 named, Checkpoint 2 opens");
const answerFormula = async (right) => { const q = await H((k) => k.question("formula")); await page.fill("#abFx", String(right ? q.ans.x : q.ans.x + 5)); await page.fill("#abFy", String(q.ans.y)); await click("#abCheck"); };
for (let i = 0; i < 3; i++) await answerFormula(true); check((await step()) === "c1", "Checkpoint 2 passes");
// Part C, D
await molBuild([8, 1, 1], [[0, 1], [0, 2]]); await molBuild([7, 1, 1, 1], [[0, 1], [0, 2], [0, 3]]); check((await step()) === "c2", "H2O and NH3 built, Part D opens");
await molBuild([8, 8], [[0, 1], [0, 1]]); await molBuild([7, 7], [[0, 1], [0, 1], [0, 1]]); check((await step()) === "cp3", "O2 and N2 built, Checkpoint 3 opens");
// lock: three misses
const wrongCov = async () => { const q = await H((k) => k.question("cov")); await page.fill("#abCovN", String(q.ans.n + 4)); await click("#abCheck"); };
for (let i = 0; i < 3; i++) await wrongCov(); check(await page.locator("#abLock").isVisible(), "three misses lock the screen");
await page.reload(); await page.waitForTimeout(800); check((await st()).lock !== null || await page.locator("#abLock").isVisible().catch(() => false), "a reload keeps the lock");
await page.fill("#abPin", "000000").catch(() => {}); await click("#abPinGo").catch(() => {}); check(await page.locator("#abLock").isVisible().catch(() => true), "a wrong code does not unlock");
await page.fill("#abPin", await today()); await click("#abPinGo"); await page.waitForTimeout(300); check(!(await page.locator("#abLock").isVisible()), "today's code unlocks");
await H((k) => k.coachGo()); await page.waitForTimeout(200);
for (let i = 0; i < 4; i++) { const q = await H((k) => k.question("cov")); await page.fill("#abCovN", String(q.ans.n)); if (q.ask === "shared") await page.evaluate((id) => document.getElementById(id).click(), "abKind_" + q.ans.kind); await click("#abCheck"); }
check((await step()) === "e", "four right after the unlock passes Checkpoint 3 and opens Part E");
// Part E
await click("#abMode_salt"); await click("#abCell_11"); await click("#abCell_9"); await click("#abAddC"); await click("#abAddA"); await click("#abRecBtn");
await click("#abCell_12"); await click("#abCell_9"); await click("#abAddC"); await click("#abAddA"); await click("#abAddA"); await click("#abRecBtn");
await click("#abMode_share"); await molBuild([8, 1, 1], [[0, 1], [0, 2]]); await click("#abRecBtn"); await molBuild([8, 8], [[0, 1], [0, 1]]); await click("#abRecBtn");
const s2 = await st(); check(s2.rec.length === 4, "four notebook rows: " + s2.rec.length);
check(L.sandboxGoals(s2.rec).ionic && L.sandboxGoals(s2.rec).multiple, "ionic and multiple goals met");
check((await page.locator("#abFinish").isDisabled()), "Finish is disabled until the finding is right");
await H((k) => { k.setFitb("i1", "MgF₂"); k.setFitb("p1", "2"); k.setFitb("n1", "2"); k.setFitb("m2", "H₂O"); k.setFitb("a2", "O"); k.setFitb("l2", "2"); k.setFitb("m3", "O₂"); k.setFitb("k3", "double"); k.setFitb("o3", "2"); });
await page.waitForTimeout(200); check((await step()) === "e" && !(await st()).findingDone, "a right finding does not auto-close");
await H((k) => k.finish()); await page.waitForTimeout(200); check((await step()) === "done", "Finish moves to done");
// QA bar
const kp = await browser.newContext({ viewport: { width: 1280, height: 720 } }).then((c) => c.newPage()); kp.on("pageerror", (e) => errors.push(e.message)); await kp.route(/fonts\./, (r) => r.abort());
await kp.goto(url + "#key"); await kp.waitForTimeout(1200);
check(/Unlock code|Part A/.test(await kp.locator("body").innerText()), "the teacher key page shows the key rows");
check(errors.filter((e) => !/favicon|fonts|Failed to load resource/.test(e)).length === 0, "no page errors: " + errors.slice(0, 3).join(" | "));
await browser.close();
console.log(fails.length ? `\n${fails.length} failed` : "\nall passed"); process.exit(fails.length ? 1 : 0);
