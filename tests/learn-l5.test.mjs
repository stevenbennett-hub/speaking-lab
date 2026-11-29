// Slice L5: Guided Learning in Today's Lesson. The stage model and progress rules run here in Node; the views,
// navigation, schedule cases and accessibility run in a real browser in tests/browser/learn_l5.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { C, SITE, LEARN_DIR, readJson, keyDates } from "./tools/learn-lib.mjs";

const read = p => readFileSync(join(SITE, p), "utf8");
const learn = read("js/learn.js"), student = read("js/student.js"), checklist = read("js/checklist.js"), teacher = read("js/teacher.js"), playbook = read("js/playbook.js");
const CK = (() => { const c = {}; vm.runInNewContext(checklist, c); return c.SLChecklist.core; })();
const count = (s, re) => (s.match(re) || []).length;

test("stage model: the eight approved stages in order, omitted when the meeting has no data for them", () => {
  const all = C.stages({ journal: true, share: true, objchecks: [{ id: "a" }], concepts: [{ id: "u6-x@w13d1", kind: "initial", title: { en: "X", es: "X" }, minutes: 9 }, { id: "u6-y@w13d1", kind: "initial", minutes: 12 }], apply: true });
  assert.deepEqual(all.map(s => s.kind), ["objectives", "objcheck", "journal", "share", "agenda", "concept", "concept", "apply", "reflect"]);
  // A speech day with no journal, checks, concepts or activities: only what exists (never an empty placeholder).
  const speech = C.stages({ speech: true });
  assert.deepEqual(speech.map(s => s.kind), ["objectives", "agenda", "reflect"]);
  assert.deepEqual(speech[1].expect, C.EXPECT.speech);
  // Every stage has a bilingual title and a reassuring "what to expect".
  for (const st of all) { assert.ok(st.title.en && st.title.es, st.id); assert.ok(st.expect.en && st.expect.es, st.id); }
  assert.match(C.EXPECT.share.en, /one partner, not a speech to the whole class/);
});

test("activity types come only from the data; teacher-led instruction is never claimed", () => {
  const T = (kind, x) => C.stageTypes({ kind }, x);
  assert.deepEqual(T("journal"), ["writing"]); assert.deepEqual(T("share"), ["partner"]);
  assert.deepEqual(T("concept"), ["individual"]); assert.deepEqual(T("concept", { practice: true }), ["individual", "speaking"]);
  assert.deepEqual(T("agenda"), []); assert.deepEqual(T("agenda", { speech: true }), ["presentation"]);
  assert.deepEqual(T("apply"), ["independent"]); assert.deepEqual(T("objectives"), ["individual"]);
  const types = learn.slice(learn.indexOf("types: { individual:"), learn.indexOf("}", learn.indexOf("independent: [", learn.indexOf("types: { individual:"))));
  assert.doesNotMatch(types, /teacher/i, "no data says what is teacher-led, so no such label exists");
});

test("timing: known estimates per meeting, a review flag above half the block; estimates are never timers", () => {
  const w13 = C.stages({ journal: true, share: true, objchecks: [{ id: "a" }], concepts: [{ id: "a", minutes: 9 }, { id: "b", minutes: 12 }] });
  // Updated (L6): the result also lists the stages with no estimate and marks the flag as advisory.
  assert.deepEqual(C.meetingTiming(w13, 90), { known: 32, block: 90, left: 58, parts: [{ id: "objcheck", minutes: 1 }, { id: "journal", minutes: 10 }, { id: "concept:a", minutes: 9 }, { id: "concept:b", minutes: 12 }], unspecified: ["share", "agenda", "reflect"], optional: 0, flag: false, advisory: true }); // Updated (L6.1): optional review minutes
  const col = C.stages({ journal: true, objchecks: [{ id: "a" }], concepts: [{ id: "a", minutes: 11 }, { id: "b", minutes: 15 }] });
  assert.equal(C.meetingTiming(col, 90).known, 37); assert.equal(C.meetingTiming(col, 90).flag, false);
  assert.equal(C.meetingTiming(C.stages({ journal: true, concepts: [{ id: "a", minutes: 40 }] }), 90).flag, true);
  // Updated Nov 28, 2026 (finding 008): the journal timer's one interval updates only its own display; nothing advances.
  assert.doesNotMatch(learn.slice(learn.indexOf("GLUI")), /setTimeout\(function \(\) \{ glGo/, "no step advances on a timer");
  const tick = learn.slice(learn.indexOf("function tTick("), learn.indexOf("function cmJournal("));
  assert.doesNotMatch(tick, /glGo|cmStep|data-cm-step|\.click\(/, "the journal timer never moves the class on");
});

test("progress: the view preference and the place are the only new fields; nothing marks work done", () => {
  const P = C.onView(C.emptyProgress(), "full");
  assert.deepEqual(P.pref, { view: "full" });
  assert.equal(C.readProgress(JSON.stringify({ v: 1, placements: {}, days: {}, pref: { view: "everything" } })).pref, undefined, "unknown values are dropped");
  assert.deepEqual(C.readProgress(JSON.stringify({ v: 1, placements: {}, days: {}, pref: { view: "guided", extra: 1 } })).pref, { view: "guided" });
  const S = C.onStage(C.emptyProgress(), "2026-11-09", "journal");
  assert.deepEqual(S.days, { "2026-11-09": { stage: "journal" } }); assert.deepEqual(S.placements, {});
  // Moving between steps saves only the stage id (glGo); it never calls onCard/onAnswer or touches the checklist store.
  // Updated Nov 28, 2026 (class meeting): the place is the screen id (a stage id, or goals:<key> / check:<key>).
  const go = learn.slice(learn.indexOf("function glGo("), learn.indexOf("function glMount("));
  assert.match(go, /saveP\(onStage\(loadP\(\), GL\.day, s\.id\)\);/);
  assert.doesNotMatch(go, /onCard|onAnswer|speakup-checklist|\.done/);
  // Objective checks in Guided Learning are answered on the screen only.
  const oc = learn.slice(learn.indexOf("// An objective check (Check the Goal)"), learn.indexOf("root.SLGuided = ")); // Updated Nov 28: renamed comment
  assert.doesNotMatch(oc, /saveP|setItem|onAnswer/);
});

test("Today's Lesson: Guided Learning by default, the Full Lesson view kept, both from one lesson model", () => {
  assert.match(student, /const gm = !!\(window\.SLGuided && SLGuided\.mode\(\) === "guided"\);/);
  assert.match(student, /data-gl-mode="guided" aria-pressed="\$\{gm\}">\$\{L\("Guided Learning", "Aprendizaje guiado"\)\}<\/button><button type="button" class="gl-mode\$\{gm \? "" : " is-on"\}" data-gl-mode="full"/);
  assert.match(student, /<div class="gl-full"\$\{gm \? " hidden" : ""\}>/, "the Full Lesson view is the same page, hidden in Guided Learning");
  assert.match(student, /GLP\[day\] = \{/, "guided pieces come from viewDay's own lesson model");
  assert.match(student, /if \(window\.SLGuided && SLGuided\.mount\) SLGuided\.mount\(root\);/);
  assert.match(learn, /function glMode\(\) \{ try \{ var P = loadP\(\); return P\.pref && P\.pref\.view === "full" \? "full" : "guided"; \}/);
  // The guided stages use api.forMeeting (SL2.lessonModel → the schedule engine): no second scheduler.
  assert.match(learn, /api\.forMeeting\(day, g\)\.then\(function \(F\) \{/);
  assert.doesNotMatch(learn.slice(learn.indexOf("var GL = null;")), /SLSchedule\.|courseWeekOf|weekPlan/);
  // Print from Guided Learning prints the full lesson.
  assert.match(read("css/app.css"), /@media print \{ \.gl-modes, \.gl-root \{ display: none !important; \} \.gl-full\[hidden\] \{ display: block !important; \} \}/);
});

test("journals stay handwritten; Stand & Share stays a human conversation; nothing typed is collected", () => {
  const block = learn.slice(learn.indexOf("var GL = null;"), learn.indexOf("root.SLGuided = "));
  assert.doesNotMatch(block, /<textarea|contenteditable|type=\\?"text\\?"|fetch\(|XMLHttpRequest|sendBeacon/);
  assert.match(block, /Journals are written by hand\. Nothing you write is collected here\./);
  // The typed-journal accessibility alternative (teacher code, this browser only) appears once, in the active view only.
  assert.match(student, /\$\{gm \? "" : digitalJournal\(day, m, j\)\}/); assert.match(student, /\$\{gm \? digitalJournal\(day, m, j\) : ""\}/);
});

test("drafts never reach students: forMeeting shows only visible lessons and checks; students may open only approved lessons", () => {
  assert.match(learn, /return cache\[id\]\.then\(function \(L\) \{ var ok = L && visible\(L\.status, ctx\(\)\) \? L : null;/);
  assert.match(learn, /if \(!e \|\| !d \|\| !visible\(e\.status, ctx\) \|\| e\.objectivesRev !== objectivesRev\(d\)\) return \[\];/);
  for (const id of ["u6-understanding-persuasion", "u6-ethos-pathos-logos", "u2-credible-sources"]) assert.equal(readJson(join(LEARN_DIR, id + ".json")).status, "draft");
  assert.equal(C.visible("draft", {}), false); assert.equal(C.visible("approved", {}), true);
});

test("checklist: an optional Learn task per visible concept, recorded only from the practice record; never a grade", () => {
  const ctx = { units: [], level: "hs", lessons: {}, labNames: {}, data: null, concepts: keys => keys.includes("w13d1") ? [{ id: "concept-u6-x-w13d1", key: "w13d1", kinds: ["learn"], req: false, min: 9, report: "auto", auto: "concept:u6-x@w13d1", title: { en: "Learn Today's Concept: X", es: "X" }, how: { en: "", es: "" } }] : [] };
  const m = { date: "2026-11-09", unit: 6, journal: null };
  const tasks = JSON.parse(JSON.stringify(CK.meetingTasks(ctx, m, { keys: ["w13d1"], items: [] })));
  assert.deepEqual(tasks.map(t => [t.id, t.req, t.report, t.kinds[0]]), [["concept-u6-x-w13d1", false, "auto", "learn"]]);
  assert.equal(CK.meetingTasks(Object.assign({}, ctx, { concepts: undefined }), m, { keys: ["w13d1"], items: [] }).length, 0, "without the hook, nothing changes (existing checklists and backups)");
  assert.match(checklist, /else if \(\/\^concept:\/\.test\(task\.auto \|\| ""\) && window\.SLLearn && SLLearn\.placementRecord\) \{ const r = SLLearn\.placementRecord\(task\.auto\.slice\(8\)\); if \(r && r\.finished\) rec = \{ concept: true, on: r\.finished \}; \}/);
  assert.match(checklist, /A practice record, not a grade; Canvas holds grades\./);
  assert.match(learn, /req: false, min: mins, report: "auto", auto: "concept:" \+ p\.id/);
});

test("teacher tools: Lesson Manager concept list (read only) and the Quick Teach line", () => {
  assert.match(teacher, /\["concepts", L\("Concept lessons", "Lecciones de concepto"\)\]/);
  assert.match(teacher, /SLLearn\.conceptManager\(document\.getElementById\("tm-concepts"\), rows\)/);
  assert.match(playbook, /\$\{window\.SLLearn && SLLearn\.quickLine \? SLLearn\.quickLine\(fresh, printing\) : ""\}/);
  assert.match(learn, /draft, students don't see it yet/);
  // Real dates: both w13d1 meetings for each group come from the schedule engine.
  assert.equal(keyDates("fall", "odd").w13d1, "2026-11-09"); assert.equal(keyDates("spring", "even").w13d1, "2027-04-06");
});

// Updated (C8): Extended Learning is now authorized (Mr. Bennett, Nov 25, 2026). It must still add no storage key: its
// <id>@extended records go into the same practice record (speakup-learn-v1), so the one-write rule still holds.
test("scope and privacy: Extended Learning adds no storage keys; no recordings, no external requests", () => {
  assert.equal(count(learn, /setItem\(/g), 2, "the practice record and (Nov 28, finding 008) the journal timer");
  assert.doesNotMatch(learn, /localStorage\.setItem\(["']speakup-(?!learn-v1)/, "no new storage key");
  assert.match(learn, /var TKEY = "speakup-timer-v1"/, "the only other key is the journal timer's (Nov 28)");
  assert.equal(count(learn, /root\.fetch\(/g), 1);
  assert.deepEqual(readJson(join(SITE, "data/narration.json")).items, {});
});
