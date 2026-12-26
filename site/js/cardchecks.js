/* Card checks (Dec 13, 2026; Mr. Bennett, relayed by Scout): a true/false or multiple-choice check for understanding on each
   teaching card. Module 1 only. First-try accuracy and answer speed are REVIEW CUES for the teacher, not evidence that a
   student guessed: a fast or wrong first answer has many possible reasons. Decisions (Dec 13): checks on teaching cards (concept, vocabulary,
   example); a share code the student pastes into Canvas; two flags: low first-try accuracy and answers given faster than
   the card could be read.

   What is kept, in this browser only (speakup-cardchecks-v1): per check, whether the FIRST try was right and whether it was
   answered very fast. Never the choice, never a time, never a name. Nothing is sent anywhere: the student copies the code.
   Dec 13 (approved): wording, limits and gating.
   Dec 16 (Steven Bennett, standing rule; supersedes every Google assignment direction): students copy the full code
   straight into Canvas → Modules → Speaking Lab → the matching numbered assignment for that lesson, paste it and submit.
   One assignment per lesson; no grouped checkpoint turn-in; no intermediate Google assignment. Speaking Lab never
   submits anything. Assignment names: only "1.8 PVLEGS" is confirmed (canvas.title in data/learn/card-checks/u1.json);
   every other lesson is directed by its number (1.N) until Mr. Bennett confirms its name.
   A walkthrough activity that already has one right answer (js/learn.js, LW/DAY1W "choice" with best) is scored as it is;
   data/learn/card-checks/u<N>.json adds a true/false or multiple-choice check to the other teaching cards (draft wording).
   Teacher view never records. */
(function (root) {
  "use strict";
  var KEY = "speakup-cardchecks-v1", D = {}, READY = {}, STR = {
    eyebrow: ["Quick check", "Comprobación rápida"], tf: ["True", "Verdadero"], ff: ["False", "Falso"], check: ["Check", "Comprobar"],
    chooseFirst: ["Choose an answer first.", "Elige una respuesta primero."], right: ["That's right.", "Así es."], notQuite: ["Not quite.", "No exactamente."],
    // Dec 16 grading policy (Steven Bennett): required Quick Checks are Practice, full credit for answering every question,
    // whatever the accuracy. First-try accuracy and fast answers are review cues for Mr. Bennett, never grade penalties.
    firstTry: ["Answer every question. Your first answer is kept for review.", "Responde todas las preguntas. Tu primera respuesta se guarda para revisión."],
    endH: ["First try · feedback only", "Primer intento · solo comentarios"],
    endScore: ["{r} of {n} right on the first try", "{r} de {n} correctas al primer intento"],
    endFast: ["{f} answered very quickly", "{f} respondidas muy rápido"],
    endPart: ["{a} of {n} checks answered", "{a} de {n} comprobaciones respondidas"],
    endNudge: ["Next time, read each card all the way through before you answer.", "La próxima vez, lee cada tarjeta completa antes de responder."],
    // Dec 16 (Steven Bennett): direct Canvas submission, V6 wording (draft Spanish, fluent review pending). {where} = the
    // assignment: its confirmed name (1.8 PVLEGS, the same in both languages) or, until a name is confirmed, its number.
    endCode: ["Submit your code in Canvas", "Entrega tu código en Canvas"],
    endHow: ["Copy the full code. In Canvas, open Modules → Speaking Lab → {where}. Paste your code into the assignment and select Submit Assignment.", "Copia el código completo. En Canvas, abre Módulos → Speaking Lab → {where}. Pega tu código en la tarea y selecciona Entregar tarea."],
    whereNum: ["the assignment numbered {n}", "la tarea con el número {n}"],
    manual: ["If Copy doesn't work, select the code and press Ctrl+C, or type it exactly as shown, including the part after #.", "Si Copiar no funciona, selecciona el código y presiona Ctrl+C, o escríbelo tal como aparece, incluida la parte después de #."],
    wrapHow: ["Each lesson has its own assignment. Copy each code and reflection from its lesson. In Canvas, open Modules → Speaking Lab, open the assignment shown for that lesson, paste both and select Submit Assignment.", "Cada lección tiene su propia tarea. Copia el código y la reflexión de cada lección. En Canvas, abre Módulos → Speaking Lab, abre la tarea indicada para esa lección, pega ambos y selecciona Entregar tarea."],
    wrapTo: ["Canvas: {where}", "Canvas: {where}"],
    copy: ["Copy code", "Copiar código"], copied: ["Copied.", "Copiado."], copyFail: ["Select the code and copy it.", "Selecciona el código y cópialo."],
    // Dec 16: V6 privacy wording, made exact: the code also carries the lesson number and a review cue (OK or CHECK).
    priv: ["Your results stay on this device until you share them. The code includes the lesson number, your score, a count of very fast responses and a review cue (OK or CHECK). It leaves out your name and answer choices. Speaking Lab sends nothing to Canvas automatically.", "Tus resultados se guardan en este dispositivo hasta que los compartas. El código incluye el número de la lección, tu puntuación, cuántas respuestas diste muy rápido y una señal de revisión (OK o CHECK). No incluye tu nombre ni las opciones que elegiste. Speaking Lab no envía nada a Canvas automáticamente."],
    // Dec 14 (next preview; draft wording, fluent review pending): how the score works, and the codes on the class wrap-up
    howH: ["How Quick Checks count", "Cómo cuentan las comprobaciones rápidas"],
    how1: ["Quick Checks are Practice. Answer every question and submit your full code: that earns full Practice credit, whatever your score.", "Las comprobaciones rápidas son Práctica. Responde todas las preguntas y entrega tu código completo: así obtienes el crédito completo de Práctica, sin importar tu resultado."],
    how2: ["Your first answers and how many came very fast are kept on this device for Mr. Bennett to review. They never lower your grade. You can answer again to practice; retries never change your first try.", "Tus primeras respuestas y cuántas diste muy rápido se guardan en este dispositivo para que el Sr. Bennett las revise. Nunca bajan tu calificación. Puedes volver a responder para practicar; los nuevos intentos nunca cambian tu primer intento."],
    how3: ["Optional activities, like flip cards, Studio practice questions and extra rehearsal, are not graded.", "Las actividades opcionales, como las tarjetas para voltear, las preguntas de práctica del taller y los ensayos adicionales, no se califican."],
    incH: ["Not complete yet", "Todavía no está completa"],
    incHow: ["Answer every Quick Check question in this lesson. Your code for Canvas appears here when all {n} are answered ({a} so far). Any score counts.", "Responde todas las preguntas de comprobación de esta lección. Tu código para Canvas aparece aquí cuando respondas las {n} ({a} hasta ahora). Cualquier resultado cuenta."],
    incLeft: ["Still to answer:", "Por responder:"],
    legacyH: ["Code from the earlier version of this lesson", "Código de la versión anterior de esta lección"],
    legacyHow: ["You finished this lesson before it was redesigned. This earlier code is kept and still verifies.", "Terminaste esta lección antes de su rediseño. Este código anterior se conserva y sigue siendo válido."],
    wrapInc: ["{t}: not complete yet ({a} of {n} answered)", "{t}: todavía no está completa ({a} de {n} respondidas)"],
    wrapH: ["Your Quick Check codes", "Tus códigos de comprobación rápida"],
    wrapNone: ["No Quick Check codes yet. Each lesson gives its code on its last screen, after its cards.", "Todavía no tienes códigos. Cada lección da su código en su última pantalla, después de sus tarjetas."],
    wrapRow: ["{t}: {r} of {n} right on the first try", "{t}: {r} de {n} correctas al primer intento"],
    // Dec 17 (Steven Bennett, approval 1 and 2): earlier completion and valid earlier codes are honored without a retake;
    // questions from before a redesign stay as optional practice that never blocks and is never scored. Draft Spanish.
    optEyebrow: ["Optional practice", "Práctica opcional"],
    optNote: ["Optional: this question is from the earlier version of the lesson. It is not scored and you can skip it.", "Opcional: esta pregunta es de la versión anterior de la lección. No se califica y puedes omitirla."],
    honEyebrow: ["Optional for you", "Opcional para ti"],
    honNote: ["You already completed this lesson. This newer question is optional practice for you; your earlier code still counts.", "Ya completaste esta lección. Esta pregunta nueva es práctica opcional para ti; tu código anterior sigue contando."],
    honH: ["Completed earlier: no retake needed", "Completada antes: no necesitas repetirla"],
    honHow: ["You finished this lesson before it was redesigned. Your earlier code still counts. If you haven't submitted it yet, submit it in Canvas.", "Terminaste esta lección antes de su rediseño. Tu código anterior sigue contando. Si todavía no lo entregaste, entrégalo en Canvas."],
    wrapHon: ["{t}: completed earlier (earlier code still counts)", "{t}: completada antes (el código anterior sigue contando)"]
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
  /** Dec 16: the Canvas assignment for a lesson: its confirmed name (canvas.title), else "the assignment numbered 1.N". */
  function assignment(lid, lang) {
    var L = lessonCfg(lid), c = L && L.canvas, m = /^M(\d)L(\d\d)$/.exec((L && L.code) || "");
    if (c && c.confirmed && c.title) return c.title;
    return m ? s("whereNum", lang).replace("{n}", m[1] + "." + Number(m[2])) : s("whereNum", lang).replace("{n}", "?");
  }
  function rules(id) { var n = modOf(id), d = n && D[n]; return (d && d.rules) || { fastWordsPerSecond: 6, fastMinSeconds: 4, fastMaxSeconds: 20, lowAccuracy: 0.6, minChecksForAccuracy: 3, fastFlag: 2 }; }
  /** The authored check for a card (null: none). */
  function of(lid, cid) { var L = lessonCfg(lid); return L && (L.cards[cid] || (stagedOn(L) && L.staged.checks && L.staged.checks[cid])) || null; }
  /* Dec 16 (1.8 PVLEGS V6, 1.9 Ethics V3, 1.10 Pitch V8): staged checks (lessons[id].staged) join the lesson only when Mr. Bennett sets scoring to "add" or
     "replace"; "pending" (the default) leaves the scored set, and so every existing code, unchanged. */
  function stagedOn(L) { return !!(L && L.staged && (L.staged.scoring === "add" || L.staged.scoring === "replace")); }
  /** The only scored ids for a lesson ("replace"), or null (the usual rule applies). */
  function scoredOnly(lid) { var L = lessonCfg(lid); return L && L.staged && L.staged.scoring === "replace" ? Object.keys(L.staged.checks || {}).concat(L.staged.keep || []) : null; }
  /** True while a staged check is practice only (the Learning Studio shows its own practice copy). */
  /** Dec 17: a check from the lesson's earlier scored set that a "replace" redesign left out (walkScored: the card's
      walkthrough choice was a scored one). Optional practice: never required, never recorded. */
  function superseded(lid, cid, walkScored) { var only = scoredOnly(lid); if (!only || only.indexOf(cid) >= 0) return false; var L = lessonCfg(lid); return !!((L && L.cards[cid]) || walkScored); }
  /** Dec 17: the student completed the earlier scored set (legacy ids) before the redesign: honored without a retake. */
  function honored(lid, legacy) { if (!legacy || !legacy.length || !scoredOnly(lid)) return false; var S0 = summary(lid, legacy); return S0.answered >= S0.n; }
  function staged(lid, cid) { var n = modOf(lid); if (!n || !D[n]) return true; var L = lessonCfg(lid); return !!(L && L.staged && L.staged.checks && L.staged.checks[cid] && !stagedOn(L)); }   // not loaded yet: pending (the default)

  /* ---------- storage: first try only ---------- */
  function read() { try { var v = JSON.parse(root.localStorage.getItem(KEY) || "null"); return v && v.v === 1 && v.l ? v : { v: 1, l: {} }; } catch (e) { return { v: 1, l: {} }; } }
  function rec(lid, cid) { var l = read().l[lid]; return l && l[cid] || null; }
  /** Record the first try (later tries never change it). right, fast: booleans. */
  function record(lid, cid, right, fast) {
    var S = read(); S.l[lid] = S.l[lid] || {}; if (S.l[lid][cid]) return false;
    S.l[lid][cid] = [right ? 1 : 0, fast ? 1 : 0];
    try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    if (root.CustomEvent && root.document) root.document.dispatchEvent(new root.CustomEvent("sl-check-recorded", { detail: lid }));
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
  /** mode (Dec 17): "superseded" = a question from before a redesign (optional practice, never scored or required);
      "honored" = a current question for a student who completed the earlier version (optional for them). */
  function html(lid, cid, lang, hidden, sel, mode) {
    var k = of(lid, cid); if (!k) return "";
    if (mode === "superseded") return "";
    var es = lang === "es", q = k.prompt[es ? 1 : 0], opt = mode === "superseded" || mode === "honored";
    return '<section class="cc-box' + (opt ? " cc-optional" : "") + '" data-cc-wrap="' + esc(cid) + '"' + (opt ? ' data-cc-mode="' + esc(mode) + '"' : "") + (hidden ? " hidden" : "") + ' aria-labelledby="cc-h-' + esc(cid) + '"><p class="cc-eyebrow" id="cc-h-' + esc(cid) + '">' + esc(s(mode === "superseded" ? "optEyebrow" : mode === "honored" ? "honEyebrow" : "eyebrow", lang)) + "</p>" +
      '<fieldset class="lr-check cc-check" data-cc="' + esc(cid) + '"><legend class="cc-q">' + esc(q) + '</legend><ul class="lr-choices' + (k.kind === "tf" ? " cc-tf" : "") + '">' + opts(k).map(function (x, i) {
        return '<li><label class="lr-choice"><input type="radio" name="cc-' + esc(cid) + '" value="' + esc(x[0]) + '"' + (sel === x[0] ? " checked" : "") + ">" + (k.kind === "tf" ? "" : ' <span class="lr-letter" aria-hidden="true">' + String.fromCharCode(65 + i) + "</span>") + " <span>" + esc(x[es ? 2 : 1]) + "</span></label></li>"; }).join("") +
      '</ul><p class="lr-checkrow"><button type="button" class="btn primary lr-checkbtn" data-cc-check="' + esc(cid) + '">' + esc(s("check", lang)) + '</button> <span class="lr-small cc-note">' + esc(s(mode === "superseded" ? "optNote" : mode === "honored" ? "honNote" : "firstTry", lang)) + "</span></p>" +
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
  /** opt (Dec 16 grading policy): { missing: [titles of cards whose question is unanswered], legacy: [ids of the lesson's
      earlier scored set when a redesign replaced it] }. Incomplete: no code yet (one full code per lesson). */
  function endHtml(lid, ids, lang, opt) {
    if (!ids.length) return "";
    var S = summary(lid, ids); opt = opt || {};
    if (S.answered < S.n && honored(lid, opt.legacy)) return honHtml(lid, opt.legacy, lang);
    if (S.answered < S.n) return '<section class="cc-end cc-inc" aria-labelledby="cc-end-h"><h3 class="lr-h4" id="cc-end-h">' + esc(s("incH", lang)) + '</h3><p>' + esc(s("incHow", lang).replace("{n}", S.n).replace("{a}", S.answered)) + "</p>" +
      (opt.missing && opt.missing.length ? '<p class="lr-small"><b>' + esc(s("incLeft", lang)) + "</b> " + esc(opt.missing.join(" · ")) + "</p>" : "") + legacyHtml(lid, ids, lang, opt) + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
    var c = code(lid, S), es = lang === "es";
    return '<section class="cc-end" aria-labelledby="cc-end-h"><h3 class="lr-h4" id="cc-end-h">' + esc(s("endH", lang)) + '</h3><p class="cc-score"><b>' + esc(s("endScore", lang).replace("{r}", S.right).replace("{n}", S.answered)) + "</b>" +
      (S.fast ? " · " + esc(s("endFast", lang).replace("{f}", S.fast)) : "") + (S.answered < S.n ? " · " + esc(s("endPart", lang).replace("{a}", S.answered).replace("{n}", S.n)) : "") + "</p>" +
      (S.flag ? '<p class="cc-nudge" role="note">' + esc(s("endNudge", lang)) + "</p>" : "") +
      '<div data-cc-codebox><p class="cc-codeh">' + esc(s("endCode", lang)) + '</p><p class="cc-coderow"><code class="cc-code" id="cc-code" data-cc-code lang="en">' + esc(c) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></p><p class="sr" role="status" aria-live="polite" id="cc-copied" data-cc-live></p></div><p class="lr-small cc-how-to" data-cc-where="' + esc(assignment(lid, lang)) + '">' + esc(s("endHow", lang).replace("{where}", assignment(lid, lang))) + '</p><p class="lr-small cc-manual">' + esc(s("manual", lang)) + '</p>' + legacyHtml(lid, ids, lang, opt) + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
  }
  /** A student who completed a lesson's earlier scored set before a redesign keeps that code (records are never changed). */
  function legacyHtml(lid, ids, lang, opt) {
    var L0 = opt && opt.legacy; if (!L0 || !L0.length || L0.join() === ids.join()) return "";
    var S0 = summary(lid, L0); if (S0.answered < S0.n) return "";
    return '<div class="cc-legacy" data-cc-codebox><p class="cc-codeh">' + esc(s("legacyH", lang)) + '</p><p class="cc-coderow"><code class="cc-code" data-cc-code data-cc-legacy lang="en">' + esc(code(lid, S0)) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></p><p class="sr" role="status" aria-live="polite" data-cc-live></p><p class="lr-small">' + esc(s("legacyHow", lang)) + "</p></div>";
  }
  /** Dec 17: the end screen for a student whose earlier completion is honored: the earlier code is the lesson's code. */
  function honHtml(lid, legacy, lang) {
    var S0 = summary(lid, legacy), c = code(lid, S0);
    return '<section class="cc-end cc-hon" aria-labelledby="cc-end-h"><h3 class="lr-h4" id="cc-end-h">' + esc(s("honH", lang)) + '</h3><p>' + esc(s("honHow", lang)) + "</p>" +
      '<div data-cc-codebox><p class="cc-codeh">' + esc(s("endCode", lang)) + '</p><p class="cc-coderow"><code class="cc-code" id="cc-code" data-cc-code data-cc-legacy lang="en">' + esc(c) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></p><p class="sr" role="status" aria-live="polite" id="cc-copied" data-cc-live></p></div><p class="lr-small cc-how-to" data-cc-where="' + esc(assignment(lid, lang)) + '">' + esc(s("endHow", lang).replace("{where}", assignment(lid, lang))) + '</p><p class="lr-small cc-manual">' + esc(s("manual", lang)) + "</p>" + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
  }
  function howHtml(lang) { return '<details class="cc-how"><summary>' + esc(s("howH", lang)) + "</summary><ul><li>" + esc(s("how1", lang)) + "</li><li>" + esc(s("how2", lang)) + "</li><li>" + esc(s("how3", lang)) + "</li></ul></details>"; }
  /** Dec 14: the class wrap-up lists today's lessons with their codes (items: [{ lid, ids, title }]). */
  function wrapHtml(items, lang) {
    var rows = items.map(function (it) {
      if(it.num===21&&it.voice?.done&&it.voice.score?.length===2){var r21=it.voice.score,f21=r21.filter(a=>a[1]).length;return '<li class="cc-wraprow">'+esc(it.title)+' <code>'+esc(code('M2L01V2',{right:r21.filter(a=>a[0]).length,answered:2,n:2,fast:f21,flag:f21>=2}))+'</code></li>'}
      // 2.7 keeps its code format. A code from the earlier version, if there is one, stays the one listed.
      if(it.num===27&&it.voice?.done&&it.voice.score?.length===2&&!root.SL79?.read(it.lid).code){var r27=it.voice.score,f27=r27.filter(a=>a[1]).length;return '<li class="cc-wraprow">'+esc(it.title)+' <code>'+esc(code('M2L07',{right:r27.filter(a=>a[0]).length,answered:2,n:2,fast:f27,flag:f27>=2}))+'</code></li>'}
      // 2.8 keeps its code format. A code from the earlier version, if there is one, stays the one listed.
      if(it.num===28&&it.voice?.done&&it.voice.score?.length===2&&!root.SL79?.read(it.lid).code){var r28=it.voice.score,f28=r28.filter(a=>a[1]).length;return '<li class="cc-wraprow">'+esc(it.title)+' <code>'+esc(code('M2L08',{right:r28.filter(a=>a[0]).length,answered:2,n:2,fast:f28,flag:f28>=2}))+'</code></li>'}
      if(root.SL79?.catalog[it.lid]){
        var receipt=root.SL79.read(it.lid).code;
        return receipt?'<li class="cc-wraprow">'+esc(it.title)+' <code>'+esc(receipt)+'</code></li>':'';
      }
      var S = summary(it.lid, it.ids);
      if(it.num===1||it.num===2||it.num===4||it.num===5){
        var a=it.voice&&it.voice.score;
        if(!it.voice||!it.voice.done||!Array.isArray(a)||a.length!==2)return '';
        var count=(+a[0][1])+(+a[1][1]);
        S={n:2,answered:2,right:(+a[0][0])+(+a[1][0]),fast:count,flag:count>=2}
      }
      if (S.answered < S.n && honored(it.lid, it.legacy)) { var S0 = summary(it.lid, it.legacy), c0 = code(it.lid, S0);   // Dec 17: earlier completion honored
        return '<li class="cc-wraprow cc-hon" data-cc-codebox data-cc-lesson="' + esc(it.lid) + '"><span>' + esc(s("wrapHon", lang).replace("{t}", it.title)) + '</span><span class="cc-coderow"><code class="cc-code" data-cc-code data-cc-legacy lang="en">' + esc(c0) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></span><span class="lr-small cc-to">' + esc(s("wrapTo", lang).replace("{where}", assignment(it.lid, lang))) + '</span><span class="sr" role="status" aria-live="polite" data-cc-live></span></li>'; }
      if (!S.answered) return "";
      if (S.answered < S.n) return '<li class="cc-wraprow cc-inc" data-cc-lesson="' + esc(it.lid) + '"><span>' + esc(s("wrapInc", lang).replace("{t}", it.title).replace("{a}", S.answered).replace("{n}", S.n)) + "</span></li>";   // Dec 16: one full code per lesson
      var c = code((it.num===1||it.num===2||it.num===4||it.num===5)?"M1L0"+it.num+"V2":it.lid, S);
      return '<li class="cc-wraprow" data-cc-codebox data-cc-lesson="' + esc(it.lid) + '"><span>' + esc(s("wrapRow", lang).replace("{t}", it.title).replace("{r}", S.right).replace("{n}", S.answered)) + (S.fast ? " · " + esc(s("endFast", lang).replace("{f}", S.fast)) : "") + '</span><span class="cc-coderow"><code class="cc-code" data-cc-code lang="en">' + esc(c) + '</code> <button type="button" class="btn cc-copy" data-cc-copy>' + esc(s("copy", lang)) + '</button></span><span class="lr-small cc-to">' + esc(s("wrapTo", lang).replace("{where}", assignment(it.lid, lang))) + '</span><span class="sr" role="status" aria-live="polite" data-cc-live></span></li>'; }).join("");
    return '<section class="cc-end cc-wrap" aria-labelledby="cc-wrap-h"><h3 class="lr-h4" id="cc-wrap-h">' + esc(s("wrapH", lang)) + "</h3>" +
      (rows ? '<ul class="cc-wraplist">' + rows + '</ul><p class="lr-small">' + esc(s("wrapHow", lang)) + '</p><p class="lr-small cc-manual">' + esc(s("manual", lang)) + "</p>" : '<p class="lr-small">' + esc(s("wrapNone", lang)) + "</p>") + howHtml(lang) + '<p class="lr-small cc-priv">' + esc(s("priv", lang)) + "</p></section>";
  }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-cc-copy]") : null; if (!t) return;
    var box = t.closest("[data-cc-codebox]"), el = (box && box.querySelector("[data-cc-code]")) || root.document.getElementById("cc-code"), lv = (box && box.querySelector("[data-cc-live]")) || root.document.getElementById("cc-copied"), lang = (root.document.documentElement.getAttribute("lang") || "").indexOf("es") === 0 ? "es" : "en";
    var done = function (ok) { if (lv) lv.textContent = s(ok ? "copied" : "copyFail", lang); t.textContent = s(ok ? "copied" : "copy", lang); if (!ok && el && root.getSelection) { var r = root.document.createRange(); r.selectNodeContents(el); var g = root.getSelection(); g.removeAllRanges(); g.addRange(r); } };
    try { if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(el.textContent).then(function () { done(true); }, function () { done(false); }); else done(false); } catch (x) { done(false); }
  });

  root.SLCardChecks = { of: of, html: html, verdict: verdict, record: record, rec: rec, fastLimit: fastLimit, wordsIn: wordsIn, summary: summary, code: code, verify: verify, assignment: assignment, scoredOnly: scoredOnly, staged: staged, superseded: superseded, honored: honored, original: function (lid, cid) { var L = lessonCfg(lid); return !!(L && L.cards[cid]); }, endHtml: endHtml, wrapHtml: wrapHtml, ready: function (id) { var n = modOf(id); return n ? load(n) : null; }, KEY: KEY };
})(window);
