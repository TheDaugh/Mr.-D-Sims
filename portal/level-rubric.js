/* Rubric for the stats Level Checks (10 points per check) and the progress rows the portal draws. Pure functions: no DOM, no storage.
   Completion 0-3: finished the check, then retested the misses.   Growth 0-3: how far the retest moved the score on the SAME questions' skills.
   Achievement 0-4: the final level against the student's own goal level (default On target, the regular-level standard, 210).
   The record comes from MrD.profile (rec.lv, written by stats/shared/checker/level.js). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.LevelRubric = make(); })(this, function () {
  var LEVELS = ["Starting", "Building", "Nearly there", "On target", "Beyond"], CUTS = [170, 190, 210, 230], STANDARD = 210, DEFAULT_GOAL = 3;
  var idx = function (score) { var i = 0; CUTS.forEach(function (c, k) { if (score >= c) i = k + 1; }); return i; };

  function completion(lv) {
    if (!lv || lv.answered < lv.of) return 0;
    if (!lv.missed || lv.retested >= lv.missed) return 3;
    return lv.retested * 2 >= lv.missed ? 2 : 1;
  }
  function growth(lv) {
    if (!lv || lv.answered < lv.of) return 0;
    if (!lv.missed || lv.first >= STANDARD) return 3;      // nothing left to gain: a strong first try earns it
    var g = lv.score - lv.first; return g >= 15 ? 3 : g >= 8 ? 2 : g >= 1 ? 1 : 0;
  }
  function achievement(lv, goal) {
    if (!lv || lv.answered < lv.of) return 0;
    var gap = idx(lv.score) - (goal == null ? DEFAULT_GOAL : goal); return Math.max(1, 4 + Math.min(0, gap));      // 0 is only for an unfinished check
  }
  function label(total) { return total >= 9 ? "Exceeds" : total >= 7 ? "Meets" : total >= 5 ? "Approaching" : "Beginning"; }
  function score(rec, goal) {
    var lv = rec && rec.lv, c = completion(lv), g = growth(lv), a = achievement(lv, goal), t = c + g + a;
    return { completion: c, growth: g, achievement: a, total: t, label: label(t), level: lv ? LEVELS[idx(lv.score)] : null, gain: lv ? lv.score - lv.first : 0 };
  }
  /* one row per check, oldest first; a check done twice keeps its latest day */
  function trend(recs) {
    var by = {}; (recs || []).forEach(function (r) { if (r && r.lv && (!by[r.lesson] || r.day > by[r.lesson].day)) by[r.lesson] = r; });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });
  }
  return { LEVELS: LEVELS, STANDARD: STANDARD, DEFAULT_GOAL: DEFAULT_GOAL, levelIndex: idx, score: score, trend: trend, label: label };
});
