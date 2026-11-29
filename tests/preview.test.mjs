// Development preview build (Slice 7): explicit switch, cannot activate on production, separate progress,
// college and teacher gates unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8");
const build = () => { const c = {}; vm.runInNewContext(read("../site/js/build.js"), c); return c.SLBuild; };
const B = build();
const loc = (pathname, hostname = "stevenbennett-hub.github.io") => ({ pathname, hostname });
const ON = { channel: "preview" };

test("preview turns on only at the preview address AND with the preview file", () => {
  assert.equal(B.decide(loc("/speaking-lab-preview/"), ON), true);
  assert.equal(B.decide(loc("/speaking-lab-preview/index.html"), ON), true);
  assert.equal(B.decide(loc("/speaking-lab-preview"), ON), true);
  // Production address: never, even if the file were somehow deployed there.
  assert.equal(B.decide(loc("/speaking-lab/"), ON), false);
  assert.equal(B.decide(loc("/speaking-lab/index.html"), ON), false);
  assert.equal(B.previewPlace(loc("/speaking-lab/")), false, "production never even requests data/preview.json");
  // Look-alike paths and missing or wrong files.
  assert.equal(B.decide(loc("/speaking-lab-previewx/"), ON), false);
  assert.equal(B.decide(loc("/x/speaking-lab-preview/"), ON), false);
  assert.equal(B.decide(loc("/speaking-lab-preview/"), null), false);
  assert.equal(B.decide(loc("/speaking-lab-preview/"), { channel: "production" }), false);
  assert.equal(B.decide(loc("/speaking-lab-preview/"), "preview"), false);
  // Local testing on this computer needs the file too.
  assert.equal(B.decide(loc("/", "localhost"), ON), true);
  assert.equal(B.decide(loc("/", "127.0.0.1"), null), false);
  assert.equal(B.preview, false, "off until activated");
});

test("the preview file is never committed, and the production workflow refuses it", () => {
  assert.equal(existsSync(new URL("../site/data/preview.json", import.meta.url)), false);
  const wf = read("../.github/workflows/deploy.yml");
  assert.match(wf, /test ! -e site\/data\/preview\.json/);
  assert.match(wf, /if: github\.ref == 'refs\/heads\/main'/);
  // Updated (Nov 28, D0-D5): the preview workflow publishes only a typed, version-pinned release tag, started by hand; it
  // never follows the moving dev branch, never runs on a schedule or on push, and runs the tests and the pre-publication
  // check (tools/preview/prepare-preview.mjs) before uploading.
  const prev = read("../docs/preview/preview.yml");
  assert.match(prev, /repository: stevenbennett-hub\/speaking-lab/); assert.match(prev, /ref: refs\/tags\/\$\{\{ inputs\.release \}\}/);
  assert.doesNotMatch(prev, /ref: dev|schedule:|cron:|\n  push:/, "no moving branch, timer or push trigger");
  assert.match(prev, /on:\n  workflow_dispatch:\n    inputs:\n      release:/);
  assert.ok(prev.indexOf("run: node --test") < prev.indexOf("prepare-preview.mjs") && prev.indexOf("prepare-preview.mjs") < prev.indexOf("upload-pages-artifact"), "tests, then preparation and the check, then upload");
  assert.match(prev, /grep -Eq '\^preview-/, "the typed release name is checked before use");
  assert.doesNotMatch(prev, /secrets\./, "no tokens needed");
});

test("boot asks for the preview file only at the preview address, and switches storage before reading progress", () => {
  const boot = read("../site/js/boot.js"), page = read("../site/index.html");
  assert.ok(page.indexOf('<script src="js/build.js"></script>') < page.indexOf('<script src="js/boot.js"></script>'));
  const place = boot.indexOf("B.previewPlace(location)"), fetchP = boot.indexOf('fetch("data/preview.json"');
  assert.ok(place > 0 && fetchP > place && boot.slice(place, fetchP).includes("?"), "the fetch is inside the preview-address branch");
  assert.equal((boot.match(/fetch\("data\/preview\.json"/g) || []).length, 1);
  const act = boot.indexOf("B.activate(pf)"),   // Updated (Nov 28): activate receives the preview file (build version)
    cfg = boot.indexOf('fetch("data/config.json"'), teacher = boot.indexOf('localStorage.getItem("speakup-teacher-ok")');
  assert.ok(act > 0 && act < cfg && act < teacher, "storage is separated before anything reads saved progress");
  // ?date= : teacher code on the student site, or the preview build.
  assert.match(boot, /if \(\(teacher \|\| dev\) && window\.SLSchedule\) preview = SLSchedule\.setPreviewDate/);
  assert.match(boot, /DEVELOPMENT PREVIEW/);
});

test("only release dates change in preview: the college gate and teacher view are untouched", () => {
  const student = read("../site/js/student.js"), page = read("../site/index.html");
  assert.match(student, /const released = id => devPreview\(\) \|\| S\.isOpen\(releasedAt\(id\), now\(\)\);/);
  assert.equal((student.match(/devPreview\(\)/g) || []).length, 1, "used in exactly one place");
  assert.doesNotMatch(page.replace('<script src="js/build.js"></script>', ""), /SLBuild/, "the college gate in index.html does not know about preview");
  assert.match(student, /p === "col" && colUnlocked\(\)/, "college pathway still requires the college code");
  assert.match(student, /const teacherOn = \(\) => get\(K\.teacher\) === D\.access\.teacher\.codeHash;/);
  for (const f of ["teacher.js", "manage.js", "achievements.js", "btp.js", "aistudio.js", "schedule.js"]) assert.doesNotMatch(read(`../site/js/${f}`), /SLBuild/, `${f} has no preview behavior`);
  assert.equal(JSON.parse(read("../site/data/access.json")).college.enabled, false);
});

/** A tiny stand-in for the browser's Storage, with the same prototype shape. */
function fakeStorage() {
  class Storage { constructor() { Object.defineProperty(this, "_m", { value: new Map() }); } }
  Storage.prototype.getItem = function (k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; };
  Storage.prototype.setItem = function (k, v) { this._m.set(String(k), String(v)); };
  Storage.prototype.removeItem = function (k) { this._m.delete(String(k)); };
  Storage.prototype.key = function (i) { return [...this._m.keys()][i] ?? null; };
  Storage.prototype.clear = function () { this._m.clear(); };
  Object.defineProperty(Storage.prototype, "length", { configurable: true, get() { return this._m.size; } });
  return { Storage, local: new Storage(), session: new Storage() };
}

test("preview progress is kept apart: students' real progress is never read, changed or cleared", () => {
  const { Storage, local, session } = fakeStorage();
  local.setItem("speakup-quiz-v1", '{"u":{"1":{"best":90}}}'); local.setItem("addetective-v1", "real");
  assert.equal(B.namespaceStorage(local, Storage.prototype), true);
  assert.equal(B.namespaceStorage(local, Storage.prototype), false, "installed once");
  assert.equal(local.getItem("speakup-quiz-v1"), null, "preview does not see production progress");
  local.setItem("speakup-quiz-v1", '{"u":{"1":{"best":40}}}'); local.setItem("speakup-path", "hs");
  assert.equal(local.getItem("speakup-quiz-v1"), '{"u":{"1":{"best":40}}}');
  assert.equal(local.length, 2);
  assert.deepEqual([0, 1].map(i => local.key(i)).sort(), ["speakup-path", "speakup-quiz-v1"], "backups and progress readers see only preview keys");
  local.removeItem("speakup-path"); local.clear();
  assert.equal(local.length, 0);
  // Underneath, the real keys are intact.
  const raw = [...local._m.entries()];
  assert.deepEqual(raw, [["speakup-quiz-v1", '{"u":{"1":{"best":90}}}'], ["addetective-v1", "real"]]);
  // Other Storage objects (sessionStorage) are unaffected.
  session.setItem("a", "1"); assert.equal(session.getItem("a"), "1"); assert.equal(session.length, 1); assert.equal(session.key(0), "a");
});

// Nov 28 (D4): build version in the banner and the Canvas safeguard (preview only).
test("preview: the banner shows the pinned build; Canvas links are stopped in the preview only", async () => {
  const vm = await import("node:vm"), c = {}; vm.runInNewContext(read("../site/js/build.js"), c); const B = c.SLBuild;
  assert.deepEqual(JSON.parse(JSON.stringify(B.buildInfo({ channel: "preview", build: { tag: "preview-u1-rc1", commit: "264c25cca75374b2fca1298352953eeafbb06af0", date: "2026-11-30" } }))), { tag: "preview-u1-rc1", commit: "264c25c", date: "2026-11-30" });
  assert.equal(B.buildInfo({ channel: "preview" }), null);
  assert.equal(B.buildInfo({ build: { tag: "<script>", commit: "x" } }), null, "only safe short values are shown");
  for (const u of ["https://kckps.instructure.com/courses/1/assignments/2", "https://canvas.example.edu/courses/1", "http://instructure.com/x"]) assert.equal(B.isCanvas(u), true, u);
  for (const u of ["https://socialsci.libretexts.org/x", "https://stevenbennett-hub.github.io/ad-detective/", "https://example.com/canvas", "#/today"]) assert.equal(B.isCanvas(u), false, u);
  const build = read("../site/js/build.js"), boot = read("../site/js/boot.js");
  assert.ok(build.indexOf("isCanvas(a.href)") > build.indexOf("B.activate = function"), "the safeguard is attached in activate (preview only)");
  assert.match(build, /e\.preventDefault\(\); e\.stopPropagation\(\);/);
  assert.match(boot, /ver\.textContent = bi \? "Build " \+ \[bi\.tag, bi\.commit, bi\.date\]/);
  assert.match(boot, /msg\.setAttribute\("role", "status"\)/);
});
