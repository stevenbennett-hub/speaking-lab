/* Speak Up | The Speaking Lab — student experience (Speaking Lab 2.0).
   Routes (hash):  #/  dashboard (or the entrance on a first visit) · #/start  entrance
                   #/unit/N  the unit, opening on today's Daily Learning Dashboard
                   #/unit/N/lessons  archive · #/unit/N/day/YYYY-MM-DD  one past lesson
                   #/unit/N/guide  the unit's readings, assignment, rubric, checks · #/unit/N/labs  labs and studios
   Any other hash (#units, #unit-3, #lab-research, #final, …) shows the classic one-page course guide exactly as
   before, so every old link still works. Inside a unit, the existing unit guide (#units) and labs (#labs) are
   moved into the unit and back, so their tools, progress and Spanish keep working unchanged.
   Availability (locked units, future lessons) follows the district calendar in Central Time. It is a classroom
   guide, not security: anyone can read the public files or change their own browser. Runs after the page's
   scripts (see js/boot.js) and uses their globals: lang, level, classGroup, startDate, unitId, UNITS, … */
(function () {
  "use strict";
  const D = window.SL_DATA, S = window.SLSchedule, P = window.SLProgress;
  const K = { path: "speakup-path", support: "speakup-support", level: "speakup-support-level", group: "speakup-group", teacher: "speakup-teacher-ok", journalOk: "speakup-journal-ok", journal: "speakup-journal-v1" };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const es = () => lang === "es";
  const L = (en, sp) => (es() ? sp : en);
  const pick = o => (o ? (es() ? o.es || o.en : o.en) : "");
  const other = o => (o ? (es() ? o.en : o.es || "") : "");
  const h = s => esc(String(s == null ? "" : s));
  const pad = n => String(n).padStart(2, "0");
  const $id = id => document.getElementById(id);

  /* ---------- access (deterrents only) ---------- */
  function hash(kind, code) { let x = 0x811c9dc5; for (const b of new TextEncoder().encode(`speakup-${kind}:` + String(code).trim())) { x ^= b; x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16).padStart(8, "0"); }
  const teacherOn = () => false;   // Module 1 beta.3 (Dec 10, 2026): no teacher view in this build (no code hash shipped)
  window.SLAccess = { hash, teacherOn };
  /* Module availability (classroom pacing control, not security). A unit is open once its release time
     (Central Time) has passed; released units stay open for review. Teacher view opens future units too. */
  const releasedAt = id => S.unitReleaseAt(id, opts(group() || "odd"));
  const devPreview = () => !!(window.SLBuild && window.SLBuild.preview); // development preview build only (js/build.js)
  // TA1-12: in Master Tester Mode with "normal student restrictions" on, the preview follows the real release dates.
  const testerRestricted = () => !!(window.SLTester && window.SLTester.on() && window.SLTester.restricted());
  const released = id => (devPreview() && !testerRestricted()) || S.isOpen(releasedAt(id), now());
  const unitOpen = id => released(id) || teacherOn();

  /* ---------- pathway and supports ---------- */
  const path = () => { const p = get(K.path); return p === "hs" || p === "eld" || (p === "col" && colUnlocked()) ? p : null; };
  /* Language support preference (slice 9): guided | supported | independent. A learning preference the student can
     change anytime, never a proficiency level; progress is unaffected. Translations (speakup-support = "1") are always
     on for Guided and optional for the others. Earlier choices carry over: the "learning English" pathway starts on
     Guided; everyone else on Supported. Learning goals are the same at every level. */
  // C12 Phase D (Nov 27): four language-support levels, a default for how much support appears first, never a measured
  // English level. Stored values stay compatible: guided = 1 Understanding Together, supported = 2 Building Connections,
  // growing = 3 Growing Independence (new), independent = 4 Independent Application. Every support stays reachable at
  // every level, nothing changes the level automatically (only the student or the ELD pathway default), and SkillScore
  // never reads it.
  const SUPPORT_LEVELS = ["guided", "supported", "growing", "independent"];
  const supportLevel = () => { const v = get(K.level); return SUPPORT_LEVELS.includes(v) ? v : path() === "eld" ? "guided" : "supported"; };
  const supportsOn = () => supportLevel() === "guided" || get(K.support) === "1";
  const group = () => (classGroup === "odd" || classGroup === "even" ? classGroup : null);

  /* ---------- schedule helpers ---------- */
  const today = () => S.chicagoToday();
  const now = () => S.chicagoNow();
  const cal = () => D.calendar;
  const opts = g => ({ start: startDate, group: g, cal: cal(), units: D.units.units, journals: D.journals.journals, overrides: D.overrides });
  const weeks = () => S.courseWeeks(startDate, cal(), D.overrides);
  const unitById = id => D.units.units.find(u => u.id === id);
  const fmtLong = iso => parseD(iso).toLocaleDateString(es() ? "es-US" : "en-US", { weekday: "long", month: "long", day: "numeric" });
  const fmtShort = iso => parseD(iso).toLocaleDateString(es() ? "es-US" : "en-US", { weekday: "short", month: "short", day: "numeric" });
  const fmtAt = at => at ? `${fmtShort(at.slice(0, 10))}, ${fmtTime(at.slice(11))}` : "";
  function fmtTime(hm) { const [H, M] = hm.split(":").map(Number); return es() ? `${H}:${pad(M)}` : `${((H + 11) % 12) + 1}:${pad(M)} ${H < 12 ? "a.m." : "p.m."}`; }
  const lessonKey = (w, k) => `w${pad(w)}d${k + 1}`;

  function unitInfo(u) {
    const at = releasedAt(u.id), open = unitOpen(u.id), preview = open && !released(u.id);
    const pr = P.unit(u.id);
    const state = !open ? "locked" : pr.completed ? "completed" : pr.started ? "inprogress" : "available";
    return { u, at, open, preview, pr, state };
  }
  /** The unit students should be in now: today's course week, or the next class's week; null once the course ends. */
  function currentUnitId() {
    const v = weeks(), t = today();
    let w = S.courseWeekOf(t, v);
    if (w == null) { const next = [].concat(v.pre || [], ...v.weeks).find(d => d > t); if (!next) return null; w = S.courseWeekOf(next, v); }
    const u = S.unitOfWeek(D.units.units, w === 0 ? 1 : w); return u ? u.id : null;
  }

  /* ---------- icons (decorative; every state also has words) ---------- */
  const ICON = {
    lock: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M4 7V5a4 4 0 118 0v2h1v8H3V7zm2 0h4V5a2 2 0 10-4 0z"/></svg>',
    check: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M6.2 11.6L2.6 8l1.4-1.4 2.2 2.2L12 3l1.4 1.4z"/></svg>',
    half: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="currentColor" d="M8 1.8a6.2 6.2 0 010 12.4z"/></svg>',
    open: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    star: '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M8 1l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 11.8 3.8 14l.8-4.7L1.2 6l4.7-.7z"/></svg>',
    pen: '<svg aria-hidden="true" viewBox="0 0 16 16" width="18" height="18"><path fill="currentColor" d="M11.5 1.5l3 3L5 14H2v-3zM10 4l2 2"/></svg>',
    people: '<svg aria-hidden="true" viewBox="0 0 16 16" width="18" height="18"><circle cx="5" cy="5" r="2.5" fill="currentColor"/><circle cx="11" cy="5" r="2.5" fill="currentColor"/><path fill="currentColor" d="M0 14c0-3 2.2-5 5-5s5 2 5 5zm8.5 0c0-1.6-.5-3-1.4-4 .9-.6 2.2-1 3.9-1 2.8 0 5 2 5 5z"/></svg>',
  };
  const STATE = {
    locked: { icon: "lock", en: "Locked", es: "Bloqueada" },
    available: { icon: "open", en: "Available", es: "Disponible" },
    inprogress: { icon: "half", en: "In progress", es: "En progreso" },
    completed: { icon: "check", en: "Completed", es: "Completada" },
  };

  /* ---------- shell ---------- */
  const root = document.createElement("div");
  root.id = "sl2"; root.hidden = true;
  const mainEl = document.querySelector("main");
  mainEl.parentNode.insertBefore(root, mainEl);
  const homes = {};
  const homeOf = id => { if (!homes[id]) { const el = $id(id); if (!el) return null; const mark = document.createComment(`sl2:${id}`); el.parentNode.insertBefore(mark, el); homes[id] = { el, mark }; } return homes[id]; };
  ["units", "labs"].forEach(homeOf);
  /** Slice 12: show an existing classic section (labs, videos, speeches, rubrics, …) inside an application view.
      The same element moves in and back out (a marker comment keeps its place), so nothing is copied and every
      lab keeps its own code and storage. */
  function host(id, slot) { const hm = homeOf(id); if (!hm || !slot) return null; hm.el.setAttribute("data-tr", ""); slot.appendChild(hm.el); return hm.el; }
  const putHome = () => Object.values(homes).forEach(({ el, mark }) => { if (el.parentNode !== mark.parentNode || el.previousSibling !== mark) mark.parentNode.insertBefore(el, mark.nextSibling); });
  const skip = document.querySelector("a.skip");

  let route = null, lastV2 = "#/", pendingLab = null, soundNav = false, booted = false;
  const openUnitIds = () => D.units.units.filter(u => released(u.id)).map(u => u.id); // released for everyone (not teacher-only previews)
  const EXTRA = {}; // routes added by other scripts (js/teacher.js): name → { view(route) → html, after(route) }
  const isV2Hash = hs => hs === "" || hs === "#" || hs.startsWith("#/");
  function parse(hs) {
    const p = hs.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!p.length) return { name: path() ? "home" : "start" };
    if (p[0] === "start") return { name: "start" };
    if (p[0] === "achievements") return { name: "achievements" };
    if (p[0] === "modules") return { name: "modules" };     // TA6.2 header: My Modules
    if (p[0] === "progress") return { name: "progress" };   // TA6.2 header: My Progress (My Achievements and My Learning Journey)
    if (p[0] === "today") return { name: "today" };
    if (EXTRA[p[0]]) return { name: p[0], args: p.slice(1) };
    if (p[0] === "unit" && /^[1-6]$/.test(p[1] || "")) {
      const id = Number(p[1]);
      if (p[2] === "lessons") return { name: "unit", id, tab: "lessons" };
      if (p[2] === "guide") return { name: "unit", id, tab: "guide" };
      if (p[2] === "labs") return { name: "unit", id, tab: "labs" };
      if (p[2] === "day" && /^\d{4}-\d{2}-\d{2}$/.test(p[3] || "")) return { name: "unit", id, tab: "today", day: p[3] };
      // TA6.2 walkthrough (Mr. Bennett, Dec 2, 23:03): choosing a module enters its Guided Learning workspace (moduleEnter);
      // the former "Today" tab stays reachable at #/unit/N/today for old links. The header's Today owns today's class.
      if (p[2] === "today") return { name: "unit", id, tab: "today" };
      return { name: "unit", id, tab: "enter" };
    }
    return { name: "home" };
  }
  const LAB_ID = { "lab-research": "rlab", "outline-builder": "obuild", "lab-persuasion": "plab", "lab-model": "mlab", "lab-body-language": "nvlab", "lab-nonverbal": "nvclab", "lab-group": "glab", "lab-impromptu": "implab", "lab-story": "storylab", "lab-audience": "audlab", "lab-listening": "listenlab" };
  const LAB_HASH = { "lab-research": 1, "outline-builder": 1, "lab-persuasion": 1, "lab-model": 1, "lab-body-language": 1, "lab-nonverbal": 1, "lab-group": 1, "lab-impromptu": 1, "lab-story": 1, "lab-audience": 1, "lab-listening": 1, "listening-refresher": 1, "audience-refresher": 1 };

  const IN_APP = { top: "#/course", main: "#/course", map: "#/course/overview", about: "#/course/overview", units: "#/", dates: "#/resources/dates", pacing: "#/resources/pacing", rubrics: "#/resources/rubrics", videos: "#/resources/videos", speeches: "#/resources/speeches", resources: "#/resources/textbook", references: "#/resources/research", labs: "#/labs" };
  function go() {
    const hs = location.hash;
    if (!isV2Hash(hs)) {
      const tgt = hs.length > 1 && document.getElementById(decodeURIComponent(hs.slice(1)));
      // An in-page link or a lab link while inside a unit stays inside the unit.
      if (route && route.name === "unit" && !root.hidden && (tgt && root.contains(tgt) || LAB_HASH[hs.slice(1)])) {
        if (LAB_HASH[hs.slice(1)] && route.tab !== "labs") { route.tab = "labs"; draw(); }
        return;
      }
      // Slice 12: an in-page link inside a hosted section (Learning Labs, Resources) stays in the application view;
      // a lab link from any other application view opens that lab in Learning Labs instead of the classic page.
      if (route && !root.hidden && tgt && root.contains(tgt) && !homes[tgt.id]) return; // a whole section (#labs, #videos…) still opens the classic page
      if (route && !root.hidden && LAB_HASH[hs.slice(1)] && LAB_ID[hs.slice(1)]) { location.replace(`#/labs/${LAB_ID[hs.slice(1)]}`); return; }
      // RC2: a link to a whole classic section, clicked inside the application, opens its application destination.
      // A bookmark or an address typed in (no application view on screen yet) still opens the classic page.
      const inApp = IN_APP[hs.slice(1)] || (/^unit-[1-6]$/.test(hs.slice(1)) ? `#/unit/${hs.slice(6)}` : null);
      if (route && !root.hidden && inApp) { location.replace(inApp); return; }
      classic(); return;
    }
    lastV2 = hs || "#/";
    route = parse(hs);
    if (route.name === "today") { const to = todayTarget(); if (to) { location.replace(to); return; } }
    if (soundNav) { soundNav = false; if (window.SLSound) SLSound.cue("ui"); }
    // Slice 12 refinement: the unlock sound, once, when a student deliberately opens a newly available unit (never on load).
    if (window.SLSound && (route.name === "unit" || route.name === "today") && unitOpen(route.id)) SLSound.unitOpened(route.id, openUnitIds(), booted);
    booted = true;
    draw(true);
  }
  /** "Today's Lesson": the student's current scheduled lesson. First-time students choose a pathway first (then come
      back here); the unit's Today tab asks for the class periods if needed, then shows the lesson for today (or the next
      class) from the calendar, the odd/even group, release dates, overrides and any ?date= preview. Returns the hash to
      open, or null to show the pathway choice. */
  let afterStart = null;
  function todayTarget() {
    if (!path()) { afterStart = "#/today"; route = { name: "start" }; return null; }
    const cur = currentUnitId();
    // Slice 12: Today's Lesson is its own application view (#/today) for the current unit; My Course when none is open.
    if (cur && unitOpen(cur)) { route = { name: "today", id: cur }; return null; }
    return "#/";
  }
  function classic() {
    const wasUnit = route && route.name === "unit";
    route = null; putHome(); root.hidden = true; mainEl.hidden = false;
    if (wasUnit) renderUnit();
    if (skip) skip.setAttribute("href", "#main");
    markNav(false);
    document.body.classList.remove("sl2-on");
  }

  /* ---------- draw ---------- */
  function draw(focus) {
    if (!route) return;
    if (route.name === "home" && !path()) route = { name: "start" };
    putHome();
    mainEl.hidden = true; root.hidden = false; document.body.classList.add("sl2-on");
    if (skip) skip.setAttribute("href", "#sl2-main");
    markNav(true);
    root.innerHTML = EXTRA[route.name] ? EXTRA[route.name].view(route) : route.name === "start" ? viewStart() : route.name === "today" ? viewTodayPage() : route.name === "unit" ? viewUnit() : route.name === "achievements" || route.name === "progress" ? viewAchievements() : route.name === "modules" ? viewModules() : viewHome();
    moduleIdentity();   // TA6.2: module identity (accent, tint and a named motif) for module views only; neutral elsewhere
    if (EXTRA[route.name] && EXTRA[route.name].after) EXTRA[route.name].after(route);
    if (route.name === "unit") mountUnitParts();
    if (route.name === "unit" && route.tab === "enter") moduleEnter(route.id);
    // C12 Phase B: My Learning Journey (SkillScore and lesson badges) on My Achievements, filled by js/skillscore.js.
    if ((route.name === "achievements" || route.name === "progress") && window.SLSkill && SLSkill.ui && SLSkill.ui.journey) SLSkill.ui.journey(lang);
    // Finding 025: the Communication Growth card (completion date only; never reflection answers).
    if ((route.name === "achievements" || route.name === "progress") && window.SLReflect && SLReflect.data()) { const rs = document.getElementById("rf-ach-slot"); if (rs) rs.innerHTML = SLReflect.achievementsCard(); }
    if (route.name === "modules" && window.SLCourse) SLCourse.afterHome();   // TA6.2: the course welcome now opens My Modules
    if (route.name === "home") dashFill();
    if (window.SLGuided && SLGuided.mount) SLGuided.mount(root); // L5: fills the Guided Learning steps, if this view has a lesson
    if (focus) { const hd = root.querySelector("h1"); if (hd) { hd.tabIndex = -1; hd.focus({ preventScroll: true }); } window.scrollTo(0, 0); }
  }
  /* TA6.2 (Mr. Bennett, Dec 2, 15:41–15:45 and 16:51): module visual identities. Colors are the central CSS tokens
     (--m1…--m6 in css/app.css, light and dark); this only names the module whose view is on screen and adds its words,
     so identity is never carried by color alone. The dashboard, Teacher Workspace, onboarding and life-skills views
     stay neutral (no data-module). Motif names in Spanish are proposals pending fluent review. */
  const MOTIF = { 1: ["Connection", "Conexión", "◎"], 2: ["Discovery", "Descubrimiento", "⌕"], 3: ["Understanding", "Comprensión", "◇"], 4: ["Application", "Aplicación", "▲"], 5: ["Story", "Historia", "❝"], 6: ["Advocacy", "Defensa de ideas", "➚"] };
  function moduleOfHash(h) {
    const m = /^#\/(?:unit\/(\d)|concept\/u(\d)-|review\/u(\d)\b)/.exec(h || "");
    return m ? +(m[1] || m[2] || m[3]) : null;
  }
  function moduleIdentity() {
    const cm = root.querySelector("#sl2-main.cm-page[data-module]");   // Today's class meeting (#/today) names its module
    const n = moduleOfHash(location.hash) || (cm ? +cm.getAttribute("data-module") : null);
    if (n && MOTIF[n]) root.setAttribute("data-module", String(n)); else root.removeAttribute("data-module");
    if (!n || !MOTIF[n]) return;
    const main = root.querySelector("#sl2-main"); if (!main || main.querySelector(".mod-band") || main.classList.contains("sl2-unit") && !main.classList.contains("cm-page")) return;
    const u = unitById(n), t = u ? trText(u.title) : "";
    main.insertAdjacentHTML("afterbegin", `<p class="mod-band" data-mod-band="${n}"><span class="mod-band-ic" aria-hidden="true">${MOTIF[n][2]}</span><span class="mod-band-n">${L("Module", "Módulo")} ${n}</span><span class="mod-band-t">${h(t)}</span><span class="mod-band-m">${L(MOTIF[n][0], MOTIF[n][1])}</span></p>`);
  }
  /** In the student view, "My course" is the current header link. */
  function markNav(on) {
    // Today's Lesson while in a unit's Today tab, My Achievements on that page, Lesson Manager for teacher pages, else My Course.
    // TA6.2 (Mr. Bennett, Dec 2, 14:56 and 16:51): student destinations. Today = the dashboard and the class meeting; My Modules =
    // modules, lessons, reviews; My Progress = achievements and the learning journey; Calendar = class schedule; Resources = labs catalog,
    // Theory Library, Speaking Way and the rest. Old addresses keep working and light up their new home.
    const r = route || {}, NAVR = { home: "#/", start: "#/", today: "#/", modules: "#/modules", unit: "#/modules", concept: "#/modules", review: "#/modules", apply: "#/modules", progress: "#/progress", achievements: "#/progress", portfolio: "#/progress", certificate: "#/progress", calendar: "#/calendar", labs: "#/resources", resources: "#/resources", preferences: "#/preferences", btp: "#/resources", ai: "#/resources", research: "#/resources", theory: "#/resources", "speaking-way": "#/resources", course: "#/resources", wyandotte: "#/resources", extended: "#/resources" };
    const cur = !on ? null : r.name === "unit" && r.tab === "today" && !r.day ? "#/" : NAVR[r.name] || (EXTRA[r.name] && ["teacher", "present", "sub", "demo"].includes(r.name) ? "#/teacher" : "#/");
    document.querySelectorAll("header nav.links a, header a.navteacher, header a.prefbtn").forEach(a => { if (on && a.getAttribute("href") === cur) a.setAttribute("aria-current", "page"); else if (on || a.getAttribute("aria-current") === "page") a.removeAttribute("aria-current"); });
  }
  const NAV = { "#/": ["Today", "Hoy"], "#/modules": ["My Modules", "Mis módulos"], "#/progress": ["My Progress", "Mi progreso"], "#/resources": ["Resources", "Recursos"] };   // TA6.2 header (D8 labels; Spanish pending fluent review)
  const navLabel = () => {
    const nav = document.querySelector("header nav.links"); if (!nav) return;
    // Teacher view adds the Lesson Manager (with the Instructor Playbook) to the header; students never see it.
    // It sits beside Preferences, apart from the student navigation.
    let tm = document.querySelector('header a.navteacher'); const util = document.querySelector("header .prefbtn");
    if (teacherOn() && !tm && util) { tm = document.createElement("a"); tm.href = "#/teacher"; tm.className = "themesw navteacher"; tm.setAttribute("data-notr", ""); util.parentNode.insertBefore(tm, util); }
    else if (!teacherOn() && tm) tm.remove();
    if (tm) tm.textContent = L("Teacher tools", "Herramientas del maestro");
    Object.entries(NAV).forEach(([hr, t]) => { const a = nav.querySelector(`:scope > a[href="${hr}"]`); if (a) { a.setAttribute("data-notr", ""); a.textContent = L(t[0], t[1]); } });
    const pb = document.querySelector("header .prefbtn span"); if (pb) pb.textContent = L("Preferences", "Preferencias");
  };
  const refresh = () => { navLabel(); if (route && !root.hidden) { const y = window.scrollY; draw(false); window.scrollTo(0, y); } };

  const dot = x => (/\.$/.test(x) ? x : x + ".");
  const teacherNote = at => `<p class="sl2-teachnote" role="note">${L(`Teacher view: students cannot open this module until ${dot(fmtAt(at))}`, `Vista del maestro: los estudiantes no pueden abrir este módulo hasta el ${dot(fmtAt(at))}`)}</p>`;
  /** The notice shown instead of an unreleased unit's lessons, in the student view and the classic guide. */
  function lockedNotice(id) {
    const cur = currentUnitId();
    return `<div class="sl2-card sl2-locked" data-notr><p>${ICON.lock} <b>${L(`Module ${id} is not open yet.`, `El Módulo ${id} todavía no está abierto.`)}</b> ${L(`It opens ${fmtAt(releasedAt(id))} (Central Time). Released modules stay open for review.`, `Se abre el ${fmtAt(releasedAt(id))} (hora del centro). Los módulos ya abiertos siguen disponibles para repasar.`)}</p>
      <p>${L("Vocabulary, practice labs, research resources and the rubrics stay available.", "El vocabulario, los laboratorios de práctica, los recursos de investigación y las rúbricas siguen disponibles.")}</p>
      ${cur && unitOpen(cur) ? `<p><a class="btn" href="#/unit/${cur}">${L(`Go to the current module (Module ${cur})`, `Ir al módulo actual (Módulo ${cur})`)}</a></p>` : `<p><a class="btn" href="#/">${L("My course", "Mi curso")}</a></p>`}</div>`;
  }

  /* ---------- entrance: three pathways ---------- */
  function viewStart() {
    const colOk = COL_ENABLED;
    const tile = (p, title, sub, body, extra) => `<button type="button" class="sl2-path${p === "col" ? " is-locked" : ""}" data-sl2-path="${p}"${p === "col" && !colOk ? ' aria-describedby="sl2-colnote"' : ""}>
        <span class="sl2-path-t">${title}</span><span class="sl2-path-s">${sub}</span><span class="sl2-path-b">${body}</span>${extra || ""}</button>`;
    return `<div class="wrap sl2" data-notr id="sl2-main">
      <h1 class="sl2-h1">${L("Welcome to the Speaking Lab", "Te damos la bienvenida al Speaking Lab")}</h1>
      <p class="sl2-lead">${L("Choose how you will use the Speaking Lab. You can change this anytime.", "Elige cómo vas a usar el Speaking Lab. Puedes cambiarlo cuando quieras.")}</p>
      <div class="sl2-paths">
        ${tile("col", L("I am a college student", "Soy estudiante universitario"), L("College Public Speaking", "College Public Speaking"),
          L("Instructor authorization required.", "Se requiere autorización del maestro."),
          `<span class="sl2-lockline">${ICON.lock} <span id="sl2-colnote">${colOk ? L("Teacher code required", "Se necesita el código del maestro") : L("Not offered at this time", "No se ofrece en este momento")}</span></span>`)}
        ${tile("hs", L("I am a speech student", "Soy estudiante de oratoria"), L("High School Speech", "Oratoria de preparatoria"),
          L("Six modules, one clear lesson each day, and practice labs for every speech.", "Seis módulos, una lección clara cada día y laboratorios de práctica para cada discurso."))}
        ${tile("eld", L("I am learning English", "Estoy aprendiendo inglés"), L("High School Speech with language supports", "Oratoria de preparatoria con apoyos de idioma"),
          L("The same course and goals, with vocabulary, sentence starters and English–Spanish side by side.", "El mismo curso y las mismas metas, con vocabulario, inicios de oración e inglés y español lado a lado."))}
      </div>
      <p class="sl2-note">${L("Choosing the college pathway does not enroll you in a college course or award college credit.", "Elegir el nivel universitario no te inscribe en un curso universitario ni otorga créditos universitarios.")}</p>
      <p class="sl2-foot"><a href="#/course">${L("Watch Mr. Bennett's welcome video and read the course essentials", "Ver el video de bienvenida del Sr. Bennett y leer lo esencial del curso")}</a>${window.SLFamilies && SLFamilies.on() ? ` · <a href="#/families" data-fam-link>${L("For Families", "Para las familias")}</a>` : ""}</p>
    </div>`;
  }
  function choosePath(p, btn, stay) {
    if (p === "col") { chooseLevel("col", btn); return; } // the existing gate decides; stays closed while college is off
    put(K.path, p); setLevel("hs");
    if (p === "eld") { put(K.support, "1"); if (!get(K.level)) put(K.level, "guided"); }
    if (stay) return; // Preferences: change the pathway without leaving the page
    const next = afterStart || "#/"; afterStart = null;
    if (next === "#/") { location.hash = next; if (route) { route = parse("#/"); draw(true); } }
    else if (location.hash === next) go(); else location.hash = next; // back to Today's Lesson
  }

  /* ---------- dashboard: six unit tiles ---------- */
  /* Unit identity marks: simple original line icons (decorative; the unit number and title are always written). */
  const UNIT_ART = {
    1: '<path d="M8 22c0-7 5-12 12-12s12 5 12 12" /><path d="M14 22c0-3.5 2.6-6 6-6s6 2.5 6 6" /><circle cx="20" cy="24" r="2.5" fill="currentColor"/>',
    2: '<circle cx="17" cy="17" r="8"/><path d="M23 23l8 8"/><path d="M13 17h8M17 13v8"/>',
    3: '<path d="M20 7a9 9 0 00-5 16.4V27h10v-3.6A9 9 0 0020 7z"/><path d="M16 31h8"/>',
    4: '<path d="M9 11h6v6H9zM17 14h14M9 21h6v6H9zM17 24h14"/>',
    5: '<path d="M8 10c4-2 8-2 12 1 4-3 8-3 12-1v20c-4-2-8-2-12 1-4-3-8-3-12-1z"/><path d="M20 11v20"/>',
    6: '<path d="M8 17v6h5l11 6V11l-11 6z"/><path d="M28 15a5 5 0 010 10"/>',
  };
  const unitArt = id => `<svg class="app-unitart" viewBox="0 0 40 40" width="44" height="44" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${UNIT_ART[id] || ""}</g></svg>`;
  /* TA6.2 dashboard (Today), from the TA6 plan §3 and prototype dashboard-v2.html (Mr. Bennett, Dec 2, 16:51): one dominant
     action chosen by rule (Start, Continue, or complete), what is still to do in the current module (direct links), and how
     the student is progressing. Modules, the course welcome and everything else live under My Modules and Resources. The
     dashboard stays neutral (no module theme). Nothing here stores anything. */
  function viewHome() {
    const cur = currentUnitId(), infos = D.units.units.map(unitInfo), g = group(), t = today();
    const p = path(), pname = p === "eld" ? L("Speech student, learning English", "Estudiante de oratoria que aprende inglés") : p === "col" ? "College Public Speaking" : L("High School Speech", "Oratoria de preparatoria");
    const curInfo = cur && infos.find(i => i.u.id === cur);
    let todayLine = "", classToday = false, nextDate = null;
    if (g) {
      const jf = S.journalFor(t, opts(g));
      classToday = jf.state === "today"; nextDate = jf.state === "next" ? jf.date : null;
      todayLine = jf.state === "today" ? L(`You have class today, ${fmtLong(t)}.`, `Hoy tienes clase, ${fmtLong(t)}.`)
        : jf.state === "next" ? L(`No class today for your periods. Next class: ${fmtLong(jf.date)}.`, `Hoy no hay clase para tus periodos. Próxima clase: ${fmtLong(jf.date)}.`)
        : L("The course is complete. You can review every module.", "El curso terminó. Puedes repasar todos los módulos.");
    }
    const lv = supportLevel(), open = curInfo && curInfo.open;
    const place = open && classToday && window.SLLearn && SLLearn.dayPlace ? SLLearn.dayPlace(t) : null;
    // Scout review (Dec 2, 23:07): before the class periods are chosen there is no schedule yet, so never say "No class today".
    const state = !g ? "nogroup" : !open ? "none" : !classToday ? "noclass" : !place ? "start" : place === "wrap" ? "done" : "continue";
    const main = state === "start" ? `<a class="btn primary dash-go" href="#/today" data-dash-main="start">${L("Start Today’s Learning", "Empezar el aprendizaje de hoy")} →</a>`
      : state === "continue" ? `<a class="btn primary dash-go" href="#/today" data-dash-main="continue">${L("Continue Today’s Learning", "Continuar el aprendizaje de hoy")} →</a>`
      : state === "done" ? `<p class="dash-done" data-dash-main="done">✓ ${L("Today’s Learning is complete", "El aprendizaje de hoy está completo")}</p><p><a class="btn" href="#/today">${L("Review today’s lesson", "Repasar la lección de hoy")}</a></p>`
      : state === "nogroup" ? `<p class="dash-line" data-dash-main="nogroup">${L("Use the buttons above to choose your class periods.", "Usa los botones de arriba para elegir tus periodos de clase.")}</p>`
      : state === "noclass" ? `<a class="btn primary dash-go" href="#/unit/${cur}/lessons" data-dash-main="noclass">${L(`Review Module ${cur}`, `Repasar el Módulo ${cur}`)} →</a>`
      : `<a class="btn primary dash-go" href="#/modules" data-dash-main="modules">${L("Open My Modules", "Abrir Mis módulos")} →</a>`;
    const u = curInfo ? curInfo.u : null;
    // TA6.2 (D4, authorized Dec 2, 16:51): required classroom onboarding. Until the Classroom Orientation is complete (or a
    // teacher's accommodation date), the dominant action is the orientation, shown one step at a time.
    const onb = window.SLLearn && SLLearn.orientOf && window.SLOrient && SLOrient.data() ? !!SLLearn.orientOf("u1-respectful-audience") : false;
    if (onb) return viewOnboarding(pname, lv);
    return `<div class="wrap sl2 app-view app-dash" data-notr id="sl2-main">
      <p class="app-eyebrow">${L("Today", "Hoy")} · ${h(fmtLong(t))}</p>
      <h1 class="sl2-h1">${L("Today’s Learning", "El aprendizaje de hoy")}</h1>
      <p class="sl2-meta">${h(pname)} · ${L("Language support", "Apoyo de idioma")}: <b>${es() ? SUPPORT_TXT[lv][0][1] : SUPPORT_TXT[lv][0][0]}</b> · <a href="#/preferences">${L("Change in Preferences", "Cambiar en Preferencias")}</a></p>
      ${groupBar()}
      <section class="dash-hero${u ? "" : " is-plain"}" aria-labelledby="dash-h"${u ? ` style="--acc: var(--m${u.id}, var(--app-teal))"` : ""}>
        <div class="dash-hero-txt">
          ${u ? `<p class="dash-kick">${L("Module", "Módulo")} ${u.id} · ${h(trText(u.title))}</p>` : ""}
          <h2 class="dash-h" id="dash-h">${state === "nogroup" ? L("Choose your class periods to see today’s learning plan.", "Elige tus periodos de clase para ver el plan de aprendizaje de hoy.") : state === "noclass" ? L("No class today", "Hoy no hay clase") : state === "none" ? L("Your modules", "Tus módulos") : L("Today’s class", "La clase de hoy")}</h2>
          ${todayLine ? `<p class="dash-line">${h(todayLine)}</p>` : ""}
          ${main}
        </div>
        ${u ? `<div class="dash-hero-art" aria-hidden="true">${unitArt(u.id)}</div>` : ""}
      </section>
      <div class="dash-grid">
        <section class="sl2-card dash-todo" aria-labelledby="dash-todo-h"><h2 class="sl2-h3" id="dash-todo-h">${u ? L(`Still to do in Module ${u.id}`, `Pendiente en el Módulo ${u.id}`) : L("Still to do", "Pendiente")}</h2>
          <ul class="dash-list" id="dash-todo" data-unit="${u ? u.id : ""}"><li class="sl2-small">${L("Checking your lessons…", "Revisando tus lecciones…")}</li></ul>
          <p class="sl2-small"><a href="#/modules">${L("See everything in My Modules", "Ver todo en Mis módulos")} →</a></p></section>
        <section class="sl2-card dash-prog" aria-labelledby="dash-prog-h"><h2 class="sl2-h3" id="dash-prog-h">${L("My progress", "Mi progreso")}</h2>
          <p class="dash-big" id="dash-count">${u ? "…" : "—"}</p>
          ${achLink()}
          <p class="sl2-small"><a href="#/progress">${L("Open My Progress", "Abrir Mi progreso")} →</a></p></section>
      </div>
      <p class="sl2-small">${L("Progress is saved only in this browser on this computer, and it is not your official grade. Opening a page never counts as mastery. Use Preferences to back up your work.", "El progreso se guarda solo en este navegador y en esta computadora, y no es tu calificación oficial. Abrir una página nunca cuenta como dominio. Usa Preferencias para hacer una copia de tu trabajo.")}</p>
      <p class="sl2-foot"><a href="#/modules">${L("My Modules", "Mis módulos")}</a> · <a href="#/resources">${L("Resources", "Recursos")}</a> · <a href="#/preferences">${L("Preferences", "Preferencias")}</a>${teacherOn() ? ` · <a href="#/teacher">${L("Teacher tools", "Herramientas del maestro")}</a>` : ""}</p>
    </div>`;
  }
  function viewOnboarding(pname, lv) {
    const O = window.SLOrient, J = O && O.journey ? O.journey(es()) : null, core = J ? J.core : 8, done = J ? J.coreDone : 0;
    const steps = [
      [L("Set up Speaking Lab", "Configura Speaking Lab"), L("Language, course and class periods", "Idioma, curso y periodos de clase"), !!group(), "#/start"],
      [L("Welcome and course essentials", "Bienvenida y lo esencial del curso"), L("Mr. Bennett’s welcome, what this course is about and how a class day works", "La bienvenida del Sr. Bennett, de qué trata el curso y cómo funciona un día de clase"), null, "#/course"],
      [L("Classroom Orientation", "Orientación de la clase"), L(`How our class works, then the Classroom Readiness situations (${done} of ${core} core situations)`, `Cómo funciona nuestra clase y luego las situaciones de Preparación para la clase (${done} de ${core} principales)`), false, `#/concept/${O ? O.LESSON : "u1-classroom-orientation"}`],
      [L("Classroom Ready", "Listo para la clase"), L("Then Today’s Learning and every open module are yours", "Después, el aprendizaje de hoy y todos los módulos abiertos son tuyos"), false, null]];
    return `<div class="wrap sl2 app-view app-dash app-onb" data-notr id="sl2-main">
      <p class="app-eyebrow">${L("Getting started", "Primeros pasos")}</p>
      <h1 class="sl2-h1">${L("Welcome to Speaking Lab", "Bienvenido a Speaking Lab")}</h1>
      <p class="sl2-meta">${h(pname)} · ${L("Language support", "Apoyo de idioma")}: <b>${es() ? SUPPORT_TXT[lv][0][1] : SUPPORT_TXT[lv][0][0]}</b> · <a href="#/preferences">${L("Change in Preferences", "Cambiar en Preferencias")}</a></p>
      ${groupBar()}
      <section class="dash-hero" aria-labelledby="dash-h">
        <div class="dash-hero-txt">
          <p class="dash-kick">${group() ? L("Step 3 of 4", "Paso 3 de 4") : L("Step 1 of 4", "Paso 1 de 4")}</p>
          <h2 class="dash-h" id="dash-h">${group() ? L("Start with the Classroom Orientation", "Empieza con la Orientación de la clase") : L("Choose your class periods to see today’s learning plan.", "Elige tus periodos de clase para ver el plan de aprendizaje de hoy.")}</h2>
          <p class="dash-line">${L("Everyone begins here. It is practice, never a grade, and you can try as often as you like. When the core situations are done, your lessons open.", "Todos empiezan aquí. Es práctica, nunca una calificación, y puedes intentarlo cuantas veces quieras. Cuando completes las situaciones principales, se abren tus lecciones.")}</p>
          <a class="btn primary dash-go" href="#/concept/${O ? O.LESSON : "u1-classroom-orientation"}" data-dash-main="orientation">${done ? L("Continue the Classroom Orientation", "Continuar la Orientación de la clase") : L("Start the Classroom Orientation", "Empezar la Orientación de la clase")} →</a>
        </div>
        <div class="dash-hero-art" aria-hidden="true"><span class="onb-compass">🧭</span></div>
      </section>
      <ol class="onb-steps">${steps.map((x, k) => `<li class="${x[2] ? "is-done" : k === 2 ? "is-now" : ""}"><span class="onb-n" aria-hidden="true">${x[2] ? "✓" : k + 1}</span><div><p class="onb-t">${x[3] && !x[2] ? `<a href="${x[3]}">${h(x[0])}</a>` : h(x[0])}${x[2] ? ` <span class="sr">${L("(done)", "(hecho)")}</span>` : ""}</p><p class="sl2-small">${h(x[1])}</p></div></li>`).join("")}</ol>
      <p class="sl2-small">${L("Resources, the Calendar and Preferences are always open.", "Los recursos, el calendario y las preferencias siempre están abiertos.")}</p>
      <p class="sl2-foot"><a href="#/resources">${L("Resources", "Recursos")}</a> · <a href="#/preferences">${L("Preferences", "Preferencias")}</a></p>
    </div>`;
  }
  /** Fills the dashboard's "still to do" and lesson count from the SkillScore records (lesson complete = SkillScore 80 or a
      teacher's authorization; the same fact everywhere). Reads only; links go straight to each lesson. */
  function dashFill() {
    const ul = $id("dash-todo"); if (!ul) return;
    const n = +ul.getAttribute("data-unit");
    // learn.js and skillscore.js load after the first draw: wait for them briefly, then draw once more so the main
    // button can follow the saved place (Start → Continue).
    if (!window.SLSkill || !window.SLLearn || !window.SLOrient) { if ((dashFill.n = (dashFill.n || 0) + 1) < 60) setTimeout(dashFill, 200); return; }
    if (window.SLOrient && SLOrient.loaded && !dashFill.orient) { dashFill.orient = true; SLOrient.loaded().then(() => { if (route && route.name === "home" && window.SLLearn && SLLearn.orientOf && SLLearn.orientOf("u1-respectful-audience") && !document.querySelector(".app-onb")) draw(false); }); }
    const mb = document.querySelector("[data-dash-main]");
    if (mb && window.SLLearn && SLLearn.dayPlace && !dashFill.again && mb.getAttribute("data-dash-main") === "start" && SLLearn.dayPlace(today())) { dashFill.again = true; draw(false); return; }
    if (!n || !window.SLSkill || !SLSkill.ready || !window.SLLearn || !SLLearn.moduleProgress) { ul.innerHTML = `<li>${L("Open My Modules to choose a lesson.", "Abre Mis módulos para elegir una lección.")}</li>`; return; }
    // TA6.2f §2 (Dec 3): the count and the list come from SLLearn.moduleProgress, the one definition shared with the module
    // sidebar and the course map (was: SkillScore lessons only, 8, while the sidebar listed all 10).
    SLLearn.moduleProgress(n, level === "col" ? "col" : "hs").then(R => {
      const ul2 = $id("dash-todo"); if (!ul2) return;
      const seen = R.lessons, left = seen.filter(r => !r.complete);
      const c2 = $id("dash-count"); if (c2) c2.innerHTML = L(`<b>${R.done}</b> of ${R.total} lessons complete`, `<b>${R.done}</b> de ${R.total} lecciones completas`);
      // G-2 (Dec 7, 2026): the orientation's requirement is the Readiness Lab's eight core situations. Spanish: machine draft.
      const need = r => r.requirement === "readiness" ? L("finish the eight core Readiness situations", "termina las ocho situaciones básicas de preparación")
        : r.requirement === "practice" ? L("answer every Quick Check question", "responde todas las preguntas de la verificación rápida")
        : r.requirement === "cards" ? L("finish the cards", "termina las tarjetas")
        : r.gate && r.gate.best ? L(`reach SkillScore 80 (best ${r.gate.best})`, `llega a SkillScore 80 (mejor: ${r.gate.best})`) : L("reach SkillScore 80", "llega a SkillScore 80");
      ul2.innerHTML = !seen.length ? `<li>${L("Lessons appear here when your module opens.", "Las lecciones aparecen aquí cuando se abre tu módulo.")}</li>`
        : !left.length ? `<li class="dash-ok">✓ ${L("Every lesson in this module is complete.", "Todas las lecciones de este módulo están completas.")}</li>`
        : left.slice(0, 3).map(r => `<li><a href="#/concept/${h(r.lesson)}">${h(r.L.title ? (es() && r.L.title.es ? r.L.title.es : r.L.title.en || r.L.title) : r.lesson)}</a><span class="sl2-small"> · ${need(r)}</span></li>`).join("") + (left.length > 3 ? `<li class="sl2-small">${L(`and ${left.length - 3} more`, `y ${left.length - 3} más`)}</li>` : "");
    }).catch(() => {});
  }
  /* TA6.2 My Modules: the six modules (Current Module, Open for Learning and Review, Opens [date]) and the course welcome. */
  function viewModules() {
    const cur = currentUnitId(), infos = D.units.units.map(unitInfo);
    return `<div class="wrap sl2 app-view app-modules" data-notr id="sl2-main">
      <p class="app-eyebrow">${L("Your learning journey", "Tu recorrido de aprendizaje")}</p>
      <h1 class="sl2-h1">${L("My Modules", "Mis módulos")}</h1>
      <p class="sl2-lead">${L("Six modules, five speeches and one voice: yours.", "Seis módulos, cinco discursos y una voz: la tuya.")}</p>
      <ol class="sl2-tiles app-grid">${infos.map(i => tile(i, i.u.id === cur)).join("")}</ol>
      ${window.SLCourse ? SLCourse.welcome() : ""}
      <p class="sl2-small">${L("Progress is saved only in this browser on this computer, and it is not your official grade. Opening a page never counts as mastery. Use Preferences to back up your work.", "El progreso se guarda solo en este navegador y en esta computadora, y no es tu calificación oficial. Abrir una página nunca cuenta como dominio. Usa Preferencias para hacer una copia de tu trabajo.")}</p>
      ${window.SLCourse ? SLCourse.feature() : ""}
      <p class="sl2-foot"><a href="#/course">${L("Welcome and course essentials", "Bienvenida y lo esencial del curso")}</a> · <a href="#/preferences">${L("Preferences", "Preferencias")}</a></p>
    </div>`;
  }
  function tile(i, isCur) {
    // TA6.1 (D8 labels): an open module reads "Open for Learning and Review" (never "Completed"), so opening it never
    // looks like finishing it; progress stays on its own line below. Locked modules keep "Opens [date]".
    const u = i.u, st = i.open ? { icon: "open", en: "Open for Learning and Review", es: "Disponible para aprender y repasar" } : STATE[i.state], title = trText(u.title), blurb = trText(u.blurb).replace(/\.\s/, ".\u0000").split("\u0000")[0]; /* RC9: no regex lookbehind (Safari before 16.4) */
    const pr = i.pr, prog = i.state === "locked" ? L(`Opens ${fmtAt(i.at)}`, `Se abre el ${fmtAt(i.at)}`)
      : pr.quizBest == null && pr.testBest == null ? L("Not started on this computer", "Sin empezar en esta computadora")
      : [pr.quizBest != null ? L(`Reading check ${pr.quizBest}%`, `Comprobación de lectura ${pr.quizBest}%`) : "", pr.testBest != null ? L(`Practice test ${pr.testBest}%`, `Examen de práctica ${pr.testBest}%`) : ""].filter(Boolean).join(" · ");
    const action = !i.open ? "" : `<a class="btn${isCur ? " primary" : ""} sl2-tile-go" href="#/unit/${u.id}" aria-label="${h((isCur ? L("Continue", "Continuar") : i.state === "completed" ? L("Review", "Repasar") : i.state === "inprogress" ? L("Continue", "Continuar") : L("Start", "Empezar")) + " " + L("Module", "Módulo") + " " + u.id + ": " + title)}">${isCur || i.state === "inprogress" ? L("Continue", "Continuar") : i.state === "completed" ? L("Review", "Repasar") : L("Start", "Empezar")}</a>`;
    const asg = u.assign && (u.assign[level === "col" ? "col" : "hs"] || u.assign.hs);
    const labsN = (UNIT_LABS[u.id] || []).length, badges = AC().badges.filter(b => (b.units || []).includes(u.id) && b.status === "active").length;
    return `<li class="sl2-tile app-unit is-${i.state}${isCur ? " is-current" : ""}" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}">
      <div class="app-unithead">${unitArt(u.id)}<p class="sl2-tile-n">${L("Module", "Módulo")} ${u.id} · ${L("Weeks", "Semanas")} ${u.weeks[0]}–${u.weeks[u.weeks.length - 1]}${isCur ? ` <span class="sl2-cur">${L("Current module", "Módulo actual")}</span>` : ""}</p></div>
      <h3 class="sl2-tile-t">${h(title)}</h3>
      <p class="sl2-tile-b">${h(blurb)}</p>
      ${asg ? `<p class="sl2-small app-asg"><b>${L("Speech", "Discurso")}:</b> ${h(trText(asg.name))}</p>` : ""}
      <p class="sl2-small">${L(`${labsN} practice labs`, `${labsN} laboratorios de práctica`)}${badges ? ` · ${L(`${badges} achievements`, `${badges} logros`)}` : ""}</p>
      <p class="sl2-state">${ICON[st.icon]} <span>${es() ? st.es : st.en}</span>${pr.mastered ? ` <span class="sl2-ach">${ICON.star} ${L("Reading check mastered", "Comprobación de lectura dominada")}</span>` : ""}</p>
      <p class="sl2-tile-p">${h(prog)}</p>
      ${action}
    </li>`;
  }
  const SUPPORT_TXT = {
    guided: [["Understanding Together", "Comprendiendo juntos"], ["English and Spanish side by side, vocabulary open, sentence frames and step-by-step help.", "Inglés y español lado a lado, vocabulario abierto, marcos de oración y ayuda paso a paso."]],
    supported: [["Building Connections", "Creando conexiones"], ["Key vocabulary with translations, sentence starters and language help open; Spanish side by side when you turn it on.", "Vocabulario clave con traducciones, inicios de oración y ayuda de idioma abiertos; español lado a lado cuando lo actives."]],
    growing: [["Growing Independence", "Creciendo en independencia"], ["Translations on vocabulary and sentence starters stay visible; the language-help panel starts folded. Open anything, anytime.", "Las traducciones del vocabulario y los inicios de oración siguen visibles; el panel de ayuda de idioma empieza cerrado. Abre lo que quieras, cuando quieras."]],
    independent: [["Independent Application", "Aplicación independiente"], ["Academic English first; every support stays one click away, folded until you open it.", "Primero el inglés académico; cada apoyo queda a un clic, cerrado hasta que lo abras."]],
  };
  let supFoldOpen = false; // keeps the compact panel open after a change (the page redraws)
  function supportToggle(compact) {
    const lv = supportLevel(), on = supportsOn();
    if (compact) return `<details class="sl2-supfold"${supFoldOpen ? " open" : ""}><summary>${L("Language support", "Apoyo de idioma")}: <b>${es() ? SUPPORT_TXT[lv][0][1] : SUPPORT_TXT[lv][0][0]}</b>${on && lv !== "guided" ? ` · ${L("Spanish on", "Inglés visible")}` : ""}</summary>${supportToggle(false)}</details>`;
    return `<fieldset class="sl2-support"><legend>${L("Language support", "Apoyo de idioma")}</legend>
      <div class="sl2-supopts">${SUPPORT_LEVELS.map(v => `<label title="${h(es() ? SUPPORT_TXT[v][1][1] : SUPPORT_TXT[v][1][0])}"><input type="radio" name="sl2-suplv" value="${v}" data-sl2-suplv${lv === v ? " checked" : ""}> ${es() ? SUPPORT_TXT[v][0][1] : SUPPORT_TXT[v][0][0]}</label>`).join("")}</div>
      <p class="sl2-small">${h(es() ? SUPPORT_TXT[lv][1][1] : SUPPORT_TXT[lv][1][0])}</p>
      <label class="sl2-suptr"><input type="checkbox" data-sl2-support ${on ? "checked" : ""} ${lv === "guided" ? "disabled" : ""}> ${L("Show Spanish next to English", "Mostrar el inglés junto al español")}</label>
      <p class="sl2-small">${L("A learning preference, not a language level. Change it anytime; your progress stays.", "Es una preferencia de aprendizaje, no un nivel de idioma. Cámbiala cuando quieras; tu progreso se conserva.")}</p>
      <p class="sl2-small">${L("Every level has the same goals and the same work. Narration, translation, vocabulary, accommodations and every other support stay available at every level, and using them never lowers your SkillScore.", "Todos los niveles tienen las mismas metas y el mismo trabajo. La narración, la traducción, el vocabulario, las adaptaciones y todos los demás apoyos siguen disponibles en cada nivel, y usarlos nunca baja tu SkillScore.")}</p></fieldset>`;
  }
  function groupBar() {
    const g = group();
    if (g) return `<p class="sl2-meta">${L("Your class:", "Tu clase:")} <b>${h(groupLabel(g, es()))}</b> (${h(es() ? GROUPS[g].d[1] : GROUPS[g].d[0])}${L(" + every other Wednesday", " + un miércoles sí y otro no")}) · <button type="button" class="linkbtn" data-sl2-grp="">${L("Change", "Cambiar")}</button></p>`;
    return `<div class="sl2-grp" role="group" aria-labelledby="sl2-grpq"><p id="sl2-grpq"><b>${L("Which class periods are you in?", "¿En qué periodos estás?")}</b> ${L("This sets your class days and your journal numbers.", "Esto define tus días de clase y los números de tu diario.")}</p>
      <button type="button" class="btn" data-sl2-grp="odd">${h(groupLabel("odd", es()))} · ${h(es() ? GROUPS.odd.d[1] : GROUPS.odd.d[0])}</button>
      <button type="button" class="btn" data-sl2-grp="even">${h(groupLabel("even", es()))} · ${h(es() ? GROUPS.even.d[1] : GROUPS.even.d[0])}</button></div>`;
  }

  /* ---------- unit environment ---------- */
  function viewUnit() {
    const u = unitById(route.id), i = unitInfo(u), title = trText(u.title);
    // TA6.2 walkthrough: Guided Learning first; the lessons archive, guide and labs are the module's secondary resources.
    const tabs = [["enter", L("Guided Learning", "Aprendizaje guiado"), ""], ["lessons", L("Lessons and journals", "Lecciones y diarios"), "/lessons"], ["guide", L("Module guide", "Guía del módulo"), "/guide"], ["labs", L("Labs and studios", "Laboratorios y estudios"), "/labs"]];
    const head = `<p class="sl2-back"><a href="#/">← ${L("All modules", "Todos los módulos")}</a></p>
      <p class="sl2-kicker">${L("Module", "Módulo")} ${u.id} · <span class="sl2-state-in">${ICON[STATE[i.state].icon]} ${es() ? STATE[i.state].es : STATE[i.state].en}</span></p>
      <h1 class="sl2-h1">${h(title)}</h1>${supportToggle(true)}${i.preview ? teacherNote(i.at) : ""}`;
    if (!i.open) return `<div class="wrap sl2 sl2-unit" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}" id="sl2-main" data-notr>${head}${lockedNotice(u.id)}</div>`;
    if (route.tab === "today") {
      // Nov 28: a class meeting in Guided Learning fills the view (see viewTodayPage); everything else keeps the unit tabs.
      const body = route.day ? viewDay(u, route.day, true) : viewToday(u);
      if (window.SLGuided && SLGuided.mode() === "guided" && body.includes('id="gl-root"')) return `<div class="wrap sl2 sl2-unit app-view cm-page" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}" id="sl2-main"><div data-notr>${i.preview ? teacherNote(i.at) : ""}${body}</div></div>`;
    }
    return `<div class="wrap sl2 sl2-unit${route.tab === "today" && !route.day ? " ds-today-entry" : ""}" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}" id="sl2-main">
      <div data-notr>${head}
      <nav class="sl2-tabs" aria-label="${L("Module sections", "Secciones del módulo")}">${tabs.map(([k, t, p]) => `<a href="#/unit/${u.id}${p}"${route.tab === k ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav></div>
      <div class="sl2-panel" id="sl2-panel">${route.tab === "enter" ? `<div data-notr id="mw-enter" data-unit="${u.id}"><p class="sl2-small">${L("Opening this module’s Guided Learning…", "Abriendo el aprendizaje guiado de este módulo…")}</p></div>` : route.tab === "today" ? `<div data-notr>${route.day ? viewDay(u, route.day, true) : viewToday(u)}</div>` : route.tab === "lessons" ? `<div data-notr>${viewArchive(u)}</div>` : route.tab === "labs" ? `<div data-notr>${viewStudios(u)}${Number(u.id)===6 ? '<p><a class="btn primary" href="media-detective.html?lang='+(es()?'es':'en')+'">'+L('Media Detective · Six investigations','Detective de medios · Seis investigaciones')+' →</a></p>' : ''}</div><div id="sl2-slot-labs"></div>` : `<div id="sl2-slot-units"></div>`}</div>
    </div>`;
  }
  /* TA6.2 walkthrough: opening a module. The lesson to open comes from SLLearn.moduleEntry (the unfinished lesson last
     worked on, else the next unfinished one, else the first); the URL is replaced, so Back returns to where the student
     chose the module. When the module has no Guided Learning lessons this viewer may open yet, say so plainly and offer
     the module's secondary resources: nothing is invented. Closed modules never reach here (viewUnit shows the date). */
  function moduleEnter(n, tries) {
    const box = $id("mw-enter"); if (!box) return;
    if (!window.SLLearn || !SLLearn.moduleEntry) { if ((tries || 0) < 60) setTimeout(() => moduleEnter(n, (tries || 0) + 1), 150); return; }
    SLLearn.moduleEntry(n).then(E => {
      if (!route || route.name !== "unit" || route.id !== n || route.tab !== "enter") return;
      if (E.lesson) { location.replace(`#/concept/${E.lesson}`); return; }
      const b2 = $id("mw-enter"); if (!b2) return;
      b2.innerHTML = `<div class="sl2-card mw-none" data-mw-none="${n}"><h2 class="sl2-h3">${L(`Guided Learning for Module ${n} is being prepared`, `El aprendizaje guiado del Módulo ${n} se está preparando`)}</h2>
        <p>${E.list.length ? L(`This module’s ${E.list.length} guided lessons are not available yet. Until then, use the module’s lessons and journals, its guide and its labs.`, `Las ${E.list.length} lecciones guiadas de este módulo todavía no están disponibles. Mientras tanto, usa las lecciones y diarios, la guía y los laboratorios del módulo.`)
          : L("This module has no guided lessons yet. Use its lessons and journals, its guide and its labs.", "Este módulo todavía no tiene lecciones guiadas. Usa sus lecciones y diarios, su guía y sus laboratorios.")}</p>
        <p class="sl2-btns"><a class="btn" href="#/unit/${n}/lessons">${L("Lessons and journals", "Lecciones y diarios")}</a> <a class="btn" href="#/unit/${n}/guide">${L("Module guide", "Guía del módulo")}</a> <a class="btn" href="#/unit/${n}/labs">${L("Labs and studios", "Laboratorios y estudios")}</a></p></div>`;
    });
  }
  /** Put the page's existing unit guide or labs into the unit, set to this unit. */
  function mountUnitParts() {
    const id = route.id, slot = $id(route.tab === "guide" ? "sl2-slot-units" : route.tab === "labs" ? "sl2-slot-labs" : "");
    if (!slot) return;
    if (unitId !== id || labAll || labExtra) { finalTab = false; unitId = id; labExtra = null; labAll = false; spAll = false; spExtra = null; rubricId = UNITS[id - 1].rubric; }
    renderTabs(); renderUnit();
    if (typeof renderLabUnit === "function") { renderLabUnit(); renderSpeechGrid(); renderSpeech(); }
    if (route.tab === "guide") {
      const unit = unitById(id), asg = unit && unit.assign && (unit.assign[level === "col" ? "col" : "hs"] || unit.assign.hs);
      if (asg && !slot.querySelector(".ag-project")) {
        const art = ["","","02-research-refined","03-informative-960","04-demonstration-refined","05-narrative-960","06-persuasive-960"][id];
        slot.insertAdjacentHTML("afterbegin", `<section class="ag-project sl2-card"><div><b>${window.SLLearn && SLLearn.projectLabels ? h(SLLearn.projectLabels().title) : L("Current module project","Proyecto del módulo actual")}</b><h2>${h(trText(asg.name))}</h2><p>${(asg.meta || []).map(x=>h(trText(x))).join(" · ")}</p></div>${art ? `<img alt="" src="media/module-art/module-${art}.webp">` : ""}</section>`);
      }
    }
    const el = homes[route.tab === "guide" ? "units" : "labs"].el; slot.appendChild(el);
    if (route.tab === "labs") { let cur = get("speakup-lab"); if (!labsVisible().includes(cur)) cur = labsVisible()[0]; if (cur) showLab(cur); }
    applyLang();
    if (route.tab === "labs" && pendingLab) { const id = pendingLab; pendingLab = null; openLab(id); }
  }
  function viewStudios(u) {
    const list = D.studios.experiences.filter(x => x.units.includes(u.id) && (x.audience === "all" || level === "col"));
    if (!list.length) return "";
    return `<h2 class="sl2-h2">${L("Featured experiences and studios", "Experiencias destacadas y estudios")}</h2><ul class="sl2-studios">${list.map(x => studioCard(x, u.id)).join("")}</ul>`;
  }
  function studioCard(x, uid) {
    const intro = x.introduces === uid && x.units.length > 1 ? ` <span class="sl2-pill">${L("Introduced in this module", "Se presenta en este módulo")}</span>` : "";
    const act = x.status !== "available" ? `<span class="sl2-soon">${L("Coming soon", "Próximamente")}</span>`
      : x.route ? `<a class="btn" href="${h(x.route)}">${L("Open", "Abrir")}<span class="sr"> ${h(pick(x.title))}</span></a>`
      : x.href ? `<a class="btn" href="${h(x.href + (x.href === "ad-detective.html" ? "?lang=" + (es() ? "es" : "en") : ""))}" target="_blank" rel="noopener">${L("Open", "Abrir")}<span class="sr"> ${h(pick(x.title))} ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a>`
      : x.lab ? `<button type="button" class="btn" data-sl2-lab="${h(x.lab)}">${L("Open", "Abrir")} ${h(es() ? LAB_NAMES[x.lab][1] : LAB_NAMES[x.lab][0])}</button>` : "";
    return `<li class="sl2-card sl2-studio${x.featured ? " is-featured" : ""}">${x.href === "ad-detective.html" ? '<img src="media/learn/u6-fallacies-ads/u6-fallacies-ads-c01-c1010.webp" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px" loading="lazy">' : ""}<h3>${h(pick(x.title))}${intro}</h3><p>${h(pick(x.blurb))}</p>${act}</li>`;
  }

  /* ---------- Daily Learning Dashboard ---------- */
  function viewToday(u) {
    const g = group();
    if (!g) return `<div class="sl2-card">${groupBar()}</div>`;
    const t = today(), jf = S.journalFor(t, opts(g));
    const past = S.meetings(opts(g)).filter(m => m.unit === u.id && m.date <= t);
    const last = past[past.length - 1];
    if (jf.state === "today" && jf.unit === u.id) return viewDay(u, t, false);
    // Not a class day for this unit right now: say so honestly, and point to the right place.
    let msg;
    if (jf.state === "done") msg = L("The course is complete. Your lessons and journals stay here for review.", "El curso terminó. Tus lecciones y diarios quedan aquí para repasar.");
    else if (jf.state === "today") msg = L(`Today's class is in Module ${jf.unit}.`, `La clase de hoy es del Módulo ${jf.unit}.`);
    else {
      const off = offReason(t), dow = parseD(t).getDay(), why = off ? (es() ? (REASON_ES[off] || off) : off) : dow === 0 || dow === 6 ? L("the weekend", "fin de semana") : L("not a class day for your periods", "no es día de clase para tus periodos");
      msg = L(`No class today (${why}). Next class: ${fmtLong(jf.date)}, Module ${jf.unit}. The lesson opens that morning at ${fmtTime(D.calendar.releaseTime)}.`, `Hoy no hay clase (${why}). Próxima clase: ${fmtLong(jf.date)}, Módulo ${jf.unit}. La lección se abre esa mañana a las ${fmtTime(D.calendar.releaseTime)}.`);
    }
    return `<div class="sl2-card sl2-status"><h2 class="sl2-h2">${L("Today", "Hoy")} · ${h(fmtLong(t))}</h2><p>${h(msg)}</p>
      <p>${jf.state === "today" && jf.unit !== u.id ? `<a class="btn primary" href="#/unit/${jf.unit}">${L(`Go to Module ${jf.unit}`, `Ir al Módulo ${jf.unit}`)}</a> ` : ""}${last ? `<a class="btn" href="#/unit/${u.id}/day/${last.date}">${L("Open the most recent lesson", "Abrir la lección más reciente")} (${h(fmtShort(last.date))})</a> ` : ""}<a class="btn" href="#/unit/${u.id}/lessons">${L("All lessons", "Todas las lecciones")}</a></p></div>
`;
  }
  /** Slice 12: Today's Lesson as its own view: the current unit's Today content (calendar, odd/even group, release
      dates, overrides, ?date= preview, journal numbering all come from viewToday/lessonModel, unchanged). */
  function viewTodayPage() {
    const u = unitById(route.id), i = unitInfo(u);
    // L6: when Guided Learning shows today's lesson, its compact task summary replaces the full checklist panel (one
    // checklist per view); the Full Lesson view, and days without a lesson, keep the panel.
    const body = viewToday(u), guidedLesson = !!(window.SLGuided && SLGuided.mode() === "guided" && body.includes('id="gl-root"'));
    // Nov 28 (visual design handoff): the class meeting is its own full-width view (course map, heading, one card, one
    // navigation pair); the page heading, checklist panel and tabs are not repeated above it.
    if (guidedLesson) return `<div class="wrap sl2 sl2-unit app-view cm-page" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}" id="sl2-main"><div data-notr>${i.preview ? teacherNote(i.at) : ""}${body}</div></div>`;
    return `<div class="wrap sl2 sl2-unit app-view app-today ds-today-entry" style="--acc: var(--m${u.id}, var(--u${u.id}))" data-module="${u.id}" id="sl2-main"><div data-notr>
      <p class="app-eyebrow">${L("Module", "Módulo")} ${u.id} · ${L("Today", "Hoy")} · ${h(fmtLong(today()))}</p>
      <h1 class="sl2-h1">${L("Today’s Lesson", "Lección de hoy")}</h1>
      <p class="sl2-meta">${h(trText(u.title))} · <a href="#/unit/${u.id}/lessons">${L("Lessons and journals", "Lecciones y diarios")}</a> · <a href="#/unit/${u.id}/guide">${L("Module guide", "Guía del módulo")}</a></p>
      ${i.preview ? teacherNote(i.at) : ""}
      ${body.includes('data-gl-day=') && GLP[today()] ? GLP[today()].quick || "" : ""}
      ${window.SLChecklist && SLChecklist.panel && !guidedLesson ? SLChecklist.panel() : ""}
      <div class="sl2-panel">${body}</div></div></div>`;
  }
  function dayParts(u, day, g) {
    const v = weeks(), w = S.courseWeekOf(day, v);
    if (w == null) return null;
    const items = w === 0 ? [{ k: 0, t: L("Getting started: course overview and a low-stakes speaking warm-up.", "Primeros días: presentación del curso y un calentamiento oral sin presión."), pre: true }]
      : weekPlan(w, g).filter(x => x.date && isoD(x.date) === day).map(x => ({ k: x.k, t: x.speech ? x.t.slice(7) : x.t, speech: x.speech, due: x.due }));
    const keys = items.map(x => lessonKey(w === 0 ? 1 : w, x.k));
    return { w, items, keys, lessons: keys.map(k => D.lessons.days[k]).filter(Boolean) };
  }
  /** C8 (authorized short-week protection): "fall odd" for this page's semester and a period group. */
  const groupKey = g => { const sem = S.semesterOf ? S.semesterOf(D.calendar, startDate) : null; return sem && (g === "odd" || g === "even") ? sem + " " + g : null; };
  /** C8: does this planned day fold for this group in this page's semester (the page's own weekPlan; pathway = level)? */
  const keyFolded = (key, g) => { const m = /^w(\d\d)d([1-5])$/.exec(key || ""); if (!m || !g || !courseWeeks()) return false; const it = weekPlan(+m[1], g)[+m[2] - 1]; return !!(it && it.fold); };
  /** C8: essential planned days that fold for this group and name one of these keys as their recovery class
      (lessons.json kind + ifFolded, set by Mr. Bennett). Shown as "Also today (short week)"; requirements and due dates unchanged. */
  const recoveriesFor = (keys, g) => { const gk = groupKey(g); if (!gk) return [];
    return Object.entries(D.lessons.days).filter(([k, x]) => x && x.ifFolded && keys.includes(x.ifFolded[gk]) && !keys.includes(k) && keyFolded(k, g))
      .map(([k]) => { const m = /^w(\d\d)d([1-5])$/.exec(k), it = weekPlan(+m[1], g)[+m[2] - 1]; return { key: k, t: it ? it.t : k }; }); };
  /** Everything about one class, from the existing data: used by the student dashboard, presentation mode,
      the substitute plan and the weekly plan, so they always agree. Lesson fields the teacher adds in the
      Lesson Manager (title, agenda, exit, activities, Canvas link, featured labs) replace the defaults. */
  function lessonModel(day, g) {
    const m = S.meetings(opts(g)).find(x => x.date === day) || null;
    const src = m && m.extendOf ? m.extendOf : day, parts = dayParts(null, src, g);
    if (!parts) return null;
    const ls = parts.lessons, w = parts.w === 0 ? 1 : parts.w, col = level === "col", unit = m ? m.unit : (S.unitOfWeek(D.units.units, w) || {}).id;
    const titled = ls.find(x => x.title && pick(x.title));
    // L6: each item carries its optional activity type (lessons.json agendaTypes, set by the teacher; null = not specified).
    const typeOf = (n, i) => { const a = ls[n] && ls[n].agendaTypes; return Array.isArray(a) && typeof a[i] === "string" ? a[i] : null; };
    const agenda = parts.items.flatMap((x, n) => { const own = ls[n] && ls[n].agenda; return own ? (es() ? own.es : own.en).map((t, i) => ({ key: parts.keys[n], t, speech: !!x.speech, type: typeOf(n, i) })) : [{ key: parts.keys[n], t: trText(x.t), speech: x.speech, type: typeOf(n, 0) }]; });
    // C8: recovered essential work from a folded day of a short week, after the class's own agenda (one note each).
    const rec = recoveriesFor(parts.keys, g);
    rec.forEach(r => agenda.push({ t: L("Also today (short week): ", "También hoy (semana corta): ") + trText(r.t), speech: false, type: null, recover: r.key }));
    const dues = window.nextDues ? nextDues(20).filter(e => (e.type === "speech" ? e.days.some(d => isoD(d) === day) : isoD(e.d) === day)) : [];
    const uniq = a => [...new Set(a)];
    return {
      day, group: g, meeting: m, unit, week: parts.w, extendOf: m && m.extendOf || null, keys: parts.keys, lessons: ls, recovered: rec.map(r => r.key),
      title: titled ? pick(titled.title) : trText(topicOf(w)) || "", topic: trText(topicOf(w)) || "",
      objectives: ls.map(x => ({ learn: col && x.col ? x.col : x.learn, lang: x.lang })),
      journal: m ? m.journal : null, agenda, dues,
      success: ls.flatMap(x => (es() ? x.success.es : x.success.en)),
      exit: (ls.find(x => x.exit) || {}).exit || null,
      activities: uniq(ls.flatMap(x => x.activities || [])), featured: uniq(ls.flatMap(x => x.featured || [])),
      canvas: ls.filter(x => x.canvas && x.canvas.url).map(x => x.canvas),
      ai: aiOf(ls),
      draft: ls.some(x => (x.status || D.lessons.status || {}).en !== "approved"),
    };
  }
  /* ---------- assignment-specific AI permission (data/ai-permissions.json; lessons.json "ai") ---------- */
  const aiLevel = id => ((D.aiperm && D.aiperm.levels) || []).find(l => l.id === id) || null;
  /** The permission for a class day: the lesson's setting, the more restrictive one if two lessons differ, else the default. */
  function aiOf(ls) {
    const set = (ls || []).filter(x => x && x.ai && aiLevel(x.ai.level));
    if (!set.length) return { level: (D.aiperm && D.aiperm.default) || "grammar", note: null, eld: false, set: false };
    const top = set.reduce((a, b) => (aiLevel(b.ai.level).rank < aiLevel(a.ai.level).rank ? b : a));
    // ELD support only when every lesson that day explicitly allows it, and never with "not permitted".
    const eld = top.ai.level !== "none" && set.every(x => x.ai.eld === true);
    return { level: top.ai.level, note: top.ai.note || null, eld, set: true };
  }
  /** The permission for the student's current assignment: today's class, or the most recent class before today. */
  function aiNow(g) {
    g = g || group(); if (!g) return null;
    const t = today(), past = S.meetings(opts(g)).filter(m => m.date <= t), m = past[past.length - 1];
    if (!m) return { ...aiOf([]), day: null };
    const mod = lessonModel(m.date, g);
    return { ...(mod ? mod.ai : aiOf([])), day: m.date };
  }
  function aiCard(ai, compact) {
    const lv = aiLevel(ai.level); if (!lv) return "";
    return `<section class="sl2-card sl2-ai is-${h(lv.id)}" aria-label="${L("AI permission", "Permiso de IA")}"><p class="sl2-kicker">${L("AI on today's work", "IA en el trabajo de hoy")}</p>
      <p class="sl2-ai-level"><b>${h(pick(lv.name))}</b></p>${compact ? "" : `<p>${h(pick(lv.explain))}</p>`}
      ${ai.eld && D.aiperm.eld ? `<p class="sl2-ai-note"><b>${h(pick(D.aiperm.eld.name))}.</b> ${compact ? "" : h(pick(D.aiperm.eld.explain))}</p>` : ""}
      ${ai.note ? `<p class="sl2-ai-note"><b>${L("Mr. Bennett's note:", "Nota del Sr. Bennett:")}</b> ${h(pick(ai.note))}</p>` : ""}
      <p class="sl2-small"><a href="#/ai">${L("AI Coaching Studio: Your Thinking. Your Voice.", "Estudio de coaching con IA: Tu pensamiento. Tu voz.")}</a></p></section>`;
  }
  /* ---------- optional digital journal (instructor-authorized accessibility alternative) ----------
     Handwritten journals stay the routine. With Mr. Bennett's code (access.json journal.codeHash; this browser only,
     never in backups) a student can type the journal instead: drafts stay in this browser (speakup-journal-v1), and can
     be printed, copied or downloaded for Canvas. Nothing is graded, sent or marked complete. */
  const journalOk = () => !!(D.access.journal && get(K.journalOk) === D.access.journal.codeHash);
  const jStore = () => { try { const r = JSON.parse(get(K.journal) || "null"); return r && r.v === 1 && r.entries && typeof r.entries === "object" ? r : { v: 1, entries: {} }; } catch (e) { return { v: 1, entries: {} }; } };
  /* Slice 10: the five facts about typed journals, shown before and after unlocking. Nothing asks why a student types. */
  const JOURNAL_FACTS = [
    ["The code is a classroom permission from Mr. Bennett, not a password or secure login.", "El código es un permiso de clase del Sr. Bennett, no una contraseña ni un inicio de sesión seguro."],
    ["What you type is saved only in this browser on this device. It is not sent to anyone.", "Lo que escribes se guarda solo en este navegador, en este dispositivo. No se envía a nadie."],
    ["When Mr. Bennett asks for it, turn it in through Canvas (copy it in or upload the download).", "Cuando el Sr. Bennett lo pida, entrégalo en Canvas (cópialo o sube el archivo descargado)."],
    ["Typed responses are not graded automatically.", "Las respuestas escritas aquí no se califican automáticamente."],
    ["This site can't check whether a journal was done, handwritten or typed. Mr. Bennett checks that.", "Este sitio no puede comprobar si se hizo un diario, a mano o escrito. El Sr. Bennett lo revisa."],
  ];
  const journalFacts = () => `<ul class="sl2-small sl2-jfacts">${JOURNAL_FACTS.map(f => `<li>${L(f[0], f[1])}</li>`).join("")}</ul>`;
  function digitalJournal(day, m, j) {
    if (!D.access.journal) return "";
    if (!journalOk()) return `<details class="sl2-fold sl2-noprint"><summary>${L("Typing your journal instead (with Mr. Bennett's permission)", "Escribir tu diario en la computadora (con permiso del Sr. Bennett)")}</summary>
      <p class="sl2-small">${L("Handwritten journals are the class routine. If Mr. Bennett has allowed you to type yours, enter the code he gave you. It works on this browser only.", "Los diarios a mano son la rutina de la clase. Si el Sr. Bennett te permitió escribir el tuyo en la computadora, escribe el código que te dio. Funciona solo en este navegador.")}</p>${journalFacts()}
      <p class="btp-row"><label>${L("Digital journal code", "Código del diario digital")} <input id="sl2JCode" autocomplete="off" class="sl2-code"></label> <button type="button" class="btn" data-sl2-jcode>${L("Unlock", "Activar")}</button> <span role="status" id="sl2JMsg" class="sl2-small"></span></p></details>`;
    const e = jStore().entries[day] || {}, id = `sl2J-${day}`;
    return `<section class="sl2-djournal" aria-labelledby="${id}-h"><h3 id="${id}-h">${L("My typed journal", "Mi diario escrito en la computadora")} · ${L("Journal", "Diario")} #${m.number}</h3>
      <label for="${id}" class="sr">${L("Your journal response", "Tu respuesta del diario")}</label>
      <textarea id="${id}" rows="8" data-sl2-jtext="${day}" spellcheck="true">${h(e.text || "")}</textarea>
      <p class="sl2-small" role="status" id="${id}-st">${e.text ? L(`${(e.text.match(/\S+/g) || []).length} words · saved in this browser`, `${(e.text.match(/\S+/g) || []).length} palabras · guardado en este navegador`) : L("Saves in this browser as you type.", "Se guarda en este navegador mientras escribes.")}</p>
      <p class="btp-row sl2-noprint"><button type="button" class="btn" data-sl2-jprint="${day}">${L("Print", "Imprimir")}</button> <button type="button" class="btn" data-sl2-jcopy="${day}">${L("Copy", "Copiar")}</button> <button type="button" class="btn" data-sl2-jdl="${day}">${L("Download (.txt)", "Descargar (.txt)")}</button></p>
      <p class="sl2-small">${L(`To turn it in when Mr. Bennett asks: copy it into the Canvas assignment for Journal #${m.number}, or upload the downloaded file. Typing here doesn't mark your journal as done or graded, and still stand and share with someone new.`, `Para entregarlo cuando el Sr. Bennett lo pida: cópialo en la tarea de Canvas del Diario #${m.number} o sube el archivo descargado. Escribir aquí no marca tu diario como terminado ni calificado; también levántate y comparte con alguien nuevo.`)} ${L("Don't include private information about yourself or others.", "No incluyas información privada tuya ni de otras personas.")}</p>
      <details class="sl2-fold sl2-noprint"><summary>${L("How typed journals work", "Cómo funcionan los diarios escritos")}</summary>${journalFacts()}</details></section>`;
  }
  function journalText(day) {
    const m = (lessonModel(day, group() || "odd") || {}).meeting, j = m && m.journal, e = jStore().entries[day] || {};
    return [`${L("Daily Learning Journal", "Diario de aprendizaje")}${m ? ` #${m.number}` : ""} · ${fmtLong(day)}`, j ? `${L("Prompt", "Pregunta")}: ${pick(j.prompt)}` : "", "", e.text || ""].join("\n");
  }
  document.addEventListener("input", e => {
    const t = e.target; if (!t.matches || !t.matches("[data-sl2-jtext]") || !journalOk()) return;
    const r = jStore(), day = t.dataset.sl2Jtext; r.entries[day] = { text: t.value.slice(0, 20000), updated: today() }; put(K.journal, JSON.stringify(r));
    const st = document.getElementById(`sl2J-${day}-st`); if (st) st.textContent = L(`${(t.value.match(/\S+/g) || []).length} words · saved in this browser`, `${(t.value.match(/\S+/g) || []).length} palabras · guardado en este navegador`);
  });
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-sl2-jcode],[data-sl2-jprint],[data-sl2-jcopy],[data-sl2-jdl]"); if (!t) return;
    if (t.hasAttribute("data-sl2-jcode")) { const v = ($id("sl2JCode") || {}).value || ""; if (D.access.journal && hash("journal", v) === D.access.journal.codeHash) { put(K.journalOk, D.access.journal.codeHash); refresh(); const ta = document.querySelector("[data-sl2-jtext]"); if (ta) ta.focus(); } else { const m = $id("sl2JMsg"); if (m) m.textContent = L("That code isn't right.", "Ese código no es correcto."); } return; }
    const day = t.dataset.sl2Jprint || t.dataset.sl2Jcopy || t.dataset.sl2Jdl, text = journalText(day);
    if (t.hasAttribute("data-sl2-jprint")) { const w = document.createElement("div"); w.id = "sl2JPrint"; w.textContent = text; document.body.appendChild(w); document.body.classList.add("sl2-jprinting"); window.print(); setTimeout(() => { document.body.classList.remove("sl2-jprinting"); w.remove(); }, 500); return; }
    if (t.hasAttribute("data-sl2-jcopy")) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => { t.textContent = L("Copied", "Copiado"); }, () => { t.textContent = L("Copy didn't work here", "No se pudo copiar"); }); return; }
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = `journal-${day}.txt`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (err) {}
  });
  const DEFAULT_EXPECT = { en: "10 minutes · Write by hand in your journal.", es: "10 minutos · Escribe a mano en tu diario." };
  function viewDay(u, day, isPast) {
    const g = group(); if (!g) return `<div class="sl2-card">${groupBar()}</div>`;
    const t = today();
    if (day > t || !S.isOpen(S.lessonReleaseAt(day, opts(g)), now())) return `<div class="sl2-card sl2-locked"><p>${ICON.lock} ${L(`This lesson opens ${dot(fmtAt(S.lessonReleaseAt(day, opts(g))))}`, `Esta lección se abre el ${dot(fmtAt(S.lessonReleaseAt(day, opts(g))))}`)}</p></div>`;
    const m = S.meetings(opts(g)).find(x => x.date === day);
    if (!m) return `<div class="sl2-card"><p>${L("Your class does not meet on this day.", "Tu clase no se reúne este día.")}</p><p><a class="btn" href="#/unit/${u.id}/lessons">${L("All lessons", "Todas las lecciones")}</a></p></div>`;
    if (m.unit !== u.id) return `<div class="sl2-card"><p>${L(`This class belongs to Module ${m.unit}.`, `Esta clase pertenece al Módulo ${m.unit}.`)} <a href="#/unit/${m.unit}/day/${day}">${L("Open it there", "Ábrela allí")}</a></p></div>`;
    const M = lessonModel(day, g), j = M.journal, sup = supportsOn(), col = level === "col";
    // L5: Guided Learning (default) or the Full Lesson view (js/learn.js, SLGuided). Both come from this same lesson model.
    const gm = !!(window.SLGuided && SLGuided.mode() === "guided");
    const two = (o, cls) => { const a = pick(o), b = sup ? other(o) : ""; return `<p${cls ? ` class="${cls}"` : ""}>${h(a)}${b && b !== a ? `<span class="sl2-alt" lang="${es() ? "en" : "es"}">${h(b)}</span>` : ""}</p>`; };
    const objs = M.objectives.map((o, n) => `<div class="sl2-obj">
        ${M.objectives.length > 1 ? `<p class="sl2-objn">${L("Part", "Parte")} ${n + 1}</p>` : ""}
        <h3>${L("Learning objective", "Objetivo de aprendizaje")}</h3>${two(o.learn)}
        <h3>${L("Language objective", "Objetivo de lenguaje")}</h3>${two(o.lang)}</div>`).join("");
    const exp = j && j.experience && D.studios.experiences.find(x => x.id === j.experience);
    // L5: shared by the Full Lesson view (below) and the Guided Learning steps (js/learn.js), so both show the same journal.
    const jCols = j ? `<div class="sl2-cols"><div><h3>${L("Vocabulary", "Vocabulario")}</h3><ul class="sl2-chips">${j.vocab.en.map((wd, x) => `<li>${h(es() ? j.vocab.es[x] : wd)}${sup ? ` <span class="sl2-alt" lang="${es() ? "en" : "es"}">${h(es() ? wd : j.vocab.es[x])}</span>` : ""}</li>`).join("")}</ul></div>
        ${(() => { const list = `<ul class="sl2-frames">${j.frames.en.map((f, x) => `<li>${h(es() ? j.frames.es[x] : f)}${sup ? `<span class="sl2-alt" lang="${es() ? "en" : "es"}">${h(es() ? f : j.frames.es[x])}</span>` : ""}</li>`).join("")}</ul>`;
          return supportLevel() === "independent" ? `<details class="sl2-fold"><summary>${L("Sentence starters (optional)", "Inicios de oración (opcional)")}</summary>${list}</details>` : `<div><h3>${L("Sentence starters", "Inicios de oración")}</h3>${list}</div>`; })()}</div>` : "";
    const jSteps = j ? `${supportLevel() === "guided" ? `<ol class="sl2-steps-mini" aria-label="${L("How to do your journal", "Cómo hacer tu diario")}"><li>${L("Read the prompt. Ask: what is the question?", "Lee la pregunta. Pregúntate: ¿qué me pide?")}</li><li>${L("Look at the vocabulary words.", "Mira las palabras de vocabulario.")}</li><li>${L("Choose a sentence starter.", "Elige un inicio de oración.")}</li><li>${L("Write for 10 minutes in your journal.", "Escribe 10 minutos en tu diario.")}</li><li>${L("Stand up and share with someone new.", "Levántate y comparte con alguien nuevo.")}</li></ol>` : ""}` : "";
    const journal = j ? `<section class="sl2-card sl2-journal app-step" aria-labelledby="sl2-jh">
        <p class="sl2-kicker">02 · ${ICON.pen} ${L("Daily Learning Journal", "Diario de aprendizaje")} #${m.number} · ${L("Set", "Grupo")} ${m.set} ${L("(Journals", "(Diarios")} ${(m.set - 1) * 10 + 1}–${m.set * 10}, 100 ${L("points)", "puntos)")}</p>
        <h2 class="sl2-h2" id="sl2-jh">${h(pick(j.title || j.focus))}</h2>
        ${two(j.prompt, "sl2-prompt")}
        <p class="sl2-how"><b>${h(pick(j.expect || DEFAULT_EXPECT))}</b>${j.alt ? ` <span>${L("Prefer not to share something personal?", "¿Prefieres no compartir algo personal?")} ${h(pick(j.alt))}</span>` : ""}</p>
        ${jCols}
        ${jSteps}
        <div class="sl2-share">${ICON.people} <div><h3>${L("Stand and share", "Levántate y comparte")}</h3>${two(j.share)}<p class="sl2-small">${L("When you finish writing, stand up and share with someone new in the room.", "Cuando termines de escribir, levántate y comparte con alguien nuevo del salón.")}</p></div></div>
        ${gm ? "" : digitalJournal(day, m, j)}
        ${exp ? `<p class="sl2-small">${L("Connected experience:", "Experiencia relacionada:")} ${exp.status === "available" && exp.route ? `<a href="${h(exp.route)}">${h(pick(exp.title))}</a>` : h(pick(exp.title))}${exp.status === "available" ? "" : ` (${L("coming soon", "próximamente")})`}</p>` : ""}
      </section>` : `<section class="sl2-card sl2-journal"><p>${L("No journal is assigned for this class.", "No hay diario asignado para esta clase.")}${m.note ? ` (${h(m.note)})` : ""}</p></section>`;
    // Display-only exception. Keep calendar, grading and completion records intact.
    const canvasSpeech = u.id === 1 && g === "odd" && /^2027-01-/.test(day);
    const speechNote = L("Check Canvas for your Module 1 speech date.", "Consulta Canvas para saber la fecha de tu discurso del módulo 1.");
    const agendaItems = M.agenda.filter(x => !canvasSpeech || !x.speech);
    const dueItems = M.dues.filter(x => !canvasSpeech || x.type !== "speech");
    const canvas = M.canvas.map(c => `<li><b>${L("Canvas:", "Canvas:")}</b> <a href="${h(c.url)}" target="_blank" rel="noopener">${h(c.label ? pick(c.label) : L("Open the assignment", "Abrir la tarea"))}<span class="sr"> ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a></li>`);
    const agenda = (j ? [`<li>${L("Daily Learning Journal: write for 10 minutes, then stand and share with someone new.", "Diario de aprendizaje: escribe 10 minutos y luego levántate y comparte con alguien nuevo.")}</li>`] : [])
      .concat(agendaItems.map(x => `<li>${x.speech ? `<b>${L("Speeches:", "Discursos:")}</b> ` : ""}${h(x.t)}</li>`))
      .concat(canvas)
      .concat(dueItems.map(e => `<li><b>${L("Turn in:", "Entregar:")}</b> ${h(es() ? e.t[1] : e.t[0])} · <a href="https://myapps.classlink.com/home" target="_blank" rel="noopener">${L("Canvas through ClassLink", "Canvas por ClassLink")}<span class="sr"> ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a></li>`))
      .concat([`<li>${M.exit ? `<b>${L("Exit reflection:", "Reflexión final:")}</b> ${h(pick(M.exit))}` : L("Exit check: test yourself against today's success criteria.", "Revisión final: compárate con los criterios de éxito de hoy.")}</li>`]).join("");
    // L6: Guided Learning's agenda shows the teacher-set activity type and its short description (never inferred).
    const AT = window.SLManage && SLManage.AGENDA_TYPES ? Object.fromEntries(SLManage.AGENDA_TYPES.map(x => [x.id, x])) : {};
    const uniqTypes = a => [...new Set(a.map(x => x.type).filter(Boolean))];
    const glAgenda = (j ? [`<li>${L("Daily Learning Journal: write for 10 minutes, then stand and share with someone new.", "Diario de aprendizaje: escribe 10 minutos y luego levántate y comparte con alguien nuevo.")}</li>`] : [])
      .concat(agendaItems.map(x => { const t = x.type && AT[x.type]; return `<li>${x.speech ? `<b>${L("Speeches:", "Discursos:")}</b> ` : ""}${h(x.t)}${t ? ` <span class="gl-type">${h(pick(t.label))}</span><br><span class="lr-small">${h(pick(t.expect))}</span>` : ""}</li>`; }))
      .concat(canvas)
      .concat(dueItems.map(e => `<li><b>${L("Turn in:", "Entregar:")}</b> ${h(es() ? e.t[1] : e.t[0])} · <a href="https://myapps.classlink.com/home" target="_blank" rel="noopener">${L("Canvas through ClassLink", "Canvas por ClassLink")}<span class="sr"> ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a></li>`))
      .concat([`<li>${M.exit ? `<b>${L("Exit reflection:", "Reflexión final:")}</b> ${h(pick(M.exit))}` : L("Exit check: test yourself against today's success criteria.", "Revisión final: compárate con los criterios de éxito de hoy.")}</li>`]).join("");
    const labIds = M.activities.length ? M.activities.concat((UNIT_LABS[u.id] || []).filter(x => !M.activities.includes(x))) : (UNIT_LABS[u.id] || []);
    const labs = labIds.filter(id => LAB_NAMES[id]).map((id, n) => `<button type="button" class="btn${n < M.activities.length ? " primary" : ""}" data-sl2-lab="${id}">${h(es() ? LAB_NAMES[id][1] : LAB_NAMES[id][0])}</button>`).join(" ");
    const studios = D.studios.experiences.filter(x => (x.units.includes(u.id) || M.featured.includes(x.id)) && (x.audience === "all" || col) && x.status === "available");
    // Slice 12: readings, model speeches and videos come from the existing course data (chapters, VIDEOS, SPEECHES).
    const book = c => typeof bookChapter === "function" ? bookChapter(c) : (typeof CH !== "undefined" && CH[c] ? { url: BOOK + CH[c][0], title: CH[c][1] } : null);
    const reads = (u.reads || []).filter(c => typeof CH !== "undefined" && CH[c] && book(c)).map(c => `<li><a href="${h(book(c).url)}" target="_blank" rel="noopener">${L("Ch.", "Cap.")} ${c}: ${h(trText(book(c).title))}<span class="sr"> ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a></li>`).join("");
    const vids = (typeof VIDEOS !== "undefined" && VIDEOS[u.id] || []).slice(0, 3).map(v => `<li><a href="${h(v.url)}" target="_blank" rel="noopener">${h(v.title)}<span class="sr"> ${L("(YouTube, opens in a new tab)", "(YouTube, se abre en una pestaña nueva)")}</span> ↗</a>${v.note ? ` <span class="sl2-small">${h(v.note)}</span>` : ""}</li>`).join("");
    const models = (typeof SPEECHES !== "undefined" ? SPEECHES : []).filter(x => x.unit === u.id).map(x => `<li><a href="#/resources/speeches">${h(x.title)}</a> <span class="sl2-small">${h(x.speaker)}</span></li>`).join("");
    const asg = u.assign && (u.assign[col ? "col" : "hs"] || u.assign.hs), pr = P.unit(u.id);
    const progress = `<p>${ICON[STATE[unitInfo(u).state].icon]} ${es() ? STATE[unitInfo(u).state].es : STATE[unitInfo(u).state].en}${pr.quizBest != null ? ` · ${L("Reading check", "Comprobación de lectura")} ${pr.quizBest}%` : ""}${pr.testBest != null ? ` · ${L("Practice test", "Examen de práctica")} ${pr.testBest}%` : ""}</p>
      <p class="sl2-small">${L("Self-check progress saved in this browser; not a grade. Canvas is the official record.", "Progreso de autoevaluación guardado en este navegador; no es una calificación. Canvas es el registro oficial.")}</p><p><a href="#/achievements">${L("My Achievements", "Mis logros")} →</a></p>`;
    // L5: the Guided Learning steps reuse these pieces (no second copy of the lesson data).
    GLP[day] = {
      unit: u.id, day, keys: M.keys, journalId: j ? j.id : null, number: m.number, speech: agendaItems.some(x => x.speech), extendOf: M.extendOf, draft: M.draft,
      title: M.title, objectives: objs || `<p>${L("No objectives are set for this day.", "No hay objetivos para este día.")}</p>`,
      success: M.success.length ? `<ul class="sl2-success">${M.success.map(x => `<li>${ICON.check} ${h(x)}</li>`).join("")}</ul>` : "",
      journal: j ? `<p class="sl2-kicker">${ICON.pen} ${L("Daily Learning Journal", "Diario de aprendizaje")} #${m.number}</p><h3 class="sl2-h3">${h(pick(j.title || j.focus))}</h3>${two(j.prompt, "sl2-prompt")}
        <p class="sl2-how"><b>${h(pick(j.expect || DEFAULT_EXPECT))}</b>${j.alt ? ` <span>${L("Prefer not to share something personal?", "¿Prefieres no compartir algo personal?")} ${h(pick(j.alt))}</span>` : ""}</p>${jCols}${jSteps}${gm ? digitalJournal(day, m, j) : ""}` : "",
      // Nov 28 (class meeting): the journal without its own heading (the screen gives it), and Canvas work only when assigned.
      journalTitle: j ? pick(j.title || j.focus) : "", journalBody: j ? `${two(j.prompt, "sl2-prompt")}
        <p class="sl2-how"><b>${h(pick(j.expect || DEFAULT_EXPECT))}</b>${j.alt ? ` <span>${L("Prefer not to share something personal?", "¿Prefieres no compartir algo personal?")} ${h(pick(j.alt))}</span>` : ""}</p>${jCols}${jSteps}${gm ? digitalJournal(day, m, j) : ""}` : "",
      canvas: canvas.length || dueItems.length ? `<ul class="sl2-agenda">${canvas.join("")}${dueItems.map(e => `<li><b>${L("Turn in:", "Entregar:")}</b> ${h(es() ? e.t[1] : e.t[0])} · <a href="https://myapps.classlink.com/home" target="_blank" rel="noopener">${L("Canvas through ClassLink", "Canvas por ClassLink")}<span class="sr"> ${L("(opens in a new tab)", "(se abre en una pestaña nueva)")}</span> ↗</a></li>`).join("")}</ul>` : "",
      share: j ? `<div class="sl2-share">${ICON.people} <div>${two(j.share)}<p class="sl2-small">${L("When you finish writing, stand up and share with someone new in the room.", "Cuando termines de escribir, levántate y comparte con alguien nuevo del salón.")}</p></div></div>` : "",
      agenda: `<ol class="sl2-agenda">${glAgenda}</ol>`, agendaTypes: uniqTypes(agendaItems), agendaItems: agendaItems.map(x => ({ t: x.t, speech: !!x.speech, type: x.type || null, recover: x.recover || null })),
      apply: `<h3 class="sl2-h3">${M.activities.length ? L("Today's activities", "Actividades de hoy") : L("Activities for this module", "Actividades de este módulo")}</h3><p class="sl2-btns">${labs}</p>${studios.length ? `<ul class="sl2-studios">${studios.map(x => studioCard(x, u.id)).join("")}</ul>` : ""}<p class="sl2-small"><a href="#/labs">${L("All Learning Labs", "Todos los laboratorios")} →</a></p>`,
      tasks: gm && window.SLChecklist && SLChecklist.lessonSummary ? (day2, open) => SLChecklist.lessonSummary(day2, { guided: true, open }) : null,
      hasActivities: M.activities.length > 0, hasLabs: labIds.some(id => LAB_NAMES[id]) || studios.length > 0, exit: M.exit ? pick(M.exit) : null, ai: aiCard(M.ai, true)
    };
    // Both views keep obligations outside the optional readings.
    const pieces = GLP[day];
    const goals = [...new Set(M.objectives.map(o => (pick(o.learn) || "").trim()).filter(Boolean))];
    pieces.moreGoals = goals.length > 1 ? `<ul>${goals.slice(1).map(t=>`<li>${h(t)}</li>`).join("")}</ul>` : "";
    pieces.directions = agendaItems.filter(x => !x.speech && !x.recover && x.t).map(x => ({key:x.key, text:x.t}));
    pieces.focus = pieces.speech ? L("I can present my speech or identify one strength in a classmate’s delivery.", "Puedo presentar mi discurso o identificar un punto fuerte en la presentación de un compañero.")
      : dueItems.length ? L("I can check my work against the requirements before I submit it.", "Puedo revisar mi trabajo según los requisitos antes de entregarlo.")
      : (agendaItems.find(x => !x.recover) || {}).t || M.title;
    pieces.directionBlock = pieces.directions.length ? `<div class="ag-directions"><b>${L("Teacher directions","Instrucciones del profesor")}</b><ul>${pieces.directions.map(x=>`<li>${h(x.text)}</li>`).join("")}</ul></div>` : "";
    const urgent = agendaItems.filter(x => x.recover || (x.speech && !dueItems.some(e=>e.type==="speech"))).map(x => `<li>${h(x.t)}</li>`).join("");
    const reminder = canvasSpeech ? speechNote : dueItems.length || M.canvas.length || pieces.speech ? L("Check Canvas for exact dates and deadlines.", "Consulta Canvas para ver las fechas y los plazos exactos.") : "";
    pieces.important = urgent || pieces.canvas || reminder ? `<div class="ag-important">${reminder ? `<a href="https://myapps.classlink.com/home" target="_blank" rel="noopener">${h(reminder)}</a>` : ""}${urgent ? `<ul>${urgent}</ul>` : ""}${pieces.canvas}</div>` : "";
    if (!gm && window.SLGuided && !isPast) {
      const resume = SLGuided.hasPlace && SLGuided.hasPlace(day);
      const fold = (label, html) => html ? `<details class="ag-fold"><summary>${label}</summary>${html}</details>` : "";
      const label = resume ? L("Continue where you left off", "Continuar donde lo dejaste") : L("Start today’s learning", "Empezar la lección de hoy");
      const goal = goals[0];
      const activities = agendaItems.filter(x=>!x.recover && !x.speech);
      const main = pieces.speech ? L("Present and listen","Presenta y escucha") : M.title || (activities[0] && activities[0].t);
      const plan = [j && L("Journal and Stand & Share", "Diario y Levántate y comparte"), main, M.exit && pick(M.exit)].filter(Boolean);
      pieces.quick = `<section class="ag-full" aria-labelledby="ag-heading">
        <h2 class="sl2-h3" id="ag-heading">${L("Today’s agenda","Agenda de hoy")}</h2>
        <p><b>${L("Today’s goal","Meta de hoy")}</b> · <span data-ag-goal${goal ? "" : " data-ag-fallback"}>${goal ? h(goal) : h(pieces.focus)}</span></p>
        <b class="ag-label">${L("Today’s activities","Actividades de hoy")}</b>
        <ol class="ag-list">
          ${j ? `<li><span>${L("Journal and Stand & Share","Diario y Levántate y comparte")}</span><small>${L("10 min writing","10 min de escritura")}</small></li>` : ""}
          <li data-ag-main><span>${h(main || pieces.focus || L("Practice","Práctica"))}</span></li>
          ${pieces.hasActivities || pieces.hasLabs ? `<li><span>${L("Practice and apply","Practica y aplica")}</span></li>` : ""}
          <li><span>${L("Class wrap-up","Cierre de la clase")}</span></li>
        </ol>
        ${pieces.important}<div data-ag-open></div>
        <button type="button" class="btn primary ag-action sl2-noprint" data-gl-mode="guided" data-ag-start="${h(day)}">${label} →</button>
        ${fold(L("View full agenda","Ver la agenda completa"),`<ol class="sl2-agenda" data-ag-plan>${plan.map(x => `<li>${h(x)}</li>`).join("")}</ol>${pieces.moreGoals}`)}
      </section>`;
    }
    const modeBar = window.SLGuided ? `<div class="gl-modes sl2-noprint" role="group" aria-label="${L("How to show today's lesson", "Cómo mostrar la lección de hoy")}">
      <button type="button" class="gl-mode${gm ? " is-on" : ""}" data-gl-mode="guided" aria-pressed="${gm}">${L("Guided Learning", "Aprendizaje guiado")}</button><button type="button" class="gl-mode${gm ? "" : " is-on"}" data-gl-mode="full" aria-pressed="${!gm}">${L("Full Lesson view", "Vista completa de la lección")}</button>
      <span class="sl2-small">${gm ? L("One step at a time. The whole agenda is always one click away.", "Un paso a la vez. La agenda completa siempre está a un clic.") : L("Everything for today on one page.", "Todo lo de hoy en una sola página.")}</span></div>` : "";
    // Nov 28 (class meeting): in Guided Learning the course map holds the view switch, so the mode bar shows only in the Full Lesson view.
    return `<div class="gl-wrap" data-gl-day="${h(day)}" data-gl-unit="${u.id}">${gm ? "" : modeBar}${gm ? `<div class="gl-root" id="gl-root" data-notr><p class="sl2-small">${L("Loading today's steps…", "Cargando los pasos de hoy…")}</p></div>` : ""}<div class="gl-full"${gm ? " hidden" : ""}>` + `<div class="sl2-day">
      <p class="sl2-kicker">${isPast ? `${L("Past lesson", "Lección anterior")} · ` : ""}${h(fmtLong(day))} · ${M.week === 0 ? L("Getting started", "Primeros días") : `${L("Week", "Semana")} ${M.week}`} · ${h(groupLabel(g, es()))}</p>
      <h2 class="sl2-h2 sl2-lesson">${isPast ? L("Lesson", "Lección") : L("Today's lesson", "Lección de hoy")}: ${h(M.title)}${M.topic && M.topic !== M.title ? ` <span class="sl2-week">${L("This week:", "Esta semana:")} ${h(M.topic)}</span>` : ""}</h2>
      ${M.extendOf ? `<p class="sl2-teachnote">${L(`Extended lesson: we continue the lesson from ${fmtLong(M.extendOf)}.`, `Lección extendida: continuamos la lección del ${fmtLong(M.extendOf)}.`)}</p>` : ""}
      ${M.draft ? `<p class="sl2-small">${L("Lesson objectives are drafts awaiting teacher review.", "Los objetivos de la lección son borradores en revisión del maestro.")}</p>` : ""}
      ${!gm && window.SLChecklist && SLChecklist.lessonSummary && !(route && route.name === "today") ? SLChecklist.lessonSummary(day) : ""}
      <div class="sl2-daygrid">
      <div class="sl2-daymain">
      <section class="sl2-card app-step" aria-label="${L("Objectives", "Objetivos")}"><p class="app-eyebrow">01 · ${L("Learning objectives", "Objetivos de aprendizaje")}</p>${objs || `<p>${L("No objectives are set for this day.", "No hay objetivos para este día.")}</p>`}</section>
      ${journal}
      ${pieces.quick && route && route.name === "today" ? "" : `<details class="sl2-card app-step ag-fold"><summary>${L("View full agenda", "Ver la agenda completa")}</summary><ol class="sl2-agenda">${agenda}</ol></details>`}
      <section class="sl2-card app-step"><p class="app-eyebrow">04 · ${L("Practice", "Práctica")}</p>${pieces.quick ? pieces.directionBlock : ""}<h2 class="sl2-h3">${M.activities.length ? L("Today's activities", "Actividades de hoy") : L("Activities for this module", "Actividades de este módulo")}</h2><p class="sl2-btns">${labs}</p>
        ${studios.length ? `<ul class="sl2-studios">${studios.map(x => studioCard(x, u.id)).join("")}</ul>` : ""}<p class="sl2-small"><a href="#/labs">${L("All Learning Labs", "Todos los laboratorios")} →</a></p></section>
      </div>
      <aside class="sl2-dayside" aria-label="${L("Today at a glance", "Hoy de un vistazo")}">
      <section class="sl2-card"><h2 class="sl2-h3">${L("Success criteria", "Criterios de éxito")}</h2><ul class="sl2-success">${M.success.map(s => `<li>${ICON.check} ${h(s)}</li>`).join("")}</ul>
          <p class="sl2-small">${L("Check yourself. This list is not saved or graded.", "Revísate. Esta lista no se guarda ni se califica.")}</p></section>
      ${aiCard(M.ai)}
      ${reads || vids || models ? `<section class="sl2-card"><h2 class="sl2-h3">${L("Read and watch", "Leer y ver")}</h2>
        ${reads ? `<p class="sl2-small"><b>${L("Textbook", "Libro de texto")}</b></p><ul class="sl2-links">${reads}</ul>` : ""}
        ${models ? `<p class="sl2-small"><b>${L("Model speeches", "Discursos modelo")}</b></p><ul class="sl2-links">${models}</ul>` : ""}
        ${vids ? `<p class="sl2-small"><b>${L("Example videos", "Videos de ejemplo")}</b></p><ul class="sl2-links">${vids}</ul><p class="sl2-small"><a href="#/resources/videos">${L("All example videos", "Todos los videos")} →</a></p>` : ""}</section>` : ""}
      ${asg && !(pieces.quick && route && route.name === "today") ? `<section class="sl2-card"><h2 class="sl2-h3">${L("Assignment reminder", "Recordatorio de la tarea")}</h2><p><b>${h(trText(asg.name))}</b></p><p class="sl2-small">${asg.meta.map(x => h(trText(x))).join(" · ")}</p><p class="sl2-small"><a href="#/unit/${u.id}/guide">${L("Requirements and rubric", "Requisitos y rúbrica")} →</a></p></section>` : ""}
      <section class="sl2-card"><h2 class="sl2-h3">${L("My progress in this module", "Mi progreso en este módulo")}</h2>${progress}</section>
      </aside>
      </div>
      ${isPast ? `<p><a class="btn" href="#/unit/${u.id}/lessons">← ${L("All lessons", "Todas las lecciones")}</a></p>` : ""}
    </div></div></div>`;
  }
  const GLP = {}; // L5: day → the pieces of that day's lesson, for the Guided Learning steps

  /* ---------- archive ---------- */
  function viewArchive(u) {
    const g = group(); if (!g) return `<div class="sl2-card">${groupBar()}</div>`;
    const t = today(), n = now();
    const list = S.meetings(opts(g)).filter(m => m.unit === u.id && S.isOpen(S.lessonReleaseAt(m.date, opts(g)), n)).reverse();
    if (!list.length) return `<div class="sl2-card"><p>${L("No lessons have opened in this module yet.", "Todavía no se ha abierto ninguna lección en este módulo.")}</p></div>`;
    return `<h2 class="sl2-h2">${L("Lessons and journals", "Lecciones y diarios")}</h2>
      <p class="sl2-small">${L("Every lesson that has opened for your class, newest first. Use this if you were absent or want to review.", "Todas las lecciones que se han abierto para tu clase, de la más reciente a la más antigua. Úsalo si faltaste o quieres repasar.")}</p>
      <ol class="sl2-archive" reversed>${list.map(m => { const parts = dayParts(u, m.date, g), topic = trText(topicOf(parts.w === 0 ? 1 : parts.w));
        return `<li><a href="#/unit/${u.id}/day/${m.date}"><b>${h(fmtLong(m.date))}</b>${m.date === t ? ` <span class="sl2-pill">${L("Today", "Hoy")}</span>` : ""}<span>${h(topic)}</span>
          <span class="sl2-small">${m.journal ? `${L("Journal", "Diario")} #${m.number}: ${h(pick(m.journal.title || m.journal.focus))}` : L("No journal", "Sin diario")}</span></a></li>`; }).join("")}</ol>`;
  }

  /* ---------- teacher tools (deterrent, not security) ---------- */
  function teacherDialog() {
    let d = $id("sl2Teacher");
    if (!d) { d = document.createElement("dialog"); d.id = "sl2Teacher"; d.setAttribute("aria-labelledby", "sl2TeacherH"); d.setAttribute("data-notr", ""); document.body.appendChild(d); }
    const on = teacherOn();
    d.innerHTML = `<div class="mw"><h2 id="sl2TeacherH">${L("Teacher tools", "Herramientas del maestro")}</h2>
      <p class="sl2-small">${L("This is a classroom pacing control, not a secure sign-in. The site and its files are public, and anyone who learns the code can use it. Teacher view opens future modules on this browser and lets you preview any date.", "Este es un control para el ritmo de la clase, no un inicio de sesión seguro. El sitio y sus archivos son públicos, y cualquiera que conozca el código puede usarlo. La vista del maestro abre unidades futuras en este navegador y permite ver cualquier fecha.")}</p>
      ${on ? `<p class="sl2-btns"><a class="btn primary" href="#/teacher" data-sl2-close>${L("Open the Lesson Manager", "Abrir el administrador de lecciones")}</a> <a class="btn" href="#/present" data-sl2-close>${L("Present today's lesson", "Presentar la lección de hoy")}</a></p>
        <label for="sl2PrevDate"><b>${L("Preview the site on a date", "Ver el sitio en una fecha")}</b></label>
        <input id="sl2PrevDate" type="date" value="${h(today())}">
        <div class="pl-acts"><button type="button" class="btn primary" data-sl2-preview>${L("Preview", "Ver")}</button>${S.isPreview() ? `<button type="button" class="btn" data-sl2-endpreview>${L("End preview", "Terminar vista previa")}</button>` : ""}<button type="button" class="btn" data-sl2-teacheroff>${L("Turn off teacher view", "Desactivar la vista del maestro")}</button></div>`
      : `<label for="sl2TeacherCode"><b>${L("Teacher view code", "Código de vista del maestro")}</b></label><input id="sl2TeacherCode" type="text" autocomplete="off" spellcheck="false">
        <p class="colmsg" id="sl2TeacherMsg" role="alert"></p><div class="pl-acts"><button type="button" class="btn primary" data-sl2-teachercode>${L("Unlock", "Desbloquear")}</button></div>`}
      <div class="pl-acts mw-close"><button type="button" class="btn" data-sl2-close>${L("Close", "Cerrar")}</button></div></div>`;
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
    const f = d.querySelector("input"); if (f) f.focus();
    return d;
  }
  function withDate(iso) { const u = new URL(location.href); if (iso) u.searchParams.set("date", iso); else u.searchParams.delete("date"); return u.toString(); }

  /* ---------- achievements (js/achievements.js + data/achievements.json) ---------- */
  // College-only badges (audience col) are shown and earnable only on the authorized college pathway.
  const AC = () => ({ ...D.achievements, badges: D.achievements.badges.filter(b => !b.audience || b.audience === "all" || level === "col") }), A = window.SLAchieve;
  function achState() {
    const labs = {}; [["rlab", "RLab"], ["glab", "GLab"], ["nvlab", "NVLab"], ["nvclab", "NVCLab"]].forEach(([id, g]) => { try { if (window[g] && window[g].summary) labs[id] = window[g].summary(); } catch (e) {} });
    const src = A.collect({ get, labs });
    const t = A.track(AC(), src, (() => { try { return JSON.parse(get(A.KEY) || "null"); } catch (e) { return null; } })(), today());
    if (JSON.stringify(t.store) !== get(A.KEY)) put(A.KEY, JSON.stringify(t.store));
    // Slice 12 celebration integrity: the first evaluation after a page load (refresh, backup restore, progress import,
    // first visit) records badges silently. Only a badge earned while the page is open is celebrated, once.
    if (t.newly.length && achPrimed) celebrate(t.newly);
    achPrimed = true;
    const res = A.evaluate(AC(), src, t.store);
    return { src, store: t.store, res, pts: A.points(AC(), src, res) };
  }
  let achPrimed = false;
  // Check for newly earned badges shortly after the student works in a lab or studio (no polling, no timers otherwise).
  let achT = null;
  const achSoon = () => { clearTimeout(achT); achT = setTimeout(() => { try { if (achPrimed && !(window.SLCelebrate && SLCelebrate.open())) achState(); } catch (e) {} }, 700); };
  document.addEventListener("click", achSoon); document.addEventListener("change", achSoon);
  function achLink() {
    const st = achState(), earned = st.res.filter(r => r.state === "earned").length, avail = st.res.filter(r => r.status === "active").length;
    return `<p><a class="btn sl2-achbtn" href="#/achievements">${ICON.star} ${L("My achievements", "Mis logros")} <span>· ${L(`${earned} of ${avail} badges`, `${earned} de ${avail} insignias`)}</span></a></p>`;
  }
  /** Brief, polite announcement of a newly earned badge; no animation when reduced motion is preferred. */
  function celebrate(ids) {
    if (window.SLCelebrate) { SLCelebrate.show(ids.map(id => AC().badges.find(b => b.id === id)).filter(Boolean), { points: D.achievements.points.badge }); return; }
    const names = ids.map(id => pick(AC().badges.find(b => b.id === id).title)).join(", ");
    let el = $id("sl2Toast");
    if (!el) { el = document.createElement("p"); el.id = "sl2Toast"; el.setAttribute("role", "status"); el.setAttribute("data-notr", ""); document.body.appendChild(el); }
    el.textContent = L(`New achievement: ${names}`, `Nuevo logro: ${names}`);
    el.classList.add("is-on"); clearTimeout(celebrate.t); celebrate.t = setTimeout(() => el.classList.remove("is-on"), 6000);
  }
  const STATE_TXT = {
    earned: ["Earned", "Obtenida"], progress: ["In progress", "En progreso"], notstarted: ["Not started", "Sin empezar"],
    pending: ["Teacher verification: not available yet", "Verificación del maestro: todavía no disponible"], coming: ["Coming later", "Llegará después"],
  };
  function partLine(p) {
    const val = p.have == null ? "" : p.kind === "score" ? L(` · your best: ${p.have}%`, ` · tu mejor: ${p.have}%`) : p.kind === "of10" ? L(` · your best: ${p.have} of 10`, ` · tu mejor: ${p.have} de 10`) : p.kind === "count" ? ` · ${p.have} / ${p.need}` : "";
    const retry = !p.done && p.have != null && (p.kind === "score" || p.kind === "of10") ? ` <span class="sl2-retry">${L("Try again: your best score counts.", "Inténtalo otra vez: cuenta tu mejor puntuación.")}</span>` : "";
    return `<li class="${p.done ? "is-done" : ""}">${p.done ? ICON.check : ICON.open} <span>${h(pick(p.label))}${h(val)}${p.done ? ` <span class="sr">${L("(done)", "(hecho)")}</span>` : ""}${retry}</span></li>`;
  }
  function badgeCard(r) {
    const b = r.badge, stt = STATE_TXT[r.state];
    const when = r.state === "earned" && r.earnedOn ? ` · ${h(fmtShort(r.earnedOn))}` : "";
    return `<li class="sl2-badge is-${r.state}">${A.medallion(b, r.state)}
      <div><h3>${h(pick(b.title))}</h3>
      <p class="sl2-bstate">${r.state === "earned" ? ICON.star : r.state === "coming" ? ICON.lock : r.state === "progress" ? ICON.half : ICON.open} ${es() ? stt[1] : stt[0]}${when}</p>
      <p>${h(pick(b.about))}</p>
      <ul class="sl2-crit" aria-label="${L("How to earn it", "Cómo obtenerla")}">${r.parts.map(partLine).join("")}</ul>
      ${r.state === "earned" && r.status === "active" ? `<p class="sl2-btns sl2-noprint"><a class="btn" href="#/certificate/${h(b.id)}">${L("Certificate", "Certificado")}<span class="sr"> ${h(pick(b.title))}</span></a></p>` : ""}</div></li>`;
  }
  function viewAchievements() {
    const st = achState(), units = D.units.units.map(unitInfo);
    // Slice 12 portfolio groups (data/activities.json portfolio.independent, draft): presentation only, criteria unchanged.
    const indep = ((D.activities || {}).portfolio || {}).independent || [];
    const lv = k => st.res.filter(r => r.badge.level === k && r.status !== "coming" && !(k === "applied" && indep.includes(r.badge.id)));
    const HEAD = { knowledge: ["Knowledge demonstrated", "Conocimiento demostrado"], applied: ["Applied communication skills", "Habilidades de comunicación aplicadas"], communication: ["Teacher-verified speaking accomplishments", "Logros orales verificados por el maestro"] };
    const done = units.filter(i => i.pr.completed).length;
    const sec = k => { const list = lv(k); if (!list.length) return ""; const L0 = AC().levels[k];
      return `<section class="sl2-achsec app-achsec is-${k}" aria-labelledby="sl2-lv-${k}"><p class="app-eyebrow">${h(pick(L0))}</p><h2 class="sl2-h2" id="sl2-lv-${k}">${L(HEAD[k][0], HEAD[k][1])}</h2><p class="sl2-small">${h(pick(L0.about))}</p><ul class="sl2-badges">${list.map(badgeCard).join("")}</ul></section>`; };
    const coming = st.res.filter(r => r.status === "coming");
    const unitRows = units.map(i => { const pr = i.pr, stt = STATE[i.state];
      return `<tr><th scope="row">${L("Module", "Módulo")} ${i.u.id}: ${h(trText(i.u.short))}</th><td>${pr.quizBest == null ? "—" : `${pr.quizBest}%${pr.mastered ? ` ${ICON.star}<span class="sr"> ${L("mastered", "dominado")}</span>` : ""}`}</td><td>${pr.testBest == null ? "—" : `${pr.testBest}%`}</td><td>${ICON[stt.icon]} ${es() ? stt.es : stt.en}</td></tr>`; }).join("");
    return `<div class="wrap sl2 app-view app-ach" id="sl2-main" data-notr>
      <p class="app-eyebrow">${L("My learning portfolio", "Mi portafolio de aprendizaje")}</p>
      <h1 class="sl2-h1">${L("My Progress", "Mi progreso")}</h1>
      <p class="sl2-meta">${L("My Achievements and My Learning Journey", "Mis logros y Mi recorrido de aprendizaje")}</p>
      <p class="sl2-lead">${L("See what you have learned and practiced. Retry any check as often as you like; your best score counts. Canvas remains the official gradebook.", "Mira lo que has aprendido y practicado. Repite cualquier revisión cuantas veces quieras; cuenta tu mejor puntuación. Canvas sigue siendo el registro oficial de calificaciones.")}</p>
      <p class="sl2-print-only">${L(`Learning summary · printed ${fmtLong(today())}`, `Resumen de aprendizaje · impreso el ${fmtLong(today())}`)}</p>
      <dl class="sl2-stats">
        <div><dt>${L("Badges earned", "Insignias obtenidas")}</dt><dd>${st.res.filter(r => r.state === "earned").length} ${L("of", "de")} ${st.res.filter(r => r.status === "active").length}</dd></div>
        <div><dt>${L("Modules completed", "Módulos completados")}</dt><dd>${done} ${L("of", "de")} 6</dd></div>
        <div><dt>${L("Learning points", "Puntos de aprendizaje")}</dt><dd>${st.pts.total}</dd></div>
      </dl>
      <p class="sl2-small">${L("Learning points count each mastered lab activity, Beyond the Podium skill, reading check and practice test once, plus each badge. There are no leaderboards; this page is only for you.", "Los puntos de aprendizaje cuentan una vez cada actividad de laboratorio, habilidad de Beyond the Podium, comprobación de lectura y examen de práctica dominados, más cada insignia. No hay clasificaciones; esta página es solo para ti.")}</p>
      <p class="sl2-btns sl2-noprint"><a class="btn primary" href="#/portfolio">${L("My Communication Achievement Portfolio", "Mi portafolio de logros de comunicación")}</a> <button type="button" class="btn" data-mywork="1">${L("Back up my progress", "Copiar mi progreso")}</button> <button type="button" class="btn" data-sl2-print>${L("Print my learning summary", "Imprimir mi resumen de aprendizaje")}</button></p>
      ${window.SLCert ? SLCert.reminder() : ""}
      <p class="sl2-small sl2-noprint">${L("Certificates and the portfolio are records you can keep, print or share; they cannot restore progress. The progress backup file restores your progress on another computer. Ad Detective keeps its own records in its Notebook.", "Los certificados y el portafolio son registros que puedes guardar, imprimir o compartir; no restauran tu progreso. El archivo de copia restaura tu progreso en otra computadora. Ad Detective guarda sus propios registros en su Cuaderno.")}</p>
      <h2 class="sl2-h2">${L("Module completion", "Módulos completados")}</h2>
      <p class="sl2-small">${L("A module is completed when its reading check is 80% or higher and its practice test is done.", "Un módulo está completado cuando su comprobación de lectura es de 80% o más y su examen de práctica está hecho.")}</p>
      <div class="sl2-tablewrap"><table class="sl2-table"><thead><tr><th scope="col">${L("Module", "Módulo")}</th><th scope="col">${L("Reading check (best)", "Comprobación de lectura (mejor)")}</th><th scope="col">${L("Practice test (best)", "Examen de práctica (mejor)")}</th><th scope="col">${L("Status", "Estado")}</th></tr></thead><tbody>${unitRows}</tbody></table></div>
      <section class="sl2-achsec" id="sk-journey" hidden aria-labelledby="sk-journey-h"></section>
      <div id="rf-ach-slot"></div>
      ${sec("knowledge")}${sec("applied")}
      ${(() => { const list = st.res.filter(r => indep.includes(r.badge.id) && r.status === "active"); return list.length ? `<section class="sl2-achsec app-achsec is-independent" aria-labelledby="sl2-lv-ind"><p class="app-eyebrow">${L("Applied learning", "Aprendizaje aplicado")}</p><h2 class="sl2-h2" id="sl2-lv-ind">${L("Independent mastery", "Dominio independiente")}</h2><p class="sl2-small">${L("Badges that bring several skills together across a whole experience, done on your own.", "Insignias que reúnen varias habilidades en toda una experiencia, hechas por tu cuenta.")}</p><ul class="sl2-badges">${list.map(badgeCard).join("")}</ul></section>` : ""; })()}
      ${sec("communication")}
      ${coming.length ? `<section class="sl2-achsec sl2-noprint" aria-labelledby="sl2-lv-coming"><h2 class="sl2-h2" id="sl2-lv-coming">${L("Coming later", "Llegarán después")}</h2><p class="sl2-small">${L("These belong to experiences that are not built yet. They cannot be earned now.", "Pertenecen a experiencias que todavía no existen. No se pueden obtener ahora.")}</p><ul class="sl2-badges">${coming.map(badgeCard).join("")}</ul></section>` : ""}
      <p class="sl2-small">${L("Badges are informal learning achievements, not grades, credits or credentials. Progress is saved only in this browser on this computer; clearing the browser or using another computer starts fresh unless you restore a backup. Online activities never verify speaking performances or handwritten journals.", "Las insignias son logros de aprendizaje informales, no calificaciones, créditos ni credenciales. El progreso se guarda solo en este navegador y en esta computadora; si borras el navegador o usas otra computadora, empiezas de nuevo a menos que restaures una copia. Las actividades en línea nunca verifican presentaciones orales ni diarios escritos a mano.")}</p>
    </div>`;
  }

  /* ---------- the classic course guide follows the same release dates ---------- */
  const baseRenderUnit = window.renderUnit;
  window.renderUnit = function () {
    const r = baseRenderUnit.apply(this, arguments);
    if (!unitOpen(unitId)) { const el = $id("unitPanel"); if (el) el.innerHTML = lockedNotice(unitId); }
    else if (!released(unitId) && !(route && route.name === "unit")) { const el = $id("unitPanel"); if (el) el.insertAdjacentHTML("afterbegin", `<div data-notr>${teacherNote(releasedAt(unitId))}</div>`); }
    return r;
  };
  const baseRenderTabs = window.renderTabs;
  window.renderTabs = function () {
    const r = baseRenderTabs.apply(this, arguments);
    document.querySelectorAll("#utabs .utab[data-unit]").forEach(b => { const id = Number(b.dataset.unit); if (!unitOpen(id) && !b.querySelector(".sl2-tablock")) b.insertAdjacentHTML("beforeend", ` <span class="sl2-tablock" data-notr>${ICON.lock}<span class="sr"> ${L("(locked)", "(bloqueada)")}</span></span>`); });
    return r;
  };
  renderTabs(); renderUnit();

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const p = t.closest("[data-sl2-path]"); if (p) { choosePath(p.dataset.sl2Path, p); return; }
    const gb = t.closest("[data-sl2-grp]"); if (gb) { const g = gb.dataset.sl2Grp; classGroup = g; put(K.group, g || null); render(); return; }
    const lb = t.closest("[data-sl2-lab]"); if (lb && route && route.name === "unit") { const id = lb.dataset.sl2Lab; if (route.tab !== "labs") { pendingLab = id; location.hash = `#/unit/${route.id}/labs`; } else openLab(id); return; }
    if (lb && route && !root.hidden) { location.hash = `#/labs/${lb.dataset.sl2Lab}`; return; } // Today's Lesson → the lab in Learning Labs
    if (t.closest("header nav.links a, header a.prefbtn")) soundNav = true; // optional interface sound (off unless chosen)
    // Module 1 beta.3: no teacher dialog in this build
    if (t.closest("[data-sl2-print]")) { window.print(); return; }
    const d = $id("sl2Teacher");
    if (d && d.contains(t)) {
      if (t.closest("[data-sl2-close]")) { if (d.close) d.close(); else d.removeAttribute("open"); return; }
      if (t.closest("[data-sl2-teachercode]")) { const v = $id("sl2TeacherCode").value; if (hash("teacher", v) === D.access.teacher.codeHash) { put(K.teacher, D.access.teacher.codeHash); teacherDialog(); render(); } else $id("sl2TeacherMsg").textContent = L("That code isn't right.", "Ese código no es correcto."); return; }
      if (t.closest("[data-sl2-preview]")) { const v = $id("sl2PrevDate").value; if (v) location.href = withDate(v); return; }
      if (t.closest("[data-sl2-endpreview]")) { location.href = withDate(null); return; }
      if (t.closest("[data-sl2-teacheroff]")) { put(K.teacher, null); location.href = withDate(null); return; }
    }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "sl2TeacherCode") { e.preventDefault(); const b = document.querySelector("[data-sl2-teachercode]"); if (b) b.click(); } });
  document.addEventListener("change", e => {
    if (e.target.matches("[data-sl2-support]")) { supFoldOpen = !!e.target.closest(".sl2-supfold"); put(K.support, e.target.checked ? "1" : null); refresh(); const f = document.querySelector("[data-sl2-support]"); if (f) f.focus(); }
    if (e.target.matches("[data-sl2-suplv]")) { supFoldOpen = !!e.target.closest(".sl2-supfold"); put(K.level, e.target.value); refresh(); const f = document.querySelector(`[data-sl2-suplv][value="${e.target.value}"]`); if (f) f.focus(); }
  });
  window.addEventListener("hashchange", go);

  // Re-draw after the page re-renders (language, level, class group, saved progress).
  const baseRender = window.render;
  window.render = function () { const r = baseRender.apply(this, arguments); refresh(); return r; };
  // The college gate's existing success path sets the level; remember the pathway too.
  const baseSetLevel = window.setLevel;
  window.setLevel = function (l) { const r = baseSetLevel.apply(this, arguments); if (l === "col" && colUnlocked()) put(K.path, "col"); else if (get(K.path) === "col") put(K.path, "hs"); return r; };

  // Header: "My course" first, brand goes home.
  const nav = document.querySelector("header nav.links");
  if (nav && !nav.querySelector('[href="#/"]')) { const a = document.createElement("a"); a.href = "#/"; a.setAttribute("data-notr", ""); nav.insertBefore(a, nav.firstChild); }
  navLabel();
  // "More" in the header: a disclosure button (keyboard, Escape, click outside, closes after choosing a section).
  const moreBtn = document.querySelector("header .navmore-btn"), moreList = document.getElementById("navMoreList");
  const setMore = open => { if (!moreBtn || !moreList) return; moreBtn.setAttribute("aria-expanded", String(open)); moreList.hidden = !open; };
  if (moreBtn && moreList) {
    moreBtn.addEventListener("click", () => setMore(moreList.hidden));
    moreList.addEventListener("click", e => { if (e.target.closest("a")) setMore(false); });
    document.addEventListener("click", e => { if (!moreList.hidden && !e.target.closest(".navmore")) setMore(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !moreList.hidden) { setMore(false); moreBtn.focus(); } });
    document.addEventListener("focusin", e => { if (!moreList.hidden && !e.target.closest(".navmore")) setMore(false); });
  }
  const brand = document.querySelector("header .brand"); if (brand) brand.setAttribute("href", "#/");

  const addRoute = (name, def) => { EXTRA[name] = def; if (/^#\/?/.test(location.hash) && location.hash.replace(/^#\/?/, "").split("/")[0] === name) go(); };
  /** The public address to print on teacher exports (substitute plans, Quick Teach). Never localhost: when the page runs
      on this computer, the configured production (or preview) address from data/config.json is used instead. */
  function siteBase() {
    const c = (window.SL_CONFIG && window.SL_CONFIG.site) || {}, prev = !!(window.SLBuild && window.SLBuild.preview);
    const here = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    if (/^https:\/\/[^/]+\.github\.io\//.test(here)) return here;
    return (prev ? c.preview : c.production) || "https://stevenbennett-hub.github.io/speaking-lab/";
  }
  try { achState(); } catch (e) {} // records anything already earned, silently (no celebration on load)
  try { if (window.SLSound) SLSound.unitOpened(null, openUnitIds(), false); } catch (e) {} // first visit: units already open are recorded silently
  window.SL2 = { hasRoute: n => !!EXTRA[n], trText, IN_APP, dayParts, addRoute, host, choosePath, supportToggle, groupBar, viewDay, unitById, STATE, AC, SUPPORT_LEVELS, path, colEnabled: () => COL_ENABLED, colUnlocked: () => colUnlocked(), siteBase, refresh, route: () => route, currentUnitId, unitInfo, lessonModel, groupKey, keyFolded, recoveriesFor, glPieces: day => GLP[day] || null, opts, weeks, fmtLong, fmtShort, fmtAt, lessonKey, unitOpen, released, releasedAt, lockedNotice, achState, supportsOn, supportLevel, teacherOn, teacherCodeOk: v => hash("teacher", v) === D.access.teacher.codeHash, aiOf, aiNow, aiLevel, aiCard, ICON, h, L, pick, other, today, now, group, DEFAULT_EXPECT };
  go();
})();
