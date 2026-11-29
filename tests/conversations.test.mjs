// C12 Phase E (Nov 27, 2026): Speaking Lab Conversations, transcript first. ChatGPT's scripts are kept byte-for-byte; one
// registry plans a conversation for each of the 52 concept lessons; only the Unit 1 pilot is on the site (draft). A
// conversation is optional: no autoplay, no player without a recording, nothing stored or scored, never a step or a
// prerequisite, and the production filter leaves all of it out. Docs: docs/c12/PHASE_E_CONVERSATIONS_PLAN.md §11.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { C, units } from "./tools/learn-lib.mjs";
import { build, turnsRev } from "./tools/conversations-build.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8"), J = p => JSON.parse(read(p));
const CV = (() => { const c = {}; vm.runInNewContext(read("site/js/conversations.js"), c); return c.SLConv.core; })();
const G = build(), R = J("site/data/learn/conversations/registry.json");
const PKG = { 1: "docs/c12/characters/v0.3/unit1-conversations-draft.json", 2: "docs/c12/conversations/unit2/unit2-conversations-draft.json", 3: "docs/c12/conversations/unit3/unit3-conversations-draft.json",
  4: "docs/c12/conversations/unit4/unit4-conversations-draft.json", 5: "docs/c12/conversations/unit5/unit5-conversations-draft.json", 6: "docs/c12/conversations/unit6/unit6-conversations-draft.json", x: "docs/c12/conversations/extended/extended-conversations-draft.json" };

test("generated files are current (node tests/tools/conversations-build.mjs)", () => {
  for (const [p, s] of Object.entries(G.files)) assert.equal(read(p), s, p + " is out of date");
  const site = readdirSync(join(ROOT, "site/data/learn/conversations")).map(f => "site/data/learn/conversations/" + f).sort();
  assert.deepEqual(site, Object.keys(G.files).filter(p => p.startsWith("site/")).sort(), "no extra or missing site files");
  // Updated (Nov 28, D2): character likenesses stay out of the public repository until likeness approval (G8). No portrait,
  // casting reference or gallery embedding them is in the repository; the registry has no portrait path; the card shows a
  // name badge. The private files are listed (with hashes) in docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256.
  assert.ok(R.characters.every(c => c.portrait === null && !/^approved/i.test(c.status.likeness)), "no likeness approved yet");
  assert.ok(!existsSync(join(ROOT, "site/media/conversations/portraits")) || readdirSync(join(ROOT, "site/media/conversations/portraits")).length === 0);
  const listed = read("docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256").split("\n").filter(l => /^[0-9a-f]{64}  /.test(l)).map(l => l.slice(66));
  assert.equal(listed.length, 13);
  for (const f of listed) assert.ok(!existsSync(join(ROOT, f)), f + " must not be in the repository");
  const badge = CV.card(J("site/data/learn/conversations/u1-conversation-01.json"), R, { lang: "en" });
  assert.match(badge, /<figure class="cv-person cv-badge" data-nr-speaker="jordan"><span class="cv-initial" aria-hidden="true">J<\/span><figcaption>Jordan<\/figcaption><\/figure>/);
  assert.doesNotMatch(badge, /portraits\//);
});

test("every script is ChatGPT's, byte-for-byte, with matching speakers in both languages", () => {
  let n = 0;
  for (const [u, file] of Object.entries(PKG)) for (const e of J(file).episodes) {
    const mine = G.eps[e.lesson].data; n++;
    const en = e.turns ? e.turns.map(t => [t.speaker, t.en]) : e.transcript.en.map(t => [t.speaker, t.text]);
    const es = e.turns ? e.turns.map(t => [t.speaker, t.es]) : e.transcript.es.map(t => [t.speaker, t.text]);
    assert.deepEqual(mine.turns.map(t => [t.speaker, t.en]), en, e.id + " English");
    assert.deepEqual(mine.turns.map(t => [t.speaker, t.es]), es, e.id + " Spanish");
    assert.deepEqual(mine.title, e.title, e.id + " title");
    assert.equal(mine.rev.en, turnsRev(mine.turns, "en")); assert.equal(mine.rev.es, turnsRev(mine.turns, "es"));
  }
  assert.equal(n, 52, "all 52 concept lessons: Units 1-6 and Extended Learning (7 + 11 + 7 + 6 + 5 + 11 + 5)");
  // The four characters keep their identities: the registry copy in each package is byte-identical to v0.3.
  const reg = J("docs/c12/characters/v0.3/character-registry.json");
  assert.deepEqual(R.characters.map(c => [c.id, c.name, c.age, c.grade, c.role]), reg.characters.map(c => [c.id, c.name, c.age, c.grade, c.role]));
});

test("the registry plans one conversation for each of the 52 concept lessons, in schedule order", () => {
  assert.equal(R.lessons.length, 52);
  // Updated (Nov 28): the counts now also report the Beyond the Lesson closing conversations (7, of which 1 is the pilot);
  // the 52 opening conversations are unchanged.
  assert.deepEqual(R.counts, { recaps: 7, recapsPilot: 1, lessons: 52, drafted: 52, awaitingPackage: 0, planned: 0, onSite: 7 });
  assert.equal(new Set(R.lessons.map(l => l.lesson)).size, 52);
  for (const l of R.lessons) assert.ok(existsSync(join(ROOT, "site/data/learn", l.lesson + ".json")), l.lesson);
  // Updated (Nov 27, evening): Unit 2's package arrived; every lesson now has a drafted conversation.
  assert.ok(R.lessons.every(l => l.status === "drafted" && l.episode), "all 52 drafted");
  // Schedule order: within each unit the episodes run in their class-day order, which is also ChatGPT's numbering.
  // Extended Learning follows the site's catalog order (index.json extended.order: toast 3, awards 4); ChatGPT's package
  // numbers awards 03 and toast 04. Decided Nov 27 (Mr. Bennett): keep the catalog order and the permanent episode ids.
  assert.deepEqual(R.lessons.filter(l => l.unit === "x").map(l => l.episode), ["x-conversation-01", "x-conversation-02", "x-conversation-04", "x-conversation-03", "x-conversation-05"]);
  for (const u of [1, 2, 3, 4, 5, 6]) assert.deepEqual(R.lessons.filter(l => l.unit === u).map(l => Number(l.episode.slice(-2))), R.lessons.filter(l => l.unit === u).map((l, i) => i + 1), "unit " + u + " in order");
  assert.ok(R.lessons.filter(l => l.unit === "x").every(l => l.status === "drafted" && l.episode && !l.site && !l.key), "Extended Learning: drafted, optional (no class day), not on the site");
  assert.deepEqual(R.lessons.filter(l => l.site).map(l => l.unit), [1, 1, 1, 1, 1, 1, 1], "only the Unit 1 pilot is on the site");
  assert.deepEqual(R.siteUnits, [1]);
  assert.equal(R.extras[0].id, "season1-unit6-finale-coda", "the optional finale coda is kept in the long-term plan, not as a lesson conversation");
  assert.equal(R.status, "draft");
  for (const l of R.lessons.filter(l => l.site)) { const E = J("site/data/learn/conversations/" + l.episode + ".json"); assert.equal(E.status, "draft"); assert.deepEqual(E.audio, {}, "no recordings yet"); }
});

test("the card: transcript in both languages, optional, no player without a recording, teacher notes only for the teacher", () => {
  const E = J("site/data/learn/conversations/u1-conversation-05.json");
  for (const lang of ["en", "es"]) {
    const h = CV.card(E, R, { lang, teacher: false, player: () => "<PLAYER>" });
    // Updated (Nov 28): vocabulary terms are buttons now, so compare the visible text (definitions and markup removed).
    const vis = x => x.replace(/<span class="cv-def"[^>]*>[\s\S]*?<\/span>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    for (const t of E.turns) { assert.ok(vis(h).includes(vis(CV.lineHtml(t.en))), "English turn"); assert.ok(vis(h).includes(vis(CV.lineHtml(t.es))), "Spanish turn"); }
    assert.doesNotMatch(h, /<PLAYER>|<audio|autoplay|data-nr=/, "no recording: no player at all");
    assert.match(h, /<details class="cv-read">/, "the transcript opens with one click; it is not a step");
    assert.match(h, lang === "es" ? /Opcional/ : /Optional/);
    assert.match(h, lang === "es" ? /Nunca afecta tu SkillScore ni tu progreso/ : /It never affects your SkillScore or your progress/);
    assert.doesNotMatch(h, /cv-teacher|Teacher note|Nota para el profesor/);
    assert.match(h, /<i class="cv-dir">\(pause\)<\/i>/, "audio tags read as a short stage note, never as brackets");
    assert.match(h, /Think about it \(optional\)|Piénsalo \(opcional\)/);
    // One reflection question by default (Mr. Bennett, Nov 27); the second is for the instructor only.
    assert.equal((h.match(/class="cv-q"/g) || []).length, 1); assert.ok(h.includes(E.reflection.questions[0][lang === "es" ? "es" : "en"].replace(/'/g, "&#39;")));
    assert.ok(!h.includes(E.reflection.questions[1][lang === "es" ? "es" : "en"].replace(/'/g, "&#39;")), "extra questions are not shown to students");
    assert.match(h, /You don't need to write or share your answers\.|No necesitas escribir ni compartir tus respuestas\./);
  }
  const t = CV.card(E, R, { lang: "en", teacher: true, lessonCards: J("site/data/learn/u1-delivery-fundamentals.json").cards });
  assert.match(t, /cv-teacher/); assert.match(t, /Audio: not recorded/); assert.match(t, /More reflection questions \(instructor only\):/); assert.ok(t.includes(E.reflection.questions[1].en.replace(/'/g, "&#39;"))); assert.match(t, /href="#\/concept\/u1-delivery-fundamentals\/card\/c03"/);
  assert.match(CV.card(E, R, { lang: "en", support: "guided" }), /<details class="cv-other" open>/, "Phase D level 1: the other language starts open");
  assert.match(CV.card(E, R, { lang: "en", support: "independent" }), /<details class="cv-other">/, "other levels: one click away");
  // Every portrait has bilingual alt text and its real size (never cropped or stretched).
  for (const c of R.characters) { assert.ok(c.alt.en && c.alt.es, c.id); assert.equal(c.width, 112); assert.equal(c.height, 112); }
  const esc = CV.card(Object.assign({}, E, { turns: [{ speaker: "Maya", en: "<script>x</script>", es: "<b>" }] }), R, { lang: "en" });
  assert.doesNotMatch(esc, /<script>x/, "all text is escaped"); assert.match(esc, /&lt;script&gt;x/); assert.match(esc, /<span class="cv-said">&lt;b&gt;<\/span>/);
});

test("audio states follow the narration rules: none, missing, stale, unreviewed (local only), ok", () => {
  const E = J("site/data/learn/conversations/u1-conversation-01.json"), rev = E.rev.en;
  const st = a => CV.audioState(Object.assign({}, E, { audio: a }), "en", { local: false });
  assert.equal(st({}).state, "none");
  assert.equal(st({ en: { present: false } }).state, "missing");
  assert.equal(st({ en: { present: true, reviewed: true, rev: "old" } }).state, "stale");
  assert.equal(st({ en: { present: true, reviewed: false, rev } }).playable, false, "unreviewed never plays on a published site");
  assert.equal(CV.audioState(Object.assign({}, E, { audio: { en: { present: true, reviewed: false, rev } } }), "en", { local: true }).playable, true);
  assert.equal(st({ en: { present: true, reviewed: true, rev } }).state, "ok");
  assert.match(st({}).src, /^media\/narration\/conversation\/u1-conversation-01\.en\.mp3$/, "same-site narration path, played only by js/narration.js");
  const h = CV.card(Object.assign({}, E, { audio: { en: { present: true, reviewed: true, rev } } }), R, { lang: "en", player: s => '<PLAYER state="' + s.state + '">' });
  assert.match(h, /<PLAYER state="ok">/, "a recording uses the one narration player");
});

test("placement: the first card of a first-time placement only; never on review placements or later cards", () => {
  const L = J("site/data/learn/u1-respectful-audience.json");
  const o = k => ({ lang: "en", path: "hs", support: "supported", teacher: false, placement: { kind: k }, labs: units.labNames, studios: {}, convo: '<div class="cv-slot" data-cv-slot="u1-respectful-audience"></div>' });
  assert.equal((C.view.guided(L, o("initial"), 0).match(/data-cv-slot=/g) || []).length, 1);
  assert.doesNotMatch(C.view.guided(L, o("initial"), 1), /data-cv-slot=/);
  assert.doesNotMatch(C.view.guided(L, o("initial"), L.cards.length), /data-cv-slot=/, "not on the end panel");
  assert.doesNotMatch(C.view.guided(L, o("review"), 0), /data-cv-slot=/);
  const learn = read("site/js/learn.js");
  assert.match(learn, /o\.convo = CV \? CV\.slot\(L\.id\) : "";/);
  assert.match(learn, /root\.SLConv && root\.SLConv\.slot && CUR\.src === "site"/, "site lessons only");
});

test("isolation: nothing stored, scored, counted or played automatically", () => {
  const src = read("site/js/conversations.js");
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|document\.cookie/, "stores nothing");
  assert.doesNotMatch(src, /new Audio|<audio|\.play\(|autoplay[=:]|\.autoplay|speechSynthesis/, "never plays by itself; js/narration.js is the only player");
  assert.doesNotMatch(src, /SLSkill|speakup-skill|speakup-learn|SLChecklist|SLAchieve/, "never touches SkillScore, progress, the checklist or achievements");
  for (const f of ["site/js/skillscore.js", "site/js/unitreview.js", "site/js/checklist.js", "site/js/achievements.js", "site/js/progress.js"])
    assert.doesNotMatch(read(f), /SLConv|conversations\//, f + " never reads conversations");
  assert.deepEqual([...src.matchAll(/getJ\("([^"]+)"/g)].map(m => m[1]), ["data/learn/conversations/registry.json", "data/learn/conversations/"], "fetches only its own same-site data");
  assert.match(src, /X\.teacherOn && X\.teacherOn\(\)/, "the registry page is teacher view only");
});

test("classroom technology policy: every conversation script, in the site and in the packages", () => {
  const bad = /phones? (are|is) checked in|check(ed)? in (your|their) phones?|phones? away in (your|the) (bag|backpack)|silence your phone/i;
  const files = [...readdirSync(join(ROOT, "site/data/learn/conversations")).map(f => "site/data/learn/conversations/" + f), ...Object.values(PKG), "docs/c12/conversations/unit6/finale-coda-draft.json"];
  for (const f of files) assert.doesNotMatch(read(f), bad, f);
  assert.match(read("docs/c12/story/prologue/prologue.json"), /Personal phones are already put away in accordance with school policy\. No earbuds are visible\. Audience laptops are closed during presentations, except where an approved accommodation requires otherwise\./, "Mr. Bennett's shot 05 wording");
  assert.doesNotMatch(read("docs/c12/story/prologue/prologue.json"), /checked in/);
});

test("production: no draft conversation, registry or portrait ships", () => {
  // The real-site build in tests/learn-l2.test.mjs checks the artifact has no data/learn/conversations/ or media/conversations/;
  // here: the filter and the independent verifier both require approval in both languages.
  const f = read("tests/tools/learn-prod-filter.mjs");
  assert.match(f, /REG\.status === "approved" && REG\.review && REG\.review\.en === "approved" && REG\.review\.es === "approved"/);
  assert.match(f, /E\.status === "approved" && E\.review && E\.review\.en === "approved" && E\.review\.es === "approved"\)\) \{ rmSync/);
  assert.match(f, /bad\.push\("data\/learn\/conversations\/" \+ f \+ " is not approved"\)/);
  assert.match(f, /bad\.push\("media\/conversations\/ is in the artifact without an approved registry"\)/);
});

test("The Misunderstanding is kept as a standalone case study, with a note and nothing else changed", () => {
  const ep = J("site/data/btp/episode-1.json");
  assert.match(ep.standalone.en, /^A standalone case study\./); assert.ok(ep.standalone.es);
  assert.match(read("site/js/btp.js"), /ep\.standalone \? `<p class="btp-standalone">/);
});
