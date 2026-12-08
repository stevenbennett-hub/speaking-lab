/* Speak Up | The Speaking Lab — Master Tester Mode (TA1-12, Mr. Bennett, Nov 30, 2026).
   For the instructor's own curriculum testing on the DEVELOPMENT PREVIEW and private review builds only. js/boot.js loads
   this file only when js/build.js decided the page is a preview build; the production address never requests it, and
   the production filter (tests/tools/learn-prod-filter.mjs) removes it and fails the deploy if it remains.

   What it does while on (the instructor's code, entered once; it stays on until Exit Tester Mode, no daily code):
     - every module, lesson and card opens: release dates, Check the Goal and the SkillScore 80 lock between lessons are
       skipped (js/student.js released(), js/learn.js lockOf/goalGateOf/goalPending/cmLock, js/reflect.js isOpen);
     - both pathways: the college switch works without the college code (index.html colUnlocked);
     - the Module and Lesson Navigator (#/tester) links to every available lesson, card, challenge, class day, review,
       lab and activity;
     - its own saved progress: js/build.js keeps every key under "sltester:" (apart from preview and student progress);
       Reset Test Progress clears only those keys;
     - "Normal student restrictions" brings back release dates and every progression lock while staying in Tester Mode.
   What it never does: mark anything complete, award a badge, score or achievement, or write a pass for a skipped check.
   Completing an activity voluntarily records exactly what it records for a student (in the tester's own storage).
   It shows the same student interface (never the teacher view) and never loads confidential assessments, answer banks,
   credentials or private resources: it only links to what the preview already serves. A convenience, not security. */
(function (root) {
  "use strict";
  var B = root.SLBuild || {}, doc = root.document;
  var HASH = "91b89196";   // FNV-1a of "speakup-tester:" + the code (same scheme as the site's other classroom codes)
  function hash(code) { var x = 0x811c9dc5, b = new TextEncoder().encode("speakup-tester:" + String(code || "").trim().toUpperCase()); for (var i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; } return ("0000000" + x.toString(16)).slice(-8); }
  var FLAG = B.tester || null;
  function on() { return !!(B.preview && FLAG && FLAG.on); }
  function restricted() { return on() && FLAG.restrict === true; }
  function free() { return on() && !restricted(); }
  /** TA1-24: teacher instructional notes are shown or hidden separately from the navigation restrictions (hidden by default). */
  function notes() { return on() && FLAG.notes === true; }
  function today() { try { return root.SLSchedule && root.SLSchedule.chicagoToday ? String(root.SLSchedule.chicagoToday()).slice(0, 10) : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function save(f) { try { if (f) B.rawSet(B.TESTER_KEY, JSON.stringify(f)); else B.rawRemove(B.TESTER_KEY); } catch (e) {} }
  function reload() { try { root.location.reload(); } catch (e) {} }
  /** Turn Tester Mode on with the code; false (nothing changes) for any other code or outside a preview build. */
  /* The tester starts with the same setup as this preview (pathway, class group, semester, language, theme), never its
     progress, so dates and pathways work at once; Reset Test Progress returns to that setup. */
  var SETUP = ["speakup-path", "speakup-level", "speakup-group", "speakup-semester", "speakup-lang", "speakup-theme", "speakup-welcome-v1", "speakup-support", "speakup-support-level"];
  function setupNow() { var o = {}; SETUP.forEach(function (k) { try { var v = root.localStorage.getItem(k); if (v != null && String(v).length < 40) o[k] = String(v); } catch (e) {} }); if (o["speakup-path"] === "col") { o["speakup-path"] = "hs"; o["speakup-level"] = "hs"; } return o; }
  function seed() { if (!on() || !FLAG.setup) return; try { if (root.localStorage.getItem("speakup-group") != null) return; Object.keys(FLAG.setup).forEach(function (k) { if (SETUP.indexOf(k) >= 0) root.localStorage.setItem(k, FLAG.setup[k]); }); } catch (e) {} }
  function enter(code) {
    if (!B.preview || !B.rawSet || hash(code) !== HASH) return false;
    save({ v: 1, on: true, restrict: false, since: today(), setup: setupNow() }); return true;
  }
  function exit() { save(null); }
  function setRestrict(v) { if (!on()) return; save({ v: 1, on: true, restrict: !!v, notes: FLAG.notes === true, since: FLAG.since, setup: FLAG.setup }); }
  function setNotes(v) { if (!on()) return; save({ v: 1, on: true, restrict: FLAG.restrict === true, notes: !!v, since: FLAG.since, setup: FLAG.setup }); }
  /** Clear only this tester's saved progress (js/build.js namespaces localStorage under sltester: while Tester Mode is on). */
  function reset() { if (!on()) return false; try { root.localStorage.clear(); } catch (e) {} seed(); return true; }
  /** Pathway for testing: high school or college (stored in the tester's own namespace). */
  function setPath(p) { if (!on() || (p !== "hs" && p !== "col")) return; try { root.localStorage.setItem("speakup-path", p); root.localStorage.setItem("speakup-level", p); } catch (e) {} }
  function pathNow() { try { return root.localStorage.getItem("speakup-path") === "col" ? "col" : "hs"; } catch (e) { return "hs"; } }

  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // TA6.2f: the preview bar is drawn before the page sets its language, so fall back to the stored preview language.
  var es = function () { var l = ""; try { l = root.localStorage.getItem("slpreview:speakup-lang") || ""; } catch (e) {} if (!l) l = (doc && doc.documentElement.lang) || ""; return /^es/.test(l); };
  var L = function (en, sp) { return es() ? sp : en; };
  var pick = function (v) { return v && typeof v === "object" ? (es() ? v.es || v.en : v.en) : v || ""; };

  /* ---------- the preview bar controls and the indicator ---------- */
  var BTN = "font:inherit;padding:4px 10px;border-radius:6px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer";
  function controls() {
    var bar = doc && doc.getElementById("slPreviewBar"); if (!bar || bar.querySelector("[data-tester]")) return;
    var box = doc.createElement("span"); box.setAttribute("data-tester", on() ? "on" : "off"); box.style.cssText = "display:inline-flex;flex-wrap:wrap;gap:6px 10px;align-items:center";
    var msg = doc.getElementById("slPreviewMsg");
    if (!on()) {
      var open = doc.createElement("button"); open.type = "button"; open.textContent = "Master Tester Mode"; open.style.cssText = BTN; open.setAttribute("aria-expanded", "false");
      var form = doc.createElement("form"); form.hidden = true; form.style.cssText = "gap:6px;align-items:center"; form.setAttribute("data-tester-form", "");   // TA6.2f: no inline display, so [hidden] really hides it until "Master Tester Mode" is pressed
      form.innerHTML = '<label>' + (es() ? "Código" : "Code") + ' <input type="password" autocomplete="off" spellcheck="false" style="font:inherit;padding:2px 6px;border-radius:6px;border:0;width:11em" data-tester-code></label><button type="submit" style="' + BTN + '">' + (es() ? "Entrar" : "Enter") + '</button>';
      open.addEventListener("click", function () { form.hidden = !form.hidden; form.style.display = form.hidden ? "" : "inline-flex"; open.setAttribute("aria-expanded", String(!form.hidden)); if (!form.hidden) form.querySelector("input").focus(); });
      form.addEventListener("submit", function (e) {
        e.preventDefault(); var inp = form.querySelector("input");
        if (enter(inp.value)) { inp.value = ""; if (msg) msg.textContent = "Master Tester Mode is on. Reloading…"; reload(); }
        else { inp.value = ""; if (msg) msg.textContent = "That code didn't work."; inp.focus(); }
      });
      box.appendChild(open); box.appendChild(form);
    } else {
      var reset0 = bar.querySelector("[data-pv-reset]") || Array.prototype.find.call(bar.querySelectorAll("button"), function (b) { return /Clear preview progress/.test(b.textContent); });   // TA6.2f: the bar is bilingual now
      if (reset0) reset0.hidden = true;   // Reset Test Progress replaces it while Tester Mode is on (same namespace rule)
      var lab = doc.createElement("strong"); lab.textContent = "MASTER TESTER MODE" + (restricted() ? " · normal student restrictions" : " · all access"); lab.setAttribute("data-tester-label", "");
      var nav = doc.createElement("a"); nav.href = "#/tester"; nav.textContent = "Navigator"; nav.style.cssText = "color:#fff;text-decoration:underline";
      var rl = doc.createElement("label"); rl.style.cssText = "display:inline-flex;gap:6px;align-items:center";
      rl.innerHTML = '<input type="checkbox" data-tester-restrict' + (restricted() ? " checked" : "") + "> Normal student restrictions";
      rl.querySelector("input").addEventListener("change", function (e) { setRestrict(e.target.checked); reload(); });
      var nl = doc.createElement("label"); nl.style.cssText = "display:inline-flex;gap:6px;align-items:center";
      nl.innerHTML = '<input type="checkbox" data-tester-notes' + (notes() ? " checked" : "") + "> Show teacher notes";
      nl.querySelector("input").addEventListener("change", function (e) { setNotes(e.target.checked); reload(); });
      var path = doc.createElement("span"); path.setAttribute("role", "group"); path.setAttribute("aria-label", "Pathway for testing"); path.style.cssText = "display:inline-flex;gap:4px";
      [["hs", "High school"], ["col", "College"]].forEach(function (x) { var b = doc.createElement("button"); b.type = "button"; b.textContent = x[1]; b.setAttribute("data-tester-path", x[0]); b.setAttribute("aria-pressed", String(pathNow() === x[0])); b.style.cssText = BTN + (pathNow() === x[0] ? ";background:#fff;color:#7A2E0E" : ""); b.addEventListener("click", function () { setPath(x[0]); reload(); }); path.appendChild(b); });
      var rs = doc.createElement("button"); rs.type = "button"; rs.textContent = "Reset Test Progress"; rs.style.cssText = BTN; rs.setAttribute("data-tester-reset", "");
      rs.addEventListener("click", function () { reset(); if (msg) msg.textContent = "Tester progress cleared. Reloading…"; reload(); });
      var ex = doc.createElement("button"); ex.type = "button"; ex.textContent = "Exit Tester Mode"; ex.style.cssText = BTN; ex.setAttribute("data-tester-exit", "");
      ex.addEventListener("click", function () { exit(); if (/^#\/tester/.test(root.location.hash)) root.location.hash = "#/"; reload(); });
      [lab, nav, rl, nl, path, rs, ex].forEach(function (n) { box.appendChild(n); });
      // A small indicator that stays on screen while scrolling (the bar scrolls away with the header).
      var tag = doc.createElement("a"); tag.href = "#/tester"; tag.id = "slTesterTag"; tag.textContent = "MASTER TESTER" + (restricted() ? " · RESTRICTED" : "");
      tag.setAttribute("aria-label", "Master Tester Mode is on: open the navigator");
      tag.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:9998;padding:4px 8px;border-radius:6px;background:#172238;color:#fff;font:700 12px/1.2 system-ui,sans-serif;letter-spacing:.04em;text-decoration:none;border:2px solid #fff";
      doc.body.appendChild(tag);
      doc.documentElement.setAttribute("data-tester", restricted() ? "restricted" : "on");
    }
    (doc.getElementById("slPreviewTools") || bar).appendChild(box);   // TA6.2f: inside the bar's tools (folded on narrow screens)
  }

  /* ---------- the Module and Lesson Navigator (#/tester) ---------- */
  var IDX = null, LES = {}, REV = {}, OPENMOD = { 1: true };
  function getJ(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function loadIndex() { return IDX ? Promise.resolve(IDX) : getJ("data/learn/index.json").then(function (d) { IDX = d || { placements: [] }; return IDX; }); }
  function loadLesson(id) { return LES[id] !== undefined ? Promise.resolve(LES[id]) : getJ("data/learn/" + encodeURIComponent(id) + ".json").then(function (d) { LES[id] = d; return d; }); }
  function dateOf(key) { try { var g = root.SL2 && root.SL2.group ? root.SL2.group() : null; return root.SLLearn && root.SLLearn.keyFirstDate ? root.SLLearn.keyFirstDate(key, g || "odd") : null; } catch (e) { return null; } }
  function cardsFor(Ls) {
    var p = pathNow();
    return (Ls.cards || []).filter(function (c) { return !(c.path === "col" && p !== "col") && !(c.path === "hs" && p === "col"); });
  }
  function lessonHtml(pl) {
    var Ls = LES[pl.lesson], id = esc(pl.lesson), d = dateOf(pl.key), u = Number((/^u(\d)/.exec(pl.lesson) || [])[1] || 0);
    var head = '<h4 class="tg-h4"><a href="#/concept/' + id + (pl.kind === "review" ? "/review" : "") + '">' + esc(Ls ? pick(Ls.title) : pl.lesson) + "</a></h4>" +
      '<p class="sl2-small">' + esc(pl.key) + (d ? " · " + esc(d) : "") + " · " + esc(pl.kind) + (Ls ? " · " + (Ls.status === "approved" ? L("approved", "aprobada") : L("draft", "borrador")) : "") + "</p>";
    var links = [];
    if (d && u) links.push('<a href="#/unit/' + u + "/day/" + esc(d) + '">' + L("Class day", "Día de clase") + "</a>");
    if (Ls && pl.kind !== "review") links.push('<a href="#/concept/' + id + '/challenge">' + L("SkillScore Challenge", "Desafío SkillScore") + "</a>");
    var cards = Ls ? cardsFor(Ls).map(function (c) { return '<li><a href="#/concept/' + id + "/card/" + esc(c.id) + '">' + esc(c.id) + "</a> " + esc(pick(c.heading) || c.type) + "</li>"; }).join("") : "";
    return '<li class="tg-lesson" data-tester-lesson="' + id + '">' + head + (links.length ? "<p>" + links.join(" · ") + "</p>" : "") +
      (cards ? '<details><summary>' + L("Cards", "Tarjetas") + " (" + cardsFor(Ls).length + ")</summary><ol class=\"tg-cards\">" + cards + "</ol></details>" : (Ls === undefined ? '<p class="sl2-small">…</p>' : "")) + "</li>";
  }
  function moduleHtml(u) {
    var pls = ((IDX && IDX.placements) || []).filter(function (p) { return new RegExp("^u" + u.id + "-").test(p.lesson); });
    var seen = {}, rows = pls.filter(function (p) { var k = p.lesson + "@" + p.key; if (seen[k]) return false; seen[k] = 1; return true; });
    var extra = ['<a href="#/unit/' + u.id + '">' + L("Module page", "Página del módulo") + "</a>", '<a href="#/unit/' + u.id + '/lessons">' + L("Lessons and speaking assignment", "Lecciones y discurso") + "</a>"];
    if (REV[u.id]) extra.push('<a href="#/review/u' + u.id + '">' + L("Module Review", "Repaso del módulo") + "</a>");
    if (u.id === 1) extra.push('<a href="#/reflect">' + L("After the Podium reflection", "Reflexión After the Podium") + "</a>");
    return '<details class="tg-mod" data-tester-module="' + u.id + '"' + (OPENMOD[u.id] ? " open" : "") + "><summary><b>" + L("Module ", "Módulo ") + u.id + ": " + esc(pick(u.title) || u.name || "") + "</b> · " + rows.length + " " + L("placements", "ubicaciones") + "</summary>" +
      "<p>" + extra.join(" · ") + "</p>" + (rows.length ? '<ol class="tg-lessons">' + rows.map(lessonHtml).join("") + "</ol>" : '<p class="sl2-small">' + L("No interactive lessons are placed in this module yet.", "Todavía no hay lecciones interactivas en este módulo.") + "</p>") + "</details>";
  }
  function view() {
    if (!on()) return '<div class="wrap sl2 app-view" id="sl2-main" data-notr><h1 class="sl2-h1">Master Tester Mode</h1><p>' + L("Master Tester Mode is off. Turn it on from the Development Preview bar.", "El modo de prueba maestro está desactivado. Actívalo desde la barra de vista previa.") + "</p></div>";
    var D = root.SL_DATA || {}, units = (D.units && D.units.units) || [];
    var ext = IDX && IDX.extended ? '<a href="#/extended">' + L("Extended Learning", "Aprendizaje ampliado") + "</a> · " : "";
    return '<div class="wrap sl2 app-view" id="sl2-main" data-notr data-tester-nav><p class="app-eyebrow">Master Tester Mode · ' + (restricted() ? L("normal student restrictions", "restricciones normales") : L("all access", "acceso completo")) + " · " + (pathNow() === "col" ? L("College", "Universidad") : L("High school", "Preparatoria")) + "</p>" +
      '<h1 class="sl2-h1" tabindex="-1">' + L("Module and Lesson Navigator", "Navegador de módulos y lecciones") + "</h1>" +
      "<p>" + L("Every available lesson, card and activity in this preview. Opening something never marks it complete; skipped checks stay unanswered. Your test progress is kept apart from preview and student progress.", "Todas las lecciones, tarjetas y actividades disponibles en esta vista previa. Abrir algo nunca lo marca como completo; las comprobaciones omitidas quedan sin responder. Tu progreso de prueba se guarda aparte.") + "</p>" +
      "<p>" + ext + '<a href="#/labs">' + L("Learning Labs", "Laboratorios") + '</a> · <a href="#/apply/impromptu">' + L("Impromptu speaking", "Discurso improvisado") + '</a> · <a href="#/speaking-way">Speaking Way</a> · <a href="#/theory">' + L("Theory Library", "Biblioteca de teoría") + '</a> · <a href="#/btp">Beyond the Podium</a> · <a href="#/calendar">' + L("Calendar", "Calendario") + '</a> · <a href="#/today">' + L("Today's Lesson", "Lección de hoy") + "</a></p>" +
      (IDX ? units.map(moduleHtml).join("") : '<p class="sl2-small">…</p>') + "</div>";
  }
  function redraw() { var m = doc.querySelector("[data-tester-nav]"); if (m && /^#\/tester/.test(root.location.hash)) { m.outerHTML = view(); after(); } }
  function after() {
    var m = doc.querySelector("[data-tester-nav]"); if (!m) return;
    m.querySelectorAll("details.tg-mod").forEach(function (d) {
      d.addEventListener("toggle", function () { var id = Number(d.getAttribute("data-tester-module")); OPENMOD[id] = d.open; if (d.open) fill(id); });
      if (d.open) fill(Number(d.getAttribute("data-tester-module")));
    });
  }
  function fill(u) {
    var pls = ((IDX && IDX.placements) || []).filter(function (p) { return new RegExp("^u" + u + "-").test(p.lesson); });
    var need = pls.map(function (p) { return p.lesson; }).filter(function (id, i, a) { return a.indexOf(id) === i && LES[id] === undefined; });
    var rv = REV[u] === undefined ? getJ("data/learn/review/u" + u + ".json").then(function (d) { REV[u] = !!d; return true; }) : Promise.resolve(false);
    if (!need.length) { rv.then(function (ch) { if (ch) redraw(); }); return; }
    Promise.all(need.map(loadLesson).concat([rv])).then(redraw);
  }
  function register() {
    var X = root.SL2; if (!X || !X.addRoute) return;
    X.addRoute("tester", { view: function () { return view(); }, after: function () { loadIndex().then(function () { var m = doc.querySelector("[data-tester-nav]"); if (m && !m.querySelector(".tg-mod")) redraw(); else after(); }); } });
  }

  root.SLTester = { on: on, restricted: restricted, free: free, notes: notes, setNotes: setNotes, enter: enter, exit: exit, reset: reset, setRestrict: setRestrict, setPath: setPath, path: pathNow,
    view: view, core: { hash: hash, HASH: HASH } };
  seed();   // before the page's scripts read the setup
  if (doc) {
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", controls); else controls();
    doc.addEventListener("speakup:ready", function () { register(); controls(); });
  }
})(typeof window !== "undefined" ? window : globalThis);
