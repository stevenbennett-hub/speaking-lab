// Curriculum Package C1.2 (ChatGPT, draft): the three pilot lessons with practice cards, optional readings, pronunciation,
// cognates and descriptive example labels. Integrated unchanged by lesson id; these tests check the integration rules
// and render every new element in both languages and both pathways.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { C, SITE, LEARN_DIR, readJson, context, textbooks, c9v, isScene } from "./tools/learn-lib.mjs";

const V = C.view;
const IDS = ["u6-understanding-persuasion", "u6-ethos-pathos-logos", "u2-credible-sources"];
const LS = Object.fromEntries(IDS.map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);
const manifest = readJson(join(LEARN_DIR, "index.json")), oc = readJson(join(LEARN_DIR, "objective-checks.json"));

test("C1.2 integrated by id: v0.3.0 drafts, validator clean, placements, review plans, images and objective checks unchanged", () => {
  for (const L of Object.values(LS)) {
    // Updated (Unit 1 completion): Understanding Persuasion is 0.3.1 after the authorized terminology correction T-6 (c09).
    assert.equal(L.version, c9v(L.id, L.id === "u6-understanding-persuasion" ? "0.3.1" : "0.3.0")); // Updated (C9): + one patch where a scene was added assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    const v = C.validateLesson(L, context({ file: L.id })); assert.deepEqual([v.errors, v.warnings], [[], []], L.id);
  }
  // Updated (C2.1): Mr. Bennett authorized u1-respectful-audience@w01d1 (initial, order 1) on Nov 25, 2026. It is added
  // after the C1.2 placements, which are unchanged.
  assert.deepEqual(manifest.placements.map(p => [p.lesson, p.key, p.kind]), [["u6-understanding-persuasion", "w13d1", "initial"], ["u6-ethos-pathos-logos", "w13d1", "initial"], ["u2-credible-sources", "w03d4", "initial"], ["u2-credible-sources", "w13d4", "review"], ["u1-respectful-audience", "w01d1", "initial"],
    // Updated (C2.2): authorized by Mr. Bennett on Nov 25, 2026.
    ["u1-transactional-communication", "w01d2", "initial"], ["u1-communication-barriers", "w01d3", "initial"],
    // Updated (Unit 1 completion, C2.3–C2.6): authorized by Mr. Bennett on Nov 25, 2026.
    ["u1-speech-anxiety", "w01d4", "initial"], ["u1-delivery-fundamentals", "w01d5", "initial"], ["u1-ethical-communication", "w02d1", "initial"], ["u1-keyword-rehearsal", "w02d2", "initial"],
    // Updated (C3): the ten Unit 2 lessons, placed as drafts for instructor review as Mr. Bennett directed (C3 request).
    ["u2-audience-analysis", "w03d1", "initial"], ["u2-listening-peer-feedback", "w03d2", "initial"], ["u2-topic-and-purpose", "w03d3", "initial"], ["u2-gale-search-strategies", "w03d5", "initial"], ["u2-reading-research-notes", "w04d1", "initial"], ["u2-apa-references", "w04d2", "initial"], ["u2-oral-citations", "w04d3", "initial"], ["u2-thesis-organization", "w05d1", "initial"], ["u2-speech-outlines", "w05d2", "initial"], ["u2-supporting-evidence", "w05d3", "initial"],
    // Updated (C4/C5): Units 3 and 4, placed as drafts as Mr. Bennett directed.
    ["u3-informative-foundations", "w06d1", "initial"], ["u3-speech-openings-closings", "w06d2", "initial"], ["u3-roots-achievements", "w06d3", "initial"], ["u3-challenges-legacy", "w06d4", "initial"], ["u3-true-stories", "w06d5", "initial"], ["u3-presentation-aids", "w07d1", "initial"], ["u3-rehearse-revise", "w07d3", "initial"], ["u4-delivery-methods", "w09d1", "initial"], ["u4-concrete-directions", "w09d2", "initial"], ["u4-plan-process", "w09d3", "initial"], ["u4-step-visuals", "w09d4", "initial"], ["u4-props-and-speaking", "w09d5", "initial"], ["u4-demo-rehearsal", "w10d1", "initial"],
    // Updated (C6/C7): Units 5 and 6, placed as drafts as Mr. Bennett directed.
    ["u5-stories-attention", "w11d1", "initial"], ["u5-choose-story", "w11d2", "initial"], ["u5-narrative-arc", "w11d3", "initial"], ["u5-vivid-details", "w11d4", "initial"], ["u5-narrative-rehearsal", "w11d5", "initial"], ["u6-debatable-question", "w13d2", "initial"], ["u6-claim-arguments", "w13d3", "initial"], ["u6-evidence-map", "w13d5", "initial"], ["u6-sound-reasoning", "w14d1", "initial"], ["u6-fallacies-ads", "w14d2", "initial"], ["u6-persuasive-slides", "w14d3", "initial"], ["u6-counterargument", "w14d4", "initial"], ["u6-persuasive-closing", "w15d2", "initial"], ["u6-persuasive-rehearsal", "w15d3", "initial"]]);
  // Updated (C2.2): two new draft days were merged; the three C1.2 days are unchanged (checked below by the other tests).
  // Updated (Unit 1 completion): four more draft days (w01d4, w01d5, w02d1, w02d2); earlier days unchanged.
  // Updated (C3): ten more draft days from the Unit 2 package (merged by day; earlier days kept, w01d4–w02d2 rewritten as directed).
  // Updated (Nov 28, 2026, Module 1 acceptance finding 007A): a draft w01d1 check, so each class meeting 1 lesson has one.
  assert.deepEqual(Object.keys(oc.days).sort(), ["w01d1", "w01d2", "w01d3", "w01d4", "w01d5", "w02d1", "w02d2", "w03d1", "w03d2", "w03d3", "w03d4", "w03d5", "w04d1", "w04d2", "w04d3", "w05d1", "w05d2", "w05d3",
    // Updated (C4/C5): thirteen Unit 3 and Unit 4 days.
    "w06d1", "w06d2", "w06d3", "w06d4", "w06d5", "w07d1", "w07d3", "w09d1", "w09d2", "w09d3", "w09d4", "w09d5", "w10d1",
    // Updated (C6/C7): fourteen Unit 5 and Unit 6 days.
    "w11d1", "w11d2", "w11d3", "w11d4", "w11d5", "w13d1", "w13d2", "w13d3", "w13d4", "w13d5", "w14d1", "w14d2", "w14d3", "w14d4", "w15d2", "w15d3"]);
  assert.deepEqual(LS["u2-credible-sources"].reviewPlan.cards.length, 4);
  // The L3.1 diagrams stay connected (C1.2 kept the image metadata).
  for (const [id, card, name] of [["u6-understanding-persuasion", "c04", "persuasive-goals"], ["u6-ethos-pathos-logos", "c01", "appeals-triangle"], ["u2-credible-sources", "c04", "source-verification"]])
    assert.deepEqual(LS[id].cards.find(c => c.id === card).image.src, { en: `media/learn/${id}/${name}.en.svg`, es: `media/learn/${id}/${name}.es.svg` });
});

test("C1.2 card counts and minutes (README): practice card before the lab card; review unchanged", () => {
  const want = { "u6-understanding-persuasion": [8, 9, 9, 11, "c09"], "u6-ethos-pathos-logos": [10, 11, 12, 15, "c11"], "u2-credible-sources": [9, 10, 12, 15, "c10"] };
  for (const [id, [hs, col, mh, mc, pid]] of Object.entries(want)) {
    const L = LS[id];
    assert.equal(C.placementCards(L, { kind: "initial" }, "hs").length, hs, id); assert.equal(C.placementCards(L, { kind: "initial" }, "col").length, col, id);
    assert.deepEqual(L.minutes, { hs: mh, col: mc });
    const i = L.cards.findIndex(c => c.id === pid);
    assert.equal(L.cards[i].type, "practice"); assert.equal(L.cards[i + 1].type, "lab", "practice comes right before the lab card");
  }
  assert.equal(C.placementCards(LS["u2-credible-sources"], { kind: "review" }, "hs").length, 4);
});

test("practice cards: partner, 2 minutes, ungraded and skippable, in both languages", () => {
  for (const L of Object.values(LS)) {
    const cards = C.placementCards(L, { kind: "initial" }, "hs"), i = cards.findIndex(c => c.type === "practice"), p = cards[i];
    assert.equal(p.mode, "partner"); assert.equal(p.minutes, 2);
    for (const lang of ["en", "es"]) {
      const h = V.guided(L, O({ lang }), i);
      assert.match(h, lang === "en" ? /Speaking practice · With a partner · About 2 min/ : /Práctica oral · Con un compañero · Unos 2 min/);
      assert.match(h, new RegExp(`class="btn lr-skip" data-lr-go="${i + 1}"`));
      assert.doesNotMatch(h.slice(h.indexOf("lr-type-practice"), h.indexOf("lr-nav")), /<input|<textarea|<audio|getUserMedia|MediaRecorder/i);
    }
  }
});

test("optional readings: LibreTexts section for high school, Manifold chapter text (no section number) for college; assigned only from pacing", () => {
  for (const L of Object.values(LS)) {
    const hs = L.readings.filter(r => r.path === "hs"), col = L.readings.filter(r => r.path === "col");
    assert.ok(L.readings.every(r => r.role === "explore"), "lessons add only optional readings");
    assert.ok(hs.every(r => r.edition === "libretexts-4e" && /^\d+\.\d+$/.test(r.section) && r.url.startsWith("https://socialsci.libretexts.org/")));
    assert.ok(col.every(r => r.edition === "manifold-4.2" && r.section == null && r.url.startsWith("https://alg.manifoldapp.org/")), "no unverified Manifold section numbers");
    const ci = C.placementCards(L, { kind: "initial" }, "hs").findIndex(c => c.readingIds);
    assert.match(V.guided(L, O(), ci), /<summary>Explore the Textbook /); assert.match(V.guided(L, O(), ci), /socialsci\.libretexts\.org/);
    const cj = C.placementCards(L, { kind: "initial" }, "col").findIndex(c => c.readingIds);
    const col1 = V.guided(L, O({ path: "col" }), cj), rd = col1.slice(col1.indexOf('<details class="lr-read">'), col1.indexOf("</details>", col1.indexOf('<details class="lr-read">')));
    assert.match(rd, /<summary>Go deeper /); assert.match(rd, /alg\.manifoldapp\.org/); assert.doesNotMatch(rd, /socialsci\.libretexts\.org/, "college sees the Manifold link, not LibreTexts");
    assert.doesNotMatch(rd, /Chapter \d+: Chapter \d+:/, "a title that already names its chapter isn't prefixed twice");
    assert.match(V.guided(L, O({ lang: "es", path: "col" }), cj), /Profundiza/);
  }
  // w13d1: Chapter 13 assigned once (first concept only), never on the w13d4 review.
  const p1 = manifest.placements.find(p => p.lesson === "u6-understanding-persuasion"), p2 = manifest.placements.find(p => p.lesson === "u6-ethos-pathos-logos");
  const pacing = readJson(join(SITE, "data/pacing.json"));
  assert.deepEqual(C.placementAssigned(p1, manifest, pacing, textbooks, "hs").map(x => x.chapter), [13]);
  assert.deepEqual(C.placementAssigned(p2, manifest, pacing, textbooks, "hs"), []);
});

test("vocabulary: English respellings; cognates only where true (persuasion, attitude, credibility); labels on example cards", () => {
  const cog = Object.values(LS).flatMap(L => L.vocabulary.filter(v => v.cognate).map(v => v.id)).sort();
  assert.deepEqual(cog, ["attitude", "credibility", "persuasion"]);
  for (const L of Object.values(LS)) {
    for (const v of L.vocabulary) if (v.pronounce) assert.deepEqual(Object.keys(v.pronounce), ["en"], "English respellings only (README)");
    const vi = C.placementCards(L, { kind: "initial" }, "hs").findIndex(c => c.type === "vocabulary");
    const en = V.guided(L, O(), vi), es = V.guided(L, O({ lang: "es" }), vi);
    if (L.vocabulary.some(v => v.pronounce)) assert.match(en, /Say it:<\/span>/);
    assert.doesNotMatch(es, /Pronúncialo:/, "no Spanish respellings given, so none shown");
    if (L.vocabulary.some(v => v.cognate)) { assert.match(en, /lr-cognatenote/); assert.match(es, /Los cognados/); }
  }
  const ex = (id) => { const L = LS[id], i = C.placementCards(L, { kind: "initial" }, "hs").findIndex(c => c.type === "example"); return [V.guided(L, O(), i), V.guided(L, O({ lang: "es" }), i)]; };
  const [a, ae] = ex("u6-ethos-pathos-logos"); assert.match(a, /✓<\/span> Effective use/); assert.match(a, /✗<\/span> Misuse/); assert.doesNotMatch(ae, /Effective use/);
  const [s] = ex("u2-credible-sources"); assert.match(s, /Relevant evidence/); assert.match(s, /Unsupported claim/);
});

test("persuasive goals card c04: each example names its goal (reinforce, change, act), as ChatGPT revised it", () => {
  const c04 = LS["u6-understanding-persuasion"].cards.find(c => c.id === "c04"), en = JSON.stringify(c04.body.en).toLowerCase();
  for (const w of ["reinforce", "change", "action"]) assert.ok(en.includes(w), w);
});
