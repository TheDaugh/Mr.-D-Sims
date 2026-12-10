// Lab 8 (the Bond Builder, Unit 4 days 4, 5 and 7, college prep): the pure parts. Nothing here draws; bondbuilder.js does.
// Atoms: H and Li to Ca (the Atom Bench's table, plus hydrogen). No d block, no polyatomic ions, no Br: the unit's examples all work with Cl, O, S, N, P, F.
import { atom as atomRaw, hash, dotsCanonical } from "./atombench-lab.js";

export { hash, dotsCanonical };
export const ZS = [1, 3, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 19, 20];
export const SYM = { 1: "H", 3: "Li", 6: "C", 7: "N", 8: "O", 9: "F", 11: "Na", 12: "Mg", 13: "Al", 15: "P", 16: "S", 17: "Cl", 19: "K", 20: "Ca" };
export const atom = (Z) => (Z === 1 ? { Z: 1, sym: "H", name: "hydrogen", rings: [1], n: 1, period: 1, valence: 1, group: 1, en: 2.2, r: 53 } : atomRaw(Z));
export const capOf = (a) => (a.n === 1 ? 2 : 8);   // the first ring holds 2; the others fill to 8 (the octet)
export const isMetal = (a) => a.Z !== 1 && [1, 2, 13].includes(a.group);
export const unp = (a) => (a.valence <= 4 ? a.valence : 8 - a.valence);   // unpaired valence electrons: the number of bonds the atom makes
export const lonePairs = (a) => (a.valence - unp(a)) / 2;                    // pairs it already has before it bonds
const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
export const sub = (n) => (n > 1 ? String(n).split("").map((d) => SUB[+d]).join("") : "");
export const chargeText = (q) => (q === 0 ? "0" : Math.abs(q) + (q > 0 ? "+" : "−"));
export const ionText = (a, q) => a.sym + (q === 0 ? "" : (Math.abs(q) === 1 ? "" : String(Math.abs(q)).split("").map((d) => SUP[+d]).join("")) + (q > 0 ? "⁺" : "⁻"));

// ---------- Part A: ions ----------
export const CATIONS = [3, 11, 19, 12, 20, 13], ANIONS = [7, 15, 8, 16, 9, 17];
export const ionCharge = (a) => (CATIONS.includes(a.Z) ? a.valence : ANIONS.includes(a.Z) ? -(8 - a.valence) : null);   // null: this atom does not make an ion (C, H, noble gases)
export function ionRings(a, d) {   // d electrons gained (positive) or lost (negative) from the outer ring
  const r = a.rings.slice();
  if (d < 0) { for (let i = 0; i < -d; i++) { r[r.length - 1]--; if (!r[r.length - 1]) r.pop(); } } else if (d > 0) r[r.length - 1] += d;
  return r;
}
// One press. dir -1 loses an electron, +1 gains one. Returns { d } or { why } (the reason it is blocked, shown as a picture and a line).
export function ionStep(a, d, dir) {
  if (ionCharge(a) === null) return { why: "neither" };
  const r = ionRings(a, d), room = capOf(a) - r[r.length - 1];
  if (dir < 0) { if (!isMetal(a)) return { why: "nonmetalLose" }; if (-d >= a.valence) return { why: "innerShell" }; return { d: d - 1 }; }
  if (isMetal(a)) return { why: "metalGain" }; if (room <= 0) return { why: "full" }; return { d: d + 1 };
}
export const ionDone = (a, d) => { const q = ionCharge(a); return q !== null && d !== 0 && -d === q; };   // reached the octet (or lost the whole outer ring) the way the atom goes
export const readout = (a, d) => ({ protons: a.Z, electrons: a.Z + d, charge: -d });

// ---------- Part B: ionic formulas ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export function formulaOf(cat, an) { const qc = ionCharge(cat), qa = -ionCharge(an), g = gcd(qc, qa), x = qa / g, y = qc / g; return { x, y, text: cat.sym + sub(x) + an.sym + sub(y) }; }
const ANION_NAME = { 7: "nitride", 15: "phosphide", 8: "oxide", 16: "sulfide", 9: "fluoride", 17: "chloride" };
export const nameOf = (cat, an) => `${cat.name} ${ANION_NAME[an.Z]}`;
export function saltState(cat, an, nc, na) {
  const qc = ionCharge(cat), qa = -ionCharge(an), pos = nc * qc, neg = na * qa, f = formulaOf(cat, an);
  return { pos, neg, balanced: nc > 0 && na > 0 && pos === neg, simplest: nc === f.x && na === f.y, f };
}

// ---------- Parts C and D: molecules ----------
// atoms: list of Z; bonds: [i, j, order]. The first atom listed is the central atom for molecules of three or more.
export const MOLS = {
  H2: { name: "hydrogen", f: "H₂", atoms: [1, 1], bonds: [[0, 1, 1]] }, HCl: { name: "hydrogen chloride", f: "HCl", atoms: [17, 1], bonds: [[0, 1, 1]] }, HF: { name: "hydrogen fluoride", f: "HF", atoms: [9, 1], bonds: [[0, 1, 1]] },
  F2: { name: "fluorine", f: "F₂", atoms: [9, 9], bonds: [[0, 1, 1]] }, Cl2: { name: "chlorine", f: "Cl₂", atoms: [17, 17], bonds: [[0, 1, 1]] },
  H2O: { name: "water", f: "H₂O", atoms: [8, 1, 1], bonds: [[0, 1, 1], [0, 2, 1]] }, H2S: { name: "hydrogen sulfide", f: "H₂S", atoms: [16, 1, 1], bonds: [[0, 1, 1], [0, 2, 1]] },
  NH3: { name: "ammonia", f: "NH₃", atoms: [7, 1, 1, 1], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }, PH3: { name: "phosphine", f: "PH₃", atoms: [15, 1, 1, 1], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  CH4: { name: "methane", f: "CH₄", atoms: [6, 1, 1, 1, 1], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  O2: { name: "oxygen", f: "O₂", atoms: [8, 8], bonds: [[0, 1, 2]] }, N2: { name: "nitrogen", f: "N₂", atoms: [7, 7], bonds: [[0, 1, 3]] }, CO2: { name: "carbon dioxide", f: "CO₂", atoms: [6, 8, 8], bonds: [[0, 1, 2], [0, 2, 2]] }
};
export const KIND_OF = { 1: "single", 2: "double", 3: "triple" };
export const centralIdx = (zs) => { let best = 0; zs.forEach((z, i) => { if (unp(atom(z)) > unp(atom(zs[best]))) best = i; }); return best; };
export const usedOf = (mol, i) => mol.bonds.reduce((s, [a, b, o]) => s + (a === i || b === i ? o : 0), 0);
export const freeOf = (mol, i) => unp(atom(mol.atoms[i])) - usedOf(mol, i);
// Add one shared pair between atoms i and j. Blocked (with the reason) when either atom has no unpaired electron left.
export function shareStep(mol, i, j) {
  if (i === j || i == null || j == null) return { why: "pick" };
  if (freeOf(mol, i) <= 0) return { why: "none", who: i }; if (freeOf(mol, j) <= 0) return { why: "none", who: j };
  const bonds = mol.bonds.map((b) => b.slice()), k = bonds.findIndex(([a, b]) => (a === i && b === j) || (a === j && b === i));
  if (k >= 0) bonds[k][2]++; else bonds.push([Math.min(i, j), Math.max(i, j), 1]);
  return { mol: { atoms: mol.atoms.slice(), bonds } };
}
const connected = (mol) => { const seen = new Set([0]); let grew = true; while (grew) { grew = false; for (const [a, b] of mol.bonds) if (seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); grew = true; } } return seen.size === mol.atoms.length; };
export const molComplete = (mol) => mol.atoms.length >= 2 && mol.atoms.every((_, i) => freeOf(mol, i) === 0) && connected(mol);
const sig = (mol) => mol.bonds.map(([a, b, o]) => [SYM[mol.atoms[a]], SYM[mol.atoms[b]]].sort().join("") + o).sort().join(",") + "|" + mol.atoms.map((z) => SYM[z]).sort().join("");
export const molId = (mol) => (molComplete(mol) ? Object.keys(MOLS).find((id) => sig(MOLS[id]) === sig(mol)) || null : null);
export const maxOrder = (mol) => Math.max(0, ...mol.bonds.map((b) => b[2]));

// ---------- checkpoints (shared rule: shared/virtual-lab/checkpoint.js). Three types, all generated ----------
export const CK_TYPES = ["ion", "formula", "cov"];
const ION_POOL = [3, 11, 19, 12, 20, 13, 7, 15, 8, 16, 9, 17];
const FORM_POOL = (() => { const o = []; for (const c of CATIONS) for (const a of ANIONS) o.push([c, a]); return o; })();
const LONE_POOL = ["HCl", "HF", "H2O", "H2S", "NH3", "PH3", "CH4"], SHARED_POOL = ["O2", "N2", "CO2"];
const pickIdx = (len, key, n) => { let prev = -1, i = 0; for (let k = 0; k <= n; k++) { i = hash(key + "|" + k) % len; if (i === prev) i = (i + 1) % len; prev = i; } return i; };
export function question(type, n, seed) {
  if (type === "ion") { const Z = ION_POOL[pickIdx(ION_POOL.length, seed + "|ck-ion", n)], q = ionCharge(atom(Z)); return { type, n, Z, ans: { sign: q > 0 ? "+" : "-", n: Math.abs(q) } }; }
  if (type === "formula") { const [c, a] = FORM_POOL[pickIdx(FORM_POOL.length, seed + "|ck-formula", n)], f = formulaOf(atom(c), atom(a)); return { type, n, C: c, A: a, ans: { x: f.x, y: f.y } }; }
  const useShared = hash(seed + "|covkind|" + n) % 3 === 0, id = useShared ? SHARED_POOL[pickIdx(SHARED_POOL.length, seed + "|ck-sh", n)] : LONE_POOL[pickIdx(LONE_POOL.length, seed + "|ck-lone", n)], m = MOLS[id];
  if (useShared) { const o = m.bonds[0][2]; return { type: "cov", n, mol: id, ask: "shared", ans: { n: o, kind: KIND_OF[o] } }; }
  const ci = centralIdx(m.atoms); return { type: "cov", n, mol: id, ask: "lone", Z: m.atoms[ci], ans: { n: lonePairs(atom(m.atoms[ci])) } };
}
const num = (v) => { const s = String(v ?? "").trim(); return s !== "" && /^\d+$/.test(s) ? Number(s) : NaN; };
export function gradeAnswer(item, att) {
  if (!att) return false;
  if (item.type === "ion") return att.sign === item.ans.sign && num(att.n) === item.ans.n;
  if (item.type === "formula") return num(att.x) === item.ans.x && num(att.y) === item.ans.y;
  return num(att.n) === item.ans.n && (item.ask === "lone" || att.kind === item.ans.kind);
}
// The hint's code. It points at what the student did, never gives the answer.
export function diagnose(item, att) {
  att = att || {};
  if (item.type === "ion") { const a = atom(item.Z); if (!att.sign) return "pick"; if (Number.isNaN(num(att.n))) return "num"; if (att.sign !== item.ans.sign) return "sign"; return num(att.n) === a.valence && !isMetal(a) ? "valence" : "count"; }
  if (item.type === "formula") {
    const x = num(att.x), y = num(att.y); if (Number.isNaN(x) || Number.isNaN(y)) return "num"; const qc = ionCharge(atom(item.C)), qa = -ionCharge(atom(item.A));
    if (x === item.ans.y && y === item.ans.x && x !== y) return "swapped"; if (x * qc !== y * qa) return x === 1 && y === 1 ? "ones" : "charges"; return "reduce";
  }
  if (Number.isNaN(num(att.n))) return "num";
  if (item.ask === "lone") return num(att.n) === atom(item.Z).valence ? "valence" : "lone";
  return num(att.n) === item.ans.n ? "kind" : "pairs";
}

// ---------- the sandbox notebook and the finding ----------
export function rowOfSalt(cat, an, nc, na) { const s = saltState(cat, an, nc, na); return { kind: "ionic", formula: s.f.text, cat: cat.Z, an: an.Z, x: nc, y: na, pos: s.pos, neg: s.neg }; }
export function rowOfMol(mol) {
  const id = molId(mol), m = MOLS[id], lone = {}; mol.atoms.forEach((z) => { lone[SYM[z]] = lonePairs(atom(z)); });
  return { kind: "cov", id, formula: m.f, name: m.name, atoms: [...new Set(mol.atoms.map((z) => SYM[z]))], lone, maxOrder: maxOrder(mol) };
}
export function sandboxGoals(rows) {
  const ion = rows.filter((r) => r.kind === "ionic"), cov = rows.filter((r) => r.kind === "cov");
  return { ionic: new Set(ion.map((r) => r.formula)).size >= 2, uneven: ion.some((r) => r.x > 1 || r.y > 1), single: cov.some((r) => r.maxOrder === 1), multiple: cov.some((r) => r.maxOrder >= 2) };
}
// f = { i1, p1, n1, m2, a2, l2, m3, k3, o3 }: "In [F] the total positive charge is [p] and the total negative charge is [n]"; "In [M] the [A] atom has [l] lone pairs"; "[M] has a [k] bond: [o] pairs are shared".
export function fitbCheck(rows, f) {
  const ion = rows.find((r) => r.kind === "ionic" && r.formula === f.i1), s1 = !!ion && Number(f.p1) === ion.pos && Number(f.n1) === ion.neg;
  const m2 = rows.find((r) => r.kind === "cov" && r.formula === f.m2), s2 = !!m2 && m2.lone[f.a2] !== undefined && f.l2 !== "" && Number(f.l2) === m2.lone[f.a2];
  const m3 = rows.find((r) => r.kind === "cov" && r.formula === f.m3), s3 = !!m3 && m3.maxOrder >= 2 && KIND_OF[m3.maxOrder] === f.k3 && Number(f.o3) === m3.maxOrder;
  return { s1, s2, s3, ok: s1 && s2 && s3 };
}
export function fitbSolve(rows) {
  const ion = rows.find((r) => r.kind === "ionic"), m2 = rows.find((r) => r.kind === "cov"), m3 = rows.find((r) => r.kind === "cov" && r.maxOrder >= 2);
  if (!ion || !m2 || !m3) return null; const a2 = Object.keys(m2.lone)[0];
  return { i1: ion.formula, p1: String(ion.pos), n1: String(ion.neg), m2: m2.formula, a2, l2: String(m2.lone[a2]), m3: m3.formula, k3: KIND_OF[m3.maxOrder], o3: String(m3.maxOrder) };
}
export const lengthOf = (lab, search) => { const q = Number(new URLSearchParams(search || "").get("min")); return q >= 8 && q <= 60 ? q : lab.lengthMin || 40; };
