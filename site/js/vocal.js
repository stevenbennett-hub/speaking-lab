/* Speak Up | The Speaking Lab — vocal delivery interactions (TA1-19 and TA1-20, Mr. Bennett, Nov 30, 2026). Prototype.
   Vocal and Nonverbal Delivery:
     c03 "Use your voice intentionally": the five vocal tools in the illustration as accessible text buttons (Volume, Pace,
         Pauses, Emphasis, Speaking notes), each revealing Mr. Bennett's explanation and where it is in the picture; an
         inclusive-delivery note; connections; a PROPOSED audio comparison (transcripts only until recordings are approved).
     c05 "Make the key idea audible": the original examples stay; two formative application questions follow (feedback for
         every choice, unlimited retries, nothing stored or scored, no lock), a PROPOSED listening comparison with
         transcripts, and a say-it-aloud practice (no microphone).
   Shown on the development preview, a local copy or in teacher view until data/prototypes/vocal-delivery.json is approved
   (the production filter removes it). Audio would play only through js/narration.js once recorded and approved. */
(function (root) {
  "use strict";
  var D = null, doc = root.document, OPEN = {}, ANS = {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function toolsHtml(k, X, es) {
    var t = function (v) { return v ? (es ? v.es || v.en : v.en) : ""; }, open = OPEN[k];
    return '<div class="vd-tools" data-vd="' + esc(k) + '"><p class="vd-k">' + (es ? "Las cinco herramientas de la imagen" : "The five tools in the picture") + "</p>" +
      '<div class="vd-btns" role="group" aria-label="' + (es ? "Herramientas de la voz" : "Vocal tools") + '">' + X.tools.map(function (x) {
        return '<button type="button" class="vd-btn' + (open === x.id ? " is-on" : "") + '" data-vd-tool="' + x.id + '" aria-expanded="' + (open === x.id) + '" aria-controls="vd-p-' + esc(k.replace(/[^a-z0-9]/gi, "-")) + '"><span aria-hidden="true">' + x.icon + "</span> " + esc(t(x.term)) + "</button>"; }).join("") + "</div>" +
      '<div class="vd-panel" id="vd-p-' + esc(k.replace(/[^a-z0-9]/gi, "-")) + '" role="region" aria-live="polite"' + (open ? "" : " hidden") + ">" + (function () {
        var x = X.tools.filter(function (y) { return y.id === open; })[0]; if (!x) return "";
        return '<p class="vd-term"><span aria-hidden="true">' + x.icon + "</span> " + esc(t(x.term)) + "</p><p>" + esc(t(x.text)) + '</p><p class="vd-where">' + (es ? "En la imagen: " : "In the picture: ") + esc(t(x.where)) + "</p>"; })() + "</div>" +
      '<p class="vd-incl" role="note">' + esc(t(X.inclusive)) + "</p>" +
      (X.demo ? demoHtml(X.demo, es, "pairs") : "") +
      '<p class="vd-links"><b>' + (es ? "Conexiones: " : "Connections: ") + "</b>" + X.links.map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(es ? l.es : l.en) + "</a>"; }).join(" · ") + "</p></div>";
  }
  function demoHtml(d, es, kind) {
    var t = function (v) { return v ? (es ? v.es || v.en : v.en) : ""; };
    var rows = kind === "pairs" ? d.pairs.map(function (p) { return "<li><b>" + esc(t(p.a)) + "</b> " + (es ? "frente a" : "vs.") + " <b>" + esc(t(p.b)) + "</b></li>"; }).join("")
      : d.versions.map(function (v, i) { return "<li><b>" + (i + 1) + ". " + esc(t(v.label)) + ':</b> <span class="vd-how">' + esc(t(v.how)) + "</span></li>"; }).join("");
    return '<details class="vd-demo"><summary>' + (es ? "Escucha y compara (audio en preparación)" : "Listen and compare (audio in preparation)") + "</summary>" +
      "<p>" + (es ? "La misma oración, dicha de distintas maneras: " : "The same sentence, delivered different ways: ") + "<q>" + esc(t(d.sentence)) + "</q></p><ul>" + rows + "</ul>" +
      (d.question ? "<p><b>" + esc(t(d.question)) + "</b></p>" : "") +
      '<p class="vd-small">' + (es ? "Las grabaciones se agregarán cuando el profesor las apruebe. Mientras tanto, lee las transcripciones o prueba cada versión en voz alta." : "Recordings will be added after your teacher approves them. Until then, read the transcripts or try each version aloud.") + "</p></details>";
  }
  function checkHtml(k, c, es) {
    var t = function (v) { return v ? (es ? v.es || v.en : v.en) : ""; }, id = k.replace(/[^a-z0-9]/gi, "-") + "-" + c.id, a = ANS[id] || {};
    var right = a.chosen && c.options.filter(function (o) { return o.id === a.chosen; })[0];
    return '<fieldset class="vd-q" data-vd-q="' + esc(k + "|" + c.id) + '"><legend class="vd-prompt">' + esc(t(c.prompt)) + "</legend>" +
      c.options.map(function (o) { return '<label class="vd-opt"><input type="radio" name="vd-' + id + '" value="' + o.id + '"' + (a.chosen === o.id ? " checked" : "") + "> " + esc(t(o.text)) + "</label>"; }).join("") +
      '<p><button type="button" class="btn sm" data-vd-check="' + esc(k + "|" + c.id) + '">' + (es ? "Comprobar" : "Check my answer") + "</button></p>" +
      '<p class="vd-fb' + (right ? (right.correct ? " ok" : " no") : "") + '" role="status" aria-live="polite">' + (right ? esc(t(right.fb)) + (right.correct ? "" : " " + (es ? "Inténtalo otra vez." : "Try again.")) : "") + "</p></fieldset>";
  }
  function c05Html(k, X, es) {
    var t = function (v) { return v ? (es ? v.es || v.en : v.en) : ""; };
    return '<div class="vd-c05"><p class="vd-k">' + (es ? "Comprueba tu comprensión (práctica, sin calificación)" : "Check your understanding (practice, not graded)") + "</p>" +
      X.checks.map(function (c) { return checkHtml(k, c, es); }).join("") + demoHtml(X.demo, es, "versions") +
      '<div class="vd-say"><p><b>' + esc(t(X.practice.lead)) + "</b></p><ol>" + (es ? X.practice.ways.map(function (w) { return w.es; }) : X.practice.ways.map(function (w) { return w.en; })).map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ol>" +
      '<p class="vd-small">' + esc(t(X.practice.note)) + ' <a href="#/speaking-way">' + (es ? "PVLEGS: V de voz y L de vida (Erik Palmer)" : "PVLEGS: V for Voice and L for Life (Erik Palmer)") + "</a></p></div></div>";
  }
  /** For learn.js: the extra content after a card's body and picture, or "". */
  function html(L, c, o) {
    if (!on() || !L || !c) return ""; var k = L.id + ":" + c.id, X = D.cards[k]; if (!X) return "";
    var es = o && o.lang === "es";
    return '<div class="vd" data-vd-card="' + esc(k) + '" data-vd-lang="' + (es ? "es" : "en") + '">' + (X.tools ? toolsHtml(k, X, es) : X.checks ? c05Html(k, X, es) : "") + "</div>";
  }
  function redraw(box, focusSel) {
    var k = box.getAttribute("data-vd-card"), es = box.getAttribute("data-vd-lang") === "es", L = { id: k.split(":")[0] }, c = { id: k.split(":")[1] };
    var nb = doc.createElement("div"); nb.innerHTML = html(L, c, { lang: es ? "es" : "en" }); box.replaceWith(nb.firstChild);
    if (focusSel) { var f = doc.querySelector('[data-vd-card="' + k + '"] ' + focusSel); if (f) f.focus(); }
  }
  if (doc) doc.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-vd-tool],[data-vd-check]") : null; if (!b) return;
    var box = b.closest("[data-vd-card]"); if (!box) return; var k = box.getAttribute("data-vd-card");
    if (b.hasAttribute("data-vd-tool")) { var id = b.getAttribute("data-vd-tool"); OPEN[k] = OPEN[k] === id ? null : id; redraw(box, '[data-vd-tool="' + id + '"]'); return; }
    var q = b.getAttribute("data-vd-check"), fs = b.closest("fieldset"), sel = fs.querySelector("input:checked");
    var key = k.replace(/[^a-z0-9]/gi, "-") + "-" + q.split("|")[1];
    if (!sel) { fs.querySelector(".vd-fb").textContent = box.getAttribute("data-vd-lang") === "es" ? "Elige una respuesta primero." : "Choose an answer first."; return; }
    ANS[key] = { chosen: sel.value }; redraw(box, '[data-vd-check="' + q + '"]');
  });
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("vocal-delivery.json") : root.fetch("data/prototypes/vocal-delivery.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && d.cards ? d : null; });
  root.SLVocal = { html: html, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
