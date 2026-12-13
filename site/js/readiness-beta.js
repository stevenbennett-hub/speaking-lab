/* Speak Up | The Speaking Lab — Module 1 beta: the Classroom Readiness Lab, restored for PRIVATE testing (Phase 1 checkpoint 2,
   Dec 10, 2026; Mr. Bennett's Module 1 phone walkthrough, relayed by Scout). Content APPROVED Dec 10, 22:15 (relayed by
   Scout; Spanish fluent review signed off, except r01 option c's rewritten feedback): see reviewBasis in
   data/prototypes/orientation.json. Dec 11, 2026 (Mr. Bennett, relayed by Scout): cleared for the public Module 1 beta review
   (preview-u1-m1-beta.6); fluent Spanish validation is still pending, so this is not official or student-use clearance.
   The lab itself is the one already built and tested: js/orientation.js, byte-identical to the release-line fix
   fix/ta6.3.2-readiness-late-load (530ef0d; TA6.3.2 plus the late-load fix), with its data and Classroom Ready emblem from
   the same commit. This file only limits it to what the beta asks for, on a preview build only:
     - only the Readiness Lab on "We Are Here to Learn" card c20 is shown; the orientation's other hooks (email and interview
       links to lessons this beta omits, the safety note, the register diagram) stay off, as in beta.4;
     - a clear "Start Readiness Lab" control comes before the notebook reflection; the lab opens below it, at the first core
       situation not yet completed (resume), with the lab's own feedback, retry, Previous/Next, additional practice and its
       Classroom Ready finish state;
     - no completion, grading or advancement rule changes: the orientation is not made a prerequisite (required() is false),
       My Learning Journey keeps beta.4's row, and the teacher accommodation control is not offered.
   The lab keeps only which situations were completed, with dates (speakup-orient-v1; under slpreview: on the preview). */
(function (root) {
  "use strict";
  var B = root.SLBuild || {}, doc = root.document, O = root.SLOrient;
  if (!B.preview || !O || !doc) return;
  var LESSON = O.LESSON, orig = O.html, OPEN = false;
  var es = function () { return (doc.documentElement.lang || "").indexOf("es") === 0; };
  var TX = { start: ["Start Readiness Lab", "Empezar el laboratorio"], resume: ["Continue Readiness Lab", "Continuar el laboratorio"],
    hint: ["Eight core situations, then optional additional practice. About 15 minutes.", "Ocho situaciones principales y luego práctica adicional opcional. Unos 15 minutos."] };   // approved Dec 10, 22:15 (EN and fluent-reviewed ES)
  var t = function (k) { return TX[k][es() ? 1 : 0]; };
  O.required = function () { return false; };          // no prerequisite: beta.4's completion rules stay as they are
  O.journey = function () { return null; };             // My Learning Journey: beta.4's row for the orientation
  O.excuseHtml = function () { return ""; };            // no teacher-code control in this beta
  function started() { try { var r = JSON.parse(root.localStorage.getItem(O.KEY) || "null"); return !!(r && r.done && Object.keys(r.done).length); } catch (e) { return false; } }
  function startHtml() {
    return '<div class="rb-start" data-rb-start-box><p><button type="button" class="btn primary" data-rb-start aria-expanded="' + OPEN + '" aria-controls="rb-lab">' + (started() ? t("resume") : t("start")) + " →</button></p>" +
      '<p class="lr-small">' + t("hint") + "</p></div>";
  }
  O.html = function (L, c, o) {
    if (!L || !c || L.id !== LESSON || c.orient !== "readiness") return "";
    var inner = orig(L, c, o); if (!inner) return "";
    return '<div class="rb-lab" data-rb>' + startHtml() + '<div id="rb-lab"' + (OPEN ? "" : " hidden") + ">" + inner + "</div></div>";
  };
  /** The lab's own late-load fill bypasses the hook above: normalize whatever it drew. */
  function tidy() {
    Array.prototype.forEach.call(doc.querySelectorAll(".or-link, .or-safe, .or-more, .or-exc"), function (el) { if (el.closest("#lr-root")) el.remove(); });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-or-lab]"), function (lab) {
      if (lab.closest("[data-rb]")) return;
      var w = doc.createElement("div"); w.className = "rb-lab"; w.setAttribute("data-rb", ""); w.innerHTML = startHtml() + '<div id="rb-lab"' + (OPEN ? "" : " hidden") + "></div>";
      lab.parentNode.insertBefore(w, lab); w.querySelector("#rb-lab").appendChild(lab);
    });
    // Before the notebook reflection: the paragraph that sends students to the notebook, then the questions (.lr-list).
    Array.prototype.forEach.call(doc.querySelectorAll("[data-rb]:not([data-rb-placed])"), function (w) {
      var card = w.closest("[data-lr-card]") || w.parentNode, list = card && card.querySelector(".lr-list");
      if (list) { var p = list.previousElementSibling; var at = p && p.tagName === "P" ? p : list; at.parentNode.insertBefore(w, at); }
      w.setAttribute("data-rb-placed", "");
    });
  }
  /* Dec 10 (22:34): the Day 1 scene "Ready to Learn" (c20) belongs at the lab's completion. While held it was drawn ONLY in a
     private instructor review build (<html data-sl-review="1">) with a visible "awaiting approval" label. */
  var HELD = null, heldTried = false;
  /* Dec 11, 2026 (Mr. Bennett, relayed by Scout): "Ready to Learn" is cleared for the public Module 1 beta review. It is now an
     approved lab completion scene (art JSON "complete"), drawn without the review label; a scene still under "held" is drawn
     only in a private review build, with the label, as before. */
  var APPROVED = false;
  function heldScene() {
    var review = doc.documentElement.getAttribute("data-sl-review") === "1";
    // Dec 13 (Day 1 walkthrough): on Day 1 the finish picture sits once, above the notebook wrap-up (learn.js d1Wrap), not again in the lab.
    if (doc.querySelector("[data-d1-finish]")) return;
    var box = doc.querySelector("[data-or-lab] .or-ready"); if (!box || box.parentNode.querySelector("[data-rb-held]")) return;
    if (!heldTried) { heldTried = true; root.fetch("data/learn/art/u1-classroom-orientation.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (A) { var ok = A && A.complete && A.complete.c20, c = ok || (review && A && A.held && A.held.c20); if (!c || !/^media\/learn\/u1-classroom-orientation\/[a-z0-9-]+\.webp$/.test(c.src)) return;
        var probe = new root.Image(); probe.onload = function () { HELD = c; APPROVED = !!ok; heldScene(); }; probe.src = c.src; }).catch(function () {}); return; }   // shown only if the image is really there
    if (!HELD) return;
    var e = es(), p = function (v) { return v ? (e ? v.es || v.en : v.en) : ""; };
    var f = doc.createElement("figure"); f.className = "rb-held"; f.setAttribute("data-rb-held", "");
    if (APPROVED) f.className = "rb-scene";
    f.innerHTML = (APPROVED ? "" : '<p class="rb-held-tag">' + (e ? "Para la aprobación del Sr. Bennett: escena retenida, no está en ningún sitio público." : "For Mr. Bennett's approval: held scene, not on any public site.") + "</p>") +
      '<img src="' + HELD.src + '" width="' + HELD.width + '" height="' + HELD.height + '" alt="' + p(HELD.alt).replace(/"/g, "&quot;") + '" loading="lazy">' +
      "<figcaption><b>" + p(HELD.title) + "</b> · " + p(HELD.prompt) + '<br><span class="lr-small">' + p(HELD.credit) + "</span></figcaption>";
    box.parentNode.insertBefore(f, box.nextSibling);
  }
  /* Dec 13, 2026 (Checkpoint B, Mr. Bennett's Day 1 walkthrough; wording and fluent Spanish review pending): the Classroom
     Ready finish. When all eight core situations are done, the lab's small note becomes a larger, responsive completion panel.
     One silent confetti burst plays only at the moment of first completion in this page: the ready state seen when the page
     loads (a refresh, a revisit, a language switch) never replays it, and nothing new is stored. Reduced motion: no confetti,
     a static check. The award also stays visible in My Progress. It recognizes practice, never behavior or a grade. */
  var AW = { kick: ["Practice complete", "Práctica completada"], body: ["You practiced all 8 core situations. Every voice matters, including yours.", "Practicaste las 8 situaciones principales. Cada voz importa, incluida la tuya."],
    note: ["This recognizes your practice, not your behavior. It is not a grade.", "Reconoce tu práctica, no tu conducta. No es una calificación."],
    live: ["Classroom Ready. You practiced all 8 core situations.", "Listo para aprender. Practicaste las 8 situaciones principales."],
    prog: ["Classroom Readiness Lab: all 8 core situations practiced.", "Laboratorio de preparación: practicaste las 8 situaciones principales."] };
  var aw = function (k) { return AW[k][es() ? 1 : 0]; };
  function record() { try { return JSON.parse(root.localStorage.getItem(O.KEY) || "null") || { done: {} }; } catch (e) { return { done: {} }; } }
  function isReady() { var D = O.data(); return !!(D && O.ready(D, record())); }
  var READY0 = null, BURST = false;
  if (O.loaded) O.loaded().then(function () { if (READY0 === null) READY0 = isReady(); });
  var SHIELD = '<svg viewBox="0 0 64 64" width="64" height="64" focusable="false" aria-hidden="true"><path d="M32 5 9 13v17c0 14 10 24 23 29 13-5 23-15 23-29V13z" fill="currentColor" opacity=".16"/><path d="M32 5 9 13v17c0 14 10 24 23 29 13-5 23-15 23-29V13z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path class="rb-check" d="m21 32 8 8 15-16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function awardHtml(burst) {
    var D = O.data(), title = D && D.recognition ? (es() ? D.recognition.title.es : D.recognition.title.en) : "Classroom Ready", bits = "";
    if (burst) for (var k = 0; k < 28; k++) bits += '<i style="--x:' + Math.round(4 + (k * 37) % 92) + "%;--h:" + ((k * 53) % 360) + ";--d:" + ((k % 7) * 0.05).toFixed(2) + "s;--r:" + (k % 2 ? 1 : -1) + '"></i>';
    return '<section class="rb-award' + (burst ? " is-new" : "") + '" data-rb-award aria-labelledby="rb-award-h">' + (burst ? '<span class="rb-confetti" aria-hidden="true">' + bits + "</span>" : "") +
      '<div class="rb-award-icon">' + SHIELD + '</div><div class="rb-award-txt"><p class="rb-award-kick">' + esc(aw("kick")) + '</p><h3 class="rb-award-h" id="rb-award-h">' + esc(title) + '</h3><p class="rb-award-body">' + esc(aw("body")) + "</p>" +
      '<p class="lr-small rb-award-note">' + esc(aw("note")) + '</p></div><p class="sr" role="status" aria-live="polite" data-rb-award-live></p></section>';
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function award() {
    if (!O.data()) return;
    var now = isReady();
    if (READY0 === null) READY0 = now;
    if (now && !READY0) { READY0 = true; BURST = true; }
    Array.prototype.forEach.call(doc.querySelectorAll("[data-or-lab] .or-ready"), function (box) {
      var w = doc.createElement("div"); w.innerHTML = awardHtml(BURST); var el = w.firstChild; box.replaceWith(el);
      if (BURST) { BURST = false; root.setTimeout(function () { var lv = el.querySelector("[data-rb-award-live]"); if (lv) lv.textContent = aw("live"); }, 120); }
    });
  }
  function progressAward() {
    var host = doc.getElementById("m1b-recent"); if (!host || host.querySelector("[data-rb-award-prog]") || !/^#\/progress/.test(location.hash || "") || !isReady()) return;
    var D = O.data(), title = D && D.recognition ? (es() ? D.recognition.title.es : D.recognition.title.en) : "Classroom Ready";
    var d = doc.createElement("div"); d.className = "rb-award rb-award-prog"; d.setAttribute("data-rb-award-prog", "");
    d.innerHTML = '<div class="rb-award-icon">' + SHIELD + '</div><div class="rb-award-txt"><p class="rb-award-kick">' + esc(aw("kick")) + '</p><h3 class="rb-award-h">' + esc(title) + '</h3><p class="rb-award-body">' + esc(aw("prog")) + '</p><p class="lr-small rb-award-note">' + esc(aw("note")) + "</p></div>";
    host.appendChild(d);
  }
  var css = doc.createElement("style");
  css.textContent = ".rb-held{margin:12px 0;padding:10px;border:2px dashed #7A2E0E;border-radius:12px}.rb-held img{display:block;width:100%;height:auto;border-radius:8px}.rb-scene{margin:12px 0}.rb-scene img{display:block;width:100%;height:auto;border-radius:8px}.rb-held-tag{margin:0 0 8px;font-weight:700;color:#7A2E0E}" +
    ".rb-award{position:relative;overflow:hidden;display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;margin:16px 0;padding:20px 22px;border:2px solid var(--mod,#14666C);border-radius:18px;background:var(--app-surface-2,#F4F6FA);color:var(--app-text,#2A364F)}" +
    ".rb-award-icon{color:var(--mod,#14666C);line-height:0}.rb-award-icon svg{width:72px;height:72px}" +
    ".rb-award-kick{margin:0;font-size:.8em;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--app-muted,#526079)}" +
    ".rb-award-h{margin:2px 0 4px;font-size:1.6em;line-height:1.15;color:var(--app-ink,#172238)}.rb-award-body{margin:0 0 4px;font-size:1.05em}.rb-award-note{margin:0}" +
    ".rb-award-prog{margin:16px 0 0}.rb-award-prog .rb-award-h{font-size:1.25em}.rb-award-prog .rb-award-icon svg{width:52px;height:52px}" +
    "@media (max-width:520px){.rb-award{grid-template-columns:1fr;justify-items:start}}" +
    ".rb-confetti{position:absolute;inset:0;pointer-events:none}.rb-confetti i{position:absolute;top:-12px;left:var(--x);width:8px;height:12px;border-radius:2px;background:hsl(var(--h) 75% 55%);opacity:0;animation:rb-fall 1.4s ease-out var(--d) 1 forwards}" +
    "@keyframes rb-fall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(150px) rotate(calc(var(--r) * 300deg))}}" +
    ".rb-award.is-new .rb-check{stroke-dasharray:40;stroke-dashoffset:40;animation:rb-draw .5s ease-out .15s 1 forwards}@keyframes rb-draw{to{stroke-dashoffset:0}}" +
    "@media (prefers-reduced-motion:reduce){.rb-confetti{display:none}.rb-award.is-new .rb-check{animation:none;stroke-dashoffset:0}}" +
    ":root[data-motion='reduce'] .rb-confetti{display:none}:root[data-motion='reduce'] .rb-award.is-new .rb-check{animation:none;stroke-dashoffset:0}";
  doc.head.appendChild(css);
  new MutationObserver(function () { tidy(); heldScene(); award(); progressAward(); }).observe(doc.documentElement, { childList: true, subtree: true });
  /** Resume at the first core situation not yet completed, using the lab's own Next control (the lab is unchanged). */
  function resume() {
    var D = O.data(); if (!D) return; var r = null; try { r = JSON.parse(root.localStorage.getItem(O.KEY) || "null"); } catch (e) {}
    var R = O.order(D), done = (r && r.done) || {}, k = 0;
    for (; k < R.length; k++) if (!done[R[k].id]) break;
    if (k >= R.length) k = 0;
    for (var n = 0; n < k; n++) { var nx = doc.querySelector("[data-or-lab] [data-or-go='1']"); if (!nx || nx.disabled) break; nx.click(); }
  }
  doc.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-rb-start]") : null; if (!b) return;
    var box = doc.getElementById("rb-lab"); if (!box) return;
    OPEN = true; box.hidden = false; b.setAttribute("aria-expanded", "true");
    resume();
    var lg = box.querySelector("[data-or-lab] legend"); if (lg) { lg.setAttribute("tabindex", "-1"); lg.focus(); }
  });
})(window);
