/* Forces level check: batch 2 of extra question types (see forces-level-more.js for the rules). */
import { h, pick, shuffle, svg } from "../../stats/shared/checker/util.js";
const G = 9.8, r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const deg = (a) => a * Math.PI / 180;

/* raise the board until the block slips: it slips when tan(angle) reaches μs */
function slipRampSim(slipAng) {
  const out = h("b", {}, ""), p = svg(`<svg ${NS} viewBox="0 0 260 150" width="260" style="max-width:100%;display:block"><polygon points="10,140 240,140 240,140" fill="#e9e2d3" stroke="#333" stroke-width="2"/><rect id="blk" x="120" y="110" width="26" height="18" fill="#cfe3f5" stroke="#333" transform="rotate(0 120 128)"/></svg>`);
  const sl = h("input", { type: "range", min: 0, max: 60, step: 1, value: 0, "aria-label": "Board angle in degrees" });
  const upd = () => { const a = +sl.value, slip = a > slipAng, poly = p.querySelector && p.querySelector("polygon"), blk = p.querySelector && p.querySelector("#blk");
    if (poly) poly.setAttribute("points", `10,140 240,140 240,${140 - 230 * Math.tan(deg(a))}`);
    if (blk) { const x = slip ? 190 : 120, y = 140 - (x - 10) * Math.tan(deg(a)); blk.setAttribute("transform", `translate(${x - 120} ${y - 128 - 4}) rotate(${-a} 120 128)`); }
    out.textContent = `angle ${a}°   ${slip ? "block sliding" : "block not moving"}`; };
  sl.addEventListener("input", upd); upd();
  return h("div", {}, p, h("div", { class: "sliderrow" }, h("b", {}, "Angle"), sl), out);
}
function atwoodSim(a1, a2) {
  const a = r2((a1 - a2) * G / (a1 + a2)), out = h("b", {}, "Press Run."), sv = svg(`<svg ${NS} viewBox="0 0 260 130" width="260" style="max-width:100%;display:block"><circle cx="130" cy="20" r="14" fill="#ddd" stroke="#333"/><line id="lr" x1="116" y1="20" x2="116" y2="60" stroke="#333"/><line id="rr" x1="144" y1="20" x2="144" y2="90" stroke="#333"/><g id="L"><rect x="100" y="60" width="32" height="26" fill="#f5dfc7" stroke="#333"/><text x="106" y="78" font-size="12">${a1}</text></g><g id="R"><rect x="128" y="90" width="32" height="26" fill="#cfe3f5" stroke="#333"/><text x="136" y="108" font-size="12">${a2}</text></g></svg>`);
  const go = h("button", { class: "btn ghost", onclick: () => { const L = sv.querySelector && sv.querySelector("#L"), R = sv.querySelector("#R"), lr = sv.querySelector("#lr"), rr = sv.querySelector("#rr"); let t = 0; const iv = setInterval(() => { t += 0.05; const d = Math.min(30, 0.5 * a * 40 * t * t); L.setAttribute("transform", `translate(0 ${d})`); R.setAttribute("transform", `translate(0 ${-d})`); lr.setAttribute("y2", 60 + d); rr.setAttribute("y2", 90 - d); if (d >= 30 || t > 3) clearInterval(iv);}, 40); out.textContent = `Measured acceleration: ${a} m/s²`; } }, "Run");
  return { node: h("div", {}, sv, h("div", { class: "row" }, go), out), a };
}

const T = {
  "3.10": { 1: [
    { title: "Partner of a push", input: "mc", make() { const q = pick([["A rocket pushes hot gas down and out of its nozzle.", "The gas pushes the rocket up", ["The Earth pulls the rocket down", "The air pushes the gas up", "The rocket pulls the Earth up"]], ["A bat hits a baseball.", "The ball pushes back on the bat", ["The Earth pulls the ball down", "The bat pushes the ground", "The ball pushes the air"]], ["A tire pushes backward on the road.", "The road pushes forward on the tire", ["The Earth pulls the car down", "The car pushes the road down", "Friction pushes the car back"]]]); return { text: `${q[0]} Which force is its third-law partner?`, opts: shuffle([q[1], ...q[2]]), answer: q[1] }; } }],
  2: [
    { title: "Constant speed lift", input: "num", unit: " N", tol: 0.5, make() { const m = pick([8, 12, 18, 22]); return { text: `You pull down on a rope over a pulley and lift a ${m} kg bag at a steady speed. What is the tension in the rope?`, answer: r1(m * G) }; } },
    { title: "Steady speed up", input: "mc", make() { const a = "The same as its weight"; return { text: "A crate hangs from a cable and goes up at a steady speed. How does the tension compare with the crate's weight?", opts: shuffle([a, "Bigger than its weight", "Smaller than its weight", "Zero"]), answer: a }; } }] },

  "3.11": { 1: [
    { title: "Static or kinetic", input: "mc", make() { const q = pick([["A refrigerator is pushed but does not move. Which friction acts on it?", "Static friction"], ["A skater slides across ice. Which friction acts on the skater?", "Kinetic friction"], ["A box sits on a ramp and does not slide. Which friction acts on it?", "Static friction"]]); return { text: q[0], opts: shuffle(["Static friction", "Kinetic friction", "No friction"]), answer: q[1] }; } }],
  2: [
    { title: "Pulled at steady speed", input: "num", unit: " N", make() { const f = pick([18, 26, 34, 47]); return { text: `A spring scale pulls a box across a floor at a steady speed. The scale reads ${f} N. How big is the friction force on the box?`, answer: f }; } }],
  3: [
    { title: "Pulling a sled", input: "num", unit: " N", tol: 0.4, make() { const [m, mu] = pick([[25, 0.1], [30, 0.15], [40, 0.05]]); return { text: `A child pulls a ${m} kg sled along level snow at a steady speed. μk = ${mu}. How hard does the child pull? (Pull along the ground.)`, answer: r1(mu * m * G) }; } },
    { title: "Skier pushed", input: "num", unit: " m/s²", tol: 0.03, make() { const [m, f] = pick([[60, 80], [50, 70], [40, 60]]); return { text: `A ${m} kg skier on flat snow has μk = 0.05 and is pushed forward with ${f} N. Find the acceleration.`, answer: r2((f - 0.05 * m * G) / m) }; } }],
  4: [
    { title: "Crate in a truck", input: "num", unit: " m/s²", tol: 0.05, make() { const mu = pick([0.3, 0.4, 0.5]); return { text: `A crate sits on a flat truck bed with μs = ${mu}. What is the greatest acceleration the truck can have without the crate sliding?`, answer: r2(mu * G) }; } }] },

  "3.12": { 3: [
    { title: "Pushed up the ramp", input: "num", unit: " m/s²", tol: 0.06, make() { const [m, f] = pick([[20, 138], [20, 158], [30, 177], [30, 207]]); return { text: `A ${m} kg block is pushed up a frictionless 30° ramp by a ${f} N force along the ramp. Find its acceleration.`, answer: r2((f - m * G * 0.5) / m) }; } }],
  4: [
    { title: "Ramp slip slider", input: "num", tol: 0.05, make() { const ang = pick([20, 25, 30, 35, 40]); return { pic: slipRampSim(ang), text: "Raise the board slowly until the block just starts to slide. Use that angle to find μs. (μs = tan of the angle.)", answer: r2(Math.tan(deg(ang))) }; } }] },

  "3.13": { 1: [
    { title: "Light string", input: "mc", make() { const a = "The same at both ends"; return { text: "A light string joins two carts. How does the tension at one end compare with the tension at the other?", opts: shuffle([a, "Bigger at the heavier cart", "Bigger at the front cart", "Zero at one end"]), answer: a }; } }],
  3: [
    { title: "Tension, cart and hanging", input: "num", unit: " N", tol: 0.15, make() { const [m1, m2] = pick([[8, 2], [6, 4], [3, 2], [12, 3]]); return { text: `A ${m1} kg cart on a frictionless table is tied over a pulley to a ${m2} kg hanging mass. Find the tension in the string.`, answer: r2(m1 * m2 * G / (m1 + m2)) }; } }],
  4: [
    { title: "Atwood run", input: "num", unit: " N", tol: 0.3, make() { const [a1, a2] = pick([[9, 3], [6, 4], [8, 2]]), s = atwoodSim(a1, a2); return { pic: s.node, text: `A ${a1} kg mass and a ${a2} kg mass hang over a pulley. Press Run to measure the acceleration. Use it to find the tension in the rope.`, answer: r1(a2 * (G + s.a)) }; } },
    { title: "Table friction tension", input: "num", unit: " N", tol: 0.4, make() { const [m1, m2, mu] = pick([[10, 5, 0.2], [8, 4, 0.25], [12, 6, 0.25]]); const a = (m2 * G - mu * m1 * G) / (m1 + m2); return { text: `A ${m1} kg block on a table (μk = ${mu}) is tied over a pulley to a ${m2} kg hanging mass. Find the tension in the string.`, answer: r1(m2 * (G - a)) }; } }] },

  "3.14": { 1: [
    { title: "Steeper line", input: "mc", make() { const a = "The stiffer spring"; return { text: "A graph shows force against stretch for two springs. Spring A has a steeper line than spring B. Which is true?", opts: shuffle([a, "The softer spring", "Both have the same k", "Spring B pulls harder at every stretch"]), answer: a }; } }],
  2: [
    { title: "Slingshot", input: "num", unit: " N", tol: 0.5, make() { const [k, x] = pick([[800, 0.25], [600, 0.3], [500, 0.4]]); return { text: `A slingshot band acts like a spring with k = ${k} N/m. It is pulled back ${x} m. What force does it pull with?`, answer: k * x }; } }],
  3: [
    { title: "Extra mass", input: "num", unit: " cm", tol: 0.3, make() { const [dm, k] = pick([[2, 196], [4, 392], [1, 98]]); return { text: `A spring with k = ${k} N/m has a mass hanging on it. You add another ${dm} kg. How much farther does the spring stretch, in centimeters?`, answer: r1(dm * G / k * 100) }; } }],
  4: [
    { title: "Scale in an elevator", input: "num", unit: " N", tol: 0.3, make() { const m = pick([4, 5, 6]), a = pick([2, 3]); return { text: `A ${m}.0 kg mass hangs from a spring scale in an elevator that speeds up upward at ${a}.0 m/s². What does the scale read?`, answer: r1(m * (G + a)) }; } }] },
};
export default T;
