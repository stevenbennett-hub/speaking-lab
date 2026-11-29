// C10.7 (Nov 26, 2026): ChatGPT's Unit 3 cinematic artwork, applied from its replace/add specification
// (docs/learn/visuals/c107-unit3-placements.json) with tests/tools/visual-apply.py. Seven openings replace the C9.1 editorial
// illustrations (archived), two supplemental images are added (roots-achievements c08, speech-openings-closings c09), and the
// generated historical-style timeline (speech-openings-closings c07) is held for Mr. Bennett's explicit approval.
// Updated (C10.7R, Nov 27): ChatGPT's consolidated correction (c107r-unit3-placements.json) replaced two C10.7 openings
// (informative-foundations c01, presentation-aids c01); their rows are marked "superseded" and the files are archived
// unchanged (checked against the C10.7 package sums). It also added a rehearsal photograph to speech-openings-closings c07,
// the card whose generated timeline is still held (I-57): the timeline stays out of site/. Every safeguard still runs,
// now against the current card.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c107-unit3-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c107-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
import { C, context } from "./tools/learn-lib.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";
const placed = S.placements.filter(r => !r.review_gate), held = S.placements.filter(r => r.review_gate);
const R7 = json("docs/learn/visuals/c107r-unit3-placements.json").placements.filter(r => !r.review_gate);
const live = placed.filter(r => !r.superseded), gone = placed.filter(r => r.superseded);
const nowOn = (l, c) => R7.find(r => r.lesson === l && r.card === c);

test("C10.7: nine images placed exactly as specified and delivered; the timeline is held; tool idempotent", () => {
  assert.equal(S.placements.length, 10); assert.equal(placed.length, 9);
  assert.deepEqual(held.map(r => r.lesson + " " + r.card), ["u3-speech-openings-closings c07"]);
  assert.deepEqual(gone.map(r => r.lesson + " " + r.card).sort(), ["u3-informative-foundations c01", "u3-presentation-aids c01"]);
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
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.caption.en && c.image.caption.es, "captions in both languages");
    assert.match(c.image.credit, /AI-generated.*fictional people and settings/);
    // Updated (C10.7R): a lesson that C10.7R later touched carries the C10.7R note on its current version; the C10.7 note stays in its history.
    assert.ok(L.changes.some(x => (R7.some(q => q.lesson === r.lesson) || x.version === L.version) && /^C10\.7 cinematic artwork on/.test(x.note)));
    if (R7.some(q => q.lesson === r.lesson)) assert.ok(L.changes.some(x => x.version === L.version && /^C10\.7R/.test(x.note)), r.lesson + ": C10.7R change note");
  }
  for (const r of placed.filter(r => /portrait|histor|exhibit|photograph/i.test(r.new_image.alt.en + r.new_image.caption.en)))
    assert.match(r.new_image.caption.en, /not (a )?historical source|not evidence|[Ff]ictional|illustrat|verify real historical sources/i, r.lesson + " " + r.card + ": historical-looking material is labelled");
  const h = held[0], L = json(`site/data/learn/${h.lesson}.json`);
  assert.equal(L.cards.find(x => x.id === h.card).image.src, nowOn(h.lesson, h.card).new_image.src, "held: the c07 card shows C10.7R's rehearsal photograph, never the timeline");
  assert.ok(!existsSync(join(ROOT, "site", h.new_image.src)), "held: the timeline file is not in site/");
  assert.match(h.review_gate, /Instructor review required/);
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c107-unit3-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 7 already in place; 1 held; 2 superseded; 0 conflict\(s\)/);
});

test("C10.7 replacements: the seven C9.1 illustrations are archived exactly as delivered; diagrams and every other card field kept", () => {
  const H91 = Object.fromEntries(read("docs/learn/visuals/c91-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
  const U3 = json("docs/learn/visuals/c91-unit3-placements.json").placements;
  const rep = placed.filter(r => r.previous_image);
  assert.equal(rep.length, 7);
  for (const r of rep) {
    const row = U3.find(x => x.file === r.previous_image.src);
    assert.ok(row && row.superseded && row.superseded.now === r.new_image.src, r.previous_image.src);
    assert.ok(!existsSync(join(ROOT, "site", r.previous_image.src)));
    assert.equal(sha(join(ROOT, row.superseded.archive)), H91[row.asset], row.superseded.archive + ": archived, unchanged");
    const L = json(`site/data/learn/${r.lesson}.json`);
    assert.equal(L.cards.filter(x => x.image && (x.image.kind === "diagram" || x.image.kind === "comparison")).length, 2, r.lesson + ": diagrams kept");
  }
  for (const r of placed.filter(r => !r.previous_image)) assert.notEqual(r.card, "c01");
});

test("C10.7 changes no narration, no curriculum text, no masters in site/; the tool refuses conflicts", () => {
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts", "--daily"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-daily-inventory.csv"));
  // Nov 28: the ledger moved to the private production records; the public check is the recorded script length, the
  // accounting check runs only where the private records exist (tests/tools/private-production.mjs).
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.reduce((s, r) => s + r.chars, 0), 66212);
  { const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212); }
  assert.ok(!readdirSync(join(ROOT, "site/media/learn"), { recursive: true }).map(String).some(f => /\.png$|master|preview\.html/i.test(f)));
  // A spec whose previous image doesn't match the card is reported and changes nothing.
  const T = mkdtempSync(join(tmpdir(), "c107-")), tmp = join(T, "conflict-placements.json");
  const bad = JSON.parse(JSON.stringify(S)); bad.placements = [{ ...live[0], previous_image: { src: "media/learn/x/y.webp" }, new_image: { ...live[0].new_image, src: live[0].new_image.src.replace(".webp", "-z.webp") } }]; // a live row (superseded rows are skipped)
  try {
    writeFileSync(tmp, JSON.stringify(bad));
    let out = ""; try { execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), tmp, "--dry"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { out = e.stdout; }
    assert.match(out, /not the specified previous image; skipped/); assert.match(out, /1 conflict/);
  } finally { rmSync(T, { recursive: true, force: true }); }
});

test("C10.7 print: the printable lesson includes the placed images on each pathway (college-only c08 on college) and never the held timeline", () => {
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const L = json("site/data/learn/u3-speech-openings-closings.json"), p = C.view.printable(L, O({ lang, path }));
    assert.match(p, /u3-speech-openings-closings-c01-c107-hero\.webp/); assert.match(p, /c09-c107-meaningful-conclusion\.webp/);
    assert.doesNotMatch(p, /c107-connecting-points/);
    const R = json("site/data/learn/u3-roots-achievements.json"), q = C.view.printable(R, O({ lang, path }));
    assert.equal(/c08-c107-historical-evidence\.webp/.test(q), path === "col", `${lang} ${path}: college-only image`);
    if (path === "col") assert.ok(q.includes(R.cards.find(c => c.id === "c08").image.caption[lang]), "the disclaimer caption prints");
  }
});
