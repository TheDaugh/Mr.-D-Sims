// Lab 8 UI: the Bond Builder (Unit 4 days 4, 5 and 7, college prep). One question stays on screen: "How do these atoms join?" One bench, three views:
// make an ion (lose or gain electrons until the outer shell is full), build a compound (add ions until the charges cancel, then write the formula and name),
// share pairs (build a molecule; each shared pair uses one unpaired electron from each atom). Three checkpoints (ion, formula, cov), a sandbox notebook and a fill-in-the-blank finding.
// Same frame as the Atom Bench (atombench.js); the shared app hosts it. Every word a student sees is in content/labs/08-bond-builder.json.
// Nothing here may touch a window global at import time: the shared app imports every lab kind.
import { h } from "../../../../shared/virtual-lab/dom.js";
import * as CK from "../../../../shared/virtual-lab/checkpoint.js";
import * as L from "../engine/bondbuilder-lab.js";
import { atomG, CSS as AB_CSS } from "./atombench.js";

export const demoTotal = 10;
export const chestQuests = [];
const STEPS = ["a1", "a2", "cp1", "b1", "b2", "cp2", "c1", "c2", "cp3", "e", "done"];
const CP_OF = { cp1: "ion", cp2: "formula", cp3: "cov" };
const LOCK_TYPE = { a1: "ion", a2: "ion", cp1: "ion", b1: "formula", b2: "formula", cp2: "formula", c1: "cov", c2: "cov", cp3: "cov", e: "cov", done: "cov" };
const MODE_OF = { a1: "ion", a2: "ion", b1: "salt", b2: "salt", c1: "share", c2: "share" };   // the bench view each guided part uses; Part E lets the student switch
const MODES = ["ion", "salt", "share"];
const BLUE = "#2a6fb5", AMBER = "#c07a00", AMBER_DOT = "#e0a020", GREEN = "#1b8a4b", GREY = "#7a8a99", RED = "#d9480f";
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] === undefined ? "" : o[k]));
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
const SIDES = ["top", "right", "bottom", "left"];
const EXTRA_CSS = `.abTok{font-weight:700}.abNameIn{width:13em}.bbNeed{margin:4px 0}#abMode button[aria-pressed=true]{background:#f6d88f;border-color:${AMBER};font-weight:700}`;

export const fresh = () => ({
  huddle1: true, h1Forced: true, forced1: true, huddle2: true, h2Auto: true, forced2: true,   // no huddle on this lab: both are marked done
  mode: "ion", ion: { Z: 0, d: 0 }, salt: { c: 0, a: 0, nc: 0, na: 0 }, name: "", mol: { atoms: [], bonds: [] }, sel: [], ions: {}, salts: {}, named: {}, mols: {},
  cp: Object.fromEntries(L.CK_TYPES.map((t) => [t, CK.track()])), lock: null, locks: [], helps: [], cpPick: { sign: "" },
  jump: "", rec: [], finding: "", findingDone: false, fitb: { i1: "", p1: "", n1: "", m2: "", a2: "", l2: "", m3: "", k3: "", o3: "" }, coached: { ion: true, formula: true, cov: true }, showHow: "", handed: false, hovHelp: false
});
function merge(d, g) { for (const k in d) { if (g[k] === undefined) g[k] = d[k]; else if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && typeof g[k] === "object" && g[k]) merge(d[k], g[k]); } return g; }
export const fix = (g) => merge(fresh(), g);
export const noRestart = (g) => !!(g && g.lock);   // a locked screen is not an option to start over from
export async function load(lab) { lab.prelab = { questions: [] }; }

// ---------- pictures ----------
const svgWrap = (body, alt, w = 520, hh = 215) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hh}" role="img" aria-label="${alt}" style="width:100%;height:100%"><rect width="${w}" height="${hh}" fill="#f4f7fb" rx="10"/>${body}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.s || 13}" font-weight="${o.w || 600}" fill="${o.c || "#1e2630"}">${t}</text>`;
function ionSvg(a, d, alt) {   // the atom's rings, the ion symbol and the protons / electrons / charge table
  const rg = L.ionRings(a, d), k = rg.length > 3 ? 0.8 : 1, r = L.readout(a, d), done = L.ionDone(a, d), col = done ? GREEN : "#1e2630", row = (y, name, v, c) => T(300, y, name, { a: "start", s: 14 }) + T(480, y, v, { a: "end", s: 16, w: 800, c: c || "#1e2630" });
  return svgWrap(atomG(rg, 125, 108, k, { Z: a.Z }) + T(390, 58, d === 0 ? a.sym : L.ionText(a, -d), { s: 36, w: 800, c: col }) + row(92, "Protons", r.protons) + row(116, "Electrons", r.electrons) + row(140, "Charge", L.chargeText(r.charge), r.charge ? (r.charge > 0 ? BLUE : RED) : "#1e2630")
    + T(390, 178, `Outer shell: ${rg[rg.length - 1]} of ${L.capOf(a)}`, { s: 13, c: done ? GREEN : "#556372" }) + (done ? T(390, 198, "Full: stable", { s: 13, c: GREEN }) : ""), alt || a.name);
}
function needSvg(a) {   // why a metal does not gain and a nonmetal does not lose: count the electrons each move takes
  const lose = a.valence, gain = L.capOf(a) - a.valence, bar = (y, t, n, good) => T(20, y + 14, t, { a: "start", s: 14 }) + `<rect x="170" y="${y}" width="${Math.max(n, 0.2) * 40}" height="20" fill="${good ? GREEN : "#b8c3cf"}" rx="3"/>` + T(178 + n * 40, y + 15, n, { a: "start", s: 14, w: 800 });
  return svgWrap(T(260, 30, `${cap1(a.name)}: count the electrons each move takes`, { s: 14 }) + bar(60, "Lose them all", lose, lose <= gain) + bar(100, "Gain to fill the shell", gain, gain < lose) + T(260, 160, lose === gain ? "Both take the same: carbon shares instead." : "Atoms make the smaller move.", { s: 14, c: "#34495e" }), "Electrons to move");
}
function ringWhy(a, d, line) { const rg = L.ionRings(a, d); return svgWrap(atomG(rg, 125, 108, rg.length > 3 ? 0.8 : 1, { Z: a.Z }) + T(380, 90, line[0], { s: 14 }) + T(380, 114, line[1], { s: 14, c: "#34495e" }) + T(380, 150, `Outer shell: ${rg[rg.length - 1]} of ${L.capOf(a)}`, { s: 14, c: GREEN }), "Why not"); }
function saltSvg(cat, an, nc, na) {
  const s = L.saltState(cat, an, nc, na), tok = (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/>` + T(x, y + 5, t, { s: 12, w: 800, c: "#fff" }), row = (y, n, a, q, c) => Array.from({ length: n }, (_, i) => tok(30 + i * 40, y, L.ionText(a, q), c)).join("");
  return svgWrap(row(40, nc, cat, L.ionCharge(cat), BLUE) + row(90, na, an, L.ionCharge(an), RED) + T(300, 44, `${nc} × ${L.ionText(cat, L.ionCharge(cat))}`, { a: "start", s: 15 }) + T(300, 94, `${na} × ${L.ionText(an, L.ionCharge(an))}`, { a: "start", s: 15 })
    + T(30, 150, `Positive total +${s.pos}`, { a: "start", s: 15, c: BLUE }) + T(220, 150, `Negative total −${s.neg}`, { a: "start", s: 15, c: RED })
    + T(30, 190, !nc || !na ? "Add at least one of each ion." : s.balanced && s.simplest ? `Balanced: ${s.f.text}` : s.balanced ? "Cancels, but use the smallest numbers." : `Total charge ${L.chargeText(s.pos - s.neg)}: not balanced`, { a: "start", s: 16, w: 800, c: s.balanced && s.simplest ? GREEN : AMBER }), "Ions and total charge");
}
const POS = (n, c) => {   // atom positions: two in a row, or the central atom in the middle with partners left, right, top, bottom
  if (n === 1) return [[260, 108]]; if (n === 2) return [[190, 108], [330, 108]];
  const slots = [[135, 108], [385, 108], [260, 36], [260, 182]], out = []; let k = 0; for (let i = 0; i < n; i++) out.push(i === c ? [260, 108] : slots[k++]); return out;
};
function molSvg(mol, o = {}) {   // the Lewis picture: dots for unpaired electrons, pairs for lone pairs, lines with dots for shared pairs
  const n = mol.atoms.length; if (!n) return svgWrap(T(260, 110, o.empty || "", { s: 14, c: "#6a7787" }), "Empty bench");
  const c = n >= 3 ? L.centralIdx(mol.atoms) : 0, pos = POS(n, c), side = (i, j) => { const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1]; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "bottom" : "top"; };
  const dotAt = (x, y, s, fill) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${fill}"/>`, at = (x, y, sd, kind) => { const off = { top: [0, -32], right: [32, 0], bottom: [0, 32], left: [-32, 0] }[sd], [ox, oy] = off, px = sd === "top" || sd === "bottom" ? 1 : 0, py = 1 - px;
    return kind === "pair" ? dotAt(x + ox - 5 * px, y + oy - 5 * py, sd, "#5b7fa6") + dotAt(x + ox + 5 * px, y + oy + 5 * py, sd, "#5b7fa6") : dotAt(x + ox, y + oy, sd, AMBER_DOT); };
  let s = "";
  for (const [i, j, ord] of mol.bonds) { const [x1, y1] = pos[i], [x2, y2] = pos[j], horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    for (let k = 0; k < ord; k++) { const off = (k - (ord - 1) / 2) * 11, [ax, ay, bx, by] = horiz ? [x1, y1 + off, x2, y2 + off] : [x1 + off, y1, x2 + off, y2]; s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${GREEN}" stroke-width="2" opacity=".55"/>` + (horiz ? dotAt(mx - 5, my + off, 0, GREEN) + dotAt(mx + 5, my + off, 0, GREEN) : dotAt(mx + off, my - 5, 0, GREEN) + dotAt(mx + off, my + 5, 0, GREEN)); } }
  mol.atoms.forEach((z, i) => {
    const a = L.atom(z), [x, y] = pos[i], facing = new Set(mol.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => side(i, b[0] === i ? b[1] : b[0]))), free = SIDES.filter((q) => !facing.has(q)), items = [];
    if (!o.hideLone) for (let q = 0; q < L.lonePairs(a); q++) items.push("pair"); for (let q = 0; q < L.freeOf(mol, i); q++) items.push("one"); items.forEach((it, k) => { if (free[k]) s += at(x, y, free[k], it); });
    const sel = (o.sel || []).includes(i), flash = o.flash === i;
    s += `<g ${o.noIds ? "" : `class="abAt" id="abMolAtom_${i}" data-i="${i}" tabindex="0" role="button" style="cursor:pointer"`} aria-label="${a.name}"><circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="${flash ? RED : sel ? BLUE : GREY}" stroke-width="${flash || sel ? 5 : 2}"/>${T(x, y + 1, a.sym, { s: 17, w: 800 })}${T(x, y + 15, `free ${L.freeOf(mol, i)}`, { s: 9, c: "#556372", w: 500 })}</g>`;
  });
  return svgWrap(s, o.alt || "A molecule: atoms, shared pairs and lone pairs");
}

const CSS = AB_CSS + EXTRA_CSS;
export function create(ctx) {
  const { lab, S, log, say, onChange } = ctx, U = lab.ui, A = lab.arrows, G = () => S.flame, $ = (id) => document.getElementById(id);
  const LEN = L.lengthOf(lab, location.search), god = () => ctx.isKey(), gate = () => god() || ctx.isDemo();
  const live = () => ["lab", "postlab", "done"].includes(S.stage) || ctx.isDemo();
  const ev = (t, d) => { if (!ctx.isDemo()) log.add(t, d); }, changed = () => { if (!ctx.isDemo()) onChange(); };
  const isOpen = () => { const d = $("dlgNotebook"); return !!(d && d.open); };
  const seed = () => String(ctx.studentKey() || "anon") + "|" + (lab.id || "");
  const qOf = (type) => L.question(type, G().cp[type].n, seed());
  const atomOf = L.atom, redoType = () => L.CK_TYPES.find((t) => G().cp[t].redo) || null, blocked = () => !!G().lock || !!redoType();
  let msg = { text: "", ok: true }, expl = "", dirty = true, cpNote = null, coachPage = 0, flash = -1; const els = {}; let styleOn = false, sig = "", lastG = null;

  // ---------- which step ----------
  const eDone = () => Object.values(goals()).every(Boolean) && !!G().findingDone, goals = () => L.sandboxGoals(G().rec);
  function stepId() {
    const g = G(), d = g;
    if (g.jump && god() && !ctx.isDemo()) return g.jump;   // teacher QA: show this part whatever the student state is
    if (!d.ions[12]) return "a1"; if (!d.ions[8]) return "a2"; if (!g.cp.ion.passed) return "cp1";
    if (!d.salts["12-17"]) return "b1"; if (!(d.salts["13-8"] && d.named["13-8"])) return "b2"; if (!g.cp.formula.passed) return "cp2";
    if (!(d.mols.H2O && d.mols.NH3)) return "c1"; if (!(d.mols.O2 && d.mols.N2)) return "c2"; if (!g.cp.cov.passed) return "cp3"; if (!eDone()) return "e"; return "done";
  }
  const modeNow = () => (ctx.isDemo() ? G().mode : MODE_OF[stepId()] || G().mode);
  function questState() {
    const g = G(), gl = goals();
    return { a_ion12: !!g.ions[12], a_ion8: !!g.ions[8], cp1: g.cp.ion.passed, b_mgcl2: !!g.salts["12-17"], b_al2o3: !!(g.salts["13-8"] && g.named["13-8"]), cp2: g.cp.formula.passed, c_h2o_nh3: !!(g.mols.H2O && g.mols.NH3), c_o2_n2: !!(g.mols.O2 && g.mols.N2), cp3: g.cp.cov.passed,
      e_goals: Object.values(gl).every(Boolean), _e_goals: Object.values(gl).filter(Boolean).length, e_finding: !!g.findingDone, handed: g.handed, t_help: g.hovHelp };
  }

  // ---------- actions ----------
  const say2 = (text, ok = true, ex = "") => { msg = { text, ok }; expl = ex; dirty = true; };
  const kindOfZ = (z) => (L.CATIONS.includes(z) ? "cat" : L.ANIONS.includes(z) ? "an" : "none");
  function pick(z) {
    const g = G(); if (!live() || blocked()) return; const m = modeNow(), a = atomOf(z);
    if (m === "ion") { g.ion = { Z: z, d: 0 }; say2(L.ionCharge(a) === null ? fmt(U.noIon, { name: a.name }) : "", true, L.ionCharge(a) === null ? "need" : ""); }
    else if (m === "salt") { const k = kindOfZ(z); if (k === "none") { say2(fmt(U.noSalt, { name: a.name }), false); } else { if (k === "cat") g.salt.c = z; else g.salt.a = z; g.salt.nc = 0; g.salt.na = 0; g.name = ""; say2(""); } }
    else { if (G().mol.atoms.length && L.molId(G().mol)) { say2(U.molDone, false); } else if (isMetalZ(z)) say2(fmt(U.metalShare, { name: a.name }), false); else if (g.mol.atoms.length >= 5) say2(U.molFull, false); else { g.mol.atoms.push(z); g.sel = []; say2(""); } }
    ev("bb_pick", { z, mode: m }); render(); changed();
  }
  const isMetalZ = (z) => L.isMetal(atomOf(z));
  function ionGo(dir) {
    const g = G(); if (!live() || blocked() || !g.ion.Z) return; const a = atomOf(g.ion.Z), r = L.ionStep(a, g.ion.d, dir);
    if (r.why) { say2(fmt(U["why_" + r.why], { name: a.name, n: a.valence, m: L.capOf(a) - a.valence }), false, r.why); ev("bb_ion_blocked", { z: a.Z, why: r.why }); render(); return; }
    g.ion.d = r.d; if (L.ionDone(a, g.ion.d)) { g.ions[a.Z] = true; say2(fmt(U.ionYes, { ion: L.ionText(a, -g.ion.d), name: a.name }), true); ev("bb_ion", { z: a.Z }); } else say2(""); render(); changed();
  }
  function saltAdd(which) {
    const g = G(); if (!live() || blocked()) return; const s = g.salt; if (!s.c || !s.a) { say2(U.pickBoth, false); render(); return; } if (which === "c") s.nc = Math.min(6, s.nc + 1); else s.na = Math.min(6, s.na + 1);
    const st = L.saltState(atomOf(s.c), atomOf(s.a), s.nc, s.na); if (st.balanced && st.simplest) { g.salts[s.c + "-" + s.a] = true; say2(fmt(U.saltYes, { f: st.f.text }), true); ev("bb_salt", { c: s.c, a: s.a }); } else if (st.balanced) say2(U.saltBig, false); else say2("");
    render(); changed();
  }
  const saltClear = () => { const s = G().salt; s.nc = 0; s.na = 0; say2(""); render(); changed(); };
  const nameOk = (t) => { const s = G().salt; if (!s.c || !s.a) return false; const w = L.nameOf(atomOf(s.c), atomOf(s.a)); return String(t || "").trim().toLowerCase().replace("aluminium", "aluminum") === w; };
  function nameGo(t) { const g = G(), s = g.salt; if (!L.saltState(atomOf(s.c), atomOf(s.a), s.nc, s.na).balanced) return; g.name = t; if (nameOk(t)) { g.named[s.c + "-" + s.a] = true; say2(U.nameYes, true); ev("bb_name", { c: s.c, a: s.a }); } else say2(U.nameNo, false); render(); changed(); }
  function molClick(i) { const g = G(); if (!live() || blocked()) return; g.sel = g.sel.includes(i) ? (g.sel.length === 2 ? [i] : []) : g.sel.length >= 2 ? [i] : [...g.sel, i]; flash = -1; dirty = true; render(); }
  function shareGo() {
    const g = G(); if (!live() || blocked()) return; const r = L.shareStep(g.mol, g.sel[0], g.sel[1]);
    if (r.why === "pick") { say2(U.pickTwo, false); render(); return; }
    if (r.why === "none") { flash = r.who; say2(fmt(U.whyNone, { name: atomOf(g.mol.atoms[r.who]).name, n: L.unp(atomOf(g.mol.atoms[r.who])) }), false, "none"); ev("bb_share_blocked", { who: g.mol.atoms[r.who] }); render(); return; }
    g.mol = r.mol; flash = -1; const id = L.molId(g.mol); if (id) { g.mols[id] = true; say2(fmt(U.molYes, { f: L.MOLS[id].f, name: L.MOLS[id].name }), true); ev("bb_mol", { id }); } else say2(""); render(); changed();
  }
  const molClear = () => { const g = G(); g.mol = { atoms: [], bonds: [] }; g.sel = []; flash = -1; say2(""); render(); changed(); };
  function recordRow() {
    const g = G(), m = modeNow(); if (!live() || blocked()) return; let row = null;
    if (m === "salt") { const s = g.salt, st = s.c && s.a ? L.saltState(atomOf(s.c), atomOf(s.a), s.nc, s.na) : null; if (st && st.balanced && st.simplest) row = L.rowOfSalt(atomOf(s.c), atomOf(s.a), s.nc, s.na); }
    else if (m === "share") { const id = L.molId(g.mol); if (id) row = L.rowOfMol(g.mol); }
    if (!row) { say2(U.recNo, false); render(); return; } if (g.rec.some((r) => r.formula === row.formula)) { say2(U.recDup, false); render(); return; }
    g.rec.push(row); say2(fmt(U.recYes, { f: row.formula }), true); ev("bb_record", row); render(); changed();
  }
  const setMode = (m) => { G().mode = m; say2(""); render(); changed(); };

  // ---------- checkpoints and the lock (shared rule: shared/virtual-lab/checkpoint.js) ----------
  const curType = () => redoType() || CP_OF[stepId()] || null;
  function submit(type, attempt) {
    const g = G(); if (!live() || g.lock || curType() !== type) return; const t = g.cp[type], item = qOf(type), ok = L.gradeAnswer(item, attempt), code = ok ? null : L.diagnose(item, attempt);
    t.att.push({ n: t.n, p: { Z: item.Z, C: item.C, A: item.A, mol: item.mol, ask: item.ask }, ok, hint: code, at: new Date().toISOString() }); ev("bb_attempt", { type, n: t.n, answer: attempt, ok, code, redo: t.redo });
    const r = CK.grade(t, ok); g.cpPick = { sign: "" };
    if (r === "right") cpNote = { type, ok: true, text: `${U.cpRight} ${fmt(U.cpRow, { s: t.streak, n: t.need })}` };
    else if (r === "pass") { cpNote = { type, ok: true, text: U.cpPass }; ev("bb_pass", { type }); }
    else { cpNote = { type, ok: false, text: `${U.cpMiss} ${U["cpHint_" + type + "_" + code]} ${U.cpNew}` }; if (r === "lock") { lockNow(type, "misses"); return; } }
    render(); changed();
  }
  function lockNow(type, reason) {
    const g = G(); if (g.lock) return; if (god() && !ctx.isDemo()) { say("Teacher key: a student's screen would lock here.", "warn"); return; }
    g.lock = CK.lockInfo(type, reason, stepId()); g.cp[type].atCp = CP_OF[stepId()] === type; if (reason === "help") g.cp[type].helps++;
    g.locks.push({ type, reason, step: stepId(), at: g.lock.at, unlockedAt: null }); ev("bb_lock", { type, reason }); if (!ctx.isDemo()) CK.mirrorSet(lab.id, g.lock, S.student); render(); changed();
  }
  function helpNow() { if (!live() || G().lock) return; const g = G(); g.helps.push({ step: stepId(), at: new Date().toISOString() }); ev("bb_help", { step: stepId() }); lockNow(LOCK_TYPE[stepId()], "help"); }
  function tryUnlock(code) { const ok = CK.codeOk(code); ev("bb_unlock_try", { ok }); if (ok) realUnlock(); return ok; }
  function realUnlock() {
    const g = G(), L0 = g.lock; if (!L0) return; CK.unlockTrack(g.cp[L0.type]); g.cp[L0.type].need = CK.REDO_NEED * 2; g.coached[L0.type] = false; coachPage = 0; const last = [...g.locks].reverse().find((x) => !x.unlockedAt); if (last) last.unlockedAt = new Date().toISOString();
    g.lock = null; cpNote = null; ev("bb_unlock", { type: L0.type }); if (!ctx.isDemo()) CK.mirrorClear(lab.id); render(); changed();
  }
  function ensureLockMirror() { if (ctx.isDemo() || G().lock || S.stage !== "lab") return; const m = CK.mirrorGet(lab.id); if (m) { G().lock = { type: m.type, reason: m.reason, step: stepId(), at: m.at }; G().locks.push({ type: m.type, reason: m.reason, step: stepId(), at: m.at, unlockedAt: null, restored: true }); } }
  const ready = () => god() || (stepId() === "done" && !G().lock);
  const handIn = () => { const g = G(); if (!live() || !ready()) return; g.handed = true; ev("bb_handin", {}); changed(); ctx.closeNotebook(); ctx.finish(); };

  // ---------- drawing ----------
  function picSvg() {
    const g = G(), m = modeNow();
    if (m === "ion") return g.ion.Z ? ionSvg(atomOf(g.ion.Z), g.ion.d) : "";
    if (m === "salt") return g.salt.c && g.salt.a ? saltSvg(atomOf(g.salt.c), atomOf(g.salt.a), g.salt.nc, g.salt.na) : "";
    return g.mol.atoms.length ? molSvg(g.mol, { sel: g.sel, flash }) : "";
  }
  function explSvg() {
    const g = G(), a = g.ion.Z ? atomOf(g.ion.Z) : null; if (!expl || !a) return expl === "none" ? "" : "";
    if (expl === "innerShell") return ringWhy(a, -a.valence, [U.ex_inner1, U.ex_inner2]); if (expl === "full") return ringWhy(a, L.capOf(a) - a.valence, [U.ex_full1, U.ex_full2]);
    return needSvg(a);
  }
  function drawPics() {
    const g = G(), m = modeNow(), svg = picSvg(); dirty = false;
    els.svgBox.innerHTML = svg; els.empty.hidden = !!svg; els.svgBox.hidden = !svg;
    els.svgBox.querySelectorAll(".abAt").forEach((n) => { const f = () => molClick(+n.dataset.i); n.addEventListener("click", f); n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
    els.empty.textContent = U["empty_" + m]; els.explBox.innerHTML = explSvg(); els.explBox.hidden = !els.explBox.innerHTML; els.msg.textContent = msg.text; els.msg.className = "abMsg " + (msg.text ? (msg.ok ? "ok" : "no") : "");
  }
  function render() {
    if (!els.root) return; const g = G(), m = modeNow(), off = !live() || blocked(), st = stepId();
    for (const z of L.ZS) { const c = $("abCell_" + z); if (!c) continue; const k = m === "ion" ? (L.ionCharge(atomOf(z)) !== null) : m === "salt" ? kindOfZ(z) !== "none" : !isMetalZ(z); c.classList.toggle("on", (m === "ion" && g.ion.Z === z) || (m === "salt" && (g.salt.c === z || g.salt.a === z))); c.style.opacity = k ? "" : ".4"; c.disabled = off; }
    els.modeRow.hidden = !(god() || st === "e" || st === "done"); for (const x of MODES) { const b = $("abMode_" + x); if (b) b.setAttribute("aria-pressed", String(m === x)); }
    els.ionTool.hidden = m !== "ion"; els.saltTool.hidden = m !== "salt"; els.shareTool.hidden = m !== "share"; els.recBtn.hidden = !(st === "e" || st === "done" || gate()) || m === "ion";
    const a = g.ion.Z ? atomOf(g.ion.Z) : null; els.loseBtn.disabled = off || !a; els.gainBtn.disabled = off || !a; els.addC.disabled = off; els.addA.disabled = off; els.addC.textContent = g.salt.c ? fmt(U.addC, { ion: L.ionText(atomOf(g.salt.c), L.ionCharge(atomOf(g.salt.c))) }) : U.addCx; els.addA.textContent = g.salt.a ? fmt(U.addA, { ion: L.ionText(atomOf(g.salt.a), L.ionCharge(atomOf(g.salt.a))) }) : U.addAx;
    els.shareBtn.disabled = off || g.sel.length < 2; els.clearBtn.disabled = off; els.saltClear.disabled = off; els.recBtn.disabled = off; els.help.disabled = !live() || !!g.lock; els.close.hidden = !!g.lock; drawPics();
    if (sigNow() !== sig) renderStep(); renderLock();
  }
  function renderLock() {
    const g = G(), Lk = g.lock, d = $("dlgNotebook"); if (!els.lock) return; els.lock.hidden = !Lk; if (d && !ctx.isDemo()) { if (Lk) d.setAttribute("data-gate", ""); else d.removeAttribute("data-gate"); }
    if (!Lk) { els.lock.dataset.at = ""; return; } if (els.lock.dataset.at === Lk.at) return; els.lock.dataset.at = Lk.at;
    els.lock.replaceChildren(...CK.lockScreen(Lk, { head: U.lockHead, miss: U.lockMiss, help: U.lockHelp, body: U.lockBody, word: U.unlockWord, wrong: U.pinWrong }, { pin: "abPin", go: "abPinGo", msg: "abPinMsg" }, () => tryUnlock(CK.todayCode())));
  }

  // ---------- step card ----------
  const sigNow = () => { const g = G(); return [stepId(), modeNow(), !!g.lock, redoType(), g.cp.ion.n, g.cp.formula.n, g.cp.cov.n, g.cp.ion.streak, g.cp.formula.streak, g.cp.cov.streak, cpNote && cpNote.text, g.rec.length, coachPage, g.coached.ion, g.coached.formula, g.coached.cov, g.showHow, g.findingDone, g.jump,
    JSON.stringify(g.ions), JSON.stringify(g.salts), JSON.stringify(g.named), JSON.stringify(g.mols), g.salt.nc + "." + g.salt.na + "." + g.salt.c + "." + g.salt.a, g.ion.Z + "." + g.ion.d, g.mol.atoms.length + "." + g.mol.bonds.length].join("|"); };
  const whyLine = (st) => (U["why_" + st] ? h("p", { class: "abWhy" }, U["why_" + st]) : null);
  const tick = (ok, t) => h("span", { class: "abTick" + (ok ? " on" : "") }, (ok ? "✔ " : "○ ") + t);
  function renderStep() {
    const g = G(), st = stepId(), rt = redoType(); if (!els.stepCard) return; const kids = [];
    const coachT = g.lock ? "" : rt && !g.coached[rt] ? rt : g.showHow;
    if (coachT) kids.push(...coachBody(coachT));
    else if (rt && !g.lock) kids.push(h("h3", {}, fmt(U.redoNote, { n: g.cp[rt].need })), ...cpBody(rt));
    else if (CP_OF[st]) kids.push(h("h3", {}, lab.steps[st]), whyLine(st), ...cpBody(CP_OF[st]));
    else if (st === "e") kids.push(...eBody());
    else if (st === "done") kids.push(h("h3", {}, lab.steps.done), h("p", {}, U.handNote), h("div", { class: "row" }, h("button", { id: "abHand", class: "primary", onclick: handIn }, U.handBtn)));
    else kids.push(h("h3", {}, lab.steps[st]), whyLine(st), ...partBody(st));
    if (st !== "done") kids.push(h("div", { class: "row", style: "margin-top:8px" }, els.help, h("span", { class: "abNote" }, U.helpNote)));
    if (god() && !ctx.isDemo()) kids.unshift(qaBar());
    els.stepCard.replaceChildren(...kids); sig = sigNow();
  }
  function partBody(st) {
    const g = G(), out = [h("p", { class: "abBig2" }, U["do_" + st])];
    if (st === "a1") out.push(tick(!!g.ions[12], U.tickMg));
    if (st === "a2") out.push(tick(!!g.ions[8], U.tickO));
    if (st === "b1") out.push(tick(!!g.salts["12-17"], U.tickMgCl2));
    if (st === "b2") {
      const s = g.salt, bal = s.c === 13 && s.a === 8 && L.saltState(atomOf(13), atomOf(8), s.nc, s.na).balanced, inp = h("input", { id: "abName", type: "text", class: "abNameIn", autocomplete: "off", value: g.name, "aria-label": U.nameLabel });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") nameGo(inp.value); }); out.push(tick(!!g.salts["13-8"], U.tickAl2O3), tick(!!g.named["13-8"], U.tickName));
      if (bal) out.push(h("div", { class: "row" }, U.nameLabel, inp, h("button", { id: "abNameGo", class: "primary", onclick: () => nameGo(inp.value) }, U.cpCheck)));
    }
    if (st === "c1") out.push(tick(!!g.mols.H2O, U.tickH2O), tick(!!g.mols.NH3, U.tickNH3));
    if (st === "c2") out.push(tick(!!g.mols.O2, U.tickO2), tick(!!g.mols.N2, U.tickN2));
    return out;
  }
  function coachBody(type) {
    const g = G(), pages = U["coach_" + type], pg = Math.min(coachPage, pages.length - 1), vis = h("div", { class: "abExpl", id: "abCoachPic", style: "max-width:460px;height:200px" });
    vis.innerHTML = type === "ion" ? (pg === 0 ? ionSvg(atomOf(12), 0) : pg === 1 ? ionSvg(atomOf(12), -2) : ionSvg(atomOf(8), 2)) : type === "formula" ? (pg === 0 ? saltSvg(atomOf(12), atomOf(17), 1, 1) : saltSvg(atomOf(12), atomOf(17), 1, 2)) : (pg === 0 ? molSvg({ atoms: [8, 1, 1], bonds: [] }, { noIds: true }) : molSvg(L.MOLS.H2O, { hideLone: pg === 1, noIds: true }));
    const last = pg === pages.length - 1, fin = () => { g.coached[type] = true; g.showHow = ""; ev("bb_coach_done", { type }); render(); changed(); };
    return [h("h3", {}, U.coachHead), h("p", { class: "abNote" }, fmt(U.coachNote, { n: g.cp[type].need })), vis, h("p", { class: "abBig2", id: "abCoachText" }, pages[pg]), h("div", { class: "row" }, pg > 0 ? h("button", { id: "abCoachBack", onclick: () => { coachPage--; sig = ""; render(); } }, U.backWord) : null, last ? h("button", { id: "abCoachGo", class: "primary", onclick: fin }, U.coachGo) : h("button", { id: "abCoachNext", class: "primary", onclick: () => { coachPage++; sig = ""; render(); } }, U.nextBtn))];
  }
  function cpBody(type) {
    const g = G(), t = g.cp[type], item = qOf(type), out = [];
    if (cpNote && cpNote.type === type) out.push(h("p", { class: "abPM " + (cpNote.ok ? "ok" : "no"), role: "status" }, cpNote.text));
    out.push(h("p", { class: "abNote" }, fmt(U.cpRow, { s: t.streak, n: t.need })));
    const trail = (() => { let n = 0; for (let i = t.att.length - 1; i >= 0 && !t.att[i].ok; i--) n++; return n; })();
    if (trail >= 2) out.push(h("button", { id: "abShowHow", type: "button", onclick: () => { g.showHow = type; coachPage = 0; ev("bb_show_how", { type }); sig = ""; render(); } }, U.showHow));
    const num = (id, label) => { const i = h("input", { id, type: "text", inputmode: "numeric", autocomplete: "off", style: "width:3.5em", "aria-label": label }); return i; };
    if (type === "ion") {
      const a = atomOf(item.Z), n = num("abIonN", U.chargeNum), sg = ["+", "-"].map((s) => h("button", { type: "button", class: "abCard", id: "abSign_" + (s === "+" ? "plus" : "minus"), "aria-pressed": String(g.cpPick.sign === s), onclick: () => { g.cpPick.sign = s; ["+", "-"].forEach((x) => { const e = $("abSign_" + (x === "+" ? "plus" : "minus")); if (e) e.setAttribute("aria-pressed", String(g.cpPick.sign === x)); }); } }, s === "+" ? "+" : "−"));
      const go = () => submit("ion", { sign: g.cpPick.sign, n: n.value }); n.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      const pic = h("div", { class: "abExpl", style: "max-width:300px;height:150px" }); pic.innerHTML = svgWrap(atomG(a.rings, 75, 75, a.rings.length > 3 ? 0.55 : 0.7, { Z: a.Z }), a.name, 150, 150);
      out.push(h("div", { class: "row", style: "align-items:flex-start" }, pic, h("div", {}, h("p", {}, fmt(U.cpIonQ, { name: cap1(a.name), v: a.valence })), h("div", { class: "row" }, U.chargeWord, ...sg, n), h("button", { id: "abCheck", class: "primary", onclick: go }, U.cpCheck))));
    } else if (type === "formula") {
      const c = atomOf(item.C), an = atomOf(item.A), x = num("abFx", U.subCat), y = num("abFy", U.subAn), go = () => submit("formula", { x: x.value, y: y.value }); y.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      out.push(h("p", {}, fmt(U.cpFormQ, { c: L.ionText(c, L.ionCharge(c)), a: L.ionText(an, L.ionCharge(an)), cn: c.name, an: an.name })), h("div", { class: "row abBig" }, c.sym, x, an.sym, y), h("p", { class: "abNote" }, U.cpFormNote), h("button", { id: "abCheck", class: "primary", onclick: go }, U.cpCheck));
    } else {
      const m = L.MOLS[item.mol], n = num("abCovN", U.countNum), kinds = ["single", "double", "triple"], pic = h("div", { class: "abExpl", id: "abCkMol", style: "max-width:380px;height:170px" });
      pic.innerHTML = molSvg(item.ask === "lone" ? { atoms: m.atoms, bonds: m.bonds } : { atoms: m.atoms.slice(0, 2), bonds: [] }, { hideLone: item.ask === "lone", alt: m.f, noIds: true });
      const kb = item.ask === "shared" ? kinds.map((k) => h("button", { type: "button", class: "abCard", id: "abKind_" + k, "aria-pressed": String(g.cpPick.kind === k), onclick: () => { g.cpPick.kind = k; kinds.forEach((x) => { const e = $("abKind_" + x); if (e) e.setAttribute("aria-pressed", String(g.cpPick.kind === x)); }); } }, U["bond_" + k])) : [];
      const go = () => submit("cov", item.ask === "lone" ? { n: n.value } : { n: n.value, kind: g.cpPick.kind }); n.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
      out.push(h("p", {}, item.ask === "lone" ? fmt(U.cpLoneQ, { f: m.f, name: m.name, el: atomOf(item.Z).name }) : fmt(U.cpSharedQ, { f: m.f, el: atomOf(m.atoms[0]).name, el2: atomOf(m.atoms[1]).name })), h("div", { class: "row", style: "align-items:flex-start" }, pic, h("div", {}, h("div", { class: "row" }, item.ask === "lone" ? U.loneWord : U.sharedWord, n), h("div", { class: "abOpt" }, ...kb), h("button", { id: "abCheck", class: "primary", onclick: go }, U.cpCheck))));
    }
    return out;
  }
  const fitbText = (f) => [`In ${f.i1 || "___"} the total positive charge is ${f.p1 || "___"} and the total negative charge is ${f.n1 || "___"}, so the charges cancel.`, `In ${f.m2 || "___"} the ${f.a2 || "___"} atom has ${f.l2 === "" ? "___" : f.l2} lone pairs.`, `${f.m3 || "___"} has a ${f.k3 || "___"} bond: ${f.o3 || "___"} pairs of electrons are shared between two atoms.`];
  function eBody() {
    const g = G(), gl = goals(), out = [h("h3", {}, lab.steps.e), whyLine("e")];
    out.push(h("p", { class: "abBig2" }, U.do_e), h("p", {}, tick(gl.ionic, U.goalIonic), tick(gl.uneven, U.goalUneven), tick(gl.single, U.goalSingle), tick(gl.multiple, U.goalMultiple)));
    out.push(h("table", { class: "abNb", id: "abNotebook" }, h("tr", {}, ...U.nbHead.map((t) => h("th", {}, t))), ...g.rec.map((r) => h("tr", {}, h("td", {}, r.kind === "ionic" ? U.kindIonic : U.kindCov), h("td", {}, r.formula), h("td", {}, r.kind === "ionic" ? `+${r.pos}, −${r.neg}` : `lone pairs: ${Object.entries(r.lone).map(([k, v]) => k + " " + v).join(", ")}`), h("td", {}, r.kind === "ionic" ? "–" : U["bond_" + L.KIND_OF[r.maxOrder]])))));
    const ions = g.rec.filter((r) => r.kind === "ionic"), covs = g.rec.filter((r) => r.kind === "cov"), multi = covs.filter((r) => r.maxOrder >= 2), nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [String(n), String(n)]);
    const ticks = h("p", { id: "abFitbTicks" }), fin = h("button", { id: "abFinish", class: "primary", onclick: () => { if (!L.fitbCheck(g.rec, g.fitb).ok || !Object.values(goals()).every(Boolean)) return; g.finding = fitbText(g.fitb).join(" "); g.findingDone = true; ev("bb_finding", { fitb: g.fitb }); render(); changed(); } }, U.finishBtn);
    const upd = () => { const c = L.fitbCheck(g.rec, g.fitb), set = (ks) => ks.every((q) => g.fitb[q] !== ""); ticks.replaceChildren(tick(c.s1, U.s1Name), tick(c.s2, U.s2Name), tick(c.s3, U.s3Name), ...(!c.ok && set(["i1", "p1", "n1"]) && set(["m2", "a2", "l2"]) && set(["m3", "k3", "o3"]) ? [h("span", { class: "abNote" }, " " + U.fitbCheckHint)] : [])); fin.disabled = !(c.ok && Object.values(goals()).every(Boolean)); };
    const sel = (k, opts) => { const e = h("select", { id: "abF_" + k, "aria-label": k }, h("option", { value: "" }, "…"), ...opts.map(([v, t]) => h("option", { value: v }, t))); e.value = g.fitb[k] || ""; e.addEventListener("change", () => { g.fitb[k] = e.value; upd(); changed(); }); return e; };
    const fo = (rs) => rs.map((r) => [r.formula, r.formula]), els2 = [...new Set(covs.flatMap((r) => Object.keys(r.lone)))].map((s) => [s, s]);
    out.push(h("h3", { style: "margin-top:8px" }, U.findingHead), h("p", { class: "abNote" }, U.findingAsk),
      h("p", { class: "abFitb" }, "In ", sel("i1", fo(ions)), " the total positive charge is ", sel("p1", nums), " and the total negative charge is ", sel("n1", nums), ", so the charges cancel."),
      h("p", { class: "abFitb" }, "In ", sel("m2", fo(covs)), " the ", sel("a2", els2), " atom has ", sel("l2", nums), " lone pairs."),
      h("p", { class: "abFitb" }, sel("m3", fo(multi)), " has a ", sel("k3", [["double", "double"], ["triple", "triple"]]), " bond: ", sel("o3", nums), " pairs of electrons are shared between two atoms."), ticks, h("div", { class: "row" }, fin)); upd(); return out;
  }
  // teacher key only: jump to any part, or step through a checkpoint's questions with the answer shown, to QA each section and question type
  function jump(id) {
    const g = G(), f = fresh(); g.jump = STEPS.includes(id) ? id : ""; if (CP_OF[id]) { g.cp[CP_OF[id]] = CK.track(); g.lock = null; g.cpPick = { sign: "" }; }
    if (id === "e") { g.findingDone = false; g.fitb = f.fitb; } if (MODE_OF[id]) { g.mode = MODE_OF[id]; g.ion = { Z: 0, d: 0 }; g.salt = { c: 0, a: 0, nc: 0, na: 0 }; g.mol = { atoms: [], bonds: [] }; g.sel = []; g.name = ""; } coachPage = 0; say2(""); render(); changed();
  }
  function qaBar() {
    const g = G(), sel = h("select", { id: "abJump", "aria-label": "Jump to part" }, h("option", { value: "" }, "Follow the lab"), ...STEPS.map((id) => h("option", { value: id }, (lab.steps[id] || id).slice(0, 46))));
    sel.value = g.jump || ""; sel.addEventListener("change", () => jump(sel.value));
    const nxt = h("button", { id: "abNextPart", type: "button", onclick: () => { const i = STEPS.indexOf(g.jump || stepId()); jump(STEPS[Math.min(i + 1, STEPS.length - 1)]); } }, "Next part ▶"), t0 = CP_OF[stepId()], step = (d) => () => { g.cp[t0].n = Math.max(0, g.cp[t0].n + d); dirty = true; render(); };
    const ans = t0 ? (() => { try { return JSON.stringify(qOf(t0).ans ?? "").replace(/"/g, "").slice(0, 70); } catch { return ""; } })() : "";
    const nq = t0 ? [h("button", { id: "abPrevQ", type: "button", onclick: step(-1) }, "◀ Question"), h("b", { id: "abQNo" }, "#" + (g.cp[t0].n + 1)), h("button", { id: "abNewQ", type: "button", onclick: step(1) }, "Question ▶"), h("span", { id: "abQAns", style: "opacity:.8" }, "Answer: " + ans)] : [];
    return h("div", { id: "abQa", class: "row", style: "background:#fff3c4;color:#1e2630;border-radius:8px;padding:4px 8px;margin-bottom:6px;font-size:12px;gap:6px" }, "Teacher QA:", sel, nxt, ...nq);
  }

  // ---------- build ----------
  function build() {
    if (!styleOn) { styleOn = true; document.head.append(h("style", {}, CSS)); }
    els.svgBox = h("div", { id: "abPic" }); els.empty = h("div", { class: "abEmpty" }); els.picBox = h("div", { class: "abPicBox" }, els.empty, els.svgBox);
    els.msg = h("p", { class: "abMsg", id: "abMsg", role: "status" }); els.explBox = h("div", { id: "abExpl", class: "abExpl", style: "height:110px;max-width:430px", hidden: "" });
    els.modeRow = h("div", { class: "abRow", id: "abMode" }, U.modeHead, ...MODES.map((m) => h("button", { id: "abMode_" + m, type: "button", onclick: () => setMode(m) }, U["mode_" + m])));
    els.loseBtn = h("button", { id: "abLose", class: "primary", onclick: () => ionGo(-1) }, U.loseBtn); els.gainBtn = h("button", { id: "abGain", class: "primary", onclick: () => ionGo(1) }, U.gainBtn);
    els.ionTool = h("div", { class: "abTool" }, h("h3", {}, U.ionHead), h("p", { class: "abNote" }, U.ionNote), h("div", { class: "abRow" }, els.loseBtn, els.gainBtn));
    els.addC = h("button", { id: "abAddC", class: "primary", onclick: () => saltAdd("c") }, ""); els.addA = h("button", { id: "abAddA", class: "primary", onclick: () => saltAdd("a") }, ""); els.saltClear = h("button", { id: "abSaltClear", onclick: saltClear }, U.clearBtn);
    els.saltTool = h("div", { class: "abTool" }, h("h3", {}, U.saltHead), h("p", { class: "abNote" }, U.saltNote), h("div", { class: "abRow" }, els.addC, els.addA, els.saltClear));
    els.shareBtn = h("button", { id: "abShare", class: "primary", onclick: shareGo }, U.shareBtn); els.clearBtn = h("button", { id: "abMolClear", onclick: molClear }, U.clearBtn);
    els.shareTool = h("div", { class: "abTool" }, h("h3", {}, U.shareHead), h("p", { class: "abNote" }, U.shareNote), h("div", { class: "abRow" }, els.shareBtn, els.clearBtn));
    els.recBtn = h("button", { id: "abRecBtn", title: U.recNote, onclick: recordRow }, U.recBtn);
    els.help = h("button", { id: "abHelp", onclick: helpNow }, U.helpBtn); els.stepCard = h("div", { id: "abStep", class: "abStep" }); els.lock = h("div", { id: "abLock", class: "abLock", hidden: "" });
    els.close = h("button", { class: "x", "data-close": "", style: "position:absolute;right:0;top:-8px;z-index:4" }, U.closeWord);
    const gs = [1, 2, 13, 14, 15, 16, 17, 18], cell = (z) => h("button", { id: "abCell_" + z, type: "button", title: atomOf(z).name, onclick: () => pick(z) }, h("b", {}, L.SYM[z]), h("small", {}, z));
    const rowOf = (label, zs) => [h("span", { class: "pl" }, label), ...gs.map((gp) => { const z = zs.find((q) => atomOf(q).group === gp); return z ? cell(z) : h("span", {}); })];
    const tab = h("div", { class: "abTab", id: "abGrid" }, h("span", {}), ...gs.map((gp) => h("span", { class: "gl" }, gp)), ...rowOf(1, [1]), ...rowOf(2, [3, 6, 7, 8, 9]), ...rowOf(3, [11, 12, 13, 15, 16, 17]), ...rowOf(4, [19, 20]));
    els.root = h("div", { class: "abRoot" }, els.close, h("div", { class: "abLeft" }, h("h3", {}, U.tableHead), els.modeRow, tab, els.ionTool, els.saltTool, els.shareTool, h("div", { class: "abRow" }, els.recBtn)),
      h("div", { class: "abMain" }, els.picBox, els.msg, els.explBox), els.stepCard, els.lock);
    els.root.addEventListener("mouseover", (e) => { if (e.target.closest && e.target.closest("#abHelp") && !G().hovHelp) { G().hovHelp = true; changed(); } });
    return els.root;
  }
  const sheet = build();
  function step() { if (G() !== lastG) { lastG = G(); cpNote = null; msg = { text: "", ok: true }; expl = ""; flash = -1; ensureLockMirror(); sig = ""; dirty = true; render(); } }
  function refresh() {
    if (!els.root || !live()) return; ensureLockMirror(); render(); if (G().lock && !ctx.isDemo() && !god() && S.stage === "lab" && !isOpen()) ctx.openNotebook("bench");
    const b = $("btnNotebook"); if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = "⚛ Bond bench";
  }
  const station = (t) => { if (t.id !== "pull_rig") return false; ev("bb_open", { at: t.id }); ctx.openNotebook("bench"); say(U.stepUp); render(); return true; };

  // ---------- intro, cards, guide ----------
  function renderIntro(box, c) {
    const key = (k, t) => h("tr", {}, h("td", {}, h("kbd", {}, k)), h("td", {}, t)), name = h("input", { id: "student", type: "text", autocomplete: "name", style: "width:18em", placeholder: "First and last name" });
    const go = h("button", { id: "introGo", class: "primary", disabled: true, onclick: () => c.onIntroDone(name.value.trim()) }, "Start the pre-lab →");
    name.addEventListener("input", () => { go.disabled = name.value.trim().length < 3; }); if (c.S.student) { name.value = c.S.student; go.disabled = name.value.trim().length < 3; }
    box.replaceChildren(h("h2", {}, lab.title), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, h("div", { style: "width:300px;height:130px" }, Object.assign(h("div", { style: "width:100%;height:100%" }), { innerHTML: molSvg({ atoms: [8, 1, 1], bonds: [] }, { alt: "Oxygen and two hydrogens, not yet joined", noIds: true }) })), h("div", {}, h("h3", {}, lab.hook.ask), h("p", {}, lab.intro), h("ol", {}, lab.introSteps.map((t) => h("li", {}, t))))),
      h("table", { class: "keys" }, ...lab.keyRows.map(([k, t]) => key(k, t))), h("label", { style: "display:block;margin:12px 0" }, "Your name ", name), h("div", { class: "controls foot" }, h("button", { id: "introDemo", onclick: c.onDemo }, "▶ Watch the demo"), go));
  }
  function cardPic(id) { const d = h("div", { style: "width:300px;height:180px" }); d.innerHTML = id === "ion" ? ionSvg(atomOf(12), -2) : id === "salt" ? saltSvg(atomOf(12), atomOf(17), 1, 2) : molSvg(L.MOLS.H2O, { noIds: true }); return d; }
  function renderPrelab(box, c) {
    let i = 0; const cards = lab.cards, draw = () => { const cd = cards[i]; box.replaceChildren(h("h2", {}, `${cd.term}`), h("div", { class: "row", style: "align-items:flex-start;gap:18px" }, cardPic(cd.id), h("p", { style: "max-width:30em;font-size:17px" }, cd.body)),
      h("div", { class: "controls foot" }, h("button", { id: "cardBack", disabled: i === 0, onclick: () => { i--; draw(); } }, "Back"), i < cards.length - 1 ? h("button", { id: "cardNext", class: "primary", onclick: () => { i++; if (!c.S.demo) log.add("bb_card", { card: cards[i].id }); draw(); } }, "Next") : h("button", { id: "cardDone", class: "primary", onclick: () => c.onPrelabDone() }, "Enter the lab →"))); }; draw();
  }
  // Arrows: the walk in, then each control the first time it is needed.
  function guide(id) {
    const E2 = (e, x) => (e ? ["el", e, x] : null), open = isOpen(), g = G(), btn = $("btnNotebook"), st = stepId(); if (id === "door") return ["tile", "door", A.door]; if (id === "bench") return ["tile", "pull_rig", A.bench]; if (!open) return E2(btn, A.open); if (g.lock) return null;
    const nextAtom = (want) => { const have = g.mol.atoms; return have.length < want.length ? E2($("abCell_" + want[have.length]), fmt(A.addAtom, { sym: L.SYM[want[have.length]] })) : null; };
    const shareGuide = (want) => { const r = nextAtom(want); if (r) return r; const need = g.mol.atoms.findIndex((_, i) => i > 0 && L.freeOf(g.mol, i) > 0); if (need < 0 || L.molComplete(g.mol)) return null; if (!g.sel.includes(0)) return E2($("abMolAtom_0"), A.selCentral); if (!g.sel.includes(need)) return E2($("abMolAtom_" + need), A.selPartner); return E2($("abShare"), A.share); };
    switch (id) {
      case "a_ion12": return g.ion.Z !== 12 ? E2($("abCell_12"), A.pickMg) : E2($("abLose"), A.lose);
      case "a_ion8": return g.ion.Z !== 8 ? E2($("abCell_8"), A.pickO) : E2($("abGain"), A.gain);
      case "cp1": case "cp2": case "cp3": return st === id ? E2($("abCheck") || $("abStep"), A.check) : null;
      case "b_mgcl2": return g.salt.c !== 12 ? E2($("abCell_12"), A.pickMg) : g.salt.a !== 17 ? E2($("abCell_17"), A.pickCl) : g.salt.nc < 1 ? E2($("abAddC"), A.addC) : E2($("abAddA"), A.addA);
      case "b_al2o3": return g.salt.c !== 13 ? E2($("abCell_13"), A.pickAl) : g.salt.a !== 8 ? E2($("abCell_8"), A.pickO) : g.salt.nc < 2 ? E2($("abAddC"), A.addC) : g.salt.na < 3 ? E2($("abAddA"), A.addA) : E2($("abName"), A.name);
      case "c_h2o_nh3": return shareGuide(g.mols.H2O ? [7, 1, 1, 1] : [8, 1, 1]);
      case "c_o2_n2": return shareGuide(g.mols.O2 ? [7, 7] : [8, 8]);
      case "e_goals": return st === "e" ? E2($("abRecBtn"), A.rec) : null;
    }
    return null;
  }
  // ---------- key, record ----------
  const tr = (th, ...tds) => h("tr", {}, h("th", {}, th), ...tds.map((t) => h("td", {}, t)));
  function key() {
    const rows = [], a = Math.round(LEN * 0.25), b = Math.round(LEN * 0.5), c = Math.round(LEN * 0.8);
    rows.push(tr(`Timing (this run is ${LEN} minutes; change it with ?min=NN on the address)`, h("ol", {}, [`0 to 3: intro, three cards, walk in.`, `3 to ${a}: Part A (Mg²⁺ and O²⁻) and Checkpoint 1 (ion charge).`, `${a} to ${b}: Part B (MgCl₂, Al₂O₃ and its name) and Checkpoint 2 (formula).`, `${b} to ${c}: Part C (H₂O, NH₃), Part D (O₂, N₂) and Checkpoint 3 (lone pairs, shared pairs).`, `${c} to ${LEN}: Part E sandbox and the finding.`, `There is no huddle: the checkpoints are the concept checks. The paper practice the next day is the graded record.`].map((t) => h("li", {}, t)))));
    rows.push(tr("Part A", "Lose takes an outer electron from a metal and stops after its valence electrons (the next electron would come from a full inner shell). Gain adds one to a nonmetal until the outer shell has 8. Pressing the wrong move (a metal gaining, a nonmetal losing) shows the two counts side by side: atoms make the smaller move. The table shows protons (never change), electrons and charge."));
    rows.push(tr("Part B", "Pick a metal and a nonmetal, then add each ion. The picture totals the positive and negative charge and says when it is balanced. 2 Na⁺ and 2 Cl⁻ cancel but are not in the smallest numbers: only NaCl counts. Part B ends by typing the name (aluminum oxide): metal name, then the nonmetal stem with -ide, and no subscripts in the name."));
    rows.push(tr("Parts C and D", "Click the periodic-table atoms to put them on the bench (the first atom is the central one), click two atoms in the picture and press Share a pair. Each atom's \"free\" count is its unpaired electrons not yet shared. Pressing again on the same two atoms makes a double or triple bond. An atom with free 0 blocks the press and the picture flags it. Lone pairs are the pairs each atom already has: 3 for F and Cl, 2 for O and S, 1 for N and P, 0 for C."));
    rows.push(tr("Checkpoints", "1 ion: the sign and the number (the charge of the ion the atom makes). 2 formula: the subscripts for the metal and the nonmetal. 3 cov: lone pairs on the central atom of a molecule, or the number of shared pairs and the bond name for O₂, N₂ and CO₂. Three right in a row passes each. A miss shows a hint about what the student did, then a new question. Three misses in a row, or I need the teacher, locks the screen; the first unlock opens a worked example, then needs 4 fresh right."));
    rows.push(tr("Unlock code", `Type today's unlock code on the student's screen (the "Unlock any locked student" code on the teacher pages; today it is ${CK.todayCode()}).`));
    rows.push(tr("Part E goals", "Record two different ionic compounds (one with a subscript above 1), a molecule with only single bonds, and a molecule with a double or triple bond. The finding is three fill-in sentences read from the notebook rows."));
    rows.push(tr("Simplifications", h("ul", {}, ["Atoms H and Li to Ca only; no bromine, no d block, no polyatomic ions, no ions with variable charge.", "Carbon and hydrogen never make ions here. Metals never share.", "Molecules are drawn flat with the central atom in the middle; no shapes.", "Every ion and molecule the lab asks for is a whole-number case; none needs a charge above 3."])));
    for (const t of L.CK_TYPES) rows.push(tr(`Checkpoint ${t}`, [0, 1, 2].map((n) => { const it = L.question(t, n, seed()); return t === "ion" ? `${L.SYM[it.Z]} → ${it.ans.n}${it.ans.sign === "+" ? "+" : "−"}` : t === "formula" ? `${L.SYM[it.C]} and ${L.SYM[it.A]} → ${L.formulaOf(atomOf(it.C), atomOf(it.A)).text}` : it.ask === "lone" ? `${L.MOLS[it.mol].f}: ${it.ans.n} lone pairs on ${L.SYM[it.Z]}` : `${L.MOLS[it.mol].f}: ${it.ans.n} shared, ${it.ans.kind}`; }).join(" | "), "First three variants for this student."));
    return rows;
  }
  function record(base) {
    const g = G(), cp = (t) => ({ passed: g.cp[t].passed, attempts: g.cp[t].att, unlocks: g.cp[t].unlocks, helps: g.cp[t].helps, redo: g.cp[t].redo });
    return { ...base, prelab: { cards: lab.cards.map((c) => c.id) }, submitted: g.handed, bondbuilder: { lengthMin: LEN, ions: g.ions, salts: g.salts, named: g.named, molecules: g.mols, checks: Object.fromEntries(L.CK_TYPES.map((t) => [t, cp(t)])), locks: g.locks, helps: g.helps, notebook: g.rec, finding: g.finding, fitb: g.fitb, findingOk: !!g.findingDone, coached: g.coached, handed: g.handed, step: stepId() } };
  }
  // ---------- the demo: walk in, make two ions, balance a compound, share pairs, a double bond, the checks ----------
  async function demo({ say, walk, wait: w0, api }) {
    const cap = (n, t, ms) => say(n, t, Math.max(ms * 1.5, t.split(" ").length * 380 + 2200)), wait = (ms) => w0(Math.round(ms * 1.1)), T0 = lab.demo, g = () => G(), pt = (sel, press = true) => api.point(sel, { press, wait });
    const set = (m, f) => { g().mode = m; f && f(); say2(""); render(); }; g().jump = "";
    await cap(1, T0[0], 5000);
    await cap(2, T0[1], 3000); await walk("UUUUUURRU"); api.keys("E"); api.interact(); await wait(2200);
    await cap(3, T0[2], 2800); await pt("#abCell_12"); G().ion = { Z: 12, d: 0 }; render(); await wait(1200); await pt("#abLose"); ionGo(-1); await wait(1600); await pt("#abLose"); ionGo(-1); await wait(2400);
    await cap(4, T0[3], 2800); await pt("#abCell_8"); G().ion = { Z: 8, d: 0 }; render(); await wait(900); await pt("#abGain"); ionGo(1); await wait(1500); await pt("#abGain"); ionGo(1); await wait(2400);
    await cap(5, T0[4], 2800); await pt("#abGain", false); ionGo(1); await wait(2600);
    G().ion = { Z: 12, d: 0 }; render(); await pt("#abLose", false);
    await cap(6, T0[5], 2800); set("salt", () => { G().salt = { c: 12, a: 17, nc: 0, na: 0 }; }); await pt("#abAddC"); saltAdd("c"); await wait(2000); await pt("#abAddA"); saltAdd("a"); await wait(2000); await pt("#abAddA"); saltAdd("a"); await wait(2800);
    await cap(7, T0[6], 2800); set("share", () => { G().mol = { atoms: [], bonds: [] }; G().sel = []; }); for (const z of [8, 1, 1]) { await pt("#abCell_" + z); pick(z); await wait(700); }
    await pt("#abMolAtom_0"); molClick(0); await pt("#abMolAtom_1"); molClick(1); await pt("#abShare"); shareGo(); await wait(1800); G().sel = []; await pt("#abMolAtom_0"); molClick(0); await pt("#abMolAtom_2"); molClick(2); await pt("#abShare"); shareGo(); await wait(2800);
    await cap(8, T0[7], 2800); set("share", () => { G().mol = { atoms: [8, 8], bonds: [] }; G().sel = []; }); await pt("#abMolAtom_0"); molClick(0); await pt("#abMolAtom_1"); molClick(1); await pt("#abShare"); shareGo(); await wait(1800); await pt("#abShare"); shareGo(); await wait(2800);
    await cap(9, T0[8], 3200); G().mol = { atoms: [], bonds: [] }; G().sel = []; set("ion", () => { G().ion = { Z: 0, d: 0 }; }); await wait(2600);
    api.closeNotebook(); await cap(10, T0[9], 5000);
  }
  const hooks = { reset() { msg = { text: "", ok: true }; expl = ""; cpNote = null; dirty = true; render(); }, pick, ionGo, saltAdd, saltClear, nameGo, molClick, shareGo, molClear, record: recordRow, setMode, jump, submit, helpNow, tryUnlock, setFitb(k, v) { G().fitb[k] = String(v); render(); },
    finish() { const g = G(); if (L.fitbCheck(g.rec, g.fitb).ok) { g.finding = fitbText(g.fitb).join(" "); g.findingDone = true; render(); } }, coachGo() { const g = G(); for (const t of L.CK_TYPES) g.coached[t] = true; g.showHow = ""; render(); }, question: qOf, state: G, stepId, handIn, len: LEN, renderStep: () => render() };
  return { bondbuilder: true, hooks: undefined, hk: hooks, sheet, step, refresh, draw: () => {}, station, canOpen: () => live(), showTab: () => {}, hintPicture: () => null, guide, key, print: () => [], record, questState, visible: () => true, unlocked: () => true,
    syncSources: () => {}, answered: () => [], evidence: () => [], recordComplete: () => true, renderPrelab, renderIntro, text: (k) => U[k] || "", holding: () => false, clock: { huddle1AtMin: 999, huddle2AtMin: 999 }, bottles: [], huddle: (n, hx) => hx.finish(), panel: () => ({ title: "", items: [] }),
    controls: h("div", { id: "abControls" }), demo };
}
