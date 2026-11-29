// Unit 1 audio approval and production package (Nov 28, 2026): the 28 conversation-track inputs stay byte-for-byte with the
// episode files, and the package's numbers match the data. Nothing is generated.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { inputs } from "./tools/dialogue-inputs.mjs";
import { batches } from "./tools/narration-batches.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");

test("28 track inputs: 7 openings + 7 closings x 2 languages, byte-for-byte, Jordan and Maya only, current", () => {
  execFileSync("node", [join(ROOT, "tests/tools/dialogue-inputs.mjs"), "--check"]);
  const D = inputs();
  assert.equal(D.tracks.length, 28); assert.equal(D.totals.chars, 15919); assert.equal(D.totals.pilotChars, 2280);
  assert.deepEqual(D.tracks.filter(t => t.pilot).map(t => t.track), ["u1-conversation-01.en", "u1-conversation-01.es", "u1-recap-01.en", "u1-recap-01.es"]);
  for (const t of D.tracks) {
    const E = JSON.parse(read("site/data/learn/conversations/" + t.episode + ".json"));
    assert.deepEqual(t.turns.map(u => [u.speaker, u.text]), E.turns.map(u => [u.speaker, u[t.lang]]), t.track);
    assert.equal(t.rev, E.rev[t.lang]);
    assert.ok(t.chars < 2000, t.track + " fits one Text to Dialogue request");
  }
  assert.deepEqual([...new Set(D.tracks.flatMap(t => t.turns.map(u => u.speaker)))].sort(), ["Jordan", "Maya"]);
  assert.equal(D.status, "prepared, not generated");
});

test("the package's figures match the data and nothing is authorized by it", () => {
  const P = read("docs/c12/audio/UNIT1_AUDIO_APPROVAL_PACKAGE.md");
  for (const n of ["15,919", "2,280", "13,639", "17,418", "28,500", "1,499", "688", "406"]) assert.ok(P.includes(n), n);
  assert.equal(15919 - 2280, 13639); assert.equal(1499 + 2280 + 13639, 17418); assert.equal(3000 + 5000 + 20500, 28500);
  const B = batches(); for (const b of B.filter(b => /^w0/.test(b.id) && !/^w02d[345]$/.test(b.id))) assert.ok(P.includes("| " + b.id + " | " + b.clips.length + " |"), b.id);
  assert.ok(P.includes("| w02d3–w02d5 | " + B.filter(b => /^w02d[345]$/.test(b.id)).reduce((s, b) => s + b.clips.length, 0) + " |"));
  assert.match(P, /Nothing in this package spends credits or publishes anything/);
});
