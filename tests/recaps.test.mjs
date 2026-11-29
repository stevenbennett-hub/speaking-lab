// Beyond the Lesson (Nov 28, 2026): seven Unit 1 closing conversations (ChatGPT, turns kept byte-for-byte) plus Take It
// With You transfer scenarios (Claude draft). Additive and optional: never a step, never read by SkillScore, never shown on
// review placements; only the Episode 1 pilot is shown to students. Openings are unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { C } from "./tools/learn-lib.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8"), J = p => JSON.parse(read(p));
const CV = (() => { const c = {}; vm.runInNewContext(read("site/js/conversations.js"), c); return c.SLConv.core; })();
const SRC = J("docs/c12/conversations/unit1-recaps/unit1-recaps-draft.json"), TK = J("docs/c12/transfer/u1-take-it-with-you.json");
const R = J("site/data/learn/conversations/registry.json");
const REC = SRC.episodes.map(e => J("site/data/learn/conversations/" + e.id + ".json"));

test("seven closing conversations, linked to their openings by id, lesson, first class and opening revision", () => {
  assert.equal(REC.length, 7);
  assert.deepEqual(R.recaps.map(r => r.id), ["u1-recap-01", "u1-recap-02", "u1-recap-03", "u1-recap-04", "u1-recap-05", "u1-recap-06", "u1-recap-07"]);
  for (const [i, E] of REC.entries()) {
    const S = SRC.episodes[i], O = J("site/data/learn/conversations/" + S.opening_id + ".json");
    assert.equal(E.kind, "closing"); assert.equal(E.opening, O.id); assert.equal(E.lesson, O.lesson);
    assert.deepEqual(E.openingRev, O.rev, E.id + " was written against the current opening");
    assert.equal(E.plannedDay, R.lessons.find(l => l.lesson === E.lesson).key);
    assert.notDeepEqual(E.rev, O.rev, "independent revision ids");
    assert.equal(E.status, "draft"); assert.deepEqual(E.review, { en: "draft", es: "draft" });
  }
});

test("closing turns are copied byte-for-byte from ChatGPT's package; opening files are not changed by the recaps", () => {
  for (const [i, E] of REC.entries()) assert.deepEqual(E.turns, SRC.episodes[i].turns.map(t => ({ speaker: t.speaker, en: t.en, es: t.es })), E.id);
  assert.equal(readdirSync(join(ROOT, "site/data/learn/conversations")).filter(f => /^u1-conversation-0\d\.json$/.test(f)).length, 7);
  for (const f of readdirSync(join(ROOT, "site/data/learn/conversations")).filter(f => f.startsWith("u1-conversation"))) assert.equal(J("site/data/learn/conversations/" + f).kind, undefined, f + " stays an opening");
});

test("pilot: only Episode 1's closing conversation is shown to students; the other six are teacher-view drafts", () => {
  assert.deepEqual(R.recaps.filter(r => r.pilot).map(r => r.id), ["u1-recap-01"]);
  assert.deepEqual(REC.filter(e => e.pilot).map(e => e.id), ["u1-recap-01"]);
  assert.match(read("site/js/conversations.js"), /x\.pilot \|\| ctx\.instructor/);
});

test("the closing card: optional, no player without a recording, no student reflection, teacher-only transfer prompt", () => {
  const E = REC[0], html = CV.card(E, R, { lang: "en" }), t = CV.card(E, R, { lang: "en", teacher: true });
  assert.match(html, /Beyond the Lesson · Episode 1 · <span class="cv-opt">Optional/);
  assert.match(html, /Returns to Episode 1: /);
  assert.doesNotMatch(html, /class="nr-|<audio|data-nr-w=|data-cv-follow/, "transcript only until an authorized recording exists (no player, no modes)");
  assert.doesNotMatch(html, /cv-refl/);
  assert.ok(!html.includes(E.transfer.en), "the transfer prompt is instructor-only");
  assert.ok(t.includes(E.transfer.en) && /Shown to students in the pilot/.test(t));
  assert.match(CV.card(REC[1], R, { lang: "en", teacher: true }), /Not shown to students yet/);
  assert.match(CV.card(E, R, { lang: "es" }), /Más allá de la lección · Episodio 1/);
});

test("Learn: the closing slot sits after the last card and before the SkillScore Challenge, never on a review placement", () => {
  const L = J("site/data/learn/u1-respectful-audience.json"), n = C.placementCards(L, { kind: "initial" }, "hs").length;
  const o = { lang: "en", path: "hs", recap: "<div data-cv-recap=\"x\"></div>", endExtra: "<div id=\"skill\"></div>", convo: "<div data-cv-slot></div>" };
  const end = C.view.guided(L, Object.assign({}, o, { placement: { kind: "initial" } }), n);
  assert.ok(end.indexOf("data-cv-recap") > 0 && end.indexOf("data-cv-recap") < end.indexOf('id="skill"'));
  assert.doesNotMatch(C.view.guided(L, Object.assign({}, o, { placement: { kind: "initial" } }), 2), /data-cv-recap/, "not on a lesson card");
  assert.doesNotMatch(C.view.guided(L, Object.assign({}, o, { placement: { kind: "review" } }), n), /data-cv-recap/);
});

test("Take It With You: bilingual transfer scenarios across all eight life areas, one best answer, no answer-length cue", () => {
  const S = Object.values(TK.lessons).flatMap(l => l.scenarios);
  assert.equal(Object.keys(TK.lessons).length, 7); assert.equal(S.length, 14);
  assert.deepEqual(Object.keys(TK.domains).sort(), ["community", "conflict", "digital", "education", "interview", "relationships", "teamwork", "workplace"]);
  assert.deepEqual([...new Set(S.map(s => s.domain))].sort(), Object.keys(TK.domains).sort(), "every area is used");
  let longest = 0, shortest = 0; const pos = {};
  for (const s of S) {
    assert.equal(s.type, "transfer"); assert.ok(s.prompt.en && s.prompt.es);
    assert.equal(s.options.filter(o => o.correct).length, 1, s.id);
    for (const o of s.options) assert.ok(o.en && o.es && o.feedback.en && o.feedback.es);
    const len = s.options.map(o => o.en.length), k = s.options.findIndex(o => o.correct);
    longest += len[k] === Math.max(...len); shortest += len[k] === Math.min(...len); pos[k] = (pos[k] || 0) + 1;
  }
  assert.ok(longest <= S.length / 2 && shortest <= S.length / 2, `correct answer longest ${longest}, shortest ${shortest}`);
  assert.equal(Object.keys(pos).length, 3, "the best answer appears in every position");
  for (const [id, l] of Object.entries(TK.lessons)) { const bank = J("site/data/learn/skills/" + id + ".json"); for (const s of l.scenarios) assert.ok(bank.objectives.some(o => o.id === s.objective), id + " " + s.objective); }
});

test("Take It With You never asks for personal disclosure or a report, and stores nothing", () => {
  const text = JSON.stringify(TK);
  assert.doesNotMatch(text, /tell (us|me) about a time|describe your (own )?(feelings|family|experience)|report back to|write about (yourself|your family)|share (with the class )?what happened/i);
  for (const l of Object.values(TK.lessons)) assert.ok(l.challenge.en && l.challenge.es);
  assert.match(CV.UI.challengeNote[0], /Imagining the situation counts too\. You never need to report back or share anything personal\./);
  assert.match(CV.UI.takeIntro[0], /made up.*aren't saved or graded/);
  const js = read("site/js/conversations.js");
  const part = js.slice(js.indexOf("function takeHtml"), js.indexOf("function registryHtml")) + js.slice(js.indexOf("// Take It With You: show"), js.indexOf("// Vocabulary in the transcript"));
  assert.ok(part.length > 1000);
  assert.doesNotMatch(part, /localStorage|sessionStorage|fetch\(|SLSkill|speakup-/, "Take It With You stores, scores and sends nothing");
});

test("Take It With You on the card: folded, each choice gets feedback; Level 1-2 can read the other language", () => {
  const E = REC[0], html = CV.card(E, R, { lang: "en" });
  assert.match(html, /<details class="cv-take"><summary>Take It With You \(optional\)<\/summary>/);
  assert.equal((html.match(/data-tw-opt=/g) || []).length, 6);
  assert.doesNotMatch(html, /tw-other/); assert.match(CV.card(E, R, { lang: "en", support: "guided" }), /tw-other/);
  const s = E.take.scenarios[0], best = s.options.find(o => o.correct), other = s.options.find(o => !o.correct);
  assert.match(CV.takeFeedback(E, s.id, best.id, "en").text, /^Best choice\./);
  assert.match(CV.takeFeedback(E, s.id, other.id, "es").text, /^No es la mejor opción\..*Puedes probar otra/);
  assert.equal(E.take.scenarios.length, TK.lessons[E.lesson].scenarios.length);
  for (const r of REC) assert.ok(r.take && r.take.scenarios.length === 2, r.id);
});

test("teacher registry page lists the seven closing conversations with their pilot status", () => {
  const html = CV.registryHtml(R, "en");
  assert.match(html, /Beyond the Lesson \(7\)/);
  assert.equal((html.match(/pilot: shown/g) || []).length, 1); assert.equal((html.match(/teacher view only/g) || []).length, 6);
});

test("Units 2-6 and Extended Learning closings are kept as inventory only, linked exactly to today's openings", async () => {
  const { createHash } = await import("node:crypto");
  const dir = "docs/c12/conversations/beyond-the-lesson-inventory/", P = J(dir + "recaps-draft.json");
  assert.equal(P.episodes.length, 45);
  const byLesson = Object.fromEntries(R.lessons.map(l => [l.lesson, l]));
  for (const e of P.episodes) {
    const l = byLesson[e.lesson]; assert.ok(l && l.episode === e.opening_id, e.id);
    assert.equal(l.key || null, e.planned_day || null, e.id + " first class");
    const src = read(e.opening_source), ep = JSON.parse(src).episodes.find(x => x.id === e.opening_id);
    assert.equal(createHash("sha256").update(readFileSync(join(ROOT, e.opening_source))).digest("hex"), e.opening_source_sha256, e.id + " opening package unchanged");
    for (const lang of ["en", "es"]) assert.ok(e.turns.every(t => t[lang]), e.id);
    assert.ok(e.teacher_transfer_prompt && e.teacher_transfer_prompt.hypothetical_allowed === true);
  }
  assert.deepEqual(P.episodes.filter(e => String(e.unit) === "x").map(e => e.id), ["x-recap-01", "x-recap-02", "x-recap-04", "x-recap-03", "x-recap-05"], "Extended catalog order kept");
  // Inventory only: nothing built onto the site and the build does not read it.
  const onSite = readdirSync(join(ROOT, "site/data/learn/conversations")).filter(f => /recap/.test(f));
  assert.deepEqual(onSite.sort(), REC.map(e => e.id + ".json").sort(), "only the seven Unit 1 closings are on the site");
  assert.doesNotMatch(read("tests/tools/conversations-build.mjs"), /beyond-the-lesson-inventory/);
});
