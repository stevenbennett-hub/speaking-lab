// C6 (Unit 5, Narrative Speaking) and C7 (Unit 6, Persuasive Speaking), ChatGPT, draft: fourteen concept lessons with 28
// original diagram designs (56 English and Spanish SVGs). Integrated unchanged by id; placements and objective checks
// merged by day as drafts, as Mr. Bennett directed. Also the C4/C5-review visual refinements (Units 3-6, one-time tool).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, lessons, keyDates, c9v, isScene } from "./tools/learn-lib.mjs";

const V = C.view;
// id: [key, college-only diagrams]; every lesson: 8 / 10 minutes, two diagram designs
const WANT = {
  "u5-stories-attention": ["w11d1", 0], "u5-choose-story": ["w11d2", 0], "u5-narrative-arc": ["w11d3", 0], "u5-vivid-details": ["w11d4", 0],
  "u5-narrative-rehearsal": ["w11d5", 0], "u6-debatable-question": ["w13d2", 1], "u6-claim-arguments": ["w13d3", 0], "u6-evidence-map": ["w13d5", 0],
  "u6-sound-reasoning": ["w14d1", 0], "u6-fallacies-ads": ["w14d2", 0], "u6-persuasive-slides": ["w14d3", 1], "u6-counterargument": ["w14d4", 0],
  "u6-persuasive-closing": ["w15d2", 0], "u6-persuasive-rehearsal": ["w15d3", 0]
};
const LS = Object.fromEntries(Object.keys(WANT).map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);

test("C6/C7 integrated by id as drafts: 47 lessons in all; validator clean; the day's objective; every group meets every placement", () => {
  const all = readdirSync(LEARN_DIR).filter(f => /^u\d-.*\.json$/.test(f));
  assert.equal(all.length, 47, "47 draft concept lessons (33 + 5 + 9), none removed");
  assert.equal(manifest.placements.length, 48);
  for (const [id, [key]] of Object.entries(WANT)) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    // 0.1.0 as delivered; C6/C7 review: six lessons are 0.1.1 after svg-metadata.py corrected their alt text (titles, ".."),
    // and u5-narrative-rehearsal is 0.1.1 after the authorized college narrative time (4-6 minutes, I-41).
    // Updated (C10.9, Nov 27): + one patch where a C10.9 Unit 5 photograph was added (u5-stories-attention 0.1.2 → 0.1.3).
    assert.match(L.version, /^0\.1\.[0-3]$/, id); // C9: + one patch where a scene was added assert.ok(L.changes.every(c => c.by === "ChatGPT" || /^Claude \((directed|authorized) by Mr\. Bennett/.test(c.by)), id);
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.deepEqual(L.minutes, { hs: 8, col: 10 }, id);
    assert.deepEqual(manifest.placements.find(p => p.lesson === id), { lesson: id, key, kind: "initial", order: 1 });
    assert.equal(L.objectives.learn.en, lessons[key].learn.en, id);
    assert.ok((L.readings || []).every(r => r.role === "explore"), id);
    for (const s of ["fall", "spring"]) for (const g of ["odd", "even"]) for (const lv of ["hs", "col"]) assert.ok(keyDates(s, g, lv)[key], `${id} ${s} ${g} ${lv}: taught`);
  }
  // The earlier Unit 6 lessons and the credible-sources review are unchanged.
  for (const p of ["u6-understanding-persuasion@w13d1", "u6-ethos-pathos-logos@w13d1", "u2-credible-sources@w13d4"]) assert.ok(manifest.placements.some(x => x.lesson + "@" + x.key === p), p);
  // Speech, research and work days keep no new concept lesson (w13d4 keeps only the C1.2 credible-sources review).
  for (const k of ["w12d1", "w12d2", "w12d3", "w12d4", "w12d5", "w15d1", "w15d4", "w15d5", "w16d1", "w16d2", "w16d3", "w16d4", "w16d5"]) assert.ok(!manifest.placements.some(p => p.key === k), k);
});

test("C6/C7 objective checks: merged by day, current revisions, college checks where the day has a college objective; distinct questions", () => {
  for (const [, [key]] of Object.entries(WANT)) {
    const e = OC.days[key]; assert.equal(e.status, "draft"); assert.equal(e.objectivesRev, C.objectivesRev(lessons[key]), key);
    assert.deepEqual(e.checks.map(c => c.aligns).sort(), lessons[key].col ? ["col", "learn"] : ["learn"], key);
    for (const c of e.checks) assert.equal(new Set(c.options.map(o => o.feedback.en)).size, c.options.length, key + c.id);
  }
  const stems = Object.values(OC.days).flatMap(d => d.checks.map(c => c.prompt.en));
  assert.equal(new Set(stems).size, stems.length, "no two checks in the course share a question");
  assert.deepEqual(C.validateObjectiveChecks(OC, context({})).errors, []);
});

test("C6/C7 visuals: 56 SVGs match their manifests (refined files regenerated), two per lesson, bilingual, self-contained", () => {
  for (const u of ["u5", "u6"]) {
    const sums = readFileSync(join(ROOT, `docs/learn/visuals/${u}-visual-integrity.sha256`), "utf8").trim().split("\n").map(l => l.split(/\s+/));
    assert.equal(sums.length, u === "u5" ? 20 : 36);
    for (const [h, f] of sums) assert.equal(createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex"), h, f);
  }
  for (const [id, [, colOnly]] of Object.entries(WANT)) {
    const cards = LS[id].cards.filter(c => c.image && !isScene(c)); // C9 scenes: learn-c9
    assert.equal(cards.length, 2, id); assert.equal(cards.filter(c => c.path === "col").length, colOnly, id + ": college-only diagrams");
    for (const c of cards) {
      const im = c.image;
      assert.equal(im.present, true); assert.equal(im.kind, "diagram"); assert.match(im.credit, /ChatGPT/); assert.ok(im.alt.en.length > 15 && im.alt.es.length > 15 && im.alt.en !== im.alt.es);
      for (const lang of ["en", "es"]) {
        const svg = readFileSync(join(SITE, im.src[lang]), "utf8");
        assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]*viewBox="0 0 \d+ \d+"[^>]*role="img"/);
        // C6/C7 review: lang, a title id and a description (the card's alt text) were added by tests/tools/svg-metadata.py.
        assert.match(svg, new RegExp(`^<svg [^>]*role="img" lang="${lang}" aria-labelledby="t d">`), "language metadata");
        assert.match(svg, /<title id="t">[^<]+<\/title><desc id="d">[^<]+<\/desc><rect width="\d+" height="\d+" rx="\d+" fill="#FFFFFF"\/>/, "a title, a description and a white panel");
        assert.equal(svg.match(/<desc id="d">([^<]+)</)[1], im.alt[lang].replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "the description is the card's alt text");
        assert.doesNotMatch(svg, /<image|<script|href=|@import|<foreignObject|\son\w+=/i, "self-contained");
        assert.ok(+(svg.match(/font-size="([\d.]+)"/g) || []).map(s => s.match(/[\d.]+/)[0]).sort((a, b) => a - b)[0] >= 27, "labels at least 27 px in a 1200 px drawing");
      }
    }
  }
});

test("C6/C7 review: distinct diagram titles, metadata tool idempotent, explanations teach a principle", () => {
  const out = execFileSync("python3", [join(ROOT, "tests/tools/svg-metadata.py"), "--dry"], { cwd: ROOT, encoding: "utf8" });
  assert.match(out, /^0 of 56 files would change\./, "the metadata is already applied");
  const titles = { en: [], es: [] };
  for (const L of Object.values(LS)) for (const c of L.cards.filter(c => c.image && !isScene(c))) for (const l of ["en", "es"]) {
    titles[l].push(readFileSync(join(SITE, c.image.src[l]), "utf8").match(/<title id="t">([^<]+)</)[1]);
    assert.doesNotMatch(c.image.alt[l], /\.\.$/, L.id + " " + c.id);
  }
  for (const l of ["en", "es"]) {
    assert.equal(new Set(titles[l]).size, titles[l].length, l + ": no two Units 5-6 diagrams share a title");
    assert.ok(!titles[l].some(t => /^Compar(e storytelling choices|a decisiones narrativas)$/.test(t)), l);
  }
  for (const [, [key]] of Object.entries(WANT)) for (const c of OC.days[key].checks) {
    const right = c.options.find(o => o.correct);
    for (const l of ["en", "es"]) assert.notEqual(c.explanation[l], right.feedback[l], `${key} ${c.id} ${l}: the explanation is not the feedback repeated`);
    assert.ok(c.explanation.en.length > 120, `${key} ${c.id}: the explanation states a principle`);
  }
});

test("visual refinements (C4/C5 review): applied once, idempotent, hashes regenerated; no interchangeable icons left in step sequences", () => {
  const out = execFileSync("python3", [join(ROOT, "tests/tools/visual-refine.py"), "--dry"], { cwd: ROOT, encoding: "utf8" });
  assert.match(out, /\n0 of 108 files would change\./, "every refinement is already applied");
  for (const f of ["u3-challenges-legacy/concept-1", "u3-informative-foundations/concept-2", "u3-rehearse-revise/concept-1", "u3-roots-achievements/concept-1", "u4-concrete-directions/concept-2", "u4-demo-rehearsal/concept-1"])
    for (const l of ["en", "es"]) {
      const s = readFileSync(join(SITE, "media/learn", f + "." + l + ".svg"), "utf8");
      assert.doesNotMatch(s, /r="13" fill="none"|h54 v35 h-22 l-13 13|h29 l13 13 v41 h-42 z/, f + ": icons removed");
      assert.match(s, />1<\/text>[\s\S]*>2<\/text>[\s\S]*>3<\/text>/, f + ": the numbers keep the order");
    }
  const pa = readFileSync(join(SITE, "media/learn/u3-presentation-aids/concept-2.en.svg"), "utf8");
  assert.ok(pa.indexOf('r="19"') < pa.indexOf('r="25"'), "Find (left) shows the magnifier, Check the check mark");
  assert.match(readFileSync(join(SITE, "media/learn/u4-plan-process/concept-1.en.svg"), "utf8"), /r="24" fill="none"[^>]*\/><path d="M[\d.]+ [\d.]+ V/, "Manageable: a clock");
  for (const u of ["u3", "u4", "u5", "u6"]) for (const f of readdirSync(join(SITE, "media/learn")).filter(d => d.startsWith(u + "-") && !/ethos-pathos|understanding-persuasion/.test(d)))
    for (const s of readdirSync(join(SITE, "media/learn", f)).map(x => readFileSync(join(SITE, "media/learn", f, x), "utf8")))
      for (const m of s.matchAll(/font-size="([\d.]+)"[^>]*>([^<]*)</g)) if (m[2].trim() && !/^[\d•\s]+$/.test(m[2])) assert.ok(+m[1] >= 18, `${f}: “${m[2]}” is ${m[1]} px`);
  const arc = readFileSync(join(SITE, "media/learn/u5-narrative-arc/concept-1.es.svg"), "utf8");
  assert.match(arc, /y="122"[^>]*>Punto de giro</, "the turning-point label sits above its point, off the line");
});

test("C6/C7 rendering: both languages and pathways; Enlarge on screen, never in print; college-only diagrams only on the college path", () => {
  for (const L of Object.values(LS)) for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const cards = C.placementCards(L, { kind: "initial" }, path);
    const h = cards.map((c, i) => V.guided(L, O({ lang, path }), i)).join("");
    assert.doesNotMatch(h, /undefined|\[object Object\]/, `${L.id} ${lang} ${path}`);
    const n = cards.filter(c => c.image && !isScene(c)).length; // C9 scenes have no Enlarge
    assert.equal((h.match(/data-lr-zoom/g) || []).length, n, `${L.id} ${lang} ${path}`);
    assert.equal(n, path === "col" ? 2 : 2 - WANT[L.id][1], `${L.id} ${path}: diagrams shown`);
    const p = V.printable(L, O({ lang, path })); assert.doesNotMatch(p, /data-lr-zoom/);
  }
});

test("production: the fourteen lessons, placements, check days and visuals are left out; the repository keeps them", () => {
  const dir = mkdtempSync(join(tmpdir(), "u56-prod-")), out = join(dir, "_site");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  const M = readJson(join(out, "data/learn/index.json")), D = readJson(join(out, "data/learn/objective-checks.json")).days;
  for (const [id, [key]] of Object.entries(WANT)) {
    assert.ok(!existsSync(join(out, "data/learn", id + ".json")) && existsSync(join(LEARN_DIR, id + ".json")));
    assert.ok(!existsSync(join(out, "media/learn", id)) && existsSync(join(SITE, "media/learn", id)));
    assert.ok(!M.placements.some(p => p.lesson === id)); assert.ok(!(key in D));
  }
  rmSync(dir, { recursive: true, force: true });
});
