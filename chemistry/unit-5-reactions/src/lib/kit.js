// Shared docx helpers for Unit 5 (lifted from day-01-notes/make.js so every day keeps the Day 1 look).
// const K = require('../lib/kit')({ key: true|false, fig: '/path/to/pngs/' })
const fs = require('fs'), path = require('path');
const D = require(process.env.DOCX_MOD || '/opt/node22/lib/node_modules/docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun, AlignmentType, ShadingType, VerticalAlign } = D;

module.exports = function kit(o = {}) {
  const KEY = !!o.key, FIG = o.fig || '', F = 'Calibri', W = 10800, CUE = 2700, NOTE = W - CUE, RED = 'C00000', TEAL = '0B7285';
  const line = { style: BorderStyle.SINGLE, size: 6, color: '000000' }, borders = { top: line, bottom: line, left: line, right: line };
  const thin = { style: BorderStyle.SINGLE, size: 4, color: '999999' }, thinB = { top: thin, bottom: thin, left: thin, right: thin };
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, nob = { top: none, bottom: none, left: none, right: none };
  // parts: 'text', {bold}, {i}, {b: blank answer, w: underscores}, {key: key-only red italic}, {box, on}, {r: red always}, {sub}
  function runs(parts, size = 22) {
    const out = [];
    for (const p of [].concat(parts)) {
      if (typeof p === 'string') out.push(new TextRun({ text: p, font: F, size }));
      else if (p.bold !== undefined) out.push(new TextRun({ text: p.bold, font: F, size, bold: true }));
      else if (p.i !== undefined) out.push(new TextRun({ text: p.i, font: F, size, italics: true }));
      else if (p.b !== undefined) out.push(new TextRun({ text: KEY ? ' ' + p.b + ' ' : '_'.repeat(p.w || 8), font: F, size, bold: KEY, color: KEY ? RED : undefined, underline: KEY ? {} : undefined }));
      else if (p.key !== undefined) out.push(new TextRun({ text: KEY ? p.key : '', font: F, size, italics: true, color: RED }));
      else if (p.r !== undefined) out.push(new TextRun({ text: p.r, font: F, size, color: RED }));
      else if (p.box !== undefined) out.push(new TextRun({ text: (KEY && p.on ? '☒' : '☐') + ' ' + p.box + '   ', font: F, size, color: KEY && p.on ? RED : undefined, bold: KEY && p.on }));
    }
    return out;
  }
  // a paragraph with no text runs can make LibreOffice drop a nested table that holds only empty cells, so keep one space
  const P = (parts, q = {}) => new Paragraph({ children: (r => r.length ? r : [new TextRun({ text: ' ', font: F, size: q.size || 22 })])(runs(parts, q.size)), spacing: { after: q.after ?? 80, before: q.before ?? 0 }, keepNext: q.keep, alignment: q.al, indent: q.indent ? { left: q.indent } : undefined, pageBreakBefore: q.pageBreak });
  const gap = (n = 1, after = 90) => Array.from({ length: n }, () => new Paragraph({ children: [new TextRun({ text: '', font: F })], spacing: { after } }));
  const ans = (t, n = 1) => KEY ? [P([{ key: t }], { size: 20, after: 80 })] : gap(n);
  const img = (f, wIn, hIn, al = AlignmentType.LEFT) => new Paragraph({ alignment: al, spacing: { after: 60 }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(path.join(FIG, f + '.png')), transformation: { width: Math.round(wIn * 96), height: Math.round(hIn * 96) } })] });
  const kimg = (f, w, h, al) => img(KEY ? f + '_key' : f, w, h, al); // blank on the student sheet, filled on the key
  const cell = (ch, w, q = {}) => new TableCell({ children: ch, width: { size: w, type: WidthType.DXA }, borders: q.nob ? nob : q.borders || borders, columnSpan: q.span, margins: { top: q.m ?? 80, bottom: q.m ?? 80, left: 120, right: 120 }, shading: q.shade ? { type: ShadingType.CLEAR, fill: q.shade, color: 'auto' } : undefined, verticalAlign: q.va });
  const row = (cue, notes) => new TableRow({ cantSplit: true, children: [cell(cue, CUE), cell(notes, NOTE)] });
  const full = ch => new TableRow({ cantSplit: true, children: [cell(ch, W, { span: 2 })] });
  const cueHead = (t, chip) => [P([{ bold: t }], { size: 20, after: 30 }), ...(chip ? [img('chip' + chip, 1.4, 0.41)] : [])];
  const cueQ = t => P([{ bold: t }], { after: 100 });
  const term = (t, d) => P([{ bold: t + ' – ' }, { i: d }], { size: 19, after: 70 });
  let QN = 0;
  const chk = (q, opts, a) => { QN++; return [new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 4, color: '999999', space: 4 } }, spacing: { before: 100, after: 30 }, children: runs([{ bold: QN + '. ' }, ...[].concat(q)], 19) }), ...(opts || []).map(x => P([x], { size: 19, after: 10 })), ...(KEY ? [P([{ key: a }], { size: 18, after: 40 })] : gap(1))]; };
  const head = t => P([{ bold: t }], { size: 22, after: 30 });
  // I do / We do / You do side by side: cols = [[caption, prompt, [children]], ...]
  function trio(cols, widthTw = NOTE - 240) {
    const n = cols.length, cw = Math.floor(widthTw / n), mk = ch => ch.map(c => new TableCell({ width: { size: cw, type: WidthType.DXA }, borders: nob, margins: { top: 30, bottom: 30, left: 60, right: 60 }, children: c }));
    return new Table({ width: { size: cw * n, type: WidthType.DXA }, columnWidths: Array(n).fill(cw), rows: [new TableRow({ cantSplit: true, children: mk(cols.map(c => [head(c[0]), P([].concat(c[1]), { size: 19, after: 20 })])) }), new TableRow({ cantSplit: true, children: mk(cols.map(c => c[2])) })] });
  }
  // a plain table; rows of cells, each a parts array; header row shaded
  function grid(rows, widths, q = {}) {
    return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: rows.map((r, ri) => new TableRow({ cantSplit: true, height: q.rowH && ri > 0 ? { value: q.rowH, rule: 'atLeast' } : undefined, children: r.map((c, ci) => new TableCell({ width: { size: widths[ci], type: WidthType.DXA }, borders, margins: { top: 40, bottom: 40, left: 80, right: 80 }, verticalAlign: VerticalAlign.CENTER, shading: ri === 0 && !q.noHead ? { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' } : (q.shadeCol0 && ci === 0 ? { type: ShadingType.CLEAR, fill: 'F2F2F2', color: 'auto' } : undefined), children: [P(ri === 0 && !q.noHead ? [{ bold: typeof c === 'string' ? c : '' }].concat(typeof c === 'string' ? [] : c) : c, { size: q.size || 19, after: 0, al: q.center && (ci > 0 || q.centerAll) ? AlignmentType.CENTER : undefined })] })) })) });
  }
  // a framed box holding paragraphs
  function frame(children, w = NOTE - 240, shade) { return new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w], rows: [new TableRow({ cantSplit: true, children: [new TableCell({ width: { size: w, type: WidthType.DXA }, borders, shading: shade ? { type: ShadingType.CLEAR, fill: shade, color: 'auto' } : undefined, margins: { top: 60, bottom: 60, left: 100, right: 100 }, children })] })] }); }
  // notes header: Cornell Notes / CHEMISTRY, topic, unit, name/date, essential question, targets
  function header(topic, eq, targets) {
    return new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [CUE, NOTE - 2700, 2700], rows: [
      new TableRow({ children: [cell([P([{ bold: 'Cornell Notes' }]), new Paragraph({ children: [new TextRun({ text: '⚗ CHEMISTRY', font: F, size: 20, bold: true, color: TEAL })] })], CUE, { shade: 'E6FCF5' }), cell([P([{ bold: 'Topic: ' }, topic]), P([{ bold: 'Unit 5: ' }, 'Chemical Reactions'], { size: 20 })], NOTE - 2700), cell([P([{ bold: 'Name:' }]), P([{ bold: 'Date:' }])], 2700)] }),
      new TableRow({ children: [cell([P([{ bold: 'Essential question:' }, ' ' + eq], { size: 26 })], W, { span: 3 })] }),
      new TableRow({ children: [cell([P([{ bold: 'Learning targets' }], { size: 20 }), P(KEY ? [{ key: targets.map((t, i) => (i + 1) + '. ' + t).join('   ') }] : ['1.'], { after: 60 }), ...(KEY ? [] : [P(['2.'], { after: 60 }), P(['3.'], { after: 60 })])], W, { span: 3, shade: 'FFF2CC' })] })] });
  }
  const cutLine = () => full([P(['✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  second copy  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'], { size: 14, after: 0 })]);
  const notesBody = rows => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [CUE, NOTE], rows });
  const page = (children, margin = 720) => ({ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: margin, bottom: margin, left: margin, right: margin } } }, children });
  const save = (sections, file) => Packer.toBuffer(new Document({ styles: { default: { document: { run: { font: F, size: 22 } } } }, sections })).then(b => fs.writeFileSync(file, b));
  // practice-sheet helpers (Unit 4 practice look)
  const sheetHead = title => [new Paragraph({ children: [new TextRun({ text: title, font: F, size: 32, bold: true })], spacing: { after: 40 } }), new Paragraph({ children: [new TextRun({ text: 'Name: ______________________________      Date: ______________', font: F, size: 22 })], spacing: { after: 80 } })];
  const H = (t, q = {}) => new Paragraph({ children: [new TextRun({ text: t, font: F, size: 26, bold: true })], spacing: { before: q.before ?? 140, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: TEAL, space: 2 } }, keepNext: true, pageBreakBefore: q.pageBreak });
  // Word merges touching paragraphs that share a border into one box (one line drawn), so alternate the line color slightly
  const ln = (n = 1, after = 170) => Array.from({ length: n }, (_, i) => new Paragraph({ children: [new TextRun({ text: '', font: F, size: 22 })], spacing: { before: 140, after: Math.max(after - 100, 0) }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: i % 2 ? '787878' : '777777', space: 1 } } }));
  const item = (n, parts, q = {}) => P([{ bold: n + '.  ' }, ...[].concat(parts)], { after: q.after ?? 60, before: q.before ?? 100, keep: true, size: q.size });
  // key line: answer in red, likely error under it
  const kans = (n, a, err) => [P([{ bold: n + '  ' }, { r: a }], { after: 20, before: 70, keep: !!err }), ...(err ? [P([{ i: 'Likely error: ' }, err], { after: 30, indent: 360, size: 20 })] : [])];
  return { D, KEY, F, W, CUE, NOTE, RED, TEAL, borders, thinB, nob, runs, P, gap, ans, img, kimg, cell, row, full, cueHead, cueQ, term, chk, head, trio, grid, frame, header, cutLine, notesBody, page, save, sheetHead, H, ln, item, kans, AlignmentType, VerticalAlign, Table, TableRow, TableCell, WidthType, Paragraph, TextRun, BorderStyle, ShadingType };
};
