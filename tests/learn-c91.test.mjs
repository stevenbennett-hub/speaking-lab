// C9.1 (Nov 26, 2026): ChatGPT's corrected bilingual Unit 1 infographics and draft Unit 3 editorial illustrations, placed by
// Claude as Mr. Bennett directed (five infographics; the transactional c01 design held because it repeats c04; the seven
// primary Unit 3 illustrations as drafts; the three alternates and the eight C9 originals stay out of site/).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { C, ROOT, SITE, LEARN_DIR, readJson, context } from "./tools/learn-lib.mjs";

const U1 = readJson(join(ROOT, "docs/learn/visuals/c91-unit1-placements.json"));
const U3 = readJson(join(ROOT, "docs/learn/visuals/c91-unit3-placements.json"));
// C10.5: eight of the Unit 1 SVGs were later replaced by ChatGPT's corrections (byte for byte, baseline-checked); the
// original C9.1 checksums stay as provenance and the replacements are recorded in c105-svg-replacements.json.
const REPLACED = Object.fromEntries(readJson(join(ROOT, "docs/learn/visuals/c105-svg-replacements.json")).replacements.map(r => [r.path.replace(/^site\//, ""), r]));
const HANDOFF = Object.fromEntries(readFileSync(join(ROOT, "docs/learn/visuals/c91-handoff-SHA256SUMS.txt"), "utf8").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f, h]));
const units = readJson(join(SITE, "data/units.json"));
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
const sha = f => createHash("sha256").update(readFileSync(join(SITE, f))).digest("hex");
const lesson = id => readJson(join(LEARN_DIR, id + ".json"));

test("C9.1 placements: five Unit 1 infographics and seven Unit 3 illustrations, exactly as delivered; tool idempotent", () => {
  assert.equal(U1.placements.length, 5); assert.deepEqual(U1.held.map(h => [h.lesson, h.card]), [["u1-transactional-communication", "c01"]]);
  assert.equal(U3.placements.length, 7); assert.equal(U3.alternates.length, 3);
  for (const f of ["c91-unit1", "c91-unit3"]) {
    assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-place.py"), `docs/learn/visuals/${f}-placements.json`, "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 file\(s\) would be copied; 0 card\(s\) would change/, f);
    const sums = readFileSync(join(ROOT, `docs/learn/visuals/${f}-visual-integrity.sha256`), "utf8").trim().split("\n").map(l => l.split(/\s+/));
    assert.equal(sums.length, f === "c91-unit1" ? 10 : 7);
    // Updated (C10.7): lines for C9.1 Unit 3 illustrations superseded by C10.7 point to their archived copies (docs/learn/visuals/archive/).
    for (const [h, p] of sums) assert.equal(createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex"), h, p);
  }
  // Byte for byte the handoff's files (ChatGPT's own checksums).
  // Updated (C10.5): a replaced file must be exactly the recorded replacement of exactly the original C9.1 file.
  for (const r of U1.placements) for (const lg of ["en", "es"]) {
    const rep = REPLACED[r.src[lg]];
    if (rep) { assert.equal(rep.old_sha256, HANDOFF[r.assets[lg]], r.src[lg] + ": replaced the delivered C9.1 file"); assert.equal(sha(r.src[lg]), rep.new_sha256, r.src[lg]); }
    else assert.equal(sha(r.src[lg]), HANDOFF[r.assets[lg]], r.src[lg]);
  }
  // Updated (C10.7): the seven Unit 3 illustrations were replaced by C10.7 cinematic openings (c107-unit3-placements.json);
  // each original is archived unchanged, still exactly as delivered.
  for (const r of U3.placements) assert.equal(r.superseded ? createHash("sha256").update(readFileSync(join(ROOT, r.superseded.archive))).digest("hex") : sha(r.file), HANDOFF[r.asset], r.file);
});

test("held material stays out of site/: the eight C9 originals, the held c01 design and the three Unit 3 alternates", () => {
  const all = readdirSync(join(SITE, "media/learn"), { recursive: true }).map(String);
  const hashes = new Set(all.filter(f => /\.(svg|webp)$/.test(f)).map(f => sha("media/learn/" + f)));
  for (const a of U3.alternates) assert.ok(!hashes.has(HANDOFF[a]), a);
  for (const lg of ["en", "es"]) assert.ok(!hashes.has(HANDOFF[`unit-1-corrected/01-transactional-communication.${lg}.svg`]), "held c01 " + lg);
  assert.ok(!all.some(f => /01-transactional-communication|the-speaking-lab-communication-process|\.png$|review\.jpg|contact/i.test(f)));
  // The accurate transactional model stays on c04, unchanged; c01 has no image.
  const T = lesson("u1-transactional-communication");
  assert.deepEqual(T.cards.find(c => c.id === "c04").image.src, { en: "media/learn/u1-transactional-communication/model.en.svg", es: "media/learn/u1-transactional-communication/model.es.svg" });
  assert.equal(T.cards.find(c => c.id === "c01").image, undefined);
});

test("Unit 1 infographics: safe self-contained SVGs, per language, with Enlarge, short alt, full text version and caption", () => {
  for (const r of U1.placements) {
    const L = lesson(r.lesson), c = L.cards.find(x => x.id === r.card), im = c.image;
    assert.equal(L.status, "draft"); assert.deepEqual(im.src, r.src); assert.ok(["diagram", "comparison"].includes(im.kind), "keeps Enlarge");
    assert.equal(im.ai, true); assert.match(im.credit, /AI-assisted/);
    for (const lg of ["en", "es"]) {
      const s = readFileSync(join(SITE, im.src[lg]), "utf8");
      assert.doesNotMatch(s, /<script|\son[a-z]+=|foreignObject|(?:href|src)="(?:https?:)?\/\//i, im.src[lg] + ": no script, handlers or outside files");
      assert.match(s, new RegExp(`<svg[^>]*\\blang="${lg}"`)); assert.match(s, /<title[^>]*>[^<]+<\/title>/); assert.match(s, /<desc[^>]*>[^<]+<\/desc>/);
      for (const m of s.matchAll(/(?:href)="(data:[^;,"]+)/g)) assert.equal(m[1], "data:image/jpeg", "only embedded JPEG photos");
      assert.ok(im.alt[lg].length < 200 && im.text[lg].length > 200, r.card + " " + lg + ": a short alt and the full text version");
    }
    assert.notEqual(im.alt.en, im.alt.es); assert.notEqual(im.text.en, im.text.es);
    assert.ok(im.caption && im.caption.es, "caption in both languages");
    const v = C.validateLesson(L, context({ file: r.lesson })); assert.deepEqual([v.errors, v.warnings], [[], []], r.lesson);
    // Updated (C10.5): later artwork may add newer change notes; the C9.1 note must still be recorded.
    assert.ok(L.changes.some(c => /^C9\.1 visual integration: a corrected bilingual infographic/.test(c.note)), r.lesson);
  }
});

test("Unit 1 infographic text: classroom technology policy, accommodation-aware delivery, no promise that nerves disappear", () => {
  const text = f => readFileSync(join(SITE, f), "utf8").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const all = U1.placements.flatMap(r => [text(r.src.en), text(r.src.es)]).join(" ");
  assert.doesNotMatch(all, /phones? (are|is) checked in|check(ed)? in (your|their) phones?|silence your phone/i);
  const b = text("media/learn/u1-communication-barriers/c91-05-communication-barriers.en.svg");
  // Updated (C10.5): ChatGPT's corrected graphic (I-50) states the policy in separate lines; checked line by line.
  assert.match(b, /Close computers during speeches\. Put earbuds away during speeches and discussions\. Follow approved accommodations\./);
  assert.match(b, /Students surrender phones during security screening when entering school/);
  const d = text("media/learn/u1-delivery-fundamentals/c91-04-strong-delivery.en.svg");
  assert.match(d, /Look toward listeners when comfortable and appropriate/); assert.match(d, /sitting or standing can work/); assert.match(d, /approved accommodations/);
  const a = text("media/learn/u1-speech-anxiety/c91-03-speech-anxiety.en.svg");
  assert.match(a, /No strategy guarantees that nerves disappear/); assert.match(a, /talk privately with your teacher/);
  const f = text("media/learn/u1-transactional-communication/c91-06-feedback-in-action.en.svg");
  assert.match(f, /not the complete transactional model/);
  assert.match(text("media/learn/u1-communication-barriers/c91-05-communication-barriers.es.svg"), /audífonos/);
});

const R7L = new Set(JSON.parse(readFileSync(join(ROOT, "docs/learn/visuals/c107r-unit3-placements.json"), "utf8")).placements.filter(r => !r.review_gate).map(r => r.lesson));
const C107 = JSON.parse(readFileSync(join(ROOT, "docs/learn/visuals/c107-unit3-placements.json"), "utf8")).placements;
test("Unit 3 illustrations: draft heroes on the intro cards; fictional historical material labelled as illustration, not evidence", () => {
  for (const r of U3.placements) {
    // Updated (C10.7): superseded rows are checked as C10.7 openings (same rules: hero, fictional, captioned, diagrams kept).
    const L = lesson(r.lesson), c = L.cards.find(x => x.id === r.card), im = c.image;
    if (r.superseded) {
      // Updated (C10.7R, Nov 27): two of those C10.7 openings were replaced in turn (their C10.7 rows are superseded too); follow the chain.
      const r7 = C107.find(x => x.new_image.src === r.superseded.now), later = r7 && r7.superseded;
      assert.equal(im.src, later ? later.now : r.superseded.now); assert.equal(L.status, "draft"); assert.equal(im.layout, "hero"); assert.deepEqual([im.width, im.height], later ? [1672, 941] : [1600, 900]);
      assert.match(im.credit, /fictional people and settings/); assert.ok(im.caption && im.caption.en && im.caption.es, r.lesson + ": captioned in both languages");
      assert.equal(L.cards.filter(x => x.image && (x.image.kind === "diagram" || x.image.kind === "comparison")).length, 2, r.lesson);
      assert.ok(L.changes.some(x => /^C9\.1 visual integration/.test(x.note)) && (later || R7L.has(r.lesson) ? /^C10\.7R/ : /^C10\.7 cinematic artwork/).test(L.changes.at(-1).note), r.lesson); // C10.7R also added c07 to speech-openings-closings
      continue;
    }
    assert.equal(L.status, "draft"); assert.equal(c.type, "intro"); assert.equal(im.layout, "hero"); assert.deepEqual([im.width, im.height], [1600, 900]);
    assert.equal(im.kind, "illustration"); assert.match(im.credit, /fictional people and settings/);
    if (/portrait|mural|photograph|map|histor/i.test(r.alt.en)) {
      assert.ok(im.caption, r.lesson + ": historical-looking material has a caption");
      // ChatGPT's captions: "Illustration…", "Fictional exhibit…", "The map is illustrative…", each saying it is not evidence.
      assert.match(im.caption.en, /Illustration|Fictional|illustrative/); assert.match(im.caption.en, /not a historical source|verified historical sources|verify actual historical evidence|credible source|not geographic evidence/);
      assert.match(im.caption.es, /[Ii]lustraci[oó]n|ficticia|ilustrativo/);
    }
    // The lesson's two Unit 3 diagrams are kept.
    assert.equal(L.cards.filter(x => x.image && (x.image.kind === "diagram" || x.image.kind === "comparison")).length, 2, r.lesson);
    assert.match(L.changes.at(-1).note, /^C9\.1 visual integration: a draft AI-assisted editorial illustration/);
  }
});

test("renderer: a text version folds under the figure (EN/ES), escaped; never printed; Enlarge unchanged", () => {
  const L = lesson("u1-speech-anxiety"), c = L.cards.find(x => x.id === "c03");
  for (const [lang, label] of [["en", "Text version of this graphic"], ["es", "Versión en texto de este gráfico"]]) {
    const html = C.view.guided(L, O({ lang }), L.cards.indexOf(c));
    assert.match(html, new RegExp(`<details class="lr-figtext"><summary>${label}</summary>`));
    assert.match(html, /data-lr-zoom/); assert.ok(html.includes(c.image.text[lang].slice(0, 40).replace(/"/g, "&quot;")) || html.includes(c.image.text[lang].slice(0, 40)));
    assert.doesNotMatch(C.view.printable(L, O({ lang })), /lr-figtext/);
  }
  const bad = JSON.parse(JSON.stringify(L)); bad.cards.find(x => x.id === "c03").image.text = { en: "<script>x</script>", es: "y" };
  assert.doesNotMatch(C.view.guided(bad, O(), bad.cards.findIndex(x => x.id === "c03")), /<script>x/);
  const half = JSON.parse(JSON.stringify(L)); half.cards.find(x => x.id === "c03").image.text = { en: "only English" };
  assert.ok(C.validateLesson(half, context({ file: L.id })).errors.some(e => /image\.text/.test(e.where || e.path || JSON.stringify(e))));
});
