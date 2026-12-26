/* Chapter 5 (Momentum) questions. Numeric items make fresh numbers from a seeded random r().
   Every answer is checked against an independent calculation in tests/unit/textbook-ch5.test.js. */
(function () {
  "use strict";
  var B = window.Book, f = function (x, s) { return B.fmt(x, s || 3); }, pk = B.pick;
  var U = "kg·m/s";

  // ---- generators (shared by the section exercises and the chapter review) ----
  var G = {
    momentum: function (r) {
      var o = pk(r, [["a bowling ball", [5.0, 6.0, 7.0]], ["a cyclist and bike", [70, 80, 90]], ["a shopping cart", [12, 15, 20]], ["a soccer ball", [0.40, 0.45]]]);
      var m = pk(r, o[1]), v = pk(r, [2.0, 3.0, 4.0, 6.0, 8.0]);
      return { q: "Find the momentum of " + o[0] + " of mass " + f(m) + " kg moving right at " + f(v) + " m/s. Right is +.", answer: m * v, unit: U,
        traps: [[m + v, "You added the mass and velocity. Momentum multiplies them: p = m v."], [m / v, "You divided. Momentum is mass times velocity."]],
        how: "p = m v = (" + f(m) + " kg)(+" + f(v) + " m/s) = +" + f(m * v) + " " + U + "." };
    },
    signed: function (r) {
      var m = pk(r, [0.50, 1.5, 2.0, 50, 65]), v = pk(r, [3.0, 4.0, 5.0, 6.0]);
      return { q: "A " + f(m) + " kg object moves <b>left</b> at " + f(v) + " m/s. Right is +. What is its momentum? Include the sign.", answer: -m * v, unit: U,
        how: "Left is −, so v = −" + f(v) + " m/s. p = (" + f(m) + ")(−" + f(v) + ") = " + f(-m * v) + " " + U + "." };
    },
    velocity: function (r) {
      var m = pk(r, [0.20, 0.50, 2.0, 4.0, 50]), v = pk(r, [2.0, 3.0, 5.0, 8.0, 10]), p = m * v;
      return { q: "An object of mass " + f(m) + " kg has a momentum of " + f(p) + " " + U + " to the right. How fast is it moving?", answer: v, unit: "m/s",
        traps: [[p * m, "You multiplied. To find v, divide: v = p ÷ m."], [m / p, "Flip it: v = p ÷ m, momentum on top."]],
        how: "v = p ÷ m = " + f(p) + " ÷ " + f(m) + " = " + f(v) + " m/s." };
    },
    stick: function (r) {
      var m1 = pk(r, [2.0, 3.0, 4.0, 6.0]), m2 = pk(r, [1.0, 2.0, 4.0, 6.0]), v1 = pk(r, [2.0, 3.0, 4.0, 5.0]), vf = m1 * v1 / (m1 + m2);
      return { q: "A " + f(m1) + " kg cart rolls right at " + f(v1) + " m/s into a " + f(m2) + " kg cart at rest. They stick together. How fast do they move afterward?", answer: vf, unit: "m/s",
        traps: [[v1, "The first cart does not keep its speed: it now shares its momentum with more mass."], [m1 * v1 / m2, "They stick, so the mass after is both carts added together."], [m1 * v1, "That is the total momentum. Now divide it by the total mass."]],
        how: "Σp_i = (" + f(m1) + ")(" + f(v1) + ") + 0 = " + f(m1 * v1) + " " + U + ". After: (" + f(m1) + " + " + f(m2) + ") v_f = " + f(m1 * v1) + ", so v_f = " + f(vf) + " m/s." };
    },
    headon: function (r) {
      var c = pk(r, [[3.0, 4.0, 1.0, 2.0], [2.0, 5.0, 3.0, 1.0], [4.0, 3.0, 2.0, 2.0], [5.0, 2.0, 1.0, 4.0], [1.0, 6.0, 3.0, 1.0]]);
      var m1 = c[0], v1 = c[1], m2 = c[2], v2 = c[3], vf = (m1 * v1 - m2 * v2) / (m1 + m2);
      return { q: "A " + f(m1) + " kg cart moves right at " + f(v1) + " m/s. A " + f(m2) + " kg cart moves left at " + f(v2) + " m/s. They collide head-on and stick. Find their velocity afterward (right is +, include the sign).", answer: vf, unit: "m/s",
        traps: [[(m1 * v1 + m2 * v2) / (m1 + m2), "The cart moving left has a negative velocity, so its momentum takes away from the total."]],
        how: "Σp_i = (" + f(m1) + ")(+" + f(v1) + ") + (" + f(m2) + ")(−" + f(v2) + ") = " + f(m1 * v1 - m2 * v2) + " " + U + ". Divide by " + f(m1 + m2) + " kg: v_f = " + f(vf) + " m/s." };
    },
    bounce: function (r) {
      var m = pk(r, [0.16, 0.17, 0.50, 1.0]), v = pk(r, [1.5, 2.0, 3.0, 4.0]), m2 = pk(r, [2, 3, 4]) * m;
      // first object stops, second (heavier) object moves off
      return { q: "A " + f(m) + " kg ball moving right at " + f(v) + " m/s hits a " + f(m2) + " kg ball at rest. The first ball stops. How fast does the second ball move?", answer: m * v / m2, unit: "m/s",
        traps: [[v, "The second ball is heavier, so the same momentum gives it a smaller speed."], [m * v / (m + m2), "They bounce apart, they do not stick. Use only the second ball's mass."]],
        how: "Σp_i = (" + f(m) + ")(" + f(v) + ") = " + f(m * v) + " " + U + ". After, only the second ball moves: " + f(m2) + " v = " + f(m * v) + ", so v = " + f(m * v / m2) + " m/s." };
    },
    recoil: function (r) {
      var c = pk(r, [["a cannon", 400, 10, 50], ["a cannon", 500, 5.0, 60], ["a toy launcher", 2.0, 0.050, 20], ["a rifle", 5.0, 0.020, 300], ["a skateboarder", 60, 3.0, 4.0]]);
      var M = c[1], m = c[2], v = c[3], V = -m * v / M;
      var what = c[0] === "a skateboarder" ? "A " + f(M) + " kg skateboarder at rest throws a " + f(m) + " kg ball forward at " + f(v) + " m/s." : "A " + f(M) + " kg " + c[0].slice(2) + " at rest fires a " + f(m) + " kg object forward at " + f(v) + " m/s.";
      return { q: what + " Forward is +. Find the recoil velocity (include the sign).", answer: V, unit: "m/s",
        traps: [[-v, "Equal and opposite momenta, not equal speeds. The heavy launcher moves much slower."], [-M * v / m, "Flip the ratio: the heavy object gets the small speed. v = −(m v) ÷ M."]],
        how: "p of the object = (" + f(m) + ")(+" + f(v) + ") = " + f(m * v) + " " + U + ". The launcher's p is " + f(-m * v) + ", so V = " + f(-m * v) + " ÷ " + f(M) + " = " + f(V) + " m/s." };
    },
    pushapart: function (r) {
      var c = pk(r, [[40, 80, 3.0], [50, 75, 3.0], [30, 60, 4.0], [45, 90, 2.0], [55, 66, 1.2]]);
      var m1 = c[0], m2 = c[1], v1 = c[2], v2 = m1 * v1 / m2;
      return { q: "Two skaters stand at rest on ice, " + m1 + " kg and " + m2 + " kg. They push apart, and the " + m1 + " kg skater moves left at " + f(v1) + " m/s. Right is +. Find the " + m2 + " kg skater's velocity.", answer: v2, unit: "m/s",
        traps: [[v1, "Same momentum, not the same speed. The heavier skater moves slower."], [m2 * v1 / m1, "The heavier skater gets the smaller speed. Check which mass goes on the bottom."]],
        how: "p of the " + m1 + " kg skater = (" + m1 + ")(−" + f(v1) + ") = " + f(-m1 * v1) + ". The other must be +" + f(m1 * v1) + ", so v = " + f(m1 * v1) + " ÷ " + m2 + " = +" + f(v2) + " m/s." };
    }
  };
  function N(g) { return { type: "num", make: G[g] }; }

  var C1 = [{ type: "mc", q: "A parked truck and a rolling marble. Which has more momentum?",
    choices: ["The truck, because it is heavier", "The marble, because it is moving", "They are the same"], answer: 1,
    why: "The parked truck has v = 0, so p = m × 0 = 0. Any moving marble has more.", miss: { 0: "Look at the truck's velocity. What is m × 0?", 2: "Only one of them is moving." } }];
  var X1 = [N("momentum"), N("signed"), N("velocity")];

  var C2 = [{ type: "mc", q: "When two carts collide on a smooth track, what is the same before and after?",
    choices: ["The total momentum of both carts", "The velocity of each cart", "The total speed of both carts", "The momentum of each cart"], answer: 0,
    why: "Each cart's momentum changes, but what one loses the other gains, so the total stays the same.",
    miss: { 1: "Each cart speeds up or slows down in a crash.", 2: "Speeds are not conserved. Look again at Worked Example 4: 3.0 m/s became 1.8 m/s.", 3: "One cart loses momentum and the other gains it." } }];
  var X2 = [N("stick"), N("headon"), N("bounce")];

  var C3 = [{ type: "mc", q: "A heavy skater and a light skater stand still, then push apart. Right after the push, which is true?",
    choices: ["They have equal and opposite momenta", "They move at the same speed", "The heavy skater has more momentum", "Neither moves, because the total momentum is zero"], answer: 0,
    why: "The total starts at zero and must stay zero, so the two momenta cancel: same size, opposite signs.",
    miss: { 1: "Same momentum on a smaller mass means a bigger speed.", 2: "If one had more, the total could not be zero.", 3: "Zero total means the momenta cancel, not that nothing moves." } }];
  var X3 = [N("pushapart"), N("recoil")];

  var KW = [
    ["Momentum", "Mass times velocity, p = m v"],
    ["System", "The set of objects we choose to keep track of"],
    ["Total momentum", "The sum of every object's momentum, signs included"],
    ["Isolated system", "A system with no outside force pushing on it"],
    ["Conservation of momentum", "The total momentum of an isolated system stays the same"],
    ["Initial (i)", "The moment just before the objects touch"],
    ["Final (f)", "The moment just after the collision or push"],
    ["Explosion", "Objects that start together at rest and push apart"],
    ["Recoil", "The backward motion of the object that does the pushing"]
  ];

  var REV = [
    { type: "mc", q: "What is the unit of momentum?", choices: ["kg·m/s", "N", "m/s²", "kg/m/s"], answer: 0,
      why: "p = m v, so its unit is kg times m/s.", miss: { 1: "Newtons measure force, not momentum.", 2: "That is the unit of acceleration.", 3: "Multiply the units of m and v, do not divide." } },
    N("momentum"),
    N("signed"),
    { type: "mc", q: "A 1000 kg car moves at 10 m/s. A 2000 kg truck moves at 5.0 m/s. Which has more momentum?",
      choices: ["They have the same momentum", "The car", "The truck"], answer: 0,
      why: "Both have 10 000 kg·m/s.", miss: { 1: "Work out both: m v for each.", 2: "Work out both: m v for each." } },
    N("velocity"),
    { type: "mc", q: "In a collision, cart A pushes on cart B and B pushes back on A with an equal force. Why don't these two forces cancel each other?",
      choices: ["They act on different objects", "They point the same way", "One is bigger than the other", "They do cancel, so nothing moves"], answer: 0,
      why: "Forces cancel only when they act on the same object. Each push changes a different cart's momentum, by equal and opposite amounts.",
      miss: { 1: "Third-law pairs always point opposite ways.", 2: "The third law says they are equal.", 3: "The carts clearly do change speed in a crash." } },
    N("stick"),
    N("headon"),
    N("bounce"),
    N("pushapart"),
    N("recoil"),
    { type: "mc", q: "Two lumps of clay of equal mass fly at each other at the same speed and stick. What happens next?",
      choices: ["The lump stops dead", "It keeps moving at half the speed", "It moves at the full speed", "There is no way to tell"], answer: 0,
      why: "Equal masses, equal speeds, opposite directions: the momenta are +p and −p, so the total is zero, before and after.",
      miss: { 1: "Add the two momenta with their signs first.", 2: "Add the two momenta with their signs first.", 3: "You have everything you need: the masses and speeds are equal." } }
  ];

  window.CH5 = { G: G, REV: REV };
  if (typeof document === "undefined") return;
  B.set(document.getElementById("c1"), C1);
  B.set(document.getElementById("x1"), X1, { id: "physics-ch5-x1" });
  B.set(document.getElementById("c2"), C2);
  B.set(document.getElementById("x2"), X2, { id: "physics-ch5-x2" });
  B.set(document.getElementById("c3"), C3);
  B.set(document.getElementById("x3"), X3, { id: "physics-ch5-x3" });
  B.keywords(document.getElementById("kw"), KW, { id: "physics-ch5-kw" });
  B.set(document.getElementById("rev"), REV, { id: "physics-ch5-review" });
})();
