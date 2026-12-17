/* Level check for all of Unit 4 (4.1 to 4.6), same format as the 4.4-4.6 check: seven targets, three questions each. Content only; ../shared/checker/level.js runs it. */
import { T } from "./level-unit-4-targets.js";
export default {
  id: "stats-unit-4-level", title: "Level Check: Unit 4", perTarget: 3, goal: 3,
  intro: "This check covers the whole unit: two-way tables, association, scatterplots, correlation, regression lines, residuals and trusting a prediction.",
  targets: [T.tables, T.assoc, T.scatter, T.corr, T.line, T.resid, T.trust]
};
