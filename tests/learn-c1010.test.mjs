// C10.10 (Nov 27, 2026): ChatGPT's Unit 6 persuasive-speaking artwork ("Your Voice Can Change the World"), applied from
// c1010-unit6-placements.json with tests/tools/visual-apply.py. Seven openings (c01) on cards that had no image; the
// persuasive-slides photograph has embedded English text and is held for Mr. Bennett's approval (review_gate). Diagrams,
// text, narration, SkillScore and the Ad Detective lab are unchanged; generated pages and documents are not evidence.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c1010-unit6-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c1010-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const placed = S.placements.filter(r => !r.review_gate), held = S.placements.filter(r => r.review_gate);

test("C10.10: seven openings exactly as specified and delivered, drafts, bilingual; the slides photograph is held; idempotent", () => {
  assert.equal(S.placements.length, 8); assert.equal(placed.length, 7);
  assert.deepEqual(held.map(r => r.lesson + " " + r.card), ["u6-persuasive-slides c01"]);
  for (const r of placed) {
    assert.equal(r.previous_image, null);
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src + ": byte for byte");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson);
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es);
    assert.match(c.image.credit, /AI-generated/);
    assert.deepEqual([c.image.width, c.image.height, c.image.layout], [1672, 941, "hero"]);
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.10/.test(x.note)));
  }
  for (const r of placed.filter(r => /page|document|advertis/i.test(r.new_image.alt.en + r.new_image.caption.en)))
    assert.match(r.new_image.caption.en, /not a source|not evidence|No actual advertis/i, r.lesson + ": generated documents are labelled as not evidence");
  const h = held[0];
  assert.equal(json(`site/data/learn/${h.lesson}.json`).cards.find(x => x.id === "c01").image, undefined, "held: no image on the slides opening");
  assert.ok(!existsSync(join(ROOT, "site", h.new_image.src)));
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c1010-unit6-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 7 already in place; 1 held; 0 conflict\(s\)/);
});

test("C10.10 keeps diagrams, the Ad Detective lab, narration and credits; masters and the preview stay out of site/", () => {
  for (const r of placed) {
    const L = json(`site/data/learn/${r.lesson}.json`);
    assert.ok(L.cards.filter(x => x.image && (x.image.kind === "diagram" || x.image.kind === "comparison")).length >= 1, r.lesson + ": diagrams kept");
  }
  assert.ok(read(`site/data/learn/u6-fallacies-ads.json`).includes("Ad Detective"), "the fallacies lesson still points to the Ad Detective lab");
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
  // Nov 28: the ledger moved to the private production records; the public check is the recorded script length, the
  // accounting check runs only where the private records exist (tests/tools/private-production.mjs).
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.reduce((s, r) => s + r.chars, 0), 66212);
  { const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212); }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /c1010.*\.png$|preview\.html$|asset-inventory\.csv$/i.test(f)));
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const r of placed) {
    const p = C.view.printable(json(`site/data/learn/${r.lesson}.json`), O({ lang }));
    assert.ok(p.includes(r.new_image.src) && p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;")), `${lang} ${r.lesson}`);
  }
});
