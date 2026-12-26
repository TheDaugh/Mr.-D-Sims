// Unit 5 chemistry checker: atom counts, balance, lowest coefficients, Unit 4 naming. Used by tests/unit/chem-unit5.test.js.
const SUB = { '₀':0,'₁':1,'₂':2,'₃':3,'₄':4,'₅':5,'₆':6,'₇':7,'₈':8,'₉':9 };
const plain = s => s.replace(/[₀-₉]/g, c => SUB[c]).replace(/→/g, '->').replace(/\((s|l|g|aq)\)/g, '');

// atoms in one formula, e.g. Ca(NO3)2 -> {Ca:1,N:2,O:6}
function atoms(f) {
  f = plain(f).trim(); let i = 0;
  function group() {
    const out = {};
    while (i < f.length && f[i] !== ')') {
      let part;
      if (f[i] === '(') { i++; part = group(); i++; }
      else { const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) throw new Error('bad formula ' + f); i += m[0].length; part = { [m[0]]: 1 }; }
      const n = /^\d+/.exec(f.slice(i)); const k = n ? +n[0] : 1; if (n) i += n[0].length;
      for (const e in part) out[e] = (out[e] || 0) + part[e] * k;
    }
    return out;
  }
  return group();
}
// "2H2 + O2" -> [{coef:2, formula:'H2'}, ...]
function terms(side) { return plain(side).split('+').map(t => t.trim()).filter(Boolean).map(t => { const m = /^(\d*)\s*(.+)$/.exec(t); return { coef: m[1] ? +m[1] : 1, formula: m[2].trim() }; }); }
function count(side) { const out = {}; for (const t of terms(side)) { const a = atoms(t.formula); for (const e in a) out[e] = (out[e] || 0) + a[e] * t.coef; } return out; }
function sides(eq) { const [l, r] = plain(eq).split('->'); if (r === undefined) throw new Error('no arrow: ' + eq); return [l, r]; }
function balanced(eq) { const [l, r] = sides(eq).map(count); const ks = new Set([...Object.keys(l), ...Object.keys(r)]); for (const k of ks) if ((l[k] || 0) !== (r[k] || 0)) return false; return true; }
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function lowest(eq) { const c = sides(eq).flatMap(s => terms(s).map(t => t.coef)); return c.reduce(gcd) === 1; }
// smallest whole-number coefficients for a skeleton (brute force, max 16 each)
function solve(skel, max = 16) {
  const [L, R] = sides(skel).map(s => terms(s).map(t => t.formula)); const all = [...L, ...R], n = all.length, c = Array(n).fill(1);
  const tryIt = () => balanced(L.map((f, i) => c[i] + f).join('+') + '->' + R.map((f, i) => c[L.length + i] + f).join('+'));
  function rec(k) { if (k === n) return tryIt(); for (let v = 1; v <= max; v++) { c[k] = v; if (rec(k + 1)) return true; } return false; }
  // search by total so the first hit is the smallest set
  for (let tot = n; tot <= n * max; tot++) { if (rec2(0, tot)) return c.slice(); }
  function rec2(k, left) { if (k === n - 1) { if (left < 1 || left > max) return false; c[k] = left; return tryIt(); } for (let v = 1; v <= Math.min(max, left - (n - 1 - k)); v++) { c[k] = v; if (rec2(k + 1, left - v)) return true; } return false; }
  return null;
}
const coefs = eq => sides(eq).flatMap(s => terms(s).map(t => t.coef));
const skeleton = eq => sides(eq).map(s => terms(s).map(t => t.formula).join(' + ')).join(' -> ');

// Unit 4 naming: binary ionic, molecular prefixes, diatomics
const EL = { hydrogen:'H', lithium:'Li', sodium:'Na', potassium:'K', rubidium:'Rb', magnesium:'Mg', calcium:'Ca', strontium:'Sr', barium:'Ba', beryllium:'Be', aluminum:'Al', gallium:'Ga', carbon:'C', nitrogen:'N', phosphorus:'P', oxygen:'O', sulfur:'S', selenium:'Se', fluorine:'F', chlorine:'Cl', bromine:'Br', iodine:'I', zinc:'Zn', iron:'Fe', copper:'Cu', silver:'Ag' };
const DIATOMIC = new Set(['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']);
const CHARGE = { Li:1, Na:1, K:1, Rb:1, Mg:2, Ca:2, Sr:2, Ba:2, Be:2, Al:3, Ga:3, N:-3, P:-3, O:-2, S:-2, Se:-2, F:-1, Cl:-1, Br:-1, I:-1 };
const IDE = { nitride:'N', phosphide:'P', oxide:'O', sulfide:'S', selenide:'Se', fluoride:'F', chloride:'Cl', bromide:'Br', iodide:'I' };
const PRE = { mono:1, di:2, tri:3, tetra:4, penta:5, hexa:6 };
const sub = n => n === 1 ? '' : String(n);
function element(name) { const s = EL[name]; if (!s) throw new Error('unknown element ' + name); return DIATOMIC.has(s) ? s + '2' : s; }
function ionic(metal, anion) {
  const m = EL[metal], a = IDE[anion]; const cp = CHARGE[m], cn = -CHARGE[a]; if (!(cp > 0 && cn > 0)) throw new Error('not ionic ' + metal + ' ' + anion);
  const g = gcd(cp, cn); return m + sub(cn / g) + a + sub(cp / g);
}
function molecular(name) { // e.g. "dinitrogen tetroxide", "carbon dioxide"
  const [a, b] = name.split(' ');
  // the prefix's last vowel drops before "oxide": tetroxide, monoxide, pentoxide
  const pre = w => {
    if (w.endsWith('oxide')) { const st = w.slice(0, -5); for (const p in PRE) if (p === st || p.slice(0, -1) === st) return [PRE[p], 'oxide']; }
    for (const p of Object.keys(PRE).sort((x, y) => y.length - x.length)) if (w.startsWith(p)) return [PRE[p], w.slice(p.length)];
    return [1, w];
  };
  const [n1, e1] = pre(a), [n2, e2] = pre(b);
  const s2 = IDE[e2]; if (!EL[e1] || !s2) throw new Error('bad name ' + name);
  return EL[e1] + sub(n1) + s2 + sub(n2);
}
const SPECIAL = { water: 'H2O', methane: 'CH4', ammonia: 'NH3', 'hydrogen peroxide': 'H2O2', propane: 'C3H8', ethane: 'C2H6', ethene: 'C2H4' };
// name -> formula for everything a Unit 5 word equation uses
function formula(name) {
  name = name.trim().toLowerCase();
  if (SPECIAL[name]) return SPECIAL[name];
  if (EL[name]) return element(name);
  const w = name.split(' ');
  if (w.length === 2 && EL[w[0]] && IDE[w[1]] && CHARGE[EL[w[0]]] > 0) return ionic(w[0], w[1]);
  return molecular(name);
}
// "sodium + chlorine -> sodium chloride" -> "Na + Cl2 -> NaCl"
function wordToSkeleton(w) { return w.split('->').map(s => s.split('+').map(formula).join(' + ')).join(' -> '); }
const same = (a, b) => plain(a).replace(/\s/g, '') === plain(b).replace(/\s/g, '');

module.exports = { atoms, terms, count, balanced, lowest, solve, coefs, skeleton, formula, wordToSkeleton, same, plain };

if (require.main === module) { // self-check
  const a = require('assert');
  a.deepStrictEqual(atoms('Ca(NO₃)₂'), { Ca: 1, N: 2, O: 6 });
  a.ok(balanced('2H₂(g) + O₂(g) → 2H₂O(l)')); a.ok(!balanced('H2 + O2 -> H2O'));
  a.deepStrictEqual(solve('C3H8 + O2 -> CO2 + H2O'), [1, 5, 3, 4]);
  a.strictEqual(wordToSkeleton('calcium + nitrogen -> calcium nitride'), 'Ca + N2 -> Ca3N2');
  a.strictEqual(formula('dinitrogen tetroxide'), 'N2O4'); a.strictEqual(formula('carbon monoxide'), 'CO'); a.strictEqual(formula('phosphorus pentachloride'), 'PCl5');
  console.log('chem.js ok');
}
