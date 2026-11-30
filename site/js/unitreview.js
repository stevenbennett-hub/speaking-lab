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
  var core = { readUnits: readUnits, pickQuiz: pickQuiz, optionOrder: optionOrder, grade: grade, emptyUnit: emptyUnit, readUnit: readUnit, recordAttempt: recordAttempt, achievement: achievement, studyPlan: studyPlan, validate: validate };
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

  function viewJourney() {
    var J = R.journey || {};
    return '<p class="sl2-lede">' + esc(tx(J.paragraphs[0])) + "</p>" + arr(J.paragraphs).slice(1).map(function (p, i) {
      var l = arr(J.lessons)[i + 1];
      return '<div class="ur-beat"><span class="ur-num" aria-hidden="true">' + (i + 1) + "</span><div><p>" + esc(tx(p)) + "</p>" + (l ? '<p class="sl2-small"><a href="#/concept/' + esc(l) + '">' + L2("Revisit: ", "Repasa: ") + esc(lessonTitle(l)) + "</a></p>" : "") + "</div></div>";
    }).join("") + '<p class="ur-q"><b>' + esc(tx(J.question)) + "</b> " + L2("Think about it, or share your answer with a partner. Nothing here is saved.", "Piénsalo o comparte tu respuesta con un compañero. Aquí no se guarda nada.") + "</p>";
  }
  function viewBigIdeas() {
    var p = path();
    return "<p>" + L2("Open a lesson to see its key terms, the ideas to remember and its diagrams. Every item comes from the lesson itself.", "Abre una lección para ver sus términos clave, las ideas para recordar y sus diagramas. Todo viene de la propia lección.") + "</p>" +
      arr(R.lessons).map(function (l) {
        var L = LESSONS[l]; if (!L) return "";
        var cards = L.cards.filter(function (c) { return !c.path || c.path === p; });
        var terms = arr(L.vocabulary).map(function (v) { return "<li><b>" + esc(tx(v.term)) + "</b>: " + esc(tx(v.def)) + "</li>"; }).join("");
        var take = cards.filter(function (c) { return c.type === "takeaways"; }).map(function (c) { return (es() ? c.points.es : c.points.en).map(function (x) { return "<li>" + esc(x.replace(/\*\*/g, "")) + "</li>"; }).join(""); }).join("");
        var diag = cards.filter(function (c) { return c.image && (c.image.kind === "diagram" || c.image.kind === "comparison"); }).map(function (c) {
          var src = typeof c.image.src === "string" ? c.image.src : (es() ? c.image.src.es : c.image.src.en);
          return '<figure class="ur-fig"><img src="' + esc(src) + '" alt="' + esc(tx(c.image.alt)) + '" loading="lazy"><figcaption>' + cardLink(l, c.id) + "</figcaption></figure>";
        }).join("");
        return '<details class="ur-lesson"><summary>' + esc(tx(L.title)) + "</summary>" + (terms ? "<h4>" + L2("Key terms", "Términos clave") + '</h4><ul class="ur-terms">' + terms + "</ul>" : "") +
          (take ? "<h4>" + L2("Remember", "Recuerda") + "</h4><ul>" + take + "</ul>" : "") + (diag ? "<h4>" + L2("Diagrams", "Diagramas") + '</h4><div class="ur-figs">' + diag + "</div>" : "") +
          '<p class="sl2-small"><a href="#/concept/' + esc(l) + '">' + L2("Open the whole lesson", "Abrir toda la lección") + "</a></p></details>";
      }).join("");
  }
  function viewConnections() {
    return "<p>" + L2("Real situations use several skills at once. Choose the best answer for each step; your choices aren't saved.", "Las situaciones reales usan varias habilidades a la vez. Elige la mejor respuesta en cada paso; tus elecciones no se guardan.") + "</p>" +
      arr(R.connections).map(function (s) {
        return '<section class="ur-scn" aria-labelledby="ur-' + s.id + '"><h3 id="ur-' + s.id + '">' + esc(tx(s.title)) + "</h3><p>" + esc(tx(s.setup)) + "</p>" + arr(s.steps).map(function (st, i) {
          var k = s.id + "-" + i, done = ST.conn[k], name = "urc-" + k;
          var opts = arr(st.options).map(function (o) { return '<label class="lr-opt"><input type="radio" name="' + name + '" value="' + o.id + '"' + (done && done.choice === o.id ? " checked" : "") + "> " + esc(tx(o.text)) + "</label>"; }).join("");
          var fb = done ? '<div class="lr-fbbox"><p><b>' + (done.right ? "✓ " + L2("Yes.", "Sí.") : "✗ " + L2("Not quite.", "Todavía no.")) + "</b> " + esc(tx(st.explain)) + '</p><p class="sl2-small">' + L2("Skills: ", "Habilidades: ") + st.skills.map(lessonTitle).map(esc).join(" · ") + "<br>" + arr(st.review).map(function (r) { return cardLink(r.lesson, r.card); }).join("<br>") + "</p></div>" : "";
          return '<fieldset class="ur-step"><legend>' + L2("Step ", "Paso ") + (i + 1) + ": " + esc(tx(st.prompt)) + "</legend>" + opts +
            '<p><button type="button" class="btn" data-ur-conn="' + k + '">' + L2("Check", "Comprobar") + '</button></p><div aria-live="polite" id="urfb-' + k + '">' + fb + "</div></fieldset>";
        }).join("") + "</section>";
      }).join("");
  }
  function viewQuiz() {
    var u = unitRec(), p = path(), Q = {}, pass = (R.quiz && R.quiz.pass) || 80; arr(R.quiz.pool).forEach(function (q) { Q[q.id] = q; });
    var head = "<p>" + L2("About 25 practice questions drawn from all seven lessons, separate from each lesson's SkillScore Challenge. Practice only: never a grade. Score " + pass + "% or higher (with every lesson badge) to earn Communication Essentials.",
      "Unas 25 preguntas de práctica de las siete lecciones, distintas del Desafío SkillScore de cada lección. Solo práctica: nunca una calificación. Obtén " + pass + " % o más (con todas las insignias de las lecciones) para ganar Fundamentos de la comunicación.") + "</p>" +
      (u.attempts ? '<p class="sl2-small">' + L2("Attempts: ", "Intentos: ") + u.attempts + " · " + L2("Best: ", "Mejor: ") + "<b>" + u.best + "%</b>" + (u.last ? " · " + L2("Last: ", "Último: ") + u.last.pct + "%" : "") + "</p>" : "");
    var Z = ST.quiz;
    // A quiz belongs to the pathway it started on; if the pathway changed, it is set aside (nothing recorded).
    if (Z && Z.path !== p && !Z.result) { ST.quiz = Z = null; head += '<p class="lr-chip" role="status">' + L2("Your pathway changed, so that unfinished set was set aside. Start a new set for this pathway.", "Cambió tu nivel, así que ese grupo sin terminar se dejó de lado. Empieza un grupo nuevo para este nivel.") + "</p>"; }
    if (!Z) return head + '<p><button type="button" class="btn primary" data-ur-act="quiz">' + (u.attempts ? L2("Try a new set of questions", "Intentar un nuevo grupo de preguntas") : L2("Start the practice quiz", "Empezar la prueba de práctica")) + "</button></p>";
    var items = Z.ids.map(function (id, n) {
      var q = Q[id], name = "urq-" + id, g = Z.result, ok = g && g.missed.indexOf(id) < 0;
      var opts = optionOrder(q, Z.attempt).map(function (oid) { var o = q.options.filter(function (x) { return x.id === oid; })[0];
        return '<label class="lr-opt"><input type="radio" name="' + name + '" value="' + o.id + '"' + (Z.answers[id] === o.id ? " checked" : "") + (g ? " disabled" : "") + "> " + esc(tx(o.text)) + "</label>"; }).join("");
      var fb = g ? '<div class="lr-fbbox"><p><b>' + (ok ? "✓ " + L2("Correct.", "Correcto.") : "✗ " + L2("Not quite.", "Todavía no.")) + "</b> " + esc(tx(q.explain)) + "</p>" + (ok ? "" : '<p class="sl2-small">' + L2("Review: ", "Repasa: ") + cardLink(q.review.lesson, q.review.card) + "</p>") + "</div>" : "";
      return '<fieldset class="ur-qq" data-ur-q="' + id + '"><legend>' + (n + 1) + ". " + esc(tx(q.prompt)) + "</legend>" + opts + fb + "</fieldset>";
    }).join("");
    var res = Z.result ? '<div class="sl2-card ur-result" tabindex="-1" id="ur-result"><p class="sk-score"><b>' + Z.result.right + " / " + Z.result.total + " · " + Z.result.pct + "%</b> " + L2("on this practice set.", "en este grupo de práctica.") + "</p><p>" +
      (Z.result.pct >= pass ? L2("You reached the practice goal for this module.", "Alcanzaste la meta de práctica de este módulo.") : L2("Your study plan now lists the cards behind the questions you missed.", "Tu plan de estudio ahora indica las tarjetas de las preguntas que fallaste.")) +
      '</p><p><button type="button" class="btn primary" data-ur-go="4">' + L2("See my study plan", "Ver mi plan de estudio") + '</button> <button type="button" class="btn" data-ur-act="quiz">' + L2("Try a new set", "Intentar un nuevo grupo") + "</button></p></div>" : "";
    return head + res + '<form id="ur-quiz">' + items + (Z.result ? "" : '<p id="ur-qmsg" role="status" aria-live="polite"></p><p><button type="submit" class="btn primary">' + L2("Submit my answers", "Enviar mis respuestas") + "</button></p>") + "</form>";
  }
  function viewPlan(info) {
    var u = unitRec(), a = achievement(R, info, u), plan = studyPlan(R, info, u), G = ST.badges, UA = G && arr(G.unitAchievements).filter(function (x) { return x.unit === ST.unit; })[0];
    var ach = UA ? '<div class="sk-badge' + (a.earned ? " is-earned" : "") + '"><span class="sk-glyph" aria-hidden="true">' + (a.earned ? "★" : "☆") + '</span><div><p class="sk-bname">' + esc(tx(UA.name)) +
      (a.earned ? ' <span class="lr-chip is-ok">' + L2("Earned", "Obtenido") + (u.achieved ? " · " + esc(X.fmtLong ? X.fmtLong(u.achieved) : u.achieved) : "") + "</span>" : "") + '</p><p class="sl2-small">' + esc(tx(UA.claim)) + " " + esc(tx(UA.note)) + "</p>" +
      (a.earned ? "" : "<ul>" + (a.lessonsNeeded.length ? "<li>" + L2("Lesson badges still needed: ", "Insignias de lección que faltan: ") + a.lessonsNeeded.map(function (l) { return '<a href="#/concept/' + esc(l) + '">' + esc(lessonTitle(l)) + "</a>"; }).join(", ") + "</li>" : '<li class="is-ok">✓ ' + L2("Every lesson badge earned", "Todas las insignias de lección obtenidas") + "</li>") +
        (a.quizOk ? '<li class="is-ok">✓ ' + L2("Practice quiz goal reached", "Meta de la prueba de práctica alcanzada") + "</li>" : "<li>" + L2("Practice quiz: best ", "Prueba de práctica: mejor ") + u.best + "% · " + L2("goal ", "meta ") + ((R.quiz && R.quiz.pass) || 80) + "%</li>") + "</ul>") + "</div></div>" : "";
    var rows = plan.length ? '<ol class="ur-plan">' + plan.map(function (p) {
      var why = !p.proficient ? (p.started ? L2("SkillScore ", "SkillScore ") + p.score + " · " + L2("not yet proficient", "aún no competente") : L2("Challenge not started", "Desafío sin empezar")) : L2("Proficient; missed on the last quiz", "Competente; con fallos en la última prueba");
      if (info[p.lesson] && info[p.lesson].hsKept) why += " · " + L2("badge kept from the high school pathway; the college pathway needs its objective", "insignia conservada del nivel de preparatoria; el nivel universitario necesita su objetivo");
      return "<li><p><b>" + esc(lessonTitle(p.lesson)) + "</b> <span class=\"sl2-small\">(" + esc(why) + ")</span></p>" + (p.cards.length ? "<ul>" + p.cards.map(function (c) { return "<li>" + cardLink(p.lesson, c) + "</li>"; }).join("") + "</ul>" : "") +
        (!p.proficient ? '<p class="sl2-small"><a href="#/concept/' + esc(p.lesson) + '">' + L2("Then try its SkillScore Challenge (on the lesson's last card)", "Luego intenta su Desafío SkillScore (en la última tarjeta de la lección)") + "</a></p>" : "") + "</li>";
    }).join("") + "</ol>" : '<p class="is-ok">✓ ' + L2("Nothing to review right now: every lesson is proficient and your last quiz had no misses.", "Nada que repasar por ahora: todas las lecciones son competentes y tu última prueba no tuvo fallos.") + "</p>";
    return ach + completionHtml() + "<h3>" + L2("What to review next", "Qué repasar a continuación") + "</h3>" + rows +
      '<p class="sl2-small">' + L2("Based on your SkillScore practice and your last practice quiz. Practice records, not grades.", "Según tu práctica de SkillScore y tu última prueba de práctica. Son registros de práctica, no calificaciones.") + "</p>";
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
  function viewAssessment() {
    var A = R.assessment || {};
    return "<ul class=\"ur-prep\">" + arr(A.points).map(function (p) { return "<li>" + esc(tx(p)) + "</li>"; }).join("") + "</ul>";
  }

  function stepper() {
    return '<ol class="ur-steps" role="list">' + STEPS.map(function (s, i) { return '<li><button type="button" class="ur-stepbtn' + (i === ST.step ? " is-current" : "") + '" data-ur-go="' + i + '"' + (i === ST.step ? ' aria-current="step"' : "") + "><span aria-hidden=\"true\">" + (i + 1) + "</span> " + esc(L2(s[0], s[1])) + "</button></li>"; }).join("") + "</ol>";
  }
  function draw(focusId) {
    var el = document.getElementById("ur-root"); if (!el || !R) return Promise.resolve();
    var i = ST.step, body = Promise.resolve(i === 0 ? viewJourney() : i === 1 ? viewBigIdeas() : i === 2 ? viewConnections() : i === 3 ? viewQuiz() : i === 4 ? lessonInfo().then(viewPlan) : viewAssessment());
    return body.then(function (html) {
      el.innerHTML = '<h1 class="sl2-h1">' + esc(tx(R.title)) + "</h1>" + (R.status !== "approved" ? '<p class="lr-chip">' + L2("Draft for instructor review", "Borrador para revisión del profesor") + "</p>" : "") +
        '<nav aria-label="' + L2("Review sections", "Secciones del repaso") + '">' + stepper() + "</nav>" +
        '<section class="sl2-card ur-panel" aria-labelledby="ur-h"><h2 class="sl2-h2" id="ur-h" tabindex="-1">' + (i + 1) + ". " + esc(L2(STEPS[i][0], STEPS[i][1])) + "</h2>" + html + "</section>" +
        '<p class="ur-nav">' + (i > 0 ? '<button type="button" class="btn" data-ur-go="' + (i - 1) + '">← ' + L2("Back", "Atrás") + "</button> " : "") + (i < STEPS.length - 1 ? '<button type="button" class="btn primary" data-ur-go="' + (i + 1) + '">' + esc(L2(STEPS[i + 1][0], STEPS[i + 1][1])) + " →</button>" : "") + "</p>";
      var f = focusId && document.getElementById(focusId); if (f) f.focus();
    });
  }
  function onClick(e) {
    var t = e.target.closest("[data-ur-go],[data-ur-act],[data-ur-conn]"); if (!t || !document.getElementById("ur-root").contains(t)) return;
    if (t.hasAttribute("data-ur-go")) { ST.step = Number(t.getAttribute("data-ur-go")); return draw("ur-h"); }
    if (t.getAttribute("data-ur-act") === "quiz") { var u = unitRec(), at = u.attempts + 1; ST.quiz = { attempt: at, path: path(), ids: pickQuiz(R, path(), at), answers: {}, result: null }; return draw("ur-h"); }
    var k = t.getAttribute("data-ur-conn");
    if (k) {
      var parts = k.split("-"), s = arr(R.connections).filter(function (x) { return x.id === parts[0]; })[0], st = s && s.steps[Number(parts[1])];
      var ch = document.querySelector('input[name="urc-' + k + '"]:checked'); if (!st) return;
      if (!ch) { document.getElementById("urfb-" + k).innerHTML = "<p>" + L2("Choose an answer first.", "Primero elige una respuesta.") + "</p>"; return; }
      var c = arr(st.options).filter(function (o) { return o.correct; })[0];
      ST.conn[k] = { choice: ch.value, right: c && ch.value === c.id }; return draw().then(function () { var f = document.getElementById("urfb-" + k); if (f) { f.setAttribute("tabindex", "-1"); f.focus(); } });
    }
  }
  function onSubmit(e) {
    if (!e.target || e.target.id !== "ur-quiz") return; e.preventDefault();
    var Z = ST.quiz; if (!Z) return;
    if (Z.path !== path()) { ST.quiz = null; return draw("ur-h"); }   // pathway changed mid-quiz: nothing is recorded
    Z.ids.forEach(function (id) { var c = document.querySelector('input[name="urq-' + id + '"]:checked'); if (c) Z.answers[id] = c.value; });
    var left = Z.ids.filter(function (id) { return !Z.answers[id]; }).length;
    if (left) { document.getElementById("ur-qmsg").textContent = L2("Answer every question first (" + left + " left).", "Primero responde todas las preguntas (faltan " + left + ")."); return; }
    Z.result = grade(R, Z.ids, Z.answers);
    var u = recordAttempt(unitRec(Z.path), Z.result, today());
    lessonInfo().then(function (info) { if (!u.achieved && achievement(R, info, u).earned) u.achieved = today(); putUnit(u, Z.path); return draw("ur-result"); });
  }
  function view() { return '<div class="wrap sl2 app-view ur-wrap" id="sl2-main"><div id="ur-root" data-notr><p class="sl2-small">' + L2("Loading…", "Cargando…") + "</p></div></div>"; }
  function after(r) {
    var a = r && r.args && r.args[0], m = /^u(\d)$/.exec(a || "u1"), n = m ? Number(m[1]) : 1;
    if (n !== ST.unit) { ST = { step: 0, unit: n, quiz: null, conn: {} }; }
    Promise.all([getJ("data/learn/review/u" + n + ".json"), getJ("data/lesson-badges.json")]).then(function (res) {
      var D = res[0], el = document.getElementById("ur-root"); ST.badges = res[1];
      if (!D || validate(D).length) { R = null; if (el) el.innerHTML = '<div class="sl2-card lr-msg"><h1 class="sl2-h1">' + L2("Coming soon", "Próximamente") + "</h1><p>" + L2("The module review is being prepared.", "El repaso del módulo se está preparando.") + "</p></div>"; return; }
      R = D;
      return Promise.all(arr(R.lessons).map(function (l) { return LESSONS[l] ? null : getJ("data/learn/" + l + ".json").then(function (L) { if (L) LESSONS[l] = L; }); })).then(function () { return draw(); });
    });
  }
  document.addEventListener("click", function (e) { if (document.getElementById("ur-root")) onClick(e); });
  document.addEventListener("submit", function (e) { if (document.getElementById("ur-root")) onSubmit(e); });
  X.addRoute("review", { view: view, after: after });
  root.SLUnitReview.ui = { records: loadAll };
})(typeof window !== "undefined" ? window : globalThis);
