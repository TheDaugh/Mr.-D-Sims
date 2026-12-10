/* Stats level check: an adaptive, scaled-score concept check (the MAP / i-Ready shape), in stats/shared/checker/.
   Not graded on right/wrong. Each answer moves an ability estimate; the next question is picked near that estimate, per
   learning target; the end screen gives a scaled "Stats Level" (140-260, 210 = on target) and a level per target.
   A page loads the shared classic scripts (as a practice checker does), then:
     import { run } from "../shared/checker/level.js"; import LV from "./checker/level-4-1-4-3.js"; run(LV);
   LV = { id, title, intro, perTarget, targets:[{ id, name, lt, types:{1:[type],2:[...],3:[...],4:[...]}, next:[5 strings] }] }
     type = a checker type: { title, input:"num"|"mc", unit?, tol?, make(band) -> { pic?, text, answer, opts? } }; band 4 types are made at 3.
   Model: 3-parameter logistic, P(right) = c + (1 - c) / (1 + e^-(θ - b)), c = 1 / options for multiple choice, 0 for typed.
   Band difficulty b: 1 = -1.5, 2 = -0.5, 3 = 0.5, 4 (star) = 1.5. Estimates are EAP on a grid with a normal prior.
   Scale: 200 + 20θ, clamped 140-260, so each band is 20 points and the regular-level standard (band 3) sits at 210.
   Questions are picked one step easy (Ian, 2026-12-04): the band nearest θ - 1, so a student gets about 3 in 4 right, not 1 in 2.
   Student end screen (Ian, 2026-12-04): can-do statements and one next step only; no number, level word or bar, because the
   class sits at one table and low students should not be ranked. The number, levels and "up from last time" are behind
   today's MrD.codes.override() ("For your teacher"), and in #key. A rise since the last level check is told to the student.
   No feedback during the check (a hint would change what is measured); "I don't know yet" counts as a miss, not a guess.
   Locked mode from the Begin click (shared/lock.js). #key: answers, band and the live estimate on every question. */
import { h, shuffle } from "./util.js";

export const B = { 1: -1.5, 2: -0.5, 3: 0.5, 4: 1.5 };
export const LEVELS = [[-Infinity, "Starting"], [-1.5, "Building"], [-0.5, "Nearly there"], [0.5, "On target"], [1.5, "Beyond"]];
const GRID = Array.from({ length: 121 }, (_, i) => -4 + i / 15);
export const EASY = 1;
/* the band nearest θ - EASY, among the bands a target has */
export const pickBand = (t, have) => have.reduce((best, b) => Math.abs(B[b] - (t - EASY)) < Math.abs(B[best] - (t - EASY)) ? b : best, have[0]);
export const scale = (t) => Math.max(140, Math.min(260, Math.round(200 + 20 * t)));
export const levelOf = (t) => LEVELS.filter(([cut]) => t >= cut).pop()[1];
const p3 = (t, b, c) => c + (1 - c) / (1 + Math.exp(-(t - b)));
/* EAP estimate from responses [{ b, c, ok }] with prior N(m, s) */
export function eap(resp, m = -0.5, s = 1.2) {
  let num = 0, den = 0;
  for (const t of GRID) {
    let w = Math.exp(-((t - m) ** 2) / (2 * s * s));
    for (const r of resp) { const p = p3(t, r.b, r.c); w *= r.ok ? p : 1 - p; }
    num += w * t; den += w;
  }
  return den ? num / den : m;
}

export function run(LV) {
  const KEY = MrD.isKey(), NOLOCK = (/nolock=(\d+)/.exec(location.hash) || [])[1];
  const $ = (i) => document.getElementById(i), app = $("app");
  addEventListener("hashchange", () => location.reload());
  /* optional fields a unit can set (physics does): course, minutes (time limit), maxQuestions, retake, extras(), scoreName */
  const COURSE = LV.course || "stats", TIMED = LV.minutes ? LV.minutes * 60000 : 0, SCORE = LV.scoreName || "Stats Level";
  const SKEY = "lv:" + LV.id + ":" + MrD.bell.dayKey(), LEN = LV.maxQuestions || LV.targets.length * LV.perTarget;
  const clk = () => MrD.bell.clock(COURSE);
  let ST = null, lockArmed = false;
  const fresh = () => ({ id: "", period: "", started: false, ended: false, resp: [], order: [], t0: Date.now(), tStart: 0, attempt: 1, attempts: [] });
  /* time limit: the clock starts at Begin and survives a reload */
  const left = () => TIMED && ST.tStart ? Math.max(0, TIMED - (Date.now() - ST.tStart)) : Infinity;
  const mmss = (ms) => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  let tick = 0;
  function startTick() {
    clearInterval(tick); if (!TIMED || KEY) return;
    tick = setInterval(() => { const c = $("tleft"); if (c) c.textContent = "⏱ " + mmss(left()); if (left() <= 0 && !ST.ended) { clearInterval(tick); ST.ended = true; save(); finish(); } }, 500);
  }
  const save = () => { if (KEY) return; try { localStorage.setItem(SKEY, JSON.stringify(ST)); } catch (e) { } if (lockArmed) LessonLock.save(0, false, null); };
  const load = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };

  /* a retake starts where the best earlier try ended, so the questions are not easier the second time */
  const base = () => ST.attempts.length ? Math.max(...ST.attempts.map(a => a.o)) : -0.5;
  const overall = () => eap(ST.resp, base());
  /* a target's estimate leans on the overall one until that target has its own answers */
  const thetaOf = (tid) => eap(ST.resp.filter(r => r.target === tid), overall(), 0.8);
  /* what is reported: the best try so far, per target and overall */
  const thetaB = (tid) => Math.max(thetaOf(tid), ...ST.attempts.map(a => a.th[tid]));
  const overallB = () => Math.max(overall(), base());
  /* the band whose difficulty is nearest the estimate, among bands this target has */
  function bandFor(tg) {
    return pickBand(thetaOf(tg.id), Object.keys(tg.types).map(Number).filter(b => tg.types[b].length));
  }
  /* rounds go through every target once, in a fresh order each round */
  function nextTarget() {
    while (ST.order.length <= ST.resp.length) ST.order.push(...shuffle(LV.targets.map(t => t.id)));
    return LV.targets.find(t => t.id === ST.order[ST.resp.length]);
  }

  function header(sub) {
    app.replaceChildren(); window.scrollTo(0, 0);
    $("chips").replaceChildren(h("span", { class: "chip" }, ST.ended ? "Finished" : TIMED ? `Question ${ST.resp.length + 1}` : `Question ${Math.min(ST.resp.length + 1, LEN)} of ${LEN}`),
      TIMED && !KEY && !ST.ended && ST.tStart ? h("span", { class: "chip", id: "tleft" }, "⏱ " + mmss(left())) : "",
      lockArmed ? h("span", { class: "chip" }, "🔒 exits " + LessonLock.stats().total) : "");
    app.append(h("h2", {}, LV.title)); if (sub) app.append(h("p", { class: "sub" }, sub));
  }

  function ask() {
    if (ST.resp.length >= LEN || left() <= 0) { ST.ended = true; save(); return finish(); }
    const tg = nextTarget(), band = bandFor(tg), T = shuffle(tg.types[band].slice())[0];
    const q = T.make(Math.min(band, 3)); window.__lvQ = q;
    header("Answer what you can. There are no hints and no right or wrong marks. If you do not know, say so.");
    const card = h("div", { class: "card" }), c = T.input === "mc" ? 1 / q.opts.length : 0;
    (Array.isArray(q.pic) ? q.pic : q.pic ? [q.pic] : []).filter(Boolean).forEach(n => card.append(n));
    card.append(h("div", { class: "q" }, q.text));
    let sent = false;
    const send = (v) => {
      if (sent) return; sent = true;
      const ok = v !== null && (T.input === "num" ? Math.abs(+v - +q.answer) <= (q.tol != null ? q.tol : T.tol || 0) + 1e-9 : String(v) === String(q.answer));
      ST.resp.push({ target: tg.id, type: T.title, band, b: B[band], c, ok, idk: v === null, at: Date.now() }); save();
      card.querySelectorAll("button,input").forEach(x => x.disabled = true);
      setTimeout(ask, 350);
    };
    if (T.input === "num") {
      const inp = h("input", { type: "number", inputmode: "decimal", step: "any", "aria-label": "Your answer" }), go = h("button", { class: "btn" }, "Submit");
      go.onclick = () => { if (inp.value.trim() !== "") send(inp.value); };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") go.click(); });
      card.append(h("div", { class: "row" }, inp, T.unit ? h("b", {}, T.unit) : null, go)); setTimeout(() => inp.focus(), 0);
    } else q.opts.forEach(o => { const pic = o && typeof o === "object", v = pic ? o.v : o; card.append(h("button", { class: "opt", onclick: () => send(String(v)) }, pic ? o.node : String(o))); });
    card.append(h("div", { class: "row" }, h("button", { class: "btn ghost", onclick: () => send(null) }, "I don't know yet")));
    if (KEY) {
      const t = overall();
      card.append(h("div", { class: "keyline" }, h("b", {}, `KEY (${tg.name}, band ${band}${band === 4 ? " star" : ""}) `), String(q.answer) + (T.unit || "")),
        h("div", { class: "keyline" }, `Estimate now: ${scale(t)} (${levelOf(t)}). This target: ${scale(thetaOf(tg.id))}.`),
        h("div", { class: "row" }, h("button", { class: "btn ghost", onclick: () => send(String(q.answer)) }, "Answer right (key)"),
          h("button", { class: "btn ghost", onclick: () => send(null) }, "Answer wrong (key)")));
    }
    app.append(card);
    if (LV.extras) app.append(LV.extras());
    if (KEY) keyDesk();
  }

  /* a 140-260 bar with the five level zones and a marker */
  function scaleBar(t) {
    const W = 520, x = (s) => 10 + (s - 140) / 120 * (W - 20), zones = [140, 170, 190, 210, 230, 260], fill = ["#f3d1d1", "#f6e3c4", "#f2efc0", "#cfe8cf", "#c9ddf3"];
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} 74`); svg.setAttribute("style", "width:100%;max-width:560px"); svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Stats Level ${scale(t)}, ${levelOf(t)}`);
    const el = (tag, a, txt) => { const e = document.createElementNS(ns, tag); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (txt != null) e.textContent = txt; svg.append(e); };
    for (let i = 0; i < 5; i++) {
      el("rect", { x: x(zones[i]), y: 22, width: x(zones[i + 1]) - x(zones[i]), height: 20, fill: fill[i] });
      el("text", { x: (x(zones[i]) + x(zones[i + 1])) / 2, y: 58, "font-size": 11, "text-anchor": "middle" }, LEVELS[i][1]);
    }
    zones.forEach(z => el("text", { x: x(z), y: 72, "font-size": 9, "text-anchor": "middle", fill: "#666" }, z));
    const s = scale(t);
    el("path", { d: `M${x(s)} 20 l-7 -12 h14 z`, fill: "#222" });
    el("rect", { x: x(s) - 1.5, y: 20, width: 3, height: 24, fill: "#222" });
    return svg;
  }

  /* each student's earlier level checks, kept on this device: { id: [{ lesson, day, score }] } */
  const HKEY = "lv:history";
  const hist = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || {}; } catch (e) { return {}; } };
  function lastTime() { const H = hist()[ST.id] || []; return H.filter(x => !(x.lesson === LV.id && x.day === MrD.bell.dayKey())).pop() || null; }
  function remember(score) {
    if (KEY) return; const H = hist(), L = (H[ST.id] = H[ST.id] || []), day = MrD.bell.dayKey();
    const i = L.findIndex(x => x.lesson === LV.id && x.day === day), rec = { lesson: LV.id, title: LV.title, day, score };
    if (i >= 0) { if (L[i].score > rec.score) rec.score = L[i].score; L[i] = rec; } else L.push(rec);
    try { localStorage.setItem(HKEY, JSON.stringify(H)); } catch (e) { }
  }

  /* what the student sees: what they showed they can do, and one next step */
  function studentResult(t) {
    const rows = LV.targets.map(tg => ({ tg, i: LEVELS.findIndex(L => L[1] === levelOf(thetaB(tg.id))), tt: thetaB(tg.id) }));
    /* claim a band only where the estimate says about 3 in 4 right there (θ ≥ b + 1); "Building" still gets the first, earned */
    const can = rows.filter(r => r.i >= 1).map(r => r.tg.can[Math.min(Math.max(1, [1, 2, 3, 4].filter(k => r.tt >= B[k] + 1).length), r.tg.can.length) - 1]);
    const low = rows.slice().sort((p, q) => p.tt - q.tt)[0], prev = lastTime(), up = prev && scale(t) > prev.score;
    const card = h("div", { class: "card" }, h("h3", {}, "What you showed today"));
    if (can.length) card.append(h("ul", { style: "list-style:none;padding-left:0;font-size:1.1em;line-height:1.8" }, ...can.map(c => h("li", {}, "✔ You can " + c + "."))));
    else card.append(h("p", {}, "You worked through every question. Your teacher will pick your next step with you."));
    if (up) card.append(h("p", { class: "fb ok" }, "You are up from last time. Keep going."));
    card.append(h("h3", {}, "Your next step"), h("p", {}, low.tg.next[Math.max(0, low.i)]));
    return card;
  }
  /* what the teacher sees: the number, the level, the bar and each target */
  function teacherResult(t) {
    const prev = lastTime(), wrap = h("div");
    wrap.append(h("div", { class: "card", style: "text-align:center" },
      h("div", { class: "sub" }, SCORE),
      h("div", { style: "font-size:3.2em;font-weight:700;line-height:1.1" }, String(scale(t))),
      h("div", { style: "font-size:1.3em;margin-bottom:.4em" }, levelOf(t)), scaleBar(t),
      h("p", { class: "sub" }, prev ? `Last level check (${prev.title}, ${prev.day}): ${prev.score}.` : "No earlier level check on this computer."),
      h("p", { class: "sub" }, `Right first time: ${ST.resp.filter(r => r.ok).length} of ${ST.resp.length}, at mostly easier-than-estimate questions (the check aims for about 3 in 4).`)));
    const rows = LV.targets.map(tg => {
      const tt = thetaB(tg.id), lv = levelOf(tt), i = LEVELS.findIndex(L => L[1] === lv), mine = ST.resp.filter(r => r.target === tg.id);
      return h("tr", {}, h("td", {}, h("b", {}, tg.name), h("div", { class: "sub" }, tg.lt)), h("td", {}, `${lv} (${scale(tt)})`), h("td", {}, mine.map(r => r.band + (r.ok ? "✔" : r.idk ? "?" : "✖")).join(" ")), h("td", {}, tg.next[i]));
    });
    if (ST.attempts.length) wrap.append(h("div", { class: "card" }, h("h3", {}, "Tries today"), h("p", {}, [...ST.attempts.map(a => `Try ${a.n}: ${scale(a.o)}`), `Try ${ST.attempt}: ${scale(overall())}`].join("   |   ") + `   (reported: best, ${scale(t)})`)));
    wrap.append(h("div", { class: "card" }, h("h3", {}, "By learning target"),
      h("table", { class: "sum" }, h("tr", {}, h("th", {}, "Target"), h("th", {}, "Level"), h("th", {}, "Band and result"), h("th", {}, "Next step")), ...rows)));
    return wrap;
  }

  /* another try: fresh questions, the best try so far is what gets reported */
  function again() {
    ST.attempts.push({ n: ST.attempt, o: overall(), th: Object.fromEntries(LV.targets.map(tg => [tg.id, thetaOf(tg.id)])), q: ST.resp.length });
    ST.attempt++; ST.resp = []; ST.order = []; ST.ended = false; ST.recorded = false; ST.tStart = 0; save(); go();
  }
  function finish() {
    clearInterval(tick);
    if (lockArmed) { LessonLock.finish(); lockArmed = false; }
    const t = overallB();
    header();
    app.append(studentResult(t));
    const host = h("div");
    if (KEY) host.append(teacherResult(t));
    else {
      const inp = h("input", { type: "password", inputmode: "numeric", "aria-label": "Teacher code" }), msg = h("span", { class: "sub" });
      const open = () => { if (String(inp.value).trim() === String(MrD.codes.override())) host.replaceChildren(teacherResult(t)); else msg.textContent = " Not the code."; };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
      host.append(h("details", { class: "card" }, h("summary", {}, "For your teacher"), h("div", { class: "row" }, inp, h("button", { class: "btn ghost", onclick: open }, "Show"), msg)));
    }
    app.append(host);
    if (LV.retake && !KEY) app.append(h("div", { class: "card" }, h("h3", {}, "Raise your level"), h("p", {}, "Take it again with new questions. Your best try is the one that counts."), h("button", { class: "btn", id: "bAgain", onclick: again }, "Try again →")));
    record(t); remember(scale(t));
  }
  function record(t) {
    if (KEY || !ST.resp.length || ST.recorded) return;
    try {
      MrD.profile.record({ course: COURSE, lesson: LV.id, title: LV.title, first: ST.id, period: ST.period, day: MrD.bell.dayKey(),
        score: scale(t), level: levelOf(t), targets: Object.fromEntries(LV.targets.map(tg => [tg.id, scale(thetaB(tg.id))])), attempt: ST.attempt,
        items: ST.resp.map(r => ({ skill: r.target, title: r.type, band: r.band, firstTry: true, ok: r.ok })) });
      ST.recorded = true; save();
    } catch (e) { }
  }

  let deskEl = null;
  function keyDesk() {
    if (!deskEl) {
      const tbl = (head, rows) => h("table", {}, h("tr", {}, ...head.map(x => h("th", {}, x))), ...rows.map(r => h("tr", {}, ...r.map(c => h("td", {}, String(c))))));
      deskEl = h("details", { class: "card kt", id: "keydesk" }, h("summary", {}, h("b", {}, "Teacher key: how the level is worked out")),
        h("p", {}, `${LEN} questions, ${LV.perTarget} per target, about 20-25 minutes. Each answer updates an ability estimate; the next question for that target is one step easier than the estimate, so students get about 3 in 4 right. Students see only can-do statements and a next step; the number is behind "For your teacher" (today's unlock code). No hints or marks until the end; "I don't know yet" counts as a miss. A two-choice question counts for less, because a guess is right half the time.`),
        h("p", {}, h("b", {}, "Unlock code: "), MrD.codes.override()),
        tbl(["Level", "Stats Level", "Roughly means"], [["Starting", "below 170", "Band 1 items are still shaky"], ["Building", "170-189", "Band 1 solid, band 2 about half"], ["Nearly there", "190-209", "Band 2 solid, band 3 about half"], ["On target", "210-229", "Band 3 (the test's form) about half or better"], ["Beyond", "230+", "Star (extension) items about half or better"]]),
        tbl(["Target", "Band 1", "Band 2", "Band 3", "Star"], LV.targets.map(tg => [tg.name, ...[1, 2, 3, 4].map(b => (tg.types[b] || []).map(T => T.title).join(", ") || "-")])));
    }
    app.append(deskEl);
  }

  const lockWanted = () => !KEY && !!ST.id && NOLOCK !== LessonLock.offCode() && !!clk().lockOn;
  function go() {
    ST.started = true; if (TIMED && !ST.tStart) ST.tStart = Date.now(); save(); $("lockres").hidden = true; startTick();
    if (window.MrD && MrD.live && !KEY) MrD.live.attach({ course: COURSE, lessonId: LV.id, who: () => ({ first: ST.id, period: ST.period }),
      snap: () => ({ step: ST.ended ? "Done" : "Level check", stepIdx: ST.resp.length, stepCount: LEN, answered: ST.resp.length, misses: ST.resp.filter(r => !r.ok).length,
        exits: lockArmed ? LessonLock.stats().total : 0, secs: ST.tStart ? Math.round((Date.now() - ST.tStart) / 1000) : 0, done: !!ST.ended,
        chk: ST.ended ? LV.targets.map(tg => Math.round(scale(thetaB(tg.id)) / 10)).join(" ") : "" }) });
    ask();
  }
  function startCard() {
    header(); app.replaceChildren();
    const idHost = h("div"), msg = h("p", { class: "pesMsg no" }), btn = h("button", { class: "btn big", id: "bBegin", disabled: "" }, ST.started ? "Continue →" : "Begin →");
    app.append(h("div", { class: "card", id: "start" }, h("h2", {}, LV.title), h("p", {}, LV.intro),
      h("p", {}, `${TIMED ? LV.minutes + " minutes. Answer as many as you can. " : LEN + " questions. "}The questions change with your answers: they get harder when you are right and easier when you are not. You will not see right or wrong. At the end you see what you showed you can do, and your next step.`),
      clk().lockOn && NOLOCK !== LessonLock.offCode() ? h("p", {}, h("b", {}, "This runs full screen. Leaving it is counted.")) : null, idHost, btn, msg));
    const askId = MrD.ids.ask(idHost, { id: ST.id, period: ST.period, onChange: (i) => { btn.disabled = !i.valid; msg.textContent = ""; } });
    btn.onclick = () => {
      const info = askId.get(); if (!info.valid) return; ST.id = info.id; ST.period = info.period; MrD.ids.setMe(ST.id, ST.period);
      if (!lockWanted()) return go();
      LessonLock.enter(ST.id).then(ok => { if (!ok) { msg.textContent = "Full screen did not start. This needs Chrome on your Chromebook. Tell your teacher."; return; } lockArmed = true; go(); });
    };
  }
  function lockResumeCard() {
    $("lockres").hidden = false;
    $("lockresTxt").textContent = "You closed the level check. That is lock number " + LessonLock.lockNo() + ". Your teacher needs to see you and give you a code.";
    const inp = $("lockCode"); inp.focus();
    const tryIt = () => LessonLock.resume(inp.value).then(r => { if (r === "ok") { lockArmed = true; $("lockMsg").textContent = ""; go(); } else $("lockMsg").textContent = r === "nofs" ? "Full screen did not start. Click again." : "Not the code. Hand up and wait for your teacher."; });
    $("bUnlock").onclick = tryIt; inp.onkeydown = (e) => { if (e.key === "Enter") tryIt(); };
  }

  window.__lv = { st: () => ST, overall, thetaOf, LEN };
  if (KEY) {
    ST = fresh(); ST.started = true;
    MrD.teacherBar($("tb"), { course: COURSE, lessonId: LV.id, gates: [], teacher: LV.teacherHref || "../teacher.html", root: LV.root || "../../" });
    return ask();
  }
  LessonLock.init({ id: LV.id, root: app, onChange: () => { } });
  ST = Object.assign(fresh(), load() || {});
  const me = MrD.ids.me(); if (me && !ST.id) { ST.id = me.id; ST.period = me.period; }
  if (NOLOCK !== LessonLock.offCode() && clk().lockOn && LessonLock.pending()) { lockResumeCard(); return; }
  if (ST.ended) return finish();
  startCard();
}
