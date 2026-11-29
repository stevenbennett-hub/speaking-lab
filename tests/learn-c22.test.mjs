// Curriculum Package C2.2 (ChatGPT, draft): Transactional Communication (w01d2) and Communication Barriers and Feedback
// (w01d3). Integrated unchanged by lesson id; placements and the two objective-check days merged with Mr. Bennett's
// authorization (Nov 25, 2026), without replacing the manifest, the existing checks or C2.1.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, lessons } from "./tools/learn-lib.mjs";

const V = C.view, IDS = ["u1-transactional-communication", "u1-communication-barriers"];
const LS = Object.fromEntries(IDS.map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames, pacing = readJson(join(SITE, "data/pacing.json"));
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);

test("C2.2 integrated by id: drafts, validator clean, card counts and minutes as delivered", () => {
  const want = { "u1-transactional-communication": [9, 10, 9, 11], "u1-communication-barriers": [7, 8, 7, 9] };
  for (const [id, [hs, col, mh, mc]] of Object.entries(want)) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.equal(C.placementCards(L, { kind: "initial" }, "hs").length, hs, id); assert.equal(C.placementCards(L, { kind: "initial" }, "col").length, col, id);
    assert.deepEqual(L.minutes, { hs: mh, col: mc });
  }
});

test("placements merged after C2.1, nothing replaced; objective checks merged by day with current revisions", () => {
  const at = l => manifest.placements.find(p => p.lesson === l);
  assert.deepEqual(at("u1-transactional-communication"), { lesson: "u1-transactional-communication", key: "w01d2", kind: "initial", order: 1 });
  assert.deepEqual(at("u1-communication-barriers"), { lesson: "u1-communication-barriers", key: "w01d3", kind: "initial", order: 1 });
  assert.ok(at("u1-respectful-audience") && at("u6-understanding-persuasion"), "C2.1 and C1.2 placements kept");
  for (const k of ["w01d2", "w01d3"]) {
    assert.equal(OC.days[k].status, "draft"); assert.equal(OC.days[k].objectivesRev, C.objectivesRev(lessons[k]), k + ": written for today's objectives");
    assert.equal(OC.days[k].checks.length, 1);
  }
  assert.deepEqual(C.validateObjectiveChecks(OC, context({})).errors, []);
});

test("objectives match the day; pacing, the chapter assignment and the existing activities are unchanged", () => {
  assert.equal(LS["u1-transactional-communication"].objectives.learn.en, lessons.w01d2.learn.en);
  assert.equal(LS["u1-communication-barriers"].objectives.learn.en, lessons.w01d3.learn.en);
  const w1 = pacing.weeks["1"] || pacing.weeks[1];
  assert.match(JSON.stringify(w1), /Read Ch\. 1\. Section 1\.3: the sender–receiver \(transactional\) model\. Watch a communication-model video, then label the diagram/);
  assert.match(JSON.stringify(w1), /Model in action: back-to-back drawing\./);
  for (const L of Object.values(LS)) assert.ok(L.readings.every(r => r.role === "explore"), "optional chapter links only, never new assignments");
  assert.ok(LS["u1-transactional-communication"].cards.some(c => c.type === "lab" && c.links.some(l => l.lab === "mlab")), "the communication-model lab stays the application");
  assert.match(LS["u1-communication-barriers"].cards.find(c => c.type === "practice").prompt.en, /Before the scheduled drawing activity/);
});

test("the original communication-model diagram: English and Spanish SVGs, accessible, self-contained", () => {
  const img = LS["u1-transactional-communication"].cards.find(c => c.image).image;
  for (const lg of ["en", "es"]) {
    const f = join(SITE, img.src[lg]); assert.ok(existsSync(f), f);
    const s = readFileSync(f, "utf8");
    assert.match(s, /<title[\s>]/); assert.doesNotMatch(s, /<script|<foreignObject|xlink:href="http|href="http/i);
    assert.ok(img.alt[lg].length > 20);
  }
  assert.equal(img.present, true);
});

test("policy and rendering: technology wording matches the policy; every card renders in both languages and pathways", () => {
  assert.match(LS["u1-communication-barriers"].cards.find(c => c.id === "c03").body.en.join(" "), /Watching unrelated media on a school computer divides attention\./);
  for (const L of Object.values(LS)) for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const h = C.placementCards(L, { kind: "initial" }, path).map((c, i) => V.guided(L, O({ lang, path }), i)).join("");
    assert.doesNotMatch(h, /undefined|\[object Object\]/, `${L.id} ${lang} ${path}`);
  }
});

test("production: both lessons, their placements, checks and diagrams are left out; the repository keeps them", () => {
  const dir = mkdtempSync(join(tmpdir(), "c22-prod-")), out = join(dir, "_site");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  for (const id of IDS) assert.ok(!existsSync(join(out, "data/learn", id + ".json")) && existsSync(join(LEARN_DIR, id + ".json")));
  assert.ok(!existsSync(join(out, "media/learn/u1-transactional-communication")));
  const M = readJson(join(out, "data/learn/index.json")), D = readJson(join(out, "data/learn/objective-checks.json")).days;
  assert.ok(!M.placements.some(p => IDS.includes(p.lesson))); assert.ok(!("w01d2" in D) && !("w01d3" in D));
  rmSync(dir, { recursive: true, force: true });
});
