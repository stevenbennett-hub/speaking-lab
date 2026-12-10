/* Speak Up | The Speaking Lab — Learning Support Manager (Finding 019, Nov 29, 2026; Module 1 pilot, prototype, draft).
   A teacher selects generic, non-identifying supports on a student's device: no name, no ID, no diagnosis, no plan
   document, no reason. The configuration lives in speakup-supports-v1 on this browser only (never in a backup, never sent
   anywhere) as { v, paths: { hs|col: { level, on: { supportId: true|value }, preset, assignment: { id: {...} } } },
   activated, until }. It stays active until changed, reset or past its "until" date (temporary activation).
   - The teacher code is a classroom convenience, not authentication (same check as teacher view); see
     docs/c12/redesign/LEARNING_SUPPORT_MANAGER.md for the limits of a static site.
   - Students see neutral words only ("My Learning Supports"); the design stays the same.
   - Scaffolds never change objectives or the SkillScore 80 standard; modifications (level "modify") are only what the
     teacher selects under an approved plan, never inferred; an assignment with no reviewed alternative rubric shows a
     teacher-facing notice instead of a generated substitute.
   - Release dates, goal checks and assessments are untouched; the authorized alternative-assessment record is its own
     state (SLSkill.recordAlternative, dates only).
   Route #/supports (teacher manager; also reachable from Preferences). Effects are applied by the modules that own them
   (learn.js cards and journal timer, the Impromptu lab, sound.js, CSS on <html data-ls-*>). */
(function (root) {
  "use strict";
  var KEY = "speakup-supports-v1", X = root.SL2, CAT = null, SCAF = {}, UNLOCK = false, DRAFT = null, PREVIEW = null, RESETASK = false;   // PREVIEW: the draft shown in the manager (page memory, never saved)
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var isDate = function (d) { return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d); };
  var today = function () { try { return X && X.today ? X.today() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } };
  var lang = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; return S && S.isEs && S.isEs() ? "es" : "en"; } catch (e) { return "en"; } };
  var E = function (en, es) { return lang() === "es" ? es : en; };
  var tx = function (v) { return v ? (lang() === "es" ? v.es || v.en : v.en) : ""; };
  var pathNow = function () { try { return X && X.path && X.path() === "col" ? "col" : "hs"; } catch (e) { return "hs"; } };
  var ready = Promise.all([
    root.fetch("data/supports.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    root.fetch("data/supports/u1-respectful-audience.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (v) { CAT = v[0] && v[0].schema === 1 ? v[0] : null; if (v[1] && v[1].lesson) SCAF[v[1].lesson] = v[1]; applyGlobal(); try { root.document.dispatchEvent(new root.CustomEvent("sl-supports-ready")); } catch (e) {} return !!CAT; });

  /* ---------- the configuration (pure helpers + storage) ---------- */
  function sanitize(raw) {
    if (!raw || raw.v !== 1 || typeof raw.paths !== "object") return null;
    var out = { v: 1, paths: {}, activated: isDate(raw.activated) ? raw.activated : null, until: isDate(raw.until) ? raw.until : null };
    ["hs", "col"].forEach(function (p) {
      var c = raw.paths[p]; if (!c || typeof c !== "object") return;
      var on = {}; Object.keys(c.on || {}).forEach(function (k) { var v = c.on[k]; if (/^[a-zA-Z]{2,20}$/.test(k) && (v === true || typeof v === "number")) on[k] = v; });
      var as = {}; Object.keys(c.assignment || {}).forEach(function (k) { var a = c.assignment[k]; if (/^u\d-[a-z]+$/.test(k) && a && typeof a === "object") as[k] = { length: typeof a.length === "string" && /^[a-z]{2,10}$/.test(a.length) ? a.length : null, details: typeof a.details === "number" ? a.details : null }; });
      out.paths[p] = { level: ["standard", "scaffolded", "modified"].indexOf(c.level) >= 0 ? c.level : "standard", on: on, preset: typeof c.preset === "string" && /^[a-z]{2,20}$/.test(c.preset) ? c.preset : null, assignment: as };
    });
    return out;
  }
  function load() { var raw = null; try { raw = JSON.parse(root.localStorage.getItem(KEY) || "null"); } catch (e) {} return sanitize(raw); }
  function save(cfg) { try { if (cfg) root.localStorage.setItem(KEY, JSON.stringify(cfg)); else root.localStorage.removeItem(KEY); } catch (e) {} applyGlobal(); try { root.document.dispatchEvent(new root.CustomEvent("sl-supports-change")); } catch (e) {} }
  /** The active set for the student's current pathway (null when none, reset or expired). */
  function active(path) { if (PREVIEW) return PREVIEW; var c = load(); if (!c || (c.until && c.until < today())) return null; return c.paths[path || pathNow()] || null; }
  function has(id, path) { var a = active(path); return !!(a && a.on[id]); }
  function val(id, path) { var a = active(path); return a && typeof a.on[id] === "number" ? a.on[id] : null; }
  function applyGlobal() {
    var d = root.document.documentElement; if (!d) return;
    var set = function (k, on) { if (on) d.setAttribute("data-ls-" + k, "1"); else d.removeAttribute("data-ls-" + k); };
    set("text", has("textSize")); set("contrast", has("contrast")); set("calm", has("calm")); set("key", has("keyconcepts")); set("motion", has("reducedMotion"));
  }

  /* ---------- effects other modules ask for ---------- */
  /** Scaffolds for one card (Module 1 pilot data), as an inline box after the card's content. */
  function cardHtml(lessonId, cardId) {
    var S = SCAF[lessonId], a = active(); if (!S || !a) return "";
    var c = (S.cards || {})[cardId]; if (!c) return "";
    var parts = [];
    if (a.on.simplified && c.simple) parts.push('<p class="ls-simple"><b>' + E("In other words:", "En otras palabras:") + "</b> " + esc(tx(c.simple)) + "</p>");
    if (a.on.vocab && c.words) parts.push('<div class="ls-words"><b>' + E("Words to know", "Palabras para saber") + "</b><ul>" + c.words.map(function (w) { return "<li>" + esc(tx(w)) + "</li>"; }).join("") + "</ul></div>");
    if (a.on.guidedq && c.question) parts.push('<p class="ls-q"><b>' + E("Think about it:", "Piénsalo:") + "</b> " + esc(tx(c.question)) + "</p>");
    if (a.on.starters && c.starters) parts.push('<div class="ls-starters"><b>' + E("Sentence starters", "Inicios de oración") + "</b><ul>" + c.starters.map(function (w) { return "<li>" + esc(tx(w)) + "</li>"; }).join("") + "</ul></div>");
    return parts.length ? '<aside class="ls-box" aria-label="' + E("My Learning Supports", "Mis apoyos de aprendizaje") + '">' + parts.join("") + "</aside>" : "";
  }
  /** Guided reflection on the lesson's end panel. */
  function endHtml(lessonId) {
    var S = SCAF[lessonId], a = active(); if (!S || !a || !S.reflection || !(a.on.starters || a.on.guidedq)) return "";
    return '<aside class="ls-box ls-reflect" aria-label="' + E("Guided reflection", "Reflexión guiada") + '"><b>' + E("Guided reflection", "Reflexión guiada") + "</b><ul>" +
      S.reflection.prompts.map(function (p) { return "<li>" + esc(tx(p)) + "</li>"; }).join("") + '</ul><p class="sl2-small">' + esc(tx(S.reflection.note)) + "</p></aside>";
  }
  /** Chunked reading: after a card is drawn, its paragraphs appear one at a time (a button shows the next part). */
  function chunk(root0) {
    if (!has("chunked") || !root0) return;
    var box = root0.querySelector(".lr-card .lr-content"); if (!box) return;
    var ps = Array.prototype.slice.call(box.querySelectorAll(":scope > p, :scope > ul, :scope > .lr-figure")); if (ps.length < 2) return;
    ps.slice(1).forEach(function (p) { p.hidden = true; p.setAttribute("data-ls-chunk", "1"); });
    var b = root.document.createElement("button"); b.type = "button"; b.className = "btn ls-more"; b.textContent = E("Show the next part", "Mostrar la siguiente parte");
    b.addEventListener("click", function () { var n = box.querySelector("[data-ls-chunk][hidden]"); if (n) { n.hidden = false; n.setAttribute("tabindex", "-1"); n.focus(); } if (!box.querySelector("[data-ls-chunk][hidden]")) b.remove(); });
    box.appendChild(b);
  }
  /** Seconds to add in speaking activities (preparation, speaking), from the teacher's selection. */
  function speakingAdjust() { return { prep: val("prepTime") || 0, speak: val("speakTime") || 0, organizer: has("organizer"), wordbank: has("wordbank"), cues: has("visualCues"), partner: has("partnerPresent"), notes: has("notesAccess") }; }
  function journalMinutes() { return val("journalTime"); }
  /* RC6 (Mr. Bennett, Nov 29): a modified assignment requirement takes effect only with a REVIEWED alternative rubric
     (status "approved"). Without one it can be previewed by the teacher but is never activated or shown to the student;
     scaffolds and accommodations activate as usual. */
  /** Only an approved rubric for this pathway activates a modification (RC7: the Self-Introduction alternative is high school only). */
  function reviewedRubric(A, path) { var p = path === "col" ? "col" : "hs"; return (A && A.rubrics || []).filter(function (r) { return r && r.status === "approved" && (!r.pathway || r.pathway === p); })[0] || null; }
  function assignmentFor(id, path, cfg) {
    var a = cfg || active(path), A = CAT && CAT.assignments.filter(function (x) { return x.id === id; })[0]; if (!A) return null;
    var m = a && a.assignment && a.assignment[id] || null, len = m && m.length ? A.allowed.length.filter(function (x) { return x.id === m.length; })[0] : null;
    var asked = !!(m && (m.length || m.details)), rub = reviewedRubric(A, (a && a.path) || path);
    return { def: A, length: len && rub ? tx(len) : tx(A.standard.length), details: m && m.details && rub ? m.details : A.standard.details, modified: asked && !!rub, proposed: asked && !rub,
      proposedLength: len ? tx(len) : null, proposedDetails: m && m.details || null, rubric: rub };
  }

  /* ---------- student view: "My Learning Supports" (Preferences) ---------- */
  function studentHtml() {
    var a = active(); if (!a || !CAT) return "";
    var on = [];
    CAT.categories.forEach(function (c) { c.options.forEach(function (o) { if (a.on[o.id] && o.student) on.push("<li>" + esc(tx(o.student)) + "</li>"); }); });
    var as = assignmentFor("u1-speech");
    var mod = as && as.modified ? "<li>" + E("Your Self-Introduction Speech: " + esc(as.length) + ", with " + as.details + " supporting details.", "Tu discurso de presentación personal: " + esc(as.length) + ", con " + as.details + " detalles de apoyo.") + "</li>" : "";
    if (!on.length && !mod) return "";
    return '<section class="app-card ls-mine" aria-labelledby="ls-mine-h"><p class="app-eyebrow">' + E("My Learning Supports", "Mis apoyos de aprendizaje") + '</p><h2 class="sl2-h2" id="ls-mine-h">' + E("Personalized practice", "Práctica personalizada") + "</h2><ul>" + on.join("") + mod + '</ul><p class="sl2-small">' +
      E("Set up with your teacher on this computer. To change them, talk with your teacher.", "Configurados con tu maestro en esta computadora. Para cambiarlos, habla con tu maestro.") + "</p></section>";
  }

  /* ---------- teacher manager (#/supports) ---------- */
  function teacherOK() { try { return !!(X && X.teacherOn && X.teacherOn()) || UNLOCK; } catch (e) { return UNLOCK; } }
  function draft() { if (!DRAFT) { var c = load() || { v: 1, paths: {}, activated: null, until: null }; DRAFT = JSON.parse(JSON.stringify(c)); DRAFT.path = pathNow(); } if (!DRAFT.paths[DRAFT.path]) DRAFT.paths[DRAFT.path] = { level: "standard", on: {}, preset: null, assignment: {} }; return DRAFT; }
  function cur() { var d = draft(); return d.paths[d.path]; }
  var LEVELS = [["standard", "Standard", "Estándar", "Regular objectives, content, speech assignments and rubrics; SkillScore 80 and Check the Goal as usual."],
    ["scaffolded", "Scaffolded", "Con andamiaje", "Same objectives and expectations, with added supports (explanations, vocabulary, starters, organizers, time)."],
    ["modified", "Modified", "Modificado", "Teacher-authorized changes to an outcome, assignment or criterion under an approved plan. Never automatic; reviewed materials only."]];
  function managerView() {
    if (!CAT) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><p class="sl2-small">…</p></div>';
    var head = '<p class="app-eyebrow">Teacher · prototype</p><h1 class="sl2-h1">Learning Support Manager</h1>' +
      '<p class="pb-draft" role="note">A classroom tool on this student\'s device: generic supports only. Never enter a name, ID, diagnosis, plan document or reason. The teacher code is a convenience, not secure authentication; Canvas and district systems remain the records for individualized education documents and grades.</p>';
    if (!teacherOK()) return '<div class="wrap sl2 app-view ls-mgr" id="sl2-main" data-notr lang="en">' + head +
      '<section class="app-card"><h2 class="sl2-h2">1 · Educator access</h2><p><label>Teacher code <input type="password" autocomplete="off" id="ls-code"></label> <button type="button" class="btn primary" data-ls="unlock">Continue</button></p><p class="sl2-small" role="status" id="ls-msg"></p></section></div>';
    var d = draft(), c = cur(), lv = c.level, saved = load();
    // Usability (RC6): what this device has now, and whether the choices below differ from it.
    var now = saved && saved.paths && saved.paths[d.path] ? saved.paths[d.path] : null, n0 = now ? Object.keys(now.on || {}).length : 0;
    var dirty = JSON.stringify(sanitize({ v: 1, paths: d.paths, activated: null, until: d.until || null }).paths || {}) !== JSON.stringify((saved && saved.paths) || {}) || (d.until || null) !== ((saved && saved.until) || null);
    var status = '<p class="ls-status" role="status"><b>This device now:</b> ' + (now && n0 ? esc(now.level.charAt(0).toUpperCase() + now.level.slice(1)) + " · " + n0 + " support" + (n0 === 1 ? "" : "s") + " active since " + esc(saved.activated || "") + (saved.until ? " · until " + esc(saved.until) : "") : "standard settings (no supports active)") + " · " + (d.path === "col" ? "college" : "high school") + " pathway" +
      (dirty ? ' · <span class="ls-dirty">changes below are not activated yet</span>' : "") + "</p>";
    var levelCards = LEVELS.map(function (L) { return '<label class="ls-level' + (lv === L[0] ? " is-on" : "") + '"><input type="radio" name="ls-level" value="' + L[0] + '" data-ls-level' + (lv === L[0] ? " checked" : "") + "> <b>" + L[1] + "</b><span>" + L[3] + "</span></label>"; }).join("");
    var cats = CAT.categories.map(function (k) {
      return '<fieldset class="ls-cat"><legend>' + esc(k.en) + "</legend>" + k.options.map(function (o) {
        var dis = o.level === "modify" && lv !== "modified", on = !!c.on[o.id], tag = '<span class="ls-tag ls-' + o.level + '">' + (o.level === "universal" ? "universal" : o.level === "scaffold" ? "scaffold" : "modification") + "</span>" + (o.pilot ? "" : ' <span class="ls-tag">not built yet</span>');
        var valSel = o.value ? ' <select data-ls-val="' + o.id + '"' + (on ? "" : " disabled") + ">" + o.value.map(function (v) { return '<option value="' + v + '"' + (c.on[o.id] === v ? " selected" : "") + ">" + (o.id === "journalTime" ? v + " min" : (v > 0 ? "+" : "") + v / 60 + " min") + "</option>"; }).join("") + "</select>" : "";
        return '<label class="ls-opt"><input type="checkbox" data-ls-opt="' + o.id + '"' + (on ? " checked" : "") + (dis || !o.pilot ? " disabled" : "") + "> " + esc(o.en) + " " + tag + "</label>" + valSel;
      }).join("") + "</fieldset>";
    }).join("");
    var A = CAT.assignments[0], m = c.assignment[A.id] || {};
    var asg = '<fieldset class="ls-cat"><legend>Assignment: ' + esc(A.en) + " (Module " + A.unit + ")</legend>" +
      '<p class="sl2-small">Standard: ' + esc(A.standard.length.en) + ", " + A.standard.details + " supporting details, one key-word note card, the class rubric.</p>" +
      (lv !== "modified" ? '<p class="sl2-small">Choose the Modified level to adjust an assignment (approved plan only).</p>' :
        '<label>Length <select data-ls-asg="length"><option value="">Standard</option>' + A.allowed.length.map(function (x) { return '<option value="' + x.id + '"' + (m.length === x.id ? " selected" : "") + ">" + esc(x.en) + "</option>"; }).join("") + "</select></label> " +
        '<label>Supporting details <select data-ls-asg="details"><option value="">Standard (' + A.standard.details + ")</option>" + A.allowed.details.map(function (n) { return '<option value="' + n + '"' + (m.details === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" +
        (reviewedRubric(A) ? "" : '<p class="ls-notice" role="note"><b>Teacher notice:</b> no reviewed alternative rubric exists for this assignment yet, so these adjustments can be <b>previewed</b> but will <b>not be activated</b>; the class rubric applies. A draft alternative rubric built from the class rubric is waiting for your review (shown in the preview). Speaking Lab never generates a substitute, and the other supports still activate.</p>')) + "</fieldset>";
    var alt = '<fieldset class="ls-cat"><legend>Authorized alternative assessment (SkillScore)</legend>' + (lv !== "modified" ? '<p class="sl2-small">Available at the Modified level.</p>' :
      '<p class="sl2-small">When a student has completed an alternative assessment their plan authorizes, record it here (date only). It is shown as its own state, never as SkillScore proficiency, and no badge is awarded.</p><label>Lesson <select id="ls-alt-lesson">' +
      [["u1-respectful-audience", "Respectful Classroom Communication"], ["u1-transactional-communication", "Transactional Communication"], ["u1-communication-barriers", "Communication Barriers and Feedback"], ["u1-speech-anxiety", "Speech Anxiety and Confidence"], ["u1-delivery-fundamentals", "Vocal and Nonverbal Delivery"], ["u1-ethical-communication", "Ethics, Attribution and Responsible AI"], ["u1-keyword-rehearsal", "Key-Word Notes and Rehearsal"]].map(function (l) { return '<option value="' + l[0] + '">' + esc(l[1]) + "</option>"; }).join("") +
      '</select></label> <button type="button" class="btn" data-ls="alt">Record completion</button>') + "</fieldset>";
    var presets = CAT.presets.map(function (p) { return '<button type="button" class="btn" data-ls-preset="' + p.id + '">' + esc(p.en) + "</button>"; }).join(" ");
    var cmp = '<table class="sl2-table ls-cmp"><thead><tr><th scope="col"></th><th scope="col">Standard</th><th scope="col">Scaffolded</th><th scope="col">Modified</th></tr></thead><tbody>' +
      "<tr><th scope=\"row\">Learning objective</th><td>Regular</td><td>Same</td><td>Teacher-authorized change (approved plan)</td></tr>" +
      "<tr><th scope=\"row\">Lesson content</th><td>Standard cards</td><td>Same cards plus “In other words”, words to know, questions, starters, chunked reading</td><td>Same, plus authorized alternatives where reviewed</td></tr>" +
      "<tr><th scope=\"row\">Self-Introduction Speech</th><td>1–2 min · 3 details · note card · class rubric</td><td>Same requirements; more prep time, organizer, partner rehearsal</td><td>Adjusted length and details; reviewed alternative rubric only (none yet)</td></tr>" +
      "<tr><th scope=\"row\">Check the Goal and SkillScore</th><td>Correct answer; 80 to advance</td><td>Same standard (supports never lower it)</td><td>Same, or an authorized alternative assessment recorded as its own state</td></tr></tbody></table>";
    var preview = studentPreview();
    return '<div class="wrap sl2 app-view ls-mgr" id="sl2-main" data-notr lang="en">' + head + status +
      '<section class="app-card"><h2 class="sl2-h2">2 · Pathway</h2><p><label><input type="radio" name="ls-path" value="hs" data-ls-path' + (d.path === "hs" ? " checked" : "") + "> High school</label> <label><input type=\"radio\" name=\"ls-path\" value=\"col\" data-ls-path" + (d.path === "col" ? " checked" : "") + '> College</label></p><p class="sl2-small">Supports are kept separately for each pathway.</p></section>' +
      '<section class="app-card"><h2 class="sl2-h2">3 · Level and supports</h2><div class="ls-levels">' + levelCards + '</div><p class="sl2-btns"><span class="sl2-small">Presets (non-identifying):</span> ' + presets + "</p>" + cats + asg + alt +
        '<p><label>Active until (optional, for temporary supports) <input type="date" data-ls-until value="' + esc(d.until || "") + '"></label></p></section>' +
      '<section class="app-card"><h2 class="sl2-h2">4 · Preview (what the student sees)</h2>' + preview + "</section>" +
      '<section class="app-card"><h2 class="sl2-h2">5 · Activate on this device</h2><p class="sl2-btns"><button type="button" class="btn primary" data-ls="activate">Activate supports</button> <button type="button" class="btn" data-ls="reset">' + (RESETASK ? "Confirm: clear all supports on this device" : "Reset to standard (clear this device)") + '</button>' + (RESETASK ? ' <button type="button" class="btn" data-ls="resetno">Keep them</button>' : "") + ' <button type="button" class="btn" data-ls="print">Print a non-identifying summary</button></p><p class="sl2-small" role="status" aria-live="polite" id="ls-msg"></p></section>' +
      '<section class="app-card"><h2 class="sl2-h2">Standard, scaffolded and modified</h2>' + cmp + "</section></div>";
  }
  function studentPreview() {
    PREVIEW = cur();
    var html = studentHtml() || '<p class="sl2-small">Standard: no supports shown.</p>', card = cardHtml("u1-respectful-audience", "c04");
    var as = assignmentFor("u1-speech", null, PREVIEW);
    PREVIEW = null;
    // RC6: a proposed modification is previewed for the teacher (never shown to the student until a reviewed rubric exists).
    if (as && as.proposed) html += '<div class="ls-proposed"><p><b>Proposed modification (preview only, not activated):</b> Self-Introduction Speech ' + esc(as.proposedLength || as.length) + (as.proposedDetails ? ", " + as.proposedDetails + " supporting detail" + (as.proposedDetails === 1 ? "" : "s") : "") + ".</p>" + draftRubricHtml(as.def) + "</div>";
    return html + (card ? '<p class="sl2-small">Sample card (Respectful Classroom Communication, “Protect the speaking space”):</p>' + card : "");
  }
  /** RC7 §5: the class rubric (site/index.html RUBRICS.intro.hs, read where the page defines it) beside the corrected draft. */
  function classRows() { try { /* global RUBRICS */ var C = typeof RUBRICS !== "undefined" ? RUBRICS : root.RUBRICS; return C && C.intro && C.intro.hs ? [].concat.apply([], C.intro.hs.map(function (g) { return g.rows; })) : []; } catch (e) { return []; } }
  function sideBySideHtml(R) {
    var C = classRows(); if (!C.length) return "";
    var names = ["Exceeds", "Meets", "Approaching", "Beginning", "Missing"];
    return '<h4>Side by side: class rubric and corrected alternative (high school)</h4><p class="sl2-small">' + esc(R.supportsAllLevels ? R.supportsAllLevels.en : "") + "</p>" + R.rows.map(function (r, n) {
      var c = C[n] || {}, cl = c.levels || c.desc || [];
      return '<table class="sl2-table ls-sbs"><caption>' + esc(r.name.en) + " · " + r.points + ' points</caption><thead><tr><th scope="col">Level</th><th scope="col">Class rubric: ' + esc(c.name || "") + '</th><th scope="col">Corrected alternative</th></tr></thead><tbody>' +
        names.map(function (lv, i) { var cv = cl[i], pts = Array.isArray(cv) ? cv[0] : ""; return '<tr><th scope="row">' + lv + (pts !== "" ? " (" + pts + ")" : "") + "</th><td>" + esc(Array.isArray(cv) ? cv[1] : cv || "") + "</td><td>" + esc(r.levels[i] ? r.levels[i].en : "") + "</td></tr>"; }).join("") +
        (r.timing ? '<tr><th scope="row">Timing bands</th><td>Above (1–2 minutes)</td><td>' + Object.keys(r.timing).map(function (k) { var x = r.timing[k]; return "<b>" + esc(x.label.en) + ":</b> " + esc(x.bands.join(" · ")); }).join("<br>") + "</td></tr>" : "") +
        (r.supports ? '<tr><th scope="row">Supports</th><td>—</td><td>' + esc(r.supports.en) + "</td></tr>" : "") + "</tbody></table>";
    }).join("");
  }
  function draftRubricHtml(A) {
    var R = (A.draftRubrics || [])[0]; if (!R) return "";
    return '<details class="ls-draftrub"><summary>Draft alternative rubric for your review (' + esc(R.status) + ")</summary><p class=\"sl2-small\">" + esc(R.basis) + "</p>" +
      '<table class="sl2-table"><thead><tr><th scope="col">Row</th><th scope="col">Points</th><th scope="col">Exceeds</th><th scope="col">Meets</th><th scope="col">Approaching</th><th scope="col">Beginning</th><th scope="col">Missing</th><th scope="col">Changed from the class rubric</th></tr></thead><tbody>' +
      R.rows.map(function (r) { return '<tr><th scope="row">' + esc(r.name.en) + "</th><td>" + r.points + "</td>" + r.levels.map(function (l) { return "<td>" + esc(l.en) + "</td>"; }).join("") + "<td>" + esc(r.changed) + "</td></tr>"; }).join("") +
      "</tbody></table><p class=\"sl2-small\">" + esc(R.gate.en) + " " + esc(R.review) + "</p>" + sideBySideHtml(R) + "</details>";
  }
  function summaryText() {
    var d = draft(), c = cur(), lines = ["Speaking Lab · Learning Support configuration (non-identifying)", "Date: " + today(), "Pathway: " + (d.path === "col" ? "College" : "High school"), "Level: " + c.level, "Active until: " + (d.until || "until changed or reset"), "", "Supports:"];
    CAT.categories.forEach(function (k) { k.options.forEach(function (o) { if (c.on[o.id]) lines.push("- " + o.en + (typeof c.on[o.id] === "number" ? " (" + c.on[o.id] + ")" : "")); }); });
    var as = assignmentFor("u1-speech", null, c); if (as && as.modified) lines.push("", "Self-Introduction Speech: " + as.length + ", " + as.details + " supporting details; reviewed alternative rubric"); else if (as && as.proposed) lines.push("", "Self-Introduction Speech: standard requirements (a proposed modification was not activated: no reviewed alternative rubric)");
    lines.push("", "No student name, ID, diagnosis, plan document or reason is recorded here or on the device.");
    return lines.join("\n");
  }
  function rerender(focusSel) { if (X && X.refresh) X.refresh(); if (focusSel) { var f = root.document.querySelector(focusSel); if (f) f.focus(); } }
  root.document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-ls],[data-ls-preset]") : null; if (!t || !root.document.querySelector(".ls-mgr")) return;
    var k = t.getAttribute("data-ls"), msg = function (s) { var m = root.document.getElementById("ls-msg"); if (m) m.textContent = s; };
    if (k === "unlock") { var inp = root.document.getElementById("ls-code"), ok = X && X.teacherCodeOk && inp && X.teacherCodeOk(inp.value); if (inp) inp.value = ""; if (ok) { UNLOCK = true; rerender("[data-ls-level]:checked"); } else msg("That code isn't right."); return; }
    if (!teacherOK()) return;
    if (t.hasAttribute("data-ls-preset")) { var p = CAT.presets.filter(function (x) { return x.id === t.getAttribute("data-ls-preset"); })[0], c = cur(); if (c.level === "standard") c.level = "scaffolded"; p.supports.forEach(function (id) { var o = optById(id); if (o && o.pilot && o.level !== "modify") c.on[id] = o.value ? o.value[0] : true; }); c.preset = p.id; rerender('[data-ls-preset="' + p.id + '"]'); return; }
    if (k === "activate") {
      var d = draft(), held = [];
      // RC6: assignment modifications without a reviewed alternative rubric are held back; everything else activates.
      Object.keys(d.paths).forEach(function (pk) { var pc = d.paths[pk]; Object.keys(pc.assignment || {}).forEach(function (aid) { var A0 = CAT.assignments.filter(function (x) { return x.id === aid; })[0], m0 = pc.assignment[aid];
        if (m0 && (m0.length || m0.details) && !reviewedRubric(A0)) { held.push(A0 ? A0.en : aid); delete pc.assignment[aid]; } }); });
      var out = { v: 1, paths: d.paths, activated: today(), until: d.until || null }; save(sanitize(out)); DRAFT = null; RESETASK = false; rerender();
      msg("Activated on this device. They stay on until changed, reset" + (d.until ? " or after " + d.until : "") + "." + (held.length ? " Not activated: the " + held.join(", ") + " modification (no reviewed alternative rubric yet); the class rubric and standard requirements apply." : ""));
      return;
    }
    if (k === "reset") { if (!RESETASK) { RESETASK = true; rerender('[data-ls="reset"]'); return; } save(null); DRAFT = null; RESETASK = false; rerender(); msg("Reset: standard settings on this device."); return; }
    if (k === "resetno") { RESETASK = false; rerender('[data-ls="reset"]'); return; }
    if (k === "print") { var w = root.open("", "_blank"); if (w) { w.document.write("<pre style=\"font:14px/1.5 system-ui\">" + esc(summaryText()) + "</pre>"); w.document.close(); w.print(); } return; }
    if (k === "alt") { var l = (root.document.getElementById("ls-alt-lesson") || {}).value; if (l && root.SLSkill && root.SLSkill.recordAlternative) { root.SLSkill.recordAlternative(l, draft().path); msg("Recorded for " + l + " (date only). Shown as \"authorized alternative assessment completed\"; no badge."); } }
  });
  root.document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !root.document.querySelector(".ls-mgr") || !teacherOK()) return;
    var c = cur(), d = draft();
    if (t.hasAttribute("data-ls-level")) { c.level = t.value; if (c.level !== "modified") { Object.keys(c.on).forEach(function (id) { var o = optById(id); if (o && o.level === "modify") delete c.on[id]; }); c.assignment = {}; } if (c.level === "standard") c.on = {}; rerender('[data-ls-level][value="' + t.value + '"]'); return; }
    if (t.hasAttribute("data-ls-path")) { d.path = t.value; rerender('[data-ls-path][value="' + t.value + '"]'); return; }
    if (t.hasAttribute("data-ls-opt")) { var id = t.getAttribute("data-ls-opt"), o = optById(id); if (t.checked) { c.on[id] = o && o.value ? o.value[0] : true; if (c.level === "standard") c.level = o && o.level === "modify" ? "modified" : "scaffolded"; } else delete c.on[id]; rerender('[data-ls-opt="' + id + '"]'); return; }
    if (t.hasAttribute("data-ls-val")) { c.on[t.getAttribute("data-ls-val")] = Number(t.value); rerender('[data-ls-val="' + t.getAttribute("data-ls-val") + '"]'); return; }
    if (t.hasAttribute("data-ls-asg")) { var a = c.assignment["u1-speech"] || (c.assignment["u1-speech"] = { length: null, details: null }), k = t.getAttribute("data-ls-asg"); a[k] = t.value ? (k === "details" ? Number(t.value) : t.value) : null; rerender('[data-ls-asg="' + k + '"]'); return; }
    if (t.hasAttribute("data-ls-until")) { d.until = isDate(t.value) ? t.value : null; return; }
  });
  function optById(id) { var f = null; (CAT ? CAT.categories : []).forEach(function (k) { k.options.forEach(function (o) { if (o.id === id) f = o; }); }); return f; }
  if (X && X.addRoute) X.addRoute("supports", { view: managerView });
  ready.then(function () { try { if (X && X.route && X.route() && (X.route().name === "supports" || X.route().name === "preferences") && X.refresh) X.refresh(); } catch (e) {}
    // The Impromptu lab may have been drawn before the supports loaded: draw it again (no timer involved).
    try { if (root.ImpLab && root.ImpLab.render) root.ImpLab.render(); } catch (e) {} });
  root.SLSupports = { ready: ready, load: load, active: active, has: has, val: val, sanitize: sanitize, cardHtml: cardHtml, endHtml: endHtml, chunk: chunk, speakingAdjust: speakingAdjust,
    journalMinutes: journalMinutes, assignmentFor: assignmentFor, studentHtml: studentHtml, catalog: function () { return CAT; }, KEY: KEY };
})(typeof window !== "undefined" ? window : this);
