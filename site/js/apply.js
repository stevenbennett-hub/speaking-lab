/* Speak Up | The Speaking Lab — Apply activities (Finding 018, Nov 29, 2026; draft).
   Connects an existing Learning Lab to the guided lessons without rebuilding it. data/apply-activities.json lists each
   activity (lab id, the lesson keys whose class meeting shows it, objectives, a classroom routine). The class meeting's
   Apply screen shows the activity (SLApply.cardHtml), and #/apply/<id> opens the lab itself, moved in with SL2.host
   (its code and saved work unchanged), under the activity's learning and language objectives, with a way back to the
   student's saved place in Today's Lesson. Completing a lab is practice: never proficiency evidence or a grade.
   Stores nothing. The production filter removes the data file until it is approved (then nothing shows). */
(function (root) {
  "use strict";
  var DATA = null, LOADED = false, X = root.SL2;
  var ready = root.fetch("data/apply-activities.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { DATA = d && d.schema === 1 && Array.isArray(d.activities) ? d : null; LOADED = true; try { root.document.dispatchEvent(new root.CustomEvent("sl-apply-ready")); } catch (e) {} return !!DATA; });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tx = function (v, l) { return v ? (l === "es" ? v.es || v.en : v.en) : ""; };
  var lang = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs() ? "es" : "en"; } catch (e) {} return /^es/.test(root.document.documentElement.lang || "") ? "es" : "en"; };
  function forKeys(keys) { return DATA ? DATA.activities.filter(function (a) { return a.keys.some(function (k) { return keys.indexOf(k) >= 0; }); }) : []; }
  function byId(id) { return DATA ? DATA.activities.filter(function (a) { return a.id === id; })[0] || null : null; }
  var E = function (l, en, es) { return l === "es" ? es : en; };
  function objectives(a, l) {
    return '<div class="ap-obj"><div class="sl2-obj"><h3 class="sl2-h3">' + E(l, "Learning objective", "Objetivo de aprendizaje") + "</h3><p>" + esc(tx(a.learn, l)) + "</p>" +
      '<h3 class="sl2-h3">' + E(l, "Language objective", "Objetivo de lenguaje") + "</h3><p>" + esc(tx(a.lang, l)) + "</p></div></div>";
  }
  function routine(a, l) {
    return '<h3 class="sl2-h3">' + E(l, "How we'll do it", "Cómo lo haremos") + ' <span class="sl2-small">(' + E(l, "about " + a.minutes.min + "–" + a.minutes.max + " minutes", "unos " + a.minutes.min + "–" + a.minutes.max + " minutos") + ')</span></h3><ol class="ap-routine">' +
      a.routine.map(function (r) { return "<li>" + esc(tx(r, l)) + "</li>"; }).join("") + '</ol><p class="sl2-small">' + esc(tx(a.note, l)) + "</p>";
  }
  /** The card on the class meeting's Apply screen (keys = the meeting's lesson keys). */
  function cardHtml(keys, l) {
    l = l === "es" ? "es" : "en";
    return forKeys(keys).map(function (a) {
      return '<section class="ap-card" aria-labelledby="ap-h-' + esc(a.id) + '"><p class="cm-kick">' + E(l, "Apply what you learned", "Aplica lo que aprendiste") + "</p>" +
        '<h3 class="lr-h3" id="ap-h-' + esc(a.id) + '">' + esc(tx(a.title, l)) + "</h3>" + objectives(a, l) + routine(a, l) +
        (root.SLDuke ? root.SLDuke.html("impromptuPrep", { lang: l, context: "apply" + a.id, compact: true }) : "") +
        (root.SLSpeakingWay ? root.SLSpeakingWay.strip(l, { check: true }) : "") /* Finding 027: partner feedback by PVLEGS letter */ +
        '<p class="sl2-btns"><a class="btn primary" href="#/apply/' + esc(a.id) + '" data-ap-open="' + esc(a.id) + '">' + E(l, "Open the ", "Abrir el ") + esc(tx(a.title, l)) + " →</a></p></section>";
    }).join("");
  }
  /* A-3 (Nov 29): where each lesson is applied — an interactive lab, a teacher-led discussion or authentic speaking. */
  var TYPE = { lab: ["Interactive lab", "Laboratorio interactivo"], discussion: ["Teacher-led discussion", "Discusión dirigida por tu profesor"], speaking: ["Speaking practice", "Práctica oral"] };
  function applicationsFor(lessons) { var M = DATA && DATA.applications || {}; return (lessons || []).map(function (id) { return { lesson: id, items: M[id] || [] }; }).filter(function (x) { return x.items.length; }); }
  function applicationsHtml(lessons, l, titles) {
    l = l === "es" ? "es" : "en"; var rows = applicationsFor(lessons); if (!rows.length) return "";
    return '<section class="ap-apps" aria-labelledby="ap-apps-h"><h3 class="sl2-h3" id="ap-apps-h">' + E(l, "Where you'll apply today's lessons", "Dónde aplicarás las lecciones de hoy") + "</h3>" +
      rows.map(function (x) { return "<p><b>" + esc((titles && titles[x.lesson]) || x.lesson) + "</b></p><ul>" + x.items.filter(function (i) { return !i.proposed; }).map(function (i) {
        var link = i.lab ? ' <a href="#/labs/' + esc(i.lab) + '">' + E(l, "Open", "Abrir") + "</a>" : i.route ? ' <a href="' + esc(i.route) + '">' + E(l, "Open", "Abrir") + "</a>" : "";
        return "<li><span class=\"ap-type\">" + esc(TYPE[i.type] ? TYPE[i.type][l === "es" ? 1 : 0] : i.type) + ":</span> " + esc(tx(i.title, l)) + " <span class=\"sl2-small\">(≈ " + i.min + " min)</span>" + link + "</li>"; }).join("") + "</ul>"; }).join("") + "</section>";
  }
  function view(r) {
    var a = byId(r.args && r.args[0]), l = lang() === "es" ? "es" : "en";
    if (!a) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">' + E(l, "Activity not found", "Actividad no encontrada") + '</h1><p><a class="btn" href="#/today">← ' + E(l, "Today's Lesson", "Lección de hoy") + "</a></p></div>";
    var back = '<a class="btn" href="#/today">← ' + E(l, "Back to today's class (your saved place)", "Volver a la clase de hoy (tu lugar guardado)") + "</a>";
    return '<div class="wrap sl2 app-view app-labhost ap-host" id="sl2-main"><div data-notr>' +
      '<nav class="sl2-back app-crumbs" aria-label="' + E(l, "Breadcrumb", "Ruta") + '">' + back + ' <span aria-hidden="true">·</span> <a href="#/labs">' + E(l, "Learning Labs", "Laboratorios") + "</a></nav>" +
      '<p class="app-eyebrow">' + E(l, "Module " + a.unit + " · Apply", "Módulo " + a.unit + " · Aplica") + '</p><h1 class="sl2-h1">' + esc(tx(a.title, l)) + "</h1>" +
      '<details class="ap-details" open><summary>' + E(l, "Today's objectives and how we'll practice", "Los objetivos de hoy y cómo practicaremos") + "</summary>" + objectives(a, l) + routine(a, l) + "</details>" + (root.SLSpeakingWay ? root.SLSpeakingWay.strip(l, { check: true }) : "") + "</div>" +
      '<div id="ap-slot-lab" class="app-slot"></div><p class="sl2-back sl2-noprint" data-notr>' + back + "</p></div>";
  }
  function after(r) {
    var a = byId(r.args && r.args[0]), slot = root.document.getElementById("ap-slot-lab"); if (!a || !slot) return;
    // The same steps as the Learning Labs page (js/app.js afterLab): the page's own lab, shown and moved in.
    try { if (typeof labsVisible === "function" && !labsVisible().includes(a.lab)) labExtra = a.lab; if (typeof renderLabUnit === "function") renderLabUnit(); if (typeof showLab === "function") showLab(a.lab); } catch (e) {}
    if (X && X.host) X.host("labs", slot);
    if (typeof root.applyLang === "function") root.applyLang();
    // Duke's words may arrive after the lab was first drawn: draw it again once they are here (no timer involved).
    if (root.SLDuke && root.SLDuke.ready && root.ImpLab && a.lab === "implab") root.SLDuke.ready.then(function () { root.ImpLab.render(); });
  }
  // Stable-release check (Nov 29): when the draft activities file is left out (production filter), say so instead of
  // waiting forever on "…".
  function unavailable() { var l = lang() === "es" ? "es" : "en"; return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">' + E(l, "Coming soon", "Próximamente") + '</h1><p>' + E(l, "This activity isn't available yet.", "Esta actividad todavía no está disponible.") + '</p><p><a class="btn" href="#/labs">' + E(l, "Learning Labs", "Laboratorios") + "</a></p></div>"; }
  if (X && X.addRoute) X.addRoute("apply", { view: function (r) { return DATA ? view(r) : LOADED ? unavailable() : '<div class="wrap sl2 app-view" id="sl2-main" data-notr><p class="sl2-small">…</p></div>'; }, after: function (r) { if (DATA) after(r); } });
  ready.then(function () { try { if (X && X.route && X.route() && X.route().name === "apply" && X.refresh) X.refresh(); } catch (e) {} });
  root.SLApply = { ready: ready, cardHtml: cardHtml, forKeys: forKeys, byId: byId, applicationsFor: applicationsFor, applicationsHtml: applicationsHtml, data: function () { return DATA; } };
})(typeof window !== "undefined" ? window : this);
