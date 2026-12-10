/* LK.standard(SPEC, opts): the whole standard lesson built from one spec. Load after lesson-kit.js (and qkit.js for calculus).
     SPEC   the neutral spec (templates/<course>/spec.js): targets, concepts, huddle, predicts, skills, pacing, misconceptions
     opts   { prefix: 'TPL',                         stamp prefix (3 letters)
              explore: function (card, c, K) {...}   draws this lesson's picture or sim into the Explore tab }
   It returns and registers the lesson config; the page then calls LE.start(window.LESSONS_REG[SPEC.id]).
   Tabs (standard names, in order): Start, Warm-up, Predict, Explore, Huddle, Build, Practice, Check, Wrap-up.
   Behaviours it wires: student IDs, placement warm-up, no-hint-ladder predictions, timed writable huddle, pace trimming, endless practice,
   notes that fill in, concepts button, keypad, stamp and report code. To change behaviour for one lesson, copy this file's step and edit it. */
(function () {
  'use strict';
  var LE = window.LE, el = LE.el;

  LK.standard = function (SPEC, opts) {
  opts = opts || {};
  var ID = SPEC.id, MATH = !!window.QKIT && (SPEC.course === 'calc' || SPEC.math), opt = function (o) { return MATH ? QKIT.inline(o) : o; };
  var K = LK.for({ id: ID, course: SPEC.course, prefix: opts.prefix || 'TPL', identity: 'id', title: SPEC.title, lib: { skills: SPEC.skills.map(function (sk) { return { id: sk.id, title: sk.title, gen: function (b, r) { var q = sk.gen(b, r); q.type = q.type || 'num'; q.math = MATH; q.keypad = true; return q; } }; }), preds: SPEC.predicts } }), qdone = LK.qdone;
  var T = K.TABS, steps = [];

  function skillQ(sk, band, tag, n) { var q = sk.gen(band, LE.seedRng(tag + ':' + n + ':' + band)); q.id = tag + '.' + n; q.type = q.type || 'num'; q.math = MATH; q.head = sk.title; q.keypad = true; return q; }

  /* Start: ID card, targets, the day's tabs. */
  steps.push(K.startStep({ title: SPEC.title, question: SPEC.question, targets: SPEC.targets, tabs: SPEC.tabs, trailer: SPEC.trailer }));

  /* Visual-tutorial lesson (SPEC.tutorial, calculus 4.4 on): fully independent, no huddle and no teacher talk.
     Tabs: Start, Warm-up, Predict, Concept (a slide show of pictures with questions), I do (one problem worked out on a board, step by step),
     You do (problems at the student's level), Practice (endless), Check, Wrap-up. Same save-and-resume, no clock, no stamp as the self-paced branch below.
     The slide show is calculus/shared/vtut.js; its pictures are calculus/shared/scenes.js. SPEC.tutorial = { moves, concept:{title,target,frames}, ido:{target,problem,frames}, summary:[...] }. */
  if (SPEC.tutorial) {
    var TU = SPEC.tutorial, VTK = window.VT;
    var mathQ2 = function (r, extra) { var q = { type: 'choice', math: MATH, head: r.title, prompt: r.prompt, options: r.options.map(opt), answer: r.answer, maxMiss: 2, worked: opt(r.why) }; q.id = r.id; for (var k in extra) q[k] = extra[k]; return q; };
    var allDone2 = function (list) { return list.every(function (r) { return qdone(r.id); }); };
    var rev2 = (SPEC.review || []).slice(0, 3), movesBar = function (card) { if (!TU.moves) return; var ol = el('ol', 'vt-moves'); TU.moves.forEach(function (m) { ol.appendChild(el('li', null, m)); }); card.appendChild(ol); };
    var scriptHtml = function (frames) { return '<ol>' + VTK.script(frames).map(function (s) { return '<li><b>' + VTK.inline(s.head || '') + '</b>' + (s.move ? ' <i>(' + s.move + ')</i>' : '') + ' ' + VTK.inline(s.say || '') + (s.ask ? '<br><i>Question:</i> ' + VTK.inline(s.ask) + ' <b>Answer: ' + VTK.inline(s.answer) + '</b>' : '') + '</li>'; }).join('') + '</ol>'; };
    steps.push({ id: 'warmup', label: T.warmup,
      render: function (card, c) { var S = c.S; K.head(card, T.warmup, 'I can show what I already know.', 'Up next: you make predictions.'); if (!S.band0) { S.band0 = 1; S.band = 1; S.bandLog.push('start:1'); LE.save(); } rev2.forEach(function (r) { LE.ask(card, mathQ2(r)); }); },
      canLeave: function () { return allDone2(rev2); },
      teacher: function () { return '<p>Three easy review items, no placement. Everyone starts at band 1. Answers: ' + rev2.map(function (r) { return r.id + ' = ' + opt(r.options[r.answer]); }).join('; ') + '.</p>'; } });
    steps.push({ id: 'predict', label: T.predict,
      render: function (card, c) { K.head(card, T.predict, 'I can predict before I learn it.', 'Up next: a short picture tutorial.'); SPEC.predicts.forEach(function (p) { LE.ask(card, mathQ2(p, { maxMiss: 1 })); }); },
      canLeave: function () { return allDone2(SPEC.predicts); },
      teacher: function () { return '<p>Correct: ' + SPEC.predicts.map(function (p) { return p.id + ' = ' + opt(p.options[p.answer]); }).join('; ') + '. One try each; the reason is shown after. The tutorial that follows answers each one.</p>'; } });
    steps.push({ id: 'concept', label: 'Concept',
      render: function (card, c) { K.head(card, 'Concept: ' + TU.concept.title, TU.concept.target, 'Up next: you watch one problem worked out, move by move.'); VTK.show(card, TU.concept.frames, { tab: 'c', S: c.S, key: c.key, prefix: ID }); },
      canLeave: function (c) { return VTK.complete(TU.concept.frames, 'c', ID, c.S); },
      teacher: function () { return '<p>The concept tutorial: ' + TU.concept.frames.length + ' pictures, each with a short line and (usually) a question. No teacher talk is needed. Next unlocks when the question is answered; two misses show the answer. The script:</p>' + scriptHtml(TU.concept.frames); } });
    steps.push({ id: 'ido', label: 'I do',
      render: function (card, c) {
        K.head(card, 'I do: watch me work one', TU.ido.target, 'Up next: you do the same moves on your own problems.');
        movesBar(card); var pb = el('div', 'vt-problem'); pb.innerHTML = VTK.inline(TU.ido.problem); card.appendChild(pb);
        VTK.show(card, TU.ido.frames, { tab: 'i', S: c.S, key: c.key, prefix: ID, boardTitle: 'My work so far' });
      },
      canLeave: function (c) { return VTK.complete(TU.ido.frames, 'i', ID, c.S); },
      teacher: function () { return '<p>One problem worked out on a board, move by move. The student answers one small question at each move. The last frame names the common slip. The script:</p>' + scriptHtml(TU.ido.frames); } });
    steps.push({ id: 'build', label: 'You do',
      render: function (card, c) {
        K.head(card, 'You do', SPEC.buildTarget || SPEC.targets[0], 'Up next: endless practice at your level.');
        movesBar(card); card.appendChild(el('p', 'hint', 'Use the same moves you just watched. Hints come one at a time if you get stuck.'));
        var b = LE.band(); for (var i = 0; i < 4; i++) LE.ask(card, skillQ(SPEC.skills[i % SPEC.skills.length], b, 'b', i));
      },
      canLeave: function () { for (var i = 0; i < 4; i++) if (!qdone('b.' + i)) return false; return true; },
      teacher: function () { return '<p>Four problems at the student’s band, from the lesson’s generators. Hints appear one at a time and point to a move; named wrong answers explain the specific slip. Nothing is trimmed.</p>'; } });
    steps.push({ id: 'practice', label: T.practice,
      render: function (card, c) { K.head(card, T.practice, 'I can solve problems at my level.', 'Up next: a two-question check.'); K.morePractice(card, c); },
      canLeave: function (c) { return (c.S.d.more && c.S.d.more.n || 0) >= 4; },
      teacher: function () { return '<p>Practice never runs out. Everyone does at least four; the level moves with each answer.</p>'; } });
    steps.push({ id: 'check', label: T.check,
      render: function (card, c) { K.head(card, T.check, 'I can do it without help.', 'Up next: your notes.'); var b = LE.band(); ['C1', 'C2'].forEach(function (id, i) { var q = skillQ(SPEC.skills[(SPEC.checkSkills || [0, 1])[i]], b, 'chk', i); q.id = id; q.maxMiss = 2; LE.ask(card, q); }); },
      canLeave: function () { return qdone('C1') && qdone('C2'); },
      teacher: function () { return '<p>Two questions at the student’s level, two tries each.</p>'; } });
    steps.push({ id: 'notes', label: T.notes,
      render: function (card, c) {
        card.appendChild(el('h2', null, 'Wrap-up and notes'));
        var ul = el('ul'); (TU.summary || []).forEach(function (s) { var li = el('li'); li.innerHTML = VTK.inline(s); ul.appendChild(li); }); card.appendChild(el('h3', null, 'The big ideas')); card.appendChild(ul);
        var ex = el('div', 'prose'); ex.innerHTML = '<p><b>My notes</b> is a study sheet the page writes from your own work: your predictions, the problem you watched, and the problems you solved. Print it or save it as a PDF to study from.</p><p>Your work is saved in this browser. You can close the page at any time and open it again on this device to pick up where you stopped.</p>'; card.appendChild(ex);
        var row = el('div', 'row'), v = el('button', 'btn primary', 'View my notes'); v.type = 'button'; v.onclick = function () { LE.setViewNotes(true); LE.render(); window.scrollTo(0, 0); };
        var pr = el('button', 'btn', 'Print or save as PDF'); pr.type = 'button'; pr.onclick = function () { LE.print(); };
        var tx = el('button', 'btn', 'Download LaTeX (.tex)'); tx.type = 'button'; tx.onclick = function () { LE.downloadTex(); };
        row.appendChild(v); row.appendChild(pr); row.appendChild(tx); card.appendChild(row);
        card.appendChild(el('h3', null, 'Keep practicing')); card.appendChild(el('p', 'hint', 'The questions keep coming at your level, and each one goes into your notes. Stop whenever you are ready.'));
        K.morePractice(card, c); if (window.MrD && MrD.profile) MrD.profile.record(K.profileRecord(c.S));
      },
      canLeave: function () { return true; },
      teacher: function () { return '<p>No stamp and no report code. Scores are saved on this device (<code>MrD.profile.record</code>). A student can stop and resume on the same device.</p>'; } });
    var notesDocTut = function (c) {
      var S = c.S, secs = [], work = [];
      secs.push({ title: 'My targets', blocks: [{ type: 'list', items: SPEC.targets }] });
      secs.push({ title: 'My predictions', blocks: SPEC.predicts.map(function (p) { var s = LE.qs(p.id); return { type: 'box', label: p.title + ':', text: s && s.pick != null ? LK.plain(p.options[s.pick]) + (s.ok ? ' (right)' : ' (answer: ' + LK.plain(p.options[p.answer]) + ')') : '' }; }) });
      secs.push({ title: 'The big ideas', blocks: [{ type: 'list', items: (TU.summary || []).map(LK.plain) }] });
      TU.ido.frames.forEach(function (f) { if (f.workClear) work = []; (f.work || []).forEach(function (w) { work.push(LK.plain(w)); }); });
      secs.push({ title: 'The problem I watched', blocks: [{ type: 'p', text: LK.plain(TU.ido.problem) }, { type: 'list', items: work }] });
      var slip = TU.ido.frames.filter(function (f) { return f.slip; })[0]; if (slip) secs.push({ title: 'The common slip', blocks: [{ type: 'p', text: LK.plain(slip.say) }] });
      var log = ((S.d.more && S.d.more.log) || []).map(function (x) { return { type: 'box', label: x.title + ':', text: x.p + ' → ' + x.a + '. ' + x.w }; });
      secs.push({ title: 'Problems I solved', blocks: log.length ? log : [{ type: 'p', text: 'Your solved problems appear here.' }] });
      return { title: SPEC.title, sections: secs };
    };
    var cfgTU = { id: ID, course: SPEC.course, version: 1, title: SPEC.title, subtitle: 'Online lesson · pictures first, then your turn · go at your own pace', identity: 'id', keypad: true, lock: true, selfPaced: true, tutorial: true, maxBand: 3,
      steps: steps, notes: notesDocTut, concepts: SPEC.concepts, conceptTabs: null, gates: [] };
    (window.LESSONS_REG = window.LESSONS_REG || {})[ID] = cfgTU;
    return cfgTU;
  }

  /* Self-paced lesson (SPEC.selfPaced): no clock, no trimming, no skipping, no end mark, no stamp or report code.
     Every tab is required, in order. Progress saves per device, so a student can stop and finish the next day.
     Warm-up is the spec's review items (3 at most). Explore is required and draws its own stations (opts.explore).
     The Huddle tab keeps Mr. D's notes (no code, no clock) and adds the spec's mid-lesson check (SPEC.mid). */
  if (SPEC.selfPaced) {
    var mathQ = function (r, extra) { var q = { type: 'choice', math: MATH, head: r.title, prompt: r.prompt, options: r.options.map(opt), answer: r.answer, maxMiss: 2, worked: opt(r.why) }; q.id = r.id; for (var k in extra) q[k] = extra[k]; return q; };
    var allDone = function (list) { return list.every(function (r) { return qdone(r.id); }); };
    var review = (SPEC.review || []).slice(0, 3), mid = SPEC.mid || [], station = SPEC.exploreIds || [], obs = SPEC.observe || [];
    steps.push({ id: 'warmup', label: T.warmup,
      render: function (card, c) {
        var S = c.S; K.head(card, T.warmup, 'I can show what I already know.', 'Up next: you make predictions.');
        if (!S.band0) { S.band0 = 1; S.band = 1; S.bandLog.push('start:1'); LE.save(); }
        review.forEach(function (r) { LE.ask(card, mathQ(r)); });
      },
      canLeave: function () { return allDone(review); },
      teacher: function () { return '<p>Three easy review items, no placement. Everyone starts at band 1. Answers: ' + review.map(function (r) { return r.id + ' = ' + opt(r.options[r.answer]); }).join('; ') + '.</p>'; } });
    steps.push({ id: 'predict', label: T.predict,
      render: function (card, c) {
        K.head(card, T.predict, 'I can predict before I test.', 'Up next: you explore three stations with your hands.');
        SPEC.predicts.forEach(function (p) { LE.ask(card, mathQ(p, { maxMiss: 1 })); });
      },
      canLeave: function () { return allDone(SPEC.predicts); },
      teacher: function () { return '<p>Correct: ' + SPEC.predicts.map(function (p) { return p.id + ' = ' + opt(p.options[p.answer]); }).join('; ') + '. One try each; the answer is explained after.</p>'; } });
    steps.push({ id: 'explore', label: T.explore,
      render: function (card, c) {
        K.head(card, T.explore, SPEC.exploreTarget || SPEC.targets[0], 'Up next: notes, then problems.');
        if (opts.explore) opts.explore(card, c, K);
        obs.forEach(function (o) { LE.ask(card, mathQ({ id: o.id, title: 'What did you see?', prompt: o.prompt, options: o.options, answer: o.answer, why: o.why || '' }, { maxMiss: 1 })); });
      },
      canLeave: function () { return station.every(qdone) && allDone(obs); },
      teacher: function () { return '<p>Required, in order, no clock. Each station is a hands-on item the student must solve. ' + (SPEC.exploreTeacher || '') + '</p>'; } });
    steps.push({ id: 'huddle', label: 'Notes',   /* same step id as the class version, so saved work and tests line up; a solo student reads and fills in, no teacher talk */
      render: function (card, c) {
        var S = c.S; K.head(card, 'Notes', SPEC.huddleTarget || SPEC.targets[0], 'Up next: problems at your level.');
        card.appendChild(el('p', 'hint', 'Read each definition and the example, and fill in the blanks. Take your time: nothing here is timed.'));
        S.d.hud = S.d.hud || {};
        var host = el('div'); card.appendChild(host);
        MrD.huddle.render(host, SPEC.huddle, S.d.hud, { key: c.key, onChange: function () { LE.save(); } });
        if (mid.length) card.appendChild(el('h3', null, 'Check yourself'));
        mid.forEach(function (r) { LE.ask(card, mathQ(r)); });
      },
      canLeave: function () { return allDone(mid); },
      teacher: function () { return '<p>The Notes tab (the huddle content, for a solo student): no clock, no code, no teacher talk. The student reads the notes and fills the blanks at their own pace, then answers the mid-lesson check. Check answers: ' + mid.map(function (r) { return r.id + ' = ' + opt(r.options[r.answer]); }).join('; ') + '. Fill-in answers are in the make-up key PDF.</p>'; } });
    steps.push({ id: 'build', label: T.build,
      render: function (card, c) {
        K.head(card, T.build, SPEC.buildTarget || SPEC.targets[0], 'Up next: endless practice at your level.');
        var b = LE.band(); for (var i = 0; i < 4; i++) LE.ask(card, skillQ(SPEC.skills[i % SPEC.skills.length], b, 'b', i));
      },
      canLeave: function () { for (var i = 0; i < 4; i++) if (!qdone('b.' + i)) return false; return true; },
      teacher: function () { return '<p>Four problems at the student’s band. Hints appear one at a time and point to a step; nothing is trimmed.</p>'; } });
    steps.push({ id: 'practice', label: T.practice,
      render: function (card, c) { K.head(card, T.practice, 'I can solve problems at my level.', 'Up next: a two-question check.'); K.morePractice(card, c); },
      canLeave: function (c) { return (c.S.d.more && c.S.d.more.n || 0) >= 4; },
      teacher: function () { return '<p>Practice never runs out. Everyone does at least four; the level moves with each answer.</p>'; } });
    steps.push({ id: 'check', label: T.check,
      render: function (card, c) {
        K.head(card, T.check, 'I can do it without help.', 'Up next: your notes.');
        var b = LE.band(); ['C1', 'C2'].forEach(function (id, i) { var q = skillQ(SPEC.skills[(SPEC.checkSkills || [0, 1])[i]], b, 'chk', i); q.id = id; q.maxMiss = 2; LE.ask(card, q); });
      },
      canLeave: function () { return qdone('C1') && qdone('C2'); },
      teacher: function () { return '<p>Two questions at the student’s level, two tries each.</p>'; } });
    steps.push({ id: 'notes', label: T.notes,
      render: function (card, c) {
        card.appendChild(el('h2', null, 'Wrap-up and notes'));
        var ex = el('div', 'prose');
        ex.innerHTML = '<p><b>My notes</b> is a study sheet the page writes from your own work: your predictions, your rule, your definitions and the problems you solved. Print it or save it as a PDF to study from.</p><p>Your work is saved in this browser. You can close the page at any time and open it again on this device to pick up where you stopped.</p>';
        card.appendChild(ex);
        var row = el('div', 'row'), v = el('button', 'btn primary', 'View my notes'); v.type = 'button'; v.onclick = function () { LE.setViewNotes(true); LE.render(); window.scrollTo(0, 0); };
        var pr = el('button', 'btn', 'Print or save as PDF'); pr.type = 'button'; pr.onclick = function () { LE.print(); };
        var tx = el('button', 'btn', 'Download LaTeX (.tex)'); tx.type = 'button'; tx.onclick = function () { LE.downloadTex(); };
        row.appendChild(v); row.appendChild(pr); row.appendChild(tx); card.appendChild(row);
        card.appendChild(el('h3', null, 'Keep practicing'));
        card.appendChild(el('p', 'hint', 'The questions keep coming at your level, and each one goes into your notes. Stop whenever you are ready.'));
        K.morePractice(card, c);
        if (window.MrD && MrD.profile) MrD.profile.record(K.profileRecord(c.S));
      },
      canLeave: function () { return true; },
      teacher: function (c) { return '<p>No stamp and no report code. Scores are saved on this device (<code>MrD.profile.record</code>). The lesson never ends by the clock: a student can stop and resume on the same device.</p>'; } });
    var cfgSP = { id: ID, course: SPEC.course, version: 1, title: SPEC.title, subtitle: 'Online lesson · go at your own pace', identity: 'id', keypad: true, lock: true, selfPaced: true, maxBand: 3,
      steps: steps, notes: null, concepts: SPEC.concepts, conceptTabs: null, gates: [] };
    cfgSP.notes = function (c) { var d = notesDoc(c); return d; };
    (window.LESSONS_REG = window.LESSONS_REG || {})[ID] = cfgSP;
    return cfgSP;
  }

  /* Warm-up doubles as placement: start at band 1, climb on first-try rights, stop at two misses (MrD.place). */
  steps.push({ id: 'warmup', label: T.warmup,
    render: function (card, c) {
      var S = c.S; K.head(card, T.warmup, 'I can show what I already know.', 'Up next: you make three predictions.');
      var P = S.d.place || (S.d.place = MrD.place.start({ maxBand: 4, seedBand: seedBand(S) }));
      if (P.done) { card.appendChild(el('p', 'msg ok', 'Warm-up saved. Let’s go.')); return; }
      var sk = SPEC.skills[P.asked % SPEC.skills.length], q = skillQ(sk, P.band, 'w', P.asked);
      q.maxMiss = 1; q.head = 'Warm-up ' + (P.asked + 1);
      q.onDone = function () {
        var st = LE.qs(q.id), ok = !!(st && st.ok && st.misses === 0);
        S.d.place = MrD.place.next(P, ok);
        if (S.d.place.done) { S.band0 = S.d.place.placed; S.band = S.band0; S.warm = S.d.place.log.filter(function (x) { return x.ok; }).length; S.bandLog.push('start:' + S.band0); }
        LE.save(); setTimeout(LE.render, 700);
      };
      LE.ask(card, q);
    },
    canLeave: function (c) { return !!(c.S.d.place && c.S.d.place.done); },
    teacher: function () { return '<p>Placement is silent. It starts at band 1, moves up on a first-try right, and stops at two misses (at most 8 items). The student is placed at the highest band cleared. Last lesson’s band seeds the start one band lower.</p>'; } });

  function seedBand(S) {
    try { var rec = MrD.profile.all().filter(function (r) { return r.first === S.first && r.course === SPEC.course; }).pop(); if (!rec) return 0;
      return rec.items.reduce(function (m, x) { return x.ok && x.firstTry ? Math.max(m, x.band || 0) : m; }, 0); } catch (e) { return 0; }
  }

  /* Predict: one try each, no hint ladder (the ladder stops here on purpose). */
  steps.push({ id: 'predict', label: T.predict,
    render: function (card, c) {
      K.head(card, T.predict, 'I can predict before I test.', 'Up next: you explore and check your predictions.');
      SPEC.predicts.forEach(function (p) {
        var q = { id: p.id, type: 'choice', math: MATH, head: p.title, prompt: p.prompt, options: p.options.map(opt), answer: p.answer, maxMiss: 1, worked: opt(p.why) };
        LE.ask(card, q);
      });
    },
    canLeave: function () { return SPEC.predicts.every(function (p) { return qdone(p.id); }); },
    teacher: function () { return '<p>Correct: ' + SPEC.predicts.map(function (p) { return p.id + ' = ' + opt(p.options[p.answer]); }).join('; ') + '. One try each; the answer is explained after.</p>'; } });

  /* Explore: the lesson's own picture or sim (opts.explore). Optional and lowest priority: pacing skips it first. */
  steps.push({ id: 'explore', label: T.explore, optional: true,
    render: function (card, c) {
      K.head(card, T.explore, SPEC.exploreTarget || SPEC.targets[0], 'Up next: Mr. D huddles with the class.');
      if (opts.explore) opts.explore(card, c, K);
      (SPEC.observe || []).forEach(function (o) { LE.ask(card, { id: o.id, type: 'choice', math: MATH, head: 'What did you see?', prompt: o.prompt, options: o.options.map(opt), answer: o.answer, maxMiss: 1 }); });
    },
    canLeave: function () { return true; },
    teacher: function () { return '<p>Optional and lowest priority. The pace plan skips it first when the class is behind.' + (SPEC.exploreTeacher ? ' ' + SPEC.exploreTeacher : '') + '</p>'; } });

  /* Huddle: timed by the clock (spec.pacing.huddles), written on by the student, never blocks. */
  steps.push(K.huddleStep({ target: SPEC.huddleTarget || SPEC.targets[0], spec: SPEC.huddle, gateKey: 'h1',
    teacher: function () { return '<p>Pulled in at minute ' + MrD.pace.huddlesOf(SPEC.pacing)[0].atMin + ' by the clock. Walk the definitions, work the example on the board, then label the figure. Students fill the blanks as you write them. The answers are in the make-up key PDF.</p>'; } }));

  /* Build: the rule in the student's own words, as short items. LE.items() shrinks the count when the class runs behind. */
  steps.push({ id: 'build', label: T.build,
    render: function (card, c) {
      K.head(card, T.build, SPEC.buildTarget || 'I can use a = F / m on a new problem.', 'Up next: endless practice at your level.');   /* buildTarget is optional; the old default is kept so existing lessons do not change */
      var n = LE.items('build', 4), b = LE.band();
      for (var i = 0; i < n; i++) LE.ask(card, skillQ(SPEC.skills[i % SPEC.skills.length], b, 'b', i));
    },
    canLeave: function () { var n = LE.items('build', 4); for (var i = 0; i < n; i++) if (!qdone('b.' + i)) return false; return true; },
    teacher: function () { return '<p>Four problems at the student’s band; two when the class is behind. Hints appear one at a time and stop early: practice is where the ladder is full.</p>'; } });

  /* Practice: never runs out; each answer lands in the notes. */
  steps.push({ id: 'practice', label: T.practice,
    render: function (card, c) {
      K.head(card, T.practice, 'I can solve problems at my level.', 'Up next: a two-question check.');
      K.morePractice(card, c);
    },
    canLeave: function (c) { return (c.S.d.more && c.S.d.more.n || 0) >= LE.items('practice', 4); },
    teacher: function () { return '<p>Practice is endless. Everyone does at least four; the level moves up or down with each answer.</p>'; } });

  steps.push({ id: 'check', label: T.check,
    render: function (card, c) {
      K.head(card, T.check, 'I can do it without help.', 'Up next: your notes and stamp.');
      var b = LE.band(); ['C1', 'C2'].forEach(function (id, i) { var q = skillQ(SPEC.skills[(SPEC.checkSkills || [0, 1])[i]], b, 'chk', i); q.id = id; q.maxMiss = 2; LE.ask(card, q); });
    },
    canLeave: function () { return qdone('C1') && qdone('C2'); },
    teacher: function () { return '<p>Two questions at the student’s level, two tries each.</p>'; } });

  function reportFields(S) {
    var mlog = (S.d.more && S.d.more.log) || [], c1 = LE.qs('C1'), c2 = LE.qs('C2');
    return ['v1', S.first, S.period, S.band0, S.band, S.warm == null ? '' : S.warm,
      (c1 && c1.ok && c1.misses === 0 ? 1 : 0) + '-' + (c2 && c2.ok && c2.misses === 0 ? 1 : 0), LE.today(), LE.reached().idx + 1, S.ended ? 't' : 'f',
      mlog.length + '-' + mlog.filter(function (x) { return x.misses === 0; }).length, Object.keys(S.skip || {}).join('+')];
  }
  steps.push(K.notesStep({ reportFields: reportFields, teacher: function (c) { return '<p>Stamp for this device: <b>' + K.stamp(c.S) + '</b>. The report code lists the ID, the placement band, the check result, and any tabs the pace plan skipped.</p>'; } }));

  /* Notes fill in as the student works: their predictions, their huddle blanks, the problems they solved. */
  function notesDoc(c) {
    var S = c.S, secs = [], pl = MrD.huddle.plain(SPEC.huddle, false);
    secs.push({ title: 'My targets', blocks: [{ type: 'list', items: SPEC.targets }] });
    secs.push({ title: 'My predictions', blocks: SPEC.predicts.map(function (p) { var s = LE.qs(p.id); return { type: 'box', label: p.title + ':', text: s && s.pick != null ? LK.plain(p.options[s.pick]) + (s.ok ? ' (right)' : ' (answer: ' + LK.plain(p.options[p.answer]) + ')') : '' }; }) });
    var hud = S.d.hud || {}, hb = [], i = 0;
    pl.defs.concat(pl.example, pl.tags).forEach(function (line) { hb.push({ type: 'p', text: line }); });
    var filled = Object.keys(hud).filter(function (k) { return hud[k]; }).map(function (k) { return hud[k]; });
    if (filled.length) hb.push({ type: 'box', label: 'My filled-in blanks:', text: filled.join(' · ') });
    secs.push({ title: SPEC.selfPaced ? 'Notes' : 'Huddle notes', blocks: hb });
    var log = ((S.d.more && S.d.more.log) || []).map(function (x) { return { type: 'box', label: x.title + ':', text: x.p + ' → ' + x.a + '. ' + x.w }; });
    secs.push({ title: 'Problems I solved', blocks: log.length ? log : [{ type: 'p', text: 'Your solved problems appear here.' }] });
    var sk = Object.keys(S.skip || {}); if (sk.length) secs.push({ title: 'Do at home', blocks: [{ type: 'list', items: sk.map(function (k) { return 'Finish the ' + k + ' tab.'; }) }] });
    return { title: SPEC.title, sections: secs };
  }

  var cfg = { id: ID, course: SPEC.course, version: 1, title: SPEC.title, subtitle: 'Online lesson', identity: 'id', keypad: true, lock: true,
    steps: steps, notes: notesDoc, concepts: SPEC.concepts, conceptTabs: (SPEC.course === 'stats' && window.NK) ? NK.conceptTabs() : null, pacing: SPEC.pacing, gates: MrD.pace.huddlesOf(SPEC.pacing).map(function (h) { return { key: h.key, label: 'Huddle' }; }) };
  (window.LESSONS_REG = window.LESSONS_REG || {})[ID] = cfg;
  return cfg;
  };
})();
