/* Shared pieces for the Chem Unit 5 (reactions) lesson boards. Same look as the Unit 4 boards (chem-formulas.js):
   frames 1500 x 1080, a green Words box top right, covers only on checks, rounds and the exit.
   Unit 5 pens: blue = reactants (left side), red = products (right side), green = new words, purple = coefficients, black = the rest. */
import { INK, BLUE, RED, GREEN, GRAY, rect, ellipse, text, line, arrow, labeled } from '../draw.js';
import { ctext } from '../stats.js';

export var PURPLE = '#7048e8';
export var FW = 1500, FH = 1080, GAP = 480;
export { INK, BLUE, RED, GREEN, GRAY, rect, ellipse, text, line, arrow, ctext };
export function F(k) { return k * (FW + GAP); }
export function cover(x, y, w, h) { return labeled(x, y, w, h, '?', 22, { strokeWidth: 2, strokeColor: '#e8590c', backgroundColor: '#ffd8a8' }); }
export function answer(x, y, w, h, a) { return [rect(x, y, w, h, { strokeWidth: 1, strokeColor: GRAY }), text(x + 14, y + 12, a, 24, { strokeColor: INK }), cover(x, y, w, h)]; }
export function title(x0, i, t) { return [rect(x0, 0, FW, FH, { strokeWidth: 1, strokeColor: '#adb5bd', id: 'lesson-frame-' + i }), text(x0 + 24, 16, t, 34, { strokeWidth: 2 })]; }
export function note(x, y, t, size, o) { return text(x, y, t, size || 28, o || {}); }
export function words(x0, list) {
  var x = x0 + FW - 320, y = 20, out = [rect(x, y, 300, 56 + list.length * 40, { strokeWidth: 2, strokeColor: GREEN, backgroundColor: '#ebfbee' }), note(x + 14, y + 10, 'Words', 24, { strokeWidth: 2, strokeColor: GREEN })];
  list.forEach(function (w, i) { out.push(rect(x + 16, y + 56 + i * 40, 22, 22, { strokeWidth: 1, strokeColor: GREEN })); out.push(note(x + 50, y + 50 + i * 40, w, 24, { strokeColor: GREEN })); });
  return out;
}
/* the part's check at the foot of the frame (kept above y 900 so the frame buttons do not cover it) */
export function check(x0, n, q, a) {
  return [rect(x0 + 40, 700, FW - 80, 190, { strokeWidth: 2, strokeColor: INK, backgroundColor: '#f8f9fa' }), note(x0 + 60, 715, n + '.  ' + q, 26, { strokeWidth: 2 })].concat(answer(x0 + 60, 770, FW - 120, 100, a));
}
export function swatch(x, y, col, label) { return [rect(x, y, 60, 30, { strokeColor: col, backgroundColor: col }), note(x + 80, y - 2, label, 26)]; }
export function pens(x, y) {
  return [].concat(swatch(x, y, BLUE, 'reactants'), swatch(x, y + 50, RED, 'products'), swatch(x, y + 100, PURPLE, 'coefficients'), swatch(x, y + 150, GREEN, 'new words'), swatch(x, y + 200, INK, 'everything else'));
}
export function grid(x, y, colW, rowH, rows) {
  var out = [];
  rows.forEach(function (r, ri) {
    var cx = x;
    r.forEach(function (c, ci) {
      var w = colW[ci];
      out.push(rect(cx, y + ri * rowH, w, rowH, { strokeWidth: ri === 0 || ci === 0 ? 2 : 1, backgroundColor: ri === 0 ? '#f1f3f5' : 'transparent' }));
      if (c) out.push(ctext(cx + w / 2, y + ri * rowH + rowH / 2 - 11, c, 22, { strokeWidth: ri === 0 || ci === 0 ? 2 : 1 }));
      cx += w;
    });
  });
  return out;
}
/* a round: label and question on the left, the covered answer to the right */
export function round(x0, y, q, a, aw) { return [note(x0 + 40, y + 8, q, 26)].concat(answer(x0 + 720, y, aw || 600, 50, a)); }
/* atoms as colored balls, one color per element (same as the printed figures) */
var EL = { O: ['#e03131', 26], H: ['#ffffff', 16], N: ['#1c7ed6', 25], C: ['#343a40', 25], Na: ['#7048e8', 26], Cl: ['#2b8a3e', 25], Mg: ['#868e96', 26], Al: ['#adb5bd', 26], K: ['#ae3ec9', 27], Ca: ['#5c940d', 26] };
export function atom(x, y, el) {
  var c = EL[el][0], r = EL[el][1], out = [ellipse(x - r, y - r, 2 * r, 2 * r, { strokeColor: '#333333', backgroundColor: c, strokeWidth: 1 })];
  if (el !== 'H') out.push(ctext(x, y - 9, el, 16, { strokeColor: el === 'Al' ? INK : '#ffffff' }));
  return out;
}
var LAY = { H2: [['H', -14, 0], ['H', 14, 0]], O2: [['O', -22, 0], ['O', 22, 0]], N2: [['N', -21, 0], ['N', 21, 0]], Cl2: [['Cl', -21, 0], ['Cl', 21, 0]],
  H2O: [['H', -22, -18], ['H', 22, -18], ['O', 0, 0]], NaCl: [['Na', -24, 0], ['Cl', 24, 0]], MgO: [['Mg', -24, 0], ['O', 24, 0]], NH3: [['H', -28, 12], ['H', 28, 12], ['H', 0, -28], ['N', 0, 0]],
  Na: [['Na', 0, 0]], Mg: [['Mg', 0, 0]], CH4: [['H', -28, -18], ['H', 28, -18], ['H', -28, 18], ['H', 28, 18], ['C', 0, 0]], CO2: [['O', -46, 0], ['C', 0, 0], ['O', 46, 0]], HCl: [['H', -20, 0], ['Cl', 18, 0]] };
export function mol(x, y, f) { var out = []; LAY[f].forEach(function (a) { out = out.concat(atom(x + a[1], y + a[2], a[0])); }); return out; }
/* a before or after box holding molecules in a row-major grid */
export function partBox(x, y, w, h, mols, label) {
  var out = [rect(x, y, w, h, { strokeWidth: 2, strokeColor: INK, backgroundColor: '#fffdf5' })], n = mols.length, cols = Math.min(n, 3), rows = Math.ceil(n / cols);
  if (label) out.push(ctext(x + w / 2, y - 34, label, 22, { strokeColor: GRAY }));
  mols.forEach(function (f, i) { var r = Math.floor(i / cols), q = i % cols; out = out.concat(mol(x + (q + 0.5) * w / cols, y + (r + 0.5) * h / rows, f)); });
  return out;
}
export function finish(convert, E) {
  var els = convert(E, { regenerateIds: false });
  els.forEach(function (e) { if (e.type === 'text') e.width = Math.ceil(e.width * 1.3); });
  return els;
}
