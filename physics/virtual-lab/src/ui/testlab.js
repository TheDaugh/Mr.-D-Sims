// Lab 7 UI: the Materials Test Lab. A new tech earns three sign-offs, one from the lead of each test rig.
//   Part A, the friction tester: zero the force sensor, run three weights, find μ for your pin. Sign-off: the friction lead.
//   Part B, the bend rig: load a bar in 2 N steps, read the needle (a ×10 lever), find the bar's spring constant, then load it too far and see it stay bent. Sign-off: the bend lead.
//   Part C, the hoist: predict, then hold, speed up and slow down a crate on a hook with a force sensor; find the lift that goes over the hoist's rating. Sign-off: the hoist lead.
// Each sign-off is a checkpoint on the shared rule (shared/virtual-lab/checkpoint.js). No huddle. Locked mode.
// It answers the same calls as the other "kind" labs (chemistry/virtual-lab/src/ui/bondbuilder.js), so the shared app hosts it.
// Every word a student sees is in content/labs/07-test-lab.json. The model and the questions are src/engine/testlab.js.
// Nothing here may touch a window global at import time: the shared app imports every lab kind.
import { h } from "../../../../shared/virtual-lab/dom.js";
import * as CK from "../../../../shared/virtual-lab/checkpoint.js";
import { calcPanel } from "../../../../chemistry/virtual-lab/src/ui/atombench.js";
import * as E from "../engine/testlab.js";

export const demoTotal = 14;
export const chestQuests = [];
const CSS = `.tlRoot{display:grid;grid-template-columns:310px 1fr 262px;gap:14px;height:620px;position:relative;font-size:13px;color:#1e2630}
#stage:has(#demoBar:not([hidden])) .tlRoot{height:572px}.tlRoot h3{margin:0 0 4px;font-size:13.5px}.tlCol{overflow:auto;padding-right:2px}
.tlCard{margin:0 0 10px;padding:8px 10px;border:1px solid #c9d3de;border-radius:8px;background:#fff}.tlCard p{margin:4px 0}
.tlRoot .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:5px 0}.tlRoot button{min-height:30px}.tlRoot button.on{outline:3px solid #ffd23f;font-weight:700}
.tlRoot input[type=text]{background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:5px 7px;font:600 15px system-ui,sans-serif;width:6em}
.tlTabs{display:flex;gap:6px;margin:0 0 6px}.tlTabs button{flex:1}.tlMid{display:flex;flex-direction:column;min-width:0}
.tlRig{flex:1;min-height:0;position:relative;background:#f4f7fa;border:1px solid #c9d3de;border-radius:10px}.tlRig svg{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px)}#tlRight{padding-top:30px}
.tlDial{background:#1b2531;color:#9fe870;border-radius:10px;padding:10px;text-align:center;font:700 28px ui-monospace,Menlo,monospace}.tlDial small{display:block;font:600 11px system-ui;color:#c9ced6;margin-bottom:2px}.tlDial.over{color:#ff8a7a}
.tlTbl{width:100%;border-collapse:collapse;margin:6px 0;font-size:11px}.tlTbl th,.tlTbl td{border:1px solid #d3dbe4;padding:2px 4px;text-align:center}.tlTbl th{background:#eef3f8}
.tlMsg{margin:6px 0;font-weight:600}.tlMsg.ok{color:#1f9d55}.tlMsg.no{color:#b36b00}.tlHint{color:#6a7787;font-size:12px;margin:4px 0}.tlWhy{color:#34495e;margin:4px 0}.tlHow{color:#1e2630;font-weight:600;margin:4px 0}
.tlLock{position:absolute;inset:0;background:#0f1620;color:#fff;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:30px}.tlLock[hidden]{display:none}.tlLock h2{font-size:26px;margin:0}.tlLock .pin{font-size:20px;width:7em;text-align:center}.tlLock .pesMsg{color:#ffb4a8}
.tlQual{border:2px solid #2a6fb5;border-radius:8px;padding:6px 8px;background:#f2f7fd;margin-top:8px}.tlQual h3{margin:0 0 4px}.tlQual div{display:flex;justify-content:space-between;padding:2px 0;border-top:1px dashed #b9c8d8}.tlQual div:first-of-type{border-top:0}.tlQual b.ok{color:#1f9d55}.tlQual b.no{color:#8a96a3}
.tlCoach{background:#fff8e6;border-color:#e8c46a}#tlView{position:absolute;bottom:8px;right:8px;z-index:3}.tlTry{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.tlOpt{display:block;width:100%;text-align:left;margin:4px 0;white-space:normal;line-height:1.25}.tlOpt.good{background:#dff3e6;border-color:#1f9d55}.tlOpt.bad{background:#fdecea;border-color:#c0392b}.tlLes{background:#eef6ff;border-color:#8fb4dc}.tlLes h3{font-size:14px}.tlPic{position:absolute;inset:0}
.tlCoachPic{height:170px;position:relative}.tlCoachPic svg{width:100%;height:100%}`;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] === undefined ? "" : o[k]));
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1), f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);

const STEPS = ["a1", "a2", "a3", "cp1", "b1", "b2", "b3", "cp2", "c1", "c2", "cp3", "done"];
const CP_OF = { cp1: "friction", cp2: "bend", cp3: "hoist" };
const LOCK_TYPE = { a1: "friction", a2: "friction", a3: "friction", cp1: "friction", b1: "bend", b2: "bend", b3: "bend", cp2: "bend", c1: "hoist", c2: "hoist", cp3: "hoist", done: "hoist" };
const PART_OF = { a1: "A", a2: "A", a3: "A", cp1: "A", b1: "B", b2: "B", b3: "B", cp2: "B", c1: "C", c2: "C", cp3: "C", done: "C" };
const PARTS = ["A", "B", "C"], RIG_OF = { friction_rig: "A", bend_rig: "B", hoist_rig: "C" }, TYPE_OF_PART = { A: "friction", B: "bend", C: "hoist" };

export const fresh = () => ({
  huddle1: true, h1Forced: true, forced1: true, huddle2: true, h2Auto: true, forced2: true,   // no huddle on this lab: both are marked done
  tab: "A", les: { A: 0, B: 0, C: 0 }, lesAtt: [], fr: { w: 0, zeroed: false, rows: [], mu: "", ok: false, hint: "", att: [] },
  bd: { w: 0, bent: false, sawBent: false, replaced: false, rows: [], k: "", ok: false, hint: "", att: [] },
  ho: { m: 20, mo: "rest", pred: "", runs: [], tripped: false },
  cp: Object.fromEntries(E.CK_TYPES.map((t) => [t, CK.track()])), coached: { friction: true, bend: true, hoist: true }, showHow: "",
  lock: null, locks: [], helps: [], jump: "", handed: false
});
function merge(d, g) { for (const k in d) { if (g[k] === undefined) g[k] = d[k]; else if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && typeof g[k] === "object" && g[k]) merge(d[k], g[k]); } return g; }
export const fix = (g) => merge(fresh(), g);
export const noRestart = (g) => !!(g && g.lock);   // a locked screen is not an option to start over from
export async function load(lab) { lab.prelab = { questions: [] }; }

export function create(ctx) {
  const { lab, S, log, say, onChange } = ctx, U = lab.ui, A = lab.arrows, G = () => S.flame, $ = (id) => document.getElementById(id);
  const LEN = E.lengthOf(lab, location.search), god = () => ctx.isKey(), SEEN = "vlab:" + lab.id + ":demoSeen";
  const seenDemo = () => { try { return localStorage.getItem(SEEN) === "1"; } catch (e) { return true; } };
  const live = () => ["lab", "postlab", "done"].includes(S.stage) || ctx.isDemo();
  const ev = (t, d) => { if (!ctx.isDemo()) log.add(t, d); }, changed = () => { if (!ctx.isDemo()) onChange(); };
  const isOpen = () => { const d = $("dlgNotebook"); return !!(d && d.open); };
  const seed = () => String(ctx.studentKey() || "anon") + "|" + (lab.id || "");
  const MU = () => E.pinMu(seed()), KB = () => E.barK(seed());
  const qOf = (type) => E.question(type, G().cp[type].n, seed());

  // ---------- where the student is ----------
  const aLoads = () => new Set(G().fr.rows.map((r) => r.m)).size;
  const bLoads = () => new Set(G().bd.rows.map((r) => r.w)).size;
  const cRuns = () => { const r = G().ho.runs; return { rest: r.some((x) => x.mo === "rest"), up: r.some((x) => x.mo === "up" && x.pred), slow: r.some((x) => x.mo === "slow" && x.pred) }; };
  const cCount = () => { const c = cRuns(); return (c.rest ? 1 : 0) + (c.up ? 1 : 0) + (c.slow ? 1 : 0); };
  function realStep() {
    const g = G();
    if (!g.fr.zeroed) return "a1"; if (aLoads() < 3) return "a2"; if (!g.fr.ok) return "a3"; if (!g.cp.friction.passed) return "cp1";
    if (bLoads() < 3) return "b1"; if (!g.bd.ok) return "b2"; if (!g.bd.replaced) return "b3"; if (!g.cp.bend.passed) return "cp2";
    if (cCount() < 3) return "c1"; if (!g.ho.tripped) return "c2"; if (!g.cp.hoist.passed) return "cp3"; return "done";
  }
  const stepId = () => (G().jump && god() && !ctx.isDemo() ? G().jump : realStep());
  const redoType = () => E.CK_TYPES.find((t) => G().cp[t].redo) || null;
  const curCp = () => redoType() || CP_OF[stepId()] || null;
  const blocked = () => !!G().lock || !!redoType();
  const partOpen = (p) => god() || ctx.isDemo() || PARTS.indexOf(p) <= PARTS.indexOf(PART_OF[stepId()]);
  function questState() {
    const g = G();
    return { a_zero: g.fr.zeroed, a_rows: aLoads() >= 3, _a_rows: Math.min(3, aLoads()), a_mu: g.fr.ok, cp1: g.cp.friction.passed,
      b_rows: bLoads() >= 3, _b_rows: Math.min(3, bLoads()), b_k: g.bd.ok, b_bent: g.bd.replaced, cp2: g.cp.bend.passed,
      c_runs: cCount() >= 3, _c_runs: cCount(), c_over: g.ho.tripped, cp3: g.cp.hoist.passed, handed: g.handed };
  }

  // ---------- the station lessons: a short page, a try-it control and one question, all right before the hands-on part opens ----------
  const REDUCE = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let LS = { w: 0, zeroed: true, bw: 0, bent: false, m: 20, mo: "rest" }, lesOk = false, lesMsg = "", lesPick = -1, lesKey = "", micro = false;
  const lesDone = (p) => god() || ctx.isDemo() || G().les[p] >= lab.lessons[p].length;
  const lessonOn = () => !lesDone(G().tab);
  const lesPg = () => lab.lessons[G().tab][G().les[G().tab]];
  const applyPatch = (o) => { LS = { ...LS, ...o }; if (LS.bw > E.SAFE_W) LS.bent = true; };
  const src = () => (lessonOn() ? { fr: { w: LS.w, zeroed: LS.zeroed }, bd: { w: LS.bw, bent: LS.bent }, ho: { m: LS.m, mo: LS.mo } } : G());
  function lesSync() { const k = G().tab + G().les[G().tab]; if (k === lesKey) return; lesKey = k; lesOk = false; lesMsg = ""; lesPick = -1; const pg = lessonOn() ? lesPg() : null; if (pg) { LS = { w: 0, zeroed: true, bw: 0, bent: false, m: 20, mo: "rest" }; applyPatch(pg.init || {}); } }
  function lesAnswer(j) {
    const g = G(), p = g.tab; if (!lessonOn() || lesOk) return; const pg = lesPg(), ok = j === pg.ans; lesPick = j;
    if (!ctx.isDemo()) g.lesAtt.push({ part: p, page: g.les[p], pick: j, ok, at: new Date().toISOString() }); ev("tl_lesson", { part: p, page: g.les[p], pick: j, ok });
    lesOk = ok; lesMsg = ok ? U.lesRight : pg.hint; sigL = ""; render(); changed();
  }
  function lesNext() { const g = G(), p = g.tab; if (!lesOk) return; g.les[p]++; lesOk = false; lesMsg = ""; lesPick = -1; if (g.les[p] >= lab.lessons[p].length) say(U.lesDone, "obs"); sigL = ""; render(); changed(); }
  function lesTry(patch) { applyPatch(patch); sigL = ""; render(); }

  // ---------- what each instrument reads ----------
  const frRead = () => E.fricRead(MU(), G().fr.w, G().fr.zeroed);
  const needle = () => { const b = G().bd; return E.dialMm(KB(), b.w) + (b.bent ? E.SET_MM : 0); };
  const hookRead = () => E.hookN(G().ho.m, G().ho.mo);
  // what is on screen eases toward what the rig reads: a needle with a little wobble, a crate that really rises, a disc that really turns
  const BASE_Y = 290, TRAVEL = 100, RUN_S = 2;
  const an = { t: 0, scroll: 0, spin: 0, F: 0, dl: 0, vdl: 0, d: 0, T: 0, set: 0, cy: BASE_Y, run: null, ready: false };
  const profile = (mo, u) => (mo === "up" ? u * u : mo === "steady" ? u : 1 - (1 - u) * (1 - u));
  function animate(dt) {
    const s = src(), snap = REDUCE || !an.ready, k = (r) => (snap ? 1 : Math.min(1, dt * r));
    an.t += dt; an.scroll += dt * 45; an.spin += dt * 1.4;
    const F = E.fricRead(MU(), s.fr.w, s.fr.zeroed), dlT = E.dialMm(KB(), s.bd.w) + (s.bd.bent ? E.SET_MM : 0), T = E.hookN(s.ho.m, s.ho.mo);
    an.F += (F - an.F) * k(7); an.T += (T - an.T) * k(9); an.set += ((s.bd.bent ? 1 : 0) - an.set) * k(4);
    if (snap) { an.dl = dlT; an.vdl = 0; } else { an.vdl += ((dlT - an.dl) * 70 - an.vdl * 7) * dt; an.dl += an.vdl * dt; }
    an.d = an.dl / E.MAG;
    if (REDUCE) an.cy = s.ho.mo === "rest" ? BASE_Y : BASE_Y - TRAVEL;
    else if (an.run) { an.run.t += dt; const u = Math.min(1, an.run.t / RUN_S); an.cy = BASE_Y - TRAVEL * profile(an.run.mo, u); if (u >= 1) an.run = null; }
    else an.cy += (BASE_Y - an.cy) * k(5);
    an.ready = true;
  }
  const tri = (u) => 1 - Math.abs(2 * (u - Math.floor(u)) - 1);

  // ---------- actions ----------
  const act = () => live() && !blocked();
  function setTab(p) { if (!partOpen(p)) return; G().tab = p; ev("tl_tab", { part: p }); render(); changed(); }
  // A
  function setArm(m) { if (!act()) return; G().fr.w = m; ev("tl_arm", { m }); render(); changed(); }
  function zero() {
    const f = G().fr; if (!act()) return; if (f.w) return say(U.zeroLoaded, "warn");
    f.zeroed = true; ev("tl_zero", { read: E.OFFSET }); say(U.zeroSay, "obs"); render(); changed();
  }
  function recA() {
    const f = G().fr; if (!act()) return; if (!f.zeroed) return say(U.zeroFirst, "warn"); if (!f.w) return say(U.recNothingA, "warn");
    if (f.rows.some((r) => r.m === f.w)) return say(U.recSame, "warn");
    f.rows.push({ m: f.w, N: E.armN(f.w), F: frRead() }); f.rows.sort((a, b) => a.m - b.m); ev("tl_record", { part: "A", m: f.w, F: frRead() }); render(); changed();
  }
  function checkMu(typed) {
    const f = G().fr; if (!act() || f.ok) return; f.mu = typed; f.ok = E.muOk(MU(), typed); f.hint = f.ok ? "" : U["muHint_" + E.muHint(MU(), typed)];
    f.att.push({ typed, ok: f.ok, at: new Date().toISOString() }); ev("tl_mu", { typed, ok: f.ok, mu: MU() }); if (f.ok) say(U.muSay, "obs"); render(); changed();
  }
  // B
  function setW(w) {
    const b = G().bd; if (!act() || w < 0 || w > E.MAX_W) return; b.w = w; if (w > E.SAFE_W && !b.bent) { b.bent = true; ev("tl_bent", { w }); }
    if (b.bent && w === 0 && !b.sawBent) { b.sawBent = true; say(U.bentSay, "warn"); }
    ev("tl_load", { w }); render(); changed();
  }
  function recB() {
    const b = G().bd; if (!act()) return; if (b.bent) return say(U.recBent, "warn"); if (!b.w) return say(U.recNothingB, "warn");
    if (b.rows.some((r) => r.w === b.w)) return say(U.recSame, "warn");
    b.rows.push({ w: b.w, F: b.w * E.STEP_N, dial: needle() }); b.rows.sort((x, y) => x.w - y.w); ev("tl_record", { part: "B", w: b.w, dial: needle() }); render(); changed();
  }
  function checkK(typed) {
    const b = G().bd; if (!act() || b.ok) return; b.k = typed; b.ok = E.kOk(KB(), typed); b.hint = b.ok ? "" : U["kHint_" + E.kHint(KB(), typed)];
    b.att.push({ typed, ok: b.ok, at: new Date().toISOString() }); ev("tl_k", { typed, ok: b.ok, k: KB() }); if (b.ok) say(U.kSay, "obs"); render(); changed();
  }
  function replaceBar() { const b = G().bd; if (!act() || !b.bent || b.w) return; b.bent = false; if (b.sawBent) b.replaced = true; ev("tl_replace", {}); say(U.replaceSay, "obs"); render(); changed(); }
  // C
  function setCrate(m) { if (!act()) return; G().ho.m = m; G().ho.mo = "rest"; render(); changed(); }
  function predict(p) { if (!act()) return; G().ho.pred = p; ev("tl_predict", { p }); render(); changed(); }
  function run(mo) {
    const o = G().ho; if (!act()) return; if (mo !== "rest" && !o.pred && !god()) return say(U.predFirst, "warn");
    o.mo = mo; if (mo !== "rest") an.run = { mo, t: 0 }; const T = hookRead(), ov = E.over(o.m, mo), pred = mo === "rest" ? "" : o.pred || "";
    o.runs.push({ m: o.m, mo, pred, ok: pred ? pred === E.predRight(mo) : null, T, over: ov }); o.pred = "";
    if (ov && !o.tripped) { o.tripped = true; say(U.overSay, "warn"); }
    ev("tl_run", { m: o.m, mo, pred, T, over: ov }); render(); changed();
  }
  const ready = () => god() || (realStep() === "done" && !G().lock);
  function handIn() { const g = G(); if (!live() || !ready()) return; g.handed = true; ev("tl_handin", {}); changed(); ctx.closeNotebook(); ctx.finish(); }

  // ----- the sign-offs: three right in a row, a hint after a miss that never gives the answer, three misses lock -----
  let cpNote = null, coachPage = 0, calcOpen = false;
  function submit(type, attempt) {
    const g = G(); if (!live() || g.lock || curCp() !== type) return; const t = g.cp[type], item = qOf(type), ok = E.grade(item, attempt), code = ok ? null : E.diagnose(item, attempt);
    t.att.push({ n: t.n, q: item.key, ok, hint: code, at: new Date().toISOString() }); ev("tl_attempt", { check: type, n: t.n, q: item.key, answer: attempt, ok, code, redo: t.redo });
    const r = CK.grade(t, ok);
    if (r === "right") cpNote = { type, ok: true, text: `${U.cpRight} ${fmt(U.cpRow, { s: t.streak, n: t.need })}` };
    else if (r === "pass") { cpNote = { type, ok: true, text: U["signed_" + type] }; ev("tl_pass", { check: type }); say(U["signed_" + type], "obs"); }
    else { cpNote = { type, ok: false, text: `${U.cpMiss} ${U["cpHint_" + code]} ${U.cpNew}` }; if (r === "lock") { lockNow(type, "misses"); return; } }
    render(); changed();
  }
  function lockNow(type, reason) {
    const g = G(); if (g.lock) return; if (god() && !ctx.isDemo()) { say(U.keyLock, "warn"); return; }
    g.lock = CK.lockInfo(type, reason, stepId()); g.cp[type].atCp = type === curCp(); if (reason === "help") g.cp[type].helps++;
    g.locks.push({ type, reason, step: stepId(), at: g.lock.at, unlockedAt: null }); ev("tl_lock", { check: type, reason }); if (!ctx.isDemo()) CK.mirrorSet(lab.id, g.lock, S.student);
    render(); changed();
  }
  function helpNow() { if (!live() || G().lock) return; const g = G(); g.helps.push({ step: stepId(), at: new Date().toISOString() }); ev("tl_help", { step: stepId() }); lockNow(curCp() || LOCK_TYPE[stepId()], "help"); }
  function tryUnlock(code) { const ok = CK.codeOk(code); ev("tl_unlock_try", { ok }); if (ok) realUnlock(); return ok; }
  function realUnlock() {   // a lock teaches: the worked example first, then twice the usual run of fresh questions
    const g = G(), L0 = g.lock; if (!L0) return; CK.unlockTrack(g.cp[L0.type]); g.cp[L0.type].need = CK.REDO_NEED * 2; g.coached[L0.type] = false; coachPage = 0;
    const last = [...g.locks].reverse().find((x) => !x.unlockedAt); if (last) last.unlockedAt = new Date().toISOString();
    g.lock = null; cpNote = null; ev("tl_unlock", { check: L0.type }); if (!ctx.isDemo()) CK.mirrorClear(lab.id); render(); changed();
  }
  function ensureLockMirror() { if (ctx.isDemo() || G().lock || S.stage !== "lab") return; const m = CK.mirrorGet(lab.id); if (m) { G().lock = { type: m.type, reason: m.reason, step: stepId(), at: m.at }; G().locks.push({ type: m.type, reason: m.reason, at: m.at, unlockedAt: null, restored: true }); } }

  // ---------- the rigs, drawn as SVG ----------
  const C = { ink: "#1e2630", wood: "#b98b5e", steel: "#6b7480", sensor: "#e8943a", face: "#fff4e0", mass: "#3b3f46", blue: "#2a6fb5", green: "#2f9e5a", red: "#c0392b", soft: "#9aa4ae", beam: "#7d8b99" };
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 13}" font-family="system-ui,sans-serif" font-weight="${o.w || 600}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || "middle"}">${s}</text>`;
  const rect = (x, y, w, hh, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${o.rx || 3}" fill="${fill}" stroke="${o.stroke || "none"}" stroke-width="${o.sw || 1}"/>`;
  const line = (x1, y1, x2, y2, stroke, sw = 2, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const arrow = (x1, y1, x2, y2, col, sw = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 12 * Math.cos(a), hy = y2 - 12 * Math.sin(a), p = 7; return line(x1, y1, hx, hy, col, sw) + `<polygon points="${x2},${y2} ${hx + p * Math.sin(a)},${hy - p * Math.cos(a)} ${hx - p * Math.sin(a)},${hy + p * Math.cos(a)}" fill="${col}"/>`; };
  const readout = (x, y, label, val, col = "#9fe870") => rect(x, y, 150, 44, "#1b2531", { rx: 6 }) + txt(x + 75, y + 15, label, { size: 10, fill: "#c9ced6" }) + txt(x + 75, y + 36, val, { size: 17, fill: col });
  function svgA(st) {
    const f = st || src().fr, F = st ? st.F : an.F, mx = 170, jx = !st && f.w && F > 0.1 ? Math.sin(an.t * 55) * Math.min(1.6, F / 4) : 0;
    let o = txt(240, 28, U.rigATitle, { size: 14 });
    o += `<ellipse cx="240" cy="330" rx="190" ry="44" fill="#cfd6de" stroke="${C.steel}" stroke-width="3"/><ellipse cx="240" cy="330" rx="120" ry="27" fill="none" stroke="#b5bec8" stroke-width="10"/>`;   // the disc and its worn track
    if (!st) for (let q = 0; q < 6; q++) { const a = an.spin + q * Math.PI / 3; o += `<circle cx="${(240 + 120 * Math.cos(a)).toFixed(1)}" cy="${(330 + 27 * Math.sin(a)).toFixed(1)}" r="4" fill="#7d8b99"/>`; }
    o += rect(232, 352, 16, 90, C.steel) + rect(160, 440, 160, 18, C.mass) + `<path d="M120,372 a150,40 0 0 0 240,0" fill="none" stroke="${C.blue}" stroke-width="2.5" stroke-dasharray="6 5"/>` + arrow(330, 378, 360, 366, C.blue, 2.5) + txt(392, 400, U.rigSpins, { size: 11, fill: C.blue });
    o += rect(60, 200, 18, 120, C.wood) + `<circle cx="69" cy="206" r="9" fill="${C.steel}"/>` + rect(69, 196, 260, 16, C.steel, { rx: 4 }) + `<g transform="translate(${jx.toFixed(2)},0)">` + rect(mx + 30, 212, 14, 92, "#566170") + `<polygon points="${mx + 30},304 ${mx + 44},304 ${mx + 37},314" fill="#566170"/></g>`;   // pivot post, arm, pin
    o += txt(mx + 22, 296, U.rigPin, { size: 11, fill: "#566170", anchor: "end" });
    for (let i = 0; i < f.w / 0.5; i++) o += rect(mx + 12, 180 - i * 18, 50, 16, C.mass, { rx: 3 });
    if (f.w) o += txt(mx + 37, 168 - (f.w / 0.5 - 1) * 18, `${f.w} kg`, { size: 12 });
    o += rect(300, 150, 60, 46, C.sensor, { rx: 6 }) + rect(310, 158, 40, 30, C.face, { rx: 3 }) + line(330, 196, 330, 204, C.ink, 2) + txt(330, 140, U.rigSensor, { size: 11, fill: "#566170" });
    if (F > 0.001 && f.w) o += arrow(mx + 37, 318, mx + 37 + Math.min(110, F * 12), 318, C.red, 4) + txt(mx + 60 + Math.min(110, F * 12), 322, U.rigFriction, { size: 11, fill: C.red, anchor: "start" });
    if (f.w) o += arrow(mx + 84, 150, mx + 84, 200, C.blue, 3) + txt(mx + 92, 176, `${f2(E.armN(f.w))} N`, { size: 11, fill: C.blue, anchor: "start" });
    o += readout(316, 60, U.rigReads, `${f2(F)} N`, !f.zeroed && !f.w ? "#ffd23f" : "#9fe870");
    if (!f.zeroed && !f.w && !st) o += txt(240, 486, U.rigNotZero, { size: 13, fill: C.red });
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.rigAAria}">${o}</svg>`;
  }
  function svgB(st) {
    const b = st || src().bd, k = KB(), d = st ? st.d : an.d, sag = Math.min(46, d * 14), dl = st ? st.dial : an.dl;
    let o = txt(240, 28, U.rigBTitle, { size: 14 });
    o += `<polygon points="60,250 90,250 75,222" fill="${C.steel}"/><polygon points="300,250 330,250 315,222" fill="${C.steel}"/>` + rect(40, 250, 310, 12, C.wood);
    o += `<path d="M50,${216} Q195,${216 + sag * 2} 340,216" fill="none" stroke="${b.bent ? C.red : "#8a96a3"}" stroke-width="10" stroke-linecap="round"/>`;   // the bar
    const mid = 216 + sag;
    o += line(195, mid, 195, mid + 50, C.ink, 2) + rect(165, mid + 50, 60, 8, C.steel);
    for (let i = 0; i < b.w; i++) o += rect(172, mid + 49 - (i + 1) * 11, 46, 10, C.mass, { rx: 2 });
    o += txt(195, mid + 78, b.w ? `${b.w} × 2 N = ${b.w * E.STEP_N} N` : U.rigEmptyPan, { size: 12 });
    // the lever: it touches the middle of the bar 2 cm from its pivot; the long end, 20 cm out, moves the needle 10 times as far
    const py = mid - 6, px = 215, tip = py - Math.min(150, dl * 2.6);
    o += `<circle cx="${px}" cy="${py}" r="6" fill="${C.ink}"/>` + line(px - 20, py + 2, px + 200, tip, C.blue, 4) + txt(px + 60, py - 40 - Math.min(150, dl * 2.6) / 3, U.rigLever, { size: 11, fill: C.blue });
    o += rect(420, 60, 34, 200, "#f6e7b8", { stroke: "#b48a2c" }); for (let c = 0; c <= 60; c += 5) { const yy = py - c * 2.6; if (yy > 60 && yy < 262) o += line(420, yy, 420 + (c % 10 ? 8 : 16), yy, "#7a5a12", 1.4) + (c % 10 ? "" : txt(446, yy + 4, c, { size: 9, w: 500 })); }
    o += arrow(px + 200, tip, 418, tip, C.red, 2) + txt(437, 280, U.rigMm, { size: 10 });
    o += readout(20, 60, U.rigNeedle, `${f1(dl)} mm`, b.bent && !b.w ? "#ff8a7a" : "#9fe870");
    if (b.bent && !st) o += txt(240, 470, b.w ? U.rigTooMuch : U.rigStayed, { size: 13, fill: C.red });
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.rigBAria}">${o}</svg>`;
  }
  function svgC(st) {
    const o0 = st || src().ho, T = st ? st.T : an.T, ov = T > E.RATING, a = st ? E.accOf(o0.mo) : an.run ? E.accOf(an.run.mo) : 0, cy = st ? 250 + (o0.mo === "rest" ? 40 : 0) : an.cy;
    let o = txt(240, 28, U.rigCTitle, { size: 14 }) + rect(30, 50, 420, 18, C.beam) + `<circle cx="200" cy="90" r="24" fill="#cfd6de" stroke="${C.steel}" stroke-width="4"/>` + rect(150, 68, 100, 8, C.steel);
    o += line(200, 114, 200, cy - 70, C.ink, 3) + rect(184, cy - 70, 32, 36, C.sensor, { rx: 5 }) + rect(190, cy - 64, 20, 22, C.face, { rx: 2 }) + txt(176, cy - 48, U.rigSensor, { size: 11, fill: "#566170", anchor: "end" });
    o += `<path d="M200,${cy - 34} v14 a10,10 0 1 1 -10,10" fill="none" stroke="${C.steel}" stroke-width="4"/>` + line(200, cy - 10, 160, cy + 10, C.ink, 2) + line(200, cy - 10, 240, cy + 10, C.ink, 2);
    const w = 70 + o0.m; o += rect(200 - w / 2, cy + 10, w, 70, "#b98b5e", { stroke: "#7a5a32", sw: 2 }) + txt(200, cy + 52, `${o0.m} kg`, { fill: "#fff", size: 15 });
    if (a) o += arrow(330, cy + 40, 330, cy + 40 - Math.sign(a) * 60, a > 0 ? C.green : C.red, 5) + txt(345, cy + 14, U["rigMo_" + o0.mo], { size: 12, anchor: "start", fill: a > 0 ? C.green : C.red });
    else o += txt(345, cy + 44, U["rigMo_" + o0.mo], { size: 12, anchor: "start" });
    o += rect(320, 90, 130, 56, "#e9edf2", { stroke: C.steel, sw: 2 }) + txt(385, 112, U.rigPlate, { size: 11 }) + txt(385, 134, `${E.RATING} N`, { size: 16 });
    o += `<circle cx="300" cy="118" r="11" fill="${ov ? "#ff3b2f" : "#5a6470"}" stroke="#1e2630" stroke-width="2"/>` + (ov ? txt(300, 166, U.rigOver, { size: 13, fill: C.red }) : "");
    o += readout(20, 400, U.rigReads, `${f1(T)} N`, ov ? "#ff8a7a" : "#9fe870");
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.rigCAria}">${o}</svg>`;
  }

  // ---------- the microscopic views: what happens inside the material, zoomed in about a million times ----------
  const TH = [0.1, 0.55, 0.25, 0.8, 0.4, 0.95, 0.15, 0.65, 0.35];
  function microA() {
    const fr = src().fr, N = fr.w ? E.armN(fr.w) : 0, lvl = Math.min(1, N / 19.6), press = lvl * 26, surf = (x) => 322 - 18 * tri((x + an.scroll) / 34);
    let o = txt(240, 26, U.microATitle, { size: 14 }) + txt(240, 46, U.microZoom, { size: 11, fill: "#566170" });
    let d = `M30,480 L30,${surf(30).toFixed(1)}`; for (let x = 30; x <= 450; x += 5) d += ` L${x},${surf(x).toFixed(1)}`;
    o += `<path d="${d} L450,480 Z" fill="#cfd6de" stroke="${C.steel}" stroke-width="2"/>`;
    let n = 0, dots = ""; o += `<g transform="translate(0,${press.toFixed(1)})">` + rect(60, 112, 360, 148, "#8e99a6", { rx: 4 });
    TH.forEach((t, i) => { const x = 80 + 40 * i, ty = 287 + t * 15, hit = ty + press >= surf(x); if (hit) { n++; dots += `<circle cx="${x}" cy="${(ty + press).toFixed(1)}" r="6" fill="${C.red}"/>`; } o += `<polygon points="${x - 16},260 ${x + 16},260 ${x},${ty}" fill="${hit ? "#d96a5a" : "#8e99a6"}"/>`; });
    o += "</g>" + dots + txt(240, 190 + press, "pin", { fill: "#fff", size: 14 });
    if (fr.w) o += arrow(240, 62, 240, 62 + 12 + lvl * 30, C.blue, 4) + txt(256, 80, `${U.microPress} ${f1(N)} N`, { size: 11, fill: C.blue, anchor: "start" });
    if (n) o += arrow(440, 96, 440 - n * 26, 96, C.red, 4) + txt(440 - n * 26 - 6, 100, U.microFric, { size: 11, fill: C.red, anchor: "end" });
    o += txt(240, 440, "◀ ◀ ◀  " + U.microDiscMoves, { size: 12, fill: "#566170" }) + txt(240, 506, fmt(U.microContact, { n, m: TH.length }), { size: 14, fill: n ? C.red : C.ink });
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.microAAria}">${o}</svg>`;
  }
  function microB() {
    const bd = src().bd, d = an.d, eps = Math.min(0.5, d * 0.13), set = an.set, A = 38;
    const pos = (c, r) => { const s = (r - 2) / 2, sp = A * (1 + eps * s), arc = Math.min(30, d * 9) * (1 - Math.pow((c - 4.5) / 5, 2)); let x = 240 + (c - 4.5) * sp; if (r >= 3 && c >= 5) x += A * 0.5 * set * (r === 4 ? 1 : 0.6); return [x, 170 + r * 36 + arc, sp]; };
    let o = txt(240, 26, U.microBTitle, { size: 14 }) + txt(240, 46, U.microZoom, { size: 11, fill: "#566170" }), at = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
      const [x, y, sp] = pos(c, r), slipped = r >= 3 && c >= 5 && set > 0.3;
      if (c < 9) { const [x2, y2] = pos(c + 1, r), col = sp > A * 1.03 ? "#e8943a" : sp < A * 0.97 ? C.blue : "#9aa4ae"; o += line(x, y, x2, y2, col, 4); }
      if (r < 4) { const [x3, y3] = pos(c, r + 1); o += line(x, y, x3, y3, "#c3ccd5", 2); }
      at += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${slipped ? C.red : "#566170"}"/>`;
    }
    o += at + txt(240, 400, bd.w ? `${bd.w} × 2 N = ${bd.w * E.STEP_N} N` : U.rigEmptyPan, { size: 13 });
    o += `<rect x="60" y="430" width="14" height="14" fill="#e8943a"/>` + txt(80, 442, U.microStretch, { size: 12, anchor: "start" }) + `<rect x="60" y="452" width="14" height="14" fill="${C.blue}"/>` + txt(80, 464, U.microSqueeze, { size: 12, anchor: "start" });
    if (set > 0.3) o += txt(240, 494, U.microSlip, { size: 13, fill: C.red });
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.microBAria}">${o}</svg>`;
  }
  function microC() {
    const ho = src().ho, T = an.T, W = ho.m * E.G, eps = 0.45 * T / E.RATING, s = 30 * (1 + eps), x = 130, y0 = 80;
    let o = txt(240, 26, U.microCTitle, { size: 14 }) + txt(240, 46, U.microZoom, { size: 11, fill: "#566170" }), at = "";
    for (let i = 0; i < 7; i++) { const y = y0 + i * s; if (i < 6) o += line(x, y, x, y + s, eps > 0.3 ? "#d9622b" : "#e8943a", 5); at += `<circle cx="${x}" cy="${y.toFixed(1)}" r="10" fill="#566170"/>`; }
    const yb = y0 + 6 * s; o += at + rect(x - 45, yb + 14, 90, 70, "#b98b5e", { stroke: "#7a5a32", sw: 2 }) + txt(x, yb + 55, `${ho.m} kg`, { fill: "#fff", size: 15 });
    const up = Math.min(150, T * 0.3), dn = Math.min(150, W * 0.3);
    o += arrow(250, yb + 30, 250, yb + 30 - up, C.green, 6) + txt(266, yb + 30 - up / 2, `${U.microTension} ${f1(T)} N`, { size: 12, anchor: "start", fill: C.green });
    o += arrow(250, yb + 40, 250, yb + 40 + dn, C.red, 6) + txt(266, yb + 40 + dn / 2 + 4, `${U.microWeight} ${f1(W)} N`, { size: 12, anchor: "start", fill: C.red });
    o += txt(240, 500, U.microCaption, { size: 12, fill: "#566170" });
    return `<svg viewBox="0 0 480 520" role="img" aria-label="${U.microCAria}">${o}</svg>`;
  }
  const paint = () => { if (!els.pic) return; const g = G(), mic = micro || (lessonOn() && lesPg().view !== "rig"); els.pic.innerHTML = (mic ? { A: microA, B: microB, C: microC } : { A: () => svgA(), B: () => svgB(), C: () => svgC() })[g.tab](); if (els.view) { els.view.textContent = mic ? U.viewOut : U.viewIn; els.view.hidden = lessonOn(); } };
  let lastT = 0;
  function loop(ts) { window.requestAnimationFrame(loop); if (!els.root || !els.root.offsetParent) { lastT = 0; return; } if (ts - lastT < 32) return; const dt = lastT ? Math.min(0.08, (ts - lastT) / 1000) : 0.032; lastT = ts; lesSync(); animate(dt); paint(); }

  // ---------- the left column: the step card, then the part on screen or the sign-off ----------
  const els = {};
  const btn = (id, label, onclick, on) => h("button", { id, class: on ? "on" : "", type: "button", onclick }, label);
  const tableOf = (head, rows) => h("table", { class: "tlTbl" }, h("tr", {}, ...head.map((x) => h("th", {}, x))), ...rows.map((r) => h("tr", {}, ...r.map((x) => h("td", {}, String(x))))));
  const typed = (id, label, go) => { const i = h("input", { id, type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": label }); i.addEventListener("keydown", (e) => { if (e.key === "Enter") go(i.value); }); return i; };
  function partA() {
    const f = G().fr, out = [h("h3", {}, U.aHead)];
    out.push(h("div", { class: "row" }, U.armWord, btn("tlArm_0", U.noneWord, () => setArm(0), f.w === 0), ...E.ARM_KG.map((m, i) => btn("tlArm_" + (i + 1), `${m} kg`, () => setArm(m), f.w === m))));
    out.push(h("div", { class: "row" }, btn("tlZero", U.zeroBtn, zero, false), btn("tlRecA", U.recordBtn, recA)));
    if (f.zeroed) out.push(h("p", { class: "tlMsg ok" }, U.zeroDone));
    if (f.ok) out.push(h("p", { class: "tlMsg ok" }, fmt(U.muYes, { mu: MU() })));
    else if (aLoads() >= 3) {
      const inp = typed("tlMu", U.muAsk, checkMu); inp.value = f.mu;
      out.push(h("p", {}, U.muAsk), h("div", { class: "row" }, "μ =", inp, h("button", { id: "tlMuGo", class: "primary", type: "button", onclick: () => checkMu(inp.value) }, U.checkBtn)));
      if (f.hint) out.push(h("p", { class: "tlMsg no", role: "status" }, f.hint));
    } else if (f.zeroed) out.push(h("p", { class: "tlHint" }, fmt(U.aMore, { n: 3 - aLoads() })));
    return out;
  }
  function partB() {
    const b = G().bd, out = [h("h3", {}, U.bHead)];
    out.push(h("div", { class: "row" }, U.weightsWord, ...Array.from({ length: E.MAX_W + 1 }, (_, w) => btn("tlW_" + w, String(w), () => setW(w), b.w === w))));
    out.push(h("div", { class: "row" }, btn("tlRecB", U.recordBtn, recB), b.bent && !b.w ? btn("tlReplace", U.replaceBtn, replaceBar) : null));
    if (b.bent) out.push(h("p", { class: "tlMsg no", role: "status" }, b.w ? U.bentLoaded : U.bentEmpty));
    if (b.ok) out.push(h("p", { class: "tlMsg ok" }, fmt(U.kYes, { k: KB() })));
    else if (bLoads() >= 3) {
      const inp = typed("tlK", U.kAsk, checkK); inp.value = b.k;
      out.push(h("p", {}, U.kAsk), h("div", { class: "row" }, "k =", inp, "N/mm", h("button", { id: "tlKGo", class: "primary", type: "button", onclick: () => checkK(inp.value) }, U.checkBtn)));
      if (b.hint) out.push(h("p", { class: "tlMsg no", role: "status" }, b.hint));
    } else out.push(h("p", { class: "tlHint" }, fmt(U.bMore, { n: 3 - bLoads() })));
    if (b.replaced) out.push(h("p", { class: "tlMsg ok" }, U.replacedNote));
    return out;
  }
  function partC() {
    const o = G().ho, c = cRuns(), out = [h("h3", {}, U.cHead)];
    out.push(h("div", { class: "row" }, U.crateWord, ...E.CRATES.map((m, i) => btn("tlCrate_" + i, `${m} kg`, () => setCrate(m), o.m === m))));
    out.push(h("p", { class: "tlHint" }, U.predAsk), h("div", { class: "row" }, ...E.PREDS.map((p) => btn("tlPred_" + p, U["pred_" + p], () => predict(p), o.pred === p))));
    out.push(h("div", { class: "row" }, ...E.MOTIONS.map((mo) => btn("tlRun_" + mo, U["run_" + mo], () => run(mo), false))));
    const last = o.runs[o.runs.length - 1]; if (last && last.pred) out.push(h("p", { class: "tlMsg " + (last.ok ? "ok" : "no"), role: "status" }, last.ok ? U.predHeld : fmt(U.predMissed, { p: U["pred_" + last.pred] })));
    out.push(h("p", { class: "tlHint" }, fmt(U.cProgress, { rest: c.rest ? "✔" : "○", up: c.up ? "✔" : "○", slow: c.slow ? "✔" : "○" })));
    if (o.tripped) out.push(h("p", { class: "tlMsg ok" }, U.overDone));
    return out;
  }
  // the sign-off: the question with a small picture of the rig, a hint after a miss, "Show me how" after two misses in a row
  const coachPic = (type) => { const d = h("div", { class: "tlCoachPic", id: "tlCoachPic" }); d.innerHTML = type === "friction" ? svgA({ w: 1.5, zeroed: true, F: 0.4 * 1.5 * E.G }) : type === "bend" ? svgB({ w: 3, bent: false, d: 1.5, dial: 15 }) : svgC({ m: 30, mo: "up", T: E.hookN(30, "up") }); return d; };
  function cpBody(type) {
    const g = G(), t = g.cp[type], item = qOf(type), out = [];
    if (t.redo) out.push(h("p", { class: "tlMsg", role: "status" }, fmt(U.redoNote, { n: t.need })));
    if (cpNote && cpNote.type === type) out.push(h("p", { class: "tlMsg " + (cpNote.ok ? "ok" : "no"), role: "status" }, cpNote.text));
    const q = type === "friction" ? fmt(item.form === "findMu" ? U.cpQ_findMu : U.cpQ_findF, item) : type === "bend" ? fmt(item.form === "findK" ? U.cpQ_findK : U.cpQ_findDial, item) : fmt(U.cpQ_hoist, { ...item, how: fmt(U["cpHow_" + item.form], item) });
    const inp = typed("tlCkIn", U.checkBtn, (v) => submit(type, v));
    out.push(h("h3", {}, U["cpHead_" + type]), h("p", { class: "tlHint" }, U["cpWho_" + type]), h("p", { class: "tlHint" }, fmt(U.cpRow, { s: t.streak, n: t.need })), h("p", {}, q),
      h("div", { class: "row" }, inp, item.unit, h("button", { id: "tlCkGo", class: "primary", type: "button", onclick: () => submit(type, inp.value) }, U.checkBtn)), h("p", { class: "tlHint" }, U["cpRule_" + type]));
    const trail = (() => { let n = 0; for (let i = t.att.length - 1; i >= 0 && !t.att[i].ok; i--) n++; return n; })();
    if (trail >= 2) out.push(h("button", { id: "tlShowHow", type: "button", onclick: () => { g.showHow = type; coachPage = 0; ev("tl_show_how", { type }); sigL = ""; render(); } }, U.showHow));
    return out;
  }
  function coachBody(type) {
    const g = G(), pages = U["coach_" + type], pg = Math.min(coachPage, pages.length - 1), last = pg === pages.length - 1;
    const fin = () => { g.coached[type] = true; g.showHow = ""; ev("tl_coach_done", { type }); sigL = ""; render(); changed(); };
    return [h("h3", {}, U.coachHead), h("p", { class: "tlHint" }, fmt(U.coachNote, { n: g.cp[type].need })), coachPic(type), h("p", { id: "tlCoachText", style: "font-size:14px" }, pages[pg]),
      h("div", { class: "row" }, pg > 0 ? h("button", { id: "tlCoachBack", type: "button", onclick: () => { coachPage--; sigL = ""; render(); } }, U.backWord) : null,
        last ? h("button", { id: "tlCoachGo", class: "primary", type: "button", onclick: fin }, U.coachGo) : h("button", { id: "tlCoachNext", class: "primary", type: "button", onclick: () => { coachPage++; sigL = ""; render(); } }, U.nextBtn))];
  }
  function lessonBody() {
    const g = G(), p = g.tab, L = lab.lessons[p], i = g.les[p], pg = L[i], last = i === L.length - 1;
    return [h("div", { class: "tlCard tlLes", id: "tlLesson" }, h("p", { class: "tlHint" }, `${U.lesHead} ${i + 1} / ${L.length}`), h("h3", {}, pg.title), ...pg.body.map((t) => h("p", { class: "tlWhy" }, t)),
      pg.try ? h("div", { class: "tlTry" }, h("span", { class: "tlHint" }, U.lesTry), ...pg.try.map((t, j) => h("button", { id: "tlTry_" + j, type: "button", onclick: () => lesTry(t.set) }, t.label))) : null,
      h("p", { class: "tlHow", id: "tlLesQ" }, pg.q), ...pg.opts.map((o, j) => h("button", { id: "tlLesO_" + j, type: "button", class: "tlOpt" + (j === lesPick ? (lesOk ? " good" : " bad") : ""), onclick: () => lesAnswer(j) }, o)),
      lesMsg ? h("p", { class: "tlMsg " + (lesOk ? "ok" : "no"), role: "status", id: "tlLesMsg" }, lesMsg) : null,
      h("div", { class: "row" }, h("button", { id: "tlLesNext", class: "primary", type: "button", disabled: lesOk ? null : "", onclick: lesNext }, last ? U.lesGo : U.lesNext)))];
  }
  function leftBody() {
    const g = G(), cp = curCp(), out = [], st = ctx.isDemo() && PART_OF[stepId()] !== g.tab ? { A: "a1", B: "b1", C: "c1" }[g.tab] : stepId();   // the demo jumps between rigs on a fresh state
    if (god() && !ctx.isDemo()) out.push(qaBar());
    if (lessonOn() && !(cp && !g.lock)) { out.push(...lessonBody()); return out; }
    const s = lab.steps[st]; out.push(h("div", { class: "tlCard", id: "tlStep" }, h("p", { class: "tlHow" }, s.do), s.why ? h("p", { class: "tlWhy" }, s.why) : null, s.how ? h("p", { class: "tlHint" }, s.how) : null));
    const rt = redoType(), coachT = g.lock ? "" : rt && !g.coached[rt] ? rt : g.showHow;
    if (coachT) { out.push(h("div", { class: "tlCard tlCoach", id: "tlCoach" }, ...coachBody(coachT))); return out; }
    if (cp && !g.lock) { out.push(h("div", { class: "tlCard", id: "tlCheck" }, ...cpBody(cp))); return out; }
    out.push(h("div", { class: "tlCard" }, ...{ A: partA, B: partB, C: partC }[g.tab]()));
    return out;
  }
  function qualCard() {
    const g = G();
    return h("div", { class: "tlQual", id: "tlQual" }, h("h3", {}, U.qualHead), ...E.CK_TYPES.map((t) => h("div", {}, h("span", {}, U["lead_" + t]), h("b", { class: g.cp[t].passed ? "ok" : "no" }, g.cp[t].passed ? U.signedWord : U.notYetWord))));
  }
  function rightBody() {
    const g = G(), out = [];
    if (g.tab === "A") { const F = frRead(); out.push(h("div", { class: "tlDial", id: "tlDial" }, h("small", {}, U.dialFriction), `${f2(F)} N`), h("h3", { style: "margin-top:10px" }, U.tblYours), tableOf(U.colsA, g.fr.rows.map((x) => [x.m, f2(x.N), f2(x.F)]))); }
    if (g.tab === "B") out.push(h("div", { class: "tlDial" + (g.bd.bent && !g.bd.w ? " over" : ""), id: "tlDial" }, h("small", {}, U.dialNeedle), `${f1(needle())} mm`), h("h3", { style: "margin-top:10px" }, U.tblYours), tableOf(U.colsB, g.bd.rows.map((x) => [x.w, x.F, f1(x.dial)])));
    if (g.tab === "C") { const T = hookRead(); out.push(h("div", { class: "tlDial" + (T > E.RATING ? " over" : ""), id: "tlDial" }, h("small", {}, U.dialHook), `${f1(T)} N`), h("h3", { style: "margin-top:10px" }, U.tblYours), tableOf(U.colsC, g.ho.runs.map((x) => [x.m, U["mo_" + x.mo], x.pred ? U["pred_" + x.pred] : "", f1(x.T) + (x.over ? " ⚠" : "")]))); }
    out.push(qualCard());
    out.push(h("div", { style: "border-top:1px solid #c9d3de;margin-top:10px;padding-top:8px;text-align:center" }, h("button", { id: "tlCalcBtn", type: "button", onclick: () => { calcOpen = !calcOpen; els.calc.hidden = !calcOpen; } }, U.calcBtn), " ",
      h("button", { id: "tlHand", class: "primary", type: "button", disabled: !live() || !ready() ? "" : null, onclick: handIn }, U.handBtn), h("p", { class: "tlHint" }, ready() ? U.handReady : U.handWait),
      h("button", { id: "tlHelp", type: "button", disabled: !live() || G().lock ? "" : null, onclick: helpNow }, U.helpBtn), h("p", { class: "tlHint" }, U.helpNote)));
    return out;
  }
  // teacher key only: jump to any part, or step through a sign-off's questions with the answer shown
  function jump(id) {
    const g = G(); g.jump = STEPS.includes(id) ? id : ""; if (CP_OF[id]) { g.cp[CP_OF[id]] = CK.track(); g.lock = null; }
    if (PART_OF[id]) g.tab = PART_OF[id]; const f = fresh(); if (id === "a1") g.fr = f.fr; if (id === "b1") g.bd = f.bd; if (id === "c1") g.ho = f.ho;
    cpNote = null; coachPage = 0; sigL = sigR = ""; render(); changed();
  }
  function qaBar() {
    const g = G(), sel = h("select", { id: "tlJump", "aria-label": "Jump to part" }, h("option", { value: "" }, "Follow the lab"), ...STEPS.map((id) => h("option", { value: id }, (lab.steps[id].do || id).slice(0, 46))));
    sel.value = g.jump || ""; sel.addEventListener("change", () => jump(sel.value));
    const nxt = h("button", { id: "tlNextPart", type: "button", onclick: () => { const i = STEPS.indexOf(g.jump || stepId()); jump(STEPS[Math.min(i + 1, STEPS.length - 1)]); } }, "Next part ▶"), t0 = CP_OF[stepId()];
    const stepQ = (d) => () => { g.cp[t0].n = Math.max(0, g.cp[t0].n + d); sigL = ""; render(); };
    const nq = t0 ? [h("button", { id: "tlPrevQ", type: "button", onclick: stepQ(-1) }, "◀ Question"), h("b", { id: "tlQNo" }, "#" + (g.cp[t0].n + 1)), h("button", { id: "tlNewQ", type: "button", onclick: stepQ(1) }, "Question ▶"), h("span", { id: "tlQAns" }, `Answer: ${qOf(t0).ans} ${qOf(t0).unit}`)] : [];
    return h("div", { id: "tlQa", class: "row", style: "background:#fff3c4;color:#1e2630;border-radius:8px;padding:4px 8px;margin-bottom:6px;font-size:12px;gap:6px" }, "Teacher QA:", sel, nxt, ...nq);
  }
  let sigL = "", sigR = "";
  function render() {
    if (!els.root) return; const g = G();
    if (!partOpen(g.tab)) g.tab = PART_OF[stepId()];
    els.tabs.replaceChildren(...PARTS.map((p) => h("button", { id: "tlTab_" + p, type: "button", class: g.tab === p ? "on" : "", disabled: partOpen(p) ? null : "", onclick: () => setTab(p) }, U["tab" + p])));
    lesSync(); paint();
    const t = curCp(), tk = t ? g.cp[t] : null;
    const sl = JSON.stringify([stepId(), g.tab, g.fr.w, g.fr.zeroed, g.fr.rows.length, g.fr.ok, g.fr.hint, g.bd.w, g.bd.bent, g.bd.rows.length, g.bd.ok, g.bd.hint, g.bd.replaced, g.ho, t, tk && [tk.n, tk.streak, tk.redo, tk.att.length], cpNote && cpNote.text, !!g.lock, god(), g.coached, g.showHow, g.jump, g.les, lesOk, lesMsg, lesPick]);
    if (sl !== sigL) { sigL = sl; els.left.replaceChildren(...leftBody()); }   // rebuild only when something changed: the refresh loop must not wipe a box a student is typing in
    const sr = JSON.stringify([sl, ready(), E.CK_TYPES.map((x) => g.cp[x].passed)]); if (sr !== sigR) { sigR = sr; els.right.replaceChildren(...rightBody()); }
    const lk = g.lock; els.lockBox.hidden = !lk; els.close.hidden = !!lk; const dd = $("dlgNotebook"); if (dd && !ctx.isDemo()) { if (lk) dd.setAttribute("data-gate", ""); else dd.removeAttribute("data-gate"); }
    if (!lk) els.lockBox.dataset.at = ""; else if (els.lockBox.dataset.at !== lk.at) { els.lockBox.dataset.at = lk.at; els.lockBox.replaceChildren(...CK.lockScreen(lk, { head: U.lockHead, miss: U.lockMiss, help: U.lockHelp, body: U.lockBody, word: U.unlockWord, wrong: U.pinWrong }, { pin: "tlPin", go: "tlPinGo", msg: "tlPinMsg" }, () => tryUnlock(CK.todayCode()))); }
  }
  function build() {
    els.tabs = h("div", { class: "tlTabs", id: "tlTabs" }); els.pic = h("div", { class: "tlPic", id: "tlPic" }); els.view = h("button", { id: "tlView", type: "button", onclick: () => { micro = !micro; paint(); } }, U.viewIn); els.rig = h("div", { class: "tlRig", id: "tlRig" }, els.pic, els.view); els.left = h("div", { class: "tlCol", id: "tlLeft" }); els.right = h("div", { class: "tlCol", id: "tlRight" });
    els.lockBox = h("div", { id: "tlLockBox", class: "tlLock", hidden: "" }); els.close = h("button", { class: "x", "data-close": "", style: "position:absolute;right:0;top:-8px;z-index:4" }, U.closeWord);
    els.root = h("div", { class: "tlRoot" }, els.close, els.left, h("div", { class: "tlMid" }, els.tabs, els.rig), els.right, els.lockBox);
    els.calc = calcPanel(() => els.root, () => { calcOpen = false; }); els.root.append(els.calc);
    const st = document.createElement("style"); st.textContent = CSS; els.root.append(st); return els.root;
  }
  const sheet = build(); let lastG = null; window.requestAnimationFrame(loop);
  function step() { if (G() !== lastG) { lastG = G(); cpNote = null; coachPage = 0; ensureLockMirror(); sigL = sigR = ""; render(); } }
  function refresh() {
    if (!live()) return; ensureLockMirror(); render();
    if (G().lock && !ctx.isDemo() && !god() && S.stage === "lab" && !isOpen()) ctx.openNotebook("testlab");
    const b = $("btnNotebook"); if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = U.benchBtn;
  }
  function station(t) {
    const p = RIG_OF[t.id]; if (!p) return false;
    if (!partOpen(p)) { say(U["notYet_" + p], "warn"); return true; }
    G().tab = p; ev("tl_open", { at: t.id }); ctx.openNotebook("testlab"); say(U["stepUp_" + p]); render(); return true;
  }

  // ---------- intro, cards, arrows ----------
  function hookSvg() { const d = h("div", { style: "width:220px;height:240px" }); d.innerHTML = svgB({ w: 7, bent: true, d: 3.2, dial: 32 }); return d; }
  function renderIntro(box, c) {   // the demo is required: Start opens only after one full demo on this computer
    const key = (k, t) => h("tr", {}, h("td", {}, h("kbd", {}, k)), h("td", {}, t)), name = h("input", { id: "student", type: "text", autocomplete: "name", style: "width:18em", placeholder: "First and last name" }), seen = seenDemo();
    const go = h("button", { id: "introGo", class: seen ? "primary" : "", disabled: true, onclick: () => c.onIntroDone(name.value.trim()) }, seen ? "Start →" : U.introGoLocked);
    const sync = () => { const sn = seenDemo(); go.disabled = !sn || name.value.trim().length < 3; go.textContent = sn ? "Start →" : U.introGoLocked; go.className = sn ? "primary" : ""; }; name.addEventListener("input", sync); if (c.S.student) name.value = c.S.student; sync();
    const demoBtn = h("button", { id: "introDemo", class: seen ? "" : "primary", style: seen ? "" : "font-size:18px;padding:10px 22px", onclick: c.onDemo }, seen ? U.introDemoAgain : U.introDemo);
    box.replaceChildren(h("h2", {}, lab.title), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, hookSvg(), h("div", {}, h("h3", {}, lab.hook.ask), h("p", {}, lab.hook.note), h("p", {}, lab.intro), h("p", { class: "tlMsg" }, lab.goal))),
      seen ? null : h("p", { class: "tlMsg", id: "introDemoNote", style: "font-size:16px;background:#fff3c4;padding:8px 12px;border-radius:8px" }, U.introDemoNote),
      h("h3", {}, "How this lab works"), h("ol", {}, lab.introSteps.map((t) => h("li", {}, t))), h("h3", {}, "Controls"), h("table", { class: "keys" }, ...lab.keyRows.map(([k, t]) => key(k, t))),
      h("label", { style: "display:block;margin:12px 0" }, "Your name ", name), h("div", { class: "controls foot" }, demoBtn, go));
  }
  function renderPrelab(box, c) {
    let i = 0; const cards = lab.cards, draw = () => { const cd = cards[i]; box.replaceChildren(h("h2", {}, `Card ${i + 1} of ${cards.length}: ${cd.term}`), h("p", { style: "max-width:40em;font-size:16px" }, cd.body),
      h("div", { class: "controls foot" }, h("button", { id: "cardBack", disabled: i === 0, onclick: () => { i--; draw(); } }, "Back"), i < cards.length - 1 ? h("button", { id: "cardNext", class: "primary", onclick: () => { i++; if (!c.S.demo) log.add("tl_card", { card: cards[i].id }); draw(); } }, "Got it, next") : h("button", { id: "cardDone", class: "primary", onclick: () => c.onPrelabDone() }, "Enter the lab →"))); }; draw();
  }
  function guide(id) {
    const E2 = (e, x) => (e ? ["el", e, x] : null), open = isOpen(), btnNb = $("btnNotebook"), g = G();
    if (g.lock) return null;
    if (open && lessonOn()) return null;
    switch (id) {
      case "door": return ["tile", "door", A.door];
      case "bench": return ["tile", "friction_rig", A.bench];
      case "a_zero": return !open ? E2(btnNb, A.open) : g.fr.w ? E2($("tlArm_0"), A.unload) : E2($("tlZero"), A.zero);
      case "a_rows": { if (!open) return E2(btnNb, A.open); const i = E.ARM_KG.findIndex((m) => !g.fr.rows.some((r) => r.m === m)); return !g.fr.w || g.fr.rows.some((r) => r.m === g.fr.w) ? E2($("tlArm_" + (i + 1)), A.arm) : E2($("tlRecA"), A.record); }
      case "a_mu": return !open || g.fr.ok ? null : E2($("tlMu"), A.mu);
    }
    return null;
  }

  // ---------- key, record ----------
  const tr = (th, ...tds) => h("tr", {}, h("th", {}, th), ...tds.map((t) => h("td", {}, t)));
  function key() {
    const rows = [], mu = MU(), k = KB(), q = (t, n) => { const it = E.question(t, n, seed()); return `${it.key} → ${it.ans} ${it.unit}`; };
    rows.push(tr(`Timing (this run is ${LEN} minutes; change it with ?min=NN on the address)`, h("ol", {}, [`0 to 3: intro, two cards, walk to the friction tester.`, `3 to 15: Part A, zero the tester, three weights, μ, friction sign-off.`, `15 to 27: Part B, three loads, the bar's k, load it too far and replace it, bend sign-off.`, `27 to ${LEN}: Part C, predict and lift, go over the rating, hoist sign-off, hand in.`].map((t) => h("li", {}, t))), "No huddle on this lab."));
    rows.push(tr("This student's rigs", `Pin μ = ${mu} (seeded by name). Arm weights: ${E.ARM_KG.map((m) => `${m} kg → ${f2(mu * m * E.G)} N`).join(", ")}. Before Zero the sensor adds ${E.OFFSET} N. Bar k = ${k} N/mm: needle = 10 × (2 N × weights) ÷ k; ${E.ARM_KG.length + 2} weights → ${f1(E.dialMm(k, 6))} mm. Seven weights bend the bar for good (the needle sits ${E.SET_MM} mm high unloaded) until Replace.`));
    rows.push(tr("Typed answers", `μ counts within 5 percent; k within 5 percent. Common slips get their own hint: weight over friction (flip), friction over mass, the needle's mm used as the bar's bend (k ten times too small).`));
    rows.push(tr("Part C", `Hook reads m(g + a), a = ±${E.A_LIFT} m/s² while speeding up or slowing down. 20 kg: 196 / 256 / 136 N; 30 kg: 294 / 384 / 204 N; 40 kg: 392 / 512 / 272 N (rest / speed up / slow down going up). Only 40 kg speeding up goes over the ${E.RATING} N plate. Each moving run needs a prediction (more, same, less than at rest); the record keeps each one.`));
    rows.push(tr("The three sign-offs", "Friction (μ from a load and a reading, or a reading from μ), bend (k from a load and a needle reading, or the needle from k and a load), hoist (the hook's reading for a crate going up or down, speeding up, slowing down or steady). Three right in a row passes each. A miss shows a hint and a new question. Three misses in a row, or the help button, lock the screen. After the unlock: a worked example, then 4 in a row."));
    rows.push(tr("Unlock code", `Type today's unlock code on the student's screen (the "Unlock any locked student" code on the teacher pages; today it is ${CK.todayCode()}). Only that sign-off resets. Every attempt, lock, unlock and help request is in the record.`));
    for (const t of E.CK_TYPES) rows.push(tr(`Sign-off ${t}`, [0, 1, 2].map((n) => q(t, n)).join(" | "), "First three variants for this student."));
    rows.push(tr("Simplifications", h("ul", {}, ["The friction tester's disc speed does not change μ.", "The bend rig's bar follows F = kx at its middle until it stays bent; no other loads or positions.", "The hoist's cable and sensor have no mass. g = 9.8 N/kg."].map((t) => h("li", {}, t)))));
    return rows;
  }
  function record(base) {
    const g = G(), cp = (t) => ({ passed: g.cp[t].passed, attempts: g.cp[t].att, unlocks: g.cp[t].unlocks, helps: g.cp[t].helps, redo: g.cp[t].redo });
    return { ...base, prelab: { cards: lab.cards.map((c) => c.id) }, submitted: g.handed,
      testlab: { lengthMin: LEN, mu: MU(), barK: KB(), friction: { zeroed: g.fr.zeroed, rows: g.fr.rows, attempts: g.fr.att, ok: g.fr.ok }, bend: { rows: g.bd.rows, attempts: g.bd.att, ok: g.bd.ok, sawBent: g.bd.sawBent, replaced: g.bd.replaced },
        hoist: { runs: g.ho.runs, tripped: g.ho.tripped }, checks: Object.fromEntries(E.CK_TYPES.map((t) => [t, cp(t)])), locks: g.locks, helps: g.helps, coached: g.coached, lessons: { done: g.les, attempts: g.lesAtt }, handed: g.handed, step: realStep() } };
  }

  // The demo: walk in, zero the tester, record a weight, the bend rig with the lever, too much load, the hoist with a prediction, the sign-off card.
  // Each step: the pointer moves to the control first, the caption card beside it says what happens and why, then the control is pressed.
  async function demo({ say: sayN, walk, wait, api }) {
    const T = lab.demo, g = () => G(), at = (sel) => api.point(sel, { press: false, wait }), pt = (sel) => api.point(sel, { press: true, wait }), tab = (p) => { g().tab = p; render(); };
    await sayN(1, T[0], 4500);
    await sayN(2, T[1], 2500); await walk("UUUU"); api.keys("E"); api.interact(); await wait(1600);
    await at("#tlZero"); await sayN(3, T[2], 4000); await pt("#tlZero"); zero(); await wait(1500);
    await at("#tlArm_2"); await sayN(4, T[3], 3000); await pt("#tlArm_2"); setArm(1.0); await wait(1500);
    await at("#tlRecA"); await sayN(5, T[4], 3000); await pt("#tlRecA"); recA(); await wait(1500);
    await at("#tlView"); await sayN(6, T[5], 4500); await pt("#tlView"); micro = true; paint(); await wait(4500); micro = false; paint(); await wait(600);
    tab("B"); await wait(600); await at("#tlW_1"); await sayN(7, T[6], 4000); for (const w of [1, 2, 3]) { await pt("#tlW_" + w); setW(w); await wait(900); }
    await at("#tlRecB"); await sayN(8, T[7], 4000); await pt("#tlRecB"); recB(); await wait(1200);
    await at("#tlW_7"); await sayN(9, T[8], 3500); await pt("#tlW_7"); setW(7); await wait(1800);
    await at("#tlW_0"); await sayN(10, T[9], 4000); await pt("#tlW_0"); setW(0); await wait(2000);
    tab("C"); await wait(600); await at("#tlPred_more"); await sayN(11, T[10], 4000); await pt("#tlPred_more"); predict("more"); await wait(900);
    await at("#tlRun_up"); await sayN(12, T[11], 4000); await pt("#tlRun_up"); run("up"); await wait(2200);
    await at("#tlQual"); await sayN(13, T[12], 4000); await at("#tlHelp"); await wait(1200);
    api.closeNotebook(); await sayN(14, T[13], 4000);
    try { localStorage.setItem(SEEN, "1"); } catch (e) { /* private mode: the intro asks again next time */ }
  }
  const hk = { setArm, zero, recA, checkMu, setW, recB, checkK, replaceBar, setCrate, predict, run, setTab, submit, tryUnlock, helpNow, jump, handIn,
    lessonAns: (p, i) => lab.lessons[p][i].ans, lessonPages: (p) => lab.lessons[p].length,
    coachGo() { const g = G(); for (const t of E.CK_TYPES) g.coached[t] = true; g.showHow = ""; sigL = ""; render(); }, question: qOf, state: G, stepId, mu: MU, k: KB, len: LEN };
  return { testlab: true, hooks: undefined, hk, sheet, step, refresh, draw: () => {}, station, canOpen: () => live(), showTab: () => {}, hintPicture: () => null, guide, key, print: () => [], record, questState, visible: () => true, unlocked: () => true,
    syncSources: () => {}, answered: () => [], evidence: () => [], recordComplete: () => true, renderPrelab, renderIntro, text: (k) => U[k] || "", holding: () => false, clock: { huddle1AtMin: 999, huddle2AtMin: 999 }, bottles: [], huddle: (n, hx) => hx.finish(), panel: () => ({ title: "", items: [] }),
    controls: h("div", { id: "tlControls" }), demo };
}
