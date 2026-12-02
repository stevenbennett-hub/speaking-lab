/* Speak Up | The Speaking Lab — After the Podium: Post-Speech Reflection (Finding 025, Mr. Bennett, Nov 29, 2026; renamed in
   RC7 so "Beyond the Podium" stays the instructional film's title; Module 1 pilot, draft).
   RC7: required for normal Module 1 completion (moduleStatus), with a teacher-authorized alternative format or exception
   (teacher code; a date only, never a reason). Still ungraded: it never awards SkillScore, proficiency or mastery.
   Imported growth records are schema-validated and copied field by field (sanitize), and everything is escaped.
   Leaving with answers that weren't copied, printed or downloaded asks first (in-page dialog; beforeunload for the tab). Learn → Practice → Prepare → Perform → Reflect → Grow.
   Route #/reflect/u1: five focused stages (recognize, evaluate, evidence, goal, celebrate) from
   data/reflections/u1-self-introduction.json. Route #/growth: My Communication Growth (a student-controlled growth record
   the student downloads and can open again; nothing is kept by the site).
   Privacy: answers live in page memory only. They are never stored, sent, graded or analyzed; copy, print and download
   are the student's choice. The only stored item is a completion date (speakup-reflect-v1 { u1: { done } }), never an
   answer. Confidence is self-reported, optional, never a score; nothing infers feelings. No SkillScore or badge.
   Opens on the first Self-Introduction performance day for the student's class group; earlier with today's class code
   (Teacher-Led Classroom Mode) or a teacher's code on the device (absence, make-up, alternative format). Learning
   Supports adapt it (simplified instructions, sentence starters, vocabulary, one question at a time, alternative
   response formats). The production filter removes the template until it is approved. */
(function (root) {
  "use strict";
  var X = root.SL2; if (!X) return;
  var D = null, ST = null, OPEN = {}, GROWTH = null, KEY = "speakup-reflect-v1";
  var ready = root.fetch("data/reflections/u1-self-introduction.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.stages) ? d : null; return !!D; });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var lang = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs() ? "es" : "en"; } catch (e) {} return /^es/.test(root.document.documentElement.lang || "") ? "es" : "en"; };
  var tx = function (v) { return v ? (lang() === "es" ? v.es || v.en : v.en) : ""; };
  var E = function (en, es) { return lang() === "es" ? es : en; };
  var has = function (id) { try { return !!(root.SLSupports && root.SLSupports.has(id)); } catch (e) { return false; } };
  var today = function () { try { return X.today ? X.today() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  function teacher() { try { return !!(X.teacherOn && X.teacherOn()); } catch (e) { return false; } }
  function opensOn() { var L = root.SLLearn; return D && L && L.keyFirstDate ? L.keyFirstDate(D.opensAt.key) : null; }
  function isOpen() {
    if (!D) return false; if (teacher() || OPEN[today()]) return true;
    try { if (root.SLTester && root.SLTester.free()) return true; } catch (e) {}   // TA1-12: Master Tester Mode (preview only)
    try { if (root.SLLearn && root.SLLearn.classModeOn && root.SLLearn.classModeOn(today())) return true; } catch (e) {}
    var o = opensOn(); return !!(o && today() >= o);
  }
  function loadRec() { try { var r = JSON.parse(root.localStorage.getItem(KEY) || "null"); return r && r.v === 1 ? r : { v: 1 }; } catch (e) { return { v: 1 }; } }
  /** Only the completion date is kept: never an answer, a rating or a goal. */
  function markDone() { var r = loadRec(); r.u1 = { done: r.u1 && r.u1.done || today() }; try { root.localStorage.setItem(KEY, JSON.stringify({ v: 1, u1: { done: r.u1.done } })); } catch (e) {} }
  /** RC7: a teacher-authorized alternative format or exception for the Module 1 reflection (teacher code; the date only). */
  function markTeacher(kind) { var r = loadRec(), u = r.u1 || {}, o = {}; if (u.done) o.done = u.done; o[kind] = today(); try { root.localStorage.setItem(KEY, JSON.stringify({ v: 1, u1: o })); } catch (e) {} }
  /** RC7: the reflection requirement for normal Module 1 completion. Never a score, proficiency or mastery. */
  function moduleStatus(n) {
    var u = n === 1 ? loadRec().u1 || {} : null; if (!u) return { required: false, met: true, by: null };
    return u.done ? { required: true, met: true, by: "reflection", on: u.done } : u.alt ? { required: true, met: true, by: "alternative", on: u.alt } : u.exempt ? { required: true, met: true, by: "exception", on: u.exempt } : { required: true, met: false, by: null };
  }
  /** RC7: an imported growth record is checked against its schema and copied field by field; anything else is dropped. */
  var MAXTXT = 2000, DAYRE = /^\d{4}-\d{2}-\d{2}$/;
  function sanitize(g) {
    if (!g || typeof g !== "object" || Array.isArray(g) || g.v !== 1 || g.kind !== "speakup-growth-record" || !Array.isArray(g.reflections) || g.reflections.length > 200) return null;
    var str = function (v) { return typeof v === "string" ? v.slice(0, MAXTXT) : ""; }, lvl = function (v) { return v === null || v === undefined ? null : Number.isInteger(v) && v >= 1 && v <= 5 ? v : undefined; };
    var ids = D ? (D.stages[1].skills || []).map(function (k) { return k.id; }) : [];
    var out = [];
    for (var i = 0; i < g.reflections.length; i++) {
      var x = g.reflections[i]; if (!x || typeof x !== "object" || Array.isArray(x)) return null;
      if (!(Number.isInteger(x.module) && x.module >= 1 && x.module <= 6) || typeof x.date !== "string" || !DAYRE.test(x.date)) return null;
      var c = null; if (x.confidence) { var b = lvl(x.confidence.before), a = lvl(x.confidence.after); if (b === undefined || a === undefined) return null; c = { before: b, after: a, selfReported: true }; }
      var sk = {}; if (x.skills && typeof x.skills === "object") Object.keys(x.skills).forEach(function (k) { var v = x.skills[k]; if (ids.indexOf(k) >= 0 && /^(?:[1-4]|na)$/.test(String(v))) sk[k] = String(v); });
      out.push({ module: x.module, assignment: str(x.assignment).slice(0, 120), date: x.date, confidence: c, skills: sk, strength: str(x.strength), improve: str(x.improve), feedback: x.feedback === null ? null : str(x.feedback), strategy: str(x.strategy), goal: str(x.goal) });
    }
    return { v: 1, kind: "speakup-growth-record", note: str(g.note).slice(0, 300), reflections: out };
  }
  /** RC7: unsaved answers (typed or chosen, and not yet copied, printed or downloaded). */
  function dirty() {
    if (!ST || ST.saved) return false;
    return Object.keys(ST.a).some(function (k) { return String(ST.a[k] || "").trim(); }) || Object.keys(ST.skills).length > 0 || ST.conf.before != null || ST.conf.after != null;
  }
  function fresh() { return { i: 0, a: {}, conf: { before: null, after: null }, skills: {}, later: false, step: 0, saved: false }; }

  /* ---------- stage views ---------- */
  function starters(list, open) {
    if (!list || !list.length) return "";
    var body = "<ul>" + list.map(function (s) { return "<li>" + esc(tx(s)) + "</li>"; }).join("") + "</ul>";
    return open || has("starters") || has("frames") ? '<div class="rf-starters"><p class="rf-k">' + E("Sentence starters (optional)", "Para empezar (opcional)") + "</p>" + body + "</div>"
      : '<details class="rf-starters"><summary>' + E("Sentence starters (optional)", "Para empezar (opcional)") + "</summary>" + body + "</details>";
  }
  function area(id, label, list) {
    return '<p><label class="rf-label" for="rf-' + id + '">' + esc(label) + '</label><textarea id="rf-' + id + '" data-rf="' + id + '" rows="3">' + esc(ST.a[id] || "") + "</textarea></p>" + starters(list);
  }
  function intro(s) {
    return '<p class="rf-intro">' + esc(tx(has("simplified") && s.simple ? s.simple : s.intro)) + "</p>" + (has("simplified") && s.simple ? "" : "");
  }
  function stageRecognize(s) {
    var sc = s.scale, pts = sc.points;
    var radios = function (k) { return '<fieldset class="rf-scale"><legend>' + esc(tx(sc[k])) + "</legend>" + pts.map(function (p, n) {
      var v = n + 1; return '<label class="rf-pt"><input type="radio" name="rf-conf-' + k + '" value="' + v + '" data-rf-conf="' + k + '"' + (ST.conf[k] === v ? " checked" : "") + "> " + esc(tx(p)) + "</label>"; }).join("") +
      ' <button type="button" class="linkbtn" data-rf-clear="' + k + '">' + E("Clear", "Borrar") + "</button></fieldset>"; };
    return intro(s) + '<div class="rf-scalebox"><p class="rf-k">' + esc(tx(sc.label)) + "</p>" + radios("before") + radios("after") + '<p class="sl2-small">' + esc(tx(sc.note)) + "</p></div>" +
      area("feel", tx(s.prompt), s.starters) + '<p class="rf-support" role="note">' + esc(tx(s.support)) + "</p>" + (root.SLDuke ? root.SLDuke.html("reflectStart", { lang: lang(), context: "reflect-u1", compact: true }) : "");
  }
  function stageEvaluate(s) {
    return intro(s) + '<p class="rf-acc" role="note">' + esc(tx(s.accommodation)) + "</p>" + s.skills.map(function (k) {
      var opts = s.levels.map(function (l, n) { return { v: String(n + 1), t: tx(l) }; }).concat([{ v: "na", t: tx(s.na) }]);
      // Finding 027: each skill names its Bulldog Speaking Way letters (PVLEGS, Palmer 2011), so the reflection uses the same words as class.
      var sw = k.pvlegs && k.pvlegs.length && root.SLSpeakingWay && root.SLSpeakingWay.letter(k.pvlegs[0]) ? ' <span class="rf-pvlegs sl2-small">PVLEGS: ' + k.pvlegs.map(function (id) { var x = root.SLSpeakingWay.letter(id); return esc(id + " " + (x ? tx(x.word) : "")); }).join(" · ") + "</span>" : "";
      return '<fieldset class="rf-skill"><legend><b>' + esc(tx(k.name)) + "</b>" + sw + ' <span class="sl2-small">' + esc(tx(k.look)) + "</span></legend>" + opts.map(function (o) {
        return '<label class="rf-pt"><input type="radio" name="rf-sk-' + k.id + '" value="' + o.v + '" data-rf-skill="' + k.id + '"' + (ST.skills[k.id] === o.v ? " checked" : "") + "> " + esc(o.t) + "</label>"; }).join("") + "</fieldset>";
    }).join("") + '<p class="sl2-small">' + E("Your self-assessment is for you and your teacher's conversation. It isn't a grade, and it isn't compared with anyone.", "Tu autoevaluación es para ti y para conversar con tu profesor. No es una calificación y no se compara con nadie.") + "</p>";
  }
  function stageEvidence(s) {
    var one = has("chunked") || has("oneAtATime") || has("onestep"), n = one ? Math.min(ST.step, s.items.length - 1) : s.items.length - 1;
    var items = s.items.slice(0, n + 1).map(function (it) {
      var later = it.later ? '<p><label><input type="checkbox" data-rf-later' + (ST.later ? " checked" : "") + "> " + esc(tx(it.later)) + "</label></p>" : "";
      return '<div class="rf-item" data-rf-item="' + it.id + '">' + (it.later && ST.later ? '<p class="rf-label">' + esc(tx(it.prompt)) + "</p>" + later : area(it.id, tx(it.prompt), it.starters) + later) + "</div>";
    }).join("");
    var more = one && n < s.items.length - 1 ? '<p><button type="button" class="btn" data-rf-more>' + E("Next question", "Siguiente pregunta") + "</button></p>" : "";
    return intro(s) + (s.pvlegs && root.SLSpeakingWay ? root.SLSpeakingWay.strip(lang(), { line: s.pvlegs }) : "") + items + more;
  }
  function stageGoal(s) {
    return intro(s) + area("goal", tx(s.prompt), s.starters) + '<p class="sl2-small">' + esc(tx(s.check)) + "</p>" + previousGoal();
  }
  function previousGoal() {
    if (!GROWTH || !GROWTH.reflections || !GROWTH.reflections.length) return '<details class="rf-prev"><summary>' + E("Have a growth record from an earlier speech?", "¿Tienes un registro de crecimiento de un discurso anterior?") + "</summary>" + fileOpen() + "</details>";
    var last = GROWTH.reflections[GROWTH.reflections.length - 1];
    return '<div class="rf-prev"><p class="rf-k">' + E("Your goal last time", "Tu meta la vez anterior") + "</p><p>" + esc(last.goal || "—") + "</p></div>";
  }
  function fileOpen() {
    return '<p class="sl2-small">' + E("Open the growth record file you downloaded after an earlier reflection. It is read on this screen only.", "Abre el archivo de registro de crecimiento que descargaste después de una reflexión anterior. Solo se lee en esta pantalla.") +
      '</p><p><label>' + E("Growth record file", "Archivo de registro de crecimiento") + ' <input type="file" accept=".json,application/json" data-rf-open></label></p><p class="sl2-small" role="status" id="rf-openmsg"></p>';
  }
  function stageCelebrate(s) {
    return '<p class="rf-intro">' + esc(tx(s.intro)) + "</p>" + (root.SLDuke ? root.SLDuke.html("postSpeechReflection", { lang: lang(), context: "reflect-u1-done" }) : "") +
      '<div class="rf-summary" id="rf-summary"><h3 class="sl2-h3">' + E("Your reflection", "Tu reflexión") + "</h3>" + summaryHtml() + "</div>" +
      '<p class="sl2-btns sl2-noprint"><button type="button" class="btn" data-rf-copy>' + E("Copy", "Copiar") + '</button> <button type="button" class="btn" data-rf-print>' + E("Print", "Imprimir") + '</button> <button type="button" class="btn" data-rf-txt>' + E("Download as text", "Descargar como texto") + '</button> <button type="button" class="btn" data-rf-json>' + E("Download my growth record", "Descargar mi registro de crecimiento") + "</button></p>" +
      '<p class="sl2-small" role="status" aria-live="polite" id="rf-msg"></p><p class="rf-storage" role="note">' + esc(tx(D.storage)) + "</p>" +
      '<p class="sl2-small">' + E("Turn in your reflection in Canvas if your teacher asks. Speaking Lab keeps only the date you finished, never your answers.", "Entrega tu reflexión en Canvas si tu profesor lo pide. Speaking Lab solo guarda la fecha en que terminaste, nunca tus respuestas.") + "</p>" +
      '<p class="rf-next"><b>' + esc(tx(s.next)) + '</b></p><p class="sl2-btns sl2-noprint"><a class="btn primary" href="#/today">' + E("Today's Lesson", "Lección de hoy") + '</a> <a class="btn" href="#/growth">' + E("My Communication Growth", "Mi crecimiento en comunicación") + "</a></p>";
  }
  function summaryLines() {
    var S = D.stages, sk = S[1], ev = S[2], out = [];
    out.push(tx(D.title) + " · " + tx(D.assignment) + " · " + today());
    if (ST.conf.before || ST.conf.after) out.push(E("Confidence (self-reported): before ", "Confianza (autoinformada): antes ") + (ST.conf.before || "—") + E(", after ", ", después ") + (ST.conf.after || "—"));
    if (ST.a.feel) out.push(tx(S[0].prompt) + " " + ST.a.feel);
    sk.skills.forEach(function (k) { var v = ST.skills[k.id]; if (v) out.push(tx(k.name) + ": " + (v === "na" ? tx(sk.na) : tx(sk.levels[Number(v) - 1]))); });
    ev.items.forEach(function (it) { if (it.id === "feedback" && ST.later) out.push(tx(it.prompt) + ": " + tx(it.later)); else if (ST.a[it.id]) out.push(tx(it.prompt) + ": " + ST.a[it.id]); });
    if (ST.a.goal) out.push(tx(S[3].prompt) + ": " + ST.a.goal);
    return out;
  }
  function summaryHtml() { return "<ul>" + summaryLines().slice(1).map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>"; }
  function growthRecord() {
    var prev = GROWTH && Array.isArray(GROWTH.reflections) ? GROWTH.reflections.slice() : [];
    prev.push({ module: D.module, assignment: D.assignment.en, date: today(), confidence: (ST.conf.before || ST.conf.after) ? { before: ST.conf.before, after: ST.conf.after, selfReported: true } : null,
      skills: ST.skills, strength: ST.a.strength || "", improve: ST.a.improve || "", feedback: ST.later ? null : ST.a.feedback || "", strategy: ST.a.strategy || "", goal: ST.a.goal || "" });
    return { v: 1, kind: "speakup-growth-record", note: "Created by the student in Speaking Lab. Self-reported; not a grade or a measure of speaking performance.", reflections: prev };
  }
  function download(name, text, type) {
    var b = new root.Blob([text], { type: type }), u = root.URL.createObjectURL(b), a = root.document.createElement("a");
    a.href = u; a.download = name; root.document.body.appendChild(a); a.click(); a.remove(); root.setTimeout(function () { root.URL.revokeObjectURL(u); }, 1000);
  }

  /* ---------- route views ---------- */
  var STAGE = [stageRecognize, stageEvaluate, stageEvidence, stageGoal, stageCelebrate];
  function view() {
    var head = '<nav class="sl2-back app-crumbs" aria-label="' + E("Breadcrumb", "Ruta") + '"><a href="#/today">← ' + E("Today's Lesson", "Lección de hoy") + '</a> <span aria-hidden="true">·</span> <a href="#/achievements">' + E("My Achievements", "Mis logros") + "</a></nav>";
    if (!D) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr>' + head + '<p class="sl2-small">' + E("The reflection isn't available.", "La reflexión no está disponible.") + "</p></div>";
    var top = '<p class="app-eyebrow">' + E("Module 1 · after your Self-Introduction Speech", "Módulo 1 · después de tu discurso de presentación") + '</p><h1 class="sl2-h1">' + esc(tx(D.title)) + "</h1>" +
      '<ol class="rf-cycle" aria-label="' + E("Learning cycle", "Ciclo de aprendizaje") + '">' + D.cycle.map(function (c) { var es = { Learn: "Aprender", Practice: "Practicar", Prepare: "Preparar", Perform: "Presentar", Reflect: "Reflexionar", Grow: "Crecer" }; return '<li' + (c === "Reflect" ? ' class="is-on" aria-current="step"' : "") + ">" + esc(lang() === "es" ? es[c] : c) + "</li>"; }).join("") + "</ol>";
    if (!isOpen()) {
      var o = opensOn(), fmt = function (d) { try { return X.fmtLong ? X.fmtLong(d) : d; } catch (e) { return d; } };
      return '<div class="wrap sl2 app-view rf" id="sl2-main" data-notr>' + head + top + requirementHtml() + '<section class="app-card"><h2 class="sl2-h2">' + E("Opens after your speech", "Se abre después de tu discurso") + "</h2><p>" +
        (o ? E("The reflection opens on " + fmt(o) + ", the first day of Self-Introduction speeches for your class.", "La reflexión se abre el " + fmt(o) + ", el primer día de discursos de presentación de tu clase.") : E("The reflection opens after the Self-Introduction speeches begin.", "La reflexión se abre cuando empiezan los discursos de presentación.")) + "</p>" +
        '<details class="rf-open sl2-noprint"><summary>' + E("Teacher: open it now (absence, make-up or alternative format)", "Profesor: abrirla ahora (ausencia, recuperación o formato alternativo)") + '</summary><p class="sl2-small">' + E("For today, on this device only. Nothing about the reason is recorded.", "Solo por hoy y en este dispositivo. No se registra ningún motivo.") + '</p><p><label>' + E("Teacher code", "Código del profesor") + ' <input type="password" autocomplete="off" id="rf-code"></label> <button type="button" class="btn" data-rf-unlock>' + E("Open", "Abrir") + '</button></p><p class="sl2-small" role="status" id="rf-codemsg"></p></details></section></div>';
    }
    if (!ST) ST = fresh();
    var s = D.stages[ST.i], n = D.stages.length;
    var nav = '<div class="cm-nav sl2-noprint"><button type="button" class="btn" data-rf-step="-1"' + (ST.i === 0 ? " disabled" : "") + ">← " + E("Previous", "Anterior") + "</button>" +
      '<span class="cm-hint" id="rf-hint">' + (ST.i === 3 && !String(ST.a.goal || "").trim() ? E("Write your goal to finish.", "Escribe tu meta para terminar.") : "") + "</span>" +
      (ST.i < n - 1 ? '<button type="button" class="btn primary" data-rf-step="1">' + (ST.i === n - 2 ? E("Finish", "Terminar") : E("Continue", "Continuar")) + " →</button>" : '<button type="button" class="btn" data-rf-restart>' + E("Start a new reflection", "Empezar una nueva reflexión") + "</button>") + "</div>";
    var vocab = has("vocab") ? '<details class="rf-vocab" open><summary>' + E("Words to know", "Palabras para saber") + "</summary><dl>" + D.vocab.map(function (v) { return "<dt>" + esc(tx(v.term)) + "</dt><dd>" + esc(tx(v.def)) + "</dd>"; }).join("") + "</dl></details>" : "";
    var alt = has("altresponse") ? '<p class="rf-alt" role="note">' + esc(tx(D.alternative)) + "</p>" : "";
    return '<div class="wrap sl2 app-view rf" id="sl2-main" data-notr>' + head + top +
      '<p class="rf-privacy" role="note">' + esc(tx(D.privacy)) + " " + esc(tx(D.noDisclose)) + "</p>" + requirementHtml() +
      '<section class="app-card rf-card" aria-labelledby="rf-h"><p class="cm-kick">' + E("Stage ", "Etapa ") + (ST.i + 1) + E(" of ", " de ") + n + " · " + E("about " + D.minutes.min + "–" + D.minutes.max + " minutes in all", "unos " + D.minutes.min + "–" + D.minutes.max + " minutos en total") + "</p>" +
      '<h2 class="sl2-h2" id="rf-h" tabindex="-1">' + esc(tx(s.title)) + "</h2>" + vocab + alt + STAGE[ST.i](s) + "</section>" + nav + '<p class="sr" role="status" aria-live="polite" id="rf-live"></p></div>';
  }
  /** RC7: the Module 1 requirement, its status, and the teacher's alternative-format / exception record (date only). */
  function requirementHtml() {
    var m = moduleStatus(1), fmt = function (d) { try { return X.fmtLong ? X.fmtLong(d) : d; } catch (e) { return d; } };
    var st = m.met ? '<span class="lr-chip is-ok">' + (m.by === "reflection" ? E("Finished", "Terminada") : m.by === "alternative" ? E("Alternative format recorded by your teacher", "Formato alternativo registrado por tu profesor") : E("Exception recorded by your teacher", "Excepción registrada por tu profesor")) + " · " + esc(fmt(m.on)) + "</span>" : '<span class="lr-chip">' + E("Not finished yet", "Aún sin terminar") + "</span>";
    var tchr = '<details class="rf-teacher sl2-noprint"><summary>' + E("Teacher: record an alternative format or an exception", "Profesor: registrar un formato alternativo o una excepción") + '</summary><p class="sl2-small">' +
      E("For a student whose plan calls for another format, or when you excuse the reflection. Only today's date is saved on this device, never a reason.", "Para un estudiante cuyo plan pide otro formato, o cuando usted dispensa la reflexión. Solo se guarda la fecha de hoy en este dispositivo, nunca un motivo.") + "</p>" +
      (teacher() ? "" : '<p><label>' + E("Teacher code", "Código del profesor") + ' <input type="password" autocomplete="off" id="rf-tcode"></label></p>') +
      '<p><button type="button" class="btn" data-rf-teacher="alt">' + E("Alternative format completed", "Formato alternativo completado") + '</button> <button type="button" class="btn" data-rf-teacher="exempt">' + E("Exception", "Excepción") + '</button></p><p class="sl2-small" role="status" aria-live="polite" id="rf-tmsg"></p></details>';
    return '<section class="rf-req" aria-label="' + E("Module 1 requirement", "Requisito del Módulo 1") + '"><p>' + esc(tx(D.requirement)) + " " + st + "</p>" + tchr + "</section>";
  }
  function growthView() {
    var head = '<nav class="sl2-back app-crumbs" aria-label="' + E("Breadcrumb", "Ruta") + '"><a href="#/achievements">← ' + E("My Achievements", "Mis logros") + "</a></nav>";
    var r = loadRec(), list = GROWTH && GROWTH.reflections || [];
    return '<div class="wrap sl2 app-view rf" id="sl2-main" data-notr>' + head + '<p class="app-eyebrow">' + E("Prototype", "Prototipo") + '</p><h1 class="sl2-h1">' + E("My Communication Growth", "Mi crecimiento en comunicación") + "</h1>" +
      "<p>" + E("Your reflections, goals and strengths, in a record you control. Speaking Lab doesn't keep your answers: you download your growth record after each reflection and open it here when you want to look back.", "Tus reflexiones, metas y fortalezas, en un registro que tú controlas. Speaking Lab no guarda tus respuestas: descargas tu registro de crecimiento después de cada reflexión y lo abres aquí cuando quieras mirar atrás.") + "</p>" +
      '<section class="app-card"><h2 class="sl2-h2">' + E("Reflections finished on this device", "Reflexiones terminadas en este dispositivo") + "</h2><p>" + (r.u1 && r.u1.done ? E("Module 1 · Self-Introduction Speech · ", "Módulo 1 · Discurso de presentación · ") + esc(r.u1.done) : E("None yet.", "Todavía ninguna.")) + ' · <a href="#/reflect/u1">' + E("Open the Module 1 reflection", "Abrir la reflexión del módulo 1") + "</a></p></section>" +
      '<section class="app-card"><h2 class="sl2-h2">' + E("Open my growth record", "Abrir mi registro de crecimiento") + "</h2>" + fileOpen() + (list.length ? list.map(function (x) {
        return '<div class="rf-entry"><h3 class="sl2-h3">' + E("Module ", "Módulo ") + esc(x.module) + " · " + esc(x.assignment) + " · " + esc(x.date) + "</h3><ul>" +
          (x.goal ? "<li><b>" + E("Goal", "Meta") + ":</b> " + esc(x.goal) + "</li>" : "") + (x.strength ? "<li><b>" + E("Strength", "Fortaleza") + ":</b> " + esc(x.strength) + "</li>" : "") +
          (x.strategy ? "<li><b>" + E("Strategy", "Estrategia") + ":</b> " + esc(x.strategy) + "</li>" : "") + (x.confidence ? "<li>" + E("Confidence (self-reported)", "Confianza (autoinformada)") + ": " + esc(x.confidence.before || "—") + " → " + esc(x.confidence.after || "—") + "</li>" : "") + "</ul></div>"; }).join("") : "") + "</section>" +
      (D ? '<p class="rf-storage" role="note">' + esc(tx(D.storage)) + "</p>" : "") + '<p class="sl2-small">' + E("Confidence ratings are how you felt, not a measure of your speaking. Shared computer? Your record is a file you keep; nothing about it stays here.", "Las calificaciones de confianza son cómo te sentiste, no una medida de cómo hablas. ¿Computadora compartida? Tu registro es un archivo que tú guardas; nada de él se queda aquí.") + "</p></div>";
  }
  function capture() {
    if (!ST) return; Array.prototype.forEach.call(root.document.querySelectorAll("[data-rf]"), function (t) { ST.a[t.getAttribute("data-rf")] = t.value; });
  }
  function rerender(focusSel) { if (X.refresh) X.refresh(); var f = root.document.querySelector(focusSel || "#rf-h"); if (f) f.focus(); }
  root.document.addEventListener("input", function (e) { var t = e.target; if (t && t.hasAttribute && t.hasAttribute("data-rf") && ST) { ST.a[t.getAttribute("data-rf")] = t.value; ST.saved = false;
    if (ST.i === 3) { var h = root.document.getElementById("rf-hint"); if (h) h.textContent = String(t.value || "").trim() ? "" : E("Write your goal to finish.", "Escribe tu meta para terminar."); } } });
  root.document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !ST && !t.hasAttribute("data-rf-open")) return;
    if (t.hasAttribute("data-rf-conf") || t.hasAttribute("data-rf-skill")) ST.saved = false;
    if (t.hasAttribute("data-rf-conf")) ST.conf[t.getAttribute("data-rf-conf")] = Number(t.value);
    if (t.hasAttribute("data-rf-skill")) ST.skills[t.getAttribute("data-rf-skill")] = t.value;
    if (t.hasAttribute("data-rf-later")) { capture(); ST.later = t.checked; rerender("[data-rf-later]"); }
    if (t.hasAttribute("data-rf-open") && t.files && t.files[0]) {
      var fr = new root.FileReader(), msg = root.document.getElementById("rf-openmsg");
      fr.onload = function () { try { var g = fr.result.length > 262144 ? null : sanitize(JSON.parse(fr.result)); if (g) { GROWTH = g; capture(); rerender(); } else if (msg) msg.textContent = E("That isn't a Speaking Lab growth record.", "Ese no es un registro de crecimiento de Speaking Lab."); } catch (x) { if (msg) msg.textContent = E("That file couldn't be read.", "No se pudo leer ese archivo."); } };
      fr.readAsText(t.files[0]);
    }
  });
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-rf-step],[data-rf-clear],[data-rf-more],[data-rf-copy],[data-rf-print],[data-rf-txt],[data-rf-json],[data-rf-unlock],[data-rf-restart],[data-rf-teacher],[data-rf-stay],[data-rf-leave]") : null; if (!t) return;
    if (t.hasAttribute("data-rf-teacher")) {
      var tc = root.document.getElementById("rf-tcode"), tok = teacher() || (tc && X.teacherCodeOk && X.teacherCodeOk(tc.value)); if (tc) tc.value = "";
      var tm = root.document.getElementById("rf-tmsg");
      if (!tok) { if (tm) tm.textContent = E("That code isn't right.", "Ese código no es correcto."); return; }
      capture(); markTeacher(t.getAttribute("data-rf-teacher") === "alt" ? "alt" : "exempt"); rerender(".rf-req"); return;
    }
    if (t.hasAttribute("data-rf-stay")) { closeLeave(); return; }
    if (t.hasAttribute("data-rf-leave")) { var to = LEAVE; closeLeave(); ST = null; if (to) root.location.hash = to; return; }
    if (t.hasAttribute("data-rf-unlock")) { var c = root.document.getElementById("rf-code"), ok = c && X.teacherCodeOk && X.teacherCodeOk(c.value); if (c) c.value = ""; if (ok) { OPEN[today()] = true; rerender(); } else { var m = root.document.getElementById("rf-codemsg"); if (m) m.textContent = E("That code isn't right.", "Ese código no es correcto."); } return; }
    if (!ST) return; capture();
    if (t.hasAttribute("data-rf-clear")) { ST.conf[t.getAttribute("data-rf-clear")] = null; rerender('[name="rf-conf-' + t.getAttribute("data-rf-clear") + '"]'); return; }
    if (t.hasAttribute("data-rf-more")) { ST.step++; rerender('[data-rf-item]:last-of-type textarea'); return; }
    if (t.hasAttribute("data-rf-step")) {
      var d = Number(t.getAttribute("data-rf-step"));
      if (d > 0 && ST.i === 3 && !String(ST.a.goal || "").trim()) { var g = root.document.getElementById("rf-goal"); if (g) g.focus(); var h = root.document.getElementById("rf-hint"); if (h) h.textContent = E("Write your goal to finish.", "Escribe tu meta para terminar."); return; }
      ST.i = Math.max(0, Math.min(D.stages.length - 1, ST.i + d)); if (ST.i === D.stages.length - 1) markDone(); rerender(); return;
    }
    if (t.hasAttribute("data-rf-restart")) { ST = fresh(); rerender(); return; }
    var msg = function (s) { var m = root.document.getElementById("rf-msg"); if (m) m.textContent = s; };
    if (t.hasAttribute("data-rf-copy")) { var txt = summaryLines().join("\n"); try { root.navigator.clipboard.writeText(txt).then(function () { ST.saved = true; msg(E("Copied.", "Copiado.")); }, function () { msg(E("Copy didn't work here; use Print or Download.", "Copiar no funcionó aquí; usa Imprimir o Descargar.")); }); } catch (x) { msg(E("Copy didn't work here; use Print or Download.", "Copiar no funcionó aquí; usa Imprimir o Descargar.")); } return; }
    if (t.hasAttribute("data-rf-print")) { ST.saved = true; root.print(); return; }
    if (t.hasAttribute("data-rf-txt")) { download("speaking-lab-reflection-module1.txt", summaryLines().join("\r\n") + "\r\n", "text/plain"); ST.saved = true; msg(E("Downloaded.", "Descargado.")); return; }
    if (t.hasAttribute("data-rf-json")) { download("speaking-lab-growth-record.json", JSON.stringify(growthRecord(), null, 1), "application/json"); ST.saved = true; msg(E("Your growth record was downloaded. Keep it in school-approved storage, such as your school Google Drive, not a shared computer's Downloads folder or a public folder. Open it next time to see your goal.", "Se descargó tu registro de crecimiento. Guárdalo en un almacenamiento aprobado por la escuela, como tu Google Drive escolar, no en la carpeta de descargas de una computadora compartida ni en una carpeta pública. Ábrelo la próxima vez para ver tu meta.")); return; }
  });
  /** A small card for My Achievements (no answers; the completion date only). */
  function achievementsCard() {
    var r = loadRec();
    return '<section class="sl2-achsec rf-ach" aria-labelledby="rf-ach-h"><h2 class="sl2-h2" id="rf-ach-h">' + E("Communication growth", "Crecimiento en comunicación") + "</h2><p>" +
      (r.u1 && r.u1.done ? E("Module 1 reflection finished (" + esc(r.u1.done) + ").", "Reflexión del módulo 1 terminada (" + esc(r.u1.done) + ").") : E("After your Self-Introduction Speech, reflect on what you learned and set a goal.", "Después de tu discurso de presentación, reflexiona sobre lo que aprendiste y fija una meta.")) +
       ' <a href="#/reflect/u1">' + E("After the Podium: post-speech reflection", "After the Podium: reflexión después del discurso") + '</a> · <a href="#/growth">' + E("My Communication Growth", "Mi crecimiento en comunicación") + "</a></p><p class=\"sl2-small\">" + E("Reflections are never graded by Speaking Lab and never earn SkillScore or badges.", "Speaking Lab nunca califica las reflexiones y no otorgan SkillScore ni insignias.") + "</p></section>";
  }
  /* RC7: leaving with unsaved answers asks first. In-app links are caught before they navigate (an in-page dialog, never
     a browser alert); closing or reloading the tab uses the browser's own beforeunload prompt. */
  var LEAVE = null;
  function onReflect() { try { var r = X.route && X.route(); return !!(r && r.name === "reflect"); } catch (e) { return false; } }
  function closeLeave() { var d = root.document.getElementById("rf-leave"); if (d) { if (d.open && d.close) d.close(); d.remove(); } LEAVE = null; }
  root.document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null; if (!a || !onReflect() || !dirty()) return;
    var h = a.getAttribute("href") || ""; if (h.indexOf("#/reflect") === 0 || a.hasAttribute("download") || a.target === "_blank") return;
    e.preventDefault(); e.stopPropagation(); capture(); LEAVE = h;
    var d = root.document.createElement("dialog"); d.id = "rf-leave"; d.className = "rf-leave"; d.setAttribute("aria-labelledby", "rf-leave-h");
    d.innerHTML = '<h2 class="sl2-h2" id="rf-leave-h">' + E("Your answers aren't saved", "Tus respuestas no están guardadas") + "</h2><p>" +
      E("Speaking Lab doesn't keep your reflection. If you leave now, what you wrote will be gone. Copy, print or download it first.", "Speaking Lab no guarda tu reflexión. Si sales ahora, lo que escribiste se perderá. Cópialo, imprímelo o descárgalo primero.") +
      '</p><p class="sl2-btns"><button type="button" class="btn primary" data-rf-stay>' + E("Stay and save my answers", "Quedarme y guardar mis respuestas") + '</button> <button type="button" class="btn" data-rf-leave>' + E("Leave without saving", "Salir sin guardar") + "</button></p>";
    root.document.body.appendChild(d); d.addEventListener("cancel", function () { LEAVE = null; setTimeout(function () { d.remove(); }, 0); });
    if (d.showModal) d.showModal(); var b = d.querySelector("[data-rf-stay]"); if (b) b.focus();
  }, true);
  root.addEventListener("beforeunload", function (e) { if (onReflect() && dirty()) { e.preventDefault(); e.returnValue = ""; } });
  X.addRoute("reflect", { view: view });
  X.addRoute("growth", { view: growthView });
  ready.then(function () { try { var r = X.route && X.route(); if (r && (r.name === "reflect" || r.name === "growth" || r.name === "achievements") && X.refresh) X.refresh(); } catch (e) {} });
  root.SLReflect = { ready: ready, achievementsCard: achievementsCard, isOpen: isOpen, opensOn: opensOn, data: function () { return D; }, KEY: KEY,
    moduleStatus: moduleStatus, sanitize: sanitize, dirty: dirty };
})(typeof window !== "undefined" ? window : this);
