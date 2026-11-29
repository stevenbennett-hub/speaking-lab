// C10.6 (Nov 26, 2026): ChatGPT's Unit 2 cinematic artwork package: eleven 1600 × 900 opening photographs on c01 of eleven
// Unit 2 lessons. Two are new (APA references, thesis and organization); nine replace a C9 small crop after a baseline-hash
// check, and each replaced crop is archived (not deleted). Four package ids were reconciled with the repository's lesson ids.
// No lesson text, check, journal or narration changed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, mkdtempSync, cpSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const P = json("docs/learn/visuals/c106-unit2-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c106-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const INV = json("docs/learn/visuals/c106-asset-inventory.json");

test("C10.6 openings: eleven files byte for byte as delivered, on c01 as heroes, package alt text and captions, drafts", () => {
  assert.equal(P.placements.length, 11);
  assert.equal(new Set(P.placements.map(r => r.lesson)).size, 11);
  for (const r of P.placements) {
    assert.equal(sha(join(ROOT, "site", r.file)), SUMS[r.asset], r.file + ": exactly the delivered WebP");
    const inv = INV.find(x => x.lesson === r.package_lesson);
    assert.deepEqual([r.alt.en, r.alt.es, r.caption.en, r.caption.es], [inv.alt_en, inv.alt_es, inv.cap_en, inv.cap_es], r.lesson + ": the package's words, unchanged");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === "c01"), im = c.image;
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.equal(c.type, "intro");
    assert.deepEqual(im, { src: r.file, present: true, kind: "illustration", ai: true, alt: r.alt, credit: P.credit, license: "original", layout: "hero", width: 1600, height: 900, caption: r.caption });
    assert.match(im.credit, /AI-generated.*fictional people.*not Wyandotte students/);
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.6 cinematic opening photograph on c01/.test(x.note)), r.lesson + ": change note");
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-place.py"), "docs/learn/visuals/c106-unit2-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 file\(s\) would be copied; 0 card\(s\) would change/, "idempotent");
});

test("C10.6 reconciliation and replacements: ids mapped, nine crops replaced only from their baseline and archived intact", () => {
  const rec = Object.fromEntries(P.placements.filter(r => r.package_lesson !== r.lesson).map(r => [r.package_lesson, r.lesson]));
  assert.deepEqual(rec, { "u2-heritage-month-topic-selection": "u2-topic-and-purpose", "u2-database-research": "u2-gale-search-strategies", "u2-active-reading": "u2-reading-research-notes", "u2-speaking-outline": "u2-speech-outlines" });
  const R = P.placements.filter(r => r.replaces);
  assert.equal(R.length, 9);
  assert.deepEqual(P.placements.filter(r => !r.replaces).map(r => r.lesson).sort(), ["u2-apa-references", "u2-thesis-organization"]);
  const c9 = json("docs/learn/visuals/c9-placements.json").placements;
  for (const r of R) {
    const arc = join(ROOT, "docs/learn/visuals/archive", r.replaces.src);
    assert.ok(existsSync(arc) && !existsSync(join(ROOT, "site", r.replaces.src)), r.replaces.src + ": archived, out of site/");
    assert.equal(sha(arc), r.replaces.sha256, r.replaces.src + ": the archived crop is the original");
    assert.equal(c9.find(x => x.file === r.replaces.src).superseded.now, r.file);
  }
  // The tool refuses a replacement whose baseline does not match (nothing changes).
  const T = mkdtempSync(join(tmpdir(), "c106-")); const bad = JSON.parse(JSON.stringify(P));
  try {
    bad.placements = [{ ...R[0], replaces: { src: R[0].file, sha256: "0".repeat(64) } }]; // the card carries that src, but the hash is wrong
    writeFileSync(join(T, "bad-placements.json"), JSON.stringify(bad));
    let out = ""; try { execFileSync("python3", [join(ROOT, "tests/tools/visual-place.py"), join(T, "bad-placements.json"), "--dry"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { out = e.stdout; }
    assert.match(out, /does not match its recorded baseline; not replaced/);
  } finally { rmSync(T, { recursive: true, force: true }); }
});

test("C10.6 leaves narration and everything else alone; masters stay out of site/", () => {
  // Narration scripts come from card text only; the inventories are regenerated and compared by learn-c102/learn-validate tests.
  const inv = execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(inv, read("docs/learn/narration/narration-inventory.csv"), "narration scripts and revisions unchanged");
  // Nov 28: the credit log is private (tests/tools/private-production.mjs); checked only where those records exist.
  const G = ledger(); if (G) assert.equal(G.authorizations.find(a => a.id === "u1-2026-11-26").spent, 66212, "credit log unchanged");
  assert.equal(json("docs/learn/narration/u1-recordings.json").clips.length, 406);
  const all = readdirSync(join(ROOT, "site/media/learn"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /\.png$|master/i.test(f)));
  for (const r of P.placements) {
    const L = json(`site/data/learn/${r.lesson}.json`);
    assert.equal(L.cards.filter(c => c.image && C106(c)).length, 1, r.lesson + ": one opening, nothing else changed");
  }
  function C106(c) { return P.placements.some(r => r.file === c.image.src); }
});
