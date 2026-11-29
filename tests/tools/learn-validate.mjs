#!/usr/bin/env node
// Validate concept lessons and their data before they are committed (CONTENT_SCHEMA.md).
//
//   node tests/tools/learn-validate.mjs                    everything in site/data/learn, data/narration.json and docs/learn/examples
//   node tests/tools/learn-validate.mjs my-lesson.json …   just these files (lesson, manifest, objective checks or narration list)
//   node tests/tools/learn-validate.mjs --schedule [--manifest file]   the dates each placement falls on (fall/spring × odd/even), or "folded"
//   node tests/tools/learn-validate.mjs --scripts [file …] narration scripts as CSV: id, language, path, revision, state, script
//   node tests/tools/learn-validate.mjs --scripts --daily  the same for daily-lesson narration (objectives, journal, steps…)
//   node tests/tools/learn-validate.mjs --production       what a production deploy of site/ would make public
//   node tests/tools/learn-validate.mjs --rev wWWdD        the objectivesRev to write for that day's objective checks
//
// Exit code 1 when there is any error. Warnings never fail; they are for review.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve, relative } from "node:path";
import { C, ROOT, SITE, LEARN_DIR, EXAMPLES, context, narrationData, lessonFiles, readJson, lessons, keyDates, SEMS, GROUPS } from "./learn-lib.mjs";

const args = process.argv.slice(2), flags = new Set(args.filter(a => a.startsWith("--"))), files = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--manifest" && args[i - 1] !== "--rev");
let errors = 0, warnings = 0;
const rel = p => relative(process.cwd(), p) || p;
function show(name, r) {
  errors += r.errors.length; warnings += r.warnings.length;
  console.log(`${r.errors.length ? "✗" : "✓"} ${name}: ${r.errors.length} error(s), ${r.warnings.length} warning(s)`);
  r.errors.forEach(e => console.log("    error   " + e));
  r.warnings.forEach(w => console.log("    warning " + w));
}
const kindOf = j => j && j.placements ? "manifest" : j && j.days && !j.cards ? "objchecks" : j && j.items && !j.cards ? "narration" : "lesson";
function load(abs) {
  try { return { ok: true, data: readJson(abs) }; } catch (e) { return { ok: false, error: e.message }; }
}

if (flags.has("--rev")) {
  const k = args[args.indexOf("--rev") + 1];
  if (!lessons[k]) { console.error(`${k} is not a planned day in lessons.json`); process.exit(1); }
  console.log(C.objectivesRev(lessons[k]));
  process.exit(0);
}

// Gather what to check.
const repoLessons = lessonFiles().map(f => join(LEARN_DIR, f));
const targets = files.length ? files.map(f => resolve(f)) : [
  join(LEARN_DIR, "index.json"), join(LEARN_DIR, "objective-checks.json"), ...repoLessons, join(SITE, "data/narration.json"),
  ...(existsSync(EXAMPLES) ? readdirSync(EXAMPLES).filter(f => f.endsWith(".json")).sort().map(f => join(EXAMPLES, f)) : [])
];
const loaded = targets.map(abs => ({ abs, ...load(abs) }));
const learnAll = {};
for (const x of loaded) if (x.ok && kindOf(x.data) === "lesson" && x.data && typeof x.data.id === "string") learnAll[x.data.id] = x.data;
for (const abs of repoLessons) { const x = load(abs); if (x.ok && x.data.id) learnAll[x.data.id] = learnAll[x.data.id] || x.data; }
const objOf = abs => { const x = load(abs); return x.ok ? x.data : null; };
const isExample = abs => abs.startsWith(EXAMPLES);

if (flags.has("--scripts")) {
  const narration = objOf(join(SITE, "data/narration.json")) || { schema: 1, items: {} };
  const objchecks = objOf(join(LEARN_DIR, "objective-checks.json")) || { schema: 1, days: {} };
  // Without file arguments, the inventory covers the site's lessons only. (Fix, C2.1: the placeholder examples in
  // docs/learn/examples share a lesson id with a real lesson and used to replace it here.)
  const scriptLessons = files.length ? learnAll : Object.fromEntries(repoLessons.map(load).filter(x => x.ok && x.data && x.data.id).map(x => [x.data.id, x.data]));
  const data = narrationData(scriptLessons, objchecks, narration);
  // C10.2: --daily lists the daily-lesson narration instead (objectives, success criteria, agenda, exit, journal prompt,
  // sentence starters, Stand & Share and step descriptions): docs/learn/narration/narration-daily-inventory.csv.
  const daily = flags.has("--daily");
  const ids = daily ? C.dailyNarrationIds(data).concat(Object.keys(narration.items || {}).filter(id => /^(day|journal|stage):/.test(id)))
    : Object.values(scriptLessons).flatMap(L => C.lessonNarrationIds(L))
    .concat(Object.keys(objchecks.days || {}).flatMap(k => (objchecks.days[k].checks || []).map(c => `objcheck:${k}:${c.id}`)))
    .concat(Object.keys(narration.items || {}).filter(id => !/^(day|journal|stage):/.test(id)));
  const q = s => `"${String(s == null ? "" : s).replace(/"/g, '""')}"`;
  const rows = ["id,language,path,revision,state,script"];
  for (const id of [...new Set(ids)]) for (const lg of ["en", "es"]) {
    const a = C.audioState(id, lg, data, {}); if (!a.script) continue;
    rows.push([id, lg, "site/" + a.src, a.rev, a.state === "none" ? "not listed" : a.state, a.script].map(q).join(","));
  }
  // Fix (Unit 1 completion): exiting right after console.log could cut off a large inventory written to a pipe (seen as
  // a rare test failure under load). Write once and exit only after the output is flushed.
  await new Promise(done => process.stdout.write(rows.join("\n") + "\n", done));
  process.exit(0);
}

if (flags.has("--schedule")) {
  const mi = args.indexOf("--manifest"), M = objOf(mi >= 0 ? resolve(args[mi + 1]) : join(LEARN_DIR, "index.json")) || { placements: [] };
  const D = Object.fromEntries(SEMS.flatMap(s => GROUPS.map(g => [`${s} ${g}`, keyDates(s, g)])));
  console.log("Placement dates from the schedule engine (the same planner as Today's Lesson). \"folded\" = that planned day is not taught for that group.");
  for (const p of M.placements || []) {
    console.log(`${p.lesson}@${p.key} (${p.kind}${p.awaiting ? ", awaiting content" : ""})`);
    for (const [name, map] of Object.entries(D)) console.log(`    ${name.padEnd(12)} ${map[p.key] || "folded"}`);
  }
  process.exit(0);
}

if (flags.has("--production")) {
  // GitHub Pages publishes everything in site/. Hidden navigation is not privacy: list what would be public.
  let bad = 0;
  const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  for (const f of walk(SITE).filter(f => /\.(json|js|html|css|vtt|md|txt)$/.test(f))) {
    if (/TEMPORARY PLACEHOLDER|MARCADOR TEMPORAL/.test(readFileSync(f, "utf8"))) { console.log("✗ placeholder text would be public: " + rel(f)); bad++; }
  }
  for (const abs of repoLessons) { const x = load(abs); if (x.ok && x.data.status !== "approved") console.log(`• ${rel(abs)} is ${x.data.status}: hidden from students; left out of the production artifact by the deploy safeguard (tests/tools/learn-prod-filter.mjs), but public in the repository and on the preview.`); }
  const oc = objOf(join(LEARN_DIR, "objective-checks.json"));
  for (const [k, e] of Object.entries((oc && oc.days) || {})) if (e.status !== "approved") console.log(`• objective checks for ${k} are ${e.status}: hidden from students; left out of the production artifact, but public in the repository and on the preview.`);
  console.log(bad ? `${bad} file(s) contain placeholder text.` : "No placeholder text in site/.");
  process.exit(bad ? 1 : 0);
}

// Validate.
const ctx = context();
for (const x of loaded) {
  const name = rel(x.abs);
  if (!x.ok) { show(name, { errors: ["not valid JSON: " + x.error], warnings: [] }); continue; }
  const j = x.data, k = kindOf(j);
  if (k === "lesson") {
    const file = basename(x.abs, ".json").replace(/\.example$/, "");
    const r = C.validateLesson(j, Object.assign({}, ctx, { file }));
    if (!isExample(x.abs) && x.abs.startsWith(LEARN_DIR) && j.status === "placeholder") r.errors.push("status: placeholder lessons are never placed in site/ (keep them in docs/learn/examples)");
    show(name, r);
  } else if (k === "manifest") show(name, C.validateManifest(j, ctx));
  else if (k === "objchecks") {
    const r = C.validateObjectiveChecks(j, ctx);
    if (!isExample(x.abs) && x.abs.startsWith(LEARN_DIR) && Object.values(j.days || {}).some(e => e.status === "placeholder")) r.errors.push("placeholder objective checks are never placed in site/");
    show(name, r);
  } else {
    const oc = isExample(x.abs) ? objOf(join(EXAMPLES, "objective-checks.example.json")) : objOf(join(LEARN_DIR, "objective-checks.json"));
    const r = C.validateNarration(j, narrationData(learnAll, oc, j), isExample(x.abs) ? {} : ctx);
    show(name, r);
  }
}
console.log(`\n${errors} error(s), ${warnings} warning(s) in ${loaded.length} file(s).`);
process.exit(errors ? 1 : 0);
