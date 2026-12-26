/* Unit 5 textbook: the chemistry with no DOM (formulas, atom counts, molecule shapes, particle boxes).
   Tested by tests/unit/chem-textbook.test.js. book.js draws with it. */

// One color per element, the same as the Day 1 notes (O red, H white, Cu brown, Cl green). r is the ball radius in box units.
export const EL = {
  H: { c: "#ffffff", r: 0.62, ink: "#1b2a6b" }, O: { c: "#e03131", r: 1 }, C: { c: "#343a40", r: 1 }, N: { c: "#1c7ed6", r: 1 },
  Cl: { c: "#2b8a3e", r: 1.05 }, Cu: { c: "#b5651d", r: 1.1 }, Na: { c: "#7048e8", r: 1.2 }, Mg: { c: "#868e96", r: 1.1 },
  Fe: { c: "#8d5524", r: 1.1 }, Al: { c: "#adb5bd", r: 1.1, ink: "#1b2a6b" }, K: { c: "#9c36b5", r: 1.25 }, Zn: { c: "#5c7cfa", r: 1.1 },
  S: { c: "#f2c94c", r: 1.05, ink: "#1b2a6b" }, Ca: { c: "#40c057", r: 1.2 },
};

const SUB = "₀₁₂₃₄₅₆₇₈₉";
// "2H2O" -> "2H₂O": only digits after a symbol or a bracket become subscripts, so coefficients stay big.
export const sub = (f) => String(f).replace(/([A-Za-z)])(\d+)/g, (m, a, d) => a + d.replace(/\d/g, (x) => SUB[x]));
export const unsub = (f) => String(f).replace(/[₀-₉]/g, (d) => SUB.indexOf(d)); // "H₂O" -> "H2O"

// "Ca(OH)2" -> { Ca: 1, O: 2, H: 2 }. Throws on anything it cannot read.
export function parse(formula) {
  const s = unsub(formula), stack = [{}];
  let i = 0;
  const num = () => { let n = ""; while (/\d/.test(s[i] || "")) n += s[i++]; return n ? +n : 1; };
  while (i < s.length) {
    const ch = s[i];
    if (ch === "(") { stack.push({}); i++; }
    else if (ch === ")") { i++; const g = stack.pop(), k = num(), top = stack[stack.length - 1]; for (const e in g) top[e] = (top[e] || 0) + g[e] * k; }
    else if (/[A-Z]/.test(ch)) { let e = ch; i++; while (/[a-z]/.test(s[i] || "")) e += s[i++]; const k = num(), top = stack[stack.length - 1]; top[e] = (top[e] || 0) + k; }
    else throw new Error("Cannot read formula " + formula);
  }
  if (stack.length !== 1) throw new Error("Unclosed bracket in " + formula);
  return stack[0];
}

// side = [[coef, formula], ...] -> { el: atoms }
export function tally(side) {
  const t = {};
  for (const [k, f] of side) { const p = parse(f); for (const e in p) t[e] = (t[e] || 0) + k * p[e]; }
  return t;
}
export const elementsOf = (L, R) => [...new Set([...L, ...R].flatMap(([, f]) => Object.keys(parse(f))))];
export function balanced(L, R) {
  const a = tally(L), b = tally(R);
  return elementsOf(L, R).every((e) => (a[e] || 0) === (b[e] || 0));
}
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const gcdAll = (ks) => ks.reduce((g, k) => gcd(g, k), 0);

// Smallest whole-number coefficients by search (classroom equations only: up to 4 species a side, coefficients up to max).
export function solve(L, R, max = 8) {
  const n = L.length + R.length, ks = Array(n).fill(1);
  const at = (ks) => [L.map(([, f], i) => [ks[i], f]), R.map(([, f], i) => [ks[L.length + i], f])];
  for (;;) {
    const [a, b] = at(ks);
    if (balanced(a, b) && gcdAll(ks) === 1) return ks.slice();
    let i = 0;
    while (i < n && ks[i] === max) ks[i++] = 1;
    if (i === n) return null;
    ks[i]++;
  }
}

// Read "2H2(g) + O2(g) -> 2H2O(l)" into [{coef, f, state}] sides. Arrow may be -> or →.
export function readEq(text) {
  const [l, r] = text.split(/\s*(?:->|→)\s*/);
  const side = (s) => s.split(/\s+\+\s+/).map((t) => {
    const m = /^(\d*)\s*([A-Za-z0-9()₀-₉]+?)(\((?:s|l|g|aq)\))?$/.exec(t.trim());
    if (!m) throw new Error("Cannot read " + t);
    return { coef: m[1] ? +m[1] : 1, f: unsub(m[2]), state: m[3] || "" };
  });
  return { L: side(l), R: side(r) };
}

/* ---------- molecule shapes: atoms touch, like the notes' ball pictures ---------- */
// Returns [{ el, x, y }] around (0, 0). Shapes are for pictures, not bond angles to memorize.
const SHAPES = {
  H2O2: [["H", -2.3, -0.9], ["O", -0.95, 0], ["O", 0.95, 0], ["H", 2.3, 0.9]],
  NH3: [["N", 0, 0.2], ["H", -1.35, 0.75], ["H", 1.35, 0.75], ["H", 0, -1.4]],
  CH4: [["C", 0, 0], ["H", -1.25, -1.1], ["H", 1.25, -1.1], ["H", -1.25, 1.1], ["H", 1.25, 1.1]],
  KClO3: [["Cl", 0, 0], ["O", -1.75, 0.6], ["O", 1.75, 0.6], ["O", 0, -1.85], ["K", 0, 2.6]],
};
export function shape(formula) {
  const f = unsub(formula);
  if (SHAPES[f]) return SHAPES[f].map(([el, x, y]) => ({ el, x, y }));
  const p = parse(f), els = Object.keys(p), atoms = [];
  const d = (a, b) => (EL[a]?.r ?? 1) + (EL[b]?.r ?? 1);
  if (els.length === 1) {                       // Cu, O2, N2, Cl2: one atom or a row
    const e = els[0], n = p[e], step = 2 * (EL[e]?.r ?? 1) * 0.92;
    for (let i = 0; i < n; i++) atoms.push({ el: e, x: (i - (n - 1) / 2) * step, y: 0 });
    return atoms;
  }
  const center = els.find((e) => p[e] === 1 && e !== "H");
  if (center && els.length === 2) {            // H2O, CO2, CuCl2, NaCl, MgO: one center with the rest around it
    const o = els.find((e) => e !== center), n = p[o];
    atoms.push({ el: center, x: 0, y: 0 });
    const bent = n === 2 && (center === "O" || center === "S");
    for (let i = 0; i < n; i++) {
      const a = n === 1 ? 0 : bent ? Math.PI / 2 + (i ? 1 : -1) * 0.92 : (2 * Math.PI * i) / n;
      const r = d(center, o) * 0.9;
      atoms.push({ el: o, x: r * Math.cos(a), y: r * Math.sin(a) });
    }
    return atoms;
  }
  // anything else (Fe2O3, Al2O3, ZnCl2 handled above): a tight cluster, alternating elements
  const list = els.flatMap((e) => Array(p[e]).fill(e)), mix = [];
  const a = list.filter((e) => e === els[0]), b = list.filter((e) => e !== els[0]);
  while (a.length || b.length) { if (b.length) mix.push(b.shift()); if (a.length) mix.push(a.shift()); }
  const cols = Math.ceil(Math.sqrt(mix.length)), s = 1.85;
  mix.forEach((e, i) => { const r = Math.floor(i / cols), c = i % cols; atoms.push({ el: e, x: (c - (cols - 1) / 2) * s + (r % 2) * 0.5, y: (r - (Math.ceil(mix.length / cols) - 1) / 2) * s * 0.9 }); });
  return atoms;
}

/* ---------- a box of particles ---------- */
// Deterministic jitter, so a picture looks the same on every redraw.
export function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }

// mols = [formula, ...] (one entry per molecule). Returns atoms placed in a w x h box: [{ el, x, y, mol }].
// mode "lattice" packs them in tidy rows (a solid); "loose" spreads and turns them (a liquid, gas or mixture).
export function box(mols, w, h, opt = {}) {
  const n = mols.length, out = [];
  if (!n) return out;
  const ratio = w / h, cols = Math.max(1, Math.round(Math.sqrt(n * ratio))), rows = Math.ceil(n / cols);
  const cw = w / cols, ch = h / rows, seed = opt.seed || 1, loose = opt.mode !== "lattice";
  const sizes = mols.map((f) => { const s = shape(f); return Math.max(...s.map((a) => Math.hypot(a.x, a.y) + (EL[a.el]?.r ?? 1))); });
  const unit = Math.min(opt.unit || 14, ...sizes.map((r) => (Math.min(cw, ch) / 2 - 2) / r));
  mols.forEach((f, i) => {
    const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
    const cx = (c + 0.5) * cw + (cols - inRow) * cw / 2 + (loose ? (hash(seed * 97 + i) - 0.5) * cw * 0.3 : 0);
    const cy = (r + 0.5) * ch + (loose ? (hash(seed * 131 + i) - 0.5) * ch * 0.3 : 0);
    const ang = loose ? hash(seed * 17 + i) * Math.PI * 2 : 0, co = Math.cos(ang), si = Math.sin(ang);
    for (const a of shape(f)) out.push({ el: a.el, x: cx + unit * (a.x * co - a.y * si), y: cy + unit * (a.x * si + a.y * co), mol: i, unit });
  });
  return out;
}

// Pair each atom before with one of the same element after, nearest first, so the morph looks like regrouping.
export function pairAtoms(before, after) {
  const used = new Set(), pairs = [];
  for (const a of before) {
    let best = -1, bd = Infinity;
    after.forEach((b, j) => { if (used.has(j) || b.el !== a.el) return; const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2; if (d < bd) { bd = d; best = j; } });
    if (best < 0) throw new Error("No partner for " + a.el + ": atoms are not conserved");
    used.add(best); pairs.push([a, after[best]]);
  }
  if (used.size !== after.length) throw new Error("Atoms are not conserved");
  return pairs;
}

// Expand a side into one formula per molecule: [[2, "H2O"]] -> ["H2O", "H2O"].
export const expand = (side) => side.flatMap(([k, f]) => Array(k).fill(unsub(f)));
