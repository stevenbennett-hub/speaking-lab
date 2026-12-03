/* Speak Up | The Speaking Lab — Speaking Lab Word Coach (TA1-16, Mr. Bennett, Nov 30, 2026). Prototype.
   Pronunciation support inside the existing vocabulary cards (no separate page for students): the written word, a
   student-friendly definition, English and Spanish, part of speech, learner respelling, optional IPA, syllables with the
   stressed syllable marked (bold, underline and words, never color alone), normal and slow listening, an example sentence,
   cognate information and the connection to the lesson.

   Audio: only the existing approved pronunciation recordings (pron:<lesson>:<vocab>, Adam / Marto) through js/narration.js;
   "slowly" plays the same recording at 0.6× with pitch preserved (no separate recording). On a preview or local copy, a
   word without a recording may offer the device's own built-in voice (local voices only, never a network voice) as a
   labelled prototype. Nothing autoplays, nothing is recorded (no microphone), nothing is scored or stored, nothing locks.
   Shown on the development preview, a local copy or in teacher view until data/prototypes/word-coach.json is approved (the
   production filter removes the file). Review gallery for Mr. Bennett: #/word-coach (preview/teacher only). */
(function (root) {
  "use strict";
  var D = null, doc = root.document, BY = {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var UI = {
    coach: ["Word Coach", "Word Coach (pronunciación)"], say: ["Say it like this", "Se pronuncia así"], syl: ["Syllables", "Sílabas"], stress: ["stressed", "sílaba tónica"],
    ipa: ["IPA (phonetic alphabet)", "AFI (alfabeto fonético)"], pos: ["Part of speech", "Categoría"], es: ["In Spanish", "En inglés"], ex: ["Example", "Ejemplo"],
    lesson: ["In this lesson", "En esta lección"], cog: ["Cognate", "Cognado"], tip: ["Listen, repeat it out loud, then use it in a sentence of your own. Accents differ, and that's fine.", "Escucha, repítela en voz alta y luego úsala en una oración propia. Los acentos varían, y está bien."],
    slow: ["slowly", "despacio"], device: ["Device voice (prototype)", "Voz del dispositivo (prototipo)"], deviceSlow: ["Device voice, slowly", "Voz del dispositivo, despacio"],
    deviceNote: ["Uses this computer's built-in voice, not a reviewed recording.", "Usa la voz integrada de esta computadora, no una grabación revisada."],
    kinds: { "true": ["True cognate: similar spelling and meaning.", "Cognado verdadero: forma y significado parecidos."], partial: ["Partial cognate: similar, but the meaning or use differs.", "Cognado parcial: parecido, pero el significado o el uso cambia."], translation: ["Not a cognate: learn the translation.", "No es cognado: aprende la traducción."] }
  };
  var ui = function (k, lang) { return UI[k][lang === "es" ? 1 : 0]; };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function index() { BY = {}; (D && D.words || []).forEach(function (w) { (w.links || []).forEach(function (l) { BY[l.lesson + ":" + l.vocab] = w; }); }); }
  /** Syllables with the stressed one marked: bold + underline + a hidden word (never color alone). Pure; tested. */
  function syllables(list, stress, lang) {
    return (list || []).map(function (s, i) { return i === stress ? '<b class="wc-stress">' + esc(s.toUpperCase()) + '</b><span class="sr"> (' + ui("stress", lang) + ")</span>" : "<span>" + esc(s) + "</span>"; }).join('<span class="wc-dot" aria-hidden="true">·</span>');
  }
  function panel(w, lang, opts) {
    opts = opts || {}; var other = lang === "es" ? "en" : "es", t = function (v) { return v ? v[lang] || v.en : ""; };
    // The English word is what is being coached; in Spanish mode the explanation is in Spanish and the Spanish word is the equivalent.
    var audio = opts.audio || "", dev = !audio && opts.device ? deviceHtml(w, lang) : "";
    return '<div class="wc-panel" data-wc="' + esc(w.id) + '" lang="' + lang + '">' +
      '<p class="wc-word"><span lang="en">' + esc(w.word.en) + "</span> <span class=\"wc-pos\">" + esc(t(w.pos)) + "</span></p>" +
      '<p class="wc-say"><span class="wc-k">' + ui("say", lang) + '</span> <span lang="en">' + esc(w.say.en) + "</span></p>" +
      '<p class="wc-syl" aria-label="' + esc(ui("syl", lang) + ": " + w.syllables.en.join(" ")) + '"><span class="wc-k">' + ui("syl", lang) + '</span> <span lang="en">' + syllables(w.syllables.en, w.stress.en, lang) + "</span></p>" +
      (audio || dev ? '<div class="wc-audio">' + audio + dev + "</div>" : "") +
      '<details class="wc-ipa"><summary>' + ui("ipa", lang) + '</summary><p><span lang="en">/' + esc(w.ipa.en) + '/</span> · <span lang="es">[' + esc(w.ipa.es) + "]</span></p></details>" +
      '<p class="wc-def">' + esc(t(w.def)) + "</p>" +
      '<p class="wc-other"><span class="wc-k">' + (lang === "es" ? "En español" : "In Spanish") + '</span> <span lang="es">' + esc(w.word.es) + '</span> <span class="wc-small" lang="es">(' + syllables(w.syllables.es, w.stress.es, lang) + ")</span>" +
        (w.cognate && UI.kinds[w.cognate] ? ' <span class="wc-cog">' + UI.kinds[w.cognate][lang === "es" ? 1 : 0] + "</span>" : "") + "</p>" +
      (w.note ? '<p class="wc-note">' + esc(t(w.note)) + "</p>" : "") +
      '<p class="wc-ex"><span class="wc-k">' + ui("ex", lang) + "</span> " + esc(t(w.example)) + "</p>" +
      '<p class="wc-lesson"><span class="wc-k">' + ui("lesson", lang) + "</span> " + esc(t(w.connection)) + "</p>" +
      '<p class="wc-tip">' + ui("tip", lang) + "</p></div>";
  }
  function deviceHtml(w, lang) {
    return '<span class="wc-device"><button type="button" class="btn sm" data-wc-speak="' + esc(w.id) + '" data-wc-rate="1">🔈 ' + ui("device", lang) + '</button> <button type="button" class="btn sm" data-wc-speak="' + esc(w.id) + '" data-wc-rate="0.6">' + ui("deviceSlow", lang) + '</button> <span class="wc-small">' + ui("deviceNote", lang) + "</span></span>";
  }
  /** On a vocabulary card: a folded Word Coach under the term (open for the Guided support preference). narr(id, extra)
      is learn.js's narration hook (the only player). */
  function forTerm(lessonId, vocabId, o, narr) {
    var w = on() && BY[lessonId + ":" + vocabId]; if (!w) return "";
    var lang = o && o.lang === "es" ? "es" : "en", id = "pron:" + lessonId + ":" + vocabId;
    var said = vocabId.replace(/-/g, " ");   // the recording says the vocabulary term (e.g. "physiological noise")
    var audio = typeof narr === "function" ? (narr(id, "mini", { verb: "say", subject: said }) || "") + (narr(id, "mini", { verb: "say", subject: said + ", " + ui("slow", lang), rate: 0.6 }) || "") : "";
    return '<details class="wc"' + (o && o.support === "guided" ? " open" : "") + '><summary><span aria-hidden="true">🗣️</span> ' + ui("coach", lang) + '<span class="sr"> · ' + esc(w.word.en) + "</span></summary>" + panel(w, lang, { audio: audio, device: false }) + "</details>";
  }
  /** Review gallery for Mr. Bennett (#/word-coach): all ten pilot words, including the three not yet in the vocabulary. */
  function view() {
    var lang = /^es/.test((doc && doc.documentElement.lang) || "") ? "es" : "en";
    if (!on() || !staff()) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">Word Coach</h1><p>' + (lang === "es" ? "Próximamente." : "Coming soon.") + "</p></div>";
    return '<div class="wrap sl2 app-view wc-gallery" id="sl2-main" data-notr><p class="app-eyebrow">' + (lang === "es" ? "Prototipo para revisión · piloto de diez palabras" : "Prototype for review · ten-word pilot") + "</p>" +
      '<h1 class="sl2-h1" tabindex="-1">Speaking Lab Word Coach</h1><p>' + (lang === "es" ? "Los estudiantes lo ven dentro de las tarjetas de vocabulario. Las grabaciones existentes se escuchan allí; esta galería muestra todas las palabras del piloto, incluidas las que aún no son vocabulario del Módulo 1." : "Students see this inside vocabulary cards, where the existing recordings play. This gallery shows every pilot word, including the ones not yet in the Module 1 vocabulary.") + "</p>" +
      '<ol class="wc-list">' + D.words.map(function (w) { return '<li class="wc-item"><p class="wc-reg">' + esc(w.registry) + "</p>" + panel(w, lang, { device: true }) + "</li>"; }).join("") + "</ol></div>";
  }
  /* Device voice (prototype): local voices only, coordinated with narration (it stops narration; narration stops it). */
  function speak(w, rate) {
    var S = root.speechSynthesis; if (!S || !root.SpeechSynthesisUtterance) return false;
    var vs = (S.getVoices() || []).filter(function (v) { return v.localService && /^en(-|_|$)/i.test(v.lang); }); if (!vs.length) return false;
    try { if (root.SLNarration && root.SLNarration.stop) root.SLNarration.stop(); } catch (e) {}
    S.cancel(); var u = new root.SpeechSynthesisUtterance(w.word.en); u.voice = vs[0]; u.lang = vs[0].lang; u.rate = rate === 0.6 ? 0.6 : 1; S.speak(u); return true;
  }
  if (doc) doc.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-wc-speak]") : null; if (!b || !D) return;
    var w = D.words.find(function (x) { return x.id === b.getAttribute("data-wc-speak"); }); if (!w) return;
    if (!speak(w, Number(b.getAttribute("data-wc-rate")))) { b.disabled = true; b.title = "No built-in voice on this device"; }
  });
  function register() { var X = root.SL2; if (X && X.addRoute) X.addRoute("word-coach", { view: view, after: function () {} }); }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("word-coach.json") : root.fetch("data/prototypes/word-coach.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.words) ? d : null; index(); var g = doc && doc.querySelector(".wc-gallery"); if (g && D) g.outerHTML = view(); });
  register(); if (doc) doc.addEventListener("speakup:ready", register);
  root.SLWordCoach = { forTerm: forTerm, view: view, core: { syllables: syllables, panel: panel }, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
