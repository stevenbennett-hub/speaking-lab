// C4 (Unit 3, Informative Speaking / Heritage Month) and C5 (Unit 4, How-To / Demonstration), ChatGPT, draft: thirteen
// concept lessons with 26 original diagram designs (52 English and Spanish SVGs). Integrated unchanged by id; placements
// and objective checks merged by day as drafts, as Mr. Bennett directed. Three placements fold for one group (I-34).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, lessons, keyDates, c9v, isScene } from "./tools/learn-lib.mjs";

const V = C.view;
// id: [key, HS minutes, college minutes] (as delivered; each lesson has two diagram designs, c03 and c04)
const WANT = {
  "u3-informative-foundations": ["w06d1", 8, 10], "u3-speech-openings-closings": ["w06d2", 9, 12], "u3-roots-achievements": ["w06d3", 7, 9],
  "u3-challenges-legacy": ["w06d4", 8, 10], "u3-true-stories": ["w06d5", 7, 9], "u3-presentation-aids": ["w07d1", 9, 12], "u3-rehearse-revise": ["w07d3", 7, 9],
  "u4-delivery-methods": ["w09d1", 8, 10], "u4-concrete-directions": ["w09d2", 7, 9], "u4-plan-process": ["w09d3", 9, 11],
  "u4-step-visuals": ["w09d4", 8, 10], "u4-props-and-speaking": ["w09d5", 7, 9], "u4-demo-rehearsal": ["w10d1", 8, 10]
};
const LS = Object.fromEntries(Object.keys(WANT).map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);

test("C4/C5 integrated by id as drafts: validator clean, minutes as delivered, the day's objective word for word, placements merged", () => {
  for (const [id, [key, mh, mc]] of Object.entries(WANT)) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    // C8: three lessons whose objectives copy a daily objective are 0.1.1 after the authorized Spanish terminology change (I-37).
    assert.equal(L.version, c9v(L.id, ["u3-speech-openings-closings", "u3-true-stories", "u4-props-and-speaking"].includes(L.id) ? "0.1.1" : "0.1.0"), L.id); // C9: + one patch where a scene was added
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.deepEqual(L.minutes, { hs: mh, col: mc }, id);
    // Updated (C8): the authorized short-week fallbacks (ifFolded) on the three placements that fold for one group.
    const IFF = { "u3-challenges-legacy": { "spring odd": "w07d1" }, "u3-true-stories": { "spring odd": "w07d1" }, "u4-demo-rehearsal": { "fall odd": "w09d5" } };
    assert.deepEqual(manifest.placements.find(p => p.lesson === id), Object.assign({ lesson: id, key, kind: "initial", order: 1 }, IFF[id] ? { ifFolded: IFF[id] } : {}));
    assert.equal(L.objectives.learn.en, lessons[key].learn.en, id + ": the day's learning objective, word for word");
    assert.ok((L.readings || []).every(r => r.role === "explore"), id + ": assigned readings come only from pacing");
  }
  // Protected days keep no concept lesson: references work (w07d2), revision and final rehearsal (w07d4, w07d5), all speech
  // and reflection days (week 8, w10d2–w10d5).
  for (const k of ["w07d2", "w07d4", "w07d5", "w08d1", "w08d2", "w08d3", "w08d4", "w08d5", "w10d2", "w10d3", "w10d4", "w10d5"])
    assert.ok(!manifest.placements.some(p => p.key === k), k);
  // Unit 2 and Unit 6 placements intact.
  for (const p of ["u2-credible-sources@w03d4", "u2-credible-sources@w13d4", "u6-understanding-persuasion@w13d1", "u6-ethos-pathos-logos@w13d1"])
    assert.ok(manifest.placements.some(x => x.lesson + "@" + x.key === p), p);
});

test("folded placements (I-34): exactly three, each reported, none hidden; every other group meets the lesson", () => {
  const folded = [];
  for (const s of ["fall", "spring"]) for (const g of ["odd", "even"]) {
    const d = keyDates(s, g);
    for (const [id, [key]] of Object.entries(WANT)) if (!d[key]) folded.push(`${id} ${s} ${g}`);
  }
  assert.deepEqual(folded.sort(), ["u3-challenges-legacy spring odd", "u3-true-stories spring odd", "u4-demo-rehearsal fall odd"]);
  const doc = readFileSync(join(ROOT, "docs/learn/review/SCHEDULING_REVIEW.md"), "utf8");
  for (const k of ["w06d4", "w06d5", "w10d1", "w04d4", "w04d5"]) assert.match(doc, new RegExp(k), k);
  assert.match(doc, /No pacing was changed/);
  // Updated (C8): Mr. Bennett decided I-34 (short-week protection authorized and built); the folds themselves remain and are
  // still listed exactly above and in SCHEDULING_REVIEW.md, and each folded lesson now has an optional fallback.
  assert.ok(readJson(join(ROOT, "docs/learn/review/issues.json")).issues.some(i => i.id === "I-34" && i.status === "decided"));
  assert.ok(manifest.placements.filter(p => p.ifFolded).length === 3);
});

test("C4/C5 visuals: 52 SVGs byte-for-byte as delivered, two per lesson, bilingual, self-contained", () => {
  let n = 0;
  for (const u of ["u3", "u4"]) {
    const sums = readFileSync(join(ROOT, `docs/learn/visuals/${u}-visual-integrity.sha256`), "utf8").trim().split("\n").map(l => l.split(/\s+/));
    assert.equal(sums.length, u === "u3" ? 28 : 24);
    for (const [h, f] of sums) { assert.equal(createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex"), h, f); n++; }
  }
  assert.equal(n, 52);
  for (const [id, L] of Object.entries(LS)) {
    const imgs = L.cards.filter(c => c.image && !isScene(c)).map(c => c.image); // C9 scenes: learn-c9
    assert.equal(imgs.length, 2, id);
    for (const im of imgs) {
      assert.equal(im.present, true); assert.equal(im.kind, "diagram"); assert.equal(im.license, "original"); assert.match(im.credit, /ChatGPT/);
      assert.ok(im.alt.en.length > 20 && im.alt.es.length > 20 && im.alt.en !== im.alt.es);
      for (const lang of ["en", "es"]) {
        const svg = readFileSync(join(SITE, im.src[lang]), "utf8");
        assert.match(svg, new RegExp(`^<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \\d+ \\d+" width="\\d+" height="\\d+" role="img" lang="${lang}" aria-labelledby="t d"`));
        assert.match(svg, /<title id="t">[^<]+<\/title><desc id="d">[^<]{20,}<\/desc>/);
        assert.match(svg, /<rect x="1" y="1" [^>]*fill="#FFFFFF"/, "a white panel: the same in light, dark and print");
        assert.doesNotMatch(svg, /<image|<script|href=|@import|<foreignObject|\son\w+=/i, "self-contained");
        assert.deepEqual([...new Set(svg.match(/url\([^)]*\)/g) || [])].filter(u => u !== "url(#arrow)"), [], "only internal references");
      }
    }
  }
});

test("C4/C5 rendering: both languages and pathways; Enlarge on every diagram on screen, never in print", () => {
  for (const L of Object.values(LS)) for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const cards = C.placementCards(L, { kind: "initial" }, path);
    const h = cards.map((c, i) => V.guided(L, O({ lang, path }), i)).join("");
    assert.doesNotMatch(h, /undefined|\[object Object\]/, `${L.id} ${lang} ${path}`);
    assert.equal((h.match(/data-lr-zoom/g) || []).length, 2, `${L.id} ${lang} ${path}`); // C9 scenes have no Enlarge
    const p = V.printable(L, O({ lang, path }));
    assert.doesNotMatch(p, /data-lr-zoom/); assert.equal((p.match(/<img class="lr-img"/g) || []).length, 2 + cards.filter(isScene).length, `${L.id}: diagrams (and a C9 scene) print`);
  }
});

test("C4/C5 objective checks: rewritten to the Unit 2 standard (C4/C5 review), draft, for the current objectives", () => {
  for (const [, [key]] of Object.entries(WANT)) {
    const e = OC.days[key]; assert.ok(e, key); assert.equal(e.status, "draft"); assert.equal(e.objectivesRev, C.objectivesRev(lessons[key]), key);
    // Updated (C4/C5 review): w10d1 also holds a proposed college check.
    assert.equal(e.checks.filter(c => c.aligns === "learn").length, 1, key); assert.equal(e.checks.length, key === "w10d1" ? 2 : 1, key);
    const c = e.checks.find(x => x.id === "goal"), right = c.options.find(o => o.correct);
    assert.equal(new Set(c.options.map(o => o.feedback.en)).size, c.options.length, key + ": feedback written for each choice");
    assert.ok(c.options.every(o => !/That is a different task/.test(o.feedback.en)), key + ": no generic feedback line");
    assert.notEqual(c.explanation.en, right.text.en, key + ": the explanation teaches, not repeats");
    assert.ok(c.prompt.es && c.explanation.es && c.options.every(o => o.text.es && o.feedback.es), key);
  }
  assert.deepEqual(C.validateObjectiveChecks(OC, context({})).errors, []);
  // Was "bcabcabbcabca" as delivered (I-35); now in no rotating order.
  const seq = Object.values(WANT).map(([k]) => OC.days[k].checks.find(x => x.id === "goal").options.find(o => o.correct).id).join("");
  assert.equal(seq, "accbabcbacaba"); assert.ok(!/(abc|bca|cab){2}/.test(seq));
  // Proposed college checks (draft): w10d1's correct answer names both the full timed rehearsal with props and the outline.
  const w10 = OC.days.w10d1.checks.find(x => x.id === "col"), r10 = w10.options.find(o => o.correct).text.en;
  assert.equal(w10.aligns, "col"); assert.match(r10, /full timed rehearsal with your props/); assert.match(r10, /preparation outline submitted/);
  const w02 = OC.days.w02d2.checks.find(x => x.id === "col").options.find(o => o.correct).text.en;
  assert.match(w02, /Completing your key-word speaking outline/); assert.match(w02, /rehearsing extemporaneously/);
  const w01 = OC.days.w01d4.checks.find(x => x.id === "col");
  assert.match(w01.options.find(o => o.correct).text.en, /textbook.*artifact/); assert.match(w01.options.find(o => o.correct).text.es, /objeto significativo/);
  assert.doesNotMatch(JSON.stringify(w01.options) + w01.explanation.es, /artefacto/, "student-facing Spanish says objeto significativo");
  assert.match(OC.days.w04d1.checks.find(x => x.id === "col").options.find(o => o.correct).text.en, /main claim.*Peer-Reviewed filter.*Cite tool/);
  assert.match(lessons.w01d4.col.es, /artefacto/, "the authoritative college objective itself is unchanged");
  assert.ok(readJson(join(ROOT, "docs/learn/review/issues.json")).issues.some(i => i.id === "I-35" && i.status === "resolved"));
});

test("production: the thirteen lessons, placements, check days and visuals are left out; the repository keeps them", () => {
  const dir = mkdtempSync(join(tmpdir(), "u34-prod-")), out = join(dir, "_site");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  const M = readJson(join(out, "data/learn/index.json")), D = readJson(join(out, "data/learn/objective-checks.json")).days;
  for (const [id, [key]] of Object.entries(WANT)) {
    assert.ok(!existsSync(join(out, "data/learn", id + ".json")) && existsSync(join(LEARN_DIR, id + ".json")));
    assert.ok(!existsSync(join(out, "media/learn", id)) && existsSync(join(SITE, "media/learn", id)));
    assert.ok(!M.placements.some(p => p.lesson === id)); assert.ok(!(key in D));
  }
  rmSync(dir, { recursive: true, force: true });
});

test("review documents (C3 review): counts come from the data, resolved issues are marked, the summary stays concise", () => {
  const dir = mkdtempSync(join(tmpdir(), "packet-")), out = join(dir, "p.html"), sum = join(dir, "s.html");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/review-packet.mjs"), out], { cwd: ROOT, encoding: "utf8" });
  execFileSync(process.execPath, [join(ROOT, "tests/tools/review-packet.mjs"), sum, "--summary"], { cwd: ROOT, encoding: "utf8" });
  const h = readFileSync(out, "utf8"), s = readFileSync(sum, "utf8"); rmSync(dir, { recursive: true, force: true });
  const inv = readFileSync(join(ROOT, "docs/learn/narration/narration-inventory.csv"), "utf8").trim().split("\n").length - 1;
  const n = readdirLessons();
  assert.match(h, new RegExp(`Counts now: ${n} lessons, ${manifest.placements.length} placements, ${Object.keys(OC.days).length} objective-check days`));
  // Updated (C8): Extended Learning adds five language-neutral scene illustrations (one file each, no text in the art).
  const [, designs, files, shared] = h.match(/(\d+) visual designs \((\d+) files; (\d+) language-neutral illustrations\)/); assert.equal(+files, 2 * +designs - +shared, "every other design in English and Spanish");
  assert.match(h, new RegExp(`${inv} narration scripts`)); assert.doesNotMatch(h, /\{\{\w+\}\}/, "every placeholder filled");
  assert.match(h, new RegExp(`All ${n} lessons, the ${Object.keys(OC.days).length} objective-check days`), "I-01 uses the current counts");
  assert.doesNotMatch(h, /All ten lessons|392 narration scripts/, "no stale counts");
  const reg = readJson(join(ROOT, "docs/learn/review/issues.json")).issues;
  for (const i of reg.filter(i => i.status !== "open")) assert.match(h, new RegExp(`<tr class="rp-resolved"><td>${i.id}</td>`), i.id + " is shaded as " + i.status);
  assert.match(h, /<b>RESOLVED<\/b>/);
  assert.ok(s.length < 40000, "the decision summary stays concise with " + n + " lessons");
});
// Updated (C8): the five Extended Learning (x-) lessons are reviewed in the same packet and counted with the lessons.
const readdirLessons = () => readdirSync(LEARN_DIR).filter(f => /^(u\d|x)-.*\.json$/.test(f)).length;
