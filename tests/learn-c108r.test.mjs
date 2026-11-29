// C10.8R (Nov 27, 2026): ChatGPT's Unit 4 representation correction, applied from c108r-unit4-placements.json with
// tests/tools/visual-apply.py. Three replacements (delivery-methods c01, props-and-speaking c01 and c07; the C10.8 files are
// archived) and two full-resolution additions (plan-process c07, step-visuals c07) instead of the declined C10.8 crops.
// The timed-rehearsal and concrete-directions photographs, diagrams, text and narration are unchanged. I-58 stays open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c108r-unit4-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c108r-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));
const C108 = json("docs/learn/visuals/c108-unit4-placements.json").placements;

test("C10.8R: five photographs exactly as specified and delivered, drafts, bilingual; tool idempotent", () => {
  assert.equal(S.placements.length, 5);
  assert.ok(S.placements.every(r => !r.review_gate));
  for (const r of S.placements) {
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src);
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson + " " + r.card);
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es);
    assert.match(c.image.credit, /AI-generated/);
    assert.ok(Math.abs(c.image.width / c.image.height - 16 / 9) < 0.01, "16:9");
    assert.equal(c.image.layout, r.card === "c01" ? "hero" : "inline");
    assert.ok(L.changes.some(x => x.version === L.version && /^C10\.8R: draft representation correction/.test(x.note)));
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c108r-unit4-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 5 already in place; 0 held; 0 conflict\(s\)/);
});

test("C10.8R replacements archive the C10.8 files; the declined crops never enter site/; rehearsal and directions photos kept", () => {
  const rep = S.placements.filter(r => r.previous_image), add = S.placements.filter(r => !r.previous_image);
  assert.deepEqual(rep.map(r => r.lesson + " " + r.card).sort(), ["u4-delivery-methods c01", "u4-props-and-speaking c01", "u4-props-and-speaking c07"]);
  assert.deepEqual(add.map(r => r.lesson + " " + r.card).sort(), ["u4-plan-process c07", "u4-step-visuals c07"]);
  for (const r of rep) {
    const old = C108.find(x => x.new_image.src === r.previous_image.src);
    assert.ok(old && old.superseded && old.superseded.now === r.new_image.src);
    assert.ok(existsSync(join(ROOT, "docs/learn/visuals/archive", r.previous_image.src)) && !existsSync(join(ROOT, "site", r.previous_image.src)));
  }
  for (const d of C108.filter(x => x.declined)) {
    assert.ok(!existsSync(join(ROOT, "site", d.new_image.src)), d.new_image.src);
    assert.equal(d.declined_superseded_by.now, add.find(r => r.lesson === d.lesson).new_image.src);
  }
  for (const k of [["u4-demo-rehearsal", "c01"], ["u4-concrete-directions", "c07"]]) {
    const keep = C108.find(r => r.lesson === k[0] && r.card === k[1]);
    assert.deepEqual(json(`site/data/learn/${k[0]}.json`).cards.find(x => x.id === k[1]).image, keep.new_image, k.join(" ") + ": kept");
  }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /c108r.*\.png$|preview\.html$/i.test(f)));
});

test("C10.8R prints in English and Spanish; narration scripts unchanged", () => {
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const r of S.placements) {
    const p = C.view.printable(json(`site/data/learn/${r.lesson}.json`), O({ lang }));
    assert.ok(p.includes(r.new_image.src) && p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;")), `${lang} ${r.lesson} ${r.card}`);
  }
  assert.equal(execFileSync("node", [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" }), read("docs/learn/narration/narration-inventory.csv"));
});
