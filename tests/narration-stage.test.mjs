// Unit 1 narration review and staging (Nov 28, 2026): the 406 existing recordings are reviewed in batches in the private kit
// and only Mr. Bennett's APPROVED clips, with the exact audio he heard, can be staged into site/. Fixture audio is generated
// inside the test (never added to site/).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, cpSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { batches } from "./tools/narration-batches.mjs";
import { stage } from "./tools/narration-stage.mjs";
import { reviewPage } from "./tools/narration-review-page.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const J = p => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const REC = J("docs/learn/narration/u1-recordings.json").clips;
const sha = b => createHash("sha256").update(b).digest("hex");

test("batches: all 406 recordings, once each, in class-day order, none stale", () => {
  const B = batches();
  assert.equal(B.reduce((s, b) => s + b.clips.length, 0), 406);
  assert.equal(new Set(B.flatMap(b => b.clips.map(c => c.id + "|" + c.language))).size, 406);
  assert.deepEqual(B.map(b => b.id), ["w01d1", "w01d2", "w01d3", "w01d4", "w01d5", "w02d1", "w02d2", "w02d3", "w02d4", "w02d5", "steps", "journals"]);
  // Updated Nov 28, 2026 (findings 002 and 006): exactly the clips on the re-record list are stale (their text changed by
  // Mr. Bennett's direction); they stay in the review so earlier decisions are kept, and the site never plays them.
  const RR = JSON.parse(readFileSync(join(ROOT, "docs/learn/narration/RERECORD.json"), "utf8")).clips.map(x => x.id + "|" + x.language).sort();
  assert.deepEqual(B.flatMap(b => b.clips.filter(c => c.stale).map(c => c.id + "|" + c.language)).sort(), RR, "every other recording matches the current script");
  assert.deepEqual(B.find(b => b.id === "w01d1").lessons, ["u1-respectful-audience"]);
});

test("the review page lists every clip, keeps decisions in the review copy only, and exports fingerprints", () => {
  const h = reviewPage();
  assert.equal((h.match(/"file":"media\/narration\//g) || []).length, 406);
  assert.match(h, /PRIVATE REVIEW COPY/); assert.match(h, /name="robots" content="noindex"/);
  assert.match(h, /slreview:narration-approvals-v1/); assert.match(h, /crypto\.subtle\.digest\("SHA-256"/);
  assert.doesNotMatch(h, /https?:\/\/(?!www\.w3\.org)/, "nothing is sent anywhere");
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "nstage-")), audio = mkdtempSync(join(tmpdir(), "naudio-"));
  for (const p of ["docs/learn/narration/u1-recordings.json", "site/data/narration.json"]) { mkdirSync(dirname(join(root, p)), { recursive: true }); cpSync(join(ROOT, p), join(root, p)); }
  const pick = REC.slice(0, 3), bytes = pick.map((c, i) => Buffer.from("fixture audio " + i + " " + c.id));
  pick.forEach((c, i) => { mkdirSync(dirname(join(audio, c.file)), { recursive: true }); writeFileSync(join(audio, c.file), bytes[i]); });
  const ap = { schema: 1, kind: "speaking-lab-narration-approvals", unit: 1, reviewer: "Mr. Bennett (test)", exported: "2026-11-30T15:00:00Z",
    clips: [Object.assign({ decision: "approve", sha256: sha(bytes[0]), at: "2026-11-30T15:00:00Z" }, { id: pick[0].id, language: pick[0].language, rev: pick[0].rev, file: pick[0].file }),
      Object.assign({ decision: "fix", note: "word stress" }, { id: pick[1].id, language: pick[1].language, rev: pick[1].rev, file: pick[1].file }),
      Object.assign({ decision: "approve", sha256: sha(bytes[2]) }, { id: pick[2].id, language: pick[2].language, rev: pick[2].rev, file: pick[2].file })] };
  return { root, audio, pick, ap };
}

test("staging copies only approved clips with the exact approved audio and marks them reviewed", () => {
  const { root, audio, pick, ap } = fixture();
  const dry = stage(ap, audio, { dry: true, root });
  assert.deepEqual([dry.approved, dry.fix, dry.problems.length], [2, 1, 0]);
  assert.ok(!existsSync(join(root, "site", pick[0].file)), "a dry run changes nothing");
  const r = stage(ap, audio, { root });
  assert.equal(r.approved, 2);
  const N = JSON.parse(readFileSync(join(root, "site/data/narration.json"), "utf8"));
  const it = N.items[pick[0].id][pick[0].language];
  assert.deepEqual([it.present, it.reviewed, it.rev, it.voice, it.reviewer, it.approved], [true, true, pick[0].rev, pick[0].voice, "Mr. Bennett (test)", "2026-11-30"]);
  assert.ok(existsSync(join(root, "site", pick[0].file)) && !existsSync(join(root, "site", pick[1].file)), "a clip marked for a fix is never staged");
});

test("staging refuses changed audio, stale or unknown clips, and stages nothing when any problem is found", () => {
  const { root, audio, pick, ap } = fixture();
  writeFileSync(join(audio, pick[2].file), "different bytes");
  const r = stage(ap, audio, { root });
  assert.equal(r.problems.length, 1); assert.match(r.problems[0], /audio differs from what was approved/);
  assert.ok(!existsSync(join(root, "site", pick[0].file)), "all or nothing");
  const bad = JSON.parse(JSON.stringify(ap)); bad.clips[0].rev = "00000000";
  assert.match(stage(bad, audio, { root, dry: true }).problems[0], /file or revision differs/);
  const unk = JSON.parse(JSON.stringify(ap)); unk.clips[0].id = "concept:u9-nothing:c01";
  assert.match(stage(unk, audio, { root, dry: true }).problems[0], /not a Unit 1 recording/);
  assert.throws(() => stage({ schema: 1, clips: [] }, audio, { root }), /not a narration approvals file/);
});

// Nov 28: the one-file export (a stored zip built in the review page) and its reader.
test("one-file review bundle: zip round trip, damage and unsafe names refused, only narration files unpacked", async () => {
  const { zipStore, unzipStored } = await import("./tools/store-zip.mjs");
  const { openBundle } = await import("./tools/narration-stage.mjs");
  const enc = new TextEncoder(), f = REC[0].file, ap = { schema: 1, kind: "speaking-lab-narration-approvals", reviewer: "Test", clips: [] };
  const z = Buffer.from(zipStore([{ name: "approvals.json", data: enc.encode(JSON.stringify(ap)) }, { name: f, data: enc.encode("audio") }]));
  const m = unzipStored(z); assert.deepEqual([...m.keys()], ["approvals.json", f]); assert.equal(m.get(f).toString(), "audio");
  const bad = Buffer.from(z); bad[bad.indexOf("audio")] ^= 1; assert.throws(() => unzipStored(bad), /CRC/);
  assert.throws(() => unzipStored(Buffer.from(zipStore([{ name: "../x.mp3", data: enc.encode("x") }]))), /unsafe/);
  const T = mkdtempSync(join(tmpdir(), "nbundle-")), zf = join(T, "b.zip"); writeFileSync(zf, z);
  const b = openBundle(zf); assert.equal(b.approvals.reviewer, "Test"); assert.equal(readFileSync(join(b.dir, f), "utf8"), "audio");
  writeFileSync(zf, Buffer.from(zipStore([{ name: "approvals.json", data: enc.encode("{}") }, { name: "site/js/app.js", data: enc.encode("x") }])));
  assert.throws(() => openBundle(zf), /not a narration file/);
});

test("the review page starts with class meeting 1 and offers the one-file export", async () => {
  const { firstMeeting } = await import("./tools/narration-batches.mjs");
  const M = await firstMeeting();
  assert.deepEqual(M, { semester: "spring", dates: ["2027-01-05", "2027-01-06"], keys: ["w01d1", "w01d2", "w01d3"], batches: ["w01d1", "w01d2", "w01d3", "steps"], journal: "j01" });
  const h = reviewPage(M);
  assert.match(h, /Start here: class meeting 1/); assert.match(h, /Export for Claude: one file/); assert.match(h, /Play this batch in order/);
  assert.doesNotMatch(h, /https?:\/\/(?!www\.w3\.org)/, "nothing is sent anywhere");
});
