/* Practice Studio: a reusable, low-pressure speaking-practice component (PRIVATE pilot, Dec 15, 2026).
   Data: data/pilots-v2.json practiceStudio.studios.<id> (placements "lesson:card"). On a practice card with a studio, the
   card's own prompt is replaced by the studio; the card's heading, its approved sentence frames (useCardFrames) and the
   lesson's existing Continue rule stay as they are. Any module can reuse it by adding a studio with placements.
   What it does: students choose their starting point among three progressively challenging audiences (private practice,
   a partner, a small group); each shows its own prompt, the sentence starters, an example, an OPTIONAL 30-second timer
   (start, pause, reset; it can be ignored), Duke's coaching and a reflection prompt.
   What it never does: no microphone, recording, typing, AI evaluation, grading, saved answers or locks. The chosen audience
   and the timer live in page memory only (nothing is written to storage). */
(function (root) {
  "use strict";
  var doc = root.document; if (!doc) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pick = function (v, lang) { return v ? (lang === "es" ? (v.es != null ? v.es : v.en) : v.en) : ""; };
  var UI = {
    kick: ["Practice Studio", "Estudio de práctica"], choose: ["Choose your audience", "Elige tu público"],
    chooseNote: ["Start wherever you feel comfortable. You can change it any time.", "Empieza donde te sientas a gusto. Puedes cambiarlo cuando quieras."],
    level: ["Level", "Nivel"], starters: ["Sentence starters", "Inicios de oración"], example: ["Read an example", "Lee un ejemplo"],
    timer: ["Optional timer", "Temporizador opcional"], start: ["Start timer", "Iniciar"], pause: ["Pause", "Pausa"], resume: ["Resume", "Continuar"],
    reset: ["Reset", "Reiniciar"], again: ["Start again", "Otra vez"], timeUp: ["Time. Keep going if you need more.", "Tiempo. Sigue si necesitas más."],
    secs: ["seconds left", "segundos restantes"], duke: ["Duke", "Duke"], dukeAlt: ["Duke, the Speaking Lab bulldog", "Duke, el bulldog de Speaking Lab"],
    nothing: ["No microphone, recording or grades. Nothing here is saved.", "Sin micrófono, grabación ni calificaciones. Aquí no se guarda nada."]
  };
  var ui = function (k, lang) { return UI[k][lang === "es" ? 1 : 0]; };
  var DUKE = "media/companion/duke-portrait-640.webp";
  var STATE = {};   // page memory per placement: { level, left, running, until }
  var timers = {};

  function cfg() { var P = root.SLPilots && root.SLPilots.part("practiceStudio"); return P && P.studios ? P.studios : null; }
  /** The studio placed on lesson:card, or null. Pure on the data. */
  function studioFor(studios, lessonId, cardId) {
    var key = lessonId + ":" + cardId, out = null;
    Object.keys(studios || {}).forEach(function (id) { var s = studios[id]; if (!out && s && (s.placements || []).indexOf(key) >= 0) out = Object.assign({ id: id }, s); });
    return out;
  }
  function covers(lessonId, cardId) { var S = cfg(); return !!(S && studioFor(S, lessonId, cardId)); }
  function st(key, S) { return STATE[key] || (STATE[key] = { level: 0, left: (S.timer && S.timer.seconds) || 30, running: false, until: 0 }); }
  function fmt(n) { n = Math.max(0, Math.ceil(n)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); }

  /** The studio's HTML for a card (c = the lesson card: its frames are reused when useCardFrames). o = { lang }. */
  function html(lessonId, c, o) {
    var S = cfg() && studioFor(cfg(), lessonId, c.id); if (!S) return "";
    var lang = o && o.lang === "es" ? "es" : "en", key = lessonId + ":" + c.id, s = st(key, S), L = S.levels || [], lv = L[s.level] || L[0];
    var gid = "ps-" + esc(key.replace(/[^a-z0-9]/gi, "-"));
    var frames = [].concat(S.useCardFrames && c.frames ? (pick(c.frames, lang) || []) : [], pick(S.starters, lang) || []);
    var levels = L.map(function (x, i) {
      return '<label class="ps-level' + (i === s.level ? " is-on" : "") + '"><input type="radio" name="' + gid + '" value="' + i + '" data-ps-level="' + esc(key) + '"' + (i === s.level ? " checked" : "") + '>' +
        '<span class="ps-n" aria-hidden="true">' + (i + 1) + '</span><span class="ps-lt"><b>' + esc(pick(x.name, lang)) + "</b><small>" + esc(pick(x.audience, lang)) + "</small></span></label>"; }).join("");
    var total = (S.timer && S.timer.seconds) || 30;
    var tbtn = s.running ? ui("pause", lang) : s.left <= 0 ? ui("again", lang) : s.left < total ? ui("resume", lang) : ui("start", lang);
    return '<div class="ps" data-ps="' + esc(key) + '" data-ps-frames="' + esc(JSON.stringify(c.frames || null)) + '" lang="' + lang + '">' +
      '<p class="ps-kick"><span aria-hidden="true">◎</span> ' + ui("kick", lang) + "</p>" +
      '<p class="ps-intro">' + esc(pick(S.intro, lang)) + "</p>" +
      '<div class="ps-grid"><fieldset class="ps-levels"><legend>' + ui("choose", lang) + '</legend><p class="ps-small">' + ui("chooseNote", lang) + "</p>" + levels + "</fieldset>" +
      '<div class="ps-work" aria-live="off"><p class="ps-aud">' + ui("level", lang) + " " + (s.level + 1) + " · " + esc(pick(lv.audience, lang)) + '</p><h3 class="ps-h">' + esc(pick(lv.name, lang)) + "</h3>" +
      '<p class="ps-prompt">' + esc(pick(lv.prompt, lang)) + "</p>" +
      (frames.length ? '<div class="ps-box"><h4 class="ps-h4">' + ui("starters", lang) + '</h4><ul class="ps-frames">' + frames.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
        (S.example ? '<details class="ps-ex"><summary>' + ui("example", lang) + "</summary><p>" + esc(pick(S.example, lang)) + "</p></details>" : "") + "</div>" : "") +
      (S.timer ? '<div class="ps-timer" role="group" aria-label="' + ui("timer", lang) + '"><span class="ps-tl">' + ui("timer", lang) + '</span><b class="ps-clock" role="timer" aria-label="' + fmt(s.left) + " " + ui("secs", lang) + '" data-ps-clock>' + fmt(s.left) + "</b>" +
        '<button type="button" class="btn primary ps-tbtn" data-ps-timer="' + esc(key) + '">' + tbtn + '</button> <button type="button" class="btn ps-treset" data-ps-reset="' + esc(key) + '">' + ui("reset", lang) + "</button>" +
        '<span class="sr" role="status" aria-live="polite" data-ps-live></span></div><p class="ps-small">' + esc(pick(S.timerNote, lang)) + "</p>" : "") +
      '<p class="ps-small">' + esc(pick(S.alternative, lang)) + "</p>" +
      '<div class="ps-coach"><img src="' + DUKE + '" alt="" width="56" height="56" loading="lazy" decoding="async"><p><b>' + ui("duke", lang) + "</b><br>" + esc(pick(S.coach, lang)) + "</p></div>" +
      '<p class="ps-reflect">' + esc(pick(S.reflect, lang)) + '</p><p class="ps-small ps-nothing">' + ui("nothing", lang) + "</p></div></div></div>";
  }
  function box(key) { var all = doc.querySelectorAll("[data-ps]"); for (var i = 0; i < all.length; i++) if (all[i].getAttribute("data-ps") === key) return all[i]; return null; }
  function paint(key) {
    var b = box(key), s = STATE[key]; if (!b || !s) return;
    var lang = b.getAttribute("lang"), c = b.querySelector("[data-ps-clock]"), btn = b.querySelector("[data-ps-timer]"), S = cfg() && studioFor(cfg(), key.split(":")[0], key.split(":")[1]);
    var total = (S && S.timer && S.timer.seconds) || 30;
    if (c) { c.textContent = fmt(s.left); c.setAttribute("aria-label", fmt(s.left) + " " + ui("secs", lang)); }
    if (btn) btn.textContent = s.running ? ui("pause", lang) : s.left <= 0 ? ui("again", lang) : s.left < total ? ui("resume", lang) : ui("start", lang);
  }
  function stopTimer(key) { var s = STATE[key]; if (timers[key]) { clearInterval(timers[key]); delete timers[key]; } if (s && s.running) { s.left = Math.max(0, (s.until - Date.now()) / 1000); s.running = false; } paint(key); }
  function startTimer(key) {
    var s = STATE[key]; if (!s) return; var S = cfg() && studioFor(cfg(), key.split(":")[0], key.split(":")[1]); var total = (S && S.timer && S.timer.seconds) || 30;
    if (s.left <= 0) s.left = total;
    s.running = true; s.until = Date.now() + s.left * 1000; paint(key);
    timers[key] = setInterval(function () {
      var b = box(key); if (!b) { stopTimer(key); return; }          // the card or page changed: stop quietly
      s.left = Math.max(0, (s.until - Date.now()) / 1000);
      if (s.left <= 0) { stopTimer(key); var lv = b.querySelector("[data-ps-live]"); if (lv) lv.textContent = ui("timeUp", b.getAttribute("lang")); }
      paint(key);
    }, 200);
  }
  doc.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-ps-timer],[data-ps-reset]") : null; if (!t) return;
    var key = t.getAttribute("data-ps-timer") || t.getAttribute("data-ps-reset"); if (!STATE[key]) return;
    if (t.hasAttribute("data-ps-reset")) { stopTimer(key); var S = cfg() && studioFor(cfg(), key.split(":")[0], key.split(":")[1]); STATE[key].left = (S && S.timer && S.timer.seconds) || 30; var lv = box(key) && box(key).querySelector("[data-ps-live]"); if (lv) lv.textContent = ""; paint(key); return; }
    if (STATE[key].running) stopTimer(key); else startTimer(key);
  });
  /* Choosing an audience redraws only the studio (focus stays on the chosen option; the timer is reset for the new level). */
  doc.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.hasAttribute || !t.hasAttribute("data-ps-level")) return;
    var key = t.getAttribute("data-ps-level"), b = box(key), s = STATE[key]; if (!b || !s) return;
    stopTimer(key); s.level = Number(t.value) || 0; var S = cfg() && studioFor(cfg(), key.split(":")[0], key.split(":")[1]); s.left = (S && S.timer && S.timer.seconds) || 30;
    var parts = key.split(":"), fr = null; try { fr = JSON.parse(b.getAttribute("data-ps-frames") || "null"); } catch (x) { fr = null; }
    var wrap = doc.createElement("div"); wrap.innerHTML = html(parts[0], { id: parts[1], frames: fr }, { lang: b.getAttribute("lang") });
    var nb = wrap.firstChild; b.replaceWith(nb);
    var r = nb.querySelector('input[data-ps-level][value="' + s.level + '"]'); if (r) r.focus();
  });
  root.addEventListener("hashchange", function () { Object.keys(timers).forEach(stopTimer); });
  doc.addEventListener("visibilitychange", function () { if (doc.hidden) Object.keys(timers).forEach(stopTimer); });
  root.SLPracticeStudio = { covers: covers, html: html, core: { studioFor: studioFor, fmt: fmt }, state: function () { return JSON.parse(JSON.stringify(STATE)); } };
})(typeof window !== "undefined" ? window : globalThis);
