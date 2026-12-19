// Certificate pilot (PRIVATE, Dec 18, 2026): source-level guards for js/finish.js and data/finish.json.
// The browser acceptance suite (synthetic data, network/storage/console inspection) is in the review package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const SRC = readFileSync(new URL("../site/js/finish.js", import.meta.url), "utf8");
const CODE = SRC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const CFG = JSON.parse(readFileSync(new URL("../site/data/finish.json", import.meta.url), "utf8"));

test("finish.js writes only speakup-finish-v1", () => {
  const sets = [...CODE.matchAll(/localStorage\.setItem\(([^,]+),/g)].map(m => m[1].trim());
  assert.deepEqual([...new Set(sets)], ["KEY"]);
  assert.match(CODE, /var KEY = "speakup-finish-v1"/);
  assert.doesNotMatch(CODE, /sessionStorage|indexedDB|document\.cookie|history\.(push|replace)State/);
});

test("finish.js fetches only the site's own files and never logs", () => {
  const fetches = [...CODE.matchAll(/fetch\(\s*("[^"]*"(?:\s*\+\s*\w+\s*\+\s*"[^"]*")?)/g)].map(m => m[1]);
  assert.deepEqual(fetches.sort(), ['"data/finish.json"', '"data/learn/review/u" + n + ".json"'].sort());
  assert.doesNotMatch(CODE, /XMLHttpRequest|sendBeacon|WebSocket|EventSource|https?:\/\//);
  assert.doesNotMatch(CODE, /console\./);
});

test("the name is never stored, put in a URL or a filename", () => {
  assert.doesNotMatch(CODE, /setItem\([^)]*NAME/);
  assert.doesNotMatch(CODE, /location\.(hash|href|search)\s*=/);
  assert.doesNotMatch(CODE, /save\([^)]*NAME/);
  assert.match(CODE, /revokeObjectURL/);
  assert.match(CODE, /autocomplete="off"/);
});

test("the PDF writer adds no metadata", () => {
  assert.doesNotMatch(CODE, /\/Info|\/Title|\/Author|\/Producer|\/Creator/);
});

test("random references use the browser's cryptographic randomness", () => {
  assert.match(CODE, /crypto\.getRandomValues/);
  assert.doesNotMatch(CODE, /Math\.random/);
});

test("data/finish.json: only Module 1 enabled; Modules 2-6 configured off", () => {
  assert.equal(CFG.schema, 1);
  assert.equal(CFG.modules["1"].on, true);
  for (const n of ["2", "3", "4", "5", "6"]) assert.equal(CFG.modules[n].on, false, `module ${n}`);
  assert.equal(CFG.modules["1"].file, "SpeakUpStudio-Module-01-Certificate.pdf");
  for (const k of ["en", "es"]) { assert.ok(CFG.modules["1"].skills[k]); assert.ok(CFG.reflection.prompt[k]); }
  assert.doesNotMatch(JSON.stringify(CFG), /Jordan Rivera|January 22, 2027|DEMO-7K42P/);   // no sample values from the mockup
});

test("bundled certificate fonts: renamed OFL Modified Versions with their notice", () => {
  for (const f of ["cert-serif-700.woff", "cert-serif-italic-400.woff", "cert-sans-400.woff", "cert-sans-700.woff", "FONTS-NOTICE.txt"])
    assert.ok(existsSync(new URL("../site/fonts/cert/" + f, import.meta.url)), f);
  const n = readFileSync(new URL("../site/fonts/cert/FONTS-NOTICE.txt", import.meta.url), "utf8");
  assert.match(n, /SIL Open Font License/); assert.doesNotMatch(n, /@/);
  assert.doesNotMatch(SRC, /playfair|lato/i);   // file and family names avoid the Reserved Font Names
});
