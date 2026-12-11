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
  var css = doc.createElement("style");
  css.textContent = ".rb-held{margin:12px 0;padding:10px;border:2px dashed #7A2E0E;border-radius:12px}.rb-held img{display:block;width:100%;height:auto;border-radius:8px}.rb-scene{margin:12px 0}.rb-scene img{display:block;width:100%;height:auto;border-radius:8px}.rb-held-tag{margin:0 0 8px;font-weight:700;color:#7A2E0E}";
  doc.head.appendChild(css);
  new MutationObserver(function () { tidy(); heldScene(); }).observe(doc.documentElement, { childList: true, subtree: true });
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
