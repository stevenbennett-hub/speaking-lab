// 2.3 and 2.4: the core practice needs a real attempt, in any language and at any length. Accuracy never matters.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { SHELL } from "../tools/preview/lesson-alignment.mjs";
const W = createRequire(import.meta.url)("../site/js/writing-check.js");
const file = readFileSync(new URL("../tools/preview/lesson-alignment.mjs", import.meta.url), "utf8");
const src = JSON.parse(file.match(/const practiceSource=("(?:[^"\\]|\\.)*")/)[1]);
const box = (num, notes, complete = false) => {
  const moved = [], c = { SLWriting: { ...W, book: () => Object.assign(W.book(), { watch() {} }), feedback: () => ({ all() {} }) }, num, notes, complete, plan: num === "2.4", es: false, n: 6, answers: {}, started: {}, quiz: {}, app: {}, moved,
    L: x => x.split("|")[0], esc: x => x, p: x => "<p>" + x + "</p>", grid: (a, b) => a + b, ask: (i, q, o, r, f) => [q, ...o, ...f].map(x => "<p>" + x + "</p>").join(""), match39: () => "", legacy39: () => "", checksBefore24: () => "", SL_SHELL: SHELL, save() {}, render() { moved.push(c.n); } };
  c.T = (a, b) => c.es ? b : a; c.L = x => x.split("|")[+c.es]; c.box = (a, b) => a + b; c.content = () => vm.runInContext("hpPractice()||''", c);
  vm.createContext(c); vm.runInContext(src, c); return c;
};
const run = (c, x) => vm.runInContext(x, c);
const good = { "2.3": { purpose: "How he helped.", question: "Why?", revised: "How the neighbor helped." }, "2.4": { claim: "她让大家读书", preview: "Primero lee. Luego ayuda.", revised: "她让更多人读书" } };
const as = o => Object.fromEntries(Object.entries(o).map(([k, v]) => ["skill215_" + k, v]));

test("short, real answers in any language open the way; blanks, fillers and copies do not", () => {
  for (const num of ["2.3", "2.4"]) {
    assert.equal(run(box(num, as(good[num])), "practiced79(7)"), true, num);
    for (const k of Object.keys(good[num])) for (const v of ["", "ok", "idk", "x"]) {
      const c = box(num, { ...as({ ...good[num], [k]: v }), reflection79: "I learned to ask one clear thing." });
      assert.equal(run(c, "practiced79(7)"), false, num + k + v);
    }
  }
  for (const v of ["Maya narrows Kansas City baseball to Jackie Robinson, then to one change in his career.", "Maya: To explain to new students how a neighbor helped start the garden."]) assert.equal(run(box("2.3", as({ ...good["2.3"], purpose: v })), "test79('skill215_purpose').reason"), "copied");
});
test("the first version cannot be sent back as the revision, and extra notes stay optional", () => {
  assert.equal(run(box("2.3", as({ ...good["2.3"], revised: "how he HELPED" })), "test79('skill215_revised').reason"), "same");
  assert.equal(run(box("2.3", as(good["2.3"])), "test79('skill215_change').ok"), true);
});
test("a code already earned never asks for the practice again", () => {
  for (const num of ["2.3", "2.4"]) assert.equal(run(box(num, {}, true), "practiced79(7)"), true);
});
test("no card title, button or page message counts as practice", () => {
  assert.ok(SHELL.length > 150);
  for (const num of ["2.3", "2.4"]) {
    const c = box(num, {});
    for (const k of Object.keys(good[num])) for (const x of [...SHELL, "Focus the purpose", "Narrow your topic", "Practica y revisa", "One central idea", "Preview the points", "Clasifica las pruebas"].filter(x => num === "2.4" || !/central idea|Preview the|Clasifica/.test(x)).filter(x => num === "2.3" || !/Focus|Narrow|Practica y/.test(x))) for (const v of [x, x + " ok"]) {
      c.notes = as({ [k]: v }); assert.equal(run(c, `test79('skill215_${k}').ok`), false, num + " " + k + ": " + v);
    }
  }
});
