// The people in 2.3–2.6 keep permanent ids, so a saved choice never turns into someone else.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const P = createRequire(import.meta.url)("../site/js/people-ids.js");
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const roster = f => JSON.parse(read(f).match(/const roster=(\[\[[^\n]*\]\])/)[1]);

test("the first 104 ids never move", () => {
  assert.equal(createHash("sha256").update(P.IDS.slice(0, 104).join()).digest("hex"), "8272b704c934fc275dd86b41d3ed2b16bbed49f7216c1fb2054cf7eaa911ddf1");
});
test("every id is unique and 2.5 and 2.6 list the same people", () => {
  assert.equal(new Set(P.IDS).size, P.IDS.length);
  for (const f of ["site/lesson25.html", "site/lesson26.html"]) assert.deepEqual(P.order(roster(f), x => x[0]).map(x => P.id(x[0])), P.IDS, f);
});
test("the Heritage planner’s own list matches the permanent order", () => {
  const src = read("tools/preview/lesson-alignment.mjs"), names = JSON.parse(JSON.parse(src.match(/const plannerSource=("(?:[^"\\]|\\.)*")/)[1]).match(/const hpOld=(\[[^\]]*\])/)[1]);
  assert.deepEqual(names.map(P.id), P.IDS);
});
test("ids win, older positions still work, and page order does not matter", () => {
  assert.deepEqual(P.picks({ picks: [3, 23] }), [3, 23]);
  assert.deepEqual(P.picks({ picks: [3, 23], people: ["jackie-robinson", "barbara-jordan"] }), [23, 3]);
  assert.deepEqual(P.picks({ picks: [999, "x", 4, 4] }), [4]);
  assert.deepEqual(P.picks(null), []);
  const shuffled = roster("site/lesson25.html").reverse();
  assert.deepEqual(P.order(shuffled, x => x[0]).map(x => P.id(x[0])), P.IDS);
  assert.throws(() => P.order(shuffled.slice(1), x => x[0]));
});
