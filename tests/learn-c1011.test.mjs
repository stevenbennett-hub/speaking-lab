// C10.11 (Nov 28, 2026): ChatGPT's Extended Learning practice artwork, applied from c1011-extended-placements.json with
// tests/tools/visual-apply.py. Five additions on practice cards that had no image (instructor approved the images for
// packaging; drafts). Existing openings, bilingual diagrams, lesson text, conversation ids and the Extended Learning catalog
// order (toast before awards) are unchanged; masters and the offline gallery stay out of site/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { C } from "./tools/learn-lib.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
const sha = f => createHash("sha256").update(readFileSync(f)).digest("hex");
const S = json("docs/learn/visuals/c1011-extended-placements.json");
const SUMS = Object.fromEntries(read("docs/learn/visuals/c1011-handoff-SHA256SUMS.txt").trim().split("\n").map(l => l.split(/\s+/)).map(([h, f]) => [f.replace(/^\.\//, ""), h]));

test("C10.11: five practice illustrations exactly as specified and delivered, drafts, bilingual; idempotent", () => {
  assert.equal(S.placements.length, 5);
  assert.deepEqual(S.placements.map(r => r.lesson + " " + r.card), ["x-occasion-match c07", "x-occasion-introduce c07", "x-occasion-toast c07", "x-occasion-awards c08", "x-occasion-farewell c07"]);
  for (const r of S.placements) {
    assert.equal(r.action, "add"); assert.equal(r.previous_image, null);
    assert.equal(sha(join(ROOT, "site", r.new_image.src)), SUMS[r.asset], r.new_image.src + ": byte for byte");
    const L = json(`site/data/learn/${r.lesson}.json`), c = L.cards.find(x => x.id === r.card);
    assert.deepEqual(c.image, r.new_image, r.lesson);
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
    assert.ok(c.image.alt.en && c.image.alt.es && c.image.caption.en && c.image.caption.es);
    assert.match(c.image.credit, /AI-generated.*not Wyandotte students/);
    assert.deepEqual([c.image.width, c.image.height, c.image.layout], [1280, 960, "inline"]);
    assert.ok(L.changes.some(x => x.version === L.version && x.date === "2026-11-28" && x.note === S.note.replace("{cards}", r.card)), r.lesson + ": change note from the spec");
  }
  assert.match(execFileSync("python3", [join(ROOT, "tests/tools/visual-apply.py"), "docs/learn/visuals/c1011-extended-placements.json", "--dry"], { cwd: ROOT, encoding: "utf8" }), /0 placed \(dry run\); 5 already in place; 0 held; 0 conflict\(s\)/);
});

test("C10.11 keeps openings, diagrams, conversation ids and the Extended Learning catalog order; masters stay out of site/", () => {
  const M = json("site/data/learn/index.json");
  assert.deepEqual(M.extended.lessons.slice().sort((a, b) => a.order - b.order).map(l => l.lesson).filter(id => id.startsWith("x-occasion-")),
    ["x-occasion-match", "x-occasion-introduce", "x-occasion-toast", "x-occasion-awards", "x-occasion-farewell"], "toast before awards");
  const R = json("site/data/learn/conversations/registry.json");
  assert.deepEqual(R.lessons.filter(l => l.unit === "x").map(l => l.episode), ["x-conversation-01", "x-conversation-02", "x-conversation-04", "x-conversation-03", "x-conversation-05"]);
  for (const r of S.placements) {
    const L = json(`site/data/learn/${r.lesson}.json`);
    assert.ok(L.cards.find(x => x.id === "c01").image, r.lesson + ": opening illustration kept");
    assert.equal(L.cards.filter(x => x.image).length >= 2, true);
  }
  const all = readdirSync(join(ROOT, "site"), { recursive: true }).map(String);
  assert.ok(!all.some(f => /practice-.*\.png$|c1011.*|preview\.html$/i.test(f)));
  const units = json("site/data/units.json");
  const O = x => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "extended" }, labs: units.labNames, studios: {} }, x);
  for (const lang of ["en", "es"]) for (const r of S.placements) {
    const p = C.view.printable(json(`site/data/learn/${r.lesson}.json`), O({ lang }));
    assert.ok(p.includes(r.new_image.src) && p.includes(r.new_image.caption[lang].replace(/&/g, "&amp;")), `${lang} ${r.lesson}`);
  }
});
