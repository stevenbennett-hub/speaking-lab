// Release checks for the public Speaking Lab repository (RC10, Nov 30, 2026). This file ships in the clean release tree
// (tools/release/public-tree.mjs) and runs on every push: the workflow deploys only from main, and only when these pass.
// It does not trust the build tool: it checks the tree itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const A = JSON.parse(readFileSync(join(ROOT, "tests/release-allowlist.json"), "utf8"));
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === ".git" ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(ROOT).map(f => relative(ROOT, f).split("\\").join("/"));
const allowed = p => A.allow.some(a => p === a || p.startsWith(a + "/"));

test("the tree holds only allowlisted paths", () => {
  const extra = files.filter(p => !allowed(p));
  assert.deepEqual(extra, [], "not on the allowlist: " + extra.slice(0, 20).join(", "));
});

test("no private planning, review, approval, assessment or production material by path", () => {
  const BAD = [/^docs\/(?!privacy\/)/, /(^|\/)CLAUDE\.md$/, /CHANGELOG\.md$/, /DEVELOPMENT_ROADMAP\.md$/, /review-center|Teacher-Review|Publication-Approval|review-kit|narration-review/i,
    /findings-register|publication-record|publication-decisions|conversation-status\.json/i, /formal[-_ ]?assessment|exit[-_ ]?ticket|answer[-_ ]?key/i,
    /production[-_ ]?ledger|speaking-lab-private|\.env$|credentials|\.pem$|\.key$/i, /(^|\/)likeness\//i];
  const hit = files.filter(p => BAD.some(r => r.test(p)));
  assert.deepEqual(hit, []);
});

test("no credentials, account figures or private identifiers in any text file", () => {
  const SECRET = [/sk_[A-Za-z0-9]{24,}/, /xi-api-key\s*[:=]\s*["']?[A-Za-z0-9]{16,}/i, /AKIA[0-9A-Z]{16}/, /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /"balance_(before|after)"\s*:/, /"history_item_id"\s*:\s*"[A-Za-z0-9]{20}"/];
  const bad = [];
  for (const p of files) { if (!/\.(html?|js|mjs|json|css|vtt|txt|md|svg|yml|py|csv)$/i.test(p) || statSync(join(ROOT, p)).size > 8e6 || p === "tests/release.test.mjs" || p === "tools/preview/prepublish-check.mjs") continue; // the two scanners name the patterns they look for
    const t = readFileSync(join(ROOT, p), "utf8"); for (const r of SECRET) if (r.test(t)) bad.push(p + " ~ " + r);
    if (/\.html?$/i.test(p) && /<html[^>]*data-sl-review="1"/.test(t)) bad.push(p + ": an instructor review build"); }
  assert.deepEqual(bad, []);
});

test("every site data file is valid JSON, and the preview switch is absent", () => {
  for (const p of files.filter(p => p.startsWith("site/data/") && p.endsWith(".json"))) assert.doesNotThrow(() => JSON.parse(readFileSync(join(ROOT, p), "utf8")), p);
  assert.ok(!existsSync(join(ROOT, "site/data/preview.json")), "data/preview.json is written only by the preview workflow");
});

test("release.txt names this version", () => {
  assert.match(readFileSync(join(ROOT, "site/release.txt"), "utf8"), new RegExp(A.version.replace(/[.]/g, "\\.")));
});

test("no unreviewed narration and no portraits before likeness approval", () => {
  assert.ok(!files.some(p => p.startsWith("site/media/narration/") && p.endsWith(".mp3")) || existsSync(join(ROOT, "site/data/narration.json")));
  const N = existsSync(join(ROOT, "site/data/narration.json")) ? JSON.parse(readFileSync(join(ROOT, "site/data/narration.json"), "utf8")) : { items: {} };
  for (const [id, l] of Object.entries(N.items || {})) for (const [lg, it] of Object.entries(l || {})) if (it && it.present) assert.equal(it.reviewed, true, id + " " + lg);
  assert.ok(!files.some(p => p.startsWith("site/media/conversations/portraits/")));
});

test("Duke artwork: only reviewed files", async () => {
  const f = join(ROOT, "site/data/companion.json"); if (!existsSync(f)) { assert.ok(!files.some(p => p.startsWith("site/media/companion/"))); return; }
  const C = JSON.parse(readFileSync(f, "utf8"));
  const ok = new Set(Object.values(C.art || {}).filter(a => a && a.reviewed === true && a.src).map(a => "site/" + a.src));
  assert.deepEqual(files.filter(p => p.startsWith("site/media/companion/") && !ok.has(p)), []);
});

test("stable: the site is already the verified production artifact", { skip: A.target !== "stable" }, async () => {
  const { verifyArtifact } = await import("./tools/learn-prod-filter.mjs");
  assert.deepEqual(verifyArtifact(join(ROOT, "site")), []);
});
