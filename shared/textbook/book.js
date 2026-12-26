/* Mr. D online textbook: the parts every course's book shares. Home study: no lock, no huddle, no clock.
   Scores stay on the student's device (localStorage "mrdbook:<id>") and nobody else sees them.
   A section page imports what it needs:
     import { topBar, workedExamples, check, vocab } from "../../../shared/textbook/book.js";
   topBar({ home, label })                    sticky bar; jump chips come from every <h2 id data-jump="Words">
   workedExamples(root)                       every .worked: data-mode="tap" reveals one step per tap; a step with
                                              data-ask, data-choices="a;b;c" and data-answer becomes a question whose
                                              answer (the step's own text) shows once it is right
   check(host, { id, title, makers, R })      one item at a time, feedback with the why, then score, "Redo the ones I missed"
                                              and "New set"; makers are functions R => { text, eq?, opts?, answer, tol?, why, hint? };
                                              hint(value) on a typed item may return a string for a known mistake:
                                              shown on the first miss with one more try, then the answer as usual
   vocab(host, { id, words: [[term, def]] })  match each definition to a key word, check, fix the red ones, check again
   score(id)                                  { best, of, last } or null, for a contents page */
import { h } from "../virtual-lab/dom.js";

const KEY = "mrdbook:";
export function score(id) { try { return JSON.parse(localStorage.getItem(KEY + id)); } catch (e) { return null; } }
function saveScore(id, got, of) {
  const old = score(id) || {}, best = Math.max(old.best || 0, got);
  try { localStorage.setItem(KEY + id, JSON.stringify({ best, of, last: got, at: Date.now() })); } catch (e) { }
}
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

export function topBar({ home = "index.html", label = "Contents" } = {}) {
  const jumps = [...document.querySelectorAll("h2[id][data-jump]")].map((x) => h("a", { href: "#" + x.id }, x.dataset.jump));
  document.body.prepend(h("nav", { class: "bar" }, h("div", { class: "in" }, h("a", { class: "home", href: home }, "‹ " + label), h("div", { class: "jump" }, jumps))));
}

export function workedExamples(root = document) {
  for (const w of root.querySelectorAll(".worked")) {
    const steps = [...w.querySelectorAll("ol.steps > li")];
    if (w.dataset.mode === "tap") {
      steps.forEach((s, i) => s.classList.toggle("hidden", i > 0));
      let shown = 1;
      const more = h("button", { class: "btn ghost more", type: "button" }, "Show the next step");
      const sync = () => { more.disabled = shown >= steps.length; more.textContent = shown >= steps.length ? "All steps shown" : "Show the next step (" + shown + " of " + steps.length + ")"; };
      more.onclick = () => { if (shown < steps.length) steps[shown++].classList.remove("hidden"); sync(); };
      sync(); w.append(more);
    }
    for (const s of steps.filter((s) => s.dataset.ask)) askStep(s);
  }
}
function askStep(li) {
  const answerKids = [...li.childNodes], body = h("div", { class: "printonly" });
  answerKids.forEach((n) => body.append(n));
  body.hidden = true;
  const fb = h("div", { class: "fb" }), opts = shuffle(li.dataset.choices.split(";"));
  const box = h("div", { class: "choices noprint" }, opts.map((o) => h("button", { type: "button", onclick: (e) => {
    const b = e.currentTarget;
    if (o === li.dataset.answer) { b.classList.add("ok"); box.querySelectorAll("button").forEach((x) => (x.disabled = true)); fb.className = "fb ok"; fb.textContent = "Right."; body.hidden = false; }
    else { b.classList.add("no"); b.disabled = true; fb.className = "fb no"; fb.textContent = li.dataset.hint || "Not that one. Look at the step before and try again."; }
  } }, o)));
  li.append(h("div", { class: "ask" }, h("b", {}, li.dataset.ask)), box, fb, body);
  addEventListener("beforeprint", () => (body.hidden = false));
}

export function check(host, { id, title = "Check yourself", makers, R = Math.random }) {
  let items = [], marks = [], i = 0;
  const wrap = h("section", { class: "check" });
  host.replaceWith(wrap);
  const near = (a, b, tol) => Math.abs(a - b) <= (tol ?? 1e-9);
  function start(which) { items = which.map((m) => m(R)); marks = items.map(() => null); i = 0; draw(); }
  function draw() {
    const pips = h("div", { class: "pips" }, marks.map((m, j) => h("span", { class: (m === true ? "ok" : m === false ? "no" : "") + (j === i ? " on" : "") })));
    const top = h("div", { class: "top" }, h("span", {}, title), pips);
    if (i >= items.length) return done(top);
    const it = items[i], fb = h("div", { class: "fb" }), next = h("button", { class: "btn", type: "button", hidden: true }, i + 1 < items.length ? "Next" : "See my score");
    next.onclick = () => { i++; draw(); };
    const finish = (ok) => { marks[i] = ok; fb.className = "fb " + (ok ? "ok" : "no"); fb.replaceChildren(h("b", {}, ok ? "Right. " : "Not quite. The answer is " + it.answer + ". "), it.why); next.hidden = false; pips.children[i].className = ok ? "ok on" : "no on"; next.focus(); };
    let answer;
    if (it.opts) answer = h("div", { class: "choices" }, it.opts.map((o) => h("button", { type: "button", onclick: (e) => {
      const ok = o === it.answer; e.currentTarget.classList.add(ok ? "ok" : "no");
      if (!ok) [...answer.children].find((b) => b.textContent === String(it.answer))?.classList.add("ok");
      [...answer.children].forEach((b) => (b.disabled = true)); finish(ok);
    } }, String(o))));
    else {
      const inp = h("input", { type: "number", inputmode: "decimal", step: "any", "aria-label": "Your answer" }), go = h("button", { class: "btn", type: "button" }, "Check");
      let tried = false;
      const act = () => {
        if (inp.value === "") return;
        const v = +inp.value, ok = near(v, it.answer, it.tol), tip = !ok && !tried && it.hint ? it.hint(v) : null;
        tried = true;
        if (typeof tip === "string" && tip) { fb.className = "fb no"; fb.replaceChildren(h("b", {}, "Not yet. "), tip, " Try once more."); inp.select(); return; }
        inp.disabled = go.disabled = true; finish(ok);
      };
      go.onclick = act; inp.onkeydown = (e) => { if (e.key === "Enter") act(); };
      answer = h("div", { class: "row" }, inp, go);
    }
    wrap.replaceChildren(...[top, h("div", { class: "qtext" }, (i + 1) + ". " + it.text), it.eq ? h("div", { class: "eq" }, it.eq) : null, answer, fb, h("div", { class: "row", style: "margin-top:10px" }, next)].filter(Boolean));
  }
  function done(top) {
    const got = marks.filter(Boolean).length, missed = items.map((it, j) => [it, j]).filter(([, j]) => !marks[j]);
    if (lastFull) saveScore(id, got, items.length);
    const best = score(id);
    const redo = h("button", { class: "btn", type: "button", onclick: () => { lastFull = false; start(missed.map(([, j]) => useMakers[j])); useMakers = missed.map(([, j]) => useMakers[j]); } }, "Redo the ones I missed");
    const fresh = h("button", { class: missed.length ? "btn ghost" : "btn", type: "button", onclick: () => { lastFull = true; useMakers = makers; start(makers); } }, "New set, new numbers");
    wrap.replaceChildren(...[top, h("div", { class: "score" }, got + " of " + items.length + " right"),
      best && lastFull ? h("div", { class: "missed" }, "Your best full set: " + best.best + " of " + best.of + ". Saved on this device only.") : null,
      missed.length ? h("div", { class: "missed" }, "Missed: " + missed.map(([it]) => it.text.split(/[.?]/)[0]).join(" · ")) : h("p", {}, "All right. Try a new set to be sure it sticks."),
      h("div", { class: "row" }, missed.length ? redo : null, fresh)].filter(Boolean));
  }
  let lastFull = true, useMakers = makers;
  start(makers);
  return wrap;
}

export function vocab(host, { id, words, title = "Key words" }) {
  const wrap = h("section", { class: "check vocab" });
  host.replaceWith(wrap);
  function draw() {
    const order = shuffle(words), terms = words.map((w) => w[0]).sort();
    const sels = [], fb = h("div", { class: "fb" });
    const rows = order.map(([t, d]) => { const s = h("select", { "aria-label": "Key word for: " + d }, h("option", { value: "" }, "Choose the word…"), terms.map((x) => h("option", { value: x }, x))); s.dataset.t = t; sels.push(s); return h("div", { class: "pair" }, h("div", { class: "def" }, d), s); });
    const go = h("button", { class: "btn", type: "button", onclick: () => {
      let got = 0;
      for (const s of sels) { const ok = s.value === s.dataset.t; s.className = s.value ? (ok ? "ok" : "no") : ""; s.disabled = ok; got += ok; }
      fb.className = "fb " + (got === sels.length ? "ok" : "no");
      fb.textContent = got === sels.length ? "All " + got + " match." : got + " of " + sels.length + " match. Change the red ones and check again.";
      if (!wrap.dataset.scored) { saveScore(id, got, sels.length); wrap.dataset.scored = 1; }
    } }, "Check");
    const again = h("button", { class: "btn ghost", type: "button", onclick: () => { delete wrap.dataset.scored; draw(); } }, "Mix them up again");
    wrap.replaceChildren(h("div", { class: "top" }, h("span", {}, title)), ...rows, fb, h("div", { class: "row", style: "margin-top:10px" }, go, again));
  }
  draw();
  return wrap;
}
