/* Unit 5 textbook sim spots: the particle viewer, the equation labeler and the balancer. Drawing only; the chemistry is in chem.js. */
import { h } from "../../../shared/virtual-lab/dom.js";
import { EL, sub, tally, elementsOf, balanced, gcdAll, readEq, box, pairAtoms, expand } from "./chem.js";

const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); kids.flat().forEach((k) => k != null && e.append(k.nodeType ? k : document.createTextNode(k))); return e; };
function atomEl(a, x, y) {
  const E = EL[a.el] || { c: "#999", r: 1 }, r = a.unit * E.r;
  return s("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, s("circle", { r: r.toFixed(1), fill: E.c, stroke: "#333", "stroke-width": 1 }),
    a.el === "H" ? null : s("text", { "text-anchor": "middle", dy: "0.35em", "font-size": Math.max(7, r * 0.95).toFixed(1), "font-weight": 700, fill: E.ink || "#fff", "font-family": "Source Sans 3, sans-serif" }, a.el));
}
const legend = (els) => h("div", { class: "legend" }, els.map((e) => h("span", {}, h("i", { style: "background:" + (EL[e]?.c || "#999") }), e)));
const tallyChips = (L, R) => { const a = tally(L), b = tally(R); return elementsOf(L, R).map((e) => h("span", { class: a[e] === b[e] ? "ok" : "" }, `${e}: ${a[e] || 0} | ${b[e] || 0}`)); };
const ease = (t) => t * t * (3 - 2 * t);

/* Particle viewer. scenes = [{ label, eq, kind: "physical"|"chemical", before:[[k,f]], after:[[k,f]], modes:[before, after], note }]
   Slide from before to after and watch the atoms. A physical change keeps every molecule whole; a chemical change regroups atoms. */
export function particleViewer(host, { scenes }) {
  const W = 320, H = 190, svg = s("svg", { class: "parts", viewBox: `0 0 ${W} ${H}`, role: "img" });
  const seg = h("div", { class: "seg" }), slider = h("input", { type: "range", min: 0, max: 100, value: 0, "aria-label": "Before to after" });
  const eq = h("div", { class: "eq" }), cap = h("p", {}), tl = h("div", { class: "tally" }), leg = h("div");
  let sc, pairs;
  function load(i) {
    sc = scenes[i];
    [...seg.children].forEach((b, j) => b.classList.toggle("on", j === i));
    const A = box(expand(sc.before), W - 20, H - 36, { seed: 2, mode: sc.modes?.[0] }), B = box(expand(sc.after), W - 20, H - 36, { seed: 7, mode: sc.modes?.[1] });
    pairs = sc.kind === "physical" ? A.map((a, j) => [a, B[j]]) : pairAtoms(A, B);
    eq.textContent = sub(sc.eq).replace("->", "→");
    tl.replaceChildren(...tallyChips(sc.before, sc.after));
    leg.replaceChildren(legend(elementsOf(sc.before, sc.after)));
    slider.value = 0; draw();
  }
  function draw() {
    const t = ease(slider.value / 100);
    svg.replaceChildren(
      s("text", { x: 10, y: 16, "font-size": 13, fill: "#5c6577", "font-weight": t < 0.5 ? 700 : 400 }, "Before"),
      s("text", { x: W - 10, y: 16, "font-size": 13, fill: "#5c6577", "text-anchor": "end", "font-weight": t >= 0.5 ? 700 : 400 }, "After"),
      ...pairs.map(([a, b]) => atomEl(a, 10 + a.x + (b.x - a.x) * t, 26 + a.y + (b.y - a.y) * t)));
    const end = slider.value >= 98, startQ = slider.value <= 2;
    cap.textContent = startQ ? "Slide to the right and watch the atoms." : end ? sc.note : "Watch each atom. Count them as they move.";
  }
  scenes.forEach((x, i) => seg.append(h("button", { type: "button", onclick: () => load(i) }, x.label)));
  slider.oninput = draw;
  host.replaceChildren(seg, eq, svg, slider, h("div", { class: "row", style: "justify-content:space-between;font-size:14px;color:#5c6577" }, h("span", {}, "◀ before"), h("span", {}, "after ▶")), leg, h("div", {}, h("b", {}, "Atoms, left | right:")), tl, cap);
  load(0);
}

/* Equation labeler. Tap the part the question names. eqs = ["2H2(g) + O2(g) -> 2H2O(l)", ...] (each with a coefficient). */
const TASKS = [
  ["a coefficient", (t) => t.role === "coef"], ["a subscript", (t) => t.role === "sub"], ["a state symbol", (t) => t.role === "state"],
  ["the arrow", (t) => t.role === "arrow"], ["any part of a reactant", (t) => t.side === "L" && t.sp != null], ["any part of a product", (t) => t.side === "R" && t.sp != null]];
const WHAT = { coef: "That is a coefficient: how many molecules.", sub: "That is a subscript: how many atoms of that element in one molecule.", sym: "That is an element symbol.",
  state: "That is a state symbol: (s), (l), (g) or (aq).", plus: "The plus sign only separates two substances on the same side.", arrow: "The arrow means “makes.” Reactants are on its left, products on its right." };
export function labeler(host, { eqs }) {
  const ask = h("div", { class: "qtext" }), row = h("div", { class: "tokens" }), fb = h("div", { class: "fb" }), next = h("button", { class: "btn ghost", type: "button" }, "New equation");
  let n = 0, task = 0;
  function tokens(text) {
    const { L, R } = readEq(text), out = [];
    [["L", L], ["R", R]].forEach(([side, sp], si) => {
      if (si) out.push({ txt: "→", role: "arrow" });
      sp.forEach((x, i) => {
        if (i) out.push({ txt: "+", role: "plus", side });
        if (x.coef > 1) out.push({ txt: String(x.coef), role: "coef", side, sp: i });
        for (const m of x.f.matchAll(/([A-Z][a-z]?)(\d*)/g)) { out.push({ txt: m[1], role: "sym", side, sp: i }); if (m[2]) out.push({ txt: sub("X" + m[2]).slice(1), role: "sub", side, sp: i, small: true }); }
        if (x.state) out.push({ txt: x.state, role: "state", side, sp: i, small: true });
      });
    });
    return out;
  }
  function load() {
    task = 0; const T = tokens(eqs[n % eqs.length]);
    row.replaceChildren(...T.map((t) => { const b = h("button", { type: "button", class: t.small ? "sub" : "" }, t.txt); b.onclick = () => tap(t, b); return b; }));
    say(); fb.textContent = "";
  }
  const say = () => { ask.replaceChildren(task < TASKS.length ? h("span", {}, "Tap ", h("b", {}, TASKS[task][0]), ".  (" + (task + 1) + " of " + TASKS.length + ")") : h("b", {}, "All six found. Try a new equation.")); };
  function tap(t, b) {
    if (task >= TASKS.length) return;
    const [, test] = TASKS[task];
    if (test(t)) { b.classList.remove("miss"); b.classList.add("hit"); fb.className = "fb ok"; fb.textContent = "Right. " + (t.sp != null && task >= 4 ? (t.side === "L" ? "Reactants are what you start with." : "Products are the new substances.") : WHAT[t.role]); task++; say(); }
    else { b.classList.add("miss"); setTimeout(() => b.classList.remove("miss"), 900); fb.className = "fb no"; fb.textContent = task >= 4 && t.sp != null ? "That one is on the " + (t.side === "L" ? "left: a reactant." : "right: a product.") : WHAT[t.role]; }
  }
  next.onclick = () => { n++; load(); };
  host.replaceChildren(ask, row, fb, h("div", { class: "row" }, next));
  load();
}

/* Balancer. eqs = [[["H2","O2"],["H2O"]], ...]. Change coefficients with − and +; subscripts are locked.
   The particle picture redraws and each element's tally turns green when it matches. */
export function balancer(host, { eqs, id }) {
  const W = 340, H = 170, svg = s("svg", { class: "parts", viewBox: `0 0 ${W} ${H}`, role: "img" });
  const line = h("div", { class: "bal" }), tl = h("div", { class: "tally" }), status = h("div", { class: "status" }), fb = h("div", { class: "fb" }), leg = h("div");
  const pos = h("span", {}), prev = h("button", { class: "btn ghost", type: "button" }, "‹"), nextB = h("button", { class: "btn ghost", type: "button" }, "Next equation ›");
  const KEY = "mrdbook:" + id + "-solved", solved = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  let n = 0, ks = [];
  const cur = () => eqs[n], sides = () => [cur()[0].map((f, i) => [ks[i], f]), cur()[1].map((f, i) => [ks[cur()[0].length + i], f])];
  function load(i) { n = (i + eqs.length) % eqs.length; ks = Array(cur()[0].length + cur()[1].length).fill(1); fb.textContent = ""; leg.replaceChildren(legend(elementsOf(...sides()))); draw(); }
  function draw() {
    const [L, R] = sides(), all = [...cur()[0], ...cur()[1]];
    line.replaceChildren(...all.flatMap((f, i) => {
      const sep = i === 0 ? [] : [h("span", {}, i === cur()[0].length ? " → " : " + ")];
      const sp = h("span", { class: "sp" },
        h("button", { class: "k", type: "button", "aria-label": "Fewer " + f, onclick: () => { if (ks[i] > 1) { ks[i]--; draw(); } } }, "−"),
        h("span", { class: "n" }, ks[i] > 1 ? String(ks[i]) : ""),
        h("button", { class: "f", type: "button", onclick: () => { fb.className = "fb no"; fb.textContent = "Subscripts are locked. Changing " + sub(f) + " would make a different substance. Use the − and + buttons."; } }, sub(f)),
        h("button", { class: "k", type: "button", "aria-label": "More " + f, onclick: () => { if (ks[i] < 8) { ks[i]++; draw(); } } }, "+"));
      return [...sep, sp];
    }));
    const half = (W - 40) / 2, A = box(expand(L), half - 8, H - 24, { seed: 4 }), B = box(expand(R), half - 8, H - 24, { seed: 9 });
    svg.replaceChildren(
      s("rect", { x: 2, y: 2, width: half - 2, height: H - 4, rx: 8, fill: "#fff", stroke: "#d8dee6" }), s("rect", { x: half + 38, y: 2, width: half - 2, height: H - 4, rx: 8, fill: "#fff", stroke: "#d8dee6" }),
      s("text", { x: 10, y: 15, "font-size": 11, fill: "#5c6577" }, "reactants"), s("text", { x: half + 46, y: 15, "font-size": 11, fill: "#5c6577" }, "products"),
      s("text", { x: half + 19, y: H / 2 + 7, "font-size": 24, "text-anchor": "middle", fill: "#1b2a6b" }, "→"),
      ...A.map((a) => atomEl(a, 6 + a.x, 18 + a.y)), ...B.map((a) => atomEl(a, half + 42 + a.x, 18 + a.y)));
    tl.replaceChildren(...tallyChips(L, R));
    const ok = balanced(L, R), g = gcdAll(ks);
    if (ok && g === 1) { status.className = "status ok"; status.textContent = "Balanced. Every element has the same count on both sides."; solved.add(n); try { localStorage.setItem(KEY, JSON.stringify([...solved])); } catch (e) { } }
    else if (ok) { status.className = "status no"; status.textContent = "Balanced, but every number divides by " + g + ". Use the smallest whole numbers."; }
    else { const a = tally(L), b = tally(R), e = elementsOf(L, R).find((e) => (a[e] || 0) !== (b[e] || 0)); status.className = "status no"; status.textContent = "Not yet: " + e + " has " + (a[e] || 0) + " on the left and " + (b[e] || 0) + " on the right."; }
    pos.textContent = "Equation " + (n + 1) + " of " + eqs.length + " · solved " + solved.size;
  }
  prev.onclick = () => load(n - 1); nextB.onclick = () => load(n + 1);
  host.replaceChildren(line, svg, leg, h("div", {}, h("b", {}, "Atoms, left | right:")), tl, status, fb, h("div", { class: "row", style: "margin-top:8px" }, prev, nextB, pos));
  load(0);
}
