// C10.4 (Nov 26, 2026): instructor review build, "Listen to this entire step", Spanish terminology, production ledger.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { verifyArtifact } from "./tools/learn-prod-filter.mjs";
import { ledger, fullRecordings, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const build = (marked) => {
  const c = { document: { documentElement: { getAttribute: k => (k === "data-sl-review" && marked ? "1" : null) } } };
  vm.runInNewContext(read("site/js/build.js"), c); return c.SLBuild;
};
const loc = (pathname, hostname = "stevenbennett-hub.github.io") => ({ pathname, hostname });
const ON = { channel: "preview" };

test("review build: the mark plus the preview file turn on preview anywhere except the live address", () => {
  const M = build(true), U = build(false);
  assert.equal(M.decide(loc("/", "claudeusercontent.example"), ON), true, "a marked copy opened elsewhere is a preview");
  assert.equal(M.decide(loc("/review/index.html", "example.org"), null), false, "the preview file is still required");
  assert.equal(U.decide(loc("/", "example.org"), ON), false, "an unmarked page is not a preview");
  assert.equal(M.decide(loc("/speaking-lab/"), ON), false, "never on the live student address, even if marked");
  assert.equal(M.decide(loc("/speaking-lab/index.html"), ON), false);
  assert.equal(M.decide(loc("/speaking-lab-preview/"), ON), true);
  assert.doesNotMatch(read("site/index.html"), /data-sl-review/, "the repository's page is never marked");
});

test("review-build.mjs: complete marked copy, preview file, college review switch, hub, recordings marked unreviewed", () => {
  const tmp = mkdtempSync(join(tmpdir(), "c104-rb-")), out = join(tmp, "site"), aud = join(tmp, "audio");
  mkdirSync(aud);
  writeFileSync(join(aud, "pron__u1-speech-anxiety__glossophobia.en.mp3"), Buffer.from([0xff, 0xfb, 0x90, 0x00]));
  writeFileSync(join(aud, "recordings.json"), JSON.stringify({ clips: [{ id: "pron:u1-speech-anxiety:glossophobia", language: "en", rev: "abc", voice: "s3TPKV1kjDlVtZbl4Ksh", model: "eleven_multilingual_v2", settings: "en-2026-11-26", chars: 14, credits: 14, recorded: "2026-11-26" }] }));
  execFileSync("node", [join(ROOT, "tests/tools/review-build.mjs"), out, "--audio", aud], { stdio: "pipe" });
  const html = readFileSync(join(out, "index.html"), "utf8");
  assert.match(html, /<html lang="en" data-sl-review="1">/);
  assert.equal(JSON.parse(readFileSync(join(out, "data/preview.json"), "utf8")).channel, "preview");
  assert.equal(JSON.parse(readFileSync(join(out, "data/access.json"), "utf8")).college.enabled, true);
  assert.ok(existsSync(join(out, "media/narration/pron/u1-speech-anxiety/glossophobia.en.mp3")));
  const n = JSON.parse(readFileSync(join(out, "data/narration.json"), "utf8")).items["pron:u1-speech-anxiety:glossophobia"].en;
  assert.equal(n.reviewed, false, "review recordings play only on this computer");
  const hub = readFileSync(join(out, "review.html"), "utf8");
  assert.doesNotMatch(hub, /\/\*DATA\*\/null/);
  for (const k of ["High school Speech student", "College Public Speaking student", "Spanish-speaking learner", "Instructor"]) assert.ok(hub.includes(k), k);
  // The production filter refuses it: the marked page (and data/preview.json) can never pass as a production artifact.
  assert.ok(verifyArtifact(out).some(p => /data-sl-review/.test(p)), verifyArtifact(out).join("; "));
  assert.ok(!existsSync(join(ROOT, "site/data/preview.json")), "the repository's site/ is untouched");
  rmSync(tmp, { recursive: true });
});

test("Listen to this entire step: optional, hidden until two recordings, one player, bilingual", () => {
  const c = {}; vm.runInNewContext(read("site/js/narration.js"), c);
  const en = c.SLNarration.seqHtml("en"), es = c.SLNarration.seqHtml("es");
  assert.match(en, /^<p class="nr-seq sl2-noprint" hidden>/, "hidden until the player finds two or more recordings");
  assert.match(en, /Listen to this entire step/); assert.match(es, /Escuchar todo este paso/);
  assert.match(en, /aria-pressed="false"/); assert.match(en, /role="status" aria-live="polite"/);
  const SRC = read("site/js/narration.js");
  assert.equal((SRC.match(/createElement\("audio"\)/g) || []).length, 1, "the same single player plays every part");
  assert.match(SRC, /scopeBoxes\(scs\[k\]\)\.length < 2/);
  assert.match(SRC, /if \(!inSeq\) seqEnd\(false\);/, "any single Listen ends the sequence");
  assert.match(read("site/js/learn.js"), /data-nr-seq-scope="/);
});

test("Spanish terminology (C10.4): Meta de hoy, Objetivo(s) de aprendizaje, espacio en blanco, Speaking Lab", () => {
  const L = read("site/js/learn.js");
  assert.match(L, /lobj: \["Today's goal", "Meta de hoy"\]/);
  assert.match(L, /blank: \["blank", "espacio en blanco"\]/);
  assert.match(read("site/js/student.js"), /L\("Learning objectives", "Objetivos de aprendizaje"\)/);
  const T = read("docs/learn/TERMINOLOGY.md");
  for (const k of ["meta de hoy", "espacio en blanco", "Speaking Lab"]) assert.ok(T.includes(k), k);
});

// Nov 28: the ledger is kept privately (tests/tools/private-production.mjs); this check runs only where it exists.
test("production ledger: Unit 1 authorization and the calibration batch stay within it", { skip: !ledger() && NO_PRIVATE }, () => {
  const G = ledger();
  const a = G.authorizations.find(x => x.id === "u1-2026-11-26");
  assert.equal(a.max_credits, 72500);
  const spent = G.batches.filter(b => b.authorization === a.id).reduce((s, b) => s + b.credits, 0);
  assert.ok(spent <= a.max_credits);
  const cal = G.batches.find(b => b.id === "u1-calibration");
  assert.equal(cal.clips.length, 12); assert.equal(cal.credits, 2721);
  assert.equal(cal.clips.reduce((s, c) => s + c.credits, 0), 2721);
});
