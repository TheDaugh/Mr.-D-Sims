/* Practice day 1 of Unit 5: lessons 5.1 (what is probability: long-run relative frequency, law of large numbers) and
   5.2 (rules: equally likely outcomes, not, or with no overlap). Content only; ../../shared/checker/engine.js runs it.
   Contexts match the 5.1 and 5.2 notes: Maya's free throws (70%) and two dice (the 36-square grid). */
import { h, rnd, ri, pick, pct, round, grid100Svg, diceGridSvg, runSvg } from "../../shared/checker/util.js";

/* ---------- 5.1: expected count and relative frequency ---------- */
const TRY = [
  { s: "Maya makes a free throw", tries: "free throws", out: "does she make it", hap: "she made it" },
  { s: "A spinner lands on blue", tries: "spins", out: "does it land on blue", hap: "it landed on blue" },
  { s: "The school bus is late", tries: "school days", out: "is the bus late", hap: "the bus was late" },
  { s: "A cereal box has a prize inside", tries: "boxes", out: "is there a prize", hap: "there was a prize" },
  { s: "A phone game drops a rare skin", tries: "games", out: "does the rare skin drop", hap: "the rare skin dropped" }
];
const dec = (p) => String(round(p, 2));

const TYPES_ = [
  { id: "expect", title: "Expected count", sub: "expected count = probability × number of tries.", skill: "stats.5-1.expected", input: "num",
    make(b) {
      const c = pick(TRY);
      let p, n, ptxt, tol;
      if (b === 1) { p = ri(1, 9) / 10; n = pick([10, 20, 50, 100]); ptxt = dec(p); tol = 0; }
      else if (b === 2) { p = ri(1, 19) * 5 / 100; n = ri(2, 20) * 10; ptxt = dec(p); tol = 0.5; }
      else { p = ri(11, 89) / 100; n = ri(6, 60) * 5; ptxt = Math.round(p * 100) + "% of the time"; tol = 1; }
      const exact = p * n;
      return { text: `${c.s} with probability ${ptxt}. In ${n} ${c.tries}, about how many times ${c.out}?`, answer: Math.round(exact), tol,
        hint: `Probability × tries: ${dec(p)} × ${n} = ${round(exact, 2)}.${tol ? " Round to a whole number." : ""}` };
    } },
  { id: "relfreq", title: "Relative frequency", sub: "relative frequency = count ÷ number of tries, as a percent.", skill: "stats.5-1.relfreq", input: "num", unit: "%",
    make(b) {
      const c = pick(TRY), n = b === 1 ? pick([10, 20]) : b === 2 ? pick([25, 50]) : ri(6, 24) * 5, k = ri(1, n - 1);
      return { text: `In ${n} ${c.tries}, ${c.hap} ${k} times. What is the relative frequency, as a percent?`, answer: pct(k, n), tol: b === 3 ? 1 : 0,
        hint: `Count ÷ tries: ${k} ÷ ${n} = ${round(k / n, 3)}. Times 100 makes a percent.` };
    } },
  { id: "lln", title: "Short run and long run", sub: "More tries land closer to the true probability. Tries do not remember.", skill: "stats.5-1.lln", input: "mc",
    make(b) {
      const kind = b === 1 ? "closer" : b === 2 ? pick(["closer", "unfair"]) : pick(["unfair", "due", "surprise"]);
      if (kind === "closer") {
        const a = pick([10, 20, 30]), z = pick([500, 1000, 2000]), right = `${z.toLocaleString("en-US")} flips`;
        return { text: `A fair coin is flipped. Which usually lands closer to 50% heads: ${a} flips or ${z} flips?`, answer: right, opts: [`${a} flips`, right, "They always land the same"],
          hint: `The law of large numbers: the more tries, the closer the percent gets to the true probability.` };
      }
      if (kind === "unfair") {
        const k = pick([2, 3, 7, 8]), right = "No. 10 flips is a short run, so the percent can be far from 50%.";
        return { text: `A coin is flipped 10 times and lands heads ${k} times. Does this prove the coin is unfair?`, answer: right,
          opts: [right, "Yes. A fair coin gives exactly 5 heads in 10 flips.", `Yes. ${k * 10}% is not 50%.`, "Yes. A coin only works over 100 flips."].sort(() => rnd() - 0.5),
          hint: `10 flips is a short run. A short run can be far from 50% even for a fair coin.` };
      }
      if (kind === "due") {
        const p = pick([60, 70, 75, 80]), m = ri(3, 5), right = `${p}%`;
        return { text: `A player makes ${p}% of her free throws. She has missed ${m} in a row. What is the probability her next shot goes in?`, answer: right,
          opts: [right, `More than ${p}%, because she is due`, `Less than ${p}%, because she is cold`, "0%"],
          hint: `Shots do not remember the misses. Each shot still goes in ${p}% of the time.` };
      }
      const k = pick([6, 7, 8]), right = `${k * 100} heads in 1,000 flips`;
      return { text: `For a fair coin, which result would be more surprising?`, answer: right, opts: [`${k} heads in 10 flips`, right],
        hint: `In 1,000 flips the percent should be close to 50%. ${k * 10}% is far off for 1,000 flips, but common for 10.` };
    } },
  { id: "dice", title: "Count the outcomes", sub: "P(event) = outcomes in the event out of all the outcomes, when each is equally likely.", skill: "stats.5-2.equally-likely", input: "num",
    make(b) {
      if (b === 1) {
        const E = pick([["a 6", v => v === 6], ["an even number", v => v % 2 === 0], ["an odd number", v => v % 2 === 1], ["a number greater than 4", v => v > 4], ["a number less than 3", v => v < 3], ["a number greater than 1", v => v > 1]]);
        const k = [1, 2, 3, 4, 5, 6].filter(E[1]).length;
        return { text: `One die is rolled. How many of the 6 outcomes are ${E[0]}? Then P(${E[0]}) is that number out of 6.`, answer: k,
          hint: `List them: ${[1, 2, 3, 4, 5, 6].filter(E[1]).join(", ")}. Count the list.` };
      }
      const S = []; for (let a = 1; a <= 6; a++) for (let c = 1; c <= 6; c++) S.push([a, c]);
      let E;
      if (b === 2) { const s = ri(2, 12); E = [`a sum of ${s}`, (a, c) => a + c === s, `Find every square with ${s} in it.`]; }
      else E = pick([
        (() => { const s = ri(8, 11); return [`a sum of ${s} or more`, (a, c) => a + c >= s, `Count the squares with ${s}, ${s + 1}${s < 11 ? ", and up to 12" : " or 12"}.`]; })(),
        (() => { const s = ri(3, 6); return [`a sum of ${s} or less`, (a, c) => a + c <= s, `Count the squares from 2 up to ${s}.`]; })(),
        (() => { const s = ri(4, 10); return [`a sum that is not ${s}`, (a, c) => a + c !== s, `Count the squares with ${s}, then take that away from 36.`]; })(),
        ["doubles", (a, c) => a === c, "Doubles are the squares where both dice match, on the diagonal."],
        ["not doubles", (a, c) => a !== c, "Doubles are on the diagonal: 6 squares. Take them away from 36."]]);
      const k = S.filter(([a, c]) => E[1](a, c)).length;
      return { pic: diceGridSvg(null, { w: 300 }), text: `Two dice are rolled. How many of the 36 outcomes give ${E[0]}? Then P(${E[0]}) is that number out of 36.`, answer: k,
        hint: E[2] };
    } },
  { id: "rules", title: "The not rule and the missing piece", sub: "P(not A) = 1 − P(A). All the outcomes add to 1. Or with no overlap: add.", skill: "stats.5-2.rules", input: "num", tol: 0.001,
    make(b) {
      if (b === 1) { const p = ri(1, 9) / 10, A = pick(["it rains tomorrow", "the bus is late", "Maya makes her shot", "the spinner lands on red"]);
        return { text: `The probability that ${A} is ${dec(p)}. What is the probability that it does not happen? Give a decimal.`, answer: round(1 - p, 2), hint: `Not = 1 − ${dec(p)}.` }; }
      if (b === 2) {
        const C = pick([{ q: "the next car to pass the school", o: ["white", "black", "gray"] }, { q: "a student's favorite drink", o: ["water", "soda", "juice"] }, { q: "how a student gets to school", o: ["car", "bus", "walk"] }]);
        let ps; do { ps = [ri(5, 40), ri(5, 40), ri(5, 30)]; } while (ps[0] + ps[1] + ps[2] > 90);
        const miss = round(1 - (ps[0] + ps[1] + ps[2]) / 100, 2);
        return { text: `Probabilities for ${C.q}: ${C.o.map((o, i) => `${o} ${dec(ps[i] / 100)}`).join(", ")}, other ?. What is P(other)?`, answer: miss,
          hint: `All the outcomes add to 1. Add the three you know (${dec((ps[0] + ps[1] + ps[2]) / 100)}), then 1 minus that.` };
      }
      const a = ri(2, 8) * 5, c = ri(2, 8) * 5, kind = pick(["or", "neither"]);
      const E = pick([["a sophomore", "a junior"], ["red", "blue"], ["walks to school", "rides the bus"]]);
      if (kind === "or") return { text: `A and B cannot happen together. P(${E[0]}) = ${dec(a / 100)} and P(${E[1]}) = ${dec(c / 100)}. What is P(${E[0]} or ${E[1]})?`, answer: round((a + c) / 100, 2),
        hint: `No overlap, so add: ${dec(a / 100)} + ${dec(c / 100)}.` };
      return { text: `A and B cannot happen together. P(${E[0]}) = ${dec(a / 100)} and P(${E[1]}) = ${dec(c / 100)}. What is P(neither one)?`, answer: round(1 - (a + c) / 100, 2),
        hint: `First add (no overlap): ${dec((a + c) / 100)}. Neither is the not of that: 1 − ${dec((a + c) / 100)}.` };
    } }
];

const STARS_ = [
  { id: "undo51", title: "★ Undo it: how many tries?", sub: "tries = count ÷ probability.", skill: "stats.5-1.undo", input: "num",
    make() {
      const p = pick([20, 25, 40, 50, 60, 75, 80]), n = (100 / gcd(p, 100)) * ri(2, 12), k = n * p / 100;
      return { text: `A player made ${k} free throws, which was ${p}% of her shots. How many shots did she take?`, answer: n,
        hint: `Undo the times: count ÷ probability. ${k} ÷ ${dec(p / 100)}.` };
    } },
  { id: "model", title: "★ Is it a real probability model?", sub: "Each probability is from 0 to 1, and all the outcomes add to exactly 1.", skill: "stats.5-2.model", input: "mc",
    make() {
      const kind = pick(["ok", "over", "under", "neg"]); let ps;
      const D = { ok: "Yes. Each is from 0 to 1 and they add to 1.", over: "No. They add to more than 1.", under: "No. They add to less than 1.", neg: "No. One is negative." };
      do {
        const a = ri(1, 7) * 5, c = ri(1, 7) * 5;
        if (kind === "ok") ps = [a, c, 100 - a - c];
        if (kind === "over") ps = [a, c, 100 - a - c + ri(1, 3) * 5];
        if (kind === "under") ps = [a, c, 100 - a - c - ri(1, 3) * 5];
        if (kind === "neg") ps = [a + 50, c, 100 - a - 50 - c];
      } while (kind !== "neg" ? ps.some(x => x <= 0 || x >= 100) : !(ps[2] < 0 && ps[0] < 100));
      const sum = ps.reduce((x, y) => x + y, 0);
      return { text: `Can ${ps.map(x => dec(x / 100)).join(", ")} be the probabilities of the only three outcomes?`, answer: D[kind], opts: Object.values(D),
        hint: `Check each one is from 0 to 1, then add them: ${ps.map(x => dec(x / 100)).join(" + ")} = ${dec(sum / 100)}.` };
    } }
];
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

/* the notes' running-percent picture: a fixed run of 300 free throws at 70% (mulberry32, seed 228, so it never changes:
   30% after 10 shots, 70% after 300) */
const RUN = (() => { let a = 228; const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const out = []; for (let i = 0; i < 300; i++) out.push(r() < 0.7); return out; })();
const runPct = (n) => Math.round(100 * RUN.slice(0, n).filter(Boolean).length / n);

const NOTES = [
  { head: "Probability means out of 100 in the long run", pic: () => grid100Svg(70), guide: "Maya makes 70% of her free throws: 70 of every 100 shots go in, over many, many shots.",
    say: "A probability is a number from 0 to 1 (or 0% to 100%): how often it happens if we repeat it many times.",
    ask: { prompt: "What does Maya's 70% mean?", options: ["Over many shots, about 70 of every 100 go in.", "Her next 10 shots: exactly 7 go in.", "She makes 70 shots a game.", "She is 70% sure."], answer: 0, why: "Probability is about the long run, not the next few shots." } },
  { head: "Expected count = probability × tries", pic: () => grid100Svg(70), guide: "70 per 100 shots. For 200 shots: 0.70 × 200 = 140.",
    say: "Multiply the probability by the number of tries.",
    ask: { prompt: "About how many of 50 shots does Maya make?", options: ["35", "70", "50", "15"], answer: 0, why: "0.70 × 50 = 35." } },
  { head: "Relative frequency = count ÷ tries", pic: () => h("div", { class: "text" }, "One night: 20 shots, 12 made."), guide: "What actually happened that night: 12 ÷ 20 = 0.60 = 60%.",
    say: "Relative frequency is what we saw. Probability is what happens in the long run.",
    ask: { prompt: "25 shots, 15 made. What is the relative frequency?", options: ["60%", "15%", "40%", "70%"], answer: 0, why: "15 ÷ 25 = 0.60 = 60%." } },
  { head: "The law of large numbers", pic: () => runSvg(RUN, 70, { xlab: "number of shots so far" }), guide: `After 10 shots Maya was at ${runPct(10)}%. After 300 shots she was at ${runPct(300)}%.`,
    say: "The more tries, the closer the relative frequency gets to the true probability. A short run can be far off.",
    ask: { prompt: "Maya missed 3 in a row. What is the chance her next shot goes in?", options: ["70%: shots do not remember", "More than 70%: she is due", "Less than 70%: she is cold", "0%"], answer: 0, why: "Each shot still goes in 70% of the time." } },
  { head: "Two dice: 36 equally likely outcomes", pic: () => diceGridSvg((a, b) => a + b === 7), guide: "First die down the side, second across the top, the sum in each square. The six shaded squares make 7.",
    say: "P(event) = outcomes in the event out of all the outcomes, when each outcome is equally likely.",
    ask: { prompt: "What is P(sum of 7)?", options: ["6 out of 36", "1 out of 11", "7 out of 36", "1 out of 12"], answer: 0, why: "Six of the 36 squares have a 7." } },
  { head: "The not rule", pic: () => diceGridSvg((a, b) => a === b), guide: "Doubles are the six squares on the diagonal. Everything else is not doubles.",
    say: "P(not A) = 1 − P(A). Or: count what is left out of 36.",
    ask: { prompt: "What is P(not doubles)?", options: ["30 out of 36", "6 out of 36", "1 out of 6", "36 out of 36"], answer: 0, why: "36 − 6 = 30 squares are not doubles." } }
];

/* Part 4 is a sim: shade the squares of an event on the 36-grid (two events), then the count is shown. */
const EVENTS = [["a sum of 7", (a, b) => a + b === 7], ["a sum of 8", (a, b) => a + b === 8], ["doubles", (a, b) => a === b], ["a sum of 10 or more", (a, b) => a + b >= 10],
  ["a sum of 4 or less", (a, b) => a + b <= 4], ["a 6 on the first die", (a) => a === 6], ["a sum of 5", (a, b) => a + b === 5], ["a sum of 9", (a, b) => a + b === 9]];
const sims = { shade: { title: "Shade the outcomes", sub: "Click every square in the event. Click again to take a square back.", skill: "stats.5-2.shade",
  run(app, done, api) {
    const ST = api.state; ST.shade = ST.shade || 0; const KEY = api.key, save = api.save, rounds = 2, wrap = h("div");
    app.append(h("div", { class: "card text" }, "Two dice are rolled. Click every square in the event. When the shading is right, you will see the probability."), wrap);
    function roundN() {
      const E = pick(EVENTS), want = new Set(); for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (E[1](a, b)) want.add(a + "-" + b);
      const status = h("div", { class: "fb no" }, "Not yet."); let doneR = false;
      const grid = diceGridSvg(null, { click: true, w: 340, onchange: (set) => {
        if (doneR) return;
        const same = set.size === want.size && [...want].every(x => set.has(x));
        status.className = same ? "fb ok" : "fb no";
        status.textContent = same ? `✔ ${want.size} of the 36 squares. P(${E[0]}) = ${want.size} out of 36.` : `Shaded ${set.size}. Not yet.`;
        if (same) { doneR = true; ST.shade++; save(); setTimeout(() => { if (ST.shade >= rounds) done(); else { wrap.replaceChildren(); roundN(); } }, 1400); }
      } });
      const card = h("div", { class: "card" }, h("div", { class: "q" }, `Event ${ST.shade + 1} of ${rounds}: ${E[0]}`), grid, status,
        h("div", { class: "row" }, h("button", { class: "btn ghost", onclick: (e) => e.currentTarget.after(h("div", { class: "hintbox" }, "💡 Each square shows the sum of the two dice. Look for the squares that match the event; a die number is in orange along the side and top.")) }, "💡 Hint")));
      if (KEY) card.append(h("div", { class: "keyline" }, h("b", {}, "KEY "), `${want.size} squares: ${[...want].join(", ")}`));
      wrap.append(card);
    }
    roundN();
  } } };

const asType = (T) => ({ title: T.title, sub: T.sub, skill: T.skill, input: T.input, unit: T.unit, tol: T.tol || 0, make: (b) => T.make(b) });
const types = Object.fromEntries([...TYPES_, ...STARS_].map(T => [T.id, asType(T)]));

export default {
  id: "stats-5-1-5-2-practice", title: "Practice: 5.1 and 5.2", warmSub: "Three quick percent questions, the kind 5.1 builds on.",
  intro: "A warm-up, picture notes, then six short parts on probability, two star tabs, then mixed practice.",
  warm: [
    { text: "12 out of 20 is what percent?", answer: 60, input: "num", unit: "%" },
    { text: "What is 30% of 50?", answer: 15, input: "num" },
    { text: "What number out of 200 is 35%?", answer: 70, input: "num" }
  ],
  notes: NOTES, parts: ["expect", "relfreq", "lln", "shade", "dice", "rules"], stars: ["undo51", "model"], mix: ["expect", "relfreq", "lln", "dice", "rules"],
  types, sims,
  bands: [[1, "Probabilities in tenths, tries of 10, 20, 50 or 100; relative frequency out of 10 or 20; which run lands closer; one die; the not rule with tenths."],
    [2, "Probabilities in fives (0.05), tries to 200; out of 25 or 50; is the coin unfair; two dice, one sum; the missing piece of a model."],
    [3, "The standard. Percents to the hundredth with rounding; any total in fives; the due question and the surprise question; two dice with or more, or less, not; or with no overlap, and neither."]],
  timing: [["Warm-up", "2-3 min", "3 easy percent items, no lock."], ["Notes", "6-8 min", "Six picture cards, one question each. A tutorial: no huddle, no code."],
    ["Parts 1-6", "20-25 min", "About 3-4 min a part when the student gets three in a row quickly; the shading sim about 3 min. Each miss adds a fresh question."],
    ["★1-★2", "8-10 min", "Extension. Same rule: three in a row."], ["Practice", "to the mark", "Mixed questions at the standard until the end mark (42 min Mon-Thu, the bell Friday). End opens then."]]
};
