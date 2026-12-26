/* Speak Up | The Speaking Lab — start-up.
   The page's own scripts are stored as <script type="text/x-speakup"> so they wait. This file loads the
   curriculum data (site/data/*.json, the single source of truth), puts it on window.SL_DATA, then runs
   those scripts in their original order. If the data cannot load, students see a clear message instead of
   a half-working page. Teacher preview: after the teacher code (Teacher tools on the dashboard), ?date=YYYY-MM-DD
   shows the site as it will look on that day (display only). Without the teacher code ?date= is ignored, so a
   student link cannot open future units. This is a classroom deterrent, not security. */
(function () {
  "use strict";
  var FILES = {
    units: "data/units.json",
    pacing: "data/pacing.json",
    calendar: "data/calendar-2026-27.json",
    objectives: "data/objectives.json",
    journals: "data/journals.json",
    overrides: "data/overrides.json",
    lessons: "data/lessons.json",
    access: "data/access.json",
    studios: "data/studios.json",
    achievements: "data/achievements.json",
    aiperm: "data/ai-permissions.json",
    activities: "data/activities.json",
    checklist: "data/checklist.json",
    textbooks: "data/textbooks.json",
    prototypes: "data/prototypes/index.json"   // TA6.2 (Dec 2): which prototype data files this site carries
  };
  /* TA6.2 (Dec 2, 2026): prototype data is requested only when the site carries it. The production filter removes
     unapproved prototype files and rewrites data/prototypes/index.json, so the published site makes no requests that
     would fail (they were harmless, but every page load logged four missing files). Unlisted → an empty answer. */
  window.SLProtoFetch = function (name) {
    var P = window.SL_DATA && window.SL_DATA.prototypes;
    if (P && Array.isArray(P.files) && P.files.indexOf(name) < 0) return Promise.resolve({ ok: false, status: 404, json: function () { return Promise.resolve(null); } });
    return fetch("data/prototypes/" + name, { cache: "no-cache" });
  };
  // Loaded in order after the page's own scripts (they use the page's functions).
  var AFTER = ["js/page-banner.js", "js/progress.js", "js/achievements.js", "js/sound.js", "js/celebrate.js", "js/manage.js", "js/student.js", "js/btp.js", "js/aistudio.js", "js/research.js", "js/app.js", "js/certificates.js", "js/checklist.js", "js/course.js", "js/pilots.js", "js/resources-v2.js", "js/narration.js", "js/conv-pilot.js", "js/conversations.js", "js/rhetoric-art.js", "js/theory-art.js", "js/rhetoric.js", "js/theory.js", "js/calendar.js", "js/speakingway.js", "js/practice.js", "js/explore.js", "js/wordcoach.js", "js/toolkit.js", "js/vocal.js", "js/tiwy.js", "js/speechbuilder.js", "js/practice-studio.js", "js/writing-check.js", "js/lesson79.js", "js/quotes.js", "js/learn.js", "js/health.js", "js/recognition.js", "js/skillscore.js", "js/cardchecks.js", "js/companion.js", "js/apply.js", "js/supports.js", "js/reflect.js", "js/flashcards.js", "js/unitreview.js", "js/orientation.js", "js/readiness-beta.js", "js/readiness-groups.js", "js/games.js", "js/about.js", "js/siop.js", "js/expedition.js", "js/studio.js", "js/studio-kit.js", "js/finish.js", "js/beta.js"];   // PRIVATE Phase 1 checkpoint 2 (Dec 10): the Readiness Lab (js/orientation.js from 530ef0d) and its beta limits   // Module 1 beta (Dec 9, 2026): js/beta.js last. beta.3 (Dec 10): no teacher.js, playbook.js, teachguide.js, orientation.js

  var params = new URLSearchParams(location.search);
  var preview = null;

  function banner(text, role) {
    var b = document.createElement("p");
    b.setAttribute("role", role || "status");
    b.style.cssText = "position:sticky;top:0;z-index:9999;margin:0;padding:10px 16px;background:#1B1F3B;color:#fff;font:600 15px/1.4 system-ui,sans-serif;text-align:center";
    b.textContent = text;
    document.body.insertBefore(b, document.body.firstChild);
    return b;
  }

  function runPageScripts() {
    // TA1-12: Master Tester Mode (js/tester.js) loads only on a preview build, before the page's scripts (the classic page's
    // college check reads it). The production address never asks for it, and the production filter removes the file.
    // Module 1 beta (Dec 9, 2026): Master Tester Mode is not part of this build; js/tester.js is never requested.
    var waiting = document.querySelectorAll('script[type="text/x-speakup"]');
    for (var i = 0; i < waiting.length; i++) {
      var s = document.createElement("script");
      s.textContent = waiting[i].textContent;
      waiting[i].parentNode.replaceChild(s, waiting[i]); // inline scripts run as soon as they are inserted
    }
    loadNext(0);
  }
  /* Phase 1 checkpoint (Dec 10, 2026; Mr. Bennett's Module 1 phone walkthrough): safe beta startup.
     1. On a preview build every script is requested with its build commit (?v=<commit>), so a browser never runs one
        release's page with another release's cached scripts (a mixed cache is the likeliest cause of the desktop run
        where js/beta.js did not take effect and the full site's header showed).
     2. Failed preview downloads retry in order, with extra attempts for critical scripts; if the Module 1 beta still has not taken effect when the scripts
        finish (no <html data-m1beta="on">), the preview stops with the bilingual message (code "beta-script") instead of
        opening the full site's navigation. Nothing is stored, read from storage or cleared. */
  function ver() { var b = B && B.preview && B.build; return b && /^[0-9a-f]{7,40}$/.test(b.commit || "") ? b.commit : null; }
  function loadNext(i, retry) {
    if (i >= AFTER.length) {
      if (B && B.preview && document.documentElement.getAttribute("data-m1beta") !== "on") { halt("beta-script"); return; }
      document.documentElement.setAttribute("data-speakup-ready", ""); document.dispatchEvent(new Event("speakup:ready")); return;
    }
    var s = document.createElement("script"), v = ver();
    s.src = AFTER[i] + (v ? "?v=" + v + (retry ? "-r" + Date.now() : "") : retry ? "?r=" + Date.now() : "");
    var file = AFTER[i], attempt = retry || 0;
    var critical = file === "js/student.js" || file === "js/beta.js" ||
                   file === "js/progress.js" || file === "js/quotes.js";
    s.onload = function () {
      // Never re-execute a partially initialized script in this document.
      if (v && file === "js/student.js" && !window.SL2) { halt("student-init"); return; }
      if (v && file === "js/beta.js" && document.documentElement.getAttribute("data-m1beta") !== "on") {
        halt("beta-init"); return;
      }
      loadNext(i + 1);
    };
    s.onerror = function () {
      console.error("Speak Up could not load " + file);
      if (v && attempt < (critical ? 3 : 1)) {
        setTimeout(function () { loadNext(i, attempt + 1); }, [350, 1200, 3000][attempt]);
        return;
      }
      if (v && critical) { halt(file.slice(3, -3) + "-script"); return; }
      if (!v && file === "js/beta.js" && !retry) { loadNext(i, 1); return; }
      loadNext(i + 1);
    };
    document.body.appendChild(s);
  }

  var keys = Object.keys(FILES);
  var B = window.SLBuild;
  /* TA6.3.1 (Mr. Bennett, Dec 8, 2026): the preview fails closed. At the preview address (or in a review build) the course
     starts only after data/preview.json has loaded, parsed and validated AND storage isolation is verified (js/build.js).
     Anything else stops startup with halt(): nothing reads or writes saved progress, settings or teacher authorization, and
     existing browser storage is never cleared. Before, a failed or invalid file started the preview on the official storage. */
  var PREVIEW_PATH = /^\/speaking-lab-preview(\/|$)/;
  var mustIsolate = PREVIEW_PATH.test(location.pathname) || document.documentElement.getAttribute("data-sl-review") === "1";
  function Halt(code) { this.code = code; }
  /* TA6.3.2 (Mr. Bennett, Dec 8, 2026): the local-copy 404 is a distinct marker, never null, so a configuration that parses
     to JSON null (or any other value) always goes through validation; only the explicit 404 on this computer skips it. */
  var LOCAL_COPY = { localCopy: true };
  var previewFile;
  if (!B) previewFile = mustIsolate ? Promise.reject(new Halt("build-script")) : Promise.resolve(null); // js/build.js didn't load
  else if (!B.previewPlace(location)) previewFile = Promise.resolve(null);   // the official address never asks for the file
  else previewFile = fetch("data/preview.json", { cache: "no-cache" }).then(function (r) {
    if (r.status === 404 && !B.previewRequired(location)) return LOCAL_COPY; // a local copy of the student site (this computer only)
    if (!r.ok) throw new Halt(r.status === 404 ? "config-missing" : "config-http-" + r.status);
    return r.text().then(function (t) { try { return { parsed: JSON.parse(t) }; } catch (e) { throw new Halt("config-malformed"); } });
  }, function () { throw new Halt("config-network"); }).then(function (got) {
    if (got === LOCAL_COPY) return null;
    var pf = got.parsed;                                                       // JSON null, numbers, strings… are all invalid
    var why = B.invalidReason(pf); if (why) throw new Halt("config-invalid-" + why);
    if (!B.activate(pf)) throw new Halt("storage-isolation");                // before anything reads saved progress
    return pf;
  });
  /* TA6.3.2: final startup invariant. At the preview address or in a review build (or whenever a configuration was
     accepted), the course starts only if storage isolation is confirmed now; otherwise startup stops. */
  previewFile = previewFile.then(function (pf) {
    var required = B ? B.previewRequired(location) : mustIsolate;
    if ((required || pf !== null) && !(B && B.isolated === true && B.verifyIsolation())) throw new Halt("isolation-unconfirmed");
    return pf;
  });
  previewFile.then(function () {
  applyTheme();
  // The academic-year calendar file is named in data/config.json (reusable lessons stay year-independent).
  fetch("data/config.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (cfg) {
  if (cfg && /^data\/calendar-[0-9-]+\.json$/.test(cfg.calendar || "")) FILES.calendar = cfg.calendar;
  window.SL_CONFIG = cfg || {}; // public site addresses for teacher exports (never localhost)
  Promise.all(keys.map(function (k) {
    return fetch(FILES[k], { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(FILES[k] + " " + r.status);
      return r.json();
    });
  })).then(function (vals) {
    var data = {};
    keys.forEach(function (k, i) { data[k] = vals[i]; });
    var teacher = false;
    try { teacher = localStorage.getItem("speakup-teacher-ok") === (data.access && data.access.teacher && data.access.teacher.codeHash); } catch (e) {}
    // Teacher-only: preview unpublished Lesson Manager drafts on THIS browser. Students never see drafts.
    window.SL_PUBLISHED = JSON.parse(JSON.stringify(data));
    if (teacher) try {
      if (localStorage.getItem("speakup-teacher-preview") === "1") {
        var dr = JSON.parse(localStorage.getItem("speakup-teacher-drafts-v1") || "null");
        if (dr && dr.drafts) ["lessons", "journals", "overrides"].forEach(function (k) { if (dr.drafts[k]) data[k] = dr.drafts[k]; });
        // Grading approvals and exceptions drafted in the weekly assessment overview (js/checklist.js), for the same preview.
        var cd = JSON.parse(localStorage.getItem("speakup-teacher-checklist-v1") || "null");
        if (cd && cd.assessments && cd.days) data.checklist = cd;
        window.SL_DRAFT_PREVIEW = true;
      }
    } catch (e) {}
    window.SL_DATA = data;
    var dev = !!(B && B.preview);
    // ?date= shows another day: teacher view only on the student site; anyone on the development preview.
    if ((teacher || dev) && window.SLSchedule) preview = SLSchedule.setPreviewDate(params.get("date"));
    if (dev) previewBar(preview);
    if (window.SL_DRAFT_PREVIEW) banner("Teacher preview: showing your unpublished drafts on this browser only. Students do not see them until you export and commit the files.");
    if (preview && !dev) banner("Teacher preview: showing the site as it will look on " + preview + ". Remove ?date= from the address to return to today.");
    runPageScripts();
  }).catch(function (err) {
    console.error("Speak Up could not load its course data:", err);
    document.documentElement.removeAttribute("data-sl-booting");   // Dec 11: show the page (and this message) again
    banner("The course data didn’t load. Check your internet connection and refresh the page. / Los datos del curso no se cargaron. Revisa tu conexión a internet y vuelve a cargar la página.", "alert");
  });
  });
  }, function (err) { halt(err instanceof Halt ? err.code : "unexpected"); });

  /** The saved light/dark choice. TA6.3.1: the <head> script no longer reads storage on a preview or local copy (isolation
      isn't established that early), so the choice is applied here, after isolation and before the page's scripts. */
  function applyTheme() {
    try { var t = localStorage.getItem("speakup-theme"); if (t === "light" || t === "dark") document.documentElement.dataset.theme = t; } catch (e) {}
  }

  /** TA6.3.1: stop startup. An accessible, bilingual message with Try again; the course never starts, nothing is stored and
      nothing in browser storage is read, changed or cleared. Both languages are shown because the saved language choice
      can't be read safely. The Spanish is a machine draft, on the fluent-review list. */
  function halt(code) {
    console.error("Speaking Lab preview stopped before startup: " + code);
    document.documentElement.setAttribute("data-sl-halt", code);
    var show = function () {
      if (document.getElementById("slHalt")) return;
      var css = document.createElement("style");
      css.textContent = "body>:not(#slHalt){display:none!important}#slHalt{max-width:40rem;margin:12vh 16px;padding:24px;font:17px/1.5 system-ui,sans-serif;color:#172238;background:#fff;border:2px solid #7A2E0E;border-radius:12px}" +
        "#slHalt h1,#slHalt h2,#slHalt p{color:#172238!important;-webkit-text-fill-color:#172238!important;opacity:1!important;text-shadow:none!important}#slHalt h1{font-size:22px;margin:0 0 8px}#slHalt h2{font-size:19px;margin:20px 0 8px}#slHalt p{margin:0 0 8px}#slHalt button{font:inherit;font-weight:700;min-height:44px;padding:8px 18px;margin-top:12px;border-radius:8px;border:0;background:#14666C;color:#fff;cursor:pointer}#slHalt button:focus-visible{outline:3px solid #172238;outline-offset:2px}#slHalt .code{font-size:14px;color:#4a5468}@media (min-width:44rem){#slHalt{margin:12vh auto}}";
      document.head.appendChild(css);
      var box = document.createElement("main"); box.id = "slHalt"; box.setAttribute("role", "alert"); box.setAttribute("aria-labelledby", "slHaltH"); box.setAttribute("data-notr", "");
      box.innerHTML =
        '<div lang="en"><h1 id="slHaltH" tabindex="-1">The development preview couldn’t start safely</h1>' +
        "<p>To protect saved progress, the preview stopped before opening the course. Nothing was changed.</p>" +
        "<p>Check your internet connection, then try again. If this keeps happening, tell Mr. Bennett.</p></div>" +
        '<div lang="es"><h2>La vista previa de desarrollo no pudo iniciarse de forma segura</h2>' +
        "<p>Para proteger el progreso guardado, la vista previa se detuvo antes de abrir el curso. No se cambió nada.</p>" +
        "<p>Revisa tu conexión a internet e inténtalo de nuevo. Si sigue ocurriendo, avísale al Sr. Bennett.</p></div>" +
        '<button type="button" id="slHaltRetry">Try again / Intentar de nuevo</button>' +
        '<p class="code">Code / Código: <span id="slHaltCode"></span></p>';
      document.body.insertBefore(box, document.body.firstChild);
      document.getElementById("slHaltCode").textContent = code;
      document.getElementById("slHaltRetry").addEventListener("click", function () { var fresh = new URL(location.href); fresh.searchParams.set("v", String(Date.now())); location.replace(fresh.href); });
      document.title = "Preview stopped · Vista previa detenida";
      document.getElementById("slHaltH").focus();
    };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  }

  /** The Development Preview bar: always visible on the preview build, never on the student site.
      TA6.2f §4–5 (Dec 3, 2026): bilingual (it follows the page language: «Vista previa de desarrollo»; Spanish pending fluent
      review) and compact: one short line on a laptop; on a narrow screen the controls fold behind a "Preview tools" button,
      so the bar stays about 40 px tall. The floating "DEV PREVIEW" tag is gone: it covered lesson text on phones; the page
      title says [Preview] instead. */
  function previewBar(day) {
    var TX = {
      label: ["DEVELOPMENT PREVIEW", "VISTA PREVIA DE DESARROLLO"],
      note: ["Not the student site.", "No es el sitio de estudiantes."],
      full: ["Not the student site. Progress here is saved separately. ", "No es el sitio de estudiantes. El progreso aquí se guarda por separado. "],   // Module 1 beta: "all six units are open" no longer applies
      beta: ["All six modules · review", "Los seis módulos · revisión"],   // Dec 13, 2026: all-six review scope (was "Module 1 beta", Mr. Bennett, Dec 9)
      viewing: [day ? "Viewing " + day + "." : "", day ? "Fecha mostrada: " + day + "." : ""],   // shown only for another day (?date=)
      date: ["View date ", "Ver fecha "], reset: ["Clear preview progress", "Borrar progreso"],
      tools: ["Tools", "Herramientas"], local: ["Build: local copy", "Compilación: copia local"], build: ["Build ", "Compilación "]
    };
    var es = function () { var l = document.documentElement.lang || ""; if (!l) { try { l = localStorage.getItem("slpreview:speakup-lang") || ""; } catch (e) {} } return l.indexOf("es") === 0; };
    var t = function (k) { return TX[k][es() ? 1 : 0]; };
    var bar = document.createElement("div");
    bar.id = "slPreviewBar"; bar.setAttribute("role", "region"); bar.setAttribute("data-notr", "");
    var css = document.createElement("style");
    css.textContent = "#slPreviewBar{position:relative;z-index:9999;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:center;margin:0;padding:4px 12px;background:#7A2E0E;color:#fff;font:600 13px/1.35 system-ui,sans-serif}" +
      "#slPreviewBar button,#slPreviewBar input{font:inherit;min-height:28px}#slPreviewBar .pv-btn{padding:2px 10px;border-radius:6px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}" +
      "#slPreviewBar .pv-tools{display:inline-flex;flex-wrap:wrap;gap:4px 12px;align-items:center}#slPreviewBar .pv-toggle{display:none}#slPreviewBar .pv-build2{display:none;font-weight:400}" +
      "@media (max-width:899px){#slPreviewBar .pv-toggle{display:inline-block}#slPreviewBar .pv-tools{display:none;width:100%;justify-content:center}#slPreviewBar.is-open .pv-tools{display:inline-flex}#slPreviewBar .pv-note{display:none}#slPreviewBar>#slPreviewBuild{display:none}#slPreviewBar .pv-build2{display:inline}}";
    document.head.appendChild(css);
    var label = document.createElement("strong");
    var betaLabel = document.createElement("strong"); betaLabel.id = "slBetaLabel"; betaLabel.style.cssText = "padding:1px 8px;border-radius:999px;background:#fff;color:#7A2E0E";
    var ver = document.createElement("span"); ver.id = "slPreviewBuild"; ver.style.fontWeight = "400";
    var bi = window.SLBuild && window.SLBuild.build;
    var note = document.createElement("span"); note.className = "pv-note"; note.style.fontWeight = "400";
    var toggle = document.createElement("button"); toggle.type = "button"; toggle.className = "pv-btn pv-toggle"; toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-controls", "slPreviewTools");
    toggle.addEventListener("click", function () { var o = !bar.classList.contains("is-open"); bar.classList.toggle("is-open", o); toggle.setAttribute("aria-expanded", String(o)); });
    var tools = document.createElement("span"); tools.className = "pv-tools"; tools.id = "slPreviewTools";
    var form = document.createElement("label"); form.style.cssText = "display:inline-flex;gap:6px;align-items:center";
    var ftxt = document.createElement("span");
    var inp = document.createElement("input"); inp.type = "date"; inp.value = day || ""; inp.style.cssText = "padding:2px 6px;border-radius:6px;border:0";
    inp.addEventListener("change", function () { var u = new URL(location.href); if (inp.value) u.searchParams.set("date", inp.value); else u.searchParams.delete("date"); location.href = u.toString(); });
    form.appendChild(ftxt); form.appendChild(inp);
    var reset = document.createElement("button"); reset.type = "button"; reset.className = "pv-btn"; reset.setAttribute("data-pv-reset", "");
    reset.addEventListener("click", function () { try { localStorage.clear(); for(let i=sessionStorage.length-1;i>=0;i--){let k=sessionStorage.key(i);if(k?.startsWith("slpreview:"))sessionStorage.removeItem(k)} localStorage.setItem("migrated79","1"); } catch (e) {} location.reload(); }); // preview keys only (js/build.js)
    // Nov 28 (D4): a live region for preview notices (Canvas safeguard); always visible.
    var msg = document.createElement("span"); msg.id = "slPreviewMsg"; msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite"); msg.style.fontWeight = "700";
    var ver2 = document.createElement("span"); ver2.className = "pv-build2";   // the build, inside the folded tools on a phone
    tools.appendChild(ver2); tools.appendChild(form); tools.appendChild(reset);
    bar.appendChild(label); bar.appendChild(betaLabel); bar.appendChild(ver); bar.appendChild(note); bar.appendChild(toggle); bar.appendChild(tools); bar.appendChild(msg);
    function texts() {
      var e = es();
      bar.setAttribute("lang", e ? "es" : "en"); bar.setAttribute("aria-label", e ? "Vista previa de desarrollo" : "Development Preview");
      label.textContent = t("label"); betaLabel.textContent = t("beta");
      ver.textContent = bi ? t("build") + [bi.tag, bi.commit, bi.date].filter(Boolean).join(" · ") : t("local"); ver2.textContent = ver.textContent;
      note.textContent = (t("note") + " " + t("viewing")).trim(); note.title = t("full") + t("viewing");
      toggle.textContent = t("tools"); ftxt.textContent = t("date"); reset.textContent = t("reset");
    }
    texts();
    try { new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
    document.body.insertBefore(bar, document.body.firstChild);
    document.title = "[Preview] " + document.title;
  }
})();
