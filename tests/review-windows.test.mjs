// Windows review option (Nov 28, 2026; Mr. Bennett: "Provide a Windows-compatible review option in addition to the Mac kit,
// if feasible"). This workspace has no PowerShell, so the scripts cannot be run here; these are static checks of the
// same rules the tested Mac scripts follow. The kit README says plainly that the Windows route has not been tried yet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");

test("Windows server: localhost only, byte ranges, no folder listing, nothing outside the folder", () => {
  const s = read("tools/review/windows/serve.ps1");
  assert.match(s, /Prefixes\.Add\("http:\/\/localhost:\$Port\/"\)/); assert.doesNotMatch(s, /http:\/\/[+*]:/, "never all interfaces");
  assert.match(s, /StartsWith\(\$root \+ '\\', \[StringComparison\]::OrdinalIgnoreCase\)/, "path containment");
  assert.match(s, /\$res\.StatusCode = 206|\$code = 206/); assert.match(s, /Content-Range/); assert.match(s, /Accept-Ranges/);
  assert.match(s, /mp3 = 'audio\/mpeg'/);
});

// v2 (Nov 28, P0 fix after the first Windows 11 test: "1 of 1 recordings", then "Cannot index into a null array" at the
// manifest update). The script no longer converts JSON into PowerShell objects; the kit precomputes the plan.
test("Windows downloader v2: plan-driven, no PowerShell JSON conversion, exact matching, accurate counts, key never written", () => {
  const s = read("tools/review/windows/get-narration.ps1");
  for (const x of ["ConvertFrom-Json", "ConvertTo-Json", "Invoke-RestMethod", "Move-Item"]) assert.ok(!new RegExp("^[^#]*" + x, "m").test(s), x + " is not used (outside comments)");
  assert.match(s, /narration-plan\.tsv/); assert.match(s, /narration-base\.json/); assert.match(s, /'"__SL_ITEMS__"'/);
  assert.match(s, /JavaScriptSerializer/); assert.match(s, /MaxJsonLength = \[int\]::MaxValue/);
  assert.match(s, /-OutFile \$tmp/, "history pages are saved, then read as UTF-8 (Spanish text matches exactly)");
  assert.match(s, /ReadAllText\(\$tmp, \$utf8\)/);
  assert.match(s, /SHA256/); assert.match(s, /\$voice \+ \[char\]0 \+ \$text/, "the same key as the plan: SHA-256 of voice + NUL + text");
  assert.match(s, /\$d -gt \$bestDate\[\$k\]/, "the newest take wins");
  assert.match(s, /if \(\$total -ne \$expected -or \$total -eq 0\)/, "every recording in the plan is processed");
  for (const t of ["Already here:", "Downloaded now:", "Not found in history:", "Failed:", "Ready to play in the review site:"]) assert.ok(s.includes(t), t);
  assert.match(s, /History: Read/, "the key's required permission is named");
  assert.match(s, /-AsSecureString/); assert.match(s, /ZeroFreeBSTR/);
  assert.doesNotMatch(s, /(Set-Content|Out-File|WriteAllText)[^\n]*\$key/i, "the key never goes to a file");
  assert.match(s, /\^http:\/\/127\\\.0\\\.0\\\.1:\\d\+\$/, "test servers only on 127.0.0.1");
  assert.doesNotMatch(s, /-ne \$null/, "null checks written $null -ne x (an array on the left filters instead of testing)");
  assert.ok(!/[^\x00-\x7F]/.test(s) && !/[^\x00-\x7F]/.test(read("tools/review/windows/serve.ps1")), "ASCII only (Windows PowerShell 5.1 reads files without a BOM as ANSI)");
});

test("Windows narration plan: all 406 recordings, one line each, keys and entries the downloader needs", async () => {
  const { makePlan, buildManifest, keyOf, entryOf, PLACEHOLDER } = await import("./tools/windows-narration-plan.mjs");
  const R = JSON.parse(read("docs/learn/narration/u1-recordings.json")), N = read("site/data/narration.json");
  const { tsv, base } = makePlan(R, N), lines = tsv.split("\r\n").filter(Boolean);
  assert.equal(lines[0], "speaking-lab-narration-plan\t1\t406"); assert.equal(lines.length, 407);
  const rows = lines.slice(1).map(l => l.split("\t"));
  assert.ok(rows.every(r => r.length === 5)); assert.equal(new Set(rows.map(r => r[0] + "|" + r[1])).size, 406); assert.equal(new Set(rows.map(r => r[2])).size, 406);
  R.clips.forEach((c, i) => { assert.equal(rows[i][3], keyOf(c.voice, c.text)); assert.deepEqual(JSON.parse(rows[i][4]), entryOf(c)); assert.equal(rows[i][2], c.file.replace(/\//g, "\\")); });
  assert.equal(base.split(JSON.stringify(PLACEHOLDER)).length, 2);
  const all = JSON.parse(buildManifest(tsv, base, () => true)), none = JSON.parse(buildManifest(tsv, base, () => false));
  assert.equal(Object.values(all.items).reduce((n, v) => n + Object.keys(v).length, 0), 406);
  assert.deepEqual(none.items, {}); const n0 = JSON.parse(N); delete n0.items; delete none.items; assert.deepEqual(none, n0, "the rest of the manifest is unchanged");
  assert.throws(() => makePlan({ clips: [R.clips[0], R.clips[0]] }, N), /duplicate/);
});

test("the review kit ships the Windows launcher with CRLF line endings and README instructions", () => {
  const K = join(mkdtempSync(join(tmpdir(), "kitwin-")), "k");
  execFileSync("node", [join(ROOT, "tests/tools/review-kit.mjs"), K], { stdio: "ignore" });
  const D = join(K, "SpeakingLab-Review");
  for (const f of ["Open Speaking Lab (Windows).cmd", "tools/windows/serve.ps1", "tools/windows/get-narration.ps1", "Open Speaking Lab.command"]) assert.ok(existsSync(join(D, f)), f);
  const cmd = readFileSync(join(D, "Open Speaking Lab (Windows).cmd"), "utf8");
  assert.ok(cmd.split("\n").slice(0, -1).every(l => l.endsWith("\r")), "CRLF");
  assert.match(cmd, /-ExecutionPolicy Bypass -File "tools\\windows\\get-narration\.ps1" site\r/);
  assert.ok(existsSync(join(D, "tools/windows/narration-plan.tsv")) && existsSync(join(D, "tools/windows/narration-base.json")), "the plan ships with the kit");
  assert.doesNotMatch(cmd, /\.command|Terminal/, "no Mac-only advice on Windows");
  assert.match(cmd, /-File "tools\\windows\\serve\.ps1" site 8768/);
  const R = readFileSync(join(D, "README.txt"), "utf8");
  assert.match(R, /TO OPEN \(Windows 10 or 11\) - new Nov 28, not yet tried on a Windows computer/);
  assert.match(R, /Start here: class meeting 1/); assert.match(R, /Export for Claude: one file/);
});

// Nov 28: the Episode 1 pilot worksheet (A5), shipped in the kit for use only after the voice approval.
test("Episode 1 worksheet: the four pilot tracks word for word, the 5,000 cap, the approval gate, nothing generated", async () => {
  const { worksheet, PILOT, CAP } = await import("./tools/episode-worksheet.mjs");
  const h = worksheet();
  assert.deepEqual(PILOT.map(t => t.track), ["u1-conversation-01.en", "u1-conversation-01.es", "u1-recap-01.en", "u1-recap-01.es"]);
  assert.equal(PILOT.reduce((n, t) => n + t.chars, 0), 2280); assert.equal(CAP, 5000);
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  for (const t of PILOT) for (const x of t.turns) assert.ok(h.includes(esc(x.text)), t.track + ": " + x.text.slice(0, 30));
  assert.match(h, /Not authorized yet\. Use this only after you approve Jordan's and Maya's voices \(A4\)/);
  assert.doesNotMatch(h, /https?:\/\/(?!www\.w3\.org)/, "nothing is sent anywhere"); assert.doesNotMatch(h, /fetch\(/);
});

// Nov 28: the private G8 likeness approval form (Jordan and Maya). Built from a fake likeness folder here, so no likeness
// is read by the test; the real form is built into the private folder only.
test("G8 form: portraits embedded from the private folder only, the checklist, never written inside the repository", async () => {
  const { g8Form, CHECKS } = await import("./tools/g8-form.mjs");
  const L = mkdtempSync(join(tmpdir(), "g8lk-")), { mkdirSync, writeFileSync } = await import("node:fs");
  for (const id of ["jordan", "maya"]) {
    mkdirSync(join(L, "docs/c12/characters/v0.3/portraits"), { recursive: true }); mkdirSync(join(L, "site/media/conversations/portraits"), { recursive: true });
    writeFileSync(join(L, "docs/c12/characters/v0.3/portraits", id + ".webp"), "fake " + id); writeFileSync(join(L, "site/media/conversations/portraits", id + "-112.webp"), "fake small " + id);
  }
  const h = g8Form({ likeness: L, date: "2026-11-28" });
  assert.equal((h.match(/data:image\/webp;base64,/g) || []).length, 4);
  assert.equal(CHECKS.length, 7); for (const [, t] of CHECKS) assert.ok(h.includes(t.replace(/&/g, "&amp;")), t);
  assert.match(h, /PRIVATE: character likenesses awaiting your approval \(G8\)/); assert.match(h, /noindex, nofollow/);
  assert.doesNotMatch(h, /https?:\/\/(?!www\.w3\.org)/, "nothing is sent anywhere");
  assert.throws(() => g8Form({ likeness: join(L, "none") }), /private likeness file missing/);
  let code = 0; try { execFileSync("node", [join(ROOT, "tests/tools/g8-form.mjs"), join(ROOT, "site/g8.html"), "--likeness", L], { stdio: "ignore" }); } catch (e) { code = e.status; }
  assert.equal(code, 1, "refused inside the repository"); assert.ok(!existsSync(join(ROOT, "site/g8.html")));
});
