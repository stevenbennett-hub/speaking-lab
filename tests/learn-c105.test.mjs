// C10.5 (Nov 26, 2026): Unit 1 narration recorded (406 clips), the review kit that brings it to Mr. Bennett's computer,
// the "profesor" preview label, and the C10.5 cinematic artwork with ChatGPT's SVG replacements.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, readdirSync, statSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const REC = json("docs/learn/narration/u1-recordings.json").clips;
const csv = t => { const rows = []; for (const line of t.trim().split("\n").slice(1)) { const m = [...line.matchAll(/"((?:[^"]|"")*)"/g)].map(x => x[1].replace(/""/g, '"')); rows.push({ id: m[0], language: m[1], path: m[2], revision: m[3], script: m[5] }); } return rows; };
const INV = [...csv(read("docs/learn/narration/narration-inventory.csv")), ...csv(read("docs/learn/narration/narration-daily-inventory.csv"))];
const N = json("site/data/narration.json");

test("Unit 1 recordings: 406 clips, each script once, exactly the current inventory, approved narrators, 66,212 characters", () => {
  assert.equal(REC.length, 406);
  assert.equal(new Set(REC.map(r => r.id + "|" + r.language)).size, 406, "no duplicate recording");
  const inv = Object.fromEntries(INV.map(r => [r.id + "|" + r.language, r]));
  // Updated Nov 28, 2026 (Module 1 redesign, findings 002 and 006): Mr. Bennett changed the text of exactly the clips in
  // docs/learn/narration/RERECORD.json. Those recordings keep their history but no longer match the screen (stale, never
  // played); every other recording must still be exactly the current script.
  const RR = JSON.parse(readFileSync(join(ROOT, "docs/learn/narration/RERECORD.json"), "utf8")).clips, rr = new Set(RR.map(x => x.id + "|" + x.language));
  const staleNow = [];
  for (const r of REC) {
    const v = inv[r.id + "|" + r.language]; assert.ok(v, r.id);
    if (r.text !== v.script) { staleNow.push(r.id + "|" + r.language); const x = RR.find(z => z.id === r.id && z.language === r.language); assert.ok(x, r.id + " changed but is not on the re-record list"); assert.equal(x.recordedRev, r.rev); assert.equal(x.currentRev, v.revision); continue; }
    assert.equal(r.text, v.script, r.id + ": recorded text is the current speakable script");
    assert.equal(r.rev, v.revision, r.id + ": revision"); assert.equal("site/" + r.file, v.path, r.id + ": file");
    const P = N.production.narrators[r.language];
    assert.deepEqual([r.voice, r.model, r.settings], [P.voice, N.production.model, P.settings], r.id + ": approved narrator, model and settings");
    assert.equal(r.chars, r.text.length);
    // Nov 28: the public list carries no production accounting (credits, batch, flow, node); those stay private.
    assert.deepEqual(Object.keys(r), ["id", "language", "rev", "file", "text", "chars", "voice", "model", "settings", "recorded"], r.id);
  }
  assert.equal(REC.reduce((s, r) => s + r.chars, 0), 66212);
  assert.deepEqual(staleNow.sort(), [...rr].sort(), "the re-record list is exactly the recordings whose text changed");
});

test("private recording list: the same 406 clips, charge = characters, the calibration kept", { skip: !fullRecordings() && NO_PRIVATE }, () => {
  const F = fullRecordings().clips;
  assert.deepEqual(F.map(r => [r.id, r.language, r.rev, r.text]), REC.map(r => [r.id, r.language, r.rev, r.text]), "public list = private list minus accounting");
  for (const r of F) assert.equal(r.credits, r.chars);
  assert.equal(F.reduce((s, r) => s + r.credits, 0), 66212);
  assert.equal(F.filter(r => r.batch === "u1-calibration").length, 12, "the calibration clips are kept, not re-recorded");
});

// Nov 28: the ledger is kept privately (tests/tools/private-production.mjs); this check runs only where it exists. The two
// repository checks it also made (no committed recording, empty manifest) move to their own test below.
test("production ledger: Unit 1 within its 72,500 authorization; every batch one take, no retries, charge = characters", { skip: !ledger() && NO_PRIVATE }, () => {
  const G = ledger();
  const a = G.authorizations.find(x => x.id === "u1-2026-11-26");
  const B = G.batches.filter(b => b.authorization === a.id);
  const spent = B.reduce((s, b) => s + b.credits, 0);
  assert.equal(spent, 66212); assert.ok(spent <= a.max_credits); assert.equal(a.remaining, a.max_credits - spent);
  assert.equal(B.length, 9);
  for (const b of B.slice(1)) { assert.equal(b.takes_per_clip, 1); assert.equal(b.retries, 0); assert.equal(b.charged_equals_characters, true); assert.equal(b.credits, b.estimate); }
  assert.equal(B.reduce((s, b) => s + (b.clips.length ?? b.clips), 0), 406);
});

test("no recording is committed until Mr. Bennett reviews it", () => {
  assert.ok(!existsSync(join(ROOT, "site/media/narration")), "no recording is committed (they are unreviewed)");
  assert.deepEqual(N.items, {}, "the repository's manifest lists no recording until Mr. Bennett reviews them");
});

function mock(dir, extra = []) {
  const port = join(dir, "port");
  const p = spawn("python3", [join(ROOT, "tests/tools/mock-elevenlabs.py"), join(ROOT, "docs/learn/narration/u1-recordings.json"), port, "unitkey1234567", ...extra], { stdio: "ignore" });
  const t0 = Date.now(); while (!(existsSync(port) && readFileSync(port, "utf8")) && Date.now() - t0 < 8000) execFileSync("sleep", ["0.1"]);
  return { p, api: "http://127.0.0.1:" + readFileSync(port, "utf8") };
}
const fetchNarr = (site, env) => execFileSync("perl", [join(ROOT, "tools/review/get-narration.pl"), site, join(ROOT, "docs/learn/narration/u1-recordings.json")], { env: { ...process.env, ...env }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

test("get-narration.pl: fetches by voice and exact text (newest take), resumable, lists missing, key stays off disk", () => {
  const T = mkdtempSync(join(tmpdir(), "c105-fetch-")); const site = join(T, "site");
  execFileSync("node", [join(ROOT, "tests/tools/review-build.mjs"), site], { stdio: "ignore" });
  const m = mock(T, ["--skip", "2"]);
  try {
    const out = fetchNarr(site, { SL_NARRATION_API: m.api, ELEVENLABS_API_KEY: "unitkey1234567" });
    assert.match(out, /404 of 406 Unit 1 recordings are in the review site/);
    assert.equal(readFileSync(join(T, "narration-missing.txt"), "utf8").trim().split("\n").length, 2);
    const S = JSON.parse(readFileSync(join(site, "data/narration.json"), "utf8"));
    const e = S.items["concept:u1-respectful-audience:c01"].en;
    // Nov 28: no credits on manifest entries (production accounting is private).
    assert.deepEqual(Object.keys(e).sort(), ["chars", "model", "present", "recorded", "rev", "reviewed", "settings", "voice"]);
    assert.equal(e.present, true); assert.equal(e.reviewed, false, "unreviewed: plays only on this computer");
    assert.match(fetchNarr(site, { SL_NARRATION_API: m.api, ELEVENLABS_API_KEY: "unitkey1234567" }), /404 of 406/, "a second run keeps what it has");
    assert.throws(() => fetchNarr(site, { SL_NARRATION_API: m.api, ELEVENLABS_API_KEY: "wrongkey99999" }), /Could not read the speech history/);
    assert.throws(() => fetchNarr(site, { SL_NARRATION_API: "https://example.org", ELEVENLABS_API_KEY: "unitkey1234567" }), /only be a local test server/, "the key only ever goes to ElevenLabs or a local test");
    const all = readdirSync(T, { recursive: true }).map(String).filter(f => statSync(join(T, f)).isFile());
    assert.ok(!all.some(f => readFileSync(join(T, f)).includes("unitkey1234567")), "the key is never written");
  } finally { m.p.kill(); rmSync(T, { recursive: true, force: true }); }
});

test("review kit: complete, private, launcher executable, no credentials, never deployable", () => {
  const T = mkdtempSync(join(tmpdir(), "c105-kit-"));
  try {
    execFileSync("node", [join(ROOT, "tests/tools/review-kit.mjs"), T], { stdio: "ignore" });
    const K = join(T, "SpeakingLab-Review");
    for (const f of ["site/index.html", "site/review.html", "tools/serve.pl", "tools/get-narration.pl", "u1-recordings.json", "README.txt", "Open Speaking Lab.command"]) assert.ok(existsSync(join(K, f)), f);
    assert.ok(statSync(join(K, "Open Speaking Lab.command")).mode & 0o111, "double-clickable");
    assert.match(readFileSync(join(K, "site/index.html"), "utf8"), /data-sl-review="1"/);
    assert.doesNotMatch(readFileSync(join(K, "Open Speaking Lab.command"), "utf8") + readFileSync(join(K, "README.txt"), "utf8"), /sk_[A-Za-z0-9]{8,}|xi-api-key:/);
    assert.match(readFileSync(join(K, "site/review.html"), "utf8"), /function narStatus/);
  } finally { rmSync(T, { recursive: true, force: true }); }
});

test("Spanish instructor preview label is 'Vista previa del profesor' (Mr. Bennett, C10.5)", () => {
  const L = read("site/js/learn.js");
  assert.doesNotMatch(L, /Vista previa del maestro/);
  assert.equal((L.match(/Vista previa del profesor/g) || []).length, 4);
});

test("C10.5 artwork: three openings exactly as delivered, idempotent; panel and layout SVGs are the recorded replacements", () => {
  const SUMS = Object.fromEntries(read("docs/learn/visuals/c105-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f, h]));
  const P = json("docs/learn/visuals/c105-unit1-placements.json");
  assert.equal(P.placements.length, 3);
  for (const r of P.placements) {
    assert.equal(sha(join(ROOT, "site", r.file)), SUMS[r.asset], r.file);
    const L = json(`site/data/learn/${r.lesson}.json`), im = L.cards.find(c => c.id === r.card).image;
    assert.equal(L.status, "draft"); assert.equal(im.layout, "hero"); assert.equal(im.src, r.file); assert.deepEqual(im.alt, r.alt); assert.deepEqual(im.caption, r.caption);
    assert.match(im.credit, /fictional people and setting, not Wyandotte students/);
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-place.py"), "docs/learn/visuals/c105-unit1-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 file\(s\) would be copied; 0 card\(s\) would change/);
  const X = json("docs/learn/visuals/c105-svg-replacements.json").replacements;
  assert.equal(X.length, 8);
  for (const r of X) assert.equal(sha(join(ROOT, r.path)), r.new_sha256, r.path);
  const all = readdirSync(join(ROOT, "site/media/learn"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /\.png$|master|panel-crop|contact/i.test(f)), "masters and review renders stay out of site/");
  assert.equal(json("site/data/learn/u1-transactional-communication.json").cards.find(c => c.id === "c01").image, undefined, "the held transactional opening stays out");
});
