// Curriculum Package C2.1, revision 0.1.1 (ChatGPT, draft): Respectful Classroom Communication, u1-respectful-audience.
// Integrated unchanged by lesson id; placed on w01d1 (initial, order 1) with Mr. Bennett's authorization (Nov 25, 2026).
// These tests check the integration rules, the classroom technology policy wording, rendering in both languages and
// pathways, production filtering and the regenerated narration inventory.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, keyDates, c9v, isScene } from "./tools/learn-lib.mjs";

const V = C.view, ID = "u1-respectful-audience";
const L = readJson(join(LEARN_DIR, ID + ".json")), manifest = readJson(join(LEARN_DIR, "index.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);
const all = (lang, path) => C.placementCards(L, { kind: "initial" }, path).map((c, i) => V.guided(L, O({ lang, path }), i)).join("\n");

test("C2.1 integrated by id: 0.1.1 draft, card ids kept, validator clean, no objective check, no media", () => {
  // Updated (Nov 28, 2026, finding 002): 0.1.4 after Mr. Bennett had the c03 phone-procedure sentence removed.
  assert.equal(L.version, c9v(ID, "0.1.2") === "0.1.3" ? "0.1.4" : c9v(ID, "0.1.2")); // Updated (C9): 0.1.3 with the C9 opening scene. Earlier: 0.1.2 after the authorized terminology corrections (T-1, T-4, T-6) assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" });
  assert.deepEqual(L.cards.map(c => c.id), ["c01", "c02", "c03", "c04", "c05", "c06", "c07", "c08", "c09"]);
  assert.deepEqual(L.minutes, { hs: 7, col: 9 });
  const v = C.validateLesson(L, context({ file: ID })); assert.deepEqual([v.errors, v.warnings], [[], []]);
  // Updated (Nov 28, 2026, finding 007A): C2.1 added no objective check; a draft w01d1 check was added later, as directed.
  assert.equal(readJson(join(LEARN_DIR, "objective-checks.json")).days.w01d1.status, "draft", "the w01d1 check is a draft for review");
  assert.ok(!L.cards.some(c => c.image && !isScene(c)), "no diagrams (C9 added only an opening scene)");
});

test("placement: w01d1, initial, order 1, added after the C1.2 placements; dates come from the schedule engine", () => {
  // Updated (C2.2): C2.2's placements follow it, so look it up by lesson rather than position.
  assert.deepEqual(manifest.placements.find(p => p.lesson === ID), { lesson: ID, key: "w01d1", kind: "initial", order: 1 });
  assert.equal(manifest.placements.filter(p => p.lesson === ID).length, 1);
  for (const s of ["fall", "spring"]) for (const g of ["odd", "even"]) assert.match(keyDates(s, g).w01d1 || "", /^20\d\d-\d\d-\d\d$/, `${s} ${g}`);
});

test("classroom technology policy: phones at security screening, earbuds by permission or accommodation, computers closed during speeches", () => {
  const c03 = L.cards.find(c => c.id === "c03"), c09 = L.cards.find(c => c.id === "c09");
  const en = c03.body.en.join(" "), es = c03.body.es.join(" ");
  // Updated (Nov 28, 2026, finding 002): Mr. Bennett had the phone-procedure sentence removed from c03 (it is a school
  // procedure, not lesson content). The policy itself is unchanged and still tested in classroom-policy.test.mjs.
  assert.doesNotMatch(en, /surrender phones/);
  assert.match(en, /Earbuds and headphones stay put away all class unless an approved accommodation requires them or the teacher permits an instructional activity\. Permission never covers unrelated media or music\./);
  assert.match(en, /close your laptop and put away earbuds unless an approved accommodation requires their use/);
  assert.doesNotMatch(es, /entregan sus teléfonos/);
  assert.match(es, /El permiso no incluye música ni contenidos ajenos a la tarea\./);
  assert.match(c09.points.en[0], /close laptops and put away earbuds unless an approved accommodation requires them/);
  const text = JSON.stringify(L);
  assert.doesNotMatch(text, /phones? (are|is) checked in|check(ed)? in (your|their) phones?|silence your phone|phones? away in (your|the) (bag|backpack)/i, "the 0.1.0 wording is gone");
});

test("rendering: every card in both languages and both pathways; the college card only on the college pathway; practice skippable", () => {
  for (const lang of ["en", "es"]) for (const path of ["hs", "col"]) {
    const h = all(lang, path);
    assert.doesNotMatch(h, /undefined|\[object Object\]/);
    assert.equal(C.placementCards(L, { kind: "initial" }, path).length, path === "col" ? 9 : 8);
  }
  const cards = C.placementCards(L, { kind: "initial" }, "hs"), i = cards.findIndex(c => c.type === "practice");
  const p = V.guided(L, O(), i);
  assert.match(p, /Speaking practice · With a partner · About 2 min/); assert.match(p, new RegExp(`data-lr-go="${i + 1}"`));
  assert.doesNotMatch(p.slice(p.indexOf("lr-type-practice"), p.indexOf("lr-nav")), /<input|<textarea|<audio|getUserMedia|MediaRecorder/i);
  assert.match(V.printable(L, O({ lang: "es" })), /Prepárate para escuchar/);
});

test("production: the draft lesson and its placement are left out; the repository and the preview keep them", () => {
  const dir = mkdtempSync(join(tmpdir(), "c21-prod-")), out = join(dir, "_site");
  const log = execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-prod-filter.mjs"), SITE, out], { cwd: ROOT, encoding: "utf8" });
  assert.match(log, /lessons: [^\n]*u1-respectful-audience,/); // Updated (C2.2): more draft lessons are listed with it assert.match(log, /u1-respectful-audience@w01d1/);
  assert.ok(!existsSync(join(out, "data/learn", ID + ".json")) && existsSync(join(LEARN_DIR, ID + ".json")));
  assert.ok(!readJson(join(out, "data/learn/index.json")).placements.some(p => p.lesson === ID));
  rmSync(dir, { recursive: true, force: true });
});

test("narration inventory: regenerated from the site's lessons only (1,920 scripts after Units 5 and 6 and Extended Learning), matching the tool and free of placeholder text", () => {
  const csv = readFileSync(join(ROOT, "docs/learn/narration/narration-inventory.csv"), "utf8");
  const now = execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-validate.mjs"), "--scripts"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(csv, now, "the committed inventory is the tool's current output");
  const rows = csv.trim().split("\n").slice(1);
  assert.equal(rows.length, 1922); // Updated (Nov 28, 2026): + 2 for the draft w01d1 objective check (EN, ES). Earlier: Updated (C2.2: 152 + 88; Unit 1 completion: + 152 for four lessons and four check days; C3: + 396 for ten lessons and ten check days; C4/C5: + 256 + 220; C3 review: + 6 for three proposed college checks; C6/C7: + 172 + 304; C4/C5 review: + 2 for the w10d1 college check; C8: + 172 for the five Extended Learning lessons, as ChatGPT's draft inventory counted)
  assert.equal(rows.filter(r => r.includes(`"${ID}`) || r.includes(`:${ID}:`)).length, 34);
  assert.doesNotMatch(csv, /TEMPORARY PLACEHOLDER|MARCADOR TEMPORAL|u6-schema-features/, "examples never enter the inventory");
  assert.deepEqual(readJson(join(SITE, "data/narration.json")).items, {}, "no recordings");
});
