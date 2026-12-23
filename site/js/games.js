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
  // Private checkpoints (Dec 12, 2026): optional extra games, each in its own file (data/games/<id>.json, one "game"), so the
  // approved speech-games.json stays unchanged. A draft extra shows only in a review build (data-sl-review) or on this
  // computer (localhost); the release gate refuses any games file that is not approved, so drafts never reach a public build.
  var EXTRA = ["tongue-twisters", "debate-me", "connect-dots", "news-today", "end-lines"];
  var reviewOk = function () { return doc.documentElement.getAttribute("data-sl-review") === "1" || /^(localhost|127\.0\.0\.1)$/.test(root.location.hostname); };
  var getJson = function (u) { return root.fetch(u, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  /* Dec 13 (all-six review candidate; Scout's handoff): a draft extra listed in data/preview-scope.json (draftGames, with its
     recorded approval) shows on the preview, with its preview label. Without that record nothing changes. */
  var scoped = [];
  var ready = getJson("data/preview-scope.json").then(function (s) { scoped = s && s.schema === 1 && s.draftGames && s.draftGames.approval && s.draftGames.approval.statement && Array.isArray(s.draftGames.games) ? s.draftGames.games : []; })
    .then(function () { return getJson("data/games/speech-games.json"); })
    .then(function (d) {
      D = d && d.schema === 1 && Array.isArray(d.games) ? d : null; if (!D) return null;
      return Promise.all(EXTRA.map(function (id) { return getJson("data/games/" + id + ".json"); })).then(function (xs) {
        xs.forEach(function (x) { if (x && x.schema === 1 && x.game && x.game.id && (x.status === "approved" || reviewOk() || scoped.indexOf(x.game.id) >= 0)) D.games.push(Object.assign({ draft: x.status !== "approved" && x.status !== "preview-approved" }, x.game)); });
      });
    })
    .then(function () { var r = X.route && X.route(); if (r && r.name === "games") X.refresh(); return !!D; });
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
  function resetTt() { S.tt = { lang: null, level: null, idx: { easy: 0, challenge: 0 }, step: "see", chunk: 0, wrapped: false }; }
  function resetDm(keepTimer) { var tm = S.dm && keepTimer ? S.dm.timer : false; S.dm = { topic: null, side: null, step: "setup", timer: tm, refl: null, switched: false, notes: { claim: "", rebut: "" } }; }
  resetImp(); resetWs(); resetB2b(); resetTt(); resetDm();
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
  function gameMark(id) {
    var m = {
      "impromptu":["914800","ffedc1","ffca56","482e14","M16 12a6 6 0 0 1 12 0v10a6 6 0 0 1-12 0zM10 22a12 12 0 0 0 24 0M22 34v7m-6 0h12M40 4l-6 9h8l-6 8"],
      "switch-sides":["00665f","cef8ef","67ead4","113e3c","M6 21v-2a6 6 0 0 1 6-6h28m-8-8 8 8-8 8M42 27v2a6 6 0 0 1-6 6H8m8-8-8 8 8 8"],
      "back-to-back":["164fa3","deedff","93caff","172f52","M5 15a9 9 0 1 1 18 0 9 9 0 1 1-18 0M9 23v14h4M23 15h5M18 32 36 14l6 6-18 18-9 3zM32 18l6 6"],
      "tongue-twisters":["ac352a","ffe5dd","ffab9c","50252a","M4 24q10-15 15-9 5-6 14 9-14 23-29 0zM5 24q13-3 27 0M37 18q5 6 0 12M41 12q9 12 0 24"],
      "debate-me":["5930b4","ece4ff","c9adff","382559","M29 20V11q0-4-4-4H9q-4 0-4 4v11q0 4 4 4h1v7l8-7M13 15h8M20 25q0-4 4-4h15q4 0 4 4v9q0 4-4 4h-2v6l-8-6h-5q-4 0-4-4zzM28 29h7"],
      "connect-dots":["0b5f8a","ddf1fc","8fd3f7","12384c","M12 14m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M37 11m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M34 37m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M18 13l14-1M16 19l13 14"],
      "news-today":["8a2458","ffe2ee","ff9fc6","4c1a34","M17 5h14v15a7 7 0 0 1-14 0zM17 11h6M17 17h6M10 20a14 14 0 0 0 28 0M24 34v8M16 42h16"],
      "end-lines":["3f6212","ebf6d3","bfe37a","28400f","M10 43V6M10 8h28l-7 9 7 9H10M17 14h9M17 20h6"]
    }[id];
    return !m ? "" : '<span aria-hidden="true" class="gm-mark" style="--ink:#'+m[0]+';--wash:#'+m[1]+';--night:#'+m[2]+';--deep:#'+m[3]+'"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="'+m[4]+'"/></svg></span>';
  }
  function frame(title, body, gid) {
    return '<div class="wrap sl2 app-view gm-view" id="sl2-main" data-notr' + (gid ? ' data-gm-game="' + gid + '"' : "") + '>' +
      '<p class="sl2-back sl2-noprint">' + (gid ? '<a href="#/games">← ' + esc(U("allGames")) + "</a>" : "") + "</p>" +
      '<p class="app-eyebrow">' + esc(U("tab")) + '</p><h1 class="sl2-h1" id="gm-h" tabindex="-1">' + gameMark(gid) + esc(title) + "</h1>" + body +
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
  function gameLabel(g) {
    var label = g.draft ? g.draftBadge : g.practiceLabel;
    return label ? '<p class="gm-badge">' + esc(tx(label)) + "</p>" : "";
  }
  function hub() {
    return frame(es() ? "Arcade de oratoria" : "Speaking Arcade", root.SLBanner.html("games", { es: es(), support: U("lead") }) + timerToggle() + '<ul class="gm-cards">' +
      '<li class="app-card gm-card"><div aria-hidden="true" style="display:grid;place-items:center;aspect-ratio:3;background:radial-gradient(circle,#7046a8,#15132b 70%);border-radius:12px;margin-bottom:14px"><div style="width:26%;aspect-ratio:1;display:grid;place-items:center;border-radius:50%;border:5px ridge #b3abc9;background:radial-gradient(circle,#211945 47%,transparent 48%),repeating-conic-gradient(#aba1d2 0 2deg,#231b31 2deg 10deg);color:#8cfcdc;font:700 18px monospace;box-shadow:0 0 20px #a977ff">00</div></div><h2 class="sl2-h2">Vault Breakers</h2><p>' +
      (es()?'Descifra las pistas de vocabulario. El golpe inteligente elige palabras para ti.':'Crack vocabulary clues to open the vault. Smart Heist picks words for you.') +
      '</p><p><a class="btn primary" href="#/breakers">' + (es()?'Jugar':'Play') + '<span class="sr"> Vault Breakers</span> →</a></p></li>' +
      D.games.map(function (g) { return '<li class="app-card gm-card">' + (storyArt(g.id) || gameMark(g.id)) + '<h2 class="sl2-h2">' + esc(tx(g.title)) + "</h2>" + gameLabel(g) + "<p>" + esc(tx(g.blurb)) + '</p><p><a class="btn primary" href="#/games/' + g.id + '" data-gm-play="' + g.id + '">' + esc(U("play")) + '<span class="sr">: ' + esc(tx(g.title)) + "</span> →</a></p></li>"; }).join("") + "</ul>");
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
    if (!t) b = storyArt(g.id) + b;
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
    if (!p) b = storyArt(g.id) + b;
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
    if (!s.version) b = storyArt(g.id) + b;
    return frame(tx(g.title), b, "back-to-back");
  }

  /* ---------- 4. Tongue Twister Warm-Up / Trabalenguas (private checkpoint, Dec 12, 2026; draft) ----------
     One phrase at a time from the current language's own set; choose easy or challenge, see the chunks, practice slowly chunk
     by chunk, say the whole phrase slowly, then again at a comfortable pace, or move on. No timer, score, microphone, audio or
     storage: state is page memory only. */
  function ttPhrases(g, level) { var L = es() ? "es" : "en"; return (g.phrases[L] || []).filter(function (p) { return p.level === level; }); }
  function tongueTwisters() {
    var g = game("tongue-twisters"), s = S.tt, L = es() ? "es" : "en", b = "";
    if (s.lang !== L) { s.lang = L; s.idx = { easy: 0, challenge: 0 }; s.step = "see"; s.chunk = 0; s.wrapped = false; }   // each language has its own phrases
    b += gameLabel(g) + '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>";
    b += '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "chooseLevel")) + "</legend>" +
      [["easy", "easy"], ["challenge", "challenge"]].map(function (v) { return '<label class="app-radio"><input type="radio" name="gm-lvl" value="' + v[0] + '" data-gm-lvl' + (s.level === v[0] ? " checked" : "") + "> " + esc(G(g, v[1])) + "</label>"; }).join("") + "</fieldset>";
    if (s.level) {
      var list = ttPhrases(g, s.level), p = list[s.idx[s.level] % list.length], n = p.chunks.length;
      b += '<section class="gm-prompt" aria-labelledby="gm-tph"><p class="app-eyebrow" id="gm-tph">' + esc(G(g, "yourPhrase")) + '</p><p class="gm-big gm-tt-phrase" id="gm-phrase" tabindex="-1" lang="' + L + '">' + esc(p.text) + "</p>" +
        '<p class="gm-cap">' + esc(G(g, "chunksHead")) + '</p><ol class="gm-chunks" lang="' + L + '">' + p.chunks.map(function (c, i) { var cur = s.step === "slow" && s.chunk === i; return '<li' + (cur ? ' class="is-now" aria-current="step"' : "") + ">" + esc(c) + "</li>"; }).join("") + "</ol>" +
        (s.wrapped ? '<p class="sl2-small">' + esc(G(g, "allDone")) + "</p>" : "") + "</section>";
      if (s.step === "see") b += '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="tt-slow">' + esc(G(g, "slowStart")) + "</button></p>";
      if (s.step === "slow") {
        b += '<section class="gm-step" aria-labelledby="gm-tts"><h2 class="sl2-h2" id="gm-tts">' + esc(G(g, "slowHead")) + "</h2>";
        if (s.chunk < n) b += '<p class="app-eyebrow">' + esc(G(g, "chunkOf").replace("{n}", s.chunk + 1).replace("{t}", n)) + '</p><p class="gm-big gm-chunk-now" id="gm-chunk" tabindex="-1" lang="' + L + '">' + esc(p.chunks[s.chunk]) + "</p><p>" + esc(G(g, "slowCue")) + "</p>" +
          '<p class="sl2-btns">' + (s.chunk > 0 ? '<button type="button" class="btn" data-gm="tt-prev">' + esc(G(g, "prevChunk")) + "</button> " : "") + '<button type="button" class="btn primary" data-gm="tt-next">' + esc(G(g, "nextChunk")) + "</button></p>";
        else b += '<p class="gm-big" id="gm-chunk" tabindex="-1">' + esc(G(g, "wholeSlow")) + '</p><p class="sl2-btns"><button type="button" class="btn" data-gm="tt-prev">' + esc(G(g, "prevChunk")) + '</button> <button type="button" class="btn primary" data-gm="tt-pace">' + esc(G(g, "paceHead")) + " →</button></p>";
        b += "</section>";
      }
      if (s.step === "pace") b += '<section class="gm-step" aria-labelledby="gm-ttp"><h2 class="sl2-h2" id="gm-ttp" tabindex="-1">' + esc(G(g, "paceHead")) + "</h2><p>" + esc(G(g, "paceCue")) + "</p>" +
        '<p class="sl2-btns"><button type="button" class="btn" data-gm="tt-again">' + esc(G(g, "again")) + '</button> <button type="button" class="btn primary" data-gm="tt-nextp">' + esc(G(g, "nextPhrase")) + '</button> <button type="button" class="btn" data-gm="tt-level">' + esc(G(g, "changeLevel")) + "</button></p></section>";
      b += '<div class="gm-frame"><p class="gm-frame-h">' + esc(G(g, "tipsHead")) + "</p><ul>" + g.text.tips.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul></div>";
    }
    b += '<p class="sl2-btns gm-restart"><button type="button" class="btn" data-gm="restart">' + esc(U("startOver")) + "</button></p>";
    if (s.step==="see") b = storyArt(g.id) + b;
    return frame(tx(g.title), b, "tongue-twisters");
  }

  /* ---------- 5. Debate Me / Debate conmigo (private checkpoint, Dec 12, 2026; draft) ----------
     A practice debate against a built-in practice opponent: prewritten, balanced counterarguments (one per topic and side),
     never a live chat or AI. Choose a topic and a side, say a claim and reason aloud (optional notes), reveal the counter,
     answer it with a starter, switch sides, reflect. The practice timer is optional and off by default (page memory only).
     Notes live in page memory only (never stored or sent) and clear on Start over, a new topic or leaving the game. */
  function dmNotes(k, label) {
    return '<p class="gm-notes"><label for="gm-dm-' + k + '">' + esc(label) + '</label><textarea id="gm-dm-' + k + '" rows="2" data-gm-dm-notes="' + k + '" autocomplete="off" spellcheck="true" aria-describedby="gm-dm-nh">' + esc(S.dm.notes[k]) + "</textarea></p>";
  }
  function debateMe() {
    var g = game("debate-me"), s = S.dm, b = "", tp = s.topic ? g.topics.filter(function (x) { return x.id === s.topic; })[0] : null;
    var stages = ["setup","claim","counter","reflect"], i = stages.indexOf(s.step);
    var labels = ["choose","step1","respond","step4"].map(function(k){ return esc(G(g,k)); });
    function recap(label, note, fallback) {
      return '<div class="dm-recap"><b>' + esc(G(g,label)) + '</b><p>' + esc(note.trim() || G(g,fallback)) + '</p></div>';
    }
    b += '<ol class="dm-path">' + labels.map(function(label,j){return '<li' + (i===j?' aria-current="step"':'') + '>' + (j<i?'✓ ': (j+1)+' ') + label + '</li>';}).join("") + '</ol>';
    if (!i) {
    b += gameLabel(g) + '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>";
    b += '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "chooseTopic")) + "</legend>" + g.topics.map(function (x) { return '<label class="app-radio"><input type="radio" name="gm-dm-topic" value="' + x.id + '" data-gm-dm-topic' + (s.topic === x.id ? " checked" : "") + "> " + esc(tx(x.question)) + "</label>"; }).join("") + "</fieldset>";
    if (tp) b += '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "chooseSide")) + "</legend>" + ["for", "against"].map(function (k) { return '<label class="app-radio"><input type="radio" name="gm-dm-side" value="' + k + '" data-gm-dm-side' + (s.side === k ? " checked" : "") + "> " + esc(G(g, k)) + "</label>"; }).join("") + "</fieldset>";
    b += '<div class="gm-opts"><label class="app-check gm-switch"><input type="checkbox" data-gm-dm-timer' + (s.timer ? " checked" : "") + "> " + esc(G(g, "timerOn")) + '</label><p class="sl2-small">' + esc(G(g, "timerNote")) + "</p></div>";
      b += '<button type="button" class="btn primary" data-gm="dm-start"' + (tp && s.side ? "" : " disabled") + '>' + esc(G(g,"startRound")) + ' →</button>';
      if (!i) b = storyArt(g.id) + b;
    return frame(tx(g.title), b, "debate-me");
    }
    if (tp && s.side) {
      var tmr = function (k) { return s.timer ? (T && T.kind === k ? timerBox(k, G(g, k === "dm1" ? "step1" : "step3")) : '<p class="sl2-btns"><button type="button" class="btn" data-gm="dm-timer" data-k="' + k + '">' + esc(G(g, "startTimer")) + "</button></p>") + (s.timeUp === k ? '<p class="gm-note">' + esc(G(g, "timeUp")) + "</p>" : "") : ""; };
      b += '<section class="gm-prompt" aria-labelledby="gm-dmq"><p class="gm-big" id="gm-dmq" tabindex="-1">' + esc(tx(tp.question)) + '</p><p><b>' + esc(G(g, "yourSide")) + "</b> " + esc(tx(tp.position[s.side])) + "</p>" + (s.switched ? '<p class="gm-note">' + esc(G(g, "switched")) + "</p>" : "") + "</section>";
      if (i >= 2) b += recap("claimRecap", s.notes.claim, "recallClaim");
      if (s.step === "claim") {
      b += '<section class="gm-step" aria-labelledby="gm-dm1"><h2 class="sl2-h2" id="gm-dm1" tabindex="-1">' + esc(G(g, "step1")) + "</h2><p>" + esc(G(g, "step1Lead")) + '</p><div class="gm-frame"><p>' + esc(G(g, "frame1")) + "</p></div>" + tmr("dm1") + dmNotes("claim", G(g, "notes")) +
        '<p class="sl2-small" id="gm-dm-nh">' + esc(G(g, "notesHint")) + "</p>";
      b += '<p class="sl2-btns"><button type="button" class="btn primary" data-gm="dm-counter">' + esc(G(g, "reveal")) + "</button></p>";
      b += "</section>";
      } else if (s.step === "counter") {
        b += '<div class="dm-pair">';
        b += '<section class="gm-step" aria-labelledby="gm-dm2h" id="gm-dm2"><h2 class="sl2-h2" id="gm-dm2h" tabindex="-1">' + esc(G(g, "step2")) + '</h2><div class="gm-opponent"><p class="app-eyebrow">' + esc(G(g, "opponent")) + '</p><p class="gm-opp-t">' + esc(tx(tp.counter[s.side])) + '</p><p class="sl2-small">' + esc(G(g,"fair")) + "</p></div></section>";
        b += '<section class="gm-step" aria-labelledby="gm-dm3"><h2 class="sl2-h2" id="gm-dm3">' + esc(G(g, "step3")) + "</h2><p>" + esc(G(g, "step3Lead")) + '</p><ul class="gm-frame gm-starters">' + g.text.starters.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul>" + tmr("dm3") + dmNotes("rebut", G(g, "rebutNotes")) +
          '<p class="sl2-small" id="gm-dm-nh">' + esc(G(g, "notesHint")) + '</p></section></div>' +
          '<p class="sl2-btns"><button type="button" class="btn" data-gm="dm-switch">' + esc(G(g, "switch")) + '</button> <button type="button" class="btn primary" data-gm="dm-reflect">' + esc(G(g, "reflect")) + "</button></p>";
      }
      if (s.step === "reflect") {
        b += '<section class="gm-step" aria-labelledby="gm-dm4"><h2 class="sl2-h2" id="gm-dm4" tabindex="-1">' + esc(G(g, "step4")) + '</h2>' +
          recap("step2", tx(tp.counter[s.side]), "step2") + recap("step3", s.notes.rebut, "recallRebut") +
          '<fieldset class="app-fs gm-fs"><legend>' + esc(G(g, "reflectQ")) + "</legend>" +
          [["mine", "rMine"], ["theirs", "rTheirs"], ["rebut", "rRebut"]].map(function (v) { return '<label class="app-radio"><input type="radio" name="gm-dm-refl" value="' + v[0] + '" data-gm-dm-refl' + (s.refl === v[0] ? " checked" : "") + "> " + esc(G(g, v[1])) + "</label>"; }).join("") + "</fieldset>" +
          (s.refl ? '<p class="gm-note" id="gm-dm-rf" tabindex="-1">' + esc(G(g, "reflectFollow")) + "</p>" : "") +
          '<p class="sl2-btns"><button type="button" class="btn" data-gm="dm-switch">' + esc(G(g, "switch")) + '</button> <button type="button" class="btn primary" data-gm="dm-new">' + esc(G(g, "newTopic")) + "</button></p></section>";
      }
    }
    b += '<p class="sl2-btns gm-restart"><button type="button" class="btn" data-gm="dm-back">← ' + esc(G(g,"back")) + '</button> <button type="button" class="btn" data-gm="restart">' + esc(U("startOver")) + "</button></p>";
    return frame(tx(g.title), b, "debate-me");
  }

  /* ---------- 6-8. Connect the Dots, In the News Today, End Lines (private checkpoints, Dec 22, 2026; draft) ----------
     Mr. Bennett asked for these three. Each has its own file (data/games/<id>.json) and shares the helpers below.
     State and notes live in page memory only (never stored or sent); notes clear on Start over, a new draw or leaving the game.
     Timers follow the site's own "use timers" choice. No microphone, score or live AI. */
  var STORY = { "connect-dots": "cd", "news-today": "nt", "end-lines": "el" };
  function resetStory(gid) {
    var g = game(gid) || {}, len = g.speakDefault || 60;
    if (gid === "connect-dots") S.cd = { step: "draw", count: 2, words: [], think: g.thinkDefault || 30, len: len, help: false, example: false };
    if (gid === "news-today") S.nt = { step: "draw", kind: null, story: null, seen: [], notes: {}, keys: {}, hit: {}, len: len, help: false };
    if (gid === "end-lines") S.el = { step: "draw", line: null, seen: [], notes: {}, len: len, help: false };
  }
  Object.keys(STORY).forEach(resetStory);
  function storyNow() { var v = doc.querySelector(".gm-view"), gid = v && v.getAttribute("data-gm-game"); return STORY[gid] ? { id: gid, g: game(gid), s: S[STORY[gid]] } : null; }
  function gBtn(act, label, primary, extra) { return '<button type="button" class="btn' + (primary ? " primary" : "") + '" data-gm="' + act + '"' + (extra || "") + ">" + esc(label) + "</button>"; }
  function gBtns(list) { return '<p class="sl2-btns">' + list.join(" ") + "</p>"; }
  function gStep(head, body) { return '<section class="gm-step" aria-labelledby="gm-st"><h2 class="sl2-h2" id="gm-st" tabindex="-1">' + esc(head) + "</h2>" + body + "</section>"; }
  function gPath(g, steps, now) {
    var i = steps.indexOf(now);
    return '<ol class="dm-path gm-path" style="--n:' + steps.length + '">' + steps.map(function (k, j) { return "<li" + (i === j ? ' aria-current="step"' : "") + ">" + (j < i ? "✓ " : (j + 1) + " ") + esc(G(g, "p" + (j + 1))) + "</li>"; }).join("") + "</ol>";
  }
  function gHelp(g, s) {
    return gBtns([gBtn("st-help", G(g, "starterShow"), false, ' aria-expanded="' + s.help + '"')]) +
      (s.help ? '<div class="gm-frame"><p class="gm-frame-h">' + esc(G(g, "starterHead")) + "</p><ul>" + g.text.starters.map(function (x) { return "<li>" + esc(tx(x)) + "</li>"; }).join("") + "</ul></div>" : "");
  }
  function gSelect(attr, label, opts, val) {
    return "<p><label>" + esc(label) + " <select " + attr + ">" + opts.map(function (n) { return '<option value="' + n + '"' + (n === val ? " selected" : "") + ">" + n + " " + esc(U("seconds")) + "</option>"; }).join("") + "</select></label></p>";
  }
  function gTell(g, s, before) {   // the speaking step, the same in all three games
    var b = "<p>" + esc(G(g, "speakLead")) + "</p>" + (s.thinkOver ? '<p class="gm-note">' + esc(G(g, "thinkOver")) + "</p>" : "") + (before || "");
    if (!timersOn()) b += "<p>" + esc(U("untimed")) + "</p>" + gBtns([gBtn("st-done", G(g, "done"), true)]);
    else if (T && T.kind === "st-speak") b += timerBox("st-speak", G(g, "lenLabel"));
    else b += gSelect("data-gm-len", G(g, "lenLabel"), g.speakOptions, s.len) + gBtns([gBtn("st-speak", G(g, "startSpeak"), true), gBtn("st-done", G(g, "done"))]);
    return gStep(G(g, "speakNow"), b + gHelp(g, s));
  }
  function gFoot(g, s) { return '<p class="sl2-btns gm-restart">' + (s.step === "draw" ? "" : gBtn("st-back", "← " + G(g, "back")) + " ") + gBtn("restart", U("startOver")) + "</p>"; }
  function storyArt(id) {
    if (!id) return "";
    return '<img class="story-art" width="1236" height="412" alt="" src="media/arcade/' + id + '.webp">';
  }
  function gIntro(g) { return storyArt(g.id) + gameLabel(g) + '<p class="sl2-lead">' + esc(tx(g.blurb)) + "</p>" + timerToggle(); }
  function gNotes(g, s) {
    return '<div class="gm-boxes">' + g.boxes.map(function (x) {
      return '<p class="gm-notes"><label for="gm-n-' + x.id + '">' + esc(tx(x.q)) + '</label><span class="sl2-small" id="gm-nh-' + x.id + '">' + esc(tx(x.h)) + '</span><textarea id="gm-n-' + x.id + '" rows="2" maxlength="160" data-gm-note="' + x.id + '" autocomplete="off" spellcheck="true" aria-describedby="gm-nh-' + x.id + '">' + esc(s.notes[x.id]) + "</textarea></p>";
    }).join("") + '</div><p class="sl2-small">' + esc(G(g, "notesHint")) + "</p>";
  }

  /* 6. Connect the Dots: every word comes from a different group, so the words are really unrelated. */
  function cdPick(g, have) {
    var used = have.map(function (i) { return g.words[i].k; }), last = S.cd.last || [], pool = [];
    g.words.forEach(function (w, i) { if (used.indexOf(w.k) < 0 && last.indexOf(i) < 0) pool.push(i); });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function cdDraw(g, s) { s.last = s.words; s.words = []; while (s.words.length < s.count) s.words.push(cdPick(g, s.words)); }
  function connectDots() {
    var g = game("connect-dots"), s = S.cd, b = gPath(g, ["draw", "think", "speak", "wrap"], s.step);
    if (s.step === "draw") {
      b += gIntro(g) + '<fieldset class="app-fs gm-fs gm-counts"><legend>' + esc(G(g, "howMany")) + "</legend>" + g.counts.map(function (n) { return '<label class="app-radio"><input type="radio" name="gm-count" value="' + n + '" data-gm-count' + (s.count === n ? " checked" : "") + "> " + n + "</label>"; }).join("") + '<p class="sl2-small">' + esc(G(g, "countHint")) + "</p></fieldset>" +
        gBtns([gBtn("cd-draw", G(g, "draw"), true), gBtn("cd-example", G(g, "exampleShow"), false, ' aria-expanded="' + s.example + '"')]) +
        (s.example ? '<div class="gm-frame"><p class="gm-frame-h">' + esc(G(g, "exampleHead")) + '</p><p class="gm-ex">' + esc(G(g, "example")) + "</p></div>" : "");
    } else {
      b += '<section class="gm-prompt" aria-labelledby="gm-ph"><p class="app-eyebrow" id="gm-ph">' + esc(G(g, "yourWords")) + '</p><ul class="gm-dots" id="gm-prompt" tabindex="-1">' + s.words.map(function (i) { return "<li>" + esc(tx(g.words[i].w)) + "</li>"; }).join("") + "</ul>" +
        (s.step === "think" ? gBtns([gBtn("cd-draw", G(g, "drawAnother"))]) : "") + "</section>";
      if (s.step === "think") b += gStep(G(g, "thinkHead"), "<p>" + esc(G(g, "thinkLead")) + "</p>" +
        (!timersOn() ? "<p>" + esc(U("untimed")) + "</p>" + gBtns([gBtn("st-ready", G(g, "ready"), true)]) :
          T && T.kind === "st-think" ? timerBox("st-think", G(g, "thinkTime")) :
            gSelect("data-gm-st-think", G(g, "thinkTime"), g.thinkOptions, s.think) + gBtns([gBtn("st-think", G(g, "startThink"), true), gBtn("st-ready", G(g, "ready"))])) + gHelp(g, s));
      if (s.step === "speak") b += gTell(g, s);
      if (s.step === "wrap") b += gStep(G(g, "wrapHead"), "<p>" + esc(G(g, "wrap")) + "</p>" + gBtns([gBtn("cd-draw", G(g, "drawAnother"), true), gBtn("st-again", G(g, "again"))].concat(s.words.length < 4 ? [gBtn("cd-add", G(g, "addWord"))] : [])));
    }
    return frame(tx(g.title), b + gFoot(g, s), "connect-dots");
  }

  /* 7. In the News Today: six facts, then up to three keywords from each, then the report from the keywords only. */
  function ntWords(v) { return String(v || "").trim().split(/\s+/).map(function (w) { return w.replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}%]+$/gu, ""); }).filter(Boolean); }
  function ntKeys(s, id) { var w = ntWords(s.notes[id]); return (s.keys[id] || []).slice().sort(function (a, b) { return a - b; }).map(function (i) { return w[i]; }).filter(Boolean); }
  function newsToday() {
    var g = game("news-today"), s = S.nt, b = gPath(g, ["draw", "plan", "keys", "speak", "wrap"], s.step);
    var typed = g.boxes.some(function (x) { return ntWords(s.notes[x.id]).length; });
    if (s.step === "draw") b += gIntro(g);
    if (!s.kind) b += gStep(G(g, "choose"), gBtns([gBtn("nt-draw", G(g, "practice"), true), gBtn("nt-real", G(g, "real"))]));
    else if (s.step !== "speak") b += '<section class="gm-prompt" aria-labelledby="gm-ph"><p class="app-eyebrow" id="gm-ph">' + esc(G(g, "yourStory")) + '</p><p class="gm-big" id="gm-prompt" tabindex="-1">' + esc(s.kind === "real" ? G(g, "realHead") : tx(g.stories[s.story])) + "</p>" +
      (s.step === "draw" || s.step === "plan" ? "<p>" + esc(G(g, s.kind === "real" ? "realNote" : "practiceNote")) + "</p>" : "") +
      (s.step === "draw" ? gBtns([gBtn("nt-plan", G(g, "toPlan"), true)].concat(s.kind === "real" ? [gBtn("nt-draw", G(g, "practice"))] : [gBtn("nt-draw", G(g, "drawAnother")), gBtn("nt-real", G(g, "real"))])) : "") + "</section>";
    if (s.step === "plan") b += gStep(G(g, "planHead"), "<p>" + esc(G(g, "planLead")) + "</p>" + gNotes(g, s) + gBtns([gBtn("nt-keys", G(g, "toKeys"), true)]));
    if (s.step === "keys") b += gStep(G(g, "keysHead"), (typed ? "<p>" + esc(G(g, "keysLead")) + '</p><div class="gm-boxes">' + g.boxes.map(function (x) {
      var w = ntWords(s.notes[x.id]), on = s.keys[x.id] || [];
      return '<div class="gm-keybox" role="group" aria-labelledby="gm-k-' + x.id + '"><h3 class="gm-cap" id="gm-k-' + x.id + '">' + esc(tx(x.q)) + (w.length ? ' <small class="key-count">' + on.length + ' / ' + g.maxKeys + '</small>' : '') + "</h3>" + (w.length ? '<p class="gm-words">' + w.map(function (t, i) { var k = on.indexOf(i) >= 0; return '<button type="button" class="btn' + (k ? " primary" : "") + '" aria-pressed="' + k + '" data-gm="nt-key" data-box="' + x.id + '" data-i="' + i + '">' + (k ? '<span aria-hidden="true">✓ </span>' : "") + esc(t) + "</button>"; }).join(" ") + "</p>" : '<p class="sl2-small">' + esc(G(g, "keysEmpty")) + "</p>") +
        (s.full === x.id ? '<p class="gm-note">' + esc(G(g, "keysFull")) + "</p>" : "") + "</div>";
    }).join("") + "</div>" : "<p>" + esc(G(g, "keysPaper")) + "</p>") + gBtns([gBtn("st-ready", G(g, "toReport"), true)]));
    if (s.step === "speak") b += gTell(g, s, '<div class="gm-cue"><p class="gm-cap">' + esc(G(g, "yourKeys")) + "</p><dl>" + g.boxes.map(function (x) { var k = ntKeys(s, x.id); return "<div><dt>" + esc(tx(x.q)) + "</dt><dd>" + (k.length ? esc(k.join(" · ")) : "—") + "</dd></div>"; }).join("") + "</dl></div>");
    if (s.step === "wrap") b += gStep(G(g, "wrapHead"), '<fieldset class="app-fs gm-fs gm-checks"><legend>' + esc(G(g, "wrap")) + "</legend>" + g.boxes.map(function (x) { return '<label class="app-check"><input type="checkbox" value="' + x.id + '" data-gm-hit' + (s.hit[x.id] ? " checked" : "") + "> " + esc(tx(x.q)) + "</label>"; }).join("") + "</fieldset><p>" + esc(G(g, "wrapFollow")) + "</p>" + gBtns([gBtn("st-again", G(g, "again"), true), gBtn("nt-new", G(g, "newStory"))]));
    return frame(tx(g.title), b + gFoot(g, s), "news-today");
  }

  /* 8. End Lines: the planner starts at the end of the story; the plan is then shown in telling order. */
  function endLines() {
    var g = game("end-lines"), s = S.el, b = gPath(g, ["draw", "plan", "speak", "wrap"], s.step);
    if (s.step === "draw") b += gIntro(g) + gBtns([gBtn("el-draw", G(g, "draw"), true)]);
    else {
      var line = tx(g.lines[s.line]);
      b += '<section class="gm-prompt" aria-labelledby="gm-ph"><p class="app-eyebrow" id="gm-ph">' + esc(G(g, "yourLine")) + '</p><p class="gm-big" id="gm-prompt" tabindex="-1">' + esc(es() ? "«" + line.replace(/\.$/, "") + "»." : "“" + line + "”") + "</p>" + (s.step === "plan" ? gBtns([gBtn("el-draw", G(g, "drawAnother"))]) : "") + "</section>";
      if (s.step === "plan") b += gStep(G(g, "planHead"), "<p>" + esc(G(g, "planLead")) + "</p><p>" + esc(G(g, "privacy")) + "</p>" + gNotes(g, s) + gBtns([gBtn("st-ready", G(g, "ready"), true)]));
      if (s.step === "speak") {
        var rows = ["start", "turn", "before"].map(function (id) { return g.boxes.filter(function (x) { return x.id === id; })[0]; }).filter(function (x) { return (s.notes[x.id] || "").trim(); });
        b += gTell(g, s, rows.length ? '<div class="gm-cue gm-plan"><p class="gm-cap">' + esc(G(g, "yourPlan")) + "</p><dl>" + rows.map(function (x) { return "<div><dt>" + esc(tx(x.q)) + "</dt><dd>" + esc(s.notes[x.id].trim()) + "</dd></div>"; }).join("") + "</dl></div>" : "");
      }
      if (s.step === "wrap") b += gStep(G(g, "wrapHead"), "<p>" + esc(G(g, "wrap")) + "</p>" + gBtns([gBtn("st-again", G(g, "again"), true), gBtn("el-revise", G(g, "revise")), gBtn("el-draw", G(g, "drawAnother"))]));
    }
    return frame(tx(g.title), b + gFoot(g, s), "end-lines");
  }
  function storyClick(a, t) {   // true when the click belonged to one of these three games
    var c = storyNow(); if (!c) return false; var g = c.g, s = c.s;
    var go = function (step, sel) { stopTimer(); s.step = step; s.thinkOver = false; s.full = null; rerender(sel || "#gm-st"); };
    var end = function (skipped) { s.step = "wrap"; if (!skipped) say(G(g, "speakOver")); focusSel("#gm-st"); };
    switch (a) {
      case "st-help": s.help = !s.help; rerender("[data-gm='st-help']"); return true;
      case "st-think": startTimer("st-think", s.think, function (skipped) { s.step = "speak"; s.thinkOver = !skipped; if (!skipped) say(G(g, "thinkOver")); focusSel("#gm-st"); }); return true;
      case "st-ready": go("speak"); return true;
      case "st-speak": s.thinkOver = false; startTimer("st-speak", s.len, end); return true;
      case "st-done": go("wrap"); return true;
      case "st-again": s.hit = {}; go("speak"); return true;
      case "st-back": var order = c.id === "connect-dots" ? ["draw", "think", "speak", "wrap"] : c.id === "news-today" ? ["draw", "plan", "keys", "speak", "wrap"] : ["draw", "plan", "speak", "wrap"], to = order[Math.max(0, order.indexOf(s.step) - 1)]; go(to, to === "draw" ? "#gm-h" : "#gm-st"); return true;
      case "cd-draw": cdDraw(g, s); go("think", "#gm-prompt"); return true;
      case "cd-add": s.words = s.words.concat(cdPick(g, s.words)); s.count = s.words.length; go("think", "#gm-prompt"); say(G(g, "added")); return true;
      case "cd-example": s.example = !s.example; rerender("[data-gm='cd-example']"); return true;
      case "nt-draw": case "nt-real": s.kind = a === "nt-real" ? "real" : "practice"; if (s.kind === "practice") s.story = draw(g.stories, s.seen); s.notes = {}; s.keys = {}; s.hit = {}; go("draw", "#gm-prompt"); return true;
      case "nt-plan": go("plan"); return true;
      case "nt-keys": go("keys"); return true;
      case "nt-key": var id = t.getAttribute("data-box"), i = Number(t.getAttribute("data-i")), k = s.keys[id] = s.keys[id] || [], at = k.indexOf(i); s.full = null;
        if (at >= 0) k.splice(at, 1); else if (k.length < g.maxKeys) k.push(i); else { s.full = id; say(G(g, "keysFull")); }
        rerender("[data-gm='nt-key'][data-box='" + id + "'][data-i='" + i + "']"); return true;
      case "nt-new": s.kind = null; s.notes = {}; s.keys = {}; s.hit = {}; go("draw"); return true;
      case "el-draw": s.line = draw(g.lines, s.seen); s.notes = {}; go("plan", "#gm-prompt"); return true;
      case "el-revise": go("plan"); return true;
    }
    return false;
  }

  /* ---------- route ---------- */
  var VIEWS = { impromptu: impromptu, "switch-sides": switchSides, "back-to-back": backToBack, "tongue-twisters": tongueTwisters, "debate-me": debateMe, "connect-dots": connectDots, "news-today": newsToday, "end-lines": endLines };
  var lastGame = null;
  X.addRoute("games", {
    view: function (r) {
      if (!D) return '<div class="wrap sl2 app-view" id="sl2-main"><p class="sl2-small" role="status">…</p></div>';
      var id = r.args && r.args[0];
      if (id !== lastGame) { if (T) stopTimer(); if (lastGame === "debate-me") { resetDm(); } if (STORY[lastGame]) resetStory(lastGame); lastGame = id; }   // leaving a game stops its timer; Debate Me notes clear
      return id && VIEWS[id] && game(id) && !r.args[1] ? VIEWS[id]() : hub();
    },
    after: function () { var f = doc.querySelector("[data-gm-focus]"); if (f) f.removeAttribute("data-gm-focus"); }
  });
  root.addEventListener("hashchange", function () { if (!/^#\/games\//.test(location.hash) && T) stopTimer(); if (lastGame === "debate-me" && location.hash !== "#/games/debate-me") resetDm(); if (STORY[lastGame] && location.hash !== "#/games/" + lastGame) resetStory(lastGame); });

  function rerender(sel) { X.refresh(); if (sel) focusSel(sel); }
  doc.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-gm]"); if (!t || !doc.querySelector(".gm-view")) return;
    var a = t.getAttribute("data-gm"), si = S.imp, sw = S.ws, sb = S.b2b, gi = game("impromptu"), gw = game("switch-sides");
    if (a === "pause" && T) { if (T.paused) { T.end = Date.now() + T.left; T.paused = false; } else { T.left = T.end - Date.now(); T.paused = true; } rerender("[data-gm='pause']"); return; }
    if (a === "skiptimer" && T) { var f = T.onEnd; stopTimer(); if (f) f(true); rerender("#gm-st, #gm-r1, #gm-r2"); return; }
    if (a === "restart") { stopTimer(); var gid = doc.querySelector(".gm-view").getAttribute("data-gm-game"); if (gid === "impromptu") resetImp(); if (gid === "switch-sides") resetWs(); if (gid === "back-to-back") resetB2b(); if (gid === "tongue-twisters") resetTt(); if (gid === "debate-me") resetDm(true); if (STORY[gid]) resetStory(gid); rerender("#gm-h"); say(U("startOver")); return; }
    if (storyClick(a, t)) return;   // Connect the Dots, In the News Today, End Lines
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
    // Tongue Twister Warm-Up
    var st = S.tt, gt = game("tongue-twisters");
    if (a === "tt-slow") { st.step = "slow"; st.chunk = 0; rerender("#gm-chunk"); return; }
    if (a === "tt-next") { st.chunk++; rerender("#gm-chunk"); return; }
    if (a === "tt-prev") { st.chunk = Math.max(0, st.chunk - 1); rerender("#gm-chunk"); return; }
    if (a === "tt-pace") { st.step = "pace"; rerender("#gm-ttp"); return; }
    if (a === "tt-again") { rerender("#gm-phrase"); say(G(gt, "paceCue")); return; }
    if (a === "tt-nextp") { var n = ttPhrases(gt, st.level).length; st.idx[st.level]++; st.wrapped = st.idx[st.level] % n === 0; st.step = "see"; st.chunk = 0; rerender("#gm-phrase"); say(G(gt, "updated")); return; }
    if (a === "tt-level") { st.level = null; st.step = "see"; st.chunk = 0; st.wrapped = false; rerender("[data-gm-lvl]"); return; }
    // Debate Me
    var sd = S.dm, gd = game("debate-me");
    if (a === "dm-start") { if (sd.topic && sd.side) { sd.step = "claim"; rerender("#gm-dmq"); } return; }
    if (a === "dm-back") { stopTimer(); sd.timeUp = null; sd.step = {claim:"setup",counter:"claim",reflect:"counter"}[sd.step]; rerender("#gm-h"); return; }
    if (a === "dm-counter") { stopTimer(); sd.step = "counter"; rerender("#gm-dm2h"); return; }
    if (a === "dm-timer") { var dk = t.getAttribute("data-k"); sd.timeUp = null; startTimer(dk, gd.speakSec, function (skipped) { if (!skipped) { sd.timeUp = dk; say(G(gd, "timeUp")); } }); return; }
    if (a === "dm-switch") { stopTimer(); sd.side = sd.side === "for" ? "against" : "for"; sd.step = "claim"; sd.refl = null; sd.switched = true; sd.timeUp = null; sd.notes = { claim: "", rebut: "" }; rerender("#gm-dmq"); say(G(gd, "switched")); return; }
    if (a === "dm-reflect") { stopTimer(); sd.step = "reflect"; rerender("#gm-dm4"); return; }
    if (a === "dm-new") { stopTimer(); resetDm(true); rerender("[data-gm-dm-topic]"); return; }
    // Back-to-Back
    if (a === "b2b-show") { sb.show = !sb.show; rerender("[data-gm='b2b-show']"); return; }
    if (a === "b2b-compare") { sb.cmp = true; sb.show = false; rerender("#gm-cmp"); return; }
    if (a === "b2b-next") { sb.round = 2; sb.cmp = false; sb.show = false; sb.grid = {}; rerender("#gm-rd"); return; }
    if (a === "b2b-other") { sb.pic = sb.pic ? 0 : 1; rerender("#gm-al"); return; }
  });
  doc.addEventListener("change", function (e) {
    var t = e.target; if (!doc.querySelector(".gm-view")) return;
    if (t.matches("[data-gm-timers]")) { setTimers(t.checked); if (!t.checked) stopTimer(); rerender("[data-gm-timers]"); return; }
    var c = storyNow();
    if (c && t.matches("[data-gm-count]")) { c.s.count = Number(t.value); return; }
    if (c && t.matches("[data-gm-st-think]")) { c.s.think = Number(t.value); return; }
    if (c && t.matches("[data-gm-len]")) { c.s.len = Number(t.value); return; }
    if (c && t.matches("[data-gm-hit]")) { c.s.hit[t.value] = t.checked; return; }
    if (t.matches("[data-gm-think]")) { S.imp.think = Number(t.value) || 30; return; }
    if (t.matches("[data-gm-alone]")) { S.ws.alone = t.checked; rerender("[data-gm-alone]"); return; }
    if (t.matches("[data-gm-ver]")) { var r = S.b2b.role; resetB2b(); S.b2b.version = t.value; S.b2b.role = r; rerender("[data-gm-ver][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-role]")) { var v = S.b2b.version; resetB2b(); S.b2b.version = v; S.b2b.role = t.value; rerender("[data-gm-role][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-dm-timer]")) { S.dm.timer = t.checked; if (!t.checked) stopTimer(); rerender("[data-gm-dm-timer]"); return; }   // page memory only, never stored
    if (t.matches("[data-gm-dm-topic]")) { stopTimer(); var tm0 = S.dm.timer; resetDm(); S.dm.timer = tm0; S.dm.topic = t.value; rerender("[data-gm-dm-topic][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-dm-side]")) { stopTimer(); S.dm.side = t.value; S.dm.notes = {claim:"",rebut:""}; S.dm.step = "setup"; S.dm.refl = null; S.dm.switched = false; S.dm.timeUp = null; rerender("[data-gm-dm-side][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-dm-refl]")) { S.dm.refl = t.value; rerender("[data-gm-dm-refl][value='" + t.value + "']"); return; }
    if (t.matches("[data-gm-lvl]")) { S.tt.level = t.value; S.tt.step = "see"; S.tt.chunk = 0; S.tt.wrapped = false; rerender("[data-gm-lvl][value='" + t.value + "']"); say(G(game("tongue-twisters"), "updated")); return; }
    if (t.matches("[data-gm-cell]")) { S.b2b.grid[t.getAttribute("data-gm-cell")] = t.value; var td = t.closest("td"), svg = td && td.querySelector("svg"); if (td) { if (svg) svg.remove(); td.insertAdjacentHTML("afterbegin", shapeSvg(t.value)); } return; }   // no re-render: focus stays put
  });

  // Debate Me notes: kept in page memory while typing (never stored or sent), so a re-render does not lose them.
  doc.addEventListener("input", function (e) { var t = e.target; if (t && t.matches && t.matches("[data-gm-dm-notes]")) S.dm.notes[t.getAttribute("data-gm-dm-notes")] = t.value;
    var c = t && t.matches && t.matches("[data-gm-note]") && storyNow(); if (c) { var id = t.getAttribute("data-gm-note"); c.s.notes[id] = t.value; if (c.s.keys) c.s.keys[id] = []; } });
  /* Combined private review build (Dec 12, 2026): the full site's header has no Speech Games link (on the Module 1 preview,
     js/beta.js adds it), so add one here, labelled in the reader's language. */
  function navLink() {
    var nav = doc.querySelector("header nav.links"); if (!nav) return;
    var a = nav.querySelector("a[data-gm-nav]"); if (!a) { a = doc.createElement("a"); a.setAttribute("href", "#/games"); a.setAttribute("data-gm-nav", ""); a.setAttribute("data-notr", ""); nav.appendChild(a); }
    var t = es() ? "Juegos de expresión oral" : "Speech Games"; if (a.textContent !== t) a.textContent = t;
    if (/^#\/games(\/|$)/.test(root.location.hash)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
  if (!doc.documentElement.getAttribute("data-m1beta")) { navLink(); root.addEventListener("hashchange", navLink); new MutationObserver(navLink).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] }); }
  var css = doc.createElement("style");
  css.textContent = ".gm-view .gm-mark{display:inline-grid;place-items:center;width:74px;height:74px;border-radius:22px;color:var(--ink);background:var(--wash);margin-bottom:16px;flex:none}.gm-mark svg{width:70%;height:70%}.gm-view h1 .gm-mark{width:1.28em;height:1.28em;margin:0 .32em 0 0;vertical-align:middle;border-radius:30%}[data-theme=dark] .gm-view .gm-mark{color:var(--night);background:var(--deep)}@media(prefers-reduced-motion:no-preference){.gm-mark{transition:transform .2s ease}.gm-card:hover .gm-mark,.gm-card:focus-within .gm-mark{transform:translateY(-3px) rotate(-4deg)}}" +
    ".gm-view .gm-cards{list-style:none;padding:0;margin:16px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}" +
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
    ".gm-view .gm-choices .btn{min-width:10em;max-width:100%}.gm-view .gm-two>div{min-width:0;flex:1 1 220px}@media (max-width:480px){.gm-view .gm-grid td{height:80px}.gm-view .iw-big{font-size:52px}}" +
    // private checkpoints (Dec 12, 2026): draft badge; tongue twister chunks (large, one per line, the current one marked)
    ".gm-view .gm-badge{display:inline-block;margin:4px 0 8px;padding:2px 10px;border:1px dashed currentColor;border-radius:999px;font-size:.85rem;font-weight:700}" +
    ".gm-view .gm-tt-phrase{font-size:1.6rem}.gm-view .gm-chunks{margin:4px 0 8px;padding-left:1.6em}.gm-view .gm-chunks li{font-size:1.25rem;font-weight:600;line-height:1.5;margin:4px 0;padding:2px 8px;border-radius:8px}" +
    ".gm-view .gm-chunks li.is-now{outline:3px solid var(--m1,#14666C);outline-offset:1px}.gm-view .gm-chunk-now{font-size:2rem;line-height:1.3;overflow-wrap:anywhere}" +
    "@media (max-width:480px){.gm-view .gm-tt-phrase{font-size:1.35rem}.gm-view .gm-chunk-now{font-size:1.6rem}}" +
    ".dm-recap{padding:12px 16px;margin:12px 0;border-inline-start:4px solid var(--m1,#6241cb);overflow-wrap:anywhere}.dm-recap p{margin:4px 0;white-space:pre-wrap}" +
    ".dm-path,.dm-pair{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}.gm-view .dm-path{padding:0;list-style:none;grid-template-columns:repeat(4,minmax(0,1fr));font-size:.9rem;font-weight:650}.dm-path li{border-top:5px solid var(--app-line,#dad6ed);padding:8px 0}.dm-path [aria-current]{border-color:var(--m1,#6241cb);font-weight:850}.gm-view[data-gm-game=debate-me] .app-radio{display:flex;align-items:center;gap:12px;border:1px solid var(--app-line,#dad6ed);border-radius:14px;padding:14px;margin:7px 0;cursor:pointer}.gm-view[data-gm-game=debate-me] .app-radio:has(:checked){outline:2px solid var(--m1,#6241cb)}.dm-pair>*{min-width:0}@media(max-width:740px){.dm-pair{grid-template-columns:1fr}.gm-view .dm-path{font-size:.77rem;gap:5px;overflow-wrap:anywhere}}" +
    // Connect the Dots, In the News Today, End Lines (Dec 22, 2026)
    ".gm-view .gm-path{grid-template-columns:repeat(var(--n,4),minmax(0,1fr))}.gm-view .gm-boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:6px 18px}.gm-view .gm-notes .sl2-small{margin:0}" +
    ".gm-view .gm-dots{list-style:none;padding:0;margin:8px 0 12px;display:flex;flex-wrap:wrap;gap:10px 34px}.gm-view .gm-dots li{position:relative;font-size:1.35rem;font-weight:700;line-height:1.3;padding:10px 16px;border:2px solid var(--m1,#14666C);border-radius:14px;background:var(--app-surface,#fff)}.gm-view .gm-dots li+li::before{content:'';position:absolute;right:100%;top:50%;width:34px;margin-right:2px;border-top:3px dotted var(--m1,#14666C)}" +
    ".gm-view select[data-gm-len],.gm-view select[data-gm-st-think]{font:inherit;font-size:16px;min-height:44px;padding:6px 10px;border:2px solid var(--app-line,#999);border-radius:10px;background:var(--app-surface,#fff);color:inherit}.gm-view .gm-counts .app-radio{display:inline-flex;align-items:center;min-height:44px;margin-inline-end:22px}@media(max-width:360px){.gm-view .gm-path{font-size:.68rem;gap:4px}}" +
    ".gm-view .gm-frame .gm-ex{font-weight:400;line-height:1.55}.gm-view .gm-keybox{min-width:0}.gm-view .gm-words{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.gm-view .gm-words .btn{min-height:44px;max-width:100%;overflow-wrap:anywhere}" +
    ".gm-view .gm-cue{border:2px solid var(--app-line,#999);border-radius:14px;padding:10px 16px;margin:12px 0;background:var(--app-surface,transparent)}.gm-view .gm-cue dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px 18px;margin:6px 0}.gm-view .gm-cue dt{font-weight:700;font-size:.9rem}.gm-view .gm-cue dd{margin:0;font-size:1.15rem;overflow-wrap:anywhere}.gm-view .gm-plan dl{grid-template-columns:1fr}" +
    ".gm-view .gm-checks .app-check{display:inline-flex;align-items:center;min-height:44px;margin-inline-end:18px}@media(max-width:480px){.gm-view .gm-dots{flex-direction:column;gap:22px}.gm-view .gm-dots li+li::before{right:auto;left:28px;top:-24px;width:0;height:22px;margin:0;border-top:0;border-left:3px dotted var(--m1,#14666C)}}" +
    // Debate Me: the practice opponent's card, rebuttal starters, optional notes
    ".gm-view .gm-opponent{border:2px dashed var(--app-line,#999);border-radius:14px;padding:12px 16px;margin:8px 0;background:var(--app-surface,transparent)}.gm-view .gm-opp-t{font-size:1.15rem;line-height:1.5;margin:4px 0}" +
    ".gm-view .gm-starters{list-style:none;padding:6px 12px}.gm-view .gm-starters li{margin:4px 0;font-weight:600}" +
    ".gm-view .gm-notes{display:flex;flex-direction:column;gap:4px;margin:10px 0 2px}.gm-view .gm-notes label{font-weight:600}.gm-view .gm-notes textarea{font:inherit;font-size:16px;min-height:64px;max-width:100%;padding:8px 10px;border:2px solid var(--app-line,#999);border-radius:10px;background:var(--app-surface,#fff);color:inherit}";
  css.textContent += ".gm-view .story-art{display:block;width:100%;height:auto;aspect-ratio:3;border-radius:12px;margin:0 0 14px}\n.gm-view .gm-cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}\n.gm-view .gm-card{min-width:0;padding:16px;border-radius:18px}\n.gm-view .gm-card h2{font-size:1.24rem;line-height:1.2;letter-spacing:-.025em;margin-bottom:4px}\n.gm-view .gm-card .gm-badge{align-self:flex-start}\n.gm-view .gm-card p{margin:8px 0 16px}\n.gm-view .gm-card p:last-child{padding-top:8px}\n.gm-view .gm-card .btn{width:100%}\n.gm-view .gm-card:focus-within{outline:3px solid #927bff;outline-offset:3px}\n@media(max-width:900px){.gm-view .gm-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:590px){.gm-view .gm-cards{grid-template-columns:minmax(0,1fr)}}\n .gm-view>.story-art{max-width:540px;margin:15px auto}\n";
  css.textContent += ".gm-view .gm-card:has(.story-art){display:flex;flex-direction:column}\n.gm-view .gm-card:has(.story-art)>p:last-child{margin-top:auto;margin-bottom:0}\n.gm-view .gm-card:has(.story-art) .btn{display:block;text-align:center}\n.gm-view .key-count{float:right;font-size:.9rem;font-variant-numeric:tabular-nums}\n.gm-view:has(.gm-path) :is(.btn,select,textarea,.gm-keybox,.gm-cue,.gm-fs,.gm-step){min-width:0;max-width:100%;overflow-wrap:anywhere;white-space:normal}\n.gm-view:has(.gm-path) :is(button,select){min-height:44px}\n.gm-view:has(.gm-path) .gm-path li[aria-current]{font-weight:800;text-decoration:underline;text-underline-offset:4px}\n@media(max-width:600px){.gm-view:has(.gm-path) h1{font-size:1.65rem;margin:.45em 0}.gm-view:has(.gm-path) .gm-path{display:flex;flex-wrap:wrap;gap:6px}.gm-view:has(.gm-path) .gm-path li{flex:auto;font-size:.87rem}.gm-view:has(.gm-path) .gm-boxes{grid-template-columns:1fr}}\n";
  doc.head.appendChild(css);
  root.SLGames = { ready: ready };
})(window);
