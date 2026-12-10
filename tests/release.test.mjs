// Release checks for the public Speaking Lab repository (RC10, Nov 30, 2026). This file ships in the clean release tree
// (tools/release/public-tree.mjs) and runs on every push: the workflow deploys only from main, and only when these pass.
// It does not trust the build tool: it checks the tree itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync, mkdtempSync, cpSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";

const ROOT = new URL("..", import.meta.url).pathname;
const A = JSON.parse(readFileSync(join(ROOT, "tests/release-allowlist.json"), "utf8"));
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === ".git" ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(ROOT).map(f => relative(ROOT, f).split("\\").join("/"));
const allowed = p => A.allow.some(a => p === a || p.startsWith(a + "/"));

test("the tree holds only allowlisted paths", () => {
  const extra = files.filter(p => !allowed(p));
  assert.deepEqual(extra, [], "not on the allowlist: " + extra.slice(0, 20).join(", "));
});

test("no private planning, review, approval, assessment or production material by path", () => {
  const BAD = [/^docs\/(?!privacy\/)/, /(^|\/)CLAUDE\.md$/, /CHANGELOG\.md$/, /DEVELOPMENT_ROADMAP\.md$/, /review-center|Teacher-Review|Publication-Approval|review-kit|narration-review/i,
    /findings-register|publication-record|publication-decisions|conversation-status\.json/i, /formal[-_ ]?assessment|exit[-_ ]?ticket|answer[-_ ]?key/i,
    /production[-_ ]?ledger|speaking-lab-private|\.env$|credentials|\.pem$|\.key$/i, /(^|\/)likeness\//i];
  const hit = files.filter(p => BAD.some(r => r.test(p)));
  assert.deepEqual(hit, []);
});

test("no credentials, account figures or private identifiers in any text file", () => {
  const SECRET = [/sk_[A-Za-z0-9]{24,}/, /xi-api-key\s*[:=]\s*["']?[A-Za-z0-9]{16,}/i, /AKIA[0-9A-Z]{16}/, /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    /"balance_(before|after)"\s*:/, /"history_item_id"\s*:\s*"[A-Za-z0-9]{20}"/];
  const bad = [];
  for (const p of files) { if (!/\.(html?|js|mjs|json|css|vtt|txt|md|svg|yml|py|csv)$/i.test(p) || statSync(join(ROOT, p)).size > 8e6 || p === "tests/release.test.mjs" || p === "tools/preview/prepublish-check.mjs") continue; // the two scanners name the patterns they look for
    const t = readFileSync(join(ROOT, p), "utf8"); for (const r of SECRET) if (r.test(t)) bad.push(p + " ~ " + r);
    if (/\.html?$/i.test(p) && /<html[^>]*data-sl-review="1"/.test(t)) bad.push(p + ": an instructor review build"); }
  assert.deepEqual(bad, []);
});

test("every site data file is valid JSON, and the preview switch is absent", () => {
  for (const p of files.filter(p => p.startsWith("site/data/") && p.endsWith(".json"))) assert.doesNotThrow(() => JSON.parse(readFileSync(join(ROOT, p), "utf8")), p);
  assert.ok(!existsSync(join(ROOT, "site/data/preview.json")), "data/preview.json is written only by the preview workflow");
});

test("release.txt names this version", () => {
  assert.match(readFileSync(join(ROOT, "site/release.txt"), "utf8"), new RegExp(A.version.replace(/[.]/g, "\\.")));
});

test("narration: only reviewed recordings or, on the development preview, recordings with explicit public prototype clearance", () => {
  assert.ok(!files.some(p => p.startsWith("site/media/narration/") && p.endsWith(".mp3")) || existsSync(join(ROOT, "site/data/narration.json")));
  const N = existsSync(join(ROOT, "site/data/narration.json")) ? JSON.parse(readFileSync(join(ROOT, "site/data/narration.json"), "utf8")) : { items: {} };
  const P = N.publicPrototype, list = [], listed = new Set();
  if (P) {
    assert.equal(A.target, "preview", "public prototype clearance is for the development preview only");
    assert.equal(P.scope, "public-development-preview"); assert.match(P.id, /^[a-z0-9][a-z0-9.-]{5,80}$/); assert.ok(P.by && /^\d{4}-\d{2}-\d{2}$/.test(P.date) && P.statement);
  }
  for (const [id, l] of Object.entries(N.items || {})) for (const [lg, it] of Object.entries(l || {})) {
    if (!it || !it.present) continue;
    const path = "site/media/narration/" + id.split(":").join("/") + "." + lg + ".mp3"; listed.add(path);
    assert.doesNotMatch(id, /signifier|signified|symbolic-interactionism/, "held college-only clip");
    if (it.prototype !== undefined) {
      assert.ok(P && it.prototype === P.id, id + " " + lg + ": names a clearance this file does not record");
      assert.deepEqual(Object.keys(it).sort(), ["present", "prototype", "rev", "reviewed", "sha256"], id + " " + lg + ": public entries carry no private metadata");
      assert.equal(createHash("sha256").update(readFileSync(join(ROOT, path))).digest("hex"), it.sha256, path + ": cleared SHA-256");
      list.push([id, lg, it.rev, it.sha256, it.reviewed ? "reviewed" : "pending"].join("|"));
    } else assert.equal(it.reviewed, true, id + " " + lg + ": not reviewed and not publicly cleared");
  }
  if (P) { assert.equal(list.length, P.count); assert.equal(createHash("sha256").update(list.sort().join("\n") + "\n").digest("hex"), P.listSha256, "the entries are exactly the cleared list"); }
  assert.deepEqual(files.filter(p => p.startsWith("site/media/narration/") && !listed.has(p)), [], "every recording is listed");
  assert.ok(!files.some(p => p.startsWith("site/media/conversations/portraits/")));
});

test("Duke artwork: only reviewed files", async () => {
  const f = join(ROOT, "site/data/companion.json"); if (!existsSync(f)) { assert.ok(!files.some(p => p.startsWith("site/media/companion/"))); return; }
  const C = JSON.parse(readFileSync(f, "utf8"));
  const ok = new Set(Object.values(C.art || {}).filter(a => a && a.reviewed === true && a.src).map(a => "site/" + a.src));
  assert.deepEqual(files.filter(p => p.startsWith("site/media/companion/") && !ok.has(p)), []);
});

test("Module 1 beta, approved-only (Dec 9, 2026): the site is a verified production artifact (beta.4: apart from publicly cleared prototype narration)", async () => {
  const { verifyArtifact } = await import("./tools/learn-prod-filter.mjs");
  const NF = join(ROOT, "site/data/narration.json"), N = JSON.parse(readFileSync(NF, "utf8"));
  if (!N.publicPrototype) { assert.deepEqual(verifyArtifact(join(ROOT, "site")), []); return; }
  // The publicly cleared prototype recordings are preview-only by design: verify the site WITHOUT them (a scratch copy).
  const tmp = mkdtempSync(join(tmpdir(), "b4-verify-")); try {
    cpSync(join(ROOT, "site"), join(tmp, "site"), { recursive: true });
    const M = JSON.parse(readFileSync(join(tmp, "site/data/narration.json"), "utf8")); delete M.publicPrototype;
    for (const [id, l] of Object.entries(M.items)) { for (const lg of Object.keys(l)) if (l[lg].prototype !== undefined) { rmSync(join(tmp, "site/media/narration/" + id.split(":").join("/") + "." + lg + ".mp3")); delete l[lg]; } if (!Object.keys(l).length) delete M.items[id]; }
    writeFileSync(join(tmp, "site/data/narration.json"), JSON.stringify(M));
    const prune = d => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(join(d, e.name)); if (!readdirSync(join(d, e.name)).length) rmSync(join(d, e.name), { recursive: true }); } };
    if (existsSync(join(tmp, "site/media/narration"))) { prune(join(tmp, "site/media/narration")); if (!readdirSync(join(tmp, "site/media/narration")).length) rmSync(join(tmp, "site/media/narration"), { recursive: true }); }
    assert.deepEqual(verifyArtifact(join(tmp, "site")), []);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test("Module 1 beta.3: no draft concept lessons, prototypes, tester, teacher tools, insights or omitted-surface payloads", () => {
  const L = files.filter(p => /^site\/data\/learn\/u\d-[^/]+\.json$/.test(p));
  for (const p of L) assert.equal(JSON.parse(readFileSync(join(ROOT, p), "utf8")).status, "approved", p);
  assert.deepEqual(L.map(p => p.split("/").pop()).filter(f => !/^u1-/.test(f)), []);
  const OUT = [/^site\/js\/tester\.js$/, /^site\/insights\//, /^tools\/insights\//, /^site\/data\/prototypes\/(?!index\.json$)/, /^site\/data\/(ai-studio|research-studio|lesson-proposals)\.json$/,
    /^site\/data\/(btp|playbook)\//, /^site\/media\/(btp|review|conversations)\//, /^site\/media\/welcome/, /^site\/audio\//, /^site\/media\/sfx\/.+\.mp3$/,
    /^site\/media\/learn\/(?!u1-)/, /^site\/media\/learn\/u1-classroom-orientation\/[^/]*-v2\./, /^site\/js\/(teacher|playbook|teachguide|orientation)\.js$/, /(^|\/)(srp-|safety\.|commitments\.)/];
  assert.deepEqual(files.filter(p => OUT.some(r => r.test(p))), []);
  const lessons = JSON.parse(readFileSync(join(ROOT, "site/data/lessons.json"), "utf8"));
  // beta.3 (Dec 10, 2026): daily text only for the cleared Module 1 days w01d1–w02d5 (per-day status approved in EN and ES).
  const CLEARED = ["w01d1", "w01d2", "w01d3", "w01d4", "w01d5", "w02d1", "w02d2", "w02d3", "w02d4", "w02d5"];
  for (const k of CLEARED) assert.deepEqual(lessons.days[k].status, { en: "approved", es: "approved" }, k);
  for (const [k, d] of Object.entries(lessons.days)) if (!CLEARED.includes(k)) for (const f of ["learn", "col", "lang", "success", "title", "agenda", "exit"]) if (d[f] !== undefined)
    assert.equal(JSON.stringify(d[f]).replace(/"(en|es)":/g, "").replace(/[\[\]{}",\s]/g, ""), "", "lessons.json " + k + "." + f + ": draft text omitted");
  for (const j of JSON.parse(readFileSync(join(ROOT, "site/data/journals.json"), "utf8")).journals) if (!(j.status && j.status.es === "approved")) for (const v of Object.values(j)) if (v && typeof v === "object" && "es" in v) assert.ok(!v.es || (Array.isArray(v.es) && !v.es.length), "journal " + j.id + ": Spanish draft omitted");
  const sfx = JSON.parse(readFileSync(join(ROOT, "site/media/sfx/manifest.json"), "utf8"));
  assert.ok(sfx.files.every(f => f.present === false));
});

test("Module 1 beta.3/beta.4: no access-code data and no privileged controls", () => {
  const A = JSON.parse(readFileSync(join(ROOT, "site/data/access.json"), "utf8"));
  assert.deepEqual(A.teacher, {}); assert.equal(A.journal, undefined); assert.equal(A.college.enabled, false);
  for (const p of files.filter(f => /\.(json|js|html)$/.test(f) && f.startsWith("site/"))) assert.doesNotMatch(readFileSync(join(ROOT, p), "utf8"), /"(codeHash|classSalt)"\s*:\s*"[0-9a-f]+"/, p);
  const student = readFileSync(join(ROOT, "site/js/student.js"), "utf8"), learn = readFileSync(join(ROOT, "site/js/learn.js"), "utf8");
  assert.doesNotMatch(student, /data-sl2-teacher="1"/); assert.match(student, /const teacherOn = \(\) => false;/);
  assert.match(learn, /function cmClassJoin\(\) \{\n      return "";/); assert.match(learn, /function classModeOn\(day\) \{\n      return false;/); assert.match(learn, /function cmGoalOvr\(key\) \{\n      return "";/);
  assert.match(readFileSync(join(ROOT, "site/js/skillscore.js"), "utf8"), /function overrideHtml\(id, path, lang\) \{\n    return "";/);
  const boot = readFileSync(join(ROOT, "site/js/boot.js"), "utf8");
  for (const f of ["teacher", "playbook", "teachguide", "orientation", "tester"]) assert.doesNotMatch(boot, new RegExp('"js/' + f + '\\.js"'));
  // beta.4: narration items only with listening approval or explicit public prototype clearance (checked in the narration test).
});

test("Module 1 beta: the bilingual label and the route guard are in place; Master Tester Mode is never requested", () => {
  const boot = readFileSync(join(ROOT, "site/js/boot.js"), "utf8"), beta = readFileSync(join(ROOT, "site/js/beta.js"), "utf8");
  assert.match(boot, /beta: \["Module 1 beta", "Módulo 1 · versión beta"\]/);
  assert.match(boot, /"js\/beta\.js"\]/);
  assert.doesNotMatch(boot, /js\/tester\.js"/);
  assert.match(beta, /var LABEL = \["Module 1 beta", "Módulo 1 · versión beta"\]/);
  assert.match(beta, /p\[0\] === "today"/);   // beta.3: Today's Learning
  assert.match(readFileSync(join(ROOT, "site/js/build.js"), "utf8"), /B\.tester = null;/);
  assert.doesNotMatch(readFileSync(join(ROOT, "tools/preview/prepare-preview.mjs"), "utf8"), /copyFileSync\(/);
});

test("stable: the site is already the verified production artifact", { skip: A.target !== "stable" }, async () => {
  const { verifyArtifact } = await import("./tools/learn-prod-filter.mjs");
  assert.deepEqual(verifyArtifact(join(ROOT, "site")), []);
});
