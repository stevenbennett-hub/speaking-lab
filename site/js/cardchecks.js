/* Card checks (Dec 13, 2026; Mr. Bennett, relayed by Scout): a true/false or multiple-choice check for understanding on each
   teaching card. Module 1 only. First-try accuracy and answer speed are REVIEW CUES for the teacher, not evidence that a
   student guessed: a fast or wrong first answer has many possible reasons. Decisions (Dec 13): checks on teaching cards (concept, vocabulary,
   example); a share code the student pastes into Canvas; two flags: low first-try accuracy and answers given faster than
   the card could be read.

   What is kept, in this browser only (speakup-cardchecks-v1): per check, whether the FIRST try was right and whether it was
   answered very fast. Never the choice, never a time, never a name. Nothing is sent anywhere: the student copies the code.
   Dec 13 (approved): wording, limits and gating. Students paste each code into a copy of a Google assignment that they
   turn in on Canvas when it is complete.
   A walkthrough activity that already has one right answer (js/learn.js, LW/DAY1W "choice" with best) is scored as it is;
   data/learn/card-checks/u<N>.json adds a true/false or multiple-choice check to the other teaching cards (draft wording).
   Teacher view never records. */
(function (root) {
  "use strict";
  var KEY = "speakup-cardchecks-v1", D = {}, READY = {}, STR = {
    eyebrow: ["Quick check", "Comprobación rápida"], tf: ["True", "Verdadero"], ff: ["False", "Falso"], check: ["Check", "Comprobar"],
    chooseFirst: ["Choose an answer first.", "Elige una respuesta primero."], right: ["That's right.", "Así es."], notQuite: ["Not quite.", "No exactamente."],
    firstTry: ["Your first answer is the one that counts.", "Cuenta tu primera respuesta."],
    endH: ["Your quick-check score", "Tu resultado de comprobación rápida"],
    endScore: ["{r} of {n} right on the first try", "{r} de {n} correctas al primer intento"],
    endFast: ["{f} answered very quickly", "{f} respondidas muy rápido"],
    endPart: ["{a} of {n} checks answered", "{a} de {n} comprobaciones respondidas"],
    endNudge: ["Next time, read each card all the way through before you answer.", "La próxima vez, lee cada tarjeta completa antes de responder."],
    endCode: ["Your quick-check code", "Tu código de comprobación"], endHow: ["Copy this code and paste it into the Google assignment your teacher provided. When it is complete, turn it in on Canvas.", "Copia este código y pégalo en la tarea de Google que te dio tu docente. Cuando termines, entrégala en Canvas."],   // approved by Mr. Bennett, Dec 13 (16:26)
    copy: ["Copy code", "Copiar código"], copied: ["Copied.", "Copiado."], copyFail: ["Select the code and copy it.", "Selecciona el código y cópialo."],
    priv: ["The code shows only your score. It is saved on this device; nothing is sent.", "El código solo muestra tu resultado. Se guarda en este dispositivo; no se envía nada."],
    // Dec 14 (next preview; draft wording, fluent review pending): how the score works, and the codes on the class wrap-up
    howH: ["How Quick Checks count", "Cómo cuentan las comprobaciones rápidas"],
    how1: ["Your first answer to each Quick Check is the one that is recorded, on this device only.", "Tu primera respuesta a cada comprobación rápida es la que se registra, solo en este dispositivo."],
    how2: ["You can answer again to practice. Retries never change your recorded first try.", "Puedes volver a responder para practicar. Los nuevos intentos nunca cambian tu primer intento registrado."],
    how3: ["Other activities, like Check the Goal, flip cards and partner talk, are practice and are never scored.", "Las demás actividades, como Revisa la meta, las tarjetas para voltear y la conversación con un compañero, son práctica y nunca se califican."],
    wrapH: ["Your Quick Check codes", "Tus códigos de comprobación rápida"],
    wrapNone: ["No Quick Check codes yet. Each lesson gives its code on its last screen, after its cards.", "Todavía no tienes códigos. Cada lección da su código en su última pantalla, después de sus tarjetas."],
    wrapRow: ["{t}: {r} of {n} right on the first try", "{t}: {r} de {n} correctas al primer intento"]
  };
  function s(k, lang) { return STR[k][lang === "es" ? 1 : 0]; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function modOf(id) { var m = /^u(\d)-/.exec(id || ""); return m ? Number(m[1]) : null; }
  function load(n) {
    if (READY[n] || !root.fetch) return READY[n];
    READY[n] = root.fetch("data/learn/card-checks/u" + n + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (d) { D[n] = d && d.schema === 1 && d.lessons ? d : null; if (D[n] && root.SLLearn && root.SLLearn.redraw) root.SLLearn.redraw(); return D[n]; });
    return READY[n];
  }
  load(1);   // Module 1 pilot
  function lessonCfg(id) { var n = modOf(id), d = n && D[n]; return d ? d.lessons[id] || null : null; }
  function rules(id) { var n = modOf(id), d = n && D[n]; return (d && d.rules) || { fastWordsPerSecond: 6, fastMinSeconds: 4, fastMaxSeconds: 20, lowAccuracy: 0.6, minChecksForAccuracy: 3, fastFlag: 2 }; }
  /** The authored check for a card (null: none). */
  function of(lid, cid) { var L = lessonCfg(lid); return L && L.cards[cid] || null; }

  /* ---------- storage: first try only ---------- */
  function read() { try { var v = JSON.parse(root.localStorage.getItem(KEY) || "null"); return v && v.v === 1 && v.l ? v : { v: 1, l: {} }; } catch (e) { return { v: 1, l: {} }; } }
  function rec(lid, cid) { var l = read().l[lid]; return l && l[cid] || null; }
  /** Record the first try (later tries never change it). right, fast: booleans. */
  function record(lid, cid, right, fast) {
    var S = read(); S.l[lid] = S.l[lid] || {}; if (S.l[lid][cid]) return false;
    S.l[lid][cid] = [right ? 1 : 0, fast ? 1 : 0];
    try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    return true;
  }
  /** "Very fast": answered sooner than the visible card text could be read (words ÷ words-per-second, clamped). */
  function fastLimit(lid, words) { var R = rules(lid); return Math.max(R.fastMinSeconds, Math.min(R.fastMaxSeconds, words / R.fastWordsPerSecond)) * 1000; }
  function wordsIn(el) { var t = el ? (el.innerText || el.textContent || "") : ""; var m = t.match(/[\p{L}\p{N}’']+/gu); return m ? m.length : 0; }

  /* ---------- render ---------- */
  function opts(k) { return k.kind === "tf" ? [["t", STR.tf[0], STR.tf[1]], ["f", STR.ff[0], STR.ff[1]]] : k.options; }
  function verdict(k, sel, lang) {
    var ok = sel === k.best;
    return '<div class="lr-fbbox ' + (ok ? "is-ok" : "is-no") + '"><p class="lr-verdict"><b>' + esc(s(ok ? "right" : "notQuite", lang)) + "</b></p><p>" + esc(k.feedback[lang === "es" ? 1 : 0]) + "</p></div>";
  }
  /** The check under a card. hidden: while the card's own activity is still to do (js/learn.js reveals it). sel: page memory. */
  function html(lid, cid, lang, hidden, sel) {
    var k = of(lid, cid); if (!k) return "";
    var es = lang === "es", q = k.prompt[es ? 1 : 0];
    return '<section class="cc-box" data-cc-wrap="' + esc(cid) + '"' + (hidden ? " hidden" : "") + ' aria-labelledby="cc-h-' + esc(cid) + '"><p class="cc-eyebrow" id="cc-h-' + esc(cid) + '">' + esc(s("eyebrow", lang)) + "</p>" +
      '<fieldset class="lr-check cc-check" data-cc="' + esc(cid) + '"><legend class="cc-q">' + esc(q) + '</legend><ul class="lr-choices' + (k.kind === "tf" ? " cc-tf" : "") + '">' + opts(k).map(function (x, i) {
        return '<li><label class="lr-choice"><input type="radio" name="cc-' + esc(cid) + '" value="' + esc(x[0]) + '"' + (sel === x[0] ? " checked" : "") + ">" + (k.kind === "tf" ? "" : ' <span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + "</span>") + " <span>" + esc(x[es ? 2 : 1]) + "</span></label></li>"; }).join("") +
      '</ul><p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-cc-check="' + esc(cid) + '">' + esc(s("check", lang)) + '</button> <span class="lr-small cc-note">' + esc(s("firstTry", lang)) + "</span></p>" +
      '<div class="lr-fb" role="status" aria-live="polite" id="cc-fb-' + esc(cid) + '">' + (sel ? verdict(k, sel, lang) : "") + "</div></fieldset></section>";
  }

  /* ---------- the lesson's score and the Canvas code ---------- */
  /** ids: the scored check ids on this student's path (authored checks and scored walkthrough choices). */
  function summary(lid, ids) {
    var l = read().l[lid] || {}, a = 0, r = 0, f = 0;
    ids.forEach(function (id) { var x = l[id]; if (x) { a++; r += x[0]; f += x[1]; } });
    var R = rules(lid), low = a >= R.minChecksForAccuracy && r / a < R.lowAccuracy, fast = f >= R.fastFlag;
    return { n: ids.length, answered: a, right: r, fast: f, flag: low || fast, low: low, quick: fast };
  }
  /* A light check code so a hand-edited score is easy to spot. It is not security: anyone can read this script. */
  function sum4(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } var A = "ABCDEFGHJKMNPQRSTVWXYZ23456789", o = ""; for (var j = 0; j < 4; j++) { o += A[h % A.length]; h = Math.floor(h / A.length); } return o; }
  function code(lid, S) {
    var L = lessonCfg(lid), base = (L && L.code || lid) + " " + S.right + "/" + S.answered + (S.answered < S.n ? " of " + S.n : "") + " F" + S.fast + " " + (S.flag ? "CHECK" : "OK");
    return base + " #" + sum4("sl-cc|" + base);
  }
  function verify(c) { var m = /^(.*) #([A-Z0-9]{4})$/.exec(String(c || "").trim()); return !!m && sum4("sl-cc|" + m[1]) === m[2]; }
  function endHtml(lid, ids, lang) {
    if (!ids.length) return "";
    var S = summary(lid, ids); if (!S.answered) return "";
    var c = code(lid, S), es = lang === "es";
    return '<section class="cc-end" aria-labelledby="cc-end-h"><h3 class="lr-h4" id="cc-end-h">' + esc(s("endH", lang)) + '</h3><p class="cc-score"><b>' + esc(s("endScore", lang).replace("{r}", S.right).replace("{n}", S.answered)) + "</b>" +
      (S.fast ? " · " + esc(s("endFast", lang).replace("{f}", S.fast)) : "") + (S.answered < S.n ? " · " + esc(s("endPart", lang).replace("{a}", S.answered).replace("{n}", S.n)) : "") + "</p>" +
      (S.flag ? '<p class="cc-nudge" role="note">' + esc(s("endNudge", lang)) + "</p>" : "") +
      '<div data-cc-codebox><p class="cc-codeh">' + esc(s("endCode", lang)) + '</p><p class="cc-coderow"><code class="cc-code" id="cc-code" data-cc-code lang="en">' + esc(c) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></p><p class="sr" role="status" aria-live="polite" id="cc-copied" data-cc-live></p></div><p class="lr-small">' + esc(s("endHow", lang)) + '</p>' + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
  }
  function howHtml(lang) { return '<details class="cc-how"><summary>' + esc(s("howH", lang)) + "</summary><ul><li>" + esc(s("how1", lang)) + "</li><li>" + esc(s("how2", lang)) + "</li><li>" + esc(s("how3", lang)) + "</li></ul></details>"; }
  /** Dec 14: the class wrap-up lists today's lessons with their codes (items: [{ lid, ids, title }]). */
  function wrapHtml(items, lang) {
    var rows = items.map(function (it) { var S = summary(it.lid, it.ids); if (!S.answered) return ""; var c = code(it.lid, S);
      return '<li class="cc-wraprow" data-cc-codebox data-cc-lesson="' + esc(it.lid) + '"><span>' + esc(s("wrapRow", lang).replace("{t}", it.title).replace("{r}", S.right).replace("{n}", S.answered)) + (S.fast ? " · " + esc(s("endFast", lang).replace("{f}", S.fast)) : "") + '</span><span class="cc-coderow"><code class="cc-code" data-cc-code lang="en">' + esc(c) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></span><span class="sr" role="status" aria-live="polite" data-cc-live></span></li>'; }).join("");
    return '<section class="cc-end cc-wrap" aria-labelledby="cc-wrap-h"><h3 class="lr-h4" id="cc-wrap-h">' + esc(s("wrapH", lang)) + "</h3>" +
      (rows ? '<ul class="cc-wraplist">' + rows + '</ul><p class="lr-small">' + esc(s("endHow", lang)) + "</p>" : '<p class="lr-small">' + esc(s("wrapNone", lang)) + "</p>") + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
  }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-cc-copy]") : null; if (!t) return;
    var box = t.closest("[data-cc-codebox]"), el = (box && box.querySelector("[data-cc-code]")) || root.document.getElementById("cc-code"), lv = (box && box.querySelector("[data-cc-live]")) || root.document.getElementById("cc-copied"), lang = (root.document.documentElement.getAttribute("lang") || "").indexOf("es") === 0 ? "es" : "en";
    var done = function (ok) { if (lv) lv.textContent = s(ok ? "copied" : "copyFail", lang); t.textContent = s(ok ? "copied" : "copy", lang); if (!ok && el && root.getSelection) { var r = root.document.createRange(); r.selectNodeContents(el); var g = root.getSelection(); g.removeAllRanges(); g.addRange(r); } };
    try { if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(el.textContent).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (x) { done(false); }
  });

  root.SLCardChecks = { of: of, html: html, verdict: verdict, record: record, rec: rec, fastLimit: fastLimit, wordsIn: wordsIn, summary: summary, code: code, verify: verify, endHtml: endHtml, wrapHtml: wrapHtml, ready: function (id) { var n = modOf(id); return n ? load(n) : null; }, KEY: KEY };
})(window);
