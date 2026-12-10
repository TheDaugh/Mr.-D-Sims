/* Forces level check: batch 3, method questions. Lower bands: the student CHOOSES the steps (system, forces, equation) and then
   carries them out; the answer counts only when every choice and the number are right (q.pick). Band 4: find the error in a
   worked solution, and carry a solved situation into a new one. Higher-band questions elsewhere are the all-at-once form. */
import { h, pick, shuffle } from "../../stats/shared/checker/util.js";
const G = 9.8, r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
let uid = 0;
/* a radio group: choose(prompt, right, wrongs) -> { node, ok() } */
function choose(prompt, right, wrongs) {
  const name = "st" + (++uid), opts = shuffle([right, ...wrongs]), inputs = [];
  const node = h("div", { class: "stepchoice", style: "margin:8px 0" }, h("div", { style: "font-weight:bold" }, prompt),
    ...opts.map(o => { const i = h("input", { type: "radio", name, value: o }); inputs.push(i); return h("label", { style: "display:block;padding:3px 0;font-size:17px;cursor:pointer" }, i, " " + o); }));
  return { node, ok: () => inputs.some(i => i.checked && i.value === right) };
}
const steps = (...cs) => ({ after: cs.map(c => c.node), pick: () => cs.every(c => c.ok()) });
const work = (lines) => h("div", { style: "background:#f6f3ea;border:1px solid #cbbf9c;border-radius:8px;padding:8px 14px;margin:8px 0;font-size:18px;line-height:1.7" }, ...lines.map(l => h("div", {}, l)));
const mcErr = (lines, right, wrongs, text = "A student solved this problem. Where is the mistake?") => ({ pic: work(lines), text, opts: shuffle([right, ...wrongs]), answer: right });

export default {
  "3.10": { 1: [
    { title: "Choose: hanging at rest", input: "num", unit: " N", tol: 0.5, make() { const m = pick([14, 26, 34, 46]);
      return { text: `A ${m} kg bucket hangs at rest from a rope. Choose each step, then type the tension.`, answer: r1(m * G), hint: "Pick the bucket. Tension pulls up, weight pulls down. At rest the net force is zero, so T = mg.",
        ...steps(choose("1. Which object do you write ΣF = ma for?", "The bucket", ["The rope", "The Earth"]), choose("2. Which forces act on it?", "Tension up, weight down", ["Tension down, weight up", "Weight only"]), choose("3. Which equation?", "T − mg = 0", ["T = m", "mg − T = ma"])) }; } }],
  2: [
    { title: "Choose: load speeding up", input: "num", unit: " N", tol: 0.6, make() { const m = pick([14, 26, 34]), a = pick([1, 2, 3]);
      return { text: `A crane lifts a ${m} kg crate and it speeds up upward at ${a}.0 m/s². Choose each step, then type the tension.`, answer: r1(m * (G + a)), hint: "Up is the way the crate accelerates, so the net force is up: T − mg = ma, then T = m(g + a).",
        ...steps(choose("1. Which way is the net force?", "Up", ["Down", "There is none"]), choose("2. Which equation?", "T − mg = ma", ["mg − T = ma", "T = mg"])) }; } }],
  4: [
    { title: "Find the error: tension", input: "mc", make() { const m = pick([20, 30, 40]), a = pick([2, 3]);
      return { ...mcErr(["A crane lifts a " + m + " kg crate upward with an acceleration of " + a + ".0 m/s². Find the tension.", "ΣF = ma, so mg − T = ma", "T = mg − ma = " + Math.round(m * G) + " − " + m * a + " = " + Math.round(m * G - m * a) + " N"], "The signs are wrong: it should be T − mg = ma", ["The weight should be m ÷ g", "The arithmetic is wrong", "There is no mistake"]), hint: "Going up and speeding up means T is bigger than mg: T − mg = ma." }; } },
    { title: "New situation: elevator", input: "num", unit: " N", tol: 0.6, make() { const m = pick([20, 30, 40]), a = pick([2, 3]);
      return { text: `A ${m} kg crate hangs from a rope in an elevator at rest, so T = ${r1(m * G)} N. The elevator now speeds up upward at ${a}.0 m/s². What is the new tension?`, answer: r1(m * (G + a)), hint: "Same crate, new acceleration: T = m(g + a)." }; } }] },

  "3.11": { 1: [
    { title: "Choose: sliding box", input: "num", unit: " N", tol: 0.5, make() { const m = pick([14, 26, 34]), mu = pick([0.2, 0.3, 0.4]);
      return { text: `A ${m} kg box slides on a flat floor with μk = ${mu}. Choose each step, then type the friction force.`, answer: r1(mu * m * G), hint: "On a flat floor N = mg. Moving, so use kinetic friction: fk = μk N.",
        ...steps(choose("1. What is the normal force on a flat floor?", "N = mg", ["N = m", "N = μk mg"]), choose("2. Which friction equation?", "fk = μk N", ["fs ≤ μs N", "fk = N ÷ μk"])) }; } }],
  2: [
    { title: "Choose: will it slip", input: "num", unit: " N", tol: 0.6, make() { const m = 20, mus = 0.5, muk = 0.4, slip = pick([true, false]), p = slip ? pick([110, 125, 140]) : pick([60, 75, 90]);
      return { text: `A ${m} kg crate sits on a floor with μs = ${mus} and μk = ${muk}. You push it with ${p} N. Choose each step, then type the friction force on the crate.`, answer: slip ? r1(muk * m * G) : p, hint: "Compare the push with the most static friction μs mg (98 N). Bigger: it slides, use μk N. Smaller: friction equals the push.",
        ...steps(choose("1. What do you compare the push with?", "The most static friction, μs N", ["The weight, mg", "The kinetic friction, μk N"]), choose("2. What happens?", slip ? "It slides" : "It stays still", [slip ? "It stays still" : "It slides"]), choose("3. Which gives the friction force?", slip ? "fk = μk N" : "Friction equals the push", [slip ? "Friction equals the push" : "fk = μk N"])) }; } }],
  4: [
    { title: "Find the error: friction", input: "mc", make() { const m = pick([20, 30]), mu = pick([0.3, 0.4]);
      return { ...mcErr([`A ${m} kg box slides on a floor with μk = ${mu}. Find the friction force.`, `fk = μk N, and N = m = ${m}`, `fk = ${mu} × ${m} = ${r1(mu * m)} N`], "The normal force should be mg, not m", ["The equation should be fs ≤ μs N", "Friction should point forward", "There is no mistake"]), hint: "N = mg on a flat floor, so fk = μk mg." }; } },
    { title: "New situation: wet road", input: "num", unit: " m/s²", tol: 0.05, make() { const mu = pick([0.8, 0.7, 0.6]);
      return { text: `On a dry road (μk = ${mu}) a car skids with an acceleration of ${r2(mu * G)} m/s². On a wet road μk is half as big. What is its acceleration now? (Give the size.)`, answer: r2(mu / 2 * G), hint: "a = μk g, so halving μk halves a." }; } }] },

  "3.12": { 1: [
    { title: "Choose: split the weight", input: "num", unit: " N", tol: 0.5, make() { const m = pick([20, 30, 40]);
      return { text: `A ${m} kg block rests on a frictionless ramp tilted at 30°. Choose each step, then type the part of the weight pulling it down along the ramp.`, answer: r1(m * G * 0.5), hint: "Tilt the axes: one along the ramp, one through it. The part along the ramp is mg sin θ.",
        ...steps(choose("1. Which axes do you use?", "One along the ramp, one through it", ["One horizontal, one vertical"]), choose("2. Which part is along the ramp?", "mg sin θ", ["mg cos θ", "mg tan θ"])) }; } }],
  2: [
    { title: "Choose: ramp equation", input: "num", unit: " m/s²", tol: 0.08, make() { const s = pick([0.5, 0.6]);
      return { text: `A block slides down a frictionless ramp where sin θ = ${s}. Choose the equation, then type the acceleration.`, answer: r2(G * s), hint: "Along the ramp the only force is mg sin θ, so mg sin θ = ma and a = g sin θ.",
        ...steps(choose("Which equation gives the acceleration?", "mg sin θ = ma", ["mg cos θ = ma", "mg = ma"])) }; } }],
  4: [
    { title: "Find the error: ramp", input: "mc", make() { const s = pick([0.6, 0.5]), c = s === 0.6 ? 0.8 : 0.87;
      return { ...mcErr([`A block slides down a frictionless ramp where sin θ = ${s}. Find its acceleration.`, "ΣF = ma, and the force along the ramp is mg cos θ", `a = g cos θ = 9.8 × ${c} = ${r2(G * c)} m/s²`], "The force along the ramp is mg sin θ, not mg cos θ", ["The mass should not cancel", "The ramp is not frictionless", "There is no mistake"]), hint: "The cos part presses into the ramp. The sin part is along it." }; } },
    { title: "New situation: steeper ramp", input: "num", unit: " m/s²", tol: 0.08, make() { const s = pick([0.6, 0.8]);
      return { text: `A block slides down a frictionless 30° ramp with an acceleration of 4.9 m/s². The ramp is raised until sin θ = ${s}. What is the acceleration now?`, answer: r2(G * s), hint: "a = g sin θ with the new angle." }; } }] },

  "3.13": { 1: [
    { title: "Choose: one system or one object", input: "num", unit: " m/s²", tol: 0.05, make() { const [a, b] = pick([[6, 4], [5, 5], [8, 2]]), acc = pick([1, 2, 3]);
      return { text: `A ${a} kg cart is tied to a ${b} kg cart behind it on a frictionless table. A ${(a + b) * acc} N pull acts on the front cart. Choose each step, then type the acceleration.`, answer: acc, hint: "To find a, use both carts as one system so the tension inside cancels: ΣF = (m1 + m2)a.",
        ...steps(choose("1. To find the acceleration, what do you apply ΣF = ma to?", "Both carts as one system", ["The front cart alone", "The back cart alone"]), choose("2. Which equation?", "F = (m1 + m2) a", ["F = m1 a", "F = m2 a"])) }; } }],
  2: [
    { title: "Choose: cart and hanging mass", input: "num", unit: " m/s²", tol: 0.06, make() { const [m1, m2] = pick([[8, 2], [3, 2], [6, 4], [12, 3]]);
      return { text: `A ${m1} kg cart on a frictionless table is tied over a pulley to a ${m2} kg hanging mass. Choose the system and equation, then type the acceleration.`, answer: r2(m2 * G / (m1 + m2)), hint: "Treat cart and hanging mass as one system moving at the same a. The pull is the hanging weight: m2 g = (m1 + m2) a.",
        ...steps(choose("Which setup gives the acceleration?", "Both together: m2 g = (m1 + m2) a", ["The cart alone: m2 g = m1 a", "The hanging mass alone: m2 g = m2 a"])) }; } }],
  3: [
    { title: "Choose: tension, cart and hanging", input: "num", unit: " N", tol: 0.2, make() { const [m1, m2] = pick([[8, 2], [3, 2], [6, 4], [12, 3]]);
      return { text: `A ${m1} kg cart on a frictionless table is tied over a pulley to a ${m2} kg hanging mass. Choose the equations, then type the tension in the string.`, answer: r2(m1 * m2 * G / (m1 + m2)), hint: "Find a from the whole system, then use the cart alone: the only horizontal force on it is T, so T = m1 a.",
        ...steps(choose("1. Which equation finds a?", "m2 g = (m1 + m2) a", ["T = m2 g", "m1 g = (m1 + m2) a"]), choose("2. Which equation then gives T?", "Cart alone: T = m1 a", ["Hanging mass alone: T = m2 a", "T = m2 g"])) }; } }],
  4: [
    { title: "Find the error: Atwood", input: "mc", make() { const [a, b] = pick([[9, 3], [6, 4], [8, 2]]);
      return { ...mcErr([`A ${a} kg and a ${b} kg mass hang over a pulley. Find the acceleration.`, `${a}g − ${b}g = ${a} a`, `a = (${r1(a * G)} − ${r1(b * G)}) ÷ ${a} = ${r2((a - b) * G / a)} m/s²`], `The mass on the right side should be ${a} + ${b}, both masses`, ["The weights should be added", "The heavier mass moves up", "There is no mistake"]), hint: "Both masses accelerate, so ΣF = (m1 + m2)a." }; } },
    { title: "New situation: third cart", input: "num", unit: " m/s²", tol: 0.05, make() { const [a, b, f, c] = pick([[7, 5, 36, 6], [6, 4, 48, 5], [8, 2, 40, 10]]);
      return { text: `A ${a} kg and a ${b} kg cart are tied together and pulled by ${f} N on a frictionless table: a = ${r2(f / (a + b))} m/s². A ${c} kg cart is now tied on behind them and the pull stays ${f} N. What is the new acceleration?`, answer: r2(f / (a + b + c)), hint: "The whole system is now three carts: F = (m1 + m2 + m3)a." }; } }] },

  "3.14": { 1: [
    { title: "Choose: find k", input: "num", unit: " N/m", tol: 2, make() { const k = pick([300, 500, 600]), xc = pick([2, 4, 5]);
      return { text: `A ${k * xc / 100} N force stretches a spring ${xc} cm. Choose each step, then type the spring constant.`, answer: k, hint: "Change cm to meters, then k = F ÷ x.",
        ...steps(choose("1. What do you do with the stretch first?", "Change it to meters", ["Leave it in centimeters", "Divide it by g"]), choose("2. Which equation?", "k = F ÷ x", ["k = F × x", "k = x ÷ F"])) }; } }],
  2: [
    { title: "Choose: hanging mass", input: "num", unit: " cm", tol: 0.5, make() { const [m, k] = pick([[2, 196], [4, 196], [2, 392], [4, 392]]);
      return { text: `A ${m} kg mass hangs at rest from a spring with k = ${k} N/m. Choose the equation, then type the stretch in centimeters.`, answer: r1(m * G / k * 100), hint: "At rest the spring force balances the weight: kx = mg, so x = mg ÷ k, then × 100 for cm.",
        ...steps(choose("Which equation gives the stretch?", "kx = mg", ["kx = m", "k = mg x"])) }; } }],
  4: [
    { title: "Find the error: spring", input: "mc", make() { const [k, xc] = pick([[300, 6], [500, 4], [600, 5]]);
      return { ...mcErr([`A ${k * xc / 100} N force stretches a spring ${xc} cm. Find k.`, "k = F ÷ x", `k = ${k * xc / 100} ÷ ${xc} = ${r2(k * xc / 100 / xc)} N/m`], "The stretch must be in meters", ["The equation should be k = F × x", "The force should be divided by g", "There is no mistake"]), hint: "Use x in meters: k = F ÷ x with x = 0.0" + xc + " m." }; } },
    { title: "New situation: on the Moon", input: "num", unit: " cm", tol: 0.1, make() { const [m, k] = pick([[2, 196], [4, 392]]);
      return { text: `A ${m} kg mass hangs from a spring with k = ${k} N/m and stretches it ${r1(m * G / k * 100)} cm on Earth. The same setup is taken to the Moon, where g = 1.6 m/s². How far does it stretch now? (cm)`, answer: r2(m * 1.6 / k * 100), hint: "kx = mg with the Moon's g." }; } }] },
};
