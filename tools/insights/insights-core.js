/* Teacher Studio — Learning Insights: analysis core (PROTOTYPE, Nov 28, 2026; corrections the same day).
   Instructor-only. Runs on the instructor's computer. Never part of site/ or the student site; stores nothing; sends nothing.
   Used by tools/insights/learning-insights.html and by tests/insights.test.mjs (same math in both).

   Principles (Mr. Bennett, Nov 28):
   - Improve instruction and the curriculum; never rank or label students or teachers.
   - Keep ASSESSMENT EVIDENCE (answers to questions) apart from STUDENT PERCEPTIONS (Your Voice Matters); flag disagreements
     for the instructor's review.
   - Missing is not incorrect: a student who did not answer is counted as missing, never as wrong.
   - SkillScore mastery is reported apart from percentage accuracy.
   - A hard question is not a defective question: item flags only say "review", with the evidence; never automatic changes.
   - Language-support settings are never used, and the EN/ES comparison is a caution about the question's wording, not about
     students' English.
   - Recommendations are advisory, consider first-attempt AND later understanding, and need the instructor's judgment.
   - Evidence of improvement after a change is not proof that the change caused it.
   - A hypothetical (transfer) answer is never evidence of what a student does outside class.

   Corrections (ChatGPT's code review, relayed by Mr. Bennett, Nov 28):
   1. A question is its id AND version ("q@v"): item analysis, latest attempts and every per-question count use both, so
      responses to different versions are never pooled.
   2. Discrimination needs real rest-score evidence: each student needs MIN_REST other answered questions; the item needs
      MIN_DISC such students; rest scores must vary; tied cut points that make the upper and lower groups overlap make the
      statistic unavailable. Otherwise the result is "unavailable" with the reason, never a number.
   3. Small-group suppression is applied to counts AND percentages (a percentage is shown only when its denominator and,
      for a share of students, its numerator are at least MIN_CELL or zero), with complementary suppression inside a set of
      cells whose total is shown, and to whole cohorts below MIN_CELL (overlapping filters).
   4. Questions carry an assessment type: recall, conceptual, application or transfer (real-world application).
   5. Growth compares the SAME students (matched first vs latest on the same question and version); unmatched comparisons
      across different groups of students are labelled as changes in who answered, not learning.
   6. Students who attempted an assessment (opened it: any first-attempt record) are counted apart from students who
      completed it (answered every question in it).
   Uncertainty: percentages come with a 95% interval (Wilson) and a sample-size label; small samples are signals, not
   conclusions.

   Response record (de-identified; see docs/insights/DATA_DICTIONARY.md):
     { s: pseudonymous code, period, path: "hs"|"col", day: "w01d2", lesson, q: question id, v: question version,
       lang: "en"|"es", attempt: 1.., choice: option id | null (null = no answer), correct: true|false|null }
*/
(function (root) {
  "use strict";
  var CFG = { MIN_CELL: 5, MIN_DISC: 30, MIN_LANG: 20, MIN_REST: 3, MIN_GAP: 20 };
  var TYPES = ["recall", "conceptual", "application", "transfer"];
  var arr = function (a) { return Array.isArray(a) ? a : []; };
  var pct = function (n, d) { return d ? Math.round(1000 * n / d) / 10 : null; };
  var uniq = function (a) { var s = {}; a.forEach(function (x) { s[x] = 1; }); return Object.keys(s); };
  var answered = function (r) { return r.correct === true || r.correct === false; };
  /** The identity of a question as students saw it: id and version. */
  var qv = function (r) { return r.q + "@" + r.v; };
  /** Settings (the instructor may raise the suppression threshold, e.g. 10 under district policy). Returns the settings. */
  function configure(o) { o = o || {}; for (var k in o) if (k in CFG && typeof o[k] === "number" && o[k] > 0) CFG[k] = o[k]; return Object.assign({}, CFG); }
  function filter(rows, f) {
    f = f || {};
    return arr(rows).filter(function (r) {
      for (var k in f) { if (f[k] == null || f[k] === "" || f[k] === "all") continue; if (String(r[k]) !== String(f[k])) return false; }
      return true;
    });
  }
  /** 95% Wilson interval for k of n, in percent (null when n is 0). */
  function wilson(k, n) {
    if (!n) return null; var z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
    return [Math.round(Math.max(0, c - h) * 1000) / 10, Math.round(Math.min(1, c + h) * 1000) / 10];
  }
  /** How much weight a result can bear, by its number of answers. */
  function precision(n) { return n >= 100 ? "larger sample" : n >= 30 ? "moderate sample" : n >= CFG.MIN_CELL ? "small sample: a signal, not a conclusion" : "too few to show"; }
  /** A rate with its denominator, interval and sample label, suppressed below MIN_CELL. */
  function rate(k, n) {
    if (!n) return { k: k, n: 0, pct: null, ci: null, label: "unavailable", suppressed: false, unavailable: true };
    if (n < CFG.MIN_CELL) return { k: null, n: n, pct: null, ci: null, label: precision(n), suppressed: true };
    return { k: k, n: n, pct: pct(k, n), ci: wilson(k, n), label: precision(n), suppressed: false };
  }
  /** Accuracy summary (answers, not students). first = first attempts; later = attempts after the first; latest = each
      student's latest answered attempt per question AND version. Missing is counted separately and never as incorrect. */
  function accuracy(rows) {
    rows = arr(rows);
    var first = rows.filter(function (r) { return r.attempt === 1; }), later = rows.filter(function (r) { return r.attempt > 1; });
    var right = function (a) { return a.filter(function (r) { return r.correct === true; }).length; };
    var latest = {}; rows.forEach(function (r) { if (!answered(r)) return; var k = r.s + "|" + qv(r); if (!latest[k] || latest[k].attempt < r.attempt) latest[k] = r; });
    var lat = Object.keys(latest).map(function (k) { return latest[k]; });
    var fa = first.filter(answered), la = later.filter(answered);
    return {
      firstN: fa.length, firstPct: pct(right(fa), fa.length), first: rate(right(fa), fa.length),
      laterN: la.length, laterPct: pct(right(la), la.length), later: rate(right(la), la.length),
      latestN: lat.length, latestPct: pct(right(lat), lat.length), latest: rate(right(lat), lat.length),
      missing: first.length - fa.length, students: uniq(rows.map(function (r) { return r.s; })).length
    };
  }
  /** Matched growth (correction 5): only students with an answered first attempt AND a later answered attempt on the same
      question and version; plus students whose first answer was already correct (their latest is their first). Reports the
      matched pairs so first and latest describe the same students. */
  function matchedGrowth(rows) {
    var by = {}; arr(rows).forEach(function (r) { if (!answered(r)) return; var k = r.s + "|" + qv(r); (by[k] = by[k] || []).push(r); });
    var pairs = 0, f = 0, l = 0, retried = 0;
    Object.keys(by).forEach(function (k) {
      var a = by[k].slice().sort(function (x, y) { return x.attempt - y.attempt; }); if (a[0].attempt !== 1) return;
      pairs++; if (a[0].correct) f++; if (a[a.length - 1].correct) l++; if (a.length > 1) retried++;
    });
    return { pairs: pairs, retried: retried, first: rate(f, pairs), latest: rate(l, pairs), change: pairs >= CFG.MIN_CELL ? Math.round((pct(l, pairs) - pct(f, pairs)) * 10) / 10 : null,
      note: "Same students, same questions and versions: first answer compared with latest answer." };
  }
  /** Participation (correction 6). roster = de-identified codes expected in scope; items = the q@v ids of the assessment.
      attempted = opened it (any first-attempt record, answered or not); completed = answered every item. */
  function participation(rows, roster, items) {
    var first = arr(rows).filter(function (r) { return r.attempt === 1; }), set = {}; arr(items).forEach(function (i) { set[i] = 1; });
    var per = {}; first.forEach(function (r) { if (!set[qv(r)]) return; var p = per[r.s] = per[r.s] || { any: true, done: {} }; if (answered(r)) p.done[qv(r)] = 1; });
    var attempted = Object.keys(per).length, completed = Object.keys(per).filter(function (s) { return Object.keys(per[s].done).length === arr(items).length; }).length;
    var n = arr(roster).length;
    return { roster: n, attempted: rate(attempted, n), completed: rate(completed, n), partial: attempted - completed, notStarted: n - attempted };
  }
  /** Kept for the overview: students who answered at least one first-attempt question. */
  function completion(rows, expected) {
    var done = {}; arr(rows).forEach(function (r) { if (r.attempt === 1 && answered(r)) done[r.s] = 1; });
    var n = Object.keys(done).length; return { done: n, expected: expected, pct: pct(n, expected) };
  }
  /** Rest scores for the item q@v (correction 2): for each student who answered it on the first attempt, the share correct on
      the OTHER questions (other q@v) they answered on the first attempt; students with fewer than MIN_REST others are left out. */
  function restScores(rows, id) {
    var first = arr(rows).filter(function (r) { return r.attempt === 1 && answered(r); }), tot = {}, cnt = {}, item = [];
    first.forEach(function (r) { if (qv(r) === id) { item.push(r); return; } tot[r.s] = (tot[r.s] || 0) + (r.correct ? 1 : 0); cnt[r.s] = (cnt[r.s] || 0) + 1; });
    var ok = [], short = 0;
    item.forEach(function (r) { if ((cnt[r.s] || 0) < CFG.MIN_REST) { short++; return; } ok.push({ s: r.s, x: r.correct ? 1 : 0, c: r.choice, y: tot[r.s] / cnt[r.s] }); });
    return { scored: ok, excluded: short };
  }
  /** Upper and lower 27% groups by rest score with ties kept together; null when the groups would overlap. */
  function groupsOf(sc) {
    var ys = sc.map(function (z) { return z.y; }).sort(function (a, b) { return a - b; }), g = Math.max(1, Math.round(sc.length * 0.27));
    var loCut = ys[g - 1], hiCut = ys[ys.length - g];
    if (!(loCut < hiCut)) return null;
    return { lower: sc.filter(function (z) { return z.y <= loCut; }), upper: sc.filter(function (z) { return z.y >= hiCut; }), loCut: loCut, hiCut: hiCut };
  }
  /** Discrimination for one question version: upper-lower index and point-biserial, or unavailable with the reason. */
  function discrimination(rows, id) {
    var R = restScores(rows, id), sc = R.scored, n = sc.length;
    var out = { n: n, excluded: R.excluded, index: null, pbis: null, upper: null, lower: null, groups: null, reason: null };
    if (n < CFG.MIN_DISC) { out.reason = "unavailable: " + n + " answers with enough other questions to compare (needs " + CFG.MIN_DISC + "; each student needs " + CFG.MIN_REST + " other answered questions)"; return out; }
    var my = sc.reduce(function (s, z) { return s + z.y; }, 0) / n, mx = sc.reduce(function (s, z) { return s + z.x; }, 0) / n;
    var cov = 0, vx = 0, vy = 0; sc.forEach(function (z) { cov += (z.x - mx) * (z.y - my); vx += (z.x - mx) * (z.x - mx); vy += (z.y - my) * (z.y - my); });
    if (vy < 1e-12) { out.reason = "unavailable: every student has the same score on the other questions"; return out; }
    var G = groupsOf(sc);
    if (!G) { out.reason = "unavailable: too many tied scores to form separate upper and lower groups"; return out; }
    var m = function (a) { return a.reduce(function (s, z) { return s + z.x; }, 0) / a.length; };
    out.upper = Math.round(m(G.upper) * 100) / 100; out.lower = Math.round(m(G.lower) * 100) / 100;
    out.index = Math.round((m(G.upper) - m(G.lower)) * 100) / 100;
    out.pbis = vx > 1e-12 ? Math.round(cov / Math.sqrt(vx * vy) * 100) / 100 : null;   // everyone right (or wrong): no correlation to report
    out.groups = { upper: G.upper.length, lower: G.lower.length };
    out._G = G; return out;
  }
  /** Suppression inside one set of cells whose total is shown (correction 3): counts from 1 to MIN_CELL-1 are hidden, and when
      exactly one cell is hidden the next smallest non-zero cell is hidden too, so the hidden one can't be worked out from the
      total. Returns { id: { n, pct, suppressed } }. */
  function suppressSet(counts, total) {
    var ids = Object.keys(counts), out = {}, hide = {};
    ids.forEach(function (id) { var n = counts[id]; if (n > 0 && n < CFG.MIN_CELL) hide[id] = 1; });
    if (Object.keys(hide).length === 1) {
      var next = ids.filter(function (id) { return !hide[id] && counts[id] > 0; }).sort(function (a, b) { return counts[a] - counts[b]; })[0];
      if (next) hide[next] = 1;
    }
    ids.forEach(function (id) { out[id] = hide[id] || total < CFG.MIN_CELL ? { n: null, pct: null, suppressed: true } : { n: counts[id], pct: pct(counts[id], total), suppressed: false }; });
    return out;
  }
  /** Question-level analysis for one question VERSION (correction 1): n, % correct (first attempts) with interval, choice
      distribution (suppressed as a set), distractor use by upper/lower groups (when discrimination is available),
      discrimination, EN/ES difference, and REVIEW flags with their evidence. A flag never says the question is wrong. */
  function itemAnalysis(rows, question) {
    var id = question.id + "@" + question.version;
    var mine = arr(rows).filter(function (r) { return r.q === question.id && r.v === question.version && r.attempt === 1; });
    var ans = mine.filter(function (r) { return r.choice; }), n = ans.length, miss = mine.length - n;
    var counts = {}; arr(question.options).forEach(function (o) { counts[o.id] = 0; }); ans.forEach(function (r) { counts[r.choice] = (counts[r.choice] || 0) + 1; });
    var key = (arr(question.options).filter(function (o) { return o.correct; })[0] || {}).id;
    var d = discrimination(rows, id), flags = [], G = d._G; delete d._G;
    var dist = suppressSet(counts, n), r1 = rate(counts[key] || 0, n), p = r1.pct;
    var grp = { upper: {}, lower: {} };
    if (G) { G.lower.forEach(function (z) { grp.lower[z.c] = (grp.lower[z.c] || 0) + 1; }); G.upper.forEach(function (z) { grp.upper[z.c] = (grp.upper[z.c] || 0) + 1; }); }
    var share = function (g, c) { var t = G ? G[g].length : 0; return t ? (grp[g][c] || 0) / t : 0; };
    var distractors = arr(question.options).filter(function (o) { return !o.correct; }).map(function (o) {
      var raw = n ? 100 * (counts[o.id] || 0) / n : null;
      return { id: o.id, share: dist[o.id].pct, suppressed: dist[o.id].suppressed, upper: G ? Math.round(share("upper", o.id) * 100) : null, lower: G ? Math.round(share("lower", o.id) * 100) : null,
        works: G ? raw >= 5 && share("lower", o.id) >= share("upper", o.id) : null, _raw: raw };
    });
    if (n >= CFG.MIN_CELL) {
      var topWrong = distractors.slice().sort(function (a, b) { return (b._raw || 0) - (a._raw || 0); })[0];
      if (G && topWrong && share("upper", topWrong.id) > share("upper", key))
        flags.push({ kind: "possible-key-issue", note: "Students who did best on the other questions chose " + topWrong.id.toUpperCase() + " more often than the keyed answer. Check the key and the wording; this is a reason to look, not proof of an error." });
      if (topWrong && p !== null && topWrong._raw >= 30 && Math.abs(topWrong._raw - p) <= 15)
        flags.push({ kind: "possible-ambiguity", note: "Option " + topWrong.id.toUpperCase() + " drew nearly as many first answers as the key. Review whether two answers could be defended." });
      if (d.index !== null && d.index < 0.1)
        flags.push({ kind: "low-discrimination", note: "Students who did well on the other questions were not more likely to answer this correctly (index " + d.index + "). It may be measuring something else, or be very easy or very hard." });
      distractors.forEach(function (x) { if (x._raw !== null && x._raw < 3 && n >= CFG.MIN_DISC) flags.push({ kind: "unused-distractor", info: true, note: "Option " + x.id.toUpperCase() + " was chosen by fewer than 3%. It may not be a plausible choice (information only)." }); });
      if (p !== null && p < 40) flags.push({ kind: "difficult", note: "Fewer than 40% answered correctly at first. Difficult is not defective: check whether the concept needs reteaching before changing the question." });
    }
    distractors.forEach(function (x) { delete x._raw; });
    // English and Spanish versions: only with enough answers in both.
    var byLang = {}; ["en", "es"].forEach(function (l) { var a = ans.filter(function (r) { return r.lang === l; }); var k = a.filter(function (r) { return r.choice === key; }).length; byLang[l] = rate(k, a.length); byLang[l].n = a.length; });
    var comparable = byLang.en.n >= CFG.MIN_LANG && byLang.es.n >= CFG.MIN_LANG;
    if (comparable && Math.abs(byLang.en.pct - byLang.es.pct) >= 20)
      flags.push({ kind: "language-version-difference", note: "The English and Spanish versions differ by " + Math.round(Math.abs(byLang.en.pct - byLang.es.pct)) + " points. Check that the translation asks the same thing; this says nothing about students' English." });
    return { id: question.id, version: question.version, key_: id, type: question.type || null, n: n, missing: miss, pctCorrect: p, correct: r1, key: key, dist: dist, distractors: distractors, discrimination: d, byLang: byLang, flags: flags, comparable: comparable };
  }
  /** Accuracy by assessment type (correction 4), first attempts, each type counted once per answer. */
  function byType(rows, questions) {
    var T = {}; arr(questions).forEach(function (q) { T[q.id + "@" + q.version] = q.type; });
    var out = {}; TYPES.forEach(function (t) { var a = arr(rows).filter(function (r) { return r.attempt === 1 && answered(r) && T[qv(r)] === t; }); out[t] = rate(a.filter(function (r) { return r.correct; }).length, a.length); });
    return out;
  }
  /** Understanding vs real-world application: compares the SAME students' first-attempt accuracy on recall/conceptual
      questions with their accuracy on transfer questions (application kept apart). A gap is a reason to add real-world
      examples or a lab; it says nothing about what students do outside class. */
  function transferGap(rows, questions) {
    var T = {}; arr(questions).forEach(function (q) { T[q.id + "@" + q.version] = q.type; });
    var s = {}; arr(rows).forEach(function (r) { if (r.attempt !== 1 || !answered(r)) return; var t = T[qv(r)]; if (!t) return; var k = t === "transfer" ? "tr" : t === "application" ? "ap" : "un"; var x = s[r.s] = s[r.s] || { un: [0, 0], ap: [0, 0], tr: [0, 0] }; x[k][1]++; if (r.correct) x[k][0]++; });
    var both = Object.keys(s).filter(function (id) { return s[id].un[1] && s[id].tr[1]; });
    var sum = function (k) { return both.reduce(function (a, id) { return [a[0] + s[id][k][0], a[1] + s[id][k][1]]; }, [0, 0]); };
    var un = sum("un"), tr = sum("tr"), ap = sum("ap");
    var U = rate(un[0], un[1]), Tr = rate(tr[0], tr[1]), A = rate(ap[0], ap[1]);
    var gap = U.pct !== null && Tr.pct !== null ? Math.round((U.pct - Tr.pct) * 10) / 10 : null;
    var flag = both.length >= CFG.MIN_GAP && gap !== null && U.pct >= 70 && gap >= 20;
    return { students: both.length, understanding: U, application: A, transfer: Tr, gap: gap, flag: flag,
      note: both.length < CFG.MIN_GAP ? "Too few students answered both kinds of question to compare (needs " + CFG.MIN_GAP + ")." :
        flag ? "Students did well on recall and conceptual questions but less well applying the idea to unfamiliar real-world situations. Consider more real-world examples, a Take It With You discussion or an interactive lab. A hypothetical answer is not evidence of behavior outside class." : null };
  }
  /** Perception vs evidence: per lesson, mean perceived understanding (1-4) against first-attempt accuracy; a discrepancy
      is flagged when they point in opposite directions (high confidence with low accuracy, or the reverse). */
  function discrepancy(perceivedMean, accuracyPct) {
    if (perceivedMean == null || accuracyPct == null) return null;
    if (perceivedMean >= 3.2 && accuracyPct < 60) return "Students report understanding it well, but first-attempt accuracy is below 60%: possible overconfidence or a misleading question. Review both.";
    if (perceivedMean <= 2.3 && accuracyPct >= 80) return "Accuracy is high, but students report low understanding: they may need reassurance, or the questions may be easier than the concept.";
    return null;
  }
  /** Suppress a small count so no student can be identified ("—" = unavailable, never zero). */
  function cell(n) { return n == null ? "—" : n > 0 && n < CFG.MIN_CELL ? "<" + CFG.MIN_CELL : String(n); }
  /** A whole cohort (the current filters) below MIN_CELL students is suppressed entirely: overlapping filters can't narrow
      a view down to a few students. */
  function cohortOk(rows) { return uniq(arr(rows).map(function (r) { return r.s; })).length >= CFG.MIN_CELL; }
  /** Advisory recommendations (never automatic). Thresholds 60/80/90 are provisional review points (Mr. Bennett, Nov 28).
      o: { firstPct, latestPct (matched where possible), n, misconception, itemFlags, clarity, transferGap } */
  function recommend(o) {
    var out = [], f = o.firstPct, l = o.latestPct;
    if (f !== null && f !== undefined && f < 60) {
      if (l !== null && l !== undefined && l >= 80) out.push({ kind: "brief-check", text: "First answers were below 60%, but most students reached the right answer on a later try: consider a brief whole-class check rather than a full reteach." });
      else out.push({ kind: "whole-class", text: "Consider reteaching this with the whole class: fewer than 60% answered correctly on the first try and later answers did not reach 80%." });
    } else if (f !== null && f !== undefined && f < 80) {
      out.push({ kind: "small-group", text: "Consider a short small-group review: most students answered correctly, but " + Math.round(100 - f) + "% did not on the first try" + (l !== null && l !== undefined && l >= 90 ? " (most corrected it on a later try, so a quick check may be enough)." : ".") });
    }
    if (o.misconception) out.push({ kind: "another-example", text: "A common wrong answer (" + o.misconception + ") suggests a misconception: consider one more example that contrasts it with the correct idea." });
    if (o.itemFlags) out.push({ kind: "question-review", text: "One or more questions here are flagged for review: check them before reteaching the concept." });
    if (o.transferGap) out.push({ kind: "real-world", text: "Students may understand the idea but find it harder to apply in unfamiliar situations: consider more real-world examples, a Take It With You discussion or an interactive lab." });
    if (o.clarity !== null && o.clarity !== undefined && o.clarity <= 2.3) out.push({ kind: "material-clarity", text: "Students rated the lesson's clarity low: the related cards may need clarification." });
    if (f !== null && f !== undefined && f >= 90 && l >= 90) out.push({ kind: "enrichment", text: "Most students show this understanding: consider offering an enrichment or Extended Learning option." });
    if (out.length && o.n !== undefined && o.n < 30) out.forEach(function (x) { x.text += " Based on " + o.n + " answers: treat this as a signal, not a conclusion."; });
    return out;
  }
  var api = { configure: configure, settings: function () { return Object.assign({}, CFG); }, TYPES: TYPES, qv: qv, filter: filter, wilson: wilson, precision: precision, rate: rate,
    accuracy: accuracy, matchedGrowth: matchedGrowth, participation: participation, completion: completion, restScores: restScores, discrimination: discrimination,
    suppressSet: suppressSet, itemAnalysis: itemAnalysis, byType: byType, transferGap: transferGap, discrepancy: discrepancy, cell: cell, cohortOk: cohortOk, recommend: recommend, pct: pct };
  Object.defineProperty(api, "MIN_CELL", { get: function () { return CFG.MIN_CELL; } });
  Object.defineProperty(api, "MIN_DISC", { get: function () { return CFG.MIN_DISC; } });
  Object.defineProperty(api, "MIN_LANG", { get: function () { return CFG.MIN_LANG; } });
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SLInsights = api;
})(typeof window !== "undefined" ? window : globalThis);
