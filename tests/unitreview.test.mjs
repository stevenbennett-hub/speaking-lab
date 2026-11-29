// C12 Phase C (Nov 27, 2026): Unit 1 Review (site/js/unitreview.js, site/data/learn/review/u1.json).
// Six sections; a practice quiz from its own bilingual pool (separate from the SkillScore banks and from the private
// formal assessment, which is never in this repository); a personalized study plan; Communication Essentials =
// proficiency in every Unit 1 lesson on the student's pathway + at least 80% on the practice quiz. Practice, never a grade.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const ctx = {}; vm.runInNewContext(read("site/js/unitreview.js"), ctx); const U = ctx.SLUnitReview.core;
const sk = {}; vm.runInNewContext(read("site/js/skillscore.js"), sk); const S = sk.SLSkill.core;
const R = json("site/data/learn/review/u1.json");
const J = x => JSON.parse(JSON.stringify(x)); // values from the vm context compare by content
const LESSONS = readdirSync(join(ROOT, "site/data/learn")).filter(f => /^u\d-.*\.json$/.test(f)).map(f => f.slice(0, -5));
const BANKS = readdirSync(join(ROOT, "site/data/learn/skills")).map(f => json("site/data/learn/skills/" + f));

test("Unit 1 Review data: valid, draft, bilingual, seven lessons, cards exist, journey script prepared (not recorded)", () => {
  assert.deepEqual(J(U.validate(R, LESSONS)), []);
  assert.equal(R.status, "draft"); assert.deepEqual(R.review, { en: "draft", es: "draft" });
  assert.equal(R.lessons.length, 7);
  assert.equal(R.journey.paragraphs.length, 8); assert.ok(R.journey.script.lines.length === 9 && /Nothing is recorded/.test(R.journey.script.note));
  const cards = l => json(`site/data/learn/${l}.json`).cards.map(c => c.id);
  for (const q of R.quiz.pool) assert.ok(cards(q.review.lesson).includes(q.review.card), q.id);
  for (const s of R.connections) for (const st of s.steps) { for (const r of st.review) assert.ok(cards(r.lesson).includes(r.card), s.id); assert.ok(st.skills.length >= 1); }
  assert.ok(R.connections.every(s => new Set(s.steps.flatMap(st => st.skills)).size >= 2), "each scenario applies several lessons' skills together");
});

test("Quiz pool: separate from the SkillScore banks and knowledge checks; covers every lesson; answer length is not a cue", () => {
  const bankPrompts = new Set(BANKS.flatMap(B => B.questions.map(q => q.prompt.en)));
  const checks = new Set(LESSONS.flatMap(l => json(`site/data/learn/${l}.json`).cards.filter(c => c.check).map(c => c.check.prompt && c.check.prompt.en)));
  for (const q of R.quiz.pool) { assert.ok(!bankPrompts.has(q.prompt.en) && !checks.has(q.prompt.en), q.id + " repeats a bank or check question"); }
  for (const l of R.lessons) assert.ok(R.quiz.pool.filter(q => q.lesson === l && !q.path).length >= R.quiz.perLesson, l);
  let longest = 0, shortest = 0;
  for (const q of R.quiz.pool) { const L = q.options.map(o => o.text.en.length), c = q.options.find(o => o.correct).text.en.length;
    if (c === Math.max(...L) && L.filter(x => x === c).length === 1) longest++; if (c === Math.min(...L) && L.filter(x => x === c).length === 1) shortest++; }
  assert.ok(longest / R.quiz.pool.length <= 0.35 && shortest / R.quiz.pool.length <= 0.35, `longest ${longest}, shortest ${shortest} of ${R.quiz.pool.length}`);
  // The classroom technology policy: no item allows earbuds or open computers during speeches without an accommodation.
  for (const q of R.quiz.pool) for (const o of q.options) if (o.correct) assert.doesNotMatch(o.text.en, /earbud.*(in|use)|open your (own )?laptop/i, q.id);
});

test("Quiz selection: 25 questions, every lesson represented, college items only on the college pathway, new set each attempt", () => {
  for (const path of ["hs", "col"]) {
    const a = U.pickQuiz(R, path, 1), b = U.pickQuiz(R, path, 2), Q = Object.fromEntries(R.quiz.pool.map(q => [q.id, q]));
    assert.equal(a.length, 25); assert.equal(new Set(a).size, 25);
    for (const l of R.lessons) assert.ok(a.filter(id => Q[id].lesson === l).length >= 3, `${path}: ${l}`);
    if (path === "hs") assert.ok(a.every(id => !Q[id].path));
    assert.notDeepEqual(J(a), J(b), "a new attempt draws a different set or order"); assert.deepEqual(J(a), J(U.pickQuiz(R, path, 1)), "deterministic");
  }
});

test("Grading, record and Communication Essentials (lessons proficient on this pathway AND quiz >= 80%)", () => {
  const ids = U.pickQuiz(R, "hs", 1), Q = Object.fromEntries(R.quiz.pool.map(q => [q.id, q]));
  const all = Object.fromEntries(ids.map(id => [id, Q[id].options.find(o => o.correct).id]));
  const some = { ...all }; ids.slice(0, 6).forEach(id => { some[id] = Q[id].options.find(o => !o.correct).id; });
  const g1 = U.grade(R, ids, some); assert.deepEqual([g1.right, g1.total, g1.pct, g1.missed.length], [19, 25, 76, 6]);
  let u = U.recordAttempt(U.emptyUnit(), g1, "2026-12-01"); assert.deepEqual([u.attempts, u.best, u.last.pct], [1, 76, 76]);
  assert.ok(Object.keys(u).every(k => ["best", "attempts", "last", "achieved"].includes(k)) && u.last.missed.every(x => /^p\d\d$/.test(x)), "numbers, dates and ids only");
  const tracks = Object.fromEntries(R.lessons.map(l => [l, { badge: "2026-11-30" }]));
  assert.equal(U.achievement(R, tracks, u).earned, false, "76% is below the goal");
  u = U.recordAttempt(u, U.grade(R, ids, all), "2026-12-02"); assert.equal(u.best, 100);
  assert.equal(U.achievement(R, tracks, u).earned, true);
  const missing = { ...tracks, "u1-speech-anxiety": { badge: null } };
  const a = U.achievement(R, missing, u); assert.equal(a.earned, false); assert.deepEqual(J(a.lessonsNeeded), ["u1-speech-anxiety"]);
  assert.deepEqual(J(U.readUnit(J(u))), J(u));
});

test("Communication Essentials uses each pathway's proficiency: a high school badge doesn't count for college until the college objective is shown", () => {
  const B = BANKS.find(b => b.lesson === "u1-respectful-audience");
  let rec = S.emptyRecord();
  for (let r = 0; r < 2; r++) { rec = S.startRun(rec, "hs"); for (let q = S.nextQuestion(B, rec, "hs"); q; q = S.nextQuestion(B, rec, "hs")) rec = S.answer(B, rec, q, true, "2026-12-01").rec; }
  assert.ok(S.status(B, rec, "hs").badge && !S.status(B, rec, "col").badge);
});

test("Study plan: lessons below proficiency first, with their suggested cards and the cards behind missed quiz questions", () => {
  const info = Object.fromEntries(R.lessons.map(l => [l, { badge: "2026-11-30", score: 85, started: true, cards: [] }]));
  info["u1-speech-anxiety"] = { badge: null, score: 62, started: true, cards: ["c04"] };
  const miss = R.quiz.pool.find(q => q.lesson === "u1-ethical-communication" && !q.path);
  const plan = U.studyPlan(R, info, { best: 70, attempts: 1, last: { date: "2026-12-01", pct: 70, missed: [miss.id] }, achieved: null });
  assert.equal(plan[0].lesson, "u1-speech-anxiety"); assert.deepEqual(J(plan[0].cards), ["c04"]);
  const e = plan.find(p => p.lesson === "u1-ethical-communication"); assert.ok(e && e.cards.includes(miss.review.card));
  assert.equal(plan.length, 2, "proficient lessons with no misses are left out");
});

test("Wiring: route #/review, Begin Unit Review opens it, journey shows Communication Essentials; the review data never deploys", () => {
  const js = read("site/js/unitreview.js"), skj = read("site/js/skillscore.js");
  assert.match(js, /X\.addRoute\("review"/); assert.match(skj, /href="#\/review\/u' \+ unitN/); assert.match(skj, /Communication Essentials earned/);
  assert.doesNotMatch(js, /localStorage\.setItem\((?!KEY)/, "writes only its own key");
  assert.match(read("tests/tools/learn-prod-filter.mjs"), /data\/learn\/review\//);
  const G = json("site/data/lesson-badges.json"); const UA = G.unitAchievements.find(x => x.id === "communication-essentials");
  assert.deepEqual(UA.requires, { lessons: "all", quiz: 80 }); assert.match(UA.note.en, /not a formal assessment grade and not a speaking-performance result/);
  // Formal assessment materials are never in this repository.
  const walk = d => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (["node_modules", ".git"].includes(e.name) ? [] : walk(join(d, e.name))) : [join(d, e.name)]);
  for (const f of [...walk("site"), ...walk("docs"), ...walk("tests")]) {
    assert.doesNotMatch(f, /formal[-_ ]?(assessment|bank|test)|answer[-_ ]?key/i, f);
    if (/\.(json|md|html|js|mjs)$/.test(f) && !f.endsWith("unitreview.test.mjs")) assert.doesNotMatch(read(f), /FORMAL-ASSESSMENT-PRIVATE/, f + " contains a formal-assessment marker");
  }
});

// ---- Phase C review (ChatGPT, Nov 27): separate pathway results, college coverage, pathway switch mid-quiz ----
test("Practice quiz results are kept per pathway; an earlier single record reads as the high school record", () => {
  const old = { best: 84, attempts: 2, last: { date: "2026-12-01", pct: 84, missed: ["p03"] }, achieved: "2026-12-01" };
  const U1 = J(U.readUnits(old)); assert.equal(U1.hs.best, 84); assert.equal(U1.col.best, 0); assert.equal(U1.col.achieved, null);
  const both = J(U.readUnits({ hs: old, col: { best: 60, attempts: 1, last: null, achieved: null } })); assert.deepEqual([both.hs.best, both.col.best], [84, 60]);
  // Communication Essentials is judged per pathway: the high school record never earns it for the college pathway.
  const tracks = Object.fromEntries(R.lessons.map(l => [l, { badge: "2026-11-30" }]));
  assert.equal(U.achievement(R, tracks, both.hs).earned, true); assert.equal(U.achievement(R, tracks, both.col).earned, false);
});
test("College practice quizzes include every lesson's college-objective item; high school quizzes include none", () => {
  const Q = Object.fromEntries(R.quiz.pool.map(q => [q.id, q])), colItems = R.quiz.pool.filter(q => q.path === "col");
  assert.equal(colItems.length, 7);
  for (let at = 1; at <= 5; at++) {
    const c = U.pickQuiz(R, "col", at); assert.equal(c.length, 25);
    for (const q of colItems) assert.ok(c.includes(q.id), `attempt ${at}: ${q.id} (${q.lesson}) missing from the college quiz`);
    for (const l of R.lessons) assert.ok(c.filter(id => Q[id].lesson === l).length >= 3);
    assert.ok(U.pickQuiz(R, "hs", at).every(id => !Q[id].path));
  }
});
test("Wiring: a quiz is bound to its pathway; switching pathway mid-quiz sets it aside and records nothing", () => {
  const js = read("site/js/unitreview.js");
  assert.match(js, /path: path\(\), ids: pickQuiz/); assert.match(js, /if \(Z\.path !== path\(\)\) \{ ST\.quiz = null;/); assert.match(js, /putUnit\(u, Z\.path\)/);
});
test("Remember the Journey: the narrator version stays the fallback; the character version is a draft the page never shows", () => {
  const cd = R.journey.characterDraft; assert.ok(cd && /not shown to students/.test(cd.status) && cd.lines.length >= 8);
  assert.ok(cd.lines.every(l => ["Jordan", "Maya"].includes(l.speaker) && l.text.en && l.text.es));
  assert.equal(R.journey.paragraphs.length, 8, "the narrator journey is unchanged");
  assert.doesNotMatch(read("site/js/unitreview.js"), /characterDraft/, "not rendered until approved");
});
