// Concept lessons, slice L3.1: pathway textbook readings (refinement A), practice cards (B), pronunciation and cognates (C),
// per-language images (D), descriptive example labels, the college chapter-link switch, the three original diagrams and the
// production filter for localized draft media. Browser checks: tests/browser/learn_l31.py.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, cpSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { C, ROOT, SITE, EXAMPLES, LEARN_DIR, readJson, context, textbooks, assignedChapters } from "./tools/learn-lib.mjs";
import { buildProduction, verifyArtifact } from "./tools/learn-prod-filter.mjs";

const V = C.view, clone = x => JSON.parse(JSON.stringify(x));
const EX = readJson(join(EXAMPLES, "u6-understanding-persuasion.example.json"));
const FX = readJson(join(EXAMPLES, "u6-schema-features.example.json"));
const pacing = readJson(join(SITE, "data/pacing.json")), manifest = readJson(join(LEARN_DIR, "index.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);
const count = (s, re) => (s.match(re) || []).length;
const errs = (L, extra) => C.validateLesson(L, context(Object.assign({ file: L.id }, extra || {}))).errors;
const csvRows = f => { const [h, ...rows] = readFileSync(f, "utf8").trim().split("\n").map(l => { const out = []; let cur = "", q = false;
  for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; });
  return rows.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };

/* ---------- A. the textbook registry and pathway chapter links ---------- */
test("registry: two CC BY-NC-SA editions, one per pathway, matching ChatGPT's chapter crosswalk exactly", () => {
  assert.deepEqual(textbooks.editions.map(e => [e.id, e.pathways]), [["libretexts-4e", ["hs"]], ["manifold-4.2", ["col"]]]);
  for (const e of textbooks.editions) { assert.equal(e.license, "CC BY-NC-SA 4.0"); assert.match(e.licenseUrl, /^https:\/\/creativecommons\.org\/licenses\/by-nc-sa\/4\.0\/?$/); }
  const rows = csvRows(join(ROOT, "docs/learn/crosswalk/chapter-crosswalk.csv"));
  assert.equal(rows.length, 15); assert.deepEqual(Object.keys(textbooks.chapters), rows.map(r => r.chapter));
  for (const r of rows) {
    const c = textbooks.chapters[r.chapter];
    assert.deepEqual([c["libretexts-4e"].title, c["libretexts-4e"].url, c["manifold-4.2"].title, c["manifold-4.2"].url], [r.libretexts_title, r.libretexts_url, r.manifold_title, r.manifold_url], "chapter " + r.chapter);
    assert.ok(c["libretexts-4e"].url.startsWith("https://socialsci.libretexts.org/") && c["manifold-4.2"].url.startsWith("https://alg.manifoldapp.org/"));
  }
});

/** The page's bookChapter() with a given pathway (index.html, classic script globals). */
function bookChapterFor(lv, withRegistry = true) {
  const page = readFileSync(join(SITE, "index.html"), "utf8");
  const grab = (start, end) => page.slice(page.indexOf(start), page.indexOf(end, page.indexOf(start)) + end.length);
  const code = grab("const BOOK = ", "\n};") + "\n" + grab("function bookChapter(n) {", "\n}");
  const ctx = { window: { SL_DATA: withRegistry ? { textbooks } : {} } };
  vm.runInNewContext(`let level = ${JSON.stringify(lv)};\n${code}\nthis.bookChapter = bookChapter;`, ctx);
  return ctx.bookChapter;
}
test("chapter links: high school stays on LibreTexts 4e; college whole-chapter links move to OpenALG Manifold 4.2", () => {
  const hs = bookChapterFor("hs"), col = bookChapterFor("col"), noReg = bookChapterFor("col", false);
  for (let n = 1; n <= 15; n++) {
    assert.equal(decodeURIComponent(hs(n).url), textbooks.chapters[n]["libretexts-4e"].url, "hs " + n + ": the same LibreTexts chapter as before");
    assert.equal(hs(n).edition, "libretexts-4e");
    assert.deepEqual(clone(col(n)), { url: textbooks.chapters[n]["manifold-4.2"].url, title: textbooks.chapters[n]["manifold-4.2"].title, edition: "manifold-4.2" });
    assert.equal(noReg(n).edition, "libretexts-4e", "without the registry the page keeps working (LibreTexts)");
  }
  assert.equal(hs(99), null);
  // Every whole-chapter reading link goes through bookChapter; section-specific links and reading-check references stay.
  const js = f => readFileSync(join(SITE, f), "utf8");
  assert.match(js("index.html"), /u\.reads\.filter\(c => bookChapter\(c\)\)\.map\(c => `<a href="\$\{bookChapter\(c\)\.url\}"/);
  for (const f of ["js/app.js", "js/checklist.js", "js/playbook.js", "js/student.js"]) assert.match(js(f), /bookChapter\(/, f);
  assert.equal(count(js("index.html"), /BOOK \+ CH\[c\]\[0\]/g), 0, "no whole-chapter reading link bypasses the switch");
  assert.match(readFileSync(join(SITE, "js/boot.js"), "utf8"), /textbooks: "data\/textbooks\.json"/);
});

test("pacing: assigned chapters are read from the pacing text of a planned day, per pathway", () => {
  assert.deepEqual(C.pacingChapters("Read Ch. 13. Ethos, pathos, and logos."), [13]);
  assert.deepEqual(C.pacingChapters("Read Ch. 12 and Ch. 8. Then plan."), [12, 8]);
  assert.deepEqual(C.pacingChapters("Read Ch. 3, Ch. 4."), [3, 4]);
  assert.deepEqual(C.pacingChapters("Review chapter 13 and the Ch. 9 slides."), [], "only \"Read Ch. N\" assigns");
  assert.equal(C.pacingText({ weeks: { 2: ["a", ["hs text", "col text"]] } }, "w02d2", "col"), "col text");
  assert.equal(C.pacingText({ weeks: { 2: ["a", ["hs text", "col text"]] } }, "w02d2", "hs"), "hs text");
  assert.equal(C.pacingText(pacing, "bad", "hs"), "");
  // The approved pacing assigns these chapters (both pathways): unchanged by L3.1.
  const want = { w01d2: [1], w02d1: [3], w03d1: [2], w03d3: [4], w04d1: [5], w05d1: [6], w05d3: [7], w06d1: [12], w06d2: [8], w07d1: [9], w09d1: [11], w09d2: [10], w13d1: [13], w14d1: [14] };
  for (const path of ["hs", "col"]) {
    const got = {};
    for (let w = 1; w <= 16; w++) for (let d = 1; d <= 5; d++) { const k = "w" + String(w).padStart(2, "0") + "d" + d, ch = C.pacingChapters(C.pacingText(pacing, k, path)); if (ch.length) got[k] = ch; }
    assert.deepEqual(got, want, path);
  }
});

test("assigned readings: from pacing, once per class meeting, in the pathway's edition, never on reviews", () => {
  // One meeting covering two planned days that both say "Read Ch. 13" lists chapter 13 once.
  const P = { weeks: { 13: ["Read Ch. 13. A.", "Read Ch. 13 and Ch. 14. B."] } };
  const a = C.assignedReadings(["w13d1", "w13d2"], P, textbooks, "hs");
  assert.deepEqual(a.map(x => [x.chapter, x.key, x.edition]), [[13, "w13d1", "libretexts-4e"], [14, "w13d2", "libretexts-4e"]]);
  assert.equal(C.assignedReadings(["w13d1"], pacing, textbooks, "col")[0].url, textbooks.chapters["13"]["manifold-4.2"].url);
  assert.deepEqual(C.assignedReadings(["w13d1"], pacing, null, "hs"), [], "no registry: nothing invented");
  // w13d1 places two concept lessons: only the first in order shows the day's assignment.
  const pl = id => manifest.placements.find(p => p.lesson === id && p.kind === "initial");
  const first = manifest.placements.filter(p => p.key === "w13d1" && p.kind === "initial").sort((x, y) => x.order - y.order).map(p => p.lesson);
  assert.ok(first.length >= 2, "w13d1 has two concept lessons");
  assert.deepEqual(C.placementAssigned(pl(first[0]), manifest, pacing, textbooks, "hs").map(x => x.chapter), [13]);
  assert.deepEqual(C.placementAssigned(pl(first[1]), manifest, pacing, textbooks, "hs"), [], "the second lesson that day doesn't repeat it");
  // A review never shows a reading as newly assigned; neither does a day whose pacing assigns nothing.
  for (const p of manifest.placements.filter(p => p.kind === "review")) assert.deepEqual(C.placementAssigned(p, manifest, pacing, textbooks, "hs"), [], p.lesson + "@" + p.key);
  assert.deepEqual(C.placementAssigned(pl("u2-credible-sources"), manifest, pacing, textbooks, "col"), [], "w03d4 assigns no reading (Ch. 5 is w04d1)");
  assert.deepEqual(C.placementAssigned(null, manifest, pacing, textbooks, "hs"), []);
  assert.deepEqual(assignedChapters("u6-understanding-persuasion", "col"), [13]);
});

test("assigned vs optional on screen: assigned near the start (from pacing), optional readings folded per pathway", () => {
  const asg = C.assignedReadings(["w13d1"], pacing, textbooks, "hs");
  const g = V.guided(EX, O({ assigned: asg }), 0);
  assert.match(g, /<aside class="lr-assigned" aria-label="Assigned reading for this class">/);
  assert.ok(g.indexOf("lr-assigned") < g.indexOf("lr-stage"), "shown in the lesson header, before the card");
  assert.match(g, /Chapter 13: Persuasive Speaking <span class="sr">\(opens in a new tab\)<\/span> ↗<\/a> <span class="lr-small">Exploring Public Speaking/);
  assert.match(g, /From the course pacing\. This lesson doesn't add readings\./);
  assert.doesNotMatch(V.guided(EX, O({ assigned: [] }), 0), /lr-assigned/, "nothing assigned: no box");
  assert.doesNotMatch(V.guided(EX, O(), 0), /lr-assigned/, "no pacing given: no box");
  // Lesson "assigned" entries only mirror pacing: they are never drawn as an assignment by themselves.
  assert.ok(EX.readings.some(r => r.role === "assigned"));
  assert.doesNotMatch(V.guided(EX, O(), 2), /lr-assigned/);
  // Optional: card c03 links section 13.2 (high school) under "Explore the Textbook", folded; college sees "Go deeper".
  const c3 = V.guided(EX, O(), 2);
  assert.match(c3, /<details class="lr-read"><summary>Explore the Textbook <span class="lr-small">\(Optional reading\)<\/span><\/summary>/);
  assert.match(c3, /Section 13\.2: A Definition of Persuasion/);
  assert.doesNotMatch(V.guided(EX, O({ path: "col" }), 2), /lr-read/, "the hs section link isn't shown to college");
  const fx = V.guided(FX, O({ path: "col" }), 0);
  assert.match(fx, /<summary>Go deeper /); assert.match(fx, /Chapter 13: Persuasive Speaking \(chapter text\)/); assert.match(fx, /alg\.manifoldapp\.org/);
  assert.match(V.guided(FX, O({ lang: "es" }), 0), /Explora el libro de texto/);
  // The end panel lists the lesson's optional readings for the pathway (open, labelled optional).
  const end = V.guided(EX, O(), 99);
  assert.match(end, /<section class="lr-read"><h2 class="lr-h3">Explore the Textbook<\/h2><p class="lr-small">Optional reading\.<\/p>/);
  // Printable: the assignment at the top, the optional list after the cards, text instead of links where links are useless.
  const pr = V.printable(EX, O({ assigned: asg }));
  assert.ok(pr.indexOf("lr-assigned") < pr.indexOf("lr-pcard") && pr.indexOf("Explore the Textbook") > pr.lastIndexOf("lr-pcard"));
});

test("validator: readings use a registry edition for the right pathway, on its site, and never create assignments", () => {
  assert.deepEqual(errs(EX), []); assert.deepEqual(errs(FX), []);
  const bad = (mut, re) => { const L = clone(FX); mut(L); assert.ok(errs(L).some(e => re.test(e)), re + " in " + errs(L).join(" | ")); };
  bad(L => { L.readings[0].edition = "version-4.1"; }, /readings\[0\]\.edition: must be one of libretexts-4e, manifold-4\.2/);
  bad(L => { L.readings[0].path = "col"; }, /libretexts-4e is the hs edition, not col/);
  bad(L => { L.readings[1].url = "https://socialsci.libretexts.org/x"; }, /readings\[1\]\.url: must be on alg\.manifoldapp\.org/);
  bad(L => { L.readings[0].section = "12.2"; }, /section 12\.2 is not in chapter 13/);
  bad(L => { L.readings[0].role = "required"; }, /explore \(optional\) or assigned/);
  bad(L => { L.readings[0].role = "assigned"; }, /the pacing doesn't assign chapter 13 on this lesson's planned days/);
  bad(L => { L.cards[0].readingIds = ["r9"]; }, /readingIds/);
  bad(L => { L.readings.push(clone(L.readings[0])); }, /duplicate reading id/);
  // The template lesson is placed on w13d1, so its assigned entries are accepted; another chapter is not.
  const T = clone(EX); T.readings[0].chapter = 12; assert.ok(errs(T).some(e => /doesn't assign chapter 12/.test(e)));
  // Older lessons without readings stay valid (backward compatible).
  for (const f of readdirSync(LEARN_DIR).filter(f => /^u\d-/.test(f))) assert.deepEqual(errs(readJson(join(LEARN_DIR, f))), [], f);
});

/* ---------- B. practice cards ---------- */
test("practice cards: ungraded, skippable, never record, time or collect anything", () => {
  const i = FX.cards.findIndex(c => c.type === "practice"), h = V.guided(FX, O(), i);
  assert.match(h, /Speaking practice · With a partner · About 3 min/);
  assert.match(h, /<button type="button" class="btn lr-skip" data-lr-go="5">Skip for now →<\/button>/, "skip goes to the next card");
  assert.match(h, /Ungraded speaking practice with real people\. Nothing is recorded or collected\./);
  assert.match(h, /<details class="lr-tips"><summary>Tips<\/summary>/);
  assert.match(h, /<button type="button" class="btn primary lr-next" data-lr-go="5">Continue →/, "Continue works the same way: nothing blocks");
  const content = h.slice(h.indexOf("lr-type-practice"), h.indexOf("lr-nav"));
  assert.doesNotMatch(content, /<input|<textarea|<select|<form|<audio|<video|getUserMedia|contenteditable|data-lr-check/i);
  assert.match(V.guided(FX, O({ lang: "es" }), i), /Práctica oral · Con un compañero · Unos 3 min/);
  assert.match(V.guided(FX, O({ support: "guided" }), i), /class="sl2-alt lr-alt" lang="es">Mi meta es ___ \./, "guided support shows frames in both languages");
  const pr = V.printable(FX, O());
  assert.match(pr, /Speaking practice · With a partner/); assert.doesNotMatch(pr, /lr-skip|Skip for now/);
  assert.match(pr, /<h3 class="lr-h4">Tips<\/h3>/, "tips are open on paper");
  const bad = (mut, re) => { const L = clone(FX); mut(L.cards[i]); assert.ok(errs(L).some(e => re.test(e)), re + " in " + errs(L).join(" | ")); };
  for (const k of ["record", "timer", "response", "upload", "input"]) bad(c => { c[k] = true; }, new RegExp("\\." + k + ": practice cards never record, time or collect anything"));
  bad(c => { delete c.minutes; }, /minutes: an estimate of 1–15 minutes is required/);
  bad(c => { c.mode = "class"; }, /mode: partner, solo or group/);
  bad(c => { delete c.prompt; }, /prompt/);
  // Practice is not a check: no knowledge-check ids, so it never enters the practice record.
  assert.equal(FX.cards[i].check, undefined);
});

/* ---------- C. pronunciation and cognates ---------- */
test("pronunciation respellings and cognate markers: optional, per language, explained once", () => {
  const h = V.guided(FX, O(), 1);
  assert.match(h, /<dd class="lr-termmeta"><span class="lr-say"><span class="lr-small">Say it:<\/span> per-SWAY-zhun<\/span><span class="lr-cognate">Cognate<\/span><\/dd>/);
  assert.equal(count(h, /class="lr-cognate">Cognate</g), 3, "two terms marked plus the explanation");
  assert.equal(count(h, /lr-cognatenote/g), 1);
  assert.match(h, /Cognates look and mean almost the same in English and Spanish, like persuasion and persuasión\./);
  const es = V.guided(FX, O({ lang: "es" }), 1);
  assert.match(es, /Pronúncialo:<\/span> per-sua-SIÓN/);
  assert.doesNotMatch(es.slice(es.indexOf("actitud"), es.indexOf("actitud") + 200), /Pronúncialo/, "no Spanish respelling given: none shown");
  assert.match(es, /Los cognados se parecen y significan casi lo mismo/);
  // claim/afirmación is not a cognate: no marker on that term.
  const claim = h.slice(h.indexOf(">claim<"), h.indexOf("</div>", h.indexOf(">claim<")));
  assert.doesNotMatch(claim, /lr-cognate/);
  assert.doesNotMatch(V.guided(EX, O(), 1), /lr-cognate|lr-say/, "lessons without the fields look as before");
  const bad = (mut, re) => { const L = clone(FX); mut(L.vocabulary[0]); assert.ok(errs(L).some(e => re.test(e)), re + " in " + errs(L).join(" | ")); };
  bad(v => { v.pronounce = {}; }, /pronounce/); bad(v => { v.cognate = "yes"; }, /cognate/);
});

/* ---------- D. per-language images; example labels ---------- */
test("per-language images: the reader's language file, with validation of every variant", () => {
  const L = clone(FX); L.cards[2].image.present = true;
  assert.match(V.guided(L, O(), 2), /src="media\/learn\/u6-schema-features\/goals\.en\.svg"/);
  assert.match(V.guided(L, O({ lang: "es" }), 2), /src="media\/learn\/u6-schema-features\/goals\.es\.svg"/);
  assert.match(V.printable(L, O({ lang: "es" })), /goals\.es\.svg/);
  assert.ok(errs(L).some(e => /present is true but media\/learn\/u6-schema-features\/goals\.en\.svg is not in site\//.test(e)));
  const bad = (mut, re) => { const X = clone(FX); mut(X.cards[2].image); assert.ok(errs(X).some(e => re.test(e)), re + " in " + errs(X).join(" | ")); };
  bad(im => { delete im.src.es; }, /image\.src/);
  bad(im => { im.src.fr = "media/learn/u6-schema-features/goals.fr.svg"; }, /image\.src/);
  bad(im => { im.src.es = "media/learn/other/goals.es.svg"; }, /image\.src/);
  bad(im => { im.dark = "media/learn/u6-schema-features/goals-dark.svg"; }, /image\.dark: a dark-mode version in the same folder \(per language when src is per language\)/);
  // A plain string path still works (backward compatible).
  assert.match(V.guided(EX, O(), 2), /lr-visual-missing|lr-figure/);
});

test("example labels: descriptive labels replace Example / Not an example, on screen and in narration", () => {
  const i = FX.cards.findIndex(c => c.type === "example"), h = V.guided(FX, O(), i);
  assert.match(h, /<p class="lr-exlabel"><span aria-hidden="true">✓<\/span> Effective use<\/p>/);
  assert.match(h, /<p class="lr-exlabel"><span aria-hidden="true">✗<\/span> Misuse<\/p>/);
  assert.match(V.guided(FX, O({ lang: "es" }), i), /Uso eficaz/);
  assert.match(V.guided(EX, O(), 3), /Not an example/, "no label: the default wording");
  const s = C.cardScript(FX, FX.cards[i], "en");
  assert.match(s, /Effective use\. .*Misuse\./);
  const L = clone(FX); L.cards[i].examples[0].label = { en: "A very long label that keeps going", es: "Una etiqueta larga" };
  assert.ok(C.validateLesson(L, context({ file: L.id })).warnings.some(w => /labels are meant to be short/.test(w)));
});

test("narration: practice scripts read the heading, the mode and the prompt; nothing new is recorded", () => {
  const p = FX.cards.find(c => c.type === "practice");
  assert.match(C.cardScript(FX, p, "en"), /Try it out loud\. With a partner\. .*Tell a partner one goal/);
  assert.match(C.cardScript(FX, p, "es"), /Con un compañero\./);
  // The site's narration list still validates against the integrated C1.1 lessons (no recordings exist).
  const out = execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-validate.mjs")], { cwd: ROOT, encoding: "utf8" });
  // Updated (C2.1): eleven files now (u1-respectful-audience added).
  assert.match(out, /0 error\(s\), 0 warning\(s\) in 59 file\(s\)\./); // Updated (C2.2: thirteen files; Unit 1 completion: seventeen; C3: twenty-seven, ten Unit 2 lessons; C4/C5: forty; C6/C7: fifty-four; C8: fifty-nine, five Extended Learning lessons)
  assert.equal(readdirSync(join(SITE, "media")).includes("narration") ? readdirSync(join(SITE, "media/narration")).length : 0, 0, "no audio generated");
});

/* ---------- the three original diagrams ---------- */
const DIAGRAMS = { "u6-understanding-persuasion": ["c04", "persuasive-goals"], "u6-ethos-pathos-logos": ["c01", "appeals-triangle"], "u2-credible-sources": ["c04", "source-verification"] };
test("original diagrams: English and Spanish SVGs, accessible, self-contained, connected to their cards, still draft", () => {
  execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-diagrams.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  for (const [id, [card, name]] of Object.entries(DIAGRAMS)) {
    const L = readJson(join(LEARN_DIR, id + ".json")), im = L.cards.find(c => c.id === card).image;
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.deepEqual(im.src, { en: `media/learn/${id}/${name}.en.svg`, es: `media/learn/${id}/${name}.es.svg` });
    assert.equal(im.present, true); assert.equal(im.kind, "diagram"); assert.equal(im.license, "original");
    assert.match(im.credit, /Original diagram for The Speaking Lab \(Claude\), draft/);
    for (const lang of ["en", "es"]) {
      const svg = readFileSync(join(SITE, im.src[lang]), "utf8");
      assert.match(svg, new RegExp(`^<svg xmlns="http://www.w3.org/2000/svg" viewBox="[^"]+" width="\\d+" height="\\d+" role="img" lang="${lang}" aria-labelledby="t d"`));
      assert.match(svg, /<title id="t">[^<]+<\/title><desc id="d">[^<]{60,}<\/desc>/);
      assert.match(svg, /<rect x="1" y="1" [^>]*fill="#FFFFFF"/, "a white panel: the same in light, dark and print");
      assert.doesNotMatch(svg, /<image|<script|href=|url\(|@import|<foreignObject|on\w+=/i, "self-contained, no links or scripts");
    }
    const en = readFileSync(join(SITE, im.src.en), "utf8"), es = readFileSync(join(SITE, im.src.es), "utf8");
    assert.notEqual(en, es);
  }
  // Instructional shape: goals are parallel (no arrows between them); the source check is four numbered steps in order.
  const goals = readFileSync(join(SITE, "media/learn/u6-understanding-persuasion/persuasive-goals.en.svg"), "utf8");
  assert.match(goals, />or</); assert.match(goals, /not required steps/); assert.doesNotMatch(goals, /l12 10 l-12 10/);
  const src = readFileSync(join(SITE, "media/learn/u2-credible-sources/source-verification.es.svg"), "utf8");
  for (const n of ["1", "2", "3", "4"]) assert.match(src, new RegExp(`>${n}</text>`));
  assert.equal(count(src, /l12 10 l-12 10/g), 3, "three arrows between four steps");
  assert.match(readFileSync(join(SITE, "media/learn/u6-ethos-pathos-logos/appeals-triangle.es.svg"), "utf8"), /Credibilidad.*Emoción.*Razonamiento/s);
  // The renderer picks the reader's language for these cards.
  const G = readJson(join(LEARN_DIR, "u6-understanding-persuasion.json")), gi = G.cards.findIndex(c => c.id === "c04");
  assert.match(V.guided(G, O({ lang: "es" }), gi), /persuasive-goals\.es\.svg" alt="Tres metas paralelas/);
});

/* ---------- production filter: localized draft media ---------- */
test("production filter: localized draft diagrams are left out; an approved lesson keeps both language files and is verified", () => {
  const dir = mkdtempSync(join(tmpdir(), "learn-l31-")), src = join(dir, "site"), out = join(dir, "_site");
  cpSync(SITE, src, { recursive: true });
  // Real site: every localized draft diagram is removed from the artifact, and the source keeps them.
  const r1 = buildProduction(src, out);
  assert.deepEqual(r1.problems, []);
  for (const id of Object.keys(DIAGRAMS)) { assert.ok(!existsSync(join(out, "media/learn", id))); assert.equal(readdirSync(join(src, "media/learn", id)).filter(f => f.endsWith(".svg")).length, 2); } // C9: a lesson folder may also hold its scene
  rmSync(out, { recursive: true, force: true });
  // An approved lesson with a per-language image: both files reach production.
  const A = clone(FX); delete A.$comment;
  const strip = x => JSON.parse(JSON.stringify(x).replace(/TEMPORARY PLACEHOLDER\. |MARCADOR TEMPORAL\. /g, ""));
  const L = strip(A); L.id = "u6-understanding-persuasion"; L.status = "approved"; L.review = { en: "approved", es: "approved" }; L.version = "1.0.0";
  L.changes.push({ version: "1.0.0", date: "2026-11-25", by: "test", note: "approved fixture" });
  L.cards[2].image.src = { en: "media/learn/u6-understanding-persuasion/goals.en.svg", es: "media/learn/u6-understanding-persuasion/goals.es.svg" }; L.cards[2].image.present = true;
  writeFileSync(join(src, "data/learn/u6-understanding-persuasion.json"), JSON.stringify(L));
  for (const lg of ["en", "es"]) writeFileSync(join(src, "media/learn/u6-understanding-persuasion/goals." + lg + ".svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
  const r2 = buildProduction(src, out);
  assert.deepEqual(r2.problems, []);
  assert.ok(existsSync(join(out, "media/learn/u6-understanding-persuasion/goals.en.svg")) && existsSync(join(out, "media/learn/u6-understanding-persuasion/goals.es.svg")));
  assert.ok(!existsSync(join(out, "media/learn/u6-ethos-pathos-logos")) && !existsSync(join(out, "media/learn/u2-credible-sources")), "the draft lessons' diagrams stay out");
  // A missing language file in the artifact fails verification (never a broken image in production).
  rmSync(join(out, "media/learn/u6-understanding-persuasion/goals.es.svg"));
  assert.ok(verifyArtifact(out).some(p => /goals\.es\.svg/.test(p)), verifyArtifact(out).join(" | "));
  rmSync(dir, { recursive: true, force: true });
});

/* ---------- privacy and scope ---------- */
test("privacy and scope: still one storage write, no recording, timers, playback, audio or network beyond same-site files", () => {
  const src = readFileSync(join(SITE, "js/learn.js"), "utf8");
  // Updated Nov 28, 2026 (finding 008, Mr. Bennett): the optional journal timer adds one write (speakup-timer-v1) and one
  // interval that only updates its own display (tTick); it never moves the class on. Finding 003 adds one same-site file.
  assert.equal(count(src, /setItem\(/g), 2, "the practice record and the journal timer");
  assert.doesNotMatch(src, /getUserMedia|MediaRecorder|new Audio|<audio|\.play\(|speechSynthesis|sendBeacon|XMLHttpRequest|WebSocket/);
  assert.equal(count(src, /setInterval\(/g), 1); assert.match(src, /TT = root\.setInterval\(function \(\) \{\n\s+var el = \$\("cm-time"\)/, "the only interval redraws the timer's own display");
  assert.deepEqual([...src.matchAll(/get\("([^"]+\.json)"/g)].map(m => m[1]), ["data/learn/index.json", "data/learn/objective-checks.json", "data/narration.json", "data/learn/scenarios/u1-meeting1.json"]);
  // Reading links open the textbook sites only (https, registry hosts).
  const hosts = new Set(); for (const c of Object.values(textbooks.chapters)) for (const x of Object.values(c)) hosts.add(new URL(x.url).host);
  assert.deepEqual([...hosts].sort(), ["alg.manifoldapp.org", "socialsci.libretexts.org"]);
  assert.doesNotMatch(readFileSync(join(SITE, "data/textbooks.json"), "utf8"), /key|token|secret/i);
});
