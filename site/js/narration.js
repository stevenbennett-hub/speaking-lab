/* The Speaking Lab: the narration player (slice L4). The only player of lesson narration (sound effects stay in sound.js).
   - Optional, never autoplays: playback starts only from a student's click or key press.
   - Static, prerecorded files only (media/narration/…, data/narration.json). No speech synthesis, no network calls other
     than the same-site recording, no API keys, nothing stored.
   - One shared <audio> element, so only one recording ever plays. It pauses itself when any other audio or video starts,
     and pauses other media (and cancels browser speech) before it plays.
   - It stops when the card, route or language changes, and pauses when the tab is hidden.
   - The text is always on the page: an unavailable, stale or failed recording shows a short note and never blocks reading
     or Continue.
   Callers build an audio state with SLLearn.core.audioState(id, lang, data, ctx) and insert SLNarration.html(state, o).
   L5 reuses the same calls for objectives, journals, Stand & Share, agenda descriptions and assignments. */
(function (root) {
  "use strict";
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2], DEFAULT_SPEED = 1;
  var UI = {
    listen: ["Listen", "Escuchar"], playEp: ["Play", "Reproducir"], sayIt: ["Say it", "Pronunciar"], pause: ["Pause", "Pausa"], resume: ["Resume", "Continuar"], replay: ["Replay", "Repetir"],
    speed: ["Speed", "Velocidad"], playing: ["Playing.", "Reproduciendo."], paused: ["Paused.", "En pausa."], ended: ["Finished.", "Terminado."],
    listenTo: ["Listen to", "Escuchar"], card: ["this card", "esta tarjeta"], say: ["Hear how to say", "Escuchar cómo se dice"],
    def: ["Listen to the definition of", "Escuchar la definición de"], question: ["Listen to the question", "Escuchar la pregunta"],
    expl: ["Listen to the explanation", "Escuchar la explicación"], replayFrom: ["Replay from the start", "Repetir desde el principio"],
    transcript: ["Show transcript", "Ver transcripción"],
    // C12 Phase E: the conversation ("episode") player.
    position: ["Position", "Posición"], volume: ["Volume", "Volumen"], of2: ["of", "de"],
    hearAgain: ["Hear this line again", "Escuchar esta línea otra vez"],
    // PRIVATE pilot (Dec 15): skip and start over on the conversation player.
    back5: ["Back 5 seconds", "Retroceder 5 segundos"], fwd5: ["Forward 5 seconds", "Avanzar 5 segundos"], over: ["Start over", "Empezar de nuevo"],
    seq: ["Listen to this entire step", "Escuchar todo este paso"], seqStop: ["Stop listening to this step", "Dejar de escuchar este paso"],
    seqOf: ["Playing part {i} of {n}.", "Reproduciendo la parte {i} de {n}."], seqDone: ["Finished the whole step.", "Terminaste todo el paso."],
    seqHint: ["Plays this step's recordings one after another.", "Reproduce las grabaciones de este paso una tras otra."],
    // Phase 2 (Dec 10, 2026, approved 22:34): the step's one Listen (directions once, then the step's own reading).
    stepSubj: ["this step: directions, then the reading", "este paso: instrucciones y luego la lectura"], restart: ["Start over", "Empezar de nuevo"],
    earbuds: ["Use earbuds with teacher permission.", "Usa audífonos con el permiso del profesor."],
    missing: ["Audio coming soon. Read the card.", "El audio llegará pronto. Lee la tarjeta."],
    stale: ["This recording is being updated. Read the card.", "Esta grabación se está actualizando. Lee la tarjeta."],
    failed: ["This recording couldn't load. Read the card, or try again later.", "Esta grabación no se pudo cargar. Lee la tarjeta o inténtalo más tarde."],
    tUnreviewed: ["Local review: this recording isn't reviewed yet. It plays only on this computer, never on the published sites.", "Revisión local: esta grabación todavía no se ha revisado. Solo se reproduce en esta computadora, nunca en los sitios publicados."],
    tUnreviewedPub: ["Teacher note: a recording exists but isn't reviewed. Review it on a local copy; unreviewed recordings never play on the published sites.", "Nota para el maestro: hay una grabación sin revisar. Revísala en una copia local; las grabaciones sin revisar nunca se reproducen en los sitios publicados."],
    tStale: ["Teacher note: recorded from an older script (revision {r}); it never plays until it is re-recorded or the text is restored.", "Nota para el maestro: se grabó con un guion anterior (revisión {r}); no se reproduce hasta que se vuelva a grabar o se restaure el texto."],
    tMissing: ["Teacher note: listed in data/narration.json, file not added yet.", "Nota para el maestro: está en data/narration.json, pero el archivo aún no se ha agregado."]
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ui = function (k, lang) { return UI[k][lang === "es" ? 1 : 0]; };
  var speedLabel = function (s) { return String(s).replace(/^0\./, "0.") + "×"; };
  /** What a state means for this viewer: "play" (a player), "note" (a short message instead), or "" (nothing). */
  function mode(st, o) {
    if (!st || st.state === "none") return "";
    if (st.state === "ok") return "play";
    if (st.state === "unreviewed") return st.playable ? "play" : (o && o.kind === "mini" ? "" : "note");
    return o && o.kind === "mini" ? "" : "note";
  }
  /** The HTML for one narration item. st: an audioState result.
      o: { lang, kind: "card"|"mini", subject, verb: "listen"|"say", label, teacher, transcript, reminder }.
      reminder: show the classroom earbud reminder (callers show it once per lesson, not on every card).
      Accessible name = the visible verb ("Listen", "Say it", "Pause", "Resume") + a hidden subject in parentheses,
      so the name always starts with what is on screen: "Listen (this card)", "Say it (ethos)". label (optional) names the group.
      "card": Listen/Pause, Replay, Speed, status and (optional) transcript. "mini": one Listen/Pause button (vocabulary,
      pronunciation, check question, explanation); unavailable mini items show nothing (the card's own note covers it). */
  function html(st, o) {
    o = o || {}; var lang = o.lang === "es" ? "es" : "en", m = mode(st, o);
    if (!m) return "";
    var teacherNote = "";
    if (o.teacher) {
      if (st.state === "unreviewed") teacherNote = ui(st.playable ? "tUnreviewed" : "tUnreviewedPub", lang);
      else if (st.state === "stale") teacherNote = ui("tStale", lang).replace("{r}", esc(st.recorded || "?"));
      else if (st.state === "missing") teacherNote = ui("tMissing", lang);
    }
    var tn = teacherNote ? '<span class="nr-tnote">' + esc(teacherNote) + "</span>" : "";
    if (m === "note") {
      // Students who can't play an unreviewed recording are told only that audio is coming (not about review status).
      var msg = st.state === "stale" ? ui("stale", lang) : ui("missing", lang), shown = st.state === "stale" ? "stale" : o.teacher ? st.state : "missing";
      return '<p class="nr nr-note" data-nr-state="' + esc(shown) + '"><span aria-hidden="true">🔈</span> ' + esc(msg) + (tn ? " " + tn : "") + "</p>";
    }
    var subject = o.subject || ui("card", lang), verb = o.verb === "say" ? "say" : o.verb === "play" ? "play" : "listen";
    var label = o.label || ui("listenTo", lang) + " " + subject;
    var attrs = ' data-nr="' + esc(st.id) + '" data-nr-lang="' + lang + '" data-nr-src="' + esc(st.src) + '" data-nr-state="' + esc(st.state) + '" data-nr-verb="' + verb + '"' +
      // TA1-16 (Word Coach): a mini control may play the same approved recording more slowly (pitch preserved), so no
      // separate slow recording is needed. Only fixed, safe rates.
      (o.kind === "mini" && (o.rate === 0.6 || o.rate === 0.75) ? ' data-nr-rate="' + o.rate + '"' : "") +
      // Dec 13 (Day 1 flip cards): an optional visible idle label ("Hear the word") for a mini control; Pause/Resume unchanged.
      (o.kind === "mini" && o.idle ? ' data-nr-idle="' + esc(o.idle) + '"' : "");
    var play = '<button type="button" class="btn nr-play" data-nr-act="toggle"><span class="nr-ico" aria-hidden="true">▶</span> <span class="nr-txt">' + (o.kind === "mini" && o.idle ? esc(o.idle) : ui(verb === "say" ? "sayIt" : verb === "play" ? "playEp" : "listen", lang)) + '</span><span class="sr"> (' + esc(subject) + ")</span></button>";
    // C10.2: a mini control also offers "Replay from the start", shown only once that item has started (so a student can
    // hear an instruction again without waiting for it to end; before it starts there is just one button).
    var again = '<button type="button" class="btn nr-replay nr-again" data-nr-act="replay" hidden><span aria-hidden="true">↺</span><span class="sr">' + ui("replayFrom", lang) + " (" + esc(subject) + ")</span></button>";
    if (o.kind === "episode") return episodeHtml(st, o, lang, label, attrs, play, tn);
    if (o.kind === "mini") return '<span class="nr nr-mini" role="group" aria-label="' + esc(label) + '"' + attrs + ">" + play + again + '<span class="sr nr-status" role="status" aria-live="polite"></span>' + (tn ? " " + tn : "") + "</span>";
    var speeds = SPEEDS.map(function (s) { return '<option value="' + s + '"' + (s === DEFAULT_SPEED ? " selected" : "") + ">" + speedLabel(s) + "</option>"; }).join("");
    return '<div class="nr nr-card sl2-noprint" role="group" aria-label="' + esc(label) + '"' + attrs + ">" + play +
      ' <button type="button" class="btn nr-replay" data-nr-act="replay" aria-label="' + ui("replayFrom", lang) + '"><span aria-hidden="true">↺</span> ' + ui("replay", lang) + "</button>" +
      ' <label class="nr-speed">' + ui("speed", lang) + ' <select data-nr-act="speed">' + speeds + "</select></label>" +
      ' <span class="nr-time" aria-hidden="true"></span><span class="sr nr-status" role="status" aria-live="polite"></span>' +
      (tn ? '<p class="nr-tline">' + tn + "</p>" : "") +
      (o.reminder ? '<p class="nr-hint"><span aria-hidden="true">🎧</span> ' + ui("earbuds", lang) + "</p>" : "") +
      (o.transcript && st.script ? '<details class="nr-transcript"><summary>' + ui("transcript", lang) + '</summary><p lang="' + lang + '">' + esc(st.script) + "</p></details>" : "") + "</div>";
  }
  /** C12 Phase E: one complete conversation track (a podcast-style episode). One primary Play/Pause, a position slider
      (scrubbing), the time, Speed and Volume. o.cues = [{ start, end, turn, speaker }] (seconds; from the assembled
      track) lets the player mark the turn being spoken ([data-nr-cue="<turn>"]) and the speaker's portrait
      ([data-nr-speaker="<id>"]) inside the nearest [data-nr-cue-scope]. Nothing is announced on each change (the
      recording itself is the content); the marks are visual only and respect reduced motion (CSS). */
  function episodeHtml(st, o, lang, label, attrs, play, tn) {
    var cues = Array.isArray(o.cues) ? o.cues.filter(function (c) { return c && isFinite(c.start) && isFinite(c.end) && c.end > c.start; }).map(function (c) { return [Math.round(c.start * 1000) / 1000, Math.round(c.end * 1000) / 1000, c.turn | 0, String(c.speaker || "").replace(/[^a-z0-9-]/g, "")]; }) : [];
    var list = Array.isArray(o.speeds) && o.speeds.length ? o.speeds.filter(function (s) { return SPEEDS.indexOf(s) >= 0; }) : SPEEDS;   // PRIVATE pilot: 0.75–1.5×
    var speeds = list.map(function (s) { return '<option value="' + s + '"' + (s === DEFAULT_SPEED ? " selected" : "") + ">" + speedLabel(s) + "</option>"; }).join("");
    var ul = o.uiLang === "es" || o.uiLang === "en" ? o.uiLang : lang;   // labels in the reader's language (the recording may be English)
    var skip = o.skip ? ' <button type="button" class="btn nr-skip" data-nr-act="back5" aria-label="' + ui("back5", ul) + '">−5 s</button> <button type="button" class="btn nr-skip" data-nr-act="fwd5" aria-label="' + ui("fwd5", ul) + '">+5 s</button> <button type="button" class="btn nr-skip" data-nr-act="over">↺ ' + ui("over", ul) + "</button>" : "";
    // Read-along (Nov 28): o.words = [[turn, word, start, end], ...] MEASURED per language (tests/tools/conversation-align.py).
    var words = Array.isArray(o.words) ? o.words.filter(function (w) { return Array.isArray(w) && isFinite(w[2]) && isFinite(w[3]) && w[3] >= w[2]; })
      .map(function (w) { return [Math.round(w[2] * 1000) / 1000, Math.round(w[3] * 1000) / 1000, w[0] | 0, w[1] | 0]; }).sort(function (a, b) { return a[0] - b[0]; }) : [];
    return '<div class="nr nr-episode sl2-noprint" role="group" aria-label="' + esc(label) + '"' + attrs + (cues.length ? " data-nr-cues='" + esc(JSON.stringify(cues)) + "'" : "") + (words.length ? " data-nr-words='" + esc(JSON.stringify(words)) + "'" : "") + ">" +
      '<div class="nr-ep-row">' + play.replace('class="btn nr-play"', 'class="btn primary nr-play nr-ep-play"') +
      '<input type="range" class="nr-seek" data-nr-act="seek" min="0" max="1000" step="1" value="0" aria-label="' + ui("position", lang) + '" aria-valuetext="0:00">' +
      ' <span class="nr-time" aria-hidden="true">0:00</span>' +
      // Optional (Nov 28): replay the line being spoken (or the one just heard) from its start. Never required.
      (cues.length && !o.skip ? ' <button type="button" class="btn nr-again-line" data-nr-act="line">↺ ' + ui("hearAgain", lang) + "</button>" : "") + "</div>" +
      (skip ? '<div class="nr-ep-row nr-ep-skip">' + skip + "</div>" : "") +
      '<div class="nr-ep-row nr-ep-more"><label class="nr-speed">' + ui("speed", lang) + ' <select data-nr-act="speed">' + speeds + "</select></label>" +
      ' <label class="nr-vol">' + ui("volume", lang) + ' <input type="range" data-nr-act="volume" min="0" max="100" step="5" value="100"></label>' +
      '<span class="sr nr-status" role="status" aria-live="polite"></span></div>' + (tn ? '<p class="nr-tline">' + tn + "</p>" : "") + "</div>";
  }
  /** C10.4: "Listen to this entire step". The control starts hidden; the player shows it (sync) only when the enclosing
      [data-nr-seq-scope] has two or more playable recordings. It plays the step's existing recordings one after another
      in page order, with the same single player, so nothing is recorded twice. It never starts by itself; any other
      narration control, a new page, a language change or Stop ends it. */
  function seqHtml(lang, opt) {
    lang = lang === "es" ? "es" : "en";
    /* Phase 2 (Dec 10, 2026; Mr. Bennett's walkthrough, approved 22:34): "one default Listen per reading block". The primary
       form is the step's one prominent Listen: the step's directions (read once, from their own recording) and then its
       reading, as the existing recordings, one after another. Listen / Pause / Resume, Start over and Speed; nothing is
       recorded twice and nothing starts by itself. */
    if (opt && opt.primary) {
      var sp = SPEEDS.map(function (v) { return '<option value="' + v + '"' + (v === DEFAULT_SPEED ? " selected" : "") + ">" + v + "×</option>"; }).join("");
      return '<div class="nr nr-step sl2-noprint" data-nr-step hidden><button type="button" class="btn primary nr-seqbtn" data-nr-act="seq" data-nr-primary data-nr-lang="' + lang + '" aria-pressed="false"><span class="nr-ico" aria-hidden="true">▶</span> <span class="nr-txt">' + ui("listen", lang) + '</span><span class="sr"> (' + esc(opt.subject || ui("stepSubj", lang)) + ")</span></button>" +
        ' <button type="button" class="btn nr-restart" data-nr-act="seqrestart" data-nr-lang="' + lang + '" hidden>↺ ' + ui("restart", lang) + "</button>" +
        ' <label class="nr-speed">' + ui("speed", lang) + ' <select data-nr-act="speed">' + sp + "</select></label>" +
        '<span class="sr nr-seqstatus" role="status" aria-live="polite"></span></div>';
    }
    return '<p class="nr-seq sl2-noprint" hidden><button type="button" class="btn nr-seqbtn" data-nr-act="seq" data-nr-lang="' + lang + '" aria-pressed="false"><span class="nr-ico" aria-hidden="true">▶▶</span> <span class="nr-txt">' + ui("seq", lang) + "</span></button>" +
      ' <span class="nr-seqhint">' + ui("seqHint", lang) + '</span><span class="sr nr-seqstatus" role="status" aria-live="polite"></span></p>';
  }
  var api = root.SLNarration = { core: { SPEEDS: SPEEDS, DEFAULT_SPEED: DEFAULT_SPEED, mode: mode, html: html, ui: ui, seqHtml: seqHtml } , html: html, seqHtml: seqHtml };
  if (!root.document) return;

  /* ---------- the browser player ---------- */
  var doc = root.document, audio = null, cur = null, speed = DEFAULT_SPEED, volume = 1, failed = {}, seq = null; // seq: { keys, i, btn scope }
  var seeking = false, pendingSeek = null; // C12 Phase E: the episode player's position slider
  var stopAt = null, stopRaf = 0;          // PRIVATE pilot (Dec 15): "replay this line" plays exactly one line, then pauses
  function watchStop() {
    stopRaf = 0; if (stopAt == null || !audio || audio.paused) return;
    if (audio.currentTime >= stopAt) { var at = stopAt; stopAt = null; audio.pause(); try { audio.currentTime = at; } catch (e) {} time(); return; }
    stopRaf = root.requestAnimationFrame ? root.requestAnimationFrame(watchStop) : setTimeout(watchStop, 30);
  }
  function el() {
    if (audio) return audio;
    audio = doc.createElement("audio");
    audio.preload = "none"; audio.setAttribute("data-nr-player", ""); audio.hidden = true;
    audio.addEventListener("play", function () { ui2("playing"); follow(); if (seq) seqShow(true); });
    audio.addEventListener("pause", function () { if (!audio.ended && cur) ui2("paused"); if (seq) seqShow(true); });
    audio.addEventListener("ended", function () { ui2("ended"); var b = box(); if (b && b.hasAttribute("data-nr-cues")) mark(b, 0, true); seqNext(); });
    // Only a real error for the current file counts (not an aborted load or an event left over from an earlier file).
    audio.addEventListener("error", function () { var e = audio.error; if (cur && e && e.code !== 1 && audio.getAttribute("src") === cur.src) fail(); });
    audio.addEventListener("timeupdate", time); audio.addEventListener("loadedmetadata", time);
    audio.addEventListener("seeked", time);   // C12 Phase E: after scrubbing, the speaking marks update at once
    doc.body.appendChild(audio);
    return audio;
  }
  var fmtT = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function box() { if (!cur) return null; var b = doc.querySelectorAll("[data-nr]"); for (var i = 0; i < b.length; i++) if (b[i].getAttribute("data-nr") === cur.id && b[i].getAttribute("data-nr-lang") === cur.lang) return b[i]; return null; }
  function time() {
    var b = box(), t = b && b.querySelector(".nr-time"); if (t && audio) t.textContent = fmtT(audio.currentTime) + (isFinite(audio.duration) ? " / " + fmtT(audio.duration) : "");
    // C12 Phase E: the position slider and the speaking marks follow the track.
    var sk = b && b.querySelector(".nr-seek");
    if (sk && audio && !seeking) { var d = audio.duration; sk.value = String(isFinite(d) && d > 0 ? Math.round(1000 * audio.currentTime / d) : 0);
      sk.setAttribute("aria-valuetext", fmtT(audio.currentTime) + (isFinite(d) ? " " + ui("of2", b.getAttribute("data-nr-lang")) + " " + fmtT(d) : "")); }
    if (b && b.hasAttribute("data-nr-cues")) mark(b, audio ? audio.currentTime : 0);
  }
  /** The cue being spoken at time t (seconds), or null between turns and after the end. */
  function cueAt(cues, t) { for (var i = 0; i < cues.length; i++) if (t >= cues[i][0] && t < cues[i][1]) return cues[i]; return null; }
  /** The word being spoken at time t: binary search over [start, end, turn, word] sorted by start. Between words (a pause)
      the last started word stays marked until the next one begins, so the eye never loses its place. */
  function wordAt(ws, t) {
    var lo = 0, hi = ws.length - 1, k = -1;
    while (lo <= hi) { var m = (lo + hi) >> 1; if (ws[m][0] <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    return k;
  }
  function parsed(b, attr, key) { if (!b[key]) { try { b[key] = JSON.parse(b.getAttribute(attr) || "[]"); } catch (e) { b[key] = []; } } return b[key]; }
  /** Marks inside the nearest [data-nr-cue-scope]: the turn ([data-nr-cue], aria-current), the speaker's portrait
      ([data-nr-speaker]) and, with word timings, the word ([data-nr-w="turn.word"]). Only changes touch the DOM, so it is
      cheap enough to run on every animation frame. The scope's data-nr-follow ("word" | "speaker" | "none") says what the
      student chose to follow; with data-nr-autoscroll="on" the followed element is scrolled into view gently (instantly
      under reduced motion), never while the student has just scrolled by hand, and only inside an open transcript. */
  function mark(b, t, clear) {
    var sc = b.closest("[data-nr-cue-scope]") || b.parentNode; if (!sc) return;
    var cues = parsed(b, "data-nr-cues", "_nrCues"), ws = b.hasAttribute("data-nr-words") ? parsed(b, "data-nr-words", "_nrWords") : [];
    var c = clear ? null : cueAt(cues, t), turn = c ? String(c[2]) : null, who = c ? c[3] : null;
    var wk = clear || !ws.length ? -1 : wordAt(ws, t), wid = null;
    if (wk >= 0 && (!c || ws[wk][2] === c[2] || t < ws[wk][1] + 0.6)) wid = ws[wk][2] + "." + ws[wk][3];
    if (clear) wid = null;
    var key = (turn || "") + "|" + (who || "") + "|" + (wid || "");
    if (sc._nrKey === key) return; sc._nrKey = key;
    var ts = sc.querySelectorAll("[data-nr-cue]");
    for (var i = 0; i < ts.length; i++) { var on = ts[i].getAttribute("data-nr-cue") === turn; ts[i].classList.toggle("is-now", on); if (on) ts[i].setAttribute("aria-current", "true"); else ts[i].removeAttribute("aria-current"); }
    var ps = sc.querySelectorAll("[data-nr-speaker]");
    for (var j = 0; j < ps.length; j++) ps[j].classList.toggle("is-speaking", !!who && ps[j].getAttribute("data-nr-speaker") === who);
    var prev = sc.querySelector(".cv-w.is-word, [data-nr-w].is-word"); if (prev && prev.getAttribute("data-nr-w") !== wid) prev.classList.remove("is-word");
    var we = wid ? sc.querySelector('[data-nr-w="' + wid + '"]') : null; if (we) we.classList.add("is-word");
    sc.classList.toggle("nr-has-now", !!c);
    var follow = sc.getAttribute("data-nr-follow") || "speaker";
    if (!clear && sc.getAttribute("data-nr-autoscroll") === "on" && follow !== "none") {
      var target = follow === "word" && we ? we : (turn ? sc.querySelector('[data-nr-cue="' + turn + '"]') : null);
      if (target) followInto(target);
    }
  }
  /** "Hear this line again": back to the start of the line being spoken, or of the last line that started (between lines or
      while paused), and play. Before playback has started it plays the first line's start, i.e. the beginning. */
  function againLine(b) {
    var cues = parsed(b, "data-nr-cues", "_nrCues"); if (!cues.length) return;
    var same = cur && cur.id === b.getAttribute("data-nr") && cur.lang === b.getAttribute("data-nr-lang");
    var t = same && audio ? audio.currentTime : 0, k = 0;
    for (var i = 0; i < cues.length; i++) if (cues[i][0] <= t + 0.05) k = i;
    var at = cues[k][0];
    if (same && audio && isFinite(audio.duration) && audio.duration > 0) { audio.currentTime = at; if (audio.paused) start(b, false); time(); }
    else { pendingSeek = null; start(b, true); }
  }
  var userScrolled = 0;   // the time of the student's last own scroll; auto-scroll waits 4 s after it
  ["wheel", "touchmove"].forEach(function (ev) { doc.addEventListener(ev, function () { userScrolled = Date.now(); }, { passive: true }); });
  doc.addEventListener("keydown", function (e) { if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| )$/.test(e.key) && !(e.target && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName))) userScrolled = Date.now(); });
  function followInto(el) {
    if (Date.now() - userScrolled < 4000 || !el.getClientRects().length) return;   // hidden (closed transcript) or the student is reading elsewhere
    var r = el.getBoundingClientRect(), vh = root.innerHeight || doc.documentElement.clientHeight;
    if (r.top >= vh * 0.15 && r.bottom <= vh * 0.85) return;                       // already comfortably in view
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); } catch (e) { el.scrollIntoView(false); }
  }
  /** While an episode with word timings plays, follow it every animation frame (timeupdate alone is ~4 times a second).
      It reads the audio's own currentTime, so pausing, rewinding, scrubbing and any speed stay in sync. */
  var raf = 0;
  function frame() { raf = 0; var b = box(); if (!b || !audio || audio.paused || !b.hasAttribute("data-nr-words")) return; mark(b, audio.currentTime); raf = root.requestAnimationFrame(frame); }
  function follow() { if (!raf && root.requestAnimationFrame) raf = root.requestAnimationFrame(frame); }
  function setBtn(b, playing) {
    var btn = b && b.querySelector(".nr-play"); if (!btn) return; var lang = b.getAttribute("data-nr-lang");
    btn.querySelector(".nr-ico").textContent = playing ? "❚❚" : "▶";
    var vb = b.getAttribute("data-nr-verb"), idle = vb === "say" ? "sayIt" : vb === "play" ? "playEp" : "listen";
    btn.querySelector(".nr-txt").textContent = playing ? ui("pause", lang) : b === box() && audio && audio.currentTime > 0 && !audio.ended ? ui("resume", lang) : b.getAttribute("data-nr-idle") || ui(idle, lang);
    b.classList.toggle("is-playing", !!playing);
    var again = b.querySelector(".nr-again"); if (again) again.hidden = b !== box();
  }
  function say(b, k) { var s = b && b.querySelector(".nr-status"); if (s) s.textContent = ui(k, b.getAttribute("data-nr-lang")); }
  function ui2(k) { var b = box(); if (!b) return; setBtn(b, k === "playing"); say(b, k); time(); }
  function fail() {
    var b = box(); if (cur) failed[cur.src] = true;
    if (b) { var lang = b.getAttribute("data-nr-lang"), p = doc.createElement(b.tagName === "SPAN" ? "span" : "p");
      p.className = "nr nr-note nr-failed"; p.setAttribute("role", "status"); p.textContent = ui("failed", lang); b.replaceWith(p); }
    stop(true); if (seq) seqNext(); // C10.4: a step sequence skips a recording that can't load
  }
  /** Stop and forget the current recording (card, route or language changed). */
  function stop(keepSeq) {
    stopAt = null;
    if (keepSeq !== true) seqEnd(false);
    var b = box(); cur = null;
    if (audio) { try { audio.pause(); } catch (e) {} audio.removeAttribute("src"); }
    if (b) { setBtn(b, false); var t = b.querySelector(".nr-time"); if (t) t.textContent = b.classList.contains("nr-episode") ? "0:00" : "";
      var sk = b.querySelector(".nr-seek"); if (sk) { sk.value = "0"; sk.setAttribute("aria-valuetext", "0:00"); }
      if (b.hasAttribute("data-nr-cues")) mark(b, 0, true); }
  }
  /** Pause every other audio and video on the page and cancel browser speech, before narration plays. */
  function quietOthers() {
    var m = doc.querySelectorAll("audio, video");
    for (var i = 0; i < m.length; i++) if (m[i] !== audio && !m[i].paused) { try { m[i].pause(); } catch (e) {} }
    try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {}
  }
  function start(b, fromStart, inSeq) {
    var id = b.getAttribute("data-nr"), lang = b.getAttribute("data-nr-lang"), src = b.getAttribute("data-nr-src");
    if (!/^media\/narration\/[a-z0-9/._-]+\.(en|es)\.mp3$/.test(src || "")) return false; // same-site recordings only
    if (!inSeq) seqEnd(false);
    var rate0 = Number(b.getAttribute("data-nr-rate")) || 0;   // TA1-16: normal and slow controls for the same recording are separate
    var a = el(), same = cur && cur.id === id && cur.lang === lang && (cur.rate || 0) === rate0;
    if (!same) { stop(true); cur = { id: id, lang: lang, src: src, rate: rate0 }; a.src = src; }
    if (fromStart) a.currentTime = 0;
    if (pendingSeek != null) { var ps = pendingSeek; pendingSeek = null; if (isFinite(a.duration) && a.duration > 0) a.currentTime = ps * a.duration; else a.addEventListener("loadedmetadata", function once() { a.removeEventListener("loadedmetadata", once); a.currentTime = ps * a.duration; time(); }); }
    var fixed = Number(b.getAttribute("data-nr-rate"));
    a.playbackRate = fixed === 0.6 || fixed === 0.75 ? fixed : speed; a.volume = volume;
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}   // TA1-16: slow, same voice pitch
    quietOthers();
    // A rejected play() is a failure only when the file can't be loaded (NotSupportedError). AbortError (paused or
    // replaced before it started) and NotAllowedError (the browser refused) just leave it paused.
    var pr = a.play(); if (pr && pr.catch) pr.catch(function (err) { if (err && err.name === "NotSupportedError" && cur && cur.src === src) fail(); else if (cur && audio.paused) ui2("paused"); });
    return true;
  }
  /* ---------- "Listen to this entire step" (C10.4) ---------- */
  function scopeBoxes(scope) {
    var out = [], bs = scope ? scope.querySelectorAll("[data-nr]") : [];
    for (var i = 0; i < bs.length; i++) if (!failed[bs[i].getAttribute("data-nr-src")] && (!bs[i].closest("[hidden]") || bs[i].closest("[data-nr-seqonly]"))) out.push(bs[i]);
    return out;
  }
  function findBox(key) { var b = doc.querySelectorAll("[data-nr]"); for (var i = 0; i < b.length; i++) if (b[i].getAttribute("data-nr") + "|" + b[i].getAttribute("data-nr-lang") === key) return b[i]; return null; }
  function seqBtn() { var s = seq && doc.querySelector('[data-nr-seq-scope="' + seq.scope + '"] [data-nr-act="seq"]'); return s || null; }
  function seqShow(playing) {
    var btns = doc.querySelectorAll('[data-nr-act="seq"]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i], lang = b.getAttribute("data-nr-lang"), on = !!(playing && seq && b === seqBtn());
      if (b.hasAttribute("data-nr-primary")) {   // Phase 2: Listen / Pause / Resume
        var run = on && audio && !audio.paused, held = on && !run;
        b.setAttribute("aria-pressed", String(run)); b.classList.toggle("is-playing", run);
        b.querySelector(".nr-ico").textContent = run ? "❚❚" : "▶"; b.querySelector(".nr-txt").textContent = ui(run ? "pause" : held ? "resume" : "listen", lang);
        var rs = b.parentNode.querySelector("[data-nr-act='seqrestart']"); if (rs) rs.hidden = !on;
        continue;
      }
      b.setAttribute("aria-pressed", String(on)); b.classList.toggle("is-playing", on);
      b.querySelector(".nr-ico").textContent = on ? "■" : "▶▶"; b.querySelector(".nr-txt").textContent = ui(on ? "seqStop" : "seq", lang);
    }
  }
  function seqSay(k, i, n) { var b = seqBtn(), s = b && b.parentNode.querySelector(".nr-seqstatus"); if (s) s.textContent = ui(k, b.getAttribute("data-nr-lang")).replace("{i}", i).replace("{n}", n); }
  function seqEnd(done) {
    if (!seq) return; if (done) seqSay("seqDone"); seq = null; seqShow(false);
  }
  function seqNext() {
    if (!seq) return;
    while (++seq.i < seq.keys.length) {
      var b = findBox(seq.keys[seq.i]);
      if (b && start(b, true, true)) { seqSay("seqOf", seq.i + 1, seq.keys.length); return; }
    }
    seqEnd(true);
  }
  function seqToggle(btn, restart) {
    var sc = btn.closest("[data-nr-seq-scope]"); if (!sc) return;
    if (seq && seq.scope === sc.getAttribute("data-nr-seq-scope") && !restart) {
      if (btn.hasAttribute("data-nr-primary") && audio && cur) {   // Phase 2: the step's Listen pauses and resumes
        if (audio.paused) { var b0 = findBox(seq.keys[seq.i]); if (b0) start(b0, false, true); } else audio.pause();
        seqShow(true); return;
      }
      stop(); return; // Stop: ends the sequence and the clip
    }
    var bs = scopeBoxes(sc); if (bs.length < 2) return;
    seqEnd(false);
    seq = { scope: sc.getAttribute("data-nr-seq-scope"), keys: bs.map(function (b) { return b.getAttribute("data-nr") + "|" + b.getAttribute("data-nr-lang"); }), i: -1 };
    seqShow(true); seqNext();
  }
  function toggle(b) {
    stopAt = null;
    var same = cur && cur.id === b.getAttribute("data-nr") && cur.lang === b.getAttribute("data-nr-lang") && (cur.rate || 0) === (Number(b.getAttribute("data-nr-rate")) || 0);
    if (same && audio && !audio.paused) { audio.pause(); return; }
    start(b, same && audio && audio.ended);
  }
  /* PRIVATE pilot (Dec 15): a transcript line's "Replay" plays that line of the scope's episode from its start to the next
     line's start, then pauses (Play continues from there). Any other control cancels the stop point. */
  function cueLine(btn) {
    var sc = btn.closest("[data-nr-cue-scope]"), b = sc && sc.querySelector(".nr-episode[data-nr-cues]"); if (!b) return;
    var cues = parsed(b, "data-nr-cues", "_nrCues"), k = Number(btn.getAttribute("data-nr-turn")), c = null;
    for (var i = 0; i < cues.length; i++) if (cues[i][2] === k) { c = cues[i]; break; }
    if (!c) return;
    var same = cur && cur.id === b.getAttribute("data-nr") && cur.lang === b.getAttribute("data-nr-lang");
    if (!same) { if (!start(b, false)) return; }
    var a = el(), go = function () { try { a.currentTime = c[0]; } catch (e) {} stopAt = c[1] - 0.02; time(); if (a.paused) start(b, false); if (!stopRaf) watchStop(); };
    if (isFinite(a.duration) && a.duration > 0) go(); else a.addEventListener("loadedmetadata", function once() { a.removeEventListener("loadedmetadata", once); go(); });
  }
  function skipBy(btn, kind) {
    var b = btn.closest("[data-nr]"); if (!b) return; stopAt = null;
    var same = cur && cur.id === b.getAttribute("data-nr") && cur.lang === b.getAttribute("data-nr-lang");
    if (kind === "over") { if (same && audio) { audio.pause(); audio.currentTime = 0; time(); if (b.hasAttribute("data-nr-cues")) mark(b, 0, true); } return; }   // back to the start, paused
    if (!same || !audio) return;   // skipping does nothing before the recording has been started (never autoplays)
    var d = isFinite(audio.duration) ? audio.duration : 0;
    audio.currentTime = Math.max(0, Math.min(d || audio.currentTime + 5, audio.currentTime + (kind === "back5" ? -5 : 5))); time();
  }
  doc.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-nr-act]") : null; if (!t || t.tagName === "SELECT") return;
    if (t.getAttribute("data-nr-act") === "seq") { seqToggle(t); return; }
    if (t.getAttribute("data-nr-act") === "seqrestart") { var pb = t.parentNode.querySelector("[data-nr-primary]"); if (pb) seqToggle(pb, true); return; }
    if (t.getAttribute("data-nr-act") === "cueline") { cueLine(t); return; }   // PRIVATE pilot (Dec 15)
    var sk = t.getAttribute("data-nr-act"); if (sk === "back5" || sk === "fwd5" || sk === "over") { skipBy(t, sk); return; }
    var b = t.closest("[data-nr]"); if (!b) return;
    if (t.getAttribute("data-nr-act") === "toggle") toggle(b); else if (t.getAttribute("data-nr-act") === "replay") start(b, true);
    else if (t.getAttribute("data-nr-act") === "line") againLine(b);
  });
  // C12 Phase E: scrubbing and volume. Dragging the slider of the playing episode moves the track; on an episode that isn't
  // playing yet, it starts there (a deliberate action, never autoplay: only a student's own input reaches this code).
  doc.addEventListener("input", function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var act = t.getAttribute("data-nr-act");
    if (act === "volume") { volume = Math.max(0, Math.min(1, Number(t.value) / 100)); if (audio) audio.volume = volume; var vs = doc.querySelectorAll('input[data-nr-act="volume"]'); for (var i = 0; i < vs.length; i++) if (vs[i] !== t) vs[i].value = String(Math.round(volume * 100)); return; }
    if (act !== "seek") return;
    stopAt = null;
    var b = t.closest("[data-nr]"); if (!b) return;
    var f = Math.max(0, Math.min(1, Number(t.value) / 1000));
    var same = cur && cur.id === b.getAttribute("data-nr") && cur.lang === b.getAttribute("data-nr-lang");
    if (same && audio && isFinite(audio.duration) && audio.duration > 0) { seeking = true; audio.currentTime = f * audio.duration; seeking = false; time(); }
    else if (!same) { pendingSeek = f; start(b, false); }
  });
  doc.addEventListener("change", function (e) {
    var t = e.target; if (!t || t.getAttribute("data-nr-act") !== "speed") return;
    var v = Number(t.value); if (SPEEDS.indexOf(v) < 0) return;
    speed = v; if (audio) audio.playbackRate = v;
    var all = doc.querySelectorAll('select[data-nr-act="speed"]'); for (var i = 0; i < all.length; i++) all[i].value = String(v);
  });
  // Any other media starting pauses narration (capture: "play" doesn't bubble).
  doc.addEventListener("play", function (e) { if (audio && e.target !== audio && cur && !audio.paused) audio.pause(); }, true);
  root.addEventListener("hashchange", stop); // the event is not true, so a step sequence ends too
  doc.addEventListener("visibilitychange", function () { if (doc.hidden && audio && !audio.paused) audio.pause(); });
  // Language changes (the page sets <html lang>) stop narration, so English and Spanish never overlap.
  // PRIVATE pilot (Dec 15): stop on a real change of the page language only. An English recording heard on the Spanish page
  // (the conversation pilot) must not be stopped when the page merely rewrites the same lang value.
  var pageLang = (doc.documentElement.lang || "en").slice(0, 2);
  try { new root.MutationObserver(function () { var l = (doc.documentElement.lang || "en").slice(0, 2); if (l === pageLang) return; pageLang = l; if (cur) stop(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
  /** After a view redraws: keep playing only if the same item (same id and language) is still on the page, and restore its
      controls; otherwise stop. Also restore the speed choice and failed notes. */
  function sync() {
    var all = doc.querySelectorAll('select[data-nr-act="speed"]'); for (var i = 0; i < all.length; i++) all[i].value = String(speed);
    var vol = doc.querySelectorAll('input[data-nr-act="volume"]'); for (var v = 0; v < vol.length; v++) vol[v].value = String(Math.round(volume * 100));
    var bs = doc.querySelectorAll("[data-nr]");
    for (var j = 0; j < bs.length; j++) if (failed[bs[j].getAttribute("data-nr-src")]) { var lang = bs[j].getAttribute("data-nr-lang"), p = doc.createElement(bs[j].tagName === "SPAN" ? "span" : "p"); p.className = "nr nr-note nr-failed"; p.textContent = ui("failed", lang); bs[j].replaceWith(p); }
    // C10.4: show "Listen to this entire step" only where a step has two or more playable recordings.
    var scs = doc.querySelectorAll("[data-nr-seq-scope]");
    for (var k = 0; k < scs.length; k++) {
      var w = scs[k].querySelector(".nr-seq"); if (w) w.hidden = scopeBoxes(scs[k]).length < 2;
      // Phase 2: the step's one Listen shows when the step has two or more recordings; the directions' own control is folded
      // into it then (shown on its own otherwise, so a step with only directions still has a Listen).
      var st = scs[k].querySelector("[data-nr-step]"); if (st) { var two = scopeBoxes(scs[k]).length >= 2; st.hidden = !two;
        var so = scs[k].querySelectorAll("[data-nr-seqonly]"); for (var q = 0; q < so.length; q++) so[q].hidden = two; }
    }
    if (seq && !doc.querySelector('[data-nr-seq-scope="' + seq.scope + '"]')) seqEnd(false); else seqShow(!!seq);
    if (!cur) return; var b = box(); if (!b) { if (!seq) stop(); return; }
    setBtn(b, audio && !audio.paused); time();
  }
  api.stop = stop; api.sync = sync;
  api.state = function () { return { id: cur && cur.id, lang: cur && cur.lang, playing: !!(audio && cur && !audio.paused), speed: speed, volume: volume, time: audio ? audio.currentTime : 0, seq: seq ? { scope: seq.scope, part: seq.i + 1, of: seq.keys.length } : null }; };
})(typeof window !== "undefined" ? window : this);
