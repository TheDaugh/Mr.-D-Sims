// Lab 7 (the Atom Bench, Unit 4 days 1 and 2, college prep): the pure parts. Nothing here draws; atombench.js does.
// Atoms Z = 3..20 (Li to Ca). Size, ionization energy and electronegativity are the same reference values as chemistry/unit-4-bonding/trends-data.js
// (a unit test compares them), shown only as bars, never as numbers. Rings are 2, 8, 8, then the fourth ring (no d block through Ca).
export const ZS = Array.from({ length: 18 }, (_, i) => i + 3);
export const hash = (s) => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
// Z: [symbol, name, radius pm, first ionization energy kJ/mol, Pauling electronegativity or null for a noble gas]
const RAW = {
  3: ["Li", "lithium", 145, 520.2, 0.98], 4: ["Be", "beryllium", 105, 899.5, 1.57], 5: ["B", "boron", 85, 800.6, 2.04], 6: ["C", "carbon", 70, 1086.5, 2.55],
  7: ["N", "nitrogen", 65, 1402.3, 3.04], 8: ["O", "oxygen", 60, 1313.9, 3.44], 9: ["F", "fluorine", 50, 1681.0, 3.98], 10: ["Ne", "neon", 38, 2080.7, null],
  11: ["Na", "sodium", 180, 495.8, 0.93], 12: ["Mg", "magnesium", 150, 737.7, 1.31], 13: ["Al", "aluminum", 125, 577.5, 1.61], 14: ["Si", "silicon", 110, 786.5, 1.90],
  15: ["P", "phosphorus", 100, 1011.8, 2.19], 16: ["S", "sulfur", 100, 999.6, 2.58], 17: ["Cl", "chlorine", 100, 1251.2, 3.16], 18: ["Ar", "argon", 71, 1520.6, null],
  19: ["K", "potassium", 220, 418.8, 0.82], 20: ["Ca", "calcium", 180, 589.8, 1.0]
};
export const SYM = Object.fromEntries(ZS.map((z) => [z, RAW[z][0]]));
export const CAP = [2, 8, 8, 8];   // most electrons a ring holds, ring 1 to 4
const R_MAX = 220, IE_MIN = 418.8, IE_MAX = 2080.7, EN_MAX = 3.98;
export function rings(Z) { let left = Z; const out = []; for (let i = 0; i < CAP.length && left > 0; i++) { const n = i === 3 ? left : Math.min([2, 8, 8][i], left); out.push(n); left -= n; } return out; }
export function atom(Z) {
  if (!RAW[Z]) throw new Error("Z out of scope: " + Z);
  const [sym, name, r, ie, en] = RAW[Z], rg = rings(Z), n = rg.length, valence = rg[n - 1];
  return { Z, sym, name, r, ie, en, rings: rg, n, period: n, valence, group: valence <= 2 ? valence : valence + 10 };
}
// ---------- the three readings (0..1 bars) ----------
export const sizeBar = (a) => a.r / R_MAX;
export const easeBar = (a) => 1 - (a.ie - IE_MIN) / (IE_MAX - IE_MIN);            // how easily the outer electron lets go
export const pullBar = (a) => (a.en == null ? null : a.en / EN_MAX);                // how hard it pulls on a shared electron; null: a noble gas does not
export const threshold = (a) => 0.04 + 0.96 * (1 - easeBar(a));                    // the tug level (0..1) at which the first outer electron leaves
export const tugLeaves = (a, level) => level >= threshold(a);
// ---------- the octet: moves that change the outer ring ----------
export const ringState = (rg) => { const n = rg.length, have = rg[n - 1], cap = CAP[n - 1]; return { n, have, cap, full: have === cap }; };
export function tug(a) { const r = a.rings.slice(); r[r.length - 1]--; if (!r[r.length - 1]) r.pop(); return r; }   // lose the outermost electron
export function addOne(a) { const n = a.rings.length; if (a.rings[n - 1] >= CAP[n - 1]) return null; const r = a.rings.slice(); r[n - 1]++; return r; }
export function toFull(a) { const cap = CAP[a.n - 1], gain = cap - a.valence, lose = a.valence; return { gain, lose, closer: !gain ? "none" : gain < lose ? "gain" : gain > lose ? "lose" : "either" }; }
// ---------- Lewis dot symbols (the unit's rule: one dot on each side, top right bottom left, then pair up starting at the top) ----------
export const SIDES = ["top", "right", "bottom", "left"];
export function dotsCanonical(v) { const c = [0, 0, 0, 0]; for (let i = 0; i < Math.min(v, 4); i++) c[i] = 1; for (let i = 0; i < v - 4; i++) c[i] = 2; return c; }
export const dotsTotal = (c) => c.reduce((a, b) => a + b, 0);
export const gradeDots = (v, c) => dotsTotal(c) === v && dotsCanonical(v).every((x, i) => x === c[i]);
export const diagnoseDots = (v, c) => (dotsTotal(c) < v ? "few" : dotsTotal(c) > v ? "many" : "rule");
export const unpaired = (v) => (v <= 4 ? v : 8 - v);
// ---------- pairs and trends ----------
export const pairKind = (a, b) => (a.period === b.period ? "period" : a.group === b.group ? "group" : "other");
export const PROPS = ["size", "pulls"];   // bigger / lets go of its outer electron more easily / pulls harder on a shared electron
// What the data says wins, or null for a tie or a noble gas on "pulls".
export function dataWinner(prop, a, b) {
  if (prop === "size") return a.r === b.r ? null : a.r > b.r ? a.Z : b.Z;
  if (prop === "lets") return a.ie === b.ie ? null : a.ie < b.ie ? a.Z : b.Z;
  if (a.en == null || b.en == null || a.en === b.en) return null; return a.en > b.en ? a.Z : b.Z;
}
// What the unit's two ideas say. Same group: more shells means bigger, lets go easier, pulls less. Same period: more protons on the same shell means smaller, holds harder, pulls more.
export function ruleWinner(prop, a, b) {
  const k = pairKind(a, b); if (k === "other") return null;
  const more = k === "group" ? (a.n > b.n ? a : b) : (a.Z > b.Z ? a : b), less = more === a ? b : a;
  return prop === "pulls" ? (k === "group" ? less : more).Z : less.Z === more.Z ? null : (k === "group" ? more : less).Z;
}
export const reasonOf = (a, b) => (pairKind(a, b) === "group" ? "shells" : "protons");   // the idea that decides the pair
const BIG = { size: (a, b) => Math.abs(a.r - b.r) >= 10, lets: (a, b) => Math.abs(a.ie - b.ie) / Math.max(a.ie, b.ie) >= 0.05, pulls: (a, b) => a.en != null && b.en != null && Math.abs(a.en - b.en) >= 0.25 };
// A pair is used in a question only when the two ideas and the data agree and the gap is easy to see. The dips at Be to B and N to O never become a question.
export const ruleAgrees = (prop, a, b) => { const w = dataWinner(prop, a, b); return w !== null && w === ruleWinner(prop, a, b) && BIG[prop](a, b); };
export const TREND_ITEMS = (() => { const out = []; for (const prop of PROPS) for (const x of ZS) for (const y of ZS) if (x < y) { const a = atom(x), b = atom(y); if (ruleAgrees(prop, a, b)) out.push({ prop, a: x, b: y }); } return out; })();
// ---------- checkpoints (shared rule: shared/virtual-lab/checkpoint.js). Three types, all generated, never the same question twice in a row ----------
export const CK_TYPES = ["trend", "dots", "bond"];
// ---------- electronegativity: the number, the difference, what the pair does (the unit's rule: a metal with a gap of 1.0 or more hands an electron over; two nonmetals share, evenly under 0.4) ----------
export const roleOf = (a) => (a.group === 18 ? "noble" : a.Z !== 5 && [1, 2, 13].includes(a.group) ? "metal" : "nonmetal");
export const bondDiff = (a, b) => Math.round(Math.abs(a.en - b.en) * 100) / 100;
export function bondKind(a, b) {
  const ra = roleOf(a), rb = roleOf(b); if (ra === "noble" || rb === "noble" || (ra === "metal" && rb === "metal")) return null;
  const d = bondDiff(a, b); if (ra === "metal" || rb === "metal") return d >= 1.0 ? "gives" : null; return d < 0.4 ? "even" : "uneven";
}
// Pairs used in a question sit well away from the 0.4 and 1.0 lines, so rounding never decides one.
export const BOND_ITEMS = (() => { const out = []; for (const x of ZS) for (const y of ZS) if (x < y) { const a = atom(x), b = atom(y), k = bondKind(a, b); if (!k) continue; const d = bondDiff(a, b), edge = k === "gives" ? 1.0 : 0.4; if (Math.abs(d - edge) >= 0.1) out.push([x, y]); } return out; })();
const DOT_POOL = ZS;
function pickIdx(len, key, n) { let prev = -1, i = 0; for (let k = 0; k <= n; k++) { i = hash(key + "|" + k) % len; if (i === prev) i = (i + 1) % len; prev = i; } return i; }
export function question(type, n, seed) {
  if (type === "trend") { const t = TREND_ITEMS[pickIdx(TREND_ITEMS.length, seed + "|ck-trend", n)], flip = hash(seed + "|flip|" + n) % 2 === 1, A = flip ? t.b : t.a, B = flip ? t.a : t.b;
    const win = dataWinner(t.prop, atom(A), atom(B)); return { type, n, prop: t.prop, A, B, kind: pairKind(atom(A), atom(B)), ans: { z: win, reason: reasonOf(atom(A), atom(B)) } }; }
  if (type === "dots") { const z = DOT_POOL[pickIdx(DOT_POOL.length, seed + "|ck-dots", n)], a = atom(z); return { type, n, Z: z, ans: dotsCanonical(a.valence) }; }
  const [x, y] = BOND_ITEMS[pickIdx(BOND_ITEMS.length, seed + "|ck-bond", n)], flip = hash(seed + "|bflip|" + n) % 2 === 1, A = flip ? y : x, B = flip ? x : y, a = atom(A), b = atom(B);
  return { type: "bond", n, A, B, ans: { diff: bondDiff(a, b), kind: bondKind(a, b) } };
}
export function gradeAnswer(item, att) {
  if (item.type === "trend") return !!att && att.z === item.ans.z && att.reason === item.ans.reason;
  if (item.type === "dots") return Array.isArray(att) && gradeDots(atom(item.Z).valence, att);
  const v = Number(String((att && att.diff) ?? "").trim()); return !!att && String(att.diff ?? "").trim() !== "" && Math.abs(v - item.ans.diff) < 0.015 && att.kind === item.ans.kind;
}
// The hint's code. It points at what the student did, never gives the answer.
export function diagnose(item, att) {
  if (item.type === "trend") { if (!att || !att.z) return "pick"; if (att.z !== item.ans.z) return "atom"; if (att.reason === "electrons") return "electrons"; return item.kind === "period" ? "sameShells" : "difShells"; }
  if (item.type === "dots") return diagnoseDots(atom(item.Z).valence, att || [0, 0, 0, 0]);
  const v = Number(String((att && att.diff) ?? "").trim()), a = atom(item.A), b = atom(item.B); if (!Number.isFinite(v) || String(att.diff).trim() === "") return "num";
  if (Math.abs(v - item.ans.diff) >= 0.015) return Math.abs(v - a.en) < 0.015 || Math.abs(v - b.en) < 0.015 ? "oneValue" : Math.abs(v - (a.en + b.en)) < 0.015 ? "added" : "diff";
  return att.kind ? "kind" : "pickKind";
}
// ---------- the sandbox notebook and the finding ----------
export const FINDING_WORDS = ["shell", "proton", "valence", "octet"];
export function findingCheck(text, rows) {
  const t = String(text || ""), words = Object.fromEntries(FINDING_WORDS.map((w) => [w, new RegExp(w, "i").test(t)]));
  const cites = (rows || []).some((r) => { const a = atom(r.Z); return new RegExp("\\b" + a.name + "\\b", "i").test(t) || new RegExp("\\b" + a.sym + "\\b").test(t); });
  const long = t.trim().split(/\s+/).filter(Boolean).length >= 15;
  return { words, cites, long, ok: cites && long && Object.values(words).every(Boolean) };
}
export const rowOf = (a, move) => ({ Z: a.Z, shells: a.n, protons: a.Z, valence: a.valence, size: +sizeBar(a).toFixed(2), en: a.en, pulls: pullBar(a) == null ? null : +pullBar(a).toFixed(2), closer: move || toFull(a).closer });
export function sandboxGoals(rows) {   // each goal is read from the notebook, never typed
  const zs = [...new Set(rows.map((r) => r.Z))].map(atom), by = (f) => { const m = {}; for (const a of zs) (m[f(a)] = m[f(a)] || []).push(a.Z); return Object.values(m); };
  return { group: by((a) => a.group).some((l) => l.length >= 2), period: by((a) => a.period).some((l) => l.length >= 2), lose: zs.some((a) => toFull(a).closer === "lose"), gain: zs.some((a) => toFull(a).closer === "gain") };
}
// Length is Ian's call per day: the lab's `lengthMin`, or ?min=NN on the address. The one huddle sits at the middle.
export const lengthOf = (lab, search) => { const q = Number(new URLSearchParams(search || "").get("min")); return q >= 8 && q <= 60 ? q : lab.lengthMin || 40; };

// The finding is fill-in-the-blank, graded against the student's own notebook. f = { a1, b1, w1, a2, b2, w2, z3, v3, d3 } (atom numbers as strings; w1 "shells" or "protons"; w2 "closer" or "farther"; d3 "gain" or "lose").
export const FITB_W1 = ["shells", "protons"], FITB_W2 = ["closer", "farther"];
export function fitbCheck(rows, f) {
  const at = (z) => { try { return z ? atom(Number(z)) : null; } catch { return null; } }, has = (z) => (rows || []).some((r) => String(r.Z) === String(z)), A1 = at(f.a1), B1 = at(f.b1), A2 = at(f.a2), B2 = at(f.b2), C = at(f.z3);
  const s1 = !!(A1 && B1 && A1.Z !== B1.Z && has(A1.Z) && has(B1.Z) && A1.r > B1.r && f.w1 === (A1.n > B1.n ? "shells" : "protons"));
  const s2 = !!(A2 && B2 && A2.en != null && B2.en != null && has(A2.Z) && has(B2.Z) && A2.en > B2.en && f.w2 === "closer");
  const s3 = !!(C && has(C.Z) && Number(f.v3) === C.valence && (f.d3 === toFull(C).closer || (toFull(C).closer === "either")));
  return { s1, s2, s3, ok: s1 && s2 && s3 };
}
export function fitbSolve(rows) {   // a correct fill for the notebook, or null (used by tests and the key)
  const zs = [...new Set((rows || []).map((r) => r.Z))].map(atom); let f = {};
  for (const a of zs) for (const b of zs) if (!f.a1 && a.r > b.r) f = { ...f, a1: String(a.Z), b1: String(b.Z), w1: a.n > b.n ? "shells" : "protons" };
  for (const a of zs) for (const b of zs) if (!f.a2 && a.en != null && b.en != null && a.en > b.en) f = { ...f, a2: String(a.Z), b2: String(b.Z), w2: "closer" };
  const c = zs.find((a) => ["gain", "lose"].includes(toFull(a).closer)); if (c) f = { ...f, z3: String(c.Z), v3: String(c.valence), d3: toFull(c).closer };
  return f.a1 && f.a2 && f.z3 ? f : null;
}
