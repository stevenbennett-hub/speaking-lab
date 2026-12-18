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
  // Finding 010 (Nov 29): override = { hs, col } dates of a teacher-authorized advancement on that pathway (no reason, no name).
  function emptyRecord() { return { score: 0, best: 0, badge: null, advanced: null, mastery: null, seen: [], right: [], runs: 0, run: null, updated: null, col: null, override: null, alt: null }; }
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
    var ov = raw.override;
    r.override = ov && typeof ov === "object" && (isDate(ov.hs) || isDate(ov.col)) ? { hs: isDate(ov.hs) ? ov.hs : null, col: isDate(ov.col) ? ov.col : null } : null;
    // Finding 019: completion of a teacher-authorized alternative assessment (dates only, per pathway; never a reason).
    var al = raw.alt;
    r.alt = al && typeof al === "object" && (isDate(al.hs) || isDate(al.col)) ? { hs: isDate(al.hs) ? al.hs : null, col: isDate(al.col) ? al.col : null } : null;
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

  /* ---------- Finding 010 (Mr. Bennett, Nov 29, 2026): proficiency-based lesson completion (pure) ----------
     A lesson with a SkillScore bank is complete when this pathway's track reached 80 (the lesson badge date), or, on the
     college pathway, when the badge was earned on the high school pathway and kept (never relocked), or when a teacher
     authorized advancement on this pathway (override date). Cards finished (speakup-learn-v1 "finished") is a separate
     fact: it never completes the lesson by itself. Scores never fall and dates are never removed, so a completed lesson
     never locks again. Practice is formative: nothing here is a grade or reaches Canvas. */
  function gate(B, rec, path) {
    path = path === "col" ? "col" : "hs";
    if (!B) return { required: false, met: true, by: null, on: null, score: 0, best: 0, need: CONFIG.proficient };
    var t = track(B, rec, path), hs = track(B, rec, "hs"), ov = rec.override && rec.override[path];
    var al = rec.alt && rec.alt[path];
    var by = t.badge ? "score" : al ? "alternative" : path === "col" && hs.badge ? "kept" : ov ? "override" : null;
    // Finding 014 (Nov 29): advancement (met/by) and proficiency are separate facts. proficient = this pathway's own badge
    // date; authorized = the teacher's date on this pathway (kept even after proficiency, as history); hsEarned = the high
    // school badge date seen from the college pathway (earned and kept, never college evidence).
    return { required: true, met: !!by, by: by, on: by === "score" ? t.badge : by === "alternative" ? al : by === "kept" ? hs.badge : by === "override" ? ov : null, score: t.score, best: t.best, need: CONFIG.proficient,
      proficient: t.badge || null, authorized: ov || null, alternative: al || null, hsEarned: path === "col" ? hs.badge || null : null };
  }
  /** Finding 014: one lesson's standing on a pathway, from its gate and whether every card was reached (speakup-learn-v1).
      "proficient" (SkillScore 80 on this pathway) · "authorized" (a teacher allowed advancement; proficiency not shown) ·
      "hs-kept" (college pathway moving on with a high school result; college proficiency pending) · "pending" (cards
      finished, proficiency pending) · "open" (in progress or not started). Advancement ≠ proficiency ≠ cards finished. */
  function standing(g, finished) {
    // D-014: a third argument says whether the lesson was started (viewed), so "open" splits into Ready to learn /
    // Learning in progress. Two-argument callers keep their earlier results.
    var started = arguments.length > 2 ? !!arguments[2] : null;
    var notDone = finished ? "finished" : started ? "started" : "open";
    if (!g || !g.required) return notDone;
    if (g.proficient) return "proficient";
    if (g.by === "alternative") return "alternative";   // Finding 019: completed an authorized alternative assessment
    if (g.by === "override") return "authorized";
    if (g.by === "kept") return "hs-kept";
    return finished ? "pending" : notDone;
  }
  var STANDING = {
    // D-014 (Mr. Bennett, Nov 29): student-centered progress descriptions. Spanish uses "competencia" for proficiency
    // (D-014 terminology; pending fluent review, docs/learn/TERMINOLOGY.md).
    proficient: ["Proficiency demonstrated — SkillScore 80 or higher", "Competencia demostrada: SkillScore 80 o más"],
    // Dec 7, 2026 (Mr. Bennett, 20:38, accepted): "Teacher-authorized completion — proficiency pending" replaces D-014's
    // "…advancement…" (nothing is unlocked since TA6.1 D1). Spanish: machine draft, fluent review pending.
    authorized: ["Teacher-authorized completion — proficiency pending", "Completada con autorización del profesor: competencia pendiente"],
    alternative: ["Alternative assessment completed", "Evaluación alternativa completada"],
    "hs-kept": ["Moving on with your high school result — college proficiency pending", "Avanzas con tu resultado de preparatoria: competencia universitaria pendiente"],
    pending: ["Learning cards completed — practice remaining", "Tarjetas de aprendizaje completadas: falta la práctica"],
    finished: ["Learning cards completed", "Tarjetas de aprendizaje completadas"],
    started: ["Learning in progress", "Aprendizaje en progreso"],
    open: ["Ready to learn", "Listo para aprender"]
  };
  function standingLabel(st, lang) { var v = STANDING[st] || STANDING.open; return lang === "es" ? v[1] : v[0]; }
  /** Record a teacher-authorized advancement (date only) on a pathway. Returns a new record. */
  /** Finding 019: record completion of a teacher-authorized alternative assessment (date only) on a pathway. No badge. */
  function withAlternative(rec, path, today) {
    var r = copy(rec); r.alt = r.alt || { hs: null, col: null }; var k = path === "col" ? "col" : "hs";
    if (!r.alt[k]) r.alt[k] = today; return r;
  }
  function withOverride(rec, path, today) {
    var r = copy(rec); r.override = r.override || { hs: null, col: null }; var k = path === "col" ? "col" : "hs";
    if (!r.override[k]) r.override[k] = today; return r;
  }

  /* ---------- continuous navigation (pure) ---------- */
  var keyOrder = function (k) { var m = /^w(\d\d)d([1-5])$/.exec(k || ""); return m ? Number(m[1]) * 10 + Number(m[2]) : 9999; };
  /** The lesson after lessonId in its unit, from the manifest's first ("initial") placements in class order. Review and
      Extended Learning placements are never "next". Returns { unit, index, total, lessons, next: {lesson, key}|null, unitEnd }. */
  function nextLesson(manifest, lessonId) {
    var unit = (/^u(\d)-/.exec(lessonId || "") || [])[1];
    if (!unit) return { unit: null, index: -1, total: 0, lessons: [], next: null, unitEnd: false };
    var seen = {}, list = arr(manifest && manifest.placements).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + unit + "-") === 0 && !p.awaiting; })
      .sort(function (a, b) { return keyOrder(a.key) - keyOrder(b.key) || (a.order || 0) - (b.order || 0); })
      .filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; });
    var i = -1; list.forEach(function (p, j) { if (p.lesson === lessonId) i = j; });
    var nx = i >= 0 && i + 1 < list.length ? { lesson: list[i + 1].lesson, key: list[i + 1].key } : null;
    var pv = i > 0 ? { lesson: list[i - 1].lesson, key: list[i - 1].key } : null;
    return { unit: Number(unit), index: i, total: list.length, lessons: list.map(function (p) { return p.lesson; }), next: nx, prev: pv, unitEnd: i >= 0 && !nx };
  }

  /** G3 (Mr. Bennett, Dec 1, 2026): when a bank gains objectives after a student's badge (B.expanded), the new objectives are
      additional practice: the earlier badge, completion and progress never change and the lesson is never relocked (gate() reads
      the stored badge date). Shown only to a student whose badge predates the expansion and who has not yet shown every new
      objective. Pure; stores nothing. */
  function expandedHtml(B, s, lang) {
    var X = B && B.expanded, badge = s && (s.badge || (s.hsKept && s.hsKept.badge));
    if (!X || !badge || !X.date || badge >= X.date || !X.note) return "";
    var pending = arr(s.objectives).filter(function (o) { return arr(X.objectives).indexOf(o.id) >= 0 && !o.shown; });
    if (!pending.length) return "";
    var t = String(lang === "es" ? X.note.es : X.note.en).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
    return '<p class="sl2-small sk-expanded" role="note">' + t + "</p>";
  }
  var core = { expandedHtml: expandedHtml, CONFIG: CONFIG, validateBank: validateBank, emptyRecord: emptyRecord, readRecord: readRecord, startRun: startRun,
    nextQuestion: nextQuestion, answer: answer, isRight: isRight, status: status, levelOf: levelOf, cap: cap, evidenceCap: evidenceCap, track: track, nextLesson: nextLesson, optionOrder: optionOrder, essentials: essentials, gate: gate, withOverride: withOverride, withAlternative: withAlternative, standing: standing, standingLabel: standingLabel };
  root.SLSkill = { core: core };
  core.cardState = cardState;   // TA1-23 (hoisted function declaration below; pure)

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
  /* Morning review (Nov 29): a SkillScore that fails to load must never become an unexplained bypass. A file that is
     absent (404: no Challenge, e.g. the production filter removed a draft) means "no gate"; a network failure, a server
     error or an invalid bank for a lesson that lesson-badges.json lists is an error: the next lesson waits with a
     recoverable message (Try again) or an explicit teacher authorization. ERR holds ids only, in page memory. */
  var ERR = {}, LISTED = null, BADGES_ERR = false;
  var getS = function (url) { return root.fetch(url, { cache: "no-cache" }).then(function (r) { if (r.status === 404) return { absent: true }; if (!r.ok) return { error: true }; return r.json().then(function (j) { return { data: j }; }, function () { return { error: true }; }); }, function () { return { error: true }; }); };
  // TA6.2 (Dec 2): a bank is requested only for a lesson the badge list names. Lessons without a Challenge (the orientation)
  // or whose bank this site does not carry are answered "no bank" without a request that would fail.
  function bank(id) { return BANKS[id] || (BANKS[id] = badges().then(function () {
    if (LISTED && !LISTED[id] && !BADGES_ERR) { NOW[id] = null; return null; }
    return getS("data/learn/skills/" + id + ".json").then(function (x) {
      var B = x.data && !validateBank(x.data).length ? x.data : null; NOW[id] = B;
      if (B) delete ERR[id]; else if (x.error || (x.data && !B)) ERR[id] = true;
      return B; }); })); }
  /** Retry a bank that failed (the student's "Try again"): forgets the failed request and loads it again. */
  function retryBank(id) { delete BANKS[id]; delete ERR[id]; delete NOW[id]; if (BADGES_ERR) { BADGES = null; BADGES_ERR = false; } return badges().then(function () { return bank(id); }).then(function (B) { changed(id); return B; }); }
  /** Nov 28 (finding 004): a narration control from learn.js (the one player); nothing when no recording exists. */
  function nr(id, subject) { var h = root.SLLearn && root.SLLearn.narrHook; return h ? h(id, "mini", { subject: subject }) || "" : ""; }
  function badges() { return BADGES || (BADGES = getS("data/lesson-badges.json").then(function (x) {
    var G = x.data && Array.isArray(x.data.badges) ? x.data : null; BADGES_ERR = !G && !x.absent;
    LISTED = {}; arr(G && G.badges).forEach(function (b) { LISTED[b.lesson] = 1; });
    return G || { badges: [] }; })); }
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
  var LEVEL = { developing: ["Still developing", "En desarrollo"], proficient: ["Proficient", "Nivel competente"], advanced: ["Advanced", "Nivel avanzado"], mastery: ["Conceptual Mastery", "Dominio conceptual"] };   // D-014 Spanish terms (pending fluent review)
  var lvl = function (k) { return L2(LEVEL[k][0], LEVEL[k][1]); };

  function cardIndex(cardId) { var i = (ENV.cards || []).indexOf(cardId); return i; }
  function reviewLink(cardId, withHeading) {
    var i = cardIndex(cardId); if (i < 0) return "";
    var h = withHeading && ENV.headings && ENV.headings[i] ? ": " + esc(ENV.headings[i]) : "";
    return '<button type="button" class="linkbtn" data-lr-go="' + i + '">' + L2("Revisit card ", "Repasa la tarjeta ") + (i + 1) + h + "</button>";
  }
  /* Finding 010: targeted review below 80. The record keeps question ids only (never the choices), so the review is
     targeted by what the student demonstrated: essential objectives not shown yet and questions missed, each with the card
     that teaches it. Revisiting a card never changes the SkillScore record. */
  function reviewPlan(B, r, s) {
    var Q = {}; arr(B.questions).forEach(function (q) { Q[q.id] = q; });
    var missed = {}; r.seen.forEach(function (id) { var q = Q[id]; if (q && r.right.indexOf(id) < 0 && pick(q, ENV.path)) (missed[q.objective] = missed[q.objective] || []).push(q); });
    return s.objectives.filter(function (o) { return o.essential && (!o.shown || missed[o.id]); }).map(function (o) {
      var m = missed[o.id] || []; return { o: o, card: m.length ? m[m.length - 1].review : o.card, missed: m.length };
    });
  }
  function reviewHtml(B, r, s) {
    var plan = reviewPlan(B, r, s).filter(function (x) { return x.card && cardIndex(x.card) >= 0; }); if (!plan.length) return "";
    return '<div class="sk-review"><h3 class="sk-rh">' + L2("Review before you practice again", "Repasa antes de volver a practicar") + "</h3><ul>" + plan.map(function (x) {
      var why = x.missed ? (x.missed === 1 ? L2("You missed a question about this idea.", "Fallaste una pregunta sobre esta idea.") : L2("You missed " + x.missed + " questions about this idea.", "Fallaste " + x.missed + " preguntas sobre esta idea."))
        : L2("Not shown yet.", "Aún no demostrado.");
      return "<li><p><b>" + esc(tx(x.o)) + '</b> <span class="sl2-small">' + why + "</span></p><p>" + reviewLink(x.card, true) + "</p></li>";
    }).join("") + '</ul><p class="sl2-small">' + L2("Your SkillScore and your place in the challenge are saved while you review. Each card has a button to come back here.",
      "Tu SkillScore y tu lugar en el desafío se guardan mientras repasas. Cada tarjeta tiene un botón para volver aquí.") + "</p></div>";
  }
  /** The proficiency ladder (stated before the first question and kept in view): 80 required, 90 and 100 optional. */
  function ladderHtml(s, started) {
    var rows = [[CONFIG.proficient, L2("Proficient", "Nivel competente"), L2("optional mastery goal", "meta opcional de dominio"), s.badge || s.hsKept],
      [CONFIG.advanced, L2("Advanced", "Nivel avanzado"), L2("optional", "opcional"), s.advanced], [CONFIG.mastery, L2("Conceptual Mastery", "Dominio conceptual"), L2("optional", "opcional"), s.mastery]];
    return '<ol class="sk-ladder" aria-label="' + L2("SkillScore goals", "Metas de SkillScore") + '">' + rows.map(function (x, k) {
      return '<li class="' + (k === 0 ? "is-req" : "is-opt") + (x[3] ? " is-done" : "") + '"><span class="sk-lnum">' + x[0] + '</span> <span><b>' + x[1] + "</b> · " + x[2] +
        (x[3] ? ' <span class="sr">' + L2("(reached)", "(alcanzado)") + '</span><span aria-hidden="true"> ✓</span>' : "") + "</span></li>"; }).join("") + "</ol>";
  }
  function badgeOf(id, G) { return arr(G && G.badges).filter(function (b) { return b.lesson === id; })[0] || null; }
  // r = a status() object (this pathway's track). Phase C: a badge earned on the high school pathway stays earned and is
  // shown as such on the college pathway, which asks for its own evidence (s.hsKept).
  /** Phase C: the note that a high school badge is kept on the college pathway (also used by the TA1-23 card). */
  function keptHtml(r) { return r && r.hsKept ? '<p class="sl2-small sk-kept">' + L2("Earned on the high school pathway (" + esc(fmtDate(r.hsKept.badge)) + ") and kept. The college pathway adds an objective: show it to earn your college score of 80.",
      "Obtenida en el nivel de preparatoria (" + esc(fmtDate(r.hsKept.badge)) + ") y conservada. El nivel universitario agrega un objetivo: demuéstralo para llegar a 80 en ese nivel.") + "</p>" : ""; }
  function badgeHtml(b, r) {
    if (!b) return "";
    var kept = r.hsKept ? '<p class="sl2-small sk-kept">' + L2("Earned on the high school pathway (" + esc(fmtDate(r.hsKept.badge)) + ") and kept. The college pathway adds an objective: show it to earn your college score of 80.",
      "Obtenida en el nivel de preparatoria (" + esc(fmtDate(r.hsKept.badge)) + ") y conservada. El nivel universitario agrega un objetivo: demuéstralo para llegar a 80 en ese nivel.") + "</p>" : "";
    var marks = [r.advanced ? L2("Advanced", "Nivel avanzado") : "", r.mastery ? L2("Conceptual Mastery", "Dominio conceptual") : ""].filter(Boolean);
    var rcm = root.SLRecognition && root.SLRecognition.on() ? '<div class="rc-wrapup">' + root.SLRecognition.emblem(root.SLRecognition.levelOf(r), ENV && ENV.lang) + "</div>" : "";   // TA1-18 prototype
    return kept + rcm + '<div class="sk-badge' + (r.badge ? " is-earned" : "") + '"><span class="sk-glyph" aria-hidden="true">' + (r.badge ? "★" : "☆") + "</span><div><p class=\"sk-bname\">" + esc(tx(b.name)) +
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
  /* Nov 29, 2026 (Mr. Bennett): an original Wyandotte Bulldog in a red and black letterman jacket with a W, drawn with SVG
     shapes only (no external art, fonts or paid media). Poses: 80 thumbs-up, 90 arms up with stars, 100 trophy overhead.
     Transparent background; decorative (aria-hidden): the words of each celebration carry the meaning. */
  function bulldogSvg(pose) {
    var fur = "#D8A46A", shade = "#B07A43", muzzle = "#F4E1C6", ink = "#24170F", red = "#C8102E", redDark = "#8E0B20", black = "#161616", white = "#FFFFFF", gold = "#F2B705", goldDark = "#8F6400", tongue = "#E0646A";
    var S = ' stroke="' + ink + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
    function sleeve(d, cx, cy, rot) {
      return '<path d="' + d + '" fill="' + black + '"' + S + '/><g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')"><rect x="-14" y="-7" width="28" height="5" fill="' + white + '"/><rect x="-14" y="1" width="28" height="5" fill="' + red + '"/></g>';
    }
    function paw(x, y, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fur + '"' + S + '/><path d="M' + (x - r * .42) + ' ' + (y - r * .5) + ' v' + r * .55 + ' M' + x + ' ' + (y - r * .62) + ' v' + r * .62 + ' M' + (x + r * .42) + ' ' + (y - r * .5) + ' v' + r * .55 + '" stroke="' + shade + '" stroke-width="2.2" stroke-linecap="round"/>';
    }
    var back = "", front = "";
    if (pose === "badge") {
      front = '<g class="bd-arm-rest">' + sleeve("M58 196 q-22 26 -16 62 l24 2 q-2 -30 14 -52z", 52, 252, 6) + paw(54, 270, 15) + "</g>";
      front += '<g class="bd-arm-up"><g class="bd-thumbarm">' + sleeve("M178 198 q34 2 40 -30 l-24 -8 q-4 16 -22 18z", 212, 162, -70) +
        '<g transform="translate(214 140)"><rect x="-15" y="-8" width="30" height="27" rx="11" fill="' + fur + '"' + S + '/>' +
        '<rect class="bd-thumb" x="-7" y="-34" width="14" height="30" rx="7" fill="' + fur + '"' + S + '/><path d="M-12 4 h20 M-12 11 h20" stroke="' + shade + '" stroke-width="2.2" stroke-linecap="round"/></g></g></g>';
    } else if (pose === "advanced") {
      back = '<g class="bd-arm-l">' + sleeve("M62 196 q-36 -10 -42 -62 l26 -4 q4 34 26 40z", 32, 140, 78) + paw(30, 120, 16) + "</g>" +
        '<g class="bd-arm-r">' + sleeve("M178 196 q36 -10 42 -62 l-26 -4 q-4 34 -26 40z", 208, 140, -78) + paw(210, 120, 16) + "</g>";
    } else if (pose !== "mastery") {
      // Finding 015 (Nov 29): Duke's everyday poses (welcome, tip, encourage, journal, breathe, prepare, module), drawn
      // from the same parts so the character stays consistent. Prototype art until original artwork is supplied.
      var rest = function (side) { return side === "l" ? '<g class="bd-arm-rest">' + sleeve("M58 196 q-22 26 -16 62 l24 2 q-2 -30 14 -52z", 52, 252, 6) + paw(54, 270, 15) + "</g>"
        : '<g class="bd-arm-rest">' + sleeve("M186 198 q20 24 16 60 l-20 2 q2 -28 -8 -48z", 192, 252, -6) + paw(190, 270, 15) + "</g>"; };
      var raise = '<g class="bd-arm-wave">' + sleeve("M178 198 q34 -4 40 -44 l-26 -6 q-4 26 -22 30z", 208, 160, -78) + paw(206, 140, 16) + "</g>";
      if (pose === "welcome") { front = rest("l") + raise; }
      else if (pose === "tip") {
        front = rest("l") + raise;
        front += '<g class="bd-idea" transform="translate(222 26) scale(.9)"><path d="M0 -26 q16 0 16 16 q0 9 -7 15 v8 h-18 v-8 q-7 -6 -7 -15 q0 -16 16 -16z" fill="' + gold + '" stroke="' + goldDark + '" stroke-width="3"/>' +
          '<rect x="-8" y="13" width="16" height="6" rx="2" fill="' + goldDark + '"/><path d="M-24 -30 l-6 -6 M24 -30 l6 -6 M0 -36 v-8" stroke="' + goldDark + '" stroke-width="3" stroke-linecap="round"/></g>';
      } else if (pose === "journal" || pose === "prepare") {
        // holding a journal (or a note card) in both paws, in front of the jacket
        front = '<g class="bd-hold">' + sleeve("M60 198 q-6 34 30 50 l10 -20 q-20 -8 -18 -30z", 74, 236, 40) + sleeve("M180 198 q6 34 -30 50 l-10 -20 q20 -8 18 -30z", 166, 236, -40) +
          (pose === "journal" ? '<g transform="translate(120 238)"><rect x="-38" y="-26" width="76" height="52" rx="5" fill="' + white + '" stroke="' + ink + '" stroke-width="3.5"/><path d="M0 -26 v52" stroke="' + ink + '" stroke-width="2.5"/>' +
              '<path d="M-30 -12 h22 M-30 -2 h22 M-30 8 h16 M8 -12 h22 M8 -2 h22 M8 8 h16" stroke="' + shade + '" stroke-width="2.4" stroke-linecap="round"/></g>'
            : '<g transform="translate(120 236) rotate(-4)"><rect x="-40" y="-24" width="80" height="48" rx="4" fill="' + white + '" stroke="' + ink + '" stroke-width="3.5"/><path d="M-32 -12 h40 M-32 0 h52 M-32 12 h30" stroke="' + red + '" stroke-width="3" stroke-linecap="round"/></g>') +
          paw(98, 250, 13) + paw(142, 250, 13) + "</g>";
      } else if (pose === "module") {
        front = rest("l") + '<g class="bd-arm-wave">' + sleeve("M178 198 q34 -4 40 -44 l-26 -6 q-4 26 -22 30z", 208, 160, -78) + paw(206, 140, 16) + "</g>" +
          '<g class="bd-pennant" transform="translate(206 140)"><path d="M0 0 v-96" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/><path d="M2 -94 l58 16 l-58 18z" fill="' + red + '" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M14 -80 l6 6 l12 -12" stroke="' + white + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
      } else {   // encourage and breathe (eyes closed): calm, both paws resting
        front = rest("l") + rest("r");
      }
    } else {
      // 100: the arms go up behind the head and hold a championship trophy overhead.
      back = '<g class="bd-lift">' + sleeve("M60 198 q-34 -40 -18 -140 q4 -40 12 -66 l26 4 q-8 26 -10 64 q-6 76 14 132z", 58, -2, 80) +
        sleeve("M180 198 q34 -40 18 -140 q-4 -40 -12 -66 l-26 4 q8 26 10 64 q6 76 -14 132z", 182, -2, -80) + "</g>";
      front = '<g class="bd-lift bd-trophy"><g transform="translate(120 -6)">' +
        '<path d="M-44 -62 h88 v16 q0 46 -44 54 q-44 -8 -44 -54z" fill="' + gold + '" stroke="' + goldDark + '" stroke-width="3.5"/>' +
        '<path d="M-44 -50 q-24 -2 -24 18 q2 20 28 20 M44 -50 q24 -2 24 18 q-2 20 -28 20" fill="none" stroke="' + goldDark + '" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="-8" y="8" width="16" height="16" fill="' + gold + '" stroke="' + goldDark + '" stroke-width="3"/><rect x="-30" y="22" width="60" height="14" rx="4" fill="' + black + '"/>' +
        '<path d="M0 -50 l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1z" fill="' + white + '" opacity=".92"/>' +
        '<path class="bd-glint" d="M-30 -52 q-4 20 6 34" stroke="' + white + '" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/>' +
        paw(-62, -18, 15) + paw(62, -18, 15) + "</g></g>";
    }
    var stars = pose === "advanced" ? '<g class="bd-stars">' + [[24, 64, 1.1], [218, 52, 1.3], [26, 206, .8], [222, 214, .9], [120, 2, 1.1], [70, 14, .7], [176, 10, .7]].map(function (s, i) {
        return '<g transform="translate(' + s[0] + ' ' + s[1] + ') scale(' + s[2] + ')"><path class="bd-star bd-star' + i + '" d="M0 -14 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="' + gold + '" stroke="' + goldDark + '" stroke-width="2" stroke-linejoin="round"/></g>'; }).join("") + "</g>" : "";
    var open = pose === "advanced" || pose === "mastery" || pose === "welcome" || pose === "module", closed = pose === "breathe";
    var head = '<g class="bd-head">' +
      // rose ears: small folded flaps at the top corners
      '<path d="M60 70 q-30 -18 -36 8 q16 -2 30 12z M180 70 q30 -18 36 8 q-16 -2 -30 12z" fill="' + shade + '"' + S + '/>' +
      // broad head, flat top, heavy cheeks
      '<path d="M120 34 q70 0 78 50 q6 34 -8 56 q12 22 -6 36 q-20 14 -44 4 q-10 8 -20 8 q-10 0 -20 -8 q-24 10 -44 -4 q-18 -14 -6 -36 q-14 -22 -8 -56 q8 -50 78 -50z" fill="' + fur + '"' + S + '/>' +
      // white blaze from the forehead to the muzzle (a classic bulldog marking)
      '<path d="M110 40 q10 -5 20 0 l6 52 q-16 8 -32 0z" fill="' + muzzle + '"/>' +
      // forehead and nose-bridge wrinkles
      '<path d="M98 56 q22 -10 44 0 M104 66 q16 -7 32 0 M112 88 q8 -4 16 0" stroke="' + shade + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      // eyes (wide set, friendly) and brows
      (closed ? '<path d="M72 96 q12 10 24 0 M144 96 q12 10 24 0" stroke="' + ink + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
        : '<ellipse cx="84" cy="94" rx="12" ry="13" fill="' + white + '"' + S + '/><ellipse cx="156" cy="94" rx="12" ry="13" fill="' + white + '"' + S + '/>' +
      '<circle cx="86" cy="96" r="7.5" fill="' + ink + '"/><circle cx="154" cy="96" r="7.5" fill="' + ink + '"/><circle cx="88.5" cy="93" r="2.6" fill="' + white + '"/><circle cx="156.5" cy="93" r="2.6" fill="' + white + '"/>') +
      '<path d="M70 ' + (open ? 76 : 80) + ' q12 -8 26 -2 M144 ' + (open ? 74 : 78) + ' q14 -6 26 2" stroke="' + ink + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      // short muzzle pad
      '<path d="M78 136 q-6 -36 42 -36 q48 0 42 36 q-4 26 -24 32 q-10 6 -18 6 q-8 0 -18 -6 q-20 -6 -24 -32z" fill="' + muzzle + '"' + S + '/>' +
      // big flat nose
      '<path d="M100 104 q20 -10 40 0 q4 14 -10 20 q-10 5 -20 0 q-14 -6 -10 -20z" fill="' + ink + '"/><ellipse cx="111" cy="108" rx="4" ry="2.4" fill="#5a4334"/>' +
      '<path d="M120 122 v8" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>' +
      // underbite: lower jaw forward, two lower canines pointing up
      // upper lip line and jowls (flews) draping over the jaw
      '<path d="M120 130 q-14 10 -30 2 M120 130 q14 10 30 2" stroke="' + ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      // underbite: the lower jaw juts forward with two lower canines pointing up
      (open ? '<path d="M98 142 q22 -4 44 0 q-2 24 -22 26 q-20 -2 -22 -26z" fill="' + ink + '"/><path d="M107 158 q13 9 26 0 q-13 -5 -26 0z" fill="' + tongue + '"/>'
            : '<path d="M100 144 q20 -4 40 0 q-2 12 -20 13 q-18 -1 -20 -13z" fill="' + ink + '"/>') +
      '<path d="M102 146 l4 -12 4 12z M130 146 l4 -12 4 12z" fill="' + white + '" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<ellipse cx="70" cy="118" rx="9" ry="5.5" fill="#E58C7C" opacity=".42"/><ellipse cx="170" cy="118" rx="9" ry="5.5" fill="#E58C7C" opacity=".42"/>' +
      "</g>";
    // Duke design handoff (Nov 29): no school "W" or district mark without authorization; a generic speech-bubble pin.
    var Wmark = '<path d="M-13 -10 h26 a4 4 0 0 1 4 4 v12 a4 4 0 0 1 -4 4 h-14 l-7 6 v-6 h-5 a4 4 0 0 1 -4 -4 v-12 a4 4 0 0 1 4 -4z" fill="' + white + '" stroke="' + black + '" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-6" cy="0" r="2" fill="' + red + '"/><circle cx="0" cy="0" r="2" fill="' + red + '"/><circle cx="6" cy="0" r="2" fill="' + red + '"/>';
    var body = '<g class="bd-jacket">' +
      '<path d="M52 186 q68 -26 136 0 l12 90 q-80 16 -160 0z" fill="' + red + '"' + S + '/>' +
      '<path d="M120 170 v106" stroke="' + redDark + '" stroke-width="3"/>' + [200, 220, 240, 260].map(function (y) { return '<circle cx="120" cy="' + y + '" r="3.3" fill="' + white + '" stroke="' + ink + '" stroke-width="1.2"/>'; }).join("") +
      '<path d="M86 172 q34 18 68 0 l6 10 q-40 22 -80 0z" fill="' + black + '"/><path d="M88 177 q32 16 64 0" stroke="' + red + '" stroke-width="2.5" fill="none"/>' +
      '<path d="M40 266 q80 16 160 0 l1 14 q-81 16 -162 0z" fill="' + black + '"/><path d="M44 271 q76 13 152 0" stroke="' + red + '" stroke-width="2.5" fill="none"/>' +
      '<g transform="translate(155 220)"><rect x="-22" y="-20" width="44" height="40" rx="8" fill="' + red + '" stroke="' + black + '" stroke-width="3"/>' + Wmark + "</g></g>";
    var vb = pose === "mastery" ? "0 -84 240 376" : pose === "module" ? "0 -60 270 352" : pose === "tip" ? "0 -14 250 306" : "0 -10 240 302";
    return '<svg class="bd bd-' + pose + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + stars +
      '<g class="bd-all">' + back + body + head + front + "</g></svg>";
  }
  /* Bulldog celebrations: 80 and 90 sit in the feedback (dismissible); 100 opens a full-screen moment with confetti
     (a dialog: Esc, Continue or Close). Each plays once, the first time that level is reached on this pathway (core.answer
     reports earned levels only then); earned celebrations can be replayed from the challenge summary. Static with
     reduced motion; sound only through SLSound (off by default). Never required: 80 is the only level that advances. */
  function milestoneHtml(earned, b, replay) {
    earned = earned || []; if (!earned.length) return "";
    var top = earned.indexOf("mastery") >= 0 ? "mastery" : earned.indexOf("advanced") >= 0 ? "advanced" : "badge";
    var name = esc(tx((b || {}).name) || "");
    var title = top === "mastery" ? L2("Conceptual Mastery", "Dominio conceptual") : top === "advanced" ? L2("Advanced: SkillScore 90", "Nivel avanzado: SkillScore 90") : L2("Lesson badge earned", "Insignia de la lección obtenida");
    var line = top === "mastery" ? L2("You reached 100 and showed every idea in this lesson, including applying it. Well done.", "Llegaste a 100 y demostraste cada idea de esta lección, incluso al aplicarla. ¡Bien hecho!")
      : top === "advanced" ? L2("You reached 90 by applying every objective of this lesson.", "Llegaste a 90 al aplicar cada objetivo de esta lección.")
      : L2("You reached SkillScore 80 (Proficient) and earned this lesson's badge. Mastery demonstrated. Going on to 90 or 100 is optional.", "Llegaste a SkillScore 80 (nivel competente) y obtuviste la insignia de esta lección. Lección completa. Seguir hacia 90 o 100 es opcional.");
    var also = earned.filter(function (k) { return k !== top; }).map(function (k) { return k === "badge" ? L2("Lesson badge earned", "Insignia obtenida") : L2("Advanced (90)", "Nivel avanzado (90)"); });
    // Duke design handoff (Nov 29): Duke "off" means no Duke artwork or companion effects; the award, its words and actions stay.
    var dukeOff = !!(root.SLDuke && root.SLDuke.visibility && root.SLDuke.visibility() === "off");
    var confetti = top === "mastery" && !dukeOff ? '<div class="sk-confetti" aria-hidden="true">' + Array.apply(null, Array(18)).map(function (x, i) { return '<i style="--i:' + i + '"></i>'; }).join("") + "</div>" : "";
    // Finding 015: the words come from Duke's message bank when it is loaded (same meaning; "the Bulldog" otherwise).
    var dk = dukeOff ? null : root.SLDuke && root.SLDuke.say ? root.SLDuke.say(top === "mastery" ? "skill100" : top === "advanced" ? "skill90" : "skill80", { lang: ENV.lang }) : null;
    var cheer = dk ? esc(dk) : dukeOff ? (top === "mastery" ? L2("Congratulations: conceptual mastery.", "Felicidades: dominio conceptual.") : top === "advanced" ? L2("Congratulations: advanced understanding.", "Felicidades: comprensión de nivel avanzado.") : L2("Congratulations: lesson complete.", "Felicidades: lección completa.")) : top === "mastery" ? L2("Champion! The Bulldog raises the trophy for you.", "¡Campeón! El Bulldog levanta el trofeo por ti.")
      : top === "advanced" ? L2("The Bulldog is celebrating your advanced understanding.", "El Bulldog celebra tu comprensión avanzada.")
      : L2("Thumbs up from the Bulldog: lesson complete.", "El Bulldog te da su aprobación: lección completa.");
    var inner = confetti + '<div class="sk-ms-art' + (dukeOff ? " is-noduke" : "") + '">' + (dukeOff ? "" : '<div class="bd-wrap">' + (root.SLDuke && root.SLDuke.art ? root.SLDuke.art(top, "large") : bulldogSvg(top)) + "</div>") + medal(top) + "</div>" +
      '<p class="sk-ms-kick">' + (name ? name : L2("This lesson", "Esta lección")) + (replay ? " · " + L2("replay", "repetición") : "") + '</p><h3 class="sk-ms-h" id="sk-ms-h" tabindex="-1">' + title + "</h3>" +
      '<p class="sk-cheer">' + cheer + "</p><p>" + line + "</p>" +
      (also.length ? '<p class="sl2-small">' + L2("Also earned: ", "También obtuviste: ") + esc(also.join(" · ")) + "</p>" : "") +
      '<p class="sl2-small">' + L2("It shows understanding of the concepts, not a graded speaking performance.", "Muestra comprensión de los conceptos, no una presentación oral calificada.") + "</p>" +
      (top === "mastery" ? '<p class="sk-acts"><button type="button" class="btn primary" data-sk-act="' + (replay ? "dismiss" : "finish") + '">' + L2("Continue", "Continuar") + '</button> <a class="btn" href="#/achievements">' + L2("My Achievements", "Mis logros") + "</a></p>"
        : '<p class="sk-acts"><button type="button" class="btn" data-sk-act="dismiss">' + L2("Close the celebration", "Cerrar la celebración") + "</button></p>");
    if (top === "mastery") return '<div class="sk-bdfull" role="dialog" aria-modal="true" aria-labelledby="sk-ms-h">' + (dukeOff ? "" : '<div class="sk-bdfull-fx sk-confetti-full" aria-hidden="true">' +
      // 48 pieces spread across the screen with varied timing (deterministic, so screenshots and tests are stable).
      Array.apply(null, Array(48)).map(function (x, i) { var r = function (k) { return ((i * 9301 + k * 49297) % 233280) / 233280; };
        return '<i style="--i:' + i + ";left:" + (r(1) * 98).toFixed(1) + "%;animation-delay:" + (r(2) * 0.3).toFixed(2) + "s;animation-duration:" + (1.4 + r(3) * 0.8).toFixed(2) + "s;--rot:" + Math.round(r(4) * 720 - 360) + 'deg"></i>'; }).join("") + "</div>") + '<button type="button" class="sk-bdclose" data-sk-act="dismiss" aria-label="' + L2("Close the celebration", "Cerrar la celebración") + '">×</button>' +
      '<section class="sk-milestone is-mastery" role="status" aria-labelledby="sk-ms-h">' + inner + "</section></div>";
    return '<section class="sk-milestone is-' + top + '" role="status" aria-labelledby="sk-ms-h">' + inner + "</section>";
  }
  /* Findings 012/013 (Nov 29 evening): never interrupt narration. When a recording is playing at the moment a
     celebration is earned, the celebration waits (a short note with "Show it now" stays in its place) and appears when
     playback stops; Duke's optional encouragement after a wrong answer waits the same way (no note). Nothing is lost: the
     score, the badge and the feedback are shown at once; only the nonessential visuals wait. */
  function narrPlaying() { try { return !!(root.SLNarration && root.SLNarration.state && root.SLNarration.state().playing); } catch (e) { return false; } }
  function deferredNote() {
    return '<p class="sl2-small sk-deferred" data-sk-deferred>' + L2("Your celebration is ready. It will appear when the recording stops.", "Tu celebración está lista. Aparecerá cuando termine la grabación.") +
      ' <button type="button" class="linkbtn" data-sk-act="showdeferred">' + L2("Show it now", "Mostrarla ahora") + "</button></p>";
  }

  /* TA1-23 (Mr. Bennett, Nov 30, 2026): the SkillScore Challenge introduction and the personalized progress card. One
     design for every lesson with a bank (all six modules), drawn from the real record: not started → the introduction (next
     achievement, the 80 goal, optional 90/100, what to expect, Duke's reminder, Start); started → the progress card (heading
     by saved score, score, bar with 80/90/100 markers, TA1-18 emblem, encouragement, next milestone, Resume, Review, and
     Continue to Next Lesson as the primary action at 80+). The scoring logic is untouched. Teacher-led mode, Master Tester
     Mode and accommodations are unaffected (this is the same summary screen). Shown while data/prototypes/skillscore-intro.json
     is on (approved, or staff: preview, teacher view, local copy). */
  var SI = null;
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("skillscore-intro.json") : root.fetch("data/prototypes/skillscore-intro.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { SI = d && d.schema === 1 && d.headings ? d : null; });
  function siOn() { try { if (!SI) return false; if (SI.status === "approved") return true; if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true; var h = root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; } }
  /** The state of the card from the saved record (pure; tested): new | growing | proficient | advanced | mastery. */
  function cardState(started, score) { if (!started) return "new"; return score >= CONFIG.mastery ? "mastery" : score >= CONFIG.advanced ? "advanced" : score >= CONFIG.proficient ? "proficient" : "growing"; }
  function emb(level) { try { return root.SLRecognition && root.SLRecognition.emblem ? root.SLRecognition.emblem(level, ENV.lang) : ""; } catch (e) { return ""; } }
  function dukeArt(pose) { try { return root.SLDuke && root.SLDuke.art && (!root.SLDuke.visibility || root.SLDuke.visibility() === "on") ? '<span class="si-duke" aria-hidden="true">' + root.SLDuke.art(pose) + "</span>" : ""; } catch (e) { return ""; } }
  function siText(v) { return v ? tx(v) : ""; }
  function introCard(L, b, s, r, g) {
    var started = r.seen.length > 0, st = cardState(started, s.score), resumable = started && r.run && r.run.path === (ENV.path === "col" ? "col" : "hs") && r.run.asked.length > 0;
    var milestone = function (n, level, title, line, req) {
      var got = level === "proficient" ? !!(s.badge || s.hsKept) : level === "advanced" ? !!s.advanced : !!s.mastery;
      return '<li class="si-ms si-' + level + (req ? " is-req" : " is-opt") + (got ? " is-got" : "") + '"><span class="si-msn">' + n + "</span><span class=\"si-mst\"><b>" + title + "</b>" + (req ? "" : ' <span class="si-opt">' + L2("Optional", "Opcional") + "</span>") +
        "<br>" + line + (got ? ' <span class="si-gotl"><span aria-hidden="true">✓ </span>' + L2("Unlocked", "Desbloqueado") + "</span>" : "") + "</span></li>"; };
    var ms = '<ol class="si-mss" aria-label="' + L2("SkillScore milestones", "Metas de SkillScore") + '">' +
      milestone(80, "proficient", L2("80 — Proficient", "80 — Nivel competente"), esc(siText(SI.goal)), true) +
      milestone(90, "advanced", L2("90 — Advanced", "90 — Nivel avanzado"), esc(siText(SI.extra.advanced))) +
      milestone(100, "mastery", L2("100 — Conceptual Mastery", "100 — Dominio conceptual"), esc(siText(SI.extra.mastery))) + "</ol>";
    var achievement = b ? '<div class="si-ach"><div class="si-achimg">' + (s.badge ? emb(s.mastery ? "mastery" : s.advanced ? "advanced" : "proficient") : '<span class="si-lock" aria-hidden="true">★</span>') + '</div><div><p class="si-k">' + (s.badge ? L2("Your achievement", "Tu logro") : L2("Your next achievement", "Tu próximo logro")) + '</p><p class="si-achn">' + esc(tx(b.name)) + "</p><p class=\"sl2-small\">" + esc(tx(b.claim)) + '</p><p class="si-req">' +
      (s.badge ? '<span aria-hidden="true">✓ </span>' + L2("Unlocked", "Desbloqueado") + " · " + esc(fmtDate(s.badge)) : L2("Unlock at SkillScore 80", "Se desbloquea con SkillScore 80")) + "</p></div></div>" : "";
    var disc = '<p class="si-disc">' + esc(siText(SI.disclaimer)) + "</p>";
    if (st === "new") {
      return '<div class="si" data-si-state="new"><p class="si-eyebrow" id="sk-h" tabindex="-1">' + L2("SkillScore Challenge", "Desafío SkillScore") + '</p><h3 class="si-h">' + esc(siText(SI.headings["new"])) + '</h3><p class="si-lesson">' + esc(tx(L.title)) + "</p>" + achievement +
        '<h4 class="si-sub">' + L2("Your learning goal", "Tu meta de aprendizaje") + "</h4>" + ms +
        '<h4 class="si-sub">' + L2("What to expect", "Qué esperar") + '</h4><ul class="si-expect">' + SI.expect.map(function (x) { return "<li>" + esc(siText(x)) + "</li>"; }).join("") + "</ul>" +
        '<div class="si-remind">' + dukeArt("encourage") + "<p><b>" + L2("A reminder from Duke", "Un recordatorio de Duke") + "</b><br>" + esc(siText(SI.reminder)) + "</p></div>" +
        '<p class="sk-acts"><button type="button" class="btn primary si-go" data-sk-act="start">' + L2("Start the Challenge", "Empezar el desafío") + "</button></p>" + disc + "</div>";
    }
    var level = st === "growing" ? "growing" : st, next = s.score < CONFIG.proficient ? [CONFIG.proficient, L2("80 — Proficient", "80 — Nivel competente")] : s.score < CONFIG.advanced ? [CONFIG.advanced, L2("90 — Advanced (optional)", "90 — Nivel avanzado (opcional)")] : s.score < CONFIG.mastery ? [CONFIG.mastery, L2("100 — Conceptual Mastery (optional)", "100 — Dominio conceptual (opcional)")] : null;
    var bar = '<div class="si-bar" role="img" aria-label="' + L2("SkillScore " + s.score + " of 100; goal 80, optional 90 and 100", "SkillScore " + s.score + " de 100; meta 80, opcionales 90 y 100") + '"><span class="si-fill" style="width:' + Math.max(0, Math.min(100, s.score)) + '%"></span>' +
      [80, 90, 100].map(function (n) { return '<i class="si-mark' + (s.score >= n ? " is-past" : "") + '" style="left:' + n + '%"><span>' + n + "</span></i>"; }).join("") + "</div>";
    var dk = st === "growing" ? "<p>" + esc(siText(SI.encourage.growing)) + "</p>" : (root.SLDuke && root.SLDuke.say ? "<p>" + esc(root.SLDuke.say(st === "proficient" ? "skill80" : st === "advanced" ? "skill90" : "skill100", { lang: ENV.lang, context: L.id }) || "") + "</p>" : "") + (st === "mastery" ? "<p>" + esc(siText(SI.encourage.mastery)) + "</p>" : "");
    var acts = [];
    var cont = g.met && ENV.nextOpen && ENV.nextHref ? '<a class="btn primary si-go" href="' + esc(ENV.nextHref) + '">' + L2("Continue to Next Lesson", "Continuar a la siguiente lección") + " →</a>" : "";
    if (cont) acts.push(cont);
    if (st !== "mastery" || !cont) acts.push('<button type="button" class="btn' + (cont ? "" : " primary si-go") + '" data-sk-act="' + (resumable ? "next" : "start") + '">' + (st === "growing" || st === "new" ? (resumable ? L2("Resume Challenge", "Continuar el desafío") : L2("Practice again", "Practicar de nuevo")) : L2("Keep practicing (optional)", "Seguir practicando (opcional)")) + "</button>");
    acts.push('<button type="button" class="btn" data-lr-go="0">' + L2("Review Lesson Concepts", "Repasar los conceptos de la lección") + "</button>");
    return '<div class="si si-progress" data-si-state="' + st + '"><p class="si-eyebrow">' + L2("SkillScore Challenge", "Desafío SkillScore") + '</p><h3 class="si-h" id="sk-h" tabindex="-1">' + esc(siText(SI.headings[st])) + '</h3><p class="si-lesson">' + esc(tx(L.title)) + "</p>" +
      '<div class="si-now"><div class="si-score"><span class="si-scorek">' + L2("Your SkillScore", "Tu SkillScore") + '</span><span class="si-scoren">' + s.score + '</span><span class="sl2-small">' + L2("out of 100 points of understanding", "de 100 puntos de comprensión") + "</span></div><div class=\"si-emb\">" + emb(level) + "</div></div>" + bar +
      (next ? '<p class="si-next"><b>' + L2("Your next goal: ", "Tu próxima meta: ") + "</b>" + next[1] + "</p>" : '<p class="si-next"><b>' + L2("Every milestone reached.", "Alcanzaste todas las metas.") + "</b></p>") +
      '<div class="si-remind">' + dukeArt(st === "mastery" ? "mastery" : st === "advanced" ? "advanced" : st === "proficient" ? "badge" : "encourage") + '<div><b>Duke</b>' + dk + "</div></div>" + ms + achievement +
      '<p class="sk-acts si-acts">' + acts.join(" ") + "</p>" + disc + "</div>";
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
      // TA1-05 (Nov 30, Mr. Bennett): the question is the primary visual focus: a small "Question N" label, then the prompt in
      // its own large element (24–28px on a laptop, scaling down on phones; long prompts a step smaller), answers below it.
      var ptxt = tx(q.prompt);
      var body = '<fieldset class="sk-q" data-sk-q="' + esc(q.id) + '" data-nr-seq-scope="sk-' + esc(q.id) + '"><legend class="sk-legend"><span class="pl-count sk-qnum">' + L2("Question ", "Pregunta ") + n + '</span> <span class="sk-prompt' + (ptxt.length > 150 ? " is-long" : "") + '">' + esc(ptxt) + "</span>" +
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
          (st.dismissed ? "" : st.deferred ? deferredNote() : milestoneHtml(res.earned, b)) +
          // Finding 015: Duke's encouragement after a wrong answer (general words only; never the answer).
          (!st.right && root.SLDuke && !st.dukeDeferred ? root.SLDuke.html("encourageWrong", { lang: ENV.lang, context: q.id, compact: true }) : "") +
          (!st.right ? "<p>" + reviewLink(q.review) + (res.review ? " · " + L2("You have missed two questions on this idea; the card is worth another look.", "Fallaste dos preguntas sobre esta idea; vale la pena volver a ver la tarjeta.") : "") + "</p>" : "") + "</div>";
      }
      var acts = st.mode === "q"
        ? '<button type="button" class="btn primary" data-sk-act="check">' + L2("Check my response", "Comprobar mi respuesta") + "</button> <button type=\"button\" class=\"btn\" data-sk-act=\"finish\">" + L2("Finish for now", "Terminar por ahora") + "</button>"
        : '<button type="button" class="btn primary" data-sk-act="next" id="sk-next-q">' + L2("Next question", "Siguiente pregunta") + "</button> <button type=\"button\" class=\"btn\" data-sk-act=\"finish\">" + L2("Finish for now", "Terminar por ahora") + "</button>";
      return head + scoreLine(s) + body + '<div class="sk-fb" id="sk-fb" tabindex="-1">' + fb + '</div><p class="sk-acts">' + acts + "</p>" + (st.msg ? '<p class="sl2-small" role="alert">' + esc(st.msg) + "</p>" : "");
    }
    if (st.mode === "round") {
      return head + badgeHtml(b, s) + scoreLine(s) + '<p class="sk-earned">' + L2("Round complete: you've answered every question in this set.", "Ronda completa: respondiste todas las preguntas de este conjunto.") + "</p><p>" +
        L2("Start a fresh round to keep improving. The questions come back in a new order with the answers shuffled; ones you already answered correctly count for half credit, and everything you've earned stays.",
          "Empieza una ronda nueva para seguir mejorando. Las preguntas vuelven en otro orden y con las respuestas mezcladas; las que ya respondiste bien valen la mitad, y todo lo que obtuviste se conserva.") + "</p>" +
        coverageList(B, s) + '<p class="sk-acts"><button type="button" class="btn primary" data-sk-act="start">' + L2("Start a fresh round", "Empezar una ronda nueva") + '</button> <button type="button" class="btn" data-sk-act="finish">' + L2("Finish for now", "Terminar por ahora") + "</button></p>";
    }
    // Summary: before the first question, between runs, and after proficiency. Finding 010: the requirement is stated before
    // the first question; the completion message appears only here, after the challenge, once the lesson is complete.
    var g = gate(B, r, ENV.path), intro;
    if (!r.seen.length && !g.met) intro = "<p>" + L2("Answer a few questions, about 5 to start. Reach a SkillScore of 80 (Proficient) to demonstrate mastery. 90 (Advanced) and 100 (Conceptual Mastery) are optional goals. SkillScore measures how well you understand this lesson's ideas; it is not a percentage or a Canvas grade. Nothing is timed, missed answers never count against you, and you can practice as often as you like.",
          "Responde algunas preguntas, unas 5 para empezar. Llega a SkillScore 80 (nivel competente) para demostrar dominio. 90 (nivel avanzado) y 100 (Dominio conceptual) son metas opcionales. SkillScore mide qué tan bien comprendes las ideas de esta lección; no es un porcentaje ni una calificación de Canvas. No hay tiempo límite, las respuestas incorrectas nunca cuentan en tu contra y puedes practicar cuantas veces quieras.") + "</p>";
    else if (g.met && g.proficient) {
      // Finding 014: "Lesson complete" means proficiency shown on this pathway. A teacher's earlier authorization stays
      // in the record as history and is mentioned, but never as the reason.
      var how = L2("You showed proficiency in this lesson's concepts.", "Demostraste competencia en los conceptos de esta lección.") +
        (g.authorized ? " " + L2("(Your teacher had allowed you to continue on " + esc(fmtDate(g.authorized)) + "; your own SkillScore now shows proficiency.)", "(Tu profesor te había permitido continuar el " + esc(fmtDate(g.authorized)) + "; ahora tu propio SkillScore demuestra la competencia.)") : "");
      var more = s.mastery ? "" : '<p class="sl2-small">' + L2("Want to go further? Keep practicing toward " + (s.advanced ? "100 (Conceptual Mastery)" : "90 (Advanced) and 100 (Conceptual Mastery)") + ". This is optional.", "¿Quieres ir más lejos? Sigue practicando hacia " + (s.advanced ? "100 (Dominio conceptual)" : "90 (nivel avanzado) y 100 (Dominio conceptual)") + ". Es opcional.") + "</p>";
      intro = '<div class="sk-done" role="status"><p class="sk-earned"><span aria-hidden="true">✓ </span>' + L2("Mastery demonstrated.", "Lección completa.") + " " + how + "</p>" +
        more + "</div>";   // TA6.1 (D1): no "next lesson is unlocked" message: lessons in an open module are always open
    } else if (g.met) {
      // Finding 014: advancement without proficiency on this pathway (a teacher's authorization, or the college pathway
      // moving on with a high school result). Never "Lesson complete", never a badge; the score and practice stay.
      var why = g.by === "alternative"
        ? L2("You completed the alternative assessment your teacher authorized (" + esc(fmtDate(g.on)) + "). It is recorded on its own, not as a SkillScore result.", "Completaste la evaluación alternativa que autorizó tu profesor (" + esc(fmtDate(g.on)) + "). Se registra aparte, no como un resultado de SkillScore.")
        : g.by === "override"
        // G-1 (Mr. Bennett, Dec 7, 2026, 16:47, approved): explain teacher-authorized completion. Spanish: machine draft,
        // fluent review pending. (Was: "Your teacher allowed you to continue on <date>. That lets you move ahead; it is not
        // a proficiency result.")
        ? L2("Your teacher marked this lesson complete on " + esc(fmtDate(g.on)) + " so you can keep going. Your SkillScore and badge are still yours to earn: reach 80 at any time.", "Tu profesor marcó esta lección como completada el " + esc(fmtDate(g.on)) + " para que sigas avanzando. Tu SkillScore y tu insignia todavía puedes ganarlos: llega a 80 cuando quieras.")
        : L2("You earned this lesson's badge on the high school pathway (" + esc(fmtDate(g.on)) + "), so you can move ahead. That badge stays yours, but it is not evidence of college-level proficiency.", "Obtuviste la insignia de esta lección en la ruta de preparatoria (" + esc(fmtDate(g.on)) + "), así que puedes avanzar. Esa insignia sigue siendo tuya, pero no es evidencia de competencia universitaria.");
      intro = '<div class="sk-adv" role="status"><p class="sk-advt"><b>' + (g.by === "alternative" ? L2("Alternative assessment completed", "Evaluación alternativa completada") : g.by === "override" ? L2("Teacher-authorized completion", "Completada con autorización del profesor") : L2("You may continue", "Puedes continuar")) + "</b> · " +
        // D-014 wording: "proficiency pending" (the alternative assessment is its own state, kept apart from SkillScore).
        (g.by === "alternative" ? L2("kept apart from SkillScore proficiency", "aparte de la competencia de SkillScore") : L2("proficiency " + (g.by === "kept" ? "on the college pathway " : "") + "pending", "competencia " + (g.by === "kept" ? "en la ruta universitaria " : "") + "pendiente")) + "</p><p>" + why + "</p><p>" +
        L2("Your SkillScore (" + s.score + ", highest " + s.best + ") and your practice are kept. Reaching 80 here still shows proficiency and earns the badge whenever you're ready.",
          "Tu SkillScore (" + s.score + ", el más alto " + s.best + ") y tu práctica se conservan. Llegar a 80 aquí todavía demuestra competencia y otorga la insignia cuando estés listo.") + "</p>" +
        "</div>";   // TA6.1 (D1): no "next lesson is unlocked" message
    } else intro = '<p class="sk-encourage">' + L2("You're building understanding, and your progress is saved. Reach 80 to demonstrate mastery: review the ideas below, then practice again. Every round gives you new chances to show what you know.",
          "Estás construyendo tu comprensión y tu progreso se guarda. Llega a 80 para demostrar dominio: repasa las ideas de abajo y vuelve a practicar. Cada ronda te da nuevas oportunidades de demostrar lo que sabes.") + "</p>";
    // Finding 014: targeted review stays until proficiency is shown on this pathway (advancement alone does not remove it).
    var rev = r.seen.length && !g.proficient ? reviewHtml(B, r, s) : "";
    var rec2 = !rev && s.recommend.length && r.seen.length && !g.proficient ? '<p class="sl2-small">' + L2("Suggested review: ", "Repaso sugerido: ") + s.recommend.map(function (x) { return reviewLink(x.card); }).filter(Boolean).join(" · ") + "</p>" : "";
    var btn = '<button type="button" class="btn ' + (g.proficient ? "" : "primary") + '" data-sk-act="start">' + (!r.seen.length ? L2("Start the challenge", "Empezar el desafío") : g.proficient ? L2("Keep practicing (optional)", "Seguir practicando (opcional)") : L2("Practice again", "Practicar de nuevo")) + "</button>";
    // Replay an earned celebration (nothing is recorded; the Bulldog plays again).
    var reached = [["badge", s.badge || (s.hsKept && s.hsKept.badge), "80"], ["advanced", s.advanced, "90"], ["mastery", s.mastery, "100"]].filter(function (x) { return x[1]; });
    var replayRow = reached.length ? '<p class="sk-replay sl2-small">' + L2("Replay a celebration: ", "Repetir una celebración: ") + reached.map(function (x) { return '<button type="button" class="linkbtn" data-sk-replay="' + x[0] + '">' + x[2] + "</button>"; }).join(" · ") + "</p>" : "";
    var again = st.replay ? milestoneHtml([st.replay], b, true) : "";
    // TA1-23: the redesigned introduction / progress card (same record, same actions, same review below).
    if (siOn()) return again + keptHtml(s) + expandedHtml(B, s, ENV.lang) + introCard(L, b, s, r, g) + replayRow + rev + (r.seen.length && !rev ? coverageList(B, s) : "") + rec2;
    return head + again + expandedHtml(B, s, ENV.lang) + badgeHtml(b, s) + (r.seen.length ? scoreLine(s) : "") + ladderHtml(s) + replayRow + intro + rev + (r.seen.length && !rev ? coverageList(B, s) : "") + rec2 + '<p class="sk-acts">' + btn + "</p>";
  }

  function nextHtml(L, G, nav, nextL, opens) {
    // TA6.1 (D1): SkillScore 80 no longer locks the next lesson. "locked" now only means "not complete yet", shown as a
    // recommendation beside an always-available Continue.
    var gt = gate(BANKS_NOW(L.id), rec(L.id), ENV.path), instructor = isInstructor(), locked = gt.required && !gt.met && !instructor;
    // Combined RC8 (Nov 29): a lesson without a badge (the bankless Speaking Way overview) counts as a lesson but not as a
    // badge to earn, so "N of M lesson badges" stays reachable.
    var withBadge = nav.lessons.filter(function (id) { return badgeOf(id, G); }), nb = withBadge.length;
    var r = rec(L.id), unitN = nav.unit, earned = withBadge.filter(function (id) { return track(null, rec(id), ENV.path).badge; }).length;
    var prog = nav.total ? '<p class="sl2-small">' + L2("Module " + unitN + ": lesson " + (nav.index + 1) + " of " + nav.total + " · " + earned + " of " + nb + " lesson badges earned",
      "Módulo " + unitN + ": lección " + (nav.index + 1) + " de " + nav.total + " · " + earned + " de " + nb + " insignias obtenidas") + "</p>" : "";
    var main = "";
    if (nav.unitEnd) {
      main = '<h2 class="lr-h3">' + L2("You finished the last lesson of this module", "Terminaste la última lección de este módulo") + "</h2>" +
        (root.SLDuke ? root.SLDuke.html("moduleComplete", { lang: ENV.lang, context: "u" + unitN }) : "") +
        // Dec 11, 2026 (approved 05:34): the Module 1 beta (js/beta.js, <html data-m1beta="on">) omits Module Review, so its
        // last lesson ends honestly instead of offering a button the beta can't open. The student site is unchanged.
        (root.document && root.document.documentElement.getAttribute("data-m1beta") === "on"
          ? '<p><a class="btn primary" href="#/progress/lesson/' + esc(L.id) + '" data-sk-beta-end>' + L2("See my progress", "Ver mi progreso") + ' →</a></p><p class="sl2-small">' +
            L2("Module Review isn't part of Module 1 beta yet. ", "El repaso del módulo todavía no forma parte del Módulo 1 · versión beta. ") + '<a href="#/m1beta">' + L2("Back to Module 1 beta", "Volver al Módulo 1 · versión beta") + "</a></p>"
          : '<p><a class="btn primary" href="#/review/u' + unitN + '">' + L2("Begin Module Review", "Empezar el repaso del módulo") + ' →</a></p><p class="sl2-small">' +
        L2("Reconnect the module's " + nav.total + " lessons, practice with a quiz and get your personal study plan.", "Vuelve a conectar las " + nav.total + " lecciones del módulo, practica con una prueba y recibe tu plan de estudio personal.") + "</p>") +
        // RC7: After the Podium is part of normal Module 1 completion (never SkillScore, proficiency or mastery).
        (unitN === 1 && root.SLReflect ? '<p class="sl2-small">' + L2("To complete Module 1, also finish ", "Para completar el Módulo 1, también termina ") + '<a href="#/reflect/u1">After the Podium</a>' + L2(" after your Self-Introduction Speech.", " después de tu discurso de presentación.") + "</p>" : "");
    } else if (nav.next) {
      var hero = nextL && nextL.cards && nextL.cards[0] && nextL.cards[0].image && nextL.cards[0].image.layout === "hero" ? nextL.cards[0].image : null;
      var mins = nextL && root.SLLearn ? root.SLLearn.core.placementMinutes(nextL, { kind: "initial" }, ENV.path) : 0;
      main = '<h2 class="lr-h3">' + L2("Up next", "A continuación") + "</h2>" +
        (hero ? '<img class="sk-preview" src="' + esc(hero.src) + '" alt="" width="' + hero.width + '" height="' + hero.height + '" loading="lazy">' : "") +
        (nextL ? '<p class="sk-nextt">' + esc(tx(nextL.title)) + "</p><p>" + esc(tx(nextL.summary)) + "</p>" + (mins ? '<p class="sl2-small">' + L2("About " + mins + " minutes (estimate from the lesson plan).", "Unos " + mins + " minutos (estimación del plan de la lección).") + "</p>" : "") : "") +
        // Finding 010: the next lesson unlocks at SkillScore 80 on this pathway (or with a teacher's authorization). The
        // release date still applies first: proficiency never opens a lesson before its class meeting.
        (nextL && !opens && locked ? '<p class="sk-lockmsg sk-recommend">' + L2("Recommended next step: reach SkillScore 80 here to demonstrate mastery. Your highest so far: " + gt.best + ". The next lesson is open either way, and everything you've done is saved.",
            "Siguiente paso recomendado: llega a SkillScore 80 aquí para demostrar dominio. Tu puntaje más alto hasta ahora: " + gt.best + ". La siguiente lección está abierta de todas formas, y todo lo que has hecho se guarda.") + '</p><p><a class="btn" href="#/concept/' + esc(nav.next.lesson) + '" data-sk-continue>' + L2("Continue to Next Lesson", "Continuar con la siguiente lección") + " →</a></p>" + overrideHtml(L.id, ENV.path, ENV.lang)
          : nextL && !opens ? '<p><a class="btn primary" href="#/concept/' + esc(nav.next.lesson) + '" data-sk-continue>' + L2("Continue to Next Lesson", "Continuar con la siguiente lección") + " →</a>" +
          (gt.required && instructor && !gt.met ? ' <span class="sl2-small">' + L2("Teacher view: the lesson is complete at SkillScore 80 or with your authorization; a lower score never blocks the next lesson (since Dec 2).", "Vista del profesor: la lección se completa con SkillScore 80 o con tu autorización; una puntuación menor nunca bloquea la siguiente lección (desde el 2 de diciembre).") + "</span>" : "") + "</p>"
          : '<p class="sk-wait">' + (opens && opens !== "closed" ? (function (d) { return L2("The next lesson's module opens " + d + ".", "El módulo de la siguiente lección se abre el " + d + "."); })(root.SL2 && root.SL2.fmtAt ? root.SL2.fmtAt(opens) : fmtDate(String(opens).slice(0, 10))) : L2("The next lesson isn't open yet. Your teacher will open it.", "La siguiente lección todavía no está abierta. Tu profesor la abrirá.")) +
            " " + L2("Meanwhile, you can review this lesson or keep practicing.", "Mientras tanto, puedes repasar esta lección o seguir practicando.") + "</p>");
    }
    var more = '<details class="sk-more"><summary>' + L2("More options", "Más opciones") + '</summary><ul class="sk-links">' +
      (unitN ? '<li><a href="#/unit/' + unitN + '">' + L2("Return to the module", "Volver al módulo") + "</a></li>" : "") +
      '<li><button type="button" class="linkbtn" data-lr-go="0">' + L2("Review this lesson from the start", "Repasar esta lección desde el principio") + "</button></li>" +
      // Phase 1 checkpoint (Dec 10, 2026, Mr. Bennett's phone walkthrough): My Progress, naming the lesson just finished
      // (the same page as #/achievements; js/beta.js lists it first under "Recently completed" on the Module 1 beta).
      '<li><a href="#/progress/lesson/' + esc(L.id) + '" data-sk-progress>' + L2("View my achievements", "Ver mis logros") + "</a></li>" +
      '<li><a href="#/concept/' + esc(L.id) + (ENV.kind === "review" ? "/review" : "") + '/print">' + L2("Printable lesson", "Lección para imprimir") + "</a></li>" +
      "</ul></details>";
    return doneHtml(L) + prog + main + more;
  }
  /* Phase 1 (Dec 10, 2026; Mr. Bennett's walkthrough, approved 22:34): on the wrap-up of a lesson whose cards were just
     finished for the first time (root.SLJustFinished, page memory, set by js/learn.js), "Mastery demonstrated. Nice work!" sits
     above Up next. One brief, silent confetti burst the first time it is drawn (CSS only, about 1.2 s, never a sound);
     with reduced motion or achievement animations off, a static checkmark and the same words. Never on refresh, a later
     visit or a review (the lesson is already finished then). Nothing is stored. */
  var CONFETTI_DONE = {};
  function doneHtml(L) {
    if (!L || root.SLJustFinished !== L.id) return "";
    var q = root.SLLearn && root.SLLearn.ccStatus && root.SLLearn.ccStatus(L.id);
    if (q && (q.state === "todo" || q.state === "partial")) return "";
    var S = root.SLSound, still = !S || !S.animations || !S.animations();
    var burst = !still && !CONFETTI_DONE[L.id]; CONFETTI_DONE[L.id] = true;
    var bits = ""; if (burst) for (var k = 0; k < 18; k++) bits += '<i style="--x:' + ((k * 37) % 100) + "%;--d:" + ((k % 6) * 60) + "ms;--h:" + ((k * 47) % 360) + 'deg"></i>';
    return '<div class="sk-done' + (burst ? " is-burst" : "") + '" data-sk-done><p role="status"><span class="sk-done-ic" aria-hidden="true">✓</span> ' +
      L2("Learning cards finished. Nice work!", "Tarjetas terminadas. ¡Buen trabajo!") + "</p>" + (burst ? '<span class="sk-confetti" aria-hidden="true">' + bits + "</span>" : "") + "</div>";
  }

  function BANKS_NOW(id) { return NOW[id] || null; }
  function isInstructor() { try { var a = root.SLLearn; return !!(a && a.ctx && a.ctx().teacher); } catch (e) { return false; } }
  /* Finding 010: teacher-authorized advancement, for accommodations, modifications, technical difficulties or class pacing.
     It asks for the teacher code (the same check as teacher view) on the student's own browser and stores only the date on
     this pathway: never a reason, a name or any accommodation information. Like every client gate here, it is a classroom
     pacing control, not security. */
  function overrideHtml(id, path, lang) {
    return "";   // Module 1 beta.3 (Dec 10, 2026): no teacher-code override in this build
    var E = function (en, es) { return lang === "es" ? es : en; }, sid = esc(id);
    return '<details class="sk-ovr sl2-noprint"><summary>' + E("Teacher: mark this lesson complete", "Profesor: marcar esta lección como completada")   /* Dec 7, 20:38 (accepted) */ + "</summary>" +
      "<p class=\"sl2-small\">" + E("For accommodations, modifications, technical difficulties or class pacing. Only today's date is saved in this browser, never a reason. The student's SkillScore and practice stay as they are.",
        "Para adaptaciones, modificaciones, problemas técnicos o el ritmo de la clase. Solo se guarda la fecha de hoy en este navegador, nunca un motivo. El SkillScore y la práctica del estudiante no cambian.") + "</p>" +
      (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn() ? "" : '<p><label>' + E("Teacher code", "Código del profesor") + ' <input type="password" autocomplete="off" class="sk-ovr-code" id="sk-ovr-code-' + sid + '"></label></p>') +
      '<p><button type="button" class="btn" data-sk-ovr="' + sid + '" data-sk-path="' + (path === "col" ? "col" : "hs") + '" data-sk-lang="' + (lang === "es" ? "es" : "en") + '">' + E("Mark this lesson complete", "Marcar como completada") + "</button></p>" +
      '<p class="sl2-small" role="status" aria-live="polite" id="sk-ovr-msg-' + sid + '"></p></details>';
  }
  function changed(id) { try { root.document.dispatchEvent(new root.CustomEvent("sl-skill-change", { detail: { lesson: id } })); } catch (e) {} }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-sk-ovr]") : null; if (!t) return;
    var id = t.getAttribute("data-sk-ovr"), path = t.getAttribute("data-sk-path"), lang = t.getAttribute("data-sk-lang");
    var inp = root.document.getElementById("sk-ovr-code-" + id), msg = root.document.getElementById("sk-ovr-msg-" + id), X = root.SL2 || {};
    var ok = (X.teacherOn && X.teacherOn()) || (inp && X.teacherCodeOk && X.teacherCodeOk(inp.value));
    if (inp) inp.value = "";
    if (!ok) { if (msg) msg.textContent = lang === "es" ? "Ese código no es correcto." : "That code isn't right."; if (inp) inp.focus(); return; }
    put(id, withOverride(rec(id), path, today()));
    changed(id);
    if (ENV && ENV.lesson && ENV.lesson.id === id) draw("sk-h").then(function () { say(lang === "es" ? "Lección marcada como completada con tu autorización. La competencia y la insignia siguen pendientes." : "Lesson marked complete with your authorization. Proficiency and the badge are still pending."); });
  });
  /* Finding 010: every bank is loaded once (they are small), so the class meeting and the lesson routes can tell
     synchronously whether a lesson is complete. Before this resolves, gate() says "unknown" and never locks. */
  var READY = badges().then(function (G) { return Promise.all(arr(G.badges).map(function (b) { return bank(b.lesson); })); }).then(function () { return true; }, function () { return true; });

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
      var nav = nextLesson(api && api.manifest, L.id);
      var nl = nav.next && api ? api.lesson(nav.next.lesson) : Promise.resolve(null);
      return nl.then(function (NL) {
        var opens = null;
        // TA6.1 (D3): the next lesson waits only for its MODULE to open (calendar-derived), never for its own class date.
        try { var mcN = nav.next && api.moduleClosed ? api.moduleClosed(nav.next.lesson) : null; if (mcN) opens = mcN.at || "closed"; } catch (e) {}
        el = root.document.getElementById("sk-root"); nx = root.document.getElementById("sk-next");
        if (!el || el.getAttribute("data-sk-lesson") !== L.id) return;
        ENV.nextOpen = !!(NL && !opens); ENV.nextHref = nav.next ? "#/concept/" + nav.next.lesson : null;
        // A lesson without a SkillScore bank: finishing its cards completes it (no challenge to show).
        if (B) el.innerHTML = challengeHtml(L, B, G);
        else if (ERR[L.id] || BADGES_ERR) el.innerHTML = loadErrorHtml(L.id);   // recoverable, never a silent pass
        else el.outerHTML = '<p class="sk-earned sk-cardsdone">' + L2("You reached the end of this lesson.", "Llegaste al final de esta lección.") + "</p>";
        if (nx) nx.innerHTML = nextHtml(L, G, nav, NL, opens);
        if (focus) { var f = root.document.getElementById(focus); if (f) f.focus(); }
      });
    });
  }
  function loadErrorHtml(id) {
    return '<div class="sk-loaderr" role="alert"><h2 class="lr-h3" id="sk-h" tabindex="-1">' + L2("The SkillScore Challenge didn't load", "El Desafío SkillScore no se cargó") + "</h2><p>" +
      // Dec 7, 2026 (16:47 regression maintenance; TA6.1 D1): the lock-era "who can let you continue" is corrected: the next
      // lesson is open either way; the teacher's authorization (now offered here too, as on the completion screen) completes it.
      L2("This is a connection problem, not something you did. Everything you've done is saved, and the next lesson is open either way. Try again; if it still doesn't load, tell your teacher.",
        "Es un problema de conexión, no algo que hiciste. Todo lo que has hecho se guarda, y la siguiente lección está abierta de todas formas. Inténtalo de nuevo; si todavía no se carga, avísale a tu profesor.") +
      '</p><p><button type="button" class="btn primary" data-sk-retry="' + esc(id) + '">' + L2("Try again", "Intentar de nuevo") + "</button></p>" + overrideHtml(id, ENV && ENV.path, ENV && ENV.lang) + "</div>";
  }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-sk-retry]") : null; if (!t) return;
    var id = t.getAttribute("data-sk-retry"); t.disabled = true;
    retryBank(id).then(function (B) { if (ENV && ENV.lesson && ENV.lesson.id === id) draw("sk-h"); say(B ? L2("Loaded.", "Cargado.") : L2("Still not loading. Your work is saved.", "Todavía no se carga. Tu trabajo se guarda.")); if (!B) t.disabled = false; });
  });
  function say(t) { var l = root.document.getElementById("sk-live"); if (l) { l.textContent = ""; later(function () { l.textContent = t; }); } }
  var later = function (f) { (root.requestAnimationFrame || function (g) { g(); })(f); };
  // Sound stays optional and off by default: SLSound plays only when the student turned achievement sounds on.
  function celebrateSound(earned) { try { if (root.SLSound && root.SLSound.cue) root.SLSound.cue(earned.indexOf("mastery") >= 0 ? "badge-capstone" : earned.indexOf("advanced") >= 0 ? "badge-applied" : "badge-knowledge"); } catch (e) {} }
  root.document.addEventListener("click", function (e) {
    var rp = e.target && e.target.closest ? e.target.closest("[data-sk-replay]") : null;
    if (rp && ENV && ENV.lesson) { UI[ENV.lesson.id] = { mode: "summary", replay: rp.getAttribute("data-sk-replay") }; draw("sk-ms-h"); return; }
  });
  root.document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return; var d = root.document.querySelector(".sk-bdfull .sk-bdclose"); if (d) { e.preventDefault(); d.click(); }
  });
  /* Morning review (Nov 29): focus containment for the full-screen mastery dialog. Tab and Shift+Tab cycle through its own
     controls (the heading, the close button, Continue and My Achievements); focus that escapes (a click outside, a script)
     is brought back. Closing returns focus to where the student was: the replay button that opened it, or the summary. */
  function bdFocusables(d) { return Array.prototype.slice.call(d.querySelectorAll('a[href], button:not([disabled]), [tabindex="-1"]#sk-ms-h')).filter(function (x) { return x.offsetParent !== null || x.classList.contains("sk-bdclose"); }); }
  root.document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return; var d = root.document.querySelector(".sk-bdfull"); if (!d) return;
    var f = bdFocusables(d).filter(function (x) { return x.id !== "sk-ms-h"; }); if (!f.length) return;
    var a = root.document.activeElement, i = f.indexOf(a);
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });
  root.document.addEventListener("focusin", function (e) {
    var d = root.document.querySelector(".sk-bdfull"); if (!d || d.contains(e.target)) return;
    var h = root.document.getElementById("sk-ms-h"); if (h) h.focus();
  });
  // When playback stops (ended or paused), show anything that waited for it.
  function narrStopped(e) {
    if (!e.target || e.target.tagName !== "AUDIO") return;
    // A microtask, not a timer (SkillScore uses no timers): it runs after every listener of this event, so a step sequence
    // that starts its next clip on 'ended' still counts as playing.
    Promise.resolve().then(function () {
      if (narrPlaying() || !ENV || !ENV.lesson) return;
      var st = UI[ENV.lesson.id]; if (!st || st.mode !== "fb" || !(st.deferred || st.dukeDeferred)) return;
      var ms = st.deferred; st.deferred = false; st.dukeDeferred = false;
      if (ms && st.res && st.res.earned.length) celebrateSound(st.res.earned);
      draw(ms ? "sk-ms-h" : null);
    });
  }
  root.document.addEventListener("ended", narrStopped, true); root.document.addEventListener("pause", narrStopped, true);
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
      if (act === "showdeferred") { st.deferred = false; return draw("sk-ms-h"); }
      if (act === "dismiss") { if (st.mode === "fb") { st.dismissed = true; return draw("sk-fb"); }
        var back = st.replay; UI[id] = { mode: "summary" };
        // Focus restoration: a replayed celebration returns focus to the button that opened it.
        return draw(back ? null : "sk-h").then(function () { var rb = back && root.document.querySelector('[data-sk-replay="' + back + '"]'); if (rb) rb.focus(); else if (back) { var h = root.document.getElementById("sk-h"); if (h) h.focus(); } }); }
      if (act === "check") {
        var fs = root.document.querySelector('.sk-q[data-sk-q="' + st.qid + '"]'), q2 = arr(B.questions).filter(function (x) { return x.id === st.qid; })[0];
        var chosen = fs ? Array.prototype.map.call(fs.querySelectorAll("input:checked"), function (x) { return x.value; }) : [];
        if (!chosen.length) { st.msg = L2("Choose an answer first.", "Primero elige una respuesta."); return draw(); }
        var right = isRight(q2, chosen), before = r.score, res = answer(B, r, st.qid, right, today());
        put(id, res.rec); if (res.earned.length) changed(id);
        var busy = narrPlaying();
        UI[id] = { mode: "fb", qid: st.qid, chosen: chosen, right: right, res: res, before: before, deferred: busy && res.earned.length > 0, dukeDeferred: busy && !right };
        if (res.earned.length && !busy) celebrateSound(res.earned);
        return draw(res.earned.length && !busy ? "sk-ms-h" : "sk-fb").then(function () { say((right ? L2("Correct. ", "Correcto. ") : L2("Not quite. ", "Todavía no. ")) + "SkillScore " + res.score + "."); });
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
    // Phase 1 (Dec 10, 2026): the unit line is its own element (sk-unitline), so the Module 1 beta, which omits Module Review
    // and its practice quiz, can leave it out (js/beta.js); the separator travels with it.
    return '<span class="sl2-small sk-unitline"><span aria-hidden="true">· </span>' + (ok ? "★ " + L2("Communication Essentials earned", "Fundamentos de la comunicación obtenido") : "☆ " + L2("Communication Essentials: every lesson badge and 80% on the practice quiz (best so far " + best + "%)", "Fundamentos de la comunicación: todas las insignias y 80 % en la prueba de práctica (mejor hasta ahora " + best + " %)")) +
      ' · <a href="#/review/u1">' + L2("Module 1 Review", "Repaso del Módulo 1") + "</a>. " + L2("A conceptual achievement, not a formal assessment grade or a speaking result.", "Un logro conceptual, no una calificación formal ni un resultado oral.") + "</span>";
  }
  ui.journey = function (lang) {
    var el = root.document.getElementById("sk-journey"), api = root.SLLearn; if (!el || !api || !api.ready) return Promise.resolve();
    /* Dec 17 (Scout's release checks, Dec 16 grading policy): the Quick Check (Practice) state, from the same records as the
       lesson's end screen. Completion-based: every question answered = complete, whatever the score; SkillScore is apart. */
    function qcCell(lid) { var q = api.ccStatus ? api.ccStatus(lid) : { state: "none" };
      if (q.state === "complete") return '<td data-qc="complete">✓ ' + L2("Complete", "Completa") + '<br><span class="sl2-small">' + L2("Full Practice credit after you submit the code in Canvas: ", "Crédito completo de Práctica cuando entregues el código en Canvas: ") + esc(q.where) + "</span></td>";
      if (q.state === "honored") return '<td data-qc="honored">✓ ' + L2("Completed earlier", "Completada antes") + '<br><span class="sl2-small">' + L2("Your earlier code still counts. Canvas: ", "Tu código anterior sigue contando. Canvas: ") + esc(q.where) + "</span></td>";
      if (q.state === "partial") return '<td data-qc="partial">' + L2(q.answered + " of " + q.n + " answered", q.answered + " de " + q.n + " respondidas") + '<br><span class="sl2-small">' + L2("The code appears when every question is answered.", "El código aparece cuando respondas todas las preguntas.") + "</span></td>";
      if (q.state === "todo") return '<td data-qc="todo">' + L2("Not started", "Sin empezar") + "</td>";
      return '<td data-qc="none">—</td>'; }
    ENV = Object.assign({}, ENV || {}, { lang: lang || (ENV && ENV.lang) || "en", path: (root.SL2 && root.SL2.path && root.SL2.path() === "col") ? "col" : "hs" });
    return api.ready.then(function () {
      var units = [1], rows = [];
      units.forEach(function (u) {
        var list = arr(api.manifest && api.manifest.placements).filter(function (p) { return p.kind === "initial" && p.lesson.indexOf("u" + u + "-") === 0 && !p.awaiting; })
          .sort(function (a, b) { return keyOrder(a.key) - keyOrder(b.key); });
        var seen = {}; list = list.filter(function (p) { if (seen[p.lesson]) return false; seen[p.lesson] = 1; return true; });
        rows = rows.concat(list.map(function (p) { return { u: u, p: p }; }));
      });
      var OR = root.SLOrient, orWait = OR && OR.loaded ? OR.loaded() : null;   // TA3 decisions §4: the orientation's Classroom Readiness state
      var ccWait = root.SLCardChecks && root.SLCardChecks.ready ? root.SLCardChecks.ready("u1-") : null;   // Dec 17: Quick Check status column
      return Promise.all([badges()].concat(rows.map(function (x) { return api.lesson(x.p.lesson); })).concat(rows.map(function (x) { return bank(x.p.lesson); })).concat([orWait, ccWait])).then(function (v) {
        v = v.slice(0, 1 + 2 * rows.length);
        var G = v[0], Ls = v.slice(1, 1 + rows.length), Bs = v.slice(1 + rows.length);
        var shown = rows.map(function (x, i) { return { u: x.u, p: x.p, L: Ls[i], B: Bs[i] }; }).filter(function (x) { return x.L; });
        if (!shown.length) { el.hidden = true; el.innerHTML = ""; return; }
        // Combined RC8 (Nov 29): badges are counted over lessons that have one (a bankless overview has none).
        var nBadge = shown.filter(function (x) { return badgeOf(x.L.id, G); }).length;   // the orientation has no lesson badge, so it is not counted
        var earned = 0, RC = [], tr = shown.map(function (x) {
          // TA3 decisions (Dec 1, 21:28, §4): the orientation has no SkillScore. Its row shows Classroom Readiness (before the
          // core eight) or the Classroom Ready emblem and completed formative practice (after), never "Challenge coming".
          var OS = OR && x.L.id === OR.LESSON ? OR.journey(ENV.lang === "es") : null;
          if (OS) {
            var prO = api.placementRecord ? api.placementRecord(x.L.id + "@" + x.p.key) : null;
            if (root.SLRecognition) RC.push({ id: x.L.id, title: tx(x.L.title), href: "#/concept/" + x.L.id, level: "readiness", readiness: OS, score: null, best: 0, date: "", finished: !!(prO && prO.finished), viewed: !!(prO && prO.viewed), standing: OS.standing, badge: "" });
            return "<tr><th scope=\"row\"><a href=\"#/concept/" + esc(x.L.id) + "\">" + esc(tx(x.L.title)) + "</a></th>" +
              "<td>" + (OS.ready ? "✓ " : "") + esc(OS.standing) + "</td><td>" + esc(OS.practice) + '<br><span class="sl2-small">' + esc(OS.note) + "</span></td>" +
              qcCell(x.L.id) + "<td>—</td><td>" + (prO && prO.finished ? "✓ " + L2("Cards finished", "Tarjetas terminadas") : "—") + "</td><td>" + (OS.emblem || "—") + "</td><td></td></tr>";
          }
          var r = rec(x.L.id), s = x.B ? status(x.B, r, ENV.path) : null, b = badgeOf(x.L.id, G), pr = api.placementRecord ? api.placementRecord(x.L.id + "@" + x.p.key) : null;
          var tk = s || track(null, r, ENV.path); if (tk.badge) earned++;
          // TA1-18 (prototype): the same facts for the recognition layout (js/recognition.js); nothing new is computed or stored.
          if (root.SLRecognition) { var lvRC = root.SLRecognition.levelOf(tk), g1 = x.B ? gate(x.B, r, ENV.path) : null;
            RC.push({ id: x.L.id, title: tx(x.L.title), href: "#/concept/" + x.L.id, level: lvRC, score: x.B && r.seen.length ? s.score : null, best: x.B && r.seen.length ? s.best : 0,
              date: (function (dt) { return dt ? fmtDate(dt) : ""; })(lvRC === "mastery" ? tk.mastery : lvRC === "advanced" ? tk.advanced : lvRC === "proficient" ? tk.badge : ""), finished: !!(pr && pr.finished), viewed: !!(pr && pr.viewed),
              standing: standingLabel(standing(g1, !!(pr && pr.finished), !!(pr && pr.viewed)), ENV.lang) + (g1 && g1.by === "override" && !g1.proficient ? " · " + L2("Complete; badge still to earn.", "Completada; insignia por ganar.") : ""), badge: b && tk.badge ? tx(b.name) : "" }); }   // G-1 (Dec 7, approved)
          var miss = s && r.seen.length ? s.objectives.filter(function (o) { return o.essential && !o.shown; }).length : 0;
          return "<tr><th scope=\"row\"><a href=\"#/concept/" + esc(x.L.id) + "\">" + esc(tx(x.L.title)) + "</a></th>" +
            // D-014: one student-centered description of where the student is (Ready to learn … Proficiency demonstrated).
            "<td>" + (function () { var g0 = x.B ? gate(x.B, r, ENV.path) : null, st = standing(g0, !!(pr && pr.finished), !!(pr && pr.viewed));
              return (st === "proficient" || st === "alternative" ? "✓ " : "") + esc(standingLabel(st, ENV.lang)); })() + "</td>" +
            qcCell(x.L.id) +
            "<td>" + (!x.B ? '<span class="sl2-small">' + L2("Challenge coming", "Desafío próximamente") + "</span>" : r.seen.length ? "<b>" + s.score + "</b> · " + esc(lvl(s.level)) + (s.best > s.score ? '<br><span class="sl2-small">' + L2("Highest ", "Más alto ") + s.best + "</span>" : "") : L2("Not started", "Sin empezar")) + "</td>" +
            // Finding 014: advancement (what opens the next lesson) and proficiency (SkillScore 80 on this pathway) are
            // separate columns; a teacher's authorization or a high school result never shows as proficiency.
            (function () { var g = x.B ? gate(x.B, r, ENV.path) : null;
              if (!g) return "<td>—</td><td>" + (pr && pr.finished ? "✓ " + L2("Cards finished", "Tarjetas terminadas") : "—") + "</td>";
              var adv = !g.met ? '<span class="sl2-small">' + L2("Mastery at SkillScore 80", "Dominio con SkillScore 80") + "<br>" + L2("Separate from Quick Check completion and Canvas Practice credit", "Aparte de completar la comprobación rápida y del crédito de Práctica en Canvas") + "</span>"   // Dec 17: Scout's release check
                : "✓ " + (g.by === "score" ? L2("By SkillScore", "Por SkillScore") : g.by === "alternative" ? L2("Alternative assessment", "Evaluación alternativa") : g.by === "override" ? L2("Teacher-authorized", "Autorizado por el profesor") + '<br><span class="sl2-small sk-g1">' + L2("Complete; badge still to earn.", "Completada; insignia por ganar.") + "</span>" : L2("High school result", "Resultado de preparatoria"));   // G-1 (Dec 7, approved)
              var prof = g.proficient ? "✓ " + L2("Demonstrated", "Demostrada") + '<br><span class="sl2-small">' + esc(fmtDate(g.proficient)) + "</span>"
                : '<span class="sl2-small">' + L2("Pending", "Pendiente") + (g.hsEarned ? "<br>" + L2("High school: demonstrated (" + esc(fmtDate(g.hsEarned)) + ")", "Preparatoria: demostrada (" + esc(fmtDate(g.hsEarned)) + ")") : "") + "</span>";
              return "<td>" + adv + "</td><td>" + prof + "</td>"; })() +
            "<td>" + (b ? (tk.badge ? "★ " + esc(tx(b.name)) + (tk.mastery ? " · " + L2("Conceptual Mastery", "Dominio conceptual") : tk.advanced ? " · " + L2("Advanced", "Nivel avanzado") : "") : '<span class="sl2-small">☆ ' + esc(tx(b.name)) + "</span>") : "—") + "</td>" +
            "<td>" + (miss ? '<a href="#/concept/' + esc(x.L.id) + '">' + L2("Review: " + miss + " idea(s) not shown yet", "Repaso: " + miss + " idea(s) aún sin demostrar") + "</a>" : "") + "</td></tr>";
        }).join("");
        el.hidden = false;
        if (root.SLRecognition && root.SLRecognition.on()) {   // TA1-18 prototype layout (preview, local copy or teacher view until approved)
          el.innerHTML = '<h2 class="sl2-h2" id="sk-journey-h">' + L2("My Learning Journey", "Mi recorrido de aprendizaje") + "</h2>" +
            '<p class="sl2-small">' + L2("Recognition shows how well you understand each lesson's concepts (SkillScore). Speaking performances are assessed by your teacher in class and in Canvas.", "El reconocimiento muestra qué tan bien comprendes los conceptos de cada lección (SkillScore). Tus presentaciones orales las evalúa tu profesor en clase y en Canvas.") + "</p>" +
            '<p><b>' + L2("Module 1 lesson badges: " + earned + " of " + nBadge, "Insignias de lección del módulo 1: " + earned + " de " + nBadge) + "</b> " + unitLine(earned, nBadge) + "</p>" +   // kept in both layouts (Phase C; restored in the TA1-18 layout, Nov 30)
            root.SLRecognition.journeyHtml(RC, ENV.lang, root.SLRecognition.mode()) +
            '<p class="sl2-small">' + L2("SkillScore is practice, not a grade. It is saved only in this browser.", "SkillScore es práctica, no una calificación. Se guarda solo en este navegador.") + "</p>";
          return;
        }
        el.innerHTML = '<h2 class="sl2-h2" id="sk-journey-h">' + L2("My Learning Journey", "Mi recorrido de aprendizaje") + "</h2>" +
          '<p class="sl2-small">' + L2("Quick Checks are Practice: answer every question and submit the full code in Canvas for full Practice credit, whatever your score.", "Las comprobaciones rápidas son Práctica: responde todas las preguntas y entrega el código completo en Canvas para obtener el crédito completo de Práctica, sin importar tu resultado.") + "</p>" +
          '<p class="sl2-small">' + L2("Different things, kept apart: finishing a lesson's cards, demonstrating mastery (SkillScore 80, or your teacher's authorization; a lower score never stops you from going on to the next lesson), proficiency (SkillScore 80 on your pathway), badges for understanding its concepts, and speaking performances, which your teacher assesses in class and in Canvas, not here.",
            "Cosas distintas, por separado: terminar las tarjetas de una lección, demostrar dominio (SkillScore 80 o la autorización de tu profesor; una puntuación menor nunca te impide pasar a la siguiente lección), la competencia (SkillScore 80 en tu ruta), las insignias por comprender sus conceptos y las presentaciones orales, que tu profesor evalúa en clase y en Canvas, no aquí.") + "</p>" +
          '<p><b>' + L2("Module 1 lesson badges: " + earned + " of " + nBadge, "Insignias de lección del módulo 1: " + earned + " de " + nBadge) + "</b> " +
          unitLine(earned, nBadge) + "</p>" +
          '<div class="sl2-tablewrap"><table class="sl2-table"><caption class="sr">' + L2("Module 1 concept lessons", "Lecciones de concepto del módulo 1") + '</caption><thead><tr><th scope="col">' + L2("Lesson", "Lección") + '</th><th scope="col">' + L2("Where I am", "Dónde estoy") +
          '</th><th scope="col">' + L2("Quick Check (Practice credit)", "Comprobación rápida (crédito de Práctica)") + '</th><th scope="col">SkillScore</th><th scope="col">' + L2("Lesson complete", "Lección completada") + '</th><th scope="col">' + L2("Proficiency", "Competencia") + '</th><th scope="col">' + L2("Lesson badge", "Insignia de lección") + '</th><th scope="col">' + L2("Suggested review", "Repaso sugerido") + "</th></tr></thead><tbody>" + tr + "</tbody></table></div>" +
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
  root.SLSkill.ready = READY;
  /** Finding 010: { required, met, by: "score"|"kept"|"override"|null, on, score, best, need }; required null = not known yet. */
  root.SLSkill.gate = function (id, path) {
    // A Challenge that is listed (or whose list could not be read) but failed to load: what the record already shows still
    // counts (no relock); otherwise the lesson is not complete and the view says why, with Try again.
    if (ERR[id] || (BADGES_ERR && /^u\d-/.test(id || "") && !NOW[id])) {
      var r = rec(id), p = path === "col" ? "col" : "hs", t = track(null, r, p), hs = track(null, r, "hs"), ov = r.override && r.override[p];
      var by = t.badge ? "score" : p === "col" && hs.badge ? "kept" : ov ? "override" : null;
      return { required: true, met: !!by, by: by, on: by === "score" ? t.badge : by === "kept" ? hs.badge : ov || null, score: t.score, best: t.best, need: CONFIG.proficient,
        proficient: t.badge || null, authorized: ov || null, hsEarned: p === "col" ? hs.badge || null : null, error: true };
    }
    // Nov 30 (package smoke): once the badge list is known, a lesson with no listed Challenge has no bank to fetch (no 404s).
    if (LISTED && !LISTED[id] && !NOW[id]) return { required: false, met: true, by: null };
    // TA6.2 (Dec 2): until the badge list is known, never guess: asking for a bank that may not exist (the orientation has
    // none) logged a missing file on the preview. READY loads every listed bank and redraws.
    if (!LISTED && !BADGES_ERR && !Object.prototype.hasOwnProperty.call(NOW, id)) { badges(); return { required: null, met: true, by: null, unknown: true }; }
    if (!Object.prototype.hasOwnProperty.call(NOW, id)) { bank(id); return { required: null, met: true, by: null, unknown: true }; }
    return gate(NOW[id], rec(id), path);
  };
  /** TA6.2 dashboard: a module's Challenge lessons in module order (lesson-badges.json). */
  root.SLSkill.moduleLessons = function (unit) { return badges().then(function (G) { return arr(G && G.badges).filter(function (b) { return b.unit === unit; }).map(function (b) { return b.lesson; }); }, function () { return []; }); };
  root.SLSkill.retry = retryBank;
  root.SLSkill.failed = function (id) { return !!ERR[id] || BADGES_ERR; };
  root.SLSkill.overrideHtml = overrideHtml;
  /** Finding 019 (Learning Support Manager): record an authorized alternative assessment's completion (date only). */
  root.SLSkill.recordAlternative = function (id, path) { put(id, withAlternative(rec(id), path, today())); changed(id); };
  root.SLSkill.bulldogSvg = bulldogSvg;   // Finding 015: Duke's prototype art (js/companion.js)
  READY.then(function () { changed(null); });
  // On a fresh load of My Achievements the page is drawn before this file loads: fill the journey now.
  if (root.document.getElementById("sk-journey")) ui.journey(/^es/.test(root.document.documentElement.lang || "") ? "es" : "en");
})(typeof window !== "undefined" ? window : this);
