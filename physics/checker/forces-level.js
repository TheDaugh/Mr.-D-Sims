/* Forces level check (lessons 3.10-3.14): content only; stats/shared/checker/level.js runs it.
   Every answer is a whole number or a one-decimal value built from fresh numbers. None of the numbers on the Forces test,
   the Day 7 quiz or the practice sheets are reused. Pictures are plain SVG. */
import { h, ri, pick, shuffle, svg } from "../../stats/shared/checker/util.js";
import MORE from "./forces-level-more.js";
import MORE2 from "./forces-level-more2.js";
import MORE3 from "./forces-level-steps.js";

const G = 9.8, r1 = (x) => Math.round(x * 10) / 10;
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const arrow = (x1, y1, x2, y2, col, w = 4) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 11 * Math.cos(a), hy = y2 - 11 * Math.sin(a), p = 6;
  return `<line x1="${x1}" y1="${y1}" x2="${hx}" y2="${hy}" stroke="${col}" stroke-width="${w}"/><polygon points="${x2},${y2} ${hx + p * Math.sin(a)},${hy - p * Math.cos(a)} ${hx - p * Math.sin(a)},${hy + p * Math.cos(a)}" fill="${col}"/>`;
};
/* flat box with the applied push (blue) and, optionally, a friction arrow (red) pointing dir = -1 left, +1 right */
const boxPic = (fric, w = 220) => svg(`<svg ${NS} viewBox="0 0 220 110" width="${w}" style="max-width:100%;display:block"><rect x="0" y="86" width="220" height="6" fill="#8a7a66"/><rect x="75" y="40" width="70" height="46" fill="#cfe3f5" stroke="#333" stroke-width="2"/>${arrow(10, 63, 72, 63, "#1f5fbf")}<text x="14" y="52" font-size="13" fill="#1f5fbf">push</text>${fric ? arrow(fric > 0 ? 100 : 120, 100, fric > 0 ? 170 : 50, 100, "#c0392b") : ""}</svg>`);
const rampPic = (rise, run, len, note = "") => svg(`<svg ${NS} viewBox="0 0 260 150" width="260" style="max-width:100%;display:block"><polygon points="20,130 220,130 220,${130 - 100 * rise / run}" fill="#e9e2d3" stroke="#333" stroke-width="2"/><text x="108" y="146" font-size="14">${run} m</text><text x="226" y="${130 - 50 * rise / run}" font-size="14">${rise} m</text><text x="84" y="${130 - 55 * rise / run - 8}" font-size="14" transform="rotate(${-Math.round(Math.atan2(rise, run) * 180 / Math.PI)} 84 ${130 - 55 * rise / run - 8})">${len} m</text>${note}</svg>`);
const cartsPic = (m1, m2, lab) => svg(`<svg ${NS} viewBox="0 0 330 90" width="330" style="max-width:100%;display:block"><rect x="0" y="70" width="330" height="5" fill="#8a7a66"/><rect x="100" y="38" width="70" height="30" fill="#cfe3f5" stroke="#333" stroke-width="2"/><text x="112" y="58" font-size="14">${m2} kg</text><rect x="195" y="38" width="70" height="30" fill="#f5dfc7" stroke="#333" stroke-width="2"/><text x="207" y="58" font-size="14">${m1} kg</text><line x1="170" y1="53" x2="195" y2="53" stroke="#333" stroke-width="2"/>${arrow(265, 53, 322, 53, "#1f5fbf")}<text x="270" y="40" font-size="13" fill="#1f5fbf">${lab}</text></svg>`);
const rulerPic = (cmStretch, k) => {
  const x0 = 40, px = 18; const end = x0 + cmStretch * px;
  let tk = ""; for (let c = 0; c <= 14; c++) tk += `<line x1="${x0 + c * px}" y1="62" x2="${x0 + c * px}" y2="${c % 5 ? 70 : 76}" stroke="#333"/>${c % 5 === 0 ? `<text x="${x0 + c * px - 5}" y="90" font-size="12">${c}</text>` : ""}`;
  const coil = (a, b) => { let d = `M${a},40`; const n = 14, s = (b - a) / n; for (let i = 0; i < n; i++) d += ` L${a + s * (i + .5)},${i % 2 ? 48 : 32} L${a + s * (i + 1)},40`; return d; };
  return svg(`<svg ${NS} viewBox="0 0 300 100" width="300" style="max-width:100%;display:block"><rect x="14" y="20" width="10" height="40" fill="#555"/><path d="${coil(24, end)}" fill="none" stroke="#333" stroke-width="2"/><rect x="${end}" y="28" width="16" height="24" fill="#cfe3f5" stroke="#333" stroke-width="2"/><line x1="${x0}" y1="62" x2="${x0 + 14 * px}" y2="62" stroke="#333"/>${tk}<text x="236" y="86" font-size="12">cm</text><text x="24" y="14" font-size="12" fill="#666">unstretched end at 0</text></svg>`);
};
const graphPic = (k, xs) => {
  const xm = Math.max(...xs) * 1.3, fm = k * xm / 100, W = 260, H = 170, ox = 40, oy = 140;
  const X = (x) => ox + (x / xm) * (W - ox - 10), Y = (f) => oy - (f / fm) * (oy - 12);
  const pts = xs.map(x => `<circle cx="${X(x)}" cy="${Y(k * x / 100)}" r="4" fill="#1f5fbf"/><text x="${X(x) - 6}" y="${oy + 14}" font-size="11">${x}</text><text x="6" y="${Y(k * x / 100) + 4}" font-size="11">${k * x / 100}</text><line x1="${ox - 3}" y1="${Y(k * x / 100)}" x2="${X(x)}" y2="${Y(k * x / 100)}" stroke="#ccc" stroke-dasharray="2"/>`).join("");
  return svg(`<svg ${NS} viewBox="0 0 ${W} 170" width="${W}" style="max-width:100%;display:block"><line x1="${ox}" y1="${oy}" x2="${W - 8}" y2="${oy}" stroke="#333"/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="8" stroke="#333"/><line x1="${ox}" y1="${oy}" x2="${X(xm * .97)}" y2="${Y(fm * .97)}" stroke="#1f5fbf" stroke-width="2"/>${pts}<text x="120" y="164" font-size="12">stretch (cm)</text><text x="4" y="10" font-size="12">force (N)</text></svg>`);
};

/* ---------- 3.10 third law and tension ---------- */
const PAIRS = [
  ["A book rests on a table. The table pushes up on the book.", "The book pushes down on the table.", ["The Earth pulls down on the book.", "The book pulls up on the Earth.", "The table pushes down on the floor."]],
  ["A cart is pulled forward by a rope.", "The cart pulls back on the rope.", ["The ground pushes up on the cart.", "The rope pulls the hand forward.", "Friction pushes back on the cart."]],
  ["A boy kicks a ball. The foot pushes the ball forward.", "The ball pushes back on the foot.", ["The ball pushes the ground down.", "The Earth pulls the ball down.", "The ball pushes the air back."]],
  ["A swimmer pushes the water backward.", "The water pushes the swimmer forward.", ["The water pulls the swimmer down.", "The swimmer pushes the pool wall.", "The swimmer pulls on the Earth."]],
];
const T310 = {
  pair: { title: "Third-law partner", input: "mc", make() {
    const [s, a, w] = pick(PAIRS), o = shuffle([a, ...w]);
    return { text: `${s} Which force is its third-law partner?`, opts: o, answer: a };
  } },
  mag: { title: "Equal and opposite", input: "num", unit: " N", make() {
    const f = pick([35, 60, 85, 140, 220]), t = pick(["A truck pushes a stalled car with a force of F. How hard does the car push back on the truck?", "A skater pushes a wall with a force of F. How hard does the wall push back on the skater?", "A tugboat pulls a barge with a force of F. How hard does the barge pull back on the tugboat?"]);
    return { text: t.replace("F", f + " N"), answer: f };
  } },
  hang: { title: "Rope holds a load", input: "num", unit: " N", tol: 0.5, make() {
    const m = pick([15, 20, 30, 35, 40]);
    return { text: `A ${m} kg bucket hangs at rest from a rope. How much tension is in the rope?`, answer: r1(m * G) };
  } },
  tug: { title: "Both ends pulled", input: "num", unit: " N", make() {
    const f = pick([45, 70, 95, 130]);
    return { text: `Two students stand still in a tug of war. Each pulls their end of the rope with ${f} N. What is the tension in the rope?`, answer: f };
  } },
  up: { title: "Cable speeds up a load", input: "num", unit: " N", tol: 0.6, make() {
    const m = pick([20, 30, 40]), a = pick([1, 2]);
    return { text: `A crane lifts a ${m} kg crate upward with an acceleration of ${a}.0 m/s². What is the tension in the cable?`, answer: r1(m * (G + a)) };
  } },
  down: { title: "Cable lowers a load", input: "num", unit: " N", tol: 0.6, make() {
    const m = pick([20, 30, 40]), a = pick([1, 2]);
    return { text: `A crane lowers a ${m} kg crate and the crate is speeding up downward at ${a}.0 m/s². What is the tension in the cable?`, answer: r1(m * (G - a)) };
  } },
};

/* ---------- 3.11 friction ---------- */
const T311 = {
  dir: { title: "Friction direction (picture)", input: "mc", make() {
    const slide = pick([true, false]);
    const dirs = shuffle([-1, 1, 0]), L = ["A", "B", "C"];
    return { text: slide ? "The box is pushed to the right and it is sliding to the right. Which picture shows the friction force?" : "The box is pushed to the right but it does not move. Which picture shows the friction force?",
      opts: dirs.map((d, i) => ({ v: L[i], node: h("span", {}, h("b", {}, L[i] + "  "), boxPic(d, 190)) })), answer: L[dirs.indexOf(-1)] };
  } },
  kin: { title: "Kinetic friction size", input: "num", unit: " N", tol: 0.5, make() {
    const m = pick([15, 25, 35, 45]), mu = pick([0.2, 0.4, 0.5]);
    return { text: `A ${m} kg box slides on a floor. μk = ${mu}. How big is the friction force on it?`, answer: r1(mu * m * G) };
  } },
  stat: { title: "Static friction, not moving", input: "num", unit: " N", make() {
    const m = pick([20, 30, 40]), mu = pick([0.6, 0.7]), mx = mu * m * G, p = Math.round(mx * pick([0.3, 0.5, 0.7]) / 5) * 5;
    return { text: `A ${m} kg crate sits on a floor with μs = ${mu}. You push it sideways with ${p} N and it does not move. How big is the friction force on the crate?`, answer: p };
  } },
  acc: { title: "Push beats friction", input: "num", unit: " m/s²", tol: 0.1, make() {
    const m = pick([20, 40]), mu = pick([0.25, 0.5]), a = pick([1, 2, 3, 4]), fk = mu * m * G;
    return { text: `A ${m} kg crate slides on a floor, μk = ${mu}. A ${Math.round(fk + m * a)} N push acts on it in the direction it moves. Find its acceleration.`, answer: a };
  } },
  decide: { title: "Does it slip?", input: "num", unit: " N", tol: 0.6, make() {
    const m = 20, mus = 0.5, muk = 0.4, mx = mus * m * G, slip = pick([true, false]);
    const p = slip ? pick([110, 120, 140]) : pick([60, 75, 90]);
    return { text: `A 20 kg crate sits on a floor. μs = 0.50 and μk = 0.40. You push it with ${p} N. How big is the friction force on the crate?`, answer: slip ? r1(muk * m * G) : p };
  } },
};

/* ---------- 3.12 inclines ---------- */
const T312 = {
  which: { title: "Which component", input: "mc", make() {
    const sl = pick([true, false]);
    return { pic: rampPic(3, 4, 5), text: sl ? "A block sits on this ramp. Which one is the part of its weight that pulls it down along the ramp?" : "A block sits on this ramp. Which one is the part of its weight that presses it into the ramp?", opts: ["mg sin θ", "mg cos θ", "mg", "mg tan θ"], answer: sl ? "mg sin θ" : "mg cos θ" };
  } },
  down: { title: "Pull down the ramp", input: "num", unit: " N", tol: 0.5, make() {
    const m = pick([20, 30, 40]);
    return { pic: svg(`<svg ${NS} viewBox="0 0 200 100" width="200"><polygon points="10,90 190,90 190,${90 - 104}" fill="#e9e2d3" stroke="#333" stroke-width="2"/><text x="40" y="84" font-size="14">30°</text></svg>`), text: `A ${m} kg block rests on a frictionless ramp tilted at 30°. How big is the part of its weight pulling it down along the ramp?`, answer: r1(m * G * 0.5) };
  } },
  norm: { title: "Normal force", input: "num", unit: " N", tol: 0.7, make() {
    const m = pick([15, 25, 35]);
    return { pic: rampPic(3, 4, 5), text: `A ${m} kg block sits on this ramp (3 m rise, 4 m run, 5 m long). Find the normal force the ramp pushes with. Use cos θ = 4 ÷ 5.`, answer: r1(m * G * 0.8) };
  } },
  acc: { title: "Frictionless acceleration", input: "num", unit: " m/s²", tol: 0.08, make() {
    const v = pick([0, 1]);
    return v ? { pic: rampPic(3, 4, 5), text: "A block slides down this frictionless ramp (3 m rise, 5 m long). Find its acceleration. Use sin θ = 3 ÷ 5.", answer: r1(G * 0.6) }
      : { text: "A block slides down a frictionless ramp tilted at 30°. Find its acceleration.", answer: r1(G * 0.5) };
  } },
  fric: { title: "Ramp with friction", input: "num", unit: " m/s²", tol: 0.08, make() {
    const mu = pick([0.25, 0.5]);
    return { pic: rampPic(3, 4, 5), text: `A block slides down this ramp (3 m rise, 4 m run, 5 m long). μk = ${mu}. Find its acceleration. Use sin θ = 0.6 and cos θ = 0.8.`, answer: Math.round(G * (0.6 - mu * 0.8) * 100) / 100 };
  } },
};

/* ---------- 3.13 connected objects ---------- */
const PA = [[6, 4], [5, 5], [8, 2], [7, 3], [9, 3], [4, 8]];
const T313 = {
  same: { title: "What is the same", input: "mc", make() {
    const q = pick([
      ["Two carts are tied together by a taut string and pulled along a table. Which is the same for both carts?", "their acceleration", ["their mass", "the net force on each", "the force of friction on each"]],
      ["Two blocks joined by a rope speed up together. Which is true of the rope's tension?", "it pulls each block with the same size force", ["it is bigger on the heavier block", "it is zero", "it equals the pull of the hand"]]]);
    return { text: q[0], opts: shuffle([q[1], ...q[2]]), answer: q[1] };
  } },
  sys: { title: "Acceleration of the pair", input: "num", unit: " m/s²", tol: 0.05, make() {
    const [a, b] = pick(PA), acc = pick([1, 2, 3]), F = (a + b) * acc;
    return { pic: cartsPic(a, b, F + " N"), text: `Two carts on a frictionless table are tied by a string. A ${F} N pull is on the front cart. The front cart is ${a} kg and the back cart is ${b} kg. Find their acceleration.`, answer: acc };
  } },
  tens: { title: "String tension", input: "num", unit: " N", tol: 0.05, make() {
    const [a, b] = pick(PA), acc = pick([1, 2, 3]), F = (a + b) * acc;
    return { pic: cartsPic(a, b, F + " N"), text: `The front cart is ${a} kg, the back cart is ${b} kg, and the ${F} N pull acts on the front cart. The table has no friction. What is the tension in the string between them?`, answer: b * acc };
  } },
  hang: { title: "Cart and hanging mass", input: "num", unit: " m/s²", tol: 0.06, make() {
    const [m1, m2] = pick([[8, 2], [3, 2], [6, 4], [12, 3]]);
    return { text: `A ${m1} kg cart sits on a frictionless table. A string runs over a pulley at the edge to a ${m2} kg mass hanging down. Find the acceleration.`, answer: Math.round(m2 * G / (m1 + m2) * 100) / 100 };
  } },
  atwa: { title: "Atwood acceleration", input: "num", unit: " m/s²", tol: 0.06, make() {
    const [a, b] = pick([[9, 3], [6, 4], [8, 2]]);
    return { text: `A ${a} kg mass and a ${b} kg mass hang on the two sides of a pulley by a light rope. Find the acceleration.`, answer: Math.round((a - b) * G / (a + b) * 100) / 100 };
  } },
  atwt: { title: "Atwood tension", input: "num", unit: " N", tol: 0.6, make() {
    const [a, b] = pick([[9, 3], [6, 4], [8, 2]]);
    return { text: `A ${a} kg mass and a ${b} kg mass hang on the two sides of a pulley by a light rope. Find the tension in the rope.`, answer: Math.round(2 * a * b * G / (a + b) * 10) / 10 };
  } },
};

/* ---------- 3.14 springs ---------- */
const T314 = {
  ruler: { title: "Read the stretch", input: "num", unit: " cm", tol: 0.2, make() {
    const x = pick([3, 5, 6, 8, 9, 11]);
    return { pic: rulerPic(x), text: "The spring started with its end at 0. How far is it stretched now?", answer: x };
  } },
  force: { title: "Force from stretch", input: "num", unit: " N", tol: 0.3, make() {
    const k = pick([100, 250, 300, 500]), x = pick([0.10, 0.20, 0.30]);
    return { text: `A spring has k = ${k} N/m. It is stretched ${x} m. What force does it pull with?`, answer: r1(k * x) };
  } },
  findk: { title: "Find k", input: "num", unit: " N/m", tol: 1, make() {
    const k = pick([300, 500, 600, 1000]), xc = pick([2, 4, 5, 10]);
    return { text: `A force of ${k * xc / 100} N stretches a spring ${xc} cm. What is the spring constant k? (Change the stretch to meters first.)`, answer: k };
  } },
  graph: { title: "k from a graph", input: "num", unit: " N/m", tol: 15, make() {
    const k = pick([100, 300, 500, 600]), xs = pick([[2, 4, 6], [4, 8, 12], [5, 10, 15]]);
    return { pic: graphPic(k, xs), text: "This graph shows force against stretch for a spring. The line is straight. What is k, the spring constant?", answer: k };
  } },
  hangs: { title: "Predict the stretch", input: "num", unit: " cm", tol: 0.6, make() {
    const [m, k] = pick([[2, 196], [4, 196], [2, 392], [4, 392]]);
    return { text: `A ${m} kg mass hangs at rest from a spring with k = ${k} N/m. How far does the spring stretch, in centimeters?`, answer: r1(m * G / k * 100) };
  } },
  cart: { title: "Spring pulls a cart", input: "num", unit: " m/s²", tol: 0.05, make() {
    const k = pick([300, 500, 600]), xc = pick([2, 4, 5, 10]), F = k * xc / 100, m = pick([2, 3, 4, 5, 6]);
    return { text: `A spring with k = ${k} N/m is stretched ${xc} cm and pulls a ${m} kg cart on a frictionless table. Find the cart's acceleration at that moment.`, answer: Math.round(F / m * 100) / 100 };
  } },
};

const NEXT = (...a) => a;
/* extra types (batch files) join the base ones band by band */
const withMore = (tg) => { for (const b of [1, 2, 3, 4]) tg.types[b] = (tg.types[b] || []).concat((MORE[tg.id] || {})[b] || [], (MORE2[tg.id] || {})[b] || [], (MORE3[tg.id] || {})[b] || []); return tg; };
export default {
  id: "physics-forces-level", title: "Forces Level Check", course: "physics", minutes: 35, maxQuestions: 60, retake: true, goal: 3, scoreName: "Forces Level",
  teacherHref: "lessons/teacher.html", root: "../",
  perTarget: 4,
  intro: "This check shows where you are on the five Forces targets. You have 35 minutes. Answer as many as you can. You see what you missed and why, and your grade. You take it again until you reach your goal, and your best try counts.",
  extras: () => h("details", { class: "card", style: "margin-top:10px" }, h("summary", {}, h("b", {}, "Equation sheet")),
    h("p", { style: "font-size:18px;line-height:1.7" }, "ΣF = ma    W = mg    fk = μk N    fs ≤ μs N    F = kx", h("br"), "g = 9.8 m/s²    1 N = 1 kg·m/s²", h("br"), "sin θ = opposite ÷ hypotenuse    cos θ = adjacent ÷ hypotenuse")),
  targets: [
    { id: "3.10", name: "Third law and tension", lt: "I can name a third-law pair and find the tension in a rope.",
      can: ["name a force pair and say they are equal", "find the tension in a rope that holds something still", "find the tension when a rope speeds a load up or down"],
      types: { 1: [T310.pair, T310.mag], 2: [T310.hang, T310.tug], 3: [T310.up], 4: [T310.down] },
      next: NEXT("Notes: the two objects in a third-law pair are different; draw both.", "Practice: a rope holding a weight still. Tension = weight.", "Practice: a rope that is also accelerating. Draw the picture, then ΣF = ma.", "Try a load that speeds up downward.", "Explain to a friend why tension is not doubled in a tug of war.") },
    { id: "3.11", name: "Friction", lt: "I can find the size and direction of static and kinetic friction.",
      can: ["pick the direction friction points", "find kinetic friction from μk and N", "find the acceleration when a push beats friction", "decide whether a crate slips and find the friction"],
      types: { 1: [T311.dir], 2: [T311.kin, T311.stat], 3: [T311.acc], 4: [T311.decide] },
      next: NEXT("Notes: friction points opposite to the way it slides or would slide.", "Practice: fk = μk N. First N, then fk.", "Practice: a box that is not moving. Friction equals the push, up to its limit.", "Practice: push minus friction equals ma.", "Try: compare the push with the most static friction can give.") },
    { id: "3.12", name: "Inclines", lt: "I can use mg sin θ and mg cos θ on a ramp.",
      can: ["tell which part of the weight points along the ramp", "find the pull down a ramp", "find the normal force on a ramp", "find the acceleration down a ramp with or without friction"],
      types: { 1: [T312.which], 2: [T312.down, T312.norm], 3: [T312.acc], 4: [T312.fric] },
      next: NEXT("Notes: draw the ramp and tilt the axes. The sin part is along the ramp.", "Practice: weight, then its two parts.", "Practice: the normal force balances mg cos θ.", "Practice: ΣF along the ramp = ma.", "Try: add friction along the ramp.") },
    { id: "3.13", name: "Connected objects", lt: "I can find a for a system and the tension between two objects.",
      can: ["say what two tied objects share", "find the acceleration of two tied carts", "find the tension in the string between them", "find a and T with a hanging mass or an Atwood machine"],
      types: { 1: [T313.same], 2: [T313.sys], 3: [T313.tens, T313.hang], 4: [T313.atwa, T313.atwt] },
      next: NEXT("Notes: tied objects have the same a. Draw one picture for each object.", "Practice: add the masses, then ΣF = (m1 + m2)a.", "Practice: find a first, then use one object for T.", "Practice: one object at a time, T on both.", "Try the Atwood machine, then check T with both masses.") },
    { id: "3.14", name: "Springs", lt: "I can use F = kx, read k from a graph and predict a stretch.",
      can: ["read how far a spring stretched", "find the force from k and x", "find k from a force and a stretch or a graph", "predict a stretch or a push on a cart"],
      types: { 1: [T314.ruler, T314.force], 2: [T314.findk], 3: [T314.graph, T314.hangs], 4: [T314.cart] },
      next: NEXT("Notes: read the stretch from the unstretched end, not from zero on the ruler's edge.", "Practice: F = kx with x in meters.", "Practice: k is the slope. Centimeters to meters first.", "Practice: a hanging mass stretches a spring until kx = mg.", "Try: spring force as the net force on a cart.") },
  ].map(withMore),
};
