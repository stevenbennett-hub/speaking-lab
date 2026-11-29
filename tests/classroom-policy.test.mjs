// Classroom technology policy correction (Mr. Bennett, Nov 25, 2026): phones are surrendered at the school's security
// screening; earbuds stay put away unless an approved accommodation requires them or the teacher grants permission for an
// instructional activity (never music or unrelated media); computers are for instruction and stay closed during speeches
// unless an approved accommodation requires them. Source of truth: docs/CLASSROOM_TECHNOLOGY_POLICY.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = p => readFileSync(join(ROOT, p), "utf8");
const page = read("site/index.html"), course = read("site/js/course.js"), classroom = JSON.parse(read("site/data/playbook/classroom.json"));
const unit1 = read("site/data/playbook/unit-1.json"), narration = read("site/js/narration.js");

test("phones: surrendered at the security screening, never 'checked in at the room'", () => {
  for (const [f, s] of [["index.html", page], ["course.js", course], ["classroom.json", JSON.stringify(classroom)], ["unit-1.json", unit1], ["playbook.js", read("site/js/playbook.js")], ["student.js", read("site/js/student.js")],
    // Added (C2.1): every concept lesson file, so curriculum packages follow the policy too.
    ...readdirSync(join(ROOT, "site/data/learn")).filter(f => f.endsWith(".json")).map(f => [f, read("site/data/learn/" + f)]),
    // Added (C12): SkillScore question banks follow the policy too.
    ...readdirSync(join(ROOT, "site/data/learn/skills")).filter(f => f.endsWith(".json")).map(f => ["skills/" + f, read("site/data/learn/skills/" + f)])])
    assert.doesNotMatch(s, /phones? (are|is) checked in|check(ed)? in (your|their) phones?|phones? away in (your|the) (bag|backpack)|silence your phone/i, f);
  assert.match(classroom.expectations[0], /surrender their cell phones at the security screening when they enter Wyandotte High School and get them back at the end of the day/);
  assert.match(course, /you surrender your phone at the security screening when you enter Wyandotte High School, and you get it back when you leave at the end of the day/);
  assert.match(course, /Los estudiantes entregan sus teléfonos celulares durante el proceso de revisión de seguridad al ingresar a la escuela\. Se les devuelven al finalizar la jornada escolar\./, "Mr. Bennett's Spanish, verbatim");
});

test("computers: instructional use; closed during speeches unless an approved accommodation requires them (no other exception)", () => {
  assert.doesNotMatch(page, /unless (the|your) teacher authorizes (use|its use)|teacher-authorized instructional or accessibility use|Only when the teacher authorizes it|unless your teacher has told you to use it/);
  assert.match(page, /\["Keep it closed during speeches unless an approved accommodation requires its use\.", "Mantenla cerrada durante los discursos, salvo cuando una adaptación autorizada requiera su uso\."\]/);
  // The mastery check's answer and feedback follow the policy.
  assert.match(page, /\[\["Only when an approved accommodation requires its use", "Solo cuando una adaptación autorizada requiere su uso"\], \["Right\. Approved accommodations always come first\. Otherwise computers stay closed during speeches\."[^\]]*\], 1\]/);
  assert.match(page, /\[\["Never, for any reason", "Nunca, por ningún motivo"\], \["There is one exception: an approved accommodation that requires it\."/);
  assert.match(page, /During live classroom speeches, it stays closed unless an approved accommodation requires its use\./);
  assert.match(classroom.expectations.join(" "), /District computers are for instructional purposes only\. They stay closed during student speeches unless an approved accommodation requires their use\./);
  assert.match(course, /Computadoras: deben permanecer cerradas durante las presentaciones, salvo cuando una adaptación autorizada requiera su uso\./);
  assert.match(unit1, /close them during student speeches unless an approved accommodation requires their use/);
});

test("earbuds: put away all class; accommodation or teacher permission for instruction; never music; always away during speeches and discussions", () => {
  assert.match(page, /At other times in class, earbuds stay put away unless your teacher gives permission for a learning activity, such as listening to a narrated lesson\. That permission never covers music or unrelated media\./);
  assert.match(page, /Ese permiso no autoriza escuchar música ni otros contenidos ajenos a la clase\./);
  assert.match(page, /Close the computer and put earbuds away before a speech, unless an approved accommodation requires them\./);
  const ex = classroom.expectations.join(" ");
  assert.match(ex, /Earbuds and headphones stay put away for the whole class, unless an approved accommodation requires them or the teacher gives permission for an instructional activity/);
  assert.match(ex, /During student speeches and classroom discussions, earbuds and headphones are put away unless an approved accommodation requires them\./);
  assert.match(course, /Audífonos:<\/b> deben permanecer guardados durante toda la clase, excepto cuando sean necesarios para cumplir con una adaptación autorizada o cuando el profesor otorgue permiso para una actividad educativa, como escuchar la narración de una lección\./);
  assert.match(course, /El permiso para utilizar audífonos durante una actividad educativa no autoriza escuchar música ni otros contenidos ajenos a la clase/);
  // Accommodations are always kept (assistive technology note unchanged).
  assert.match(page, /Approved assistive technology, such as hearing aids or devices in an accommodation plan, is always respected and never questioned\./);
  assert.match(classroom.accommodations, /Approved accommodations are always allowed, including during speeches/);
});

test("Course Essentials: Purposeful use of technology, with the self-check question, in English and Spanish", () => {
  assert.match(course, /Purposeful use of technology", "Uso con propósito de la tecnología"/);
  assert.match(course, /Technology is a tool for learning, not a distraction from learning\./);
  for (const s of ["listen to instructional narration;", "practice academic vocabulary and pronunciation;", "watch assigned instructional videos;", "take part in teacher-approved learning activities."]) assert.ok(course.includes(s), s);
  assert.match(course, /Permission does not extend to unrelated videos, music, social media, gaming or other media unrelated to the current classroom task\./);
  assert.match(course, /Is what I am doing helping me accomplish today’s learning objective\?/);
  assert.match(course, /¿Lo que estoy haciendo me ayuda a lograr el objetivo de aprendizaje de hoy\?/);
  assert.ok(course.indexOf("Purposeful use of technology") < course.indexOf("During speeches: the six audience expectations"));
});

test("narration: one earbud reminder per lesson, beside the first playable card control", () => {
  const c = {}; vm.runInNewContext(narration, c); const N = c.SLNarration;
  const st = { id: "concept:u6-x:c01", lang: "en", src: "media/narration/concept/u6-x/c01.en.mp3", state: "ok", playable: true, script: "x" };
  assert.match(N.html(st, { reminder: true }), /<p class="nr-hint"><span aria-hidden="true">🎧<\/span> Use earbuds with teacher permission\.<\/p>/);
  assert.match(N.html(Object.assign({}, st, { lang: "es" }), { lang: "es", reminder: true }), /Usa audífonos con el permiso del profesor\./);
  assert.doesNotMatch(N.html(st), /nr-hint/, "not on every card");
  assert.doesNotMatch(N.html(st, { kind: "mini", reminder: true }), /nr-hint/, "not on small buttons");
  assert.doesNotMatch(N.html(Object.assign({}, st, { state: "missing" }), { reminder: true }), /nr-hint/, "not where nothing can play");
  const learn = read("site/js/learn.js");
  assert.match(learn, /reminder = first === card\.id;/, "once per lesson: only the first card with a playable recording");
});
