/* Scenes and items for Day 8 (naming and bond types). Loaded after calculus/shared/vtut.js (window.VT) and chemistry/shared/naming.js (window.NAMING).
   Scenes:  atoms (a bag of atoms with counts), prefixes (the number table), sorter (metal or nonmetal chips and the three bond rules), sea (metal or salt, slide a row, battery).
   Items:   namebuild (assemble a name), formbuild (write the subscripts), pantry (sort real things into three bins).
   Every picture is drawn in code with an aria-label. */
(function () {
  'use strict';
  var LE = window.LE, el = LE.el, XK = window.XK, VT = window.VT, S = XK.sv, N = window.NAMING;
  var COL = { C: '#5b6770', N: '#2b4fd9', O: '#d9482b', F: '#3a9d4a', Cl: '#3a9d4a', S: '#d7b21a', P: '#e08a1e', I: '#7a4fb3', Br: '#9b3b2c', H: '#e9eef3', M: '#8fb4e6' };
  var ink = XK.INK, metal = function (e) { return !!N.METALS[e]; }, fill = function (e) { return metal(e) ? COL.M : (COL[e] || '#c9d3dc'); };
  function mk(fig, label, w, h) { var svg = S('svg', { viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': label, style: 'width:100%;max-width:' + w * 1.25 + 'px;background:var(--stage);border:1px solid var(--line);border-radius:8px;display:block' }); fig.appendChild(svg); return svg; }
  function T(svg, x, y, s, o) { o = o || {}; var t = S('text', { x: x, y: y, 'font-size': o.size || 14, 'font-weight': o.bold ? 700 : 400, fill: o.fill || ink, 'text-anchor': o.anchor || 'middle' }, svg); t.textContent = s; return t; }
  function atom(svg, x, y, e, r) { S('circle', { cx: x, cy: y, r: r || 15, fill: fill(e), stroke: ink, 'stroke-width': 1.5 }, svg); T(svg, x, y + 5, e, { size: (r || 15) > 13 ? 13 : 11, bold: true, fill: e === 'H' || metal(e) || e === 'S' ? ink : '#fff' }); }
  var fm = function (m) { return N.formula(m); };

  /* atoms: st.groups [[sym,n]...], st.tags (prefix above each group), st.name (the name under the picture), st.title */
  VT.scenes.atoms = function (fig, st) {
    var g = st.groups || [], W = 440, H = 230, svg = mk(fig, 'A bag of atoms: ' + g.map(function (x) { return x[1] + ' ' + N.NAME[x[0]]; }).join(' and '), W, H), gap = W / (g.length + 1);
    if (st.title) T(svg, W / 2, 30, st.title, { size: 24, bold: true });
    g.forEach(function (x, gi) {
      var cx = gap * (gi + 1), n = x[1], i, cols = n > 3 ? 3 : n, rows = Math.ceil(n / cols);
      for (i = 0; i < n; i++) atom(svg, cx + ((i % cols) - (cols - 1) / 2) * 38, 100 + (Math.floor(i / cols) - (rows - 1) / 2) * 38, x[0], 17);
      T(svg, cx, 160, n + ' ' + N.NAME[x[0]], { size: 14, bold: true });
      if (st.tags) T(svg, cx, 72 - (rows > 1 ? 20 : 0), (gi === 0 && n === 1 ? '(no prefix)' : N.PREFIX[n] + '-'), { size: 16, bold: true, fill: XK.RED });
    });
    if (st.name) T(svg, W / 2, 210, st.name, { size: 18, bold: true, fill: XK.GREEN });
  };

  /* prefixes: the number table, st.hi = the number to highlight, st.ends shows the second-element endings */
  VT.scenes.prefixes = function (fig, st) {
    var t = el('table', 'vt-tbl'), tr = el('tr'), i;
    ['Atoms', 'Prefix', 'Example'].forEach(function (h) { tr.appendChild(el('th', null, h)); }); t.appendChild(tr);
    for (i = 1; i <= 5; i++) { var ex = i === 1 ? 'CO: carbon monoxide' : i === 2 ? 'CO₂: carbon dioxide' : i === 3 ? 'NF₃: nitrogen trifluoride' : i === 4 ? 'CCl₄: carbon tetrachloride' : 'PCl₅: phosphorus pentachloride';
      tr = el('tr', st.hi === i ? 'on' : ''); [String(i), N.PREFIX[i] + '-', ex].forEach(function (c) { tr.appendChild(el('td', null, c)); }); t.appendChild(tr); }
    fig.appendChild(t);
    if (st.ends) { var u = el('table', 'vt-tbl'), a = el('tr'), b = el('tr'); ['oxygen', 'fluorine', 'chlorine', 'sulfur', 'iodine'].forEach(function (e, k) { var s = ['O', 'F', 'Cl', 'S', 'I'][k]; a.appendChild(el('td', null, e)); b.appendChild(el('td', null, N.STEM[s])); }); u.appendChild(a); u.appendChild(b); fig.appendChild(el('p', 'hint', 'The second element changes its ending to -ide:')); fig.appendChild(u); }
  };

  /* sorter: st.f = formula, shows each element as a metal or nonmetal chip and which of the three rules fits */
  VT.scenes.sorter = function (fig, st) {
    var els = st.f ? N.parts(st.f).map(function (p) { return p[0]; }) : [], kind = st.f ? N.bond(st.f) : '';
    if (st.f) { var row = el('div', 'row'); row.appendChild(el('b', null, st.f)); els.forEach(function (e) { var c = el('span', 'vt-chip', e + ' · ' + (metal(e) ? 'metal' : 'nonmetal')); c.style.cssText = 'padding:3px 10px;border-radius:999px;border:1px solid var(--line);margin-left:8px;background:' + (metal(e) ? '#dbe8fb' : '#fde5d8'); row.appendChild(c); }); fig.appendChild(row); }
    var t = el('table', 'vt-tbl'), tr = el('tr');
    ['Made of', 'Bond'].forEach(function (h) { tr.appendChild(el('th', null, h)); }); t.appendChild(tr);
    [['metal + nonmetal', 'ionic'], ['nonmetal + nonmetal', 'covalent'], ['a metal alone', 'metallic']].forEach(function (r) { tr = el('tr', kind === r[1] ? 'on' : ''); r.forEach(function (c) { tr.appendChild(el('td', null, c)); }); t.appendChild(tr); });
    fig.appendChild(t);
  };

  /* sea: st.mode 'metal' | 'salt'; a slider slides the top row; metal can also run a battery. */
  VT.scenes.sea = function (fig, st) {
    var W = 460, H = 250, mode = st.mode || 'metal', svg = mk(fig, mode === 'metal' ? 'Metal ions in a sea of moving electrons; slide the top row' : 'A salt crystal of positive and negative ions; slide the top row', W, H), SP = 62, X0 = 60, rows = 3, cols = 6, pos = 0, timer = null, on = false;
    var layer = S('g', {}, svg), top = S('g', {}, svg);
    function ion(g, x, y, k, e) { S('circle', { cx: x, cy: y, r: 20, fill: k > 0 ? '#9db8ee' : '#f0b3a3', stroke: ink, 'stroke-width': 1.5 }, g); T(g, x, y + 5, k > 0 ? '+' : '−', { size: 18, bold: true }); }
    function draw() {
      layer.textContent = ''; top.textContent = '';
      var r, c, shift = pos * SP;
      for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
        var x = X0 + c * SP + (r === 0 ? shift : 0), y = 50 + r * 64, k = mode === 'metal' ? 1 : ((r + c + (r === 0 && pos > 0.5 ? 1 : 0)) % 2 ? -1 : 1);
        ion(r === 0 ? top : layer, x, y, k);
      }
      if (mode === 'metal') { var i, rs = LE.seedRng('sea'); for (i = 0; i < 26; i++) { var ex = 30 + rs() * 400 + (on ? (st.t || 0) % 40 : 0), ey = 20 + rs() * 190; S('circle', { cx: Math.min(440, ex), cy: ey, r: 3.6, fill: '#f0b323', stroke: '#8a6200', 'stroke-width': .8 }, layer); } }
      if (mode === 'salt' && pos > 0.5) { S('path', { d: 'M20 98 L120 112 L90 120 L220 128 L160 136 L440 120', fill: 'none', stroke: XK.RED, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, layer); T(layer, W / 2, 242, 'Like charges now sit side by side. They push apart and the crystal cracks.', { size: 13, fill: XK.RED, bold: true }); }
      else if (mode === 'metal') T(layer, W / 2, 242, pos > 0.05 ? 'The ions slid. The sea of electrons moved with them. Nothing broke.' : 'Positive ions in a sea of electrons (yellow dots).', { size: 13, fill: XK.GREEN, bold: true });
      else T(layer, W / 2, 242, pos > 0.05 ? 'Almost... keep sliding.' : 'Positive and negative ions alternate.', { size: 13 });
    }
    draw();
    var row = el('div', 'row'); fig.appendChild(row);
    var sl = XK.slider(row, 'Slide the top row', 0, 1, 0.05, 0, function () {}); sl.oninput = function () { pos = +this.value; this.parentNode.lastChild.textContent = this.value; draw(); };
    if (mode === 'metal' && st.battery) {
      var b = el('button', 'btn', 'Connect a battery'); b.type = 'button'; row.appendChild(b);
      b.onclick = function () { on = !on; b.textContent = on ? 'Disconnect the battery' : 'Connect a battery'; if (on) timer = setInterval(function () { if (!document.body.contains(svg)) { clearInterval(timer); return; } st.t = (st.t || 0) + 8; draw(); }, 180); else clearInterval(timer); draw(); };
    }
  };

  /* ---------- items ---------- */
  var sel = function (host, label, opts) { var l = el('label', null, label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; s.appendChild(op); }); l.appendChild(s); host.appendChild(l); return s; };
  var PFX = [['', '(none)'], ['mono', 'mono-'], ['di', 'di-'], ['tri', 'tri-'], ['tetra', 'tetra-'], ['penta', 'penta-']];

  /* namebuild: a.m = [first, n1, second, n2]. The student picks the pieces; the page puts them together. */
  VT.customs.namebuild = function (a) {
    var m = a.m, want = N.name(m), els = [m[0]].concat(['C', 'N', 'O', 'S', 'P'].filter(function (e) { return e !== m[0] && e !== m[2]; }).slice(0, 2)).sort(), ends = ['O', 'F', 'Cl', 'S', 'I', 'N'];
    return { keyText: want, maxMiss: 3, worked: 'Prefix for the first only if more than one atom, then the element, then a prefix and the -ide ending for the second: ' + want + '.', answer: want,
      build: function (host, ctl, api) {
        host.appendChild(el('p', 'hint', 'Formula: ' + fm(m)));
        var row = el('div', 'row'); ctl.appendChild(row);
        var p1 = sel(row, 'First prefix', PFX), e1 = sel(row, 'First element', els.concat([m[0]]).filter(function (v, i, a2) { return a2.indexOf(v) === i; }).map(function (e) { return [e, N.NAME[e]]; })), p2 = sel(row, 'Second prefix', PFX), s2 = sel(row, 'Ending', ends.map(function (e) { return [e, N.STEM[e]]; }));
        var out = el('p', 'qtext'); ctl.appendChild(out); var go = el('button', 'btn primary', 'Check'); go.type = 'button'; ctl.appendChild(go);
        function made() { var fp = p1.value, sp = p2.value, sec = (/[ao]$/.test(sp) && N.STEM[s2.value][0] === 'o' ? sp.slice(0, -1) : sp) + N.STEM[s2.value]; return fp + N.NAME[e1.value] + ' ' + sec; }
        var upd = function () { out.textContent = made(); }; [p1, e1, p2, s2].forEach(function (s) { s.onchange = upd; }); upd();
        go.onclick = function () {
          if (made() === want) return api.solve();
          var msg = 'Not yet.';
          if (p1.value === 'mono') msg = 'Mono- is never put on the first element.'; else if (m[1] === 1 && p1.value) msg = 'The first element has one atom, so it gets no prefix.'; else if (m[1] > 1 && p1.value !== N.PREFIX[m[1]]) msg = 'The first element has ' + m[1] + ' atoms. Which prefix says ' + m[1] + '?';
          else if (e1.value !== m[0]) msg = 'Check the first element in the formula.'; else if (!p2.value) msg = 'The second element always gets a prefix, even for one atom.'; else if (p2.value !== N.PREFIX[m[3]]) msg = 'The second element has ' + m[3] + ' atom' + (m[3] > 1 ? 's' : '') + '. Which prefix says ' + m[3] + '?'; else if (s2.value !== m[2]) msg = 'Check the second element in the formula and its -ide ending.';
          api.miss(msg);
        };
      } };
  };

  /* formbuild: a.m = [first, n1, second, n2]; the name is given and the student sets the two subscripts. */
  VT.customs.formbuild = function (a) {
    var m = a.m, want = fm(m);
    return { keyText: want, maxMiss: 3, answer: want, worked: 'A prefix is the subscript of the element right after it. No prefix on the first element means 1. ' + N.name(m) + ' is ' + want + '.',
      build: function (host, ctl, api) {
        host.appendChild(el('p', 'qtext', N.name(m)));
        var row = el('div', 'row'); ctl.appendChild(row); var mkn = function (e) { var l = el('label', null, e + ' atoms '), s = el('select'); for (var i = 1; i <= 5; i++) { var o = el('option', null, String(i)); o.value = i; s.appendChild(o); } l.appendChild(s); row.appendChild(l); return s; };
        var mkn1 = mkn(m[0]), mkn2 = mkn(m[2]), out = el('p', 'qtext'); ctl.appendChild(out); var go = el('button', 'btn primary', 'Check'); go.type = 'button'; ctl.appendChild(go);
        var upd = function () { out.textContent = N.formula([m[0], +mkn1.value, m[2], +mkn2.value]); }; mkn1.onchange = mkn2.onchange = upd; upd();
        go.onclick = function () {
          if (+mkn1.value === m[1] && +mkn2.value === m[3]) return api.solve();
          api.miss(+mkn1.value === m[3] && +mkn2.value === m[1] && m[1] !== m[3] ? 'The prefix goes with the element after it. Read the prefix before each element name.' : (+mkn1.value === 1 && +mkn2.value === 1 ? 'A prefix tells how many atoms. Read each prefix.' : 'Check each prefix: it is the subscript of the element right after it. No prefix on the first element means 1.'));
        };
      } };
  };

  /* pantry: a.items = [[name, formula, why]]; sort each real thing into ionic, covalent or metallic. */
  VT.customs.pantry = function (a) {
    var items = a.items, kinds = [['ionic', 'Ionic'], ['covalent', 'Covalent'], ['metallic', 'Metallic']];
    return { keyText: items.map(function (i) { return i[0] + ' = ' + N.bond(i[1]); }).join('; '), maxMiss: 6, answer: 0, worked: 'Look at what each is made of: metal + nonmetal is ionic, nonmetal + nonmetal is covalent, a metal alone is metallic.',
      build: function (host, ctl, api) {
        var left = items.length, tb = el('table', 'vt-tbl'); ctl.appendChild(tb); var note = el('p', 'hint', ''); ctl.appendChild(note);
        items.forEach(function (it) {
          var tr = el('tr'), td0 = el('td', null, it[0] + ' (' + it[1] + ')'), td1 = el('td'), td2 = el('td'); td1.style.textAlign = 'left'; tr.appendChild(td0); tr.appendChild(td1); tr.appendChild(td2); tb.appendChild(tr);
          kinds.forEach(function (k) { var b = el('button', 'btn', k[1]); b.type = 'button'; b.onclick = function () {
            if (b.disabled) return; if (k[0] === N.bond(it[1])) { td1.textContent = k[1]; td2.textContent = it[2]; tr.style.background = 'color-mix(in srgb,#1c7d4a 15%,transparent)'; Array.prototype.forEach.call(td1.parentNode.querySelectorAll('button'), function (x) { x.remove(); }); if (--left === 0) api.solve(); }
            else api.miss(it[0] + ' is made of ' + N.parts(it[1]).map(function (x) { return x[0]; }).join(' and ') + '. Is each one a metal or a nonmetal? Use the table.'); };
            td1.appendChild(b); });
        });
      } };
  };
})();
