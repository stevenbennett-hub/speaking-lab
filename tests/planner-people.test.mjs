// Heritage Speech Planner: one person's notes never become another person's.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
const file = readFileSync(new URL("../tools/preview/lesson-alignment.mjs", import.meta.url), "utf8");
const src = JSON.parse(file.match(/const plannerSource=("(?:[^"\\]|\\.)*")/)[1]);
const code = src.slice(src.indexOf("const hpShared="), src.indexOf("function hpAnswer("));
function planner(d) {
  const box = { d, running: 5, elapsed: 9, hpPeople: () => ["Jackie Robinson", "Sojourner Truth"].map(n => ({ n })) };
  vm.runInNewContext(code + ";this.api={hpRename,hpSwitch,hpPile,hpId}", box);
  return { d, box, ...box.api };
}
const work = { why0: "w", purpose0: "goal", fact0: "fact", apa0: "apa", s1: "slide", c0: "card", r0: "0", check0: true, stage2: true, feedback1: "f" };
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b);

test("switching puts every note, citation, slide and check away and brings them back whole", () => {
  const p = planner({ subject0: "Jackie Robinson", backup0: "Sojourner Truth", hpStep: 3, ...work });
  p.hpRename("Sojourner Truth");
  for (const k of Object.keys(work)) assert.equal(p.d[k], undefined, k);
  assert.equal(p.d.subject0, "Sojourner Truth"); assert.equal(p.d.backup0, "Sojourner Truth"); assert.equal(p.d.hpStep, 3); assert.equal(p.box.running, 0);
  p.d.fact0 = "hers"; p.hpRename("Jackie Robinson");
  same({ ...p.d, people: undefined }, { subject0: "Jackie Robinson", backup0: "Sojourner Truth", hpStep: 3, ...work });
  same(Object.values(p.hpPile()), [{ subject0: "Sojourner Truth", fact0: "hers" }]);
});
test("capitals, spaces, accents and apostrophes never start new notes", () => {
  for (const [a, b] of [["Jackie Robinson", " jackie  ROBINSON"], ["José Martí", "Jose Marti"], ["Buck O’Neil", "Buck O'Neil"]]) {
    const p = planner({ subject0: a, fact0: "x" }); p.hpRename(b);
    assert.equal(p.d.fact0, "x", b); assert.equal(p.d.asked, undefined); same(p.hpPile(), {});
  }
});
test("when it may be a spelling fix, nothing changes until the student answers", () => {
  const p = planner({ subject0: "Jakie Robinson", ...work }); p.hpRename("Jackie Robinson");
  assert.equal(p.d.subject0, "Jakie Robinson"); assert.equal(p.d.asked, "Jackie Robinson"); assert.equal(p.d.fact0, "fact"); same(p.hpPile(), {});
});
test("an empty box keeps the person, first notes join the first name, odd names are safe", () => {
  let p = planner({ subject0: "Jackie Robinson", fact0: "x" }); p.hpRename("  "); assert.equal(p.d.subject0, "Jackie Robinson"); assert.equal(p.d.fact0, "x");
  p = planner({ why0: "early" }); p.hpRename("Ella Baker"); assert.equal(p.d.why0, "early"); assert.equal(p.d.subject0, "Ella Baker");
  p = planner({ subject0: "Jackie Robinson", fact0: "x" });
  for (const n of ["constructor", "__proto__", "အောင်ဆန်း", "محمد علي"]) { p.hpSwitch(n); assert.equal(p.d.subject0, n); assert.equal(p.d.fact0, undefined, n); p.d.fact0 = n; }
  p.hpSwitch("__proto__"); assert.equal(p.d.fact0, "__proto__"); p.hpSwitch("Jackie Robinson"); assert.equal(p.d.fact0, "x");
  assert.equal(Object.keys(p.hpPile()).length, 4);
});
