/* Speak Up | The Speaking Lab — shared page banner (Dec 22, 2026; Steven Bennett's direction relayed by Scout; development preview).
   One banner for the top-level tabs, on index.html and on the standalone pages (Confidence, Research, SpeechTube, Heritage).
   My Modules is the master design and keeps its own markup (js/beta.js). Today and My Progress reuse the approved classroom and expedition scenes.
   Text is live and separate from the pictures. The pictures are decorative (alt=""), because the headline carries the meaning.
   ART lists the pictures in the build. A tab left out of ART, or a picture that fails to load, shows the text-only banner.
   Wording: headlines from Steven Bennett's Dec 22 list, relayed by Scout; Spanish still needs a fluent review. Stores nothing. */
(function (root) {
  "use strict";
  var doc = root.document;
  var ART = { today: 1, progress: 1, calendar: 1, arena: 1, resources: 1, confidence: 1, research: 1, speechtube: 1, heritage: 1, games: 1, about: 1 };
  var W = { heritage: [1312, 274], today: [960, 411], progress: [1672, 941], about: [2172, 724] }, SIZE = [1254, 414];
  var COPY = {
    today: { h: ["Let's get started.", "Empecemos."] },   // support line: js/learn.js's own "Here's the plan for today"
    progress: { h: ["Every step counts.", "Cada paso cuenta."], s: ["Take it one step at a time.", "Avanza paso a paso."] },
    calendar: { h: ["Plan ahead. Speak with confidence.", "Planea con tiempo. Habla con confianza."], s: ["Lesson and speech dates are approximate.", "Las fechas de las lecciones y los discursos son aproximadas."] },
    arena: { h: ["Practice with purpose.", "Practica con propósito."], s: ["Practice is optional and won’t affect your grade or certificate.", "Es opcional y no afecta tu nota ni tu certificado."] },
    resources: { h: ["Tools to help you succeed.", "Herramientas para ayudarte a lograrlo."], s: ["Find assignments, rubrics and examples for your next speech.", "Encuentra tareas, rúbricas y ejemplos para tu próximo discurso."] },
    confidence: { h: ["Courage begins with one word.", "El valor empieza con una palabra."], s: ["Try a short exercise before you speak.", "Prueba un ejercicio corto antes de hablar."] },
    research: { h: ["Strong speeches start with strong evidence.", "Los buenos discursos empiezan con buena evidencia."], s: ["Pick a tool, try it, then return whenever you need it.", "Elige una herramienta, pruébala y vuelve cuando quieras."] },
    speechtube: { h: ["Learn from remarkable voices.", "Aprende de voces extraordinarias."], s: ["Pick a tape, slide it into the player and watch.", "Elige una cinta, métela en el reproductor y mira el discurso."] },
    heritage: { h: ["Discover the voices that shaped history.", "Descubre las voces que marcaron la historia."], s: ["Find a person whose story you want to tell.", "Busca a una persona cuya historia quieras contar."] },
    games: { h: ["Play. Practice. Improve.", "Juega. Practica. Mejora."] },   // support line: the approved Speech Games lead (data/games/speech-games.json)
    about: { h: ["Meet the team behind Speak Up.", "Conoce al equipo de Speak Up."] }   // support line: the approved first line of data/about/about.json
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function text(id, key, es) { var c = COPY[id], v = c && c[key]; return v ? v[es ? 1 : 0] : ""; }
  /* o: { es: true for Spanish, support: plain text used instead of the line above, extra: trusted HTML the page already owns
     (a search box, a button, the Canvas reminder) }. The page keeps its own <h1> above the banner. */
  function html(id, o) {
    o = o || {}; var s = o.support || text(id, "s", o.es), wh = W[id] || SIZE;
    var src = id === "today" ? "media/phase1/today-plan-1600.webp" :
      id === "progress" ? "media/expedition/expedition-" + (o.dark ? "moonlit" : "sunrise") + ".webp" :
      "media/banners/" + id + ".webp";
    if (id === "heritage") src += "?v=116";
    return '<div class="pb pb-' + id + (ART[id] ? " has-art" : "") + '" data-pb="' + id + '" data-notr><div class="pb-copy"><h2 class="pb-h">' + esc(text(id, "h", o.es)) + "</h2>" +
      (s ? '<p class="pb-s">' + esc(s) + "</p>" : "") + (o.extra ? '<div class="pb-extra">' + o.extra + "</div>" : "") + "</div>" +
      (ART[id] ? '<img class="pb-art" src="' + src + '" width="' + wh[0] + '" height="' + wh[1] + '" alt="" decoding="async">' : "") + "</div>";
  }
  // A missing or broken picture leaves a clean text-only banner ("error" does not bubble, so listen while capturing).
  doc.addEventListener("error", function (e) {
    var i = e.target; if (!i || !i.classList || !i.classList.contains("pb-art")) return;
    var b = i.parentNode; if (b) { b.classList.remove("has-art"); b.removeChild(i); }
  }, true);
  root.SLBanner = { html: html, text: text };
})(window);
