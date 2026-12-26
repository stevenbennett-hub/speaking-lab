// Repairs from Duet's second candidate review (Dec 25, 2026).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { LISTEN, NERVES_WORDS } from "../tools/preview/lesson-alignment.mjs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), W = createRequire(import.meta.url)("../site/js/writing-check.js");

test("the three 1.6 Vault words say what the lesson says, with the lesson's own pictures", () => {
  const page = read("site/lesson16.html");
  assert.deepEqual(NERVES_WORDS.map(w => w[0]), ["communication-apprehension", "fight-or-flight", "cognitive-restructuring"]);
  for (const [, slug, who, term, def, example, starter] of NERVES_WORDS) {
    for (const l of ["en", "es"]) { assert.ok(page.includes(def[l] + " " + example[l]), slug + l); assert.ok(page.toLowerCase().includes("'" + term[l] + "'"), term[l]); assert.ok(starter[l].includes("___")); }
    assert.ok(existsSync(new URL("../site/media/conversations/portraits/" + who + ".webp", import.meta.url)));
  }
});
test("a student who answered the earlier 2.4 questions keeps them", () => {
  const src = read("tools/preview/lesson-alignment.mjs");
  assert.match(src, /quiz24!==2&&!!\(SLCardChecks\.rec\(lid,'qc1'\)\|\|SLCardChecks\.rec\(lid,'qc2'\)\)/);
  assert.match(src, /return oldQuiz24\(\)\?checksBefore24\(\):checks24\(\)/);
});
test("Listen reads through the shared reader, which leaves out student writing and codes", () => {
  assert.match(LISTEN, /SLWriting\.spoken\(host\)/); assert.doesNotMatch(LISTEN, /innerText|fetch|MediaRecorder|getUserMedia/);
});
test("one Korean word can be a whole answer, and a Korean 'I don't know' is not", () => {
  assert.equal(W.check("도왔어요").ok, true);
  for (const x of ["몰라요", "모르겠어요", "네", "ㅋㅋㅋ"]) assert.equal(W.check(x).ok, false, x);
});
