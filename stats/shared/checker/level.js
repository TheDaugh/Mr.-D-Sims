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
   Then, the same day (Ian, 2026-12-08): REVIEW the types missed (lowest band first, one per target and type, at most 6) with the
   answer and how to get it, RETEST each on fresh numbers (no hints), and show the student their level and the change. Each retest
   replaces the miss it came from, so the level can only stay or rise. "Try the ones you still missed" repeats review and retest.
   Locked mode from the Begin click (shared/lock.js). #key: answers, band and the live estimate on every question. */
import { h, shuffle } from "./util.js";

export const B = { 1: -1.5, 2: -0.5, 3: 0.5, 4: 1.5 };
export const LEVELS = [[-Infinity, "Starting"], [-1.5, "Building"], [-0.5, "Nearly there"], [0.5, "On target"], [1.5, "Beyond"]];
const GRID = Array.from({ length: 121 }, (_, i) => -4 + i / 15);
export const EASY = 1, REVIEW_MAX = 6;
/* answers that count: the first check with each reviewed miss replaced by its latest retest */
export const effective = (resp, slots) => slots.length ? resp.filter((r, i) => !slots.some(x => x.i === i)).concat(slots.map(x => x.last)) : resp;
/* the misses to review: lowest band first, one per target and type, at most max */
export function pickMissed(resp, max = REVIEW_MAX) {
  const seen = new Set(), out = [];
  resp.map((r, i) => ({ r, i })).filter(x => !x.r.ok).sort((a, b) => a.r.band - b.r.band || a.i - b.i).forEach(({ r, i }) => {
    const k = r.target + "|" + r.type; if (seen.has(k) || out.length >= max) return; seen.add(k);
    out.push({ i, target: r.target, type: r.type, band: r.band, last: r, still: true, tries: 0, key: "q" + i });
  });
  return out;
}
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
  /* optional fields a unit can set (physics does): course, minutes (time limit), maxQuestions, retake, extras(), scoreName, teacherHref, root */
  const COURSE = LV.course || "stats", TIMED = LV.minutes ? LV.minutes * 60000 : 0, SCORE = LV.scoreName || "Stats Level";
  const SKEY = "lv:" + LV.id + ":" + MrD.bell.dayKey(), LEN = LV.maxQuestions || LV.targets.length * LV.perTarget;
  const clk = () => MrD.bell.clock(COURSE);
  let ST = null, lockArmed = false;
  const fresh = () => ({ id: "", period: "", started: false, ended: false, phase: "check", slots: [], cur: 0, queue: [], rounds: 0, first: null, resp: [], order: [], t0: Date.now(), tStart: 0, attempt: 1, attempts: [] });
  /* time limit: the clock starts at Begin and survives a reload; at zero the check ends and review begins */
  const left = () => TIMED && ST.tStart ? Math.max(0, TIMED - (Date.now() - ST.tStart)) : Infinity;
  const mmss = (ms) => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  let tick = 0;
  function startTick() {
    clearInterval(tick); if (!TIMED || KEY) return;
    tick = setInterval(() => { const c = $("tleft"); if (c) c.textContent = "⏱ " + mmss(left()); if (left() <= 0 && ST.phase === "check") { clearInterval(tick); startReview(); } }, 500);
  }
  const save = () => { if (KEY) return; try { localStorage.setItem(SKEY, JSON.stringify(ST)); } catch (e) { } if (lockArmed) LessonLock.save(0, false, null); };
  const load = () => { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } };

  const cur = () => effective(ST.resp, ST.slots);
  /* a retake starts where the best earlier try ended, so its questions are not easier the second time */
  const base = () => ST.attempts.length ? Math.max(...ST.attempts.map(a => a.o)) : -0.5;
  const overall = () => eap(cur(), base());
  /* a target's estimate leans on the overall one until that target has its own answers */
  const thetaOf = (tid) => eap(cur().filter(r => r.target === tid), overall(), 0.8);
  /* what is reported: the best try so far, overall and per target */
  const thetaB = (tid) => Math.max(thetaOf(tid), ...ST.attempts.map(a => a.th[tid]));
  const overallB = () => ST.attempts.length ? Math.max(overall(), base()) : overall();   // the floor is the best earlier try; with none, base() is only the prior mean and must not lift a low score to 190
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
    $("chips").replaceChildren(h("span", { class: "chip" }, ST.phase === "check" ? (TIMED ? `Question ${ST.resp.length + 1}` : `Question ${Math.min(ST.resp.length + 1, LEN)} of ${LEN}`) : ST.phase === "review" ? "Review" : ST.phase === "retest" ? "Retest" : ST.phase === "results" ? "Results" : "Finished"),
      TIMED && ST.phase === "check" && ST.tStart && !KEY ? h("span", { class: "chip", id: "tleft" }, "⏱ " + mmss(left())) : "",
      lockArmed ? h("span", { class: "chip" }, "🔒 exits " + LessonLock.stats().total) : "");
    app.append(h("h2", {}, LV.title)); if (sub) app.append(h("p", { class: "sub" }, sub));
  }

  const GOAL_ON = LV.goal != null, GOALKEY = "lv:goal:", GOAL_AT = [0, 170, 190, 210, 230];
  const goalIdx = () => { let v = null; try { v = localStorage.getItem(GOALKEY + ST.id); } catch (e) { } return v != null ? +v : GOAL_ON ? LV.goal : 3; };
  const SNAP = {};   // the questions shown this visit, so review can show the same one; after a reload it makes a fresh one of the same type
  const lookup = (x) => { const tg = LV.targets.find(t => t.id === x.target); return { tg, T: tg.types[x.band].find(t => t.title === x.type) || tg.types[x.band][0] }; };
  const pics = (q) => (Array.isArray(q.pic) ? q.pic : q.pic ? [q.pic] : []).filter(Boolean);

  /* one question on screen: record(entry) when answered, next() 350 ms later */
  function present(tg, T, band, key, sub, record, next) {
    const q = T.make(Math.min(band, 3)); window.__lvQ = q; SNAP[key] = q;
    header(sub);
    const card = h("div", { class: "card" }), c = T.input === "mc" ? 1 / q.opts.length : 0;
    pics(q).forEach(n => card.append(n));
    card.append(h("div", { class: "q" }, q.text));
    [].concat(q.after || []).forEach(n => card.append(n));   // optional step choosers (physics method questions)
    let sent = false;
    const send = (v) => {
      if (sent) return; sent = true;
      const ok = v !== null && (T.input === "num" ? Math.abs(+v - +q.answer) <= (q.tol != null ? q.tol : T.tol || 0) + 1e-9 : String(v) === String(q.answer)) && (!q.pick || KEY || q.pick());   // q.pick: every step the student chose must be right too
      const m = ok ? null : { text: q.text, ans: String(q.answer), unit: T.unit || "", hint: q.hint || "", given: v };   // kept so the results can show what was missed and why
      record({ target: tg.id, type: T.title, band, b: B[band], c, ok, idk: v === null, at: Date.now(), m }); save();
      card.querySelectorAll("button,input").forEach(x => x.disabled = true);
      setTimeout(next, 350);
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
    if (LV.extras && ST.phase === "check") app.append(LV.extras());
    if (KEY) keyDesk();
  }

  const route = () => ST.phase === "review" ? review() : ST.phase === "retest" ? retest() : ST.phase === "check" ? ask() : results();

  /* the type this student has met least (kept on this device across tries and days), so questions do not repeat while others are unused */
  function leastSeen(tg, band) {
    const K = "lv:seen:" + LV.id + ":" + ST.id; let seen = {}; try { seen = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { }
    const L = tg.types[band], n = (t) => seen[tg.id + "|" + band + "|" + t.title] || 0, lo = Math.min(...L.map(n)), T = shuffle(L.filter(t => n(t) === lo))[0];
    if (!KEY) { seen[tg.id + "|" + band + "|" + T.title] = n(T) + 1; try { localStorage.setItem(K, JSON.stringify(seen)); } catch (e) { } }
    return T;
  }
  function ask() {
    if (ST.resp.length >= LEN || left() <= 0) return startReview();
    const tg = nextTarget(), band = bandFor(tg), T = leastSeen(tg, band);
    present(tg, T, band, "q" + ST.resp.length, "Answer what you can. There are no hints and no right or wrong marks. If you do not know, say so.", e => ST.resp.push(e), ask);
  }

  function startReview() {
    clearInterval(tick); ST.ended = true; ST.first = { score: scale(overall()), level: levelOf(overall()) };
    ST.slots = pickMissed(ST.resp); ST.queue = ST.slots.map((x, k) => k); ST.cur = 0; ST.phase = ST.slots.length ? "review" : "results"; save(); route();
  }

  /* show a missed question with its answer and how to get it, one at a time, then retest those types */
  function review() {
    const act = ST.queue.map(k => ST.slots[k]);   // frozen for the round: a right retest must not shift the list
    if (ST.cur >= act.length) { ST.phase = "retest"; ST.cur = 0; save(); return retest(); }
    const x = act[ST.cur], { tg, T } = lookup(x), q = SNAP[x.key] || T.make(Math.min(x.band, 3));
    header(`A question you missed (${ST.cur + 1} of ${act.length}). Here is the answer and how to get it. Then you will try this kind again.`);
    const card = h("div", { class: "card" }, h("div", { class: "sub" }, tg.name));
    pics(q).forEach(n => card.append(n));
    card.append(h("div", { class: "q" }, q.text), h("div", { class: "fb ok" }, h("b", {}, "Answer: "), String(q.answer) + (T.unit ? " " + T.unit : "")));
    if (q.hint) card.append(h("p", {}, h("b", {}, "How to get it: "), q.hint));
    card.append(h("div", { class: "row" }, h("button", { class: "btn", onclick: () => { ST.cur++; save(); review(); } }, ST.cur + 1 < act.length ? "Next →" : "Try them again →")));
    app.append(card);
    if (KEY) keyDesk();
  }
  function retest() {
    const act = ST.queue.map(k => ST.slots[k]);
    if (ST.cur >= act.length) return results();
    const x = act[ST.cur], { tg, T } = lookup(x), key = "t" + x.i + ":" + ST.rounds; x.key = key;
    present(tg, T, x.band, key, `Try again, ${ST.cur + 1} of ${act.length}. New numbers, no hints.`, e => { x.last = e; x.still = !e.ok; x.tries++; }, () => { ST.cur++; save(); retest(); });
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
  function remember(score, first) {
    if (KEY) return; const H = hist(), L = (H[ST.id] = H[ST.id] || []), day = MrD.bell.dayKey();
    const i = L.findIndex(x => x.lesson === LV.id && x.day === day), rec = { lesson: LV.id, title: LV.title, day, score, first };
    if (i >= 0) { if (L[i].score > rec.score) { rec.score = L[i].score; } L[i] = rec; } else L.push(rec);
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
      h("p", { class: "sub" }, `Right first time: ${ST.resp.filter(r => r.ok).length} of ${ST.resp.length}, at mostly easier-than-estimate questions (the check aims for about 3 in 4).`),
      ST.attempts.length ? h("p", { class: "sub" }, [...ST.attempts.map(a => `Try ${a.n}: ${scale(a.o)}`), `Try ${ST.attempt}: ${scale(overall())}`].join("   |   ") + `   (reported: best, ${scale(t)})`) : "",
      ST.first ? h("p", { class: "sub" }, `First attempt: ${ST.first.score} (${ST.first.level}). After review and retest (${ST.slots.length} reviewed, ${ST.slots.filter(x => x.tries).length} retested): ${scale(t)}.`) : ""));
    const rows = LV.targets.map(tg => {
      const tt = thetaB(tg.id), lv = levelOf(tt), i = LEVELS.findIndex(L => L[1] === lv), mine = ST.resp.filter(r => r.target === tg.id);
      return h("tr", {}, h("td", {}, h("b", {}, tg.name), h("div", { class: "sub" }, tg.lt)), h("td", {}, `${lv} (${scale(tt)})`), h("td", {}, mine.map(r => r.band + (r.ok ? "✔" : r.idk ? "?" : "✖")).join(" ") + ST.slots.filter(x => x.target === tg.id && x.tries).map(x => " → retest " + x.band + (x.last.ok ? "✔" : "✖")).join("")), h("td", {}, tg.next[i]));
    });
    wrap.append(h("div", { class: "card" }, h("h3", {}, "By learning target"),
      h("table", { class: "sum" }, h("tr", {}, h("th", {}, "Target"), h("th", {}, "Level"), h("th", {}, "Band and result"), h("th", {}, "Next step")), ...rows)));
    return wrap;
  }

  function results() {
    const done = ST.phase === "done", t = overallB(), f = ST.first || { score: scale(t), level: levelOf(t) };
    if (lockArmed) { LessonLock.finish(); lockArmed = false; }
    if (!done) ST.phase = "results"; save();
    header();
    const d = Math.max(0, scale(t) - f.score), still = ST.slots.filter(x => x.still).length;   // a retest replaces a miss, so a real drop cannot happen; this only hides a 1-point rounding wobble
    const card = h("div", { class: "card", style: "text-align:center" }, h("div", { class: "sub" }, "Your level"),
      h("div", { style: "font-size:2.4em;font-weight:700;line-height:1.1" }, levelOf(t)), h("div", { style: "font-size:1.2em" }, String(scale(t))));
    card.append(h("p", {}, !ST.slots.length ? "You got every question right the first time." : d && levelOf(t) !== f.level ? `You moved up from ${f.level} (${f.score}) to ${levelOf(t)}: +${d} points.` : d ? `Up ${d} points from your first try (${f.score}).` : `You started at ${f.score}. Same level so far.`));
    if (!done) {
      const row = h("div", { class: "row" });
      if (still) row.append(h("button", { class: "btn", onclick: () => { ST.rounds++; ST.queue = ST.slots.map((x, k) => k).filter(k => ST.slots[k].still); ST.phase = "review"; ST.cur = 0; save(); review(); } }, `Try the ${still} you still missed →`));
      row.append(h("button", { class: still ? "btn ghost" : "btn", onclick: () => { ST.phase = "done"; save(); results(); } }, still ? "I'm done" : "Finish"));
      card.append(row);
    }
    if (GOAL_ON && !KEY) card.append(h("p", { class: scale(t) >= GOAL_AT[goalIdx()] ? "fb ok" : "fb no" }, scale(t) >= GOAL_AT[goalIdx()] ? `Goal reached: ${LEVELS[goalIdx()][1]} (${GOAL_AT[goalIdx()]}). Well done.` : `Your goal is ${LEVELS[goalIdx()][1]} (${GOAL_AT[goalIdx()]}). You are not there yet. You take the check again until you reach it.`));
    if (GOAL_ON) app.append(card, gradeCard(t), missedCard(), studentResult(t), teacherResult(t));   // a check with a goal shows students everything
    else {   // checks without a goal (physics) keep the teacher view behind today's code
      app.append(card, studentResult(t));
      const host = h("div"), inp = h("input", { type: "password", inputmode: "numeric", "aria-label": "Teacher code" }), msg = h("span", { class: "sub" });
      const open = () => { if (String(inp.value).trim() === String(MrD.codes.override())) host.replaceChildren(teacherResult(t)); else msg.textContent = " Not the code."; };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
      if (KEY) host.append(teacherResult(t)); else host.append(h("details", { class: "card" }, h("summary", {}, "For your teacher"), h("div", { class: "row" }, inp, h("button", { class: "btn ghost", onclick: open }, "Show"), msg)));
      app.append(host);
    }
    if (GOAL_ON && !KEY && ST.phase === "done" && scale(t) < GOAL_AT[goalIdx()]) app.append(h("div", { class: "card" }, h("h3", {}, "Take the check again"),
      h("p", {}, `Your goal is ${LEVELS[goalIdx()][1]} (${GOAL_AT[goalIdx()]}). Take the whole check again with new questions. Your best try is the one that counts. You keep taking it until you reach your goal.`), h("button", { class: "btn", id: "bAgain", onclick: again }, "Take it again →")));
    else if (LV.retake && !KEY && ST.phase === "done") app.append(h("div", { class: "card" }, h("h3", {}, "Raise your level"), h("p", {}, "Take the whole check again with new questions. Your best try is the one that counts."), h("button", { class: "btn", id: "bAgain", onclick: again }, "Try again →")));
    if (GOAL_ON && !KEY) {   // the goal is the teacher's to change: this computer only, behind today's unlock code
      const host = h("div"), inp = h("input", { type: "password", inputmode: "numeric", "aria-label": "Teacher code" }), msg = h("span", { class: "sub" });
      const open = () => {
        if (String(inp.value).trim() !== String(MrD.codes.override())) { msg.textContent = " Not the code."; return; }
        const sel = h("select", { "aria-label": "Goal level" }, ...LEVELS.map((L, i) => h("option", { value: String(i) }, `${L[1]} (${GOAL_AT[i]} or more)`)));
        sel.value = String(goalIdx()); sel.onchange = () => { try { localStorage.setItem(GOALKEY + ST.id, sel.value); } catch (e) { } results(); };
        host.replaceChildren(h("div", { class: "row" }, h("span", {}, "Goal for this student on this computer: "), sel));
      };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
      host.append(h("details", { class: "card" }, h("summary", {}, "Teacher: set this student's goal"), h("div", { class: "row" }, inp, h("button", { class: "btn ghost", onclick: open }, "Show"), msg)));
      app.append(host);
    }
    record(t); remember(scale(t), f.score);
  }
  /* another try: fresh questions and a fresh clock; the best try so far is what gets reported */
  function again() {
    ST.attempts.push({ n: ST.attempt, o: overall(), th: Object.fromEntries(LV.targets.map(tg => [tg.id, thetaOf(tg.id)])), q: ST.resp.length });
    Object.assign(ST, { attempt: ST.attempt + 1, resp: [], order: [], slots: [], queue: [], cur: 0, rounds: 0, first: null, ended: false, phase: "check", tStart: 0 }); save();
    LessonLock.enter(ST.id).then(ok => { lockArmed = !!ok; go(); });
  }
  const lvNow = t => ({ score: scale(t), first: ST.first ? ST.first.score : scale(t), level: levelOf(t), attempt: ST.attempt, ...(GOAL_ON ? { goal: goalIdx() } : {}), answered: ST.resp.length, of: LEN, missed: ST.slots.length, retested: ST.slots.filter(x => x.tries).length,
    targets: Object.fromEntries(LV.targets.map(tg => [tg.id, scale(thetaB(tg.id))])) });
  /* the condensed rubric with the earned cell in each row highlighted, so the grade reads at a glance (portal/level-rubric.js scores it) */
  function gradeCard(t) {
    const R = window.LevelRubric; if (!R) return "";
    const gi = goalIdx(), lv = lvNow(t), x = R.score({ lv }, gi), HI = "background:#cfe8cf;font-weight:700;outline:2px solid #238246";
    const cell = (txt, on) => h("td", { style: "border:1px solid #b9cbd0;padding:.35em .5em;vertical-align:top;font-size:.85em;" + (on ? HI : "color:#667") }, txt || "");
    const row = (name, got, max, texts) => h("tr", {}, h("td", { style: "border:1px solid #b9cbd0;padding:.35em .5em;font-weight:700" }, name),
      ...[4, 3, 2, 1, 0].map(k => cell(texts[k], got === k && texts[k] != null)), h("td", { style: "border:1px solid #b9cbd0;padding:.35em .5em;font-weight:700;text-align:center;white-space:nowrap" }, `${got} of ${max}`));
    const tbl = h("table", { style: "border-collapse:collapse;width:100%;margin:.4em 0" }, h("tr", {}, h("th", { style: "text-align:left" }, "Part"), ...[4, 3, 2, 1, 0].map(k => h("th", { style: "border:1px solid #b9cbd0;background:#e6f2f1;padding:.25em" }, String(k))), h("th", {}, "You")),
      row("Finishing", x.completion, 3, { 3: "Answered all, retried every miss", 2: "Retried half or more", 1: "Retried fewer than half", 0: "Did not finish" }),
      row("Growth", x.growth, 3, { 3: "Up 15+ points, or started On target", 2: "Up 8 to 14", 1: "Up 1 to 7", 0: "No rise" }),
      row("Level", x.achievement, 4, { 4: "At or above your goal", 3: "One level below", 2: "Two below", 1: "Three or more below" }));
    const strip = h("div", { style: "display:flex;gap:.5em;margin-top:.4em" }, ...[["Exceeds", "9-10"], ["Meets", "7-8"], ["Approaching", "5-6"], ["Beginning", "0-4"]].map(([n, r]) =>
      h("div", { style: "flex:1;text-align:center;padding:.3em;border:1px solid #b9cbd0;border-radius:6px;" + (x.label === n ? HI : "color:#667") }, h("div", {}, n), h("div", { style: "font-size:.8em" }, r))));
    return h("div", { class: "card" }, h("h3", {}, `Your grade: ${x.total} of 10, ${x.label}`),
      h("p", { class: "sub" }, `Your goal: ${R.LEVELS[gi]} (${GOAL_AT[gi]} or more). You are at ${levelOf(t)} (${scale(t)}).`), tbl, strip);
  }
  /* every question missed in this try, with what the student said, the answer and why */
  function missedCard() {
    const misses = ST.resp.map((r, i) => ({ r, i })).filter(x => !x.r.ok && x.r.m);
    if (!misses.length) return "";
    const card = h("div", { class: "card" }, h("h3", {}, `What you missed and why (${misses.length})`));
    misses.forEach(({ r, i }) => {
      const tg = LV.targets.find(t => t.id === r.target), slot = ST.slots.find(x => x.i === i), m = r.m, u = m.unit ? " " + m.unit : "";
      const box = h("div", { style: "border-top:1px solid #d5dde0;padding:.6em 0" }, h("div", { class: "sub" }, tg ? tg.name : r.target));
      pics(SNAP["q" + i] || {}).forEach(n => box.append(n));
      box.append(h("div", { class: "q" }, m.text), h("p", {}, h("b", {}, "You said: "), m.given == null ? "I don't know yet" : String(m.given) + u), h("p", {}, h("b", {}, "Answer: "), m.ans + u));
      if (m.hint) box.append(h("p", {}, h("b", {}, "Why: "), m.hint));
      if (slot) box.append(h("p", { class: slot.tries && slot.last.ok ? "fb ok" : "sub" }, slot.tries && slot.last.ok ? "✔ You got this kind right on the retest." : slot.tries ? "Still missed on the retest." : "Not retried yet."));
      card.append(box);
    });
    return card;
  }
  function record(t) {
    if (KEY || !ST.resp.length) return;
    try {
      MrD.profile.record({ course: COURSE, lesson: LV.id, title: LV.title, first: ST.id, period: ST.period, day: MrD.bell.dayKey(),
        lv: lvNow(t),
        items: ST.resp.map(r => ({ skill: r.target, title: r.type, band: r.band, firstTry: true, ok: r.ok }))
          .concat(ST.slots.filter(x => x.tries).map(x => ({ skill: x.target, title: x.type, band: x.band, firstTry: false, ok: x.last.ok }))) });
    } catch (e) { }
  }

  let deskEl = null;
  function keyDesk() {
    if (!deskEl) {
      const tbl = (head, rows) => h("table", {}, h("tr", {}, ...head.map(x => h("th", {}, x))), ...rows.map(r => h("tr", {}, ...r.map(c => h("td", {}, String(c))))));
      deskEl = h("details", { class: "card kt", id: "keydesk" }, h("summary", {}, h("b", {}, "Teacher key: how the level is worked out")),
        h("p", {}, `${LEN} questions, ${LV.perTarget} per target, about 20-25 minutes. Each answer updates an ability estimate; the next question for that target is one step easier than the estimate, so students get about 3 in 4 right. No hints or marks during the check; "I don't know yet" counts as a miss. Then the student reviews up to ${REVIEW_MAX} missed types (lowest band first, one per target and type) with the answer and how to get it, retests each on fresh numbers, and sees their level and the change. Each retest replaces the miss it came from, so the level can only stay or rise; "Try the ones you still missed" repeats it. Locked mode ends at the results screen. The bar and per-target table are behind "For your teacher" (today's unlock code). A two-choice question counts for less, because a guess is right half the time.`),
        h("p", {}, h("b", {}, "Unlock code: "), MrD.codes.override()),
        tbl(["Level", "Stats Level", "Roughly means"], [["Starting", "below 170", "Band 1 items are still shaky"], ["Building", "170-189", "Band 1 solid, band 2 about half"], ["Nearly there", "190-209", "Band 2 solid, band 3 about half"], ["On target", "210-229", "Band 3 (the test's form) about half or better"], ["Beyond", "230+", "Star (extension) items about half or better"]]),
        tbl(["Target", "Band 1", "Band 2", "Band 3", "Star"], LV.targets.map(tg => [tg.name, ...[1, 2, 3, 4].map(b => (tg.types[b] || []).map(T => T.title).join(", ") || "-")])));
    }
    app.append(deskEl);
  }

  const lockWanted = () => !KEY && !!ST.id && NOLOCK !== LessonLock.offCode() && !!clk().lockOn;
  function go() {
    ST.started = true; if (TIMED && !ST.tStart && ST.phase === "check") ST.tStart = Date.now(); save(); $("lockres").hidden = true; startTick();
    if (window.MrD && MrD.live && !KEY && !liveOn) { liveOn = true; MrD.live.attach({ course: COURSE, lessonId: LV.id, who: () => ({ first: ST.id, period: ST.period }),
      snap: () => ({ step: ST.phase, stepIdx: ST.resp.length, stepCount: LEN, answered: ST.resp.length, misses: ST.resp.filter(r => !r.ok).length,
        exits: lockArmed ? LessonLock.stats().total : 0, secs: ST.tStart ? Math.round((Date.now() - ST.tStart) / 1000) : 0, done: ST.phase === "done" || ST.phase === "results",
        chk: ST.phase === "done" || ST.phase === "results" ? LV.targets.map(tg => Math.round(scale(thetaB(tg.id)) / 10)).join(" ") : "" }) }); }
    route();
  }
  let liveOn = false;
  function startCard() {
    header(); app.replaceChildren();
    const idHost = h("div"), msg = h("p", { class: "pesMsg no" }), btn = h("button", { class: "btn big", id: "bBegin", disabled: "" }, ST.started ? "Continue →" : "Begin →");
    app.append(h("div", { class: "card", id: "start" }, h("h2", {}, LV.title), h("p", {}, LV.intro),
      h("p", {}, `${TIMED ? LV.minutes + " minutes. Answer as many as you can. " : LEN + " questions. "}The questions change with your answers: they get harder when you are right and easier when you are not. You will not see right or wrong while you answer. Then you look at some you missed, with the answers, and try them again. At the end you see your level, how much it went up, everything you missed and why, and your grade.${GOAL_ON ? " You keep taking the check until you reach your goal." : ""}`),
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

  window.__lv = { st: () => ST, overall, thetaOf, LEN, SNAP };
  if (KEY) {
    ST = fresh(); ST.started = true;
    MrD.teacherBar($("tb"), { course: COURSE, lessonId: LV.id, gates: [], teacher: LV.teacherHref || "../teacher.html", root: LV.root || "../../" });
    return route();
  }
  LessonLock.init({ id: LV.id, root: app, onChange: () => { } });
  ST = Object.assign(fresh(), load() || {});
  const me = MrD.ids.me(); if (me && !ST.id) { ST.id = me.id; ST.period = me.period; }
  if (NOLOCK !== LessonLock.offCode() && clk().lockOn && LessonLock.pending()) { lockResumeCard(); return; }
  if (ST.phase !== "check" && ST.phase !== "review" && ST.phase !== "retest") return route();
  startCard();
}
