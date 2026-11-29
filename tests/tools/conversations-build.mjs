#!/usr/bin/env node
// C12 Phase E (Nov 27, 2026): Speaking Lab Conversations, transcript first.
//
//   node tests/tools/conversations-build.mjs           write the generated files
//   node tests/tools/conversations-build.mjs --check   exit 1 if any generated file is out of date (tested)
//
// Sources (never edited by this tool; ChatGPT's scripts are kept byte-for-byte):
//   docs/c12/characters/v0.3/unit1-conversations-draft.json   Unit 1, seven episodes
//   docs/c12/conversations/unit3/unit3-conversations-draft.json  Unit 3, seven episodes
//   docs/c12/conversations/unit1-reflections.json             optional reflection questions (Claude draft)
//   docs/c12/characters/v0.3/character-registry.json          the four characters (identities unchanged)
//   docs/c12/conversations/unit1-recaps/unit1-recaps-draft.json  Beyond the Lesson: seven Unit 1 closing conversations
//                                                              (ChatGPT, Nov 28; turns kept byte-for-byte)
//   docs/c12/transfer/u1-take-it-with-you.json                 Take It With You transfer scenarios (Claude draft)
//   docs/c12/story/season-one/season-one.json, story/prologue/prologue.json   unit arcs and human themes
//   site/data/learn/index.json and the lesson files           the 52 concept lessons, in schedule order
//
// Writes:
//   site/data/learn/conversations/registry.json   all 52 concept lessons: one planned conversation each (status drafted,
//                                                 awaiting-package or planned), characters, unit arcs
//   site/data/learn/conversations/<id>.json       episode files, only for units listed in SITE_UNITS (Unit 1 pilot)
//   site/data/learn/conversations/u1-recap-0N.json  Beyond the Lesson closing conversations (kind "closing"), each with its
//                                                 lesson's Take It With You block; only RECAP_PILOT is shown to students
//   Portraits: none in the repository until likeness approval (G8; D2, Nov 28). A character's `portrait` is null until its
//   registry status starts with "approved"; the card then shows a name badge. Review builds add the private portraits.
//   docs/c12/conversations/REGISTRY.md            the readable registry
// Everything is draft: the production filter leaves all of it out (tests/tools/learn-prod-filter.mjs).
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const R = p => readFileSync(join(ROOT, p), "utf8"), J = p => JSON.parse(R(p));
const CHECK = process.argv.includes("--check");
const SITE_UNITS = [1];          // Mr. Bennett, Nov 27: complete the Unit 1 pilot first; later units stay in the registry only
// Beyond the Lesson (Nov 28 brief §2): pilot the Episode 1 opening and closing together before enabling the other six.
// The other six are built and validated as drafts and appear in teacher view only.
const RECAP_SOURCE = "docs/c12/conversations/unit1-recaps/unit1-recaps-draft.json";
const RECAP_PILOT = ["u1-recap-01"];
const TAKE_SOURCE = "docs/c12/transfer/u1-take-it-with-you.json";
const AWAITING = {};   // Unit 2's package arrived Nov 27 (evening); a unit listed here would read "awaiting package"
const SOURCES = [
  { unit: 1, file: "docs/c12/characters/v0.3/unit1-conversations-draft.json", shape: "turns" },
  { unit: 2, file: "docs/c12/conversations/unit2/unit2-conversations-draft.json", shape: "transcript" },
  { unit: 3, file: "docs/c12/conversations/unit3/unit3-conversations-draft.json", shape: "transcript" },
  { unit: 4, file: "docs/c12/conversations/unit4/unit4-conversations-draft.json", shape: "transcript" },
  { unit: 5, file: "docs/c12/conversations/unit5/unit5-conversations-draft.json", shape: "transcript" },
  { unit: 6, file: "docs/c12/conversations/unit6/unit6-conversations-draft.json", shape: "transcript" },
  // Extended Learning (optional enrichment; the package's unit is the string "extended-learning", schedule_key null).
  { unit: "x", file: "docs/c12/conversations/extended/extended-conversations-draft.json", shape: "transcript" }
];
// Optional extras that are not concept-lesson conversations (kept in the registry for the long-term plan).
const EXTRAS = [{ file: "docs/c12/conversations/unit6/finale-coda-draft.json", kind: "finale-coda", after: "season1-prologue final callback (Unit 6)" }];
const arr = a => Array.isArray(a) ? a : [];
const sha = s => createHash("sha256").update(s).digest("hex");
// One complete track per language (podcast style). A track appears only after tests/tools/conversation-assemble.py wrote
// its record (docs/c12/conversations/audio/<id>.<lang>.json: rev, duration, cues, reviewed). present = the MP3 is in
// site/media/narration/conversation/ (only after review: unreviewed recordings are never committed). A record from an older
// script keeps its rev, so the player treats it as stale and never plays it.
function audioFor(id) {
  const out = {};
  for (const lang of ["en", "es"]) {
    const rp = "docs/c12/conversations/audio/" + id + "." + lang + ".json";
    if (!existsSync(join(ROOT, rp))) continue;
    const A = J(rp);
    out[lang] = { present: existsSync(join(ROOT, "site/media/narration/conversation/" + id + "." + lang + ".mp3")), reviewed: A.reviewed === true, rev: A.rev, duration: A.duration, cues: A.cues.map(c => ({ turn: c.turn, start: c.start, end: c.end })), method: A.method };
    // Read-along (Nov 28): measured word timings from tests/tools/conversation-align.py, compact [turn, word, start, end].
    if (Array.isArray(A.words) && A.words.length) { out[lang].words = A.words.map(w => [w.turn, w.w, w.start, w.end]); out[lang].alignment = { source: A.alignment.source, coverage: A.alignment.coverage }; }
  }
  return out;
}
export const turnsRev = (turns, lang) => sha(turns.map(t => t.speaker + "\u0000" + t[lang]).join("\u0001")).slice(0, 12);

export function build() {
  const M = J("site/data/learn/index.json"), reg = J("docs/c12/characters/v0.3/character-registry.json");
  const season = J("docs/c12/story/season-one/season-one.json"), pro = J("docs/c12/story/prologue/prologue.json");
  const refl = J("docs/c12/conversations/unit1-reflections.json").questions;
  const lesson = id => J("site/data/learn/" + id + ".json");
  // The 52 concept lessons: core lessons in the order of their first (initial) placement, then Extended Learning.
  const order = [], keyOf = {};
  for (const p of M.placements) if ((p.kind || "initial") !== "review" && !keyOf[p.lesson]) { keyOf[p.lesson] = p.key; order.push(p.lesson); }
  // Schedule order: by the first class day (wWWdD sorts as text); lessons sharing a day keep the manifest's order.
  order.sort((a, b) => keyOf[a] < keyOf[b] ? -1 : keyOf[a] > keyOf[b] ? 1 : 0);
  const ext = M.extended.lessons.slice().sort((a, b) => a.order - b.order).map(l => l.lesson);
  const all = order.concat(ext);
  if (all.length !== 52) throw new Error("expected 52 concept lessons, found " + all.length);
  // Episodes from the packages, normalized; text copied exactly.
  const eps = {};
  for (const S of SOURCES) {
    const P = J(S.file);
    for (const e of P.episodes) {
      if (eps[e.lesson]) throw new Error("two conversations for " + e.lesson);
      if (!all.includes(e.lesson)) throw new Error(e.id + ": unknown lesson " + e.lesson);
      let turns, objectives, cards, continuity;
      if (S.shape === "turns") { turns = e.turns.map(t => ({ speaker: t.speaker, en: t.en, es: t.es })); objectives = e.learning_objectives; cards = e.source_cards; continuity = e.callback; }
      else {
        const en = e.transcript.en, es = e.transcript.es;
        if (en.length !== es.length || en.some((t, i) => t.speaker !== es[i].speaker)) throw new Error(e.id + ": English and Spanish speakers differ");
        turns = en.map((t, i) => ({ speaker: t.speaker, en: t.text, es: es[i].text })); objectives = e.objectives; cards = e.cards.map(c => c.id); continuity = e.continuity;
      }
      const L = lesson(e.lesson), have = new Set(L.cards.map(c => c.id));
      for (const c of cards) if (!have.has(c)) throw new Error(e.id + ": card " + c + " is not in " + e.lesson);
      const cast = [...new Set(turns.map(t => t.speaker))].map(n => { const c = reg.characters.find(x => x.name === n); if (!c) throw new Error(e.id + ": unknown speaker " + n); return c.id; });
      eps[e.lesson] = { unit: S.unit, source: S.file, raw: e, data: {
        id: e.id, lesson: e.lesson, unit: S.unit, title: e.title, status: "draft", review: { en: "draft", es: "draft" },
        cast, objectives, cards, continuity, turns,
        rev: { en: turnsRev(turns, "en"), es: turnsRev(turns, "es") },
        // Reflection: ChatGPT's own question when the package has one (Units 5-6), else Claude's draft (Unit 1).
        // Students see one question by default (questions[0], chosen not to repeat the script's closing question); any others
        // are shown to the instructor only (Mr. Bennett, Nov 27).
        reflection: e.reflection ? { author: "chatgpt", status: "draft", questions: Array.isArray(e.reflection) ? e.reflection : [e.reflection] }
          : refl[e.id] ? { author: "claude", status: "draft", questions: refl[e.id] } : null,
        audio: audioFor(e.id),
        // Read-along vocabulary (Nov 28): the lesson's own academic vocabulary (terms and student-friendly definitions as
        // written in the lesson), never new definitions. The card marks a term where the transcript uses it.
        vocab: arr(L.vocabulary).map(v => ({ id: v.id, term: v.term, def: v.def, pronounce: v.pronounce || null, cognate: !!v.cognate })),
        source: S.file
      } };
    }
  }
  // Beyond the Lesson: closing conversations linked to their opening by opening_id + opening_rev (the opening revision the
  // recap was written against), with their own revision ids. Validated here; the text is never changed.
  const RP = J(RECAP_SOURCE), TK = J(TAKE_SOURCE), recaps = {};
  for (const e of RP.episodes) {
    const O = Object.values(eps).find(x => x.data.id === e.opening_id);
    if (!O) throw new Error(e.id + ": opening " + e.opening_id + " not found");
    if (O.data.lesson !== e.lesson) throw new Error(e.id + ": lesson differs from its opening");
    for (const l of ["en", "es"]) if (O.data.rev[l] !== e.opening_rev[l]) throw new Error(e.id + ": written against opening rev " + e.opening_rev[l] + " but the opening is now " + O.data.rev[l] + " (" + l + "): ask for a review before rebuilding");
    if (keyOf[e.lesson] !== e.planned_day) throw new Error(e.id + ": planned_day " + e.planned_day + " is not the lesson's first class " + keyOf[e.lesson]);
    if (recaps[e.lesson]) throw new Error("two closing conversations for " + e.lesson);
    const L = lesson(e.lesson), have = new Set(L.cards.map(c => c.id));
    for (const c of e.cards) if (!have.has(c)) throw new Error(e.id + ": card " + c + " is not in " + e.lesson);
    const bank = J("site/data/learn/skills/" + e.lesson + ".json"), objs = new Set(bank.objectives.map(o => o.id));
    for (const o of e.objective_refs) if (!objs.has(o)) throw new Error(e.id + ": objective " + o + " is not in the " + e.lesson + " bank");
    const turns = e.turns.map(t => ({ speaker: t.speaker, en: t.en, es: t.es }));
    const cast = [...new Set(turns.map(t => t.speaker))].map(n => { const c = reg.characters.find(x => x.name === n); if (!c) throw new Error(e.id + ": unknown speaker " + n); return c.id; });
    if (cast.slice().sort().join() !== e.cast.slice().sort().join()) throw new Error(e.id + ": cast differs from the speakers");
    const T = TK.lessons[e.lesson] || null;
    recaps[e.lesson] = { source: RECAP_SOURCE, data: {
      id: e.id, kind: "closing", opening: e.opening_id, openingRev: e.opening_rev, lesson: e.lesson, unit: e.unit, plannedDay: e.planned_day,
      title: e.title, status: "draft", review: { en: e.review.en, es: e.review.es }, pilot: RECAP_PILOT.includes(e.id),
      cast, cards: e.cards, objectiveRefs: e.objective_refs, continuity: e.continuity, turns,
      rev: { en: turnsRev(turns, "en"), es: turnsRev(turns, "es") },
      // Instructor only: an optional alternative prompt, never another required student question (brief §2).
      transfer: e.teacher_transfer_prompt || null,
      audio: audioFor(e.id),
      vocab: O.data.vocab,
      // Take It With You (transfer of learning): optional, folded, stores nothing; scenarios are hypothetical.
      take: T ? { status: TK.status, author: TK.author, version: TK.version, review: TK.review,
        domains: Object.fromEntries([...new Set(T.scenarios.map(x => x.domain))].map(d => { if (!TK.domains[d]) throw new Error("unknown domain " + d); return [d, TK.domains[d]]; })),
        scenarios: T.scenarios, challenge: T.challenge } : null,
      source: RECAP_SOURCE
    } };
  }
  for (const l of Object.keys(TK.lessons)) if (!recaps[l]) throw new Error("Take It With You for " + l + " has no closing conversation");
  const unitOf = id => id.startsWith("x-") ? "x" : Number(id.slice(1, 2));
  const themes = {}; for (const g of pro.season_growth) themes[g.unit === "X" ? "x" : g.unit] = g.life_lesson;
  const arcs = season.episodes.map(e => ({ unit: e.unit, arc: e.theme, theme: themes[String(e.unit)], film: e.title }));
  let n = 0;
  const lessons = all.map(id => {
    const L = lesson(id), u = unitOf(id), E = eps[id];
    return { n: ++n, lesson: id, unit: u, key: keyOf[id] || null, lessonTitle: L.title,
      status: E ? "drafted" : AWAITING[u] ? "awaiting-package" : "planned",
      episode: E ? E.data.id : null, title: E ? E.data.title : null, cast: E ? E.data.cast : [],
      site: !!(E && SITE_UNITS.includes(u)), source: E ? E.source : null };
  });
  const characters = reg.characters.map(c => ({ id: c.id, name: c.name, age: c.age, grade: c.grade, role: c.role, alt: c.alt,
    // Likeness approval (G8) decides whether a portrait is shown; until then null, and the card shows a name badge.
    portrait: /^approved/i.test(String(c.portrait_status || "")) ? "media/conversations/portraits/" + c.id + "-112.webp" : null, width: 112, height: 112,
    status: { likeness: c.portrait_status, voice: c.voice_status } }));
  const registry = {
    $comment: "GENERATED by tests/tools/conversations-build.mjs: do not edit. Speaking Lab Conversations (C12 Phase E), draft. One planned conversation per concept lesson (52). Only units in siteUnits have episode files on the site; the rest are planning entries. Scripts come byte-for-byte from ChatGPT's packages (see source). Conversations are optional: never autoplay, never read by SkillScore, never a prerequisite, never required work. The production filter leaves all of it out until approved.",
    schema: 1, status: "draft", siteUnits: SITE_UNITS,
    recaps: Object.values(recaps).map(r => ({ id: r.data.id, lesson: r.data.lesson, opening: r.data.opening, key: r.data.plannedDay, title: r.data.title, cast: r.data.cast, pilot: r.data.pilot, take: !!r.data.take })),
    counts: { recaps: Object.keys(recaps).length, recapsPilot: RECAP_PILOT.length, lessons: 52, drafted: lessons.filter(l => l.status === "drafted").length, awaitingPackage: lessons.filter(l => l.status === "awaiting-package").length, planned: lessons.filter(l => l.status === "planned").length, onSite: lessons.filter(l => l.site).length },
    awaiting: AWAITING, arcs, characters, lessons,
    extras: EXTRAS.map(x => { const F = J(x.file); return { id: F.id, kind: x.kind, title: F.title, status: F.status, placement: F.placement, after: x.after, source: x.file, cast: [...new Set(F.transcript.en.map(t => t.speaker))] }; })
  };
  const files = { "site/data/learn/conversations/registry.json": JSON.stringify(registry, null, 1) + "\n" };
  for (const E of Object.values(eps)) if (SITE_UNITS.includes(E.unit)) files["site/data/learn/conversations/" + E.data.id + ".json"] =
    JSON.stringify(Object.assign({ $comment: "GENERATED by tests/tools/conversations-build.mjs from " + E.source + " (turns copied exactly). Draft: no audio is recorded; the transcript is the experience. audio.<lang> = {present, reviewed, rev} only after an authorized, ledgered recording." }, E.data), null, 1) + "\n";
  for (const r of Object.values(recaps)) files["site/data/learn/conversations/" + r.data.id + ".json"] =
    JSON.stringify(Object.assign({ $comment: "GENERATED by tests/tools/conversations-build.mjs from " + r.source + " (Beyond the Lesson closing conversation; turns copied exactly) and " + TAKE_SOURCE + " (take). Draft and optional: never a step, never read by SkillScore. pilot = shown to students (Episode 1 first); the others appear in teacher view only." }, r.data), null, 1) + "\n";
  files["docs/c12/conversations/REGISTRY.md"] = registryMd(registry, eps, recaps);
  return { files, registry, eps, recaps };
}

function registryMd(G, eps, recaps) {
  const t = x => x ? x.en : "—", U = u => u === "x" ? "Extended" : "Unit " + u;
  const lines = ["# Speaking Lab Conversations: episode registry (generated, draft)", "",
    "Generated by `node tests/tools/conversations-build.mjs` from the script packages and the lesson data. Do not edit by hand.", "",
    `**${G.counts.drafted} of 52** conversations are drafted in this repository; **${G.counts.awaitingPackage}** are awaiting a package; **${G.counts.planned}** are planned. On the site (draft, Unit 1 pilot): **${G.counts.onSite}**.`, ""];
  for (const [u, why] of Object.entries(G.awaiting)) lines.push(`- **Unit ${u}:** ${why}`);
  lines.push("", "## Season One arcs", "", "| Unit | Academic arc | Human theme | Film (draft title) |", "| --- | --- | --- | --- |");
  for (const a of G.arcs) lines.push(`| ${U(a.unit)} | ${a.arc} | ${a.theme || "—"} | ${a.film.en} |`);
  lines.push("", "## Characters (identities unchanged; likeness G8 and voices G9 pending)", "", "| Character | Age, grade | Role |", "| --- | --- | --- |");
  for (const c of G.characters) lines.push(`| ${c.name} | ${c.age}, ${c.grade} | ${c.role} |`);
  lines.push("", "## All 52 concept lessons", "", "| # | Unit | Lesson | First class | Status | Conversation | Cast | On site |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const l of G.lessons) lines.push(`| ${l.n} | ${U(l.unit)} | ${l.lessonTitle.en} (\`${l.lesson}\`) | ${l.key || "—"} | ${l.status} | ${l.episode ? t(l.title) + " (`" + l.episode + "`)" : "—"} | ${l.cast.map(c => c[0].toUpperCase() + c.slice(1)).join(", ") || "—"} | ${l.site ? "yes" : "no"} |`);
  lines.push("", "## Beyond the Lesson: closing conversations (Unit 1, draft)", "",
    "Optional, after the lesson's last card and before the SkillScore Challenge. Pilot: " + G.recaps.filter(r => r.pilot).map(r => "`" + r.id + "`").join(", ") + " is shown to students; the others appear in teacher view only.", "",
    "| Closing | Opening | First class | Cast | Take It With You | Shown to students |", "| --- | --- | --- | --- | --- | --- |");
  for (const r of G.recaps) lines.push(`| ${r.title.en} (\`${r.id}\`) | \`${r.opening}\` | ${r.key} | ${r.cast.map(c => c[0].toUpperCase() + c.slice(1)).join(", ")} | ${r.take ? "yes" : "—"} | ${r.pilot ? "yes (pilot)" : "teacher view only"} |`);
  lines.push("", "## Optional extras (not concept-lesson conversations)", "");
  for (const x of G.extras) lines.push(`- **${x.title.en}** (\`${x.id}\`, ${x.kind}, ${x.status}): ${x.placement} Source: \`${x.source}\`.`);
  lines.push("", "## Continuity notes (for writers and review; not shown to students)", "");
  for (const l of G.lessons) if (l.episode) { const e = eps[l.lesson].data; lines.push(`- **${e.id}** ${e.title.en}: ${e.continuity}`); }
  return lines.join("\n") + "\n";
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const { files } = build(), stale = [];
  // Portraits: an approved likeness needs its small copy in site/ (tests/tools/conversation-portraits.py); unapproved
  // likenesses must not be in site/ at all (D2).
  for (const c of build().registry.characters) {
    const t = "site/media/conversations/portraits/" + c.id + "-112.webp";
    if (c.portrait && !existsSync(join(ROOT, t))) stale.push(t + " (approved likeness: run python3 tests/tools/conversation-portraits.py)");
    if (!c.portrait && existsSync(join(ROOT, t))) stale.push(t + " (likeness not approved: must not be in site/)");
  }
  const dir = join(ROOT, "site/data/learn/conversations");
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (!files["site/data/learn/conversations/" + f]) { if (CHECK) stale.push("extra site/data/learn/conversations/" + f); else rmSync(join(dir, f)); }
  for (const [p, s] of Object.entries(files)) {
    const full = join(ROOT, p);
    if (!existsSync(full) || readFileSync(full, "utf8") !== s) { if (CHECK) stale.push(p); else { mkdirSync(dirname(full), { recursive: true }); writeFileSync(full, s); } }
  }
  if (CHECK) { if (stale.length) { console.error("out of date (run node tests/tools/conversations-build.mjs):\n  " + stale.join("\n  ")); process.exit(1); } console.log("conversations: up to date"); }
  else console.log("conversations: wrote " + Object.keys(files).length + " files");
}
