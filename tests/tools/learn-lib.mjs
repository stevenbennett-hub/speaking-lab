// Shared by tests/learn.test.mjs and tests/tools/learn-validate.mjs: loads the concept-lesson core (site/js/learn.js)
// and the repository data it is checked against, and computes real dates with the existing schedule engine.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join, basename } from "node:path";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const SITE = join(ROOT, "site");
export const LEARN_DIR = join(SITE, "data/learn");
export const EXAMPLES = join(ROOT, "docs/learn/examples");
const read = p => readFileSync(join(ROOT, p), "utf8");
export const json = p => JSON.parse(read(p));
export const readJson = abs => JSON.parse(readFileSync(abs, "utf8"));

// The core runs in its own context; results are copied into this realm so deepEqual compares plain values.
const plainOut = x => (x && typeof x === "object" ? JSON.parse(JSON.stringify(x)) : x);
export const C = (() => {
  const c = {}; vm.runInNewContext(read("site/js/learn.js"), c); const core = c.SLLearn.core;
  const wrap = obj => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === "function" ? (...a) => plainOut(v(...a))
    : v && typeof v === "object" && Object.values(v).some(x => typeof x === "function") ? wrap(v) : plainOut(v)]));
  return wrap(core);
})();
export const S = (() => { const c = {}; vm.runInNewContext(read("site/js/schedule.js"), c); return c.SLSchedule; })();

export const units = json("site/data/units.json"), lessons = json("site/data/lessons.json").days, journals = json("site/data/journals.json").journals;
export const studios = json("site/data/studios.json").experiences;
const glossaryFile = join(ROOT, "src/content/glossary.json");
export const glossary = existsSync(glossaryFile) ? Object.fromEntries(readJson(glossaryFile).terms.map(t => [t.id, true])) : null;

/** Lesson files in site/data/learn (everything except the manifest and the objective checks). */
export const SPECIAL = new Set(["index.json", "objective-checks.json"]);
export function lessonFiles() {
  return existsSync(LEARN_DIR) ? readdirSync(LEARN_DIR).filter(f => f.endsWith(".json") && !SPECIAL.has(f)).sort() : [];
}
export const textbooks = json("site/data/textbooks.json");
/** Chapters the course pacing assigns on the days a lesson is first placed (a lesson's "assigned" reading must be one). */
export function assignedChapters(lessonId, path) {
  const M = existsSync(join(LEARN_DIR, "index.json")) ? readJson(join(LEARN_DIR, "index.json")) : { placements: [] };
  return [...new Set(M.placements.filter(p => p.lesson === lessonId && p.kind === "initial")
    .flatMap(p => C.pacingChapters(C.pacingText(pacing, p.key, path))))];
}
export function context(extra) {
  return Object.assign({
    textbooks, assignedChapters,
    labs: units.labNames, studios: Object.fromEntries(studios.map(s => [s.id, s])), glossary,
    lessonKeys: Object.fromEntries(Object.keys(lessons).map(k => [k, true])),
    lessonFiles: Object.fromEntries(lessonFiles().map(f => [basename(f, ".json"), true])),
    mediaExists: p => existsSync(join(SITE, p)),
    lessons,
    // C8: Extended Learning areas (lessons' alignment.area must name one) and speech days (a short-week fallback may
    // never land on a protected performance).
    areas: Object.fromEntries(((existsSync(join(LEARN_DIR, "index.json")) && readJson(join(LEARN_DIR, "index.json")).extended || {}).areas || []).map(a => [a.id, true])),
    performanceKeys: performanceKeys()
  }, extra || {});
}
/** C8: planned days the pacing guide marks SPEECH on either pathway (protected performances). */
export function performanceKeys() {
  const P = json("site/data/pacing.json"), out = {};
  for (let w = 1; w <= 16; w++) (P.weeks[w] || []).forEach((d, k) => { if ((Array.isArray(d) ? d : [d]).some(t => String(t).startsWith("SPEECH "))) out[`w${String(w).padStart(2, "0")}d${k + 1}`] = true; });
  return out;
}
/** The data scriptFor needs. learn: id → lesson. */
export function narrationData(learn, objchecks, narration) {
  return { lessons, journals, units: units.units, learn, objchecks, narration, expect: C.EXPECT };
}

/* ---------- real dates (same as Today's Lesson: the page's own weekPlan with the schedule engine) ---------- */
const cal = json("site/data/calendar-2026-27.json"), pacing = json("site/data/pacing.json"), overrides = json("site/data/overrides.json");
const page = read("site/index.html");
function fnSource(src, name) {
  const i = src.indexOf(`function ${name}(`); if (i < 0) throw new Error(name + " not found in index.html");
  let d = 0, j = src.indexOf("{", i);
  for (; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}" && --d === 0) break; }
  return src.slice(i, j + 1);
}
/** key → ISO date (or null if that planned day folds) for one semester and block group. */
export function keyDates(sem, g, level = "hs") {
  const v = S.courseWeeks(cal.semesterStart[sem], cal, overrides);
  // C4/C5 fix: the page never uses pacing.springWeeks (index.html: isSpringPlan() returns false; both semesters share one
  // plan), so neither does this mirror. It only mattered for weeks 6–8, where a college "due" day changed which day folds.
  const spring = {};
  const env = { level, paceOf: w => spring[w] || pacing.weeks[w], courseWeeks: () => v, weekDays: w => v.weeks[w - 1] || [],
    classDays: (days, gg) => days.filter(d => S.groupOfDay(d, cal) === gg), blockGroup: () => null };
  vm.runInNewContext(fnSource(page, "weekPlan") + "; this.weekPlan = weekPlan;", env);
  const out = {};
  for (let w = 1; w <= 16; w++) for (const it of env.weekPlan(w, g)) out[`w${String(w).padStart(2, "0")}d${it.k + 1}`] = it.date || null;
  return out;
}
/** Every actual class meeting of a semester and period group, with the planned days it teaches, exactly as Today's Lesson
    builds them (SLSchedule.meetings + weekPlan; the fall "Getting started" class teaches w01d1 and the next class repeats it).
    Additive (Nov 28, Before You Go plan); keyDates is unchanged. Returns [{ date, keys }] in date order. */
export function meetingsWithKeys(sem, g, level = "hs") {
  const start = cal.semesterStart[sem], v = S.courseWeeks(start, cal, overrides);
  const env = { level, paceOf: w => pacing.weeks[w], courseWeeks: () => v, weekDays: w => v.weeks[w - 1] || [],
    classDays: (days, gg) => (gg ? days.filter(d => S.groupOfDay(d, cal) === gg) : days), blockGroup: () => null };
  vm.runInNewContext(fnSource(page, "weekPlan") + "; this.weekPlan = weekPlan;", env);
  const key = (w, k) => `w${String(w).padStart(2, "0")}d${k + 1}`;
  return S.meetings({ start, group: g, cal, units: units.units, journals, overrides }).map(m => {
    const day = m.extendOf || m.date, w = S.courseWeekOf(day, v);
    const keys = w == null ? [] : w === 0 ? [key(1, 0)] : env.weekPlan(w, g).filter(x => x.date === day).map(x => key(w, x.k));
    return { date: m.date, keys };
  });
}
export const SEMS = ["fall", "spring"], GROUPS = ["odd", "even"];
/* C9 (visual integration, directed by Mr. Bennett): lessons that gained one AI-generated scene (docs/learn/visuals/c9-placements.json).
   Earlier tests count diagrams with notDiagram-free filters and expect delivered versions: c9v() adds the one patch bump. */
export const C9_PLACEMENTS = existsSync(join(ROOT, "docs/learn/visuals/c9-placements.json")) ? json("docs/learn/visuals/c9-placements.json").placements : [];
export const C9_LESSONS = new Set(C9_PLACEMENTS.map(p => p.lesson));
// Updated (C10.6): a C10.6 Unit 2 cinematic opening (<name>-c01-hero.webp, from c106-unit2-placements.json) is a scene too.
export const C106_PLACEMENTS = existsSync(join(ROOT, "docs/learn/visuals/c106-unit2-placements.json")) ? json("docs/learn/visuals/c106-unit2-placements.json").placements : [];
export const C106_LESSONS = new Set(C106_PLACEMENTS.map(p => p.lesson));
// C10.7: lessons that received C10.7 artwork (one patch, however many cards); a held review_gate row changes nothing.
// Updated (C10.8): every replace/add specification applied with visual-apply.py (C10.7 Unit 3, C10.8 Unit 4, …).
export const APPLY_SPECS = ["c107-unit3", "c108-unit4", "c108r-unit4", "c107r-unit3", "c109-unit5", "c1010-unit6", "c1011-extended", "ta1"].map(n => `docs/learn/visuals/${n}-placements.json`).filter(f => existsSync(join(ROOT, f))).map(f => JSON.parse(readFileSync(join(ROOT, f), "utf8")).placements);
const APPLY_LESSONS = APPLY_SPECS.map(P => new Set(P.filter(p => !p.review_gate).map(p => p.lesson)));
export const C107_LESSONS = APPLY_LESSONS[0] || new Set();
// Updated (C10.7): Unit 3 cinematic artwork (c107-unit3-placements.json, new_image.src) counts as a scene too.
export const C107_PLACEMENTS = existsSync(join(ROOT, "docs/learn/visuals/c107-unit3-placements.json")) ? json("docs/learn/visuals/c107-unit3-placements.json").placements : [];
const C107_SRC = new Set(APPLY_SPECS.flat().map(p => p.new_image.src)); // C10.7 and later applied artwork
export const isScene = c => !!(c && c.image && (/\/scene-[a-z0-9-]+\.webp$/.test(String(c.image.src)) || C106_PLACEMENTS.some(p => p.file === c.image.src) || C107_SRC.has(c.image.src)));
// C9.1 (Nov 26, 2026): corrected Unit 1 infographics and draft Unit 3 illustrations, one more patch per lesson they touch.
export const C91_PLACEMENTS = ["c91-unit1", "c91-unit3"].flatMap(f => existsSync(join(ROOT, `docs/learn/visuals/${f}-placements.json`)) ? json(`docs/learn/visuals/${f}-placements.json`).placements : []);
export const C91_LESSONS = new Set(C91_PLACEMENTS.map(p => p.lesson));
// Version after the visual packages: + 1 patch for a C9 scene, + 1 for a C9.1 placement (several cards in one lesson = one bump).
// Updated (C10.6): + 1 more for a lesson that received a C10.6 Unit 2 opening (added or replacing its C9 crop).
export const c9v = (id, v) => v.replace(/\d+$/, n => String(+n + (C9_LESSONS.has(id) ? 1 : 0) + (C91_LESSONS.has(id) ? 1 : 0) + (C106_LESSONS.has(id) ? 1 : 0) + APPLY_LESSONS.filter(S => S.has(id)).length));
