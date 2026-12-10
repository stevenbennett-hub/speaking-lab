/* Speak Up | The Speaking Lab — Visual achievement recognition (TA1-18, Mr. Bennett, Nov 30, 2026). Prototype.
   One recognition system for demonstrated understanding, used by My Learning Journey (an improved table and a card
   layout), the SkillScore badge on the lesson's wrap-up, and the LabScore student view:
     100      Conceptual Mastery          gold trophy
     90–99    Advanced Understanding      blue medal
     80–89    Proficiency Demonstrated    green star
     below 80 Keep Growing                neutral progress ring
   Levels come only from the existing SkillScore record (track flags: badge, advanced, mastery), so the thresholds and the
   steady-score rule are unchanged. Every level has an icon, words and a screen-reader label (never color alone), no
   animation with reduced motion, no leaderboards or comparisons, and no failure imagery. "Conceptual" always: it never
   claims speaking mastery. Earned emblems open a dialog (name, what was shown, date, lesson, real-world connection, next
   step). Shown on the development preview, a local copy or in teacher view until data/prototypes/recognition.json is approved
   (the production filter removes it), so the student site keeps today's table. */
(function (root) {
  "use strict";
  var D = null, doc = root.document;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var LV = {
    mastery: { name: ["Conceptual Mastery", "Dominio conceptual"], range: ["SkillScore 100", "SkillScore 100"], icon: "trophy",
      what: ["You answered every idea in this lesson correctly and consistently: complete understanding of its concepts.", "Respondiste bien y de forma constante a todas las ideas de esta lección: comprensión completa de sus conceptos."] },
    advanced: { name: ["Advanced Understanding", "Comprensión avanzada"], range: ["SkillScore 90–99", "SkillScore 90 a 99"], icon: "medal",
      what: ["You showed strong, steady understanding of this lesson's concepts.", "Demostraste una comprensión sólida y constante de los conceptos de esta lección."] },
    proficient: { name: ["Proficiency Demonstrated", "Competencia demostrada"], range: ["SkillScore 80–89", "SkillScore 80 a 89"], icon: "star",
      what: ["You showed you understand this lesson's key concepts, and the next lesson is open.", "Demostraste que comprendes los conceptos clave de esta lección, y la siguiente lección está abierta."] },
    growing: { name: ["Keep Growing", "Sigue creciendo"], range: ["Below 80", "Menos de 80"], icon: "ring",
      what: ["Practice is building your understanding. Every round counts toward 80.", "La práctica construye tu comprensión. Cada ronda cuenta para llegar a 80."] }
  };
  var SVG = {
    trophy: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M14 6h20v8c0 7-4.5 12-10 12S14 21 14 14V6z" fill="#E9B949" stroke="#7A5A00" stroke-width="2"/><path d="M14 9H7v3c0 4 3 7 7.5 7M34 9h7v3c0 4-3 7-7.5 7" fill="none" stroke="#7A5A00" stroke-width="2"/><path d="M21 26h6v6h-6zM15 32h18v6H15z" fill="#E9B949" stroke="#7A5A00" stroke-width="2"/><path d="M19 13l2.5 2.5L27 10" fill="none" stroke="#7A5A00" stroke-width="2.2" stroke-linecap="round"/></svg>',
    medal: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M15 4h7l4 12h-7zM33 4h-7l-4 12h7z" fill="#5B8DEF" stroke="#1F3F8F" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="30" r="12" fill="#4F7FE0" stroke="#1F3F8F" stroke-width="2.4"/><path d="M24 23l2.2 4.5 5 .7-3.6 3.5.9 4.9-4.5-2.4-4.5 2.4.9-4.9-3.6-3.5 5-.7z" fill="#fff"/></svg>',
    star: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="20" fill="#DDF3E4" stroke="#1E7B45" stroke-width="2.4"/><path d="M24 11l3.9 8 8.8 1.3-6.4 6.2 1.5 8.8L24 31.1l-7.8 4.2 1.5-8.8-6.4-6.2 8.8-1.3z" fill="#2E9B5A" stroke="#1E7B45" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    ring: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="18" fill="none" stroke="#D3D9E3" stroke-width="5"/><path d="M24 6a18 18 0 0 1 17 12" fill="none" stroke="#56627A" stroke-width="5" stroke-linecap="round"/><path d="M19 25l4 4 7-8" fill="none" stroke="#56627A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></svg>'
  };
  function staff() {
    try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true;
      var h = root.location && root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; }
  }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  /** The level from a SkillScore track (badge/advanced/mastery flags), never from a raw number alone. Pure; tested. */
  function levelOf(tk) { return tk && tk.mastery ? "mastery" : tk && tk.advanced ? "advanced" : tk && tk.badge ? "proficient" : "growing"; }
  /** For LabScore and other 0–100 practice scores (no steady rule there): the same bands. Pure; tested. */
  function levelOfScore(n) { n = Number(n) || 0; return n >= 100 ? "mastery" : n >= 90 ? "advanced" : n >= 80 ? "proficient" : "growing"; }
  function emblem(level, lang, o) {
    o = o || {}; var v = LV[level] || LV.growing, i = lang === "es" ? 1 : 0;
    var inner = '<span class="rc-ico">' + SVG[v.icon] + '</span><span class="rc-txt"><span class="rc-name">' + esc(v.name[i]) + '</span>' + (o.compact ? "" : '<span class="rc-range">' + esc(v.range[i]) + "</span>") + "</span>";
    if (o.button && level !== "growing") return '<button type="button" class="rc rc-' + level + (o.compact ? " is-compact" : "") + '" data-rc-open="' + esc(o.button) + '" aria-haspopup="dialog">' + inner + '<span class="sr"> · ' + (i ? "ver detalles" : "see details") + "</span></button>";
    return '<span class="rc rc-' + level + (o.compact ? " is-compact" : "") + '">' + inner + "</span>";
  }
  var ROWS = {};   // page memory: the journey rows by lesson id, for the dialog
  /** My Learning Journey, recognition layout. rows: [{ id, title, href, level, score, best, date, finished, viewed, standing, badge, next }]. */
  function journeyHtml(rows, lang, mode) {
    var i = lang === "es" ? 1 : 0, L2 = function (en, es) { return i ? es : en; }; ROWS = {}; rows.forEach(function (r) { ROWS[r.id] = r; });
    // TA3 decisions (§4): a Classroom Readiness row (the orientation; r.readiness) is not a SkillScore lesson, so it is not
    // counted as demonstrated understanding; it shows the Classroom Ready emblem or its practice state instead.
    var sk = rows.filter(function (r) { return !r.readiness; });
    var demo = sk.filter(function (r) { return r.level !== "growing"; }).length, done = rows.filter(function (r) { return r.finished; }).length;
    var rdEm = function (r) { return r.readiness.emblem || '<span class="rc rc-readiness is-compact"><span class="rc-txt"><span class="rc-name">' + esc(r.readiness.standing) + "</span></span></span>"; };
    var counts = ["mastery", "advanced", "proficient"].map(function (k) { var n = rows.filter(function (r) { return r.level === k; }).length; return n ? emblem(k, lang, { compact: true }) + " × " + n : ""; }).filter(Boolean).join(" &nbsp; ");
    var head = '<div class="rc-sum"><p><b>' + L2("Demonstrated understanding: " + demo + " of " + sk.length + " lessons", "Comprensión demostrada: " + demo + " de " + sk.length + " lecciones") + "</b> · " + L2("Cards finished: " + done, "Tarjetas terminadas: " + done) + "</p>" + (counts ? '<p class="rc-counts">' + counts + "</p>" : "") +
      '<p class="rc-mode" role="group" aria-label="' + L2("Layout", "Diseño") + '"><button type="button" class="btn sm" data-rc-mode="cards" aria-pressed="' + (mode !== "table") + '">' + L2("Cards", "Tarjetas") + '</button> <button type="button" class="btn sm" data-rc-mode="table" aria-pressed="' + (mode === "table") + '">' + L2("Table", "Tabla") + "</button></p></div>";
    var date = function (r) { return r.date ? '<span class="rc-date">' + L2("Shown ", "Demostrada el ") + esc(r.date) + "</span>" : ""; };
    if (mode === "table") return head + '<div class="sl2-tablewrap"><table class="sl2-table rc-table"><caption class="sr">' + L2("Module 1 lessons and demonstrated understanding", "Lecciones del módulo 1 y comprensión demostrada") + '</caption><thead><tr><th scope="col">' + L2("Lesson", "Lección") + '</th><th scope="col">' + L2("Recognition", "Reconocimiento") + '</th><th scope="col">SkillScore</th><th scope="col">' + L2("Cards", "Tarjetas") + '</th><th scope="col">' + L2("Next step", "Siguiente paso") + "</th></tr></thead><tbody>" +
      rows.map(function (r) { if (r.readiness) return '<tr class="rc-row rc-row-readiness"><th scope="row"><a href="' + esc(r.href) + '">' + esc(r.title) + "</a></th><td>" + rdEm(r) + "</td><td>" + esc(r.readiness.practice) + "</td><td>" + (r.finished ? "✓ " + L2("Finished", "Terminadas") : r.viewed ? L2("In progress", "En progreso") : "—") + "</td><td>" + esc(r.readiness.note) + "</td></tr>";
        return '<tr class="rc-row rc-row-' + r.level + '"><th scope="row"><a href="' + esc(r.href) + '">' + esc(r.title) + "</a></th><td>" + emblem(r.level, lang, { button: r.level !== "growing" ? r.id : "", compact: true }) + "<br>" + date(r) + "</td><td>" + (r.score == null ? "—" : "<b class=\"rc-score\">" + r.score + "</b>" + (r.best > r.score ? ' <span class="sl2-small">(' + L2("highest ", "más alto ") + r.best + ")</span>" : "")) + "</td><td>" + (r.finished ? "✓ " + L2("Finished", "Terminadas") : r.viewed ? L2("In progress", "En progreso") : "—") + "</td><td>" + esc(r.standing) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    return head + (root.SLTiwy && root.SLTiwy.collectionHtml ? root.SLTiwy.collectionHtml(lang) : "") + /* TA1-22: the Take It With You series, same system */ '<ul class="rc-cards">' + rows.map(function (r) {
      if (r.readiness) return '<li class="rc-card rc-card-readiness"><div class="rc-top">' + rdEm(r) + '</div><h3 class="rc-title"><a href="' + esc(r.href) + '">' + esc(r.title) + "</a></h3>" +
        '<p class="rc-line">' + esc(r.readiness.practice) + '</p><p class="rc-line sl2-small">' + esc(r.readiness.note) + "</p></li>";
      return '<li class="rc-card rc-card-' + r.level + '"><div class="rc-top">' + emblem(r.level, lang, { button: r.level !== "growing" ? r.id : "" }) + (r.score == null ? "" : '<p class="rc-scorebox"><span class="rc-k">SkillScore</span> <b class="rc-score">' + r.score + "</b>" + (r.best > r.score ? '<span class="sl2-small"> · ' + L2("highest ", "más alto ") + r.best + "</span>" : "") + "</p>") + "</div>" +
        '<h3 class="rc-title"><a href="' + esc(r.href) + '">' + esc(r.title) + "</a></h3>" + date(r) +
        (function () { var cl = r.finished ? "✓ " + L2("Learning cards finished", "Tarjetas de aprendizaje terminadas") : r.viewed ? L2("Learning in progress", "Aprendizaje en progreso") : L2("Ready to learn", "Listo para aprender");
          return '<p class="rc-line">' + cl + "</p>" + (r.standing && cl.replace("✓ ", "") !== r.standing ? '<p class="rc-line sl2-small">' + esc(r.standing) + "</p>" : ""); })() + "</li>"; }).join("") + "</ul>";
  }
  function dialogFor(id, lang) {
    var r = ROWS[id]; if (!r) return null; var i = lang === "es" ? 1 : 0, v = LV[r.level], x = D && D.lessons && D.lessons[id] || {}, t = function (o) { return o ? (i ? o.es || o.en : o.en) : ""; };
    var dlg = doc.getElementById("rc-dialog"); if (!dlg) { dlg = doc.createElement("dialog"); dlg.id = "rc-dialog"; dlg.className = "rc-dialog"; dlg.setAttribute("aria-labelledby", "rc-dh"); doc.body.appendChild(dlg); }
    var art = root.SLDuke && root.SLDuke.art ? root.SLDuke.art("badge", "small") : "";
    dlg.innerHTML = '<div class="rc-dbody"><div class="rc-dtop">' + emblem(r.level, lang) + (art ? '<span class="rc-duke" aria-hidden="true">' + art + "</span>" : "") + "</div>" +
      '<h2 id="rc-dh">' + esc(v.name[i]) + ": " + esc(r.title) + "</h2>" +
      "<p><b>" + (i ? "Lo que lograste: " : "What you accomplished: ") + "</b>" + esc(v.what[i]) + (r.badge ? " " + (i ? "Insignia: " : "Badge: ") + esc(r.badge) + "." : "") + "</p>" +
      (r.date ? "<p><b>" + (i ? "Fecha: " : "Date: ") + "</b>" + esc(r.date) + "</p>" : "") +
      "<p><b>" + (i ? "Lección: " : "Lesson: ") + '</b><a href="' + esc(r.href) + '">' + esc(r.title) + "</a></p>" +
      (x.connect ? "<p><b>" + (i ? "En la vida real: " : "In real life: ") + "</b>" + esc(t(x.connect)) + "</p>" : "") +
      (x.next ? "<p><b>" + (i ? "Siguiente oportunidad: " : "Next opportunity: ") + "</b>" + esc(t(x.next)) + "</p>" : "") +
      '<p class="sl2-small">' + (i ? "Reconoce la comprensión de conceptos, no el dominio de la expresión oral; tus discursos los evalúa tu profesor." : "This recognizes understanding of concepts, not speaking mastery; your teacher assesses your speeches.") + "</p>" +
      '<p><button type="button" class="btn primary" data-rc-close>' + (i ? "Cerrar" : "Close") + "</button></p></div>";
    return dlg;
  }
  var OPENER = null, MODE = "cards";
  if (doc) {
    doc.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest("[data-rc-open],[data-rc-close],[data-rc-mode]") : null;
      if (!b) { var d0 = doc.getElementById("rc-dialog"); if (d0 && d0.open && ev.target === d0) { d0.close(); } return; }
      var lang = /^es/.test(doc.documentElement.lang || "") ? "es" : "en";
      if (b.hasAttribute("data-rc-open")) { var d = dialogFor(b.getAttribute("data-rc-open"), lang); if (d) { OPENER = b; if (d.showModal) d.showModal(); else d.setAttribute("open", ""); var c = d.querySelector("[data-rc-close]"); if (c) c.focus(); } return; }
      if (b.hasAttribute("data-rc-close")) { var d2 = doc.getElementById("rc-dialog"); if (d2 && d2.close) d2.close(); return; }
      if (b.hasAttribute("data-rc-mode")) { MODE = b.getAttribute("data-rc-mode"); if (root.SLSkill && root.SLSkill.ui && root.SLSkill.ui.journey) root.SLSkill.ui.journey(lang).then(function () { var nb = doc.querySelector('[data-rc-mode="' + MODE + '"]'); if (nb) nb.focus(); }); }
    });
    doc.addEventListener("close", function (ev) { if (ev.target && ev.target.id === "rc-dialog" && OPENER && OPENER.isConnected) OPENER.focus(); }, true);
  }
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("recognition.json") : root.fetch("data/prototypes/recognition.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 ? d : null; if (D && doc && doc.getElementById("sk-journey") && root.SLSkill && root.SLSkill.ui) root.SLSkill.ui.journey(/^es/.test(doc.documentElement.lang || "") ? "es" : "en"); });
  root.SLRecognition = { on: on, levelOf: levelOf, levelOfScore: levelOfScore, emblem: emblem, journeyHtml: journeyHtml, mode: function () { return MODE; }, LEVELS: LV };
})(typeof window !== "undefined" ? window : globalThis);
