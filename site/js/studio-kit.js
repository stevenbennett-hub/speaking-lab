/* Learning Studio kit: interactive components for studio lessons (PRIVATE pilot, Dec 15, 2026: Communication Barriers and
   Feedback, Mr. Bennett's approved direction with the CLAUDE-HANDOFF brief). js/studio.js mounts a component on a card when
   data/studio.json lessons[id].interact[cardId] names one; every component takes plain data and is reusable:
     - "mixup":  predict where a listener will put an object, see it happen, then give a better direction and see the
                 listener's response (viewpoint, clarification, the limits of speaking louder). The lesson's opening
                 conversation (if the page shows one) is offered after the prediction, because it reveals the answer;
     - "noise":  character cases: find the clue (four-category noise model), try a repair and see its effect;
     - "textbook": the optional "Dig Deeper" note that explains textbook terminology, on the same screen;
     - "drawing": the back-to-back drawing challenge (a target drawing to hide/reveal and change), an example revealed
                 only after a try, and a reflection. It sits beside the studio's partner / on-your-own choice.
     Sprint (Dec 15) adds scenario, explore, check, ladder and plan (see below), first used by Speech Anxiety and Confidence.
   Stage labels (lessons[id].stages) name the lesson's four parts above each card's tag.
   Nothing here is stored, sent, scored or recorded; choices live in page memory, every activity can be retried, and none of
   them gates Continue (Quick Checks keep the course's own flow in js/cardchecks.js). No microphone. */
(function (root) {
  "use strict";
  var doc = root.document; if (!doc) return;
  var mem = {};   // page memory per lesson:card
  function es() { return /^es/.test(doc.documentElement.lang || ""); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(v) { if (v == null) return ""; if (typeof v === "string") return v; if (Array.isArray(v)) return v; return es() ? (v.es != null ? v.es : v.en) : v.en; }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
  var PORT = function (n) { return "media/conversations/portraits/" + String(n).toLowerCase() + ".webp"; };
  function talk(name, text) { return '<div class="stk-talk"><img src="' + PORT(name) + '" alt="" width="44" height="44" loading="lazy" decoding="async"><div><b>' + esc(name) + "</b><p>" + esc(text) + "</p></div></div>"; }
  function choiceList(opts, act, sel, key, label) {
    return '<div class="stk-choices" role="group" aria-label="' + esc(label) + '">' + opts.map(function (t, i) {
      return '<button type="button" class="stk-choice" data-stk-act="' + act + '" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (sel === i) + '"><span class="stk-letter" aria-hidden="true">' + "ABCD"[i] + "</span><span>" + esc(t) + "</span></button>"; }).join("") + "</div>";
  }
  function st(key) { return mem[key] || (mem[key] = {}); }

  /* ---------- mixup ---------- */
  var SPOTS = { "between": 163, "red": 163, "blue-right": 353, "blue-left": 206 };
  function table(D, spot, label) {
    var x = SPOTS[spot] != null ? SPOTS[spot] : null;
    var nb = [41, 234].map(function (a, i) {
      return '<g transform="translate(' + a + ' 20)"><rect x="2" y="5" width="107" height="140" rx="7" fill="#ae9274"/><rect width="107" height="140" rx="7" fill="' + (i ? "#2554b8" : "#b63846") + '"/><path d="M14 0v140" stroke="#ffffff66" stroke-width="3"/><rect x="24" y="36" width="71" height="32" rx="4" fill="#fff"/><text x="59" y="57" text-anchor="middle" font-size="14" fill="#22213b" font-weight="bold">' + esc(pick(i ? D.blue : D.red)) + "</text></g>"; }).join("");
    var pencil = x == null ? "" : '<g class="stk-pencil" style="transform:translate(' + x + 'px,36px)"><rect width="14" height="94" rx="4" fill="#ffbe27" stroke="#825719"/><path d="M0 94h14l-7 16z" fill="#bc9261"/><path d="M4 103h6l-3 7z" fill="#242233"/><rect width="14" height="12" rx="3" fill="#ee8493"/><rect y="11" width="14" height="7" fill="#717584"/></g>';
    return '<figure class="stk-table"><svg role="img" aria-label="' + esc(label) + '" viewBox="0 0 400 182" focusable="false"><rect width="400" height="182" rx="16" fill="#f4e4ce"/>' + nb + pencil + "</svg><figcaption>" + esc(label) + "</figcaption></figure>";
  }
  function mixup(key, D) {
    var s = st(key), pred = s.pred, at = s.dir;
    var h = '<p class="stk-kick">' + esc(pick(D.kick)) + "</p>" + talk(D.speaker, pick(D.say)) + '<h3 class="stk-h">' + esc(pick(D.predictQ)) + "</h3>" +
      choiceList(pick(D.predict), "predict", pred, key, pick(D.predictQ));
    if (pred == null) return h + table(D, "none", pick(D.spots).none) + '<p class="stk-small">' + esc(pick(D.predictNote)) + "</p>";
    var right = pred === D.predictAnswer;
    h += '<div class="stk-fb' + (right ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="predict">' + "<p><b>" + esc(pick(right ? D.predictRight : D.predictOther)) + "</b></p>" + talk(D.listener, pick(D.happened)) + "</div>" +
      table(D, D.wrongSpot, pick(D.spots)[D.wrongSpot]);
    h += '<div class="stk-convo" data-stk-convo></div>';   // the lesson's opening conversation is placed here (after the prediction)
    h += '<h3 class="stk-h">' + esc(pick(D.yourTurn)) + '</h3><p>' + esc(pick(D.goal)) + "</p>" +
      (at != null ? table(D, D.dirs[at].spot, pick(D.spots)[D.dirs[at].spot]) : "") +
      choiceList(D.dirs.map(function (d) { return pick(d.say); }), "dir", at, key, pick(D.yourTurn));
    if (at != null) { var d = D.dirs[at]; h += '<div class="stk-fb' + (d.best ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="dir">' + talk(D.listener, pick(d.reply)) + "<p>" + esc(pick(d.why)) + "</p></div>"; }
    return h;
  }
  /* ---------- noise ---------- */
  function noise(key, D) {
    var s = st(key), n = s.n || 0, C = D.cases[n], a = (s.a || {})[n], b = (s.b || {})[n], names = pick(D.names);
    var opts = C.order.map(function (k) { return names[k]; }), ai = a == null ? null : C.order.indexOf(a), ok = a === C.kind;
    var h = '<div class="stk-cases" role="group" aria-label="' + esc(pick(D.casesLabel)) + '">' + D.cases.map(function (c, i) {
      var done = (s.b || {})[i] === c.fix; return '<button type="button" class="stk-case" data-stk-act="case" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-current="' + (i === n ? "step" : "false") + '">' + (done ? "✓ " : "") + esc(c.name) + "</button>"; }).join("") + "</div>" +
      '<p class="stk-kick">' + esc(pick(D.caseLabel)) + " " + (n + 1) + " / " + D.cases.length + "</p>" + talk(C.name, pick(C.story)) +
      '<h3 class="stk-h">' + esc(pick(D.clueQ)) + "</h3>" + choiceList(opts, "clue", ai, key, pick(D.clueQ));
    if (a != null) h += '<div class="stk-fb' + (ok ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="clue"><p>' + (ok ? "✓ " : "") + esc(pick(C.clue)) + (ok ? "" : " " + esc(pick(D.tryAgain))) + "</p></div>";
    if (ok) {
      h += '<h3 class="stk-h">' + esc(pick(D.repairQ)) + "</h3>" + choiceList(pick(C.repairs), "fix", b, key, pick(D.repairQ));
      if (b != null) h += '<div class="stk-fb' + (b === C.fix ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="fix">' + talk(C.name, pick(C.replies)[b]) + "<p>" + esc(pick(b === C.fix ? D.sayIt : D.tryOther)) + "</p></div>";
    }
    if (n < D.cases.length - 1) h += '<p class="stk-row"><button type="button" class="btn" data-stk-act="case" data-stk-key="' + esc(key) + '" data-stk-i="' + (n + 1) + '">' + esc(pick(D.nextCase)) + " →</button></p>";
    return h;
  }
  /* ---------- textbook note (optional Dig Deeper) ---------- */
  function textbook(D) {
    var T = pick(D.table);
    return '<details class="stk-dig"><summary>' + esc(pick(D.summary)) + "</summary><h3 class=\"stk-h\">" + esc(pick(D.title)) + "</h3><p>" + esc(pick(D.intro)) + '</p><div class="stk-tablewrap"><table class="stk-tb"><thead><tr>' +
      T.head.map(function (x) { return '<th scope="col">' + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      T.rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td data-h="' + esc(T.head[1]) + '">' + esc(r[1]) + '</td><td data-h="' + esc(T.head[2]) + '">' + esc(r[2]) + "</td></tr>"; }).join("") + "</tbody></table></div></details>";
  }
  /* ---------- drawing challenge ---------- */
  function drawing(key, D) {
    var s = st(key), pos = s.pos || 0, hidden = !!s.hidden, tried = !!s.tried, side = pick(D.sides)[pos];
    var xy = [[140, 42], [224, 110], [140, 178], [56, 110]][pos];
    var label = pick(D.drawLabel).replace("{side}", side);
    var fig = hidden ? '<div class="stk-hiddenbox" role="note">' + esc(pick(D.hiddenNote)) + "</div>" :
      '<svg class="stk-draw" role="img" aria-label="' + esc(label) + '" viewBox="0 0 280 220" focusable="false"><rect width="280" height="220" rx="12" fill="#efedff"/><rect x="112" y="82" width="56" height="56" rx="3" fill="#5b3fd0"/><path transform="translate(' + xy[0] + " " + xy[1] + ')" d="M0 -21L22 17H-22Z" fill="#00786d"/></svg>';
    return '<div class="stk-drawgrid"><div><p class="stk-kick">' + esc(pick(D.kick)) + '</p><h3 class="stk-h">' + esc(pick(D.title)) + "</h3>" + fig +
      '<p class="stk-row"><button type="button" class="btn" data-stk-act="hide" data-stk-key="' + esc(key) + '" aria-pressed="' + hidden + '">' + esc(pick(hidden ? D.reveal : D.hide)) + '</button> <button type="button" class="btn" data-stk-act="newdraw" data-stk-key="' + esc(key) + '">' + esc(pick(D.newDrawing)) + "</button></p></div>" +
      '<div><p class="stk-small">' + esc(pick(D.example0)) + '</p><p class="stk-row"><button type="button" class="btn' + (tried ? "" : " primary") + '" data-stk-act="tried" data-stk-key="' + esc(key) + '" aria-pressed="' + tried + '">' + esc(pick(tried ? D.triedOn : D.tried)) + "</button></p>" +
      (tried ? '<div class="stk-fb is-ok" role="status" tabindex="-1" data-stk-focus="tried">' + talk(D.modelSpeaker, pick(D.model).replace(/\{side\}/g, side)) + '</div><div class="stk-reflect"><h4>' + esc(pick(D.reflectH)) + "</h4><p>" + esc(pick(D.reflect)) + '</p><p class="stk-small">' + esc(pick(D.reflectNote)) + "</p></div>" : "") + "</div></div>";
  }

  /* ---------- Sprint (Dec 15): general components from the approved Module 1 patterns (Speech Anxiety v2 first) ----------
     - "scenario": a story moment (picture, a quoted line, the situation) and "What would you try?" with a consequence per choice;
     - "explore":  explore items one at a time (optional numbered spots on a picture, or a character who answers in a panel);
     - "check":    a practice question with feedback and retries (never scored; the course's Quick Checks keep their own flow);
     - "ladder":   the Confidence Ladder: rehearsal audiences to choose from, any order, repeat any level, voluntary;
     - "plan":     choose N items for a personal plan (toggle), with an optional story that follows. */
  function img(I, cls) {
    if (!I || !I.src) return "";
    return '<img class="' + (cls || "stk-img") + '" src="' + esc(I.src) + '"' + (I.srcset ? ' srcset="' + esc(I.srcset) + '" sizes="(max-width: 640px) 92vw, 520px"' : "") + ' alt="' + esc(pick(I.alt)) + '"' +
      (I.w ? ' width="' + I.w + '" height="' + I.h + '"' : "") + ' loading="lazy" decoding="async">';
  }
  function quote(Q) { return Q ? '<blockquote class="stk-quote"><p>' + esc(pick(Q.text)) + "</p>" + (Q.by ? "<cite>" + esc(pick(Q.by)) + "</cite>" : "") + "</blockquote>" : ""; }
  function speakerPanel(name, text, P) {
    return '<div class="stk-peak" role="status" tabindex="-1" data-stk-focus="panel"><div class="stk-peakwho"><img src="' + esc(P || PORT(name)) + '" alt="" width="56" height="56" loading="lazy" decoding="async"><b>' + esc(pick(name)) + '</b></div><p class="stk-peaksay">' + esc(text) + "</p></div>";
  }
  function scenario(key, D) {
    var s = st(key), sel = s.sel;
    return '<div class="stk-grid2"><div>' + img(D.image, "stk-scene") + quote(D.quote) + "</div><div>" + (D.kick ? '<p class="stk-kick">' + esc(pick(D.kick)) + "</p>" : "") + "<p>" + esc(pick(D.story)) + '</p><h3 class="stk-h">' + esc(pick(D.question)) + "</h3>" +
      choiceList(pick(D.options), "pick", sel, key, pick(D.question)) +
      (sel == null ? '<p class="stk-small">' + esc(pick(D.note)) + "</p>" : '<div class="stk-fb" role="status" tabindex="-1" data-stk-focus="pick"><p>' + esc(pick(D.feedback)[sel]) + "</p></div>") + "</div></div>";
  }
  function explore(key, D) {
    var s = st(key), sel = s.sel == null ? (D.replaces ? null : 0) : s.sel, items = pick(D.items), I = D.image;
    var pic = I && I.spots ? '<div class="stk-spotwrap">' + img(I, "stk-spotimg") + I.spots.map(function (p, i) {
      return '<button type="button" class="stk-spot" style="left:' + p[0] + "%;top:" + p[1] + '%" data-stk-act="pick" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (sel === i) + '" aria-label="' + esc(items[i].label) + '">' + (i + 1) + "</button>"; }).join("") + "</div>" : "";
    var body = sel == null ? null : items[sel];
    if (body && body.img) {   // Dec 16: an item with its own photo shows it in place, with its description and a practice cue
      var panelImg = '<figure class="stk-fig" aria-live="polite"><img src="' + esc(body.img) + '" alt="' + esc(body.alt || "") + '" width="768" height="512" loading="lazy" decoding="async"><figcaption><b>' + esc(body.label) + " · " + esc(pick(D.tryLabel) || "Try it") + "</b><br>" + esc(body.say) + "</figcaption></figure>";
      return '<div class="stk-grid2"><div>' + (D.intro ? "<p>" + esc(pick(D.intro)) + "</p>" : "") + '<h3 class="stk-h">' + esc(pick(D.question)) + "</h3>" + choiceList(items.map(function (x) { return x.label; }), "pick", sel, key, pick(D.question)) + (D.context ? '<p class="stk-small">' + esc(pick(D.context)) + "</p>" : "") + "</div><div>" + panelImg + (D.after ? '<div class="stk-fb"><p>' + md(pick(D.after)) + "</p></div>" : "") + "</div></div>";
    }
    var panel = !body ? '<p class="stk-small stk-wait">' + esc(pick(D.wait) || (es() ? "Elige una opción para ver qué pasa." : "Choose one to see what happens.")) + "</p>" :
      D.speaker ? speakerPanel(D.speaker, body.say, D.portrait) : '<div class="stk-fb" role="status" tabindex="-1" data-stk-focus="panel"><p>' + esc(body.say) + "</p></div>";
    return '<div class="stk-grid2"><div>' + pic + (D.intro ? "<p>" + esc(pick(D.intro)) + "</p>" : "") + '<h3 class="stk-h">' + esc(pick(D.question)) + "</h3>" +
      choiceList(items.map(function (x) { return x.label; }), "pick", sel, key, pick(D.question)) + "</div><div>" + panel + (D.after ? '<p class="stk-note">' + esc(pick(D.after)) + "</p>" : "") + "</div></div>";
  }
  function check(key, D) {
    var s = st(key), sel = s.sel, opts = pick(D.options);
    var h = '<p class="stk-kick">' + esc(pick(D.kick)) + '</p><h3 class="stk-h">' + esc(pick(D.prompt)) + "</h3>" + choiceList(opts, "pick", sel, key, pick(D.prompt));
    if (sel != null) h += '<div class="stk-fb' + (sel === D.best ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="pick"><p><b>' + esc(pick(sel === D.best ? D.right : D.retry)) + "</b> " + esc(pick(D.feedback)) + "</p></div>";
    return h + '<p class="stk-small">' + esc(pick(D.note)) + "</p>";
  }
  function ladder(key, D) {
    var s = st(key), n = s.level || 0, tries = s.tries || {}, lv = D.levels, names = lv.map(function (x) { return pick(x.name); });
    var pts = [[28, 138], [120, 108], [195, 77], [255, 20]];
    var art = '<div class="stk-ladderart" aria-hidden="true"><svg viewBox="0 0 360 160" focusable="false"><path fill="#ffffff22" d="M0 144L87 49L149 112L255 11L360 140V160H0Z"/><path fill="#ffffff55" d="M204 60L255 11L299 65L260 46L252 60L241 43Z"/><path d="M28 138L120 108L195 77L255 20" stroke="#fff" fill="none" stroke-dasharray="5 4" stroke-width="2"/>' +
      pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + (i === n ? "#ffda83" : "#fff") + '"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" font-size="15" font-weight="bold" text-anchor="middle" fill="#312060">' + (i + 1) + "</text>"; }).join("") + "</svg><b>" + esc(pick(D.title)) + "</b></div>";
    var list = '<div class="stk-choices" role="group" aria-label="' + esc(pick(D.title)) + '">' + names.map(function (t, i) {
      var c = tries[i] || 0;
      return '<button type="button" class="stk-choice" data-stk-act="level" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (i === n) + '"><span class="stk-letter" aria-hidden="true">' + (i + 1) + "</span><span>" + esc(t) + (c ? ' <span class="stk-tried">✓ ' + esc(pick(D.triedCount).replace("{n}", c)) + "</span>" : "") + "</span></button>"; }).join("") + "</div>";
    var c = tries[n] || 0;
    var right = '<h3 class="stk-h">' + esc(names[n]) + "</h3><p>" + esc(pick(D.intro)) + "</p>" + (D.frame ? '<blockquote class="stk-quote"><p>' + esc(pick(D.frame)) + "</p></blockquote>" : "") +
      '<p class="stk-task">' + esc(pick(lv[n].task)) + '</p><p class="stk-row"><button type="button" class="btn primary" data-stk-act="tryit" data-stk-key="' + esc(key) + '">' + esc(pick(c ? D.again : D.tried)) + "</button></p>" +
      (c ? '<div class="stk-fb is-ok" role="status" tabindex="-1" data-stk-focus="tryit"><p>' + esc(pick(D.after)) + "</p></div>" : "") + '<p class="stk-small">' + esc(pick(D.note)) + "</p>";
    return '<div class="stk-grid2"><div>' + art + list + "</div><div>" + right + "</div></div>";
  }
  function plan(key, D) {
    var s = st(key), chosen = s.chosen || [], N = D.pick || 2, opts = pick(D.options), done = chosen.length === N;
    var list = '<div class="stk-choices" role="group" aria-label="' + esc(pick(D.title)) + '">' + opts.map(function (t, i) {
      var on = chosen.indexOf(i) >= 0;
      return '<button type="button" class="stk-choice" data-stk-act="plan" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + on + '"' + (!on && done ? ' aria-disabled="true"' : "") + '><span class="stk-letter" aria-hidden="true">' + (on ? "✓" : i + 1) + "</span><span>" + esc(t) + "</span></button>"; }).join("") + "</div>";
    var sum = '<div class="stk-fb' + (done ? " is-ok" : "") + '" role="status" aria-live="polite"><h4>' + esc(pick(D.summaryTitle)) + "</h4>" + (chosen.length ? "<ul>" + chosen.map(function (i) { return "<li>" + esc(opts[i]) + "</li>"; }).join("") + "</ul>" : "") + "<p><b>" + chosen.length + " / " + N + "</b></p></div>" +
      '<p class="stk-note">' + esc(pick(D.journal)) + "</p>";
    var h = '<h3 class="stk-h">' + esc(pick(D.title)) + "</h3><p>" + esc(pick(D.intro)) + '</p><div class="stk-grid2"><div>' + list + "</div><div>" + sum + "</div></div>";
    var A = D.story;
    if (A) {
      if (done || s.skip) h += '<div class="stk-story" tabindex="-1" data-stk-focus="story"><hr class="stk-hr"><div class="stk-grid2"><div>' + img(A.image, "stk-scene") + '</div><div><p class="stk-kick">' + esc(pick(A.kick)) + '</p><h3 class="stk-h">' + esc(pick(A.title)) + "</h3><p>" + esc(pick(A.text)) + "</p>" + quote(A.quote) + "</div></div>" +
        (A.duke ? speakerPanel(A.duke.name, pick(A.duke.text), A.duke.portrait) : "") + "</div>";
      else h += '<p class="stk-row"><button type="button" class="btn" data-stk-act="skip" data-stk-key="' + esc(key) + '">' + esc(pick(A.skip)) + "</button></p>";
    }
    return h;
  }

  /* ---------- Overnight sprint (Dec 16): Delivery Fundamentals components ----------
     - "takes":    compare takes of one short line (text alternatives with visible pace/pause/emphasis cues and a written
                   description); an audio button appears only for a take whose cleared recording is listed (none yet);
     - "rehearse": a rehearsal card: choose the word to stress, then "Guide my reading" highlights each word at the pace and
                   pause set by two sliders (no audio, no recording);
     - "twotakes": One opening, two takes: pick one adjustment, solo or partner, Take 1 → Take 2 → Compare (repeatable);
     - "closing":  a closing panel (Duke) with a journal frame.
     Teacher QA notes (data qa) show only in teacher view (SLLearn.ctx().teacher), never to students. */
  function teacherView() { try { return !!(root.SLLearn && root.SLLearn.ctx && root.SLLearn.ctx().teacher); } catch (e) { return false; } }
  function qa(D) { return D.qa && teacherView() ? '<p class="stk-qa" role="note"><b>QA</b> · ' + esc(pick(D.qa)) + "</p>" : ""; }
  function lineHtml(T) {   // T: {words:[{w, stress, pauseAfter, fast}]} → spans with visible cues
    return T.words.map(function (x) { return '<span class="stk-w' + (x.stress ? " is-stress" : "") + (x.fast ? " is-fast" : "") + '">' + esc(x.w) + "</span>" + (x.pause ? '<span class="stk-pausemark" aria-hidden="true">' + esc(x.pause) + "</span>" : ""); }).join(x_sp());
  }
  function x_sp() { return " "; }
  function takes(key, D) {
    var s = st(key), k = s.take == null ? 0 : s.take, sel = s.sel, T = D.takes[k], words = pick(T.words);
    var tabs = '<div class="stk-takes" role="group" aria-label="' + esc(pick(D.takesLabel)) + '">' + D.takes.map(function (t, i) {
      return '<button type="button" class="stk-case" data-stk-act="take" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (i === k) + '">' + esc(pick(t.label)) + "</button>"; }).join("") + "</div>";
    var card = '<div class="stk-deck"><div class="stk-peakwho"><img src="' + PORT(D.speaker) + '" alt="" width="56" height="56"><b>' + esc(D.speaker) + " · " + esc(pick(T.label)) + '</b></div><p class="stk-stagetext" aria-hidden="true">' + lineHtml({ words: words }) + '</p><p class="stk-desc">' + esc(pick(T.desc)) + "</p>" +
      (T.audio ? '<p class="stk-row"><button type="button" class="btn" data-stk-act="takeplay" data-stk-key="' + esc(key) + '">▶ ' + esc(pick(D.listen)) + "</button></p>" : "") + "</div>";
    var h = '<div class="stk-grid2"><div>' + img(D.image, "stk-scene") + card + qa(D) + "</div><div><p>" + esc(pick(D.intro)) + "</p>" + tabs + '<h3 class="stk-h">' + esc(pick(D.question)) + "</h3>" +
      choiceList(pick(D.options), "pick", sel, key, pick(D.question));
    if (sel != null) h += '<div class="stk-fb' + (sel === D.best ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="pick"><p>' + esc(pick(D.feedback)[sel]) + "</p></div>";
    return h + "</div></div>";
  }
  var GUIDE = { timer: null, key: null };
  function stopGuide() { if (GUIDE.timer) clearTimeout(GUIDE.timer); GUIDE.timer = null; [].forEach.call(doc.querySelectorAll(".stk-w.is-now"), function (w) { w.classList.remove("is-now"); }); var b = doc.querySelector('[data-stk-act="guide"][aria-pressed="true"]'); if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = b.getAttribute("data-label"); } }
  function rehearse(key, D) {
    var s = st(key), f = s.focus || 0, pace = s.pace || 1, gap = s.gap == null ? 650 : s.gap, words = pick(D.words), si = pick(D.stressAt)[f];
    var line = '<p class="stk-stagetext" data-stk-line>' + words.map(function (w, i) { return '<span class="stk-w' + (i === si ? " is-stress" : "") + '">' + esc(w) + "</span>"; }).join(" ") + "</p>";
    var slider = function (id, label, min, max, step, val, out) {
      return '<label class="stk-slider"><span>' + esc(label) + ' · <output id="' + esc(key) + "-" + id + '">' + esc(out) + '</output></span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" data-stk-range="' + id + '" data-stk-key="' + esc(key) + '"></label>'; };
    return '<div class="stk-grid2"><div><div class="stk-deck"><p class="stk-kick" style="color:#e5dcff">' + esc(pick(D.cardLabel)) + "</p>" + line +
      '<p class="stk-row"><button type="button" class="btn" data-stk-act="guide" data-stk-key="' + esc(key) + '" aria-pressed="false" data-label="▷ ' + esc(pick(D.guide)) + '">▷ ' + esc(pick(D.guide)) + "</button></p></div>" +
      '<div class="stk-fb" role="status"><p>' + esc(pick(D.stressNote)[f]) + "</p></div><p>" + esc(pick(D.volumeNote)) + "</p></div><div>" +
      '<h3 class="stk-h">' + esc(pick(D.slidersTitle)) + "</h3>" + slider("pace", pick(D.paceLabel), 0.7, 1.5, 0.1, pace, pace + "×") + slider("gap", pick(D.gapLabel), 0, 2000, 50, gap, gap / 1000 + " s") +
      '<p class="stk-small">' + esc(pick(D.slidersNote)) + '</p><h3 class="stk-h">' + esc(pick(D.focusTitle)) + "</h3>" + choiceList(pick(D.focusOptions), "focus", f, key, pick(D.focusTitle)) + qa(D) + "</div></div>";
  }
  function runGuide(key, btn) {
    var D = DATA[key], s = st(key), pace = s.pace || 1, gap = s.gap == null ? 650 : s.gap, el = doc.querySelector('[data-stk="' + key + '"] [data-stk-line]'); if (!el) return;
    if (btn.getAttribute("aria-pressed") === "true") { stopGuide(); return; }
    stopGuide(); btn.setAttribute("aria-pressed", "true"); btn.textContent = "■ " + pick(D.stop);
    var ws = [].slice.call(el.querySelectorAll(".stk-w")), i = 0;
    (function tick() {
      ws.forEach(function (w, k) { w.classList.toggle("is-now", k === i); });
      if (i >= ws.length) { stopGuide(); return; }
      var w = ws[i++], ms = (w.classList.contains("is-stress") ? 650 : 365) / pace + (/[.!?]$/.test(w.textContent) && i < ws.length ? gap : 0);
      GUIDE.timer = setTimeout(tick, ms);
    })();
  }
  function twotakes(key, D) {
    var s = st(key), t = s.sel == null ? 0 : s.sel, mode = s.mode || 0, round = s.round || 0, items = pick(D.adjust);
    var modes = '<div class="stk-takes" role="group" aria-label="' + esc(pick(D.modeLabel)) + '">' + pick(D.modes).map(function (m, i) { return '<button type="button" class="stk-case" data-stk-act="mode" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (i === mode) + '">' + esc(m) + "</button>"; }).join("") + "</div>";
    var steps = [pick(D.round1), items[t] + pick(D.round2suffix), pick(D.compare)[mode]];
    return '<div class="stk-grid2"><div><h3 class="stk-h">' + esc(pick(D.pickTitle)) + "</h3>" + choiceList(items, "pick", t, key, pick(D.pickTitle)) + "</div><div>" + modes +
      '<blockquote class="stk-quote"><p>' + esc(pick(D.line)) + "</p></blockquote><p>" + esc(pick(D.own)) + "</p>" +
      '<div class="stk-fb" role="status" tabindex="-1" data-stk-focus="round"><p><b>' + esc(pick(D.rounds)[round]) + "</b></p><p>" + esc(steps[round]) + "</p></div>" +
      '<p class="stk-row"><button type="button" class="btn primary" data-stk-act="round" data-stk-key="' + esc(key) + '">' + esc(pick(D.next)[round]) + "</button></p>" +
      '<p class="stk-small">' + esc(pick(D.note)) + "</p></div></div>";
  }
  function reflect(key, D) {
    return speakerPanel(D.who, pick(D.title), D.portrait) + '<div class="stk-reflect"><h4>' + esc(pick(D.promptH)) + "</h4><p>" + esc(pick(D.prompt)) + '</p><p class="stk-small">' + esc(pick(D.note)) + "</p></div>";
  }


  /* ---------- Dec 16 (Steven Bennett): 1.8 PVLEGS V6 components ----------
     - "deck":       the six PVLEGS skills as tiles (letter, name, icon, meaning), taught before any practice;
     - "pausetakes": Maya's identical opening read two ways (Take A straight on, Take B with two silent beats). "Read aloud"
                     moves a highlight at reading pace (no audio); "Listen" uses the device's own voice only when
                     D.deviceVoice is true and the browser has one (provisional, Dec 16); a practice question follows;
     - "skilltabs":  six tabs, one per skill, each with a quotation from Maya's speech in context, a try-this, why it matters
                     and a self-check; opened tabs get a ✓ as a nudge only (page memory; never required, never stored);
     - "rounds":     one 30-second speech in three rounds (two skills per round): topic, solo / partner / small group,
                     an optional count-down timer; no recording, no microphone, no grade. Direct eye contact is optional.
     Nothing is stored or scored here; the lesson's Quick Checks stay in js/cardchecks.js. */
  var TIMER = { id: null, key: null, left: 0 }, VOICE = { token: 0, timers: [] };
  function stopTimer() { if (TIMER.id) clearInterval(TIMER.id); TIMER.id = null; }
  function stopVoice() { VOICE.token++; VOICE.timers.forEach(clearTimeout); VOICE.timers = []; try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) {} [].forEach.call(doc.querySelectorAll(".stk-part.is-now"), function (x) { x.classList.remove("is-now"); }); }
  var PV_ICON = ["M15 7a3 3 0 1 0 0 .1 M12 10v9m-6 3h12M5 14l7-3 7 3", "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16", "M2 12h3l2-8 4 16 3-13 3 9 2-4h3", "M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1 0-.1", "M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5", "M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 2h6M12 13l4-5"];
  function pvIcon(i) { return '<span class="stk-sym" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="' + PV_ICON[i] + '"/></svg></span>'; }
  function pvName(D, i) { var x = D.skills[i]; return "PVLEGS"[i] + " · " + x.name.en + (es() && x.name.es && x.name.es !== x.name.en ? " / " + x.name.es : ""); }
  function deck(key, D) {
    return (D.intro ? "<p>" + esc(pick(D.intro)) + "</p>" : "") + '<ul class="stk-deckgrid" aria-label="' + esc(pick(D.label)) + '">' + D.skills.map(function (x, i) {
      return '<li class="stk-tile">' + pvIcon(i) + '<b lang="' + (es() ? "es" : "en") + '">' + esc(pvName(D, i)) + "</b><p>" + esc(pick(x.def)) + "</p></li>"; }).join("") + "</ul>" + qa(D);
  }
  function pausetakes(key, D) {
    var s = st(key), sel = s.sel, a = pick(D.speech), voice = !!(D.deviceVoice && root.speechSynthesis && root.SpeechSynthesisUtterance);
    var take = function (b) {
      var L = b ? "B" : "A";
      return '<section class="stk-demo" data-stk-take="' + b + '" aria-label="' + esc(pick(D.takeWord) + " " + L) + '"><p class="stk-kick">' + esc(pick(D.takeWord) + " " + L) + '</p><h4 class="stk-h">' + esc(pick(b ? D.takeB : D.takeA)) + "</h4>" +
        '<p class="stk-part">“' + esc(a[0]) + '”</p><p class="stk-gap">' + (b ? '<span class="stk-part stk-beat">1</span><span class="stk-part stk-beat">2</span> ' + esc(pick(D.silence)) : "↓ " + esc(pick(D.noPause))) + '</p><p class="stk-part">“' + esc(a[1]) + "”</p>" +
        '<p class="stk-row"><button type="button" class="btn primary" data-stk-act="readtake" data-stk-key="' + esc(key) + '" data-stk-i="' + b + '">▶ ' + esc(pick(D.readAloud) + " " + L) + "</button>" +
        (voice ? ' <button type="button" class="btn" data-stk-act="listentake" data-stk-key="' + esc(key) + '" data-stk-i="' + b + '">' + esc(pick(D.listen) + " " + L) + "</button>" : "") + "</p></section>";
    };
    var h = '<div class="stk-peakwho"><img src="' + PORT(D.speaker) + '" alt="" width="56" height="56" loading="lazy" decoding="async"><b>' + esc(D.speaker) + "</b></div><p>" + esc(pick(D.intro)) + "</p>" +
      '<div class="stk-demos">' + take(0) + take(1) + '</div><p class="stk-row stk-statusrow"><span class="stk-status" role="status" data-stk-status>' + esc(pick(voice ? D.statusVoice : D.status)) + '</span> <button type="button" class="btn" data-stk-act="stoptake" data-stk-key="' + esc(key) + '">' + esc(pick(D.stop)) + "</button></p>" +
      '<details class="stk-details"><summary>' + esc(pick(D.fullSpeech)) + "</summary><ol>" + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></details>" +
      '<h3 class="stk-h">' + esc(pick(D.question)) + "</h3><p>" + esc(pick(D.questionIntro)) + "</p>" + choiceList(pick(D.options), "pick", sel, key, pick(D.question));
    if (sel != null) h += '<div class="stk-fb' + (sel === D.best ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="pick"><p>' + esc(pick(D.feedback)[sel]) + " " + esc(pick(D.after)) + "</p></div>";
    else h += '<p class="stk-small">' + esc(pick(D.note)) + "</p>";
    return h + qa(D);
  }
  function playTake(key, b, useVoice) {
    stopVoice(); var D = DATA[key], id = VOICE.token, box = doc.querySelector('[data-stk="' + key + '"] [data-stk-take="' + b + '"]'), status = doc.querySelector('[data-stk="' + key + '"] [data-stk-status]'); if (!box) return;
    var parts = box.querySelectorAll(".stk-part"), words = pick(D.speech), label = pick(D.takeWord) + " " + (b ? "B" : "A");
    var later = function (fn, ms) { VOICE.timers.push(setTimeout(function () { if (id === VOICE.token) fn(); }, ms)); };
    var show = function (i, msg) { [].forEach.call(doc.querySelectorAll(".stk-part.is-now"), function (x) { x.classList.remove("is-now"); }); if (i != null && parts[i]) parts[i].classList.add("is-now"); if (status) status.textContent = label + " · " + msg; };
    var last = parts.length - 1;
    (function read(n) {
      show(n ? last : 0, pick(D.sentence) + " " + (n + 1));
      var done = function () { if (id !== VOICE.token) return;
        if (n) { show(null, pick(D.finished)); return; }
        if (!b) { read(1); return; }
        show(1, pick(D.beat1)); later(function () { show(2, pick(D.beat2)); }, 1100); later(function () { read(1); }, 2200); };
      if (!useVoice) { later(done, words[n].split(" ").length * 345); return; }
      var fail = function () { if (id !== VOICE.token) return; stopVoice(); if (status) status.textContent = pick(D.voiceOff); };
      try { var u = new root.SpeechSynthesisUtterance(words[n]); u.lang = es() ? "es-US" : "en-US"; u.onend = done; u.onerror = fail; VOICE.timers.push(setTimeout(fail, 14000)); root.speechSynthesis.speak(u); } catch (e) { fail(); }
    })(0);
  }
  function skilltabs(key, D) {
    var s = st(key), i = s.tab == null ? 0 : s.tab, seen = s.seen || (s.seen = {}), x = D.skills[i], q = pick(D.speech);
    seen[i] = true; var n = Object.keys(seen).length, next = -1; for (var k = 0; k < D.skills.length; k++) if (!seen[k]) { next = k; break; }
    var tabs = '<div class="stk-takes stk-skilltabs" role="group" aria-label="' + esc(pick(D.label)) + '">' + D.skills.map(function (y, k) {
      return '<button type="button" class="stk-case" data-stk-act="tab" data-stk-key="' + esc(key) + '" data-stk-i="' + k + '" aria-pressed="' + (k === i) + '">' + (seen[k] ? "✓ " : "") + "PVLEGS"[k] + " · " + esc(pick(y.name)) + "</button>"; }).join("") + "</div>";
    var left = '<div class="stk-deck"><p class="stk-kick" style="color:#e5dcff">' + esc(pick(D.from).replace("{n}", x.line + 1)) + '</p><p class="stk-stagetext">“' + esc(q[x.line]) + "”</p></div>" +
      '<details class="stk-details"><summary>' + esc(pick(D.whole)) + "</summary><ol>" + q.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></details>";
    var right = '<h3 class="stk-h" tabindex="-1" data-stk-focus="tab">' + pvIcon(i) + " " + esc(pvName(D, i)) + "</h3><p>" + esc(pick(x.def)) + '</p><h4 class="stk-h4">' + esc(pick(D.tryH)) + "</h4><p>" + esc(pick(x.tryit)) + '</p><h4 class="stk-h4">' + esc(pick(D.whyH)) + "</h4><p>" + esc(pick(x.why)) + "</p>" +
      '<details class="stk-details"><summary>' + esc(pick(D.checkH)) + "</summary><p>" + esc(pick(x.check)) + "</p></details>";
    return '<p class="stk-small" role="status">' + esc(pick(D.nudge)) + " <b>" + n + " / " + D.skills.length + "</b></p>" + tabs + '<div class="stk-grid2"><div>' + left + "</div><div>" + right +
      (next >= 0 ? '<p class="stk-row"><button type="button" class="btn" data-stk-act="tab" data-stk-key="' + esc(key) + '" data-stk-i="' + next + '">' + esc(pick(D.tryNext) + " " + pick(D.skills[next].name)) + " →</button></p>" : "") + "</div></div>" + qa(D);
  }
  function rounds(key, D) {
    var s = st(key), topic = s.topic == null ? 0 : s.topic, mode = s.mode || 0, r = s.rnd || 0, T = pick(D.topics), M = pick(D.modes), R = D.rounds[r];
    var tabs = function (arr, act, v, label) { return '<div class="stk-takes" role="group" aria-label="' + esc(label) + '">' + arr.map(function (t, i) { return '<button type="button" class="stk-case" data-stk-act="' + act + '" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (i === v) + '">' + esc(t) + "</button>"; }).join("") + "</div>"; };
    var left = "<p>" + esc(pick(D.intro)) + '</p><h3 class="stk-h">' + esc(pick(D.topicH)) + "</h3>" + choiceList(T, "topic", topic, key, pick(D.topicH)) +
      '<h4 class="stk-h4">' + esc(pick(D.modeH)) + "</h4>" + tabs(M, "mode", mode, pick(D.modeH));
    var right = tabs(pick(D.roundNames), "rnd", r, pick(D.roundsLabel)) + '<div class="stk-deck"><p class="stk-kick" style="color:#e5dcff">' + esc(M[mode]) + " · " + esc(pick(R.skills)) + '</p><p class="stk-stagetext">' + esc(T[topic]) + '</p><p class="stk-desc">' + esc(pick(D.outlines)[topic]) + "</p></div>" +
      '<p class="stk-task" tabindex="-1" data-stk-focus="rnd">' + esc(pick(R.task)) + '</p><div class="stk-fb"><p><b>' + esc(pick(D.askWho)[mode]) + "</b> · " + esc(pick(R.ask)) + "</p></div>" +
      '<div class="stk-timer"><span class="stk-clock" data-stk-clock>0:' + String(D.seconds || 30).padStart(2, "0") + '</span> <button type="button" class="btn" data-stk-act="timer" data-stk-key="' + esc(key) + '">' + esc(pick(D.startTimer)) + '</button> <button type="button" class="btn" data-stk-act="timerreset" data-stk-key="' + esc(key) + '">' + esc(pick(D.reset)) + '</button></div><p class="stk-small">' + esc(pick(D.note)) + "</p>";
    return '<div class="stk-grid2"><div>' + left + "</div><div>" + right + "</div></div>" + qa(D);
  }
  function runTimer(key) {
    stopTimer(); var D = DATA[key], el = doc.querySelector('[data-stk="' + key + '"] [data-stk-clock]'); if (!el) return;
    TIMER.left = D.seconds || 30; TIMER.key = key; el.textContent = "0:" + String(TIMER.left).padStart(2, "0");
    TIMER.id = setInterval(function () { var c = doc.querySelector('[data-stk="' + key + '"] [data-stk-clock]'); if (!c) { stopTimer(); return; } TIMER.left--; c.textContent = "0:" + String(Math.max(0, TIMER.left)).padStart(2, "0"); if (TIMER.left <= 0) stopTimer(); }, 1000);
  }


  /* ---------- Dec 16 (overnight, Steven Bennett): 1.9 Ethics Studio V3 and 1.10 School Improvement Pitch V8 ----------
     - "blocks":  the design's own teaching steps as data: paragraphs, a fictional source, quotations, boxes, stacked or
                  side-by-side comparisons, a word list, details, Maya's picture and practice questions (per-choice
                  feedback; page memory; never scored);
     - "notes":   the student's practice notes (and, for 1.10, the pitch topic with "my own idea") in the one practice
                  record speakup-studio-practice-v1 (this device only; nothing is sent; no score). If storage is not
                  available the page says to copy to paper;
     - "pitch":   two 30-second rehearsals from those notes: hide or show the keywords without stopping the timer, an optional
                  count-down timer, an editor for one keyword and the revised card;
     - "match":   sentences to speech parts by drag and drop or by selecting a sentence and then its part (keyboard and
                  touch), hints, "Start over". */
  var PKEY = "speakup-studio-practice-v1", PSTORE = null, PDURABLE = true;
  function pread() { if (PSTORE) return PSTORE; try { var v = JSON.parse(root.localStorage.getItem(PKEY) || "null"); PSTORE = v && v.v === 1 && v.l ? v : { v: 1, l: {} }; } catch (e) { PSTORE = { v: 1, l: {} }; PDURABLE = false; } return PSTORE; }
  function prec(lid) { var S = pread(); return S.l[lid] || (S.l[lid] = { n: [] }); }
  function psave() { try { root.localStorage.setItem(PKEY, JSON.stringify(PSTORE)); PDURABLE = true; } catch (e) { PDURABLE = false; } }
  function lidOf(key) { return key.split(":")[0]; }
  var PIMG = { maya: "media/art/m1/maya-presents-960.webp" };
  function block(key, b, i) {
    var t = b.t;
    if (t === "p") return "<p>" + md(pick(b.text)) + "</p>";
    if (t === "h") return '<h3 class="stk-h">' + md(pick(b.text)) + "</h3>";
    if (t === "small") return '<p class="stk-small">' + md(pick(b.text)) + "</p>";
    if (t === "img") return '<img class="stk-scene" src="' + PIMG[b.src] + '" alt="' + esc(pick(b.alt)) + '" loading="lazy" decoding="async">';
    if (t === "source") return '<div class="stk-deck stk-source"><p class="stk-kick">' + esc(pick(b.label)) + "</p>" + (b.h ? '<p class="stk-srch">' + esc(pick(b.h)) + "</p>" : "") + '<p class="stk-stagetext">' + md(pick(b.text)) + "</p></div>";
    if (t === "quote") return '<blockquote class="stk-quote">' + md(pick(b.text)) + "</blockquote>";
    if (t === "box") return '<div class="stk-fb stk-box">' + (b.h ? '<h4 class="stk-h4">' + md(pick(b.h)) + "</h4>" : "") + (b.text ? "<p>" + md(pick(b.text)) + "</p>" : "") + (b.items ? b.items.map(function (x) { return "<p>" + md(pick(x)) + "</p>"; }).join("") : "") + "</div>";
    if (t === "stack" || t === "pair") return '<div class="' + (t === "stack" ? "stk-stack" : "stk-grid2") + '">' + b.items.map(function (x, k) { return "<div>" + block(key, x, i + "-" + k) + "</div>"; }).join("") + "</div>";
    if (t === "terms") return '<div class="stk-fb stk-box"><h4 class="stk-h4">' + esc(pick(b.h)) + "</h4>" + b.items.map(function (x) { return "<p><strong>" + esc(pick(x[0])) + "</strong> · " + md(pick(x[1])) + "</p>"; }).join("") + "</div>";
    if (t === "details") return '<details class="stk-details"><summary>' + esc(pick(b.summary)) + "</summary>" + (b.text ? "<p>" + md(pick(b.text)) + "</p>" : "") + (b.items ? b.items.map(function (x) { return "<p>" + md(pick(x)) + "</p>"; }).join("") : "") + "</details>";
    if (t === "notesquote") { var n = (prec(b.lesson || lidOf(key)).n || []).slice(0, b.count || 3).join(" ").trim(); return '<blockquote class="stk-quote">' + (n ? esc(n) : esc(pick(b.empty))) + "</blockquote>"; }
    if (t === "ask") {
      var s = st(key), a = (s.ans || (s.ans = {}))[i], opts = pick(b.options);
      var h = (b.h ? '<h3 class="stk-h">' + md(pick(b.h)) + "</h3>" : "") + (b.lead ? "<p>" + md(pick(b.lead)) + "</p>" : "") + '<div class="stk-choices" role="group" aria-label="' + esc(pick(b.h || b.label)) + '">' + opts.map(function (x, k) {
        return '<button type="button" class="stk-choice" data-stk-act="ask" data-stk-key="' + esc(key) + '" data-stk-b="' + i + '" data-stk-i="' + k + '" aria-pressed="' + (a === k) + '"><span>' + md(x) + "</span></button>"; }).join("") + "</div>";
      return h + (a == null ? "" : '<div class="stk-fb' + (b.best === a ? " is-ok" : "") + '" role="status" tabindex="-1" data-stk-focus="ask-' + i + '"><p>' + md(pick(b.feedback)[a]) + "</p></div>");
    }
    return "";
  }
  function blocks(key, D) { return D.blocks.map(function (b, i) { return block(key, b, String(i)); }).join("") + qa(D); }
  function noteFields(key, D) {
    var r = prec(D.lesson || lidOf(key));
    return D.fields.map(function (f, i) { var id = "stkn-" + key.replace(/[^a-z0-9]/gi, "-") + "-" + i;
      return '<label class="stk-field" for="' + id + '">' + esc(pick(f)) + '<input id="' + id + '" type="text" maxlength="160" data-stk-note="' + esc(key) + '" data-stk-i="' + i + '" value="' + esc((r.n || [])[i] || "") + '"></label>'; }).join("") +
      '<p class="stk-small" data-stk-saved role="status">' + esc(pick(PDURABLE ? D.saved : D.paper)) + "</p>" +
      // Dec 17 (release risk, shared computers): notes stay on this device, so a student can clear them before leaving.
      '<p class="stk-small stk-clearrow">' + esc(pick({ en: "On a shared computer? Clear your notes before you leave.", es: "¿Usas una computadora compartida? Borra tus notas antes de irte." })) +
      ' <button type="button" class="btn stk-clear" data-stk-act="clearnotes" data-stk-key="' + esc(key) + '">' + esc(pick({ en: "Clear my notes", es: "Borrar mis notas" })) + "</button></p>";
  }
  function picker(key, D) {
    var r = prec(D.lesson || lidOf(key)), T = pick(D.ideas), v = r.topic || 0, id = "stkt-" + key.replace(/[^a-z0-9]/gi, "-");
    return '<label class="stk-field" for="' + id + '"><strong>' + esc(pick(D.pickH)) + '</strong><select id="' + id + '" data-stk-topic="' + esc(key) + '">' + T.map(function (x, i) { return '<option value="' + i + '"' + (i === v ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select></label>" +
      (v === T.length - 1 ? '<label class="stk-field" for="' + id + '-own">' + esc(pick(D.ownH)) + '<input id="' + id + '-own" type="text" maxlength="90" data-stk-own="' + esc(key) + '" value="' + esc(r.own || "") + '"></label>' : "");
  }
  function topicName(D, lid) { var r = prec(lid), T = pick(D.ideas); if (!T || !r.topic) return ""; return r.topic === T.length - 1 ? (r.own || "").trim() : T[r.topic]; }
  function notes(key, D) {
    var main = (D.ideas ? picker(key, D) : "") + D.blocks.map(function (b, i) { return block(key, b, String(i)); }).join("");
    return '<div class="stk-grid2"><div>' + main + "</div><div>" + (D.fieldsH ? '<h3 class="stk-h">' + esc(pick(D.fieldsH)) + "</h3>" : "") + noteFields(key, D) + "</div></div>" + qa(D);
  }
  function cardView(D, lid) { var r = prec(lid); return '<div class="stk-deck stk-notecard">' + D.fields.map(function (f, i) { var v = ((r.n || [])[i] || "").trim(); return '<p class="stk-kick">' + esc(pick(f)) + '</p><p class="stk-stagetext">' + (v ? esc(v) : "—") + "</p>"; }).join("") + "</div>"; }
  function pitch(key, D) {
    var s = st(key), lid = D.lesson || lidOf(key), r = prec(lid), has = (r.n || []).some(function (x) { return x && x.trim(); }), tn = D.ideas ? topicName(D, lid) : "";
    var panel = s.hidden ? '<div class="stk-deck"><p class="stk-stagetext">' + esc(pick(D.memory)) + "</p></div>" : has ? cardView(D, lid) : '<div class="stk-fb stk-box"><p>' + esc(pick(D.empty)) + "</p></div>";
    var left = (D.reminder ? '<div class="stk-fb stk-box"><p><strong>' + esc(pick(D.reminder)) + "</strong>" + (tn ? " · " + esc(tn) : "") + "</p></div>" : "") + '<div data-stk-panel>' + panel + '</div><p class="stk-row"><button type="button" class="btn" data-stk-act="hidecues" data-stk-key="' + esc(key) + '" aria-pressed="' + !!s.hidden + '">' + esc(pick(s.hidden ? D.show : D.hide)) + "</button></p>";
    var right = D.rounds.map(function (x) { return '<h3 class="stk-h">' + esc(pick(x.h)) + "</h3><p>" + esc(pick(x.text)) + "</p>"; }).join("") +
      '<div class="stk-timer"><span class="stk-clock" data-stk-clock>0:' + String(D.seconds || 30).padStart(2, "0") + '</span> <button type="button" class="btn" data-stk-act="timer" data-stk-key="' + esc(key) + '">' + esc(pick(D.startTimer)) + '</button></div><p class="stk-small">' + esc(pick(D.note)) + "</p>";
    return '<div class="stk-grid2"><div>' + left + "</div><div>" + right + '</div></div><details class="stk-details"' + (s.edit ? " open" : "") + ' data-stk-editwrap="' + esc(key) + '"><summary>' + esc(pick(D.editH)) + "</summary>" + noteFields(key, D) +
      '<p class="stk-row"><button type="button" class="btn primary" data-stk-act="revised" data-stk-key="' + esc(key) + '">' + esc(pick(D.revised)) + "</button></p></details>" + qa(D);
  }
  function match(key, D) {
    var s = st(key), done = s.done || (s.done = []), ch = s.ch == null ? -1 : s.ch, L = pick(D.lines), R = pick(D.roles);
    var left = L.map(function (x, i) { return done.indexOf(i) >= 0 ? '<p class="stk-matched">✓ ' + esc(x) + "</p>" :
      '<button type="button" class="stk-choice stk-moveline" id="' + esc(key.replace(/[^a-z0-9]/gi, "-")) + '-l' + i + '" draggable="true" data-stk-act="mline" data-stk-key="' + esc(key) + '" data-stk-i="' + i + '" aria-pressed="' + (ch === i) + '"><span aria-hidden="true">⠿</span><span>' + esc(x) + "</span></button>"; }).join("");
    var right = R.map(function (x, n) { var li = D.correct[n], ok = done.indexOf(li) >= 0;
      return '<button type="button" class="stk-choice stk-slot" id="' + esc(key.replace(/[^a-z0-9]/gi, "-")) + '-s' + n + '" data-stk-act="mslot" data-stk-key="' + esc(key) + '" data-stk-i="' + n + '"' + (ok ? " disabled" : "") + "><span><strong>" + (n + 1) + ". " + esc(x) + "</strong><br>" + esc(ok ? "✓ " + L[li] : pick(D.dropHere)) + "</span></button>"; }).join("");
    return "<p>" + esc(pick(D.how)) + '</p><div class="stk-grid2"><div><h3 class="stk-h">' + esc(pick(D.leftH)) + "</h3>" + left + '</div><div><h3 class="stk-h">' + esc(pick(D.rightH)) + "</h3>" + right + "</div></div>" +
      '<div class="stk-fb" role="status" tabindex="-1" data-stk-mnote>' + done.length + " / " + L.length + " · " + esc(s.hint || pick(D.start)) + '</div><p class="stk-row"><button type="button" class="btn" data-stk-act="mreset" data-stk-key="' + esc(key) + '">' + esc(pick(D.reset)) + "</button></p>" + qa(D);
  }
  function placeLine(key, n) {
    var s = st(key), D = DATA[key], done = s.done || (s.done = []), L = pick(D.lines), li = D.correct[n], kid = key.replace(/[^a-z0-9]/gi, "-");
    if (done.indexOf(li) >= 0) return;
    if (s.ch == null || s.ch < 0) s.hint = pick(D.chooseFirst);
    else if (s.ch === li) { done.push(li); s.ch = -1; s.hint = done.length === L.length ? pick(D.allDone) : pick(D.correctMsg); }
    else s.hint = pick(D.hints)[n];
    var focus = s.ch >= 0 ? "#" + kid + "-s" + n : done.length === L.length ? "[data-stk-mnote]" : (function () { for (var i = 0; i < L.length; i++) if (done.indexOf(i) < 0) return "#" + kid + "-l" + i; return "[data-stk-mnote]"; })();
    redraw(key, focus);
  }

  /* ---------- mounting and events ---------- */
  var KINDS = { mixup: mixup, noise: noise, drawing: drawing, scenario: scenario, explore: explore, check: check, ladder: ladder, plan: plan, takes: takes, rehearse: rehearse, twotakes: twotakes, closing: reflect, deck: deck, pausetakes: pausetakes, skilltabs: skilltabs, rounds: rounds, blocks: blocks, notes: notes, pitch: pitch, match: match };
  function boxHtml(key, D) { var f = KINDS[D.kind]; return '<section class="stk stk-' + esc(D.kind) + '" data-stk="' + esc(key) + '" aria-label="' + esc(pick(D.label)) + '">' + f(key, D) + "</section>"; }
  var DATA = {};
  /** Mount the card's component(s). D = interact[cardId] (one object or a list). */
  function mount(art, L, id, cid, spec) {
    (Array.isArray(spec) ? spec : [spec]).forEach(function (D, k) {
      var key = id + ":" + cid + ":" + k; DATA[key] = D;
      if (art.querySelector('[data-stk="' + key + '"]')) return;
      var cont = art.querySelector(".lr-content") || art, fig = art.querySelector("figure.lr-figure");
      if (D.kind === "textbook") {
        // the short textbook sentences of the card move into the optional note (the rest of their paragraph stays)
        if (D.hideSentences) [].forEach.call(cont.querySelectorAll("p"), function (p) {
          if (p.closest(".stk")) return; var t = (p.textContent || "").trim(); if (t.indexOf(pick(D.startsWith)) !== 0 || !pick(D.hideSentences).every(function (x) { return t.indexOf(x) >= 0; })) return;
          var keep = pick(D.keepText); p.setAttribute("data-stk-orig", ""); p.hidden = true;
          if (keep) p.insertAdjacentHTML("afterend", '<p data-stk-keep>' + md(keep) + "</p>");
        });
        var dig = doc.createElement("div"); dig.setAttribute("data-stk", key); dig.className = "stk stk-textbook"; dig.innerHTML = textbook(D);
        var after = art.querySelector(".stk-noise"); if (after) after.after(dig); else cont.appendChild(dig);
        return;
      }
      // Sprint (Dec 15): "replaces": true = this component stands in for the card's unscored walkthrough activity (its picture,
      // setup, question and taps/choice are set aside, and the component's first choice counts as the one try). A scored
      // activity is never replaced: the component is then added beside it instead.
      if (D.replaces) {
        var LA = root.SLLearn && root.SLLearn.activityOf ? root.SLLearn.activityOf(id, cid) : null;
        D._replace = !!(LA && LA.act && !LA.scored);
        if (D._replace) [].forEach.call(cont.querySelectorAll('.d1-setup, .d1-q, [data-d1-act="' + cid + '"], figure.lr-figure img[src*="/vr-"]'), function (x) {
          var hide = x.tagName === "IMG" ? x.closest("figure") : x; if (hide && !hide.closest(".stk")) { hide.hidden = true; hide.setAttribute("data-stk-replaced", ""); } });
      }
      // "counts": true = the component's first try also counts as the card's (unscored) practice try, beside its own buttons.
      if (D.counts) { var LB = root.SLLearn && root.SLLearn.activityOf ? root.SLLearn.activityOf(id, cid) : null; D._counts = !!(LB && LB.practice && !LB.scored); }
      // Dec 16: a practice copy of a staged Quick Check (1.8, 1.9, 1.10) is drawn only while that check is not scored
      if ((D.stagedCheck || D.v6check) && root.SLCardChecks && root.SLCardChecks.staged && !root.SLCardChecks.staged(id, cid)) return;
      var html = boxHtml(key, D);
      if (D.place === "top") cont.insertAdjacentHTML("afterbegin", html);
      else if (fig && D.place === "afterFigure") fig.insertAdjacentHTML("afterend", html);
      else cont.insertAdjacentHTML("beforeend", html);
      placeConvo(key);
    });
    // Dec 17 (Scout's UI fix for review): a component may stand in for the card's own takeaway list in the studio view
    // (1.10 c08: only the approved V8 recap shows). Classic view keeps the card's list.
    if (spec && (spec.hideTakeaways || (Array.isArray(spec) && spec.some(function (x) { return x.hideTakeaways; })))) [].forEach.call(art.querySelectorAll("ul.lr-take"), function (x) { x.hidden = true; x.setAttribute("data-stk-takehid", ""); });
    if (spec && (spec.hideListen || (Array.isArray(spec) && spec.some(function (x) { return x.hideListen; })))) [].forEach.call(art.querySelectorAll('.lr-content > .nr-card, .lr-guide-body > .nr-card, .nr-card[data-nr^="concept:' + id + ":" + cid + '"]'), function (x) { x.hidden = true; x.setAttribute("data-stk-nrhid", ""); });
  }
  /** The lesson's opening conversation (js/conversations.js slot above the first card) moves into the mix-up after the
      prediction, because it shows where the pencil goes; before that it is set aside (never shown early). */
  function placeConvo(key) {
    var D = DATA[key]; if (!D || D.kind !== "mixup" || !D.convo) return;
    var slot = doc.querySelector("#lr-root [data-cv-slot]"), box = doc.querySelector('[data-stk="' + key + '"] [data-stk-convo]');
    if (!slot) return;
    if (box) { box.appendChild(slot); slot.hidden = false; }
    else if (!slot.closest("[data-stk-convo]")) slot.hidden = true;
  }
  function redraw(key, focus) {
    var el = doc.querySelector('[data-stk="' + key + '"]'), D = DATA[key]; if (!el || !D) return;
    var slot = el.querySelector("[data-cv-slot]"); if (slot) el.parentNode.insertBefore(slot, el);   // keep the conversation (and its player) in the lesson
    if (D.kind === "pausetakes") stopVoice();
    if (D.kind === "rounds" || D.kind === "pitch") stopTimer();
    if (D.kind === "pitch") { var ed = el.querySelector("[data-stk-editwrap]"); st(key).edit = !!(ed && ed.open); }
    el.innerHTML = KINDS[D.kind](key, D);
    placeConvo(key);
    var f = focus && el.querySelector(focus); if (f) f.focus({ preventScroll: false });
  }
  doc.addEventListener("input", function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var key = t.getAttribute("data-stk-note") || t.getAttribute("data-stk-own"), D = key && DATA[key]; if (!D) return;
    var r = prec(D.lesson || lidOf(key));
    if (t.hasAttribute("data-stk-note")) { r.n = r.n || []; r.n[Number(t.getAttribute("data-stk-i"))] = t.value; } else r.own = t.value;
    psave(); [].forEach.call(doc.querySelectorAll("[data-stk-saved]"), function (x) { if (!PDURABLE) x.textContent = pick(D.paper); });
    var s = st(key); if (D._counts && !s.counted) { s.counted = true; if (root.SLLearn && root.SLLearn.activityDone) root.SLLearn.activityDone(key.split(":")[1]); }
  });
  doc.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.getAttribute || !t.hasAttribute("data-stk-topic")) return;
    var key = t.getAttribute("data-stk-topic"), D = DATA[key]; if (!D) return;
    prec(D.lesson || lidOf(key)).topic = Number(t.value); psave();
    var s = st(key); if (D._counts && !s.counted) { s.counted = true; if (root.SLLearn && root.SLLearn.activityDone) root.SLLearn.activityDone(key.split(":")[1]); }
    redraw(key, Number(t.value) === pick(D.ideas).length - 1 ? "[data-stk-own]" : "[data-stk-topic]");
  });
  var DRAG = null;
  doc.addEventListener("dragstart", function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-stk-act="mline"]') : null; if (!t) return; DRAG = { key: t.getAttribute("data-stk-key"), i: Number(t.getAttribute("data-stk-i")) }; try { e.dataTransfer.setData("text/plain", t.textContent); e.dataTransfer.effectAllowed = "move"; } catch (x) {} });
  doc.addEventListener("dragend", function () { DRAG = null; [].forEach.call(doc.querySelectorAll(".stk-slot.is-over"), function (x) { x.classList.remove("is-over"); }); });
  doc.addEventListener("dragover", function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-stk-act="mslot"]') : null; if (!t || !DRAG || t.disabled) return; e.preventDefault(); t.classList.add("is-over"); });
  doc.addEventListener("dragleave", function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-stk-act="mslot"]') : null; if (t) t.classList.remove("is-over"); });
  doc.addEventListener("drop", function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-stk-act="mslot"]') : null; if (!t || !DRAG) return; e.preventDefault();
    var key = t.getAttribute("data-stk-key"); if (key !== DRAG.key) return; var s = st(key), D = DATA[key]; s.ch = DRAG.i; DRAG = null;
    if (D && D._counts && !s.counted) { s.counted = true; if (root.SLLearn && root.SLLearn.activityDone) root.SLLearn.activityDone(key.split(":")[1]); }
    placeLine(key, Number(t.getAttribute("data-stk-i"))); });
  doc.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-stk-act]") : null; if (!t) return;
    var key = t.getAttribute("data-stk-key"), act = t.getAttribute("data-stk-act"), i = Number(t.getAttribute("data-stk-i")), s = st(key), D = DATA[key]; if (!D) return;
    if ((D._replace || D._counts) && !s.counted && /^(pick|level|tryit|plan|predict|dir|clue|take|focus|round|mode|topic|rnd|tab|timer|readtake|ask|mline|mslot|hidecues)$/.test(act)) { s.counted = true; var cid0 = key.split(":")[1]; if (root.SLLearn && root.SLLearn.activityDone) root.SLLearn.activityDone(cid0); }
    if (act === "predict") { s.pred = i; redraw(key, '[data-stk-focus="predict"]'); return; }
    if (act === "dir") { s.dir = i; redraw(key, '[data-stk-focus="dir"]'); return; }
    if (act === "case") { s.n = i; redraw(key, ".stk-talk"); var tk = doc.querySelector('[data-stk="' + key + '"] .stk-kick'); if (tk) { tk.setAttribute("tabindex", "-1"); tk.focus(); } return; }
    if (act === "clue") { (s.a = s.a || {})[s.n || 0] = D.cases[s.n || 0].order[i]; if (s.b) delete s.b[s.n || 0]; redraw(key, '[data-stk-focus="clue"]'); return; }
    if (act === "fix") { (s.b = s.b || {})[s.n || 0] = i; redraw(key, '[data-stk-focus="fix"]'); return; }
    if (act === "hide") { s.hidden = !s.hidden; redraw(key, '[data-stk-act="hide"]'); return; }
    if (act === "newdraw") { s.pos = ((s.pos || 0) + 1) % 4; s.hidden = false; s.tried = false; redraw(key, '[data-stk-act="newdraw"]'); return; }
    if (act === "pick") { s.sel = i; redraw(key, D.kind === "explore" ? '[data-stk-act="pick"][data-stk-i="' + i + '"]' : '[data-stk-focus="pick"]'); return; }
    if (act === "level") { s.level = i; redraw(key, '[data-stk-act="level"][data-stk-i="' + i + '"]'); return; }
    if (act === "tryit") { var lv = s.level || 0; (s.tries = s.tries || {})[lv] = (s.tries[lv] || 0) + 1; redraw(key, '[data-stk-focus="tryit"]'); return; }
    if (act === "plan") { var c = s.chosen = s.chosen || [], at = c.indexOf(i); if (at >= 0) c.splice(at, 1); else if (c.length < (D.pick || 2)) c.push(i); else return;
      var wasDone = s.wasDone; s.wasDone = c.length === (D.pick || 2); redraw(key, s.wasDone && !wasDone && D.story ? '[data-stk-act="plan"][data-stk-i="' + i + '"]' : '[data-stk-act="plan"][data-stk-i="' + i + '"]'); return; }
    if (act === "skip") { s.skip = true; redraw(key, '[data-stk-focus="story"]'); return; }
    if (act === "take") { s.take = i; redraw(key, '[data-stk-act="take"][data-stk-i="' + i + '"]'); return; }
    if (act === "focus") { s.focus = i; stopGuide(); redraw(key, '[data-stk-act="focus"][data-stk-i="' + i + '"]'); return; }
    if (act === "guide") { runGuide(key, t); return; }
    if (act === "mode") { s.mode = i; s.round = 0; redraw(key, '[data-stk-act="mode"][data-stk-i="' + i + '"]'); return; }
    if (act === "round") { s.round = ((s.round || 0) + 1) % 3; redraw(key, '[data-stk-act="round"]'); return; }
    if (act === "readtake" || act === "listentake") { playTake(key, i, act === "listentake"); return; }
    if (act === "stoptake") { stopVoice(); var stt = doc.querySelector('[data-stk="' + key + '"] [data-stk-status]'); if (stt) stt.textContent = pick(D.stopped); return; }
    if (act === "tab") { s.tab = i; redraw(key, '[data-stk-focus="tab"]'); return; }
    if (act === "clearnotes") { var Sx = pread(), lidx = D.lesson || lidOf(key); delete Sx.l[lidx];   // the lesson's notes, topic and own idea; other lessons untouched
      try { if (Object.keys(Sx.l).length) root.localStorage.setItem(PKEY, JSON.stringify(Sx)); else root.localStorage.removeItem(PKEY); } catch (e) {}
      [].forEach.call(doc.querySelectorAll("[data-stk]"), function (x) { var k2 = x.getAttribute("data-stk"); if (k2 && lidOf(k2) === lidx && DATA[k2]) redraw(k2, '[data-stk-act="clearnotes"]'); });
      return; }
    if (act === "topic") { s.topic = i; redraw(key, '[data-stk-act="topic"][data-stk-i="' + i + '"]'); return; }
    if (act === "rnd") { s.rnd = i; stopTimer(); redraw(key, '[data-stk-focus="rnd"]'); return; }
    if (act === "timer") { runTimer(key); return; }
    if (act === "timerreset") { stopTimer(); var ck = doc.querySelector('[data-stk="' + key + '"] [data-stk-clock]'); if (ck) ck.textContent = "0:" + String(D.seconds || 30).padStart(2, "0"); return; }
    if (act === "ask") { var bi = t.getAttribute("data-stk-b"); (s.ans = s.ans || {})[bi] = i; redraw(key, '[data-stk-focus="ask-' + bi + '"]'); return; }
    if (act === "mline") { if ((s.done || []).indexOf(i) >= 0) return; s.ch = s.ch === i ? -1 : i; s.hint = s.ch < 0 ? "" : pick(D.chooseSlot); redraw(key, "#" + key.replace(/[^a-z0-9]/gi, "-") + "-l" + i); return; }
    if (act === "mslot") { placeLine(key, i); return; }
    if (act === "mreset") { s.done = []; s.ch = -1; s.hint = ""; redraw(key, '[data-stk-act="mline"]'); return; }
    if (act === "hidecues") { s.hidden = !s.hidden; var pn = doc.querySelector('[data-stk="' + key + '"] [data-stk-panel]'), lidh = D.lesson || lidOf(key), rh = prec(lidh), hasn = (rh.n || []).some(function (x) { return x && x.trim(); });
      // swap only the cue panel, so a running timer keeps counting
      if (pn) pn.innerHTML = s.hidden ? '<div class="stk-deck"><p class="stk-stagetext">' + esc(pick(D.memory)) + "</p></div>" : hasn ? cardView(D, lidh) : '<div class="stk-fb stk-box"><p>' + esc(pick(D.empty)) + "</p></div>";
      t.textContent = pick(s.hidden ? D.show : D.hide); t.setAttribute("aria-pressed", String(!!s.hidden)); return; }
    if (act === "revised") { s.hidden = false; s.edit = false; redraw(key, '[data-stk-act="hidecues"]'); return; }
    if (act === "tried") { s.tried = !s.tried; redraw(key, s.tried ? '[data-stk-focus="tried"]' : '[data-stk-act="tried"]'); }
  });
  doc.addEventListener("input", function (e) {
    var r = e.target && e.target.getAttribute ? e.target.getAttribute("data-stk-range") : null; if (!r) return;
    var key = e.target.getAttribute("data-stk-key"), s = st(key), v = Number(e.target.value); s[r] = v;
    var o = doc.getElementById(key + "-" + r); if (o) o.textContent = r === "gap" ? v / 1000 + " s" : v + "×";
  });
  root.addEventListener("hashchange", function () { stopGuide(); stopTimer(); stopVoice(); });
  /** Stage label above a card's tag (lessons[id].stages = [{ name, cards }]). */
  function stage(art, stages, cid) {
    if (!stages || art.querySelector(".stk-stage")) return;
    var k = -1; stages.forEach(function (s, i) { if (s.cards.indexOf(cid) >= 0) k = i; }); if (k < 0) return;
    var tag = art.querySelector(".stu-cardtag") || art.querySelector("#lr-h"); if (!tag) return;
    tag.insertAdjacentHTML("beforebegin", '<p class="stk-stage"><span class="stk-stagenum" aria-hidden="true">0' + (k + 1) + "</span> " + esc(pick(stages[k].name)) + ' <span class="stk-small">· ' + esc((es() ? "Parte " : "Part ") + (k + 1) + (es() ? " de " : " of ") + stages.length) + "</span></p>");
  }
  root.SLStudioKit = { mount: mount, stage: stage, placeConvo: placeConvo, state: function () { return JSON.parse(JSON.stringify(mem)); } };
})(typeof window !== "undefined" ? window : this);
