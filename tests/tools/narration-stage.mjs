#!/usr/bin/env node
// Stage Mr. Bennett's APPROVED Unit 1 narration into the site (Nov 28, 2026).
//
//   node tests/tools/narration-stage.mjs APPROVALS.json --audio DIR [--dry]
//   node tests/tools/narration-stage.mjs --bundle Narration-Review-for-Claude-….zip [--dry]     (one file, Nov 28)
//
// The bundle is the review page's one-file export: approvals.json plus the approved MP3s at their site paths
// (tests/tools/store-zip.mjs; stored entries, CRC-checked). It is unpacked into a temporary folder and staged the same way.
// APPROVALS.json comes from the kit's narration review page (narration-review.html). DIR is the folder that holds the audio
// he reviewed: the kit's site/ folder (files at media/narration/…, as the page played them).
// For every clip he approved, this checks that:
//   - the clip is one of the 406 Unit 1 recordings (docs/learn/narration/u1-recordings.json), same id, language and file;
//   - its script revision is still the current one (never stale);
//   - the audio file's SHA-256 equals the fingerprint in his approval (the exact bytes he heard);
//   - the recording used the approved narrator, model and settings (data/narration.json production).
// Then (unless --dry) it copies the file to site/<file> and marks data/narration.json items[id][lang] present + reviewed,
// with voice, model, settings, chars, recorded, approved (date) and reviewer (no credits: production accounting is private, Nov 28). Clips marked "Needs a fix" or not
// decided are never staged; nothing is overwritten that differs from what he approved. Generates nothing and costs nothing.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { unzipStored } from "./store-zip.mjs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { currentRevisions } from "./narration-batches.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = p => JSON.parse(readFileSync(p, "utf8")), sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");

export function stage(approvals, audioDir, { dry = false, root = ROOT } = {}) {
  const AP = approvals, REC = J(join(root, "docs/learn/narration/u1-recordings.json")).clips, cur = currentRevisions();
  const NF = join(root, "site/data/narration.json"), N = J(NF), P = N.production;
  const problems = [], ok = [];
  if (AP.schema !== 1 || AP.kind !== "speaking-lab-narration-approvals" || !AP.reviewer || !Array.isArray(AP.clips)) throw new Error("not a narration approvals file (schema 1, reviewer, clips)");
  for (const a of AP.clips.filter(c => c.decision === "approve")) {
    const r = REC.find(x => x.id === a.id && x.language === a.language), where = a.id + " (" + a.language + ")";
    if (!r) { problems.push(where + ": not a Unit 1 recording"); continue; }
    if (r.file !== a.file || r.rev !== a.rev) { problems.push(where + ": file or revision differs from the recording list"); continue; }
    if (cur[a.id + "|" + a.language] !== r.rev) { problems.push(where + ": the script changed since this recording (stale)"); continue; }
    const nar = P.narrators[a.language];
    if (r.voice !== nar.voice || r.model !== P.model || r.settings !== nar.settings) { problems.push(where + ": not the approved narrator, model or settings"); continue; }
    const src = join(audioDir, r.file);
    if (!existsSync(src)) { problems.push(where + ": audio not found in " + audioDir); continue; }
    if (!/^[0-9a-f]{64}$/.test(a.sha256 || "") || sha(src) !== a.sha256) { problems.push(where + ": audio differs from what was approved"); continue; }
    const dst = join(root, "site", r.file);
    if (existsSync(dst) && sha(dst) !== a.sha256) { problems.push(where + ": a different file is already in site/"); continue; }
    ok.push({ a, r, src, dst });
  }
  if (!dry && !problems.length) {
    for (const { a, r, src, dst } of ok) {
      mkdirSync(dirname(dst), { recursive: true }); copyFileSync(src, dst);
      (N.items[r.id] = N.items[r.id] || {})[r.language] = { present: true, reviewed: true, rev: r.rev, voice: r.voice, model: r.model, settings: r.settings,
        chars: r.chars, recorded: r.recorded, approved: (a.at || AP.exported || "").slice(0, 10), reviewer: AP.reviewer };
    }
    writeFileSync(NF, JSON.stringify(N, null, 2) + "\n");
  }
  return { approved: ok.length, fix: AP.clips.filter(c => c.decision === "fix").length, missing: AP.clips.filter(c => c.decision === "missing-audio").length, problems };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
// Unpack a review bundle into a new temporary folder: { approvals, dir }.
export function openBundle(zipFile) {
  const files = unzipStored(readFileSync(zipFile)), dir = mkdtempSync(join(tmpdir(), "narr-bundle-"));
  if (!files.has("approvals.json")) throw new Error("the bundle has no approvals.json");
  for (const [name, data] of files) {
    if (name === "approvals.json" || name === "README.txt") continue;
    if (!/^media\/narration\/[a-z0-9:_\/.-]+\.mp3$/i.test(name)) throw new Error(name + ": not a narration file");
    mkdirSync(dirname(join(dir, name)), { recursive: true }); writeFileSync(join(dir, name), data);
  }
  return { approvals: JSON.parse(files.get("approvals.json").toString("utf8")), dir };
}

if (isMain) {
  const args = process.argv.slice(2), DRY = args.includes("--dry"), val = f => args.includes(f) ? args[args.indexOf(f) + 1] : null;
  let AP = null, DIR = val("--audio");
  if (val("--bundle")) { const b = openBundle(val("--bundle")); AP = b.approvals; DIR = b.dir; }
  else { const A = args.find(a => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--audio"); if (A) AP = J(A); }
  if (!AP || !DIR) { console.error("usage: node tests/tools/narration-stage.mjs APPROVALS.json --audio DIR [--dry]\n       node tests/tools/narration-stage.mjs --bundle BUNDLE.zip [--dry]"); process.exit(2); }
  const r = stage(AP, DIR, { dry: DRY });
  console.log(`${r.approved} approved clip(s) ${DRY ? "would be" : "were"} staged; ${r.fix} marked for a fix; ${r.missing} approved without audio (not staged).`);
  if (r.problems.length) { console.error("Nothing was staged. Problems:\n  " + r.problems.join("\n  ")); process.exit(1); }
}
