/* Speak Up | The Speaking Lab — Module 1 beta with Today's Learning (preview-u1-m1-beta.3, Dec 10, 2026; Mr. Bennett's
   direction relayed by Scout). beta.3 adds Today's Learning (#/today: the real class meeting, Check the Goal included) for
   the cleared Module 1 days; everything else is as beta.2.
   Loaded last by js/boot.js. On a preview build only, the visible scope is the approved Module 1 lessons:
     - the routes allowed are the entrance (first visit), the beta home (#/m1beta), Today's Learning (#/today and the
       Module 1 class-meeting addresses #/unit/1/today and #/unit/1/day/<date>), the approved Module 1 concept lessons
       (#/concept/<id>…, the approved lessons this site carries in data/learn/index.json) and Theory Library entries they link
       to (#/theory/<id>); every other address goes to the beta home;
     - the header shows only the home link, the language switch and Preferences; the module sidebar keeps its lesson list
       and hides its links to omitted surfaces (Module Review, Lessons and journals, Module guide, Labs and studios);
     - the beta home lists the approved lessons by their own titles under the label "Module 1 beta" / "Módulo 1 · versión
       beta" (the only words this file adds; supplied by Mr. Bennett). No instructional text is added here.
   The beta home's "Start Today’s Learning" button and the header link reuse the site's existing strings. It stores nothing
   and changes no data.

   Phase 1 checkpoints (Dec 10–11, 2026; Mr. Bennett's Module 1 phone walkthrough, relayed by Scout; cleared Dec 11 for the
   public Module 1 beta review, preview-u1-m1-beta.6; Spanish fluent validation still pending):
     - Navigation is intentional and the same on a phone and a laptop: the header shows Module 1 beta, Today’s Learning,
       My Progress and Resources (two rows of two on a phone, so nothing is scrolled out of sight).
     - My Progress (#/progress) is open. "Recently completed" at the top names each Module 1 lesson whose cards were all
       finished (speakup-learn-v1 "finished", read only), newest first; the lesson just finished comes first when the
       address names it (#/progress/lesson/<id>, the finish screen's "View my achievements"). Badges stay below, separate.
       Links on that page to surfaces this beta omits are shown as plain text instead of sending the student elsewhere.
     - Old addresses land where they mean: #/achievements → #/progress, #/modules and #/unit/1 → the beta home.
     - Resources (#/resources) lists approved Module 1 resources only: the approved Communication Theory Library entries
       whose primary module is Module 1 (each opens #/theory/<id>, already allowed). Nothing else is added.
     - Safe start: this file marks <html data-m1beta="on"> when it takes effect; js/boot.js stops the preview (fail
       closed) if that mark is missing, instead of showing the full site's navigation.
     - Approved Dec 10, 2026 (22:15, relayed by Scout): the labels below, and My Progress kept to Module 1 (display only).
   Still stores nothing and changes no data, completion or assessment rule. */
(function (root) {
  "use strict";
  var B = root.SLBuild || {}, doc = root.document;
  if (!B.preview || !root.SL2) return;
  var LABEL = ["Module 1 beta", "Módulo 1 · versión beta"];
  var TX = {   // Phase 1 checkpoint strings (approved by Mr. Bennett Dec 10, 22:15; Spanish fluent review signed off, relayed)
    progress: ["My Progress", "Mi progreso"], resources: ["Resources", "Recursos"],
    recent: ["Recently completed", "Completado recientemente"], none: ["No Module 1 lesson finished yet.", "Todavía no has terminado ninguna lección del Módulo 1."],
    finished: ["All cards finished", "Todas las tarjetas terminadas"], just: ["Just finished", "Recién terminada"],
    back: ["Return to this lesson", "Volver a esta lección"],
    resLead: ["Approved Module 1 resources.", "Recursos aprobados del Módulo 1."], theory: ["Communication Theory Library", "Biblioteca de teorías de la comunicación"],
    resNone: ["The Theory Library didn’t load. Refresh the page to try again.", "La Biblioteca de teorías no se cargó. Vuelve a cargar la página para intentarlo de nuevo."],
    // Dec 10 (22:34; new strings for approval; Spanish machine draft): Today's Learning outside the cleared Module 1 days.
    tlH: ["Today’s Learning", "El aprendizaje de hoy"],
    tlNote: ["In Module 1 beta, Today’s Learning follows the Module 1 class days. Today isn’t one of them, so nothing from another module is shown.", "En el Módulo 1 · versión beta, El aprendizaje de hoy sigue los días de clase del Módulo 1. Hoy no es uno de ellos, así que no se muestra nada de otro módulo."],
    tlFirst: ["Open the first Module 1 class", "Abrir la primera clase del Módulo 1"], tlOr: ["Or choose a lesson from Module 1 beta.", "O elige una lección del Módulo 1 · versión beta."]
  };
  var es = function () { return (doc.documentElement.lang || "").indexOf("es") === 0; };
  var t = function (k) { return TX[k][es() ? 1 : 0]; };
  var LESSONS = [];   // [{ id, title: {en, es} }] in class order
  var ready = false;
  doc.documentElement.classList.add("sl-m1beta");
  doc.documentElement.setAttribute("data-m1beta", "on");
  var css = doc.createElement("style");
  css.textContent = "html.sl-m1beta header nav.links > a:not([href='#/m1beta']):not([data-m1b-today]):not([href='#/progress']):not([href='#/resources']):not([data-m1b-games]):not([data-m1b-about]),html.sl-m1beta .app-today .sl2-meta,html.sl-m1beta header nav.links .navmore,html.sl-m1beta header .navmore{display:none!important}" +
    "html.sl-m1beta .mw-more-h,html.sl-m1beta .mw-more{display:none!important}" +   // the module sidebar's links to omitted surfaces
    // Phone: the four destinations as two rows of two, so none is scrolled out of sight (Mr. Bennett's iPhone walkthrough).
    "@media (max-width:480px),(max-height:500px){html.sl-m1beta header{position:static!important}}" +   // RC: on phones and short (landscape) screens the tall header scrolls away instead of staying pinned
    "@media (max-width:480px){html.sl-m1beta header nav.links{display:grid!important;grid-template-columns:1fr 1fr;overflow:visible;gap:0}html.sl-m1beta header nav.links>a{text-align:center;white-space:normal;padding:10px 4px}html.sl-m1beta header nav.links:has(>a[data-m1b-games]){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-games])>a[data-m1b-games]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games])){grid-template-columns:repeat(6,1fr)}html.sl-m1beta header nav.links:has(>a[data-m1b-about])>a{grid-column:span 2;font-size:14px;padding:8px 2px}html.sl-m1beta header nav.links:has(>a[data-m1b-about]):not(:has(>a[data-m1b-games]))>a[data-m1b-about]{grid-column:span 4}html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a,html.sl-m1beta header nav.links:has(>a[data-m1b-games]):has(>a[data-m1b-about])>a[data-m1b-games]{grid-column:span 2}}" +
    ".m1b-home{max-width:760px;margin:24px auto;padding:0 16px}.m1b-list{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:12px}" +
    ".m1b-list a{display:block;padding:14px 16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--app-surface,#fff);color:inherit;font-weight:700;text-decoration:none}" +
    ".m1b-list a:hover,.m1b-list a:focus-visible{border-color:var(--accent,#14666C);outline:3px solid var(--accent,#14666C);outline-offset:2px}" +
    ".m1b-recent{margin:16px 0 20px;padding:16px;border:1px solid var(--line,#C9CED8);border-radius:12px;background:var(--app-surface,#fff)}.m1b-recent h2{margin:0 0 8px}" +
    ".m1b-recent ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}.m1b-recent li{display:grid;gap:2px}.m1b-recent .m1b-lt{font-weight:800;font-size:1.05em}" +
    ".m1b-tag{display:inline-block;margin-left:8px;padding:0 8px;border-radius:999px;background:var(--accent,#14666C);color:#fff;font-size:13px;font-weight:700;vertical-align:middle}" +
    ".m1b-off{color:inherit}" +
    // Approved Dec 10, 2026 (22:15): My Progress on the Module 1 beta shows only Module 1. Display only: the heading, Recently
    // completed, the introduction, Back up my progress and My Learning Journey (Module 1's 10 lessons and 3 lesson badges)
    // stay; the course-wide counters, the six-module table, the 14 course badges and the certificate, portfolio, print and
    // growth panels are hidden on this build. Nothing is computed, stored or scored differently.
    "html.sl-m1beta #sl2 .app-ach>:not(.app-eyebrow):not(h1):not(.sl2-meta):not(#m1b-recent):not(.sl2-lead):not(.sl2-btns):not(#sk-journey){display:none!important}" +
    "html.sl-m1beta #sl2 .app-ach>.sl2-btns>:not([data-mywork]){display:none!important}" +
    // Dec 10 (22:34): the unit line ("Communication Essentials … Module 1 Review") needs Module Review, which this beta omits.
    "html.sl-m1beta .sk-unitline{display:none!important}" +
    ".m1b-note{max-width:760px;margin:24px auto;padding:0 16px}.m1b-note .btn{margin-top:8px}";
  doc.head.appendChild(css);
  function hasPath() { try { return !!localStorage.getItem("speakup-path"); } catch (e) { return false; } }
  function allowed(h) {
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (!hasPath()) return !h || h === "#" || h === "#/" || p[0] === "start";   // first visit: the entrance (High school / College) comes first
    if (!/^#\//.test(h || "")) return false;
    if (p[0] === "m1beta" || p[0] === "start" || p[0] === "today") return true;
    if (p[0] === "progress") return true;                                         // Phase 1: My Progress
    if (p[0] === "preferences" && !p[1]) return true;
    if (p[0] === "games" && (!p[1] || /^(impromptu|switch-sides|back-to-back)$/.test(p[1])) && !p[2]) return true;   // checkpoint 2: Speech Games (js/games.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "about" && !p[1] && root.SLAbout) return true;                   // checkpoint 3: About Speaking Lab (js/about.js)                             // Dec 11: Preferences (student settings only; see fixPrefs)
    if (p[0] === "resources" && !p[1]) return true;                               // Phase 1: Resources (this file's approved-only view)
    if (p[0] === "unit" && p[1] === "1" && (p[2] === "today" || (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "")))) return true;
    if (p[0] === "theory" && p[1]) return true;   // a Theory Library entry linked from an approved lesson (the library keeps approved entries only)
    if (p[0] === "concept" && p[1]) { var id = decodeURIComponent(p[1]).split("@")[0]; return LESSONS.some(function (l) { return l.id === id; }); }
    return false;
  }
  function home() { return hasPath() ? "#/m1beta" : "#/"; }
  /** Phase 1: where an address this beta doesn't carry should land (intentional, never a silent jump to an unrelated page). */
  function landing(h) {
    if (!hasPath()) return home();
    var p = (h || "").replace(/^#\/?/, "").split("/");
    if (p[0] === "achievements") return "#/progress" + (p.length > 1 ? "/" + p.slice(1).join("/") : "");
    // Checkpoint 3: the existing links to the instructor page keep working on the beta and open About Speaking Lab: the course
    // welcome (#/course: Mr. Bennett's welcome video and introduction) and the classic #about anchor, which the site's router
    // sends to #/course/overview (the page that hosts Meet Mr. Bennett). The other Course Essentials sections (grading,
    // expectations, schedule, AI, progress) stay out of the beta.
    if (root.SLAbout && ((p[0] === "about" && !p[1]) || (p[0] === "course" && (!p[1] || (p[1] === "overview" && !p[2]))))) return "#/about";
    return home();   // #/modules, #/unit/1 (the module page) and everything omitted: the beta home, which is Module 1
  }
  function guard() { if (ready && !allowed(location.hash)) location.replace(landing(location.hash)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function homeLink() {
    var nav = doc.querySelector("header nav.links"), a = nav && nav.querySelector("a[href='#/'], a[href='#/m1beta']");
    if (a) { a.setAttribute("href", "#/m1beta"); a.textContent = LABEL[es() ? 1 : 0]; }
    var brand = doc.querySelector("header .brand"); if (brand) brand.setAttribute("href", "#/m1beta");
    if (nav && a) {
      var td = nav.querySelector("a[data-m1b-today]");
      if (!td) { td = doc.createElement("a"); td.setAttribute("href", "#/today"); td.setAttribute("data-m1b-today", ""); td.setAttribute("data-notr", ""); a.parentNode.insertBefore(td, a.nextSibling); }
      td.textContent = es() ? "El aprendizaje de hoy" : "Today’s Learning";
      // Phase 1: My Progress and Resources follow Today's Learning, in that order (the site's own links and labels).
      var pr = nav.querySelector(":scope > a[href='#/progress']"), rs = nav.querySelector(":scope > a[href='#/resources']");
      if (pr && td.nextSibling !== pr) nav.insertBefore(pr, td.nextSibling);
      if (pr && rs && pr.nextSibling !== rs) nav.insertBefore(rs, pr.nextSibling);
      if (pr) pr.textContent = t("progress"); if (rs) rs.textContent = t("resources");
      // Checkpoint 2 (Dec 11): Speech Games, last in the header (full width on a phone). Only when js/games.js is present.
      var gm = nav.querySelector("a[data-m1b-games]");
      if (root.SLGames && !gm) { gm = doc.createElement("a"); gm.setAttribute("href", "#/games"); gm.setAttribute("data-m1b-games", ""); gm.setAttribute("data-notr", ""); }
      if (gm) { var last = rs || pr || td; if (last.nextSibling !== gm) nav.insertBefore(gm, last.nextSibling); gm.textContent = es() ? "Juegos de expresión oral" : "Speech Games"; markGames(); }
      // Checkpoint 3 (Dec 11): About Speaking Lab, last in the header (wide on a phone). Only when js/about.js is present.
      var ab = nav.querySelector("a[data-m1b-about]");
      if (root.SLAbout && !ab) { ab = doc.createElement("a"); ab.setAttribute("href", "#/about"); ab.setAttribute("data-m1b-about", ""); ab.setAttribute("data-notr", ""); }
      if (ab) { var last = gm || rs || pr || td; if (last.nextSibling !== ab) nav.insertBefore(ab, last.nextSibling); ab.textContent = es() ? "Acerca de Speaking Lab" : "About Speaking Lab"; markAbout(); }
    }
  }
  root.SL2.addRoute("m1beta", {
    view: function () {
      var e = es() ? 1 : 0;
      return '<section class="m1b-home" aria-labelledby="m1b-h"><h1 id="m1b-h">' + esc(LABEL[e]) + '</h1><p><a class="btn primary" href="#/today" data-m1b-start>' + esc(e ? "Empezar el aprendizaje de hoy" : "Start Today’s Learning") + ' →</a>' + (root.SLGames ? ' <a class="btn" href="#/games" data-m1b-games-home>' + esc(e ? "Juegos de expresión oral" : "Speech Games") + " →</a>" : "") + '</p><ul class="m1b-list">' +
        LESSONS.map(function (l) { return '<li><a href="#/concept/' + encodeURIComponent(l.id) + '" lang="' + (e ? "es" : "en") + '">' + esc((l.title && (e ? l.title.es : l.title.en)) || l.id) + "</a></li>"; }).join("") + "</ul></section>";
    },
    after: function () { homeLink(); var h = doc.getElementById("m1b-h"); if (h) { h.setAttribute("tabindex", "-1"); } }
  });

  /* ---------- Phase 1: Resources (approved Module 1 resources only) ---------- */
  function theoryEntries() {
    var T = root.SLTheory && root.SLTheory.data ? root.SLTheory.data() : null;
    return T && Array.isArray(T.entries) ? T.entries.filter(function (x) { return x && x.status === "approved" && x.primaryModule === 1 && x.pathway !== "college"; }) : null;
  }
  root.SL2.addRoute("resources", {   // replaces the full Resources page on this build only (js/app.js keeps it for the student site)
    view: function () {
      var e = es() ? 1 : 0, list = theoryEntries();
      return '<div class="wrap sl2 app-view app-res m1b-res" id="sl2-main" data-notr><h1 class="sl2-h1">' + esc(t("resources")) + '</h1><p class="sl2-lead">' + esc(t("resLead")) + "</p>" +
        '<section aria-labelledby="m1b-th-h"><h2 class="sl2-h2" id="m1b-th-h">' + esc(t("theory")) + "</h2>" +
        (list ? '<ul class="m1b-list">' + list.map(function (x) { return '<li><a href="#/theory/' + encodeURIComponent(x.id) + '" lang="' + (e ? "es" : "en") + '">' + esc((x.title && (e ? x.title.es : x.title.en)) || x.id) + "</a></li>"; }).join("") + "</ul>"
          : '<p class="sl2-small">' + esc(t("resNone")) + "</p>") + "</section></div>";
    }
  });

  /* ---------- Dec 10 (22:34): Today's Learning only on the cleared Module 1 class days ----------
     The beta's cleared class days are w01d1–w02d5 (beta.3). On any other date (before the term starts, after Module 1, a
     later module) the site's Today view would show another module's day, with draft text omitted. Instead: a short note and
     a button that opens the first Module 1 class for the student's periods as today (the preview's ?date=). Uses the site's
     own lesson model and schedule; nothing is stored. */
  var CLEARED = /^w0(1|2)d[1-5]$/;
  function inScope() {
    var X = root.SL2, g = X.group && X.group(); if (!g) return true;   // the class-period question comes first
    var m = null; try { m = X.lessonModel(X.today(), g); } catch (e) {}
    return !!(m && m.unit === 1 && (m.keys || []).length && (m.keys || []).every(function (k) { return CLEARED.test(k); }));
  }
  /** The first Module 1 class for the student's periods: the first class meeting of the semester whose course starts on
      the calendar's spring start (data/calendar-2026-27.json), from the site's own schedule (js/schedule.js). The site's
      lesson model only sees the current semester, so before January it can't look ahead. */
  function firstClass() {
    var X = root.SL2, g = X.group && X.group(), D = root.SL_DATA || {}, C = D.calendar || {}, S = root.SLSchedule, start = C.semesterStart && C.semesterStart.spring;
    if (!S || !S.meetings || !start || !g) return null;
    try {
      var ms = S.meetings({ start: start, group: g, cal: C, units: D.units.units, journals: D.journals.journals, overrides: D.overrides });
      var m = ms.filter(function (x) { return x.date >= start && x.unit === 1; })[0];
      return m ? m.date : null;
    } catch (e) { return null; }
  }
  function fixToday() {
    var r = root.SL2.route && root.SL2.route(); if (!r || r.name !== "today" || inScope()) return;
    var host2 = doc.getElementById("sl2"); if (!host2 || doc.getElementById("m1b-tl")) return;
    var f = firstClass(), when = f && root.SL2.fmtLong ? root.SL2.fmtLong(f) : f;
    host2.innerHTML = '<section class="m1b-note" id="sl2-main" aria-labelledby="m1b-tl"><h1 id="m1b-tl" tabindex="-1">' + esc(t("tlH")) + "</h1><p>" + esc(t("tlNote")) + "</p>" +
      // The preview shows that class day as today (?date=, the preview's own "View date"; the bar says which day it shows).
      (f ? '<p><a class="btn primary" href="' + esc(location.pathname) + "?date=" + f + '#/today" data-m1b-first>' + esc(t("tlFirst")) + " (" + esc(when) + ") →</a></p>" : "") +
      '<p><a href="#/m1beta">' + esc(t("tlOr")) + "</a></p></section>";
  }

  /* ---------- Phase 1: My Progress — "Recently completed" and no links to omitted surfaces ---------- */
  function justId() { var m = /^#\/progress\/lesson\/([a-z0-9-]+)/.exec(location.hash || ""); return m ? m[1] : null; }
  function finishedList() {
    var api = root.SLLearn; if (!api || !api.manifest || !api.placementRecord) return null;
    var order = LESSONS.map(function (l) { return l.id; }), out = {};
    (api.manifest.placements || []).forEach(function (p) {
      if (order.indexOf(p.lesson) < 0) return;
      var r = api.placementRecord(p.lesson + "@" + p.key); if (!r || !r.finished) return;
      if (!out[p.lesson] || r.finished > out[p.lesson]) out[p.lesson] = r.finished;
    });
    var j = justId();
    return Object.keys(out).map(function (id) { return { id: id, on: out[id], k: order.indexOf(id) }; }).sort(function (a, b) {
      if (a.id === j) return -1; if (b.id === j) return 1;
      return a.on < b.on ? 1 : a.on > b.on ? -1 : b.k - a.k;   // newest first; the same day: later in class order first
    });
  }
  function recentHtml() {
    var L = finishedList(), X = root.SL2, e = es() ? 1 : 0, j = justId();
    var title = function (id) { var l = LESSONS.filter(function (x) { return x.id === id; })[0]; return (l && l.title && (e ? l.title.es : l.title.en)) || id; };
    var when = function (iso) { try { return X.fmtLong ? X.fmtLong(iso) : iso; } catch (er) { return iso; } };
    return '<h2 class="sl2-h2" id="m1b-recent-h">' + esc(t("recent")) + "</h2>" + (L === null ? "" : !L.length ? '<p class="sl2-small">' + esc(t("none")) + "</p>" :
      '<ul>' + L.map(function (x) {
        return '<li data-m1b-done="' + esc(x.id) + '"><span class="m1b-lt" lang="' + (e ? "es" : "en") + '">' + esc(title(x.id)) + (x.id === j ? ' <span class="m1b-tag">' + esc(t("just")) + "</span>" : "") + "</span>" +
          '<span class="sl2-small">' + esc(t("finished")) + " · " + esc(when(x.on)) + "</span>" +
          '<a href="#/concept/' + encodeURIComponent(x.id) + '/challenge">' + esc(t("back")) + '<span class="sr"> ' + esc(title(x.id)) + "</span></a></li>";
      }).join("") + "</ul>");
  }
  /* Dec 11, 2026 (Mr. Bennett, relayed by Scout): the header's Preferences link showed the page for a moment, then the route
     guard sent it to the beta home (#/preferences wasn't in allowed()). Now it opens, with the student settings only: course
     pathway (High School, or with language supports), class period, language and language support, Light/Dark, sound and
     motion, Duke, the student's own learning supports, and progress backup. Removed from the page (not just hidden): the
     Teacher access card (teacher tools, Learning Support Manager) and the College pathway option, whose choice starts the
     instructor-authorization flow; this beta carries no college content. No new wording. */
  function markGames() {   // the site's header marks its own routes; Speech Games is the beta's, so mark it here
    var gm = doc.querySelector("header nav.links a[data-m1b-games]"); if (!gm) return;
    if (/^#\/games(\/|$)/.test(location.hash)) gm.setAttribute("aria-current", "page"); else gm.removeAttribute("aria-current");
  }
  function markAbout() {   // the site's header marks its own routes; About is the beta's, so mark it here
    var ab = doc.querySelector("header nav.links a[data-m1b-about]"); if (!ab) return;
    if (/^#\/about$/.test(location.hash)) ab.setAttribute("aria-current", "page"); else ab.removeAttribute("aria-current");
  }
  function fixPrefs() {
    var main = doc.querySelector("#sl2 .app-prefs"); if (!main) return;
    var tc = main.querySelector("section[aria-labelledby='pf-teach']"); if (tc) tc.parentNode.removeChild(tc);
    var col = main.querySelector("input[data-app-path][value='col']"), lab = col && col.closest("label");
    if (lab) { var fs = lab.closest("fieldset"), note = fs && fs.nextElementSibling; lab.parentNode.removeChild(lab);
      if (note && note.tagName === "P" && !note.querySelector("input,button,a")) note.parentNode.removeChild(note); }   // the college-credit note under it
  }
  /* Dec 11: each Theory Library entry starts with a "Theory Library" link to #/theory, the course-wide library this beta
     doesn't carry, so it landed on the beta home. On the beta it opens Resources, whose list is the Module 1 Theory Library.
     Same words; only the destination changes. */
  function fixTheory() {
    Array.prototype.forEach.call(doc.querySelectorAll("#sl2 a[href='#/theory']"), function (a) { a.setAttribute("href", "#/resources"); a.setAttribute("data-m1b-lib", ""); });
  }
  function fixProgress() {
    var main = doc.querySelector("#sl2 .app-ach"); if (!main) return;
    var box = doc.getElementById("m1b-recent"), lg = es() ? "es" : "en", key = lg + "|" + (location.hash || "");
    if (!box) {
      box = doc.createElement("section"); box.id = "m1b-recent"; box.className = "m1b-recent"; box.setAttribute("aria-labelledby", "m1b-recent-h");
      var after = main.querySelector(".sl2-meta") || main.querySelector("h1"); if (after && after.nextSibling) main.insertBefore(box, after.nextSibling); else main.insertBefore(box, main.firstChild);
    }
    if (box.getAttribute("data-k") !== key || !box.innerHTML) { box.innerHTML = recentHtml(); box.setAttribute("data-k", key); }
    if (root.SLLearn && root.SLLearn.ready && !box.getAttribute("data-filled")) root.SLLearn.ready.then(function () { box.setAttribute("data-filled", "1"); box.innerHTML = recentHtml(); });
    // Links to surfaces this beta omits stay readable as text instead of sending the student to the beta home.
    Array.prototype.forEach.call(main.querySelectorAll("a[href^='#']"), function (a) {
      if (allowed(a.getAttribute("href"))) return;
      if (/\bbtn\b/.test(a.className)) { a.hidden = true; a.style.setProperty("display", "none", "important"); a.setAttribute("data-m1b-off", ""); return; }
      var s = doc.createElement("span"); s.className = "m1b-off"; s.setAttribute("data-m1b-off", ""); s.innerHTML = a.innerHTML; a.parentNode.replaceChild(s, a);
    });
  }
  var host = doc.getElementById("sl2");
  if (host) new MutationObserver(function () { if (ready) { fixProgress(); fixToday(); fixPrefs(); fixTheory(); markGames(); markAbout(); } }).observe(host, { childList: true, subtree: true });

  homeLink();   // Phase 1: the header is the beta header from the first paint, not only after the lesson list loads
  fetch("data/learn/index.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (I) {
    var seen = {}, ids = (I.placements || []).filter(function (p) { return /^u1-/.test(p.lesson) && p.kind !== "review"; })
      .sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : (a.order || 0) - (b.order || 0); })
      .map(function (p) { return p.lesson; }).filter(function (id) { return seen[id] ? false : (seen[id] = true); });
    return Promise.all(ids.map(function (id) { return fetch("data/learn/" + id + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }))
      .then(function (Ls) { LESSONS = Ls.filter(function (L) { return L && L.status === "approved"; }).map(function (L) { return { id: L.id, title: L.title }; }); });
  }).catch(function () { LESSONS = []; }).then(function () {
    ready = true; homeLink();
    root.addEventListener("hashchange", guard);
    // Choosing High school or College on the entrance re-draws without a hash change: check the address again afterwards.
    doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-sl2-path]")) setTimeout(guard, 0); });
    if (!allowed(location.hash)) location.replace(landing(location.hash)); else if (/^#\/(m1beta|progress|resources)/.test(location.hash)) root.SL2.refresh && root.SL2.refresh();
    fixProgress(); fixToday(); fixPrefs(); fixTheory();
    new MutationObserver(function () { homeLink(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})(window);
