// Concept lessons (Learn Today's Concept), slice L1: the content schema, its validator, the manifest, objective checks,
// the daily stage model, the progress model and narration identifiers (site/js/learn.js, CONTENT_SCHEMA.md).
// The core runs here exactly as in the browser; real dates come from the existing schedule engine and the page's weekPlan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { C, ROOT, SITE, LEARN_DIR, EXAMPLES, context, narrationData, lessonFiles, readJson, lessons, keyDates, SEMS, GROUPS } from "./tools/learn-lib.mjs";

const clone = x => JSON.parse(JSON.stringify(x));
const EX = readJson(join(EXAMPLES, "u6-understanding-persuasion.example.json"));
const EX_OC = readJson(join(EXAMPLES, "objective-checks.example.json"));
const EX_N = readJson(join(EXAMPLES, "narration.example.json"));
const ctx = context();
const check = (L, extra) => C.validateLesson(L, Object.assign({}, ctx, { file: L.id }, extra || {}));
const has = (list, re) => list.some(x => re.test(x));
const card = (L, id) => L.cards.find(c => c.id === id);
/** A minimal valid draft lesson with n concept cards (plus intro), used for counting rules. */
function small(n) {
  const L = clone(EX); delete L.reviewPlan; L.cards = [clone(card(EX, "c01"))];
  for (let i = 0; i < n - 1; i++) { const c = clone(card(EX, "c03")); delete c.image; c.id = "c" + String(i + 2).padStart(2, "0"); L.cards.push(c); }
  return L;
}

test("the example lesson, objective checks and narration list pass the validator with no errors or warnings", () => {
  const r = check(EX);
  assert.deepEqual(r.errors, []); assert.deepEqual(r.warnings, []);
  const o = C.validateObjectiveChecks(EX_OC, ctx); assert.deepEqual(o.errors, []); assert.deepEqual(o.warnings, []);
  const n = C.validateNarration(EX_N, narrationData({ [EX.id]: EX }, EX_OC, EX_N), {}); assert.deepEqual(n.errors, []); assert.deepEqual(n.warnings, []);
  assert.equal(EX.status, "placeholder", "the example is placeholder content");
  // The refinements: every card has sourceIds; every link has a bilingual why.
  for (const c of EX.cards) assert.ok(c.sourceIds && c.sourceIds.length, c.id);
  for (const l of [...EX.apply, ...EX.cards.flatMap(c => c.links || [])]) assert.ok(l.why && l.why.en && l.why.es);
});

test("the repository's manifest holds exactly the approved placements; lesson data files are valid", () => {
  const M = readJson(join(LEARN_DIR, "index.json"));
  assert.deepEqual(C.validateManifest(M, ctx).errors, []);
  assert.deepEqual(M.placements.map(p => `${p.lesson}@${p.key}:${p.kind}:${p.order}`), [
    "u6-understanding-persuasion@w13d1:initial:1", "u6-ethos-pathos-logos@w13d1:initial:2",
    "u2-credible-sources@w03d4:initial:1", "u2-credible-sources@w13d4:review:1",
    // Updated (C2.1): authorized by Mr. Bennett on Nov 25, 2026.
    "u1-respectful-audience@w01d1:initial:1",
    // Updated (C2.2): authorized by Mr. Bennett on Nov 25, 2026.
    "u1-transactional-communication@w01d2:initial:1", "u1-communication-barriers@w01d3:initial:1",
    // Updated (Unit 1 completion, C2.3–C2.6): authorized by Mr. Bennett on Nov 25, 2026.
    "u1-speech-anxiety@w01d4:initial:1", "u1-delivery-fundamentals@w01d5:initial:1", "u1-ethical-communication@w02d1:initial:1", "u1-keyword-rehearsal@w02d2:initial:1",
    // Updated (C3): Unit 2, placed as drafts for instructor review as Mr. Bennett directed.
    "u2-audience-analysis@w03d1:initial:1", "u2-listening-peer-feedback@w03d2:initial:1", "u2-topic-and-purpose@w03d3:initial:1", "u2-gale-search-strategies@w03d5:initial:1", "u2-reading-research-notes@w04d1:initial:1", "u2-apa-references@w04d2:initial:1", "u2-oral-citations@w04d3:initial:1", "u2-thesis-organization@w05d1:initial:1", "u2-speech-outlines@w05d2:initial:1", "u2-supporting-evidence@w05d3:initial:1",
    // Updated (C4/C5): Units 3 and 4, placed as drafts as Mr. Bennett directed.
    "u3-informative-foundations@w06d1:initial:1", "u3-speech-openings-closings@w06d2:initial:1", "u3-roots-achievements@w06d3:initial:1", "u3-challenges-legacy@w06d4:initial:1", "u3-true-stories@w06d5:initial:1", "u3-presentation-aids@w07d1:initial:1", "u3-rehearse-revise@w07d3:initial:1", "u4-delivery-methods@w09d1:initial:1", "u4-concrete-directions@w09d2:initial:1", "u4-plan-process@w09d3:initial:1", "u4-step-visuals@w09d4:initial:1", "u4-props-and-speaking@w09d5:initial:1", "u4-demo-rehearsal@w10d1:initial:1",
    // Updated (C6/C7): Units 5 and 6, placed as drafts as Mr. Bennett directed.
    "u5-stories-attention@w11d1:initial:1", "u5-choose-story@w11d2:initial:1", "u5-narrative-arc@w11d3:initial:1", "u5-vivid-details@w11d4:initial:1", "u5-narrative-rehearsal@w11d5:initial:1", "u6-debatable-question@w13d2:initial:1", "u6-claim-arguments@w13d3:initial:1", "u6-evidence-map@w13d5:initial:1", "u6-sound-reasoning@w14d1:initial:1", "u6-fallacies-ads@w14d2:initial:1", "u6-persuasive-slides@w14d3:initial:1", "u6-counterargument@w14d4:initial:1", "u6-persuasive-closing@w15d2:initial:1", "u6-persuasive-rehearsal@w15d3:initial:1"]);
  for (const f of lessonFiles()) {
    const L = readJson(join(LEARN_DIR, f)), r = C.validateLesson(L, Object.assign({}, ctx, { file: f.replace(/\.json$/, "") }));
    assert.deepEqual(r.errors, [], f); assert.notEqual(L.status, "placeholder", f + ": placeholder lessons never go in site/");
  }
  const OC = readJson(join(LEARN_DIR, "objective-checks.json"));
  assert.deepEqual(C.validateObjectiveChecks(OC, ctx).errors, []);
  assert.ok(!Object.values(OC.days).some(e => e.status === "placeholder"));
  const N = readJson(join(SITE, "data/narration.json"));
  assert.deepEqual(C.validateNarration(N, narrationData({}, OC, N), ctx).errors, []);
});

test("every approved placement is taught (never folded) for both groups in both semesters, and the review comes after the lesson", () => {
  const M = readJson(join(LEARN_DIR, "index.json"));
  // Updated (C4/C5): three draft placements fall on planned days the schedule engine folds for one group (a week with
  // one class holds at most three planned days). They are listed here exactly, NOT hidden: the test fails if any other
  // placement folds, or if one of these stops folding (then remove it from the list). Open decision: issue I-34,
  // docs/learn/review/SCHEDULING_REVIEW.md. Pacing is unchanged.
  const KNOWN_FOLDS = ["w06d4 spring odd", "w06d5 spring odd", "w10d1 fall odd"];
  const folds = [];
  for (const s of SEMS) for (const g of GROUPS) {
    const d = keyDates(s, g);
    for (const p of M.placements) if (!d[p.key]) folds.push(`${p.key} ${s} ${g}`); else assert.match(d[p.key], /^\d{4}-\d{2}-\d{2}$/, `${p.key} ${s} ${g}`);
    assert.ok(d.w13d4 > d.w03d4, `${s} ${g}: the credible sources review follows the lesson`);
  }
  assert.deepEqual(folds.sort(), KNOWN_FOLDS.sort(), "only the three known folded draft placements (I-34)");
  // Each known fold is a draft placement (never approved while the decision is open).
  for (const f of KNOWN_FOLDS) assert.equal(readJson(join(LEARN_DIR, M.placements.find(p => p.key === f.split(" ")[0]).lesson + ".json")).status, "draft", f);
});

test("schema rules: references, checks, links and text", () => {
  const cases = [
    [L => { delete card(L, "c08").sourceIds; }, /c08.*sourceIds/],
    [L => { delete L.apply[0].why; }, /apply\[0\]\.why/],
    [L => { card(L, "c05").check.options[0].correct = true; }, /exactly one correct option \(found 2\)/],
    [L => { card(L, "c05").check.options = card(L, "c05").check.options.slice(0, 1); }, /2–5 options/],
    [L => { delete card(L, "c05").check.options[1].feedback; }, /options\[1\]\.feedback/],
    [L => { card(L, "c08").links[0].lab = "nolab"; }, /not a lab in units\.json/],
    [L => { card(L, "c08").links[0] = { route: "#/nowhere", why: L.apply[0].why }; }, /not a known student route/],
    [L => { card(L, "c08").links[1].studio = "nostudio"; }, /not an experience in studios\.json/],
    [L => { card(L, "c08").links[0].route = "#/labs"; }, /exactly one of lab, studio or route/],
    [L => { card(L, "c02").terms = ["nope"]; }, /"nope" is not in vocabulary/],
    [L => { card(L, "c03").sourceIds = ["s9"]; }, /"s9" is not in sources/],
    [L => { card(L, "c03").body.en[0] += " <b>bold</b>"; }, /HTML is not allowed/],
    [L => { card(L, "c03").body.en[0] += " Write to me at a.b@example.com"; }, /email address/],
    [L => { card(L, "c03").body.en[0] += " Call 913-555-0100."; }, /phone number/],
    [L => { card(L, "c03").body.en[0] += " See you 2026-12-01."; }, /contains a date/],
    [L => { card(L, "c03").audio = { en: {} }; }, /recordings are listed in data\/narration\.json/],
    [L => { L.objectiveCheck = []; }, /objective checks now live in data\/learn\/objective-checks\.json/],
    [L => { card(L, "c03").image.present = true; }, /present is true but media\/learn/],
    [L => { L.cards[1].id = L.cards[0].id; }, /duplicate card id/],
    [L => { L.id = "u6-other"; }, /does not match the file name/],
    [L => { L.alignment.unit = 2; }, /does not match the id prefix/],
    [L => { L.version = "1.0"; }, /MAJOR\.MINOR\.PATCH/],
    [L => { delete L.title.es; }, /title\.es: missing/],
    [L => { L.reviewPlan.cards = ["c99"]; }, /"c99" is not a card/]
  ];
  for (const [mut, re] of cases) { const L = clone(EX); mut(L); const r = check(L, { file: "u6-understanding-persuasion" }); assert.ok(has(r.errors, re), `${re} not in ${JSON.stringify(r.errors)}`); }
});

test("status gates: placeholder text, Spanish review and source rights", () => {
  const L = clone(EX); L.status = "draft";
  assert.ok(has(check(L).errors, /contains placeholder text, so its status must be placeholder/));
  // An approved lesson needs both reviews and no placeholder text.
  const A = clone(EX); A.status = "approved";
  assert.ok(has(check(A).errors, /both the English and Spanish reviews approved/));
  // Spanish may be empty while its review is a draft (warning), never once it is approved.
  const D = small(4); D.status = "draft"; for (const c of D.cards) { c.heading.es = ""; } D.cards = D.cards.map(c => { const k = clone(c); k.heading.en = "A heading"; if (k.body) k.body = { en: ["Original text about persuasion."], es: ["Texto original sobre la persuasión."] }; return k; });
  const strip = o => JSON.parse(JSON.stringify(o).replace(/TEMPORARY PLACEHOLDER\. |MARCADOR TEMPORAL\. /g, ""));
  const Ds = strip(D); Ds.status = "draft";
  const rd = check(Ds); assert.deepEqual(rd.errors, []); assert.ok(has(rd.warnings, /Spanish not written yet/));
  Ds.review.es = "approved"; assert.ok(has(check(Ds).errors, /Spanish is empty but the Spanish review is approved/));
  // Unconfirmed permissions: allowed in draft review (warning), blocked from approval (error).
  const P = strip(clone(EX)); P.status = "draft";
  P.sources.push({ id: "s3", type: "legacy-adapted", title: "Legacy unit 6 slides", license: "pending", use: "adapted", rightsConfirmed: false });
  card(P, "c03").sourceIds.push("s3");
  const rp = check(P); assert.deepEqual(rp.errors, []); assert.ok(has(rp.warnings, /unconfirmed rights: fine for draft review, blocked from approval/));
  P.status = "approved"; P.review = { en: "approved", es: "approved" };
  assert.ok(has(check(P).errors, /source\(s\) s3 do not have confirmed rights/));
  delete P.sources[2].rightsConfirmed; P.status = "draft"; assert.ok(has(check(P).errors, /rightsConfirmed: required/));
  P.sources[2].rightsConfirmed = true; assert.ok(has(check(P).errors, /a pending license cannot have confirmed rights/));
  P.sources[2].license = "permission"; assert.deepEqual(check(P).errors, []);
  P.status = "approved"; assert.deepEqual(check(P).errors, [], "approved once the rights are confirmed and the reviews are approved");
});

test("card counts: 3–5 card lessons are allowed; 6–12 is a guideline; 3 minimum and 20 maximum", () => {
  const count = n => check(small(n));
  assert.ok(has(count(2).errors, /at least 3 are needed/));
  for (const n of [3, 4, 5, 6, 12]) { const r = count(n); assert.ok(!has(r.errors, /cards/), n + " cards"); assert.ok(!has(r.warnings, /guideline/), n + " cards"); }
  assert.ok(has(count(13).warnings, /6–12 is the guideline/)); assert.ok(!has(count(13).errors, /cards on the/));
  assert.ok(has(count(21).errors, /split the lesson/));
});

test("estimated minutes per pathway include college extension cards; reviews have their own estimate", () => {
  assert.equal(C.placementMinutes(EX, { kind: "initial" }, "hs"), 12);
  assert.equal(C.placementMinutes(EX, { kind: "initial" }, "col"), 16);
  assert.equal(C.placementMinutes(EX, { kind: "review" }, "hs"), 5);
  assert.equal(C.cardsFor(EX, "hs").length, 7); assert.equal(C.cardsFor(EX, "col").length, 8);
  const L = clone(EX); L.minutes.col = 10; assert.ok(has(check(L).errors, /cannot be less than high school minutes/));
  L.minutes.col = 12; assert.ok(has(check(L).warnings, /college-only cards but college and high school minutes are the same/));
  delete L.minutes; assert.ok(has(check(L).errors, /minutes: required/));
});

test("placements: meeting order, awaiting lessons, reviews and extended lessons", () => {
  const M = { schema: 1, placements: [
    { lesson: "u6-b", key: "w13d2", kind: "initial", order: 1 }, { lesson: "u6-a", key: "w13d1", kind: "initial", order: 2 },
    { lesson: "u6-c", key: "w13d1", kind: "initial", order: 1 }, { lesson: "u6-d", key: "w13d1", kind: "initial", order: 3, awaiting: true },
    { lesson: "u2-x", key: "w13d2", kind: "review", order: 2 }] };
  assert.deepEqual(C.placementsFor(["w13d1", "w13d2"], M).map(p => p.id), ["u6-c@w13d1", "u6-a@w13d1", "u6-b@w13d2", "u2-x@w13d2"]);
  // An extended lesson repeats the same lesson keys, so it resumes the same placements (same ids → same saved place).
  assert.deepEqual(C.placementsFor(["w13d1"], M).map(p => p.id), C.placementsFor(["w13d1"], M).map(p => p.id));
  assert.deepEqual(C.placementsFor(["w14d1"], M), []);
  // Updated assertion (Curriculum Package C1 arrived): awaiting behavior is covered by the explicit fixture above (u6-d is
  // skipped). The real manifest's placements now each correspond to a delivered draft lesson file, in meeting order.
  const real = readJson(join(LEARN_DIR, "index.json"));
  // Updated (C7): w13d2 now holds u6-debatable-question, in meeting order after the two w13d1 lessons.
  assert.deepEqual(C.placementsFor(["w13d1", "w13d2", "w13d4", "w03d4"], real).map(p => p.id),
    ["u6-understanding-persuasion@w13d1", "u6-ethos-pathos-logos@w13d1", "u6-debatable-question@w13d2", "u2-credible-sources@w13d4", "u2-credible-sources@w03d4"]);
  for (const p of real.placements) {
    assert.equal(p.awaiting, undefined, p.lesson + " is delivered");
    const L = readJson(join(LEARN_DIR, p.lesson + ".json"));
    assert.equal(L.id, p.lesson); assert.notEqual(L.status, "approved", "C1 content stays draft until Mr. Bennett approves it");
    assert.ok(C.placementCards(L, p, "hs").length >= 3, p.lesson + "@" + p.key + " shows cards");
  }
  assert.deepEqual(C.placementCards(readJson(join(LEARN_DIR, "u2-credible-sources.json")), { kind: "review" }, "hs").map(c => c.id), ["c05", "c06", "c08", "c09"], "the w13d4 review uses its review plan");
  // A review shows reviewPlan.cards; the first lesson shows them all.
  assert.deepEqual(C.placementCards(EX, { kind: "review" }, "hs").map(c => c.id), ["c03", "c05", "c07"]);
  assert.equal(C.placementCards(EX, { kind: "initial" }, "hs").length, 7);
  const bad = C.validateManifest({ schema: 1, placements: [{ lesson: "u2-x", key: "w13d4", kind: "initial", order: 1 }, { lesson: "u2-x", key: "w03d4", kind: "review", order: 1 }, { lesson: "u2-x", key: "w13d4", kind: "initial", order: 1 }, { lesson: "u6-y", key: "w17d1", kind: "x", order: 0 }] }, ctx);
  assert.ok(has(bad.errors, /duplicate placement u2-x@w13d4/)); assert.ok(has(bad.errors, /a lesson key such as w13d1/)); assert.ok(has(bad.errors, /initial or review/));
  assert.ok(has(bad.errors, /does not exist \(mark the placement awaiting/)); assert.ok(has(bad.warnings, /comes before the initial lesson/));
});

test("progress: viewed, finished, attempted and correct are separate; a review never inherits the first lesson's completion", () => {
  const cards = C.placementCards(EX, { kind: "initial" }, "hs"), rcards = C.placementCards(EX, { kind: "review" }, "hs");
  const A = "u6-understanding-persuasion@w13d1", B = "u6-understanding-persuasion@w13d4";
  let P = C.emptyProgress();
  P = C.onCard(P, A, EX, "c01", cards, "2026-11-09");
  let s = C.summary(P, A, EX, ["k1"]); assert.equal(s.viewed, true); assert.equal(s.finished, false);
  P = C.onAnswer(P, A, EX, "k1", false);
  s = C.summary(P, A, EX, ["k1"]); assert.equal(s.attempted, 1); assert.equal(s.correct, 0, "attempted is not correct");
  P = C.onAnswer(P, A, EX, "k1", true); P = C.onAnswer(P, A, EX, "k1", false);
  s = C.summary(P, A, EX, ["k1"]); assert.equal(s.correct, 1, "a later wrong retry never removes a correct answer"); assert.equal(s.attempted, 1);
  P = C.onCard(P, A, EX, cards[cards.length - 1].id, cards, "2026-11-09");
  assert.equal(C.summary(P, A, EX, ["k1"]).finishedOn, "2026-11-09");
  // The review is its own record: not finished, nothing attempted; the earlier record stays as history.
  s = C.summary(P, B, EX, ["k1"]); assert.equal(s.viewed, false); assert.equal(s.finished, false); assert.equal(s.attempted, 0);
  P = C.onCard(P, B, EX, rcards[rcards.length - 1].id, rcards, "2026-11-13");
  assert.equal(C.summary(P, B, EX, []).finishedOn, "2026-11-13"); assert.equal(C.summary(P, A, EX, []).finishedOn, "2026-11-09", "the original completion is preserved");
  assert.deepEqual(C.history(P, EX.id, B).map(h => h.placement), [A]);
  // Only ids and dates are stored: never an answer choice, text or name.
  const raw = JSON.stringify(P);
  assert.doesNotMatch(raw, /"(a|b|c)"|Change their belief|Move them|choice|answer|name/i);
  // A major version rebuilds the lesson, so the saved card resets; minor versions keep it.
  P = C.onCard(P, A, EX, "c03", cards, "2026-11-10");
  assert.equal(C.summary(P, A, Object.assign({}, EX, { version: "0.3.0" }), []).card, "c03");
  assert.equal(C.summary(P, A, Object.assign({}, EX, { version: "1.0.0" }), []).card, null);
  // Reading saved data drops anything unexpected.
  const junk = C.readProgress(JSON.stringify({ v: 1, placements: { [A]: { card: "c01", attempted: ["k1", "<x>"], name: "Student", text: "free text" }, "bad key": {} }, days: { "2026-11-09": { stage: "journal", note: "x" } } }));
  assert.deepEqual(Object.keys(junk.placements), [A]); assert.deepEqual(junk.placements[A].attempted, ["k1"]);
  assert.doesNotMatch(JSON.stringify(junk), /Student|free text|note/);
  assert.deepEqual(C.readProgress("not json"), C.emptyProgress());
  assert.deepEqual(C.onStage(C.emptyProgress(), "2026-11-09", "share").days, { "2026-11-09": { stage: "share" } });
});

test("objective checks: at most two per meeting, one per day first, aligned to that day's objectives and hidden when the objectives change", () => {
  const day = (learn, extra) => Object.assign({ learn: { en: learn, es: learn }, lang: { en: "frame", es: "marco" } }, extra || {});
  const L = { w13d1: day("Goal one"), w13d2: day("Goal two", { col: { en: "College goal", es: "Meta" } }) };
  const q = (id, aligns, prompt) => ({ id, aligns, kind: "single", prompt: { en: prompt, es: prompt } });
  const F = { schema: 1, days: {
    w13d1: { status: "approved", review: { en: "approved", es: "approved" }, objectivesRev: C.objectivesRev(L.w13d1), checks: [q("a", "learn", "Q1"), q("b", "lang", "Q2")] },
    w13d2: { status: "approved", review: { en: "approved", es: "approved" }, objectivesRev: C.objectivesRev(L.w13d2), checks: [q("c", "learn", "Q3"), q("d", "col", "Q4")] } } };
  const ids = (keys, path, ctxv) => C.objectiveChecksFor(keys, F, L, path, ctxv).map(c => c.key + ":" + c.id);
  assert.deepEqual(ids(["w13d1"], "hs"), ["w13d1:a", "w13d1:b"]);
  assert.deepEqual(ids(["w13d1", "w13d2"], "hs"), ["w13d1:a", "w13d2:c"], "two days: one check from each, never four");
  assert.deepEqual(ids(["w13d2"], "col"), ["w13d2:d"], "the college pathway uses the college objective's check");
  F.days.w13d2.checks[1].prompt = { en: "Q1", es: "Q1" }; assert.deepEqual(ids(["w13d1", "w13d2"], "col"), ["w13d1:a", "w13d1:b"], "the same question is never asked twice; the next check fills the place");
  // Added (C3): a shared stem with different answer choices is a different question, so both days keep a check.
  F.days.w13d2.checks[1].options = [{ id: "x", text: { en: "Other choice", es: "Otra" }, correct: true }];
  assert.deepEqual(ids(["w13d1", "w13d2"], "col"), ["w13d1:a", "w13d2:d"], "the same stem about a different objective still appears");
  delete F.days.w13d2.checks[1].options;
  // Changed objectives hide the checks until they are re-checked; drafts are teacher/preview only.
  L.w13d1 = day("Goal one, revised"); assert.deepEqual(ids(["w13d1"], "hs"), []);
  F.days.w13d1.objectivesRev = C.objectivesRev(L.w13d1); F.days.w13d1.status = "draft";
  assert.deepEqual(ids(["w13d1"], "hs"), []); assert.deepEqual(ids(["w13d1"], "hs", { teacher: true }), ["w13d1:a", "w13d1:b"]);
  // The validator: alignment, staleness, at most two per day.
  const V = clone(EX_OC); V.days.w13d1.objectivesRev = "00000000";
  assert.ok(has(C.validateObjectiveChecks(V, ctx).warnings, /objectives in lessons\.json have changed/));
  V.days.w13d1.checks[0].aligns = "col"; assert.ok(has(C.validateObjectiveChecks(V, ctx).errors, /no college objective/));
  V.days.w13d1.checks.push(clone(V.days.w13d1.checks[1])); V.days.w13d1.checks[2].id = "third";
  assert.ok(has(C.validateObjectiveChecks(V, ctx).errors, /1 or 2 quick checks per day/));
  assert.ok(has(C.validateObjectiveChecks({ schema: 1, days: { w99d1: {} } }, ctx).errors, /not a lesson key/));
  assert.equal(EX_OC.days.w13d1.objectivesRev, C.objectivesRev(lessons.w13d1), "the example is written against the real w13d1 objectives");
});

test("daily stages: one ordered list for Guided Learning and the Full Lesson view, built only from the data a meeting has", () => {
  const kinds = x => C.stages(x).map(s => s.id);
  assert.deepEqual(kinds({ journal: true, objchecks: [1], concepts: [{ id: "u6-a@w13d1", kind: "initial" }, { id: "u6-b@w13d1", kind: "initial" }], apply: true }),
    ["objectives", "objcheck", "journal", "share", "agenda", "concept:u6-a@w13d1", "concept:u6-b@w13d1", "apply", "reflect"]);
  assert.deepEqual(kinds({ journal: false, speech: true }), ["objectives", "agenda", "reflect"], "a speech day with no journal or concept");
  assert.deepEqual(kinds({ journal: true, share: false }), ["objectives", "journal", "agenda", "reflect"]);
  const sp = C.stages({ journal: true, speech: true }).find(s => s.id === "agenda");
  assert.match(sp.expect.en, /speech day/); assert.match(sp.expect.es, /discursos/);
  const rv = C.stages({ concepts: [{ id: "u2-x@w13d4", kind: "review", minutes: 5 }] }).find(s => s.kind === "concept");
  assert.match(rv.expect.en, /review/); assert.equal(rv.minutes, 5);
  assert.equal(C.stages({ objchecks: [1, 2] }).find(s => s.id === "objcheck").minutes, 2, "about two minutes in all");
  // Every title and expectation is bilingual and reassuring (no grading claims).
  for (const k of Object.keys(C.EXPECT)) { assert.ok(C.EXPECT[k].en && C.EXPECT[k].es, k); assert.doesNotMatch(C.EXPECT[k].en, /\b(will be graded|points|due)\b/i); }
  for (const k of Object.keys(C.TITLES)) assert.ok(C.TITLES[k].en && C.TITLES[k].es, k);
  assert.match(C.EXPECT.share.en, /not a speech to the whole class/);
});

test("narration: ids, paths, scripts for every card type, overrides and script revisions", () => {
  assert.deepEqual(C.parseNarrationId("concept:u6-x:c01"), { ns: "concept", a: "u6-x", b: "c01", c: null });
  assert.equal(C.parseNarrationId("concept:../x:c01"), null); assert.equal(C.parseNarrationId("other:x"), null);
  assert.equal(C.narrationPath("vocab:u6-x:ethos", "es"), "media/narration/vocab/u6-x/ethos.es.mp3");
  const data = narrationData({ [EX.id]: EX }, EX_OC, { schema: 1, items: {} });
  const sc = (id, lg = "en") => C.scriptFor(id, lg, data);
  assert.match(sc("concept:u6-understanding-persuasion:c02"), /Words for today\. persuasion\. .*A message meant to influence .*Example: A student asks/);
  assert.match(sc("concept:u6-understanding-persuasion:c02", "es"), /Palabras de hoy\. persuasión\./);
  assert.equal(sc("concept:u6-understanding-persuasion:c04"), C.norm(card(EX, "c04").narration.en), "an example card with a narration override reads the override");
  const L2 = clone(EX); delete card(L2, "c04").narration;
  assert.match(C.cardScript(L2, card(L2, "c04"), "en"), /Example\. "Sign up for the food drive this Friday\." Why: It asks the audience to act\. Not an example\./);
  assert.match(sc("concept:u6-understanding-persuasion:c05"), /The choices are: Option A: Change their belief\. Option B: Move them to act\. Option C: Strengthen their belief\./);
  assert.doesNotMatch(sc("check:u6-understanding-persuasion:k1"), /Not yet|Yes\./, "feedback depends on the answer and is not narrated");
  assert.match(sc("check:u6-understanding-persuasion:k1:explain"), /Match your goal/);
  assert.match(sc("concept:u6-understanding-persuasion:c07"), /Key takeaways\. Persuasion tries to influence beliefs, values or actions\. Choose your goal/);
  assert.match(sc("concept:u6-understanding-persuasion:c01"), /Essential question: .*Today's goal: /);
  assert.equal(sc("pron:u6-understanding-persuasion:proposition", "es"), "proposición");
  // Daily items read the existing data files.
  assert.equal(sc("day:w13d1:learn"), lessons.w13d1.learn.en);
  assert.match(sc("journal:j01:prompt"), /Think of a speaker/); assert.ok(sc("journal:j01:share"));
  assert.match(sc("assign:6:hs"), /^ProCon Persuasive Speech\. Answer a question/); assert.equal(sc("assign:6:hs", "es"), null, "assignment text is English-only today");
  assert.equal(sc("stage:share:expect"), C.EXPECT.share.en);
  assert.match(sc("objcheck:w13d1:goal"), /What will you look for/);
  assert.equal(sc("day:w13d1:nothing"), null); assert.equal(sc("concept:u6-missing:c01"), null);
  // Revisions: a recording made from an older script is stale and never plays.
  const id = "concept:u6-understanding-persuasion:c01", cur = C.rev(sc(id));
  const st = (item, c) => C.audioState(id, "en", Object.assign({}, data, { narration: { schema: 1, items: item ? { [id]: { en: item } } : {} } }), c);
  assert.equal(st(null).state, "none"); assert.equal(st({ present: false, reviewed: false }).state, "missing");
  assert.equal(st({ present: true, reviewed: true, rev: "deadbeef" }).state, "stale");
  assert.equal(st({ present: true, reviewed: false, rev: cur }).state, "unreviewed"); assert.equal(st({ present: true, reviewed: false, rev: cur }).playable, false);
  // Updated assertion (decision, Nov 25, 2026): teacher view and the public preview are not a privacy boundary, so
  // unreviewed recordings play only from a local copy (ctx.local).
  assert.equal(st({ present: true, reviewed: false, rev: cur }, { teacher: true }).playable, false);
  assert.equal(st({ present: true, reviewed: false, rev: cur }, { local: true }).playable, true);
  assert.equal(st({ present: true, reviewed: true, rev: cur }).state, "ok");
  const L3 = clone(EX); card(L3, "c01").body.en[0] += " One more sentence.";
  assert.notEqual(C.rev(C.scriptFor(id, "en", narrationData({ [EX.id]: L3 }, EX_OC, {}))), cur, "editing the card changes the revision");
  assert.equal(C.rev("a  b\n"), C.rev("a b"), "whitespace changes do not");
  // The narration list validator.
  const N = { schema: 1, items: { [id]: { en: { present: true, reviewed: false, rev: cur } }, "concept:u6-understanding-persuasion:c99": { en: { present: false, reviewed: false } }, "bad id": {}, "pron:u6-understanding-persuasion:persuasion": { es: { present: false, reviewed: true } } } };
  const r = C.validateNarration(N, data, { mediaExists: () => false });
  assert.ok(has(r.errors, /present is true but media\/narration\/concept\/u6-understanding-persuasion\/c01\.en\.mp3 is not in site/));
  assert.ok(has(r.errors, /no en text for this id/)); assert.ok(has(r.errors, /not a narration id/)); assert.ok(has(r.errors, /reviewed but not present/));
  // Every narratable item of a lesson has an id that resolves to a script.
  for (const nid of C.lessonNarrationIds(EX)) assert.ok(sc(nid), nid);
});

test("production isolation: no placeholder content is ever inside site/, which GitHub Pages makes public", () => {
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  for (const f of walk(SITE).filter(f => /\.(json|js|html|css|vtt|md|txt)$/.test(f))) assert.doesNotMatch(readFileSync(f, "utf8"), /TEMPORARY PLACEHOLDER|MARCADOR TEMPORAL/, f);
  for (const f of readdirSync(EXAMPLES)) assert.ok(!f.startsWith("."), f);
  assert.ok(EXAMPLES.startsWith(join(ROOT, "docs")), "examples live in docs/, which is not deployed");
  // Visibility: placeholders and drafts are for teacher view and the preview site only.
  assert.equal(C.visible("approved", {}), true); assert.equal(C.visible("draft", {}), false); assert.equal(C.visible("placeholder", {}), false);
  assert.equal(C.visible("placeholder", { preview: true }), true); assert.equal(C.visible("draft", { teacher: true }), true);
});

test("the command-line validator: passes on the repository, fails on a broken draft, prints revisions and schedules", () => {
  const tool = join(ROOT, "tests/tools/learn-validate.mjs"), run = (...a) => execFileSync(process.execPath, [tool, ...a], { cwd: ROOT, encoding: "utf8" });
  assert.match(run(), /0 error\(s\)/);
  assert.equal(run("--rev", "w13d1").trim(), C.objectivesRev(lessons.w13d1));
  // Updated assertion (C1 arrived): the real review placement is delivered; "awaiting content" is checked with a fixture manifest.
  assert.match(run("--schedule"), /u2-credible-sources@w13d4 \(review\)\n\s+fall odd\s+2026-11-11\n\s+fall even\s+2026-11-13/);
  const fx = join(mkdtempSync(join(tmpdir(), "learn-m-")), "index.json");
  writeFileSync(fx, JSON.stringify({ schema: 1, placements: [{ lesson: "u2-credible-sources", key: "w13d4", kind: "review", order: 1, awaiting: true }] }));
  assert.match(run("--schedule", "--manifest", fx), /u2-credible-sources@w13d4 \(review, awaiting content\)\n\s+fall odd\s+\d{4}-\d{2}-\d{2}/);
  assert.match(run("--production"), /No placeholder text in site\//);
  const csv = run("--scripts", join(EXAMPLES, "u6-understanding-persuasion.example.json"));
  assert.match(csv, /^id,language,path,revision,state,script\n/); assert.match(csv, /"concept:u6-understanding-persuasion:c05","en","site\/media\/narration\/concept\/u6-understanding-persuasion\/c05\.en\.mp3","[0-9a-f]{8}","not listed"/);
  const dir = mkdtempSync(join(tmpdir(), "learn-")), bad = clone(EX); bad.status = "draft"; delete bad.cards[7].sourceIds;
  writeFileSync(join(dir, "u6-understanding-persuasion.json"), JSON.stringify(bad));
  let out = "", code = 0;
  try { execFileSync(process.execPath, [tool, join(dir, "u6-understanding-persuasion.json")], { cwd: ROOT, encoding: "utf8" }); } catch (e) { out = e.stdout; code = e.status; }
  assert.equal(code, 1); assert.match(out, /error {3}cards\[7\] \(c08\)\.sourceIds/); assert.match(out, /placeholder text, so its status must be placeholder/);
});

test("loading: js/learn.js loads last, fetches only its three same-site data files and lessons, and stores or plays nothing", () => {
  const boot = readFileSync(join(SITE, "js/boot.js"), "utf8"), src = readFileSync(join(SITE, "js/learn.js"), "utf8");
  assert.match(boot, /"js\/conversations\.js", "js\/calendar\.js", "js\/learn\.js", "js\/health\.js", "js\/skillscore\.js", "js\/unitreview\.js"\];/); // Updated (C12 Phase E): js/conversations.js loads before learn.js, which leaves a slot for it on its first render. Updated (C12 Phase C): the Unit Review (js/unitreview.js) loads after SkillScore, whose records it reads. Updated (C12): SkillScore (js/skillscore.js) loads last; learn.js calls it at draw time. Updated (C8): only the read-only Schedule Health report (teacher view) follows learn.js
  // Updated Nov 28, 2026 (finding 003): + the draft scenario questions (same-site, production-filtered).
  assert.deepEqual([...src.matchAll(/get\("([^"]+\.json)"/g)].map(m => m[1]), ["data/learn/index.json", "data/learn/objective-checks.json", "data/narration.json", "data/learn/scenarios/u1-meeting1.json"]);
  assert.match(src, /get\("data\/learn\/" \+ id \+ "\.json"/);
  // Updated assertion (L3): the only storage write is the practice record (speakup-learn-v1); see learn-l3.test.mjs.
  assert.equal((src.match(/setItem\(/g) || []).length, 2); // Updated Nov 28, 2026: + the journal timer (speakup-timer-v1, finding 008)
  assert.doesNotMatch(src, /removeItem|sessionStorage|indexedDB|document\.cookie|new Audio|<audio|\.play\(|speechSynthesis|XMLHttpRequest|sendBeacon|WebSocket/);
  assert.equal((src.match(/root\.fetch\(/g) || []).length, 1, "one fetch, used only by get() for same-site data files");
  // Updated assertion (L2): the renderer now draws, but only inside the teacher/preview concept route (#lr-root and its
  // file-preview message); nothing is added to any other page. Every innerHTML write targets one of those two elements.
  const writes = [...src.matchAll(/(\w+)\.innerHTML = /g)].map(m => m[1]);
  // (L3 adds "fb": the check's feedback region inside the concept route.)
  // (L5 adds "el2": the Guided Learning steps in Today's Lesson, #gl-root, written only by glMount/glRender.)
  // (Nov 28 adds "c": the class meeting's card #cm-card inside #gl-root, redrawn by the journal timer, and "tmp": a detached
  // element used to rebuild the heading's counter, never attached.)
  assert.ok(writes.length > 0 && writes.every(v => ["el", "el2", "m", "m0", "fb", "c", "tmp"].includes(v)), writes.join(","));
  assert.match(src, /var el = \$\("gl-root"\); if \(!el \|\| !GL \|\| !GL\.F\) return;/, "the guided steps only write inside #gl-root");
  assert.doesNotMatch(src, /insertAdjacentHTML|document\.body\.appendChild/);
  // A missing or broken file falls back to an empty, valid default (the site keeps working).
  assert.match(src, /\.catch\(function \(\) \{ return empty; \}\)/);
});
