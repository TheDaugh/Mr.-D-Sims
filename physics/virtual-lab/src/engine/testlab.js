// Lab 7 (the Materials Test Lab): the pure parts. Nothing here draws or touches the page.
// A new tech earns three sign-offs, one from the lead of each test rig:
//   A the friction tester (a pin pressed on a spinning disc; a force sensor on the arm reads friction), based on a pin-on-disc tester
//   B the bend rig (a metal bar on two supports, 2 N weights in the middle, a lever turns the bend into a needle on a dial, ×10)
//   C the hoist (a crate on a hook with a force sensor; hold, speed up, go steady, slow down)
// Each rig hides one fault a real tech must catch: a sensor that is not zeroed, a bar that stays bent after too much load, a lift that goes over the hoist's rating.
// The checkpoint questions are generated here (shared rule: shared/virtual-lab/checkpoint.js), so no two in a row are the same.
export const G = 9.8;
export const hash = (s) => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const pick = (pool, key) => pool[hash(key) % pool.length];
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
export const num = (s) => { const m = /-?\d+(?:\.\d+)?|-?\.\d+/.exec(String(s ?? "").replace(/,/g, "")); return m ? Number(m[0]) : NaN; };
const near = (v, w, rel = 0.03, abs = 0.02) => Number.isFinite(v) && Number.isFinite(w) && Math.abs(v - w) <= Math.max(rel * Math.abs(w), abs);

// Length is the lab's `lengthMin` or ?min=NN on the address (STANDARD.md).
export const lengthOf = (lab, search) => { const q = Number(new URLSearchParams(search || "").get("min")); return q >= 8 && q <= 60 ? q : lab.lengthMin || 40; };

// ---------- A: the friction tester ----------
export const MU_POOL = [0.25, 0.3, 0.35, 0.4, 0.45, 0.5];
export const pinMu = (seed) => pick(MU_POOL, seed + "|mu");
export const OFFSET = 0.4;                                     // N: the sensor reads this with nothing pressing until it is zeroed
export const ARM_KG = [0.5, 1.0, 1.5, 2.0];                    // weights on the arm
export const armN = (m) => r2(m * G);                          // the weight pressing the pin down
export const fricRead = (mu, m, zeroed) => r2(mu * m * G + (zeroed ? 0 : OFFSET));
export const muOk = (mu, typed) => near(num(typed), mu, 0.05, 0.01);
export function muHint(mu, typed) {
  const v = num(typed); if (!Number.isFinite(v)) return "num";
  if (near(v, 1 / mu, 0.06)) return "flip";                    // weight over friction
  if (near(v, mu * G, 0.06)) return "mass";                    // friction over mass, not weight
  return "rows";
}

// ---------- B: the bend rig ----------
export const BAR_K = [2.5, 3, 4, 5, 6, 8];                     // N per mm of bend at the middle; one bar per student
export const barK = (seed) => pick(BAR_K, seed + "|bar");
export const MAG = 10;                                         // the lever: the needle moves 10 mm for each 1 mm the bar bends
export const STEP_N = 2, MAX_W = 7, SAFE_W = 6;                // 2 N weights; past 6 of them (12 N) the bar stays bent
export const bendMm = (k, w) => r2((w * STEP_N) / k);         // how far the middle of the bar moves
export const dialMm = (k, w) => r1(MAG * (w * STEP_N) / k);   // what the needle shows, to 0.1 mm
export const SET_MM = 2.5;                                     // the needle's reading after a bent bar is unloaded
export const kOk = (k, typed) => near(num(typed), k, 0.05, 0.05);
export function kHint(k, typed) {
  const v = num(typed); if (!Number.isFinite(v)) return "num";
  if (near(v, k / MAG, 0.06)) return "lever";                  // used the needle's reading, not the bar's bend
  if (near(v, 1 / k, 0.06) || near(v, MAG / k, 0.06)) return "flip";
  return "rows";
}

// ---------- C: the hoist ----------
export const CRATES = [20, 30, 40];                            // kg
export const A_LIFT = 3.0;                                     // m/s², how hard the hoist speeds up or slows down
export const RATING = 500;                                     // N, on the hoist's plate
export const MOTIONS = ["rest", "up", "steady", "slow"];       // hold still, speed up going up, steady going up, slow down going up
export const accOf = (mo) => (mo === "up" ? A_LIFT : mo === "slow" ? -A_LIFT : 0);
export const hookN = (m, mo) => r1(m * (G + accOf(mo)));       // the sensor in the hook: T − mg = ma
export const over = (m, mo) => hookN(m, mo) > RATING;
export const PREDS = ["more", "same", "less"];                 // than at rest
export const predRight = (mo) => (accOf(mo) > 0 ? "more" : accOf(mo) < 0 ? "less" : "same");

// ---------- checkpoints: the three sign-offs ----------
export const CK_TYPES = ["friction", "bend", "hoist"];
// Question pools: none of the numbers on the bench for a student is reused as is.
const Q = {
  friction: { m: [0.8, 1.2, 2.5, 3.0, 4.0, 5.0], mu: [0.15, 0.2, 0.28, 0.32, 0.6, 0.7] },
  bend: { k: [1.5, 2, 3.5, 4.5, 7, 10], F: [3, 5, 6, 9, 10, 15] },
  hoist: { m: [15, 25, 35, 45, 60, 80], a: [1.0, 1.5, 2.0, 2.5] }
};
export const HOIST_FORMS = ["upFast", "upSlow", "downFast", "downSlow", "steady"];   // which way the crate goes, and whether it speeds up or slows down
export const hoistAcc = (form, a) => (form === "upFast" || form === "downSlow" ? a : form === "steady" ? 0 : -a);   // + is upward
function make(type, n, seed) {
  const k = (s) => seed + "|" + type + "|" + n + "|" + s;
  if (type === "friction") {
    const m = pick(Q.friction.m, k("m")), mu = pick(Q.friction.mu, k("mu")), F = r2(mu * m * G);
    if (n % 2 === 0) return { type, n, form: "findMu", m, F, W: r2(m * G), ans: r2(F / (m * G)), unit: "", key: `mu${m}|${F}` };
    return { type, n, form: "findF", m, mu, ans: F, unit: "N", key: `f${m}|${mu}` };
  }
  if (type === "bend") {
    const K = pick(Q.bend.k, k("k")), F = pick(Q.bend.F, k("F")), D = r1(MAG * F / K);
    if (n % 2 === 0) return { type, n, form: "findK", F, D, ans: r2(F / (D / MAG)), unit: "N/mm", key: `k${F}|${D}` };
    return { type, n, form: "findDial", F, k: K, ans: D, unit: "mm", key: `d${F}|${K}` };
  }
  const m = pick(Q.hoist.m, k("m")), a = pick(Q.hoist.a, k("a")), form = HOIST_FORMS[hash(k("form")) % HOIST_FORMS.length];
  return { type, n, form, m, a, ans: r1(m * (G + hoistAcc(form, a))), unit: "N", key: `h${m}|${a}|${form}` };
}
// never the same question twice in a row: if n would repeat n − 1, the seed is nudged
export function question(type, n, seed) {
  let q = make(type, n, seed), i = 0; const prev = n > 0 ? make(type, n - 1, seed) : null;
  while (prev && q.key === prev.key && i < 9) q = make(type, n, seed + "~" + ++i);
  return q;
}
export const grade = (item, attempt) => near(num(attempt), item.ans, 0.02, item.type === "friction" && item.form === "findMu" ? 0.01 : 0.05);
// The code of the hint. It points at what the student did, never gives the answer.
export function diagnose(item, attempt) {
  const v = num(attempt), is = (w) => near(v, w, 0.03, 0.02);
  if (!Number.isFinite(v)) return "num";
  if (item.type === "friction") {
    if (item.form === "findMu") { if (is(item.F / item.m)) return "fMass"; if (is(item.m * G / item.F)) return "fFlip"; return "fMu"; }
    if (is(item.mu * item.m)) return "fMass"; return "fF";
  }
  if (item.type === "bend") {
    if (item.form === "findK") { if (is(item.F / item.D)) return "bLever"; if (is(item.D / item.F) || is(item.D / MAG / item.F)) return "bFlip"; return "bK"; }
    if (is(item.F / item.k)) return "bLever"; if (is(item.k * item.F) || is(MAG * item.k / item.F)) return "bFlip"; return "bDial";
  }
  const acc = hoistAcc(item.form, item.a);
  if (acc && is(item.m * G)) return "hRest";
  if (acc && is(item.m * (G - acc))) return "hSign";
  if (is(item.m * Math.abs(acc)) && acc) return "hMa";
  if (is(item.ans / G) || is(G + acc)) return "hMass";
  return "hT";
}
