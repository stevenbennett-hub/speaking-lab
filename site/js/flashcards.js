/* Speak Up | The Speaking Lab — reusable review flashcards (TA1-27, Mr. Bennett, Nov 30, 2026). Prototype.
   One component for any deck: SLFlash.html(key, deck, lang, resolve) draws a flashcard practice session; the Module Review
   (js/unitreview.js) is the first user, with "Read & Review" (the existing explanatory view) and "Flashcard Practice".
   - Front: concept title, a recall question, an icon, "Show the answer". Back: the APPROVED lesson explanation (resolved
     from the lesson's vocabulary or takeaway points by the caller), an example or application, a common misconception,
     the paraphrase comparison where present, and links to the lesson card and the Theory Library.
   - Self-assessment ("I remember this" / "Practice again") and the "practice again" session live in page memory only:
     never SkillScore, a grade, proficiency or a lock. Students never have to flip every card (Next works on the front).
   - Keyboard: real buttons; the hidden face is inert. Screen readers: both faces are real text; the revealed face is
     announced. Reduced motion: the flip becomes an instant swap.
   Shown while data/prototypes/review-flashcards.json is on (approved, or staff: preview, teacher view, local copy). */
(function (root) {
  "use strict";
  var D = null, doc = root.document, ST = {}, DRAW = {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var t = function (v, l) { return v ? (l === "es" ? v.es || v.en : v.en) : ""; };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function deck(id) { return on() && D.decks && Array.isArray(D.decks[id]) ? D.decks[id] : null; }
  var UI = {
    flip: ["Show the answer", "Mostrar la respuesta"], front: ["Show the question", "Mostrar la pregunta"], ok: ["I remember this", "Lo recuerdo"], again: ["Practice again", "Practicar otra vez"],
    prev: ["Previous", "Anterior"], next: ["Next card", "Siguiente tarjeta"], of: ["Card {i} of {n}", "Tarjeta {i} de {n}"], remembered: ["{a} remembered · {b} to practice again", "{a} recordadas · {b} para practicar otra vez"],
    session: ["Practice again session ({n})", "Sesión para practicar otra vez ({n})"], all: ["All cards", "Todas las tarjetas"], none: ["No cards marked “Practice again” yet.", "Todavía no hay tarjetas marcadas «Practicar otra vez»."],
    example: ["Example", "Ejemplo"], myth: ["Watch out", "Cuidado"], words: ["From the lesson", "De la lección"], theory: ["Explore the theory", "Explora la teoría"], open: ["Open this lesson card", "Abrir esta tarjeta de la lección"],
    para: ["Compare the paraphrases", "Compara las paráfrasis"], note: ["Your choices stay on this page only. They are never a score or a grade, and you don't have to flip every card.", "Tus elecciones se quedan solo en esta página. Nunca son una puntuación ni una calificación, y no tienes que voltear todas las tarjetas."],
    done: ["You've been through this set. Start again, or practice the cards you marked.", "Terminaste este conjunto. Empieza otra vez o practica las tarjetas que marcaste."]
  };
  var u = function (k, l) { return UI[k][l === "es" ? 1 : 0]; };
  /** resolve(card, lang) → { explain: [text], href, theory: [{href, title}] } (the caller knows the lessons). */
  function html(key, cards, lang, resolve) {
    if (!cards || !cards.length) return "";
    var l = lang === "es" ? "es" : "en", s = ST[key] || (ST[key] = { i: 0, flipped: false, marks: {}, session: "all" });
    var list = s.session === "again" ? cards.filter(function (c) { return s.marks[c.id] === "again"; }) : cards;
    var a = cards.filter(function (c) { return s.marks[c.id] === "ok"; }).length, b = cards.filter(function (c) { return s.marks[c.id] === "again"; }).length;
    var bar = '<div class="fc-top"><p class="fc-count" role="status">' + esc(u("remembered", l).replace("{a}", a).replace("{b}", b)) + '</p><div class="fc-sess" role="group" aria-label="' + (l === "es" ? "Conjunto" : "Set") + '">' +
      '<button type="button" class="btn sm" data-fc="all" aria-pressed="' + (s.session === "all") + '">' + u("all", l) + " (" + cards.length + ')</button> <button type="button" class="btn sm" data-fc="again" aria-pressed="' + (s.session === "again") + '"' + (b ? "" : " disabled") + ">" + esc(u("session", l).replace("{n}", b)) + "</button></div></div>" +
      '<div class="fc-prog" aria-hidden="true">' + cards.map(function (c) { return '<span class="fc-dot' + (s.marks[c.id] ? " is-" + s.marks[c.id] : "") + (list[s.i] && list[s.i].id === c.id ? " is-now" : "") + '"></span>'; }).join("") + "</div>";
    if (!list.length) return '<div class="fc" data-fc-key="' + esc(key) + '" data-fc-lang="' + l + '">' + bar + '<p class="fc-empty">' + u("none", l) + "</p></div>";
    if (s.i >= list.length) s.i = list.length - 1;
    var c = list[s.i], r = resolve(c, l) || {}, fid = "fc-" + esc(key) + "-" + esc(c.id);
    var P = c.paraphrase ? '<div class="fc-para"><p class="fc-k">' + u("para", l) + '</p><p class="fc-src">' + esc(t(c.paraphrase.source, l)) + '</p><p class="fc-weak"><span aria-hidden="true">✗ </span>' + esc(t(c.paraphrase.weak, l)) + '</p><p class="fc-strong"><span aria-hidden="true">✓ </span>' + esc(t(c.paraphrase.strong, l)) + "</p></div>" : "";
    var back = '<div class="fc-face fc-back" id="' + fid + '-b"' + (s.flipped ? "" : ' aria-hidden="true" inert') + '><p class="fc-k">' + esc(t(c.title, l)) + "</p>" +
      '<ul class="fc-explain">' + (r.explain || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" + P +
      (c.example ? '<p><b>' + u("example", l) + ":</b> " + esc(t(c.example, l)) + "</p>" : "") +
      (c.myth ? '<p class="fc-myth"><b>' + u("myth", l) + ":</b> " + esc(t(c.myth, l)) + "</p>" : "") +
      '<p class="fc-links">' + (r.href ? '<a href="' + esc(r.href) + '">' + u("open", l) + "</a>" : "") + (r.theory || []).map(function (x) { return ' · <a href="' + esc(x.href) + '">' + u("theory", l) + ": " + esc(x.title) + "</a>"; }).join("") + "</p>" +
      '<p class="fc-self" role="group" aria-label="' + (l === "es" ? "¿Cómo te fue?" : "How did it go?") + '"><button type="button" class="btn fc-ok" data-fc="ok" aria-pressed="' + (s.marks[c.id] === "ok") + '">✓ ' + u("ok", l) + '</button> <button type="button" class="btn fc-again" data-fc="again-mark" aria-pressed="' + (s.marks[c.id] === "again") + '">↻ ' + u("again", l) + "</button></p></div>";
    var front = '<div class="fc-face fc-front" id="' + fid + '-f"' + (s.flipped ? ' aria-hidden="true" inert' : "") + '><span class="fc-icon" aria-hidden="true">' + esc(c.icon || "★") + '</span><p class="fc-title">' + esc(t(c.title, l)) + '</p><p class="fc-q">' + esc(t(c.q, l)) + "</p></div>";
    return '<div class="fc" data-fc-key="' + esc(key) + '" data-fc-lang="' + l + '" data-fc-cur="' + esc(c.id) + '">' + bar +
      '<div class="fc-card' + (s.flipped ? " is-flipped" : "") + '" aria-roledescription="' + (l === "es" ? "tarjeta de repaso" : "flashcard") + '"><div class="fc-inner">' + front + back + "</div></div>" +
      '<p class="fc-turn"><button type="button" class="btn primary" data-fc="flip" aria-expanded="' + s.flipped + '" aria-controls="' + fid + '-b">' + (s.flipped ? u("front", l) : u("flip", l)) + "</button></p>" +
      '<p class="fc-nav"><button type="button" class="btn" data-fc="prev"' + (s.i === 0 ? " disabled" : "") + ">← " + u("prev", l) + '</button> <span class="fc-pos">' + esc(u("of", l).replace("{i}", s.i + 1).replace("{n}", list.length)) + '</span> <button type="button" class="btn" data-fc="next"' + (s.i >= list.length - 1 ? " disabled" : "") + ">" + u("next", l) + " →</button></p>" +
      (s.i >= list.length - 1 && s.flipped ? '<p class="sl2-small">' + u("done", l) + "</p>" : "") + '<p class="sl2-small fc-note">' + u("note", l) + '</p><p class="sr" aria-live="polite" id="fc-live-' + esc(key) + '">' + (s.flipped ? esc(t(c.title, l)) + ". " + esc((r.explain || []).join(" ")) : "") + "</p></div>";
  }
  /** Register how to redraw a key (the caller re-renders its own view). */
  function bind(key, redraw) { DRAW[key] = redraw; }
  if (doc) doc.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("[data-fc]") : null; if (!btn) return;
    var box = btn.closest("[data-fc-key]"); if (!box) return; var key = box.getAttribute("data-fc-key"), s = ST[key]; if (!s) return;
    var a = btn.getAttribute("data-fc"), focus = '[data-fc="' + a + '"]';
    if (a === "flip") s.flipped = !s.flipped;
    else if (a === "next") { s.i++; s.flipped = false; }
    else if (a === "prev") { s.i = Math.max(0, s.i - 1); s.flipped = false; }
    else if (a === "all" || a === "again") { s.session = a; s.i = 0; s.flipped = false; }
    else if (a === "ok" || a === "again-mark") { var id = box.getAttribute("data-fc-cur"); if (id) s.marks[id] = a === "ok" ? "ok" : "again"; }
    if (DRAW[key]) DRAW[key](focus);
  });
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("review-flashcards.json") : root.fetch("data/prototypes/review-flashcards.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && d.decks ? d : null; });
  root.SLFlash = { on: on, deck: deck, html: html, bind: bind, state: function (k) { return ST[k]; }, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
