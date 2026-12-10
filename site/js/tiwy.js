/* Speak Up | The Speaking Lab — Take It With You achievements (TA1-22, Mr. Bennett, Nov 30, 2026). Prototype.
   js/conversations.js stays storage-free: it only announces each Take It With You choice (event "sl:tiwy"). This file counts
   tries in page memory, marks an activity complete when every situation got the best choice within two tries, and keeps
   only { activity id: date } in speakup-tiwy-v1 (never choices). Levels: 1, 5, 10, 20 completed activities (bronze, silver,
   gold, teal emblems, real text, never color alone). Optional, ungraded, no locks; shown on the preview, a local copy or in
   teacher view until data/prototypes/tiwy-achievements.json is approved (the production filter removes it). */
(function (root) {
  "use strict";
  var KEY = "speakup-tiwy-v1", D = null, doc = root.document, TRIES = {}, OK = {};
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function staff() { try { if (root.SLBuild && root.SLBuild.preview) return true; if (root.SL2 && root.SL2.teacherOn && root.SL2.teacherOn()) return true; var h = root.location.hostname; return root.location.protocol === "file:" || h === "localhost" || h === "127.0.0.1"; } catch (e) { return false; } }
  function on() { return !!(D && (D.status === "approved" || staff())); }
  function load() { try { var r = JSON.parse(root.localStorage.getItem(KEY) || "null"); return r && r.v === 1 && r.done && typeof r.done === "object" ? r : { v: 1, done: {} }; } catch (e) { return { v: 1, done: {} }; } }
  /** Count and levels from a record (pure; tested). */
  function status(rec, levels) {
    var n = Object.keys((rec && rec.done) || {}).filter(function (k) { return /^[a-z0-9:-]{1,80}$/.test(k); }).length;
    var earned = levels.filter(function (l) { return n >= l.count; }), next = levels.filter(function (l) { return n < l.count; })[0] || null;
    return { count: n, earned: earned, top: earned[earned.length - 1] || null, next: next, toNext: next ? next.count - n : 0 };
  }
  var TONES = { bronze: ["#B0703A", "#F6E6D8"], silver: ["#7B8494", "#ECEFF3"], gold: ["#B8860B", "#FFF6DB"], teal: ["#14666C", "#DDF3EB"] };
  function emblem(level, lang, earned) {
    var t = TONES[level.tone] || TONES.teal, nm = lang === "es" ? level.name.es : level.name.en;
    return '<span class="tw-badge' + (earned ? " is-earned" : "") + '" style="--tw-c:' + t[0] + ";--tw-bg:" + t[1] + '"><svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="17" fill="' + (earned ? t[1] : "none") + '" stroke="' + t[0] + '" stroke-width="3"' + (earned ? "" : ' stroke-dasharray="4 3"') + '/><path d="M12 22c3-6 13-6 16 0M20 10v6M14 26l6 4 6-4" fill="none" stroke="' + t[0] + '" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '<span><b>' + esc(nm) + '</b><span class="tw-bc">' + level.count + (lang === "es" ? (level.count === 1 ? " actividad" : " actividades") : (level.count === 1 ? " activity" : " activities")) + (earned ? "" : (lang === "es" ? " · por lograr" : " · to earn")) + "</span></span></span>";
  }
  function progressHtml(lang, justDone, newly) {
    var es = lang === "es", s = status(load(), D.levels), d = D.duke[s.count % D.duke.length];
    return '<div class="tw-ach" role="status">' + (justDone ? '<p class="tw-done">✓ ' + (es ? "Actividad completa." : "Activity complete.") + "</p>" : "") +
      (newly ? '<p class="tw-unlock"><b>' + (es ? "¡Logro desbloqueado!" : "Achievement unlocked!") + "</b></p>" + emblem(newly, lang, true) + '<p class="cv-small">' + esc(es ? newly.what.es : newly.what.en) + "</p>" : "") +
      '<p>' + (es ? "Actividades completadas: " : "Activities completed: ") + "<b>" + s.count + "</b>" + (s.next ? " · " + (es ? "Te faltan " + s.toNext + " para «" + s.next.name.es + "»." : s.toNext + " more to “" + s.next.name.en + ".”") : "") + "</p>" +
      (s.next ? '<div class="tw-bar" role="img" aria-label="' + esc((es ? "Progreso: " : "Progress: ") + s.count + " / " + s.next.count) + '"><span style="width:' + Math.round(100 * s.count / s.next.count) + '%"></span></div>' : "") +
      (justDone ? '<p class="tw-duke"><b>Duke:</b> ' + esc(es ? d.es : d.en) + "</p>" : "") + '<p class="cv-small">' + esc(es ? D.privacy.es : D.privacy.en) + "</p></div>";
  }
  /** The series for the achievement collection and the Learning Journey (all four, earned ones unlocked). */
  function collectionHtml(lang) {
    if (!on()) return ""; var s = status(load(), D.levels), es = lang === "es";
    return '<section class="tw-coll" aria-labelledby="tw-coll-h"><h3 class="sl2-h3" id="tw-coll-h">' + (es ? "Llévalo contigo: logros" : "Take It With You achievements") + '</h3><p class="cv-small">' + (es ? "Actividades completadas: " : "Activities completed: ") + s.count + "</p><div class=\"tw-badges\">" +
      D.levels.map(function (l) { return emblem(l, lang, s.count >= l.count); }).join("") + "</div></section>";
  }
  if (doc) doc.addEventListener("sl:tiwy", function (ev) {
    if (!on()) return; var x = ev.detail || {}; if (!x.activity || !x.scenario || !x.el) return;
    var k = x.activity + "|" + x.scenario; TRIES[k] = (TRIES[k] || 0) + 1;
    var take = x.el.closest(".cv-take"); if (!take) return;
    var fb = x.el.querySelector(".tw-fb");
    if (x.correct && TRIES[k] <= D.maxTries) OK[k] = true;
    else if (x.correct && fb) fb.textContent += " " + (x.lang === "es" ? "Esta situación cuenta para tu logro cuando la aciertes en uno o dos intentos; vuelve a intentarlo más tarde." : "This situation counts toward your achievement when you find the best choice in one or two tries; try it again later.");
    var all = x.scenarios.every(function (sid) { return OK[x.activity + "|" + sid]; });
    var R = load(), was = status(R, D.levels), justDone = false;
    if (all && !R.done[x.activity]) { R.done[x.activity] = new Date().toISOString().slice(0, 10); try { root.localStorage.setItem(KEY, JSON.stringify({ v: 1, done: R.done })); } catch (e) {} justDone = true; }
    var now = status(load(), D.levels), newly = justDone && now.earned.length > was.earned.length ? now.top : null;
    var box = take.querySelector(".tw-ach"); var html = progressHtml(x.lang, justDone, newly);
    if (box) box.outerHTML = html; else take.insertAdjacentHTML("beforeend", html);
  });
  if (root.fetch) (root.SLProtoFetch ? root.SLProtoFetch("tiwy-achievements.json") : root.fetch("data/prototypes/tiwy-achievements.json", { cache: "no-cache" })).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.levels) ? d : null; });
  root.SLTiwy = { on: on, status: status, collectionHtml: collectionHtml, progressHtml: function (l) { return D ? progressHtml(l, false, null) : ""; }, KEY: KEY, data: function () { return D; } };
})(typeof window !== "undefined" ? window : globalThis);
