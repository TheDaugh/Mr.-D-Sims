// The physics hub reads this list. To add a sim: build the page in its folder,
// then add one entry below. Nothing else needs to change.
window.UNITS = [
  {
    id: "momentum",
    title: "Momentum and Energy (Unit 5)",
    blurb: "Read the chapter at home, try its sims and answer the review questions with feedback.",
    entries: [
      { type: "lesson", icon: "📖", title: "Textbook: Chapter 5, Momentum", href: "textbook/ch5-momentum.html", blurb: "Momentum, conservation of momentum in collisions, recoil and explosions. Worked examples, sim spots, Check yourself questions and a chapter review with key words. Answers are checked right away and can be retried with new numbers. Made for phones.",
        tags: ["textbook", "Unit 5", "phone"] }
    ]
  },
  {
    id: "forces",
    title: "Forces (Unit 3)",
    blurb: "Friction, inclines, connected objects and springs, in the order of the days. Take the level check to see what to study.",
    entries: [
      { type: "lesson", icon: "📊", title: "Forces Level Check", href: "forces-level-check.html", blurb: "35 minutes, one sitting: questions on friction, inclines, connected objects and springs that change with your answers. Pictures, small sims, choose-the-steps and find-the-mistake questions. Review what you missed, then try again to raise your level.",
        tags: ["level check", "locked mode", "3.10 to 3.14"], teacher: [{ label: "Teacher view (#key)", href: "forces-level-check.html#key" }, { label: "Teacher page", href: "lessons/teacher.html" }] },
      { type: "sim", icon: "📦", title: "Friction Sandbox", href: "sandbox/friction-push.html", blurb: "Forces Day 3. Push a crate across a warehouse floor. Change the surface, the mass and the planet, grow the push and watch friction climb, break loose and drop on a live graph. Predict first, then three locked checkpoints (3 right in a row): how big is friction, read μ from a mystery crate, find the acceleration.", tags: ["Day 3", "sandbox", "predict first", "checkpoints", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "sandbox/friction-push.html#key" }] },
      { type: "sim", icon: "⛓️", title: "Ramp and Pulley Sandbox", href: "sandbox/ramp-pulley.html", blurb: "Slot 19. A crate on an adjustable ramp with a counterweight over a pulley. Change the angle, the masses and the friction, predict whether the crate stays put, slides up or slides down, then release it. Rain, other planets and an elevator are one click away. Three locked checkpoints (3 right in a row) go with it. Also used in slots 25, 26 and 29.", tags: ["Slot 19", "sandbox", "predict first", "checkpoints", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "sandbox/ramp-pulley.html#key" }] },
      { type: "sim", icon: "🎬", title: "Spring Test Trailer (Day 5 opener)", href: "springs-trailer.html", blurb: "An 80-second myth-test trailer that opens Day 5: twice the stretch, twice the pull? Bricks, then a bowling ball, anvil, piano, cow and elephant on one spring, a straight-line graph, and one elephant too many. Sound on.", tags: ["Day 5", "trailer", "engage", "Hooke's law"],
        teacher: [{ label: "Scene buttons (#key)", href: "springs-trailer.html#key" }] },
      { type: "sim", icon: "🪝", title: "Spring Sandbox", href: "sandbox/spring-hang.html", blurb: "Forces Days 5 and 6. Hang masses on a spring beside a ruler. Swap springs, go to the Moon, ride an elevator, snap one past its elastic limit. Record settled stretches and graph force against stretch to find k. Predict the stretch first, then three locked checkpoints (3 right in a row): how hard does it pull, find a mystery spring's k, predict the stretch.", tags: ["Day 6", "sandbox", "predict first", "checkpoints", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "sandbox/spring-hang.html#key" }] },
      { type: "lab", icon: "⚖️", title: "Virtual Lab 6: Spring Scale Bench", href: "virtual-lab/index.html?lab=06-spring-scales", blurb: "Forces Day 6. One spring scale, four rigs: calibrate it, put it in the string of a moving cart, read the rods of the Hyatt walkway model in both designs, and read a hanging chain link by link. Three checks, one huddle.", tags: ["Forces Day 6", "virtual lab", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "virtual-lab/index.html?lab=06-spring-scales#key" }] },
      { type: "lab", icon: "🔧", title: "Virtual Lab 7: Materials Test Lab", href: "virtual-lab/index.html?lab=07-test-lab", blurb: "The day after the Forces Level Check. You are the new tech: earn a sign-off from the lead of each test rig. Zero a friction tester and find μ, read a bend rig through its ×10 lever and catch a bar that stays bent, then predict a hoist's hook reading and find the lift that goes over its rating. Three sign-offs, no huddle.", tags: ["Forces", "virtual lab", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "virtual-lab/index.html?lab=07-test-lab#key" }] }
    ]
  },
  {
    id: "newtons-laws",
    title: "Newton’s Laws",
    blurb: "Guided online lessons: predict, investigate with a job, name the rule, then try questions that adjust to each student. Students build their own printable notes as they work.",
    entries: [
      { type: "lesson", icon: "🧊", title: "Newton’s First Law", href: "lessons/newtons-first-law.html", blurb: "Six surfaces, a mass test, a cruising task and a force-balancing task, with four hidden difficulty levels from middle school to first-year college. Practice keeps going until the end of class.", tags: ["Newton’s First Law", "guided lesson", "adaptive"],
        teacher: [{ label: "Teacher key (#key)", href: "lessons/newtons-first-law.html#key" }, { label: "Teacher page", href: "lessons/teacher.html" }] },
      { type: "lesson", icon: "🛒", title: "Newton’s Second Law", href: "lessons/newtons-second-law.html", blurb: "A fan cart on a track: push harder, load it up, fight friction, hang a mass over a pulley. Four hidden difficulty levels, notes that build as students work, and practice that continues until the end of class.", tags: ["Newton’s Second Law", "guided lesson", "adaptive"],
        teacher: [{ label: "Teacher key (#key)", href: "lessons/newtons-second-law.html#key" }, { label: "Teacher page", href: "lessons/teacher.html" }] },
      { type: "lesson", icon: "➡️", title: "Free-Body Diagrams and Net Force", href: "lessons/fbd-net-force.html", blurb: "Name the objects behind every force, sort contact from field, draw the diagram for rest, steady motion and speeding up, then find the net force. A mid-lesson check-in shows Mr. D the class split.", tags: ["Slot 4", "guided lesson", "adaptive"],
        teacher: [{ label: "Teacher key (#key)", href: "lessons/fbd-net-force.html#key" }, { label: "Projector page", href: "lessons/fbd-net-force-projector.html" }, { label: "Teacher key PDF", href: "../keys/physics/fbd-net-force-teacher.pdf" }, { label: "Make-up key PDF", href: "../keys/physics/fbd-net-force-makeup.pdf" }] },
      { type: "lab", icon: "🧪", title: "Virtual Lab 5: Fan Cart", href: "virtual-lab/index.html?lab=05-fan-cart", blurb: "Slot 7. Walk the lab room, take your own data, graph it and write what you find. Mr. D gives a code at each of the two huddles.", tags: ["Slot 7", "virtual lab", "locked mode"],
        teacher: [{ label: "Teacher key (#key)", href: "virtual-lab/index.html?lab=05-fan-cart#key" }, { label: "Paper version", href: "virtual-lab/fan-cart-paper.html" }] }
    ]
  },
  {
    id: "motion-and-graphs",
    title: "Motion and graphs",
    blurb: "Position, velocity and acceleration, read from tapes, graphs and a car on a hill.",
    entries: [
      { title: "Reading Motion Graphs", href: "motion-and-graphs/graphs.html", blurb: "Read velocity–time and displacement–time graphs to find velocity, acceleration and distance.", tags: ["slope", "area under graph"], from: "Graphs.exe" },
      { title: "Bouncing Graphs", href: "motion-and-graphs/bouncing-graphs.html", blurb: "Displacement, velocity and acceleration graphs of a bouncing ball, drawn live.", tags: ["free fall", "graphs"], from: "Bouncing Graphs.exe" },
      { title: "Ticker Timer", href: "motion-and-graphs/ticker-timer.html", blurb: "Read paper-tape dots to work out how a trolley moved, then stack the strips into a velocity graph.", tags: ["dot spacing", "acceleration"], from: "Ticker Timer.exe" },
      { title: "Motion Graphs on a Hill", href: "motion-and-graphs/motion-graphs.html", blurb: "Drive a car over hills and watch position, velocity and acceleration graphs build.", tags: ["slope", "kinematics"], from: "Motion Graphs.exe" }
    ]
  },
  {
    id: "free-fall",
    title: "Free fall",
    blurb: "Gravity, air resistance, and measuring g.",
    entries: [
      { title: "Measuring g", href: "free-fall/gravity.html", blurb: "Two light gates and a falling sphere. Plot s against t² and find g from the gradient.", tags: ["g", "linear fit"], from: "Gravity.exe" },
      { title: "Terminal Velocity", href: "free-fall/terminal-velocity.html", blurb: "Drop a parcel from a helicopter, open the parachute, and watch drag balance weight.", tags: ["drag", "terminal velocity"], from: "Terminal Velocity.exe" },
      { title: "Bounce Meter", href: "free-fall/bounce-meter.html", blurb: "Estimate a ball’s drop height from the sound of its bounces. Uses the microphone, or a simulated ball.", tags: ["elasticity", "sound"], from: "Bounce Meter.exe" }
    ]
  },
  {
    id: "projectiles",
    title: "Projectiles",
    blurb: "Horizontal and vertical motion treated separately.",
    entries: [
      { title: "Projectiles", href: "projectiles/projectiles.html", blurb: "Launch at any speed, angle and height. Predict the landing spot and hit a target.", tags: ["range", "components"], from: "Projectiles.exe" },
      { title: "Falling Target", href: "projectiles/falling-target.html", blurb: "Aim at a target that drops the instant you fire. Where should you aim?", tags: ["free fall", "relative motion"], from: "Falling Target.exe" },
      { title: "Ballistic Trolley", href: "projectiles/ballistic-trolley.html", blurb: "A trolley fires a ball straight up while moving. Where does it land?", tags: ["constant velocity", "drag"], from: "Ballistic Trolley.exe" },
      { title: "Projectile Motion Concept Checker", href: "projectiles/projectile-concept-checker.html", blurb: "A student worksheet in one page: predict, launch, answer. Nine parts, from the core ideas through monkey and hunter, other planets and air resistance. Add #key to the address for the teacher key.", tags: ["concept checker", "predict first"] }
    ]
  },
  {
    id: "predict-first",
    title: "Predict first",
    blurb: "Commit to a prediction, run the simulation, then check it against the equation.",
    entries: [
      { title: "Two Carts", href: "predict-first/predict-first.html#collisions", blurb: "Momentum in collisions. Predict both velocities after the hit.", tags: ["momentum", "collisions"] },
      { title: "Hill Roll", href: "predict-first/predict-first.html#energy", blurb: "Energy on a ramp and a hill. Predict the speed and whether the ball clears the hill.", tags: ["energy", "friction"] },
      { title: "Cut the String", href: "predict-first/predict-first.html#release", blurb: "Circular motion. Predict where the ball goes when the string is cut.", tags: ["circular motion", "Newton's first law"] }
    ]
  },
  {
    id: "challenge-problems",
    title: "Hard problems",
    blurb: "Hard problems with a sim to test the answer. Solve on paper first.",
    entries: [
      { title: "Exploding Projectile", href: "challenge-problems/exploding-projectile.html", blurb: "A shell bursts mid-air. One piece lands at the gun. Find the height of the burst.", tags: ["centre of mass", "projectiles"] },
      { title: "Ball and Bullet", href: "challenge-problems/ball-and-bullet.html", blurb: "Drop a ball, fire at it from the side. When must the gun fire?", tags: ["free fall", "timing"] },
      { title: "Rolling Disc", href: "challenge-problems/rolling-disc.html", blurb: "Two points on a rolling disc. When do their speeds first match?", tags: ["rolling", "instantaneous axis"] }
    ]
  }
];
