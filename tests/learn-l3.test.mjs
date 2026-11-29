// Concept lessons, slice L3: answerable knowledge checks and the saved practice record (site/js/learn.js).
// Pure checking and HTML builders run here as in the browser; the browser layer is exercised with a minimal window
// (teacher/preview storage isolation) and fully in tests/browser/learn_l3.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { C, SITE, EXAMPLES, LEARN_DIR, readJson } from "./tools/learn-lib.mjs";

const V = C.view, clone = x => JSON.parse(JSON.stringify(x));
const EX = readJson(join(EXAMPLES, "u6-understanding-persuasion.example.json"));
const CS = readJson(join(LEARN_DIR, "u2-credible-sources.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: false, placement: { kind: "initial" }, labs, studios: {} }, x);
const K1 = EX.cards.find(c => c.id === "c05").check; // single: b is correct
const MULTI = { id: "m1", kind: "multi", prompt: { en: "Which are appeals?", es: "¿Cuáles son apelaciones?" },
  options: [{ id: "a", text: { en: "Ethos", es: "Ethos" }, correct: true, feedback: { en: "Yes, credibility.", es: "Sí." } },
    { id: "b", text: { en: "Pathos", es: "Pathos" }, correct: true, feedback: { en: "Yes, emotion.", es: "Sí." } },
    { id: "c", text: { en: "Font size", es: "Tamaño" }, correct: false, feedback: { en: "Not an appeal.", es: "No." } }],
  explanation: { en: "Ethos and pathos are appeals.", es: "Ethos y pathos son apelaciones." } };

test("single-answer checks: right, wrong and empty; unknown or repeated choices are ignored", () => {
  assert.deepEqual(C.checkResult(K1, ["b"]), { empty: false, right: true, selected: ["b"], found: 1, extra: 0, total: 1 });
  assert.equal(C.checkResult(K1, ["a"]).right, false);
  assert.equal(C.checkResult(K1, []).empty, true); assert.equal(C.checkResult(K1, ["zz"]).empty, true);
  assert.deepEqual(C.checkResult(K1, ["b", "b", "nope"]).selected, ["b"]);
});

test("multiple-answer checks: right only with exactly the correct set; partial and extra choices are explained", () => {
  assert.equal(C.checkResult(MULTI, ["a", "b"]).right, true); assert.equal(C.checkResult(MULTI, ["b", "a"]).right, true);
  const part = C.checkResult(MULTI, ["a"]); assert.equal(part.right, false); assert.equal(part.found, 1); assert.equal(part.total, 2);
  const extra = C.checkResult(MULTI, ["a", "b", "c"]); assert.equal(extra.right, false); assert.equal(extra.extra, 1);
  const fb = V.feedbackHtml(MULTI, O(), extra);
  assert.match(fb, /Not yet\.<\/b> You chose 2 of the 2 correct answers and 1 that isn't\./);
  assert.match(V.feedbackHtml(MULTI, O({ lang: "es" }), part), /Todavía no\.<\/b> Elegiste 1 de las 2 respuestas correctas\./);
  const html = V.checkInteractive(MULTI, O());
  assert.equal((html.match(/<input type="checkbox" name="lr-m1"/g) || []).length, 3); assert.match(html, /Choose every correct answer\./);
});

test("constructive feedback: the chosen option's feedback, the explanation, and an invitation to retry", () => {
  const wrong = V.feedbackHtml(K1, O(), C.checkResult(K1, ["a"]));
  assert.match(wrong, /lr-fbbox is-no/); assert.match(wrong, /<b>Not yet\.<\/b>/);
  assert.match(wrong, /<b>Your choice A:<\/b> Not yet\. They already agree\./);
  assert.match(wrong, /<b>Explanation:<\/b> TEMPORARY PLACEHOLDER\. Match your goal/);
  assert.match(wrong, /Change your answer and check again whenever you're ready\. You can also continue: this never blocks you\./);
  const right = V.feedbackHtml(K1, O(), C.checkResult(K1, ["b"]));
  assert.match(right, /lr-fbbox is-ok/); assert.match(right, /<span aria-hidden="true">✓<\/span> <b>Correct\.<\/b>/); assert.doesNotMatch(right, /Change your answer/);
  assert.equal(V.feedbackHtml(K1, O(), C.checkResult(K1, [])), '<p class="lr-fbnote">Choose an answer first, then check it.</p>');
  assert.match(V.feedbackHtml(K1, O({ lang: "es" }), C.checkResult(K1, ["b"])), /Correcto\./);
  assert.doesNotMatch(right + wrong, /\b(grade[ds]?|points?|score|mastered|verified)\b/i, "feedback never talks about grades");
});

test("unlimited retries: every try is allowed; a later wrong answer never removes an earlier correct one", () => {
  const pid = "u6-understanding-persuasion@w13d1"; let P = C.emptyProgress();
  for (const right of [false, false, true, false, true]) P = C.onAnswer(P, pid, EX, "k1", right);
  const s = C.summary(P, pid, EX, ["k1"]); assert.equal(s.attempted, 1); assert.equal(s.correct, 1);
  assert.deepEqual(P.placements[pid].attempted, ["k1"]); assert.deepEqual(P.placements[pid].correct, ["k1"]);
});

test("non-blocking: Continue is always enabled on a check card, answered or not", () => {
  for (const checks of [{}, { k1: { sel: ["a"], result: C.checkResult(K1, ["a"]) } }, { k1: { sel: ["b"], result: C.checkResult(K1, ["b"]) } }]) {
    const h = V.guided(EX, O({ checks }), 4);
    assert.match(h, /<button type="button" class="btn primary lr-next" data-lr-go="5">Continue →<\/button>/);
    assert.doesNotMatch(h, /lr-next"[^>]*disabled/);
  }
});

test("the check card: an accessible fieldset; the screen keeps the current choice; earlier success is acknowledged", () => {
  const h = V.checkInteractive(K1, O({ checks: { k1: { sel: ["b"], result: C.checkResult(K1, ["b"]) } }, prior: { k1: true } }));
  assert.match(h, /<fieldset class="lr-check" data-lr-check="k1" aria-describedby="lr-hint-k1"><legend class="lr-prompt">/);
  assert.match(h, /<p class="lr-small" id="lr-hint-k1">Choose one answer\. Practice: try as many times as you like\. It isn't graded\.<\/p>/);
  assert.match(h, /<input type="radio" name="lr-k1" value="b" checked>/); assert.doesNotMatch(h, /value="a" checked/);
  assert.match(h, /<span class="lr-letter" aria-hidden="true">A<\/span> <span>Change their belief<\/span>/);
  assert.match(h, /<div class="lr-fb" id="lr-fb-k1" role="status" aria-live="polite"><div class="lr-fbbox is-ok">/);
  assert.match(h, /You answered this correctly before\./);
  assert.doesNotMatch(V.checkInteractive(K1, O()), /checked|answered this correctly before|lr-fbbox/);
  assert.match(V.checkInteractive(K1, O({ teacher: true })), /Answer notes \(teacher preview\)/); assert.doesNotMatch(V.checkInteractive(K1, O()), /Answer notes/);
});

test("resuming: a banner on the saved card with a way back to the start; the practice record on the end panel", () => {
  assert.match(V.guided(EX, O({ resumed: true }), 3), /<p class="lr-resume sl2-noprint" role="note">Welcome back: you're on card 4, where you left off\. <button type="button" class="linkbtn" data-lr-go="0">Start from the first card<\/button><\/p>/);
  assert.doesNotMatch(V.guided(EX, O({ resumed: true }), 0), /lr-resume/); assert.doesNotMatch(V.guided(EX, O(), 3), /lr-resume/);
  const rec = { summary: { finished: true, correct: 1, checks: 1 }, history: [], mode: "local" };
  const end = V.guided(EX, O({ record: rec }), 7);
  assert.match(end, /<section class="lr-record" aria-labelledby="lr-rec-h"><h2 class="lr-h3" id="lr-rec-h">Your practice record<\/h2><p>You've reached every card\. Checks answered correctly so far: 1 of 1\.<\/p>/);
  assert.match(end, /Saved only in this browser\. It isn't a grade, it isn't sent to anyone, and it doesn't show that work was turned in\. Canvas is the official record\./);
  assert.doesNotMatch(end, /\b(mastered|mastery|verified|attendance|submitted)\b/i, "never claims mastery, attendance or submission");
  assert.match(V.recordHtml(Object.assign({}, rec, { mode: "memory" }), O()), /Teacher preview: practice here isn't saved and never changes a student's record\./);
});

test("initial and review records are independent; the review shows the earlier completion only as information", () => {
  const cards = C.placementCards(CS, { kind: "initial" }, "hs"), rcards = C.placementCards(CS, { kind: "review" }, "hs");
  const A = "u2-credible-sources@w03d4", B = "u2-credible-sources@w13d4";
  let P = C.onCard(C.emptyProgress(), A, CS, cards[cards.length - 1].id, cards, "2026-09-02");
  P = C.onAnswer(P, A, CS, "k1", true);
  const s = C.summary(P, B, CS, ["k1"]); assert.equal(s.finished, false); assert.equal(s.correct, 0, "the review starts fresh");
  const rec = { summary: s, history: C.history(P, CS.id, B), mode: "local" };
  assert.match(V.recordHtml(rec, O({ placement: { kind: "review" }, fmtDate: d => "Sept. 2" })), /You finished the first lesson on Sept\. 2\. This review keeps its own record\./);
  assert.deepEqual(rcards.map(c => c.id), ["c05", "c06", "c08", "c09"]);
});

test("curriculum revisions: removed checks no longer count; a MAJOR version starts the lesson again; old data stays readable", () => {
  const pid = "u6-understanding-persuasion@w13d1";
  let P = C.onAnswer(C.emptyProgress(), pid, EX, "k1", true); P = C.onAnswer(P, pid, EX, "old-check", true);
  assert.equal(C.summary(P, pid, EX, ["k1"]).correct, 1, "only the lesson's current checks are counted");
  P = C.onCard(P, pid, EX, "c04", C.placementCards(EX, { kind: "initial" }, "hs"), "2026-11-09");
  assert.equal(C.summary(P, pid, Object.assign(clone(EX), { version: "0.9.0" }), []).card, "c04");
  assert.equal(C.summary(P, pid, Object.assign(clone(EX), { version: "1.0.0" }), []).card, null);
  assert.equal(C.summary(P, pid, Object.assign(clone(EX), { version: "1.0.0" }), ["k1"]).correct, 1, "earlier records are kept, not erased");
});

test("malformed, tampered or oversized saved data is ignored safely", () => {
  for (const raw of [null, "", "{", "[]", "42", JSON.stringify({ v: 2, placements: {} }), JSON.stringify({ v: 1, placements: [] })]) assert.deepEqual(C.readProgress(raw), C.emptyProgress(), String(raw));
  const bad = C.readProgress(JSON.stringify({ v: 1, placements: {
    "__proto__": { card: "c01" }, "u6-x@w13d1": { card: "<script>", viewed: "yesterday", attempted: "k1", correct: [1, {}, "k1", "bad id!"] },
    "u6-y@w99d9": { card: "c01" }, "u6-z@w13d2": "nope" }, days: { "2026-11-09": { stage: "x".repeat(200) }, "bad": { stage: "share" } } }));
  assert.deepEqual(Object.keys(bad.placements), ["u6-x@w13d1"]);
  assert.deepEqual(bad.placements["u6-x@w13d1"], { version: null, card: null, viewed: null, finished: null, attempted: [], correct: ["k1"] });
  assert.deepEqual(bad.days, {}); assert.equal(Object.prototype.card, undefined, "no prototype pollution");
});

test("privacy: a whole session stores only lesson and check ids, card ids and dates (never choices, text or names)", () => {
  const pid = "u6-understanding-persuasion@w13d1", cards = C.placementCards(EX, { kind: "initial" }, "hs"); let P = C.emptyProgress();
  for (const c of cards) P = C.onCard(P, pid, EX, c.id, cards, "2026-11-09");
  for (const sel of [["a"], ["c"], ["b"]]) P = C.onAnswer(P, pid, EX, "k1", C.checkResult(K1, sel).right);
  const raw = JSON.stringify(P);
  assert.deepEqual(JSON.parse(raw), { v: 1, placements: { [pid]: { version: "0.2.0", card: "c08", viewed: "2026-11-09", finished: "2026-11-09", attempted: ["k1"], correct: ["k1"] } }, days: {} });
  assert.doesNotMatch(raw, /Change their belief|Move them|Strengthen|"selected"|"sel"|"a"|"b"|"c"/);
});

test("backups: speakup-learn-v1 is included in Back Up My Progress and restored like every student key", () => {
  const page = readFileSync(join(SITE, "index.html"), "utf8");
  const filter = page.match(/k\.startsWith\("speakup-"\) && k !== "speakup-col-ok" && k !== "speakup-journal-ok" && !k\.startsWith\("speakup-teacher-"\)/g) || [];
  assert.equal(filter.length, 2, "the same rule for saving and restoring a backup");
  const keep = k => k.startsWith("speakup-") && k !== "speakup-col-ok" && k !== "speakup-journal-ok" && !k.startsWith("speakup-teacher-");
  assert.equal(keep("speakup-learn-v1"), true);
  const restored = C.readProgress(JSON.stringify({ v: 1, placements: { "u2-credible-sources@w03d4": { version: "0.1.0", card: "c03", viewed: "2026-09-02", finished: null, attempted: [], correct: [] } }, days: {} }));
  assert.equal(restored.placements["u2-credible-sources@w03d4"].card, "c03");
});

test("teacher view and lesson files never write a student's record; students and the preview site save locally", () => {
  const src = readFileSync(join(SITE, "js/learn.js"), "utf8");
  const run = ({ teacher, preview }) => {
    const store = {}, ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, key: () => null, length: 0 };
    const win = { document: { addEventListener() {}, getElementById: () => null }, fetch: () => Promise.resolve({ ok: false }), localStorage: ls,
      SL_DATA: { access: { teacher: { codeHash: "t0" } } }, SLBuild: { preview }, Promise, console };
    if (teacher) store["speakup-teacher-ok"] = "t0";
    win.window = win; vm.runInNewContext(src, win);
    return win.SLLearn.preview.storeMode();
  };
  assert.equal(run({ teacher: false, preview: false }), "local", "a student's own browser");
  assert.equal(run({ teacher: true, preview: false }), "memory", "teacher view on the student site: page memory only");
  assert.equal(run({ teacher: true, preview: true }), "local", "the development preview keeps its own separate (slpreview:) storage");
  assert.match(src, /function storeMode\(\) \{ if \(CUR && CUR\.src === "file"\) return "memory";/, "a lesson file from this computer: page memory only");
  // Updated Nov 28, 2026 (finding 003): scenario questions are never recorded either (scn).
  assert.match(src, /if \(!res\.empty && !scn\) saveP\(onAnswer\(loadP\(\), placementOf\(CUR\.L, CUR\.r\), CUR\.L, kid, res\.right\)\);/, "an empty answer is not an attempt");
});
