/* Shared helpers for the Unit 5 practice-day sheets (same look as Unit 3 Forces practice days: Calibri, black rules, red key text).
   Text helper: "v_{f}" makes a subscript, "10^{-23}" a superscript. */
const fs = require('fs');
const D = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun, AlignmentType, ShadingType, VerticalAlign } = D;
const F = "Calibri", W = 10800, RED = "C00000";
const line = { style: BorderStyle.SINGLE, size: 6, color: "000000" }, thin = { style: BorderStyle.SINGLE, size: 4, color: "999999" }, none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const borders = { top: line, bottom: line, left: line, right: line }, noB = { top: none, bottom: none, left: none, right: none };
function tok(text, size, o) {
  text = text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0'); // keep 58 000 000 on one line
  const out = []; const re = /([_^])\{([^}]*)\}/g; let i = 0, m;
  while ((m = re.exec(text))) { if (m.index > i) out.push(new TextRun({ text: text.slice(i, m.index), font: F, size, ...o })); out.push(new TextRun({ text: m[2], font: F, size, ...o, [m[1] === '_' ? 'subScript' : 'superScript']: true })); i = re.lastIndex; }
  if (i < text.length) out.push(new TextRun({ text: text.slice(i), font: F, size, ...o }));
  return out;
}
// parts: strings, {b}, {i}, {r} (red, the key)
function runs(parts, size = 22) { return [].concat(parts).flatMap(p => typeof p === 'string' ? tok(p, size, {}) : p.b !== undefined ? tok(p.b, size, { bold: true }) : p.i !== undefined ? tok(p.i, size, { italics: true }) : tok(p.r, size, { color: RED })); }
const P = (parts, o = {}) => new Paragraph({ children: runs(parts, o.size), spacing: { after: o.after ?? 80, before: o.before ?? 0 }, indent: o.indent ? { left: o.indent } : undefined, keepNext: o.keepNext, alignment: o.align });
const H = (t) => new Paragraph({ children: [new TextRun({ text: t, font: F, size: 26, bold: true })], spacing: { before: 140, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 2 } }, keepNext: true });
const ln = (n = 1, after = 170) => Array.from({ length: n }, () => new Paragraph({ children: [new TextRun({ text: '', font: F, size: 22 })], spacing: { before: 140, after: after - 100 > 0 ? after - 100 : 0 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "777777", space: 1 } } }));
const img = (f, w, h, al) => new Paragraph({ alignment: al || AlignmentType.LEFT, spacing: { after: 60, before: 40 }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(f), transformation: { width: w, height: h } })] });
const cell = (children, w, o = {}) => new TableCell({ children, width: { size: w, type: WidthType.DXA }, borders: o.borders || borders, margins: { top: 60, bottom: 60, left: 100, right: 100 }, shading: o.shade ? { type: ShadingType.CLEAR, fill: o.shade, color: "auto" } : undefined, columnSpan: o.span, verticalAlign: o.va || VerticalAlign.CENTER });
function grid(rows, widths, o = {}) { return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, ri) => new TableRow({ cantSplit: true, height: o.rowH && ri > 0 ? { value: o.rowH, rule: "atLeast" } : undefined, children: r.map((c, ci) => cell([P(c, { after: 0, size: o.size, align: ri === 0 || o.center ? AlignmentType.CENTER : AlignmentType.LEFT })], widths[ci], { shade: ri === 0 && !o.noHead ? "F2F2F2" : undefined })) })) }); }
const head = (title) => [new Paragraph({ children: [new TextRun({ text: title, font: F, size: 32, bold: true })], spacing: { after: 40 } }), new Paragraph({ children: [new TextRun({ text: 'Name: ______________________________      Date: ______________', font: F, size: 22 })], spacing: { after: 80 } })];
const item = (n, parts, o = {}) => P([{ b: n + '.  ' }, ...[].concat(parts)], { after: o.after ?? 60, before: o.before ?? 100, keepNext: true });
const sub = (t) => P([t], { indent: 360, after: 0 });
// equation key box at the top of every sheet
const eqBox = (rows) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ children: [cell(rows.map(r => P(r, { after: 20, size: 21 })), W, { borders: { top: thin, bottom: thin, left: thin, right: thin }, shade: "F7F7F7" })] })] });
// a picture beside text, no borders
const side = (left, right, wl) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [wl, W - wl], rows: [new TableRow({ children: [cell(left, wl, { borders: noB, va: VerticalAlign.TOP }), cell(right, W - wl, { borders: noB, va: VerticalAlign.TOP })] })] });
const page = (children, margin = 720) => ({ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: margin, bottom: margin, left: margin, right: margin } } }, children });
const save = (sections, name) => Packer.toBuffer(new Document({ styles: { default: { document: { run: { font: F, size: 22 } } } }, sections })).then(b => fs.writeFileSync(name, b));
// four exit slips to a page
function slipsPage(slip) {
  const cw = 5400, mk = () => cell(slip(), cw, { borders: { top: thin, bottom: thin, left: thin, right: thin }, va: VerticalAlign.TOP });
  return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [cw, cw], rows: [0, 1].map(() => new TableRow({ cantSplit: true, height: { value: 7100, rule: "atLeast" }, children: [mk(), mk()] })) });
}
// key entry: answer in red, then the likely error
const ans = (n, a, err) => [P([{ b: n + '  ' }, { r: a }], { after: 20, before: 70, keepNext: true }), ...(err ? [P([{ i: 'Likely error: ' }, err], { after: 30, indent: 360, size: 20 })] : [])];
const sec = (t) => P([{ b: t }], { size: 24, before: 100, keepNext: true });
module.exports = { D, P, H, ln, img, cell, grid, head, item, sub, eqBox, side, page, save, slipsPage, ans, sec, W, thin, noB, AlignmentType, VerticalAlign };
