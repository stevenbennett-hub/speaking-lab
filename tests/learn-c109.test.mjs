// C10.9 (Nov 27, 2026): ChatGPT's Unit 5 narrative-speaking artwork ("Everyone Has a Story"), applied from
// c109-unit5-placements.json with tests/tools/visual-apply.py. Seven additions (three c01 openings, four c07 practice
// images) on cards that had no image; the three earlier Unit 5 scenes, the diagrams, text, narration and SkillScore are
// unchanged. Drafts; Spanish and artwork need Mr. Bennett's review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c109-unit5-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c109-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const KEPT = { "u5-stories-attention": ["c01", "scene-telling-a-story.webp"], "u5-vivid-details": ["c01", "scene-connecting-with-listeners.webp"], "u5-narrative-rehearsal": ["c07", "scene-story-practice.webp"] };

test("C10.9: seven photographs exactly as specified and delivered, additions only, drafts, bilingual; tool idempotent", () => {
  assert.equal(S.placements.length, 7);
  assert.ok(S.placements.every(r => !r.review_gate && r.previous_image === null && r.action === "add"));
  for (const r of S.placements) {
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src + ": byte for byte");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson + " " + r.card);
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es);
    assert.match(c.image.credit, /AI-generated/);
    assert.deepEqual([c.image.width, c.image.height], [1672, 941], "native size");
    assert.equal(c.image.layout, r.card === "c01" ? "hero" : "inline");
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.9/.test(x.note)));
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c109-unit5-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 7 already in place; 0 held; 0 conflict\(s\)/);
});

test("C10.9 keeps the three earlier Unit 5 scenes and every diagram; masters and the preview stay out of site/", () => {
  for (const [l, [card, file]] of Object.entries(KEPT)) assert.ok(String(json(`site/data/learn/${l}.json`).cards.find(x => x.id === card).image.src).endsWith(file), l + " " + card);
  for (const l of new Set(S.placements.map(r => r.lesson))) {
    const L = json(`site/data/learn/${l}.json`);
    assert.equal(L.cards.filter(x => x.image && (x.image.kind === "diagram" || x.image.kind === "comparison")).length, 2, l + ": diagrams kept");
  }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /c109.*\.png$|preview\.html$|storyboard\.json$/i.test(f)));
});

test("C10.9 prints in English and Spanish; narration and the ledger unchanged", () => {
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const r of S.placements) {
    const p = C.view.printable(json(`site/data/learn/${r.lesson}.json`), O({ lang }));
    assert.ok(p.includes(r.new_image.src) && p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;")), `${lang} ${r.lesson} ${r.card}`);
  }
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
  // Nov 28: the ledger moved to the private production records; the public check is the recorded script length, the
  // accounting check runs only where the private records exist (tests/tools/private-production.mjs).
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.reduce((s, r) => s + r.chars, 0), 66212);
  { const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212); }
});
