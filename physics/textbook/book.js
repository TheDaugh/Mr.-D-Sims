/* Mr. D's Sims textbook engine: answer-and-retry question sets and key-word matching.
   Book.set(el, items, {id, title})  renders a set of questions. Items:
     {type:"mc", q, choices:[...], answer:i, why, miss:{i:"hint"}}
     {type:"num", make(r) -> {q, answer, unit, how, traps:[[value, "hint"], ...]}}   r() is a seeded random in [0,1)
   Book.keywords(el, [[term, definition], ...], {id})
   Scores stay on this device only (localStorage "mrd-book:<id>"). */
(function () {
  "use strict";
  var B = window.Book = {};

  // shortcut: seeds come from the clock, not the student ID; tie to MrD.ids if Ian wants the same numbers per student.
  B.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  B.pick = function (r, list) { return list[Math.floor(r() * list.length)]; };
  B.fmt = function (x, sig) { var t = String(Number(Number(x).toPrecision(sig || 2))); return t.replace("-", "\u2212"); };
  B.parse = function (text) {
    var t = String(text).trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/,/g, "").replace(/\s+/g, "");
    t = t.replace(/[a-z\u00b7\/*·]+.*$/i, ""); // drop a typed unit
    return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  };
  B.close = function (a, b) { return Math.abs(a - b) <= Math.max(0.02 * Math.abs(b), 0.005); };

  function e(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function store(id) { try { return JSON.parse(localStorage.getItem("mrd-book:" + id)) || {}; } catch (x) { return {}; } }
  function save(id, v) { try { localStorage.setItem("mrd-book:" + id, JSON.stringify(v)); } catch (x) {} }

  // Judge a typed number: right, wrong sign, a known trap, or plain wrong.
  B.judge = function (value, it) {
    if (isNaN(value)) return { ok: false, msg: "Type a number (the unit is already written for you)." };
    if (B.close(value, it.answer)) return { ok: true };
    var traps = it.traps || [];
    for (var i = 0; i < traps.length; i++) if (!B.close(it.answer, traps[i][0]) && B.close(value, traps[i][0])) return { ok: false, msg: traps[i][1] };
    if (it.answer !== 0 && B.close(-value, it.answer)) return { ok: false, msg: "Right size, wrong sign. Check which way is + and which way the object moves." };
    return { ok: false, msg: it.hint || "Not yet. Draw the picture, mark which way is +, then try again." };
  };

  function mcItem(box, item, r, done) {
    var order = item.choices.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    var fb = e("p", "fb"); fb.setAttribute("aria-live", "polite");
    var misses = 0, over = false;
    order.forEach(function (k) {
      var b = e("button", "ch", item.choices[k]); b.type = "button";
      b.onclick = function () {
        if (over || b.classList.contains("no")) return;
        if (k === item.answer) {
          over = true; b.classList.add("yes"); fb.className = "fb ok"; fb.innerHTML = "Right. " + (item.why || ""); done(misses === 0);
        } else {
          misses++; b.classList.add("no"); fb.className = "fb bad";
          fb.innerHTML = (item.miss && item.miss[k]) || "Not that one. Read the question again and try another.";
        }
      };
      box.appendChild(b);
    });
    box.appendChild(fb);
  }

  function numItem(box, item, r, done) {
    var it = item.make(r);
    box.querySelector(".q").innerHTML += " " + it.q;
    var row = e("div", "row"), inp = e("input"), unit = e("span", null, it.unit || ""), go = e("button", "btn", "Check");
    inp.inputMode = "decimal"; inp.autocomplete = "off"; inp.setAttribute("aria-label", "Your answer"); go.type = "button";
    row.append(inp, unit, go); box.appendChild(row);
    var fb = e("p", "fb"); fb.setAttribute("aria-live", "polite"); box.appendChild(fb);
    var misses = 0, over = false, shown = false;
    function check() {
      if (over) return;
      var j = B.judge(B.parse(inp.value), it);
      if (j.ok) { over = true; inp.disabled = true; go.remove(); fb.className = "fb ok"; fb.innerHTML = "Right: " + B.fmt(it.answer, 3) + " " + (it.unit || "") + "."; done(misses === 0 && !shown); return; }
      misses++; fb.className = "fb bad"; fb.innerHTML = j.msg;
      if (misses >= 2 && !shown && it.how) {
        var s = e("button", "btn ghost", "Show me how"); s.type = "button";
        s.onclick = function () { shown = true; s.replaceWith(e("div", "how", it.how + "<br>Now type the answer to finish.")); };
        fb.appendChild(document.createElement("br")); fb.appendChild(s);
      }
    }
    go.onclick = check; inp.onkeydown = function (ev) { if (ev.key === "Enter") check(); };
  }

  B.set = function (el, items, opt) {
    opt = opt || {};
    var seed = Date.now();
    function render() {
      el.innerHTML = ""; el.classList.add("set");
      var r = B.rng(seed), firsts = 0, finished = 0;
      var foot = e("div", "score");
      items.forEach(function (item, n) {
        var box = e("div", "item"), q = e("p", "q", (items.length > 1 ? '<span class="n">' + (n + 1) + ".</span>" : "") + (item.q || ""));
        box.appendChild(q); el.appendChild(box);
        (item.type === "num" ? numItem : mcItem)(box, item, r, function (first) {
          if (first) firsts++; finished++;
          if (finished === items.length) end();
        });
      });
      if (items.length > 1) el.appendChild(foot);
      function end() {
        if (items.length < 2) return;
        var msg = firsts + " of " + items.length + " right on the first try.";
        if (opt.id) { var s = store(opt.id); s.best = Math.max(s.best || 0, firsts); s.last = firsts; s.of = items.length; save(opt.id, s); msg += " Your best on this device: " + s.best + " of " + items.length + "."; }
        foot.innerHTML = "<span>" + msg + "</span>";
        var again = e("button", "btn", "Try again with new numbers"); again.type = "button";
        again.onclick = function () { seed = (seed * 31 + 7) >>> 0; render(); el.scrollIntoView({ behavior: "smooth" }); };
        foot.appendChild(again);
      }
      if (opt.id && store(opt.id).best != null && items.length > 1) foot.innerHTML = "<span>Your best on this device: " + store(opt.id).best + " of " + items.length + ".</span>";
    }
    render();
  };

  B.keywords = function (el, pairs, opt) {
    opt = opt || {};
    var seed = Date.now();
    function render() {
      el.innerHTML = "";
      var r = B.rng(seed), defs = pairs.map(function (p, i) { return i; });
      for (var i = defs.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = defs[i]; defs[i] = defs[j]; defs[j] = t; }
      var sels = pairs.map(function (p, i) {
        var box = e("div", "item kw"), lab = e("b", null, p[0]), s = e("select"), fb = e("span", "fb");
        s.setAttribute("aria-label", "Meaning of " + p[0].replace(/<[^>]+>/g, ""));
        s.appendChild(new Option("Choose the meaning", ""));
        defs.forEach(function (k) { s.appendChild(new Option(pairs[k][1], String(k))); });
        box.append(lab, s, fb); el.appendChild(box);
        return { s: s, fb: fb, i: i };
      });
      var foot = e("div", "score"), go = e("button", "btn", "Check my matches"); go.type = "button";
      foot.appendChild(go); el.appendChild(foot);
      var tries = 0;
      go.onclick = function () {
        tries++;
        var right = 0;
        sels.forEach(function (x) {
          var ok = x.s.value === String(x.i);
          if (ok) { right++; x.s.disabled = true; x.fb.className = "fb ok"; x.fb.textContent = "Right."; }
          else { x.fb.className = "fb bad"; x.fb.textContent = x.s.value ? "Not this one. Pick again." : "Pick a meaning."; }
        });
        foot.firstChild && foot.querySelector("span") && foot.querySelector("span").remove();
        var msg = e("span", null, right + " of " + pairs.length + " matched.");
        foot.insertBefore(msg, go);
        if (right === pairs.length) {
          go.remove();
          if (opt.id) { var st = store(opt.id); st.tries = tries; save(opt.id, st); }
          msg.textContent = "All " + pairs.length + " matched" + (tries === 1 ? " on the first try." : " in " + tries + " tries.");
          var again = e("button", "btn ghost", "Shuffle and do it again"); again.type = "button";
          again.onclick = function () { seed = (seed * 31 + 7) >>> 0; render(); };
          foot.appendChild(again);
        }
      };
    }
    render();
  };
})();
