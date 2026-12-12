/* Speak Up | The Speaking Lab — Speech Games / Juegos de expresión oral (checkpoint 2, Dec 11, 2026; Mr. Bennett's
   direction relayed by Scout). Quick, low-pressure speaking practice: #/games (the three games), #/games/impromptu,
   #/games/switch-sides, #/games/back-to-back. All wording comes from data/games/speech-games.json (approved for the preview; see its reviewBasis).
   Reuses: the Impromptu Speaking Challenge's own topic list (window.IMP_TOPICS, Everyday Life and Fun categories) and its
   timer styles (.iw-timerbox, .iw-big, .iw-bar), the site's buttons, cards and headings, and SL2 routes.
   Privacy and scope: nothing is stored except the student's own "use timers" choice on this device; nothing is sent,
   graded or scored (no SkillScore, achievements or progress records); no microphone, recording, accounts or submission.
   Game state lives in page memory only, so switching language keeps the game where it is, and leaving it touches
   nothing else. Every prompt can be skipped and every timer can be turned off. */
(function (root) {
  "use strict";
  var X = root.SL2, doc = root.document; if (!X || !X.addRoute) return;
  var D = null, TKEY = "speakup-games-timer";
  var ready = root.fetch("data/games/speech-games.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    .then(function (d) { D = d && d.schema === 1 && Array.isArray(d.games) ? d : null; var r = X.route && X.route(); if (r && r.name === "games") X.refresh(); return !!D; });
  var es = function () { try { var S = typeof SL !== "undefined" ? SL : root.SL; if (S && S.isEs) return S.isEs(); } catch (e) {} return /^es/.test(doc.documentElement.lang || ""); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tx = function (v) { return v ? (es() ? v.es || v.en : v.en) : ""; };
  var U = function (k) { return D ? tx(D.ui[k]) : ""; };
  var game = function (id) { return D ? D.games.filter(function (g) { return g.id === id; })[0] : null; };
  var G = function (g, k) { return tx(g.text[k]); };
  function timersOn() { try { return root.localStorage.getItem(TKEY) !== "off"; } catch (e) { return true; } }
  function setTimers(on) { try { root.localStorage.setItem(TKEY, on ? "on" : "off"); } catch (e) {} }
  var mmss = function (ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); };

  /* ---------- state (page memory only) ---------- */
  var S = { imp: null, ws: null, b2b: null }, T = null;   // T: the one running timer
  function resetImp() { S.imp = { prompt: null, seen: [], step: "draw", think: (game("impromptu") || {}).thinkDefault || 30, starter: false }; }
  function resetWs() { S.ws = { pair: null, seen: [], choice: null, step: "draw", alone: false }; }
  function resetB2b() { S.b2b = { version: null, role: null, round: 1, show: false, cmp: false, grid: {}, pic: 0 }; }
  resetImp(); resetWs(); resetB2b();
  function draw(list, seen) { var n = list.length, pool = []; for (var i = 0; i < n; i++) if (seen.indexOf(i) < 0) pool.push(i); if (!pool.length) { seen.length = 0; for (i = 0; i < n; i++) pool.push(i); } var k = pool[Math.floor(Math.random() * pool.length)]; seen.push(k); return k; }
  function topics() { var g = game("impromptu"), all = root.IMP_TOPICS || []; return all.filter(function (t) { return g && g.categories.indexOf(t.c) >= 0; }); }

  /* ---------- timer (one at a time; updates its own box, never re-renders the page) ---------- */
  function stopTimer() { if (T && T.iv) root.clearInterval(T.iv); T = null; }
  function startTimer(kind, sec, onEnd) {
    stopTimer(); T = { kind: kind, total: sec * 1000, end: Date.now() + sec * 1000, left: sec * 1000, paused: false, onEnd: onEnd };
    T.iv = root.setInterval(tick, 250); X.refresh(); focusSel("[data-gm-timer] [data-gm='pause']");
  }
  function tick() {
    if (!T || T.paused) return; T.left = T.end - Date.now();
    var box = doc.querySelector("[data-gm-timer='" + T.kind + "']");
    if (box) { var big = box.querySelector(".iw-big"), bar = box.querySelector(".iw-bar span"); if (big) big.textContent = mmss(T.left); if (bar) bar.style.width = Math.min(100, 100 * (1 - T.left / T.total)) + "%"; box.classList.toggle("warn", T.left <= 10000 && T.left > 0); }
    if (T.left <= 0) { var f = T.onEnd; stopTimer(); if (f) f(); X.refresh(); }
  }
  function say(msg) {   // the page may re-render first, so find the status region when writing (not before)
    root.setTimeout(function () { var s = doc.getElementById("gm-status"); if (s) { s.textContent = ""; root.setTimeout(function () { var t = doc.getElementById("gm-status"); if (t) t.textContent = msg; }, 40); } }, 30);
  }
  function focusSel(sel) { root.setTimeout(function () { var e = doc.querySelector(sel); if (e) { if (!e.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) e.setAttribute("tabindex", "-1"); try { e.focus({ preventScroll: false }); } catch (er) { e.focus(); } } }, 30); }
  function timerBox(kind, label) {
    var on = T && T.kind === kind, left = on ? (T.paused ? T.left : T.end - Date.now()) : 0;
    if (!on) return "";
    return '<div class="iw-timerbox gm-timer" data-gm-timer="' + kind + '"><p class="iw-tl">' + esc(label) + (T.paused ? " · <b>" + esc(U("pause")) + "</b>" : "") + '</p>' +
      '<p class="iw-big" role="timer" aria-live="off" aria-label="' + esc(U("timeLeft")) + '">' + mmss(left) + '</p>' +
      '<div class="iw-bar" aria-hidden="true"><span style="width:' + Math.min(100, 100 * (1 - left / T.total)) + '%"></span></div>' +
      '<p class="sl2-btns gm-center"><button type="button" class="btn" data-gm="pause">' + esc(T.paused ? U("resume") : U("pause")) + '</button> <button type="button" class="btn" data-gm="skiptimer">' + esc(U("stopTimer")) + "</button></p></div>";
  }

  /* ---------- shared page frame ---------- */
  function frame(title, body, gid) {
    return '<div class="wrap sl2 app-view gm-view" id="sl2-main" data-notr' + (gid ? ' data-gm-game="' + gid + '"' : "") + '>' +
      '<p class="sl2-back sl2-noprint">' + (gid ? '<a href="#/games">← ' + esc(U("allGames")) + "</a>" : "") + "</p>" +
      '<p class="app-eyebrow">' + esc(U("tab")) + '</p><h1 class="sl2-h1" id="gm-h" tabindex="-1">' + esc(title) + "</h1>" + body +
      '<p class="sl2-small gm-privacy">' + esc(U("privacy")) + '</p><p role="status" aria-live="polite" class="sr" id="gm-status"></p></div>';
  }
  function timerToggle() {
    return '<div class="gm-opts"><label class="app-check gm-switch"><input type="checkbox" data-gm-timers' + (timersOn() ? " checked" : "") + "> " + esc(U("timerOn")) + "</label>" +
      '<p class="sl2-small">' + esc(U("timerNote")) + "</p></div>";
  }
  function starterHtml(g, k) {
    var s = S.imp; if (!s.starter) return '<p class="sl2-btns"><button type="button" class="btn" data-gm="starter" aria-expanded="false">' + esc(G(g, "starterShow")) + "</button></p>";
    return '<p class="sl2-btns"><button type="button" class="btn" data-gm="starter" aria-expanded="true">' + esc(G(g, "starterShow")) + '</button></p><div class="gm-frame" id="gm-starter"><p class="gm-frame-h">' + esc(G(g, "starterHead")) + "</p><ul>" +
      g.text.starters.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul></div>";
  }

  /* ---------- hub ---------- */
  function hub() {
    return frame(U("tab"), '<p class="sl2-lead">' + esc(U("lead")) + "</p>" + timerToggle() + '<ul class="gm-cards">' +
      D.games.map(function (g) { return '<li class="app-card gm-card"><h2 class="sl2-h2">' + esc(tx(g.title)) + "</h2><p>" + esc(tx(g.blurb)) + '</p><p><a class="btn primary" href="#/games/' + g.id + '" data-gm-play="' + g.id + '">' + esc(U("play")) + '<span class="sr">: ' + esc(tx(g.title)) + "</span> →</a></p></li>"; }).join("") + "</ul>");
  }

  /* ---------- 1. Impromptu Lab ---------- */
  function impromptu() {
    var g = game("impromptu"), s = S.imp, list = topics(), t = s.prompt != null ? list[s.prompt] : null, b = "";
    b += '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>" + timerToggle();
    if (!t) b += '<p class="sl2-btns"><button type="button" class="btn primary iw-go" data-gm="imp-draw">' + esc(G(g, "draw")) + "</button></p>";
    else {
      b += '<section class="gm-prompt" aria-labelledby="gm-ph"><p class="app-eyebrow" id="gm-ph">' + esc(G(g, "yourPrompt")) + '</p><p class="gm-big" id="gm-prompt" tabindex="-1">' + esc(es() ? t.q[1] : t.q[0]) + "</p>" +
        '<p class="sl2-btns"><button type="button" class="btn" data-gm="imp-draw">' + esc(G(g, "drawAnother")) + "</button></p></section>" + starterHtml(g);
      if (s.step === "think") {
        if (timersOn()) {
          b += '<section class="gm-step" aria-labelledby="gm-st"><h2 class="sl2-h2" id="gm-st">' + esc(G(g, "thinkTime")) + "</h2>" +
            (T && T.kind === "think" ? timerBox("think", G(g, "thinkTime")) :
              '<p><label>' + esc(G(g, "thinkTime")) + ' <select data-gm-think>' + g.thinkOptions.map(function (n) { return '<option value="' + n + '"' + (n === s.think ? " selected" : "") + ">" + n + " " + esc(U("seconds")) + "</option>"; }).join("") + "</select></label></p>" +
              '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="imp-think">' + esc(G(g, "startThink")) + '</button> <button type="button" class="btn" data-gm="imp-ready">' + esc(G(g, "ready")) + "</button></p>") + "</section>";
        } else b += '<section class="gm-step" aria-labelledby="gm-st"><h2 class="sl2-h2" id="gm-st">' + esc(G(g, "thinkTime")) + "</h2><p>" + esc(G(g, "thinkUntimed")) + '</p><p class="sl2-btns"><button type="button" class="btn primary" data-gm="imp-ready">' + esc(G(g, "ready")) + "</button></p></section>";
      }
      if (s.step === "speak") {
        b += '<section class="gm-step" aria-labelledby="gm-st"><h2 class="sl2-h2" id="gm-st" tabindex="-1">' + esc(G(g, "speakNow")) + "</h2>";
        if (s.thinkOver) b += '<p class="gm-note">' + esc(G(g, "thinkOver")) + "</p>";
        if (timersOn()) b += T && T.kind === "speak" ? timerBox("speak", G(g, "speakNow")) : '<p class="sl2-btns"><button type="button" class="btn primary iw-go" data-gm="imp-speak">' + esc(G(g, "startSpeak")) + '</button> <button type="button" class="btn" data-gm="imp-done">' + esc(G(g, "done")) + "</button></p>";
        else b += "<p>" + esc(U("untimed")) + '</p><p class="sl2-btns"><button type="button" class="btn primary" data-gm="imp-done">' + esc(G(g, "done")) + "</button></p>";
        b += "</section>";
      }
      if (s.step === "wrap") b += '<section class="gm-step" aria-labelledby="gm-st"><h2 class="sl2-h2" id="gm-st" tabindex="-1">' + esc(s.timeUp ? G(g, "speakOver") : G(g, "done")) + "</h2><p>" + esc(G(g, "wrap")) + '</p><p class="sl2-btns"><button type="button" class="btn primary" data-gm="imp-again">' + esc(G(g, "again")) + '</button> <button type="button" class="btn" data-gm="imp-draw">' + esc(G(g, "drawAnother")) + "</button></p></section>";
    }
    b += '<p class="sl2-btns gm-restart"><button type="button" class="btn" data-gm="restart">' + esc(U("startOver")) + "</button></p>";
    return frame(tx(g.title), b, "impromptu");
  }

  /* ---------- 2. Would You Rather? → Switch Sides ---------- */
  function switchSides() {
    var g = game("switch-sides"), s = S.ws, p = s.pair != null ? g.pairs[s.pair] : null, b = "";
    b += '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>" + timerToggle() +
      '<p><label class="app-check"><input type="checkbox" data-gm-alone' + (s.alone ? " checked" : "") + "> " + esc(U("alone")) + "</label>" + (s.alone ? ' <span class="sl2-small">' + esc(U("aloneNote")) + "</span>" : "") + "</p>";
    if (!p) b += '<p class="sl2-btns"><button type="button" class="btn primary iw-go" data-gm="ws-draw">' + esc(G(g, "draw")) + "</button></p>";
    else {
      var A = tx(p.a), B = tx(p.b), mine = s.choice === "a" ? A : s.choice === "b" ? B : "", other = s.choice === "a" ? B : s.choice === "b" ? A : "";
      b += '<section class="gm-prompt" aria-labelledby="gm-q"><p class="gm-big" id="gm-q" tabindex="-1">' + esc(G(g, "wouldYou")) + " <b>" + esc(A) + "</b> " + esc(G(g, "or")) + " <b>" + esc(B) + "</b>?</p>" +
        '<p class="sl2-btns"><button type="button" class="btn" data-gm="ws-draw">' + esc(G(g, "drawAnother")) + "</button></p></section>";
      var talk = function (k) { return timersOn() ? (T && T.kind === k ? timerBox(k, G(g, "talkTime")) : '<p class="sl2-btns"><button type="button" class="btn" data-gm="ws-talk" data-k="' + k + '">' + esc(G(g, "startTalk")) + "</button></p>") : ""; };
      b += '<section class="gm-step" aria-labelledby="gm-r1"><h2 class="sl2-h2" id="gm-r1" tabindex="-1">' + esc(G(g, "round1")) + "</h2><p>" + esc(G(g, "pick")) + '</p><p class="sl2-btns gm-choices" role="group" aria-labelledby="gm-q">' +
        ["a", "b"].map(function (k) { return '<button type="button" class="btn' + (s.choice === k ? " primary" : "") + '" aria-pressed="' + (s.choice === k) + '" data-gm="ws-pick" data-k="' + k + '">' + esc(k === "a" ? A : B) + "</button>"; }).join(" ") + "</p>";
      if (s.choice) {
        b += '<div class="gm-frame"><p>' + esc(G(g, "frame1").replace("___", mine)) + "</p></div>" + talk("r1");
        if (s.timeUp === "r1") b += '<p class="gm-note">' + esc(G(g, "talkOver")) + "</p>";
        if (!s.alone) b += '<p class="gm-partner">' + esc(G(g, "partner1")) + "</p>";
        if (s.step === "r1") b += '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="ws-r2">' + esc(G(g, "next2")) + "</button></p>";
      }
      b += "</section>";
      if (s.step === "r2" || s.step === "wrap") {
        b += '<section class="gm-step" aria-labelledby="gm-r2"><h2 class="sl2-h2" id="gm-r2" tabindex="-1">' + esc(G(g, "round2")) + "</h2><p>" + esc(G(g, "round2Lead")) + " <b>" + esc(other) + "</b></p>" +
          '<div class="gm-frame"><p>' + esc(G(g, "frame2")) + "</p></div>" + talk("r2");
        if (s.timeUp === "r2") b += '<p class="gm-note">' + esc(G(g, "talkOver")) + "</p>";
        if (!s.alone) b += '<p class="gm-partner">' + esc(G(g, "partner2")) + "</p>";
        if (s.step === "r2") b += '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="ws-finish">' + esc(G(g, "finish")) + "</button></p>";
        b += "</section>";
      }
      if (s.step === "wrap") b += '<section class="gm-step" aria-labelledby="gm-w"><h2 class="sl2-h2" id="gm-w" tabindex="-1">' + esc(G(g, "finish")) + "</h2><p>" + esc(G(g, "wrap")) + '</p><p class="sl2-btns"><button type="button" class="btn primary" data-gm="ws-draw">' + esc(G(g, "drawAnother")) + "</button></p></section>";
    }
    b += '<p class="sl2-btns gm-restart"><button type="button" class="btn" data-gm="restart">' + esc(U("startOver")) + "</button></p>";
    return frame(tx(g.title), b, "switch-sides");
  }

  /* ---------- 3. Back-to-Back Drawing ---------- */
  var SHAPE = {
    circle: '<circle cx="20" cy="20" r="13"/>', square: '<rect x="8" y="8" width="24" height="24"/>',
    triangle: '<path d="M20 6 L34 33 L6 33 Z"/>', star: '<path d="M20 5 L24 16 L35 16 L26 23 L29 34 L20 27 L11 34 L14 23 L5 16 L16 16 Z"/>'
  };
  function shapeSvg(k) { return SHAPE[k] ? '<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">' + SHAPE[k] + "</g></svg>" : ""; }
  function gridHtml(g, cells, other, label) {
    var h = '<table class="gm-grid" aria-label="' + esc(label) + '"><tbody>';
    for (var r = 1; r <= 3; r++) {
      h += "<tr>";
      for (var c = 1; c <= 3; c++) {
        var k = r + "-" + c, v = cells[k] || "empty", diff = other && (other[k] || "empty") !== v;
        h += '<td class="' + (diff ? "gm-diff" : "") + '" aria-label="' + esc(G(g, "row") + " " + r + ", " + G(g, "col") + " " + c + ": " + tx(g.shapes[v]) + (diff ? " (" + G(g, "different") + ")" : "")) + '">' + shapeSvg(v) + '<span class="gm-cell-t" aria-hidden="true">' + (v === "empty" ? "" : esc(tx(g.shapes[v]))) + "</span></td>";
      }
      h += "</tr>";
    }
    return h + "</tbody></table>";
  }
  function pictureHtml(g, i) {
    var p = g.pictures[i];
    return '<figure class="gm-pic"><img src="' + esc(p.src) + '" alt="' + esc(tx(p.name)) + '" width="400" height="300"><figcaption>' + esc(tx(p.name)) + "</figcaption></figure>" +
      '<details class="gm-words"><summary>' + esc(G(g, "inWords")) + "</summary><p>" + esc(tx(p.words)) + "</p></details>";
  }
  function backToBack() {
    var g = game("back-to-back"), s = S.b2b, b = '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>", grid = s.version === "grid", idx = s.round - 1;
    b += '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "chooseVersion")) + "</legend>" +
      [["draw", "vDraw"], ["grid", "vGrid"]].map(function (v) { return '<label class="app-radio"><input type="radio" name="gm-ver" value="' + v[0] + '" data-gm-ver' + (s.version === v[0] ? " checked" : "") + "> " + esc(G(g, v[1])) + "</label>"; }).join("") + "</fieldset>";
    if (s.version) b += '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "chooseRole")) + "</legend>" +
      [["describer", "rDescriber"], ["listener", "rListener"], ["alone", "rAlone"]].map(function (v) { return '<label class="app-radio"><input type="radio" name="gm-role" value="' + v[0] + '" data-gm-role' + (s.role === v[0] ? " checked" : "") + "> " + esc(G(g, v[1])) + "</label>"; }).join("") + "</fieldset>";
    if (s.version && s.role === "alone") {
      b += '<section class="gm-step" aria-labelledby="gm-al"><h2 class="sl2-h2" id="gm-al" tabindex="-1">' + esc(G(g, "rehearse")) + "</h2><p>" + esc(G(g, "aloneLead")) + "</p><ol>" + g.text.aloneSteps.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ol>" +
        "<p>" + esc(G(g, "rehearseLead")) + "</p><ul>" + g.text.tips.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul>" +
        (grid ? '<div class="gm-two"><div><p class="gm-cap">' + esc(tx(g.grids[s.pic].name)) + "</p>" + gridHtml(g, g.grids[s.pic].cells, null, tx(g.grids[s.pic].name)) + "</div></div>" : pictureHtml(g, s.pic)) +
        '<p class="sl2-btns"><button type="button" class="btn" data-gm="b2b-other">' + esc(G(g, "rehearseOther")) + "</button></p></section>";
    } else if (s.version && s.role) {
      b += '<p class="gm-note">' + esc(G(g, "setup")) + "</p>";
      b += '<section class="gm-step" aria-labelledby="gm-rd"><h2 class="sl2-h2" id="gm-rd" tabindex="-1">' + esc(G(g, s.round === 1 ? "round1" : "round2")) + "</h2><p><b>" + esc(G(g, s.round === 1 ? "round1Rule" : "round2Rule")) + "</b></p>";
      var orig = grid ? g.grids[idx] : g.pictures[idx], name = tx(orig.name);
      if (s.role === "describer" && !s.cmp) {
        b += '<p class="sl2-btns"><button type="button" class="btn' + (s.show ? "" : " primary") + '" data-gm="b2b-show" aria-expanded="' + s.show + '">' + esc(G(g, s.show ? "hidePicture" : "showPicture")) + "</button></p>";
        if (s.show) b += grid ? '<p class="gm-cap">' + esc(name) + "</p>" + gridHtml(g, orig.cells, null, name) : pictureHtml(g, idx);
      }
      if (s.role === "listener" && !s.cmp) {
        b += "<p>" + esc(G(g, grid ? "listenerGrid" : "listenerDraw")) + "</p>";
        if (grid) {
          b += '<table class="gm-grid gm-pick"><tbody>';
          for (var r = 1; r <= 3; r++) { b += "<tr>"; for (var c = 1; c <= 3; c++) { var k = r + "-" + c, v = s.grid[k] || "empty";
            b += "<td>" + shapeSvg(v) + '<label class="sr" for="gm-c' + k + '">' + esc(G(g, "row") + " " + r + ", " + G(g, "col") + " " + c) + '</label><select id="gm-c' + k + '" data-gm-cell="' + k + '">' +
              ["empty", "circle", "square", "triangle", "star"].map(function (o) { return '<option value="' + o + '"' + (o === v ? " selected" : "") + ">" + esc(tx(g.shapes[o])) + "</option>"; }).join("") + "</select></td>"; } b += "</tr>"; }
          b += "</tbody></table>";
        }
      }
      if (!s.cmp) b += '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="b2b-compare">' + esc(G(g, "compare")) + "</button></p>";
      else {
        b += '<section aria-labelledby="gm-cmp"><h3 class="sl2-h3" id="gm-cmp" tabindex="-1">' + esc(G(g, "compare")) + "</h3><p>" + esc(G(g, "compareLead")) + "</p>";
        if (grid && s.role === "listener") b += '<div class="gm-two"><div><p class="gm-cap">' + esc(G(g, "yours")) + "</p>" + gridHtml(g, s.grid, orig.cells, G(g, "yours")) + '</div><div><p class="gm-cap">' + esc(G(g, "original")) + "</p>" + gridHtml(g, orig.cells, null, G(g, "original") + ": " + name) + "</div></div>";
        else b += grid ? '<p class="gm-cap">' + esc(G(g, "original")) + "</p>" + gridHtml(g, orig.cells, null, G(g, "original") + ": " + name) : pictureHtml(g, idx);
        b += '<div class="gm-frame"><p>' + esc(s.round === 1 ? G(g, "q1") : G(g, grid ? "q2Grid" : "q2")) + "</p>" + (s.round === 2 ? "<p>" + esc(G(g, "feedback")) + "</p>" : "") + "</div>";
        b += s.round === 1 ? '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="b2b-next">' + esc(G(g, "nextRound")) + "</button></p>" : '<p class="sl2-small">' + esc(G(g, "switchRoles")) + "</p>";
        b += "</section>";
      }
      b += "</section>";
    }
    b += '<p class="sl2-btns gm-restart"><button type="button" class="btn" data-gm="restart">' + esc(U("startOver")) + "</button></p>";
    return frame(tx(g.title), b, "back-to-back");
  }

  /* ---------- route ---------- */
  var VIEWS = { impromptu: impromptu, "switch-sides": switchSides, "back-to-back": backToBack };
  var lastGame = null;
  X.addRoute("games", {
    view: function (r) {
      if (!D) return '<div class="wrap sl2 app-view" id="sl2-main"><p class="sl2-small" role="status">…</p></div>';
      var id = r.args && r.args[0];
      if (id !== lastGame) { if (T) stopTimer(); lastGame = id; }   // leaving a game stops its timer; nothing else changes
      return id && VIEWS[id] && !r.args[1] ? VIEWS[id]() : hub();
    },
    after: function () { var f = doc.querySelector("[data-gm-focus]"); if (f) f.removeAttribute("data-gm-focus"); }
  });
  root.addEventListener("hashchange", function () { if (!/^#\/games\//.test(location.hash) && T) stopTimer(); });

  function rerender(sel) { X.refresh(); if (sel) focusSel(sel); }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-gm]"); if (!t || !doc.querySelector(".gm-view")) return;
    var a = t.getAttribute("data-gm"), si = S.imp, sw = S.ws, sb = S.b2b, gi = game("impromptu"), gw = game("switch-sides");
    if (a === "pause" && T) { if (T.paused) { T.end = Date.now() + T.left; T.paused = false; } else { T.left = T.end - Date.now(); T.paused = true; } rerender("[data-gm='pause']"); return; }
    if (a === "skiptimer" && T) { var f = T.onEnd; stopTimer(); if (f) f(true); rerender("#gm-st, #gm-r1, #gm-r2"); return; }
    if (a === "restart") { stopTimer(); var gid = doc.querySelector(".gm-view").getAttribute("data-gm-game"); if (gid === "impromptu") resetImp(); if (gid === "switch-sides") resetWs(); if (gid === "back-to-back") resetB2b(); rerender("#gm-h"); say(U("startOver")); return; }
    // Impromptu Lab
    if (a === "imp-draw") { stopTimer(); si.prompt = draw(topics(), si.seen); si.step = "think"; si.thinkOver = false; si.timeUp = false; rerender("#gm-prompt"); return; }
    if (a === "imp-again") { si.step = "think"; si.thinkOver = false; si.timeUp = false; rerender("#gm-st"); return; }
    if (a === "starter") { si.starter = !si.starter; rerender("[data-gm='starter']"); return; }
    if (a === "imp-think") { startTimer("think", si.think, function (skipped) { si.step = "speak"; si.thinkOver = !skipped; if (!skipped) say(G(gi, "thinkOver")); }); return; }
    if (a === "imp-ready") { stopTimer(); si.step = "speak"; si.thinkOver = false; rerender("#gm-st"); return; }
    if (a === "imp-speak") { startTimer("speak", gi.speakSec, function (skipped) { si.step = "wrap"; si.timeUp = !skipped; if (!skipped) say(G(gi, "speakOver")); }); return; }
    if (a === "imp-done") { stopTimer(); si.step = "wrap"; si.timeUp = false; rerender("#gm-st"); return; }
    // Switch Sides
    if (a === "ws-draw") { stopTimer(); sw.pair = draw(gw.pairs, sw.seen); sw.choice = null; sw.step = "r1"; sw.timeUp = null; rerender("#gm-q"); return; }
    if (a === "ws-pick") { sw.choice = t.getAttribute("data-k"); if (sw.step === "wrap") sw.step = "r1"; rerender("[data-gm='ws-pick'][data-k='" + sw.choice + "']"); return; }
    if (a === "ws-talk") { var k = t.getAttribute("data-k"); sw.timeUp = null; startTimer(k, gw.speakSec, function (skipped) { if (!skipped) { sw.timeUp = k; say(G(gw, "talkOver")); } }); return; }
    if (a === "ws-r2") { stopTimer(); sw.step = "r2"; sw.timeUp = null; rerender("#gm-r2"); return; }
    if (a === "ws-finish") { stopTimer(); sw.step = "wrap"; rerender("#gm-w"); return; }
    // Back-to-Back
    if (a === "b2b-show") { sb.show = !sb.show; rerender("[data-gm='b2b-show']"); return; }
    if (a === "b2b-compare") { sb.cmp = true; sb.show = false; rerender("#gm-cmp"); return; }
    if (a === "b2b-next") { sb.round = 2; sb.cmp = false; sb.show = false; sb.grid = {}; rerender("#gm-rd"); return; }
    if (a === "b2b-other") { sb.pic = sb.pic ? 0 : 1; rerender("#gm-al"); return; }
  });
  doc.addEventListener("change", function (e) {
    var t = e.target; if (!doc.querySelector(".gm-view")) return;
    if (t.matches("[data-gm-timers]")) { setTimers(t.checked); if (!t.checked) stopTimer(); rerender("[data-gm-timers]"); return; }
    if (t.matches("[data-gm-think]")) { S.imp.think = Number(t.value) || 30; return; }
    if (t.matches("[data-gm-alone]")) { S.ws.alone = t.checked; rerender("[data-gm-alone]"); return; }
    if (t.matches("[data-gm-ver]")) { var r = S.b2b.role; resetB2b(); S.b2b.version = t.value; S.b2b.role = r; rerender("[data-gm-ver][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-role]")) { var v = S.b2b.version; resetB2b(); S.b2b.version = v; S.b2b.role = t.value; rerender("[data-gm-role][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-cell]")) { S.b2b.grid[t.getAttribute("data-gm-cell")] = t.value; var td = t.closest("td"), svg = td && td.querySelector("svg"); if (td) { if (svg) svg.remove(); td.insertAdjacentHTML("afterbegin", shapeSvg(t.value)); } return; }   // no re-render: focus stays put
  });

  var css = doc.createElement("style");
  css.textContent = ".gm-view .gm-cards{list-style:none;padding:0;margin:16px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}" +
    ".gm-view .gm-card{margin:0;display:flex;flex-direction:column}.gm-view .gm-card h2{margin-top:0}.gm-view .gm-card p:last-child{margin-top:auto}" +
    ".gm-view .gm-opts{margin:8px 0 14px}.gm-view .gm-opts .sl2-small{margin:2px 0 0}" +
    ".gm-view .gm-prompt{border:2px solid var(--m1,#14666C);border-radius:14px;padding:14px 16px;margin:14px 0;background:var(--m1-tint,#E7F2F2)}" +
    ".gm-view .gm-big{font-size:1.35rem;font-weight:700;line-height:1.35;margin:4px 0 10px}" +
    ".gm-view .gm-frame{border-left:4px solid var(--m1,#14666C);padding:6px 12px;margin:10px 0;background:var(--surface,transparent)}.gm-view .gm-frame p{margin:4px 0;font-weight:600}.gm-view .gm-frame-h{font-weight:700}" +
    ".gm-view .gm-step{margin:18px 0}.gm-view .gm-note{font-weight:600}.gm-view .gm-partner{border:1px dashed var(--line,#ccc);border-radius:10px;padding:8px 12px}" +
    ".gm-view .gm-center{justify-content:center}.gm-view .gm-restart{margin-top:24px}.gm-view .gm-fs{margin:10px 0}" +
    ".gm-view .gm-pic{margin:10px 0;max-width:420px}.gm-view .gm-pic img{display:block;width:100%;height:auto;border:2px solid var(--line,#ccc);border-radius:10px;background:#fff}.gm-view .gm-pic figcaption{font-weight:600;margin-top:4px}" +
    ".gm-view .gm-grid{border-collapse:collapse;margin:8px 0;table-layout:fixed;width:min(100%,330px);min-width:0}.gm-view .gm-grid td{width:33.33%;height:88px;border:2px solid var(--line,#999);text-align:center;vertical-align:middle;padding:4px;overflow:hidden}.gm-view .gm-grid svg{display:block;margin:0 auto}" +
    ".gm-view .gm-grid td.gm-diff{outline:3px dashed var(--accent-ink,#A8361A);outline-offset:-6px}.gm-view .gm-cell-t{display:block;font-size:.8rem}" +
    ".gm-view .gm-pick td select{width:100%;max-width:100%;font:inherit;font-size:16px;min-height:44px}.gm-view .gm-two{display:flex;flex-wrap:wrap;gap:20px}.gm-view .gm-cap{font-weight:700;margin:8px 0 2px}" +
    ".gm-view .gm-choices .btn{min-width:10em;max-width:100%}.gm-view .gm-two>div{min-width:0;flex:1 1 220px}@media (max-width:480px){.gm-view .gm-grid td{height:80px}.gm-view .iw-big{font-size:52px}}";
  doc.head.appendChild(css);
  root.SLGames = { ready: ready };
})(window);
