// C3 Unit 2 integration (ChatGPT, draft): ten concept lessons for w03d1–w05d3 with 21 original diagram designs (42 English
// and Spanish SVGs). Integrated unchanged by id; placements and objective checks merged by day as drafts for instructor
// review (Mr. Bennett's C3 request). Also the final Unit 1 corrections he directed: the Speech Anxiety c04 typo and four
// rewritten objective checks (w01d4, w01d5, w02d1, w02d2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, lessons, c9v, isScene } from "./tools/learn-lib.mjs";

const V = C.view;
// id: [key, HS minutes, college minutes, diagram designs]
const WANT = {
  "u2-audience-analysis": ["w03d1", 8, 10, 2], "u2-listening-peer-feedback": ["w03d2", 7, 9, 2], "u2-topic-and-purpose": ["w03d3", 9, 11, 2],
  "u2-gale-search-strategies": ["w03d5", 7, 9, 2], "u2-reading-research-notes": ["w04d1", 8, 11, 2], "u2-apa-references": ["w04d2", 8, 10, 2],
  "u2-oral-citations": ["w04d3", 7, 9, 2], "u2-thesis-organization": ["w05d1", 9, 12, 2], "u2-speech-outlines": ["w05d2", 10, 12, 3],
  "u2-supporting-evidence": ["w05d3", 8, 11, 2]
};
const LS = Object.fromEntries(Object.keys(WANT).map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const pacing = readJson(join(SITE, "data/pacing.json")), labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);
const list = d => { const w = p => readdirSync(p, { withFileTypes: true }).flatMap(e => e.isDirectory() ? w(join(p, e.name)) : [join(p, e.name).slice(d.length)]); return w(d).sort(); };

test("C3 integrated by id as drafts: validator clean, minutes as delivered, the day's objective word for word, placements merged", () => {
  for (const [id, [key, mh, mc]] of Object.entries(WANT)) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" }); assert.equal(L.version, c9v(id, id === "u2-speech-outlines" ? "0.1.2" : ["u2-gale-search-strategies", "u2-reading-research-notes"].includes(id) ? "0.1.1" : "0.1.0")); // C9: + one patch for the small scene // Updated (C3 review): authorized corrections (I-31, I-32); C8: u2-speech-outlines 0.1.2, authorized Spanish terminology (I-37)
    assert.doesNotMatch(JSON.stringify(L.cards), /\bprofessor\b/, id + ": English says teacher");
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.deepEqual(L.minutes, { hs: mh, col: mc }, id);
    assert.deepEqual(manifest.placements.find(p => p.lesson === id), { lesson: id, key, kind: "initial", order: 1 });
    assert.equal(L.objectives.learn.en, lessons[key].learn.en, id + ": the day's learning objective, word for word");
  }
  // Credible Sources keeps both of its placements; nothing earlier was replaced.
  assert.deepEqual(manifest.placements.filter(p => p.lesson === "u2-credible-sources").map(p => p.key + ":" + p.kind), ["w03d4:initial", "w13d4:review"]);
  assert.equal(manifest.placements.length, 48); // Updated (C4/C5): 21 + seven Unit 3 + six Unit 4 placements. (C6/C7): + five Unit 5 + nine Unit 6.
  // Work days keep no concept lesson (research w04d4–w04d5, outline w05d4, due w05d5).
  for (const k of ["w04d4", "w04d5", "w05d4", "w05d5"]) assert.ok(!manifest.placements.some(p => p.key === k), k);
});

test("C3 visuals: 42 SVGs byte-for-byte as delivered, connected to their cards, bilingual, self-contained, never in production", () => {
  const sums = readFileSync(join(ROOT, "docs/learn/visuals/u2-visual-integrity.sha256"), "utf8").trim().split("\n").map(l => l.split(/\s+/));
  assert.equal(sums.length, 42);
  for (const [h, f] of sums) assert.equal(createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex"), h, f);
  let designs = 0;
  for (const [id, [, , , n]] of Object.entries(WANT)) {
    const imgs = LS[id].cards.filter(c => c.image && !isScene(c)).map(c => c.image); // C9 scenes are counted in learn-c9
    assert.equal(imgs.length, n, id + ": diagram designs"); designs += n;
    for (const im of imgs) {
      assert.equal(im.present, true); assert.equal(im.kind, "diagram"); assert.equal(im.license, "original"); assert.match(im.credit, /ChatGPT/);
      assert.ok(im.alt.en.length > 20 && im.alt.es.length > 20 && im.alt.en !== im.alt.es);
      for (const lang of ["en", "es"]) {
        assert.match(im.src[lang], new RegExp(`^media/learn/${id}/concept-\\d\\.${lang}\\.svg$`));
        const svg = readFileSync(join(SITE, im.src[lang]), "utf8");
        assert.match(svg, new RegExp(`^<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \\d+ \\d+" width="\\d+" height="\\d+" role="img" lang="${lang}" aria-labelledby="t d"`));
        assert.match(svg, /<title id="t">[^<]+<\/title><desc id="d">[^<]{20,}<\/desc>/);
        assert.match(svg, /<rect x="1" y="1" [^>]*fill="#FFFFFF"/, "a white panel: the same in light, dark and print");
        assert.doesNotMatch(svg, /<image|<script|href=|@import|<foreignObject|\son\w+=/i, "self-contained");
        assert.deepEqual([...new Set(svg.match(/url\([^)]*\)/g) || [])].filter(u => u !== "url(#arrow)"), [], "only internal references");
      }
      assert.notEqual(readFileSync(join(SITE, im.src.en), "utf8"), readFileSync(join(SITE, im.src.es), "utf8"));
    }
  }
  assert.equal(designs, 21);
  // Review artifacts (contact sheets, CSV inventories) are not in site/.
  assert.deepEqual(list(SITE).filter(f => /\.(jpe?g|csv)$/i.test(f) && /learn|u2-|visual|contact/i.test(f)), []);
});

test("C3 rendering: every card in both languages and both pathways; diagrams can be enlarged on screen, never in print", () => {
  for (const L of Object.values(LS)) for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const cards = C.placementCards(L, { kind: "initial" }, path);
    const h = cards.map((c, i) => V.guided(L, O({ lang, path }), i)).join("");
    assert.doesNotMatch(h, /undefined|\[object Object\]/, `${L.id} ${lang} ${path}`);
    const withImg = cards.filter(c => c.image && !isScene(c)).length; // C9: scenes have no Enlarge (not detailed graphics)
    assert.equal((h.match(/data-lr-zoom/g) || []).length, withImg, `${L.id} ${lang}: one Enlarge button per diagram`);
    assert.ok(h.includes(lang === "es" ? "Ampliar diagrama" : "Enlarge diagram"));
    const p = V.printable(L, O({ lang, path }));
    assert.doesNotMatch(p, /data-lr-zoom/, "no Enlarge button in print");
    assert.equal((p.match(/<img class="lr-img"/g) || []).length, cards.filter(c => c.image).length, `${L.id}: diagrams (and the C9 scene) print`);
  }
  // An illustration or photo (not an instructional diagram) gets no Enlarge button.
  const L = JSON.parse(JSON.stringify(LS["u2-apa-references"])), c = L.cards.find(x => x.image); c.image.kind = "photo";
  assert.doesNotMatch(V.guided(L, O(), C.placementCards(L, { kind: "initial" }, "hs").indexOf(C.placementCards(L, { kind: "initial" }, "hs").find(x => x.id === c.id))), /data-lr-zoom/);
});

test("objective checks: Unit 2 merged by day for the current objectives; Unit 1 rewritten as directed; shared classes keep each day's check", () => {
  for (const [, [key]] of Object.entries(WANT)) {
    const e = OC.days[key]; assert.ok(e, key); assert.equal(e.status, "draft"); assert.deepEqual(e.review, { en: "draft", es: "draft" });
    assert.equal(e.objectivesRev, C.objectivesRev(lessons[key]), key);
  }
  assert.deepEqual(C.validateObjectiveChecks(OC, context({})).errors, []);
  // Mr. Bennett's directions (C3): one question per day, each different, correct answers B, C, A, B.
  const U1 = { w01d4: ["What are you working toward when preparing to speak despite feeling nervous?", "b"], w01d5: ["What should you focus on when practicing your delivery today?", "c"],
    w02d1: ["How will you demonstrate responsible communication today?", "a"], w02d2: ["What should your speaking notes help you accomplish today?", "b"] };
  for (const [k, [q, right]] of Object.entries(U1)) {
    // Updated (C3 review): w01d4 and w02d2 also hold a proposed college check (id "col"), so the high school check is found by id.
    const e = OC.days[k], c = e.checks.find(x => x.id === "goal");
    assert.equal(e.status, "draft"); assert.equal(e.objectivesRev, C.objectivesRev(lessons[k]), k); assert.equal(e.checks.filter(x => x.aligns === "learn").length, 1);
    assert.equal(c.prompt.en, q); assert.ok(c.prompt.es.length > 20);
    assert.deepEqual(c.options.map(o => o.id), ["a", "b", "c"]); assert.deepEqual(c.options.filter(o => o.correct).map(o => o.id), [right], k);
    for (const o of c.options) { assert.ok(o.text.es && o.feedback.en && o.feedback.es, k + o.id); }
    assert.equal(new Set(c.options.map(o => o.feedback.en)).size, 3, k + ": feedback written for each choice");
  }
  assert.match(OC.days.w02d1.checks[0].options[2].feedback.en, /grammar and spelling.*disclose/);
  assert.match(OC.days.w01d5.checks[0].explanation.en, /approved accommodation/);
  assert.doesNotMatch(JSON.stringify(Object.keys(U1).map(k => OC.days[k])), /docente|maestro|audiencia|auriculares/);
  // C3 review (Mr. Bennett's directions): every Unit 2 check has its own question; correct answers in no fixed order.
  const U2Q = { w03d1: ["Why are we analyzing our audience before preparing a speech?", "c"], w03d2: ["What should your peer feedback help another speaker accomplish?", "a"],
    w03d3: ["What makes your Heritage Month topic ready for development?", "b"], w03d5: ["What should you have accomplished after today’s Gale search?", "b"],
    w04d1: ["What is the purpose of using Gale’s articles and Cite tool today?", "a"], w04d2: ["When is an APA reference ready to use?", "c"],
    w04d3: ["What should listeners learn when you cite a source aloud?", "a"], w05d1: ["What should your thesis and organizational pattern accomplish together?", "c"],
    w05d2: ["Why are we working with two different types of outlines?", "b"], w05d3: ["What should the evidence in your speech accomplish?", "a"] };
  for (const [k, [q, right]] of Object.entries(U2Q)) {
    const c = OC.days[k].checks.find(x => x.id === "goal");
    assert.equal(c.prompt.en, q, k); assert.deepEqual(c.options.filter(o => o.correct).map(o => o.id), [right], k);
    assert.equal(new Set(c.options.map(o => o.feedback.en)).size, c.options.length, k + ": feedback written for each choice");
    assert.ok(c.options.every(o => o.text.es && o.feedback.es) && c.prompt.es && c.explanation.es, k);
    assert.notEqual(c.explanation.en, c.options.find(o => o.correct).text.en, k + ": the explanation teaches, not repeats");
  }
  const stems = Object.values(OC.days).flatMap(d => d.checks.map(c => c.prompt.en));
  assert.equal(new Set(stems).size, stems.length, "no two checks in the course share a question");
  const seq = Object.keys(U2Q).map(k => U2Q[k][1]).join("");
  assert.ok(!/(abc|bca|cab){2}/.test(seq), "no rotating answer pattern (C3 had a, b, c, a, b, c…)");
  // Proposed college checks (C3 review), draft: from each day's college objective; the college pathway now has a check there.
  for (const [k, right] of [["w01d4", "a"], ["w02d2", "c"], ["w04d1", "b"]]) {
    const c = OC.days[k].checks.find(x => x.id === "col");
    assert.equal(c.aligns, "col"); assert.equal(OC.days[k].status, "draft"); assert.ok(lessons[k].col, k);
    assert.deepEqual(c.options.filter(o => o.correct).map(o => o.id), [right], k);
    assert.deepEqual(C.objectiveChecksFor([k], OC, lessons, "col", { teacher: true }).map(x => x.id), ["col"], k + ": college sees its own check");
    assert.deepEqual(C.objectiveChecksFor([k], OC, lessons, "hs", { teacher: true }).map(x => x.id), ["goal"], k + ": high school is unchanged");
  }
  // Shared classes (for example w03d1 + w03d2): both days keep their check.
  const ids = keys => C.objectiveChecksFor(keys, OC, lessons, "hs", { teacher: true }).map(c => c.key);
  assert.deepEqual(ids(["w03d1", "w03d2"]), ["w03d1", "w03d2"]);
  assert.deepEqual(ids(["w01d4", "w01d5"]), ["w01d4", "w01d5"]);
  assert.deepEqual(ids(["w05d1", "w05d2", "w05d3"]), ["w05d1", "w05d2"], "still at most two per class");
});

test("final Unit 1 correction: Speech Anxiety c04 typo fixed (0.1.2), nothing else in the card changed", () => {
  const L = readJson(join(LEARN_DIR, "u1-speech-anxiety.json")), c = L.cards.find(x => x.id === "c04");
  assert.equal(L.version, c9v(L.id, "0.1.2")); assert.equal(L.status, "draft"); // C9: + the opening scene
  assert.match(c.body.en[0], /talk privately with your teacher to plan support\.$/); assert.doesNotMatch(JSON.stringify(c), /teacherto/);
  assert.ok(L.changes.some(x => /teacherto.*teacher to/.test(x.note)));
});

test("pacing and policy: pacing unchanged; the AI default matches the class policy; device wording matches", () => {
  assert.ok(JSON.stringify(pacing.weeks["4"]).includes("Research work day.") && JSON.stringify(pacing.weeks["5"]).includes("Outline work day."));
  assert.equal(readJson(join(SITE, "data/ai-permissions.json")).default, "grammar");
  assert.match(JSON.stringify(LS["u2-reading-research-notes"]), /grammar and spelling feedback on your own writing only/);
  assert.match(JSON.stringify(LS["u2-listening-peer-feedback"]), /close your district computer and put away earbuds unless an approved accommodation requires their use/);
  for (const L of Object.values(LS)) assert.ok((L.readings || []).every(r => r.role === "explore"), L.id);
});

test("production: the ten lessons, their placements, check days and visuals are left out; the repository keeps them", () => {
  const dir = mkdtempSync(join(tmpdir(), "u2-prod-")), out = join(dir, "_site");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  const M = readJson(join(out, "data/learn/index.json")), D = readJson(join(out, "data/learn/objective-checks.json")).days;
  for (const [id, [key]] of Object.entries(WANT)) {
    assert.ok(!existsSync(join(out, "data/learn", id + ".json")) && existsSync(join(LEARN_DIR, id + ".json")));
    assert.ok(!existsSync(join(out, "media/learn", id)) && existsSync(join(SITE, "media/learn", id)));
    assert.ok(!M.placements.some(p => p.lesson === id)); assert.ok(!(key in D));
  }
  for (const k of ["w01d4", "w01d5", "w02d1", "w02d2"]) assert.ok(!(k in D), k + ": the rewritten draft checks stay out too");
  rmSync(dir, { recursive: true, force: true });
});
