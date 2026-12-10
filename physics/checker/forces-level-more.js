/* Forces level check: extra question types so a student does not meet the same question twice (batch 1).
   Same rules as forces-level.js: new numbers, whole or one-decimal answers, plain SVG. Three types are small simulations
   (slip slider, ramp-angle slider, spring masses, cart run): the student uses the sim, then types a number. */
import { h, pick, shuffle, svg } from "../../stats/shared/checker/util.js";
const G = 9.8, r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const NS = 'xmlns="http://www.w3.org/2000/svg"';

/* ---------- small simulations ---------- */
function slipSim(m, mu) {
  const thr = mu * m * G, box = svg(`<svg ${NS} viewBox="0 0 320 90" width="320" style="max-width:100%;display:block"><rect x="0" y="70" width="320" height="6" fill="#8a7a66"/><rect x="40" y="30" width="60" height="40" fill="#cfe3f5" stroke="#333" stroke-width="2"/></svg>`);
  const out = h("b", {}, "push 0 N   friction 0 N   box not moving"), sl = h("input", { type: "range", min: 0, max: Math.round(thr * 1.7), step: 1, value: 0, "aria-label": "Push in newtons" });
  sl.addEventListener("input", () => {
    const p = +sl.value, slip = p > thr, f = slip ? mu * 0.75 * m * G : p;   // kinetic friction is smaller than the most static friction
    const r = box.querySelector && box.querySelector("rect:nth-of-type(2)"); if (r) r.setAttribute("x", slip ? 150 : 40);
    out.textContent = `push ${p} N   friction ${Math.round(f)} N   ${slip ? "box sliding" : "box not moving"}`;
  });
  return h("div", {}, box, h("div", { class: "sliderrow" }, h("b", {}, "Push"), sl), out);
}
function angleSim(target) {
  const out = h("b", {}, ""), poly = svg(`<svg ${NS} viewBox="0 0 260 150" width="260" style="max-width:100%;display:block"><polygon points="10,140 240,140 240,140" fill="#e9e2d3" stroke="#333" stroke-width="2"/></svg>`);
  const sl = h("input", { type: "range", min: 5, max: 60, step: 1, value: 10, "aria-label": "Ramp angle in degrees" });
  const upd = () => { const a = +sl.value, t = Math.tan(a * Math.PI / 180), p = poly.querySelector && poly.querySelector("polygon"); if (p) p.setAttribute("points", `10,140 240,140 240,${140 - 230 * t}`); out.textContent = `angle ${a}°   acceleration down the ramp ${r1(G * Math.sin(a * Math.PI / 180))} m/s²`; };
  sl.addEventListener("input", upd); upd();
  return h("div", {}, poly, h("div", { class: "sliderrow" }, h("b", {}, "Angle"), sl), out);
}
function springSim(k) {
  const out = h("b", {}, "Pick a mass."), bar = svg(`<svg ${NS} viewBox="0 0 300 70" width="300" style="max-width:100%;display:block"><rect x="10" y="10" width="8" height="40" fill="#555"/><rect id="sx" x="18" y="22" width="40" height="16" fill="#cfe3f5" stroke="#333"/></svg>`);
  const row = h("div", { class: "row" }, ...[0.5, 1, 1.5, 2].map(m => h("button", { class: "btn ghost", onclick: () => { const x = m * G / k * 100, r = bar.querySelector && bar.querySelector("rect#sx"); if (r) r.setAttribute("width", 40 + x * 6); out.textContent = `${m} kg hangs: the spring stretches ${r1(x)} cm`; } }, m + " kg")));
  return h("div", {}, bar, row, out);
}
function cartSim(m1, m2) {
  const a = r2(m2 * G / (m1 + m2)), out = h("b", {}, "Press Run."), cart = svg(`<svg ${NS} viewBox="0 0 320 80" width="320" style="max-width:100%;display:block"><rect x="0" y="62" width="320" height="5" fill="#8a7a66"/><rect id="cx" x="10" y="32" width="70" height="30" fill="#cfe3f5" stroke="#333" stroke-width="2"/><text x="24" y="52" font-size="14">${m1} kg</text><text x="250" y="52" font-size="14">${m2} kg hangs</text></svg>`);
  const go = h("button", { class: "btn ghost", onclick: () => { const r = cart.querySelector && cart.querySelector("rect#cx"); let t = 0; const iv = setInterval(() => { t += 0.05; const x = 10 + 0.5 * a * 60 * t * t; if (r) r.setAttribute("x", Math.min(x, 170)); if (x >= 170 || t > 3) clearInterval(iv); }, 40); out.textContent = `Measured acceleration: ${a} m/s²`; } }, "Run");
  return { node: h("div", {}, cart, h("div", { class: "row" }, go), out), a };
}

/* ---------- the types, by standard and band ---------- */
const T = {
  "3.10": { 1: [
    { title: "Who pushes harder", input: "mc", make() { const s = pick([["A heavy truck hits a small bug.", "bug"], ["A bowling ball hits a pin.", "pin"], ["A tennis racket hits a ball.", "ball"]]); const a = "The two forces are the same size"; return { text: `${s[0]} Which is true about the force each pushes on the other with?`, opts: shuffle([a, `The ${s[1]} pushes harder`, "The bigger one pushes harder", "Neither pushes on the other"]), answer: a }; } }],
  2: [
    { title: "Rope tied to a wall", input: "num", unit: " N", make() { const f = pick([120, 180, 240, 310]); return { text: `One end of a rope is tied to a wall. A person pulls the other end with ${f} N and nothing moves. What is the tension in the rope?`, answer: f }; } },
    { title: "Climber on a rope", input: "num", unit: " N", tol: 0.5, make() { const m = pick([55, 65, 75, 85]); return { text: `A ${m} kg climber hangs motionless on a rope. What is the tension in the rope?`, answer: r1(m * G) }; } }],
  3: [
    { title: "Elevator cable up", input: "num", unit: " N", tol: 5, make() { const m = pick([500, 800, 1200]), a = pick([1, 2]); return { text: `An elevator car of ${m} kg speeds up as it goes up, at ${a}.0 m/s². Find the tension in its cable.`, answer: Math.round(m * (G + a)) }; } },
    { title: "Drone and package", input: "num", unit: " N", tol: 0.2, make() { const m = pick([2, 3, 4]), a = pick([1, 2, 3]); return { text: `A drone lifts a ${m}.0 kg package on a cable and climbs with an acceleration of ${a}.0 m/s². What is the tension in the cable?`, answer: r1(m * (G + a)) }; } }],
  4: [
    { title: "Elevator slowing", input: "num", unit: " N", tol: 5, make() { const m = pick([600, 900]), a = pick([1, 2]); return { text: `An elevator car of ${m} kg is going up but slowing down at ${a}.0 m/s². Find the tension in its cable.`, answer: Math.round(m * (G - a)) }; } },
    { title: "Bucket in a well", input: "num", unit: " N", tol: 0.3, make() { const m = pick([4, 6, 8]), a = pick([1, 2]); return { text: `A ${m} kg bucket is lowered into a well and speeds up downward at ${a}.0 m/s². Find the tension in the rope.`, answer: r1(m * (G - a)) }; } }] },

  "3.11": { 1: [
    { title: "Which way does friction push", input: "mc", make() { const q = pick([["When you walk forward, which way does the ground push on your shoe?", ["Forward", "Backward", "Straight up only"], "Forward"], ["A car speeds up forward. Which way does the road push on the tires?", ["Forward", "Backward", "Straight up only"], "Forward"], ["A book slides to the right along a desk. Which way does the desk push on the book?", ["To the left", "To the right", "Straight up only"], "To the left"]]); return { text: q[0], opts: shuffle(q[1]), answer: q[2] }; } }],
  2: [
    { title: "Most static friction", input: "num", unit: " N", tol: 0.6, make() { const [what, m, mu] = pick([["a dresser", 50, 0.35], ["a stack of books", 30, 0.45], ["a crate", 40, 0.6], ["a mini fridge", 25, 0.5]]); return { text: `${what[0].toUpperCase() + what.slice(1)} of ${m} kg sits on a floor with μs = ${mu}. How hard can you push it sideways before it starts to move?`, answer: r1(mu * m * G) }; } },
    { title: "Slip slider", input: "num", tol: 0.04, make() { const m = pick([10, 20, 30]), mu = pick([0.3, 0.4, 0.5, 0.6]); return { pic: slipSim(m, mu), text: `A ${m} kg box sits on a table. Drag the push slider up until the box just starts to slide. Use that push to find μs.`, answer: mu }; } }],
  3: [
    { title: "Car braking", input: "num", unit: " m/s²", tol: 0.05, make() { const mu = pick([0.5, 0.7, 0.8]); return { text: `A car locks its brakes and skids on a road with μk = ${mu}. How big is its acceleration? (Give the size only.)`, answer: r2(mu * G) }; } },
    { title: "Conveyor belt", input: "num", unit: " N", tol: 0.1, make() { const m = pick([4, 5, 8]), a = pick([1.0, 1.5, 2.0]); return { text: `A ${m} kg box rides on a flat conveyor belt that speeds up at ${a.toFixed(1)} m/s². The box does not slip. How big is the friction force on the box?`, answer: r1(m * a) }; } }],
  4: [
    { title: "Grip needed", input: "num", tol: 0.02, make() { const a = pick([2.0, 3.0, 4.0]); return { text: `A 1000 kg car speeds up at ${a.toFixed(1)} m/s² without its tires slipping. What is the smallest μs the road and tires must have?`, answer: r2(a / G) }; } }] },

  "3.12": { 1: [
    { title: "Steeper ramp", input: "mc", make() { const q = pick([["A block sits on a ramp. The ramp is made steeper. What happens to the part of its weight along the ramp?", "It gets bigger"], ["A block sits on a ramp. The ramp is made steeper. What happens to the normal force?", "It gets smaller"]]); return { text: q[0], opts: shuffle(["It gets bigger", "It gets smaller", "It stays the same"]), answer: q[1] }; } }],
  2: [
    { title: "Parked on a hill", input: "num", unit: " N", tol: 1, make() { const [m, s] = pick([[1000, 0.1], [1200, 0.1], [800, 0.2], [1500, 0.2]]); return { text: `A ${m} kg car is parked on a hill where sin θ = ${s}. How big is the part of its weight pulling it down the hill?`, answer: Math.round(m * G * s) }; } },
    { title: "Loading ramp normal", input: "num", unit: " N", tol: 0.7, make() { const m = pick([30, 40, 50, 60]); return { text: `A ${m} kg crate sits on a loading ramp. The ramp is 3 m high and 5 m long, so cos θ = 0.8. Find the normal force on the crate.`, answer: r1(m * G * 0.8) }; } },
    { title: "Angle slider", input: "num", unit: "°", tol: 1, make() { const ang = pick([15, 20, 25, 30, 35, 40, 45]); return { pic: angleSim(), text: `A block slides down a frictionless ramp. Move the slider until the acceleration reads ${r1(G * Math.sin(ang * Math.PI / 180))} m/s². What angle is the ramp?`, answer: ang }; } }],
  3: [
    { title: "Hold it still", input: "num", unit: " N", tol: 0.5, make() { const m = pick([16, 20, 24, 30]); return { text: `A ${m} kg block is held at rest on a frictionless 30° ramp by a rope along the ramp. What is the tension in the rope?`, answer: r1(m * G * 0.5) }; } },
    { title: "Skateboard hill", input: "num", unit: " m/s²", tol: 0.03, make() { const s = pick([0.1, 0.2, 0.3]); return { text: `A skateboarder rolls down a hill where sin θ = ${s}. Ignore friction. Find the acceleration.`, answer: r2(G * s) }; } }],
  4: [
    { title: "When does it slip", input: "num", tol: 0.02, make() { const [rise, run] = pick([[3, 4], [1, 2], [2, 5], [3, 5]]); return { text: `A box just starts to slip when a board is tilted until it is ${rise} m high over a ${run} m run. Find μs. (μs = rise ÷ run.)`, answer: r2(rise / run) }; } },
    { title: "Up the ramp", input: "num", unit: " m/s²", tol: 0.06, make() { const s = pick([0.5, 0.6]); return { text: `A block slides UP a frictionless ramp where sin θ = ${s}. Find the size of its acceleration.`, answer: r2(G * s) }; } }] },

  "3.13": { 1: [
    { title: "Which equation", input: "mc", make() { const o = ["m₂g − T = m₂a", "T − m₂g = m₂a", "T = m₂g", "m₂g + T = m₂a"]; return { text: "A mass m₂ hangs from a string and speeds up downward. Which equation is right for the hanging mass?", opts: shuffle(o), answer: o[0] }; } },
    { title: "Weight or tension", input: "mc", make() { const a = "Its weight is bigger than the tension"; return { text: "A hanging mass is speeding up downward. Which is true?", opts: shuffle([a, "The tension is bigger than its weight", "They are the same size", "The tension is zero"]), answer: a }; } }],
  2: [
    { title: "Truck and trailer", input: "num", unit: " m/s²", tol: 0.05, make() { const [t, r, a] = pick([[2000, 1000, 2], [1500, 500, 3], [3000, 1000, 1], [2400, 1600, 2]]); return { text: `A ${t} kg truck pulls a ${r} kg trailer on a level road. Ignore friction. The road pushes the truck forward with ${(t + r) * a} N. Find their acceleration.`, answer: a }; } },
    { title: "Boxes pushed together", input: "num", unit: " m/s²", tol: 0.05, make() { const [a, b, f] = pick([[6, 4, 30], [5, 3, 24], [8, 2, 40], [9, 3, 36]]); return { text: `A ${a} kg box touches a ${b} kg box on a frictionless table. You push the ${a} kg box with ${f} N and both boxes move together. Find the acceleration.`, answer: f / (a + b) }; } }],
  3: [
    { title: "Hitch tension", input: "num", unit: " N", tol: 5, make() { const [t, r, a] = pick([[2000, 1000, 2], [1500, 500, 3], [3000, 1000, 1], [2400, 1600, 2]]); return { text: `A ${t} kg truck pulls a ${r} kg trailer. The road pushes the truck forward with ${(t + r) * a} N. Ignore friction. What is the tension in the hitch?`, answer: r * a }; } },
    { title: "Cart run", input: "num", unit: " N", tol: 0.3, make() { const m1 = pick([4, 6, 8]), m2 = pick([1, 2, 3]), s = cartSim(m1, m2); return { pic: s.node, text: `A ${m1} kg cart is tied over a pulley to a ${m2} kg hanging mass. Press Run to measure the acceleration. Use it to find the tension in the string.`, answer: r1(m1 * s.a) }; } }],
  4: [
    { title: "Elevator counterweight", input: "num", unit: " m/s²", tol: 0.03, make() { const [e, c] = pick([[900, 700], [1000, 800], [1200, 900]]); return { text: `An elevator car of ${e} kg is joined over a pulley to a ${c} kg counterweight. The car goes down. Find the acceleration.`, answer: r2((e - c) * G / (e + c)) }; } },
    { title: "Table with friction", input: "num", unit: " m/s²", tol: 0.03, make() { const [m1, m2, mu] = pick([[10, 5, 0.2], [8, 4, 0.25], [12, 6, 0.25]]); return { text: `A ${m1} kg block sits on a table with μk = ${mu}. A string over a pulley joins it to a ${m2} kg mass hanging down. Find the acceleration.`, answer: r2((m2 * G - mu * m1 * G) / (m1 + m2)) }; } }] },

  "3.14": { 1: [
    { title: "Stiff spring", input: "mc", make() { const [a, b] = pick([[120, 360], [90, 270]]); const ans = `The ${b} N/m spring`; return { text: `Two springs, ${a} N/m and ${b} N/m, are each stretched 0.10 m. Which one pulls with more force?`, opts: shuffle([ans, `The ${a} N/m spring`, "They pull the same", "Cannot tell"]), answer: ans }; } }],
  2: [
    { title: "Spring masses", input: "num", unit: " N/m", tol: 6, make() { const k = pick([196, 245, 392, 490]); return { pic: springSim(k), text: "Click a mass to hang it on the spring and read the stretch. Use a reading to find the spring constant k.", answer: k }; } },
    { title: "Double the pull", input: "num", unit: " cm", tol: 0.2, make() { const [f1, x1, f2] = pick([[10, 4, 25], [6, 3, 18], [8, 2, 24], [12, 5, 30]]); return { text: `A ${f1} N pull stretches a spring ${x1} cm. How far does a ${f2} N pull stretch the same spring?`, answer: r1(f2 / f1 * x1) }; } }],
  3: [
    { title: "Car suspension", input: "num", unit: " cm", tol: 0.2, make() { const [m, k] = pick([[200, 40000], [400, 40000], [200, 20000]]); return { text: `A car's spring has k = ${k} N/m. A ${m} kg load pushes down on it at rest. How far does it squash, in centimeters?`, answer: r1(m * G / k * 100) }; } },
    { title: "Bungee cord", input: "num", unit: " m", tol: 0.05, make() { const [m, k] = pick([[70, 490], [50, 490], [100, 490], [60, 294]]); return { text: `A ${m} kg jumper hangs at rest on a bungee cord with k = ${k} N/m. How far is the cord stretched?`, answer: r2(m * G / k) }; } },
    { title: "Kitchen scale", input: "num", unit: " kg", tol: 0.1, make() { const x = pick([1, 2, 3, 4]); return { text: `A spring scale has k = 980 N/m. A bag stretches it ${x}.0 cm. What is the mass of the bag?`, answer: x }; } }],
  4: [
    { title: "Two springs side by side", input: "num", unit: " cm", tol: 0.3, make() { const [m, k] = pick([[6, 300], [10, 490], [8, 392]]); return { text: `Two identical springs, each k = ${k} N/m, hold a ${m} kg block side by side, each stretched the same. How far do they stretch, in centimeters?`, answer: r1(m * G / (2 * k) * 100) }; } }] },
};
export default T;
