// Slice L4: the narration player (site/js/narration.js) and its use in concept lessons (site/js/learn.js).
// The view (which control each recording state gets) runs here; playback, coordination and keyboard use are exercised in
// a real browser by tests/browser/learn_l4.py with a generated test tone that never enters site/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, cpSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import vm from "node:vm";
import { C, SITE, EXAMPLES, LEARN_DIR, readJson, narrationData } from "./tools/learn-lib.mjs";
import { buildProduction } from "./tools/learn-prod-filter.mjs";

const SRC = readFileSync(join(SITE, "js/narration.js"), "utf8");
const N = (() => { const c = {}; vm.runInNewContext(SRC, c); return c.SLNarration; })();
const V = C.view, clone = x => JSON.parse(JSON.stringify(x));
const count = (s, re) => (s.match(re) || []).length;
const L = readJson(join(LEARN_DIR, "u6-ethos-pathos-logos.json"));
const labs = readJson(join(SITE, "data/units.json")).labNames;
const O = (x = {}) => Object.assign({ lang: "en", path: "hs", support: "supported", teacher: true, placement: { kind: "initial" }, labs, studios: {} }, x);
const st = (state, x = {}) => Object.assign({ id: "concept:u6-ethos-pathos-logos:c02", lang: "en", src: "media/narration/concept/u6-ethos-pathos-logos/c02.en.mp3", rev: "aaaa1111", script: "Script text.", state }, x);

/* ---------- which control each state gets ---------- */
test("states: ok and teacher-unreviewed get a player; missing, stale and student-unreviewed get a note; none gets nothing", () => {
  assert.equal(N.html(st("none")), "");
  const ok = N.html(st("ok", { playable: true }));
  assert.match(ok, /^<div class="nr nr-card sl2-noprint" role="group" aria-label="Listen to this card" data-nr="concept:u6-ethos-pathos-logos:c02" data-nr-lang="en" data-nr-src="media\/narration\/concept\/u6-ethos-pathos-logos\/c02\.en\.mp3" data-nr-state="ok" data-nr-verb="listen">/);
  // The accessible name starts with the visible word (WCAG 2.5.3): "Listen (this card)", later "Pause (this card)".
  assert.match(ok, /<button type="button" class="btn nr-play" data-nr-act="toggle"><span class="nr-ico" aria-hidden="true">▶<\/span> <span class="nr-txt">Listen<\/span><span class="sr"> \(this card\)<\/span><\/button>/);
  assert.doesNotMatch(ok, /nr-play"[^>]*aria-label/);
  assert.match(ok, /data-nr-act="replay" aria-label="Replay from the start"/);
  assert.match(ok, /<span class="sr nr-status" role="status" aria-live="polite"><\/span>/);
  assert.match(N.html(st("missing")), /<p class="nr nr-note" data-nr-state="missing"><span aria-hidden="true">🔈<\/span> Audio coming soon\. Read the card\.<\/p>/);
  assert.match(N.html(st("stale", { recorded: "0ld0ld00" })), /This recording is being updated\. Read the card\./);
  assert.doesNotMatch(N.html(st("stale")), /data-nr-act/, "stale never plays");
  // Unreviewed: playable only where audioState says so (teacher view, preview); students just hear "coming soon".
  // Updated assertion (Nov 25): playable only on a local copy, where the note says so.
  assert.match(N.html(st("unreviewed", { playable: true }), { teacher: true }), /nr-play[\s\S]*Local review: this recording isn&#39;t reviewed yet\. It plays only on this computer, never on the published sites\./);
  const student = N.html(st("unreviewed", { playable: false }));
  assert.match(student, /Audio coming soon\. Read the card\./); assert.doesNotMatch(student, /review|data-nr-act/i);
  // Teachers see why a recording is unavailable; students never see revisions or file notes.
  assert.match(N.html(st("stale", { recorded: "0ld0ld00" }), { teacher: true }), /recorded from an older script \(revision 0ld0ld00\)/);
  assert.match(N.html(st("missing"), { teacher: true }), /listed in data\/narration\.json, file not added yet/);
  assert.doesNotMatch(N.html(st("stale", { recorded: "0ld0ld00" })), /0ld0ld00|older script/);
});

test("speeds: 0.75×, 1×, 1.25×, 1.5× and 2×, with 1× selected by default; Spanish labels", () => {
  assert.deepEqual([...N.core.SPEEDS], [0.75, 1, 1.25, 1.5, 2]); assert.equal(N.core.DEFAULT_SPEED, 1);
  const h = N.html(st("ok", { playable: true }));
  assert.deepEqual([...h.matchAll(/<option value="([\d.]+)"( selected)?>([^<]+)<\/option>/g)].map(m => [m[1], !!m[2], m[3]]),
    [["0.75", false, "0.75×"], ["1", true, "1×"], ["1.25", false, "1.25×"], ["1.5", false, "1.5×"], ["2", false, "2×"]]);
  assert.match(h, /<label class="nr-speed">Speed <select data-nr-act="speed">/);
  const es = N.html(st("ok", { lang: "es", playable: true }), { lang: "es" });
  assert.match(es, /data-nr-lang="es"/); assert.match(es, /Escuchar<\/span>/); assert.match(es, /Velocidad/); assert.match(es, /Repetir desde el principio/);
  assert.match(N.html(st("missing"), { lang: "es" }), /El audio llegará pronto\. Lee la tarjeta\./);
});

test("mini controls (vocabulary, pronunciation, questions): one button, labelled; unavailable minis show nothing", () => {
  const m = N.html(st("ok", { id: "pron:u6-ethos-pathos-logos:ethos", playable: true }), { kind: "mini", verb: "say", subject: "ethos", label: "Hear how to say ethos" });
  assert.match(m, /<span class="nr-txt">Say it<\/span><span class="sr"> \(ethos\)<\/span>/, "pronunciation reads 'Say it', not a second 'Listen'");
  assert.match(m, /^<span class="nr nr-mini" role="group" aria-label="Hear how to say ethos" data-nr="pron:u6-ethos-pathos-logos:ethos"/);
  // Updated (C10.2): a mini control also carries "Replay from the start", hidden until that item has started, so before it
  // plays there is still exactly one visible button and no speed menu.
  assert.equal(count(m, /<button(?![^>]*\bhidden\b)/g), 1); assert.doesNotMatch(m, /<select/);
  assert.match(m, /<button type="button" class="btn nr-replay nr-again" data-nr-act="replay" hidden><span aria-hidden="true">↺<\/span><span class="sr">Replay from the start \(ethos\)<\/span><\/button>/);
  for (const s of ["missing", "stale", "none"]) assert.equal(N.html(st(s), { kind: "mini" }), "", s);
  assert.equal(N.html(st("unreviewed", { playable: false }), { kind: "mini" }), "");
});

test("transcripts are offered only when asked (the script differs from the visible text), and text is escaped", () => {
  assert.doesNotMatch(N.html(st("ok", { playable: true })), /nr-transcript/);
  const t = N.html(st("ok", { playable: true, script: 'Read <b>this</b> & "that".' }), { transcript: true });
  assert.match(t, /<details class="nr-transcript"><summary>Show transcript<\/summary><p lang="en">Read &lt;b&gt;this&lt;\/b&gt; &amp; &quot;that&quot;\.<\/p><\/details>/);
  assert.match(N.html(st("ok", { playable: true, id: '"><script>' })), /data-nr="&quot;&gt;&lt;script&gt;"/);
});

/* ---------- the player's rules, in its source ---------- */
test("player rules: never autoplays, one shared element, same-site files only, coordination and stop rules, nothing stored or sent", () => {
  assert.equal(count(SRC, /\.play\(/g), 1, "exactly one place starts playback");
  const start = SRC.slice(SRC.indexOf("function start("), SRC.indexOf("function toggle("));
  assert.match(start, /a\.play\(\)/); assert.match(SRC, /doc\.addEventListener\("click", function \(e\) \{[\s\S]*toggle\(b\)[\s\S]*start\(b, true\)/, "only clicks (and keys that click buttons) start it");
  assert.doesNotMatch(SRC, /\.autoplay|autoplay=|setAttribute\("autoplay"|new Audio\(/);
  assert.equal(count(SRC, /createElement\("audio"\)/g), 1, "one shared audio element");
  assert.match(SRC, /audio\.preload = "none"/);
  assert.match(start, /if \(!\/\^media\\\/narration\\\/\[a-z0-9\/\._-\]\+\\\.\(en\|es\)\\\.mp3\$\/\.test\(src \|\| ""\)\) return( false)?;/, "only same-site recordings"); // C10.4: start() now returns false here (the step sequence skips it)
  assert.match(SRC, /function quietOthers\(\) \{[\s\S]*querySelectorAll\("audio, video"\)[\s\S]*\.pause\(\)[\s\S]*speechSynthesis\.cancel\(\)/, "pauses other media and browser speech first");
  assert.match(SRC, /doc\.addEventListener\("play", function \(e\) \{ if \(audio && e\.target !== audio && cur && !audio\.paused\) audio\.pause\(\); \}, true\);/, "other media pauses narration");
  assert.match(SRC, /root\.addEventListener\("hashchange", stop\);/);
  assert.match(SRC, /visibilitychange[\s\S]*audio\.pause\(\)/);
  assert.match(SRC, /attributeFilter: \["lang"\]/, "a language change stops narration");
  assert.match(SRC, /addEventListener\("error"[\s\S]*fail\(\)/, "a failed file becomes a note");
  assert.doesNotMatch(SRC, /localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|speechSynthesis\.speak|SpeechSynthesisUtterance|https?:\/\//);
  assert.doesNotMatch(SRC, /innerHTML/, "status updates use textContent");
  // The lesson renderer keeps its own rules: still no media code in learn.js.
  const learn = readFileSync(join(SITE, "js/learn.js"), "utf8");
  assert.doesNotMatch(learn, /new Audio|<audio|\.play\(|speechSynthesis/);
  assert.match(learn, /root\.SLNarration\.sync\(\)/);
  assert.match(readFileSync(join(SITE, "js/boot.js"), "utf8"), /"js\/narration\.js", "js\/conversations\.js", "js\/calendar\.js", "js\/learn\.js", "js\/health\.js", "js\/skillscore\.js", "js\/unitreview\.js"\]/); // Updated (C12 Phase E: Speaking Lab Conversations load after the narration player they use and before learn.js, which draws their slot on its first render). Updated (C12 Phase C: the Unit Review loads after SkillScore). Updated (C12: SkillScore loads last). Updated (C8): the read-only Schedule Health report loads after learn.js
});

/* ---------- in concept lessons ---------- */
const hook = (states) => (id, kind, extra) => N.html(states[id] || st("none", { id }), Object.assign({ kind, lang: "en" }, extra));
test("note cards: a card control under the heading, minis on vocabulary and checks; nothing without recordings or in print", () => {
  const items = {
    "concept:u6-ethos-pathos-logos:c02": st("ok", { playable: true }),
    "vocab:u6-ethos-pathos-logos:ethos": st("ok", { id: "vocab:u6-ethos-pathos-logos:ethos", playable: true }),
    "pron:u6-ethos-pathos-logos:ethos": st("ok", { id: "pron:u6-ethos-pathos-logos:ethos", playable: true })
  };
  const vi = L.cards.findIndex(c => c.type === "vocabulary"), v = L.cards[vi];
  assert.equal(v.id, "c02");
  const h = V.guided(L, O({ narr: hook(items), lessonId: L.id }), vi);
  assert.ok(h.indexOf('id="lr-h"') < h.indexOf("nr-card") && h.indexOf("nr-card") < h.indexOf("lr-content"), "under the heading, before the card text");
  assert.match(h, /aria-label="Hear how to say ethos" data-nr="pron:u6-ethos-pathos-logos:ethos"/);
  assert.match(h, /aria-label="Listen to the definition of ethos" data-nr="vocab:u6-ethos-pathos-logos:ethos"/);
  assert.match(h, /<span class="nr-txt">Say it<\/span><span class="sr"> \(ethos\)<\/span>/); assert.match(h, /<span class="nr-txt">Listen<\/span><span class="sr"> \(the definition of ethos\)<\/span>/);
  // No recordings listed (today's site): the cards are exactly as before.
  const none = () => "";
  for (let i = 0; i < L.cards.length; i++) assert.equal(V.guided(L, O({ narr: none, lessonId: L.id }), i), V.guided(L, O(), i), "card " + i);
  // Print never shows controls.
  assert.doesNotMatch(V.printable(L, O({ narr: hook(items), lessonId: L.id })), /class="nr /);
  // Checks: the question and (after an answer) the explanation can be heard.
  const ci = L.cards.findIndex(c => c.type === "check"), k = L.cards[ci].check;
  const qs = { ["check:" + L.id + ":" + k.id]: st("ok", { id: "check:" + L.id + ":" + k.id, playable: true }), ["check:" + L.id + ":" + k.id + ":explain"]: st("ok", { id: "check:" + L.id + ":" + k.id + ":explain", playable: true }) };
  const ch = V.guided(L, O({ narr: hook(qs), lessonId: L.id }), ci);
  assert.match(ch, /aria-label="Listen to the question" data-nr="check:u6-ethos-pathos-logos:/);
  const right = k.options.find(x => x.correct).id;
  assert.match(V.feedbackHtml(k, O({ narr: hook(qs), lessonId: L.id }), C.checkResult(k, [right])), /aria-label="Listen to the explanation" data-nr="check:u6-ethos-pathos-logos:[a-z0-9-]+:explain"/);
});

test("revision safeguard end to end: a current recording plays; editing the card text makes it stale and silent", () => {
  const D = narrationData({ [L.id]: L }, { schema: 1, days: {} }, { schema: 1, items: {} });
  const id = "concept:" + L.id + ":c01", rev = C.rev(C.scriptFor(id, "en", D));
  const data = Object.assign({}, D, { narration: { schema: 1, items: { [id]: { en: { present: true, reviewed: true, rev } } } } });
  const a = C.audioState(id, "en", data, {});
  assert.equal(a.state, "ok"); assert.match(N.html(a), /data-nr-act="toggle"/);
  const L2 = clone(L); L2.cards[0].body.en[0] += " A new sentence.";
  const b = C.audioState(id, "en", Object.assign({}, data, { learn: { [L.id]: L2 } }), {});
  assert.equal(b.state, "stale"); assert.doesNotMatch(N.html(b), /data-nr-act/);
  assert.equal(C.audioState(id, "es", data, {}).state, "none", "Spanish isn't listed: no control, English never substitutes");
  const u = Object.assign({}, data, { narration: { schema: 1, items: { [id]: { en: { present: true, reviewed: false, rev } } } } });
  // Updated assertion (Nov 25): unreviewed plays only on a local copy, not in teacher view or on the preview.
  assert.equal(C.audioState(id, "en", u, {}).playable, false); assert.equal(C.audioState(id, "en", u, { preview: true }).playable, false); assert.equal(C.audioState(id, "en", u, { teacher: true }).playable, false);
  assert.equal(C.audioState(id, "en", u, { local: true }).playable, true);
});

/* ---------- production ---------- */
test("production: only approved, current, reviewed recordings of approved content reach the artifact; nothing in site/ today", () => {
  assert.deepEqual(readJson(join(SITE, "data/narration.json")).items, {}, "no recordings exist (none generated in L4)");
  assert.ok(!existsSync(join(SITE, "media/narration")) || readdirSync(join(SITE, "media/narration")).length === 0);
  const dir = mkdtempSync(join(tmpdir(), "learn-l4-")), src = join(dir, "site"), out = join(dir, "_site");
  cpSync(SITE, src, { recursive: true });
  const A = clone(L); A.status = "approved"; A.review = { en: "approved", es: "approved" }; A.version = "1.0.0"; A.changes.push({ version: "1.0.0", date: "2026-11-25", by: "test", note: "approved fixture" });
  writeFileSync(join(src, "data/learn/u6-ethos-pathos-logos.json"), JSON.stringify(A));
  const D = narrationData({ [A.id]: A }, { schema: 1, days: {} }, { schema: 1, items: {} }), rv = (id, lg) => C.rev(C.scriptFor(id, lg, D));
  const id1 = "concept:" + A.id + ":c01", id2 = "concept:" + A.id + ":c02", id3 = "concept:" + A.id + ":c03", id4 = "concept:u6-understanding-persuasion:c01";
  const items = {
    [id1]: { en: { present: true, reviewed: true, rev: rv(id1, "en") }, es: { present: true, reviewed: false, rev: rv(id1, "es") } },
    [id2]: { en: { present: true, reviewed: true, rev: "deadbeef" } },
    [id3]: { en: { present: false, reviewed: false, rev: rv(id3, "en") } },
    [id4]: { en: { present: true, reviewed: true, rev: "00000000" } }
  };
  writeFileSync(join(src, "data/narration.json"), JSON.stringify({ schema: 1, items }));
  for (const [id, it] of Object.entries(items)) for (const lg of ["en", "es"]) if (it[lg] && it[lg].present) { const f = join(src, C.narrationPath(id, lg)); mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, "test"); }
  const { problems } = buildProduction(src, out);
  assert.deepEqual(problems, []);
  assert.ok(existsSync(join(out, C.narrationPath(id1, "en"))), "approved and current: kept");
  for (const [id, lg] of [[id1, "es"], [id2, "en"], [id4, "en"]]) assert.ok(!existsSync(join(out, C.narrationPath(id, lg))), id + " " + lg + " left out");
  const outItems = readJson(join(out, "data/narration.json")).items;
  assert.deepEqual(Object.keys(outItems), [id1]); assert.deepEqual(Object.keys(outItems[id1]), ["en"]);
  rmSync(dir, { recursive: true, force: true });
});

/* ---------- narration privacy (decision, Nov 25, 2026) ---------- */
test("privacy: unreviewed recordings play only on a local copy, never on a published site; none may be committed", () => {
  const L = readJson(join(LEARN_DIR, "u6-ethos-pathos-logos.json"));
  const D = narrationData({ [L.id]: L }, { schema: 1, days: {} }, { schema: 1, items: {} }), id = "concept:" + L.id + ":c01", rev = C.rev(C.scriptFor(id, "en", D));
  const u = Object.assign({}, D, { narration: { schema: 1, items: { [id]: { en: { present: true, reviewed: false, rev } } } } });
  // A static teacher mode and the public development preview are not a privacy boundary.
  assert.equal(C.audioState(id, "en", u, { teacher: true }).playable, false);
  assert.equal(C.audioState(id, "en", u, { preview: true }).playable, false);
  assert.equal(C.audioState(id, "en", u, { teacher: true, preview: true }).playable, false);
  assert.equal(C.audioState(id, "en", u, { local: true }).playable, true, "local review keeps working");
  const pub = N.html(C.audioState(id, "en", u, { teacher: true }), { teacher: true });
  assert.match(pub, /Review it on a local copy; unreviewed recordings never play on the published sites\./); assert.doesNotMatch(pub, /data-nr-act/);
  assert.match(N.html(C.audioState(id, "en", u, { local: true }), { teacher: true }), /Local review: this recording isn&#39;t reviewed yet\./);
  assert.match(N.html(C.audioState(id, "en", u, {})), /Audio coming soon\. Read the card\./, "students: coming soon");
  const learn = readFileSync(join(SITE, "js/learn.js"), "utf8");
  assert.ok(learn.includes('function isLocal() { try { return root.location.protocol === "file:" || /^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(root.location.hostname); }'));
  // The validator warns; and nothing unreviewed is committed (this test runs before both the preview and production deploys).
  assert.ok(C.validateNarration(u.narration, D, {}).warnings.some(w => /not reviewed: review it on a local copy/.test(w)));
  const committed = readJson(join(SITE, "data/narration.json")).items;
  const unreviewed = Object.entries(committed).flatMap(([k, v]) => ["en", "es"].filter(lg => v[lg] && v[lg].present && !v[lg].reviewed).map(lg => k + " " + lg));
  assert.deepEqual(unreviewed, [], "unreviewed recordings must be reviewed locally before they are committed or published");
});
