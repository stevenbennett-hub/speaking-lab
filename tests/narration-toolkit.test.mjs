// C10.1 (Nov 25, 2026): the local ElevenLabs narration toolkit (tools/narration/, ChatGPT's package adapted by Claude). Production
// tooling only: nothing in site/ changes, no key or audio is in the repository, and no request is ever sent by the tests (the
// provider is mocked). Runs the toolkit's own Python tests (19 in C10.1; 22 since C10.2) when Python 3, ffmpeg and ffprobe are available.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./tools/learn-lib.mjs";

const T = join(ROOT, "tools/narration");
const have = c => spawnSync(c, ["-version"]).status === 0;

test("narration toolkit: offline and mocked integration tests pass (no network, no credits)", { skip: !(have("ffmpeg") && have("ffprobe")) && "ffmpeg/ffprobe not installed" }, () => {
  const r = spawnSync("python3", ["-m", "unittest", "discover", "-s", "tests"], { cwd: T, encoding: "utf8", timeout: 240000 });
  assert.equal(r.status, 0, r.stderr.slice(-2000)); assert.match(r.stderr, /Ran 25 tests/); // updated (C10.2): + probe/daily scopes, reconciliation, comparison pack; (C10.3): + approved narrators, other voices refused, whole-unit scopes
});

test("narration toolkit: safe by construction (key from the environment only, no retries, no repository writes, reviewed export)", () => {
  const src = readFileSync(join(T, "narrate.py"), "utf8");
  assert.match(src, /os\.environ\.get\('ELEVENLABS_API_KEY'\)/); assert.doesNotMatch(src, /sk_[A-Za-z0-9]{10,}/, "no key in the source");
  assert.match(src, /No automatic retry/); assert.match(src, /Workspace\/output must be outside repository/);
  assert.match(src, /Reviewer required for each approved recording/); assert.match(src, /'eleven_turbo_v2_5 is deprecated/);
  assert.match(src, /LANGUAGE_CODE_MODELS = \{'eleven_flash_v2_5','eleven_v3','eleven_v4'\}/, "language_code never sent to multilingual_v2");
  // Updated (C10.3): Mr. Bennett chose Adam and Marto (Nov 26, 2026); the proposed Carolyn/Alma profiles are removed.
  for (const f of ["profile.example.json", "profiles/production-multilingual-v2.json"]) JSON.parse(readFileSync(join(T, f), "utf8"));
  assert.ok(!existsSync(join(T, "profiles/proposed-a-multilingual-v2.json")) && !existsSync(join(T, "profiles/proposed-b-flash-v2_5.json")));
  const gi = readFileSync(join(T, ".gitignore"), "utf8"); for (const p of [".env", "profile.local.json", "*.sqlite*", "*.mp3", "work/"]) assert.ok(gi.includes(p), p);
  assert.ok(!existsSync(join(T, "snapshot")), "no stale inventory snapshot: plans always regenerate from the repository");
  assert.deepEqual(JSON.parse(readFileSync(join(ROOT, "site/data/narration.json"), "utf8")).items, {}, "no recordings in the site");
});
