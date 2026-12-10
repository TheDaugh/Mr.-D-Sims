/* Learning targets for the Unit 4 level checks (4.1 to 4.6), defined once. The 4.4-4.6 check and the full-unit check both pick from here.
   Every question type comes from the practice-day files, so a band means the same thing here as on practice days. */
import D12 from "./day-4-1-4-2.js";
import D34 from "./day-4-3-4-4.js";
import D56 from "./day-4-5-4-6.js";
import D6 from "./day-4-6.js";
const A = D12.types, S = D34.types, R = D56.types, X = D6.types;
const N = (a, b, c, d, e) => [a, b, c, d, e];

export const T = {
  tables: { id: "4.1-tables", name: "Two-way tables", lt: "I can read a two-way table and turn a count into a percent of the right group.",
    can: ["find a count or a total in a two-way table", "pick the out-of when the question says \"Of the ...\"", "find a percent out of a row, a column or everyone", "undo a percent back to a count"],
    types: { 1: [A.read, A.outof], 2: [A.read, A.pct], 3: [A.outof, A.pct], 4: [A.undo, A.combine] },
    next: N("Practice 4.1/4.2, Part 1: find the row, find the column, read where they meet.", "Practice 4.1/4.2, Part 2: pick the out-of.", "Practice 4.1/4.2, Part 3: \"of all\" and column out-ofs.", "Try ★1 and ★4 of Practice 4.1/4.2.", "Help a classmate with the out-of.") },
  assoc: { id: "4.2-assoc", name: "Association", lt: "I can compare percents (not counts) to decide whether two variables are associated.",
    can: ["read a percent off a segmented bar graph", "tell when two groups have the same or different percents", "decide if there is an association by comparing percents", "judge which association is stronger, and spot a counts-not-percents mistake"],
    types: { 1: [A.assoc, A.seg], 2: [A.assoc, A.seg], 3: [A.assoc, A.seg], 4: [A.stronger, A.error, A.equal] },
    next: N("Practice 4.1/4.2, Part 6: read the bars.", "Practice 4.1/4.2, Part 6, until three in a row.", "Practice 4.1/4.2, Part 5: say it with both percents.", "Try ★2, ★3 and ★5 of Practice 4.1/4.2.", "Help a classmate with percents versus counts.") },
  scatter: { id: "4.3-scatter", name: "Scatterplots", lt: "I can read a scatterplot, name the variables and describe the pattern.",
    can: ["tell which variable goes across and which goes up, and if the dots go up or down", "read a point on a scatterplot", "read points and describe how strong the pattern is", "describe the direction, strength, form and outliers all together"],
    types: { 1: [S.role, S.describe], 2: [S.point, S.describe, S.role], 3: [S.point, S.describe, S.role], 4: [S.full] },
    next: N("Practice 4.3/4.4, Part 1: down to x, across to y.", "Practice 4.3/4.4, Part 3: up is positive, down is negative.", "Practice 4.3/4.4, Part 3: strength is how tight, not how steep.", "Try ★4 of Practice 4.3/4.4.", "Help a classmate describe a scatterplot.") },
  estimate: { id: "4.4-estimate", name: "Estimate r", lt: "I can match a scatterplot to its correlation r.",
    can: ["tell a strong positive plot from a strong negative one", "pick r from a few choices", "pick the best estimate of r from several close ones", "pick the plot that shows the strongest relationship"],
    types: { 1: [S.rmatch, S.describe, S.compare], 2: [S.rmatch, S.describe, S.compare], 3: [S.rmatch], 4: [S.pickplot, S.outlier] },
    next: N("Practice 4.3/4.4, Part 5: pick the sign first (up or down), then how tight.", "Practice 4.3/4.4, Part 5, until three in a row.", "Practice 4.3/4.4, Part 4: slide r and watch the dots tighten.", "Try ★3 of Practice 4.3/4.4.", "Help a classmate pick the sign first.") },
  rmeans: { id: "4.4-rmeans", name: "What r tells you", lt: "I can say what r means and what it cannot show.",
    can: ["tell if r is positive or negative from the direction", "tell which r is stronger: the size counts, not the sign", "say that a strong r does not mean one thing causes the other", "say what one outlier does to r, and find the mistake in a claim about r"],
    types: { 1: [S.describe, S.compare], 2: [S.compare, S.cause], 3: [S.cause], 4: [S.outlier, S.rclaim] },
    next: N("Practice 4.3/4.4, Part 3: up is positive, down is negative.", "Practice 4.3/4.4, Part 6: a strong r does not mean one thing causes the other.", "Practice 4.3/4.4, Part 6, until three in a row.", "Try ★1 and ★5 of Practice 4.3/4.4.", "Help a classmate spot a mistake about r.") },
  corr: { id: "4.4-corr", name: "Correlation r", lt: "I can estimate r from a scatterplot and say what r does and does not tell.",
    can: ["tell a strong positive plot from a strong negative one", "pick r from a few choices and tell which r is stronger", "pick the best estimate of r, and say a strong r is not cause", "say what one outlier does to r, and find the mistake in a claim about r"],
    types: { 1: [S.rmatch, S.describe, S.compare], 2: [S.compare, S.rmatch], 3: [S.rmatch, S.cause], 4: [S.outlier, S.rclaim, S.pickplot] },
    next: N("Practice 4.3/4.4, Part 5: pick the sign first (up or down), then how tight.", "Practice 4.3/4.4, Part 5, until three in a row.", "Practice 4.3/4.4, Part 6: a strong r does not mean one thing causes the other.", "Try ★1, ★3 and ★5 of Practice 4.3/4.4.", "Help a classmate pick the sign first.") },
  line: { id: "4.5-line", name: "Use the line", lt: "I can predict from a line and say what its slope and intercept mean.",
    can: ["predict a value by putting x into the line", "say how much the prediction changes when x goes up", "say what the slope and the intercept mean in the story", "work backwards from a prediction to x"],
    types: { 1: [R.predict], 2: [R.jump, R.predict], 3: [R.predict, R.slope, R.icept], 4: [R.backx] },
    next: N("Practice 4.5/4.6, Part 1: multiply first, then add.", "Practice 4.5/4.6, Part 1, until three in a row.", "Practice 4.5/4.6, Part 5: what the slope means in the story.", "Try ★2 and ★4 of Practice 4.5/4.6.", "Try ★3 of Practice 4.5/4.6: work backwards to find x.") },
  resid: { id: "4.5-resid", name: "Residuals", lt: "I can find a residual and say what it means.",
    can: ["tell if a dot is above or below the line", "find a residual: actual minus predicted", "find a residual and say if the dot is more or less than predicted", "undo a residual to find the actual value, and tell who beat the prediction"],
    types: { 1: [R.sign, R.resid], 2: [R.resid], 3: [R.resid, R.sign], 4: [R.undo, R.beat] },
    next: N("Practice 4.5/4.6, Part 3: above the line is positive.", "Practice 4.5/4.6, Part 2: actual minus predicted.", "Practice 4.5/4.6, Part 4: fit the line and watch the red bars.", "Try ★1 and ★5 of Practice 4.5/4.6.", "Help a classmate with actual minus predicted.") },
  trust: { id: "4.6-trust", name: "Can you trust the line?", lt: "I can tell when a prediction can be trusted: inside the data, with a residual plot that is random scatter.",
    can: ["tell if x is inside or outside the data", "decide if a prediction can be trusted from the range and a residual plot", "name the reason a prediction should not be trusted", "check two predictions and find a mistake about extrapolation"],
    types: { 1: [X.inrange], 2: [X.trust, X.resplot], 3: [X.trust, X.why], 4: [X.pair, X.error] },
    next: N("Practice 4.6, Part 1: is x inside the data's range?", "Practice 4.6, Part 3: two checks, the range and the residual plot.", "Practice 4.6, Part 6: random scatter is good, a curve is not.", "Try ★1 and ★5 of Practice 4.6.", "Help a classmate with extrapolation.") }
};
