// L6 review materials: the instructor review packet (tests/tools/review-packet.mjs), the issues register, the manual
// VoiceOver checklist and the narration review workflow. They prepare review; they never approve anything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, mkdtempSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, LEARN_DIR, lessonFiles, readJson } from "./tools/learn-lib.mjs";

const doc = p => readFileSync(join(ROOT, p), "utf8");
const ids = lessonFiles().map(f => f.replace(/\.json$/, ""));

test("issues register: unique ids, known lessons, owners and statuses; Claude never resolves curriculum issues", () => {
  const R = readJson(join(ROOT, "docs/learn/review/issues.json")), seen = new Set();
  for (const i of R.issues) {
    assert.ok(/^I-\d\d$/.test(i.id) && !seen.has(i.id), i.id); seen.add(i.id);
    assert.ok(i.lesson === "all" || ids.includes(i.lesson), i.id + ": " + i.lesson);
    assert.ok(["open", "decided", "resolved"].includes(i.status)); assert.ok(i.owner && i.issue.length > 20);
    assert.doesNotMatch(i.owner, /^Claude$/, "curriculum decisions belong to Mr. Bennett or ChatGPT");
  }
  assert.match(R.$comment, /never resolves curriculum issues or approves content/);
});

test("review packet: every lesson, objective-check day, diagram and issue; the 13 areas; previews in both languages; approves nothing", () => {
  const dir = mkdtempSync(join(tmpdir(), "packet-")), out = join(dir, "p.html");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/review-packet.mjs"), out], { cwd: ROOT, encoding: "utf8" });
  const h = readFileSync(out, "utf8"); rmSync(dir, { recursive: true, force: true });
  for (const id of ids) { assert.match(h, new RegExp(`id="L-${id}"`)); assert.equal((h.match(new RegExp(`data-lr-print="${id}"`, "g")) || []).length, 2, id + ": English and Spanish previews"); }
  for (const k of Object.keys(readJson(join(LEARN_DIR, "objective-checks.json")).days)) assert.match(h, new RegExp(`<h3>${k} `));
  for (const i of readJson(join(ROOT, "docs/learn/review/issues.json")).issues) assert.ok(h.includes(`<b>${i.id}</b>`) || h.includes(`<td>${i.id}</td>`), i.id);
  for (const a of ["Academic accuracy", "Alignment with daily objectives", "English instructional clarity", "Spanish language accuracy", "MLL scaffolding", "College-level extensions", "Classroom policy consistency", "Textbook references and licensing", "Instructional visuals", "Knowledge-check quality", "Narration script accuracy", "Accessibility", "Estimated instructional time"]) assert.ok(h.includes(a), a);
  assert.match(h, /Everything in this packet is a draft\./);
  assert.match(h, /Approval is recorded only by Mr\. Bennett, in the lesson file \(status and review\), never by Claude\./);
  assert.ok((h.match(/class="rp-pair"/g) || []).length >= 4, "every diagram, English beside Spanish");
  assert.doesNotMatch(h, /<script/i, "a static document");
});

test("manual VoiceOver checklist: a release requirement, separate from automated tests, covering every area asked for", () => {
  const v = doc("docs/learn/review/VOICEOVER_CHECKLIST.md");
  assert.match(v, /This manual test is a release requirement\.\*\* Automated tests cannot replace it\./);
  assert.match(v, /\| Tested automatically \(Playwright, Chromium, every package\) \| Only a person with VoiceOver can confirm \|/);
  for (const s of ["## A. Today's Lesson: Guided Learning", "## B. A concept step", "## C. Narration controls", "## D. Language switching", "## E. Full Lesson view", "## F. Keyboard focus and zoom"]) assert.ok(v.includes(s), s);
  assert.match(v, /See today's full agenda/); assert.match(v, /Check my answer/); assert.match(v, /district MacBook/);
  assert.match(doc("docs/RELEASE_CHECKLIST.md"), /VOICEOVER_CHECKLIST\.md/);
});

test("narration review workflow: scripts and voices only; nothing generated or published unreviewed", () => {
  const w = doc("docs/learn/narration/REVIEW_WORKFLOW.md");
  assert.match(w, /\*\*Not authorized:\*\* generating narration, buying voices, spending ElevenLabs credits, or producing the full inventory\./);
  assert.match(w, /Unreviewed recordings must never be committed to the public repository or published on the development preview/);
  assert.ok(!existsSync(join(ROOT, "site/media/narration")), "no recordings in the site");
});

test("narration inventory (L6.1): one authoritative file in the repository; package snapshots are never committed", () => {
  const walk = d => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap(e => e.name === ".git" || e.name === "node_modules" ? [] : e.isDirectory() ? walk(d ? d + "/" + e.name : e.name) : [d ? d + "/" + e.name : e.name]);
  const csv = ["docs", "site", "tests"].flatMap(walk).filter(f => f.endsWith(".csv") && !f.startsWith("docs/learn/crosswalk/"));
  // Updated (C9): the generated visual inventory (tests/tools/visual-report.py, Mr. Bennett asked for it) is the only other CSV;
  // it is not a narration inventory, and package snapshots are still never committed.
  // Updated (C10.2): the daily-lesson narration inventory (generated by the same tool with --daily, compared with its output
  // in learn-c102.test.mjs) is the lesson inventory's one companion. Package snapshots are still never committed.
  assert.deepEqual(csv.sort(), ["docs/learn/narration/narration-daily-inventory.csv", "docs/learn/narration/narration-inventory.csv", "docs/learn/visuals/visual-inventory.csv"]);
  assert.match(doc("docs/learn/narration/README.md"), /this file is the only narration inventory for lessons; its one companion, `narration-daily-inventory.csv`/);
});

test("terminology (L6.1): the shared guide has the required terms; the report tool lists variants and changes nothing", () => {
  const G = readJson(join(ROOT, "docs/learn/terminology.json")), want = { teacher: "profesor", classmate: "compañero de clase", audience: "público", speaker: "orador", earbuds: "audífonos", feedback: "retroalimentación", objective: "objetivo de aprendizaje" };
  for (const [id, es] of Object.entries(want)) assert.equal(G.terms.find(t => t.id === id).es, es, id);
  // Updated (Unit 1 completion): T-1 to T-7 are corrected in the lessons (authorized), so the tool is checked on a fixture.
  const dir = mkdtempSync(join(tmpdir(), "terms-")), fx = join(dir, "u9-fixture.json");
  const fixture = JSON.stringify({ id: "u9-fixture", cards: [{ id: "c01", prompt: { en: "x", es: "Cuando tu docente lo permita, habla con tus compañeros de clase y con un compañero." } }] });
  writeFileSync(fx, fixture);
  const out = JSON.parse(execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-terms.mjs"), "--json", fx], { cwd: ROOT, encoding: "utf8" }));
  assert.ok(out.some(x => x.where === "/cards[c01]/prompt" && x.found === "docente"), "reports a variant");
  assert.equal(out.filter(x => x.term === "classmate").length, 1, "the preferred form \"compañeros de clase\" is never reported; the bare \"compañero\" is");
  assert.equal(readFileSync(fx, "utf8"), fixture, "report only"); rmSync(dir, { recursive: true, force: true });
  const site = JSON.parse(execFileSync(process.execPath, [join(ROOT, "tests/tools/learn-terms.mjs"), "--json"], { cwd: ROOT, encoding: "utf8" }));
  assert.ok(!site.some(x => x.term === "teacher" || x.term === "objective"), "T-1 to T-3 corrected in the site's lessons and checks");
  assert.match(doc("docs/learn/TERMINOLOGY.md"), /No search-and-replace\./);
});


test("decision summary (L6.1): per lesson only title, placement, key decisions, open issues, review status and the choice", () => {
  const dir = mkdtempSync(join(tmpdir(), "summary-")), out = join(dir, "s.html");
  execFileSync(process.execPath, [join(ROOT, "tests/tools/review-packet.mjs"), out, "--summary"], { cwd: ROOT, encoding: "utf8" });
  const h = readFileSync(out, "utf8"); rmSync(dir, { recursive: true, force: true });
  assert.equal((h.match(/<section class="ds-l">/g) || []).length, ids.length + 1, "one block per lesson, plus checks and diagrams");
  for (const s of ["<b>Placement:</b>", "<b>Key decisions</b>", "<b>Outstanding issues</b>", "English ", "<b>Choice:</b>"]) assert.equal((h.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length >= ids.length, true, s);
  assert.doesNotMatch(h, /data-lr-print|class="lr-/, "no lesson previews: those stay in the full packet");
  assert.ok(h.length < 40000, "concise");
  const R = readJson(join(ROOT, "docs/learn/review/issues.json"));
  for (const i of R.issues.filter(x => x.status !== "open" && x.lesson !== "all")) assert.ok(!h.includes(`<b>${i.id}</b>`), i.id + " is not outstanding");
});
