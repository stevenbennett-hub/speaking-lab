/* Speak Up | The Speaking Lab — Speech Anxiety Toolkit (TA1-17, Mr. Bennett, Nov 30, 2026). Optional prototype.
   #/anxiety-toolkit: nine short sections (body response, breathing and grounding, reframing cards, the Speaking Confidence
   Ladder, preparation, audience focus, pauses, a routine, kind reflection), an accessible breathing coach (paced breathing
   without holds by default; optional box breathing; a static, step-by-step alternative and no animation with reduced
   motion), Anxious Thought / Helpful Thought flip cards, and My Personal Speaking Plan (at least two strategies).
   Never required, never a step, check, lock or score; never asks for or stores an anxiety level or any health information.
   The plan is kept only in this browser (speakup-toolkit-v1), never sent or graded, never in backups, and appears in My
   Speaking Portfolio. Shown on the development preview, a local copy or in teacher view until data/prototypes/anxiety-toolkit.json
   is approved (the production filter removes it). Speaking Lab is not a mental health service; the page says so. */
(function (root) {
  "use strict";
  var KEY = "speakup-toolkit-v1", D = null, doc = root.document, FLIP = {}, BR = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var es = function () { return /^es/.test((doc && doc.documentElement.lang) || ""); };
  var t = function (v) { return v && typeof v === "object" ? (es() ? v.es || v.en : v.en) : v || ""; };
  var L = function (en, sp) { return es() ? sp : en; };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function today() { try { return root.SL2 && root.SL2.today ? String(root.SL2.today()).slice(0, 10) : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function load() { try { var r = JSON.parse(root.localStorage.getItem(KEY) || "null"); return r && r.v === 1 ? r : { v: 1 }; } catch (e) { return { v: 1 }; } }
  /** Only known strategy ids, the student's own short lines, a ladder rung and dates. Never an anxiety rating. Pure; tested. */
  function cleanPlan(p, ids) {
    var o = {}, s = function (v) { return typeof v === "string" ? v.trim().slice(0, 300) : ""; };
    o.strategies = (Array.isArray(p && p.strategies) ? p.strategies : []).filter(function (x, i, a) { return ids.indexOf(x) >= 0 && a.indexOf(x) === i; });
    ["when", "routine"].forEach(function (k) { var v = s(p && p[k]); if (v) o[k] = v; });
    var r = Number(p && p.rung); if (r >= 1 && r <= 6 && Math.round(r) === r) o.rung = r;
    ["on", "edited"].forEach(function (k) { if (p && /^\d{4}-\d{2}-\d{2}$/.test(p[k] || "")) o[k] = p[k]; });
    return o;
  }
  var ICON = { heart: "💓", wind: "🌬️", swap: "🔄", ladder: "🪜", card: "🗂️", people: "👥", pause: "⏸️", list: "📋", star: "⭐" };

  function breathingHtml() {
    var B = D.breathing;
    return '<div class="tk-breathe" data-tk-breathe><div class="tk-orb-wrap" aria-hidden="true"><div class="tk-orb"></div></div>' +
      '<p class="tk-phase" role="status" aria-live="polite" data-tk-phase>' + L("Ready when you are.", "Listo cuando tú quieras.") + "</p>" +
      '<p class="tk-acts"><button type="button" class="btn primary" data-tk-start="paced">' + esc(t(B.paced.label)) + '</button> <button type="button" class="btn" data-tk-start="box">' + esc(t(B.box.label)) + '</button> <button type="button" class="btn" data-tk-stop hidden>' + L("Stop", "Detener") + "</button></p>" +
      '<p class="tk-small">' + esc(t(B.box.note)) + "</p>" +
      '<details class="tk-static"><summary>' + L("Prefer steps without animation?", "¿Prefieres pasos sin animación?") + "</summary><ol>" +
        "<li>" + L("Sit or stand comfortably. Relax your shoulders.", "Siéntate o párate cómodo. Relaja los hombros.") + "</li>" +
        "<li>" + L("Breathe in through your nose while you count to 4.", "Inhala por la nariz mientras cuentas hasta 4.") + "</li>" +
        "<li>" + L("Breathe out slowly while you count to 6.", "Exhala despacio mientras cuentas hasta 6.") + "</li>" +
        "<li>" + L("Repeat three or four times, then breathe normally.", "Repite tres o cuatro veces y luego respira normalmente.") + "</li></ol></details></div>";
  }
  function reframeHtml() {
    return '<ul class="tk-flips">' + D.reframes.map(function (r, i) { var f = !!FLIP[i];
      return '<li class="tk-flip' + (f ? " is-flipped" : "") + '"><p class="tk-k">' + (f ? L("Helpful thought", "Pensamiento útil") : L("Anxious thought", "Pensamiento ansioso")) + '</p><p class="tk-thought">' + esc(t(f ? r.h : r.a)) + "</p>" +
        '<button type="button" class="btn sm" data-tk-flip="' + i + '" aria-pressed="' + f + '">' + (f ? L("Show the anxious thought", "Ver el pensamiento ansioso") : L("Show a helpful thought", "Ver un pensamiento útil")) + "</button></li>"; }).join("") + "</ul>";
  }
  function ladderHtml(P) {
    return '<ol class="tk-ladder" reversed>' + D.ladder.slice().reverse().map(function (r, j) { var n = D.ladder.length - j;
      return '<li class="tk-rung' + (P.rung === n ? " is-goal" : "") + '"><span class="tk-rn" aria-hidden="true">' + n + "</span> " + esc(t(r)) + (P.rung === n ? ' <span class="tk-goal">' + L("my next step", "mi próximo paso") + "</span>" : "") + "</li>"; }).join("") + "</ol>";
  }
  function planHtml(P) {
    var opts = D.plan.options, chosen = P.strategies || [];
    return '<form class="tk-plan" data-tk-plan><h2 class="sl2-h2" id="tk-plan-h">' + L("My Personal Speaking Plan", "Mi plan personal para hablar") + "</h2>" +
      '<fieldset><legend>' + L("Choose at least two strategies that help you.", "Elige al menos dos estrategias que te ayuden.") + "</legend>" + opts.map(function (o) {
        return '<label class="tk-opt"><input type="checkbox" name="s" value="' + esc(o.id) + '"' + (chosen.indexOf(o.id) >= 0 ? " checked" : "") + "> " + esc(t(o)) + "</label>"; }).join("") + "</fieldset>" +
      '<label class="tk-lbl" for="tk-when">' + L("Finish the sentence: When I feel nervous before speaking, I can…", "Completa la oración: Cuando me pongo nervioso antes de hablar, puedo…") + '</label><textarea id="tk-when" name="when" rows="2" maxlength="300">' + esc(P.when || "") + "</textarea>" +
      '<label class="tk-lbl" for="tk-routine">' + L("My routine right before I speak (a few words is fine):", "Mi rutina justo antes de hablar (unas palabras están bien):") + '</label><textarea id="tk-routine" name="routine" rows="2" maxlength="300">' + esc(P.routine || "") + "</textarea>" +
      '<label class="tk-lbl" for="tk-rung">' + L("My next step on the ladder:", "Mi próximo paso en la escalera:") + '</label><select id="tk-rung" name="rung"><option value="">' + L("Not chosen", "Sin elegir") + "</option>" +
        D.ladder.map(function (r, i) { return '<option value="' + (i + 1) + '"' + (P.rung === i + 1 ? " selected" : "") + ">" + (i + 1) + ". " + esc(t(r)) + "</option>"; }).join("") + "</select>" +
      '<p class="tk-small">' + L("Saved only in this browser on this device. Not sent to anyone, not graded. You never need to share how anxious you feel.", "Se guarda solo en este navegador, en este dispositivo. No se envía a nadie ni se califica. Nunca tienes que compartir qué tan ansioso te sientes.") + "</p>" +
      '<p class="tk-acts"><button type="submit" class="btn primary">' + L("Save my plan", "Guardar mi plan") + '</button> <a class="btn" href="#/speaking-portfolio">' + L("My Speaking Portfolio", "Mi portafolio de expresión oral") + '</a></p><p class="tk-live" role="status" aria-live="polite" data-tk-live></p></form>';
  }
  function view() {
    if (!on()) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">' + L("Speech Anxiety Toolkit", "Kit para la ansiedad al hablar") + "</h1><p>" + L("Coming soon.", "Próximamente.") + "</p></div>";
    var P = load().plan || {};
    return '<div class="wrap sl2 app-view tk" id="sl2-main" data-notr><p class="app-eyebrow">' + L("Optional · Speech Anxiety and Confidence", "Opcional · Ansiedad al hablar y confianza") + "</p>" +
      '<h1 class="sl2-h1" tabindex="-1">' + L("Speech Anxiety Toolkit", "Kit para la ansiedad al hablar") + "</h1>" +
      "<p>" + L("Strategies you can try before, during and after speaking. Use what helps; skip what doesn't. Nothing here is graded or required.", "Estrategias para antes, durante y después de hablar. Usa lo que te ayude y omite lo demás. Nada aquí se califica ni es obligatorio.") + "</p>" +
      '<p class="tk-care" role="note">' + esc(t(D.care)) + "</p>" +
      '<nav class="tk-toc" aria-label="' + L("Toolkit sections", "Secciones del kit") + '"><ul>' + D.sections.map(function (s) { return '<li><a href="#/anxiety-toolkit/' + s.id + '" data-tk-jump="' + s.id + '">' + esc(t(s.title)) + "</a></li>"; }).join("") + '<li><a href="#/anxiety-toolkit/plan" data-tk-jump="plan">' + L("My Personal Speaking Plan", "Mi plan personal para hablar") + "</a></li></ul></nav>" +
      D.sections.map(function (s) {
        return '<section class="tk-sec" id="tk-' + s.id + '" aria-labelledby="tk-h-' + s.id + '"><h2 class="sl2-h2" id="tk-h-' + s.id + '"><span aria-hidden="true">' + (ICON[s.icon] || "") + "</span> " + esc(t(s.title)) + "</h2><p>" + esc(t(s.body)) + "</p>" +
          (s.id === "breathe" ? breathingHtml() + '<p class="tk-k">' + L("Grounding (about 30 seconds)", "Conexión con el presente (unos 30 segundos)") + "</p><ol>" + (es() ? s.grounding.es : s.grounding.en).map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ol>" : "") +
          (s.id === "reframe" ? reframeHtml() : "") + (s.id === "ladder" ? ladderHtml(P) : "") +
          (s.link ? '<p><a href="' + esc(s.link.href) + '">' + esc(t(s.link)) + " →</a></p>" : "") + "</section>";
      }).join("") + '<div id="tk-plan">' + planHtml(P) + "</div></div>";
  }
  function redraw() { var m = doc.querySelector(".tk"); if (m) { var y = root.scrollY; m.outerHTML = view(); root.scrollTo(0, y); } }

  /* Breathing coach: phases shown in words (live region) and, without reduced motion, a growing/shrinking circle. */
  function stopBreath(msg) { if (BR) { root.clearTimeout(BR.t); BR = null; } var w = doc.querySelector("[data-tk-breathe]"); if (!w) return;
    w.classList.remove("is-in", "is-out", "is-hold"); w.querySelector("[data-tk-stop]").hidden = true; w.querySelectorAll("[data-tk-start]").forEach(function (b) { b.hidden = false; });
    w.querySelector("[data-tk-phase]").textContent = msg || L("Stopped. Breathe normally.", "Detenido. Respira normalmente."); }
  function startBreath(kind) {
    var B = D.breathing[kind], w = doc.querySelector("[data-tk-breathe]"); if (!B || !w) return; stopBreath(" ");
    var steps = kind === "box" ? [["in", B.in], ["hold", B.hold], ["out", B.out], ["hold", B.rest]] : [["in", B.in], ["out", B.out]], round = 1, i = 0;
    var word = { "in": L("Breathe in", "Inhala"), out: L("Breathe out", "Exhala"), hold: L("Hold, or just pause", "Retén, o solo pausa") };
    BR = { kind: kind };
    w.querySelector("[data-tk-stop]").hidden = false; w.querySelectorAll("[data-tk-start]").forEach(function (b) { b.hidden = true; });
    (function next() {
      if (!BR) return;
      if (i >= steps.length) { i = 0; round++; }
      if (round > B.rounds) { stopBreath(L("Done. Breathe normally. Well done.", "Listo. Respira normalmente. Bien hecho.")); return; }
      var s = steps[i++]; w.classList.remove("is-in", "is-out", "is-hold"); w.classList.add("is-" + s[0]); w.style.setProperty("--tk-dur", s[1] + "s");
      w.querySelector("[data-tk-phase]").textContent = word[s[0]] + " · " + s[1] + " · " + L("round ", "ronda ") + round + "/" + B.rounds;
      BR.t = root.setTimeout(next, s[1] * 1000);
    })();
  }
  if (doc) {
    doc.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-tk-start],[data-tk-stop],[data-tk-flip],[data-tk-jump]") : null; if (!b) return;
      if (b.hasAttribute("data-tk-start")) { startBreath(b.getAttribute("data-tk-start")); var s = doc.querySelector("[data-tk-stop]"); if (s) s.focus(); return; }
      if (b.hasAttribute("data-tk-stop")) { stopBreath(); return; }
      if (b.hasAttribute("data-tk-jump")) { ev.preventDefault(); var el = doc.getElementById("tk-" + b.getAttribute("data-tk-jump")); if (el) { el.scrollIntoView({ block: "start" }); var h = el.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } } return; }
      if (b.hasAttribute("data-tk-flip")) { var i = Number(b.getAttribute("data-tk-flip")); FLIP[i] = !FLIP[i]; var li = b.closest(".tk-flip"); li.outerHTML = reframeHtml().match(new RegExp('<li class="tk-flip[^"]*">(?:(?!</li>).)*</li>', "g"))[i];
        var nb = doc.querySelector('[data-tk-flip="' + i + '"]'); if (nb) nb.focus(); }
    });
    doc.addEventListener("submit", function (ev) {
      var f = ev.target; if (!f || !f.hasAttribute || !f.hasAttribute("data-tk-plan")) return; ev.preventDefault();
      var live = f.querySelector("[data-tk-live]"), R = load(), old = R.plan || {};
      var p = cleanPlan({ strategies: [].map.call(f.querySelectorAll("input[name=s]:checked"), function (x) { return x.value; }), when: f.elements.when.value, routine: f.elements.routine.value, rung: f.elements.rung.value, on: old.on || today(), edited: today() }, D.plan.options.map(function (o) { return o.id; }));
      if (p.strategies.length < 2) { live.textContent = L("Choose at least two strategies to save your plan.", "Elige al menos dos estrategias para guardar tu plan."); f.querySelector("input[name=s]").focus(); return; }
      R.plan = p; try { root.localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) { live.textContent = L("This browser could not save it.", "Este navegador no pudo guardarlo."); return; }
      redraw(); var l2 = doc.querySelector("[data-tk-live]"); if (l2) l2.textContent = L("Your plan is saved in this browser.", "Tu plan quedó guardado en este navegador."); var h = doc.getElementById("tk-plan-h"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    });
  }
  /** A short reminder aside on a lesson card (lesson:card) that links to the toolkit; never in print. */
  function reminderHtml(lessonId, cardId, o) {
    var r = on() && D.reminders && D.reminders[lessonId + ":" + cardId]; if (!r) return "";
    var e2 = o && o.lang === "es"; return '<aside class="tk-remind"><span aria-hidden="true">🌬️</span> ' + esc(e2 ? r.es : r.en) + ' <a href="#/anxiety-toolkit">' + (e2 ? "Abrir el kit" : "Open the toolkit") + "</a></aside>";
  }
  /** For My Speaking Portfolio: the saved plan as text lines (the student's own words), or null. */
  function planSummary(lang) {
    var P = load().plan; if (!P || !D) return null; var e2 = lang === "es";
    var names = (P.strategies || []).map(function (id) { var o = D.plan.options.find(function (x) { return x.id === id; }); return o ? (e2 ? o.es : o.en) : id; });
    return { strategies: names, when: P.when || "", routine: P.routine || "", rung: P.rung ? (e2 ? D.ladder[P.rung - 1].es : D.ladder[P.rung - 1].en) : "", on: P.edited || P.on || "" };
  }
  function register() { var X = root.SL2; if (X && X.addRoute) X.addRoute("anxiety-toolkit", { view: function () { return view(); }, after: function (r) { var id = String(root.location.hash).split("/")[2]; if (id) { var el = doc.getElementById("tk-" + id); if (el) el.scrollIntoView({ block: "start" }); } } }); }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("anxiety-toolkit.json") : root.fetch("data/prototypes/anxiety-toolkit.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.sections) ? d : null; if (D && doc.querySelector(".app-view") && /^#\/anxiety-toolkit/.test(root.location.hash)) { var m = doc.getElementById("sl2-main"); if (m) m.outerHTML = view(); } });
  register(); if (doc) doc.addEventListener("speakup:ready", register);
  root.SLToolkit = { view: view, reminderHtml: reminderHtml, planSummary: planSummary, core: { cleanPlan: cleanPlan, KEY: KEY }, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
