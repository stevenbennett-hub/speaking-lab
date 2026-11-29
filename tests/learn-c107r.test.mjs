// C10.7R (Nov 27, 2026): ChatGPT's consolidated Unit 3 correction, applied from c107r-unit3-placements.json with
// tests/tools/visual-apply.py. Two replacements (informative-foundations c01, presentation-aids c01; the C10.7 files are
// archived) and one addition (speech-openings-closings c07, the card whose generated timeline stays held, I-57). The
// true-stories alternative is review-gated: the card keeps its C10.7 image until Mr. Bennett approves it. Diagrams, text,
// narration and SkillScore are unchanged. The character guide (v0.2) and its references are planning material only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c107r-unit3-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c107r-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const C107 = json("docs/learn/visuals/c107-unit3-placements.json").placements;
const placed = S.placements.filter(r => !r.review_gate), held = S.placements.filter(r => r.review_gate);

test("C10.7R: three images exactly as specified and delivered, drafts, bilingual, native size; tool idempotent", () => {
  assert.equal(S.placements.length, 4); assert.equal(placed.length, 3);
  for (const r of placed) {
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src + ": byte for byte");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson + " " + r.card);
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es);
    assert.match(c.image.credit, /AI-generated.*fictional people and settings/);
    assert.deepEqual([c.image.width, c.image.height], [1672, 941], "native size, no crop or upscale");
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.7R/.test(x.note)));
  }
  assert.match(placed.find(r => r.lesson === "u3-presentation-aids").new_image.caption.en, /not a geographic source/);
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c107r-unit3-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 3 already in place; 1 held; 0 conflict\(s\)/);
});

test("C10.7R: replacements archive the C10.7 files; the true-stories alternative is held and the card keeps its C10.7 image", () => {
  for (const r of placed.filter(r => r.previous_image)) {
    const old = C107.find(x => x.new_image.src === r.previous_image.src);
    assert.ok(old && old.superseded && old.superseded.by === "C10.7R" && old.superseded.now === r.new_image.src);
    assert.ok(existsSync(join(ROOT, old.superseded.archive)) && !existsSync(join(ROOT, "site", r.previous_image.src)));
  }
  assert.deepEqual(held.map(r => r.lesson + " " + r.card), ["u3-true-stories c01"]);
  const h = held[0], L = json(`site/data/learn/${h.lesson}.json`);
  assert.equal(L.cards.find(x => x.id === "c01").image.src, h.previous_image.src, "held: the C10.7 opening stays");
  assert.ok(!existsSync(join(ROOT, "site", h.new_image.src)), "held: the alternative is not in site/");
  assert.match(h.review_gate, /Instructor approval required/);
  // The held C10.7 timeline (I-57) still never enters site/; c07 now shows the C10.7R rehearsal photograph.
  const tl = C107.find(x => x.review_gate);
  assert.ok(!existsSync(join(ROOT, "site", tl.new_image.src)));
  assert.equal(json("site/data/learn/u3-speech-openings-closings.json").cards.find(x => x.id === "c07").image.src, placed.find(r => r.card === "c07").new_image.src);
});

test("C10.7R: narration, ledger and SkillScore untouched; masters, preview and character references stay out of site/", () => {
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
  // Nov 28: the ledger moved to the private production records; the public check is the recorded script length, the
  // accounting check runs only where the private records exist (tests/tools/private-production.mjs).
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.reduce((s, r) => s + r.chars, 0), 66212);
  { const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212); }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /c107r.*\.png$|preview\.html$|host-pair|supporting-(group|speaker)-option|CHARACTER-GUIDE/i.test(f)));
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const r of placed) {
    const p = C.view.printable(json(`site/data/learn/${r.lesson}.json`), O({ lang }));
    assert.ok(p.includes(r.new_image.src) && p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;")), `${lang} ${r.lesson} ${r.card}`);
  }
});
