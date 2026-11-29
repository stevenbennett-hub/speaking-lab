// C8 (Nov 25, 2026): Extended Learning (ChatGPT's five draft Special Occasion lessons, independent of the semester
// curriculum), the C6/C7 review decisions Mr. Bennett authorized (Spanish terms, college narrative time, short-week
// protection, the read-only Schedule Health report), and the extended-catalog production blocker ChatGPT found.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { C, S, ROOT, SITE, LEARN_DIR, readJson, context, lessons, units, lessonFiles, c9v } from "./tools/learn-lib.mjs";
import { buildProduction, verifyArtifact } from "./tools/learn-prod-filter.mjs";

const X_IDS = ["x-occasion-match", "x-occasion-introduce", "x-occasion-toast", "x-occasion-awards", "x-occasion-farewell"];
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const LS = Object.fromEntries(X_IDS.map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const learnSrc = readFileSync(join(SITE, "js/learn.js"), "utf8");

test("C8 integrated by id as drafts: five x- lessons with an area (no unit), catalog by order, validator clean, 27 visuals as delivered", () => {
  assert.deepEqual(manifest.extended.areas.map(a => a.id), ["special-occasion"]);
  assert.deepEqual(manifest.extended.lessons.map(e => [e.lesson, e.area, e.order]), X_IDS.map((id, i) => [id, "special-occasion", i + 1]));
  for (const e of manifest.extended.lessons) for (const f of ["key", "date", "unit", "kind", "due", "points"]) assert.ok(!(f in e), e.lesson + ": no " + f);
  assert.ok(!manifest.placements.some(p => /^x-/.test(p.lesson)), "never placed on a planned day");
  assert.deepEqual(C.validateManifest(manifest, context({})).errors, []);
  for (const id of X_IDS) {
    const L = LS[id];
    assert.equal(L.status, "draft"); assert.deepEqual(L.review, { en: "draft", es: "draft" }); assert.equal(L.version, c9v(id, "0.1.0"));   // Updated (C10.11, Nov 28): the practice illustration bumps each lesson by one patch version (c9v counts applied specs)
    assert.equal(L.alignment.area, "special-occasion"); assert.ok(!("unit" in L.alignment), id + ": no unit 7");
    const v = C.validateLesson(L, context({ file: id })); assert.deepEqual([v.errors, v.warnings], [[], []], id);
    assert.ok(!(id in OC.days) && !Object.values(OC.days).some(d => JSON.stringify(d).includes(id)), id + ": no objective checks");
  }
  const sums = readFileSync(join(ROOT, "docs/learn/visuals/x-occasion-visual-integrity.sha256"), "utf8").trim().split("\n").map(l => l.split(/\s+/));
  assert.equal(sums.length, 27);
  for (const [h, f] of sums) assert.equal(createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex"), h, f + " is as delivered");
  assert.equal(lessonFiles().length, 52, "47 core concept lessons + 5 Extended Learning lessons");
});

test("C8 schema: x- ids need an area and never a unit; core ids the reverse; the catalog has no keys, dates or duplicates", () => {
  const L = JSON.parse(JSON.stringify(LS["x-occasion-toast"])), errs = x => C.validateLesson(x, context({ file: x.id })).errors.join(" | ");
  assert.match(errs(Object.assign({}, L, { alignment: Object.assign({}, L.alignment, { unit: 7 }) })), /alignment\.unit: an Extended Learning lesson has an area, never a unit/);
  assert.match(errs(Object.assign({}, L, { alignment: Object.assign({}, L.alignment, { area: "nowhere" }) })), /"nowhere" is not an area/);
  const core = readJson(join(LEARN_DIR, "u5-narrative-arc.json"));
  assert.match(errs(Object.assign({}, core, { alignment: Object.assign({}, core.alignment, { area: "special-occasion" }) })), /a core lesson has a unit, never an area/);
  const bad = JSON.parse(JSON.stringify(manifest)), M = x => C.validateManifest(x, context({})).errors.join(" | ");
  bad.placements.push({ lesson: "x-occasion-toast", key: "w16d5", kind: "initial", order: 1 });
  assert.match(M(bad), /Extended Learning \(x-\) lessons are never placed on a planned day/);
  const cat = f => { const m = JSON.parse(JSON.stringify(manifest)); f(m.extended); return M(m); };
  assert.match(cat(x => { x.lessons[0].key = "w01d1"; }), /no key/);
  assert.match(cat(x => { x.lessons[0].date = "2027-01-05"; }), /no date/);
  assert.match(cat(x => { x.lessons.push(Object.assign({}, x.lessons[0], { order: 9 })); }), /duplicate entry x-occasion-match/);
  assert.match(cat(x => { x.lessons[1].order = 1; }), /share order 1/);
  assert.match(cat(x => { x.lessons[0].area = "missing"; }), /is not one of extended\.areas/);
  assert.match(cat(x => { x.lessons.push({ lesson: "x-occasion-absent", area: "special-occasion", order: 8 }); }), /x-occasion-absent\.json does not exist/);
  assert.match(cat(x => { x.lessons[0].order = 0; }), /order: 1–99/);
  assert.match(cat(x => { x.areas.push({ id: "special-occasion", order: 2, title: { en: "a" }, summary: { en: "b" } }); }), /duplicate area/);
});

test("C8 course separation: no x- lesson in meetings, objective checks, stages or the checklist; progress is <id>@extended only", () => {
  for (const k of Object.keys(lessons)) assert.ok(!C.placementsFor([k], manifest).some(p => /^x-/.test(p.lesson)), k);
  const cat = C.extendedCatalog(manifest, id => id !== "x-occasion-toast");
  assert.deepEqual(cat.map(a => a.lessons.map(l => l.placement)), [["x-occasion-match@extended", "x-occasion-introduce@extended", "x-occasion-awards@extended", "x-occasion-farewell@extended"]]);
  assert.deepEqual(C.extendedCatalog(manifest, () => false), [], "an area with no visible lesson is left out");
  const P = C.readProgress({ v: 1, placements: { "x-occasion-toast@extended": { viewed: "2026-11-25", finished: null, attempted: ["decision"], correct: [] }, "x-occasion-toast@w01d1": { viewed: "2026-11-25" }, "u1-speech-anxiety@w01d4": { viewed: "2026-11-25" } }, days: {} });
  assert.deepEqual(Object.keys(P.placements).sort(), ["u1-speech-anxiety@w01d4", "x-occasion-toast@extended"], "no calendar key for enrichment");
  assert.match(learnSrc, /if \(EXT_ID_RE\.test\(L\.id\)\) return L\.id \+ "@extended"/, "the renderer records to the fixed placement");
  // Today's Lesson, objective checks, the checklist and Quick Teach all start from placementsFor(keys): x- lessons can't enter.
  for (const f of ["checklist.js", "calendar.js", "playbook.js", "teacher.js"]) assert.doesNotMatch(readFileSync(join(SITE, "js", f), "utf8"), /x-occasion|@extended|SLLearn\.extended|extendedCatalog/, f);
  // No due, missing, late, points or grade wording in the catalog or the lessons' student text.
  const ui = learnSrc.slice(learnSrc.indexOf("C8: Extended Learning (optional enrichment"), learnSrc.indexOf('X.addRoute("extended"'));
  assert.doesNotMatch(ui.replace(/nothing here is due, graded or required|nada aquí tiene fecha de entrega, calificación ni es obligatorio|not graded|sin calificación|nothing is due, graded or required/g, ""), /\b(due|overdue|late|missing|points|grade[ds]?)\b/i);
  assert.match(ui, /no class period, semester or date is needed/);
});

test("C8 narration: x- ids parse; 172 Extended Learning scripts (86 per language) in the regenerated inventory; nothing recorded", () => {
  assert.deepEqual(C.parseNarrationId("concept:x-occasion-toast:c03"), { ns: "concept", a: "x-occasion-toast", b: "c03", c: null });
  assert.deepEqual(C.parseNarrationId("check:x-occasion-toast:decision:explain"), { ns: "check", a: "x-occasion-toast", b: "decision", c: ":explain" });
  const rows = readFileSync(join(ROOT, "docs/learn/narration/narration-inventory.csv"), "utf8").trim().split("\n").slice(1).filter(r => /:x-occasion-/.test(r));
  assert.equal(rows.length, 172); assert.equal(rows.filter(r => r.split(",")[1] === '"en"').length, 86);
  assert.deepEqual(readJson(join(SITE, "data/narration.json")).items, {});
  assert.ok(!existsSync(join(SITE, "media/narration")) || !readdirSync(join(SITE, "media/narration"), { recursive: true }).some(f => /x-occasion/.test(String(f))));
});

/* ---------- production: the release blocker ---------- */
const tmpSite = () => { const dir = mkdtempSync(join(tmpdir(), "c8-")); cpSync(SITE, join(dir, "site"), { recursive: true }); return dir; };
test("C8 production (release blocker): all five draft entries, the empty area, lessons and media are left out; the artifact is verified independently", () => {
  const dir = mkdtempSync(join(tmpdir(), "c8-prod-")), out = join(dir, "_site");
  const { report, problems } = buildProduction(SITE, out);
  assert.deepEqual(problems, []);
  assert.deepEqual(report.extended, [...X_IDS.map(id => id + "@extended"), "area special-occasion"]);
  const M = readJson(join(out, "data/learn/index.json"));
  assert.equal(M.extended, undefined, "no extended section survives with only drafts");
  for (const id of X_IDS) { assert.ok(!existsSync(join(out, "data/learn", id + ".json"))); assert.ok(!existsSync(join(out, "media/learn", id))); assert.ok(existsSync(join(LEARN_DIR, id + ".json")), "the repository keeps it"); }
  // The direct route #/concept/<id> finds no file in production, so it shows "Coming soon" (api.lesson → null).
  assert.match(learnSrc, /a\.kind === "extended" \? Lx\("This Extended Learning lesson is being prepared\."/);
  // The old filter's gap: an artifact that still lists draft entries fails verification (not only the filter's exit status).
  const M2 = Object.assign({}, M, { extended: manifest.extended }); writeFileSync(join(out, "data/learn/index.json"), JSON.stringify(M2));
  const bad = verifyArtifact(out).join("\n");
  for (const id of X_IDS) assert.match(bad, new RegExp(`extended catalog entry ${id} points at content that is not approved`));
  assert.match(bad, /extended area special-occasion has no approved lesson/);
  rmSync(dir, { recursive: true, force: true });
});

test("C8 production, mixed fixture (synthetic lesson only; no supplied lesson is approved): only eligible entries, areas and media are kept; malformed references fail", () => {
  const dir = tmpSite(), src = join(dir, "site"), out = join(dir, "_site");
  // A synthetic approved lesson in a second area, made from a copy in the temporary folder.
  const L = JSON.parse(readFileSync(join(src, "data/learn/x-occasion-toast.json"), "utf8"));
  Object.assign(L, { id: "x-fixture-approved", status: "approved", review: { en: "approved", es: "approved" } });
  L.alignment.area = "fixture-area";
  const ser = JSON.stringify(L).replace(/media\/learn\/x-occasion-toast\//g, "media/learn/x-fixture-approved/");
  writeFileSync(join(src, "data/learn/x-fixture-approved.json"), ser);
  cpSync(join(src, "media/learn/x-occasion-toast"), join(src, "media/learn/x-fixture-approved"), { recursive: true });
  const M = JSON.parse(readFileSync(join(src, "data/learn/index.json"), "utf8"));
  M.extended.areas.push({ id: "fixture-area", order: 2, title: { en: "Fixture", es: "Prueba" }, summary: { en: "Synthetic.", es: "Sintético." } });
  M.extended.lessons.push({ lesson: "x-fixture-approved", area: "fixture-area", order: 1 }, { lesson: "x-fixture-awaiting", area: "special-occasion", order: 9, awaiting: true });
  writeFileSync(join(src, "data/learn/index.json"), JSON.stringify(M, null, 2));
  assert.equal(C.validateLesson(JSON.parse(ser), Object.assign(context({ file: "x-fixture-approved" }), { areas: { "fixture-area": true }, mediaExists: p => existsSync(join(src, p)) })).errors.length, 0, "the synthetic lesson really is approvable");
  const { report, problems } = buildProduction(src, out);
  assert.deepEqual(problems, []);
  const P = readJson(join(out, "data/learn/index.json")).extended;
  assert.deepEqual(P.areas.map(a => a.id), ["fixture-area"], "the draft-only area is removed");
  assert.deepEqual(P.lessons, [{ lesson: "x-fixture-approved", area: "fixture-area", order: 1 }], "drafts and the awaiting entry are removed");
  assert.ok(report.extended.includes("x-fixture-awaiting@extended") && report.extended.includes("area special-occasion"));
  assert.ok(existsSync(join(out, "data/learn/x-fixture-approved.json")) && existsSync(join(out, "media/learn/x-fixture-approved/occasion-scene.svg")));
  assert.ok(!existsSync(join(out, "media/learn/x-occasion-toast")));
  // Malformed references in an artifact fail verification.
  const cat = readJson(join(out, "data/learn/index.json"));
  const tryCat = (f, re) => { const m = JSON.parse(JSON.stringify(cat)); f(m.extended); writeFileSync(join(out, "data/learn/index.json"), JSON.stringify(m)); assert.match(verifyArtifact(out).join("\n"), re); };
  tryCat(x => { x.lessons.push({ lesson: "x-fixture-missing", area: "fixture-area", order: 2 }); }, /x-fixture-missing points at content that is not approved/);
  tryCat(x => { x.lessons[0].area = "gone"; }, /names a missing area gone/);
  tryCat(x => { x.lessons = []; }, /fixture-area has no approved lesson|is approved but not in the extended catalog/);
  tryCat(x => { x.lessons[0].key = "w01d1"; }, /no key/);
  rmSync(dir, { recursive: true, force: true });
});

test("authorized Spanish terms (I-37): every daily objective, lesson objective and check uses \"esquema de exposición\" and \"público\"; revisions unchanged", () => {
  const es = JSON.stringify(Object.values(lessons).map(d => ["learn", "lang", "col", "success"].map(f => d[f] && d[f].es)));
  assert.doesNotMatch(es, /audiencia|esquema para hablar/);
  for (const f of readdirSync(LEARN_DIR).filter(f => f.endsWith(".json"))) assert.doesNotMatch(readFileSync(join(LEARN_DIR, f), "utf8"), /esquema para hablar|"es": "[^"]*\baudiencia\b/, f);
  for (const [k, e] of Object.entries(OC.days)) assert.equal(e.objectivesRev, C.objectivesRev(lessons[k]), k + ": English objectives unchanged, so the checks stay current");
  assert.match(lessons.w03d1.learn.es, /quién forma mi público/); assert.match(lessons.w08d2.success.es[1], /un público respetuoso/);
  assert.match(readFileSync(join(ROOT, "docs/learn/TERMINOLOGY.md"), "utf8"), /speaking outline \| \*\*esquema de exposición\*\*/);
});

test("authorized college narrative time (I-41): 4–6 minutes for college, 3–5 for high school, everywhere it is stated", () => {
  const u5 = units.units.find(u => u.id === 5);
  assert.deepEqual([u5.assign.hs.meta[0], u5.assign.col.meta[0]], ["3–5 minutes", "4–6 minutes"]);
  assert.match(lessons.w11d5.col.en, /4–6 minute/);
  const c04 = readJson(join(LEARN_DIR, "u5-narrative-rehearsal.json")).cards.find(c => c.id === "c04");
  assert.match(c04.body.en[0], /college narrative speeches are 4–6 minutes\./); assert.match(c04.body.es[0], /de 4 a 6 minutos/);
  const page = readFileSync(join(SITE, "index.html"), "utf8");
  assert.match(page, /Plan a 4–6 minute personal narrative\./); assert.doesNotMatch(page, /Plan a 3–5 minute personal narrative/);
});

/* ---------- short-week protection and Schedule Health ---------- */
const H = (() => { const c = {}; vm.runInNewContext(readFileSync(join(SITE, "js/health.js"), "utf8"), c); return c.SLHealth; })();
const page = readFileSync(join(SITE, "index.html"), "utf8");
const wpSrc = (() => { const i = page.indexOf("function weekPlan("); let d = 0, j = page.indexOf("{", i); for (; j < page.length; j++) { if (page[j] === "{") d++; else if (page[j] === "}" && --d === 0) break; } return page.slice(i, j + 1); })();
const learnAll = Object.fromEntries(lessonFiles().map(f => [f.slice(0, -5), readJson(join(LEARN_DIR, f))]));
const report = H.build({ S, cal: readJson(join(SITE, "data/calendar-2026-27.json")), overrides: readJson(join(SITE, "data/overrides.json")), pacing: readJson(join(SITE, "data/pacing.json")),
  lessons, units: units.units, manifest, learn: learnAll, checksFor: (k, p) => C.objectiveChecksFor(k, OC, lessons, p, { teacher: true }), weekPlanSrc: wpSrc, planning: { size: { "fall-odd": 28 }, perSpeaker: { hs: 4, col: 5 } } });
const combo = (k, p) => JSON.parse(JSON.stringify(report.combos.find(c => c.key === k && c.path === p)));

test("short-week protection (authorized): optional fallbacks for the three folded lessons; essential recovery on Sep 16; nothing required, no checks", () => {
  assert.deepEqual(manifest.placements.filter(p => p.ifFolded).map(p => [p.lesson, p.ifFolded]), [["u3-challenges-legacy", { "spring odd": "w07d1" }], ["u3-true-stories", { "spring odd": "w07d1" }], ["u4-demo-rehearsal", { "fall odd": "w09d5" }]]);
  assert.deepEqual([lessons.w04d4.kind, lessons.w04d4.ifFolded, lessons.w04d5.ifFolded], ["essential", { "fall odd": "w05d4" }, { "fall odd": "w05d4" }]);
  const folded = new Set(["w06d4", "w06d5"]), fb = C.fallbacksFor(["w07d1", "w07d2", "w07d3"], manifest, "spring odd", k => folded.has(k));
  assert.deepEqual(fb.map(p => [p.id, p.fallback]), [["u3-challenges-legacy@w06d4", "w06d4"], ["u3-true-stories@w06d5", "w06d5"]], "same placement id, so the same practice record");
  assert.deepEqual(C.fallbacksFor(["w07d1"], manifest, "spring even", () => true), [], "other groups are unaffected");
  assert.deepEqual(C.fallbacksFor(["w07d1"], manifest, "spring odd", () => false), [], "only when the day really folds");
  const st = C.stages({ journal: true, concepts: [{ id: "a@w07d1", minutes: 9 }, { id: "u3-true-stories@w06d5", minutes: 7, fallback: "w06d5" }] });
  const t = C.meetingTiming(st, 90);
  assert.equal(t.known, 19, "the optional review is never counted as required class time"); assert.equal(t.optional, 7);
  assert.equal(st.find(s => s.placement === "u3-true-stories@w06d5").expect.en.startsWith("Optional, from a short week"), true);
  // Objective checks come from the meeting's own keys only (no check for the fallback's day).
  assert.ok(!C.objectiveChecksFor(["w07d1", "w07d2", "w07d3"], OC, lessons, "hs", { teacher: true }).some(c => c.day === "w06d4" || c.day === "w06d5"));
  const stu = readFileSync(join(SITE, "js/student.js"), "utf8");
  assert.match(stu, /L\("Also today \(short week\): ", "También hoy \(semana corta\): "\)/);
  // Validation: a fallback must be another planned day, never a speech day; a recovery needs a real key.
  const bad = JSON.parse(JSON.stringify(manifest)); bad.placements[0].ifFolded = { "spring odd": "w08d1", "winter odd": "w07d1" };
  assert.match(C.validateManifest(bad, context({})).errors.join(" "), /w08d1 is a speech day.*"winter odd" must be one of|"winter odd" must be one of.*w08d1 is a speech day/);
  const M = (() => { const c = { window: {} }; c.window = c; vm.runInNewContext(readFileSync(join(SITE, "js/manage.js"), "utf8"), c); return c.SLManage; })();
  const D = { lessons: JSON.parse(JSON.stringify(readJson(join(SITE, "data/lessons.json")))), journals: readJson(join(SITE, "data/journals.json")), overrides: readJson(join(SITE, "data/overrides.json")), units, studios: readJson(join(SITE, "data/studios.json")) };
  assert.equal(JSON.stringify(M.validate(D).errors.filter(e => e.file === "lessons")), "[]", "the published lessons.json is valid");
  D.lessons.days.w04d4.ifFolded = { "fall odd": "w99d9" }; D.lessons.days.w04d5.kind = "urgent";
  const errs = M.validate(D).errors.map(e => e.msg).join(" | ");
  assert.match(errs, /short-week recovery for fall odd: "w99d9" is not a planned day/); assert.match(errs, /kind must be one of flexible, essential, performance/);
});

test("Schedule Health (authorized, read-only): finds every fold, missed checkpoint, lost speech time and heavy class, and recommends without changing anything", () => {
  const fo = combo("fall odd", "hs");
  assert.deepEqual(fo.folded.map(f => f.key), ["w04d4", "w04d5", "w10d1", "w10d5"]);
  assert.deepEqual(fo.checkpoints.map(f => [f.key, f.recovery && f.recovery.date]), [["w04d4", "2026-09-16"], ["w04d5", "2026-09-16"], ["w10d1", null]]);
  assert.deepEqual(fo.concepts.map(c => [c.lesson, c.fallback.date]), [["u4-demo-rehearsal", "2026-10-15"]]);
  const sp = fo.speech.find(s => s.unit === 4);
  assert.deepEqual([sp.classes, sp.lost, sp.reduced, sp.makeup.date, sp.slots, sp.size, sp.fits], [["2026-10-19"], ["w10d5"], true, "2026-10-26", 20, 28, false]);
  assert.deepEqual(combo("fall odd", "col").folded.map(f => f.key), ["w04d4", "w04d5", "w10d4", "w10d5"], "college folds differ");
  const so = combo("spring odd", "hs");
  assert.deepEqual(so.concepts.map(c => [c.lesson, c.fallback.date]), [["u3-challenges-legacy", "2027-02-17"], ["u3-true-stories", "2027-02-17"]]);
  assert.deepEqual(combo("spring even", "hs").speech.find(s => s.unit === 5).lost, ["w12d4"]);
  assert.deepEqual(combo("fall even", "hs").folded, [], "fall even never folds");
  // Heavy classes: the combined w13d1–w13d3 class (I-39).
  assert.deepEqual(combo("fall even", "hs").heavy.map(m => [m.date, m.known]), [["2026-11-10", 49]]);
  assert.deepEqual(combo("fall even", "col").heavy.map(m => [m.date, m.known]), [["2026-09-15", 47], ["2026-11-10", 58]]);
  // Every recommendation is advice; kinds not set by Mr. Bennett are marked as suggestions.
  assert.ok(fo.folded.find(f => f.key === "w10d5").kindSet === false && fo.folded.find(f => f.key === "w04d4").kindSet === true);
  assert.ok(fo.recommendations.some(r => r.type === "performance" && /Nothing is changed automatically/.test(r.en)));
  assert.ok(report.combos.flatMap(c => c.recommendations).filter(r => r.type === "heavy").every(r => /replace the matching explanation in the agenda rather than add to it/.test(r.en)));
  // Read-only: health.js stores, sends and writes nothing.
  const src = readFileSync(join(SITE, "js/health.js"), "utf8");
  assert.doesNotMatch(src, /setItem|removeItem|fetch\(|XMLHttpRequest|sendBeacon|indexedDB|document\.cookie/);
  assert.match(readFileSync(join(SITE, "js/teacher.js"), "utf8"), /\["health", L\("Schedule health", "Salud del horario"\)\]/);
});
