// Pre-publication privacy and security check and the preview preparation (Nov 28, 2026; D0-D5). Every planted problem must
// be caught; the real site must pass; a prepared preview carries its pinned build, noindex and the fictional prototype.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { check } from "../tools/preview/prepublish-check.mjs";
import { prepare } from "../tools/preview/prepare-preview.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const copy = () => { const d = mkdtempSync(join(tmpdir(), "pub-")); cpSync(join(ROOT, "site"), join(d, "site"), { recursive: true }); return join(d, "site"); };
// A 40-hex commit for the test (the real one when this is a git checkout; package archives have no .git).
const HEAD = (() => { try { return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch (e) { return "0123456789abcdef0123456789abcdef01234567"; } })();

test("the repository's site passes the pre-publication check as a production build", () => {
  const r = check(join(ROOT, "site"));
  assert.deepEqual(r.fails, []);
});

test("preparing a preview: pinned build, noindex on every page, fictional Learning Insights, check passes", () => {
  const s = copy(), { pages, result } = prepare(s, { tag: "preview-u1-rc1", commit: HEAD, date: "2026-11-30" });
  assert.deepEqual(result.fails, []);
  assert.ok(pages >= 2);
  const P = JSON.parse(readFileSync(join(s, "data/preview.json"), "utf8"));
  assert.deepEqual(P, { channel: "preview", build: { tag: "preview-u1-rc1", commit: HEAD, date: "2026-11-30" } });
  assert.match(readFileSync(join(s, "index.html"), "utf8"), /<head>\n<meta name="robots" content="noindex, nofollow">/);
  assert.match(readFileSync(join(s, "insights/learning-insights.html"), "utf8"), /noindex, nofollow[\s\S]*FICTIONAL/);
  assert.throws(() => prepare(copy(), { tag: "dev", commit: HEAD }), /preview release tag/);
  assert.throws(() => prepare(copy(), { tag: "preview-u1-rc1", commit: "abc" }), /full 40-character commit/);
  assert.throws(() => prepare(s, { tag: "preview-u1-rc1", commit: HEAD }), /already exists/, "never prepares twice");
});

test("every planted problem is caught", () => {
  const plant = (fn, re) => { const s = copy(); fn(s); const r = check(s); assert.ok(r.fails.some(f => re.test(f)), re + " not caught: " + JSON.stringify(r.fails.slice(0, 3))); };
  plant(s => writeFileSync(join(s, "data/x.json"), JSON.stringify({ key: "xi-api-key: abcdefghijklmnop1234" })), /ElevenLabs API key/);
  plant(s => writeFileSync(join(s, "data/x.json"), '{"note":"ghp_' + "a".repeat(36) + '"}'), /GitHub token/);
  plant(s => writeFileSync(join(s, "data/x.json"), '{"contact":"fictional.student@example.org"}'), /email address/);
  plant(s => writeFileSync(join(s, "data/x.json"), '{"call":"913-555-0199"}'), /phone number/);
  plant(s => writeFileSync(join(s, "data/x.json"), JSON.stringify({ id: "byg-u1-m1-q1", prompt: "x", options: [{ id: "a", correct: true }] })), /graded exit-ticket item/);
  plant(s => { mkdirSync(join(s, "media/narration/concept/u1-x"), { recursive: true }); writeFileSync(join(s, "media/narration/concept/u1-x/c01.en.mp3"), "x"); }, /not listed as approved/);
  plant(s => { const f = join(s, "data/narration.json"), N = JSON.parse(readFileSync(f, "utf8")); N.items["concept:u1-speech-anxiety:c01"] = { en: { present: true, reviewed: false, rev: "x" } }; writeFileSync(f, JSON.stringify(N)); }, /not approved \(reviewed: false\)/);
  plant(s => { const f = join(s, "data/learn/conversations/registry.json"), R = JSON.parse(readFileSync(f, "utf8")); R.characters[0].portrait = "media/conversations/portraits/jordan-112.webp"; writeFileSync(f, JSON.stringify(R)); }, /has a portrait/);
  // Nov 28: production accounting stays private (fictional values).
  plant(s => writeFileSync(join(s, "data/x.json"), JSON.stringify({ batch: "b1", balance_before: 1 })), /production ledger content/);
  plant(s => writeFileSync(join(s, "data/x.json"), JSON.stringify({ node: "AAAAAAAAAAbbbbbbbbbb" })), /provider flow\/node\/generation id/);
  plant(s => writeFileSync(join(s, "data/x.txt"), "Account balance is " + "123" + ",456 this month."   /* fictional; split so the repository scan stays strict */), /account balance figure/);
  plant(s => { const f = join(s, "data/narration.json"), N = JSON.parse(readFileSync(f, "utf8")); N.items["concept:u1-speech-anxiety:c01"] = { en: { present: true, reviewed: true, rev: "x", credits: 10 } }; writeFileSync(f, JSON.stringify(N)); }, /credits on the manifest entry/);
  plant(s => writeFileSync(join(s, "index.html"), readFileSync(join(s, "index.html"), "utf8").replace('<html lang="en">', '<html lang="en" data-sl-review="1">')), /instructor review build/);
  plant(s => { mkdirSync(join(s, "insights"), { recursive: true }); writeFileSync(join(s, "insights/fictional-data.js"), "window.X = {}"); }, /never part of a production build|FICTIONAL/);
  const priv = join(ROOT, "..", "speaking-lab-private", "likeness", "site/media/conversations/portraits/maya-112.webp");
  if (existsSync(priv)) plant(s => cpSync(priv, join(s, "media/learn/innocent-name.webp")), /private character likeness/);
});
