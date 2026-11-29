// L6.1 refinements (Nov 25, 2026): a placement met again in a later class (the fall "Getting started" class and week 1
// share w01d1) is an optional review once finished, with no second checklist task; proposed w01d1 orientation objectives
// for review in the Lesson Manager (never applied automatically, never shipped). Browser checks: tests/browser/learn_l6.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { C, SITE, readJson, lessons, narrationData } from "./tools/learn-lib.mjs";

const read = p => readFileSync(join(SITE, p), "utf8");
const learn = read("js/learn.js"), checklist = read("js/checklist.js"), teacher = read("js/teacher.js"), student = read("js/student.js");

test("stage model: a finished repeat is an optional review with its own note; an unfinished one is 'continue'; time counted apart", () => {
  const st = C.stages({ journal: true, concepts: [{ id: "u1-a@w01d1", minutes: 7, repeat: { first: "2026-08-13", finished: true } }, { id: "u1-b@w01d2", minutes: 9 }] });
  const a = st.find(s => s.id === "concept:u1-a@w01d1"), b = st.find(s => s.id === "concept:u1-b@w01d2");
  assert.equal(a.optional, true); assert.equal(a.repeatOf, "2026-08-13"); assert.deepEqual(a.expect, C.EXPECT.revisitDone);
  assert.equal(b.optional, false); assert.deepEqual(b.expect, C.EXPECT.concept);
  const t = C.meetingTiming(st, 90); assert.equal(t.known, 19); assert.equal(t.optional, 7);
  const open = C.stages({ concepts: [{ id: "u1-a@w01d1", minutes: 7, repeat: { first: "2026-08-13", finished: false } }] }).find(s => s.kind === "concept");
  assert.equal(open.optional, false); assert.deepEqual(open.expect, C.EXPECT.revisitOpen);
  assert.match(C.EXPECT.revisitDone.en, /Reviewing it is optional; your saved progress is kept\./); assert.ok(C.EXPECT.revisitDone.es && C.EXPECT.revisitOpen.es);
});

test("browser rules: repeats come from the schedule (never an extended lesson), one checklist task per placement, same record", () => {
  assert.match(learn, /S\.meetings\(o\)\.forEach\(function \(m\) \{ if \(m\.extendOf\) return;/, "first meetings skip extended lessons");
  assert.match(learn, /if \(f && f < day && !M\.extendOf\) p\.repeat = \{ first: f, finished: !!\(prog\[p\.id\] && prog\[p\.id\]\.finished\) \};/);
  assert.match(learn, /!\(first\[p\.id\] && first\[p\.id\] < date\)/, "conceptTasks skips a placement first met earlier");
  assert.match(checklist, /ctx\.concepts\(parts\.keys, meeting\.date\)/);
  assert.doesNotMatch(learn.slice(learn.indexOf("function firstMeetings("), learn.indexOf("api.forMeeting = ")), /saveP|setItem/, "reading the schedule stores nothing");
});

test("w01d1 orientation objectives: proposed in L6.1, applied with Mr. Bennett's authorization (objectives and both criteria)", () => {
  // Updated (Unit 1 completion): the proposal is now applied; the test checks the applied text and the recorded effects.
  const P = readJson(join(SITE, "data/lesson-proposals.json")), p = P.proposals.find(x => x.id === "w01d1-orientation");
  assert.equal(p.status, "applied"); assert.equal(p.key, "w01d1"); assert.match(p.applied.by, /authorized by Mr\. Bennett/);
  assert.equal(p.fields.learn.en, "I can navigate The Speaking Lab, explain classroom expectations and identify how respectful communication supports a positive learning environment.");
  assert.equal(p.fields.lang.en, "I can introduce myself and a classmate using complete sentences and explain one way I can support a respectful classroom environment.");
  for (const f of ["learn", "lang"]) for (const lg of ["en", "es"]) assert.equal(lessons.w01d1[f][lg], p.fields[f][lg], `${f} ${lg} applied`);
  for (const lg of ["en", "es"]) assert.deepEqual(lessons.w01d1.success[lg].slice(-2), p.successSuggestion[lg], lg + " criteria added after the two existing ones");
  assert.equal(lessons.w01d1.success.en.length, 4);
  assert.equal(p.affects.objectivesRev.proposed, C.objectivesRev(lessons.w01d1), "the recorded revision is the lesson's revision now");
  const d2 = narrationData({}, { schema: 1, days: {} }, { schema: 1, items: {} });
  for (const [id, by] of Object.entries(p.affects.narration).filter(([k]) => k !== "note")) for (const lg of ["en", "es"]) assert.equal(by[lg][1], C.rev(C.scriptFor(id, lg, d2)), id + " " + lg);
  // Updated Nov 28, 2026 (finding 007A): the proposal affected no objective check; the draft w01d1 check added later was
  // written for the applied objectives (its revision is the lesson's revision now).
  const w1 = readJson(join(SITE, "data/learn/objective-checks.json")).days.w01d1;
  assert.ok(!w1 || (w1.status === "draft" && w1.objectivesRev === C.objectivesRev(lessons.w01d1)), "no objective check affected");
  assert.match(teacher, /p\.key === k && p\.status === "proposed"/, "an applied proposal is no longer offered in the editor");
});

test("proposals: teacher view only, filled into the form on request, never saved or shipped automatically", () => {
  assert.match(teacher, /fetch\("data\/lesson-proposals\.json"\)/);
  assert.doesNotMatch(student + learn + checklist + read("js/boot.js"), /lesson-proposals/, "students never load it");
  const click = teacher.slice(teacher.indexOf('closest("[data-tm-proposal]")'), teacher.indexOf("/* L6: optional activity type"));
  assert.doesNotMatch(click, /saveDrafts|saveLesson|setItem|M\.changed/, "copying only fills the form");
  assert.match(read("../tests/tools/learn-prod-filter.mjs"), /data\/lesson-proposals\.json is in the artifact \(teacher review only\)/);
  assert.ok(!readdirSync(join(SITE, "data")).some(f => /proposal/.test(f) && f !== "lesson-proposals.json"));
});
