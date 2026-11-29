// C10.8 (Nov 27, 2026): ChatGPT's Unit 4 demonstration-speaking artwork, applied from its replace/add specification
// (docs/learn/visuals/c108-unit4-placements.json) with tests/tools/visual-apply.py. Five 1600 × 900 photographs are placed
// as drafts (three c01 openings, two c07 practice images). Two 816 × 459 montage crops (plan-process c07, step-visuals c07)
// are review-gated and stay out of site/ until Mr. Bennett approves them. Every target card had no image (adds only).
// Updated (C10.8R, Nov 27): three C10.8 photographs (delivery-methods c01, props c01 and c07) were replaced by ChatGPT's
// representation correction (c108r-unit4-placements.json); their rows are marked "superseded" and the files are archived
// unchanged (checked against the C10.8 package sums). The declined crops stay declined; C10.8R added full-resolution
// photographs on those two cards instead. Every safeguard below still runs, now against the current card.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c108-unit4-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c108-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const BEFORE = {
  "u4-delivery-methods": "44f76e884f81d954ef9a86a9209e254cb8677b0c847ae7797cc679446c2588d0",
  "u4-props-and-speaking": "1ec6cad6f5ed04d4edf2405ecfa8a13f68d347de9fa6651fbf404c81774635c1",
  "u4-concrete-directions": "16243a731d3e7f8c47f8d5183318602b4d5b6fdfc75cdc65c2343d566ee53b96",
  "u4-demo-rehearsal": "60a87c530da8272708553c757bf424afdd70a05088a8fac1bb2dac68b39b6765",
  "u4-plan-process": "14486a228f16e186c36978bb54e6bc310f67d408a5ad6dd44102ec5da5b96dfa",
  "u4-step-visuals": "344598158141cd667c3f0f1503000ce509a220000db409f638c6870bbaae5443" };
const placed = S.placements.filter(r => !r.review_gate), held = S.placements.filter(r => r.review_gate);
const R8 = json("docs/learn/visuals/c108r-unit4-placements.json").placements;
const live = placed.filter(r => !r.superseded), gone = placed.filter(r => r.superseded);
const nowOn = (l, c) => R8.find(r => r.lesson === l && r.card === c);

test("C10.8: five photographs placed exactly as specified and delivered; two montage crops held; idempotent", () => {
  assert.equal(S.placements.length, 7); assert.equal(placed.length, 5);
  assert.deepEqual(held.map(r => r.lesson + " " + r.card).sort(), ["u4-plan-process c07", "u4-step-visuals c07"]);
  for (const r of S.placements) assert.equal(r.previous_image, null, r.lesson + " " + r.card + ": an addition, nothing replaced");
  assert.deepEqual(gone.map(r => r.lesson + " " + r.card).sort(), ["u4-delivery-methods c01", "u4-props-and-speaking c01", "u4-props-and-speaking c07"]);
  for (const r of gone) {
    assert.equal(sha(join(ROOT, r.superseded.archive)), SUMS[r.asset], r.superseded.archive + ": archived exactly as delivered");
    assert.ok(!existsSync(join(ROOT, "site", r.new_image.src)));
    assert.equal(json(`site/data/learn/${r.lesson}.json`).cards.find(x => x.id === r.card).image.src, r.superseded.now);
    assert.equal(nowOn(r.lesson, r.card).new_image.src, r.superseded.now);
  }
  for (const r of live) {
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src + ": byte for byte");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson + " " + r.card + ": exactly the specified image object");
    assert.deepEqual([c.image.width, c.image.height], [1600, 900]);
    assert.equal(c.image.layout, r.card === "c01" ? "hero" : "inline");
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es, "bilingual alt text and caption");
    assert.match(c.image.credit, /AI-generated/);
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.8 draft visual additions on/.test(x.note)));
  }
  assert.match(placed.find(r => r.lesson === "u4-demo-rehearsal").new_image.caption.en, /timer markings are illustrative/i);
  for (const h of held) {
    assert.equal(json(`site/data/learn/${h.lesson}.json`).cards.find(x => x.id === h.card).image.src, nowOn(h.lesson, h.card).new_image.src, h.lesson + ": the card shows C10.8R's full-resolution photograph, never the crop");
    assert.ok(!existsSync(join(ROOT, "site", h.new_image.src)), h.new_image.src + ": not in site/");
    assert.deepEqual([h.new_image.width, h.new_image.height], [816, 459], "native size, never upscaled");
    assert.match(h.review_gate, /instructor/i);
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c108-unit4-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 2 already in place; 2 held; 3 superseded; 0 conflict\(s\)/);
});

test("C10.8 keeps diagrams, curriculum text and narration; masters and the source montage stay out of site/", () => {
  for (const l of new Set(S.placements.map(r => r.lesson))) {
    const now = json(`site/data/learn/${l}.json`);
    const strip = L => L.cards.map(c => { const x = { ...c }; if (placed.some(r => r.lesson === l && r.card === c.id) || nowOn(l, c.id)) delete x.image; return x; });
    // SHA-256 of JSON.stringify(cards) at C10.7 (241329b), so this also runs in an extracted package without .git.
    assert.equal(createHash("sha256").update(JSON.stringify(strip(now))).digest("hex"), BEFORE[l], l + ": only the placed images changed (C10.7 baseline)");
  }
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts", "--daily"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-daily-inventory.csv"));
  // Nov 28: the ledger moved to the private production records; the public check is the recorded script length, the
  // accounting check runs only where the private records exist (tests/tools/private-production.mjs).
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.reduce((s, r) => s + r.chars, 0), 66212);
  { const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212); }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /c108.*\.png$|unlabeled-montage|Unit4-Artwork-Preview/i.test(f)));
});

test("C10.8 print: placed photographs print with their captions; held crops never do", () => {
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) {
    for (const l of new Set(S.placements.map(r => r.lesson))) {
      const p = C.view.printable(json(`site/data/learn/${l}.json`), O({ lang }));
      for (const r of gone.filter(r => r.lesson === l)) assert.ok(!p.includes(r.new_image.src), "a superseded photograph never prints");
      for (const r of live.filter(r => r.lesson === l)) { assert.ok(p.includes(r.new_image.src), `${lang} ${l} ${r.card}`); assert.ok(p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;"))); }
      for (const r of held.filter(r => r.lesson === l)) assert.ok(!p.includes(r.new_image.src));
    }
  }
});

const apply = (...a) => { try { return execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), ...a], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return e.stdout; } };

test("C10.8 held rows: placed only with an explicit --approve and the package file; a placed row is never a conflict", () => {
  const T = mkdtempSync(join(tmpdir(), "c108-"));
  try {
    const a = JSON.parse(JSON.stringify(S)); a.placements = [{ ...live[0], previous_image: { src: "media/learn/x/y.webp" } }];
    writeFileSync(join(T, "a-placements.json"), JSON.stringify(a));
    assert.match(apply(join(T, "a-placements.json"), "--dry"), /0 placed \(dry run\); 1 already in place; 0 held; 0 conflict/);
    const g = JSON.parse(JSON.stringify(S)); g.placements = held.map(({ declined, ...r }) => r); // the review_gate mechanism itself (these two rows are declined: see below)
    writeFileSync(join(T, "g-placements.json"), JSON.stringify(g));
    assert.match(apply(join(T, "g-placements.json"), "--dry"), /0 placed \(dry run\); 0 already in place; 2 held/);
    const out = apply(join(T, "g-placements.json"), "--dry", "--approve", "u4-plan-process:c07");
    assert.match(out, /held for instructor review: u4-step-visuals:c07/);
    // Updated (C10.8R): those cards now carry C10.8R photographs, so an approved crop row no longer matches its empty
    // baseline and is refused as a conflict (it would never overwrite the newer image).
    assert.match(out, /u4-plan-process:c07: the card's current image is not the specified previous image; skipped/);
  } finally { rmSync(T, { recursive: true, force: true }); }
  for (const h of held) assert.equal(json(`site/data/learn/${h.lesson}.json`).cards.find(x => x.id === h.card).image.src, nowOn(h.lesson, h.card).new_image.src, "the site is untouched");
});

test("C10.8 declined crops (Mr. Bennett, Nov 27): never placed, even with an explicit --approve", () => {
  for (const h of held) assert.match(h.declined, /full-resolution replacement/);
  const out = apply("docs/learn/visuals/c108-unit4-placements.json", "--dry", "--approve", "u4-plan-process:c07", "--approve", "u4-step-visuals:c07");
  assert.match(out, /u4-plan-process:c07 \(declined by the instructor; never placed\)/);
  assert.match(out, /0 placed \(dry run\); 2 already in place; 2 held; 3 superseded; 0 conflict/);
});
