// C9 (Nov 25, 2026, directed by Mr. Bennett): the first visual-enhancement package. 21 of ChatGPT's 29 new generated
// pictures are placed on existing cards (hero openings, small contextual images, one practice and one concept card);
// 8 are held with reasons. Diagrams are never replaced. Renderer: image-first hero cards, small images at their own size,
// declared pixel size (no stretching), scene styling; Enlarge stays for diagrams and comparisons.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context } from "./tools/learn-lib.mjs";

const PLAN = readJson(join(ROOT, "docs/learn/visuals/c9-placements.json"));
const V = C.view, units = readJson(join(SITE, "data/units.json"));
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
const webpSize = buf => { // RIFF/WEBP: VP8X (extended), VP8 (lossy) or VP8L (lossless) header → pixel size
  const t = buf.toString("ascii", 12, 16);
  if (t === "VP8X") return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (t === "VP8 ") return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
};

test("C9 placements: 21 scenes applied (tool idempotent), hashes, true pixel sizes, bilingual alt, AI credit, drafts unchanged otherwise", () => {
  assert.equal(PLAN.placements.length, 21); assert.equal(PLAN.held.length, 8);
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-place.py"), "docs/learn/visuals/c9-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 file\(s\) would be copied; 0 card\(s\) would change/);
  const sums = readFileSync(join(ROOT, "docs/learn/visuals/c9-visual-integrity.sha256"), "utf8").trim().split("\n").map(l => l.split(/\s+/));
  assert.equal(sums.length, 21);
  for (const [h, f] of sums) assert.equal(createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex"), h, f);
  for (const r of PLAN.placements) {
    // Updated (C10.6): nine Unit 2 small crops were replaced by full-resolution openings (c106-unit2-placements.json, a
    // baseline-hash-checked replacement). Their originals are archived, unchanged (the hash loop above reads them there).
    if (r.superseded) {
      const X = readJson(join(ROOT, "docs/learn/visuals/c106-unit2-placements.json")).placements.find(x => x.replaces && x.replaces.src === r.file);
      assert.ok(X && X.file === r.superseded.now && existsSync(join(ROOT, r.superseded.archive)) && !existsSync(join(SITE, r.file)), r.file + ": archived, replaced by C10.6");
      assert.equal(readJson(join(LEARN_DIR, r.lesson + ".json")).cards.find(x => x.id === r.card).image.src, X.file); continue;
    }
    const L = readJson(join(LEARN_DIR, r.lesson + ".json")), c = L.cards.find(x => x.id === r.card), im = c.image, buf = readFileSync(join(SITE, r.file));
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.equal(im.src, r.file); assert.equal(im.kind, "illustration"); assert.equal(im.ai, true); assert.match(im.credit, /AI-generated.*fictional/);
    assert.deepEqual(webpSize(buf), [im.width, im.height], r.file + ": declared size is the file's size");
    assert.ok(buf.length < 300 * 1024, r.file + ": optimized");
    assert.deepEqual(im.alt, r.alt); assert.ok(im.alt.en !== im.alt.es && im.alt.es.length > 15);
    if (r.layout === "hero") assert.ok(im.width >= 1600 && c.type === "intro", r.file + ": a hero opens a lesson at full resolution");
    if (r.size === "small") assert.ok(im.width <= 600 && im.layout === "inline", r.file + ": a small crop is never a hero");
    // Updated (C9.1): a later C9.1 change note may follow the C9 one in the same lesson.
    assert.ok(L.changes.some(x => /^C9 visual integration/.test(x.note)), r.lesson);
    const v = C.validateLesson(L, context({ file: r.lesson })); assert.deepEqual([v.errors, v.warnings], [[], []], r.lesson);
  }
  // One scene per lesson, never on a card that already had a diagram.
  assert.equal(new Set(PLAN.placements.map(r => r.lesson)).size, 21);
  // Handoff documentation stays out of site/: no PNG originals, contact sheets or held assets.
  const all = readdirSync(join(SITE, "media/learn"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /\.png$|contact|review-sheet/i.test(f)));
  for (const h of PLAN.held) assert.ok(!all.some(f => f.endsWith(h.asset.split("/").pop())), h.asset + " is held");
});

test("C9 renderer: hero first and declared size; small at its own width; scenes without Enlarge; diagrams keep it; print; validator rules", () => {
  const L = readJson(join(LEARN_DIR, "u1-speech-anxiety.json"));
  const g = V.guided(L, O(), 0);
  assert.ok(g.indexOf('class="lr-figure lr-figure--hero lr-figure--scene"') < g.indexOf('<h2'), "image first");
  assert.match(g, /<article class="lr-card lr-type-intro has-hero"/);
  assert.match(g, /width="1672" height="941" loading="lazy" decoding="async"/);
  assert.doesNotMatch(g, /data-lr-zoom/, "a scene is not a detailed graphic");
  assert.equal((V.guided(L, O(), 0).match(/scene-nervous-student/g) || []).length, 1, "drawn once (not again in the card body)");
  const p = V.printable(L, O());
  assert.ok(p.indexOf("scene-nervous-student") < p.indexOf('<span class="lr-pnum">1.</span>'), "print: before the card heading"); assert.doesNotMatch(p, /data-lr-zoom/);
  // Updated (C10.6): no small crop remains on a lesson (Unit 2's were replaced by openings), so the small layout is checked on
  // a copy of oral citations carrying its archived C9 crop's original image fields; the lesson itself now opens with a hero.
  const S = readJson(join(LEARN_DIR, "u2-oral-citations.json"));
  assert.match(V.guided(S, O({ lang: "es" }), 0), /lr-figure--hero lr-figure--scene"><img class="lr-img" src="media\/learn\/u2-oral-citations\/u2-oral-citations-c01-hero.webp"[^>]*width="1600" height="900"/);
  const Ssm = JSON.parse(JSON.stringify(S)); Object.assign(Ssm.cards[0].image, { src: "media/learn/u2-oral-citations/scene-oral-citations.webp", layout: "inline", size: "small", width: 551, height: 271 });
  const gs = V.guided(Ssm, O({ lang: "es" }), 0);
  assert.match(gs, /<figure class="lr-figure lr-figure--small lr-figure--scene" style="--lr-imgw:551px">/);
  assert.equal((V.guided(S, O(), 2).match(/data-lr-zoom/g) || []).length, 1, "the diagram on c03 still enlarges");
  const cap = readJson(join(LEARN_DIR, "u6-persuasive-slides.json")); assert.match(V.guided(cap, O({ lang: "es" }), 3), /no datos reales/);
  const css = readFileSync(join(SITE, "css/app.css"), "utf8");
  assert.match(css, /\.lr-figure--small img \{ width: min\(100%, var\(--lr-imgw, 551px\)\)/, "never wider than its pixels");
  assert.doesNotMatch(css.slice(css.indexOf("/* C9:")), /object-fit: cover/, "never cropped");
  // Validator rules for the new fields.
  const bad = JSON.parse(JSON.stringify(L)), im = bad.cards[0].image, err = () => C.validateLesson(bad, context({ file: L.id })).errors.join(" | ");
  im.layout = "banner"; assert.match(err(), /layout: hero or inline/); im.layout = "hero";
  im.width = 900; assert.match(err(), /hero image needs at least 1200 px/); im.width = 1672;
  im.size = "small"; assert.match(err(), /small image can't be a hero/); delete im.size;
  delete im.height; assert.match(err(), /width and height go together/);
});

test("C9 reports: the visual inventory and coverage report are current; every lesson and every unit is covered", () => {
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-report.py"), "--check"], { cwd: ROOT, encoding: "utf8" }), /up to date/);
  const md = readFileSync(join(ROOT, "docs/learn/visuals/VISUAL_COVERAGE.md"), "utf8");
  for (const f of readdirSync(LEARN_DIR).filter(f => /^(u\d|x)-.*\.json$/.test(f))) assert.match(md, new RegExp("`" + f.slice(0, -5) + "`"));
  for (const s of ["Image performance", "Held or not used", "localization or academic correction", "Recommended future illustrations and video demonstrations"]) assert.match(md, new RegExp(s));
  assert.match(md, /15 C9 scenes integrated/); // updated (C10.5): 21 C9 scenes + 3 C10.5 cinematic openings (same tool and schema). Updated (C10.6): − 9 Unit 2 crops replaced by openings
  assert.match(md, /11 C10\.6 Unit 2 cinematic openings/); // C10.6
});
