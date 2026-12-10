#!/usr/bin/env node
// Production deploy safeguard for concept lessons (approved by Mr. Bennett, Nov 25, 2026).
//
//   node tests/tools/learn-prod-filter.mjs site _site     copy site/ to _site/, leave out unapproved learn content, then verify _site/
//   node tests/tools/learn-prod-filter.mjs --verify DIR   verify an existing artifact only
//
// The source folder is never changed: drafts stay in the repository and on the development preview (which uploads site/
// as it is). Only the production artifact is filtered. Left out of it:
//   - concept lessons that are not approved (or have validation errors), and their media folders (media/learn/<id>/);
//   - placements of those lessons (awaiting placements stay: they have no content);
//   - C8: Extended Learning catalog entries (data/learn/index.json "extended") whose lesson is left out, awaiting entries,
//     and any area left with no lesson (the "extended" section itself goes when no area is left);
//   - objective checks for days that are not approved, or whose objectives changed since they were written;
//   - narration recordings that are not present, not reviewed, stale, or belong to left-out content, and their files.
// Shared assets (media/learn/shared/, sound effects, everything outside data/learn, data/narration.json and the two media
// folders above) are copied unchanged. The artifact is then verified; any unapproved content left in it fails the deploy.
// Exit code 1 on any problem.
import { cpSync, existsSync, readFileSync, writeFileSync, readdirSync, rmSync, statSync, mkdirSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
import { C } from "./learn-lib.mjs";

const SPECIAL = new Set(["index.json", "objective-checks.json"]);
const MARK = new RegExp(["TEMPORARY", "PLACEHOLDER"].join(" ") + "|" + ["MARCADOR", "TEMPORAL"].join(" "));
const rj = p => JSON.parse(readFileSync(p, "utf8"));
const wj = (p, j) => writeFileSync(p, JSON.stringify(j, null, 2) + "\n");
const opt0 = p => { try { return existsSync(p) ? rj(p) : null; } catch (e) { return null; } };
const walk = d => existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]) : [];

/** Everything the core needs, read from one site folder. */
function dataOf(dir) {
  const d = p => join(dir, "data", p), opt = (p, empty) => existsSync(d(p)) ? rj(d(p)) : empty;
  const manifest0 = opt0(d("learn/index.json"));
  const lessons = rj(d("lessons.json")).days, units = rj(d("units.json")), studios = rj(d("studios.json")).experiences, journals = rj(d("journals.json")).journals;
  const learnDir = d("learn"), files = existsSync(learnDir) ? readdirSync(learnDir).filter(f => f.endsWith(".json") && !SPECIAL.has(f)) : [];
  const learn = {}; for (const f of files) { try { learn[f.slice(0, -5)] = rj(join(learnDir, f)); } catch (e) { learn[f.slice(0, -5)] = null; } }
  return {
    lessons, units, journals, studios, learn, files,
    manifest: opt("learn/index.json", { schema: 1, placements: [] }),
    objchecks: opt("learn/objective-checks.json", { schema: 1, days: {} }),
    narration: opt("narration.json", { schema: 1, items: {} }),
    ctx: { labs: units.labNames, studios: Object.fromEntries(studios.map(s => [s.id, s])), lessonKeys: Object.fromEntries(Object.keys(lessons).map(k => [k, true])),
      lessonFiles: Object.fromEntries(files.map(f => [f.slice(0, -5), true])), mediaExists: p => existsSync(join(dir, p)), lessons,
      areas: Object.fromEntries(((manifest0 && manifest0.extended && manifest0.extended.areas) || []).filter(a => a && a.id).map(a => [a.id, true])) }
  };
}
const ndata = (D, learn, objchecks, narration) => ({ lessons: D.lessons, journals: D.journals, units: D.units.units, learn, objchecks, narration, expect: C.EXPECT });
/** Narration ids that belong to concept lessons or objective checks name their owner. */
function owner(id) { const p = C.parseNarrationId(id); if (!p) return null; return ["concept", "vocab", "pron", "check"].includes(p.ns) ? { lesson: p.a } : p.ns === "objcheck" ? { day: p.a } : {}; }
const approvedLesson = (L, D, id) => L && L.status === "approved" && C.validateLesson(L, Object.assign({}, D.ctx, { file: id })).errors.length === 0;
const approvedDay = (e, D, k) => e && e.status === "approved" && e.review && e.review.en === "approved" && e.review.es === "approved" && D.lessons[k] && e.objectivesRev === C.objectivesRev(D.lessons[k]);

/** Filter a copied artifact folder in place. Returns a report of what was left out. */
export function filterArtifact(out) {
  const D = dataOf(out), report = { lessons: [], placements: [], extended: [], days: [], recordings: [], files: [] };
  const learnDir = join(out, "data", "learn");
  // 1. Concept lessons
  const keep = {};
  for (const [id, L] of Object.entries(D.learn)) {
    if (approvedLesson(L, D, id)) keep[id] = L;
    else { rmSync(join(learnDir, id + ".json")); report.lessons.push(id); }
  }
  // 2. Manifest placements
  if (existsSync(join(learnDir, "index.json"))) {
    const M = D.manifest, kept = (M.placements || []).filter(p => keep[p.lesson] || (p.awaiting === true && !(p.lesson in D.learn)));
    report.placements = (M.placements || []).filter(p => !kept.includes(p)).map(p => p.lesson + "@" + p.key);
    // C8: the Extended Learning catalog keeps only approved lessons, and only areas that still have one.
    let X = M.extended, changed = report.placements.length > 0;
    if (X !== undefined) {
      const xl = (X && Array.isArray(X.lessons) ? X.lessons : []), xk = xl.filter(e => e && !e.awaiting && keep[e.lesson]);
      report.extended.push(...xl.filter(e => !xk.includes(e)).map(e => (e && e.lesson || "?") + "@extended"));
      const xa = (X && Array.isArray(X.areas) ? X.areas : []), ak = xa.filter(a => a && xk.some(e => e.area === a.id));
      report.extended.push(...xa.filter(a => !ak.includes(a)).map(a => "area " + (a && a.id || "?")));
      if (report.extended.length) { changed = true; X = ak.length ? Object.assign({}, X, { areas: ak, lessons: xk }) : undefined; }
    }
    // TA1-04 (Nov 30): module language support files (data/learn/language/mN.json) ship only when approved in both languages;
    // an unapproved file is removed with its manifest entry, so the site never asks for it.
    let LG = M.language;
    if (LG && typeof LG === "object") { const k2 = {};
      for (const [k, f] of Object.entries(LG)) { if (k.startsWith("$")) { k2[k] = f; continue; }
        let Q = null; const fp = join(out, String(f)); try { Q = JSON.parse(readFileSync(fp, "utf8")); } catch (e) {}
        if (Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved") k2[k] = f;
        else { if (existsSync(fp)) rmSync(fp); report.files.push(String(f)); changed = true; } }
      LG = Object.keys(k2).some(k => !k.startsWith("$")) ? k2 : undefined; if (LG === undefined) changed = true; }
    const lgDir = join(learnDir, "language");
    if (existsSync(lgDir)) for (const f of readdirSync(lgDir)) if (!LG || !Object.values(LG).includes("data/learn/language/" + f)) { rmSync(join(lgDir, f)); report.files.push("data/learn/language/" + f); }
    if (existsSync(lgDir) && !readdirSync(lgDir).length) rmSync(lgDir, { recursive: true });
    if (changed) { const out2 = Object.assign({}, M, { placements: kept }); if (X === undefined) delete out2.extended; else out2.extended = X; if (LG === undefined) delete out2.language; else out2.language = LG; wj(join(learnDir, "index.json"), out2); }
  }
  // 3. Objective checks
  const OC = D.objchecks, days = {};
  for (const [k, e] of Object.entries(OC.days || {})) { if (approvedDay(e, D, k)) days[k] = e; else report.days.push(k); }
  if (report.days.length && existsSync(join(learnDir, "objective-checks.json"))) wj(join(learnDir, "objective-checks.json"), Object.assign({}, OC, { days }));
  // 4. Narration: only present, reviewed, current recordings of content that stays.
  const N = D.narration, items = {}, nd = ndata(D, keep, { schema: 1, days }, N);
  for (const [id, it] of Object.entries(N.items || {})) {
    const own = owner(id); if (!own) { report.recordings.push(id); continue; }
    if (own.lesson && !keep[own.lesson]) { report.recordings.push(id); continue; }
    if (own.day && !days[own.day]) { report.recordings.push(id); continue; }
    const ok = {};
    for (const lg of ["en", "es"]) {
      const a = it[lg]; if (!a) continue;
      const st = C.audioState(id, lg, nd, {});
      if (st.state === "ok" && existsSync(join(out, st.src))) ok[lg] = a; else report.recordings.push(id + " (" + lg + ")");
    }
    if (ok.en || ok.es) items[id] = Object.assign({}, it.script ? { script: it.script } : {}, ok);
  }
  if (Object.keys(items).length !== Object.keys(N.items || {}).length || report.recordings.length) if (existsSync(join(out, "data", "narration.json"))) wj(join(out, "data", "narration.json"), Object.assign({}, N, { items }));
  // 4b. Dec 3 (Module 1 artwork): a card image marked publish: "preview" is for the developmental preview only. Kept
  // (approved) lessons lose that image and its file until Mr. Bennett approves it for production.
  for (const [id, L] of Object.entries(keep)) {
    let ch = false;
    for (const c of L.cards || []) if (c.image && c.image.publish === "preview") {
      const srcs = typeof c.image.src === "string" ? [c.image.src] : Object.values(c.image.src || {});
      for (const f of srcs) { const fp = join(out, f); if (existsSync(fp)) rmSync(fp); report.files.push(f); }
      delete c.image; ch = true;
    }
    if (ch) writeFileSync(join(learnDir, id + ".json"), JSON.stringify(L, null, 1) + "\n");
  }
  // 5. Media that belongs to left-out content.
  const learnMedia = join(out, "media", "learn");
  if (existsSync(learnMedia)) for (const e of readdirSync(learnMedia, { withFileTypes: true })) {
    if (e.isDirectory() && e.name !== "shared" && !keep[e.name]) { rmSync(join(learnMedia, e.name), { recursive: true }); report.files.push("media/learn/" + e.name + "/"); }
  }
  const wanted = new Set(Object.entries(items).flatMap(([id, it]) => ["en", "es"].filter(lg => it[lg]).map(lg => C.narrationPath(id, lg))));
  for (const f of walk(join(out, "media", "narration"))) {
    const rel = relative(out, f).split(sep).join("/");
    if (!wanted.has(rel)) { rmSync(f); report.files.push(rel); }
  }
  // 6. L6.1: proposed lesson revisions are for the teacher's review only; they never ship.
  if (existsSync(join(out, "data", "lesson-proposals.json"))) { rmSync(join(out, "data", "lesson-proposals.json")); report.files.push("data/lesson-proposals.json"); }
  // TA1-12 (Nov 30, 2026): Master Tester Mode is for the development preview and private review builds only; its code check
  //    and bypasses never reach the official student website.
  if (existsSync(join(out, "js", "tester.js"))) { rmSync(join(out, "js", "tester.js")); report.files.push("js/tester.js"); }
  // TA1-14 / TA1-15 (Nov 30, 2026): the reflection and Remember & Explore prototypes ship only once Mr. Bennett approves them.
  for (const f of ["practice-reflections.json", "explore-cards.json", "word-coach.json", "anxiety-toolkit.json", "recognition.json", "vocal-delivery.json", "pvlegs-symbols.json", "sw-takeaway.json", "skillscore-intro.json", "review-flashcards.json", "speech-builder.json", "theory-pilot.json", "tiwy-achievements.json", "orientation.json", "families.json" /* TA6.2 (Dec 2, 23:23): the For Families page */, "journal-art.json" /* Dec 3: Module 1 artwork R02 journal illustrations */]) { const fp = join(out, "data", "prototypes", f);
    if (existsSync(fp)) { let ok = false; try { const X = JSON.parse(readFileSync(fp, "utf8")); ok = X.status === "approved" && X.review && X.review.en === "approved" && X.review.es === "approved"; } catch (e) {}
      if (!ok) { rmSync(fp); report.files.push("data/prototypes/" + f); } } }
  // TA6.2 (Dec 2, 2026): the prototype list names only the files this artifact still carries (js/boot.js SLProtoFetch).
  { const ip = join(out, "data", "prototypes", "index.json");
    if (existsSync(ip)) { const I = JSON.parse(readFileSync(ip, "utf8")); I.files = (I.files || []).filter(f => existsSync(join(out, "data", "prototypes", f))); writeFileSync(ip, JSON.stringify(I, null, 1) + "\n"); } }
  // 7. C12 (Nov 27, 2026): SkillScore question banks ship only when approved in both languages and their lesson ships;
  //    the lesson-badge list only when approved. Drafts never reach students.
  const skills = join(out, "data", "learn", "skills");
  if (existsSync(skills)) for (const f of readdirSync(skills)) {
    let B = null; try { B = JSON.parse(readFileSync(join(skills, f), "utf8")); } catch (e) {}
    if (!(B && B.status === "approved" && B.review && B.review.en === "approved" && B.review.es === "approved" && keep[B.lesson])) { rmSync(join(skills, f)); report.files.push("data/learn/skills/" + f); }
  }
  if (existsSync(skills) && !readdirSync(skills).length) rmSync(skills, { recursive: true });
  // C12 Phase C: unit reviews (journey, connections, practice quiz pool) ship only when approved in both languages.
  const reviews = join(out, "data", "learn", "review");
  if (existsSync(reviews)) for (const f of readdirSync(reviews)) {
    let R = null; try { R = JSON.parse(readFileSync(join(reviews, f), "utf8")); } catch (e) {}
    if (!(R && R.status === "approved" && R.review && R.review.en === "approved" && R.review.es === "approved")) { rmSync(join(reviews, f)); report.files.push("data/learn/review/" + f); }
  }
  if (existsSync(reviews) && !readdirSync(reviews).length) rmSync(reviews, { recursive: true });
  // TA1 follow-up (Nov 30): achievement emblems (media/achievements/) ship only when an active badge names them (emblem).
  const emd = join(out, "media", "achievements");
  if (existsSync(emd)) { let A = null; try { A = JSON.parse(readFileSync(join(out, "data", "achievements.json"), "utf8")); } catch (e) {}
    const used = new Set(((A && A.badges) || []).filter(b => b.status === "active" && b.emblem).map(b => b.emblem));
    for (const f of readdirSync(emd)) if (!used.has("media/achievements/" + f)) { rmSync(join(emd, f)); report.files.push("media/achievements/" + f); }
    if (!readdirSync(emd).length) rmSync(emd, { recursive: true }); }
  // TA1 follow-up (Nov 30): conversation checks for understanding ship only when approved in both languages.
  const ckd = join(out, "data", "learn", "convo-checks");
  if (existsSync(ckd)) { for (const f of readdirSync(ckd)) { let Q = null; try { Q = JSON.parse(readFileSync(join(ckd, f), "utf8")); } catch (e) {}
    if (!(Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved")) { rmSync(join(ckd, f)); report.files.push("data/learn/convo-checks/" + f); } }
    if (!readdirSync(ckd).length) rmSync(ckd, { recursive: true }); }
  // Nov 28, 2026 (finding 003): scenario questions ship only when approved in both languages.
  const scens = join(out, "data", "learn", "scenarios");
  if (existsSync(scens)) for (const f of readdirSync(scens)) {
    let Q = null; try { Q = JSON.parse(readFileSync(join(scens, f), "utf8")); } catch (e) {}
    if (!(Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved")) { rmSync(join(scens, f)); report.files.push("data/learn/scenarios/" + f); continue; }
    // TA6.2 (Dec 2): a scenario that carries its own status (a draft hook added to an approved file) ships only when approved.
    const drop = Object.keys(Q.scenarios || {}).filter(k => Q.scenarios[k] && Q.scenarios[k].status && Q.scenarios[k].status !== "approved");
    if (drop.length) { drop.forEach(k => { delete Q.scenarios[k]; report.files.push("data/learn/scenarios/" + f + "#" + k); }); writeFileSync(join(scens, f), JSON.stringify(Q, null, 1) + "\n"); }
  }
  if (existsSync(scens) && !readdirSync(scens).length) rmSync(scens, { recursive: true });
  // C12 Phase E: Speaking Lab Conversations ship only when the registry and each episode are approved in both languages;
  // the reference portraits ship only with an approved registry (likeness approval, G8).
  const convs = join(out, "data", "learn", "conversations"), regF = join(convs, "registry.json");
  let REG = null; if (existsSync(regF)) { try { REG = JSON.parse(readFileSync(regF, "utf8")); } catch (e) {} }
  const regOk = !!(REG && REG.status === "approved" && REG.review && REG.review.en === "approved" && REG.review.es === "approved");
  if (existsSync(convs)) for (const f of readdirSync(convs)) {
    if (f === "registry.json") { if (!regOk) { rmSync(regF); report.files.push("data/learn/conversations/registry.json"); } continue; }
    let E = null; try { E = JSON.parse(readFileSync(join(convs, f), "utf8")); } catch (e) {}
    if (!(regOk && E && E.status === "approved" && E.review && E.review.en === "approved" && E.review.es === "approved")) { rmSync(join(convs, f)); report.files.push("data/learn/conversations/" + f); }
  }
  if (existsSync(convs) && !readdirSync(convs).length) rmSync(convs, { recursive: true });
  const portraits = join(out, "media", "conversations");
  if (!regOk && existsSync(portraits)) { rmSync(portraits, { recursive: true }); report.files.push("media/conversations/"); }
  const badges = join(out, "data", "lesson-badges.json");
  if (existsSync(badges)) { let G = null; try { G = JSON.parse(readFileSync(badges, "utf8")); } catch (e) {} if (!(G && G.status === "approved")) { rmSync(badges); report.files.push("data/lesson-badges.json"); } }
  // TA6.2 (Dec 2, 2026): an approved badge list names only lessons whose lesson AND Challenge bank ship in this artifact, so
  // the site never asks for a bank it does not carry (each was a missing-file request on every page load) and never shows
  // a Challenge for a lesson students cannot open. Item-level: the badges themselves are unchanged.
  if (existsSync(badges)) { const G = JSON.parse(readFileSync(badges, "utf8")), keep = (G.badges || []).filter(b => existsSync(join(out, "data", "learn", b.lesson + ".json")) && existsSync(join(out, "data", "learn", "skills", b.lesson + ".json")));
    if (keep.length !== (G.badges || []).length) { for (const b of G.badges) if (!keep.includes(b)) report.files.push("data/lesson-badges.json#" + b.lesson); G.badges = keep; writeFileSync(badges, JSON.stringify(G, null, 1) + "\n"); } }
  // Finding 019 (Nov 29): the Learning Support catalog and pilot scaffolds stay out of production until approved.
  const sup = join(out, "data", "supports.json");
  if (existsSync(sup)) { let S = null; try { S = JSON.parse(readFileSync(sup, "utf8")); } catch (e) {} if (!(S && S.status === "approved")) { rmSync(sup); report.files.push("data/supports.json"); } }
  // Duke design handoff (Nov 29): companion artwork ships only when companion.json is approved AND the file is a reviewed
  // pose's src; unreviewed candidate binaries are removed (not only their JSON reference).
  const cmpDir = join(out, "media", "companion");
  if (existsSync(cmpDir)) { let C = null; try { C = JSON.parse(readFileSync(join(out, "data", "companion.json"), "utf8")); } catch (e) {}
    const ok = new Set(C && C.status === "approved" ? Object.values(C.art || {}).filter(a => a && a.reviewed === true && a.src).map(a => a.src.replace(/^media\/companion\//, "")) : []);
    for (const f of readdirSync(cmpDir)) if (!ok.has(f)) { rmSync(join(cmpDir, f)); report.files.push("media/companion/" + f); } }
  // Finding 027 (Nov 29): The Bulldog Speaking Way words (draft) leave production until approved.
  const swF = join(out, "data", "speaking-way.json");
  if (existsSync(swF)) { let S = null; try { S = JSON.parse(readFileSync(swF, "utf8")); } catch (e) {} if (!(S && S.status === "approved")) { rmSync(swF); report.files.push("data/speaking-way.json"); } }
  // Finding 025 (Nov 29): post-speech reflection templates (draft) leave production until approved.
  const refDir = join(out, "data", "reflections");
  if (existsSync(refDir)) for (const f of readdirSync(refDir)) { let S = null; try { S = JSON.parse(readFileSync(join(refDir, f), "utf8")); } catch (e) {} if (!(S && S.status === "approved")) { rmSync(join(refDir, f)); report.files.push("data/reflections/" + f); } }
  const supDir = join(out, "data", "supports");
  if (existsSync(supDir)) for (const f of readdirSync(supDir)) { let S = null; try { S = JSON.parse(readFileSync(join(supDir, f), "utf8")); } catch (e) {} if (!(S && S.status === "approved")) { rmSync(join(supDir, f)); report.files.push("data/supports/" + f); } }
  // Finding 018 (Nov 29): Apply activities stay out of production until approved (js/apply.js then shows nothing).
  const apl = join(out, "data", "apply-activities.json");
  if (existsSync(apl)) { let A = null; try { A = JSON.parse(readFileSync(apl, "utf8")); } catch (e) {} if (!(A && A.status === "approved")) { rmSync(apl); report.files.push("data/apply-activities.json"); } }
  // Finding 015 (Nov 29): Duke's message bank stays out of production until approved (js/companion.js then shows nothing).
  const duke = join(out, "data", "companion.json");
  if (existsSync(duke)) { let D = null; try { D = JSON.parse(readFileSync(duke, "utf8")); } catch (e) {} if (!(D && D.status === "approved")) { rmSync(duke); report.files.push("data/companion.json"); } }
  // Finding 031 (Nov 29, candidate): the Theory Library registry stays out of production until approved (js/theory.js then shows nothing).
  const thy = join(out, "data", "theory-library.json");
  if (existsSync(thy)) { let T = null; try { T = JSON.parse(readFileSync(thy, "utf8")); } catch (e) {} if (!(T && T.status === "approved")) { rmSync(thy); report.files.push("data/theory-library.json"); } }
  // RC10 §1 (Nov 30): approved files still carry drafts inside them. Production keeps only what was approved item by item:
  // Theory entries (each needs its own approval), posters not held, Duke's live messages (never the proposed, withdrawn or
  // review notes), and approved alternative rubrics (never draftRubrics).
  const rewrite = (f, fn) => { if (!existsSync(f)) return; const D = JSON.parse(readFileSync(f, "utf8")); const n = fn(D); if (n) { writeFileSync(f, JSON.stringify(D, null, 1) + "\n"); report.files.push(n); } };
  rewrite(thy, T => { const before = T.entries.length; T.entries = T.entries.filter(e => e.status === "approved"); return before !== T.entries.length ? "data/theory-library.json: " + (before - T.entries.length) + " unapproved entries" : null; });
  rewrite(join(out, "data", "speaking-way.json"), S => { const held = new Set((S.posters || []).filter(p => p.status === "held").map(p => p.id)); if (!held.size) return null;
    S.posters = S.posters.filter(p => !held.has(p.id)); S.placements = (S.placements || []).filter(p => !(p.kind === "poster" && held.has(p.poster))); return "data/speaking-way.json: held posters " + [...held].join(", "); });
  rewrite(duke, C => { let n = 0; for (const k of Object.keys(C.categories || {})) for (const x of ["proposed", "withdrawn", "currentReview"]) if (x in C.categories[k]) { delete C.categories[k][x]; n++; }
    // TA3 decisions (Dec 1, 21:28, §6): proposed lesson tips (the orientation tip) never ship until approved into tips.
    if ("proposedTips" in C) { delete C.proposedTips; n++; }
    return n ? "data/companion.json: " + n + " draft blocks" : null; });
  rewrite(sup, S => { let n = 0; for (const a of S.assignments || []) { if (a.draftRubrics) { n += a.draftRubrics.length; delete a.draftRubrics; } a.rubrics = (a.rubrics || []).filter(r => r.status === "approved" || (n++, false)); } return n ? "data/supports.json: " + n + " unapproved rubrics" : null; });
  // Folders left empty by the removals go too.
  const prune = d => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) prune(join(d, e.name)); if (!readdirSync(d).length && d !== join(out, "media", "narration")) rmSync(d, { recursive: true }); };
  prune(join(out, "media", "narration"));
  return report;
}

/** Verify a production artifact. Returns a list of problems (empty = safe to deploy). */
export function verifyArtifact(dir) {
  const bad = [];
  if (existsSync(join(dir, "data", "preview.json"))) bad.push("data/preview.json is in the artifact (preview builds only)");
  // C10.4: an instructor review build marks its index.html; production must never carry the mark.
  if (existsSync(join(dir, "index.html")) && /<html[^>]*\bdata-sl-review=/.test(readFileSync(join(dir, "index.html"), "utf8"))) bad.push("index.html is marked as an instructor review build (data-sl-review)");
  if (existsSync(join(dir, "data", "lesson-proposals.json"))) bad.push("data/lesson-proposals.json is in the artifact (teacher review only)");
  for (const f of ["practice-reflections.json", "explore-cards.json", "word-coach.json", "anxiety-toolkit.json", "recognition.json", "vocal-delivery.json", "pvlegs-symbols.json", "sw-takeaway.json", "skillscore-intro.json", "review-flashcards.json", "speech-builder.json", "theory-pilot.json", "tiwy-achievements.json", "orientation.json", "families.json" /* TA6.2 (Dec 2, 23:23): the For Families page */, "journal-art.json" /* Dec 3: Module 1 artwork R02 journal illustrations */]) { const fp = join(dir, "data", "prototypes", f); if (existsSync(fp)) { try { const X = JSON.parse(readFileSync(fp, "utf8")); if (X.status !== "approved") bad.push("data/prototypes/" + f + " is a draft prototype (TA1-14 to TA1-18)"); } catch (e) { bad.push("data/prototypes/" + f + " unreadable"); } } }
  if (existsSync(join(dir, "js", "tester.js"))) bad.push("js/tester.js is in the artifact (Master Tester Mode is preview-only, TA1-12)");
  { const ip = join(dir, "data", "prototypes", "index.json"); if (existsSync(ip)) { try { for (const f of JSON.parse(readFileSync(ip, "utf8")).files || []) if (!existsSync(join(dir, "data", "prototypes", f))) bad.push("data/prototypes/index.json lists " + f + ", which is not in the artifact"); } catch (e) { bad.push("data/prototypes/index.json is unreadable"); } } }
  for (const f of ["js/boot.js", "js/build.js", "index.html"]) if (existsSync(join(dir, f)) && /91b89196|BULLDOG-TEST/.test(readFileSync(join(dir, f), "utf8"))) bad.push(f + " carries the Master Tester code (TA1-12)");
  // C12 Phase E: no draft conversation, registry or portrait in production.
  const cdir = join(dir, "data", "learn", "conversations");
  if (existsSync(cdir)) for (const f of readdirSync(cdir)) { let E = null; try { E = JSON.parse(readFileSync(join(cdir, f), "utf8")); } catch (e) {} if (!(E && E.status === "approved" && E.review && E.review.en === "approved" && E.review.es === "approved")) bad.push("data/learn/conversations/" + f + " is not approved"); }
  if (existsSync(join(dir, "media", "conversations")) && !existsSync(join(cdir, "registry.json"))) bad.push("media/conversations/ is in the artifact without an approved registry");
  for (const f of walk(dir).filter(f => /\.(json|js|html|css|vtt|md|txt|svg)$/.test(f))) if (MARK.test(readFileSync(f, "utf8"))) bad.push("placeholder text in " + relative(dir, f));
  const D = dataOf(dir), keep = {};
  for (const [id, L] of Object.entries(D.learn)) {
    if (!L) { bad.push("data/learn/" + id + ".json is not valid JSON"); continue; }
    const v = C.validateLesson(L, Object.assign({}, D.ctx, { file: id }));
    if (L.status !== "approved") bad.push("data/learn/" + id + ".json is " + L.status + ", not approved");
    v.errors.forEach(e => bad.push("data/learn/" + id + ".json: " + e));
    if (L.status === "approved" && !v.errors.length) keep[id] = L;
  }
  const M = D.manifest, mv = C.validateManifest(M, D.ctx);
  mv.errors.forEach(e => bad.push("data/learn/index.json: " + e));
  for (const p of M.placements || []) if (!p.awaiting && !keep[p.lesson]) bad.push("placement " + p.lesson + "@" + p.key + " points at content that is not approved");
  // C8: an independent check of the Extended Learning catalog in the artifact (not only the filter's exit status).
  if (M.extended !== undefined) {
    const X = M.extended || {}, ids = new Set();
    if (!Array.isArray(X.areas) || !Array.isArray(X.lessons)) bad.push("data/learn/index.json: extended must have areas and lessons lists");
    for (const e of Array.isArray(X.lessons) ? X.lessons : []) {
      if (!e || typeof e.lesson !== "string") { bad.push("extended catalog entry without a lesson"); continue; }
      if (e.awaiting) bad.push("extended catalog entry " + e.lesson + " is awaiting content (left out of production)");
      else if (!keep[e.lesson]) bad.push("extended catalog entry " + e.lesson + " points at content that is not approved");
      if (!(Array.isArray(X.areas) ? X.areas : []).some(a => a && a.id === e.area)) bad.push("extended catalog entry " + e.lesson + " names a missing area " + e.area);
      if (!e.awaiting && keep[e.lesson]) ids.add(e.area);
      ["key", "date", "unit", "week", "due", "points", "required"].forEach(f => { if (e[f] != null) bad.push("extended catalog entry " + e.lesson + " has " + f + " (Extended Learning is independent of the calendar)"); });
    }
    for (const a of Array.isArray(X.areas) ? X.areas : []) if (!a || !ids.has(a.id)) bad.push("extended area " + (a && a.id) + " has no approved lesson");
  }
  // An approved x- lesson that the catalog does not list would be unreachable: not unsafe, but a sign of a bad merge.
  for (const id of Object.keys(keep)) if (/^x-/.test(id) && !((M.extended || {}).lessons || []).some(e => e && e.lesson === id)) bad.push("data/learn/" + id + ".json is approved but not in the extended catalog");
  const ov = C.validateObjectiveChecks(D.objchecks, D.ctx); ov.errors.forEach(e => bad.push("objective-checks.json: " + e));
  for (const [k, e] of Object.entries(D.objchecks.days || {})) if (!approvedDay(e, D, k)) bad.push("objective checks for " + k + " are not approved or no longer match the day's objectives");
  const nd = ndata(D, keep, D.objchecks, D.narration), nv = C.validateNarration(D.narration, nd, { mediaExists: D.ctx.mediaExists });
  nv.errors.forEach(e => bad.push("narration.json: " + e));
  const wanted = new Set();
  for (const [id, it] of Object.entries(D.narration.items || {})) for (const lg of ["en", "es"]) {
    if (!it[lg]) continue;
    const st = C.audioState(id, lg, nd, {}); if (st.state !== "ok") bad.push("recording " + id + " (" + lg + ") is " + st.state + ", not approved for students");
    wanted.add(C.narrationPath(id, lg));
  }
  for (const f of walk(join(dir, "media", "narration"))) { const rel = relative(dir, f).split(sep).join("/"); if (!wanted.has(rel)) bad.push(rel + " is not an approved recording"); }
  // C12: no unapproved SkillScore bank or lesson-badge list.
  const sk = join(dir, "data", "learn", "skills");
  if (existsSync(sk)) for (const f of readdirSync(sk)) { let B = null; try { B = JSON.parse(readFileSync(join(sk, f), "utf8")); } catch (e) {}
    if (!(B && B.status === "approved" && B.review && B.review.en === "approved" && B.review.es === "approved" && keep[B.lesson])) bad.push("data/learn/skills/" + f + " is not an approved SkillScore bank for an approved lesson"); }
  const rv = join(dir, "data", "learn", "review");
  if (existsSync(rv)) for (const f of readdirSync(rv)) { let R = null; try { R = JSON.parse(readFileSync(join(rv, f), "utf8")); } catch (e) {}
    if (!(R && R.status === "approved" && R.review && R.review.en === "approved" && R.review.es === "approved")) bad.push("data/learn/review/" + f + " is not an approved unit review"); }
  const ckv = join(dir, "data", "learn", "convo-checks");  // TA1 follow-up: conversation checks ship only when approved
  if (existsSync(ckv)) for (const f of readdirSync(ckv)) { let Q = null; try { Q = JSON.parse(readFileSync(join(ckv, f), "utf8")); } catch (e) {}
    if (!(Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved")) bad.push("data/learn/convo-checks/" + f + " is not approved"); }
  const lgv = join(dir, "data", "learn", "language");  // TA1-04: module language support ships only when approved
  if (existsSync(lgv)) for (const f of readdirSync(lgv)) { let Q = null; try { Q = JSON.parse(readFileSync(join(lgv, f), "utf8")); } catch (e) {}
    if (!(Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved")) bad.push("data/learn/language/" + f + " is not approved"); }
  const scv = join(dir, "data", "learn", "scenarios");
  if (existsSync(scv)) for (const f of readdirSync(scv)) { let Q = null; try { Q = JSON.parse(readFileSync(join(scv, f), "utf8")); } catch (e) {}
    if (!(Q && Q.status === "approved" && Q.review && Q.review.en === "approved" && Q.review.es === "approved")) bad.push("data/learn/scenarios/" + f + " is not approved");
    else for (const k of Object.keys(Q.scenarios || {})) if (Q.scenarios[k] && Q.scenarios[k].status && Q.scenarios[k].status !== "approved") bad.push("data/learn/scenarios/" + f + " carries the unapproved scenario " + k); }
  if (existsSync(join(dir, "data", "lesson-badges.json"))) { let G = null; try { G = JSON.parse(readFileSync(join(dir, "data", "lesson-badges.json"), "utf8")); } catch (e) {} if (!(G && G.status === "approved")) bad.push("data/lesson-badges.json is not approved"); }
  if (existsSync(join(dir, "data", "lesson-badges.json"))) { try { for (const b of JSON.parse(readFileSync(join(dir, "data", "lesson-badges.json"), "utf8")).badges || []) if (!existsSync(join(dir, "data", "learn", "skills", b.lesson + ".json")) || !existsSync(join(dir, "data", "learn", b.lesson + ".json"))) bad.push("data/lesson-badges.json lists " + b.lesson + ", whose lesson or Challenge is not in the artifact"); } catch (e) {} }
  const cmpD = join(dir, "media", "companion");
  if (existsSync(cmpD)) { let C = null; try { C = JSON.parse(readFileSync(join(dir, "data", "companion.json"), "utf8")); } catch (e) {}
    const ok = new Set(C && C.status === "approved" ? Object.values(C.art || {}).filter(a => a && a.reviewed === true && a.src).map(a => a.src.replace(/^media\/companion\//, "")) : []);
    for (const f of readdirSync(cmpD)) if (!ok.has(f)) bad.push("media/companion/" + f + " is not reviewed artwork"); }
  const swD = join(dir, "data", "speaking-way.json");
  if (existsSync(swD)) { let S = null; try { S = JSON.parse(readFileSync(swD, "utf8")); } catch (e) {} if (!(S && S.status === "approved")) bad.push("data/speaking-way.json is not approved"); }
  const refD = join(dir, "data", "reflections");
  if (existsSync(refD)) for (const f of readdirSync(refD)) { let S = null; try { S = JSON.parse(readFileSync(join(refD, f), "utf8")); } catch (e) {} if (!(S && S.status === "approved")) bad.push("data/reflections/" + f + " is not approved"); }
  if (existsSync(join(dir, "data", "supports.json"))) { let S = null; try { S = JSON.parse(readFileSync(join(dir, "data", "supports.json"), "utf8")); } catch (e) {} if (!(S && S.status === "approved")) bad.push("data/supports.json is not approved"); }
  if (existsSync(join(dir, "data", "apply-activities.json"))) { let A = null; try { A = JSON.parse(readFileSync(join(dir, "data", "apply-activities.json"), "utf8")); } catch (e) {} if (!(A && A.status === "approved")) bad.push("data/apply-activities.json is not approved"); }
  if (existsSync(join(dir, "data", "theory-library.json"))) { let T = null; try { T = JSON.parse(readFileSync(join(dir, "data", "theory-library.json"), "utf8")); } catch (e) {} if (!(T && T.status === "approved")) bad.push("data/theory-library.json is not approved"); }
  if (existsSync(join(dir, "data", "companion.json"))) { let D = null; try { D = JSON.parse(readFileSync(join(dir, "data", "companion.json"), "utf8")); } catch (e) {} if (!(D && D.status === "approved")) bad.push("data/companion.json is not approved"); }
  { const r = f => { try { return JSON.parse(readFileSync(join(dir, "data", f), "utf8")); } catch (e) { return null; } };
    const T = r("theory-library.json"); if (T) for (const e of T.entries || []) if (e.status !== "approved") bad.push("theory entry " + e.id + " is not approved");
    const S = r("speaking-way.json"); if (S) for (const p of S.posters || []) if (p.status === "held") bad.push("poster " + p.id + " is held");
    const C = r("companion.json"); if (C) for (const k of Object.keys(C.categories || {})) for (const x of ["proposed", "withdrawn"]) if (C.categories[k][x]) bad.push("companion.json " + k + "." + x + " is a draft");
    if (C && C.proposedTips) bad.push("companion.json proposedTips is a draft");
    const P = r("supports.json"); if (P) for (const a of P.assignments || []) { if (a.draftRubrics) bad.push("supports.json draftRubrics in " + a.id); for (const x of a.rubrics || []) if (x.status !== "approved") bad.push("supports.json rubric " + x.id + " is not approved"); } }
  const lm = join(dir, "media", "learn");
  if (existsSync(lm)) for (const e of readdirSync(lm, { withFileTypes: true })) if (e.isDirectory() && e.name !== "shared" && !keep[e.name]) bad.push("media/learn/" + e.name + "/ belongs to content that is not approved");
  // Dec 3: no preview-only card image (publish: "preview") may remain in a production artifact.
  const ld = join(dir, "data", "learn");
  if (existsSync(ld)) for (const f of readdirSync(ld).filter(x => x.endsWith(".json"))) { let L = null; try { L = JSON.parse(readFileSync(join(ld, f), "utf8")); } catch (e) {} if (L && Array.isArray(L.cards)) for (const c of L.cards) if (c.image && c.image.publish === "preview") bad.push("data/learn/" + f + " " + c.id + " has a preview-only image"); }
  return bad;
}

/** Copy src to out (which must not exist yet), filter, verify. */
export function buildProduction(src, out) {
  src = resolve(src); out = resolve(out);
  if (!existsSync(join(src, "index.html")) || !statSync(src).isDirectory()) throw new Error(src + " is not a site folder");
  if (out === src || out.startsWith(src + sep)) throw new Error("the artifact folder must be outside the source folder");
  if (existsSync(out)) throw new Error(out + " already exists; choose a new folder");
  mkdirSync(out, { recursive: true });
  cpSync(src, out, { recursive: true });
  const report = filterArtifact(out);
  return { report, problems: verifyArtifact(out) };
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = process.argv.slice(2);
  try {
    let problems, report = null;
    if (a[0] === "--verify") problems = verifyArtifact(resolve(a[1] || "_site"));
    else { if (a.length < 2) { console.error("usage: node tests/tools/learn-prod-filter.mjs <site> <artifact-folder> | --verify <folder>"); process.exit(2); } ({ report, problems } = buildProduction(a[0], a[1])); }
    if (report) {
      const n = Object.values(report).reduce((s, x) => s + x.length, 0);
      console.log(n ? "Left out of the production artifact (still in the repository and the preview):" : "Nothing to leave out: all learn content is approved (or awaiting).");
      for (const [k, v] of Object.entries(report)) if (v.length) console.log("  " + k + ": " + v.join(", "));
    }
    if (problems.length) { console.error("✗ The production artifact is not safe to deploy:"); problems.forEach(p => console.error("  - " + p)); process.exit(1); }
    console.log("✓ Production artifact verified: no unapproved concept lessons, Extended Learning entries, objective checks, recordings or lesson media.");
  } catch (e) { console.error("✗ " + e.message); process.exit(1); }
}
