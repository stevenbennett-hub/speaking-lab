/* Speak Up | The Speaking Lab — classroom orientation interactions (TA1-33, Mr. Bennett, Dec 1, 2026). Draft prototype.
   In the orientation lesson (u1-classroom-orientation):
     c15 "Communicating Professionally": a link to the email mini-lesson (Extended Learning, x-professional-email), which
         students can revisit any time;
     c14 "A Safe Classroom": a reminder that the real procedures are taught in person (teacher view: a note to use the
         official posted plans; no building details, maps, routes or equipment locations ever appear in this app);
     c19 "Classroom Readiness Lab": 16 situations, one at a time, with feedback for every choice and unlimited retries.
         Only completion dates are kept (speakup-orient-v1: { v: 1, done: { r01: "YYYY-MM-DD" } }), never a choice; nothing
         is a behavior rating, score, lock or gate. "Classroom Ready" is a PROPOSED completion recognition (data rule).
   In the email mini-lesson (x-professional-email):
     c05 the model email as accessible text (fictional student);
     c11 a simulated composer: the student writes every word in labelled fields and reviews with a checklist; nothing is
         sent, saved, generated, scored or sent over the network; no mailto link and no form submission (page memory only).
   Shown on the development preview, a local copy or in teacher view until data/prototypes/orientation.json is approved (the
   production filter removes it). */
(function (root) {
  "use strict";
  var D = null, LOADED = false, doc = root.document, KEY = "speakup-orient-v1";
  var RL = { i: 0, ans: {} }, CP = { sc: null, f: {}, ticks: {}, model: false, preview: false };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function today() { try { return root.SL2 && root.SL2.today ? String(root.SL2.today()).slice(0, 10) : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  /** Only known scenario ids with dates. Pure; tested. */
  function clean(r, ids) {
    var o = { v: 1, done: {} }, d = r && r.done && typeof r.done === "object" ? r.done : {};
    Object.keys(d).forEach(function (k) { if (ids.indexOf(k) >= 0 && /^\d{4}-\d{2}-\d{2}$/.test(d[k])) o.done[k] = d[k]; });
    // TA6.2 (D5, Dec 2, 14:56): a teacher's accommodation is one date, never a reason or a name.
    if (r && typeof r.excused === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.excused)) o.excused = r.excused;
    return o;
  }
  function ids() { return D ? D.readiness.map(function (x) { return x.id; }) : []; }
  function load() { try { return clean(JSON.parse(root.localStorage.getItem(KEY) || "null"), ids()); } catch (e) { return { v: 1, done: {} }; } }
  function save(r) { try { root.localStorage.setItem(KEY, JSON.stringify(clean(r, ids()))); } catch (e) {} }
  var ORIENT = { "u1-classroom-orientation|c20": "readiness", "u1-classroom-orientation|c15": "email-link", "u1-classroom-orientation|c14": "safety", "u1-classroom-orientation|c16": "words", "u1-classroom-orientation|c17": "interview-link", "x-professional-email|c05": "model", "x-professional-email|c11": "composer" };
  var T = function (v, es) { return v && typeof v === "object" ? (es ? v.es || v.en : v.en) : v || ""; };
  var md = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); };

  /** Dec 1, 12:51 (§8): the eight core first-day situations come first, then the others as additional practice. Pure; tested. */
  // Dec 13, 2026 (Mr. Bennett's Day 1 walkthrough): a "parked" situation (r12, AI authorship → Research & Citation) stays in the
  // data so its saved date is kept, but it is not shown in the Day 1 lab.
  function order(data) { var shown = data.readiness.filter(function (r) { return !r.parked; }), core = (data.core || []).filter(function (id) { return shown.some(function (r) { return r.id === id; }); });
    return core.map(function (id) { return shown.filter(function (r) { return r.id === id; })[0]; }).concat(shown.filter(function (r) { return core.indexOf(r.id) < 0; })); }
  /** Classroom Ready (proposed): every core situation completed. Participation in practice, never a behavior measure. Pure; tested.
      Dec 13: a student who completed an earlier core set (data.legacyCore) stays Classroom Ready after the core changed. */
  function allDone(ids, rec) { return ids.length > 0 && ids.every(function (id) { return !!(rec && rec.done && rec.done[id]); }); }
  function ready(data, rec) { return allDone(data.core || [], rec) || (data.legacyCore || []).some(function (set) { return allDone(set || [], rec); }); }
  /** Core situations counted as done (all of them once Classroom Ready, including by an earlier core set). Pure; tested. */
  function coreCount(data, rec) { var core = data.core || []; return ready(data, rec) ? core.length : core.filter(function (id) { return !!(rec && rec.done && rec.done[id]); }).length; }
  function readinessHtml(es) {
    var R = order(D), n = R.length, i = Math.max(0, Math.min(RL.i, n - 1)), x = R[i], rec = load(), done = R.filter(function (r) { return rec.done[r.id]; }).length;
    var core = D.core || [], nc = core.length, inCore = i < nc, coreDone = coreCount(D, rec);
    var a = RL.ans[x.id], tgt = D.recognition.target;
    var opts = x.options.map(function (op, j) {
      return '<li><label class="lr-choice"><input type="radio" name="or-' + x.id + '" value="' + esc(op.id) + '"' + (a && a.sel === op.id ? " checked" : "") + '> <span class="lr-letter" aria-hidden="true">' +
        String.fromCharCode(65 + j) + "</span> <span>" + esc(T(op.text, es)) + "</span></label></li>"; }).join("");
    var fb = "";
    if (a && a.sel) { var op = x.options.filter(function (o) { return o.id === a.sel; })[0], ok = a.sel === x.correct;
      fb = '<div class="lr-fbbox ' + (ok ? "is-ok" : "is-no") + '"><p class="lr-verdict"><b>' + (ok ? (es ? "Buena decisión." : "Good choice.") : (es ? "Piénsalo otra vez." : "Think again.")) + "</b></p><p>" + esc(T(op.feedback, es)) + "</p>" +
        (ok ? "" : '<p class="lr-small">' + (es ? "Puedes intentarlo de nuevo." : "You can try again.") + "</p>") + "</div>"; }
    var rec8 = ready(D, rec) ? '<div class="or-ready" role="note"><img src="' + esc(T(D.recognition.image, es)) + '" alt="" width="72" height="72"> <p><b>' + esc(T(D.recognition.title, es)) + "</b> · " +
      (es ? "Completaste las " + nc + " situaciones principales. Reconoce tu práctica, no tu conducta, y no es una calificación." : "You completed the " + nc + " core situations. This recognizes your practice, not your behavior, and it is not a grade.") + "</p></div>" : "";
    return '<section class="or-lab" data-or-lab data-or-lang="' + (es ? "es" : "en") + '" aria-label="' + (es ? "Laboratorio: listos para aprender" : "Classroom Readiness Lab") + '">' +
      '<p class="or-meta"><span>' + (inCore ? (es ? "Situación principal " : "Core situation ") + (i + 1) + (es ? " de " : " of ") + nc : (es ? "Práctica adicional " : "Additional practice ") + (i - nc + 1) + (es ? " de " : " of ") + (n - nc)) +
        "</span> · <span>" + (es ? "Principales completadas: " : "Core completed: ") + coreDone + "/" + nc + "</span> · <span>" + (es ? "Total: " : "All: ") + done + "/" + n + "</span></p>" +
      '<fieldset class="lr-check"><legend class="lr-prompt"><span class="or-title">' + esc(T(x.title, es)) + ".</span> " + esc(T(x.prompt, es)) + "</legend>" +
      '<ul class="lr-choices">' + opts + '</ul><p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-or-check>' + (es ? "Comprobar" : "Check") + "</button></p>" +
      '<div class="lr-fb" role="status" aria-live="polite">' + fb + "</div></fieldset>" +
      '<p class="or-nav"><button type="button" class="btn" data-or-go="-1"' + (i === 0 ? " disabled" : "") + ">" + (es ? "← Situación anterior" : "← Previous situation") + '</button> <button type="button" class="btn" data-or-go="1"' + (i === n - 1 ? " disabled" : "") + ">" +
      (es ? "Siguiente situación →" : "Next situation →") + "</button></p>" + rec8 +
      '<p class="lr-small">' + (es ? "Solo se guarda en este navegador qué situaciones completaste (no tus respuestas). Nada se califica ni bloquea." : "Only which situations you completed is kept in this browser (never your answers). Nothing is graded or locked.") + "</p></section>";
  }
  function modelHtml(es) {
    var m = D.email.model[es ? "es" : "en"];
    return '<figure class="or-mail" aria-label="' + (es ? "Correo de ejemplo (estudiante ficticio; no se envía)" : "Model email (fictional student; not sent)") + '"><dl class="or-mailhead"><dt>' + (es ? "Para:" : "To:") + "</dt><dd>" + esc(m.to) + "</dd><dt>" +
      (es ? "Asunto:" : "Subject:") + "</dt><dd>" + esc(m.subject) + '</dd></dl><div class="or-mailbody">' + m.body.map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>"; }).join("") + "</div>" +
      '<figcaption class="lr-small">' + (es ? "Ejemplo de un estudiante ficticio. No se envía." : "A fictional student's example. Never sent.") + "</figcaption></figure>";
  }
  function composerHtml(es) {
    var E = D.email, f = CP.f;
    var sc = '<fieldset class="or-sc"><legend>' + (es ? "1. Elige una situación ficticia" : "1. Choose a fictional situation") + "</legend>" + E.scenarios.map(function (s, i) {
      return '<label class="lr-choice"><input type="radio" name="or-sc" value="' + i + '"' + (CP.sc === i ? " checked" : "") + "> <span>" + esc(T(s, es)) + "</span></label>"; }).join("") + "</fieldset>";
    var fields = '<div class="or-fields"><p class="or-k">' + (es ? "2. Escribe tu correo de práctica" : "2. Write your practice email") + '</p><p class="lr-small">' + (es ? "Para (práctica): " : "To (practice): ") + esc(T(E.recipient, es)) + "</p>" +
      E.fields.map(function (x, i) { var id = "or-f" + i, multi = i >= 3;
        return '<label class="or-field" for="' + id + '">' + esc(T(x, es)) + "</label>" + (multi ? '<textarea id="' + id + '" data-or-field="' + i + '" rows="3" autocomplete="off" spellcheck="true">' + esc(f[i] || "") + "</textarea>"
          : '<input id="' + id + '" type="text" data-or-field="' + i + '" autocomplete="off" spellcheck="true" value="' + esc(f[i] || "") + '">'); }).join("") + "</div>";
    var checks = '<fieldset class="or-checks"><legend>' + (es ? "3. Revisa tu propio correo" : "3. Review your own email") + '</legend><p class="lr-small">' + (es ? "Marca lo que ya revisaste. No es una calificación." : "Tick what you have checked. This is not a grade.") + "</p>" +
      E.checklist.map(function (x, i) { return '<label class="or-tick"><input type="checkbox" data-or-tick="' + i + '"' + (CP.ticks[i] ? " checked" : "") + "> " + esc(T(x, es)) + "</label>"; }).join("") + "</fieldset>";
    var any = Object.keys(f).some(function (k) { return String(f[k] || "").trim(); });
    var prev = CP.preview && any ? '<div class="or-mail or-preview" aria-label="' + (es ? "Vista previa de tu correo de práctica" : "Preview of your practice email") + '"><dl class="or-mailhead"><dt>' + (es ? "Para:" : "To:") + "</dt><dd>" + esc(T(E.recipient, es)) +
      "</dd><dt>" + (es ? "Asunto:" : "Subject:") + "</dt><dd>" + esc(f[0] || "") + '</dd></dl><div class="or-mailbody">' + [1, 2, 3, 4, 5].map(function (k) { return f[k] && String(f[k]).trim() ? "<p>" + esc(f[k]).replace(/\n/g, "<br>") + "</p>" : ""; }).join("") + "</div></div>" : "";
    return '<section class="or-comp" data-or-comp data-or-lang="' + (es ? "es" : "en") + '" aria-label="' + (es ? "Espacio de práctica de correo" : "Email practice space") + '">' +
      '<p class="or-note" role="note">' + (es ? "Práctica simulada: nada se envía, se guarda ni se comparte. Usa nombres ficticios. Al recargar la página, el borrador desaparece. Puedes escribir en tu cuaderno en su lugar."
        : "Simulated practice: nothing is sent, saved or shared. Use fictional names. Reloading the page clears the draft. You may write in your notebook instead.") + "</p>" +
      sc + fields + '<p class="or-acts"><button type="button" class="btn" data-or-preview>' + (es ? "Ver mi borrador como correo" : "Show my draft as an email") + '</button> <button type="button" class="btn" data-or-clear>' + (es ? "Borrar mi borrador" : "Clear my draft") + "</button></p>" + prev + checks +
      '<p class="or-acts"><button type="button" class="btn" data-or-model aria-expanded="' + CP.model + '">' + (CP.model ? (es ? "Ocultar el ejemplo" : "Hide the model") : (es ? "Después de revisar: compara con el ejemplo" : "After your review: compare with the model")) + "</button></p>" +
      (CP.model ? modelHtml(es) : "") + "</section>";
  }
  /** Lesson hook (learn.js cardBody). */
  function html(L, c, o) {
    if (!L || !c || !c.orient) return "";
    // The data may still be loading on the first draw: leave a slot that is filled once it arrives (nothing if not shown).
    if (!LOADED) return '<div data-or-slot="' + esc(L.id + "|" + c.id + "|" + (o && o.lang === "es" ? "es" : "en") + "|" + (o && o.teacher ? 1 : 0)) + '"></div>';
    if (!on()) return "";
    var es = o && o.lang === "es";
    if (L.id === "u1-classroom-orientation" && c.orient === "readiness") return readinessHtml(es);
    if (L.id === "u1-classroom-orientation" && c.orient === "email-link") return '<p class="or-link"><a class="btn primary" href="#/concept/x-professional-email">' + (es ? "Abrir la minilección de correo" : "Open the email mini-lesson") + "</a> " +
      '<span class="lr-small">' + (es ? "Unos 10 a 15 minutos. Puedes volver a ella en cualquier momento desde Aprendizaje ampliado." : "About 10–15 minutes. Come back to it any time from Extended Learning.") + "</span></p>";
    if (L.id === "u1-classroom-orientation" && c.orient === "interview-link") return '<p class="or-link"><a class="btn primary" href="#/concept/x-interview-skills">' + (es ? "Abrir la lección de entrevistas" : "Open the interview lesson") + "</a> " +
      '<span class="lr-small">' + (es ? "Opcional, unos 30 minutos, con un laboratorio de entrevista simulada. Disponible en cualquier momento desde Aprendizaje ampliado." : "Optional, about 30 minutes, with a mock interview lab. Available any time from Extended Learning.") + "</span></p>";
    if (L.id === "u1-classroom-orientation" && c.orient === "words") return !D.register ? "" : '<details class="or-more"><summary>' + (es ? "Ver: la misma persona, distintas situaciones (opcional)" : "See: same person, different settings (optional)") + '</summary><figure class="or-fig"><img src="' + esc(T(D.register.image, es)) +
      '" alt="' + esc(T(D.register.alt, es)) + '" loading="lazy"><figcaption class="lr-small">' + (es ? "Diagrama original de The Speaking Lab, dibujado con código." : "Original diagram for The Speaking Lab, drawn with code.") + "</figcaption></figure></details>";
    if (L.id === "u1-classroom-orientation" && c.orient === "safety") return '<p class="or-safe" role="note"><b>' + (es ? "Se aprende en persona:" : "Learned in person:") + "</b> " +
      (es ? "tu profesor te mostrará los planes oficiales publicados en el salón y el uso autorizado de los equipos. Esta lección no reemplaza esa explicación." : "your teacher will show the official plans posted in the classroom and the approved use of the equipment. This lesson does not replace that briefing.") + "</p>" +
      (o && o.teacher ? '<details class="tnotes sl2-noprint" data-tnotes><summary>' + (es ? "Notas de instrucción para el profesor" : "Teacher Instructional Notes") + "</summary><p>" +
        (es ? "Use solo los procedimientos oficiales publicados y la verificación del personal de seguridad. Los mapas, rutas y ubicaciones de equipos del edificio se quedan en el registro privado, nunca en esta aplicación. Ninguna llamada ni alerta real como práctica."
          : "Use only the official posted procedures and safety staff verification. Building maps, routes and equipment locations stay in the private record, never in this app. No real calls or alerts as practice.") + "</p></details>" : "");
    if (L.id === "x-professional-email" && c.orient === "model") return modelHtml(es);
    if (L.id === "x-professional-email" && c.orient === "composer") return composerHtml(es);
    return "";
  }
  function redraw(sel, focus) {
    var box = doc.querySelector(sel); if (!box) return; var es = box.getAttribute("data-or-lang") === "es";
    var nb = doc.createElement("div"); nb.innerHTML = sel === "[data-or-lab]" ? readinessHtml(es) : composerHtml(es); box.replaceWith(nb.firstChild);
    if (focus) { var f = doc.querySelector(sel + " " + focus); if (f) f.focus(); }
  }
  if (doc) {
    doc.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-or-check],[data-or-go],[data-or-preview],[data-or-clear],[data-or-model]") : null; if (!b || !D) return;
      if (b.hasAttribute("data-or-check")) {
        var x = order(D)[RL.i], s = b.closest("fieldset").querySelector("input:checked");
        if (!s) { b.closest("fieldset").querySelector(".lr-fb").textContent = doc.documentElement.lang === "es" ? "Elige una respuesta primero." : "Choose an answer first."; return; }
        RL.ans[x.id] = { sel: s.value };
        if (s.value === x.correct) { var r = load(); if (!r.done[x.id]) { r.done[x.id] = today(); save(r); } }
        redraw("[data-or-lab]", "[data-or-check]"); return;
      }
      if (b.hasAttribute("data-or-go")) { RL.i = Math.max(0, Math.min(order(D).length - 1, RL.i + Number(b.getAttribute("data-or-go")))); redraw("[data-or-lab]", "legend"); var lg = doc.querySelector("[data-or-lab] legend"); if (lg) { lg.setAttribute("tabindex", "-1"); lg.focus(); } return; }
      if (b.hasAttribute("data-or-preview")) { CP.preview = true; redraw("[data-or-comp]", "[data-or-preview]"); return; }
      if (b.hasAttribute("data-or-clear")) { CP = { sc: null, f: {}, ticks: {}, model: false, preview: false }; redraw("[data-or-comp]", "[data-or-clear]"); return; }
      if (b.hasAttribute("data-or-model")) { CP.model = !CP.model; redraw("[data-or-comp]", "[data-or-model]"); }
    });
    // Page memory only: typing updates CP without redrawing (focus and caret stay where the student is).
    doc.addEventListener("input", function (ev) { var t = ev.target; if (!t || !t.getAttribute) return;
      if (t.hasAttribute("data-or-field")) CP.f[t.getAttribute("data-or-field")] = t.value; });
    doc.addEventListener("change", function (ev) { var t = ev.target; if (!t || !t.getAttribute) return;
      if (t.hasAttribute("data-or-tick")) CP.ticks[t.getAttribute("data-or-tick")] = t.checked;
      if (t.name === "or-sc") CP.sc = Number(t.value); });
    // A form submission can never happen (no <form>), but Enter in a field must not navigate either.
    doc.addEventListener("keydown", function (ev) { var t = ev.target; if (ev.key === "Enter" && t && t.tagName === "INPUT" && t.hasAttribute && t.hasAttribute("data-or-field")) ev.preventDefault(); });
  }
  /** TA3 decisions (Dec 1, 21:28, §4): the orientation's state for My Learning Journey. Classroom Readiness, not SkillScore:
      before the core eight, "Classroom Readiness · Practice classroom expectations"; after them, the Classroom Ready emblem
      (the lab's own badge) and recognition of completed formative practice. Read from the same ids-and-dates record; never a
      behavior score, discipline record, grade or requirement. Pure on (data, rec, es); tested. */
  function journeyState(data, rec, es) {
    if (!data) return null; var core = data.core || [], n = coreCount(data, rec), ok = ready(data, rec), R = data.recognition || {};
    return { ready: ok, coreDone: n, core: core.length,
      standing: ok ? T(R.title, es) : (es ? "Preparación para la clase" : "Classroom Readiness"),
      practice: ok ? (es ? "Práctica formativa completada: " + n + " de " + core.length + " situaciones principales" : "Formative practice completed: " + n + " of " + core.length + " core situations")
        : (es ? "Practica las expectativas de la clase" : "Practice classroom expectations") + (n ? " · " + n + "/" + core.length : ""),
      // TA6.2 (D4): the orientation is now the prerequisite for the lessons, so it no longer says "not a requirement".
      note: es ? "Reconoce tu práctica, no tu conducta. No es una calificación; completarla abre las lecciones." : "This recognizes your practice, not your behavior. It is not a grade; completing it opens the lessons.",
      emblem: ok ? '<span class="or-emblem"><img src="' + esc(T(R.image, es)) + '" alt="" width="40" height="40"> <b>' + esc(T(R.title, es)) + "</b></span>" : "" };
  }
  var LOADP = null;
  if (root.fetch) LOADP = (root.SLProtoFetch ? root.SLProtoFetch("orientation.json") : root.fetch("data/prototypes/orientation.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.readiness) && d.email ? d : null; LOADED = true;
      if (doc) Array.prototype.forEach.call(doc.querySelectorAll("[data-or-slot]"), function (el) { var k = el.getAttribute("data-or-slot").split("|");
        var nb = doc.createElement("div"); nb.innerHTML = html({ id: k[0] }, { id: k[1], orient: ORIENT[k[0] + "|" + k[1]] }, { lang: k[2], teacher: k[3] === "1" }) || "";
        el.replaceWith.apply(el, Array.prototype.slice.call(nb.childNodes)); }); });
  else LOADED = true;
  /* TA6.2 (Mr. Bennett, Dec 2, 14:56 D4–D5, authorized 16:51): the Classroom Orientation is the universal prerequisite.
     Complete = the eight core situations done (ready) or a teacher's accommodation date (excused). It applies only where the
     orientation itself is shown (approved, or staff builds); otherwise nothing is required. A classroom pacing control, not
     security; it is never a grade or a behavior rating. */
  function complete() { if (!on()) return true; var r = load(); return ready(D, r) || !!r.excused; }
  function excuse(day) { var r = load(); r.excused = day || today(); save(r); }
  function unexcuse() { var r = load(); delete r.excused; save(r); }
  root.document && root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-or-excuse]") : null; if (!t) return;
    var es = t.getAttribute("data-or-excuse") === "es", inp = doc.getElementById("or-exc-code"), msg = doc.getElementById("or-exc-msg"), X = root.SL2 || {};
    var ok = (X.teacherOn && X.teacherOn()) || (inp && X.teacherCodeOk && X.teacherCodeOk(inp.value));
    if (inp) inp.value = "";
    if (!ok) { if (msg) msg.textContent = es ? "Ese código no es correcto." : "That code isn't right."; if (inp) inp.focus(); return; }
    excuse(); if (msg) msg.textContent = es ? "Orientación adaptada. Las lecciones están abiertas." : "Orientation accommodated. The lessons are open.";
    try { if (X.refresh) X.refresh(); } catch (e2) {}
  });
  /** The teacher's accommodation control (teacher code on the student's device; today's date only). */
  function excuseHtml(es) {
    var X = root.SL2 || {};
    return '<details class="sk-ovr sl2-noprint or-exc"><summary>' + (es ? "Profesor: adaptar la orientación para este estudiante" : "Teacher: accommodate the orientation for this student") + "</summary>" +
      '<p class="sl2-small">' + (es ? "Solo se guarda la fecha de hoy en este navegador, nunca un motivo ni un nombre." : "Only today's date is saved in this browser, never a reason or a name.") + "</p>" +
      (X.teacherOn && X.teacherOn() ? "" : '<p><label>' + (es ? "Código del profesor" : "Teacher code") + ' <input type="password" autocomplete="off" id="or-exc-code"></label></p>') +
      '<p><button type="button" class="btn" data-or-excuse="' + (es ? "es" : "en") + '">' + (es ? "Marcar como adaptada" : "Mark orientation accommodated") + "</button></p>" +
      '<p class="sl2-small" role="status" aria-live="polite" id="or-exc-msg"></p></details>';
  }
  root.SLOrient = { html: html, clean: clean, order: order, ready: ready, coreCount: coreCount, data: function () { return D; }, KEY: KEY, LESSON: "u1-classroom-orientation",
    required: function () { return on(); }, complete: complete, excuse: excuse, unexcuse: unexcuse, excuseHtml: excuseHtml,
    journeyState: journeyState, journey: function (es) { return on() ? journeyState(D, load(), es) : null; }, loaded: function () { return LOADP || Promise.resolve(); } };
})(typeof window !== "undefined" ? window : globalThis);
