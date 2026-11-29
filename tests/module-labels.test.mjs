// Nov 28, 2026 (Mr. Bennett): student-facing labels say "Module" ("Módulo"), in line with the Canvas course; internal ids,
// routes (#/unit/N), storage keys and data fields keep "unit". tests/tools/module-labels.py relabels string literals and
// visible text only (it asserts that no code changes); --check must find nothing left to change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname;
const py = spawnSync("python3", ["--version"]);
test("student-facing labels use Module / Módulo; the relabel tool finds nothing left", { skip: py.status !== 0 && "python3 not installed" }, () => {
  const r = spawnSync("python3", [ROOT + "tests/tools/module-labels.py", "--check"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
test("internal identifiers are unchanged", () => {
  const s = readFileSync(ROOT + "site/js/student.js", "utf8");
  assert.match(s, /#\/unit\/\$\{u\.id\}/); assert.match(s, /const unitOpen = id =>/);
  assert.doesNotMatch(readFileSync(ROOT + "site/index.html", "utf8"), /"#modules"|data-module=|modules\.json/);
});
