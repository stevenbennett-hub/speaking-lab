/* Speak Up | The Speaking Lab — C12 Phase C: Unit Review (#/review/u1), draft.
   Six sections, one at a time (progressive disclosure): Remember the Journey, Review the Big Ideas, Make the Connections,
   Challenge Yourself (practice quiz from its own pool), Your Personalized Study Plan, Prepare for Your Assessment.
   Data: data/learn/review/u<N>.json (draft; the production filter leaves it out until approved). Lesson content (terms,
   takeaways, diagrams) is read from the lessons themselves, never copied. Practice only: nothing here is a grade.
   Record: speakup-unitquiz-v1 = { v: 1, units: { "1": { best, attempts, last: { date, pct, missed: [ids] }, achieved } } }:
   numbers, dates and question ids only (never answers, text or names). Connections and reflections store nothing.
   SLUnitReview.core is pure and tested in Node (tests/unitreview.test.mjs). */
(function (root) {
  "use strict";
  var arr = function (x) { return Array.isArray(x) ? x : []; };
  var isDate = function (s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s); };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  var order = function (list, seed) { return list.slice().sort(function (a, b) { return hash(seed + ":" + a.id) - hash(seed + ":" + b.id) || (a.id < b.id ? -1 : 1); }); };
  var onPath = function (q, path) { return !q.path || q.path === path; };

  /** The questions for one attempt: perLesson from every lesson first, then the rest, up to size; deterministic per attempt. */
  function pickQuiz(R, path, attempt) {
    var Z = R.quiz || {}, pool = arr(Z.pool).filter(function (q) { return onPath(q, path); }), seed = "u" + R.unit + "#" + path + "#" + attempt, out = [];
    // College pathway (Phase C review): each lesson's college-objective item is always included, then the rest of its share.
    arr(R.lessons).forEach(function (l) {
      var mine = order(pool.filter(function (q) { return q.lesson === l; }), seed + l), col = mine.filter(function (q) { return q.path === "col"; });
      col.concat(mine.filter(function (q) { return col.indexOf(q) < 0; })).slice(0, Z.perLesson || 3).forEach(function (q) { out.push(q); });
    });
    order(pool.filter(function (q) { return out.indexOf(q) < 0; }), seed).forEach(function (q) { if (out.length < (Z.size || 25)) out.push(q); });
    return order(out, seed + "order").map(function (q) { return q.id; });
  }
  function optionOrder(q, attempt) { return order(arr(q.options), q.id + "|" + attempt).map(function (o) { return o.id; }); }
  /** Make the Connections (Mr. Bennett, Nov 30, 23:41): the order of a scenario decision's choices. Deterministic from the
      unit, scenario and decision ids only (never the attempt, the language, the support level or which choice is correct), so
      the order is the same while a student answers, retries, switches language or changes language support, and the stored
      choice ids (and anything saved under them) never change. Authors may store the correct choice first; the shown position
      does not reveal it. Scoring and selection are untouched (scenarios are never scored). */
  function choiceOrder(R, sid, i) {
    var s = arr(R && R.connections).filter(function (x) { return x.id === sid; })[0], st = s && arr(s.steps)[i];
    return st ? order(arr(st.options), "scenario|u" + R.unit + "|" + sid + "-" + i).map(function (o) { return o.id; }) : [];
  }
  /** Score an attempt: answers = { qid: optionId }. An empty answer is wrong (the form asks before submitting). */
  function grade(R, ids, answers) {
    var Q = {}; arr(R.quiz && R.quiz.pool).forEach(function (q) { Q[q.id] = q; });
    var missed = [], right = 0;
    ids.forEach(function (id) { var q = Q[id], c = q && arr(q.options).filter(function (o) { return o.correct; })[0]; if (c && answers[id] === c.id) right++; else missed.push(id); });
    return { right: right, total: ids.length, pct: ids.length ? Math.round(100 * right / ids.length) : 0, missed: missed };
  }
  function emptyUnit() { return { best: 0, attempts: 0, last: null, achieved: null }; }
  function readUnit(raw) {
    var u = emptyUnit(); if (!raw || typeof raw !== "object") return u;
    var n = function (v) { return typeof v === "number" && v >= 0 && v <= 100 ? Math.round(v) : 0; };
    u.best = n(raw.best); u.attempts = typeof raw.attempts === "number" && raw.attempts >= 0 ? Math.floor(raw.attempts) : 0;
    u.achieved = isDate(raw.achieved) ? raw.achieved : null;
    var l = raw.last; u.last = l && typeof l === "object" && isDate(l.date) ? { date: l.date, pct: n(l.pct), missed: arr(l.missed).filter(function (x) { return /^p\d{2}$/.test(x); }) } : null;
    return u;
  }
  /** Phase C review: separate high school and college results (lesson proficiency is per pathway too). An earlier
   *  single record (before Nov 27) is read as the high school record. Shape: { hs: unit, col: unit }. */
  function readUnits(raw) {
    if (raw && typeof raw === "object" && (raw.hs || raw.col)) return { hs: readUnit(raw.hs), col: readUnit(raw.col) };
    return { hs: readUnit(raw), col: emptyUnit() };
  }
  function recordAttempt(u0, g, today) {
    var u = readUnit(JSON.parse(JSON.stringify(u0)));
    u.attempts += 1; u.best = Math.max(u.best, g.pct); u.last = { date: today, pct: g.pct, missed: g.missed.slice() };
    return u;
  }
  /** Communication Essentials: every required lesson proficient on this pathway (SkillScore track badge) AND quiz best >= pass. */
  function achievement(R, lessonTracks, unit, pass) {
    var need = arr(R.lessons).filter(function (l) { return !(lessonTracks[l] && lessonTracks[l].badge); });
    var quizOk = unit.best >= (pass || (R.quiz && R.quiz.pass) || 80);
    return { earned: !need.length && quizOk, lessonsNeeded: need, quizOk: quizOk, best: unit.best };
  }
  /** Study plan: lessons below proficiency (with their suggested cards), then cards behind the last quiz's misses. */
  function studyPlan(R, lessonInfo, unit) {
    var Q = {}; arr(R.quiz && R.quiz.pool).forEach(function (q) { Q[q.id] = q; });
    var plan = arr(R.lessons).map(function (l) {
      var info = lessonInfo[l] || {}, cards = arr(info.cards).slice();
      (unit.last ? unit.last.missed : []).forEach(function (id) { var q = Q[id]; if (q && q.review.lesson === l && cards.indexOf(q.review.card) < 0) cards.push(q.review.card); });
      return { lesson: l, proficient: !!info.badge, score: info.score || 0, started: !!info.started, cards: cards,
               missed: (unit.last ? unit.last.missed : []).filter(function (id) { return Q[id] && Q[id].lesson === l; }).length };
    });
    return plan.filter(function (p) { return !p.proficient || p.cards.length; }).sort(function (a, b) { return (a.proficient - b.proficient) || (b.missed - a.missed); });
  }
  function validate(R, lessonIds) {
    var e = [], two = function (v, w) { if (!v || !v.en || !v.es) e.push(w + ": needs English and Spanish"); };
    if (!R || R.schema !== 1) return ["schema must be 1"];
    two(R.title, "title"); arr(R.journey && R.journey.paragraphs).forEach(function (p, i) { two(p, "journey " + i); });
    var ids = {};
    arr(R.quiz && R.quiz.pool).forEach(function (q) {
      var w = "quiz " + q.id; if (ids[q.id]) e.push(w + " repeated"); ids[q.id] = 1;
      if (arr(R.lessons).indexOf(q.lesson) < 0) e.push(w + ": lesson not in this module");
      two(q.prompt, w); two(q.explain, w);
      if (arr(q.options).filter(function (o) { return o.correct === true; }).length !== 1) e.push(w + ": exactly one correct option");
      arr(q.options).forEach(function (o) { two(o.text, w + " option " + o.id); });
      if (!q.review || !q.review.lesson || !/^c\d{2}$/.test(q.review.card || "")) e.push(w + ": review card");
    });
    arr(R.connections).forEach(function (s) { two(s.title, s.id); two(s.setup, s.id); arr(s.steps).forEach(function (st, i) {
      if (arr(st.options).filter(function (o) { return o.correct; }).length !== 1) e.push(s.id + " step " + (i + 1) + ": exactly one correct option");
      if (arr(st.skills).length < 1) e.push(s.id + " step " + (i + 1) + ": skills"); }); });
    ["hs", "col"].forEach(function (p) { var n = arr(R.quiz && R.quiz.pool).filter(function (q) { return onPath(q, p); }).length; if (n < (R.quiz && R.quiz.size || 25)) e.push(p + ": pool smaller than the quiz"); });
    if (lessonIds) arr(R.lessons).forEach(function (l) { if (lessonIds.indexOf(l) < 0) e.push("lesson " + l + " missing"); });
    return e;
  }
  var core = { readUnits: readUnits, pickQuiz: pickQuiz, optionOrder: optionOrder, choiceOrder: choiceOrder, grade: grade, emptyUnit: emptyUnit, readUnit: readUnit, recordAttempt: recordAttempt, achievement: achievement, studyPlan: studyPlan, validate: validate };
  root.SLUnitReview = { core: core };

  /* ---------- the student interface (browser only) ---------- */
  if (!root.document || !root.fetch) return;
  var X = root.SL2; if (!X || !X.addRoute) return;
  var KEY = "speakup-unitquiz-v1", MEM = null, R = null, LESSONS = {}, ST = { step: 0, unit: 1, quiz: null, conn: {} };
  var es = function () { return document.documentElement.lang === "es" || (function () { try { return (root.localStorage.getItem("speakup-lang") || "") === "es"; } catch (e) { return false; } })(); };
  var L2 = function (en, sp) { return es() ? sp : en; };
  var tx = function (v) { return v ? (es() ? v.es || v.en : v.en) : ""; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var path = function () { try { return X.path && X.path() === "col" ? "col" : "hs"; } catch (e) { return "hs"; } };
  var today = function () { try { return X.today ? X.today() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  var getJ = function (u) { return root.fetch(u, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  var SK = function () { return root.SLSkill && root.SLSkill.ui; };
  function memory() { var s = SK(); return !!(s && s.memoryMode && s.memoryMode()); }
  function loadAll() { if (memory()) return MEM || (MEM = { v: 1, units: {} }); try { var A = JSON.parse(root.localStorage.getItem(KEY) || "null"); if (A && A.v === 1 && A.units) return A; } catch (e) {} return { v: 1, units: {} }; }
  function saveAll(A) { if (memory()) { MEM = A; return; } try { root.localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} }
  function unitRec(p) { return readUnits(loadAll().units[String(ST.unit)])[p || path()]; }
  function putUnit(u, p) { var A = loadAll(), U = readUnits(A.units[String(ST.unit)]); U[p || path()] = u; A.units[String(ST.unit)] = U; saveAll(A); }
  var STEPS = [["Remember the Journey", "Recuerda el recorrido"], ["Review the Big Ideas", "Repasa las grandes ideas"], ["Make the Connections", "Haz las conexiones"],
               ["Challenge Yourself", "Ponte a prueba"], ["Your Personalized Study Plan", "Tu plan de estudio personal"], ["Prepare for Your Assessment", "Prepárate para tu evaluación"]];
  function lessonTitle(l) { var L = LESSONS[l]; return L ? tx(L.title) : l; }
  function cardLink(l, c) {
    var L = LESSONS[l], i = L ? L.cards.map(function (x) { return x.id; }).indexOf(c) : -1, h = L && L.cards[i] ? tx(L.cards[i].heading) : c;
    return '<a href="#/concept/' + esc(l) + '/card/' + esc(c) + '">' + esc(lessonTitle(l)) + " · " + L2("card ", "tarjeta ") + (i + 1) + ": " + esc(h) + "</a>";
  }
  /** Per-lesson SkillScore tracks on this pathway, from the stored records and the banks. */
  function lessonInfo() {
    var s = SK(); if (!s) return Promise.resolve({});
    var all = s.records().lessons || {}, out = {};
    return Promise.all(arr(R.lessons).map(function (l) {
      return s.bank(l).then(function (B) {
        var C = root.SLSkill.core, rec = C.readRecord(all[l]);
        if (!B) { out[l] = { badge: null, score: 0, started: false, cards: [] }; return; }
        var st = C.status(B, rec, path());
        out[l] = { badge: st.badge, score: st.score, started: rec.seen.length > 0, hsKept: st.hsKept, cards: rec.seen.length ? st.recommend.map(function (x) { return x.card; }).filter(Boolean) : [] };   // not started: the Challenge comes first
      });
    })).then(function () { return out; });
  }

  /* TA1-27 (Nov 30, prototype): two review modes for the Big Ideas, Read & Review (this view) and Flashcard Practice
     (js/flashcards.js, the reusable component). Switching keeps both places (page memory): the open lessons here and the
     card, side and marks there. No lock, no score. */
  function flashResolve(c, l) {
    var L = LESSONS[c.lesson]; if (!L) return {};
    var V = {}; arr(L.vocabulary).forEach(function (v) { V[v.id] = v; });
    var C = {}; L.cards.forEach(function (x) { C[x.id] = x; });
    var g = function (v) { return v ? (l === "es" ? v.es || v.en : v.en) : ""; }, first = null;
    var explain = arr(c.explain).map(function (e) {
      if (e.vocab && V[e.vocab]) return g(V[e.vocab].term) + ": " + g(V[e.vocab].def);
      if (e.point && C[e.point[0]]) { first = first || e.point[0]; var pts = C[e.point[0]].points[l] || C[e.point[0]].points.en; return String(pts[e.point[1]] || "").replace(/\*\*/g, ""); }
      return "";
    }).filter(Boolean);
    var T = root.SLTheory && root.SLTheory.data ? root.SLTheory.data() : null, TE = {}; if (T && T.entries) T.entries.forEach(function (e) { TE[e.id] = e; });
    return { explain: explain, href: "#/concept/" + c.lesson + (first ? "/card/" + first : ""), theory: arr(c.theory).filter(function (id) { return TE[id]; }).map(function (id) { return { href: "#/theory/" + id, title: g(TE[id].title) }; }) };
  }
  function bigModes(deck) {
    var m = ST.big === "cards" && deck ? "cards" : "read";
    return deck ? '<p class="ur-modes" role="group" aria-label="' + L2("Review mode", "Modo de repaso") + '"><button type="button" class="btn sm" data-ur-act="big-read" aria-pressed="' + (m === "read") + '">📖 ' + L2("Read & Review", "Leer y repasar") + '</button> <button type="button" class="btn sm" data-ur-act="big-cards" aria-pressed="' + (m === "cards") + '">🃏 ' + L2("Flashcard Practice", "Práctica con tarjetas") + "</button></p>" : "";
  }
  function viewBigIdeas() {
    var F = root.SLFlash, deck = F && F.deck ? F.deck("u" + ST.unit) : null;
    if (deck && ST.big === "cards") {
      F.bind("u" + ST.unit, function (sel) { return draw().then(function () { var b = document.querySelector("#ur-root .fc " + sel) || document.querySelector("#ur-root .fc [data-fc=flip]"); if (b && !b.disabled) b.focus(); }); });
      return bigModes(deck) + "<p>" + L2("Try to answer each question in your head (or aloud) before you show the answer.", "Intenta responder cada pregunta mentalmente (o en voz alta) antes de mostrar la respuesta.") + "</p>" + F.html("u" + ST.unit, deck, es() ? "es" : "en", flashResolve);
    }
    return bigModes(deck) + viewRead();
  }
  function viewRead() {
    var p = path(), opened = ST.open || {};
    return "<p>" + L2("Open a lesson to see its key terms, the ideas to remember and its diagrams. Every item comes from the lesson itself.", "Abre una lección para ver sus términos clave, las ideas para recordar y sus diagramas. Todo viene de la propia lección.") + "</p>" +
      arr(R.lessons).map(function (l) {
        var L = LESSONS[l]; if (!L) return "";
        var cards = L.cards.filter(function (c) { return !c.path || c.path === p; });
        var lv = supportLv(), H = root.SLTermHelp, lg = es() ? "es" : "en";   // D-32-1: presentation only; TA1-28 shared rule
        var terms = arr(L.vocabulary).map(function (v) { return "<li><b>" + esc(tx(v.term)) + "</b>" + (H ? H.gloss(v.term, lg, lv) : "") + ": " + esc(tx(v.def)) + "</li>"; }).join("");
        var tfold = terms && H ? H.fold(arr(L.vocabulary).map(function (v) { return v.term; }), lg, lv) : "";
        var take = cards.filter(function (c) { return c.type === "takeaways"; }).map(function (c) { return (es() ? c.points.es : c.points.en).map(function (x) { return "<li>" + esc(x.replace(/\*\*/g, "")) + "</li>"; }).join(""); }).join("");
        var diag = cards.filter(function (c) { return c.image && (c.image.kind === "diagram" || c.image.kind === "comparison"); }).map(function (c) {
          var src = typeof c.image.src === "string" ? c.image.src : (es() ? c.image.src.es : c.image.src.en);
          return '<figure class="ur-fig"><img src="' + esc(src) + '" alt="' + esc(tx(c.image.alt)) + '" loading="lazy"><figcaption>' + cardLink(l, c.id) + "</figcaption></figure>";
        }).join("");
        return '<details class="ur-lesson" data-ur-lesson="' + esc(l) + '"' + (opened[l] ? " open" : "") + "><summary>" + esc(tx(L.title)) + "</summary>" + (terms ? "<h4>" + L2("Key terms", "Términos clave") + '</h4><ul class="ur-terms">' + terms + "</ul>" + tfold : "") +
          (take ? "<h4>" + L2("Remember", "Recuerda") + "</h4><ul>" + take + "</ul>" : "") + (diag ? "<h4>" + L2("Diagrams", "Diagramas") + '</h4><div class="ur-figs">' + diag + "</div>" : "") +
          '<p class="sl2-small"><a href="#/concept/' + esc(l) + '">' + L2("Open the whole lesson", "Abrir toda la lección") + "</a></p></details>";
      }).join("");
  }
  /** RC7: normal Module 1 completion = every lesson complete (SkillScore 80 or a teacher's authorization) and the After the
      Podium reflection (or a teacher-recorded alternative format or exception). Separate from the conceptual badge above;
      the reflection never adds SkillScore, proficiency or mastery. */
  function completionHtml() {
    var RF = root.SLReflect, m = RF && RF.moduleStatus ? RF.moduleStatus(ST.unit) : null; if (!m || !m.required) return "";
    var S = root.SLSkill, done = arr(R.lessons).filter(function (l) { try { var g = S && S.gate ? S.gate(l, path()) : null; return g && g.met; } catch (e) { return false; } }).length, all = arr(R.lessons).length;
    var by = m.by === "alternative" ? L2("alternative format recorded by your teacher", "formato alternativo registrado por tu profesor") : m.by === "exception" ? L2("exception recorded by your teacher", "excepción registrada por tu profesor") : L2("finished", "terminada");
    var ok = done === all && m.met;
    return '<section class="sl2-card ur-complete" aria-labelledby="ur-complete-h"><h3 id="ur-complete-h">' + L2("Module " + ST.unit + " completion", "Completar el Módulo " + ST.unit) + (ok ? ' <span class="lr-chip is-ok">' + L2("Complete", "Completo") + "</span>" : "") + "</h3><ul>" +
      "<li" + (done === all ? ' class="is-ok"' : "") + ">" + (done === all ? "✓ " : "") + L2("Lessons complete: ", "Lecciones completas: ") + done + " / " + all + "</li>" +
      "<li" + (m.met ? ' class="is-ok"' : "") + ">" + (m.met ? "✓ " : "") + '<a href="#/reflect/u' + ST.unit + '">' + L2("After the Podium: post-speech reflection", "After the Podium: reflexión después del discurso") + "</a> · " + (m.met ? esc(by) : L2("after your Self-Introduction Speech", "después de tu discurso de presentación")) + "</li></ul>" +
      '<p class="sl2-small">' + L2("The reflection is required but never graded, and it doesn't add to SkillScore or badges.", "La reflexión es obligatoria, pero nunca se califica y no suma a SkillScore ni a las insignias.") + "</p></section>";
  }
  /* ---------- TA1-32 (Mr. Bennett, Nov 30, 2026): the Module Review on the Guided Learning layout ----------
     One reusable architecture for every module (data/learn/review/u<N>.json): the class meeting's sidebar (cm-map, with the
     six stages and the language-support control), its header, progress bar, card and Previous/Continue bar, one activity or
     question at a time. Stage places are page memory (ST.sub per stage), so revisiting a stage returns to the same screen.
     Reused components: SLFlash (TA1-27), SLRecognition emblems (TA1-18), the TA1-23 progress-card visual language, Theory
     Library links, lesson vocabulary. Nothing new is stored: the practice-quiz record (speakup-unitquiz-v1) is unchanged, and
     no proficiency is inferred from flashcard ratings or scenario answers. No locks. */
  var PURPOSE = [["See how the module's lessons build on one another.", "Mira cómo se conectan las lecciones del módulo."], ["Recall each big idea before you check it.", "Recuerda cada gran idea antes de comprobarla."],
    ["Use several skills at once in real situations, one decision at a time.", "Usa varias habilidades a la vez en situaciones reales, una decisión a la vez."], ["Practice questions from every lesson. Practice only, never a grade.", "Preguntas de práctica de todas las lecciones. Solo práctica, nunca una calificación."],
    ["What you've shown, what to practice next, and how to get there.", "Lo que ya demostraste, qué practicar y cómo lograrlo."], ["A checklist to get ready, with the right resources one click away.", "Una lista para prepararte, con los recursos a un clic."]];
  var LICON = { "u1-respectful-audience": "👂", "u1-symbols-and-meaning": "🌹", "u1-transactional-communication": "🔄", "u1-communication-barriers": "📢", "u1-speech-anxiety": "🌱", "u1-delivery-fundamentals": "🔊", "u1-ethical-communication": "⚖️", "u1-keyword-rehearsal": "🗂️", "u1-speaking-way": "🐾" };
  function sub(i) { ST.sub = ST.sub || {}; return ST.sub[i] || 0; }
  function setSub(i, v) { ST.sub = ST.sub || {}; ST.sub[i] = v; }
  function connSteps() { var out = []; arr(R.connections).forEach(function (s) { arr(s.steps).forEach(function (st, i) { out.push({ s: s, st: st, i: i, n: s.steps.length }); }); }); return out; }
  /** How many screens a stage has (Connections: one per decision; Challenge: one per question while a set is open). */
  function screens(i) { if (i === 2) return Math.max(1, connSteps().length); if (i === 3 && ST.quiz && !ST.quiz.result) return ST.quiz.ids.length; return 1; }
  /* D-32-1 (Mr. Bennett, Nov 30, 2026, 22:01 CT): the review may read the student's own language-support level (the global
     preference, changed in the sidebar at any time; refresh() redraws without touching ST, so places are kept) for
     PRESENTATION ONLY: which vocabulary help opens and whether the other language's term is shown beside it. It never
     touches scores, proficiency, achievements, question choice or difficulty, progression or expectations, and nothing
     about it is stored or sent. Language support is an accessibility tool, not a measure of ability. */
  function supportLv() { try { return X.supportLevel ? X.supportLevel() : "supported"; } catch (e) { return "supported"; } }
  function emblemFor(level) { try { return root.SLRecognition && root.SLRecognition.emblem ? root.SLRecognition.emblem(level, es() ? "es" : "en", { compact: true }) : ""; } catch (e) { return ""; } }
  function lessonImg(ref) {
    var L = ref && LESSONS[ref.lesson], c = L && L.cards.filter(function (x) { return x.id === ref.card; })[0], im = c && c.image; if (!im || !im.present) return "";
    var src = typeof im.src === "string" ? im.src : (es() ? im.src.es || im.src.en : im.src.en);
    return '<figure class="ur-ill"><img src="' + esc(src) + '" alt="' + esc(tx(im.alt)) + '" loading="lazy"' + (im.width ? ' width="' + im.width + '" height="' + im.height + '"' : "") + "></figure>";
  }
  function wordsFor(lessons) {
    var seen = {}, items = [];
    lessons.forEach(function (l) { var L = LESSONS[l]; arr(L && L.vocabulary).forEach(function (v) { if (!seen[v.id]) { seen[v.id] = 1; items.push({ v: v, l: l }); } }); });
    if (!items.length) return ""; items = items.slice(0, 8);
    var lv = supportLv(), H = root.SLTermHelp, lg = es() ? "es" : "en";   // TA1-28: the shared rule (conversations.js termHelp)
    var WC = root.SLWordCoach && root.SLWordCoach.forTerm ? root.SLWordCoach : null;
    return '<details class="cv-words ur-words" data-ur-support="' + esc(lv) + '"' + (lv === "guided" ? " open" : "") + "><summary>" + L2("Words to know", "Palabras clave") + " (" + items.length + ")</summary><dl>" + items.map(function (it) {
      var v = it.v, wc = WC ? WC.forTerm(it.l, v.id, { lang: es() ? "es" : "en", support: lv }, null) : "";
      return "<div><dt>" + esc(tx(v.term)) + (H ? H.gloss(v.term, lg, lv) : "") + "</dt><dd>" + esc(tx(v.def)) + wc + "</dd></div>"; }).join("") + "</dl>" +
      (H ? H.fold(items.map(function (it) { return it.v.term; }), lg, lv) : "") + "</details>";
  }

  /* 1. Remember the Journey: a visual roadmap (milestones, icons, one takeaway, an expandable explanation, the TA1-18 emblem). */
  function viewJourney(info) {
    var J = R.journey || {}, P = arr(J.paragraphs), Ls = arr(J.lessons);
    var steps = P.slice(1).map(function (p, i) {
      var l = Ls[i + 1], L = l && LESSONS[l], tk = L && L.cards.filter(function (c) { return c.type === "takeaways"; })[0];
      // TA1-31 (Dec 1): the milestone's one takeaway is the lesson's own takeaway point named in journey.takeawayPoint
      // (default: the first), so a lesson whose first point is a contrast (the linear model) shows its central idea.
      var ti = (J.takeawayPoint && J.takeawayPoint[l]) || 0;
      var first = tk ? String((es() ? tk.points.es : tk.points.en)[ti] || "").replace(/\*\*/g, "") : "", t = info && l ? info[l] : null;
      // TA1-31: an emblem appears only for a saved accomplishment (a SkillScore badge on this pathway), never for viewing.
      var lvl = t && t.badge ? (t.score >= 100 ? "mastery" : t.score >= 90 ? "advanced" : "proficient") : null;
      return '<li class="ur-ms"><span class="ur-msdot" aria-hidden="true">' + (LICON[l] || "★") + '</span><div class="ur-msbody"><p class="ur-mstitle"><b>' + (i + 1) + ". " + esc(l ? lessonTitle(l) : "") + "</b> " + (lvl ? emblemFor(lvl) : "") + "</p>" +
        (first ? '<p class="ur-mstake">' + esc(first) + "</p>" : "") +
        // TA1-31: the review action is visible on every milestone; only the longer explanation stays folded.
        (l ? '<p class="ur-msact"><a class="btn ur-msbtn" href="#/concept/' + esc(l) + '">' + L2("Revisit the lesson", "Repasar la lección") + '<span class="sr"> · ' + esc(lessonTitle(l)) + "</span></a></p>" : "") +
        '<details class="ur-msmore"><summary>' + L2("More about this step", "Más sobre este paso") + "</summary><p>" + esc(tx(p)) + "</p></details></div></li>";
    }).join("");
    return '<p class="ur-lede">' + esc(tx(P[0])) + '</p><ol class="ur-road">' + steps + '</ol><p class="ur-q"><b>' + esc(tx(J.question)) + "</b> " + L2("Think about it, or share your answer with a partner. Nothing here is saved.", "Piénsalo o comparte tu respuesta con un compañero. Aquí no se guarda nada.") + "</p>";
  }

  /* 3. Make the Connections: one decision per screen, stacked answer cards, feedback for the choice, concept links. */
  function viewConnection() {
    var all = connSteps(), k = Math.min(sub(2), all.length - 1), x = all[k]; if (!x) return "";
    var key = x.s.id + "-" + x.i, done = ST.conn[key], name = "urc-" + key, T = root.SLTheory && root.SLTheory.data ? root.SLTheory.data() : null;
    var opts = choiceOrder(R, x.s.id, x.i).map(function (oid) { return arr(x.st.options).filter(function (o) { return o.id === oid; })[0]; }).map(function (o) {
      var pick = done && done.choice === o.id, cls = pick ? (o.correct ? " is-right" : " is-wrong") : "";
      return '<label class="ur-ans' + cls + '"><input type="radio" name="' + name + '" value="' + o.id + '"' + (pick ? " checked" : "") + '><span class="ur-ansx">' + esc(tx(o.text)) + "</span>" + (pick ? '<span class="ur-mark" aria-hidden="true">' + (o.correct ? "✓" : "✗") + "</span>" : "") + "</label>"; }).join("");
    var chosen = done && arr(x.st.options).filter(function (o) { return o.id === done.choice; })[0];
    var fb = done ? '<div class="lr-fbbox ' + (done.right ? "is-ok" : "is-no") + '"><p><b>' + (done.right ? "✓ " + L2("Yes.", "Sí.") : "✗ " + L2("Not quite. Try another answer.", "Todavía no. Prueba otra respuesta.")) + "</b></p>" +
      (done.right ? "<p>" + esc(tx(x.st.explain)) + "</p>" : (chosen && chosen.feedback ? "<p>" + esc(tx(chosen.feedback)) + "</p>" : "<p>" + L2("Look back at the situation and the lesson ideas below.", "Vuelve a mirar la situación y las ideas de las lecciones abajo.") + "</p>")) +
      '<p class="sl2-small">' + L2("Connects: ", "Conecta: ") + x.st.skills.map(lessonTitle).map(esc).join(" · ") + "</p><p class=\"sl2-small\">" + arr(x.st.review).map(function (r) { return cardLink(r.lesson, r.card); }).join("<br>") + "</p></div>" : "";
    return '<p class="ur-scnk">' + L2("Situation ", "Situación ") + (arr(R.connections).indexOf(x.s) + 1) + " " + L2("of ", "de ") + arr(R.connections).length + " · " + L2("decision ", "decisión ") + (x.i + 1) + " " + L2("of ", "de ") + x.n + "</p>" +
      '<h3 class="ur-scnh">' + esc(tx(x.s.title)) + "</h3>" + (x.i === 0 ? lessonImg(x.s.image) : "") + '<p class="ur-setup">' + esc(tx(x.s.setup)) + "</p>" +
      '<fieldset class="ur-qbox"><legend class="ur-qtext">' + esc(tx(x.st.prompt)) + '</legend><div class="ur-answers">' + opts + "</div>" +
      '<p><button type="button" class="btn primary" data-ur-conn="' + key + '">' + L2("Check my answer", "Comprobar mi respuesta") + '</button></p><div aria-live="polite" id="urfb-' + key + '">' + fb + "</div></fieldset>" +
      wordsFor(x.st.skills) + (T ? '<p class="sl2-small"><a href="#/theory">' + L2("Theory Library", "Biblioteca de teorías") + "</a></p>" : "");
  }

  /* 4. Challenge Yourself: the existing practice set (same pool, same scoring), shown one question at a time in the SkillScore
     layout; feedback after the whole set is submitted, exactly as before. */
  function viewQuiz() {
    var u = unitRec(), p = path(), Q = {}, pass = (R.quiz && R.quiz.pass) || 80; arr(R.quiz.pool).forEach(function (q) { Q[q.id] = q; });
    var head = (u.attempts ? '<p class="sl2-small">' + L2("Attempts: ", "Intentos: ") + u.attempts + " · " + L2("Best: ", "Mejor: ") + "<b>" + u.best + "%</b>" + (u.last ? " · " + L2("Last: ", "Último: ") + u.last.pct + "%" : "") + "</p>" : "");
    var Z = ST.quiz;
    if (Z && Z.path !== p && !Z.result) { ST.quiz = Z = null; head += '<p class="lr-chip" role="status">' + L2("Your pathway changed, so that unfinished set was set aside. Start a new set for this pathway.", "Cambió tu nivel, así que ese grupo sin terminar se dejó de lado. Empieza un grupo nuevo para este nivel.") + "</p>"; }
    if (!Z) return "<p>" + L2("About 25 practice questions drawn from every lesson, separate from each lesson's SkillScore Challenge. Answer one at a time, then submit the set to see feedback for each question. Score " + pass + "% or higher (with every lesson badge) to earn Communication Essentials.",
      "Unas 25 preguntas de práctica de todas las lecciones, distintas del Desafío SkillScore de cada lección. Responde una por una y luego envía el grupo para ver la retroalimentación de cada pregunta. Obtén " + pass + " % o más (con todas las insignias de las lecciones) para ganar Fundamentos de la comunicación.") + "</p>" + head +
      '<p><button type="button" class="btn primary" data-ur-act="quiz">' + (u.attempts ? L2("Try a new set of questions", "Intentar un nuevo grupo de preguntas") : L2("Start the practice set", "Empezar el grupo de práctica")) + "</button></p>";
    if (Z.result) {
      var miss = Z.result.missed.map(function (id) { var q = Q[id]; return q ? '<li><p class="ur-missq">' + esc(tx(q.prompt)) + "</p><p>" + esc(tx(q.explain)) + '</p><p class="sl2-small">' + L2("Review: ", "Repasa: ") + cardLink(q.review.lesson, q.review.card) + "</p></li>" : ""; }).join("");
      return '<div class="ur-result" tabindex="-1" id="ur-result"><p class="si-scorek">' + L2("This practice set", "Este grupo de práctica") + '</p><p class="si-scoren">' + Z.result.right + " / " + Z.result.total + '</p><p class="sl2-small">' + Z.result.pct + "% · " + L2("practice only, never a grade", "solo práctica, nunca una calificación") + "</p><p>" +
        (Z.result.pct >= pass ? L2("You reached the practice goal for this module.", "Alcanzaste la meta de práctica de este módulo.") : L2("Your study plan now lists the cards behind the questions you missed.", "Tu plan de estudio ahora indica las tarjetas de las preguntas que fallaste.")) + "</p></div>" +
        (miss ? "<h3>" + L2("Questions to look at again", "Preguntas para volver a mirar") + '</h3><ol class="ur-misses">' + miss + "</ol>" : '<p class="is-ok">✓ ' + L2("Every answer was correct.", "Todas las respuestas fueron correctas.") + "</p>") +
        '<p><button type="button" class="btn primary" data-ur-go="4">' + L2("See my study plan", "Ver mi plan de estudio") + '</button> <button type="button" class="btn" data-ur-act="quiz">' + L2("Try a new set", "Intentar un nuevo grupo") + "</button></p>";
    }
    var n = Math.min(sub(3), Z.ids.length - 1), id = Z.ids[n], q = Q[id], answered = Z.ids.filter(function (x) { return Z.answers[x]; }).length;
    var opts = optionOrder(q, Z.attempt).map(function (oid) { var o = q.options.filter(function (x) { return x.id === oid; })[0];
      return '<label class="ur-ans"><input type="radio" name="urq-' + id + '" value="' + o.id + '" data-urq="' + id + '"' + (Z.answers[id] === o.id ? " checked" : "") + '><span class="ur-ansx">' + esc(tx(o.text)) + "</span></label>"; }).join("");
    return '<p class="ur-scnk">' + L2("Question ", "Pregunta ") + (n + 1) + " " + L2("of ", "de ") + Z.ids.length + " · " + answered + " " + L2("answered", "respondidas") + "</p>" +
      '<fieldset class="ur-qbox sk-q"><legend class="ur-qtext sk-prompt">' + esc(tx(q.prompt)) + '</legend><div class="ur-answers">' + opts + "</div></fieldset>" +
      (n === Z.ids.length - 1 || answered === Z.ids.length ? '<p id="ur-qmsg" role="status" aria-live="polite"></p><p><button type="button" class="btn primary" data-ur-act="submit">' + L2("Submit my answers", "Enviar mis respuestas") + "</button></p>" : '<p class="sl2-small">' + L2("Use Continue to go to the next question; you can come back to any question before you submit.", "Usa Continuar para ir a la siguiente pregunta; puedes volver a cualquier pregunta antes de enviar.") + "</p>");
  }

  /* 5. Your Personalized Study Plan: the Keep Building Your Skills design (TA1-23). Demonstrated = SkillScore badge on this
     pathway (never flashcard ratings or scenario answers). */
  function viewPlan(info) {
    var u = unitRec(), a = achievement(R, info, u), plan = studyPlan(R, info, u), G = ST.badges, UA = G && arr(G.unitAchievements).filter(function (x) { return x.unit === ST.unit; })[0];
    var shown = arr(R.lessons).filter(function (l) { return info[l] && info[l].badge; }), total = arr(R.lessons).length;
    var lvl = function (l) { var t = info[l] || {}; return t.badge ? (t.score >= 100 ? "mastery" : t.score >= 90 ? "advanced" : "proficient") : "growing"; };
    var head = '<div class="si si-progress ur-plancard"><p class="si-eyebrow">' + L2("Your study plan", "Tu plan de estudio") + '</p><h3 class="si-h">' + (shown.length === total ? L2("You've shown every lesson's ideas!", "¡Demostraste las ideas de todas las lecciones!") : L2("Keep building your skills!", "¡Sigue desarrollando tus habilidades!")) + "</h3>" +
      '<div class="si-now"><div class="si-score"><span class="si-scorek">' + L2("Lessons demonstrated", "Lecciones demostradas") + '</span><span class="si-scoren">' + shown.length + " / " + total + '</span><span class="sl2-small">' + L2("SkillScore 80 or higher on your pathway", "SkillScore 80 o más en tu nivel") + "</span></div></div>" +
      '<div class="si-bar" role="img" aria-label="' + esc(shown.length + " / " + total) + '"><span class="si-fill" style="width:' + Math.round(100 * shown.length / Math.max(1, total)) + '%"></span></div></div>';
    var demo = shown.length ? '<h3 class="ur-ph">' + L2("Understanding you've shown", "Comprensión que ya demostraste") + '</h3><ul class="ur-shown">' + shown.map(function (l) { return "<li>" + emblemFor(lvl(l)) + " " + esc(lessonTitle(l)) + "</li>"; }).join("") + "</ul>" : "";
    var rows = plan.length ? '<h3 class="ur-ph">' + L2("Recommended for more practice", "Recomendado para practicar más") + '</h3><ol class="ur-plan">' + plan.map(function (p) {
      var why = !p.proficient ? (p.started ? L2("SkillScore ", "SkillScore ") + p.score + " · " + L2("next goal 80", "próxima meta 80") : L2("Challenge not started", "Desafío sin empezar")) : L2("Shown; missed on the last practice set", "Demostrada; con fallos en el último grupo de práctica");
      return '<li class="ur-planrow"><p><b>' + esc(lessonTitle(p.lesson)) + '</b> <span class="sl2-small">(' + esc(why) + ")</span></p>" + (p.cards.length ? "<ul>" + p.cards.map(function (c) { return "<li>" + cardLink(p.lesson, c) + "</li>"; }).join("") + "</ul>" : "") +
        (!p.proficient ? '<p class="sl2-small"><a href="#/concept/' + esc(p.lesson) + '">' + L2("Then try its SkillScore Challenge (on the lesson's last card)", "Luego intenta su Desafío SkillScore (en la última tarjeta de la lección)") + "</a></p>" : "") + "</li>"; }).join("") + "</ol>"
      : '<p class="is-ok">✓ ' + L2("Nothing to review right now: every lesson is demonstrated and your last practice set had no misses.", "Nada que repasar por ahora: todas las lecciones están demostradas y tu último grupo de práctica no tuvo fallos.") + "</p>";
    var F = root.SLFlash, fs = F && F.state ? F.state("u" + ST.unit) : null, again = fs ? Object.keys(fs.marks || {}).filter(function (k) { return fs.marks[k] === "again"; }).length : 0;
    var acts = '<h3 class="ur-ph">' + L2("Review activities", "Actividades de repaso") + '</h3><ul class="ur-acts"><li><button type="button" class="linkbtn" data-ur-go="1">' + L2("Flashcard practice", "Práctica con tarjetas") + "</button>" + (again ? " · " + L2(again + " card(s) you marked to practice again (your own rating, not a score)", again + " tarjeta(s) que marcaste para practicar otra vez (tu propia valoración, no una puntuación)") : "") + "</li>" +
      '<li><button type="button" class="linkbtn" data-ur-go="2">' + L2("Make the Connections", "Haz las conexiones") + '</button></li><li><button type="button" class="linkbtn" data-ur-go="3">' + L2("Another practice set", "Otro grupo de práctica") + "</button></li></ul>";
    var ach = UA ? '<h3 class="ur-ph">' + L2("Achievements available", "Logros disponibles") + '</h3><div class="sk-badge' + (a.earned ? " is-earned" : "") + '"><span class="sk-glyph" aria-hidden="true">' + (a.earned ? "★" : "☆") + '</span><div><p class="sk-bname">' + esc(tx(UA.name)) +
      (a.earned ? ' <span class="lr-chip is-ok">' + L2("Earned", "Obtenido") + (u.achieved ? " · " + esc(X.fmtLong ? X.fmtLong(u.achieved) : u.achieved) : "") + "</span>" : "") + '</p><p class="sl2-small">' + esc(tx(UA.claim)) + " " + esc(tx(UA.note)) + "</p>" +
      (a.earned ? "" : "<ul>" + (a.lessonsNeeded.length ? "<li>" + L2("Lesson badges still needed: ", "Insignias de lección que faltan: ") + a.lessonsNeeded.map(function (l) { return '<a href="#/concept/' + esc(l) + '">' + esc(lessonTitle(l)) + "</a>"; }).join(", ") + "</li>" : '<li class="is-ok">✓ ' + L2("Every lesson badge earned", "Todas las insignias de las lecciones obtenidas") + "</li>") +
        (a.quizOk ? '<li class="is-ok">✓ ' + L2("Practice set goal reached", "Meta del grupo de práctica alcanzada") + "</li>" : "<li>" + L2("Practice set: best ", "Grupo de práctica: mejor ") + u.best + "% · " + L2("goal ", "meta ") + ((R.quiz && R.quiz.pass) || 80) + "%</li>") + "</ul>") + "</div></div>" +
      (root.SLTiwy && root.SLTiwy.collectionHtml ? root.SLTiwy.collectionHtml(es() ? "es" : "en") : "") : "";
    var next = plan.length ? plan[0] : null;
    var nx = '<h3 class="ur-ph">' + L2("Your next step", "Tu siguiente paso") + "</h3><p>" + (next ? (next.cards.length ? L2("Start with ", "Empieza con ") + cardLink(next.lesson, next.cards[0]) + "." : '<a href="#/concept/' + esc(next.lesson) + '">' + esc(lessonTitle(next.lesson)) + "</a>") : L2("Prepare for your assessment: open the checklist in the last step.", "Prepárate para tu evaluación: abre la lista del último paso.")) + "</p>";
    return head + demo + rows + acts + ach + completionHtml() + nx + '<p class="sl2-small">' + L2("Based on your SkillScore and your last practice set. Flashcard ratings and scenario answers are for practice and never count as demonstrated understanding.", "Según tu SkillScore y tu último grupo de práctica. Las valoraciones de las tarjetas y las respuestas de las situaciones son práctica y nunca cuentan como comprensión demostrada.") + "</p>";
  }

  /* 6. Prepare for Your Assessment: the approved points, plus an interactive checklist with direct links (page memory only). */
  function viewAssessment() {
    var A = R.assessment || {}, C = ST.check || (ST.check = {});
    var items = [["flash", L2("Review the big ideas with flashcards", "Repasa las grandes ideas con tarjetas"), 1], ["conn", L2("Work through the real-world connections", "Resuelve las conexiones con situaciones reales"), 2],
      ["quiz", L2("Take a practice set and read the feedback", "Haz un grupo de práctica y lee la retroalimentación"), 3], ["plan", L2("Follow your study plan's recommendations", "Sigue las recomendaciones de tu plan de estudio"), 4], ["canvas", L2("Check Canvas for the date, time and instructions", "Revisa en Canvas la fecha, la hora y las instrucciones"), null]];
    return '<ul class="ur-prep">' + arr(A.points).map(function (p) { return "<li>" + esc(tx(p)) + "</li>"; }).join("") + "</ul>" +
      '<h3 class="ur-ph">' + L2("Your preparation checklist", "Tu lista de preparación") + '</h3><ul class="ur-check">' + items.map(function (x) {
        return '<li><label><input type="checkbox" data-ur-check="' + x[0] + '"' + (C[x[0]] ? " checked" : "") + "> " + x[1] + "</label>" + (x[2] != null ? ' <button type="button" class="linkbtn" data-ur-go="' + x[2] + '">' + L2("Go", "Ir") + " →</button>" : "") + "</li>"; }).join("") + "</ul>" +
      '<p class="sl2-small">' + L2("Your checkmarks stay on this page only; they are a study aid, never a grade.", "Tus marcas se quedan solo en esta página; son una ayuda de estudio, nunca una calificación.") + "</p>";
  }

  function sidebar() {
    var done = ST.seen || {};
    return '<nav class="cm-map ur-map" id="ur-map" aria-label="' + L2("Module review steps", "Pasos del repaso del módulo") + '"><div class="cm-mapin"><button type="button" class="cm-mapclose" data-ur-map="close" aria-label="' + L2("Close the steps", "Cerrar los pasos") + '">×</button>' +
      '<p class="cm-maph">' + esc(tx(R.title)) + '</p><p class="cm-mapsub">' + L2("Six steps · go in any order", "Seis pasos · en el orden que quieras") + '</p><ul class="cm-maptop">' + STEPS.map(function (s, i) {
        return '<li><button type="button" class="cm-maplink' + (i === ST.step ? " is-current" : "") + '" data-ur-go="' + i + '"' + (i === ST.step ? ' aria-current="step"' : "") + '><span class="cm-tag">' + L2("Step ", "Paso ") + (i + 1) + (done[i] && i !== ST.step ? " · ✓ " + L2("visited", "visitado") : "") + "</span>" + esc(L2(s[0], s[1])) + "</button></li>"; }).join("") + "</ul>" +
      '<div class="cm-mapfoot"><ul><li><a href="#/concept">' + L2("Module lessons", "Lecciones del módulo") + '</a></li><li><a href="#/theory">' + L2("Theory Library", "Biblioteca de teorías") + '</a></li><li><a href="#/achievements">' + L2("My Learning Journey", "Mi recorrido de aprendizaje") + "</a></li></ul>" +
      (X.supportToggle ? '<div class="cm-support" data-notr>' + X.supportToggle(true) + "</div>" : "") + "</div></div></nav>";
  }
  function navBar() {
    var i = ST.step, k = sub(i), n = screens(i), first = i === 0 && k === 0, last = i === STEPS.length - 1;
    var nextLabel = k < n - 1 ? L2("Continue", "Continuar") : last ? "" : esc(L2(STEPS[i + 1][0], STEPS[i + 1][1]));
    return '<div class="cm-nav sl2-noprint"><button type="button" class="btn cm-prev" data-ur-step="-1"' + (first ? " disabled" : "") + ">← " + L2("Previous", "Anterior") + "</button>" +
      '<span class="cm-hint">' + L2("One step at a time", "Un paso a la vez") + "</span>" + (nextLabel ? '<button type="button" class="btn primary cm-next" data-ur-step="1">' + nextLabel + " →</button>" : '<button type="button" class="btn cm-again" data-ur-go="0">↺ ' + L2("Back to the start", "Volver al inicio") + "</button>") + "</div>";
  }
  function draw(focusId) {
    var el = document.getElementById("ur-root"); if (!el || !R) return Promise.resolve();
    var i = ST.step; ST.seen = ST.seen || {}; ST.seen[i] = true;
    var body = (i === 0 || i === 4 ? lessonInfo() : Promise.resolve(null)).then(function (info) { return i === 0 ? viewJourney(info) : i === 1 ? viewBigIdeas() : i === 2 ? viewConnection() : i === 3 ? viewQuiz() : i === 4 ? viewPlan(info) : viewAssessment(); });
    return body.then(function (html) {
      var k = sub(i), n = screens(i), pct = Math.round(100 * (i + (n > 1 ? (k + 1) / n : 1)) / STEPS.length);
      el.innerHTML = '<div class="cm-shell ur-shell" data-ur-step-now="' + i + '">' + sidebar() + '<div class="cm-main"><button type="button" class="btn cm-maptoggle sl2-noprint" data-ur-map="open" aria-controls="ur-map" aria-expanded="false">☰ ' + L2("Review steps", "Pasos del repaso") + "</button>" +
        (R.status !== "approved" && root.SLLearn && root.SLLearn.notesOn && root.SLLearn.notesOn() ? '<p class="cm-draftnote">' + L2("Draft for instructor review", "Borrador para revisión del profesor") + "</p>" : "") +
        '<p class="cm-eyebrow">' + esc(tx(R.title)) + " · " + L2("Step ", "Paso ") + (i + 1) + " " + L2("of ", "de ") + STEPS.length + '</p><h1 class="cm-title" id="ur-h" tabindex="-1">' + esc(L2(STEPS[i][0], STEPS[i][1])) + '</h1><p class="cm-sub">' + esc(L2(PURPOSE[i][0], PURPOSE[i][1])) + "</p>" +
        '<div class="cm-meta"><span class="cm-pill">' + L2("Practice · never a grade", "Práctica · nunca una calificación") + '</span><span class="cm-right">' + (n > 1 ? (k + 1) + " / " + n : "") + '</span></div><div class="cm-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<section class="cm-card ur-card" aria-labelledby="ur-h">' + html + "</section>" + navBar() + '<p class="sr" role="status" aria-live="polite" id="ur-live"></p></div></div>';
      var f = focusId && (document.getElementById(focusId) || document.querySelector(focusId)); if (f) f.focus();
    });
  }
  function go(step, k) { if (step !== ST.step) { ST.step = step; } if (k != null) setSub(step, k); var mp = document.getElementById("ur-map"); if (mp) mp.classList.remove("is-open"); return draw("ur-h"); }
  function onClick(e) {
    var t = e.target.closest("[data-ur-go],[data-ur-act],[data-ur-conn],[data-ur-step],[data-ur-map]"); if (!t || !document.getElementById("ur-root").contains(t)) return;
    if (t.hasAttribute("data-ur-map")) { var mp = document.getElementById("ur-map"), open = t.getAttribute("data-ur-map") === "open"; if (mp) mp.classList.toggle("is-open", open); var tg = document.querySelector("[data-ur-map=open]"); if (tg) tg.setAttribute("aria-expanded", String(open)); if (open) { var c0 = mp && mp.querySelector(".cm-maplink.is-current"); if (c0) c0.focus(); } else if (tg) tg.focus(); return; }
    if (t.hasAttribute("data-ur-go")) return go(Number(t.getAttribute("data-ur-go")));
    if (t.hasAttribute("data-ur-step")) {
      var d = Number(t.getAttribute("data-ur-step")), i = ST.step, k = sub(i), n = screens(i);
      if (d > 0) { if (k < n - 1) { setSub(i, k + 1); return draw("ur-h"); } if (i < STEPS.length - 1) return go(i + 1); return; }
      if (k > 0) { setSub(i, k - 1); return draw("ur-h"); } if (i > 0) { ST.step = i - 1; setSub(i - 1, Math.max(0, screens(i - 1) - 1)); return draw("ur-h"); } return;
    }
    if (t.getAttribute("data-ur-act") === "big-read" || t.getAttribute("data-ur-act") === "big-cards") { ST.big = t.getAttribute("data-ur-act") === "big-cards" ? "cards" : "read"; var a0 = t.getAttribute("data-ur-act"); return draw().then(function () { var b = document.querySelector('[data-ur-act="' + a0 + '"]'); if (b) b.focus(); }); }
    if (t.getAttribute("data-ur-act") === "quiz") { var u = unitRec(), at = u.attempts + 1; ST.quiz = { attempt: at, path: path(), ids: pickQuiz(R, path(), at), answers: {}, result: null }; setSub(3, 0); return draw("ur-h"); }
    if (t.getAttribute("data-ur-act") === "submit") return submitQuiz();
    var k2 = t.getAttribute("data-ur-conn");
    if (k2) {
      var parts = k2.split("-"), s = arr(R.connections).filter(function (x) { return x.id === parts[0]; })[0], st = s && s.steps[Number(parts[1])];
      var ch = document.querySelector('input[name="urc-' + k2 + '"]:checked'); if (!st) return;
      if (!ch) { document.getElementById("urfb-" + k2).innerHTML = "<p>" + L2("Choose an answer first.", "Primero elige una respuesta.") + "</p>"; return; }
      var c = arr(st.options).filter(function (o) { return o.correct; })[0];
      ST.conn[k2] = { choice: ch.value, right: c && ch.value === c.id }; return draw().then(function () { var f = document.getElementById("urfb-" + k2); if (f) { f.setAttribute("tabindex", "-1"); f.focus(); } });
    }
  }
  function submitQuiz() {
    var Z = ST.quiz; if (!Z) return;
    if (Z.path !== path()) { ST.quiz = null; return draw("ur-h"); }   // pathway changed mid-set: nothing is recorded
    var left = Z.ids.filter(function (id) { return !Z.answers[id]; });
    if (left.length) { var m = document.getElementById("ur-qmsg"); if (m) m.textContent = L2("Answer every question first (" + left.length + " left). Question " + (Z.ids.indexOf(left[0]) + 1) + " is the first one left.", "Primero responde todas las preguntas (faltan " + left.length + "). La primera que falta es la " + (Z.ids.indexOf(left[0]) + 1) + "."); return; }
    Z.result = grade(R, Z.ids, Z.answers);
    var u = recordAttempt(unitRec(Z.path), Z.result, today());
    return lessonInfo().then(function (info) { if (!u.achieved && achievement(R, info, u).earned) u.achieved = today(); putUnit(u, Z.path); return draw("ur-result"); });
  }
  function onChange(e) {
    var t = e.target; if (!t || !t.closest || !t.closest("#ur-root")) return;
    if (t.hasAttribute("data-urq") && ST.quiz && !ST.quiz.result) { ST.quiz.answers[t.getAttribute("data-urq")] = t.value; var nv = document.querySelector("#ur-root .cm-nav"); if (nv) nv.outerHTML = navBar(); return; }
    if (t.hasAttribute("data-ur-check")) { ST.check = ST.check || {}; ST.check[t.getAttribute("data-ur-check")] = t.checked; }
  }
  function onSubmit(e) { if (e.target && e.target.id === "ur-quiz") { e.preventDefault(); submitQuiz(); } }
  function view() { return '<div class="wrap sl2 app-view ur-wrap cm-wide" id="sl2-main"><div id="ur-root" data-notr><p class="sl2-small">' + L2("Loading…", "Cargando…") + "</p></div></div>"; }
  function after(r) {
    var a = r && r.args && r.args[0], m = /^u(\d)$/.exec(a || "u1"), n = m ? Number(m[1]) : 1;
    if (n !== ST.unit) { ST = { step: 0, unit: n, quiz: null, conn: {} }; }
    // TA6.1 (D3): the formative Module Review opens with its module (closes the TA5-W02 gap: it had no date check).
    // SLLearn.moduleClosed uses SL2.unitOpen, so the teacher view and the development preview behave as before.
    var LN = root.SLLearn, mc = LN && LN.moduleClosed ? LN.moduleClosed("u" + n + "-review") : null;
    if (mc) { var el0 = document.getElementById("ur-root"); if (el0) { el0.innerHTML = LN.closedHtml(mc); var h0 = el0.querySelector("h1"); if (h0) h0.focus(); } return; }
    // TA6.2 (D4): the Classroom Orientation comes first (student rules only; never the teacher view).
    var orientP = LN && LN.orientLoaded ? LN.orientLoaded() : Promise.resolve();
    orientP.then(function () {
    if (LN && LN.orientOf && LN.orientOf("u" + n + "-review")) { var el1 = document.getElementById("ur-root"); if (el1) { el1.innerHTML = '<div class="sl2-card">' + LN.orientHtml({ id: "u" + n + "-review" }) + "</div>"; var h1 = el1.querySelector("#lr-lock-h"); if (h1) h1.focus(); } return; }
    Promise.all([getJ("data/learn/review/u" + n + ".json"), getJ("data/lesson-badges.json")]).then(function (res) {
      var D = res[0], el = document.getElementById("ur-root"); ST.badges = res[1];
      if (!D || validate(D).length) { R = null; if (el) el.innerHTML = '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + L2("Coming soon", "Próximamente") + "</h1><p>" + L2("The module review is being prepared.", "El repaso del módulo se está preparando.") + "</p></div>"; return; }
      R = D;
      return Promise.all(arr(R.lessons).map(function (l) { return LESSONS[l] ? null : getJ("data/learn/" + l + ".json").then(function (L) { if (L) LESSONS[l] = L; }); })).then(function () { return draw(); });
    });
    });
  }
  document.addEventListener("click", function (e) { if (document.getElementById("ur-root")) onClick(e); });
  // TA1-27: remember which lessons are open in Read & Review (page memory), so switching modes keeps the place.
  document.addEventListener("toggle", function (e) { var d = e.target; if (d && d.matches && d.matches("details[data-ur-lesson]")) { ST.open = ST.open || {}; ST.open[d.getAttribute("data-ur-lesson")] = d.open; } }, true);
  document.addEventListener("submit", function (e) { if (document.getElementById("ur-root")) onSubmit(e); });
  document.addEventListener("change", function (e) { if (document.getElementById("ur-root")) onChange(e); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var mp = document.getElementById("ur-map"); if (mp && mp.classList.contains("is-open")) { mp.classList.remove("is-open"); var tg = document.querySelector("[data-ur-map=open]"); if (tg) { tg.setAttribute("aria-expanded", "false"); tg.focus(); } } } });
  X.addRoute("review", { view: view, after: after });
  root.SLUnitReview.ui = { records: loadAll };
})(typeof window !== "undefined" ? window : globalThis);
