// Safari before 16.4 can't read a lookbehind, and one in a script stops the whole script. Lessons opened as blank pages.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdirSync, readFileSync } from "node:fs";
const site = new URL("../site/", import.meta.url), read = f => readFileSync(new URL(f, site), "utf8");
const LOOKBEHIND = /\(\?<[=!]/;

test("no page or script the site uses has a lookbehind", () => {
  const files = [...readdirSync(site).filter(f => f.endsWith(".html")), ...readdirSync(new URL("js/", site)).filter(f => f.endsWith(".js")).map(f => "js/" + f)];
  assert.ok(files.length > 40);
  // speech-word.js is a Word export library. Its one lookbehind is built only inside a function the site never calls.
  assert.deepEqual(files.filter(f => LOOKBEHIND.test(read(f))), ["js/speech-word.js"]);
  assert.match(read("js/speech-word.js"), /findPatchKeys = \(text\) => \{\s+var _a;\s+const pattern = new RegExp\("\(\?<=/);
  for (const f of files) if (f !== "js/speech-word.js") assert.doesNotMatch(read(f), /patchDetector|patchDocument/, f);
});
test("neither does the code that builds the preview pages", () => {
  for (const f of ["prepare-preview.mjs", "lesson-alignment.mjs"]) assert.doesNotMatch(readFileSync(new URL("../tools/preview/" + f, import.meta.url), "utf8"), LOOKBEHIND, f);
});
test("the shared check splits sentences as before and refuses the buttons every lesson shares", () => {
  const W = createRequire(import.meta.url)("../site/js/writing-check.js"), b = W.book();
  b.page("The bus was late. We waited in the rain! Did you see it?");
  for (const x of ["The bus was late.", "We waited in the rain!", "Start over", "Copy my work ok", "Volver a empezar", "Mis módulos"]) assert.equal(b.check("k", x).ok, false, x);
  for (const x of ["She waited for me.", "Me ayudó mucho.", "她等了我"]) assert.equal(b.check("k", x).ok, true, x);
});
test("2.7 and 2.8 are both connected, each to its own page and record", () => {
  const learn = read("js/learn.js"), l79 = read("js/lesson79.js"), cc = read("js/cardchecks.js");
  assert.match(learn, /num===27\?'lesson27\.html':num===28\?'lesson28\.html'/);
  assert.match(learn, /vn===27\?'apa27-v1':vn===28\?'oralcite28-v1'/);
  for (const x of ["apa27-v1", "oralcite28-v1"]) assert.ok(l79.includes(x), x);
  assert.match(cc, /it\.num===27/); assert.match(cc, /it\.num===28/);
});
