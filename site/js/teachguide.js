/* Speak Up | The Speaking Lab — Today's Teaching Guide (Sunday directive item 5, Nov 29, 2026; teacher-view prototype).
   The teacher's counterpart to Today's Lesson: one page with the whole class meeting, built only from data that already
   exists (lessons.json through SL2.lessonModel, the Instructor Playbook, the concept lessons and goal checks through
   SLLearn.forMeeting, Apply activities, the checklist's Canvas summary). It adds no data entry and stores nothing; it reads
   no student record. Route: #/teacher/guide[/YYYY-MM-DD] (Lesson Manager tab "Teaching guide"); print with the browser
   (the Print button). Draft: everything it shows keeps the status of its sources. */
(function (root) {
  "use strict";
  var X = root.SL2; if (!X) return;
  var h = X.h || function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var pick = function (v) { return X.pick ? X.pick(v) : (v && (v.en || v)) || ""; };
  var list = function (a) { return a && a.length ? "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : '<p class="sl2-small">—</p>'; };
  var esc = function (a) { return (a || []).map(function (x) { return h(x); }); };
  // Planning estimates shared with the pacing proposal (FINDING_017_PACING_PROPOSAL.md); never measured times.
  var EST = { routine: { agenda: 5, journal: 10, share: 5, wrap: 5 }, goal: 3, convo: 2, skill: 6 };

  function rhythm(F) {
    var lessons = (F.stages || []).filter(function (s) { return s.kind === "concept" && s.expectKey === "concept"; });   // new lessons only (not reviews)
    var cards = lessons.reduce(function (a, s) { return a + (s.minutes || 0); }, 0);
    var digital = lessons.length * (EST.goal + EST.convo + EST.skill) + cards;
    var routine = EST.routine.agenda + EST.routine.journal + EST.routine.share + EST.routine.wrap, human = Math.max(0, 90 - routine - digital);
    var seg = function (cls, label, m) { return m > 0 ? '<span class="tg-seg ' + cls + '" style="flex:' + m + '"><b>' + h(label) + "</b> ≈ " + m + "</span>" : ""; };
    return '<div class="tg-rhythm" aria-label="Estimated minutes">' + seg("is-write", "Journal (handwritten)", EST.routine.journal) + seg("is-pair", "Stand & Share", EST.routine.share) +
      seg("is-digital", "Independent digital learning", digital) + seg("is-human", "Teacher-led, partner and speaking", human) + seg("is-reflect", "Agenda + wrap-up", EST.routine.agenda + EST.routine.wrap) + "</div>" +
      '<p class="sl2-small">Estimates (≈): goals and Check the Goal ' + EST.goal + ", conversation " + EST.convo + ", SkillScore to 80 " + EST.skill + " minutes per new lesson plus its cards (" + cards +
      " card minutes today). " + (human < 25 ? "<b>Below the 25–30 minute target:</b> see Pacing adjustments." : "Meets the 25–30 minute target for human interaction.") + "</p>";
  }
  function sequence(F) {
    var rows = [];
    (F.stages || []).forEach(function (s) {
      if (s.kind === "concept") {
        var p = (F.placements || []).filter(function (x) { return x.id === s.placement; })[0];
        var L = p && p.lessonData, checks = (F.objchecks || []).filter(function (c) { return !c.lesson || (L && c.lesson === L.id); });
        if (!L) { rows.push("<li>" + h(pick(s.title)) + "</li>"); return; }
        rows.push('<li><b>' + h(pick(L.title)) + "</b>" + (p.repeat ? " (optional review)" : "") + ' · ≈ ' + (s.minutes || "?") + ' card minutes<ul class="tg-sub">' +
          (p.repeat ? "" : "<li>Goals, then <b>Check the Goal</b> (answered correctly before the cards; Finding 011)</li>") +
          "<li>Guided cards: " + (L.cards || []).length + " cards</li>" +
          (p.repeat ? "" : "<li><b>SkillScore 80</b> completes the lesson (Finding 010). A lower score never blocks the next lesson: the Challenge stays pending and the next lesson shows as recommended. Practice above 80 is optional</li>") + "</ul></li>");
      } else rows.push("<li>" + h(pick(s.title) || s.kind) + "</li>");
    });
    return '<ol class="tg-seq">' + rows.join("") + "</ol>";
  }
  function goalChecks(F) {
    var oc = F.objchecks || []; if (!oc.length) return '<p class="sl2-small">No Check the Goal today.</p>';
    return oc.map(function (c) {
      var right = (c.options || []).filter(function (o) { return o.correct; }).map(function (o) { return h(pick(o.text)); }).join("; ");
      return '<p class="tg-check"><b>' + h(c.key) + (c.id === "col" ? " (college)" : "") + ":</b> " + h(pick(c.prompt)) + '<br><span class="sl2-small">Answer: ' + right + "</span></p>";
    }).join("");
  }
  /* D-010-1 (Nov 29): the teacher's classroom pacing panel. Independent Learning keeps every requirement; Teacher-Led
     Classroom Mode (today's class code, typed by students) lets everyone follow the class meeting at the teacher's pace
     while unfinished Check the Goal and SkillScore stay pending. A pacing convenience, not security. */
  function pacingCard(day) {
    var api = root.SLLearn, code = api && api.classCode ? api.classCode(day) : "", today = X.today ? X.today() : "";
    return '<section class="tg-card tg-classcode" aria-labelledby="tg-cc-h"><h3 id="tg-cc-h">Class pacing</h3>' +
      '<div class="tg-ccgrid"><div><p class="sl2-small">Class code for ' + h(X.fmtLong ? X.fmtLong(day) : day) + (day === today ? " (today)" : " (works only on that date)") + '</p>' +
      '<p class="tg-code" aria-label="Class code ' + h(code.split("").join(" ")) + '">' + h(code) + '</p>' +
      '<p class="sl2-btns sl2-noprint"><button type="button" class="btn primary" data-tg-project="' + h(code) + '">Show the code to the class</button></p></div>' +
      '<div><p><b>Independent Learning</b> (default): Check the Goal must be answered correctly, and SkillScore 80 completes the lesson. A score below 80 does not block the next lesson (since Dec 2): the Challenge stays pending in My Progress and the next lesson shows as recommended. Targeted feedback, unlimited practice, progress saved.</p>' +
      '<p><b>Teacher-Led Classroom Mode</b>: students type today\'s code on a locked lesson or on Check the Goal and follow the class meeting at your pace (discussions, labs, partner work, speaking). It lasts for today\'s class only. Unfinished Check the Goal and SkillScore stay <i>pending</i>; no score or badge is awarded for following along.</p>' +
      '<p><b>Pacing exception</b> (one student, lasting): on that student\'s device, “Teacher: allow this student to continue” on Check the Goal, or “Teacher: mark this lesson complete” on the SkillScore Challenge, with your teacher code. On a Challenge it counts the lesson complete without a badge, a score or MLS credit. It shows as <i>Teacher-authorized completion — proficiency pending</i>; only the date is kept, never a reason.</p>' +
      // Dec 7, 2026 (20:38): teacher documentation for the accepted changes (G-2, Option C, Active Listener).
      '<p><b>Classroom Orientation:</b> complete when the eight core Readiness situations are done (or with your accommodation date), not when every card is read. <b>The Art of Listening:</b> seven activities keep a first score and a best counted score; 80% on a counted try masters one. A same-day retry after the answers are shown is practice; a new try on a later day counts. Active Listener comes from the counted final-challenge score, and a badge a student earned before Dec 7 is kept.</p>' +
      '<p class="sl2-small">The code comes from the date and the public site data, so it is a classroom pacing convenience, not secure authentication. It does not synchronize devices: each student moves through the meeting on their own device, and nothing reaches your screen. Each student sees a list of what is still pending, with a Resume button. Grades and official records stay in Canvas.</p></div></div></section>';
  }
  function project(code) {
    var d = root.document, el = d.createElement("div"); el.className = "tg-project"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Class code");
    el.innerHTML = "<p>Teacher-led class · type this code on a locked lesson or on Check the Goal to follow along</p><p class=\"tg-code\">" + h(code) + "</p><p>Escribe este código para seguir la clase con tu profesor.</p><p><button type=\"button\" class=\"btn primary\" data-tg-unproject>Close</button></p>";
    var back = d.activeElement; d.body.appendChild(el); var b = el.querySelector("button"); b.focus();
    var close = function () { el.remove(); d.removeEventListener("keydown", key); if (back && back.focus) back.focus(); };
    var key = function (e) { if (e.key === "Escape") close(); if (e.key === "Tab") { e.preventDefault(); b.focus(); } };
    d.addEventListener("keydown", key); b.addEventListener("click", close);
  }
  /* Finding 025 (Nov 29): post-speech reflection guidance on the Self-Introduction performance days (Module 1 pilot). */
  /* Finding 027 (Nov 29, draft): The Bulldog Speaking Way. Taught at w01d5; afterwards a short routine on every class day. */
  function speakingWayCard(M) {
    if (!M || !M.keys || !M.keys.length) return "";
    var first = M.keys.indexOf("w01d5") >= 0, later = M.keys.some(function (k) { return k > "w01d5"; });
    if (!first && !later) return "";
    var credit = "<p class=\"sl2-small\">PVLEGS was created by Erik Palmer (<i>Well Spoken: Teaching Speaking to All Students</i>, Stenhouse, 2011). Credit him when you introduce it; the Speaking Lab explains it in original words.</p>";
    if (first) return '<section class="tg-card tg-sw"><h3>The Bulldog Speaking Way (PVLEGS) · taught today</h3><p><b>Tagline:</b> Six skills. One confident voice. <a href="#/speaking-way">Open the quick reference</a> (printable; project it).</p>' +
      "<ul><li>Introduce the six letters with Duke (≈ 2 min), then one card per skill: example, challenge, strategy, a one-minute partner practice.</li><li>Model the feedback routine: one strong letter, one letter to try, with a specific moment.</li><li>Say it explicitly: every letter has more than one right way. Seated delivery, notes, approved amplification or communication devices, and other ways of connecting all count. Never require eye contact or standing.</li></ul>" + credit + "</section>";
    return '<section class="tg-card tg-sw"><h3>The Bulldog Speaking Way · today\'s routine</h3><ul><li>Before any speaking practice: students choose one focus letter (P · V · L · E · G · S).</li><li>Peer feedback by letter: one strength, one to try.</li><li>Keep the quick reference visible: <a href="#/speaking-way">#/speaking-way</a>.</li></ul>' + credit + "</section>";
  }
  function reflectCard(M) {
    if (!M || !M.keys || !M.keys.some(function (k) { return k === "w02d3" || k === "w02d4" || k === "w02d5"; })) return "";
    return '<section class="tg-card tg-reflect"><h3>After the Podium: post-speech reflection (pilot; required for Module 1 completion)</h3>' +
      "<p><b>When:</b> after each student's speech (while others are still presenting, at their seat) or at the start of the next class meeting. Never take time from other students' presentations. ≈ 8–12 minutes. <a href=\"#/reflect/u1\">Open the student view</a>.</p>" +
      "<p><b>Five stages:</b> recognize the experience (optional 1–5 confidence, before and after), self-assess six skills aligned with the Self-Introduction rubric, evidence (a strength with an example, an area to improve, one piece of feedback, a strategy), one growth goal, and a short celebration with Duke. Answers stay on the screen; students copy, print or download them, and Canvas holds anything submitted.</p>" +
      "<p><b>Requirement (RC7):</b> finishing the reflection is part of normal Module 1 completion. It stays ungraded during the pilot and never awards SkillScore, proficiency or mastery. For an alternative format or an exception, use “Teacher: record an alternative format or an exception” on the student's device (teacher code; the date only, never a reason). “Beyond the Podium” remains the film's title.</p><h4>Discussion questions</h4><ul><li>What surprised you about giving your speech?</li><li>What is one thing a classmate did that you want to try?</li><li>Which strategy will you practice before your next speech, and how?</li></ul>" +
      "<h4>Feedback strategies</h4><ul><li>Point to one rubric row and one specific moment (\u201cyour hook made us curious\u201d).</li><li>Peer feedback: one strength and one suggestion, the same routine as the Impromptu lab.</li><li>If your feedback isn't ready, students choose \u201cI'll add it later.\u201d</li></ul>" +
      "<h4>Differentiation</h4><ul><li>Learning Supports apply: sentence starters, simplified instructions, words to know, one question at a time, approved alternative responses (talking it through, drawing, a recording outside Speaking Lab).</li><li>Absent or make-up students: open it on their device with your teacher code (today only), or project today's class code.</li><li>Never grade confidence, feelings or what a student chooses to share. If you grade it, use a reviewed rubric for engagement, specific evidence and an actionable goal.</li></ul></section>";
  }
  function guide(day, ctx) {
    var M = ctx.model(day); if (!M || !M.meeting) return '<p>No class for the ' + h(ctx.groupLabel) + " group on " + h(X.fmtLong ? X.fmtLong(day) : day) + ". Choose a class day.</p>";
    var pb = root.SLPlaybook && root.SLPlaybook.load ? root.SLPlaybook.load(M.unit) : null, segs = pb && pb.lessons ? M.keys.map(function (k) { return pb.lessons[k]; }).filter(Boolean) : [];
    var uniq = function (f) { var seen = {}, out = []; segs.forEach(function (l) { (f(l) || []).forEach(function (x) { var k = typeof x === "string" ? x : JSON.stringify(x); if (!seen[k]) { seen[k] = 1; out.push(x); } }); }); return out; };
    var j = M.journal, apply = root.SLApply ? root.SLApply.forKeys(M.keys) : [];
    var objs = M.lessons.map(function (ls, i) { return '<p class="tg-obj"><b>' + h(M.keys[i]) + "</b> " + h(pick(ls.learn)) + "<br><i>Language:</i> " + h(pick(ls.lang)) + (ls.col ? "<br><i>College:</i> " + h(pick(ls.col)) : "") + "</p>"; }).join("");
    var labs = [], seenL = {};
    apply.forEach(function (a) { labs.push('<a href="#/apply/' + h(a.id) + '">' + h(pick(a.title)) + "</a> (Apply, ≈ " + a.minutes.min + "–" + a.minutes.max + " min)"); seenL[a.lab] = 1; });
    segs.forEach(function (l) { (l.phases || []).forEach(function (p) { if (p.lab && !seenL[p.lab]) { seenL[p.lab] = 1; labs.push('<a href="#/labs/' + h(p.lab) + '">' + h(p.lab) + "</a> (" + h(p.title) + ")"); } }); });
    var partner = uniq(function (l) { return (l.phases || []).filter(function (p) { return p.phase === "practice" || p.phase === "investigate" || p.phase === "perform"; }).map(function (p) { return "<b>" + h(p.title) + "</b> (" + p.min + " min): " + h((p.teacher || [])[0] || ""); }); });
    apply.forEach(function (a) { partner.push("<b>" + h(pick(a.title)) + "</b>: " + a.routine.map(function (r) { return h(pick(r)); }).join(" ")); });
    var mis = uniq(function (l) { return (l.misconceptions || []).map(function (m) { return "<b>" + h(m.m) + "</b> → " + h(m.fix); }); });
    var canvas = (M.canvas || []).map(function (c) { return h(pick(c.label || c.title || { en: "Canvas assignment" })) + (c.url ? " (" + h(c.url) + ")" : ""); }).concat((M.dues || []).map(function (e) { return "Turn in: " + h(e.t ? e.t[0] : ""); }));
    var html = '<div class="tg" data-tg-day="' + h(day) + '">' +
      '<p class="pb-draft" role="note">Today\'s Teaching Guide · prototype · built from the lesson data, the Instructor Playbook and the concept lessons (draft wherever they are draft). It stores nothing and shows no student information.</p>' +
      '<h2 class="sl2-h2">' + h(X.fmtLong ? X.fmtLong(day) : day) + " · " + h(ctx.groupLabel) + " · Module " + h(M.unit) + (j ? " · Journal #" + h(M.meeting.number) : "") + "</h2>" +
      '<p class="sl2-btns sl2-noprint"><button type="button" class="btn" data-tg-print>Print</button> <a class="btn" href="#/teacher/playbook/' + h(M.unit) + "/" + h(day) + '">Quick Teach (timed plan)</a> <a class="btn" href="#/present/' + h(ctx.grp || "") + '">Present today\'s lesson</a></p>' +
      pacingCard(day) +
      '<section class="tg-card"><h3>Today\'s rhythm</h3><div id="tg-rhythm"><p class="sl2-small">Loading the class meeting…</p></div></section>' +
      '<div class="tg-grid"><div class="tg-main">' +
      '<section class="tg-card"><h3>Learning and language objectives</h3>' + (objs || "<p>—</p>") + "</section>" +
      '<section class="tg-card"><h3>Guided Learning sequence (what students see)</h3><div id="tg-seq"><p class="sl2-small">Loading…</p></div></section>' +
      '<section class="tg-card"><h3>Key concepts and anticipated misconceptions</h3><p><b>Vocabulary:</b> ' + h(uniq(function (l) { return l.vocab; }).join(", ") || "—") + "</p>" + list(mis) + "</section>" +
      '<section class="tg-card"><h3>Discussion questions</h3>' + list(esc(uniq(function (l) { return l.discuss; }))) + "</section>" +
      '<section class="tg-card"><h3>Partner and small-group activities</h3>' + list(partner) + "</section>" +
      "</div><div class=\"tg-side\">" +
      '<section class="tg-card"><h3>Materials and preparation</h3>' + list(esc(uniq(function (l) { return l.materials; }).concat(uniq(function (l) { return l.prep; })))) + "</section>" +
      '<section class="tg-card"><h3>Journal and Stand &amp; Share</h3>' + (j ? "<p><b>#" + h(M.meeting.number) + ":</b> " + h(pick(j.prompt)) + "</p><p><i>Share:</i> " + h(pick(j.share)) + "</p>" : "<p>No journal for this class.</p>") + "</section>" +
      '<section class="tg-card"><h3>Learning Lab launch links</h3>' + list(labs) + "</section>" +
      speakingWayCard(M) +
      reflectCard(M) +
      '<section class="tg-card"><h3>Application opportunities</h3><div id="tg-apps"><p class="sl2-small">Loading…</p></div></section>' +
      '<section class="tg-card"><h3>Checkpoints for understanding</h3><h4>Check the Goal</h4><div id="tg-checks"><p class="sl2-small">Loading…</p></div><h4>Success criteria</h4>' +
        list(esc([].concat.apply([], M.lessons.map(function (ls) { return pick(ls.success) || []; })))) + "<h4>Look for</h4>" + list(esc(uniq(function (l) { return l.formative && l.formative.lookFor; }))) + "</section>" +
      '<section class="tg-card"><h3>Differentiation</h3><h4>Multilingual learners</h4>' + list(esc(uniq(function (l) { return l.ml; }))) + "<h4>Accessibility and flexible supports</h4>" + list(esc(uniq(function (l) { return l.access; }))) +
        "<h4>Advanced and college</h4>" + list(esc(uniq(function (l) { return l.extend; }))) + "</section>" +
      '<section class="tg-card"><h3>Canvas and exit ticket</h3>' + list(canvas) + "<p><b>Exit reflection:</b> " + h(M.exit ? pick(M.exit) : "students check themselves against today's success criteria") + "</p>" +
        '<p class="sl2-small">One Canvas exit ticket per class meeting (Before You Go, proposal); Canvas holds grades.</p></section>' +
      '<section class="tg-card"><h3>Pacing adjustments</h3><ul>' +
        "<li><b>Running short:</b> start the teacher-led block at its posted time; second lesson's SkillScore moves to flex time or before the next class (the SkillScore window).</li>" +
        "<li><b>A student below 80 when the teacher-led block begins:</b> show the class code (Class pacing) so every student can follow the meeting; laptops close for everyone; SkillScore saves every answer; the student joins the activity and finishes later. A score below 80 never blocks the next lesson; the Challenge stays pending until they finish it. If a student cannot reach 80 (accommodation, technical difficulty), authorize advancement on the Challenge (date only); it is never recorded as proficiency.</li>" +
        "<li><b>Class needs more support:</b> use the Playbook's short times (shown in Quick Teach) and keep the core activities; optional conversations and practice cards can be skipped.</li>" +
        "<li><b>Extra time:</b> early finishers practice above 80 (optional), open the Apply lab again, or take Extended Learning.</li></ul></section>" +
      "</div></div></div>";
    return html;
  }
  function fill(day, ctx) {
    var api = root.SLLearn; if (!api || !api.forMeeting) return;
    api.forMeeting(day, ctx.grp).then(function (F) {
      var r = root.document.getElementById("tg-rhythm"), s = root.document.getElementById("tg-seq"), c = root.document.getElementById("tg-checks");
      if (!F) { if (r) r.innerHTML = '<p class="sl2-small">No concept lessons for this class.</p>'; return; }
      if (r) r.innerHTML = rhythm(F); if (s) s.innerHTML = sequence(F); if (c) c.innerHTML = goalChecks(F);
      // A-3 (Nov 29): each lesson's application opportunities (labs, discussions, speaking), from apply-activities.json.
      var ap = root.document.getElementById("tg-apps"); if (ap && root.SLApply && root.SLApply.applicationsFor) {
        var ids = [], titles = {}; (F.placements || []).forEach(function (p) { if (p.lessonData && !p.repeat && ids.indexOf(p.lessonData.id) < 0) { ids.push(p.lessonData.id); titles[p.lessonData.id] = pick(p.lessonData.title); } });
        var rows = root.SLApply.applicationsFor(ids);
        ap.innerHTML = rows.length ? rows.map(function (x) { return "<p><b>" + h(titles[x.lesson] || x.lesson) + "</b></p><ul>" + x.items.map(function (i) { return "<li>" + h(i.type) + ": " + h(pick(i.title)) + " (≈ " + i.min + " min)" + (i.proposed ? " <i>(proposed; D-018-2)</i>" : "") + ' <span class="sl2-small">' + h(i.source || "") + "</span></li>"; }).join("") + "</ul>"; }).join("") : '<p class="sl2-small">—</p>';
      }
    });
  }
  root.document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-tg-print]")) root.print();
    var pj = e.target && e.target.closest ? e.target.closest("[data-tg-project]") : null; if (pj) project(pj.getAttribute("data-tg-project"));
  });
  root.SLTeachGuide = {
    /** Lesson Manager tab: #/teacher/guide[/DATE]. ctx = the Lesson Manager's planning context (pbCtx). */
    tab: function (day, ctx) {
      var d = /^\d{4}-\d{2}-\d{2}$/.test(day || "") ? day : (X.today ? X.today() : "");
      var meetings = ctx.meetings ? ctx.meetings() : [], next = meetings.filter(function (m) { return m.date >= d; })[0];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") && next) d = next.date;
      setTimeout(function () { fill(d, ctx); }, 0);
      var opts = meetings.slice(0, 80).map(function (m) { return '<option value="' + h(m.date) + '"' + (m.date === d ? " selected" : "") + ">" + h(X.fmtShort ? X.fmtShort(m.date) : m.date) + "</option>"; }).join("");
      return '<p class="sl2-noprint"><label>Class day <select data-tg-day-pick>' + opts + "</select></label></p>" + guide(d, ctx);
    },
    estimates: EST
  };
  root.document.addEventListener("change", function (e) { var t = e.target; if (t && t.matches && t.matches("[data-tg-day-pick]")) root.location.hash = "#/teacher/guide/" + t.value; });
})(typeof window !== "undefined" ? window : this);
