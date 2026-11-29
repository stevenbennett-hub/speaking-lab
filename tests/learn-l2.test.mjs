// Concept lessons, slice L2: the guided note-card renderer and its printable version (pure HTML builders in
// site/js/learn.js, core.view), and the production deploy safeguard (tests/tools/learn-prod-filter.mjs, deploy.yml).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, cpSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { C, ROOT, SITE, EXAMPLES, readJson, lessons, narrationData } from "./tools/learn-lib.mjs";
import { buildProduction, verifyArtifact } from "./tools/learn-prod-filter.mjs";

const V = C.view, clone = x => JSON.parse(JSON.stringify(x));
const EX = readJson(join(EXAMPLES, "u6-understanding-persuasion.example.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const studios = Object.fromEntries(readJson(join(SITE, "data/studios.json")).experiences.map(s => [s.id, s]));
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios }, x);
const count = (s, re) => (s.match(re) || []).length;
/** The example without placeholder markers, as an approved lesson (for filter tests and student-view rendering). */
function approved(id = "u6-understanding-persuasion") {
  const L = JSON.parse(JSON.stringify(EX).replace(/TEMPORARY PLACEHOLDER\. |MARCADOR TEMPORAL\. /g, ""));
  delete L.$comment; L.id = id; L.status = "approved"; L.review = { en: "approved", es: "approved" }; L.version = "1.0.0";
  L.changes.push({ version: "1.0.0", date: "2026-11-25", by: "test", note: "approved fixture" });
  return L;
}

test("guided view: one note card at a time, with progress, Back/Continue and a focus target", () => {
  const first = V.guided(EX, O(), 0);
  assert.equal(count(first, /<article class="lr-card/g), 1, "exactly one card on screen");
  assert.match(first, /<p class="lr-count" id="lr-count">Card 1 of 7<\/p>/);
  assert.equal(count(first, /class="lr-dot/g), 7); assert.equal(count(first, /aria-current="step"/g), 1);
  assert.match(first, /<button type="button" class="btn lr-back" data-lr-go="-1" disabled>/, "Back is disabled on the first card");
  assert.match(first, /class="btn primary lr-next" data-lr-go="1">Continue →/);
  assert.match(first, /<h2 id="lr-h" tabindex="-1" class="lr-h2">/, "the card heading receives focus after navigation");
  assert.match(first, /role="status" aria-live="polite" id="lr-live"/);
  assert.match(first, /aria-label="Go to card 3: /, "each progress step names its card");
  const last = V.guided(EX, O(), 6);
  assert.match(last, /data-lr-go="7">Finish →/);
  const end = V.guided(EX, O(), 7);
  assert.match(end, /You reached the end of this lesson/); assert.match(end, /href="#\/concept\/u6-understanding-persuasion\/print"/);
  assert.doesNotMatch(end, /lr-next/); assert.match(end, /<h2 class="lr-h2">Sources and credits|<section class="lr-sources"><h2 class="lr-h3">Sources and credits/);
  assert.equal(V.guided(EX, O(), 99), end, "out-of-range positions clamp to the end panel");
  // About N minutes, per pathway.
  assert.match(first, /About 12 minutes/); assert.match(V.guided(EX, O({ path: "col" }), 0), /About 16 minutes/);
});

test("reviews show the review plan's cards, its introduction and a Review label", () => {
  const r = V.guided(EX, O({ placement: { kind: "review" } }), 0);
  assert.match(r, /Card 1 of 3/); assert.match(r, /lr-chip is-review">Review/); assert.match(r, /lr-reviewintro/);
  assert.match(r, /data-lr-card="c03"/); assert.match(r, /About 5 minutes/);
  assert.match(V.guided(EX, O({ placement: { kind: "review" } }), 3), /href="#\/concept\/u6-understanding-persuasion\/review\/print"/);
});

test("English and Spanish: the reader's language, a marked English fallback, and side-by-side text for guided support", () => {
  const es = V.guided(EX, O({ lang: "es" }), 1);
  assert.match(es, /Tarjeta 2 de 7/); assert.match(es, /Palabras de hoy/); assert.match(es, /Continuar →/);
  const L = clone(EX); L.cards[0].body.es = [""]; L.review.es = "draft";
  const fb = V.guided(L, O({ lang: "es" }), 0);
  assert.match(fb, /<p lang="en">TEMPORARY PLACEHOLDER\. Every day[^<]*<span class="lr-soon">\(Español próximamente\)<\/span>/, "missing Spanish shows English, marked and tagged lang=en");
  assert.match(V.guided(EX, O({ lang: "es", support: "guided" }), 2), /<span class="sl2-alt lr-alt" lang="en">/, "guided support adds the other language underneath");
  assert.doesNotMatch(V.guided(EX, O({ lang: "es", support: "supported" }), 2), /lr-alt/);
});

test("multilingual learner scaffolds follow the language-support preference", () => {
  const g = V.guided(EX, O({ support: "guided" }), 1), s = V.guided(EX, O({ support: "supported" }), 1), i = V.guided(EX, O({ support: "independent" }), 1);
  assert.match(g, /<aside class="lr-mll" aria-label="Language help">/); assert.match(g, /Sentence starters/); assert.match(g, /Persuasión significa ___\./, "guided frames show both languages");
  assert.match(s, /<aside class="lr-mll"/); assert.doesNotMatch(s, /Persuasión significa/);
  assert.match(i, /<details class="lr-mll"><summary>Language help<\/summary>/, "independent: folded, one click away");
});

test("college extensions appear only on the college pathway", () => {
  const hs = Array.from({ length: 8 }, (_, k) => V.guided(EX, O(), k)).join("");
  assert.doesNotMatch(hs, /College extension|data-lr-card="c06"|College goal/);
  const col0 = V.guided(EX, O({ path: "col" }), 0), col5 = V.guided(EX, O({ path: "col" }), 5);
  assert.match(col0, /Card 1 of 8/); assert.match(col0, /<b>College goal:<\/b>/);
  assert.match(col5, /data-lr-card="c06"/); assert.match(col5, /lr-card lr-type-concept is-col/); assert.match(col5, /<p class="lr-kicker lr-colkick">College extension<\/p>/);
});

test("vocabulary, example, check, takeaway and lab cards are accessible and never rely on color or icons alone", () => {
  const vocab = V.guided(EX, O(), 1);
  assert.match(vocab, /<dl class="lr-vocab"><div class="lr-term"><dt>persuasion<\/dt><dd>/);
  const ex = V.guided(EX, O(), 3);
  assert.match(ex, /<span aria-hidden="true">✓<\/span> Example<\/p>/); assert.match(ex, /<span aria-hidden="true">✗<\/span> Not an example<\/p>/);
  assert.match(ex, /<details class="lr-whybox"><summary>Why\?<\/summary>/);
  const ck = V.guided(EX, O(), 4);
  // Updated assertion (L3): checks are now answerable (native radio buttons in a fieldset); the non-interactive preview
  // form is kept for print and for interactive: false.
  assert.match(ck, /<fieldset class="lr-check" data-lr-check="k1" aria-describedby="lr-hint-k1"><legend class="lr-prompt">/);
  assert.equal(count(ck, /<input type="radio" name="lr-k1"/g), 3); assert.match(ck, /data-lr-check-go="k1">Check my response<\/button>/); // Updated Nov 28, 2026: the handoff's button label
  assert.match(ck, /role="status" aria-live="polite"/); assert.match(ck, /Practice: try as many times as you like\. It isn't graded\./);
  assert.doesNotMatch(V.guided(EX, O({ interactive: false }), 4), /<input/);
  assert.match(ck, /<details class="lr-notes"><summary>Answer notes \(teacher preview\)/); assert.doesNotMatch(V.guided(EX, O({ teacher: false }), 4), /Answer notes/, "students never see answer notes");
  const tk = V.guided(EX, O(), 5);
  assert.match(tk, /<ul class="lr-take"><li><span aria-hidden="true" class="lr-star">★<\/span> /);
  const lab = V.guided(EX, O(), 6);
  assert.match(lab, /<a class="btn lr-linkbtn" href="#\/labs\/plab">Persuasion &amp; Rhetoric Lab<\/a>/);
  assert.match(lab, /href="https:\/\/stevenbennett-hub\.github\.io\/ad-detective\/" target="_blank" rel="noopener">Ad Detective: The Art of Persuasion <span class="sr">\(opens in a new tab\)<\/span> ↗/);
  assert.match(V.guided(EX, O({ adHref: h => h.replace("ad-detective/", "ad-detective-preview/") }), 6), /ad-detective-preview\//, "the preview build's Ad Detective address is used");
  const off = V.guided(EX, O({ studios: Object.assign({}, studios, { "ad-detective": Object.assign({}, studios["ad-detective"], { status: "coming" }) }) }), 6);
  assert.match(off, /<span class="btn lr-linkbtn is-off" aria-disabled="true">Ad Detective/, "an unavailable studio never links");
});

test("text is escaped, **bold** is the only formatting, and missing or present visuals are handled gracefully", () => {
  const L = clone(EX); L.cards[2].body.en = ["A <script>alert(1)</script> and **key idea**."];
  const html = V.guided(L, O(), 2);
  assert.match(html, /A &lt;script&gt;alert\(1\)&lt;\/script&gt; and <strong>key idea<\/strong>\./); assert.doesNotMatch(html, /<script>/);
  // Planned visual (present: false): teachers see the plan; students see nothing; print gives the description.
  assert.match(html, /<p class="lr-visual-missing" role="note"><span aria-hidden="true">▣<\/span> <b>Planned visual, not added yet:<\/b> A line with three points/);
  assert.doesNotMatch(V.guided(L, O({ teacher: false }), 2), /lr-visual-missing|<img/);
  assert.match(V.printable(L, O()), /\[Image: A line with three points labeled strengthen, change and act\.\]/);
  // A present visual: alt text, caption and credit; an optional dark-mode version.
  L.cards[2].image.present = true; L.cards[2].image.caption = { en: "The persuasion continuum", es: "El continuo de la persuasión" };
  const fig = V.guided(L, O({ teacher: false }), 2);
  assert.match(fig, /<figure class="lr-figure"><img class="lr-img" src="media\/learn\/u6-understanding-persuasion\/continuum\.svg" alt="A line with three points labeled strengthen, change and act\." loading="lazy" decoding="async">/);
  assert.match(fig, /<figcaption><span class="lr-cap">The persuasion continuum<\/span> <span class="lr-credit">/);
  L.cards[2].image.dark = "media/learn/u6-understanding-persuasion/continuum-dark.svg";
  assert.equal(count(V.guided(L, O(), 2), /<img class="lr-img lr-img-(light|dark)"/g), 2);
  assert.equal(count(V.printable(L, O()), /<img /g), 1, "print uses the light version only");
});

test("draft and review indicators: placeholder, draft and approved, with language review and version for teachers only", () => {
  assert.match(V.guided(EX, O(), 0), /lr-chip is-warn">Temporary placeholder content/);
  const D = clone(EX); D.status = "draft"; assert.match(V.guided(D, O(), 0), /lr-chip is-draft">Draft: not yet approved by Mr\. Bennett/);
  const A = approved(); const a = V.guided(A, O({ teacher: false }), 0);
  assert.match(a, /lr-chip is-ok">Approved/); assert.doesNotMatch(a, /Language review|v1\.0\.0|lr-meta/);
  assert.match(V.guided(A, O(), 0), /Language review: English approved · Spanish approved<\/span> <span class="lr-chip">v1\.0\.0/);
  assert.match(V.guided(EX, O(), 0), /<p class="lr-meta sl2-noprint">c01 · intro · s2<\/p>/);
});

test("printable version: every card of the pathway in order, practice first and answer notes on the last page", () => {
  const p = V.printable(EX, O());
  const order = [...p.matchAll(/<span class="lr-pnum">(\d+)\.<\/span>/g)].map(m => Number(m[1]));
  assert.deepEqual(order, [1, 2, 3, 4, 5, 6, 7]);
  assert.match(p, /Circle your answer\./); assert.match(p, /<ol class="lr-opts lr-opts-print" type="A">/);
  const ans = p.indexOf('<section class="lr-answers">'), lastCard = p.lastIndexOf('<section class="lr-pcard');
  assert.ok(ans > lastCard, "answer notes come after every card");
  assert.ok(p.indexOf("Not yet. They already agree.") > ans, "feedback appears only in the answer notes");
  assert.match(p, /<b>Why\?<\/b> It asks the audience to act\./, "reasons are written out, not folded");
  assert.match(p, /<li>Persuasion &amp; Rhetoric Lab [^<]*Practice spotting persuasive goals\.<\/li>/, "links print as names");
  assert.match(p, /<section class="lr-sources"><h2 class="lr-h3">Sources and credits/);
  assert.match(p, /data-lr-print-now/); assert.doesNotMatch(p, /lr-notes|Answer notes \(teacher preview\)/);
  assert.match(p, /The answer notes are on the last page, so you can try first\./);
  assert.deepEqual([...V.printable(EX, O({ path: "col" })).matchAll(/<span class="lr-pnum">(\d+)\.<\/span>/g)].length, 8, "college print includes the extension card");
  assert.equal([...V.printable(EX, O({ placement: { kind: "review" } })).matchAll(/<span class="lr-pnum">/g)].length, 3);
  assert.match(V.printable(EX, O({ lang: "es" })), /Encierra tu respuesta\./);
});

test("the renderer sends and plays nothing, stores only speakup-learn-v1, and students never reach a lesson yet", () => {
  const src = readFileSync(join(SITE, "js/learn.js"), "utf8");
  // Updated assertion (L3): one storage write exists, for the practice record only (saveP → speakup-learn-v1).
  // Updated Nov 28, 2026 (finding 008, Mr. Bennett): a second write keeps the optional journal timer's state for the class
  // day (speakup-timer-v1: date, minutes, start time, elapsed, hidden). No answers, text or names.
  assert.equal(count(src, /setItem\(/g), 2); assert.match(src, /root\.localStorage\.setItem\(PKEY, JSON\.stringify\(P\)\)/);
  assert.match(src, /root\.localStorage\.setItem\(TKEY, JSON\.stringify\(\{ day: t\.day, min: t\.min, startedAt: t\.startedAt, elapsed: t\.elapsed, hidden: !!t\.hidden \}\)\)/); assert.match(src, /var TKEY = "speakup-timer-v1"/); assert.match(src, /var PKEY = "speakup-learn-v1";/);
  assert.doesNotMatch(src, /removeItem|sessionStorage|indexedDB|document\.cookie|new Audio|<audio|\.play\(|speechSynthesis|XMLHttpRequest|sendBeacon|WebSocket/);
  assert.match(src, /var allowed = function \(\) \{ var c = ctx\(\); return c\.teacher \|\| c\.preview; \};/);
  assert.match(src, /if \(!allowed\(\)\) return '<div class="wrap sl2 app-view" id="sl2-main"><div class="sl2-card lr-msg" data-notr><h1 class="sl2-h1">' \+ Lx\("Coming soon"/);
  // Updated assertion (L5): a student may open an APPROVED lesson (Guided Learning, its printable version). api.lesson
  // returns only lessons students may see, so drafts and placeholders still show "Coming soon".
  assert.match(src, /if \(!allowed\(\)\) \{\n\s+if \(a\.page === "index"\) return;\n\s+\/\/ api\.lesson only returns lessons students may see \(approved\); anything else is "Coming soon"\./);
  assert.match(src, /return cache\[id\]\.then\(function \(L\) \{ var ok = L && visible\(L\.status, ctx\(\)\) \? L : null;/);
  assert.match(src, /rd\.readAsText\(f\)/, "a lesson file from this computer is read locally");
  assert.equal(count(src, /root\.fetch\(/g), 1);
  assert.match(src, /X\.addRoute\("concept", \{ view: viewConcept, after: afterConcept \}\)/);
  assert.match(readFileSync(join(SITE, "css/app.css"), "utf8"), /@media print \{\n  \.lr-tools, \.lr-valid, \.lr-printbar, \.lr-nav, \.lr-progress \{ display: none !important; \}/);
});

/* ---------- production safeguard ---------- */
function fixture() {
  const dir = mkdtempSync(join(tmpdir(), "learn-prod-")), src = join(dir, "site");
  cpSync(SITE, src, { recursive: true });
  const L = approved("u6-understanding-persuasion"), D = approved("u6-ethos-pathos-logos");
  L.cards[2].image.present = true; D.status = "draft"; D.review = { en: "draft", es: "draft" };
  for (const c of D.cards) if (c.image) c.image.src = c.image.src.replace("u6-understanding-persuasion", "u6-ethos-pathos-logos");
  writeFileSync(join(src, "data/learn/u6-understanding-persuasion.json"), JSON.stringify(L));
  writeFileSync(join(src, "data/learn/u6-ethos-pathos-logos.json"), JSON.stringify(D));
  for (const id of ["u6-understanding-persuasion", "u6-ethos-pathos-logos", "shared"]) { mkdirSync(join(src, "media/learn", id), { recursive: true }); writeFileSync(join(src, "media/learn", id, "continuum.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>"); }
  // Awaiting placements must survive filtering: the fixture takes the credible sources lesson out again and marks it awaiting.
  rmSync(join(src, "data/learn/u2-credible-sources.json"));
  const M = readJson(join(src, "data/learn/index.json"));
  for (const p of M.placements) { if (p.lesson === "u2-credible-sources") p.awaiting = true; else delete p.awaiting; }
  writeFileSync(join(src, "data/learn/index.json"), JSON.stringify(M));
  const OC = { schema: 1, days: {
    w13d1: { status: "approved", review: { en: "approved", es: "approved" }, objectivesRev: C.objectivesRev(lessons.w13d1), checks: [{ id: "goal", aligns: "learn", kind: "single", prompt: { en: "Q?", es: "¿P?" }, options: [{ id: "a", text: { en: "A", es: "A" }, correct: true, feedback: { en: "Yes.", es: "Sí." } }, { id: "b", text: { en: "B", es: "B" }, correct: false, feedback: { en: "Not yet.", es: "Todavía no." } }], explanation: { en: "E.", es: "E." } }] },
    w13d2: { status: "draft", review: { en: "draft", es: "draft" }, objectivesRev: C.objectivesRev(lessons.w13d2), checks: [{ id: "goal", aligns: "learn", kind: "single", prompt: { en: "Q?", es: "¿P?" }, options: [{ id: "a", text: { en: "A", es: "A" }, correct: true, feedback: { en: "Yes.", es: "Sí." } }, { id: "b", text: { en: "B", es: "B" }, correct: false, feedback: { en: "No.", es: "No." } }], explanation: { en: "E.", es: "E." } }] },
    w13d4: { status: "approved", review: { en: "approved", es: "approved" }, objectivesRev: "00000000", checks: [{ id: "goal", aligns: "learn", kind: "single", prompt: { en: "Q?", es: "¿P?" }, options: [{ id: "a", text: { en: "A", es: "A" }, correct: true, feedback: { en: "Yes.", es: "Sí." } }, { id: "b", text: { en: "B", es: "B" }, correct: false, feedback: { en: "No.", es: "No." } }], explanation: { en: "E.", es: "E." } }] } } };
  writeFileSync(join(src, "data/learn/objective-checks.json"), JSON.stringify(OC));
  const data = narrationData({ [L.id]: L, [D.id]: D }, OC, { schema: 1, items: {} }), rv = (id, lg) => C.rev(C.scriptFor(id, lg, data));
  const items = {
    "concept:u6-understanding-persuasion:c01": { en: { present: true, reviewed: true, rev: rv("concept:u6-understanding-persuasion:c01", "en") }, es: { present: true, reviewed: false, rev: rv("concept:u6-understanding-persuasion:c01", "es") } },
    "concept:u6-understanding-persuasion:c02": { en: { present: true, reviewed: true, rev: "deadbeef" } },
    "concept:u6-ethos-pathos-logos:c01": { en: { present: true, reviewed: true, rev: rv("concept:u6-ethos-pathos-logos:c01", "en") } },
    "day:w13d1:learn": { en: { present: true, reviewed: true, rev: rv("day:w13d1:learn", "en") } }
  };
  writeFileSync(join(src, "data/narration.json"), JSON.stringify({ schema: 1, items }));
  for (const [id, it] of Object.entries(items)) for (const lg of ["en", "es"]) if (it[lg]) { const f = join(src, C.narrationPath(id, lg)); mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, "mp3"); }
  return { dir, src };
}
const list = d => { const w = p => readdirSync(p, { withFileTypes: true }).flatMap(e => e.isDirectory() ? w(join(p, e.name)) : [join(p, e.name).slice(d.length)]); return w(d).sort(); };

test("production filter: unapproved lessons, checks, recordings and media are left out of the artifact; the source is untouched", () => {
  const { dir, src } = fixture(), before = list(src), out = join(dir, "_site");
  const { report, problems } = buildProduction(src, out);
  assert.deepEqual(problems, [], "the filtered artifact verifies");
  assert.deepEqual(list(src), before, "the source folder is not changed (drafts are preserved)");
  assert.ok(existsSync(join(src, "data/learn/u6-ethos-pathos-logos.json")));
  // Updated (C2.1): the fixture copies the real site, so the real draft u1-respectful-audience is left out too.
  // Updated (C2.2): and the two real draft C2.2 lessons.
  // Updated (Unit 1 completion): and the four real draft Unit 1 lessons.
  // Updated (C3): and the ten real draft Unit 2 lessons.
  assert.deepEqual(report.lessons, ["u1-communication-barriers", "u1-delivery-fundamentals", "u1-ethical-communication", "u1-keyword-rehearsal", "u1-respectful-audience", "u1-speech-anxiety", "u1-transactional-communication", "u2-apa-references", "u2-audience-analysis", "u2-gale-search-strategies", "u2-listening-peer-feedback", "u2-oral-citations", "u2-reading-research-notes", "u2-speech-outlines", "u2-supporting-evidence", "u2-thesis-organization", "u2-topic-and-purpose",
    // Updated (C4/C5): the Unit 3 and Unit 4 drafts.
    "u3-challenges-legacy", "u3-informative-foundations", "u3-presentation-aids", "u3-rehearse-revise", "u3-roots-achievements", "u3-speech-openings-closings", "u3-true-stories", "u4-concrete-directions", "u4-delivery-methods", "u4-demo-rehearsal", "u4-plan-process", "u4-props-and-speaking", "u4-step-visuals",
    // Updated (C6/C7): the Unit 5 and Unit 6 drafts.
    "u5-choose-story", "u5-narrative-arc", "u5-narrative-rehearsal", "u5-stories-attention", "u5-vivid-details", "u6-claim-arguments", "u6-counterargument", "u6-debatable-question", "u6-ethos-pathos-logos", "u6-evidence-map", "u6-fallacies-ads", "u6-persuasive-closing", "u6-persuasive-rehearsal", "u6-persuasive-slides", "u6-sound-reasoning",
    // Updated (C8): the five draft Extended Learning lessons.
    "x-occasion-awards", "x-occasion-farewell", "x-occasion-introduce", "x-occasion-match", "x-occasion-toast"]);
  // Updated (C8): their catalog entries and the area left with none are left out too (the release blocker ChatGPT found).
  assert.deepEqual(report.extended, ["x-occasion-match@extended", "x-occasion-introduce@extended", "x-occasion-toast@extended", "x-occasion-awards@extended", "x-occasion-farewell@extended", "area special-occasion"]);
  assert.ok(existsSync(join(out, "data/learn/u6-understanding-persuasion.json")) && !existsSync(join(out, "data/learn/u6-ethos-pathos-logos.json")));
  const M = readJson(join(out, "data/learn/index.json"));
  assert.deepEqual(M.placements.map(p => p.lesson + "@" + p.key), ["u6-understanding-persuasion@w13d1", "u2-credible-sources@w03d4", "u2-credible-sources@w13d4"], "placements of left-out lessons are removed; awaiting ones stay");
  assert.deepEqual(Object.keys(readJson(join(out, "data/learn/objective-checks.json")).days), ["w13d1"], "draft and stale objective checks are left out");
  const N = readJson(join(out, "data/narration.json")).items;
  assert.deepEqual(Object.keys(N).sort(), ["concept:u6-understanding-persuasion:c01", "day:w13d1:learn"]);
  assert.deepEqual(Object.keys(N["concept:u6-understanding-persuasion:c01"]).sort(), ["en"], "the unreviewed Spanish recording is left out");
  assert.ok(!existsSync(join(out, "media/narration/concept/u6-understanding-persuasion/c02.en.mp3")), "stale recording file removed");
  assert.ok(!existsSync(join(out, "media/narration/concept/u6-ethos-pathos-logos")), "recordings of a left-out lesson removed");
  assert.ok(existsSync(join(out, "media/narration/concept/u6-understanding-persuasion/c01.en.mp3")) && existsSync(join(out, "media/narration/day/w13d1/learn.en.mp3")));
  assert.ok(!existsSync(join(out, "media/learn/u6-ethos-pathos-logos")), "media of a left-out lesson removed");
  assert.ok(existsSync(join(out, "media/learn/shared/continuum.svg")) && existsSync(join(out, "media/learn/u6-understanding-persuasion/continuum.svg")), "shared and approved media kept");
  assert.ok(existsSync(join(out, "media/sfx")) && existsSync(join(out, "index.html")), "everything else is copied");
  rmSync(dir, { recursive: true, force: true });
});

test("production verification fails safely on anything unapproved left in an artifact", () => {
  const { dir, src } = fixture(), out = join(dir, "_site");
  buildProduction(src, out);
  const has = (re) => verifyArtifact(out).some(p => re.test(p));
  cpSync(join(src, "data/learn/u6-ethos-pathos-logos.json"), join(out, "data/learn/u6-ethos-pathos-logos.json"));
  assert.ok(has(/u6-ethos-pathos-logos\.json is draft, not approved/)); rmSync(join(out, "data/learn/u6-ethos-pathos-logos.json"));
  writeFileSync(join(out, "data/extra.json"), JSON.stringify({ x: ["TEMPORARY", "PLACEHOLDER"].join(" ") }));
  assert.ok(has(/placeholder text in data\/extra\.json/)); rmSync(join(out, "data/extra.json"));
  mkdirSync(join(out, "media/narration/concept/x"), { recursive: true }); writeFileSync(join(out, "media/narration/concept/x/c01.en.mp3"), "mp3");
  assert.ok(has(/media\/narration\/concept\/x\/c01\.en\.mp3 is not an approved recording/)); rmSync(join(out, "media/narration/concept/x"), { recursive: true });
  const N = readJson(join(out, "data/narration.json")); N.items["concept:u6-understanding-persuasion:c01"].en.rev = "00000000"; writeFileSync(join(out, "data/narration.json"), JSON.stringify(N));
  assert.ok(has(/is stale, not approved for students/));
  writeFileSync(join(out, "data/preview.json"), "{}"); assert.ok(has(/preview\.json/));
  mkdirSync(join(out, "media/learn/u6-other")); assert.ok(has(/media\/learn\/u6-other\/ belongs to content that is not approved/));
  assert.throws(() => buildProduction(src, join(src, "inside")), /outside the source folder/);
  assert.throws(() => buildProduction(src, out), /already exists/);
  rmSync(dir, { recursive: true, force: true });
});

test("the real site builds a verified production artifact, and the deploy workflow uses it on main only", () => {
  const dir = mkdtempSync(join(tmpdir(), "learn-real-")), out = join(dir, "_site");
  const { problems } = buildProduction(SITE, out);
  assert.deepEqual(problems, []);
  // Updated assertion (C1 arrived): the three draft lessons and their draft objective checks are left out of production;
  // everything else is identical, and site/ itself keeps the drafts.
  // Updated assertion (L3.1): the draft lessons' localized diagrams (media/learn/<lesson>/*.en.svg and *.es.svg) are draft
  // content too, so they are left out with their lesson; nothing under media/learn/<lesson>/ reaches production.
  // Updated assertion (C2.1): the draft u1-respectful-audience lesson is left out too (it has no media).
  // Updated assertion (C2.2): the two draft C2.2 lessons and their two localized diagrams are left out too.
  // Updated assertion (Unit 1 completion): the four draft lessons C2.3–C2.6 too (no media).
  const drafts = ["/data/learn/u1-speech-anxiety.json", "/data/learn/u1-delivery-fundamentals.json", "/data/learn/u1-ethical-communication.json", "/data/learn/u1-keyword-rehearsal.json",
    "/data/learn/u1-communication-barriers.json", "/data/learn/u1-transactional-communication.json", "/data/learn/u1-respectful-audience.json", "/data/learn/u2-credible-sources.json", "/data/learn/u6-ethos-pathos-logos.json", "/data/learn/u6-understanding-persuasion.json",
    // Updated assertion (C3): the ten draft Unit 2 lessons and their 42 localized visuals (21 designs) are left out too.
    "/data/learn/u2-apa-references.json", "/data/learn/u2-audience-analysis.json", "/data/learn/u2-gale-search-strategies.json", "/data/learn/u2-listening-peer-feedback.json", "/data/learn/u2-oral-citations.json", "/data/learn/u2-reading-research-notes.json", "/data/learn/u2-speech-outlines.json", "/data/learn/u2-supporting-evidence.json", "/data/learn/u2-thesis-organization.json", "/data/learn/u2-topic-and-purpose.json",
    // Updated (C4/C5): the thirteen Unit 3 and Unit 4 drafts and their 52 visuals.
    "/data/learn/u3-challenges-legacy.json", "/data/learn/u3-informative-foundations.json", "/data/learn/u3-presentation-aids.json", "/data/learn/u3-rehearse-revise.json", "/data/learn/u3-roots-achievements.json", "/data/learn/u3-speech-openings-closings.json", "/data/learn/u3-true-stories.json", "/data/learn/u4-concrete-directions.json", "/data/learn/u4-delivery-methods.json", "/data/learn/u4-demo-rehearsal.json", "/data/learn/u4-plan-process.json", "/data/learn/u4-props-and-speaking.json", "/data/learn/u4-step-visuals.json",
    // Updated (C6/C7): the fourteen Unit 5 and Unit 6 drafts and their 56 visuals.
    "/data/learn/u5-choose-story.json", "/data/learn/u5-narrative-arc.json", "/data/learn/u5-narrative-rehearsal.json", "/data/learn/u5-stories-attention.json", "/data/learn/u5-vivid-details.json", "/data/learn/u6-claim-arguments.json", "/data/learn/u6-counterargument.json", "/data/learn/u6-debatable-question.json", "/data/learn/u6-evidence-map.json", "/data/learn/u6-fallacies-ads.json", "/data/learn/u6-persuasive-closing.json", "/data/learn/u6-persuasive-rehearsal.json", "/data/learn/u6-persuasive-slides.json", "/data/learn/u6-sound-reasoning.json",
    // Updated (C8): the five draft Extended Learning lessons and their 27 visuals.
    "/data/learn/x-occasion-awards.json", "/data/learn/x-occasion-farewell.json", "/data/learn/x-occasion-introduce.json", "/data/learn/x-occasion-match.json", "/data/learn/x-occasion-toast.json"];
  const draftMedia = f => /^\/media\/learn\/(u[1-6]-[a-z-]+|x-[a-z-]+)\//.test(f); // C9: three Unit 1 lessons now have a media folder (scenes)
  assert.ok(list(SITE).filter(draftMedia).length === 8 + 42 + 28 + 24 + 20 + 36 + 27 + 21 + 10 + 7 + 3 + 11 - 9 + 9 - 7 + 5 + 5 - 3 + 3 - 2 + 7 + 7 + 5, // C10.11: + 5 Extended Learning practice illustrations (additions). C10.10: + 7 Unit 6 openings (the persuasive-slides photograph is held). C10.9: + 7 Unit 5 photographs (additions; the three earlier Unit 5 scenes stay). C10.7R: + 3 Unit 3 images (two replacements, one addition; the true-stories alternative is held), − 2 C10.7 openings archived. C10.8R: + 5 Unit 4 photographs, − 3 C10.8 photographs archived. C10.8: + 5 Unit 4 photographs (two montage crops held). C10.7: + 9 Unit 3 images (7 openings, 2 supplemental; the timeline is held), − 7 C9.1 illustrations archived. C10.6: + 11 Unit 2 openings, − 9 C9 small crops moved to docs/learn/visuals/archive/. C10.5: + 3 cinematic openings (communication barriers, ethical communication, keyword rehearsal). C9: + 21 scenes in draft lessons; C9.1: + 10 infographic SVGs (5 × EN/ES) and 7 Unit 3 illustrations
    "the eight earlier localized draft diagrams and the 42 Unit 2, 28 Unit 3, 24 Unit 4, 20 Unit 5, 36 Unit 6 and 32 Extended Learning visuals stay in the repository");
  // Updated (L6.1): data/lesson-proposals.json (proposed lesson revisions for the teacher's review) never ships.
  assert.ok(list(SITE).includes("/data/lesson-proposals.json") && !existsSync(join(out, "data/lesson-proposals.json")));
  // Updated (C12): draft SkillScore question banks (data/learn/skills/) and the draft lesson-badge list never ship either.
  // Updated (C12 Phase C): the draft Unit Review data (data/learn/review/) never ships either.
  // Updated (C12 Phase E): draft Speaking Lab Conversations (data/learn/conversations/) and their reference portraits
  // (media/conversations/) never ship either.
  // Updated (Nov 28, 2026, finding 003): the draft scenario questions (data/learn/scenarios/) never ship either.
  const c12draft = f => f.startsWith("/data/learn/scenarios/") || f.startsWith("/data/learn/skills/") || f.startsWith("/data/learn/review/") || f === "/data/lesson-badges.json" || f.startsWith("/data/learn/conversations/") || f.startsWith("/media/conversations/");
  assert.deepEqual(list(out), list(SITE).filter(f => !drafts.includes(f) && !draftMedia(f) && f !== "/data/lesson-proposals.json" && !c12draft(f)));
  for (const f of drafts) assert.ok(existsSync(join(SITE, f)), f + " stays in the repository");
  assert.deepEqual(readJson(join(out, "data/learn/index.json")).placements, [], "no production placement points at draft content");
  assert.equal(readJson(join(out, "data/learn/index.json")).extended, undefined, "C8: no draft Extended Learning entry or empty area reaches production");
  assert.deepEqual(readJson(join(out, "data/learn/objective-checks.json")).days, {});
  for (const f of list(SITE).filter(f => !f.startsWith("/data/learn/") && !draftMedia(f) && f !== "/data/lesson-proposals.json" && !c12draft(f))) assert.ok(readFileSync(join(SITE, f)).equals(readFileSync(join(out, f))), f);
  rmSync(dir, { recursive: true, force: true });
  const wf = readFileSync(join(ROOT, ".github/workflows/deploy.yml"), "utf8");
  const b = wf.indexOf("  build:"), filt = wf.indexOf("run: node tests/tools/learn-prod-filter.mjs site _site"), up = wf.indexOf("uses: actions/upload-pages-artifact@v3");
  assert.ok(b > 0 && filt > b && up > filt, "the artifact is filtered and verified before it is uploaded");
  assert.match(wf.slice(up, up + 80), /path: _site/);
  assert.ok(wf.indexOf("test ! -e site/data/preview.json") > b && wf.indexOf("test ! -e site/data/preview.json") < filt, "the preview-file lock still runs first");
  assert.equal(count(wf, /if: github\.ref == 'refs\/heads\/main' && github\.event_name != 'pull_request'/g), 2, "build and deploy stay main-only");
  const prev = readFileSync(join(ROOT, "docs/preview/preview.yml"), "utf8");   // Updated (Nov 28): the pinned-release workflow
  assert.match(prev, /path: site\n/, "the development preview still publishes drafts for review");
  assert.doesNotMatch(prev, /learn-prod-filter/);
});
