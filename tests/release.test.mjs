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
// Dec 13, 2026 (Mr. Bennett, relayed by Scout: "all six modules should be open for review, with every student-facing lesson
// accessible"; "Yes, please import them all"): the all-six public-preview candidate carries Modules 2–6 concept lessons as
// labelled review drafts under site/data/preview-scope.json. This relaxes ONLY the draft-lesson rule for those modules, on a
// preview target, when the scope file records the approval; every other guard (privacy, codes, held art, narration, prototypes,
// teacher tools, Debate Me) is unchanged, and the production check runs on the tree without the review drafts.
const SCOPEF = join(ROOT, "site/data/preview-scope.json");
const SCOPE = A.target === "preview" && existsSync(SCOPEF) ? JSON.parse(readFileSync(SCOPEF, "utf8")) : null;
const DRAFTMODS = SCOPE && SCOPE.schema === 1 && SCOPE.approval && /^\d{4}-\d{2}-\d{2}$/.test(SCOPE.approval.date || "") && SCOPE.approval.statement ? (SCOPE.draftModules || []).filter(n => n >= 2 && n <= 6) : [];
const reviewDraft = p => { const m = /^site\/(data\/learn|media\/learn)\/u([2-6])-/.exec(p); return !!m && DRAFTMODS.includes(Number(m[2])); };
// Dec 13 ("Yes you can put them in along with the lesson corrections"): the Module Reviews / rehearsals and five Module 1
// SkillScore banks ride the same scope as review drafts (scoreTools); the production check removes them too.
const ST = DRAFTMODS.length && SCOPE.scoreTools && SCOPE.scoreTools.approval && SCOPE.scoreTools.approval.statement ? SCOPE.scoreTools : null;
// Dec 13 (Mr. Bennett, relayed): card checks, Module 1 pilot (draft wording), only with a recorded preview approval.
const CCS = DRAFTMODS.length && SCOPE.cardChecks && SCOPE.cardChecks.approval && SCOPE.cardChecks.approval.statement ? SCOPE.cardChecks : null;
// Dec 13 (Scout's handoff): Debate Me as a labelled draft game, only with its recorded preview approval.
const DG = DRAFTMODS.length && SCOPE.draftGames && SCOPE.draftGames.approval && SCOPE.draftGames.approval.statement ? SCOPE.draftGames.games : [];
const gameDraft = p => { const m = /^site\/data\/games\/([a-z-]+)\.json$/.exec(p); return !!m && DG.includes(m[1]); };
const ccDraft = p => { const m = /^site\/data\/learn\/card-checks\/u([1-6])\.json$/.exec(p); return !!CCS && !!m && CCS.modules.includes(Number(m[1])); };
const scoreDraft = p => !!ST && ((/^site\/data\/learn\/review\/u([1-6])\.json$/.exec(p) || [])[1] ? ST.reviews.includes(Number(/u([1-6])\.json$/.exec(p)[1])) : ST.banks.some(b => p === "site/data/learn/skills/" + b + ".json"));
const allowed = p => A.allow.some(a => p === a || p.startsWith(a + "/"));
// Dec 12, 2026 (Mr. Bennett, relayed by Scout): four character portraits cleared for transcript use on the public development
// preview: these exact files only (SHA-256), only with the registry pointing at them and recording the approval. Any other
// portrait, or any change to these four, still fails.
const PORTRAITS = {
  "site/media/conversations/portraits/jordan.webp": "74f9eb4e94089d24ab777256b5e3a353e3aa67416d2e15ee2d78d64d15b6eec1",
  "site/media/conversations/portraits/maya.webp": "5bb50252957c9e91395dbda721d08a5a9a2b4739c89bea8f9c816b7212b63833",
  "site/media/conversations/portraits/imani.webp": "ba216de74582116156fcc760e507a3542b5780b721ef6bc36d5a05ac16048197",
  "site/media/conversations/portraits/mateo.webp": "351994bd5e15752bebbfe570d69fedc6c1c2f3805ee8018a493a09f7d854a5df"
};
const portraitOk = p => {
  if (!PORTRAITS[p] || A.target !== "preview") return false;
  if (createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex") !== PORTRAITS[p]) return false;
  const rf = join(ROOT, "site/data/learn/conversations/registry.json"); if (!existsSync(rf)) return false;
  const c = (JSON.parse(readFileSync(rf, "utf8")).characters || []).filter(x => "site/" + x.portrait === p)[0];
  return !!(c && c.status && /^approved 2026-12-12/.test(c.status.likeness || ""));
};


// Dec 16, 2026 (Steven Bennett, relayed by ChatGPT): listening approval of three exact English conversation recordings, for
// the development preview only (site/data/conversation-audio.json). Any other file under media/narration/conversation/ still
// fails; an approved file must match its recorded SHA-256 and is removed before the production check.
const CONVA = (() => { const f = join(ROOT, "site/data/conversation-audio.json"); if (!existsSync(f)) return new Map(); const m = new Map();
  for (const r of JSON.parse(readFileSync(f, "utf8")).recordings || []) {
    const a = r && r.approval;
    if (a && a.status === "listening-approved" && a.scope === "public-development-preview" && a.by && /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") && a.statement && /^media\/narration\/conversation\/[a-z0-9-]+\.(en|es)\.mp3$/.test(r.src || "")) m.set("site/" + r.src, r.sha256);
  } return m; })();
const convOk = p => A.target === "preview" && CONVA.has(p) && existsSync(join(ROOT, p)) && createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex") === CONVA.get(p);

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
  assert.deepEqual(files.filter(p => p.startsWith("site/media/narration/") && !listed.has(p) && !convOk(p)), [], "every recording is listed (conversation recordings: only listening-approved exact files, preview only)");
  assert.deepEqual(files.filter(p => p.startsWith("site/media/conversations/portraits/") && !portraitOk(p)), [], "only the four cleared portraits (Dec 12)");
  const RF = join(ROOT, "site/data/learn/conversations/registry.json");
  if (existsSync(RF)) for (const c of JSON.parse(readFileSync(RF, "utf8")).characters || []) if (c.portrait) assert.ok(portraitOk("site/" + c.portrait), c.id + ": a portrait that is not one of the four cleared files");
});

test("Duke artwork: only reviewed files", async () => {
  const f = join(ROOT, "site/data/companion.json"); if (!existsSync(f)) { assert.ok(!files.some(p => p.startsWith("site/media/companion/"))); return; }
  const C = JSON.parse(readFileSync(f, "utf8"));
  const ok = new Set(Object.values(C.art || {}).filter(a => a && a.reviewed === true && a.src).map(a => "site/" + a.src));
  assert.deepEqual(files.filter(p => p.startsWith("site/media/companion/") && !ok.has(p)), []);
});

/** The all-six candidate's review drafts (lesson files, their media, placements, the scope file) leave the scratch copy. */
function stripReviewDrafts(tmp) {
  if (!DRAFTMODS.length) return;
  for (const p of files.filter(reviewDraft)) rmSync(join(tmp, p), { recursive: true, force: true });
  for (const n of DRAFTMODS) for (const d of readdirSync(join(tmp, "site/media/learn"))) if (d.startsWith("u" + n + "-")) rmSync(join(tmp, "site/media/learn", d), { recursive: true, force: true });
  const IF = join(tmp, "site/data/learn/index.json"), I = JSON.parse(readFileSync(IF, "utf8"));
  I.placements = I.placements.filter(p => !DRAFTMODS.includes(Number((/^u(\d)-/.exec(p.lesson) || [])[1]))); writeFileSync(IF, JSON.stringify(I));
  rmSync(join(tmp, "site/data/preview-scope.json"), { force: true });
  for (const p of files.filter(scoreDraft)) rmSync(join(tmp, p), { force: true });
  for (const p of files.filter(ccDraft)) rmSync(join(tmp, p), { force: true });
  for (const p of files.filter(gameDraft)) rmSync(join(tmp, p), { force: true });
  if (existsSync(join(tmp, "site/data/learn/card-checks")) && !readdirSync(join(tmp, "site/data/learn/card-checks")).length) rmSync(join(tmp, "site/data/learn/card-checks"), { recursive: true });
  if (ST) { const BF = join(tmp, "site/data/lesson-badges.json"), G = JSON.parse(readFileSync(BF, "utf8"));
    G.badges = G.badges.filter(b => !ST.banks.includes(b.lesson)); writeFileSync(BF, JSON.stringify(G)); }
  if (existsSync(join(tmp, "site/data/learn/review")) && !readdirSync(join(tmp, "site/data/learn/review")).length) rmSync(join(tmp, "site/data/learn/review"), { recursive: true });
}
test("Module 1 beta, approved-only (Dec 9, 2026): the site is a verified production artifact (beta.4: apart from publicly cleared prototype narration)", async () => {
  const { verifyArtifact } = await import("./tools/learn-prod-filter.mjs");
  const NF = join(ROOT, "site/data/narration.json"), N = JSON.parse(readFileSync(NF, "utf8"));
  if (!N.publicPrototype && !DRAFTMODS.length && !CONVA.size) { assert.deepEqual(verifyArtifact(join(ROOT, "site")), []); return; }
  // The publicly cleared prototype recordings are preview-only by design: verify the site WITHOUT them (a scratch copy).
  const tmp = mkdtempSync(join(tmpdir(), "b4-verify-")); try {
    cpSync(join(ROOT, "site"), join(tmp, "site"), { recursive: true });
    stripReviewDrafts(tmp);
    const M = JSON.parse(readFileSync(join(tmp, "site/data/narration.json"), "utf8")); delete M.publicPrototype;
    for (const [id, l] of Object.entries(M.items)) { for (const lg of Object.keys(l)) if (l[lg].prototype !== undefined) { rmSync(join(tmp, "site/media/narration/" + id.split(":").join("/") + "." + lg + ".mp3")); delete l[lg]; } if (!Object.keys(l).length) delete M.items[id]; }
    writeFileSync(join(tmp, "site/data/narration.json"), JSON.stringify(M));
    for (const p of CONVA.keys()) if (existsSync(join(tmp, p))) rmSync(join(tmp, p));   // preview-only conversation recordings
    const prune = d => { for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) { prune(join(d, e.name)); if (!readdirSync(join(d, e.name)).length) rmSync(join(d, e.name), { recursive: true }); } };
    if (existsSync(join(tmp, "site/media/narration"))) { prune(join(tmp, "site/media/narration")); if (!readdirSync(join(tmp, "site/media/narration")).length) rmSync(join(tmp, "site/media/narration"), { recursive: true }); }
    assert.deepEqual(verifyArtifact(join(tmp, "site")), []);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test("Module 1 beta.3: no draft concept lessons, prototypes, tester, teacher tools, insights or omitted-surface payloads", () => {
  const L = files.filter(p => /^site\/data\/learn\/u\d-[^/]+\.json$/.test(p) && !reviewDraft(p));
  for (const p of L) assert.equal(JSON.parse(readFileSync(join(ROOT, p), "utf8")).status, "approved", p);
  assert.deepEqual(L.map(p => p.split("/").pop()).filter(f => !/^u1-/.test(f)), []);
  for (const p of files.filter(reviewDraft).filter(f => f.endsWith(".json"))) assert.ok(["draft", "approved"].includes(JSON.parse(readFileSync(join(ROOT, p), "utf8")).status), p);
  for (const p of files.filter(f => f.startsWith("site/data/learn/card-checks/"))) assert.ok(ccDraft(p) && ["draft", "approved"].includes(JSON.parse(readFileSync(join(ROOT, p), "utf8")).status), p + ": card checks need the recorded preview approval");
  const OUT = [/^site\/js\/tester\.js$/, /^site\/insights\//, /^tools\/insights\//, /^site\/data\/prototypes\/(?!index\.json$|orientation\.json$)/, /^site\/data\/(ai-studio|research-studio|lesson-proposals)\.json$/,
    /^site\/data\/(btp|playbook)\//, /^site\/media\/(btp|review|conversations)\//, /^site\/media\/welcome/, /^site\/audio\//, /^site\/media\/sfx\/.+\.mp3$/,
    /^site\/media\/learn\/(?!u1-)/, /^site\/media\/learn\/u1-classroom-orientation\/[^/]*-v2\./, /^site\/js\/(teacher|playbook|teachguide)\.js$/, /(^|\/)(srp-|safety\.|commitments\.)/];
  // Checkpoint 3 (Dec 11, 2026; Mr. Bennett, relayed by Scout: About Speaking Lab "using the existing ... welcome video"): the
  // welcome video, its captions and poster may ship only byte-identical to the official site's own files (main 11bffe8).
  const WELCOME = {
    "site/media/welcome.mp4": "a000cc672a42eb464deda387273059d896f70b76817fa6698a9ee63ad387f20c",
    "site/media/welcome.en.vtt": "26da8503cf0dd5a4f470d1336f69a479c1112f136d89c12dc81996ad8a19ac5c",
    "site/media/welcome.es.vtt": "7fffab1672e7c0b168f45202b461a1402af253809b6e1be03ff3b691b0b1ec6b",
    "site/media/welcome-poster.jpg": "f73ba9b7859ea00fcd791dc87e2c7985c819e1c59cd0243d5f0dba69f87661da"
  };
  const welcomeOk = p => WELCOME[p] && files.includes("site/js/about.js") && createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex") === WELCOME[p];
  assert.deepEqual(files.filter(p => OUT.some(r => r.test(p)) && !welcomeOk(p) && !portraitOk(p) && !reviewDraft(p)), []);
  // Dec 10, 2026 (22:15, Mr. Bennett, relayed by Scout): the Classroom Readiness Lab only with its approved data, the exact
  // recovered script (530ef0d) and the beta limits (js/readiness-beta.js); otherwise neither file may be present.
  const OR = "site/data/prototypes/orientation.json", OJ = "site/js/orientation.js";
  if (files.includes(OR) || files.includes(OJ)) {
    const D = JSON.parse(readFileSync(join(ROOT, OR), "utf8"));
    assert.equal(D.status, "approved"); assert.deepEqual(D.review, { en: "approved", es: "approved" }); assert.ok(D.reviewBasis && D.reviewBasis.by && D.reviewBasis.date);
    // Dec 13, 2026 (Mr. Bennett's Day 1 walkthrough, PRIVATE checkpoint): re-pinned to the revised script (parked r12, the
    // legacy core rule). Was 56f6a883…4203 (530ef0d). Needs Mr. Bennett's approval before any public candidate.
    assert.equal(createHash("sha256").update(readFileSync(join(ROOT, OJ))).digest("hex"), "a7616d318daa65fe07bdc895a9ac14f09ed1f0a980b9a0847eb748d5f065fc6b");
    assert.ok(files.includes("site/js/readiness-beta.js"));
    // beta.6 (Dec 11): only the cleared Readiness Lab ships; the email composer and language-register hook data stay out.
    assert.equal(D.register, undefined); assert.deepEqual(Object.keys(D.email || {}), ["$comment"]);
  }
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
  for (const f of ["teacher", "playbook", "teachguide", "tester"]) assert.doesNotMatch(boot, new RegExp('"js/' + f + '\\.js"'));
  // Dec 10, 2026 (22:15): js/orientation.js only when js/readiness-beta.js follows it and keeps its limits: no prerequisite,
  // no teacher-code accommodation, My Learning Journey unchanged, and only the Readiness Lab hook.
  if (/"js\/orientation\.js"/.test(boot)) {
    assert.match(boot, /"js\/orientation\.js", "js\/readiness-beta\.js"/);
    const rb = readFileSync(join(ROOT, "site/js/readiness-beta.js"), "utf8");
    assert.match(rb, /O\.required = function \(\) \{ return false; \};/); assert.match(rb, /O\.excuseHtml = function \(\) \{ return ""; \};/);
    assert.match(rb, /O\.journey = function \(\) \{ return null; \};/); assert.match(rb, /c\.orient !== "readiness"\) return "";/);
  }
  // beta.4: narration items only with listening approval or explicit public prototype clearance (checked in the narration test).
});

test("Module 1 beta: the bilingual label and the route guard are in place; Master Tester Mode is never requested", () => {
  const boot = readFileSync(join(ROOT, "site/js/boot.js"), "utf8"), beta = readFileSync(join(ROOT, "site/js/beta.js"), "utf8");
  if (DRAFTMODS.length) assert.match(boot, /beta: \["All six modules · review", "Los seis módulos · revisión"\]/);   // Dec 13: all-six review label
  else assert.match(boot, /beta: \["Module 1 beta", "Módulo 1 · versión beta"\]/);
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

// Dec 10, 2026 (private follow-up to beta.4): drafts need their own publication clearance. A release may not carry draft
// scene art (data/learn/art/*.json) or a draft scenario/hook; this check fails ON PURPOSE on the private candidate until
// Mr. Bennett clears them and their status is set to approved.
test("publication clearance: no draft scene art and no draft scenario in a release", () => {
  const drafts = [];
  for (const p of files.filter(f => /^site\/data\/learn\/art\/[^/]+\.json$/.test(f))) { const d = JSON.parse(readFileSync(join(ROOT, p), "utf8")); if (d.status !== "approved") drafts.push(p + " (" + d.status + ")"); }
  for (const p of files.filter(f => /^site\/data\/learn\/scenarios\/[^/]+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(join(ROOT, p), "utf8"));
    for (const [k, q] of Object.entries(d.scenarios || {})) if (q && q.status && q.status !== "approved") drafts.push(p + " " + k + " (" + q.status + ")");
  }
  assert.deepEqual(drafts, [], "awaiting publication clearance");
  // Checkpoint 2 (Dec 11, 2026): Speech Games wording (data/games/*.json) ships only once approved in both languages.
  for (const p of files.filter(f => /^site\/data\/games\/[^/]+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(join(ROOT, p), "utf8"));
    if (gameDraft(p) && p === "site/data/games/debate-me.json" && d.status === "preview-approved") {
      assert.equal(d.review.en, "approved");
      assert.ok(d.reviewBasis.version2 && d.reviewBasis.fluentSpanish);
      assert.equal(d.game.practiceLabel.en, "Practice with prewritten replies");
      assert.equal(d.game.practiceLabel.es, "Práctica con respuestas preparadas");
      assert.ok(!d.game.draftBadge);
      continue;
    }
    // Instructor-approved story games on the development preview only.
    if (gameDraft(p) && /^site\/data\/games\/(connect-dots|news-today|end-lines)\.json$/.test(p) && d.status === "preview-approved") {
      const record = SCOPE.draftGames.addedDec22;
      assert.equal(p, "site/data/games/" + d.game.id + ".json");
      assert.ok(record.games.includes(d.game.id));
      assert.equal(record.approval.by, "Steven Bennett");
      assert.equal(record.approval.date, "2026-12-22");
      assert.match(record.approval.statement, /I approve the wording for all three new games/);
      assert.equal(d.reviewBasis.publicPreview, record.approval.statement);
      assert.equal(d.review.en, "approved");
      assert.equal(d.review.es, "draft");
      assert.match(d.reviewBasis.fluentSpanish, /^pending/);
      assert.ok(!d.game.draftBadge);
      continue;
    }
    if (gameDraft(p)) { assert.ok(d.status === "draft" && d.game && d.game.draftBadge, p + ": a scoped draft game must stay labelled as a draft"); continue; }
    assert.ok(d.status === "approved" && d.review && d.review.en === "approved" && d.review.es === "approved", p + ": Speech Games wording awaiting clearance");
  }
  // Checkpoint 3 (Dec 11, 2026): About Speaking Lab wording (data/about/*.json) ships only once approved in both languages.
  for (const p of files.filter(f => /^site\/data\/about\/[^/]+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(join(ROOT, p), "utf8"));
    assert.ok(d.status === "approved" && d.review && /^approved/.test(d.review.en || "") && d.review.es === "approved", p + ": About Speaking Lab wording awaiting clearance");
  }
  // RC1 (Dec 12, 2026): instructor approval for the public prototype preview and independent fluent Spanish review are
  // recorded SEPARATELY. Games and About must carry reviewBasis.publicPreview and reviewBasis.fluentSpanish; Mateo pilot
  // lines carry PILOT_REVIEW in js/learn.js. A preview may ship with fluent review pending; a stable release may not.
  for (const p of files.filter(f => /^site\/data\/(games|about)\/[^/]+\.json$/.test(f))) {
    if (gameDraft(p)) continue;   // Dec 13: a scoped draft game rests on preview-scope.json's record and stays labelled as a draft; its own publicPreview stays pending
    const b = JSON.parse(readFileSync(join(ROOT, p), "utf8")).reviewBasis || {};
    assert.ok(/^approved/.test(b.publicPreview || "") && typeof b.fluentSpanish === "string" && b.fluentSpanish.length > 0, p + ": record preview approval and fluent Spanish review status separately");
    if (A.target !== "preview") assert.match(b.fluentSpanish, /^done/, p + ": fluent Spanish review is still pending; preview-only approval");
  }
  if (files.includes("site/js/learn.js") && /var PILOT = \{\s*"/.test(readFileSync(join(ROOT, "site/js/learn.js"), "utf8"))) {
    const m = readFileSync(join(ROOT, "site/js/learn.js"), "utf8").match(/var PILOT_REVIEW = \{ publicPreview: "([^"]*)", fluentSpanish: "([^"]*)" \};/);
    assert.ok(m && /^approved/.test(m[1]), "Day 1 pilot wording needs its preview approval record (PILOT_REVIEW)");
    if (A.target !== "preview") assert.match(m[2], /^done/, "Day 1 pilot: fluent Spanish review is still pending; preview-only approval");
  }
  // beta.6 (Dec 11, 2026): an explicit scoped allowlist for scene images. Every WebP in a lesson folder that has a scene-art
  // file (site/data/learn/art/<lesson>.json), and every scene-named WebP (u1-c20-....webp) anywhere under site/media/learn/,
  // must be an approved scene ("scenes") or lab completion scene ("complete") of an approved art file, byte for byte (SHA-256
  // and size); a scene still "held" may not ship at all. (Other lessons' existing infographics are outside this scope.)
  const ok = new Map(), held = [];
  for (const p of files.filter(f => /^site\/data\/learn\/art\/[^/]+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(join(ROOT, p), "utf8")); if (d.status !== "approved") continue;
    for (const [k, s] of Object.entries(Object.assign({}, d.scenes, d.complete))) if (k !== "$comment" && s && s.src) ok.set("site/" + s.src, s);
    for (const s of Object.values(d.held || {})) if (s && s.src) held.push("site/" + s.src);
  }
  assert.deepEqual(files.filter(f => held.includes(f)), [], "held scene art");
  const artLessons = files.filter(f => /^site\/data\/learn\/art\/[^/]+\.json$/.test(f)).map(f => f.split("/").pop().replace(/\.json$/, ""));
  const scoped = p => { const m = /^site\/media\/learn\/([^/]+)\/([^/]+\.webp)$/i.exec(p); return !!m && (artLessons.includes(m[1]) || /^u\d-c\d{2,3}-/i.test(m[2])); };
  assert.ok(files.filter(scoped).length >= ok.size, "every approved scene is in the tree");
  for (const f of files.filter(scoped)) {
    const s = ok.get(f); assert.ok(s, f + ": not an approved scene"); const b = readFileSync(join(ROOT, f));
    assert.equal(b.length, s.bytes, f); assert.equal(createHash("sha256").update(b).digest("hex"), s.sha256, f);
  }
});

// Dec 14, 2026 (Mr. Bennett): copying draft artwork into another folder (or renaming it) must not bypass publication
// approval. Draft images are identified by the SHA-256 of their exact bytes, not by path:
//   - Module 1 art-slot files (data/art-slots.json) unless the register or the slot is approved;
//   - Duke candidate files not marked reviewed (data/companion.json);
//   - lesson scene art in a non-approved art file, and every held scene (data/learn/art/*.json);
//   - the SIOP pilot's own art (media/siop-visual/), which has no publication approval.
// Any image anywhere under site/ with the same bytes as a draft image, at another path, needs its own placement record in
// data/art-placements.json with status "instructor-approved" (Mr. Bennett's term, Dec 14) and a recorded approval. Every file in a design-system placement folder
// (media/phase*/) must be recorded there too, whatever its source. Records must match their file (and source) byte for byte.
test("artwork placements: a copy of draft art, or new design-system art, needs its own recorded approval", () => {
  const IMG = /\.(webp|png|jpe?g|gif|avif|svg)$/i;
  const sha = p => createHash("sha256").update(readFileSync(join(ROOT, p))).digest("hex");
  const rd = p => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
  const problemsEarly = [];
  const draft = new Map(), addDraft = (p, why) => { if (files.includes(p)) { const h = sha(p); if (!draft.has(h)) draft.set(h, { home: new Set(), why }); draft.get(h).home.add(p); } };
  if (files.includes("site/data/art-slots.json")) {
    const S = rd("site/data/art-slots.json");
    for (const s of S.slots || []) if (S.status !== "approved" && s.status !== "approved" && s.file)
      for (const w of s.widths || []) addDraft("site/" + s.file + "-" + w + ".webp", "draft art slot " + s.id);
  }
  if (files.includes("site/data/companion.json")) for (const [k, a] of Object.entries(rd("site/data/companion.json").art || {}))
    if (a && a.reviewed !== true) for (const v of Object.values(a.candidate || {})) if (typeof v === "string" && IMG.test(v)) addDraft("site/" + v, "unreviewed Duke " + k);
  for (const p of files.filter(f => /^site\/data\/learn\/art\/[^/]+\.json$/.test(f))) {
    const d = rd(p);
    if (d.status !== "approved") for (const [k, s] of Object.entries(Object.assign({}, d.scenes, d.complete))) if (k !== "$comment" && s && s.src) addDraft("site/" + s.src, p + " " + k);
    for (const s of Object.values(d.held || {})) if (s && s.src) addDraft("site/" + s.src, "held scene");
  }
  for (const p of files.filter(f => f.startsWith("site/media/siop-visual/") && IMG.test(f))) addDraft(p, "SIOP pilot art (pilot only)");
  const PF = "site/data/art-placements.json", rec = new Map(), FOLDERS = [];
  if (files.includes(PF)) { const P = rd(PF); for (const r of P.placements || []) rec.set("site/" + r.file, r);
    // Dec 14 (Mr. Bennett): new or transformed design art lives ONLY in registered design-art folders (under media/).
    for (const f of P.designArtFolders || []) { if (/^media\/[a-z0-9][a-z0-9._-]*\/$/.test(f)) FOLDERS.push("site/" + f); else problemsEarly.push("design-art folder must be media/<name>/: " + f); } }
  const inFolder = p => FOLDERS.some(f => p.startsWith(f));
  const problems = problemsEarly;
  const cleared = r => r && r.status === "instructor-approved" && r.approval && r.approval.by && /^\d{4}-\d{2}-\d{2}$/.test(r.approval.date || "") && r.approval.scope && r.approval.statement;   // Dec 14: "Instructor Approved" for the stated placement
  // Dec 14 (Phase 1.1): a new folder name must not escape the guard either. Every image that is new or changed since the
  // recorded inventory (tests/media-baseline.json) needs a placement record, unless an existing registry already approves it.
  const MB = files.includes("tests/media-baseline.json") ? rd("tests/media-baseline.json").images : null;
  const approvedElsewhere = new Set(Object.keys(PORTRAITS).filter(portraitOk));
  if (files.includes("site/data/companion.json")) for (const a of Object.values(rd("site/data/companion.json").art || {})) if (a && a.reviewed === true && a.src) approvedElsewhere.add("site/" + a.src);
  for (const p of files.filter(f => /^site\/data\/learn\/art\/[^/]+\.json$/.test(f))) { const d = rd(p); if (d.status === "approved") for (const [k, s] of Object.entries(Object.assign({}, d.scenes, d.complete))) if (k !== "$comment" && s && s.src) approvedElsewhere.add("site/" + s.src); }
  for (const p of files.filter(f => f.startsWith("site/") && IMG.test(f))) {
    const placementFolder = inFolder(p) || /^site\/media\/phase[0-9][0-9.]*\//.test(p), h = sha(p), d = draft.get(h);
    const copy = d && !d.home.has(p);
    const fresh = !!MB && MB[p] !== h && !approvedElsewhere.has(p);   // new or changed, and not approved by another registry
    if (!copy && !placementFolder && !fresh) continue;
    // new, transformed (resized / re-encoded) or copied art outside a registered design-art folder fails even with a record
    if ((fresh || copy) && !inFolder(p)) { problems.push(p + ": " + (copy ? "copy of " + [...d.home][0] + " (" + d.why + ")" : "new or changed image") + " outside the registered design-art folders (" + FOLDERS.map(f => f.slice(5)).join(", ") + ")"); continue; }
    const r = rec.get(p);
    if (!r) { problems.push(p + (copy ? ": copy of " + [...d.home][0] + " (" + d.why + ")" : fresh && !placementFolder ? ": new or changed since the recorded image inventory" : "") + ": no placement record"); continue; }
    if (r.sha256 !== h) { problems.push(p + ": placement record does not match the file"); continue; }
    if (r.source && (!files.includes("site/" + r.source) || sha("site/" + r.source) !== h)) { problems.push(p + ": does not match its recorded source " + r.source); continue; }
    if (r.status === "instructor-approved" && !cleared(r)) problems.push(p + ": approval record incomplete (needs by, date YYYY-MM-DD, scope and statement)");
    else if (cleared(r) && r.release === "none") problems.push(p + ": Instructor Approved for private work only (" + r.approval.scope + "); not cleared for release");
    // Dec 14, 20:44 (Mr. Bennett): preview-only clearance. "public-preview" needs its own complete releaseApproval record and
    // passes only on the preview target; a stable or official release stays blocked. Any other release value fails.
    else if (cleared(r) && r.release === "public-preview" && !cleared({ status: "instructor-approved", approval: r.releaseApproval })) problems.push(p + ": public-preview clearance record incomplete (needs by, date, scope and statement)");
    else if (cleared(r) && r.release === "public-preview" && A.target !== "preview") problems.push(p + ": cleared for the public development preview only; not for a stable or official release");
    else if (cleared(r) && r.release !== undefined && r.release !== "public-preview") problems.push(p + ": unknown release value " + JSON.stringify(r.release));
    else if (!cleared(r)) problems.push(p + ": placement " + (r.status || "unrecorded") + (copy ? " (copy of " + d.why + ")" : "") + ", awaiting instructor approval");
  }
  for (const [p] of rec) { if (!files.includes(p)) problems.push(p + ": recorded placement has no file"); if (!inFolder(p)) problems.push(p + ": a placement record must point into a registered design-art folder"); }
  assert.deepEqual(problems, [], "artwork placements awaiting approval or not recorded");
});

// Dec 14, 2026 (Mr. Bennett): interface-wording approval register for design-system areas (data/interface-copy.json),
// consistent with the artwork register and the reviewBasis records of instructional content. Every registered string
// must appear verbatim in its file as the same English/Spanish pair; English needs an instructor approval; Spanish may
// not ship in a release until its approval covers release or fluent review is done; a stable release needs fluent review.
test("interface wording: registered design-system strings match the code and carry their approvals", () => {
  const F = "site/data/interface-copy.json"; if (!files.includes(F)) return;
  const R = JSON.parse(readFileSync(join(ROOT, F), "utf8")), bad = [], seen = new Set();
  const ok = a => a && a.by && /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") && a.scope && a.statement;
  const lit = s => JSON.stringify(s);
  for (const s of R.strings || []) {
    if (!s.id || seen.has(s.id)) { bad.push((s.id || "?") + ": missing or duplicate id"); continue; } seen.add(s.id);
    const src = files.includes("site/" + s.file) ? readFileSync(join(ROOT, "site/" + s.file), "utf8") : null;
    if (!src) { bad.push(s.id + ": file not found " + s.file); continue; }
    const pair = s.form === "Lx" ? "Lx(" + lit(s.en) + ", " + lit(s.es) + ")" : s.form === "ternary" ? lit(s.es) + " : " + lit(s.en) : null;
    if (!pair || !src.includes(pair)) bad.push(s.id + ": the English/Spanish pair is not in " + s.file + " exactly as registered");
    if (!(s.status && s.status.en === "instructor-approved" && ok(s.approval && s.approval.en))) bad.push(s.id + ": English " + ((s.status || {}).en || "unrecorded") + ", awaiting instructor approval");
    if (!(s.status && s.status.es === "instructor-approved" && ok(s.approval && s.approval.es))) bad.push(s.id + ": Spanish " + ((s.status || {}).es || "unrecorded") + ", awaiting instructor approval");
    const fluent = /^done/.test(s.fluentSpanish || "");
    if (A.target !== "preview" && !fluent) bad.push(s.id + ": fluent Spanish review is still pending; not for a stable release");
    if (!fluent && (s.release || {}).es === "public-preview" && !ok(((s.releaseApproval || {}).es))) bad.push(s.id + ": Spanish public-preview clearance record incomplete (needs by, date, scope and statement)");
    if (!fluent && !((s.release || {}).es === "public-preview")) bad.push(s.id + ": Spanish not cleared for release (approved scope: " + ((((s.approval || {}).es || {}).scope) || "none") + ")");
  }
  assert.deepEqual(bad, [], "interface wording awaiting approval or clearance");
});

// Dec 16, 2026 (Steven Bennett, standing rule, relayed by ChatGPT): every required submission goes straight into Canvas →
// Modules → Speaking Lab → the matching numbered assignment. No intermediate Google assignment and no grouped checkpoint
// turn-in may come back in any student-facing text (code or data, English or Spanish).
test("Canvas submission: no Google-assignment or grouped checkpoint turn-in directions", () => {
  const BAD = [/paste (it|this code|your code|each code)[^."]{0,40}Google/i, /Google assignment your teacher/i, /tarea de Google/i, /(copy|copia) of a Google assignment/i,
    /codes together into/i, /pega juntos/i, /checkpoint's codes/i];
  const hits = [];
  for (const p of files.filter(f => /^site\/(js\/[^/]+\.js|data\/.+\.json|index\.html)$/.test(f))) {
    const t = readFileSync(join(ROOT, p), "utf8");
    for (const re of BAD) { const m = re.exec(t); if (m) hits.push(p + ": " + m[0]); }
  }
  assert.deepEqual(hits, []);
});

import {reflectionReady,lockerGoal,guided,shared,standalone,players} from '../tools/preview/prepare-preview.mjs';
const read=p=>readFileSync(new URL('../site/'+p,import.meta.url),'utf8');

test('Locker goal is bilingual, specific and independent of the day goal',()=>{
 const goal=lockerGoal('w01d1',{id:'u1-symbols-and-meaning'});
 assert.equal(goal.check.options.filter(o=>o.correct).length,1);
 for(const lang of ['en','es']){
   assert.ok(goal.data.objectives.learn[lang] && goal.data.objectives.lang[lang]);
   assert.match(goal.check.prompt[lang],/Virtual Locker|casillero virtual/);
   for(const o of goal.check.options) assert.ok(o.feedback[lang] && o.text[lang]);
 }
 const s=guided(read('js/learn.js'));
 new Function(s);
 assert.ok(s.includes('checks:[locker.check]'));
});
test('Reflection requirements cover embedded lessons and brief multilingual responses',()=>{
 for(const s of [undefined,'','x','  é ','___','My idea ___','!!!','xxx xxx','123'])assert.equal(reflectionReady(s),false);
 for(const s of ['I paused.','Más pausas.','停顿','قرأت ببطء'])assert.equal(reflectionReady(s),true);
 for(const p of players){
   const html=standalone(p,read(p));
   const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.includes('function reflectionReady'));
   assert.ok(scripts.length,p);
   for(const script of scripts)new Function(script);
 }
});
test('Every shared lesson separates feedback, reflection and practice credit',()=>{
 const source=shared(read('js/lesson79.js'));
 new Function(source);
 const start=source.indexOf('const catalog='),end=source.indexOf('const caseBuild=');
 assert.ok(start>=0 && end>start);
 const {catalog,generate}=new Function('w',source.slice(start,end)+';return {catalog,generate}')({SLCardChecks:{code:(id,r)=>({id,...r})}});
 assert.ok(Object.keys(catalog).length>=45);
 for(const c of Object.values(catalog)){
   assert.equal(c.qs.length,2);
   for(const [prompt,choices,key,why] of c.qs)for(const l of [0,1]){
     assert.ok(prompt[l] && choices[l][key] && why[l],c.num);
     assert.doesNotMatch(why[l],/^\s*¡?(?:Yes|Sí|Correct|Correcto)[.! ,]/i,c.num);
   }
   const state={tried:true,cases:Object.fromEntries((c.cases||[]).map(n=>[n,true])),a:c.qs.map(q=>q[2]),text:'I paused.'};
   for(const text of ['','x','I ___'])assert.equal(generate(c,{...state,text}),false,c.num);
   assert.equal(generate(c,{...state,a:[0]}),false);
   if(c.cases)assert.equal(generate(c,{...state,cases:{}}),false);
   for(let right=0;right<=2;right++){
     const student={...state,a:c.qs.map((q,i)=>i<right?q[2]:(q[2]+1)%q[1][0].length)};
     assert.equal(generate(c,student),true,c.num);
     assert.equal(student.code.right,right);
   }
 }
});
