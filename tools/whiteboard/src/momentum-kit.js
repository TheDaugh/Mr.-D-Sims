/* Shared pieces for the Unit 5 momentum boards (Days 3 and 5): same frame size, words box, covered answers, check box and link cards
   as physics-momentum.js. Pens: blue = objects; orange = velocity arrows; green = new words; black = everything else. */
import { INK, BLUE, GREEN, GRAY, rect, text, line, arrow, labeled, ellipse } from './draw.js';

export var ORANGE = '#e8590c';
export var FW = 1500, FH = 1080, GAP = 480;
export function F(k) { return k * (FW + GAP); }
export { INK, BLUE, GREEN, GRAY, rect, text, line, arrow, labeled, ellipse };

export function cover(x, y, w, h) { return labeled(x, y, w, h, '?', 22, { strokeWidth: 2, strokeColor: '#e8590c', backgroundColor: '#ffd8a8' }); }
export function answer(x, y, w, h, a) { return [rect(x, y, w, h, { strokeWidth: 1, strokeColor: GRAY }), text(x + 14, y + 12, a, 24, { strokeColor: INK }), cover(x, y, w, h)]; }
export function title(x0, i, t) { return [rect(x0, 0, FW, FH, { strokeWidth: 1, strokeColor: '#adb5bd', id: 'lesson-frame-' + i }), text(x0 + 24, 16, t, 34, { strokeWidth: 2 })]; }
export function note(x, y, t, size, o) { return text(x, y, t, size || 28, o || {}); }
export function words(x0, list) {
  var x = x0 + FW - 320, y = 20, out = [rect(x, y, 300, 56 + list.length * 40, { strokeWidth: 2, strokeColor: GREEN, backgroundColor: '#ebfbee' }), note(x + 14, y + 10, 'Words', 24, { strokeWidth: 2, strokeColor: GREEN })];
  list.forEach(function (w, i) { out.push(rect(x + 16, y + 56 + i * 40, 22, 22, { strokeWidth: 1, strokeColor: GREEN })); out.push(note(x + 50, y + 50 + i * 40, w, 24, { strokeColor: GREEN })); });
  return out;
}
/* a check box at the bottom of a frame; y0 is its top */
export function check(x0, n, q, a, y0) {
  y0 = y0 || 840;
  return [rect(x0 + 40, y0, FW - 80, 190, { strokeWidth: 2, strokeColor: INK, backgroundColor: '#f8f9fa' }), note(x0 + 60, y0 + 15, n + '.  ' + q, 26, { strokeWidth: 2 })].concat(answer(x0 + 60, y0 + 70, FW - 120, 100, a));
}
export function floor(x, y, w) {
  var out = [line(x, y, [[0, 0], [w, 0]], { strokeWidth: 3 })];
  for (var i = 10; i < w; i += 24) out.push(line(x + i, y + 4, [[0, 0], [-14, 18]], { strokeWidth: 1, strokeColor: GRAY }));
  return out;
}
export function crate(x, y, w, h, label, col) { return labeled(x, y, w, h, label, 26, { strokeWidth: 2, strokeColor: col || BLUE, backgroundColor: col === GREEN ? '#ebfbee' : '#e7f5ff' }); }
export function vel(x, y, len, label) { return [arrow(x, y, [[0, 0], [len, 0]], { strokeColor: ORANGE, strokeWidth: 3 }), note(x + 10, y - 40, label, 24, { strokeColor: ORANGE })]; }
export function card(x, y, w, h, t, size, link, fill) { return labeled(x, y, w, h, t, size || 30, { strokeWidth: 3, strokeColor: BLUE, backgroundColor: fill || '#e7f5ff', link: link }); }
/* one line: a label, then covered answers across */
export function row(x, y, label, cells) {
  var out = [note(x, y + 8, label, 26)];
  cells.forEach(function (c, i) { out = out.concat(answer(x + 560 + i * 300, y, 270, 52, c)); });
  return out;
}
/* before / after picture: two carts and a divider; vals = [[label, w, arrowLen or 0]] */
export function pair(x, y, left, right, v) {
  var out = floor(x, y, 560);
  out.push(crate(x + 60, y - 90, 140, 90, left[0])); out.push(crate(x + 260, y - 90, 140, 90, right[0], GREEN));
  if (v) out = out.concat(vel(x + 90, y - 130, v, ''));
  return out;
}
export function finish(E, convert) {
  var els = convert(E, { regenerateIds: false });
  els.forEach(function (e) { if (e.type === 'text') e.width = Math.ceil(e.width * 1.3); });
  return els;
}
