// C12 Phase B (Nov 27, 2026): SkillScore engine (site/js/skillscore.js) and question banks (site/data/learn/skills/).
// Every worked example in docs/c12/SKILLSCORE.md is reproduced here exactly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import vm from "node:vm";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const ctx = {}; vm.runInNewContext(read("site/js/skillscore.js"), ctx);
const plain = x => JSON.parse(JSON.stringify(x));
const K = new Proxy(ctx.SLSkill.core, { get: (o, k) => typeof o[k] === "function" ? (...a) => plain(o[k](...a)) : o[k] });
const LESSONS = readdirSync(join(ROOT, "site/data/learn")).filter(f => /^u\d-.*\.json$/.test(f)).map(f => f.replace(/\.json$/, ""));
const BANKS = readdirSync(join(ROOT, "site/data/learn/skills")).filter(f => f.endsWith(".json")).map(f => json("site/data/learn/skills/" + f));

// A small synthetic bank for the worked examples: three essential objectives, tiers 1-3.
const tr = s => ({ en: s, es: s + " (es)" });
const mk = (id, objective, tier) => ({ id, objective, tier, kind: "single", review: "c03", prompt: tr("Q " + id), explain: tr("E " + id),
  options: [{ id: "a", text: tr("right"), correct: true }, { id: "b", text: tr("wrong"), correct: false }] });
const EX = { schema: 1, lesson: "u1-example", version: "0.1.0", status: "draft", review: { en: "draft", es: "draft" }, authors: ["test"],
  objectives: ["o1", "o2", "o3"].map(id => ({ id, essential: true, ...tr("objective " + id) })),
  questions: [mk("q01", "o1", 1), mk("q02", "o2", 1), mk("q03", "o3", 1), mk("q04", "o1", 2), mk("q05", "o2", 2), mk("q06", "o3", 2),
    mk("q07", "o1", 1), mk("q08", "o2", 1), mk("q09", "o1", 3), mk("q10", "o2", 3), mk("q11", "o3", 3), mk("q12", "o1", 1), mk("q13", "o2", 2)] };
// Replays answers [qid, correct] from a fresh record; returns the score after each answer and the final record.
function play(steps, start = K.emptyRecord(), day = "2026-12-01") {
  let rec = K.startRun(start); const scores = [];
  for (const [q, ok] of steps) { const r = K.answer(EX, rec, q, ok, day); rec = r.rec; scores.push(r.score); }
  return { scores, rec };
}

test("SkillScore banks: valid schema, real lessons and cards, bilingual, objective coverage, 12-30 questions", () => {
  assert.deepEqual(K.validateBank(EX, ["u1-example"]), []);
  assert.ok(BANKS.length >= 1);
  for (const B of BANKS) {
    assert.deepEqual(K.validateBank(B, LESSONS), [], B.lesson);
    const L = json(`site/data/learn/${B.lesson}.json`), cards = L.cards.map(c => c.id);
    for (const q of B.questions) {
      assert.ok(cards.includes(q.review), `${B.lesson} ${q.id}: review card ${q.review} exists`);
      const card = L.cards.find(c => c.id === q.review);
      if (q.path === "col") assert.equal(card.path, "col", `${q.id}: a college question reviews a college card`);
    }
    assert.equal(B.status, "draft"); assert.deepEqual(B.review, { en: "draft", es: "draft" });
    // Never the same question as the lesson's own knowledge check (directive §5: avoid repeating identical questions).
    const kc = L.cards.filter(c => c.check).map(c => c.check.prompt.en);
    for (const q of B.questions) assert.ok(!kc.includes(q.prompt.en), q.id + ": differs from the lesson's knowledge check");
  }
  const bad = JSON.parse(JSON.stringify(EX)); bad.questions[0].options[1].correct = true; bad.questions[1].review = "x";
  assert.deepEqual(K.validateBank(bad, ["u1-example"]), ["question q01: single needs exactly one correct option", "question q02: review must name a Guided Learning card (cNN)"]);
});

test("Worked example A: gains by band, a gentle loss, the badge at 80 (SKILLSCORE.md)", () => {
  const { scores, rec } = play([["q01", true], ["q02", true], ["q03", true], ["q04", true], ["q05", true], ["q06", false], ["q06", true], ["q07", true]]);
  assert.deepEqual(scores, [14, 28, 42, 56, 65, 62, 71, 80]);
  assert.equal(rec.badge, "2026-12-01"); assert.equal(rec.advanced, null); assert.equal(rec.best, 80);
});

test("Worked example B: the coverage guard holds the score at 79 until every essential objective is shown", () => {
  const { scores } = play([["q01", true], ["q02", true], ["q04", true], ["q05", true], ["q07", true], ["q08", true], ["q12", true], ["q13", true], ["q03", true]]);
  assert.deepEqual(scores, [14, 28, 42, 56, 65, 74, 79, 79, 88]);
  const s = K.status(EX, play([["q01", true], ["q02", true], ["q04", true], ["q05", true], ["q07", true], ["q08", true], ["q12", true]]).rec, "hs");
  assert.equal(s.cap, 79); assert.deepEqual(s.recommend.map(r => r.objective), ["o3"], "the review points to the missing objective");
});

test("Worked example C: the depth guard (89) and mastery confirmed by 3 in a row at 90+ including tier 3", () => {
  // Without a tier 2+ answer on o3, the score stops at 89.
  const d = play([["q01", true], ["q02", true], ["q03", true], ["q04", true], ["q05", true], ["q07", true], ["q08", true], ["q09", true], ["q10", true], ["q12", true]]);
  assert.deepEqual(d.scores, [14, 28, 42, 56, 65, 74, 83, 88, 89, 89]);
  const m = play([["q01", true], ["q02", true], ["q03", true], ["q04", true], ["q05", true], ["q06", true], ["q07", true], ["q08", true], ["q12", true], ["q13", true], ["q09", true], ["q10", true]]);
  assert.deepEqual(m.scores, [14, 28, 42, 56, 65, 74, 83, 88, 93, 96, 99, 100]);
  assert.equal(m.rec.mastery, "2026-12-01"); assert.equal(m.rec.advanced, "2026-12-01");
  // A wrong answer at 93 (loss 6 at 90+) resets the run; the run restarts only with answers given at 90 or above.
  const w = play([["q01", true], ["q02", true], ["q03", true], ["q04", true], ["q05", true], ["q06", true], ["q07", true], ["q08", true], ["q12", true], ["q13", false], ["q13", true], ["q09", true], ["q10", true]]);
  assert.deepEqual(w.scores.slice(8), [93, 87, 92, 95, 98]);
});

test("Wrong answers step down gently and never below 0; awards are dated once and kept; current and highest differ", () => {
  assert.deepEqual(play([["q01", false]]).scores, [0]);
  assert.deepEqual(play([["q01", true], ["q02", false]]).scores, [14, 11]);
  const a = play([["q01", true], ["q02", true], ["q03", true], ["q04", true], ["q05", true], ["q06", true], ["q07", true]], undefined, "2026-12-01");
  assert.equal(a.scores.at(-1), 83); assert.equal(a.rec.badge, "2026-12-01");
  const b = play([["q08", false], ["q12", false]], a.rec, "2026-12-05");
  assert.deepEqual(b.scores, [79, 76]);
  assert.equal(b.rec.badge, "2026-12-01", "the badge is kept after a lower score"); assert.equal(b.rec.best, 83); assert.equal(b.rec.score, 76);
  const s = K.status(EX, b.rec, "hs"); assert.equal(s.level, "developing"); assert.equal(s.bestLevel, "proficient");
});

test("No credit for repeating a question answered correctly in the same run; two misses on one objective → revisit card", () => {
  let rec = K.startRun(K.emptyRecord()); let r = K.answer(EX, rec, "q01", true, "2026-12-01"); rec = r.rec;
  r = K.answer(EX, rec, "q01", true, "2026-12-01"); assert.equal(r.delta, 0); assert.equal(r.repeat, true);
  rec = K.startRun(K.emptyRecord()); r = K.answer(EX, rec, "q03", false, "2026-12-01"); assert.equal(r.review, null);
  r = K.answer(EX, r.rec, "q06", false, "2026-12-01"); assert.deepEqual(r.review, { objective: "o3", card: "c03" });
});

test("Question order: the practice set covers the essential objectives; no repeat in a run until the bank is used; runs differ", () => {
  for (const B of [EX, ...BANKS]) for (const path of ["hs", "col"]) {
    let rec = K.startRun(K.emptyRecord()); const asked = [];
    const pool = B.questions.filter(q => !q.path || q.path === "all" || q.path === path).length;
    for (let i = 0; i < pool; i++) { const id = K.nextQuestion(B, rec, path); asked.push(id); rec = K.answer(B, rec, id, i % 3 !== 2, "2026-12-01").rec; }
    assert.equal(new Set(asked).size, pool, `${B.lesson} ${path}: every question once before any repeat`);
    // Updated (C12 fix): essential objectives are per pathway (a college objective is essential on the college pathway only).
    const ess = RAW.essentials(B, path);
    const objs = new Set(asked.slice(0, ess.length).map(id => B.questions.find(q => q.id === id).objective));
    for (const o of ess) assert.ok(objs.has(o.id), `${B.lesson} ${path}: practice set covers ${o.id}`);
    if (path === "hs") assert.ok(asked.every(id => B.questions.find(q => q.id === id).path !== "col"), "college questions only on the college pathway");
  }
  const first = n => { let rec = K.emptyRecord(); for (let i = 0; i < n; i++) rec = K.startRun(rec); return K.nextQuestion(BANKS[0], rec, "hs"); };
  assert.ok(new Set([1, 2, 3, 4, 5, 6].map(first)).size > 1, "different runs start differently");
  assert.equal(first(3), first(3), "deterministic");
});

test("Records keep ids and dates only; malformed values are dropped; multi-select needs exactly the right set", () => {
  const r = K.readRecord({ score: 250, best: "x", badge: "yesterday", seen: ["q01", "My answer was B", 7], right: ["q01", "q01"], name: "Ana", run: { asked: ["q02", "hello"], inRow: 2 } });
  assert.equal(r.score, 0); assert.equal(r.badge, null); assert.deepEqual(r.seen, ["q01"]); assert.deepEqual(r.right, ["q01"]);
  assert.equal(r.name, undefined); assert.deepEqual(r.run.asked, ["q02"]);
  const q = BANKS[0].questions.find(x => x.kind === "multi");
  const right = q.options.filter(o => o.correct).map(o => o.id);
  assert.equal(K.isRight(q, right), true); assert.equal(K.isRight(q, right.slice(1)), false); assert.equal(K.isRight(q, [...right, "d"]), false);
});

test("SkillScore is concept practice: no timers, no grades, no answers stored; supports never change the score", () => {
  const src = read("site/js/skillscore.js");
  assert.doesNotMatch(src, /setTimeout|setInterval|Date\.now|leaderboard/i);
  // The pure core never touches storage; the interface stores one key, speakup-skill-v1, and nothing else.
  const coreSrc = src.slice(0, src.indexOf("the student interface"));
  assert.doesNotMatch(coreSrc, /localStorage/);
  assert.deepEqual([...src.matchAll(/localStorage\.(?:setItem|getItem|removeItem)\(([^,)]+)/g)].map(m => m[1]), ["KEY", "KEY"]);
  assert.match(src, /var KEY = "speakup-skill-v1"/);
  assert.match(src, /never a grade/);
  assert.equal(ctx.SLSkill.core.answer.length, 5, "answer(bank, record, question, correct, day): no support, language or narration input exists");
});

test("production: draft SkillScore banks and the draft lesson-badge list never reach the deployed site", async () => {
  const { buildProduction, verifyArtifact } = await import("./tools/learn-prod-filter.mjs");
  const T = mkdtempSync(join(tmpdir(), "c12-prod-"));
  try {
    const { report, problems } = buildProduction(join(ROOT, "site"), join(T, "out"));
    assert.deepEqual(problems, []);
    assert.ok(!existsSync(join(T, "out/data/learn/skills")) && !existsSync(join(T, "out/data/lesson-badges.json")));
    assert.ok(report.files.includes("data/learn/skills/u1-respectful-audience.json") && report.files.includes("data/lesson-badges.json"));
    writeFileSync(join(T, "out/data/lesson-badges.json"), JSON.stringify({ status: "draft" }));
    assert.ok(verifyArtifact(join(T, "out")).includes("data/lesson-badges.json is not approved"), "the check catches one put back by hand");
  } finally { rmSync(T, { recursive: true, force: true }); }
  assert.ok(existsSync(join(ROOT, "site/data/learn/skills/u1-respectful-audience.json")), "the source is untouched");
});

// ---- C12 Phase B fix (Nov 27, 2026): bank exhaustion, fresh rounds, pathways, attainability (Mr. Bennett's G3 request) ----
const ctx2 = {}; vm.runInNewContext(read("site/js/skillscore.js"), ctx2); const RAW = ctx2.SLSkill.core;
function simulate(B, path, wrongEvery, rounds) {
  // A student who answers correctly except every Nth question; returns the score trail and per-round summaries.
  let rec = RAW.emptyRecord(), trail = [], n = 0, out = [];
  for (let r = 0; r < rounds; r++) {
    rec = RAW.startRun(rec, path);
    for (let q = RAW.nextQuestion(B, rec, path); q; q = RAW.nextQuestion(B, rec, path)) {
      n++; const right = !(wrongEvery && n % wrongEvery === 0);
      const res = RAW.answer(B, rec, q, right, "2026-12-01");
      if (right && !res.repeat) assert.ok(res.delta > 0 || res.score === 100 || res.score === res.cap, `${B.lesson} ${path}: a correct answer always moves the score unless a guard holds it (${res.score}/${res.cap})`);
      rec = res.rec; trail.push(res.score);
    }
    // Updated (Phase C, Nov 27): each pathway has its own proficiency track (RAW.track); the top-level fields are the
    // high school track. Read the simulated pathway's track.
    const t = RAW.track(B, rec, path); out.push({ round: r + 1, score: t.score, best: t.best });
  }
  return { rec, t: RAW.track(B, rec, path), trail, out };
}

test("Exhaustion fix: ChatGPT's case (99 → miss → 93 after the bank is used up) now recovers through a fresh round", () => {
  // Old behavior: the round kept re-asking questions already answered correctly in it, for no credit, so 93 never moved.
  let rec = RAW.startRun(RAW.emptyRecord(), "hs");
  // Answer everything except q11 correctly (keeps mastery out of reach: no tier 3 in a row at 90+ from q09/q10 alone, see C).
  for (let q = RAW.nextQuestion(EX, rec, "hs"), i = 0; q; q = RAW.nextQuestion(EX, rec, "hs"), i++) rec = RAW.answer(EX, rec, q, q !== "q11" && i < 12, "2026-12-01").rec;
  assert.equal(RAW.nextQuestion(EX, rec, "hs"), null, "the round is complete: no question is re-asked in it");
  assert.equal(RAW.status(EX, rec, "hs").roundDone, true);
  const before = rec.score; assert.ok(before >= 80, "proficient before the fresh round: " + before);
  rec = RAW.startRun(rec, "hs");
  // Updated (Phase C): a fresh round now asks first what still lacks evidence (here q11, missed before), so answer until
  // the first question that was answered correctly in an earlier round.
  let r; for (let q = RAW.nextQuestion(EX, rec, "hs"); q; q = RAW.nextQuestion(EX, rec, "hs")) { r = RAW.answer(EX, rec, q, true, "2026-12-02"); if (r.earlier) break; rec = r.rec; }
  assert.ok(r.earlier && (r.delta > 0 || r.score === r.cap), "a question answered correctly in an earlier round earns review credit");
  const half = Math.ceil(RAW.CONFIG.gain.filter(g => RAW.track(EX, rec, "hs").score >= g[0]).at(-1)[1] * 0.5);
  assert.ok(r.delta <= half, "review credit is at most half the band's gain, rounded up (a guard may hold it lower)");
  // The exact case ChatGPT reported: 99 after using up the bank, one miss → 93, then only correct answers.
  let c = RAW.readRecord({ score: 99, best: 99, badge: "2026-11-30", advanced: "2026-11-30", seen: EX.questions.map(q => q.id), right: EX.questions.map(q => q.id), runs: 1,
    run: { asked: EX.questions.map(q => q.id).slice(0, 12), right: EX.questions.map(q => q.id).slice(0, 12), inRow: 0, path: "hs", recent: [true, true, true, true, true] } });
  c = RAW.answer(EX, c, "q13", false, "2026-12-01").rec; assert.equal(c.score, 93);
  assert.equal(RAW.nextQuestion(EX, c, "hs"), null, "the round is complete");
  c = RAW.startRun(c, "hs"); const trail = [];
  for (let q = RAW.nextQuestion(EX, c, "hs"); q && trail.length < 25; q = RAW.nextQuestion(EX, c, "hs")) { const x = RAW.answer(EX, c, q, true, "2026-12-01"); c = x.rec; trail.push(x.score); }
  assert.ok(trail[0] > 93, "the first correct answer in the fresh round moves the score: " + trail[0]);
  assert.equal(c.score, 100, "and Conceptual Mastery is reachable again: " + trail.join(", "));
  assert.equal(c.badge, "2026-11-30", "earned results are kept");
  const s = simulate(EX, "hs", 0, 3); assert.equal(s.rec.score, 100, "a consistently correct student reaches Conceptual Mastery");
});

test("Every bank, both pathways: proficiency, Advanced and Conceptual Mastery are attainable; no student is stuck", () => {
  for (const B of BANKS) for (const path of ["hs", "col"]) {
    const perfect = simulate(B, path, 0, 2);
    assert.equal(perfect.out[0].best >= 90, true, `${B.lesson} ${path}: a perfect first round reaches Advanced (${perfect.out[0].best})`);
    assert.equal(perfect.t.mastery !== null, true, `${B.lesson} ${path}: Conceptual Mastery within two rounds`);
    for (const every of [3, 4, 6]) {
      const s = simulate(B, path, every, 8);
      assert.ok(s.t.badge, `${B.lesson} ${path}: a student missing 1 in ${every} earns the badge`);
      assert.ok(s.t.best >= 90, `${B.lesson} ${path}: and reaches Advanced (${s.t.best})`);
      assert.ok(Math.max(...s.out.slice(1).map(o => o.score)) >= s.out[0].score - 6, `${B.lesson} ${path}: fresh rounds keep the score moving`);
    }
    // Guessing: a student right only 1 time in 3 (chance on 3-4 options) never earns the badge, even over four rounds.
    let g = RAW.emptyRecord(), n = 0;
    for (let r = 0; r < 4; r++) { g = RAW.startRun(g, path); for (let q = RAW.nextQuestion(B, g, path); q; q = RAW.nextQuestion(B, g, path)) g = RAW.answer(B, g, q, ++n % 3 === 0, "2026-12-01").rec; }
    assert.ok(RAW.track(B, g, path).best < 80, `${B.lesson} ${path}: a chance-level guesser did not earn the badge in this simulation (${RAW.track(B, g, path).best})`);
  }
});

test("Mastery rests on distinct questions; option order is shuffled per round; review credit can't jump past a guard", () => {
  for (const B of BANKS) {
    let rec = RAW.startRun(RAW.emptyRecord(), "hs"), lastThree = [];
    for (let q = RAW.nextQuestion(B, rec, "hs"); q && !rec.mastery; q = RAW.nextQuestion(B, rec, "hs")) { const res = RAW.answer(B, rec, q, true, "2026-12-01"); rec = res.rec; lastThree = [...lastThree, q].slice(-3); }
    assert.ok(rec.mastery, B.lesson); assert.equal(new Set(lastThree).size, 3, B.lesson + ": the three confirming answers are different questions");
    for (const q of B.questions) {
      const a = RAW.optionOrder(B, { runs: 1 }, q.id), b = RAW.optionOrder(B, { runs: 2 }, q.id);
      assert.deepEqual([...a].sort(), q.options.map(o => o.id).sort(), "a permutation of the options");
      assert.deepEqual(a, RAW.optionOrder(B, { runs: 1 }, q.id), "deterministic");
      if (q.options.length >= 4) assert.ok(JSON.stringify(a) !== JSON.stringify(b) || JSON.stringify(RAW.optionOrder(B, { runs: 3 }, q.id)) !== JSON.stringify(a), B.lesson + " " + q.id + ": order changes between rounds");
    }
  }
});

test("Pathways: college objectives are required on the college pathway only; switching pathway starts a new round and keeps evidence", () => {
  const B = BANKS.find(b => b.lesson === "u1-respectful-audience");
  const col = B.objectives.filter(o => o.path === "col").map(o => o.id);
  assert.ok(col.length >= 1, "the sample bank has a college objective");
  // A college student who never answers the college objective is held at 79; a high school student is not.
  const noCol = path => { let rec = RAW.startRun(RAW.emptyRecord(), path); for (let q = RAW.nextQuestion(B, rec, path); q; q = RAW.nextQuestion(B, rec, path)) { const qq = B.questions.find(x => x.id === q); rec = RAW.answer(B, rec, q, !col.includes(qq.objective), "2026-12-01").rec; } return rec; };
  assert.ok(noCol("col").best <= 79, "college: the college objective must be shown to pass 79");
  assert.ok(noCol("hs").best >= 90, "high school: college questions never appear and aren't required");
  // Switching: a high school round, then the college pathway. The score, evidence and badge carry over; the new round's cap
  // applies the college objectives.
  let rec = simulate(B, "hs", 0, 1).rec; const hsBest = rec.best;
  rec = RAW.startRun(rec, "col"); assert.equal(rec.run.path, "col"); assert.equal(rec.best, hsBest); assert.ok(rec.badge);
  assert.ok(RAW.cap(B, rec) <= 79, "on the college pathway the cap now asks for the college objective");
  const st = RAW.status(B, rec, "col"); assert.ok(st.recommend.some(r => col.includes(r.objective)), "and recommends it");
  // Language never enters the record (one record per lesson for English and Spanish).
  assert.ok(!JSON.stringify(rec).match(/"(en|es|lang|language)"/));
});

// G1 requirement: "Avoid questions that can be answered correctly simply by identifying the longest or most detailed response."
// Updated (Phase C, Nov 27; Mr. Bennett: review the shortest-answer pattern too, and don't edit questions just to meet a
// number): for single-answer questions the correct option's length rank must not be a shortcut in either direction:
// the unique longest in at most 35% and the unique shortest in at most 35% of a bank (about 25% is expected with no cue).
// The rank distribution is reported in docs/c12/QUESTION_BANKS.md for human review; these limits only catch a strong cue.
test("Answer length is not a cue: correct option is rarely the unique longest or shortest", () => {
  for (const B of BANKS) {
    const singles = B.questions.filter(q => q.kind === "single");
    let longest = 0, shortest = 0;
    for (const q of singles) {
      const L = q.options.map(o => o.text.en.length), c = q.options.find(o => o.correct).text.en.length;
      if (c === Math.max(...L) && L.filter(x => x === c).length === 1) longest++;
      if (c === Math.min(...L) && L.filter(x => x === c).length === 1) shortest++;
    }
    assert.ok(longest / singles.length <= 0.35, `${B.lesson}: correct is the unique longest in ${longest}/${singles.length}`);
    assert.ok(shortest / singles.length <= 0.35, `${B.lesson}: correct is the unique shortest in ${shortest}/${singles.length}`);
  }
});

// Instructor-readable report (G1): docs/c12/QUESTION_BANKS.md is generated from the banks and must match them.
test("The question bank and objective-alignment report is current (node tests/tools/skill-report.mjs)", () => {
  const out = execFileSync("node", [join(ROOT, "tests/tools/skill-report.mjs")], { cwd: ROOT, encoding: "utf8" });
  assert.equal(out, read("docs/c12/QUESTION_BANKS.md"), "regenerate: node tests/tools/skill-report.mjs > docs/c12/QUESTION_BANKS.md");
  for (const B of BANKS) assert.ok(out.includes("`" + B.lesson + "`") && B.questions.every(q => out.includes(q.prompt.en)), B.lesson);
});

// ---- C12 Phase C (Nov 27, 2026): pathway proficiency (ChatGPT's review: high school 100 → college still showed 100) ----
function climbHS(B, target) {
  // A high school student answering correctly until the high school track reaches the target (80, 90 or 100).
  let rec = RAW.emptyRecord();
  for (let r = 0; r < 4 && RAW.track(B, rec, "hs").score < target; r++) {
    rec = RAW.startRun(rec, "hs");
    for (let q = RAW.nextQuestion(B, rec, "hs"); q && RAW.track(B, rec, "hs").score < target; q = RAW.nextQuestion(B, rec, "hs")) rec = RAW.answer(B, rec, q, true, "2026-12-01").rec;
  }
  return rec;
}
test("Pathway switch at 80, 90 and 100: high school results are kept; the college pathway needs its own evidence; shared objectives are not repeated", () => {
  for (const B of BANKS) for (const target of [80, 90, 100]) {
    const hs = climbHS(B, target), H = RAW.track(B, hs, "hs");
    assert.ok(H.score >= target && H.badge, `${B.lesson}: high school reached ${target}`);
    // Switch to college: the college objective has no evidence yet, so the college score is held at 79 (not 100).
    let rec = RAW.startRun(hs, "col"), s = RAW.status(B, rec, "col");
    assert.equal(s.score, 79, `${B.lesson} @${target}: college score is held at 79 until the college objective is shown`);
    assert.equal(s.badge, null); assert.ok(s.hsKept && s.hsKept.badge === H.badge, `${B.lesson} @${target}: the high school badge is kept and reported`);
    assert.deepEqual(RAW.track(B, rec, "hs"), H, `${B.lesson} @${target}: switching changes nothing on the high school track`);
    // The college round asks the college objective first, not the shared ones already shown.
    const colQ = new Set(B.questions.filter(q => q.path === "col").map(q => q.id));
    const first = RAW.nextQuestion(B, rec, "col"); assert.ok(colQ.has(first), `${B.lesson} @${target}: first college question ${first} targets the college objective`);
    let n = 0;
    for (let q = RAW.nextQuestion(B, rec, "col"); q && !RAW.track(B, rec, "col").badge; q = RAW.nextQuestion(B, rec, "col")) { rec = RAW.answer(B, rec, q, true, "2026-12-02").rec; n++; }
    const C = RAW.track(B, rec, "col");
    assert.ok(C.badge && n <= 4, `${B.lesson} @${target}: college proficiency after ${n} answers (no re-proving of shared objectives)`);
    assert.equal(RAW.track(B, rec, "hs").badge, H.badge, "the original high school badge date is unchanged");
    // College 100 still needs its own confirmation: 3 in a row at 90+, one of them tier 3, in a college round.
    for (let r = 0; r < 3 && !RAW.track(B, rec, "col").mastery; r++) { rec = RAW.startRun(rec, "col"); for (let q = RAW.nextQuestion(B, rec, "col"); q && !RAW.track(B, rec, "col").mastery; q = RAW.nextQuestion(B, rec, "col")) rec = RAW.answer(B, rec, q, true, "2026-12-03").rec; }
    assert.ok(RAW.track(B, rec, "col").mastery, `${B.lesson} @${target}: college Conceptual Mastery is reachable`);
  }
});
test("Pathway: college progress counts for high school (its requirements are a subset); a stored record round-trips", () => {
  const B = BANKS.find(b => b.lesson === "u1-respectful-audience");
  let rec = RAW.emptyRecord();
  for (let r = 0; r < 2; r++) { rec = RAW.startRun(rec, "col"); for (let q = RAW.nextQuestion(B, rec, "col"); q; q = RAW.nextQuestion(B, rec, "col")) rec = RAW.answer(B, rec, q, true, "2026-12-01").rec; }
  const C = RAW.track(B, rec, "col"), H = RAW.track(B, rec, "hs");
  assert.ok(C.mastery && H.mastery === C.mastery && H.score === C.score, "a college student's evidence also shows high school proficiency");
  const back = RAW.readRecord(JSON.parse(JSON.stringify(rec)));
  assert.deepEqual(RAW.track(B, back, "col"), C); assert.ok(!JSON.stringify(back).includes("lang"));
});

// Guessing (Mr. Bennett, Nov 27: don't call it impossible; show that the framework discourages it). 1,000 simulated
// students per bank and pathway pick uniformly at random (multi-answer: a random non-empty subset) for 4 full rounds
// (about 60-75 answers). Measured with the provisionally approved constants: 0.5%-3.4% reach 80 with a below-80 loss of
// 5, and 5%-14% with the current loss of 3 (docs/c12/SKILLSCORE.md, "Guessing"); none reaches Conceptual Mastery.
function guessers(CFG, B, path, N = 1000) {
  const ctx = {}; vm.runInNewContext(read("site/js/skillscore.js"), ctx); const E = ctx.SLSkill.core; Object.assign(E.CONFIG, CFG);
  let seed = 12345; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  let badge = 0, mastery = 0, sum = 0;
  for (let i = 0; i < N; i++) {
    let rec = E.emptyRecord();
    for (let r = 0; r < 4; r++) { rec = E.startRun(rec, path); for (let q = E.nextQuestion(B, rec, path); q; q = E.nextQuestion(B, rec, path)) {
      const Q = B.questions.find(x => x.id === q), n = Q.options.length;
      rec = E.answer(B, rec, q, Q.kind === "single" ? rnd() < 1 / n : rnd() < 1 / (2 ** n - 1), "2026-12-01").rec; } }
    const t = E.track(B, rec, path); sum += t.best; if (t.badge) badge++; if (t.mastery) mastery++;
  }
  return { badge: badge / N, mastery, mean: sum / N };
}
test("Random guessing is discouraged: a small share of simulated guessers reach 80 after four full rounds; none reaches Conceptual Mastery", () => {
  for (const B of BANKS) for (const path of ["hs", "col"]) {
    const g = guessers({}, B, path);
    assert.ok(g.badge <= 0.15 && g.mastery === 0 && g.mean < 70, `${B.lesson} ${path}: ${JSON.stringify(g)}`);
    // The option offered to Mr. Bennett (below-80 loss 3 -> 5) cuts it to a few percent (not applied; G3 decision).
    const h = guessers({ loss: [[0, 5], [80, 5], [90, 6]] }, B, path);
    assert.ok(h.badge <= 0.04 && h.mastery === 0, `${B.lesson} ${path} with loss 5: ${JSON.stringify(h)}`);
  }
});
