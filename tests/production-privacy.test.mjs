// Production accounting stays private (Mr. Bennett, Nov 28, 2026): "remove the private ElevenLabs account balances,
// generation IDs and detailed production ledger information from the public release candidate. Retain those records
// privately for our production accounting." The records are in ../speaking-lab-private/production/
// (tests/tools/private-production.mjs). This test scans every text file of the repository tree (what a release candidate
// publishes). The pattern checks always run; the exact-value checks (every provider id and account figure from the private
// records) run wherever those records exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { privateMarkers, NO_PRIVATE } from "./tools/private-production.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const SKIP_DIRS = new Set([".git", "node_modules"]);
const TEXT = /\.(md|json|mjs|js|py|pl|txt|html|css|csv|yml|yaml|sh|command|ps1|cmd|svg|vtt|sha256)$/i;
function files(dir = ROOT, out = []) {
  for (const n of readdirSync(dir)) {
    if (SKIP_DIRS.has(n)) continue;
    const p = join(dir, n), s = statSync(p);
    if (s.isDirectory()) files(p, out); else if (TEXT.test(n) && s.size < 30e6) out.push(p);
  }
  return out;
}
const ALL = files().map(p => [relative(ROOT, p), readFileSync(p, "utf8")]);

test("the production ledger and the private recording fields are not in the repository", () => {
  assert.ok(!existsSync(join(ROOT, "docs/learn/narration/production-ledger.json")), "ledger kept privately");
  const R = JSON.parse(readFileSync(join(ROOT, "docs/learn/narration/u1-recordings.json"), "utf8")).clips;
  for (const r of R) for (const k of ["credits", "batch", "flow", "node"]) assert.ok(!(k in r), r.id + " has " + k);
});

test("no ledger fields, generation ids or account balances in any repository file (patterns)", () => {
  const bad = [
    [/"balance_(before|after)"\s*:/, "ledger balance field"],
    [/"(flow|node|generation_id|history_item_id)"\s*:\s*"[A-Za-z0-9]{20}"/, "provider flow/node/generation id"],
    [/\bflow `[A-Za-z0-9]{20}`/i, "provider flow id in prose"],
    [/\bbalance\b[^.\n]{0,40}\b\d{3},\d{3}\b/i, "account balance figure"],
    [/\b\d{3},\d{3} of \d{3},\d{3} credits\b|\b\d{3},\d{3} of \d{3},\d{3}\*\*|\bmonthly allowance\b[^\n]{0,20}\d{3},\d{3}/i, "account usage figure"],
  ];
  const hits = [];
  for (const [f, t] of ALL) for (const [re, what] of bad) if (re.test(t) && f !== "tests/production-privacy.test.mjs") hits.push(f + ": " + what);
  assert.deepEqual(hits, []);
});

test("no private provider id or account figure from the private records appears anywhere", { skip: !privateMarkers() && NO_PRIVATE }, () => {
  const { ids, figures } = privateMarkers();
  assert.ok(ids.length > 400, "the private records list the flow and node ids");
  const nums = figures.flatMap(n => [String(n), n.toLocaleString("en-US")]);
  const hits = [];
  for (const [f, t] of ALL) {
    if (f === "tests/production-privacy.test.mjs") continue;   // its own patterns
    for (const id of ids) if (t.includes(id)) { hits.push(f + ": provider id " + id.slice(0, 4) + "…"); break; }
    for (const n of nums) if (new RegExp("(^|[^0-9,])" + n.replace(/,/g, ",") + "([^0-9,]|$)").test(t)) { hits.push(f + ": account figure " + n); break; }
  }
  assert.deepEqual(hits, []);
});
