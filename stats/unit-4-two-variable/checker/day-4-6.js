/* Practice day for lesson 4.6 alone: is the model good? Extrapolation (inside or outside the data's range) and residual plots
   (random scatter or a curve). Content only; checker/engine.js runs it. Stories and lines come from day-4-5-4-6.js. */
import { h, rnd, ri, pick, shuffle, round, gauss, corr, scatterSvg, residSvg } from "../../shared/checker/util.js";
import { LINES, eq, line, yhat, dataFor } from "./day-4-5-4-6.js";

const xs = (L) => L.x.toLowerCase().replace("°f", "°F");
const intro = (L) => `${eq(L)}, where x is ${xs(L)} and y is ${L.yn}. The data have x from ${L.lo} to ${L.hi}.`;
const nd = (L) => L.hi - L.lo <= 5 ? 1 : 0;
const xInside = (L, b) => b === 3 ? round(L.lo + (0.08 + 0.84 * rnd()) * (L.hi - L.lo), 1) : ri(L.lo + 1, L.hi - 1);
function xOutside(L, b, below) {
  const span = L.hi - L.lo, k = b === 1 ? 0.5 + rnd() * 0.5 : b === 2 ? 0.3 + rnd() * 0.4 : 0.12 + rnd() * 0.18, step = nd(L) ? 0.5 : 1;
  return below && L.lo > 0 ? Math.min(round(L.lo - k * span, nd(L)), L.lo - step) : Math.max(round(L.hi + k * span, nd(L)), L.hi + step);
}
const inside = (L, x) => x >= L.lo && x <= L.hi;

/* the data with the line running past them, so the edge of the data shows */
function wide(L) {
  const P = dataFor(L), span = L.hi - L.lo, xr = [L.lo > 0 ? Math.max(0, L.lo - 0.8 * span) : L.lo, L.hi + 0.8 * span];
  const ys = P.map(p => p[1]).concat(yhat(L, xr[0]), yhat(L, xr[1]));
  return scatterSvg(P, { line: { a: L.a, b: L.b }, xr, yr: [Math.min(...ys), Math.max(...ys)], xlab: L.x, ylab: L.y });
}
/* a residual plot: random scatter, or a clear U or arch. Resampled until it is as clear as the band needs. */
function rplot(L, curved, b) {
  const K = [24, 20, 16][b - 1] * (rnd() < 0.5 ? 1 : -1), nz = [0.4, 0.5, 0.7][b - 1];
  let R, ok;
  for (let k = 0; k < 300; k++) {
    R = []; const T = [];
    for (let i = 0; i < 14; i++) { const t = i / 13 - 0.5; T.push([t * t, 0]); R.push([round(L.lo + (L.hi - L.lo) * i / 13, 1), round(curved ? K * (t * t - 1 / 12) + nz * gauss() : 1.1 * gauss(), 2)]); }
    const m = Math.abs(corr(R.map((p, i) => [T[i][0], p[1]])).r); ok = curved ? m >= 0.85 : m < 0.3; if (ok) break;
  }
  return { pic: residSvg(R, { xlab: L.x }), R };
}
const OPTS = ["Yes, trust it", "No: it is extrapolation, outside the data", "No: the residual plot shows a curve"];

const types = {
  inrange: { title: "Inside or outside the data?", sub: "Inside the data's x range, the line can be trusted. Outside it is extrapolation.", skill: "stats.4-6.range", input: "mc",
    make(b) {
      const L = line(1), out = rnd() < 0.5, x = out ? xOutside(L, b, rnd() < 0.4) : xInside(L, b);
      return { pic: wide(L), text: `${intro(L)} Is x = ${x} inside or outside the data?`, answer: out ? "outside the data" : "inside the data", opts: ["inside the data", "outside the data"],
        hint: `The data run from ${L.lo} to ${L.hi}. Is ${x} between ${L.lo} and ${L.hi}, or past one end?` };
    } },
  predict: { title: "Predict with the line", sub: "Put x into the line. Multiply first, then add.", skill: "stats.4-6.predict", input: "num", tol: 0.05,
    make(b) { const L = line(b), x = xInside(L, b); return { text: `${eq(L)}, where x is ${xs(L)}. Predict ${L.yn} when x = ${x}.`, answer: yhat(L, x), hint: `Multiply first: ${L.b} × ${x} = ${round(L.b * x, 2)}. Then add ${L.a}.` }; } },
  trust: { title: "Can you trust it?", sub: "Two checks: inside the data's range, and a residual plot with random scatter.", skill: "stats.4-6.trust", input: "mc",
    make(b) {
      const L = line(1), kind = b === 1 ? pick(["ok", "extra"]) : pick(["ok", "extra", "curve"]);
      const x = kind === "extra" ? xOutside(L, b, rnd() < 0.4) : xInside(L, b), answer = OPTS[kind === "ok" ? 0 : kind === "extra" ? 1 : 2];
      return { pic: rplot(L, kind === "curve", b).pic, text: `${intro(L)} The residual plot is above. Should you trust the prediction at x = ${x}?`, answer, opts: OPTS,
        hint: `Check 1: is ${x} between ${L.lo} and ${L.hi}? Check 2: is the residual plot random scatter, or a curve? Both must pass.` };
    } },
  why: { title: "Why not?", sub: "Name the reason: outside the data, or a curve in the residual plot.", skill: "stats.4-6.why", input: "mc",
    make(b) {
      const L = line(1), curve = rnd() < 0.4, x = curve ? xInside(L, b) : xOutside(L, b, rnd() < 0.4), sl = `The slope is ${L.b < 0 ? "negative" : "positive"}.`;
      const right = curve ? "The residual plot shows a curve, so the line misses the pattern." : `${x} is outside the data's range of ${L.lo} to ${L.hi}, so it is extrapolation.`;
      const wrong = curve ? ["There are dots above and below 0 in the residual plot.", `${x} is outside the data's range of ${L.lo} to ${L.hi}.`, sl]
        : ["There are dots above and below 0 in the residual plot.", "Predictions from a line are never trustworthy.", sl];
      return { pic: curve ? rplot(L, true, b).pic : null, text: `${intro(L)} Do not trust the prediction at x = ${x}. Why not?`, answer: right, opts: shuffle([right, ...wrong]),
        hint: curve ? `${x} is inside ${L.lo} to ${L.hi}, so that is not the problem. Dots on both sides of 0 are normal. Look at the shape of the residuals.` : `Compare ${x} with the data's range, ${L.lo} to ${L.hi}. Past either end is extrapolation.` };
    } },
  resplot: { title: "Is the line a good model?", sub: "Random scatter around 0: good. A clear pattern, like a curve: the line misses it.", skill: "stats.4-6.resplot", input: "mc",
    make(b) {
      const L = line(1), curve = rnd() < 0.5;
      return { pic: rplot(L, curve, b).pic, text: `This is the residual plot for the line ${eq(L)}. Is the line a good model?`, answer: curve ? "Not a good model: the residuals make a curve" : "Good model: random scatter",
        opts: ["Good model: random scatter", "Not a good model: the residuals make a curve"], hint: "Ignore that dots are above and below 0; that happens every time. Ask whether the dots make a pattern, like a U or an arch." };
    } },
  /* star tabs */
  error: { title: "Spot the mistake", sub: "Read the student's claim and find what went wrong.", skill: "stats.4-6.error", input: "mc",
    make() {
      const L = line(1), kind = pick(["above", "random", "inside", "none"]), D = {
        above: "Dots above and below 0 are normal in every residual plot. Only a pattern, like a U, means the line is bad",
        random: "Random scatter says the line fits inside the data. This x is outside the data, so the prediction is extrapolation",
        inside: "Being inside the data's range is not enough. The residual plot shows a curve, so the line misses the pattern",
        none: "Nothing is wrong" };
      const x = kind === "random" ? xOutside(L, 2, false) : xInside(L, 2);
      const claim = { above: "The residual plot has dots above and below 0, so it's a curve and the line is bad.",
        random: `The residual plot is random scatter, so I can trust the prediction at x = ${x}.`,
        inside: `${x} is inside the data's range, so I can trust the prediction.`, none: `${x} is inside the data's range and the residual plot is random scatter, so I trust the prediction.` }[kind];
      return { pic: rplot(L, kind === "inside", 2).pic, text: `${intro(L)} A student says: "${claim}" What is wrong?`, answer: D[kind], opts: shuffle(Object.values(D)),
        hint: "A prediction needs two checks: inside the data's range, and a residual plot that is random scatter. Which one did the claim skip or misread? If the claim does both correctly, nothing is wrong." };
    } },
  findx: { title: "Undo it twice: find x", sub: "actual − residual = predicted. Then undo the line to get x.", skill: "stats.4-6.findx", input: "num", tol: 0.05,
    make() {
      const L = line(1), x = ri(L.lo + 1, L.hi - 1), p = yhat(L, x), r = (ri(1, 8)) * (rnd() < 0.5 ? -1 : 1), A = round(p + r, 2);
      return { text: `${eq(L)}, where x is ${xs(L)} and y is ${L.yn}. At one point the actual ${L.yn} was ${A} and the residual was ${r}. What was x?`, answer: x,
        hint: `Predicted = actual − residual = ${A} − (${r}) = ${p}. Now ${p} = ${L.a} + (${L.b})x. Take away ${L.a}: ${round(p - L.a, 2)}. Divide by ${L.b}.` };
    } },
  sensible: { title: "A reasonable-looking answer", sub: "A number that looks possible is still extrapolation if x is outside the data.", skill: "stats.4-6.sensible", input: "mc",
    make() {
      let L, x, p, k = 0;
      do { L = pick(LINES); x = xOutside(L, 3, false); p = yhat(L, x); k++; } while (k < 100 && p <= 0);
      const right = `No. ${x} is outside the data, so we do not know the pattern continues.`;
      return { text: `${intro(L)} At x = ${x} the line predicts ${p} (${L.ys}). That number looks reasonable. Should you trust it?`, answer: right,
        opts: shuffle([right, "Yes, because the prediction is a number that could happen.", "Yes, because the line fit the data well.", "No, because any prediction from a line is wrong."]),
        hint: `Never mind how ${p} looks. Where is ${x} compared with the data's range, ${L.lo} to ${L.hi}? Outside means we have no data to say the pattern continues.` };
    } },
  count: { title: "How many can you trust?", sub: "Count the x-values inside the data's range. The residual plot is random scatter.", skill: "stats.4-6.count", input: "num", tol: 0,
    make() {
      const L = pick(LINES), n = ri(1, 4), X = new Set(), out = [];
      let k = 0;
      while (X.size < n && k++ < 200) X.add(xInside(L, 3 - (rnd() < 0.5 ? 1 : 0)));
      const ins = [...X];
      while (out.length < 5 - ins.length && k++ < 400) { const v = xOutside(L, 3, rnd() < 0.4), ok = !ins.includes(v) && !out.includes(v); if (ok) out.push(v); }
      const all = shuffle(ins.concat(out)).map(v => (nd(L) || v % 1 ? round(v, 1) : v));
      return { text: `${intro(L)} The residual plot is random scatter. How many of these x-values give a prediction you can trust? ${all.join(", ")}`, answer: ins.length,
        hint: `Sort them: ${all.map(v => `${v} is ${inside(L, v) ? "inside" : "outside"}`).join(", ")}. Count the ones inside ${L.lo} to ${L.hi}.` };
    } },
  pair: { title: "Which prediction can you trust?", sub: "Two predictions, two residual plots. Each needs both checks.", skill: "stats.4-6.pair", input: "mc",
    make() {
      /* pick the answer first so Only A, Only B, Both and Neither all come up */
      const want = pick(["Only A", "Only B", "Both", "Neither"]), good = [want !== "Only B" && want !== "Neither", want !== "Only A" && want !== "Neither"];
      const S = shuffle(LINES).slice(0, 2).map((L, i) => { const bad = pick(["extra", "curve", "both"]), extra = !good[i] && bad !== "curve", curve = !good[i] && bad !== "extra";
        return { L, x: extra ? xOutside(L, 2, false) : xInside(L, 2), curve, good: good[i] }; });
      const nm = ["A", "B"], pic = [];
      S.forEach((s, i) => { pic.push(h("div", {}, h("b", {}, `Prediction ${nm[i]}: `), `${intro(s.L)} Predict at x = ${s.x}.`), rplot(s.L, s.curve, 2).pic); });
      const answer = S[0].good && S[1].good ? "Both" : S[0].good ? "Only A" : S[1].good ? "Only B" : "Neither";
      const why = (s, i) => `${nm[i]}: x = ${s.x} is ${inside(s.L, s.x) ? "inside" : "outside"} ${s.L.lo} to ${s.L.hi}, and the plot is ${s.curve ? "a curve" : "random scatter"}, so ${s.good ? "trust it" : "do not trust it"}.`;
      return { pic, text: "Which prediction can you trust? Use both checks for each one.", answer, opts: ["Only A", "Only B", "Both", "Neither"], hint: S.map(why).join(" ") };
    } }
};

/* Part 4 is a sim: bend the dots with a slider and watch the residual plot. Two tasks, in a random order: make the residual plot random scatter (the line is a good model), and make it a curve (the line is not). */
const quadR = (Z, c) => {
  const P = Z.map((z, i) => [i * 10 / 15, round(20 + 4 * (i * 10 / 15) + c * ((i * 10 / 15 - 5) ** 2 - 25 / 3) + 3 * z, 1)]), f = corr(P), R = P.map(p => [p[0], round(p[1] - f.a - f.b * p[0], 2)]);
  return { P, f, R, m: Math.abs(corr(R.map(p => [(p[0] - 5) ** 2, p[1]])).r) };
};
const TASKS = [["a good model: make the residual plot random scatter", (m) => m < 0.35, 80], ["not a good model: make the residual plot a clear curve", (m) => m > 0.8, 0]];
const sims = { bend: { title: "Bend the data", sub: "Slide to bend the dots. The residual plot shows what the straight line misses.", skill: "stats.4-6.bend",
  run(app, done, api) {
    const ST = api.state; ST.k = ST.k || 0; if (ST.k >= 2) return setTimeout(done, 0);   // closed in the 1.6 s after the last task
    const order = ST.order || (ST.order = shuffle([0, 1])), wrap = h("div"); app.append(wrap);
    function round_() {
      const [label, ok, start] = TASKS[order[ST.k]]; let Z;
      do { Z = Array.from({ length: 16 }, gauss); } while (quadR(Z, 0).m >= 0.2 || quadR(Z, 0.48).m < 0.85 || quadR(Z, -0.48).m < 0.85);   // flat at 0, a clear curve at either end
      const host = h("div"), status = h("div", { class: "fb no" }, `Make it ${label.split(": ")[0]}.`), val = h("div", { class: "val" }, String(start)), sl = h("input", { type: "range", min: -100, max: 100, step: 1, value: start, "aria-label": "Bend" });
      let doneR = false;
      const draw = (test) => {
        const c = +sl.value / 100 * 0.6, q = quadR(Z, c); val.textContent = sl.value;
        host.replaceChildren(scatterSvg(q.P, { line: { a: q.f.a, b: q.f.b }, xlab: "x", ylab: "y", yr: [0, 80], xr: [0, 10] }), residSvg(q.R, { xlab: "x" }));
        if (test && !doneR && ok(q.m)) { doneR = true; status.className = "fb ok"; status.textContent = ok(1) ? "✔ A curve in the residual plot: the line misses the pattern, so it is not a good model." : "✔ Random scatter: the line is a good model."; ST.k++; api.save(); setTimeout(() => { if (ST.k >= 2) done(); else { wrap.replaceChildren(); round_(); } }, 1600); }
      };
      sl.addEventListener("input", () => draw(true));
      const card = h("div", { class: "card" }, h("div", { class: "q" }, `Task ${ST.k + 1} of 2: ${label}.`), host, h("div", { class: "sliderrow" }, h("b", {}, "Bend"), sl, val), status);
      if (api.key) { const t = []; for (let v = -100; v <= 100; v++) t.push([v, quadR(Z, v / 100 * 0.6).m]); const g = t.filter(p => p[1] < 0.35).map(p => p[0]), c = t.filter(p => p[1] > 0.8).map(p => p[0]), up = c.filter(v => v > 0), dn = c.filter(v => v < 0);
        card.append(h("div", { class: "keyline" }, h("b", {}, "KEY "), `random scatter: slider ${Math.min(...g)} to ${Math.max(...g)}; a curve: slider ${Math.min(...up)} or more, or ${Math.max(...dn)} or less`)); }
      wrap.append(card); draw(false);
    }
    round_();
  } } };

/* notes: the ice cream story, data 60 to 90 degrees */
const A = -50, Bs = 4, IC = { x: "Temperature (°F)", y: "Cones sold", lo: 60, hi: 90, a: A, b: Bs };
const ND = [[60, 185], [63, 205], [66, 218], [69, 232], [72, 236], [75, 254], [78, 260], [81, 276], [84, 292], [87, 296], [90, 314]];
const lineIC = (xr) => ({ line: { a: A, b: Bs }, xr, xlab: IC.x, ylab: IC.y });
const RC = [[60, 6], [63, 3], [66, 1], [69, -2], [72, -3], [75, -4], [78, -3], [81, -1], [84, 2], [87, 4], [90, 7]], RR = [[60, 2], [63, -3], [66, 4], [69, -1], [72, -4], [75, 3], [78, -2], [81, 5], [84, -3], [87, 1], [90, -2]];
const notes = [
  { head: "The line predicts", pic: () => scatterSvg(ND, lineIC([55, 95])), guide: "Ice cream cones sold, on days from 60°F to 90°F. The line is ŷ = −50 + 4x.",
    say: "To predict, put x into the line.", ask: { prompt: "Predict the cones sold at 75°F.", options: ["250", "350", "300", "−50"], answer: 0, why: "−50 + 4(75) = −50 + 300 = 250." } },
  { head: "Where is the data?", pic: () => scatterSvg(ND, Object.assign(lineIC([10, 100]), { yr: [0, 350] })), guide: "The dots only cover 60°F to 90°F. The line keeps going, but the data stop.",
    say: "Inside the range means x is between the smallest and largest x in the data. Past either end is outside.", ask: { prompt: "Which temperature is inside the data's range?", options: ["75°F", "20°F", "100°F", "50°F"], answer: 0, why: "75 is between 60 and 90. The others are past an end." } },
  { head: "Outside the data is a guess", pic: () => scatterSvg(ND, Object.assign(lineIC([10, 100]), { yr: [0, 350] })), guide: "At 20°F the line says −50 + 4(20) = 30 cones. We have no days that cold.",
    say: "Predicting outside the data's range is extrapolation. We do not know the pattern continues there.", ask: { prompt: "Why not trust the prediction at 20°F?", options: ["20 is outside 60 to 90: extrapolation", "The prediction is too small", "The slope is positive", "The line is wrong inside the data"], answer: 0, why: "There are no data below 60°F, so we cannot say the pattern continues." } },
  { head: "Residual plots check the shape", pic: () => residSvg(RR, { xlab: IC.x }), guide: "Each dot is one day's residual. The middle line is residual 0: the regression line laid flat.",
    say: "Random scatter around 0 means the line is a good model. Dots above and below 0 are normal.", ask: { prompt: "Is the line a good model here?", options: ["Yes, random scatter", "No, there are dots below 0", "No, there are dots above 0", "No, it is extrapolation"], answer: 0, why: "There is no pattern, only random scatter." } },
  { head: "A curve means the line misses", pic: () => residSvg(RC, { xlab: IC.x }), guide: "These residuals go down and then up: a U. The data bend, and the straight line misses that.",
    say: "A clear pattern, like a curve, means the line is not a good model.", ask: { prompt: "What does this residual plot tell you?", options: ["The line is not a good model: the residuals make a curve", "The line is a good model", "The prediction is extrapolation", "r is negative"], answer: 0, why: "A U is a pattern. The line misses the bend in the data." } },
  { head: "Say it with both checks", pic: null, guide: "A prediction needs two checks: inside the range, and a residual plot with random scatter.",
    say: "Extrapolation: No. ___ is outside the data's range of ___ to ___, so the prediction is extrapolation. The line is / is not a good model because the residual plot shows random scatter / a curve.",
    ask: { prompt: "Which sentence is complete for 20°F?", options: ["No. 20 is outside the data's range of 60 to 90, so the prediction is extrapolation.", "No. 20 is too small.", "Yes. The line works everywhere.", "No. There are dots above and below 0."], answer: 0, why: "It says no, and names the x, the range and the word extrapolation." } }
];

export default {
  id: "stats-4-6-practice", title: "Practice: 4.6", warmSub: "Three quick review questions from 4.5.",
  intro: "A warm-up, picture notes, then six short parts on when to trust a regression line, five star tabs, then mixed practice.",
  warm: [
    { text: "ŷ = 10 + 3x. Predict at x = 5.", answer: 25, input: "num" },
    { text: "The actual value is 20 and the predicted value is 24. What is the residual?", answer: -4, input: "num" },
    { text: "A dot above the line has a residual that is...", answer: "positive", opts: ["positive", "negative"], input: "mc" }
  ],
  notes, parts: ["inrange", "predict", "trust", "bend", "why", "resplot"], stars: ["error", "findx", "sensible", "count", "pair"],
  mix: ["inrange", "predict", "trust", "why", "resplot"],
  types, sims,
  bands: [[1, "Whole-number x well inside, or far outside, the data; residual plots with a very clear U or random scatter; trust with extrapolation or not."], [2, "x closer to the edges; curved residual plots added to the trust question."], [3, "The standard. Decimal lines and x; x just past the edge; a subtler curve."]],
  timing: [["Warm-up", "2-3 min", "3 easy review items from 4.5, no lock."], ["Notes", "6-8 min", "Six picture cards, one question each. A tutorial: no huddle, no code."],
    ["Parts 1-6", "20-25 min", "About 3-4 min a part when the student gets three in a row quickly; the bend slider (2 tasks) about 3 min. Each miss adds a fresh question."],
    ["★1-★5", "15-20 min", "Extension. Same rule: three in a row."], ["Practice", "to the mark", "Mixed 4.6 questions at the standard until the end mark (42 min Mon-Thu, the bell Friday). End opens then."]]
};
