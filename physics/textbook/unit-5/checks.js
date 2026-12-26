/* Exercise items for the Unit 5 physics textbook (momentum). Pure functions: each maker takes a random function R and
   returns { text, opts?, answer, tol?, why, hint? } for shared/textbook/book.js check(). An item with opts is tapped;
   one without is typed (a number). hint(value) names a known mistake (a trap, or the wrong sign).
   New numbers every set. Tested by tests/unit/physics-textbook.test.js. */

const pick = (R, a) => a[Math.floor(R() * a.length)];
const shuffle = (R, a) => a.map((x) => [R(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
export const r3 = (x) => Number(Number(x).toPrecision(3));
export const f = (x) => String(r3(x)).replace("-", "−");
export const close = (a, b) => Math.abs(a - b) <= Math.max(0.02 * Math.abs(b), 0.005);
const U = "kg·m/s";
const SIGN = "Right size, wrong sign. Check which way is + and which way the object moves.";

// A typed-number item. traps: [[wrong value, what that mistake was]].
export function num(text, answer, why, traps = []) {
  const a = r3(answer);
  return { text, answer: a, tol: Math.max(0.02 * Math.abs(a), 0.005), why, traps,
    hint(v) {
      for (const [t, m] of traps) if (!close(answer, t) && close(v, t)) return m;
      if (answer !== 0 && close(-v, answer)) return SIGN;
      return null;
    } };
}
const mc = (R, text, right, wrong, why) => ({ text, opts: shuffle(R, [right, ...wrong]), answer: right, why });

/* ---------------- 5.1 What is momentum? ---------------- */
export function momentum(R) {
  const o = pick(R, [["a bowling ball", [5.0, 6.0, 7.0]], ["a cyclist and bike", [70, 80, 90]], ["a shopping cart", [12, 15, 20]], ["a soccer ball", [0.4, 0.45]]]);
  const m = pick(R, o[1]), v = pick(R, [2.0, 3.0, 4.0, 6.0, 8.0]);
  return num("Find the momentum, in " + U + ", of " + o[0] + " of mass " + f(m) + " kg moving right at " + f(v) + " m/s. Right is +.", m * v,
    "p = m v = (" + f(m) + " kg)(+" + f(v) + " m/s) = +" + f(m * v) + " " + U + ".",
    [[m + v, "You added the mass and the velocity. Momentum multiplies them: p = m v."], [m / v, "You divided. Momentum is mass times velocity."]]);
}
export function signed(R) {
  const m = pick(R, [0.5, 1.5, 2.0, 50, 65]), v = pick(R, [3.0, 4.0, 5.0, 6.0]);
  return num("A " + f(m) + " kg object moves left at " + f(v) + " m/s. Right is +. What is its momentum, in " + U + "? Include the sign.", -m * v,
    "Left is −, so v = −" + f(v) + " m/s and p = (" + f(m) + ")(−" + f(v) + ") = " + f(-m * v) + " " + U + ".");
}
export function velocity(R) {
  const m = pick(R, [0.2, 0.5, 2.0, 4.0, 50]), v = pick(R, [2.0, 3.0, 5.0, 8.0, 10]), p = m * v;
  return num("An object of mass " + f(m) + " kg has a momentum of " + f(p) + " " + U + " to the right. How fast is it moving, in m/s?", v,
    "v = p ÷ m = " + f(p) + " ÷ " + f(m) + " = " + f(v) + " m/s.",
    [[p * m, "You multiplied. To find v, divide: v = p ÷ m."], [m / p, "Flip it: v = p ÷ m, with the momentum on top."]]);
}
export const parked = (R) => mc(R, "A parked truck and a rolling marble. Which has more momentum?", "The marble", ["The truck", "They have the same"],
  "The parked truck has v = 0, so p = m × 0 = 0. Any moving marble has more.");
export const carTruck = (R) => mc(R, "A 1000 kg car moves at 10 m/s. A 2000 kg truck moves at 5.0 m/s. Which has more momentum?", "They have the same", ["The car", "The truck"],
  "Both have p = 10 000 kg·m/s: twice the mass at half the speed.");
export const unit = (R) => mc(R, "What is the unit of momentum?", "kg·m/s", ["N", "m/s²", "kg/(m/s)"], "p = m v, so its unit is kg times m/s.");

/* ---------------- 5.2 Conservation of momentum ---------------- */
export function stick(R) {
  const m1 = pick(R, [2.0, 3.0, 4.0, 6.0]), m2 = pick(R, [1.0, 2.0, 4.0, 6.0]), v1 = pick(R, [2.0, 3.0, 4.0, 5.0]), vf = m1 * v1 / (m1 + m2);
  return num("A " + f(m1) + " kg cart rolls right at " + f(v1) + " m/s into a " + f(m2) + " kg cart at rest. They stick together. How fast do they move afterward, in m/s?", vf,
    "Σp_i = (" + f(m1) + ")(" + f(v1) + ") + 0 = " + f(m1 * v1) + " " + U + ". After: (" + f(m1) + " + " + f(m2) + ") v_f = " + f(m1 * v1) + ", so v_f = " + f(vf) + " m/s.",
    [[v1, "The first cart does not keep its speed: it now shares its momentum with more mass."], [m1 * v1 / m2, "They stick, so the mass after is both carts added together."],
     [m1 * v1, "That is the total momentum. Now divide it by the total mass."]]);
}
export function headon(R) {
  const [m1, v1, m2, v2] = pick(R, [[3.0, 4.0, 1.0, 2.0], [2.0, 5.0, 3.0, 1.0], [4.0, 3.0, 2.0, 2.0], [5.0, 2.0, 1.0, 4.0], [1.0, 6.0, 3.0, 1.0]]);
  const vf = (m1 * v1 - m2 * v2) / (m1 + m2);
  return num("A " + f(m1) + " kg cart moves right at " + f(v1) + " m/s. A " + f(m2) + " kg cart moves left at " + f(v2) + " m/s. They hit head-on and stick. Find their velocity afterward, in m/s (right is +, include the sign).", vf,
    "Σp_i = (" + f(m1) + ")(+" + f(v1) + ") + (" + f(m2) + ")(−" + f(v2) + ") = " + f(m1 * v1 - m2 * v2) + " " + U + ". Divide by " + f(m1 + m2) + " kg: v_f = " + f(vf) + " m/s.",
    [[(m1 * v1 + m2 * v2) / (m1 + m2), "The cart moving left has a negative velocity, so its momentum takes away from the total."]]);
}
export function bounce(R) {
  const m = pick(R, [0.16, 0.17, 0.5, 1.0]), v = pick(R, [1.5, 2.0, 3.0, 4.0]), m2 = pick(R, [2, 3, 4]) * m;
  return num("A " + f(m) + " kg ball moving right at " + f(v) + " m/s hits a " + f(m2) + " kg ball at rest. The first ball stops. How fast does the second ball move, in m/s?", m * v / m2,
    "Σp_i = (" + f(m) + ")(" + f(v) + ") = " + f(m * v) + " " + U + ". After, only the second ball moves: " + f(m2) + " v = " + f(m * v) + ", so v = " + f(m * v / m2) + " m/s.",
    [[v, "The second ball is heavier, so the same momentum gives it a smaller speed."], [m * v / (m + m2), "They bounce apart, they do not stick. Use only the second ball's mass."]]);
}
export const conserved = (R) => mc(R, "Two carts collide on a smooth track. What is the same before and after?", "The total momentum of both carts",
  ["The velocity of each cart", "The total speed of both carts", "The momentum of each cart"],
  "Each cart's momentum changes, but what one loses the other gains, so the total stays the same.");
export const pairs = (R) => mc(R, "In a collision, cart A pushes on cart B and B pushes back on A with an equal force. Why don't the two forces cancel?", "They act on different objects",
  ["They point the same way", "One is bigger than the other", "They do cancel, so nothing moves"],
  "Forces cancel only when they act on the same object. Each push changes a different cart's momentum, by equal and opposite amounts.");
export const clay = (R) => mc(R, "Two lumps of clay of equal mass fly at each other at the same speed and stick. What happens next?", "The lump stops dead",
  ["It moves at half the speed", "It moves at the full speed", "There is no way to tell"],
  "Equal masses at equal speeds in opposite directions: +p and −p add to zero, before and after.");

/* ---------------- 5.3 Recoil and explosions ---------------- */
export function pushapart(R) {
  const [m1, m2, v1] = pick(R, [[40, 80, 3.0], [50, 75, 3.0], [30, 60, 4.0], [45, 90, 2.0], [55, 66, 1.2]]), v2 = m1 * v1 / m2;
  return num("Two skaters stand at rest on ice, " + m1 + " kg and " + m2 + " kg. They push apart, and the " + m1 + " kg skater moves left at " + f(v1) + " m/s. Right is +. Find the " + m2 + " kg skater's velocity, in m/s.", v2,
    "p of the " + m1 + " kg skater = (" + m1 + ")(−" + f(v1) + ") = " + f(-m1 * v1) + ". The other must be +" + f(m1 * v1) + ", so v = " + f(m1 * v1) + " ÷ " + m2 + " = +" + f(v2) + " m/s.",
    [[v1, "Same momentum, not the same speed. The heavier skater moves slower."], [m2 * v1 / m1, "The heavier skater gets the smaller speed. Check which mass goes on the bottom."]]);
}
export function recoil(R) {
  const [who, M, m, v] = pick(R, [["cannon", 400, 10, 50], ["cannon", 500, 5.0, 60], ["toy launcher", 2.0, 0.05, 20], ["rifle", 5.0, 0.02, 300], ["skateboarder", 60, 3.0, 4.0]]), V = -m * v / M;
  const what = who === "skateboarder" ? "A " + f(M) + " kg skateboarder at rest throws a " + f(m) + " kg ball forward at " + f(v) + " m/s."
    : "A " + f(M) + " kg " + who + " at rest fires a " + f(m) + " kg object forward at " + f(v) + " m/s.";
  return num(what + " Forward is +. Find the recoil velocity, in m/s (include the sign).", V,
    "p of the object = (" + f(m) + ")(+" + f(v) + ") = " + f(m * v) + " " + U + ". The launcher's p is " + f(-m * v) + ", so V = " + f(-m * v) + " ÷ " + f(M) + " = " + f(V) + " m/s.",
    [[-v, "Equal and opposite momenta, not equal speeds. The heavy launcher moves much slower."], [-M * v / m, "Flip the ratio: the heavy object gets the small speed."]]);
}
export const skaters = (R) => mc(R, "A heavy skater and a light skater stand still, then push apart. Right after the push, which is true?", "They have equal and opposite momenta",
  ["They move at the same speed", "The heavy skater has more momentum", "Neither moves, because the total momentum is zero"],
  "The total starts at zero and must stay zero, so the two momenta cancel: same size, opposite signs.");
export const zero = (R) => mc(R, "A firework at rest bursts into pieces that fly off in every direction. What is the total momentum of the pieces right after?", "Zero",
  ["More than before, because they move fast", "It depends on how many pieces there are", "It points up"],
  "It was zero before the burst, and no outside force acts during it, so the momenta of all the pieces add to zero.");

export const S51 = [parked, unit, momentum, signed, velocity, carTruck];
export const S52 = [conserved, stick, headon, bounce, pairs, clay];
export const S53 = [skaters, zero, pushapart, recoil, pushapart, recoil];
export const REVIEW = [unit, momentum, signed, carTruck, velocity, pairs, stick, headon, bounce, pushapart, recoil, clay];
