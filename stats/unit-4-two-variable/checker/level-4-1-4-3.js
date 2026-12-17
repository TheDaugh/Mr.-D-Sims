/* Level check for Unit 4 lessons 4.1-4.3 (two-way tables, association, scatterplots). Content only; ../shared/checker/level.js runs it.
   Every question comes from the practice-day generators, so the bands mean the same thing here as on practice days. */
import D12 from "./day-4-1-4-2.js";
import D34 from "./day-4-3-4-4.js";
const A = D12.types, S = D34.types;

const NEXT = (starting, building, nearly, on, beyond) => [starting, building, nearly, on, beyond];
export default {
  id: "stats-4-1-4-3-level", title: "Level Check: 4.1 to 4.3", perTarget: 4, goal: 3,
  intro: "This check shows where you are on two-way tables, association and scatterplots.",
  targets: [
    { id: "4.1-read", name: "Read a two-way table", lt: "I can find a count or a total in a two-way table.",
      can: ["find a count in a two-way table", "find a row total or a column total", "read any count or total in a two-way table"],
      types: { 1: [A.read], 2: [A.read], 3: [A.read] },
      next: NEXT("Notes card 1 of Practice 4.1/4.2: find the row, find the column, read where they meet.", "Practice 4.1/4.2, Part 1, until three in a row.", "Practice 4.1/4.2, Part 1: watch for row and column totals.", "Move on to percents.", "Move on to percents.") },
    { id: "4.1-pct", name: "Percent from a table", lt: "I can pick the right out-of and turn a count into a percent.",
      can: ["pick the out-of when the question says \"Of the ...\"", "turn a count into a percent of its group", "find a percent out of a row, a column or everyone", "undo a percent back to a count"],
      types: { 1: [A.outof, A.pct], 2: [A.outof, A.pct], 3: [A.outof, A.pct], 4: [A.undo, A.combine] },
      next: NEXT("Notes cards 2 and 3 of Practice 4.1/4.2: the out-of is the group right after \"Of the\".", "Practice 4.1/4.2, Part 2 (pick the out-of).", "Practice 4.1/4.2, Part 3: \"of all\" and column out-ofs.", "Try ★1 and ★4.", "Help a classmate with the out-of.") },
    { id: "4.2-assoc", name: "Association", lt: "I can compare percents (not counts) to decide whether two variables are associated.",
      can: ["read a percent off a segmented bar graph", "tell when two groups have the same or different percents", "decide if there is an association by comparing percents", "judge which association is stronger, and spot a counts-not-percents mistake"],
      types: { 1: [A.assoc, A.seg], 2: [A.assoc, A.seg], 3: [A.assoc, A.seg], 4: [A.stronger, A.error, A.equal] },
      next: NEXT("Notes card 4 of Practice 4.1/4.2: compare percents, not counts.", "Practice 4.1/4.2, Part 6 (read the bars).", "Practice 4.1/4.2, Part 5: say it with both percents.", "Try ★2, ★3 and ★5.", "Help a classmate with percents vs counts.") },
    { id: "4.3-read", name: "Read a scatterplot", lt: "I can read a point and say which variable is explanatory and which is response.",
      can: ["read a point on a scatterplot", "say which variable goes across and which goes up", "read points and compare them on a scatterplot"],
      types: { 1: [S.point, S.role], 2: [S.point, S.role], 3: [S.point, S.role] },
      next: NEXT("Notes card 1 of Practice 4.3/4.4: down to x, across to y.", "Practice 4.3/4.4, Part 1.", "Practice 4.3/4.4, Part 2: which one could explain the other?", "Move on to describing.", "Move on to describing.") },
    { id: "4.3-describe", name: "Describe a scatterplot", lt: "I can describe direction, strength, form and outliers.",
      can: ["tell if a scatterplot goes up or down", "tell how strong a scatterplot is", "describe the strength, form and outliers of a scatterplot"],
      types: { 1: [S.describe], 2: [S.describe], 3: [S.describe] },
      next: NEXT("Notes card 3 of Practice 4.3/4.4: read left to right; up is positive.", "Practice 4.3/4.4, Part 3 (direction).", "Practice 4.3/4.4, Part 3: strength is how tight, not how steep.", "Ready for 4.4 (r).", "Ready for 4.4 (r).") }
  ]
};
