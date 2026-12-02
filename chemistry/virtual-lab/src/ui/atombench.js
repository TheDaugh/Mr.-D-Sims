// Lab 7 UI: the Atom Bench (Unit 4 days 1 and 2, college prep). One question stays on screen: "What will this atom do?" The bench has the shell picture of an atom (and a second
// atom to compare), the size drawn to scale, three readings (size, lets go, pulls), two moves on the outer ring (Tug, Add an electron), a Pull test, a dot-symbol builder and a notebook.
// The step card carries Part A (guided: the moves, the octet), Part B (compare pairs: shells and protons), Checkpoint 1, Part C (build dot symbols, then compare), Checkpoint 2,
// Part D (two mystery atoms and two claims), Checkpoint 3 and Part E (a sandbox: experiment, record, write the finding). One notes huddle falls in the middle.
// It is modeled on the photoelectron lab (pes.js) and answers the same calls, so the shared app hosts it. Every word a student sees is in content/labs/07-atom-bench.json.
// Nothing here may touch a window global at import time: the shared app imports every lab kind.
import { h } from "../../../../shared/virtual-lab/dom.js";
import * as CK from "../../../../shared/virtual-lab/checkpoint.js";
import * as L from "../engine/atombench-lab.js";

export const demoTotal = 10;
export const chestQuests = [];
const STEPS = ["a1", "a2", "a3", "a4", "a5", "b1", "b2", "b3", "cp1", "c", "cp2", "d", "cp3", "e", "done"];
const CP_OF = { cp1: "trend", cp2: "dots", cp3: "unpaired" };
const LOCK_TYPE = { a1: "trend", a2: "trend", a3: "trend", a4: "trend", a5: "trend", b1: "trend", b2: "trend", b3: "trend", cp1: "trend", c: "dots", cp2: "dots", d: "unpaired", cp3: "unpaired", e: "unpaired", done: "unpaired" };
const DOT_ORDER = ["O", "Mg", "Si"], DOT_Z = { O: 8, Mg: 12, Si: 14 }, MYS = ["A", "B"], SLOTS = ["A", "B"];
const NAMED = { a1: { A: 11 }, a2: { A: 11 }, a3: { A: 17 }, a4: { A: 10 }, b1: { A: 11, B: 17 }, b2: { A: 11, B: 19 } };   // the guided steps name the atom to use
const BLUE = "#2a6fb5", AMBER = "#c07a00", AMBER_DOT = "#e0a020", GREY = "#7a8a99", RED = "#d9480f";
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] === undefined ? "" : o[k]));
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);

// ---------- state the app saves (S.flame) ----------
const D0 = () => ({ counts: [0, 0, 0, 0], tries: 0, att: [], ok: false, compared: false, next: false, hint: "" });
const M0 = () => ({ Z: 0, pick: 0, val: "", unp: "", ok: false, tries: 0, att: [], hint: "" });
export const fresh = () => ({
  huddle1: true, h1Forced: true, forced1: true, huddle2: false, h2Auto: false, forced2: false,   // huddle 1 never runs; the one huddle is the shared "huddle 2" slot, set at the middle by the clock below
  A: 0, B: 0, slot: "A", ringsA: null, moved: null, tug: 0, map: "size", picked: [], meas: {}, tried: {}, cmp: [],
  cp: Object.fromEntries(L.CK_TYPES.map((t) => [t, CK.track()])), lock: null, locks: [], helps: [], cpDots: [0, 0, 0, 0],
  dots: { O: D0(), Mg: D0(), Si: D0() }, mys: { A: M0(), B: M0(), C: M0() }, claim1: { ok: false, tries: 0, click: 0, val: "", hint: "" }, claim2: { ok: false, tries: 0, val: "", hint: "" },
  rec: [], finding: "", blanks: { b1: "", b2: "", b3: "", b4: "", b5: "", b6: "", b7: "" }, huddle: false, handed: false, hovHelp: false
});
function merge(d, g) { for (const k in d) { if (g[k] === undefined) g[k] = d[k]; else if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && typeof g[k] === "object" && g[k]) merge(d[k], g[k]); } return g; }
export const fix = (g) => merge(fresh(), g);
export const noRestart = (g) => !!(g && g.lock);   // a locked screen is not an option to start over from
export async function load(lab) { lab.prelab = { questions: [] }; }

// ---------- pictures ----------
function shellSvg(rg, o = {}) {
  const n = rg.length, rad = (i) => 28 + i * 30, cx = 125, cy = 125; let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 250" role="img" aria-label="${o.alt || "Atom picture"}" style="width:100%;height:100%"><rect width="250" height="250" fill="var(--stage,#f4f7fb)" rx="10"/>`;
  rg.forEach((c, i) => {
    const r = rad(i), outer = i === n - 1;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${outer ? AMBER : GREY}" stroke-width="${outer ? 3 : 1.6}"${outer && o.tagOuter ? ' class="abOuter"' : ""}/>`;
    for (let k = 0; k < c; k++) {
      const ang = (2 * Math.PI * k) / c - Math.PI / 2 + (i % 2) * 0.35; let rr = r, op = 1;
      if (outer && o.leave !== undefined && k === c - 1) { rr = r + o.leave * 95; op = 1 - o.leave; }
      if (outer && o.arrive !== undefined && k === c - 1) { rr = r + (1 - o.arrive) * 95; op = 0.3 + 0.7 * o.arrive; }
      s += `<circle cx="${(cx + rr * Math.cos(ang)).toFixed(1)}" cy="${(cy + rr * Math.sin(ang)).toFixed(1)}" r="5" fill="${outer ? AMBER_DOT : BLUE}" opacity="${op.toFixed(2)}"/>`;
    }
  });
  const Z = o.Z === undefined ? rg.reduce((a, b) => a + b, 0) : o.Z;
  s += `<circle cx="${cx}" cy="${cy}" r="15" fill="${RED}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${o.hideZ ? "?" : "+" + Z}</text>`;
  if (o.pull !== undefined) { const w = 2 + 7 * o.pull, x0 = cx + 118, x1 = cx + 62; s += `<circle cx="${x0 + 8}" cy="${cy}" r="5" fill="#1d5fa8"/><line x1="${x0}" y1="${cy}" x2="${x1}" y2="${cy}" stroke="#1d5fa8" stroke-width="${w.toFixed(1)}"/><polygon points="${x1 + 2},${cy - w / 2 - 5} ${x1 - 10},${cy} ${x1 + 2},${cy + w / 2 + 5}" fill="#1d5fa8"/>`; }
  if (o.nopull) s += `<circle cx="${cx + 126}" cy="${cy}" r="5" fill="#1d5fa8"/><text x="${cx + 70}" y="${cy - 10}" text-anchor="middle" font-size="11" fill="#6a7787">no pull</text>`;
  return s + "</svg>";
}
function sizeSvg(a, b) {
  const k = 0.32, c = (z, col, dash, fill) => `<circle cx="145" cy="75" r="${(L.atom(z).r * k).toFixed(1)}" fill="${fill}" stroke="${col}" stroke-width="2.4"${dash ? ' stroke-dasharray="6 4"' : ""}/>`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 290 150" role="img" aria-label="Atom sizes drawn to scale" style="width:100%;height:120px"><rect width="290" height="150" fill="var(--stage,#f4f7fb)" rx="8"/>`;
  if (b) s += c(b, AMBER, true, "rgba(224,160,32,.12)"); if (a) s += c(a, BLUE, false, "rgba(42,111,181,.18)");
  if (a) s += `<text x="8" y="16" font-size="12" font-weight="700" fill="${BLUE}">A ${L.SYM[a]}</text>`; if (b) s += `<text x="282" y="16" text-anchor="end" font-size="12" font-weight="700" fill="${AMBER}">B ${L.SYM[b]}</text>`;
  return s + "</svg>";
}
function dotSvg(sym, counts, o = {}) {   // the dot-symbol builder picture: the symbol in the middle, a pad on each side; a pad shows 0, 1 or 2 dots
  const pads = [[110, 24, 60, 40], [172, 70, 40, 60], [110, 136, 60, 40], [8, 70, 40, 60]], P = ["top", "right", "bottom", "left"], dots = (i, c) => {
    const [x, y, w, hh] = pads[i], horiz = i % 2 === 0, pts = c === 1 ? [0.5] : [0.3, 0.7];
    return pts.map((t) => `<circle cx="${horiz ? x + w * t : x + w / 2}" cy="${horiz ? y + hh / 2 : y + hh * t}" r="6" fill="#1e2630" pointer-events="none"/>`).join("");
  };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" role="img" aria-label="Dot symbol for ${sym}" style="width:${o.w || 220}px;height:${o.h || 200}px"><rect width="220" height="200" fill="var(--stage,#f4f7fb)" rx="8"/>`;
  s += `<text x="110" y="118" text-anchor="middle" font-size="44" font-weight="700" fill="#1e2630" font-family="Georgia,serif">${sym}</text>`;
  pads.forEach(([x, y, w, hh], i) => { const m = o.marks && o.marks[i]; s += `<rect ${o.edit ? `class="abPad" id="abPad_${P[i]}" data-i="${i}" tabindex="0" role="button" aria-label="${P[i]} side, ${counts[i]} dots"` : ""} x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="${m === "ok" ? "rgba(31,157,85,.18)" : m === "bad" ? "rgba(217,72,15,.18)" : "rgba(42,111,181,.08)"}" stroke="${m === "ok" ? "#1f9d55" : m === "bad" ? RED : "#9fb3c8"}" stroke-dasharray="${o.edit ? "4 3" : "0"}" ${o.edit ? 'style="cursor:pointer"' : ""}/>${dots(i, counts[i])}`; });
  return s + "</svg>";
}
const CSS = `.abRoot{display:grid;grid-template-columns:262px 1fr 300px;grid-template-rows:300px 1fr;gap:8px 12px;height:620px;position:relative;font-size:13px}.abRoot h3{margin:0 0 4px;font-size:13px}
.abLeft{grid-row:1 / 3;overflow:auto;padding-right:2px}.abMid{display:flex;gap:8px;min-width:0}.abPic{width:228px;display:flex;flex-direction:column;align-items:center}.abPic .pic{width:206px;height:206px}.abPic.empty .pic{display:flex;align-items:center;justify-content:center;border:1px dashed #9fb3c8;border-radius:10px;color:#6a7787;text-align:center;padding:14px}
.abName{font:700 15px Georgia,serif;margin:0 0 2px;text-align:center;min-height:20px}.abMeter{display:flex;gap:3px;margin:4px 0}.abMeter i{width:14px;height:14px;border:1px solid #9fb3c8;border-radius:3px;background:#fff}.abMeter i.on{background:${AMBER_DOT};border-color:${AMBER}}.abMeter i.off{opacity:.25}
.abMsg{margin:3px 0;font-size:12px;font-weight:600;text-align:center;min-height:30px}.abMsg.ok{color:#1f9d55}.abMsg.no{color:#b36b00}
.abTab{display:grid;grid-template-columns:18px repeat(8,1fr);gap:2px;align-items:center}.abTab .gl,.abTab .pl{font-size:10px;color:#6a7787;text-align:center}.abTab button{padding:0;min-height:32px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;background:#fff;border:1px solid #c9d3de;border-radius:5px;color:#1e2630}
.abTab button b{font-size:13px}.abTab button small{font-size:8.5px;opacity:.7}.abTab button.on{outline:3px solid ${BLUE};z-index:1}.abTab button.onB{outline:3px dashed ${AMBER};z-index:1}.abTab button:disabled{opacity:.45}
.abRow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}.abRow button[aria-pressed=true]{background:#f6d88f;border-color:${AMBER};font-weight:700}.abRoot input[type=range]{width:100%}.abTool{margin:8px 0;padding:6px 8px;border:1px solid #c9d3de;border-radius:8px;background:#f7fafd;color:#1e2630}.abTool h3{color:#1e2630}
.abBars{display:grid;grid-template-columns:62px 1fr;gap:3px 6px;align-items:center;margin:4px 0;font-size:12px}.abBars .bar{height:11px;background:#e3e9f0;border-radius:3px;overflow:hidden}.abBars .bar i{display:block;height:100%;background:#4f9bd9}.abBars.B .bar i{background:${AMBER_DOT}}.abBars em{font-style:normal;color:#6a7787;font-size:11px}
.abRight{overflow:auto;min-width:0}.abGuide summary{cursor:pointer;font-weight:700;font-size:12px;color:#1d5fa8}.abGuide p{font-size:10.5px;line-height:1.28;margin:3px 0}.abGuide b{color:#1d5fa8}.abStep{grid-column:2 / 4;border:1px solid var(--line);border-radius:10px;padding:8px 12px;overflow:auto;position:relative}.abStep h3{font-size:14px}.abQ{font-size:12px;opacity:.85;margin:0 0 4px}.abNote{font-size:12px;opacity:.9}
.abPM{margin:5px 0;font-weight:600}.abPM.ok{color:#58d68d}.abPM.no{color:#ffb454}.abOpt{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0}.abCard{border:2px solid #c9d3de;border-radius:10px;padding:2px;background:#f7fafd;cursor:pointer;width:130px;color:#1e2630;text-align:center}.abCard[aria-pressed=true]{border-color:${BLUE};box-shadow:0 0 0 2px ${BLUE}}.abCard svg{width:120px;height:120px}
.abLock{position:absolute;inset:0;background:#0f1620;color:#fff;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;border-radius:10px}.abLock[hidden]{display:none}.abLock h2{font-size:26px;margin:0}.abLock .pin{font-size:20px;width:7em;text-align:center}.abLock .pesMsg{color:#ffb4a8}
.abRoot .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.abRoot textarea{width:100%;height:70px;font:14px system-ui,sans-serif;background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:6px}.abNb{border-collapse:collapse;font-size:11.5px}.abNb th,.abNb td{border:1px solid #c9d3de;padding:2px 6px;text-align:center}
.abRoot input[type=text],.abRoot input[type=number]{background:#fff;color:#1e2630;border:1px solid #8fa0b3;border-radius:6px;padding:4px 6px;font:600 15px system-ui,sans-serif}.abBl{display:block;margin:6px 0}.abBl input{width:8em;margin:0 6px}.abTick{display:inline-block;margin-right:12px}.abTick.on{color:#58d68d;font-weight:700}`;

export function create(ctx) {
  const { lab, S, log, say, onChange } = ctx, U = lab.ui, A = lab.arrows, G = () => S.flame, $ = (id) => document.getElementById(id);
  const LEN = L.lengthOf(lab, location.search), MID = L.huddleAt(LEN), god = () => ctx.isKey(), gate = () => god() || ctx.isDemo();
  const live = () => ["lab", "postlab", "done"].includes(S.stage) || ctx.isDemo();
  const ev = (t, d) => { if (!ctx.isDemo()) log.add(t, d); }, changed = () => { if (!ctx.isDemo()) onChange(); };
  const isOpen = () => { const d = $("dlgNotebook"); return !!(d && d.open); };
  const seed = () => String(ctx.studentKey() || "anon") + "|" + (lab.id || "");
  const qOf = (type) => L.question(type, G().cp[type].n, seed());
  const atomOf = (z) => (z ? L.atom(z) : null), nowRings = () => G().ringsA || atomOf(G().A).rings;
  const redoType = () => L.CK_TYPES.find((t) => G().cp[t].redo) || null, blocked = () => !!G().lock || !!redoType();
  const key2 = (a, b) => Math.min(a, b) + "-" + Math.max(a, b), cmpHas = (k) => G().cmp.some((c) => c.key === k);
  const triedOf = (z) => G().tried[z] || (G().tried[z] = {}), measOf = (z) => G().meas[z] || (G().meas[z] = { lets: false, pulls: false });
  const mysPending = () => MYS.find((k) => !G().mys[k].ok), mysNow = () => (stepId() === "d" ? mysPending() : null);
  const claimNow = () => (stepId() === "d" && !mysPending() ? (G().claim1.ok ? (G().claim2.ok ? null : 2) : 1) : null);

  // ---------- which step ----------
  const dotsDone = () => DOT_ORDER.every((k) => G().dots[k].ok && G().dots[k].compared && G().dots[k].next);
  const freeN = () => Object.entries(G().tried).filter(([z, t]) => ![11, 17, 10].includes(+z) && (t.tugOk || t.tugNo || t.addOk || t.addFull)).length;
  const dDone = () => MYS.every((k) => G().mys[k].ok) && G().claim1.ok && G().claim2.ok;
  const goals = () => L.sandboxGoals(G().rec), findingOk = () => L.findingCheck(G().finding, G().rec).ok, eDone = () => Object.values(goals()).every(Boolean) && findingOk();
  function stepId() {
    const g = G(), t = (z) => g.tried[z] || {};
    if (!g.picked.includes(11)) return "a1"; if (!t(11).tugOk) return "a2"; if (!t(17).addOk) return "a3"; if (!(t(10).addFull)) return "a4"; if (freeN() < 1) return "a5";
    if (!cmpHas("11-17")) return "b1"; if (!cmpHas("11-19")) return "b2"; if (g.cmp.length < 3) return "b3"; if (!g.cp.trend.passed) return "cp1";
    if (!dotsDone()) return "c"; if (!g.cp.dots.passed) return "cp2"; if (!dDone()) return "d"; if (!g.cp.unpaired.passed) return "cp3"; if (!eDone()) return "e"; return "done";
  }
  const stepIdx = () => STEPS.indexOf(stepId()), shown = (tool) => gate() || stepIdx() >= { tug: 1, add: 2, pull: 5, slotB: 5, map: 7, rec: 13 }[tool];
  function questState() {
    const g = G(), t = (z) => g.tried[z] || {}, gl = goals();
    return { a_pick: g.picked.includes(11), a_tug: !!t(11).tugOk, a_add: !!t(17).addOk, a_ne: !!t(10).addFull, a_free: freeN() >= 1, _a_free: Math.min(1, freeN()), b_cmp1: cmpHas("11-17"), b_cmp2: cmpHas("11-19"), b_free: g.cmp.length >= 3, _b_free: Math.min(3, g.cmp.length),
      cp1: g.cp.trend.passed, c_dots: dotsDone(), _c_dots: DOT_ORDER.filter((k) => g.dots[k].ok && g.dots[k].compared && g.dots[k].next).length, cp2: g.cp.dots.passed, d_all: dDone(), _d_all: MYS.filter((k) => g.mys[k].ok).length + (g.claim1.ok ? 1 : 0) + (g.claim2.ok ? 1 : 0),
      cp3: g.cp.unpaired.passed, e_goals: Object.values(gl).every(Boolean), _e_goals: Object.values(gl).filter(Boolean).length, e_finding: findingOk(), handed: g.handed, t_help: g.hovHelp };
  }

  // ---------- actions ----------
  let anim = null, pullShown = null, msg = { text: "", ok: true }, dirty = true;
  const say2 = (text, ok = true) => { msg = { text, ok }; dirty = true; };
  function allowPick(z, slot) { const n = NAMED[stepId()]; return gate() || !n || n[slot] === z || (n[slot] === undefined && true); }
  function setBench(z, slot) { const g = G(); if (slot === "A") { g.A = z; g.ringsA = null; g.moved = null; pullShown = null; anim = null; } else g.B = z; if (slot === "A" && !g.picked.includes(z)) g.picked.push(z); }
  function pick(z, slot) {
    const g = G(); slot = slot || g.slot; if (!live() || blocked() || !L.ZS.includes(z)) return false;
    if (mysNow()) { g.mys[mysNow()].pick = z; ev("ab_mys_pick", { cell: mysNow(), Z: z }); render(); changed(); return true; }
    if (!allowPick(z, slot)) { say(U.useNamed, "warn"); return false; }
    if (slot === "B" && !shown("slotB")) return false;
    setBench(z, slot); ev("ab_pick", { Z: z, slot, step: stepId() }); say2(""); render(); changed(); return true;
  }
  function setSlot(s) { if (!shown("slotB") && s === "B") return; G().slot = s; render(); }
  function checkCmp() {
    const g = G(); if (!g.A || !g.B || g.A === g.B) return; const a = atomOf(g.A), b = atomOf(g.B), k = key2(g.A, g.B);
    if (!(measOf(g.A).pulls && measOf(g.B).pulls) || g.cmp.some((c) => c.key === k)) return;
    g.cmp.push({ key: k, kind: L.pairKind(a, b) }); ev("ab_compare", { A: g.A, B: g.B, kind: L.pairKind(a, b) });
  }
  function tugGo() {
    const g = G(); if (!live() || blocked() || !g.A || g.moved || !shown("tug")) return; const a = atomOf(g.A), lv = g.tug / 1000, ok = L.tugLeaves(a, lv), t = triedOf(g.A);
    ev("ab_tug", { Z: g.A, level: +lv.toFixed(3), ok });
    if (!ok) { t.tugNo = (t.tugNo || 0) + 1; say2(U.tugNo, false); render(); changed(); return; }
    t.tugOk = true; measOf(g.A).lets = true; g.ringsA = L.tug(a); g.moved = "tug"; anim = { kind: "tug", t: 0, before: a.rings }; const st = L.ringState(g.ringsA);
    say2(fmt(U.tugYes, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : U.notFullWord }), st.full); render(); changed();
  }
  function addGo() {
    const g = G(); if (!live() || blocked() || !g.A || g.moved || !shown("add")) return; const a = atomOf(g.A), r = L.addOne(a), t = triedOf(g.A); ev("ab_add", { Z: g.A, ok: !!r });
    if (!r) { t.addFull = true; say2(U.addFull, false); render(); changed(); return; }
    t.addOk = true; g.ringsA = r; g.moved = "add"; anim = { kind: "add", t: 0 }; const st = L.ringState(r); say2(fmt(U.addYes, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : U.notFullWord }), st.full); render(); changed();
  }
  function putBack() { const g = G(); if (!g.moved) return; g.ringsA = null; g.moved = null; anim = null; say2(""); render(); }
  function pullGo() {
    const g = G(); if (!live() || blocked() || !g.A || !shown("pull")) return; const a = atomOf(g.A), p = L.pullBar(a); measOf(g.A).pulls = true; if (g.B) measOf(g.B).pulls = true; anim = { kind: "pull", t: 0 }; pullShown = { Z: g.A, p };
    ev("ab_pull", { Z: g.A, pull: p }); say2(p == null ? U.pullNone : U.pullYes, p != null); checkCmp(); render(); changed();
  }
  function recordRow() {
    const g = G(); if (!live() || blocked() || !g.A || !shown("rec")) return false; const m = measOf(g.A); if (!(m.lets && m.pulls) || g.rec.some((r) => r.Z === g.A) || g.rec.length >= 12) return false;
    g.rec.push(L.rowOf(atomOf(g.A))); ev("ab_record", { Z: g.A }); render(); changed(); return true;
  }
  // ----- Part C: dot symbols -----
  const sideClick = (arr, i) => { arr[i] = (arr[i] + 1) % 3; };
  function dotPad(k, i) { const d = G().dots[k]; if (blocked()) return; sideClick(d.counts, i); d.ok = false; d.compared = false; d.hint = ""; render(); changed(); }
  function checkDots(k) {
    const g = G(), d = g.dots[k], v = atomOf(DOT_Z[k]).valence, ok = L.gradeDots(v, d.counts), code = ok ? null : L.diagnoseDots(v, d.counts);
    d.tries++; d.ok = ok; d.hint = ok ? "" : U["dotsHint_" + code]; d.att.push({ counts: d.counts.slice(), ok, code }); ev("ab_dots", { el: k, counts: d.counts.slice(), ok, code }); render(); changed();
  }
  function compareDots(k) { const d = G().dots[k]; if (!d.ok) return; d.compared = true; ev("ab_dots_compare", { el: k }); render(); changed(); }
  // ----- checkpoints: three right in a row, a hint after a miss that never gives the answer, three misses lock (shared/virtual-lab/checkpoint.js) -----
  let cpNote = null, trendPick = { z: 0, reason: "" };
  function submit(type, attempt) {
    const g = G(); if (!live() || g.lock || curType() !== type) return; const t = g.cp[type], item = qOf(type), ok = L.gradeAnswer(item, attempt), code = ok ? null : L.diagnose(item, attempt);
    t.att.push({ n: t.n, p: type === "trend" ? { prop: item.prop, A: item.A, B: item.B } : { Z: item.Z }, ok, hint: code, at: new Date().toISOString() }); ev("ab_attempt", { type, n: t.n, answer: attempt, ok, code, redo: t.redo });
    const r = CK.grade(t, ok); trendPick = { z: 0, reason: "" }; if (type === "dots") g.cpDots = [0, 0, 0, 0];
    if (r === "right") cpNote = { type, ok: true, text: `${U.cpRight} ${fmt(U.cpRow, { s: t.streak, n: t.need })}` };
    else if (r === "pass") { cpNote = { type, ok: true, text: U.cpPass }; ev("ab_pass", { type }); }
    else { cpNote = { type, ok: false, text: `${U.cpMiss} ${U["cpHint_" + code]} ${U.cpNew}` }; if (r === "lock") { lockNow(type, "misses"); return; } }
    render(); changed();
  }
  const curType = () => redoType() || CP_OF[stepId()] || null;
  function lockNow(type, reason) {
    const g = G(); if (g.lock) return; if (god() && !ctx.isDemo()) { say("Teacher key: a student's screen would lock here.", "warn"); return; }
    g.lock = CK.lockInfo(type, reason, stepId()); g.cp[type].atCp = CP_OF[stepId()] === type; if (reason === "help") g.cp[type].helps++;
    g.locks.push({ type, reason, step: stepId(), at: g.lock.at, unlockedAt: null }); ev("ab_lock", { type, reason }); if (!ctx.isDemo()) CK.mirrorSet(lab.id, g.lock, S.student); render(); changed();
  }
  function helpNow() { if (!live() || G().lock) return; const g = G(); g.helps.push({ step: stepId(), at: new Date().toISOString() }); ev("ab_help", { step: stepId() }); lockNow(LOCK_TYPE[stepId()], "help"); }
  function tryUnlock(code) { const ok = CK.codeOk(code); ev("ab_unlock_try", { ok }); if (ok) realUnlock(); return ok; }
  function realUnlock() {
    const g = G(), L0 = g.lock; if (!L0) return; CK.unlockTrack(g.cp[L0.type]); const last = [...g.locks].reverse().find((x) => !x.unlockedAt); if (last) last.unlockedAt = new Date().toISOString();
    g.lock = null; cpNote = null; ev("ab_unlock", { type: L0.type }); if (!ctx.isDemo()) CK.mirrorClear(lab.id); render(); changed();
  }
  function ensureLockMirror() { if (ctx.isDemo() || G().lock || S.stage !== "lab") return; const m = CK.mirrorGet(lab.id); if (m) { G().lock = { type: m.type, reason: m.reason, step: stepId(), at: m.at }; G().locks.push({ type: m.type, reason: m.reason, step: stepId(), at: m.at, unlockedAt: null, restored: true }); } }
  // ----- Part D: mystery atoms and claims -----
  function ensureMys() { const g = G(), r = seed(); for (const k of MYS) if (!g.mys[k].Z) g.mys[k].Z = L.mysteryZ(r, k); }
  function checkMys(k) {
    const g = G(), m = g.mys[k], a = atomOf(m.Z), okZ = m.pick === m.Z, okV = Number(m.val) === a.valence && String(m.val).trim() !== "", okU = Number(m.unp) === L.unpaired(a.valence) && String(m.unp).trim() !== ""; m.tries++; m.ok = okZ && okV && okU; let code = null;
    if (!m.pick) code = "noPick"; else if (!okZ) code = "Z"; else if (!okV) code = "valence"; else if (!okU) code = "unpaired";
    m.hint = m.ok ? "" : U["mysHint_" + code]; m.att.push({ pick: m.pick, val: m.val, unp: m.unp, ok: m.ok, code }); ev("ab_mystery", { cell: k, pick: m.pick, val: m.val, unp: m.unp, ok: m.ok, code, Z: m.Z }); render(); changed();
  }
  function checkClaim(n) {
    const g = G(), c = n === 1 ? g.claim1 : g.claim2; c.tries++; let code = null;
    if (n === 1) { if (c.click !== 11) code = "click"; else if (Number(c.val) !== 6 || !String(c.val).trim()) code = "val"; } else if (Number(c.val) !== 0 || !String(c.val).trim()) code = "val";
    c.ok = !code; c.hint = c.ok ? "" : U[`claim${n}Hint_${code}`]; ev("ab_claim", { n, ok: c.ok, code, click: c.click, val: c.val }); render(); changed();
  }
  const handIn = () => { const g = G(); if (!live() || !ready()) return; g.handed = true; ev("ab_handin", {}); changed(); ctx.closeNotebook(); ctx.finish(); };
  const ready = () => god() || (stepId() === "done" && !G().lock);

  // ---------- drawing ----------
  const els = {}; let styleOn = false, sig = "", lastG = null;
  function drawPics() {
    const g = G(), a = atomOf(g.A), b = atomOf(g.B), my = mysNow(), hide = !!my;
    if (!els.picA) return; dirty = false;
    const picFor = (slot, at, rg, o) => at ? shellSvg(rg, { Z: at.Z, hideZ: slot === "A" && hide, alt: `${hide ? "Mystery atom" : at.name} atom picture`, tagOuter: true, ...o }) : "";
    let oa = {}; let rgA = a ? nowRings() : [];
    if (a && anim && anim.kind === "tug" && anim.t < 1) { rgA = anim.before; oa = { leave: anim.t }; } else if (a && anim && anim.kind === "add" && anim.t < 1) oa = { arrive: anim.t };
    if (a && pullShown && pullShown.Z === g.A && !g.moved) oa = { ...oa, ...(pullShown.p == null ? { nopull: true } : { pull: pullShown.p * (anim && anim.kind === "pull" ? Math.min(1, anim.t * 2) : 1) }) };
    els.picA.querySelector(".pic").innerHTML = a ? picFor("A", a, rgA, { ...oa, Z: a.Z }) : `<p>${U.pickFirst}</p>`; els.picA.classList.toggle("empty", !a);
    els.nameA.textContent = a ? (hide ? U.mysteryName : `A: ${cap1(a.name)}${g.moved ? " (" + (g.moved === "tug" ? U.afterTug : U.afterAdd) + ")" : ""}`) : "";
    els.picB.querySelector(".pic").innerHTML = b ? picFor("B", b, b.rings, { Z: b.Z }) : `<p>${U.pickB}</p>`; els.picB.classList.toggle("empty", !b); els.nameB.textContent = b ? `B: ${cap1(b.name)}` : "";
    const st = a ? L.ringState(rgA) : null; els.meter.replaceChildren(...(st ? Array.from({ length: st.cap }, (_, i) => h("i", { class: i < st.have ? "on" : "" })) : []));
    els.meterTxt.textContent = st ? fmt(U.meter, { have: st.have, cap: st.cap, full: st.full ? U.fullWord : "" }) : "";
    els.msg.textContent = msg.text; els.msg.className = "abMsg " + (msg.text ? (msg.ok ? "ok" : "no") : "");
    els.size.innerHTML = sizeSvg(hide ? 0 : g.A, g.B);
    const bar = (slot, at) => { const m = measOf(at.Z), row = (id, lab2, v, on, none) => [h("span", {}, lab2), on ? (none ? h("em", {}, U.noneWord) : h("div", { class: "bar" }, h("i", { id: `abBar_${slot}_${id}`, style: `width:${Math.round(v * 100)}%` }))) : h("em", {}, U.notYet)];
      return h("div", { class: "abBars " + slot }, h("b", {}, ""), h("b", {}, `${slot}: ${hide && slot === "A" ? U.mysteryName : at.sym}`), ...row("size", U.sizeWord, L.sizeBar(at), true), ...row("lets", U.letsWord, L.easeBar(at), m.lets), ...row("pulls", U.pullsWord, L.pullBar(at) || 0, m.pulls, L.pullBar(at) == null)); };
    els.bars.replaceChildren(...[a && bar("A", a), b && bar("B", b)].filter(Boolean));
  }
  function render() {
    if (!els.root) return; const g = G(), my = mysNow();
    for (const z of L.ZS) { const c = $("abCell_" + z); if (!c) continue; const at = L.atom(z), m = g.meas[z] || {}; let bg = "", fg = "";
      const v = g.map === "size" ? L.sizeBar(at) : g.map === "lets" ? (m.lets ? L.easeBar(at) : null) : (m.pulls ? (L.pullBar(at) == null ? 0 : L.pullBar(at)) : null), seen = g.map === "size" ? (shown("map") ? true : false) : v != null;
      if (seen && v != null) { const t = Math.max(0, Math.min(1, v)), a0 = [255, 243, 196], b0 = [217, 72, 15]; bg = `rgb(${a0.map((x, i) => Math.round(x + (b0[i] - x) * t)).join(",")})`; fg = t > 0.6 ? "#fff" : ""; }
      c.style.background = bg; c.style.color = fg; c.classList.toggle("on", !my && g.A === z); c.classList.toggle("onB", !my && g.B === z); c.setAttribute("aria-label", at.name);
      c.disabled = !live() || blocked() || (!my && !allowPick(z, g.slot)); }
    for (const s of SLOTS) { const b = $("abSlot_" + s); if (b) { b.setAttribute("aria-pressed", String(g.slot === s)); } }
    els.slotRow.hidden = !shown("slotB") || !!my; els.mapRow.hidden = !shown("map"); els.tugTool.hidden = !shown("tug"); els.addBtn.hidden = !shown("add"); els.pullBtn.hidden = !shown("pull"); els.recBtn.hidden = !shown("rec");
    for (const m of ["size", "lets", "pulls"]) { const b = $("abMap_" + m); if (b) b.setAttribute("aria-pressed", String(g.map === m)); }
    const has = !!g.A, off = !live() || blocked(); els.tug.value = g.tug; els.tugRead.textContent = fmt(U.tugRead, { lvl: Math.round(g.tug / 10) });
    els.tugBtn.disabled = off || !has || !!g.moved; els.addBtn.disabled = off || !has || !!g.moved; els.pullBtn.disabled = off || !has; els.backBtn.hidden = !g.moved; els.recBtn.disabled = off || !has || !(g.A && measOf(g.A).lets && measOf(g.A).pulls) || g.rec.some((r) => r.Z === g.A);
    els.tug.disabled = off; els.help.disabled = !live() || !!g.lock; els.close.hidden = !!g.lock; drawPics();
    const s2 = [stepId(), !!g.lock, redoType(), g.cp.trend.n, g.cp.dots.n, g.cp.unpaired.n, g.cp.trend.streak, g.cp.dots.streak, g.cp.unpaired.streak, cpNote && cpNote.text, JSON.stringify(g.dots), JSON.stringify(g.mys), JSON.stringify([g.claim1, g.claim2]), g.cpDots.join(""), g.rec.length, g.A, g.B, g.moved, Object.keys(g.tried).length, g.cmp.length, g.picked.length, g.huddle].join("|");
    if (s2 !== sig) renderStep(s2); renderLock();
  }
  function renderLock() {
    const g = G(), Lk = g.lock, d = $("dlgNotebook"); if (!els.lock) return; els.lock.hidden = !Lk; if (d && !ctx.isDemo()) { if (Lk) d.setAttribute("data-gate", ""); else d.removeAttribute("data-gate"); }
    if (!Lk) { els.lock.dataset.at = ""; return; } if (els.lock.dataset.at === Lk.at) return; els.lock.dataset.at = Lk.at;
    els.lock.replaceChildren(...CK.lockScreen(Lk, { head: U.lockHead, miss: U.lockMiss, help: U.lockHelp, body: U.lockBody, word: U.unlockWord, wrong: U.pinWrong }, { pin: "abPin", go: "abPinGo", msg: "abPinMsg" }, () => tryUnlock(CK.todayCode())));
  }
  // ---------- step card ----------
  function renderStep(s2) {
    const g = G(), st = stepId(), rt = redoType(); sig = s2 === undefined ? sig : s2; if (!els.stepCard) return; const kids = [h("p", { class: "abQ" }, h("b", {}, U.theQuestion + " "), U.theQuestionNote)];
    if (rt && !g.lock) kids.push(h("h3", {}, fmt(U.redoNote, { n: g.cp[rt].need })), ...cpBody(rt));
    else if (CP_OF[st]) kids.push(h("h3", {}, lab.steps[st]), ...cpBody(CP_OF[st]));
    else if (st === "c") kids.push(...dotsBody());
    else if (st === "d") kids.push(...dBody());
    else if (st === "e") kids.push(...eBody());
    else if (st === "done") kids.push(h("h3", {}, lab.steps.done), h("p", {}, U.handNote), h("div", { class: "row" }, h("button", { id: "abHand", class: "primary", onclick: handIn }, U.handBtn)));
    else kids.push(h("h3", {}, lab.steps[st]), ...partABody(st));
    if (st !== "done") kids.push(h("div", { class: "row", style: "margin-top:8px" }, els.help, h("span", { class: "abNote" }, U.helpNote)));
    els.stepCard.replaceChildren(...kids);
  }
  function partABody(st) {
    const g = G(), ex = []; const t = (z) => g.tried[z] || {};
    if (st === "a5") ex.push(h("p", { class: "abNote" }, fmt(U.a5Count, { n: Math.min(1, freeN()) })));
    if (st === "b3") ex.push(h("p", { class: "abNote" }, fmt(U.b3Count, { n: Math.min(3, g.cmp.length) })));
    if (st === "a2" && t(11).tugNo) ex.push(h("p", { class: "abNote" }, U.a2Again));
    if (st === "b1" || st === "b2") ex.push(h("p", { class: "abNote" }, U.cmpNote));
    return ex;
  }
  function cpBody(type) {
    const g = G(), t = g.cp[type], item = qOf(type), a = item.Z ? atomOf(item.Z) : null, out = [];
    if (cpNote && cpNote.type === type) out.push(h("p", { class: "abPM " + (cpNote.ok ? "ok" : "no"), role: "status" }, cpNote.text));
    out.push(h("p", { class: "abNote" }, fmt(U.cpRow, { s: t.streak, n: t.need })));
    if (type === "trend") {
      const A1 = atomOf(item.A), B1 = atomOf(item.B), card = (at) => h("button", { type: "button", class: "abCard", id: "abCk_" + at.sym, "aria-pressed": String(trendPick.z === at.Z), onclick: () => { trendPick.z = at.Z; markPick(); } }, h("div", { html: "" }), at.name);
      const cards = [A1, B1].map((at) => { const b = card(at); b.firstChild.innerHTML = shellSvg(at.rings, { Z: at.Z, alt: at.name }); return b; });
      const reasons = ["shells", "protons", "electrons"].map((r) => h("label", { class: "abTick" }, h("input", { type: "radio", name: "abReason", id: "abReason_" + r, value: r, onchange: () => { trendPick.reason = r; } }), " " + U["reason_" + r]));
      const markPick = () => cards.forEach((c, i) => c.setAttribute("aria-pressed", String(trendPick.z === [A1, B1][i].Z)));
      out.push(h("p", {}, U["q_" + item.prop]), h("div", { class: "abOpt" }, ...cards), h("p", { class: "abNote" }, U.reasonAsk), h("div", { class: "abOpt" }, ...reasons), h("button", { id: "abCheck", class: "primary", onclick: () => submit("trend", { ...trendPick }) }, U.cpCheck));
    } else if (type === "dots") {
      const bx = h("div", { id: "abCkDots" }); const redraw = () => { bx.innerHTML = dotSvg(a.sym, g.cpDots, { edit: true }); bx.querySelectorAll(".abPad").forEach((p) => { const f = () => { sideClick(g.cpDots, +p.dataset.i); redraw(); changed(); }; p.addEventListener("click", f); p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); }); };
      redraw(); out.push(h("p", {}, fmt(U.cpDotsQ, { name: cap1(a.name), rings: a.rings.join(", ") })), h("div", { class: "row", style: "align-items:flex-start" }, bx, h("div", {}, h("p", { class: "abNote" }, U.padNote), h("button", { id: "abClear", onclick: () => { g.cpDots = [0, 0, 0, 0]; redraw(); } }, U.clearBtn), " ", h("button", { id: "abCheck", class: "primary", onclick: () => submit("dots", g.cpDots.slice()) }, U.cpCheck))));
    } else {
      const inp = h("input", { id: "abAnswer", type: "text", inputmode: "numeric", autocomplete: "off", style: "width:4em", "aria-label": U.cpCheck }); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") submit("unpaired", inp.value); });
      out.push(h("p", {}, fmt(U.cpUnpQ, { name: cap1(a.name), sym: a.sym, rings: a.rings.join(", ") })), h("div", { class: "row" }, inp, h("button", { id: "abCheck", class: "primary", onclick: () => submit("unpaired", inp.value) }, U.cpCheck)));
    }
    return out;
  }
  // Part C: build the dot symbol for each atom, check it, then compare it with the real atom
  function dotsBody() {
    const g = G(), k = DOT_ORDER.find((x) => !(g.dots[x].ok && g.dots[x].compared && g.dots[x].next)), d = g.dots[k], at = atomOf(DOT_Z[k]), out = [];
    if (g.A !== at.Z || g.B) { setBench(at.Z, "A"); g.B = 0; dirty = true; }
    out.push(h("h3", {}, fmt(lab.steps.c, { name: at.name, sym: at.sym })), h("p", { class: "abNote" }, U.cNote));
    if (d.hint) out.push(h("p", { class: "abPM no", role: "status" }, d.hint)); if (d.ok && !d.compared) out.push(h("p", { class: "abPM ok" }, fmt(U.dotsRight, { sym: at.sym, n: L.unpaired(at.valence) })));
    const bx = h("div", { id: "abDots" }); bx.innerHTML = dotSvg(at.sym, d.counts, { edit: true });
    bx.querySelectorAll(".abPad").forEach((p) => { const f = () => dotPad(k, +p.dataset.i); p.addEventListener("click", f); p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    const cmpBox = h("div", { id: "abReal" }); if (d.compared) { const real = L.dotsCanonical(at.valence); cmpBox.innerHTML = dotSvg(at.sym, real, { marks: real.map((x, i) => (x === d.counts[i] ? "ok" : "bad")), w: 160, h: 145 }); }
    out.push(h("div", { class: "row", style: "align-items:flex-start" }, bx, h("div", {}, h("div", { class: "row" }, h("button", { id: "abDotsCheck", class: "primary", onclick: () => checkDots(k) }, U.dotsCheck), h("button", { id: "abDotsCompare", disabled: d.ok ? null : "", onclick: () => compareDots(k) }, U.dotsCompare), h("button", { id: "abDotsClear", onclick: () => { d.counts = [0, 0, 0, 0]; d.ok = false; d.compared = false; d.hint = ""; render(); } }, U.clearBtn), d.compared ? h("button", { id: "abDotsNext", class: "primary", onclick: () => { d.next = true; ev("ab_dots_next", { el: k }); render(); changed(); } }, k === "Si" ? U.dotsDone : U.dotsNext) : null), h("p", { class: "abNote" }, U.padNote)), cmpBox));
    return out;
  }
  // Part D: two mystery atoms, then two claims
  function dBody() {
    ensureMys(); const g = G(), k = mysPending(), out = [];
    if (k) {
      const m = g.mys[k], at = atomOf(m.Z); if (g.A !== at.Z || g.B) { setBench(at.Z, "A"); g.B = 0; g.slot = "A"; dirty = true; }
      out.push(h("h3", {}, fmt(lab.steps.d, { cell: k })), h("p", { class: "abNote" }, U.dNote)); if (m.hint) out.push(h("p", { class: "abPM no", role: "status" }, m.hint));
      const val = h("input", { id: "abMysVal", type: "number", min: 0, max: 8, value: m.val, style: "width:3.5em", "aria-label": U.valenceWord }), unp = h("input", { id: "abMysUnp", type: "number", min: 0, max: 8, value: m.unp, style: "width:3.5em", "aria-label": U.unpairedWord });
      val.addEventListener("input", () => { m.val = val.value; }); unp.addEventListener("input", () => { m.unp = unp.value; });
      out.push(h("div", { class: "row" }, h("span", {}, m.pick ? fmt(U.mysPicked, { sym: L.SYM[m.pick] }) : U.mysPickNone), U.valenceWord, val, U.unpairedWord, unp, h("button", { id: "abMysCheck", class: "primary", onclick: () => checkMys(k) }, U.cpCheck))); return out;
    }
    const n = claimNow(), c = n === 1 ? g.claim1 : g.claim2; if (n === 1 && (g.A !== 11 || g.B !== 17)) { setBench(11, "A"); setBench(17, "B"); dirty = true; } if (n === 2 && (g.A !== 10 || g.B)) { setBench(10, "A"); g.B = 0; dirty = true; }
    out.push(h("h3", {}, lab.steps.claims), h("p", {}, h("b", {}, U.claimHead + " "), lab.claims[n - 1].say), h("p", { class: "abNote" }, lab.claims[n - 1].ask)); if (c.hint) out.push(h("p", { class: "abPM no", role: "status" }, c.hint));
    const val = h("input", { id: "abClaimVal", type: "number", min: 0, max: 20, value: c.val, style: "width:3.5em", "aria-label": lab.claims[n - 1].label }); val.addEventListener("input", () => { c.val = val.value; });
    const row = [h("span", {}, lab.claims[n - 1].label), val]; if (n === 1) row.unshift(...[11, 17].map((z) => h("button", { id: "abClaimPick_" + z, type: "button", "aria-pressed": String(c.click === z), onclick: () => { c.click = z; render(); } }, L.SYM[z] + " " + U.isBigger)));
    out.push(h("div", { class: "row" }, ...row, h("button", { id: "abClaimCheck", class: "primary", onclick: () => checkClaim(n) }, U.cpCheck))); return out;
  }
  // Part E: the sandbox
  function eBody() {
    const g = G(), gl = goals(), fc = L.findingCheck(g.finding, g.rec), tick = (ok, t) => h("span", { class: "abTick" + (ok ? " on" : "") }, (ok ? "✔ " : "○ ") + t), out = [h("h3", {}, lab.steps.e)];
    out.push(h("p", {}, tick(gl.group, U.goalGroup), tick(gl.period, U.goalPeriod), tick(gl.lose, U.goalLose), tick(gl.gain, U.goalGain)), h("p", { class: "abNote" }, U.eNote));
    const rows = g.rec.map((r) => { const a = atomOf(r.Z); return h("tr", {}, h("td", {}, a.sym), h("td", {}, r.shells), h("td", {}, r.protons), h("td", {}, r.valence), h("td", {}, Math.round(r.size * 100)), h("td", {}, Math.round(r.lets * 100)), h("td", {}, r.pulls == null ? U.noneWord : Math.round(r.pulls * 100)), h("td", {}, U["closer_" + r.closer])); });
    out.push(h("table", { class: "abNb", id: "abNotebook" }, h("tr", {}, ...U.nbHead.map((t) => h("th", {}, t))), ...rows));
    const ta = h("textarea", { id: "abFinding", "aria-label": U.findingHead, placeholder: U.findingHold }); ta.value = g.finding; ta.addEventListener("input", () => { g.finding = ta.value; const c = L.findingCheck(g.finding, g.rec); $("abFindTicks") && $("abFindTicks").replaceChildren(...findTicks(c)); changed(); });
    const findTicks = (c) => [...L.FINDING_WORDS.map((w) => tick(c.words[w], w)), tick(c.cites, U.citesWord), tick(c.long, U.longWord)];
    out.push(h("h3", { style: "margin-top:8px" }, U.findingHead), h("p", { class: "abNote" }, U.findingAsk), ta, h("p", { id: "abFindTicks" }, ...findTicks(fc))); return out;
  }
  function build() {
    if (!styleOn) { styleOn = true; document.head.append(h("style", {}, CSS)); }
    els.picA = h("div", { class: "abPic", id: "abPicA" }, h("p", { class: "abName", id: "abNameA" }), h("div", { class: "pic", id: "abAtomA" }));
    els.picB = h("div", { class: "abPic empty", id: "abPicB" }, h("p", { class: "abName", id: "abNameB" }), h("div", { class: "pic", id: "abAtomB" }));
    els.nameA = els.picA.firstChild; els.nameB = els.picB.firstChild; els.meter = h("div", { class: "abMeter", id: "abMeter" }); els.meterTxt = h("span", { id: "abMeterTxt", class: "abNote" }); els.msg = h("p", { class: "abMsg", id: "abMsg", role: "status" });
    els.size = h("div", { id: "abSize" }); els.bars = h("div", { id: "abBars" });
    els.slotRow = h("div", { class: "abRow" }, U.slotHead, ...SLOTS.map((s) => h("button", { id: "abSlot_" + s, type: "button", onclick: () => setSlot(s) }, s)));
    els.mapRow = h("div", { class: "abRow" }, U.mapHead, ...[["size", U.sizeWord], ["lets", U.letsWord], ["pulls", U.pullsWord]].map(([m, t]) => h("button", { id: "abMap_" + m, type: "button", onclick: () => { G().map = m; render(); } }, t)));
    els.tug = h("input", { type: "range", id: "abTug", min: 0, max: 1000, step: 1, "aria-label": U.tugHead, oninput: (e) => { G().tug = +e.target.value; els.tugRead.textContent = fmt(U.tugRead, { lvl: Math.round(G().tug / 10) }); } });
    els.tugRead = h("span", { class: "abNote", id: "abTugRead" }); els.tugBtn = h("button", { id: "abTugBtn", class: "primary", onclick: tugGo }, U.tugBtn);
    els.tugTool = h("div", { class: "abTool" }, h("h3", {}, U.tugHead), els.tug, els.tugRead, h("div", { class: "abRow" }, els.tugBtn));
    els.addBtn = h("button", { id: "abAddBtn", onclick: addGo }, U.addBtn); els.pullBtn = h("button", { id: "abPullBtn", onclick: pullGo }, U.pullBtn); els.backBtn = h("button", { id: "abBackBtn", onclick: putBack }, U.backBtn); els.recBtn = h("button", { id: "abRecBtn", onclick: recordRow }, U.recBtn);
    els.help = h("button", { id: "abHelp", onclick: helpNow }, U.helpBtn); els.stepCard = h("div", { id: "abStep", class: "abStep" }); els.lock = h("div", { id: "abLock", class: "abLock", hidden: "" });
    els.close = h("button", { class: "x", "data-close": "", style: "position:absolute;right:0;top:-8px;z-index:4" }, U.closeWord);
    const cell = (z) => h("button", { id: "abCell_" + z, type: "button", onclick: () => pick(z) }, h("b", {}, L.SYM[z]), h("small", {}, z)), gs = [1, 2, 13, 14, 15, 16, 17, 18];
    const rowOf = (label, zs) => [h("span", { class: "pl" }, label), ...gs.map((gp) => { const z = zs.find((q) => L.atom(q).group === gp); return z ? cell(z) : h("span", {}); })];
    const tab = h("div", { class: "abTab", id: "abGrid" }, h("span", {}), ...gs.map((gp) => h("span", { class: "gl" }, gp)), ...rowOf(2, [3, 4, 5, 6, 7, 8, 9, 10]), ...rowOf(3, [11, 12, 13, 14, 15, 16, 17, 18]), ...rowOf(4, [19, 20]));
    els.guide = h("details", { class: "abGuide", id: "abReading" }, h("summary", {}, U.readGuideHead), ...lab.reading.map(([k, t]) => h("p", {}, h("b", {}, k + ". "), t)));
    els.root = h("div", { class: "abRoot" }, els.close,
      h("div", { class: "abLeft" }, h("h3", {}, U.tableHead), els.slotRow, tab, els.mapRow, els.tugTool, h("div", { class: "abRow" }, els.addBtn, els.pullBtn, els.backBtn, els.recBtn)),
      h("div", {}, h("div", { class: "abMid" }, els.picA, els.picB), h("div", { class: "abRow", style: "justify-content:center" }, els.meter, els.meterTxt), els.msg),
      h("div", { class: "abRight" }, h("h3", {}, U.sizeHead), els.size, h("h3", { style: "margin-top:4px" }, U.readHead), els.bars, els.guide), els.stepCard, els.lock);
    els.root.addEventListener("mouseover", (e) => { if (e.target.closest && e.target.closest("#abHelp") && !G().hovHelp) { G().hovHelp = true; changed(); } });
    return els.root;
  }
  const sheet = build();
  function step(dt) {
    if (G() !== lastG) { lastG = G(); cpNote = null; anim = null; pullShown = null; msg = { text: "", ok: true }; trendPick = { z: 0, reason: "" }; ensureLockMirror(); sig = ""; dirty = true; render(); }
    if (anim) { anim.t += dt / (anim.kind === "pull" ? 1.2 : 1.0); dirty = true; if (anim.t >= 1) { anim.t = 1; if (anim.kind !== "pull") anim = null; } }
    if (dirty && isOpen()) drawPics();
  }
  function refresh() {
    if (!els.root || !live()) return; ensureLockMirror(); render(); if (G().lock && !ctx.isDemo() && !god() && S.stage === "lab" && !isOpen()) ctx.openNotebook("bench");
    const b = $("btnNotebook"); if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = "⚛ Atom bench"; const hb = $("btnHuddle"); if (hb && hb.firstChild) hb.firstChild.textContent = U.codeLabel;
  }
  const station = (t) => { if (t.id !== "pull_rig") return false; ev("ab_open", { at: t.id }); ctx.openNotebook("bench"); say(U.stepUp); render(); return true; };

  // ---------- intro, cards, guide ----------
  const hookPic = () => { const d = h("div", { style: "width:230px;height:230px" }); d.innerHTML = shellSvg(L.atom(lab.hook.Z).rings, { hideZ: true, alt: "An unlabeled atom" }); return d; };
  function renderIntro(box, c) {
    const key = (k, t) => h("tr", {}, h("td", {}, h("kbd", {}, k)), h("td", {}, t)), name = h("input", { id: "student", type: "text", autocomplete: "name", style: "width:18em", placeholder: "First and last name" });
    const go = h("button", { id: "introGo", class: "primary", disabled: true, onclick: () => c.onIntroDone(name.value.trim()) }, "Start the pre-lab →");
    name.addEventListener("input", () => { go.disabled = name.value.trim().length < 3; }); if (c.S.student) { name.value = c.S.student; go.disabled = name.value.trim().length < 3; }
    box.replaceChildren(h("h2", {}, lab.title), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, hookPic(), h("div", {}, h("h3", {}, lab.hook.ask), h("p", {}, lab.hook.note), h("p", {}, lab.intro), h("p", { class: "abPM" }, lab.goal))),
      h("h3", {}, "How this lab works"), h("ol", {}, lab.introSteps.map((t) => h("li", {}, t))), h("h3", {}, "Controls"), h("table", { class: "keys" }, ...lab.keyRows.map(([k, t]) => key(k, t))),
      h("label", { style: "display:block;margin:12px 0" }, "Your name ", name), h("div", { class: "controls foot" }, h("button", { id: "introDemo", onclick: c.onDemo }, "▶ Watch the demo"), go));
  }
  function cardPic(id) { const d = h("div", { style: "width:220px;height:220px" }); d.innerHTML = id === "shells" ? shellSvg(L.atom(11).rings, { alt: "A sodium atom with its shells" }) : id === "valence" ? shellSvg(L.atom(8).rings, { Z: 8, alt: "An oxygen atom, outer ring in amber" }) : shellSvg(L.atom(10).rings, { Z: 10, alt: "A neon atom with a full outer ring" }); return d; }
  function renderPrelab(box, c) {
    let i = 0; const cards = lab.cards, draw = () => { const cd = cards[i]; box.replaceChildren(h("h2", {}, `Card ${i + 1} of ${cards.length}: ${cd.term}`), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, cardPic(cd.id), h("p", { style: "max-width:36em;font-size:16px" }, cd.body)),
      h("div", { class: "controls foot" }, h("button", { id: "cardBack", disabled: i === 0, onclick: () => { i--; draw(); } }, "Back"), i < cards.length - 1 ? h("button", { id: "cardNext", class: "primary", onclick: () => { i++; if (!c.S.demo) log.add("ab_card", { card: cards[i].id }); draw(); } }, "Got it, next") : h("button", { id: "cardDone", class: "primary", onclick: () => c.onPrelabDone() }, "Enter the lab →"))); }; draw();
  }
  // Arrows: the walk in, then each tool the first time it is needed.
  function guide(id) {
    const E2 = (e, x) => (e ? ["el", e, x] : null), open = isOpen(), g = G(), btn = $("btnNotebook"), st = stepId();
    if (id === "door") return ["tile", "door", A.door]; if (id === "bench") return ["tile", "pull_rig", A.bench]; if (!open) return E2(btn, A.open); if (g.lock) return null;
    switch (id) {
      case "a_pick": return E2($("abCell_11"), A.pickNa);
      case "a_tug": return g.A !== 11 ? E2($("abCell_11"), A.pickNa) : g.tug < 380 ? E2($("abTug"), A.dial) : E2($("abTugBtn"), A.tug);
      case "a_add": return g.A !== 17 ? E2($("abCell_17"), A.pickCl) : g.moved ? E2($("abBackBtn"), A.back) : E2($("abAddBtn"), A.add);
      case "b_cmp1": case "b_cmp2": { const want = id === "b_cmp1" ? 17 : 19; if (st !== (id === "b_cmp1" ? "b1" : "b2")) return null; if (g.A !== 11) return E2($("abCell_11"), A.pickNa); if (g.slot !== "B") return E2($("abSlot_B"), A.slotB); if (g.B !== want) return E2($("abCell_" + want), fmt(A.pickB, { sym: L.SYM[want] }));
        return E2($("abPullBtn"), A.pull); }
      case "cp1": return st === "cp1" ? E2($("abCheck") || $("abStep"), A.check) : null;
      case "c_dots": return st === "c" ? E2($("abPad_top") || $("abStep"), A.pad) : null;
      case "e_goals": return st === "e" ? E2($("abRecBtn"), A.rec) : null;
    }
    return null;
  }
  // ---------- the one huddle: a notes huddle in the middle ----------
  function huddle(n, hx) {
    if (n !== 2) return hx.finish();
    const g = G(), B = L.BLANKS(), box = hx.box, CODE = window.MrD && MrD.codes && MrD.codes.gateV3 ? MrD.codes.gateV3(lab.id, "h1") : hx.code, msg2 = h("p", { class: "hint", role: "status" });
    const inputs = B.map((b) => { const i = h("input", { id: "abBlank_" + b.id, type: "text", autocomplete: "off", value: g.blanks[b.id] || "", "aria-label": b.pre }); i.addEventListener("input", () => { g.blanks[b.id] = i.value; sync(); }); return i; });
    const filled = () => B.every((b) => (g.blanks[b.id] || "").trim());
    const code = h("input", { id: "huddleCode", type: "text", inputmode: "numeric", maxlength: "4", autocomplete: "off", "aria-label": U.codeLabel, style: "width:6em" });
    const go = h("button", { id: "huddleGo", class: "primary", onclick: () => { if (hx.isKey || !hx.gates || code.value.trim() === CODE) { g.huddle = true; ev("ab_huddle", { blanks: B.map((b) => ({ id: b.id, text: g.blanks[b.id], ok: L.blankOk(b, g.blanks[b.id]) })) }); render(); hx.finish(); } else msg2.textContent = U.codeWrong; } }, U.codeGo);
    const sync = () => { go.disabled = !filled(); };
    box.replaceChildren(h("h2", {}, U.huddleTitle), h("p", {}, U.huddleText), ...B.map((b, i) => h("label", { class: "abBl" }, `${i + 1}. ${b.pre} `, inputs[i], ` ${b.post}`)),
      hx.isKey ? h("p", {}, U.keyShows.replace("{code}", CODE)) : !hx.gates ? h("p", { class: "hint" }, U.codeNote) : h("label", {}, U.codeLabel + " ", code), msg2, h("div", { class: "controls" }, go)); sync(); hx.open();
  }
  // ---------- key, record ----------
  const tr = (th, ...tds) => h("tr", {}, h("th", {}, th), ...tds.map((t) => h("td", {}, t)));
  function key() {
    const rows = [], B = L.BLANKS(), mid = MID;
    rows.push(tr(`Timing (this run is ${LEN} minutes; change it with ?min=NN on the address)`, h("ol", {}, [`0 to 4: intro hook, three cards, walk in.`, `4 to ${mid}: Part A (Tug and Add on Na, Cl, Ne, one more) and Part B (compare Na and Cl, Na and K, one more pair).`, `${mid}: the one huddle. Eyes up, copy the board (blanks below). Boards: chemistry/whiteboard/index.html#lesson=trends and #lesson=bonding.`, `${mid} to ${Math.round(LEN * 0.65)}: Checkpoint 1; Part C dot symbols for O, Mg, Si (each with a count of unpaired electrons); Checkpoint 2.`, `${Math.round(LEN * 0.65)} to ${LEN - 4}: Part D three mystery atoms and two claims; Checkpoint 3; Part E sandbox and the finding.`, `Then the paper practice the next day (the graded record).`].map((t) => h("li", {}, t)))));
    rows.push(tr("Huddle blanks", h("ol", {}, B.map((b) => h("li", {}, `${b.pre} ___ ${b.post}  →  ${b.ans[0]}`))), "Any non-empty copy lets a student on; the record keeps what they typed and whether it matched."));
    rows.push(tr("Part A moves", "Tug removes the outermost electron when the dial is at or above that atom's level (potassium lets go with the lightest tug, neon needs the dial all the way up). Add puts one electron on the outer ring if there is room. The meter counts the outer ring against what that ring holds (2 for the first ring, 8 for the others). Sodium: Tug fills the ring (8 of 8), Add does not. Chlorine: Add fills it. Neon: no room, and Tug leaves 7 of 8."));
    rows.push(tr("Checkpoints", "1 trend: pick the atom, then the reason (more shells, more protons on the same shell, or more electrons). 2 dots: build the symbol for the atom shown; one dot on each side first, then pair up from the top. 3 unpaired: type the number. Three right in a row passes each. A miss shows a hint that points at what the student did, then a new question. Three misses in a row, or I need the teacher, locks the screen."));
    rows.push(tr("Unlock code", `Type today's unlock code on the student's screen (the "Unlock any locked student" code on the teacher pages; today it is ${CK.todayCode()}). Only that check resets; the student then needs 2 fresh ones right in a row. Every attempt, lock, unlock and help request is in the record.`));
    rows.push(tr("Part D", `Two mystery atoms: the rings are shown, the student adds them up for the atom, then gives valence electrons and unpaired electrons. Then two claims: chlorine is bigger than sodium because it has more electrons (answer: sodium is bigger; chlorine has 6 more protons on the same shell) and neon is the most reactive because it has 8 valence electrons (answer: its outer ring has room for 0 more).`));
    rows.push(tr("Part E goals", "Record two atoms from one group, two from one period, one atom closer to losing electrons and one closer to gaining. Then a finding of 15 words or more that uses shell, proton, valence and octet and names a recorded atom."));
    rows.push(tr("Simplifications", h("ul", {}, ["Lithium to calcium only. Past calcium the d block fills and the shell picture needs a rule the unit does not teach.", "Size, ionization energy and electronegativity are the reference values from the Unit 4 Trends Lab (chemistry/unit-4-bonding/trends-data.js), shown only as bars.", "Tug removes one electron. Later electrons are harder to remove in real atoms; the lab never asks for them.", "Beryllium to boron and nitrogen to oxygen dip in real ionization energy. They show on the Lets go map, and no checkpoint pairs use them. Phosphorus, sulfur and chlorine tie in size, and no question uses those pairs.", "Noble gases have no electronegativity in the unit, so the Pull test shows no pull for neon and argon."])));
    for (const z of L.ZS) { const a = L.atom(z); rows.push(tr(`${a.sym} (Z = ${z})`, `shells ${a.n}, rings ${a.rings.join(", ")}, valence ${a.valence}, unpaired ${L.unpaired(a.valence)}`, `size ${Math.round(L.sizeBar(a) * 100)}, lets go ${Math.round(L.easeBar(a) * 100)}, pulls ${L.pullBar(a) == null ? "none" : Math.round(L.pullBar(a) * 100)}`)); }
    ensureMys(); rows.push(tr("Mystery atoms for this student", MYS.map((k) => `${k} = ${L.SYM[G().mys[k].Z]}`).join(", "), "Seeded by the student's name; none is an atom met in Parts A to C."));
    for (const t of L.CK_TYPES) rows.push(tr(`Checkpoint ${t}`, [0, 1, 2].map((n) => { const it = L.question(t, n, seed()); return t === "trend" ? `${U["q_" + it.prop]} ${L.SYM[it.A]} or ${L.SYM[it.B]} → ${L.SYM[it.ans.z]}, ${it.ans.reason}` : t === "dots" ? `dots for ${L.SYM[it.Z]} → ${it.ans.join("-")}` : `unpaired in ${L.SYM[it.Z]} → ${it.ans}`; }).join(" | "), "First three variants for this student."));
    return rows;
  }
  function record(base) {
    const g = G(), cp = (t) => ({ passed: g.cp[t].passed, attempts: g.cp[t].att, unlocks: g.cp[t].unlocks, helps: g.cp[t].helps, redo: g.cp[t].redo });
    return { ...base, prelab: { cards: lab.cards.map((c) => c.id) }, submitted: g.handed, atombench: { lengthMin: LEN, tried: g.tried, measured: g.meas, compared: g.cmp, checks: Object.fromEntries(L.CK_TYPES.map((t) => [t, cp(t)])), locks: g.locks, helps: g.helps,
      dots: Object.fromEntries(DOT_ORDER.map((k) => [k, { ok: g.dots[k].ok, compared: g.dots[k].compared, next: g.dots[k].next, tries: g.dots[k].tries, attempts: g.dots[k].att }])), mystery: Object.fromEntries(MYS.map((k) => [k, { Z: g.mys[k].Z, ok: g.mys[k].ok, tries: g.mys[k].tries, attempts: g.mys[k].att }])),
      claims: { claim1: g.claim1, claim2: g.claim2 }, notebook: g.rec, finding: g.finding, findingOk: findingOk(), huddleBlanks: g.blanks, huddle: g.huddle, handed: g.handed, step: stepId() } };
  }
  // ---------- the demo: walk in, load an atom, tug, add, pull test, compare, build dots, show the check, tour the sandbox ----------
  async function demo({ say: cap, walk, wait, api }) {
    const T = lab.demo, g = () => G(), force = (z, slot) => { setBench(z, slot); render(); };
    await cap(1, T[0], 6000);
    await cap(2, T[1], 3000); await walk("UUUUUURRU"); api.interact(); await wait(2200);
    await cap(3, T[2], 2800); force(11, "A"); await wait(2600);
    await cap(4, T[3], 2800); force(19, "B"); await wait(2800); g().B = 0; render();
    await cap(5, T[4], 2200); g().tug = 600; render(); await wait(1000); tugGo(); await wait(3000); putBack();
    await cap(6, T[5], 2200); force(17, "A"); await wait(900); addGo(); await wait(3000); putBack();
    await cap(7, T[6], 2200); pullGo(); await wait(3200);
    await cap(8, T[7], 2800); force(11, "A"); force(17, "B"); G().slot = "B"; render(); pullGo(); await wait(1000); force(11, "A"); pullGo(); await wait(2800);
    await cap(9, T[8], 2800); { const k = "O"; force(8, "A"); g().B = 0; const d = g().dots[k], keep = d.counts.slice(); d.counts = [1, 1, 1, 1]; renderStep(); await wait(1800); d.counts = [2, 2, 1, 1]; renderStep(); await wait(1800); d.counts = keep; renderStep(); }
    api.closeNotebook(); await cap(10, T[9], 5000);
  }
  // hooks stay undefined on the returned object: demo.js sends any kind that has them to the photoelectron script; the test handle is hk
  const hooks = { reset() { anim = null; pullShown = null; msg = { text: "", ok: true }; cpNote = null; dirty = true; render(); }, pick: (z, slot) => { const g = G(), was = g.slot; if (slot) g.slot = slot; const r = pick(z, slot); g.slot = was; return r; }, setSlot, tugGo, addGo, pullGo, putBack, record: recordRow, dial(v) { G().tug = v; render(); },
    submit, helpNow, tryUnlock, checkDots, compareDots, dotPad, checkMys, checkClaim, question: qOf, state: G, stepId, handIn, len: LEN, mid: MID, canPick: (z, s) => allowPick(z, s || G().slot), mysticZ: (k) => { ensureMys(); return G().mys[k].Z; }, renderStep: () => render() };
  return { atombench: true, hooks: undefined, hk: hooks, sheet, step, refresh, draw: () => {}, station, canOpen: () => live(), showTab: () => {}, hintPicture: () => null, guide, key, print: () => [], record, questState, visible: () => true, unlocked: () => true,
    syncSources: () => {}, answered: () => [], evidence: () => [], recordComplete: () => true, renderPrelab, renderIntro, text: (k) => U[k] || "", holding: () => false, clock: { huddle1AtMin: 999, huddle2AtMin: MID }, bottles: [], huddle, panel: () => ({ title: "", items: [] }),
    controls: h("div", { id: "abControls" }), demo };
}
