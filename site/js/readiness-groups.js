/* The Classroom Readiness Lab in two groups of four (PRIVATE pilot, Dec 15, 2026).
   On "We Are Here to Learn" card c20 the lab (js/orientation.js, shown by js/readiness-beta.js) is drawn as:
     Group 1 (r01 r03 r05 r06) · Group 2 (r15 r17 r18 r20) · Optional more practice (every other situation)
   Each situation follows See → Think → Choose → Speak → Learn: a picture where one exists that does not give the answer
   away (See), the situation and question (Think), the existing choices and Check (Choose), "say it in your own words"
   privately, to a partner or in writing (Speak), then the existing feedback and Duke's practice line (Learn). Urgent help,
   emergency and slur situations show their feedback at once. After a group: one journal prompt to choose (notebook only).
   Unchanged on purpose: the eight core situations and the completion rule (all eight core, an earlier accepted core set,
   or a teacher accommodation date: SLOrient.ready / complete), the stored record (speakup-orient-v1: completed situation ids
   with dates only, never answers), the policy wording, every situation's text and feedback, the optional situations, and the
   Classroom Ready recognition. A correct Check records the date exactly as before. Group, step and answers: page memory. */
(function (root) {
  "use strict";
  var doc = root.document, O = root.SLOrient; if (!doc || !O) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var T = function (v, es) { return v ? (es ? v.es || v.en : v.en) : ""; };
  var PICS = { audience: "media/learn/u1-classroom-orientation/u1-c07-through-the-speakers-eyes.webp", support: "media/learn/u1-classroom-orientation/u1-c02-every-voice-matters.webp", anxiety: "media/learn/u1-speech-anxiety/scene-nervous-student.webp" };
  var DUKE = "media/companion/duke-portrait-640.webp";
  var UI = {
    see: ["See · Think", "Observa · Piensa"], choose: ["Choose a response", "Elige una respuesta"], check: ["Check", "Comprobar"],
    pickFirst: ["Choose an answer first.", "Elige una respuesta primero."],
    speakH: ["Speak: say it in your own words", "Habla: dilo con tus palabras"],
    speakP: ["Explain your choice quietly to yourself or to a partner. You can also write it in your notebook.", "Explica tu elección en voz baja o a tu pareja. También puedes escribirla en tu cuaderno."],
    show: ["Show feedback", "Ver comentarios"], learn: ["Learn", "Aprende"], good: ["Good choice.", "Buena decisión."], again: ["Think again.", "Piénsalo otra vez."],
    retry: ["Try again", "Reintentar"], canRetry: ["You can try again.", "Puedes intentarlo de nuevo."], speakIt: ["Practice saying it", "Practica decirlo"],
    prev: ["← Previous situation", "← Situación anterior"], next: ["Next situation →", "Siguiente situación →"], reflect: ["Reflect →", "Reflexionar →"],
    sit: ["Situation", "Situación"], of: ["of", "de"], groupDone: ["completed in this group", "completadas en este grupo"],
    core: ["Core completed:", "Principales completadas:"], all: ["All:", "Total:"], optional: ["optional", "opcional"],
    jH: ["Choose one journal prompt", "Elige una pregunta para tu diario"], jP: ["Write in your class notebook. Nothing here is saved.", "Escribe en tu cuaderno. Aquí no se guarda nada."],
    practiced: ["Situations completed in this group", "Situaciones completadas en este grupo"], back: ["Return to unfinished practice", "Volver a la práctica pendiente"],
    review: ["Review this group", "Repasar este grupo"], nextGroup: ["Go to the next group →", "Ir al siguiente grupo →"], moreGroup: ["Try more practice (optional) →", "Más práctica (opcional) →"],
    privacy: ["Only which situations you completed is kept in this browser (never your answers). Nothing is graded or locked.", "Solo se guarda en este navegador qué situaciones completaste (no tus respuestas). Nada se califica ni bloquea."],
    groups: ["Practice groups", "Grupos de práctica"]
  };
  var ui = function (k, es) { return UI[k][es ? 1 : 0]; };
  var S = { g: 0, i: 0, ans: {}, step: {}, reflect: false };   // page memory only

  function P() { return root.SLPilots && root.SLPilots.part("readinessGroups"); }
  function today() { try { return root.SL2 && root.SL2.today ? String(root.SL2.today()).slice(0, 10) : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function ids() { var D = O.data(); return D ? D.readiness.map(function (x) { return x.id; }) : []; }
  function load() { try { return O.clean(JSON.parse(root.localStorage.getItem(O.KEY) || "null"), ids()); } catch (e) { return { v: 1, done: {} }; } }
  function save(r) { try { root.localStorage.setItem(O.KEY, JSON.stringify(O.clean(r, ids()))); } catch (e) {} }   // the same write as js/orientation.js
  /** The groups: the configured core groups (only ids that are core situations and shown), then every other shown situation
      as optional practice (the configured examples first). Pure on (data, pilot config); tested. */
  function groupsOf(D, C) {
    var shown = O.order(D).map(function (r) { return r.id; }), core = D.core || [];
    var gs = (C.groups || []).map(function (g) { return { id: g.id, name: g.name, ids: g.ids.filter(function (x) { return shown.indexOf(x) >= 0; }), core: true }; });
    var inG = {}; gs.forEach(function (g) { g.ids.forEach(function (x) { inG[x] = 1; }); });
    var missing = core.filter(function (x) { return !inG[x] && shown.indexOf(x) >= 0; });
    if (missing.length) gs.push({ id: "core-rest", name: { en: "More core practice", es: "Más práctica principal" }, ids: missing, core: true });   // never drop a core situation
    var rest = shown.filter(function (x) { return !inG[x] && core.indexOf(x) < 0; });
    var first = (C.optionalFirst || []).filter(function (x) { return rest.indexOf(x) >= 0; });
    gs.push({ id: "optional", name: C.optionalName, ids: first.concat(rest.filter(function (x) { return first.indexOf(x) < 0; })), core: false });
    return gs;
  }
  function byId(D, id) { return D.readiness.filter(function (r) { return r.id === id; })[0]; }
  function labHtml(es) {
    var D = O.data(), C = P(); if (!D || !C) return "";
    var G = groupsOf(D, C), g = G[Math.min(S.g, G.length - 1)], rec = load(), coreN = (D.core || []).length, coreDone = O.coreCount(D, rec);
    var allN = O.order(D).length, allDone = O.order(D).filter(function (r) { return rec.done[r.id]; }).length;
    var tabs = '<div class="rg-tabs" role="group" aria-label="' + ui("groups", es) + '">' + G.map(function (x, k) {
      var d = x.ids.filter(function (id) { return rec.done[id]; }).length;
      return '<button type="button" class="btn rg-tab" data-rg-group="' + k + '" aria-pressed="' + (k === S.g) + '">' + esc(T(x.name, es)) + ' <span class="rg-count">' + d + "/" + x.ids.length + "</span></button>"; }).join("") + "</div>";
    var meta = '<p class="or-meta rg-meta"><span>' + ui("core", es) + " " + coreDone + "/" + coreN + "</span> · <span>" + ui("all", es) + " " + allDone + "/" + allN + "</span></p>";
    var ready = O.ready(D, rec) ? '<div class="or-ready" role="note"><img src="' + esc(T(D.recognition.image, es)) + '" alt="" width="72" height="72"> <p><b>' + esc(T(D.recognition.title, es)) + "</b> · " +
      (es ? "Completaste las " + coreN + " situaciones principales. Reconoce tu práctica, no tu conducta, y no es una calificación." : "You completed the " + coreN + " core situations. This recognizes your practice, not your behavior, and it is not a grade.") + "</p></div>" : "";
    var body = S.reflect ? reflectHtml(g, rec, es, G) : situationHtml(D, C, g, rec, es);
    return '<section class="or-lab rg-lab" data-rg-lab data-or-lang="' + (es ? "es" : "en") + '" aria-label="' + (es ? "Laboratorio: listos para aprender" : "Classroom Readiness Lab") + '">' + tabs + meta + body + ready + '<p class="lr-small">' + ui("privacy", es) + "</p></section>";
  }
  function situationHtml(D, C, g, rec, es) {
    var i = Math.min(S.i, g.ids.length - 1), x = byId(D, g.ids[i]), a = S.ans[x.id], step = S.step[x.id] || 0, op = a ? x.options.filter(function (o) { return o.id === a; })[0] : null, ok = a === x.correct;
    var pic = C.pictures && C.pictures[x.id] && PICS[C.pictures[x.id]];
    var opts = x.options.map(function (o, j) {
      return '<li><label class="lr-choice"><input type="radio" name="rg-' + x.id + '" value="' + esc(o.id) + '"' + (a === o.id ? " checked" : "") + '> <span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + j) + "</span> <span>" + esc(T(o.text, es)) + "</span></label></li>"; }).join("");
    var after = "";
    if (a && step === 1) after = '<div class="rg-speak"><h4 class="rg-step">' + ui("speakH", es) + "</h4><p>" + ui("speakP", es) + '</p><p><button type="button" class="btn primary" data-rg-show>' + ui("show", es) + "</button></p></div>";
    else if (a && step === 2) after = '<div class="lr-fbbox ' + (ok ? "is-ok" : "is-no") + '"><p class="rg-step">' + ui("learn", es) + '</p><p class="lr-verdict"><b>' + ui(ok ? "good" : "again", es) + "</b></p><p>" + esc(T(op.feedback, es)) + "</p>" +
      (ok && C.frames && C.frames[x.id] ? '<div class="rg-coach"><img src="' + DUKE + '" alt="" width="48" height="48" loading="lazy"><p><b>Duke · ' + ui("speakIt", es) + "</b><br>" + esc(T(C.frames[x.id], es)) + "</p></div>" : "") +
      (ok ? "" : '<p class="lr-small">' + ui("canRetry", es) + ' <button type="button" class="btn sm" data-rg-retry>' + ui("retry", es) + "</button></p>") + "</div>";
    var dots = '<p class="rg-dots">' + g.ids.map(function (id, k) { return '<button type="button" class="btn rg-dot" data-rg-go="' + k + '" aria-label="' + ui("sit", es) + " " + (k + 1) + (rec.done[id] ? " ✓" : "") + '"' + (k === i ? ' aria-current="step"' : "") + ">" + (rec.done[id] ? "✓ " : "") + (k + 1) + "</button>"; }).join("") + "</p>";
    var last = i === g.ids.length - 1;
    return '<div class="rg-sit"><p class="rg-step">' + ui("see", es) + " · " + ui("sit", es) + " " + (i + 1) + " " + ui("of", es) + " " + g.ids.length + (g.core ? "" : " · " + ui("optional", es)) + "</p>" +
      (pic ? '<img class="rg-pic" src="' + pic + '" alt="" loading="lazy" decoding="async">' : "") +
      '<fieldset class="lr-check"><legend class="lr-prompt" tabindex="-1"><span class="or-title">' + esc(T(x.title, es)) + ".</span> " + esc(T(x.prompt, es)) + "</legend>" +
      '<p class="rg-step">' + ui("choose", es) + '</p><ul class="lr-choices">' + opts + '</ul><p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-rg-check>' + ui("check", es) + "</button></p>" +
      '<div class="lr-fb rg-after" role="status" aria-live="polite" tabindex="-1">' + after + "</div></fieldset>" + dots +
      '<p class="or-nav"><button type="button" class="btn" data-rg-step="-1"' + (i === 0 ? " disabled" : "") + ">" + ui("prev", es) + '</button> <button type="button" class="btn' + (last ? " primary" : "") + '" data-rg-step="1">' + (last ? ui("reflect", es) : ui("next", es)) + "</button></p></div>";
  }
  function reflectHtml(g, rec, es, G) {
    var C = P(), q = (C.journal && (es ? C.journal.es : C.journal.en)) || [], d = g.ids.filter(function (id) { return rec.done[id]; }).length, miss = g.ids.findIndex(function (id) { return !rec.done[id]; });
    var nextG = S.g + 1 < G.length ? S.g + 1 : -1;
    return '<div class="rg-reflect"><h4 class="rg-rh" tabindex="-1">' + ui("jH", es) + "</h4><p>" + ui("jP", es) + '</p><ol class="rg-jq">' + q.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
      "<p>" + ui("practiced", es) + ": <b>" + d + " / " + g.ids.length + "</b></p><p class=\"or-nav\">" +
      '<button type="button" class="btn" data-rg-back="' + Math.max(0, miss) + '">' + (miss >= 0 ? ui("back", es) : ui("review", es)) + "</button> " +
      (nextG >= 0 ? '<button type="button" class="btn primary" data-rg-group="' + nextG + '">' + (G[nextG].core ? ui("nextGroup", es) : ui("moreGroup", es)) + "</button>" : "") + "</p></div>";
  }
  /** Replace the lab js/orientation.js drew (wherever it was drawn) with the grouped lab. */
  function swap(focusSel) {
    if (!P() || !O.data()) return;
    Array.prototype.forEach.call(doc.querySelectorAll("[data-or-lab]:not([data-rg-lab]), [data-rg-lab]"), function (el) {
      var es = el.getAttribute("data-or-lang") === "es", w = doc.createElement("div"); w.innerHTML = labHtml(es);
      var nb = w.firstChild; if (nb) el.replaceWith(nb);
    });
    if (focusSel) { var f = doc.querySelector("[data-rg-lab] " + focusSel); if (f) { if (!f.hasAttribute("tabindex") && !/^(BUTTON|INPUT|A)$/.test(f.tagName)) f.setAttribute("tabindex", "-1"); f.focus(); } }
  }
  doc.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-rg-group],[data-rg-go],[data-rg-step],[data-rg-check],[data-rg-show],[data-rg-retry],[data-rg-back]") : null;
    if (!b || !b.closest("[data-rg-lab]")) return;
    var D = O.data(), C = P(); if (!D || !C) return; var G = groupsOf(D, C), g = G[Math.min(S.g, G.length - 1)];
    if (b.hasAttribute("data-rg-group")) { S.g = Number(b.getAttribute("data-rg-group")); S.i = 0; S.reflect = false; swap("legend"); return; }
    if (b.hasAttribute("data-rg-go")) { S.i = Number(b.getAttribute("data-rg-go")); S.reflect = false; swap("legend"); return; }
    if (b.hasAttribute("data-rg-back")) { S.i = Number(b.getAttribute("data-rg-back")); S.reflect = false; swap("legend"); return; }
    if (b.hasAttribute("data-rg-step")) {
      var dir = Number(b.getAttribute("data-rg-step"));
      if (dir > 0 && S.i >= g.ids.length - 1) { S.reflect = true; swap(".rg-rh"); return; }
      S.i = Math.max(0, Math.min(g.ids.length - 1, S.i + dir)); swap("legend"); return;
    }
    var id = g.ids[Math.min(S.i, g.ids.length - 1)], x = byId(D, id);
    if (b.hasAttribute("data-rg-check")) {
      var s = b.closest("fieldset").querySelector("input:checked");
      if (!s) { b.closest("fieldset").querySelector(".rg-after").textContent = ui("pickFirst", doc.documentElement.lang === "es"); return; }
      S.ans[id] = s.value;
      if (s.value === x.correct) { var r = load(); if (!r.done[id]) { r.done[id] = today(); save(r); } }   // the same record and rule as before
      S.step[id] = (C.immediate || []).indexOf(id) >= 0 ? 2 : 1;
      swap(".rg-after"); return;
    }
    if (b.hasAttribute("data-rg-show")) { S.step[id] = 2; swap(".rg-after"); return; }
    if (b.hasAttribute("data-rg-retry")) { delete S.ans[id]; delete S.step[id]; swap("legend"); }
  });
  /* The lab arrives late (data loads after the card draws) and redraws on language changes: swap whenever it appears. */
  if (root.MutationObserver) {
    var q = false, mo = new root.MutationObserver(function () { if (q) return; q = true; (root.requestAnimationFrame || setTimeout)(function () { q = false; if (doc.querySelector("[data-or-lab]:not([data-rg-lab])")) swap(); }); });
    var watch = function () { if (doc.body) mo.observe(doc.body, { childList: true, subtree: true }); };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", watch); else watch();
  }
  if (root.SLPilots) root.SLPilots.ready.then(function () { swap(); });
  root.SLReadinessGroups = { groupsOf: groupsOf, state: function () { return JSON.parse(JSON.stringify(S)); } };
})(typeof window !== "undefined" ? window : globalThis);
