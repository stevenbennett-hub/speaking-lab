// L6 refinements (Nov 25, 2026): optional agenda activity types set in the Lesson Manager, the advisory timing display,
// Guided Learning's calmer first step and compact task summary. Browser checks: tests/browser/learn_l6.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { C, SITE, readJson } from "./tools/learn-lib.mjs";

const read = p => readFileSync(join(SITE, p), "utf8");
const learn = read("js/learn.js"), student = read("js/student.js"), checklist = read("js/checklist.js"), teacher = read("js/teacher.js");
const M = (() => { const c = {}; vm.runInNewContext(read("js/manage.js"), c); return c.SLManage; })();
const J = x => JSON.parse(JSON.stringify(x)); // values from the vm realm
const data = () => ({ lessons: readJson(join(SITE, "data/lessons.json")), journals: readJson(join(SITE, "data/journals.json")), overrides: readJson(join(SITE, "data/overrides.json")),
  units: readJson(join(SITE, "data/units.json")), studios: readJson(join(SITE, "data/studios.json")), aiperm: readJson(join(SITE, "data/ai-permissions.json")) });
const mine = (v, k) => [...v.errors, ...v.warnings].filter(e => e.file === "lessons" && e.where === k && /activity type/.test(e.msg));

test("activity types: the nine classifications, bilingual labels and descriptions, ids stable", () => {
  assert.deepEqual(J(M.AGENDA_TYPES.map(t => t.id)), ["individual", "partner", "group", "teacher", "speaking", "presentation", "research", "preparation", "reflection"]);
  assert.deepEqual(J(M.AGENDA_TYPES.map(t => t.label.en)), ["Independent learning", "Partner discussion", "Group activity", "Teacher-led instruction", "Speaking practice", "Formal presentations", "Research and writing", "Independent preparation", "Reflection"]);
  for (const t of M.AGENDA_TYPES) for (const f of ["label", "expect"]) { assert.ok(t[f].en.trim() && t[f].es.trim(), `${t.id}.${f}`); }
});

test("activity types are optional and never inferred: published lessons carry none, and all existing data still validates", () => {
  const d = data();
  assert.ok(!Object.values(d.lessons.days).some(ls => "agendaTypes" in ls), "nothing classified automatically");
  const v = M.validate(d); assert.deepEqual(J(v.errors.filter(e => /activity type/.test(e.msg))), []);
});

test("validation: known ids or null; unknown ids are errors; more types than agenda items is a warning", () => {
  const d = data(), k = "w13d1", ls = d.lessons.days[k];
  ls.agendaTypes = ["teacher"]; assert.deepEqual(J(mine(M.validate(d), k)), []);
  ls.agendaTypes = [null]; assert.deepEqual(J(mine(M.validate(d), k)), []);
  ls.agendaTypes = ["lecture"]; assert.match(mine(M.validate(d), k)[0].msg, /unknown activity type "lecture"/);
  ls.agendaTypes = ["teacher", "partner"]; const w = M.validate(d);
  assert.equal(w.errors.filter(e => e.where === k && /activity type/.test(e.msg)).length, 0); assert.match(mine(w, k)[0].msg, /2 types for 1 agenda item/);
  ls.agendaTypes = "teacher"; assert.match(mine(M.validate(d), k)[0].msg, /must be a list/);
  assert.equal(M.agendaCount({}), 1); assert.equal(M.agendaCount({ agenda: { en: ["a", "b"], es: ["a", "b"] } }), 2);
  assert.ok(!M.LESSON_TEXT.includes("agendaTypes"), "a type is not lesson text, so setting one never resets a language review");
});

test("Lesson Manager: one optional menu per agenda item ('Not specified' default); saving drops trailing unspecified types", () => {
  assert.match(teacher, /function agendaTypeFields\(ls, p\)/);
  assert.match(teacher, /opt\("", L\("Not specified", "Sin especificar"\), !cur\[i\]\)/);
  assert.match(teacher, /nothing is classified automatically/);
  assert.match(teacher, /while \(types\.length && types\[types\.length - 1\] === null\) types\.pop\(\);\n    if \(types\.length\) ls\.agendaTypes = types; else delete ls\.agendaTypes;/);
  assert.ok(M.EDITABLE.includes("lessons") && M.EDITABLE.length === 3, "no new editable file");
});

test("Guided Learning shows a set type with its description; the Full Lesson agenda is unchanged", () => {
  assert.match(student, /const typeOf = \(n, i\) => \{ const a = ls\[n\] && ls\[n\]\.agendaTypes; return Array\.isArray\(a\) && typeof a\[i\] === "string" \? a\[i\] : null; \};/);
  assert.match(student, /agenda: `<ol class="sl2-agenda">\$\{glAgenda\}<\/ol>`/);
  assert.match(student, /\.concat\(M\.agenda\.map\(x => `<li>\$\{x\.speech \? `<b>\$\{L\("Speeches:", "Discursos:"\)\}<\/b> ` : ""\}\$\{h\(x\.t\)\}<\/li>`\)\)/, "the Full Lesson view's agenda line is unchanged");
  assert.match(learn, /if \(st\.kind === "agenda" && GL && GL\.pieces && GL\.pieces\.agendaTypes && root\.SLManage\)/);
});

test("timing: known estimates are separate from stages without estimates; the flag is advisory and changes nothing", () => {
  const t = C.meetingTiming(C.stages({ journal: true, concepts: [{ id: "a", minutes: 7 }], apply: true }), 90);
  assert.equal(t.known, 17); assert.deepEqual(t.unspecified, ["share", "agenda", "apply", "reflect"]); assert.equal(t.flag, false); assert.equal(t.advisory, true);
  assert.equal(C.meetingTiming(C.stages({ journal: true, concepts: [{ id: "a", minutes: 40 }] }), 90).flag, true);
  assert.match(learn, /a planning prompt, not a scheduling rule or a judgment that the lesson can't fit/);
  assert.match(learn, /no estimate yet: /);
  const mt = learn.slice(learn.indexOf("function meetingTiming("), learn.indexOf("function summary("));
  assert.doesNotMatch(mt, /splice|minutes\s*=|\.stages\s*=/, "it only reads the stages");
});

test("first step: the objective first; the folded agenda preview and task summary after it, with a one-line lead", () => {
  // Updated Nov 28, 2026 (visual design handoff, Mr. Bennett's sequence): the class meeting opens with the journal, then
  // Stand & Share and a concise agenda; each lesson's own objectives come first in that lesson ("goals:<key>"), then Check
  // the Goal. The teacher's full agenda (with its audio) stays one click away on the agenda screen, and the task summary
  // moves to the class wrap-up.
  assert.match(learn, /goalsFor\(key, n \+ 1, p \? p\.lessonData : null\);\n\s+out\.push\(Object\.assign\(\{ screen: "concept"/, "a lesson's goals come right before it");
  assert.match(learn, /out\.push\(\{ id: "goals:" \+ key, screen: "goals"/); assert.match(learn, /out\.push\(\{ id: "check:" \+ key, screen: "check"/);
  assert.match(learn, /'<details class="cm-fold"' \+ \(P\.speech \? " open" : ""\) \+ "><summary>" \+ cmx\("teacherAgenda"\)/);
  assert.match(learn, /\(GL\.pieces\.tasks \? '<div class="cm-tasks">' \+ GL\.pieces\.tasks\(GL\.day, !!GL\.tasksOpen\) \+ "<\/div>" : ""\)/);
});

test("task summary: the checklist's own tasks and checkboxes; one checklist per view; stepping never checks anything", () => {
  assert.match(checklist, /if \(opt && opt\.guided\) return `<details class="ck-mini gl-tasks sl2-noprint" id="gl-tasks"/);
  const g = checklist.slice(checklist.indexOf("if (opt && opt.guided)"), checklist.indexOf('return `<section class="sl2-card ck-lesson"'));
  assert.match(g, /list\.map\(row\)/, "the same rows (control + title) as the lesson summary");
  assert.match(student, /\$\{!gm && window\.SLChecklist && SLChecklist\.lessonSummary && !\(route && route\.name === "today"\) \? SLChecklist\.lessonSummary\(day\) : ""\}/);
  assert.match(student, /tasks: gm && window\.SLChecklist && SLChecklist\.lessonSummary \? \(day2, open\) => SLChecklist\.lessonSummary\(day2, \{ guided: true, open \}\) : null,/);
  const go = learn.slice(learn.indexOf("function glGo("), learn.indexOf("function glMount("));
  assert.doesNotMatch(go, /speakup-checklist|data-ck-toggle|toggle\(/);
  assert.match(learn, /var c = e\.target && e\.target\.closest \? e\.target\.closest\("#gl-tasks \[data-ck-toggle\]"\) : null;/);
});
