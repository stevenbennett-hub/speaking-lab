/* Speak Up | The Speaking Lab — SkillScore (C12 Phase B, draft; Nov 27, 2026).
   An original, transparent proficiency score (0-100) per concept lesson, built from evidence across the lesson's objectives.
   Specification with worked examples: docs/c12/SKILLSCORE.md (unit tests reproduce every example).

   Pure core (SLSkill.core), tested in Node:
     validateBank(B, lessonIds)   question-bank checks (schema 1)
     emptyRecord() / readRecord(raw)
     startRun(rec, path)          a new practice round (asked list, in-a-row counter, wrong-by-objective; pathway fixed)
     nextQuestion(bank, rec, path)  the next question id, deterministic (seeded by lesson and round); null = round complete
     answer(bank, rec, qid, correct, today)  { rec, delta, score, cap, earned: [...], review }
     status(bank, rec, path)      current, highest, earned awards, coverage, recommendations
   Stored as speakup-skill-v1 (question ids and dates only: never chosen answers, text or names), included in backups.
   SkillScore measures conceptual understanding only. It is never a grade and never a speaking-performance result. */
(function (root) {
  "use strict";
  var CONFIG = {
    gain: [[0, 14], [50, 9], [80, 5], [90, 3]],      // [band floor, points for a correct answer]
    loss: [[0, 3], [80, 4], [90, 6]],                // [band floor, points for a wrong answer]
    proficient: 80, advanced: 90, mastery: 100,
    minDistinctRight: 6,                             // different questions answered correctly before the score passes 79
    practiceSet: 5,                                  // first questions of a run cover the essential objectives
    masteryInARow: 3,                                // correct answers in a row at 90+ (one of them tier 3) confirm 100
    reviewAfterWrong: 2,                             // wrong answers on one objective in a run → "revisit this card"
    steady: [4, 5],                                  // C12 fix: crossing 80 or 90 needs 4 of the last 5 answers in the round
                                                     // correct, so chance-level guessing over many rounds can't earn a badge
    reviewCredit: 0.5                                // C12 Phase B fix: a question answered correctly in an EARLIER round
                                                     // earns half the band's gain (rounded up), so a fresh round always
                                                     // moves the score but memorized answers count for less
  };
  var band = function (table, s) { var v = table[0][1]; table.forEach(function (r) { if (s >= r[0]) v = r[1]; }); return v; };
  var arr = function (x) { return Array.isArray(x) ? x : []; };
  var uniq = function (a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); };
  var isDate = function (s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); };
  var pick = function (q, path) { return !q.path || q.path === "all" || q.path === path; };
  /** Essential objectives for a pathway: an objective with path "col" is essential (and shown) on the college pathway only. */
  var essentials = function (B, path) { return arr(B.objectives).filter(function (o) { return o.essential && (!o.path || o.path === "all" || o.path === path); }); };

  /* ---------- question banks ---------- */
  function validateBank(B, lessonIds) {
    var e = [], ids = {}, objs = {};
    var two = function (v, where) { if (!v || typeof v.en !== "string" || !v.en.trim() || typeof v.es !== "string" || !v.es.trim()) e.push(where + ": needs English and Spanish text"); };
    if (!B || B.schema !== 1) return ["schema must be 1"];
    if (lessonIds && lessonIds.indexOf(B.lesson) < 0) e.push("lesson " + B.lesson + " does not exist");
    if (!/^\d+\.\d+\.\d+$/.test(B.version || "")) e.push("version must be x.y.z");
    if (["draft", "approved"].indexOf(B.status) < 0) e.push("status must be draft or approved");
    if (!B.review || ["draft", "approved"].indexOf(B.review.en) < 0 || ["draft", "approved"].indexOf(B.review.es) < 0) e.push("review {en, es} must be draft or approved");
    if (!arr(B.authors).length) e.push("authors required");
    arr(B.objectives).forEach(function (o, i) {
      if (!/^o\d+$/.test(o.id || "")) e.push("objective " + i + ": id oN");
      if (objs[o.id]) e.push("objective " + o.id + " repeated"); objs[o.id] = o;
      two(o, "objective " + o.id); if (typeof o.essential !== "boolean") e.push("objective " + o.id + ": essential true/false");
    });
    if (!arr(B.objectives).some(function (o) { return o.essential; })) e.push("at least one essential objective");
    arr(B.questions).forEach(function (q) {
      var w = "question " + q.id;
      if (!/^q\d{2}$/.test(q.id || "")) e.push(w + ": id qNN");
      if (ids[q.id]) e.push(w + ": repeated id"); ids[q.id] = 1;
      if (!objs[q.objective]) e.push(w + ": unknown objective " + q.objective);
      if ([1, 2, 3].indexOf(q.tier) < 0) e.push(w + ": tier 1, 2 or 3");
      if (["single", "multi"].indexOf(q.kind) < 0) e.push(w + ": kind single or multi");
      if (q.path && ["all", "hs", "col"].indexOf(q.path) < 0) e.push(w + ": path all, hs or col");
      if (!/^c\d{2}$/.test(q.review || "")) e.push(w + ": review must name a Guided Learning card (cNN)");
      two(q.prompt, w + " prompt"); two(q.explain, w + " explanation");
      var opts = arr(q.options), right = opts.filter(function (o) { return o.correct === true; }).length;
      if (opts.length < 2 || opts.length > 5) e.push(w + ": 2 to 5 options");
      if (q.kind === "single" && right !== 1) e.push(w + ": single needs exactly one correct option");
      if (q.kind === "multi" && (right < 2 || right === opts.length)) e.push(w + ": multi needs 2+ correct and 1+ incorrect options");
      var oid = {}; opts.forEach(function (o) { if (oid[o.id]) e.push(w + ": option " + o.id + " repeated"); oid[o.id] = 1; two(o.text, w + " option " + o.id); if (o.feedback) two(o.feedback, w + " option " + o.id + " feedback"); });
    });
    arr(B.objectives).forEach(function (o) { if (o.path && ["all", "col"].indexOf(o.path) < 0) e.push("objective " + o.id + ": path all or col"); });
    // Attainability, per pathway: every essential objective needs at least 2 questions on that pathway, one of them tier 2+,
    // the pathway needs a tier 3 question, and enough questions for the coverage guard; otherwise a student could be stuck.
    ["hs", "col"].forEach(function (path) {
      var pool = arr(B.questions).filter(function (q) { return pick(q, path); });
      essentials(B, path).forEach(function (o) {
        var qs = pool.filter(function (q) { return q.objective === o.id; });
        if (qs.length < 2) e.push("objective " + o.id + " (" + path + "): at least 2 questions");
        if (!qs.some(function (q) { return q.tier >= 2; })) e.push("objective " + o.id + " (" + path + "): needs a tier 2 or 3 question");
      });
      if (!pool.some(function (q) { return q.tier === 3; })) e.push(path + ": at least one tier 3 question");
      if (pool.length < CONFIG.minDistinctRight + 2) e.push(path + ": too few questions to reach proficiency");
    });
    arr(B.questions).forEach(function (q) { var o = objs[q.objective]; if (o && o.path === "col" && q.path !== "col") e.push("question " + q.id + ": a college objective's questions are college-only"); });
    var n = arr(B.questions).length;
    if (n < 12 || n > 30) e.push("12 to 30 questions (directive: about 15-25)");
    return e;
  }

  /* ---------- records ---------- */
  // C12 Phase C (Nov 27): the top-level score, best and dates are the HIGH SCHOOL track; "col" (or null) is the COLLEGE track.
  // Evidence (seen, right) is shared, so shared objectives are never repeated; each pathway has its own proficiency.
  function emptyRecord() { return { score: 0, best: 0, badge: null, advanced: null, mastery: null, seen: [], right: [], runs: 0, run: null, updated: null, col: null }; }
  function readRecord(raw) {
    var r = emptyRecord(); if (!raw || typeof raw !== "object") return r;
    var num = function (v) { return typeof v === "number" && v >= 0 && v <= 100 ? Math.round(v) : 0; };
    r.score = num(raw.score); r.best = Math.max(num(raw.best), r.score);
    ["badge", "advanced", "mastery", "updated"].forEach(function (k) { r[k] = isDate(raw[k]) ? raw[k] : null; });
    r.seen = uniq(arr(raw.seen).filter(function (x) { return /^q\d{2}$/.test(x); }));
    r.right = uniq(arr(raw.right).filter(function (x) { return /^q\d{2}$/.test(x); }));
    r.runs = typeof raw.runs === "number" && raw.runs >= 0 ? Math.floor(raw.runs) : 0;
    var u = raw.run;
    r.run = u && typeof u === "object" ? { asked: arr(u.asked).filter(function (x) { return /^q\d{2}$/.test(x); }), right: arr(u.right).filter(function (x) { return /^q\d{2}$/.test(x); }),
      inRow: typeof u.inRow === "number" ? u.inRow : 0, inRowTier3: !!u.inRowTier3, wrong: u.wrong && typeof u.wrong === "object" ? u.wrong : {}, last: u.last || null,
      path: u.path === "col" ? "col" : "hs", recent: arr(u.recent).filter(function (x) { return typeof x === "boolean"; }).slice(-5) } : null;
    var c = raw.col;
    r.col = c && typeof c === "object" ? { score: num(c.score), best: Math.max(num(c.best), num(c.score)), badge: isDate(c.badge) ? c.badge : null,
      advanced: isDate(c.advanced) ? c.advanced : null, mastery: isDate(c.mastery) ? c.mastery : null } : null;
    return r;
  }
  var copy = function (r) { return JSON.parse(JSON.stringify(r)); };
  /** A new practice round. The pathway is fixed for the round (switching pathway starts a new round). Earned results,
      the score and the evidence (right/seen) carry over; only the round's asked list and in-a-row count start fresh. */
  function startRun(rec, path) { var r = copy(rec); r.runs += 1; r.run = { asked: [], right: [], inRow: 0, inRowTier3: false, wrong: {}, last: null, path: path === "col" ? "col" : "hs", recent: [] }; return r; }

  /* ---------- deterministic variety ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function order(list, seed) { return list.slice().sort(function (a, b) { return hash(seed + ":" + a.id) - hash(seed + ":" + b.id) || (a.id < b.id ? -1 : 1); }); }

  /** The next question of the current run: the opening practice set covers each essential objective (tier 1-2), then
      unseen questions, then ones answered wrong before, then the rest; never one already asked in this run until the bank
      (for this pathway) is exhausted. Returns a question id. */
  function nextQuestion(B, rec, path) {
    var run = rec.run || { asked: [] }, pool = arr(B.questions).filter(function (q) { return pick(q, path); });
    var fresh = pool.filter(function (q) { return run.asked.indexOf(q.id) < 0; });
    if (!fresh.length) return null;                 // C12 fix: the round is complete; the interface offers a fresh round
    var seed = B.lesson + "#" + rec.runs + "#" + run.asked.length;
    if (run.asked.length < CONFIG.practiceSet) {
      var askedObj = run.asked.map(function (id) { var q = pool.filter(function (x) { return x.id === id; })[0]; return q && q.objective; });
      // Phase C: an objective already shown (answered correctly in any round, on either pathway) isn't asked again just
      // for coverage, so a student who switches pathway or starts a fresh round goes straight to what still needs evidence.
      var shownObj = rec.right.map(function (id) { var q = pool.filter(function (x) { return x.id === id; })[0]; return q && q.objective; });
      var need = essentials(B, path).filter(function (o) { return askedObj.indexOf(o.id) < 0 && shownObj.indexOf(o.id) < 0; }).map(function (o) { return o.id; });
      var cover = order(fresh.filter(function (q) { return need.indexOf(q.objective) >= 0 && q.tier <= 2; }), seed);
      var unseenCover = cover.filter(function (q) { return rec.seen.indexOf(q.id) < 0; });
      if (unseenCover.length) return unseenCover[0].id;
      if (cover.length) return cover[0].id;
    }
    var tiers = function (list) { return list.sort(function (a, b) { return a.tier - b.tier; }); }, score = track(B, rec, path).score;
    var unseen = order(fresh.filter(function (q) { return rec.seen.indexOf(q.id) < 0; }), seed);
    if (unseen.length) return (score < 50 ? tiers(unseen) : unseen)[0].id;
    var wrongBefore = order(fresh.filter(function (q) { return rec.right.indexOf(q.id) < 0; }), seed);
    if (wrongBefore.length) return wrongBefore[0].id;
    var rest = order(fresh, seed);
    if (score >= CONFIG.advanced) { var t3 = rest.filter(function (q) { return q.tier === 3; }); if (t3.length) return t3[0].id; }
    return rest.length ? rest[0].id : null;
  }

  /** Steady evidence: at least 4 of the last 5 answers in this round correct (fewer than 5 answers: all but one correct). */
  function steady(run) { var r = arr(run.recent); var ok = r.filter(Boolean).length; return r.length >= CONFIG.steady[1] ? ok >= CONFIG.steady[0] : ok >= r.length - 1 && r.length >= 3; }
  /** Evidence-only ceiling for a pathway (coverage 79, depth 89; 100 always needs confirmation in a round, so 99). */
  function evidenceCap(B, rec, path) {
    var Q = {}; arr(B.questions).forEach(function (q) { Q[q.id] = q; });
    var ess = essentials(B, path), right = rec.right.map(function (id) { return Q[id]; }).filter(function (q) { return q && pick(q, path); });
    if (!ess.every(function (o) { return right.some(function (q) { return q.objective === o.id; }); }) || right.length < CONFIG.minDistinctRight) return CONFIG.proficient - 1;
    if (!ess.every(function (o) { return right.some(function (q) { return q.objective === o.id && q.tier >= 2; }); })) return CONFIG.advanced - 1;
    return CONFIG.mastery - 1;
  }
  var TF = ["score", "best", "badge", "advanced", "mastery"];
  var earliest = function (a, b) { return a && b ? (a < b ? a : b) : a || b || null; };
  /** A pathway's proficiency track. College requirements include the high school ones, so the high school track is lifted to
   *  the college track's level. The college track starts from the high school score held at what the college evidence
   *  supports (a high school 100 with the college objective not yet shown is 79 on the college pathway); earned high school
   *  results are kept, and college results are earned with college evidence. Never stores anything by itself. */
  function track(B, rec, path) {
    var hs = { score: rec.score, best: rec.best, badge: rec.badge, advanced: rec.advanced, mastery: rec.mastery };
    if (path === "col") {
      if (rec.col) return copy(rec.col);
      var s0 = Math.min(rec.score, B ? evidenceCap(B, rec, "col") : CONFIG.proficient - 1);
      return { score: s0, best: s0, badge: null, advanced: null, mastery: null, inherited: true };
    }
    var c = rec.col; if (!c) return hs;
    return { score: Math.max(hs.score, c.score), best: Math.max(hs.best, c.best), badge: earliest(hs.badge, c.badge), advanced: earliest(hs.advanced, c.advanced), mastery: earliest(hs.mastery, c.mastery) };
  }
  function putTrack(rec, path, t) {
    if (path === "col") { rec.col = { score: t.score, best: t.best, badge: t.badge, advanced: t.advanced, mastery: t.mastery }; return; }
    TF.forEach(function (k) { rec[k] = t[k]; });
  }

  /** Guards: what the score may reach given the evidence so far. */
  function cap(B, rec) {
    var Q = {}; arr(B.questions).forEach(function (q) { Q[q.id] = q; });
    var path = rec.run && rec.run.path === "col" ? "col" : "hs";
    var ess = essentials(B, path);
    var right = rec.right.map(function (id) { return Q[id]; }).filter(function (q) { return q && pick(q, path); });
    var covered = ess.every(function (o) { return right.some(function (q) { return q.objective === o.id; }); });
    if (!covered || right.length < CONFIG.minDistinctRight) return CONFIG.proficient - 1;
    var run0 = rec.run || {}, sc = track(B, rec, path).score;
    if (!steady(run0)) { if (sc < CONFIG.proficient) return CONFIG.proficient - 1; if (sc < CONFIG.advanced) return CONFIG.advanced - 1; }
    var deep = ess.every(function (o) { return right.some(function (q) { return q.objective === o.id && q.tier >= 2; }); });
    if (!deep) return CONFIG.advanced - 1;
    var run = rec.run || {};
    if (!(run.inRow >= CONFIG.masteryInARow && run.inRowTier3)) return CONFIG.mastery - 1;
    return CONFIG.mastery;
  }

  /** Record one answer. correct = the student's choice was fully right. Returns the new record and what changed. */
  function answer(B, rec0, qid, correct, today) {
    var q = arr(B.questions).filter(function (x) { return x.id === qid; })[0];
    if (!q) throw new Error("unknown question " + qid);
    var rec = copy(rec0.run ? rec0 : startRun(rec0)), run = rec.run, path = run.path === "col" ? "col" : "hs", earned = [];
    var t = track(B, rec, path); delete t.inherited; putTrack(rec, path, t);   // materialize this pathway's track
    var before = t.score;
    var repeat = run.right.indexOf(qid) >= 0;               // already answered correctly in this round: no credit
    var earlier = !repeat && rec.right.indexOf(qid) >= 0;   // answered correctly in an earlier round: review credit
    run.asked.push(qid); run.last = qid;
    run.recent = arr(run.recent).concat([!!correct]).slice(-CONFIG.steady[1]);
    if (rec.seen.indexOf(qid) < 0) rec.seen.push(qid);
    if (correct) {
      if (rec.right.indexOf(qid) < 0) rec.right.push(qid);
      if (!repeat) run.right.push(qid);
      if (before >= CONFIG.advanced) { run.inRow += 1; if (q.tier === 3) run.inRowTier3 = true; } else { run.inRow = 0; run.inRowTier3 = false; }
      var lim = cap(B, rec);
      // Mastery is confirmed the moment its evidence is complete (3 in a row at 90+, one of them tier 3).
      var gain = band(CONFIG.gain, before); if (earlier) gain = Math.ceil(gain * CONFIG.reviewCredit);
      t.score = repeat ? before : lim === CONFIG.mastery ? CONFIG.mastery : Math.min(lim, before + gain);
      if (t.score < before) t.score = before;                 // a guard never lowers a score
    } else {
      run.inRow = 0; run.inRowTier3 = false;
      run.wrong[q.objective] = (run.wrong[q.objective] || 0) + 1;
      t.score = Math.max(0, before - band(CONFIG.loss, before));
    }
    t.best = Math.max(t.best, t.score); rec.updated = isDate(today) ? today : rec.updated;
    if (t.best >= CONFIG.proficient && !t.badge) { t.badge = today; earned.push("badge"); }
    if (t.best >= CONFIG.advanced && !t.advanced) { t.advanced = today; earned.push("advanced"); }
    if (t.best >= CONFIG.mastery && !t.mastery) { t.mastery = today; earned.push("mastery"); }
    putTrack(rec, path, t);
    var review = !correct && run.wrong[q.objective] >= CONFIG.reviewAfterWrong ? { objective: q.objective, card: q.review } : null;
    return { rec: rec, path: path, delta: t.score - before, score: t.score, cap: cap(B, rec), repeat: repeat, earlier: earlier, earned: earned, review: review };
  }

  /** Is a choice right? single: the one correct option; multi: exactly the set of correct options. */
  function isRight(q, chosen) {
    var want = arr(q.options).filter(function (o) { return o.correct; }).map(function (o) { return o.id; }).sort();
    var got = uniq(arr(chosen)).sort();
    return want.length === got.length && want.every(function (x, i) { return x === got[i]; });
  }

  /** The order options are shown in: shuffled per question and per round (deterministic), so answer positions can't be memorized. */
  function optionOrder(B, rec, qid) {
    var q = arr(B.questions).filter(function (x) { return x.id === qid; })[0]; if (!q) return [];
    return order(arr(q.options), B.lesson + "|" + qid + "|" + rec.runs).map(function (o) { return o.id; });
  }

  function levelOf(s) { return s >= CONFIG.mastery ? "mastery" : s >= CONFIG.advanced ? "advanced" : s >= CONFIG.proficient ? "proficient" : "developing"; }

  /** Summary for screens: current and highest, awards, coverage per essential objective, review suggestions. */
  function status(B, rec, path) {
    var Q = {}; arr(B.questions).forEach(function (q) { Q[q.id] = q; });
    var objectives = arr(B.objectives).map(function (o) {
      var mine = arr(B.questions).filter(function (q) { return q.objective === o.id && pick(q, path); });
      var right = mine.filter(function (q) { return rec.right.indexOf(q.id) >= 0; });
      var ess = essentials(B, path).indexOf(o) >= 0;
      return { id: o.id, essential: ess, college: o.path === "col", en: o.en, es: o.es, questions: mine.length, right: right.length,
        shown: right.length > 0, deep: right.some(function (q) { return q.tier >= 2; }), card: (mine[0] || {}).review || null };
    });
    var wrong = rec.run ? rec.run.wrong : {};
    var recommend = objectives.filter(function (o) { return o.essential && (!o.shown || (wrong[o.id] || 0) >= CONFIG.reviewAfterWrong); })
      .map(function (o) { var w = arr(B.questions).filter(function (q) { return q.objective === o.id && rec.seen.indexOf(q.id) >= 0 && rec.right.indexOf(q.id) < 0; })[0]; return { objective: o.id, card: (w || {}).review || o.card }; });
    var t = track(B, rec, path), hs = track(B, rec, "hs");
    return { path: path, score: t.score, best: t.best, level: levelOf(t.score), bestLevel: levelOf(t.best), badge: t.badge, advanced: t.advanced, mastery: t.mastery,
      // Earned on the high school pathway and kept, while the college pathway still needs its own evidence:
      hsKept: path === "col" && !t.badge && hs.badge ? { badge: hs.badge, advanced: hs.advanced, mastery: hs.mastery, best: hs.best } : null,
      answered: rec.seen.length, total: arr(B.questions).filter(function (q) { return pick(q, path); }).length, objectives: objectives, recommend: recommend, cap: cap(B, rec),
      roundDone: !!(rec.run && nextQuestion(B, rec, path) === null) };
  }

  /* ---------- continuous navigation (pure) ---------- */
  var keyOrder = function (k) { var m = /^w(\d\d)d([1-5])$/.exec(k || ""); return m ? Number(m[1]) * 10 + Number(m[2]) : 9999; };
  /** The lesson after lessonId in its unit, from the manifest's first ("initial") placements in class order. Review and
      Extended Learning placements are never "next". Returns { unit, index, total, lessons, next: {lesson, key}|null, unitEnd }. */
  function nextLesson(manifest, lessonId) {
    var unit = (/^u(\d)-/.exec(lessonId || "") || [])[1];
    if (!unit) return { unit: null, index: -1, total: 0, lessons: [], next: null, unitEnd: false };
    var seen = {}, list = arr(manifest && manifest.placements).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + unit + "-") === 0 && !p.awaiting; })
      .sort(function (a, b) { return keyOrder(a.key) - keyOrder(b.key); })
      .filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; });
    var i = -1; list.forEach(function (p, j) { if (p.lesson === lessonId) i = j; });
    var nx = i >= 0 && i + 1 < list.length ? { lesson: list[i + 1].lesson, key: list[i + 1].key } : null;
    return { unit: Number(unit), index: i, total: list.length, lessons: list.map(function (p) { return p.lesson; }), next: nx, unitEnd: i >= 0 && !nx };
  }

  var core = { CONFIG: CONFIG, validateBank: validateBank, emptyRecord: emptyRecord, readRecord: readRecord, startRun: startRun,
    nextQuestion: nextQuestion, answer: answer, isRight: isRight, status: status, levelOf: levelOf, cap: cap, evidenceCap: evidenceCap, track: track, nextLesson: nextLesson, optionOrder: optionOrder, essentials: essentials };
  root.SLSkill = { core: core };

  /* ---------- the student interface (browser only): Challenge, completion and "what's next" ----------
     Drawn by learn.js inside a concept lesson's end panel (view.guided end: o.endExtra), then hydrated by ui.after().
     State is page memory; the record is speakup-skill-v1 (or page memory where learn.js keeps practice in memory). */
  if (!root.document || !root.fetch) return;
  var KEY = "speakup-skill-v1", MEM = null, BANKS = {}, BADGES = null, UI = {}, ENV = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var tx = function (v) { return v && typeof v === "object" ? (ENV && ENV.lang === "es" ? v.es : v.en) : v; };
  var L2 = function (en, es) { return ENV && ENV.lang === "es" ? es : en; };
  var getJ = function (url) { return root.fetch(url, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  var NOW = {}; // banks already loaded (for narration scripts, which are synchronous)
  function bank(id) { return BANKS[id] || (BANKS[id] = getJ("data/learn/skills/" + id + ".json").then(function (B) { B = B && !validateBank(B).length ? B : null; NOW[id] = B; return B; })); }
  /** Nov 28 (finding 004): a narration control from learn.js (the one player); nothing when no recording exists. */
  function nr(id, subject) { var h = root.SLLearn && root.SLLearn.narrHook; return h ? h(id, "mini", { subject: subject }) || "" : ""; }
  function badges() { return BADGES || (BADGES = getJ("data/lesson-badges.json").then(function (G) { return G && Array.isArray(G.badges) ? G : { badges: [] }; })); }
  function memoryMode() { try { var p = root.SLLearn && root.SLLearn.preview; return !!(p && p.storeMode && p.storeMode() === "memory"); } catch (e) { return false; } }
  function loadAll() {
    if (memoryMode()) return MEM || (MEM = { v: 1, lessons: {} });
    var raw = null; try { raw = JSON.parse(root.localStorage.getItem(KEY) || "null"); } catch (e) {}
    return raw && raw.v === 1 && raw.lessons && typeof raw.lessons === "object" ? raw : { v: 1, lessons: {} };
  }
  function saveAll(A) { if (memoryMode()) { MEM = A; return; } try { root.localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} }
  function rec(id) { return readRecord(loadAll().lessons[id]); }
  function put(id, r) { var A = loadAll(); A.lessons[id] = r; saveAll(A); }
  var today = function () { try { return root.SL2 && root.SL2.today ? root.SL2.today() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  var fmtDate = function (d) { try { return root.SL2 && root.SL2.fmtLong ? root.SL2.fmtLong(d) : d; } catch (e) { return d; } };
  var LEVEL = { developing: ["Still developing", "En desarrollo"], proficient: ["Proficient", "Competente"], advanced: ["Advanced", "Avanzado"], mastery: ["Conceptual Mastery", "Dominio conceptual"] };
  var lvl = function (k) { return L2(LEVEL[k][0], LEVEL[k][1]); };

  function cardIndex(cardId) { var i = (ENV.cards || []).indexOf(cardId); return i; }
  function reviewLink(cardId) {
    var i = cardIndex(cardId); if (i < 0) return "";
    return '<button type="button" class="linkbtn" data-lr-go="' + i + '">' + L2("Revisit card ", "Repasa la tarjeta ") + (i + 1) + "</button>";
  }
  function badgeOf(id, G) { return arr(G && G.badges).filter(function (b) { return b.lesson === id; })[0] || null; }
  // r = a status() object (this pathway's track). Phase C: a badge earned on the high school pathway stays earned and is
  // shown as such on the college pathway, which asks for its own evidence (s.hsKept).
  function badgeHtml(b, r) {
    if (!b) return "";
    var kept = r.hsKept ? '<p class="sl2-small sk-kept">' + L2("Earned on the high school pathway (" + esc(fmtDate(r.hsKept.badge)) + ") and kept. The college pathway adds an objective: show it to earn your college score of 80.",
      "Obtenida en el nivel de preparatoria (" + esc(fmtDate(r.hsKept.badge)) + ") y conservada. El nivel universitario agrega un objetivo: demuéstralo para llegar a 80 en ese nivel.") + "</p>" : "";
    var marks = [r.advanced ? L2("Advanced", "Avanzado") : "", r.mastery ? L2("Conceptual Mastery", "Dominio conceptual") : ""].filter(Boolean);
    return kept + '<div class="sk-badge' + (r.badge ? " is-earned" : "") + '"><span class="sk-glyph" aria-hidden="true">' + (r.badge ? "★" : "☆") + "</span><div><p class=\"sk-bname\">" + esc(tx(b.name)) +
      (r.badge ? ' <span class="lr-chip is-ok">' + L2("Earned", "Obtenida") + " · " + esc(fmtDate(r.badge)) + "</span>" : ' <span class="lr-chip">' + L2("Earn it at SkillScore 80", "Se obtiene con SkillScore 80") + "</span>") +
      (marks.length ? ' <span class="lr-chip is-review">' + esc(marks.join(" · ")) + "</span>" : "") + '</p><p class="sl2-small">' + esc(tx(b.claim)) + " " +
      L2("It shows understanding of the concepts, not a graded speaking performance.", "Muestra comprensión de los conceptos, no una presentación oral calificada.") + "</p></div></div>";
  }
  function scoreLine(s) {
    return '<p class="sk-score"><span class="sk-num">' + L2("SkillScore", "SkillScore") + " <b>" + s.score + "</b></span> · " + esc(lvl(s.level)) +
      (s.best > s.score ? " · " + L2("Highest", "Más alto") + " <b>" + s.best + "</b> (" + esc(lvl(s.bestLevel)) + ")" : "") + "</p>" +
      '<div class="sk-bar" aria-hidden="true"><span style="width:' + s.score + '%"></span><i style="left:80%"></i></div>';
  }
  function coverageList(B, s) {
    return '<ul class="sk-objs">' + s.objectives.filter(function (o) { return o.questions; }).map(function (o) {
      return '<li class="' + (o.shown ? "is-ok" : "") + '"><span aria-hidden="true">' + (o.shown ? "✓" : "○") + '</span> <span class="sr">' + (o.shown ? L2("Shown:", "Demostrado:") : L2("Not shown yet:", "Aún no demostrado:")) + "</span> " + esc(tx(o)) + (o.college ? ' <span class="sl2-small">(' + L2("college pathway", "trayectoria universitaria") + ")</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }

  /* Nov 28 (finding 005): milestone recognition, once per milestone (core.answer reports a milestone only the first time
     it is reached): 80 a large lesson badge; 90 a distinct Advanced recognition; 100 a short confetti burst (still with
     reduced motion), a large Conceptual Mastery award, Continue and My Achievements. No sound is required. It recognizes
     understanding of this lesson's concepts; it is not an assessment grade. */
  function medal(kind) {
    var ring = kind === "mastery" ? "sk-m-mastery" : kind === "advanced" ? "sk-m-adv" : "sk-m-badge";
    return '<svg class="sk-medal ' + ring + '" viewBox="0 0 120 140" aria-hidden="true" focusable="false"><path class="sk-ribbon" d="M38 84 L24 136 L44 124 L56 138 L60 96Z M82 84 L96 136 L76 124 L64 138 L60 96Z"/>' +
      '<circle class="sk-disc" cx="60" cy="58" r="46"/><circle class="sk-inner" cx="60" cy="58" r="35"/>' +
      '<path class="sk-star" d="M60 34 L67 51 L85 52 L71 63 L76 81 L60 71 L44 81 L49 63 L35 52 L53 51Z"/>' + (kind === "mastery" ? '<text x="60" y="64" text-anchor="middle" class="sk-medaltext">100</text>' : kind === "advanced" ? '<text x="60" y="64" text-anchor="middle" class="sk-medaltext">90</text>' : "") + "</svg>";
  }
  function milestoneHtml(earned, b) {
    earned = earned || []; if (!earned.length) return "";
    var top = earned.indexOf("mastery") >= 0 ? "mastery" : earned.indexOf("advanced") >= 0 ? "advanced" : "badge";
    var name = esc(tx((b || {}).name) || "");
    var title = top === "mastery" ? L2("Conceptual Mastery", "Dominio conceptual") : top === "advanced" ? L2("Advanced: SkillScore 90", "Avanzado: SkillScore 90") : L2("Lesson badge earned", "Insignia de la lección obtenida");
    var line = top === "mastery" ? L2("You reached 100 and showed every idea in this lesson, including applying it. Well done.", "Llegaste a 100 y demostraste cada idea de esta lección, incluso al aplicarla. ¡Bien hecho!")
      : top === "advanced" ? L2("You reached 90 by applying every objective of this lesson.", "Llegaste a 90 al aplicar cada objetivo de esta lección.")
      : L2("You reached SkillScore 80 (Proficient) and earned this lesson's badge.", "Llegaste a SkillScore 80 (Competente) y obtuviste la insignia de esta lección.");
    var also = earned.filter(function (k) { return k !== top; }).map(function (k) { return k === "badge" ? L2("Lesson badge earned", "Insignia obtenida") : L2("Advanced (90)", "Avanzado (90)"); });
    var confetti = top === "mastery" ? '<div class="sk-confetti" aria-hidden="true">' + Array.apply(null, Array(18)).map(function (x, i) { return '<i style="--i:' + i + '"></i>'; }).join("") + "</div>" : "";
    return '<section class="sk-milestone is-' + top + '" role="status" aria-labelledby="sk-ms-h">' + confetti + medal(top) +
      '<p class="sk-ms-kick">' + (name ? name : L2("This lesson", "Esta lección")) + '</p><h3 class="sk-ms-h" id="sk-ms-h" tabindex="-1">' + title + "</h3><p>" + line + "</p>" +
      (also.length ? '<p class="sl2-small">' + L2("Also earned: ", "También obtuviste: ") + esc(also.join(" · ")) + "</p>" : "") +
      '<p class="sl2-small">' + L2("It shows understanding of the concepts, not a graded speaking performance.", "Muestra comprensión de los conceptos, no una presentación oral calificada.") + "</p>" +
      (top === "mastery" ? '<p class="sk-acts"><button type="button" class="btn primary" data-sk-act="finish">' + L2("Continue", "Continuar") + '</button> <a class="btn" href="#/achievements">' + L2("My Achievements", "Mis logros") + "</a></p>" : "") + "</section>";
  }
  function challengeHtml(L, B, G) {
    var id = L.id, r = rec(id), s = status(B, r, ENV.path), b = badgeOf(id, G), st = UI[id] || (UI[id] = { mode: "summary" });
    var head = '<h2 class="lr-h3" id="sk-h">' + L2("SkillScore Challenge", "Desafío SkillScore") + "</h2>";
    if (st.mode === "q" || st.mode === "fb") {
      var q = arr(B.questions).filter(function (x) { return x.id === st.qid; })[0]; if (!q) { st.mode = "summary"; return challengeHtml(L, B, G); }
      var n = r.run ? r.run.asked.length + (st.mode === "q" ? 1 : 0) : 1, multi = q.kind === "multi";
      var nid = "skill:" + id + ":" + q.id;
      var shown = optionOrder(B, r, q.id), opts = shown.map(function (oid) { return arr(q.options).filter(function (o) { return o.id === oid; })[0]; }).map(function (o, oi) {
        var chosen = st.mode === "fb" && st.chosen.indexOf(o.id) >= 0, mark = st.mode === "fb" ? (o.correct ? " is-right" : chosen ? " is-wrong" : "") : "";
        // Nov 28: A–D letters in the order shown, and a Listen control beside (never inside) each choice.
        var letter = String.fromCharCode(65 + oi);
        return '<div class="sk-optrow"><label class="pl-opt sk-opt' + mark + '"><input type="' + (multi ? "checkbox" : "radio") + '" name="sk-' + q.id + '" value="' + esc(o.id) + '"' + (chosen ? " checked" : "") + (st.mode === "fb" ? " disabled" : "") + '> <span class="lr-letter" aria-hidden="true">' + letter + "</span> <span>" + esc(tx(o.text)) +
          (st.mode === "fb" && o.correct ? ' <span class="sk-tag">✓ ' + L2("correct answer", "respuesta correcta") + "</span>" : st.mode === "fb" && chosen ? ' <span class="sk-tag">✗ ' + L2("your choice", "tu elección") + "</span>" : "") + "</span></label>" +
          nr(nid + ":opt-" + o.id, L2("choice ", "opción ") + letter) + "</div>";
      }).join("");
      var body = '<fieldset class="sk-q" data-sk-q="' + esc(q.id) + '" data-nr-seq-scope="sk-' + esc(q.id) + '"><legend><span class="pl-count">' + L2("Question ", "Pregunta ") + n + "</span> " + esc(tx(q.prompt)) +
        (multi ? ' <span class="sl2-small">' + L2("(Select all that apply.)", "(Selecciona todas las que correspondan).") + "</span>" : "") + "</legend>" + nr(nid, L2("the question", "la pregunta")) +
        (root.SLNarration && root.SLNarration.seqHtml ? root.SLNarration.seqHtml(ENV.lang) : "") + '<div class="pl-opts">' + opts + "</div></fieldset>";
      var fb = "";
      if (st.mode === "fb") {
        var res = st.res, fbo = arr(q.options).filter(function (o) { return st.chosen.indexOf(o.id) >= 0 && o.feedback; }).map(function (o) { return "<li>" + esc(tx(o.feedback)) + "</li>"; }).join("");
        fb = '<div class="lr-fbbox ' + (st.right ? "is-ok" : "is-no") + '"><p class="lr-fbnote">' + (st.right ? "✓ " + L2("Correct.", "Correcto.") : "✗ " + L2("Not quite.", "Todavía no.")) + "</p>" +
          (fbo ? '<ul class="lr-fblist">' + fbo + "</ul>" : "") + arr(q.options).filter(function (o) { return st.chosen.indexOf(o.id) >= 0 && o.feedback; }).map(function (o) { return nr(nid + ":fb-" + o.id, L2("the feedback", "la retroalimentación")); }).join("") +
          "<p>" + esc(tx(q.explain)) + " " + nr(nid + ":explain", L2("the explanation", "la explicación")) + "</p>" +
          '<p class="sk-delta">' + L2("SkillScore", "SkillScore") + " " + st.before + " → <b>" + res.score + "</b>" +
          (res.repeat ? " · " + L2("You already answered this one correctly in this round, so it adds no points.", "Ya respondiste bien esta pregunta en esta ronda, así que no suma puntos.") : "") +
          (res.earlier && st.right ? " · " + L2("You answered this one correctly in an earlier round, so it counts for half credit.", "Respondiste bien esta pregunta en una ronda anterior, así que vale la mitad.") : "") +
          (st.right && res.score === res.cap && res.cap < 100 && res.delta < CONFIG.gain[0][1] && !res.repeat ? " · " + (res.cap === 79 ? L2("To pass 79, show every objective below.", "Para pasar de 79, demuestra cada objetivo de abajo.") : L2("To pass 89, answer an application question for every objective.", "Para pasar de 89, responde una pregunta de aplicación de cada objetivo.")) : "") + "</p>" +
          milestoneHtml(res.earned, b) +
          (!st.right ? "<p>" + reviewLink(q.review) + (res.review ? " · " + L2("You have missed two questions on this idea; the card is worth another look.", "Fallaste dos preguntas sobre esta idea; vale la pena volver a ver la tarjeta.") : "") + "</p>" : "") + "</div>";
      }
      var acts = st.mode === "q"
        ? '<button type="button" class="btn primary" data-sk-act="check">' + L2("Check my response", "Revisar mi respuesta") + "</button> <button type=\"button\" class=\"btn\" data-sk-act=\"finish\">" + L2("Finish for now", "Terminar por ahora") + "</button>"
        : '<button type="button" class="btn primary" data-sk-act="next" id="sk-next-q">' + L2("Next question", "Siguiente pregunta") + "</button> <button type=\"button\" class=\"btn\" data-sk-act=\"finish\">" + L2("Finish for now", "Terminar por ahora") + "</button>";
      return head + scoreLine(s) + body + '<div class="sk-fb" id="sk-fb" tabindex="-1">' + fb + '</div><p class="sk-acts">' + acts + "</p>" + (st.msg ? '<p class="sl2-small" role="alert">' + esc(st.msg) + "</p>" : "");
    }
    if (st.mode === "round") {
      return head + badgeHtml(b, s) + scoreLine(s) + '<p class="sk-earned">' + L2("Round complete: you've answered every question in this set.", "Ronda completa: respondiste todas las preguntas de este conjunto.") + "</p><p>" +
        L2("Start a fresh round to keep improving. The questions come back in a new order with the answers shuffled; ones you already answered correctly count for half credit, and everything you've earned stays.",
          "Empieza una ronda nueva para seguir mejorando. Las preguntas vuelven en otro orden y con las respuestas mezcladas; las que ya respondiste bien valen la mitad, y todo lo que obtuviste se conserva.") + "</p>" +
        coverageList(B, s) + '<p class="sk-acts"><button type="button" class="btn primary" data-sk-act="start">' + L2("Start a fresh round", "Empezar una ronda nueva") + '</button> <button type="button" class="btn" data-sk-act="finish">' + L2("Finish for now", "Terminar por ahora") + "</button></p>";
    }
    // Summary: before the first question, between runs, and after proficiency (the completion message).
    var intro = !r.seen.length
      ? "<p>" + L2("Show what you learned with a few questions, about 5 to start. SkillScore is a measure of how well you understand this lesson's ideas, not a percentage grade: it rises with each correct answer, and reaching 80 (Proficient) earns this lesson's badge. Nothing is timed or graded, and you can practice as often as you like.",
          "Demuestra lo que aprendiste con algunas preguntas, unas 5 para empezar. SkillScore mide qué tan bien comprendes las ideas de esta lección; no es una calificación en porcentaje: sube con cada respuesta correcta y, al llegar a 80 (Competente), obtienes la insignia de esta lección. No hay tiempo límite ni calificación, y puedes practicar cuantas veces quieras.") + "</p>"
      : s.badge ? '<p class="sk-earned">' + L2("Lesson complete. You showed proficiency in this lesson's concepts.", "Lección completa. Demostraste competencia en los conceptos de esta lección.") + "</p>"
      : "<p>" + L2("Keep going: your progress is saved. Answer more questions to reach 80.", "Sigue adelante: tu progreso se guarda. Responde más preguntas para llegar a 80.") + "</p>";
    var rec2 = s.recommend.length && r.seen.length ? '<p class="sl2-small">' + L2("Suggested review: ", "Repaso sugerido: ") + s.recommend.map(function (x) { return reviewLink(x.card); }).filter(Boolean).join(" · ") + "</p>" : "";
    var btn = '<button type="button" class="btn ' + (s.badge ? "" : "primary") + '" data-sk-act="start">' + (!r.seen.length ? L2("Start the challenge", "Empezar el desafío") : s.badge ? L2("Keep practicing", "Seguir practicando") : L2("Continue practicing", "Continuar practicando")) + "</button>";
    return head + badgeHtml(b, s) + (r.seen.length ? scoreLine(s) : "") + intro + (r.seen.length ? coverageList(B, s) : "") + rec2 + '<p class="sk-acts">' + btn + "</p>";
  }

  function nextHtml(L, G, nav, nextL, opens) {
    var r = rec(L.id), unitN = nav.unit, earned = nav.lessons.filter(function (id) { return track(null, rec(id), ENV.path).badge; }).length;
    var prog = nav.total ? '<p class="sl2-small">' + L2("Module " + unitN + ": lesson " + (nav.index + 1) + " of " + nav.total + " · " + earned + " of " + nav.total + " lesson badges earned",
      "Módulo " + unitN + ": lección " + (nav.index + 1) + " de " + nav.total + " · " + earned + " de " + nav.total + " insignias obtenidas") + "</p>" : "";
    var main = "";
    if (nav.unitEnd) {
      main = '<h2 class="lr-h3">' + L2("You finished the last lesson of this module", "Terminaste la última lección de este módulo") + "</h2>" +
        '<p><a class="btn primary" href="#/review/u' + unitN + '">' + L2("Begin Module Review", "Empezar el repaso del módulo") + ' →</a></p><p class="sl2-small">' +
        L2("Reconnect the seven lessons, practice with a quiz and get your personal study plan.", "Vuelve a conectar las siete lecciones, practica con una prueba y recibe tu plan de estudio personal.") + "</p>";
    } else if (nav.next) {
      var hero = nextL && nextL.cards && nextL.cards[0] && nextL.cards[0].image && nextL.cards[0].image.layout === "hero" ? nextL.cards[0].image : null;
      var mins = nextL && root.SLLearn ? root.SLLearn.core.placementMinutes(nextL, { kind: "initial" }, ENV.path) : 0;
      main = '<h2 class="lr-h3">' + L2("Up next", "A continuación") + "</h2>" +
        (hero ? '<img class="sk-preview" src="' + esc(hero.src) + '" alt="" width="' + hero.width + '" height="' + hero.height + '" loading="lazy">' : "") +
        (nextL ? '<p class="sk-nextt">' + esc(tx(nextL.title)) + "</p><p>" + esc(tx(nextL.summary)) + "</p>" + (mins ? '<p class="sl2-small">' + L2("About " + mins + " minutes (estimate from the lesson plan).", "Unos " + mins + " minutos (estimación del plan de la lección).") + "</p>" : "") : "") +
        (nextL && !opens ? '<p><a class="btn primary" href="#/concept/' + esc(nav.next.lesson) + '" data-sk-continue>' + L2("Continue to Next Lesson", "Continuar con la siguiente lección") + " →</a>" +
          (track(null, r, ENV.path).badge ? "" : ' <span class="sl2-small">' + L2("You can continue now and come back to the challenge any time.", "Puedes continuar ahora y volver al desafío cuando quieras.") + "</span>") + "</p>"
          : '<p class="sk-wait">' + (opens ? L2("The next lesson opens with your class on " + fmtDate(opens) + ".", "La siguiente lección se abre con tu clase el " + fmtDate(opens) + ".") : L2("The next lesson isn't open yet. Your teacher will open it.", "La siguiente lección todavía no está abierta. Tu profesor la abrirá.")) +
            " " + L2("Meanwhile, you can review this lesson or keep practicing.", "Mientras tanto, puedes repasar esta lección o seguir practicando.") + "</p>");
    }
    var more = '<details class="sk-more"><summary>' + L2("More options", "Más opciones") + '</summary><ul class="sk-links">' +
      (unitN ? '<li><a href="#/unit/' + unitN + '">' + L2("Return to the module", "Volver al módulo") + "</a></li>" : "") +
      '<li><button type="button" class="linkbtn" data-lr-go="0">' + L2("Review this lesson from the start", "Repasar esta lección desde el principio") + "</button></li>" +
      '<li><a href="#/achievements">' + L2("View my achievements", "Ver mis logros") + "</a></li>" +
      '<li><a href="#/concept/' + esc(L.id) + (ENV.kind === "review" ? "/review" : "") + '/print">' + L2("Printable lesson", "Lección para imprimir") + "</a></li>" +
      "</ul></details>";
    return prog + main + more;
  }

  var ui = {
    /** HTML for the end panel (synchronous placeholders, filled by after()). env: { lang, path, teacher, kind, cards: [card ids] } */
    end: function (L, env) {
      ENV = Object.assign({}, env, { lesson: L });
      return '<section class="sk" id="sk-root" aria-labelledby="sk-h" data-sk-lesson="' + esc(L.id) + '"><p class="sl2-small">' + L2("Loading…", "Cargando…") + "</p></section>" +
        '<section class="sk-next" id="sk-next" aria-label="' + L2("What's next", "Qué sigue") + '"></section><p class="sr" role="status" aria-live="polite" id="sk-live"></p>';
    },
    after: function () { return draw(); },
    core: core
  };
  function draw(focus) {
    if (!ENV || !ENV.lesson) return Promise.resolve();
    var L = ENV.lesson, api = root.SLLearn || null;
    return Promise.all([bank(L.id), badges(), api && api.ready ? api.ready : Promise.resolve(null)]).then(function (v) {
      var B = v[0], G = v[1], el = root.document.getElementById("sk-root"), nx = root.document.getElementById("sk-next");
      if (!el || el.getAttribute("data-sk-lesson") !== L.id) return;
      if (B) el.innerHTML = challengeHtml(L, B, G); else el.remove();
      var nav = nextLesson(api && api.manifest, L.id);
      var nl = nav.next && api ? api.lesson(nav.next.lesson) : Promise.resolve(null);
      return nl.then(function (NL) {
        var opens = null;
        try { if (nav.next && NL && root.SL2 && api.firstMeetings && !(api.ctx && (api.ctx().teacher || api.ctx().preview))) { var d = api.firstMeetings(root.SL2.group())[nav.next.lesson + "@" + nav.next.key]; if (d && d > today()) opens = d; } } catch (e) {}
        if (nx) nx.innerHTML = nextHtml(L, G, nav, NL, opens);
        if (focus) { var f = root.document.getElementById(focus); if (f) f.focus(); }
      });
    });
  }
  function say(t) { var l = root.document.getElementById("sk-live"); if (l) { l.textContent = ""; later(function () { l.textContent = t; }); } }
  var later = function (f) { (root.requestAnimationFrame || function (g) { g(); })(f); };
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-sk-act]") : null; if (!t || !ENV || !ENV.lesson) return;
    var L = ENV.lesson, id = L.id, st = UI[id] || (UI[id] = { mode: "summary" }), act = t.getAttribute("data-sk-act");
    bank(id).then(function (B) {
      if (!B) return;
      var r = rec(id);
      if (act === "start" || act === "next") {
        // A new round on Start, when none is open, or when the pathway changed since the round began.
        if (act === "start" || !r.run || r.run.path !== (ENV.path === "col" ? "col" : "hs")) r = startRun(r, ENV.path);
        put(id, r); var q = nextQuestion(B, r, ENV.path);
        if (!q) { UI[id] = { mode: "round" }; return draw("sk-h").then(function () { say(L2("Round complete.", "Ronda completa.")); }); }
        UI[id] = { mode: "q", qid: q }; return draw("sk-h").then(function () { var lg = root.document.querySelector(".sk-q legend"); if (lg) { lg.setAttribute("tabindex", "-1"); lg.focus(); } });
      }
      if (act === "finish") { UI[id] = { mode: "summary" }; return draw("sk-h"); }
      if (act === "check") {
        var fs = root.document.querySelector('.sk-q[data-sk-q="' + st.qid + '"]'), q2 = arr(B.questions).filter(function (x) { return x.id === st.qid; })[0];
        var chosen = fs ? Array.prototype.map.call(fs.querySelectorAll("input:checked"), function (x) { return x.value; }) : [];
        if (!chosen.length) { st.msg = L2("Choose an answer first.", "Primero elige una respuesta."); return draw(); }
        var right = isRight(q2, chosen), before = r.score, res = answer(B, r, st.qid, right, today());
        put(id, res.rec);
        UI[id] = { mode: "fb", qid: st.qid, chosen: chosen, right: right, res: res, before: before };
        return draw(res.earned.length ? "sk-ms-h" : "sk-fb").then(function () { say((right ? L2("Correct. ", "Correcto. ") : L2("Not quite. ", "Todavía no. ")) + "SkillScore " + res.score + "."); });
      }
    });
  });
  /* ---------- My Learning Journey (on My Achievements): concept lessons this viewer can open ----------
     Three kinds of progress are kept apart: viewing a lesson, conceptual proficiency (SkillScore) and speaking performance
     (assessed by the instructor in class and Canvas, never here). Only lessons the viewer may open are listed, so students
     see nothing until Mr. Bennett approves lessons. */
  // Phase C: Communication Essentials = every Unit 1 lesson badge on this pathway + 80% on the Unit 1 practice quiz.
  function unitLine(earned, total) {
    var R = root.SLUnitReview, U = R && R.ui ? R.ui.records() : { units: {} }, u = R ? R.core.readUnits((U.units || {})["1"])[ENV.path === "col" ? "col" : "hs"] : {}, best = typeof u.best === "number" ? u.best : 0;   // per pathway (Phase C review)
    var ok = earned === total && total > 0 && best >= 80;
    return '<span class="sl2-small">' + (ok ? "★ " + L2("Communication Essentials earned", "Fundamentos de la comunicación obtenido") : "☆ " + L2("Communication Essentials: every lesson badge and 80% on the practice quiz (best so far " + best + "%)", "Fundamentos de la comunicación: todas las insignias y 80 % en la prueba de práctica (mejor hasta ahora " + best + " %)")) +
      ' · <a href="#/review/u1">' + L2("Module 1 Review", "Repaso del Módulo 1") + "</a>. " + L2("A conceptual achievement, not a formal assessment grade or a speaking result.", "Un logro conceptual, no una calificación formal ni un resultado oral.") + "</span>";
  }
  ui.journey = function (lang) {
    var el = root.document.getElementById("sk-journey"), api = root.SLLearn; if (!el || !api || !api.ready) return Promise.resolve();
    ENV = Object.assign({}, ENV || {}, { lang: lang || (ENV && ENV.lang) || "en", path: (root.SL2 && root.SL2.path && root.SL2.path() === "col") ? "col" : "hs" });
    return api.ready.then(function () {
      var units = [1], rows = [];
      units.forEach(function (u) {
        var list = arr(api.manifest && api.manifest.placements).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + u + "-") === 0 && !p.awaiting; })
          .sort(function (a, b) { return keyOrder(a.key) - keyOrder(b.key); });
        var seen = {}; list = list.filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; });
        rows = rows.concat(list.map(function (p) { return { u: u, p: p }; }));
      });
      return Promise.all([badges()].concat(rows.map(function (x) { return api.lesson(x.p.lesson); })).concat(rows.map(function (x) { return bank(x.p.lesson); }))).then(function (v) {
        var G = v[0], Ls = v.slice(1, 1 + rows.length), Bs = v.slice(1 + rows.length);
        var shown = rows.map(function (x, i) { return { u: x.u, p: x.p, L: Ls[i], B: Bs[i] }; }).filter(function (x) { return x.L; });
        if (!shown.length) { el.hidden = true; el.innerHTML = ""; return; }
        var earned = 0, tr = shown.map(function (x) {
          var r = rec(x.L.id), s = x.B ? status(x.B, r, ENV.path) : null, b = badgeOf(x.L.id, G), pr = api.placementRecord ? api.placementRecord(x.L.id + "@" + x.p.key) : null;
          var tk = s || track(null, r, ENV.path); if (tk.badge) earned++;
          var miss = s && r.seen.length ? s.objectives.filter(function (o) { return o.essential && !o.shown; }).length : 0;
          return "<tr><th scope=\"row\"><a href=\"#/concept/" + esc(x.L.id) + "\">" + esc(tx(x.L.title)) + "</a></th>" +
            "<td>" + (pr && pr.finished ? "✓ " + L2("All cards", "Todas las tarjetas") : pr && pr.viewed ? L2("Started", "Empezada") : "—") + "</td>" +
            "<td>" + (!x.B ? '<span class="sl2-small">' + L2("Challenge coming", "Desafío próximamente") + "</span>" : r.seen.length ? "<b>" + s.score + "</b> · " + esc(lvl(s.level)) + (s.best > s.score ? '<br><span class="sl2-small">' + L2("Highest ", "Más alto ") + s.best + "</span>" : "") : L2("Not started", "Sin empezar")) + "</td>" +
            "<td>" + (b ? (tk.badge ? "★ " + esc(tx(b.name)) + (tk.mastery ? " · " + L2("Conceptual Mastery", "Dominio conceptual") : tk.advanced ? " · " + L2("Advanced", "Avanzado") : "") : '<span class="sl2-small">☆ ' + esc(tx(b.name)) + "</span>") : "—") + "</td>" +
            "<td>" + (miss ? '<a href="#/concept/' + esc(x.L.id) + '">' + L2("Review: " + miss + " idea(s) not shown yet", "Repaso: " + miss + " idea(s) aún sin demostrar") + "</a>" : "") + "</td></tr>";
        }).join("");
        el.hidden = false;
        el.innerHTML = '<h2 class="sl2-h2" id="sk-journey-h">' + L2("My Learning Journey", "Mi recorrido de aprendizaje") + "</h2>" +
          '<p class="sl2-small">' + L2("Three different things, kept apart: viewing a lesson, showing you understand its concepts (SkillScore and lesson badges), and speaking performances, which your teacher assesses in class and in Canvas, not here.",
            "Tres cosas distintas, por separado: ver una lección, demostrar que comprendes sus conceptos (SkillScore e insignias de lección) y las presentaciones orales, que tu profesor evalúa en clase y en Canvas, no aquí.") + "</p>" +
          '<p><b>' + L2("Module 1 lesson badges: " + earned + " of " + shown.length, "Insignias de lección del módulo 1: " + earned + " de " + shown.length) + "</b> · " +
          unitLine(earned, shown.length) + "</p>" +
          '<div class="sl2-tablewrap"><table class="sl2-table"><caption class="sr">' + L2("Module 1 concept lessons", "Lecciones de concepto del módulo 1") + '</caption><thead><tr><th scope="col">' + L2("Lesson", "Lección") + '</th><th scope="col">' + L2("Viewed", "Vista") +
          '</th><th scope="col">SkillScore</th><th scope="col">' + L2("Lesson badge", "Insignia de lección") + '</th><th scope="col">' + L2("Suggested review", "Repaso sugerido") + "</th></tr></thead><tbody>" + tr + "</tbody></table></div>" +
          '<p class="sl2-small">' + L2("SkillScore is practice, not a grade. It is saved only in this browser; clearing browser data removes it unless you back up your progress.", "SkillScore es práctica, no una calificación. Se guarda solo en este navegador; si borras los datos del navegador se pierde, salvo que copies tu progreso.") + "</p>";
      });
    });
  };
  // Phase C: the Unit Review reads lesson records and banks through these (same storage rules as the Challenge).
  ui.records = function () { return loadAll(); };
  ui.bank = bank;
  ui.memoryMode = memoryMode;
  root.SLSkill.ui = ui;
  root.SLSkill.bankNow = function (id) { return NOW[id] || null; };
  // On a fresh load of My Achievements the page is drawn before this file loads: fill the journey now.
  if (root.document.getElementById("sk-journey")) ui.journey(/^es/.test(root.document.documentElement.lang || "") ? "es" : "en");
})(typeof window !== "undefined" ? window : this);
