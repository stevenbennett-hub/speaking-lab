// Unit 1 completion (C2.3–C2.6, ChatGPT, draft): Speech Anxiety (w01d4), Delivery Fundamentals (w01d5), Ethical
// Communication (w02d1), Keyword Rehearsal (w02d2). Integrated unchanged by id; placements and objective checks merged with
// Mr. Bennett's authorization (Nov 25, 2026) without replacing the manifest, the earlier checks or C2.1/C2.2.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, lessons } from "./tools/learn-lib.mjs";

const V = C.view;
const WANT = { "u1-speech-anxiety": ["w01d4", 8, 9, 8, 10], "u1-delivery-fundamentals": ["w01d5", 8, 9, 9, 11], "u1-ethical-communication": ["w02d1", 9, 10, 10, 13], "u1-keyword-rehearsal": ["w02d2", 7, 8, 7, 9] };
const LS = Object.fromEntries(Object.keys(WANT).map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames, pacing = readJson(join(SITE, "data/pacing.json"));
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);

test("integrated by id as drafts: validator clean, card counts and minutes as delivered, placements merged, nothing replaced", () => {
  for (const [id, [key, hs, col, mh, mc]] of Object.entries(WANT)) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.equal(C.placementCards(L, { kind: "initial" }, "hs").length, hs, id); assert.equal(C.placementCards(L, { kind: "initial" }, "col").length, col, id);
    assert.deepEqual(L.minutes, { hs: mh, col: mc });
    assert.deepEqual(manifest.placements.find(p => p.lesson === id), { lesson: id, key, kind: "initial", order: 1 });
    assert.equal(L.objectives.learn.en, lessons[key].learn.en, id + ": the day's learning objective, word for word");
  }
  for (const id of ["u1-respectful-audience", "u1-transactional-communication", "u1-communication-barriers", "u6-understanding-persuasion"]) assert.ok(manifest.placements.some(p => p.lesson === id), id + " kept");
});

test("objective checks merged by day; each written for the current objectives (revision verified)", () => {
  for (const [, [key]] of Object.entries(WANT)) {
    const e = OC.days[key]; assert.ok(e, key); assert.equal(e.status, "draft");
    assert.equal(e.objectivesRev, C.objectivesRev(lessons[key]), key);
  }
  assert.deepEqual(C.validateObjectiveChecks(OC, context({})).errors, []);
  for (const k of ["w01d2", "w01d3", "w03d4", "w13d1", "w13d4"]) assert.ok(OC.days[k], k + " kept");
});

test("pacing, chapter assignments and existing activities unchanged; readings optional; the AI default matches the class policy", () => {
  const P = JSON.stringify(pacing.weeks["1"] || pacing.weeks[1]) + JSON.stringify(pacing.weeks["2"] || pacing.weeks[2]);
  for (const s of ["Section 1.2: why nerves are normal", "Delivery basics: eye contact, voice, posture", "Read Ch. 3. Ethics, plagiarism, citing sources out loud, and the AI policy", "Rehearse with a partner"]) assert.ok(P.includes(s), s);
  for (const L of Object.values(LS)) assert.ok((L.readings || []).every(r => r.role === "explore"), L.id);
  const ai = readJson(join(SITE, "data/ai-permissions.json")).default;
  assert.equal(ai, "grammar");
  assert.match(LS["u1-ethical-communication"].cards.find(c => c.id === "c05").body.en.join(" "), /The class default is AI feedback on grammar and spelling in your own written work only/);
});

test("rendering: every card in both languages and both pathways; practice cards skippable and never collect anything", () => {
  for (const L of Object.values(LS)) for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const cards = C.placementCards(L, { kind: "initial" }, path);
    const h = cards.map((c, i) => V.guided(L, O({ lang, path }), i)).join("");
    assert.doesNotMatch(h, /undefined|\[object Object\]/, `${L.id} ${lang} ${path}`);
    const i = cards.findIndex(c => c.type === "practice");
    if (i >= 0) { const p = V.guided(L, O({ lang, path }), i); assert.match(p, new RegExp(`data-lr-go="${i + 1}"`)); assert.doesNotMatch(p.slice(p.indexOf("lr-type-practice"), p.indexOf("lr-nav")), /<input|<textarea|<audio|getUserMedia|MediaRecorder/i); }
  }
});

test("production: the four lessons, placements and check days are left out; the repository keeps them", () => {
  const dir = mkdtempSync(join(tmpdir(), "u1-prod-")), out = join(dir, "_site");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  const M = readJson(join(out, "data/learn/index.json")), D = readJson(join(out, "data/learn/objective-checks.json")).days;
  for (const [id, [key]] of Object.entries(WANT)) { assert.ok(!existsSync(join(out, "data/learn", id + ".json")) && existsSync(join(LEARN_DIR, id + ".json"))); assert.ok(!M.placements.some(p => p.lesson === id)); assert.ok(!(key in D)); }
  rmSync(dir, { recursive: true, force: true });
});
