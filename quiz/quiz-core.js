/* Live quiz: the parts both pages share, with no page or network code (tested in tests/unit/quiz-core.test.js).

   Question text format (paste into the host page):
     Title: Chemical reactions        optional, any line before the first question
     Time: 20                         optional, seconds per question (5 to 120, default 20)

     What forms when H2 burns in O2?  a question is its first line
     * H2O                            * marks a right answer (one or more)
     - H2O2                           - marks a wrong answer
     - OH                             2 to 4 answers
                                      a blank line ends the question
   In questions and answers, a digit right after a letter or ) is a subscript (H2O, Ca(OH)2),
   ^ starts a superscript charge (Na^+, SO4^2-), and -> becomes an arrow. */
(function () {
  var Q = {};

  Q.parse = function (text) {
    var out = { title: 'Quiz', time: 20, questions: [], errors: [] };
    var blocks = String(text || '').replace(/\r/g, '').split(/\n\s*\n/);
    blocks.forEach(function (block) {
      var lines = block.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), q = null;
      lines.forEach(function (line) {
        var m;
        if (!q && (m = line.match(/^title\s*:\s*(.+)$/i))) { out.title = m[1]; return; }
        if (!q && (m = line.match(/^time\s*:\s*(\d+)/i))) { out.time = Math.min(120, Math.max(5, +m[1])); return; }
        if ((m = line.match(/^([*+-])\s*(.+)$/)) && q) { q.opts.push(m[2]); if (m[1] !== '-') q.right.push(q.opts.length - 1); return; }
        if (!q) { q = { text: line.replace(/^\d+[.)]\s*/, ''), opts: [], right: [] }; return; }
        q.text += ' ' + line;   // a long question wrapped onto a second line
      });
      if (!q) return;
      var n = out.questions.length + 1;
      if (q.opts.length < 2 || q.opts.length > 4) out.errors.push('Question ' + n + ' needs 2 to 4 answers (it has ' + q.opts.length + ').');
      else if (!q.right.length) out.errors.push('Question ' + n + ' has no right answer: put * in front of it.');
      else out.questions.push(q);
    });
    if (!out.questions.length && !out.errors.length) out.errors.push('No questions found.');
    return out;
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  // Escaped HTML with chemistry formatting. Safe for innerHTML: everything is escaped before tags are added.
  Q.fmt = function (s) {
    return esc(s)
      .replace(/-&#62;/g, '→')
      .replace(/\^([0-9]*[+-])/g, '<sup>$1</sup>')
      .replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
  };

  // Points for a right answer: 500 for being right, up to 500 more for speed. A wrong answer scores 0.
  Q.points = function (msLeft, msTotal) {
    var f = Math.max(0, Math.min(1, msLeft / msTotal));
    return 500 + Math.round(500 * f);
  };

  // Game code: no 0/O, 1/I/L so it reads well off a projector.
  Q.code = function (rand) {
    var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += A[Math.floor((rand || Math.random)() * A.length)];
    return s;
  };

  // Ranked list: highest score first, ties share a rank.
  Q.rank = function (players) {
    var list = players.slice().sort(function (a, b) { return b.score - a.score || a.name.localeCompare(b.name); });
    list.forEach(function (p, i) { p.rank = i && p.score === list[i - 1].score ? list[i - 1].rank : i + 1; });
    return list;
  };

  // Answers in a random order for each game, so the right one is not always where it was typed.
  Q.shuffle = function (questions, rand) {
    rand = rand || Math.random;
    return questions.map(function (q) {
      var order = q.opts.map(function (_, k) { return k; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      return { text: q.text, opts: order.map(function (k) { return q.opts[k]; }), right: order.map(function (k, i) { return q.right.indexOf(k) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; }) };
    });
  };

  Q.cleanName = function (s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 20); };

  if (typeof module !== 'undefined') module.exports = Q; else window.Quiz = Q;
})();
