/* Lab 7 (the Materials Test Lab), end to end in Chromium. Needs a static server at the repo root:
     python3 -m http.server 8123 &
     node physics/virtual-lab/test/testlab.e2e.js          (PLAYWRIGHT_DIR=... if playwright is not at /opt/node-tools; SHOTS=<dir> to keep screenshots)
   Walks the real route with the tutorial arrows, uses every control on the three rigs and catches each planted fault (an unzeroed sensor, a bent bar,
   a lift over the rating), the three sign-offs (a miss gives a hint and a new question, three right pass, three misses lock, the lock survives a reload,
   a wrong code fails, today's code opens a worked example then asks for 4 fresh ones, "Show me how" after two misses, the help button locks),
   the teacher QA bar, hand-in and the record, then plays the demo and checks the student's state is the same before and after. */
import { createRequire } from "node:module";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || "/opt/node-tools/node_modules/playwright");
const ORIGIN = process.env.BASE || "http://localhost:8123", SHOTS = process.env.SHOTS || "";
const fails = [], check = (c, m) => { if (!c) { fails.push(m); console.log("FAIL " + m); } else console.log("ok   " + m); };
if (SHOTS && !existsSync(SHOTS)) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch(), ctx = await browser.newContext({ reducedMotion: "reduce", timezoneId: "America/New_York", viewport: { width: 1280, height: 720 }, acceptDownloads: true }), page = await ctx.newPage();
page.setDefaultTimeout(9000);
const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.route(/fonts\./, (r) => r.abort());
await page.clock.setFixedTime(new Date("2026-10-21T07:30:00-04:00"));
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/testlab-${n}.png` }); };
const hk = (f, a) => page.evaluate(`(() => { const k = window.__vl.fl.hk; return (${f.toString()})(k, ${JSON.stringify(a ?? null)}); })()`);
const st = () => hk((k) => JSON.parse(JSON.stringify(k.state())));
const step = () => hk((k) => k.stepId());
const arrow = async () => page.evaluate(() => { const g = document.getElementById("guide"); return g && !g.hidden ? g.innerText.replace("▼", "").trim() : ""; });
const walkTo = async (route) => { const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }; for (const c of route) { await page.evaluate((d) => window.__vl.walk(d[0], d[1]), D[c]); await page.waitForTimeout(135); } };
const url = ORIGIN + "/physics/virtual-lab/index.html?lab=07-test-lab";
const Q = (t) => hk((k, ty) => k.question(ty), t);
const answer = async (v) => { await page.fill("#tlCkIn", String(v)); await page.click("#tlCkGo"); await page.waitForTimeout(120); };
const cur = () => hk((k) => ({ cp1: "friction", cp2: "bend", cp3: "hoist" })[k.stepId()] || ["friction", "bend", "hoist"].find((t) => k.state().cp[t].redo));
const passCheck = async (n) => { for (let i = 0; i < n; i++) await answer((await Q(await cur())).ans); };

const lesson = async (part) => {
  const n = await hk((k) => k.lessonPages(__vl.S.flame.tab));
  check(await page.locator("#tlLesson").count() === 1 && (await page.locator("#tlZero, #tlRecB, #tlRun_up").count()) === 0, part + ": the station lesson shows and the controls are hidden until it is done");
  for (let i = 0; i < n; i++) {
    const ans = await hk((k, a) => k.lessonAns(a[0], a[1]), [part, i]), wrong = ans === 0 ? 1 : 0;
    await page.click("#tlLesO_" + wrong); check(await page.locator("#tlLesNext").isDisabled() && /\S/.test(await page.locator("#tlLesMsg").innerText()), part + " page " + (i + 1) + ": a wrong answer gives a hint and holds the page");
    if (SHOTS && i === 0) await page.screenshot({ path: `${SHOTS}/testlab-lesson-${part}.png` });
    await page.click("#tlLesO_" + ans); check(await page.locator("#tlLesNext").isEnabled(), part + " page " + (i + 1) + ": the right answer opens Next");
    await page.click("#tlLesNext");
  }
  await page.waitForTimeout(150); check(await page.locator("#tlLesson").count() === 0, part + ": the rig opens after the last lesson page");
};
// ---------- intro, cards ----------
await page.goto(url); await page.waitForSelector("#student");
check((await page.locator("#introDemo").count()) === 1, "the demo button is on the intro screen");
await page.fill("#student", "Test Student");
check(await page.locator("#introGo").isDisabled(), "Start is locked until the demo has been watched");
await page.evaluate(() => localStorage.setItem("vlab:test-lab:demoSeen", "1")); await page.goto(url); await page.waitForSelector("#student");
check(/Goal:/.test(await page.locator("#introBody").innerText()), "intro states the goal");
check(!/Mr\. D|extension|challenge|optional|★/i.test(await page.locator("#introBody").innerText()), "the intro names no teacher and no tier");
await page.fill("#student", "Test Student"); await page.click("#introGo"); await page.waitForSelector("#cardNext");
check(/Zero/.test(await page.locator("#prelabBody").innerText()), "card 1 explains zeroing a sensor");
await page.click("#cardNext"); check(/three right in a row/i.test(await page.locator("#prelabBody").innerText()), "card 2 explains a sign-off");
await page.click("#cardDone"); await page.waitForTimeout(300);

// ---------- tutorial arrows on the real route ----------
check(/door/i.test(await arrow()), "arrow 1 points at the door: " + (await arrow()));
await walkTo("UUU"); await page.waitForTimeout(200);
check(/friction tester/i.test(await arrow()), "after the door, the arrow points at the friction tester: " + (await arrow()));
await walkTo("U"); await page.waitForTimeout(150); await page.keyboard.press("e"); await page.waitForSelector("#dlgNotebook[open]"); await page.waitForTimeout(250);
await lesson("A");
check(/Zero/.test(await arrow()), "at the tester, the arrow says to press Zero: " + (await arrow()));
check(/0\.40 N/.test(await page.locator("#tlDial").innerText()), "the empty tester reads 0.40 N before it is zeroed");
await shot("tester-start");

// ---------- Part A ----------
const mu = await hk((x) => x.mu());
await page.click("#tlArm_2"); await page.click("#tlRecA"); await page.waitForTimeout(100);
check((await st()).fr.rows.length === 0, "Record waits for Zero");
await page.click("#tlZero"); await page.waitForTimeout(100); check(!(await st()).fr.zeroed, "Zero waits for an empty arm");
check(/None/.test(await arrow()), "the arrow says to empty the arm first: " + (await arrow()));
await page.click("#tlArm_0"); await page.click("#tlZero"); await page.waitForTimeout(150);
check((await st()).fr.zeroed && /0\.00 N/.test(await page.locator("#tlDial").innerText()), "zeroed, the empty tester reads 0.00 N");
check(/weight/i.test(await arrow()), "the arrow then points at a weight: " + (await arrow()));
await page.click("#tlArm_2"); await page.waitForTimeout(100);
check(/Record/.test(await arrow()), "with a weight on, the arrow points at Record: " + (await arrow()));
check((await page.locator("#tlDial").innerText()).includes((Math.round(mu * 9.8 * 100) / 100).toFixed(2)), "1 kg on the arm reads μ × 9.8 N");
await page.click("#tlRecA"); await page.click("#tlRecA"); await page.waitForTimeout(100);
check((await st()).fr.rows.length === 1, "recording the same weight twice keeps one row");
check((await page.locator("#tlMu").count()) === 0, "μ waits for three weights");
await page.click("#tlArm_1"); await page.click("#tlRecA"); await page.click("#tlArm_4"); await page.click("#tlRecA"); await page.waitForTimeout(150);
check((await page.locator("#tlRight table.tlTbl tr").count()) === 4, "the table holds three rows");
check(/μ/.test(await arrow()), "the arrow points at the μ box: " + (await arrow()));
await page.fill("#tlMu", String(1 / mu)); await page.click("#tlMuGo"); await page.waitForTimeout(100);
check(/wrong way/.test(await page.locator("#tlLeft").innerText()) && !(await st()).fr.ok, "μ upside down gets the divided-the-wrong-way hint");
await page.fill("#tlMu", String(mu)); await page.click("#tlMuGo"); await page.waitForTimeout(150);
check((await st()).fr.ok && (await step()) === "cp1", "the right μ opens the friction sign-off");
await shot("part-a");

// ---------- sign-off 1: a miss gives a hint (never the answer) and a new question; "Show me how" after two; three right pass ----------
let q = await Q("friction"); await answer(q.ans * 3 + 1);
let leftTxt = await page.locator("#tlCheck").innerText();
check(/Not yet/.test(leftTxt) && !leftTxt.includes(String(q.ans)), "a wrong answer gets a hint that does not give the number");
check((await Q("friction")).key !== q.key, "a miss serves a new question");
check((await page.locator("#tlShowHow").count()) === 0, "no Show me how after one miss");
q = await Q("friction"); await answer(q.ans * 3 + 1);
check((await page.locator("#tlShowHow").count()) === 1, "Show me how appears after two misses in a row");
await page.click("#tlShowHow"); await page.waitForSelector("#tlCoach"); check(/14\.7/.test(await page.locator("#tlCoach").innerText()), "Show me how opens the worked example");
await page.click("#tlCoachNext"); await page.click("#tlCoachNext"); await page.click("#tlCoachGo"); await page.waitForSelector("#tlCheck");
await passCheck(3); let s = await st(); check(s.cp.friction.passed && (await step()) === "b1", "three right in a row pass the friction sign-off");
check(/Signed/.test(await page.locator("#tlQual").innerText()), "the sign-off card shows the friction lead's signature");
check((await page.locator("#tlTab_B").isEnabled()) && (await page.locator("#tlTab_C").isDisabled()), "the bend rig is open; the hoist is not yet");

// ---------- Part B ----------
await page.click("#tlTab_B"); await page.waitForTimeout(100); await lesson("B");
const kb = await hk((x) => x.k());
for (const w of [2, 4, 5]) { await page.click("#tlW_" + w); await page.click("#tlRecB"); }
s = await st(); check(s.bd.rows.length === 3 && Math.abs(s.bd.rows[0].dial - Math.round(10 * 4 / kb * 10) / 10) < 0.01, "the needle reads 10 × load ÷ k");
await page.fill("#tlK", String(kb / 10)); await page.click("#tlKGo"); await page.waitForTimeout(100);
check(/divide the needle by 10/.test(await page.locator("#tlLeft").innerText()), "k from the needle reading gets the lever hint");
await page.fill("#tlK", String(kb)); await page.click("#tlKGo"); await page.waitForTimeout(100);
check((await st()).bd.ok && (await step()) === "b3", "the right k opens the too-much-load step");
await page.click("#tlW_7"); await page.click("#tlRecB"); await page.waitForTimeout(100);
check((await st()).bd.bent && (await st()).bd.rows.length === 3, "7 weights bend the bar, and a bent bar records nothing");
check((await page.locator("#tlReplace").count()) === 0, "Replace waits until the weights are off");
await page.click("#tlW_0"); await page.waitForTimeout(150);
check(/2\.5 mm/.test(await page.locator("#tlDial").innerText()) && /did not come back/.test(await page.locator("#tlLeft").innerText()), "unloaded, the needle stays up and the card says why");
await shot("part-b-bent");
await page.click("#tlReplace"); await page.waitForTimeout(150);
s = await st(); check(!s.bd.bent && s.bd.replaced && (await step()) === "cp2", "replacing the bar opens the bend sign-off");

// ---------- sign-off 2: three misses lock, the lock survives a reload, a wrong code fails, today's code teaches, then 4 fresh ones ----------
for (let i = 0; i < 2; i++) { q = await Q("bend"); await answer(q.ans + 77); }
check(!(await st()).lock, "two misses do not lock");
q = await Q("bend"); await answer(q.ans + 77); await page.waitForSelector("#tlLockBox:not([hidden])");
s = await st(); check(s.lock && s.lock.type === "bend" && s.locks.length === 1, "three misses in a row lock the screen");
check(!/Mr\. D/.test(await page.locator("#tlLockBox").innerText()), "the lock screen names no teacher");
await page.keyboard.press("Escape"); await page.waitForTimeout(150); check((await page.locator("#dlgNotebook[open]").count()) === 1, "Escape does not close the locked screen");
await page.goto(url + "&resume=1"); await page.waitForSelector("#tlLockBox:not([hidden])", { timeout: 8000 }).catch(() => {});
check((await page.locator("#tlLockBox:not([hidden])").count()) === 1, "after a reload the lock is still there");
await page.fill("#tlPin", "0000"); await page.click("#tlPinGo"); await page.waitForTimeout(200);
check(/not right/.test(await page.locator("#tlLockBox").innerText()) && (await st()).lock, "a wrong code does not unlock");
const today = await page.evaluate(() => MrD.codes.override());
await page.fill("#tlPin", today); await page.click("#tlPinGo"); await page.waitForSelector("#tlLockBox", { state: "hidden" });
s = await st(); check(!s.lock && s.cp.bend.redo && s.cp.bend.need === 4 && s.cp.friction.passed && !s.cp.friction.redo, "today's code opens it and resets only the bend sign-off (4 fresh ones)");
check((await page.locator("#tlCoach").count()) === 1 && /needle reading of 15 mm/.test(await page.locator("#tlCoach").innerText()), "after the unlock a worked example comes first");
await page.click("#tlCoachNext"); await page.click("#tlCoachNext"); await page.click("#tlCoachGo"); await page.waitForSelector("#tlCheck");
check(/unlocked/.test(await page.locator("#tlCheck").innerText()), "the screen says how many new ones are needed");
await passCheck(4); s = await st(); check(s.cp.bend.passed && !s.cp.bend.redo && (await step()) === "c1", "four fresh right pass the bend sign-off and open the hoist");

// ---------- Part C ----------
await page.click("#tlTab_C"); await page.waitForTimeout(100); await lesson("C");
await page.click("#tlRun_rest"); s = await st(); check(s.ho.runs.length === 1 && Math.abs(s.ho.runs[0].T - 196) < 0.1, "held still, 20 kg reads its weight");
await page.click("#tlRun_up"); check((await st()).ho.runs.length === 1, "a moving run waits for a prediction");
await page.click("#tlPred_less"); await page.click("#tlRun_up"); await page.waitForTimeout(100);
s = await st(); check(s.ho.runs[1].pred === "less" && s.ho.runs[1].ok === false && s.ho.runs[1].T > 196 && /acceleration arrow/.test(await page.locator("#tlLeft").innerText()), "speeding up going up reads more, and a wrong prediction points at the arrow");
await page.click("#tlPred_less"); await page.click("#tlRun_slow"); await page.waitForTimeout(100);
s = await st(); check(s.ho.runs[2].ok === true && s.ho.runs[2].T < 196 && (await step()) === "c2", "slowing going up reads less; three runs open the overload step");
await page.click("#tlCrate_2"); await page.click("#tlRun_rest"); check(!(await st()).ho.tripped, "40 kg held still is under the rating");
await page.click("#tlPred_more"); await page.click("#tlRun_up"); await page.waitForTimeout(150);
s = await st(); check(s.ho.tripped && /OVERLOAD/.test(await page.locator("#tlRig").innerHTML()) && (await step()) === "cp3", "40 kg speeding up goes over 500 N, lights OVERLOAD and opens the hoist sign-off");
await shot("part-c");

// ---------- sign-off 3: the help button locks; after the code, the worked example, then four fresh right pass ----------
await page.click("#tlHelp"); await page.waitForSelector("#tlLockBox:not([hidden])"); s = await st(); check(s.lock.reason === "help" && s.lock.type === "hoist" && s.helps.length === 1, "the help button locks the screen and is logged");
await page.fill("#tlPin", today); await page.click("#tlPinGo"); await page.waitForSelector("#tlLockBox", { state: "hidden" });
await page.click("#tlCoachNext"); await page.click("#tlCoachNext"); await page.click("#tlCoachGo"); await page.waitForSelector("#tlCheck");
await passCheck(4); s = await st(); check(s.cp.hoist.passed && (await step()) === "done", "four fresh right pass the hoist sign-off");
check(((await page.locator("#tlQual").innerText()).match(/Signed/g) || []).length === 3, "the sign-off card shows three signatures");

// ---------- calculator, hand in ----------
await page.click("#tlCalcBtn"); check(await page.locator("#abCalc").isVisible(), "the calculator opens on the bench");
for (const k of ["5", "÷", "2", "="]) await page.click(`#abCalc .abCalcKey[data-k="${k}"]`); check((await page.inputValue("#abCalcDisp")) === "2.5", "the calculator works");
await page.click("#abCalcX");
check(await page.locator("#tlHand").isEnabled(), "Hand in is open with the third sign-off");
await page.click("#tlHand"); await page.waitForSelector("#dlgDone[open]");
const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#doneDl")]);
const rec = JSON.parse(readFileSync(await dl.path(), "utf8"));
check(rec.lab === "test-lab" && rec.testlab && rec.testlab.handed && rec.testlab.mu === mu && rec.testlab.barK === kb, "the record holds the student's pin, bar and the hand-in");
check(rec.testlab.friction.rows.length === 3 && rec.testlab.bend.replaced && rec.testlab.hoist.tripped && rec.testlab.hoist.runs.some((r) => r.pred) && rec.testlab.locks.length === 2, "the record holds every rig, the faults, the predictions and both locks");
check(["friction", "bend", "hoist"].every((t) => rec.testlab.checks[t].passed) && rec.events.some((e) => e.type === "tl_attempt"), "the record holds the three sign-offs and every attempt");
await shot("done");

// ---------- the teacher QA bar ----------
{ const c4 = await browser.newContext({ reducedMotion: "reduce", timezoneId: "America/New_York", viewport: { width: 1280, height: 720 } }), p4 = await c4.newPage();
  p4.on("pageerror", (e) => errors.push(e.message)); await p4.route(/fonts\./, (r) => r.abort()); await p4.clock.setFixedTime(new Date("2026-10-21T07:30:00-04:00"));
  await p4.goto(url + "#key"); await p4.waitForFunction(() => window.__vl && __vl.S && __vl.S.stage === "lab"); await p4.click("#btnNotebook"); await p4.waitForSelector("#tlQa");
  const seen = [];
  for (const id of ["a1", "a2", "a3", "cp1", "b1", "b2", "b3", "cp2", "c1", "c2", "cp3", "done"]) { await p4.selectOption("#tlJump", id); await p4.waitForTimeout(80); seen.push(await p4.evaluate(() => window.__vl.fl.hk.stepId())); }
  check(seen.join() === "a1,a2,a3,cp1,b1,b2,b3,cp2,c1,c2,cp3,done", "the QA bar jumps to every part: " + seen.join());
  await p4.selectOption("#tlJump", "cp3"); const a1 = await p4.locator("#tlQAns").innerText(); await p4.click("#tlNewQ"); const a2 = await p4.locator("#tlQAns").innerText();
  check(/#2/.test(await p4.locator("#tlQNo").innerText()) && a1 !== a2 && /Answer: \d/.test(a2), "Question ▶ draws a new sign-off question with its answer");
  await c4.close(); }

// ---------- the demo ----------
const ctx2 = await browser.newContext({ reducedMotion: "reduce", timezoneId: "America/New_York", viewport: { width: 1280, height: 720 } }), page2 = await ctx2.newPage();
page2.on("pageerror", (e) => errors.push(e.message)); await page2.route(/fonts\./, (r) => r.abort()); await page2.clock.setFixedTime(new Date("2026-10-21T07:30:00-04:00"));
await page2.addInitScript(() => localStorage.setItem("vlab:test-lab:demoSeen", "1"));
await page2.goto(url); await page2.waitForSelector("#student"); await page2.fill("#student", "Demo Student"); await page2.click("#introGo"); await page2.click("#cardNext"); await page2.click("#cardDone"); await page2.waitForSelector("#btnDemo", { state: "visible" });
await page2.waitForTimeout(500);
const before = JSON.stringify(await page2.evaluate(() => ({ stage: window.__vl.S.stage, flame: window.__vl.S.flame })));
await page2.click("#btnDemo");
const caps = new Set(); let guard = 0, pointer = false, tipSeen = false, clicks = 0;
while (guard++ < 400) { await page2.waitForTimeout(200); const t = await page2.locator("#demoText").innerText().catch(() => ""); const m = /Demo (\d+) of (\d+)/.exec(t); if (m) { if (SHOTS && !caps.has(+m[1])) await page2.screenshot({ path: `${SHOTS}/testlab-demo-${m[1]}.png` }); caps.add(+m[1]); }
  if (!pointer) pointer = await page2.evaluate(() => [...document.querySelectorAll("body *")].some((e) => /democursor|demoPointer/i.test(e.id + " " + e.className) && getComputedStyle(e).display !== "none" && !e.hidden));
  if (await page2.locator("#demoBar").isHidden()) break;
  const nx = page2.locator("#demoNext"); if (await nx.isVisible().catch(() => false)) { tipSeen = true; await nx.click().catch(() => {}); clicks++; } }
check([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].every((n) => caps.has(n)), "the demo shows all 14 steps: " + [...caps].join());
check(tipSeen && clicks >= 10, "each step has a Next button next to the pointer (clicked " + clicks + ")");
check(await page2.evaluate(() => localStorage.getItem("vlab:test-lab:demoSeen")) === "1", "finishing the demo records that it was seen");
check(pointer, "the demo shows a pointer");
const after = JSON.stringify(await page2.evaluate(() => ({ stage: window.__vl.S.stage, flame: window.__vl.S.flame })));
check(before === after, "the student's state is the same after the demo as before");
check((await page2.evaluate(() => window.__vl.log.events.filter((e) => /^tl_(zero|record|load|run|arm)/.test(e.type)).length)) === 0, "the demo logged nothing");

check(errors.length === 0, "no page errors " + errors.slice(0, 3).join(" | "));
await browser.close();
if (fails.length) { console.log("\n" + fails.length + " FAILED"); process.exit(1); } else console.log("\nall ok");
