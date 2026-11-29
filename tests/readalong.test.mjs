// C12 Phase E read-along (Nov 28, 2026): word-by-word highlighting from MEASURED timings (never duration ÷ words),
// three display modes, optional line replay, lesson vocabulary in the transcript, "Words to know". Pilot: Unit 1,
// Episode 1. Fixture timings below are synthetic test data, never shipped.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import vm from "node:vm";
import { build } from "./tools/conversations-build.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const ctx = () => { const c = {}; vm.runInNewContext(read("site/js/conversations.js"), c); return c.SLConv.core; };
const CV = ctx(), NR = (() => { const c = {}; vm.runInNewContext(read("site/js/narration.js"), c); return c.SLNarration; })();
const R = JSON.parse(read("site/data/learn/conversations/registry.json"));
const EP1 = JSON.parse(read("site/data/learn/conversations/u1-conversation-01.json"));
const ALIGN = join(ROOT, "tests/tools/conversation-align.py");

test("one definition of a word: Python (alignment) and JavaScript (display) split all 104 scripts identically", () => {
  const { eps } = build(), dir = mkdtempSync(join(tmpdir(), "tok-")); let n = 0;
  for (const E of Object.values(eps)) {
    const f = join(dir, E.data.id + ".json"); writeFileSync(f, JSON.stringify({ id: E.data.id, turns: E.data.turns }));
    const py = JSON.parse(execFileSync("python3", [ALIGN, f, "--tokens"], { encoding: "utf8" }));
    for (const lang of ["en", "es"]) {
      assert.deepEqual(JSON.parse(JSON.stringify(E.data.turns.map(t => CV.tokens(t[lang])))), py[lang], E.data.id + " " + lang);   // JSON: arrays from the vm realm
      E.data.turns.forEach((t, i) => { const h = CV.wordsHtml(t[lang], i); assert.equal((h.match(/data-nr-w=/g) || []).length, CV.tokens(t[lang]).length, E.data.id + " turn " + i + " spans"); });
      n++;
    }
  }
  assert.equal(n, 104, "52 conversations × 2 languages");
  rmSync(dir, { recursive: true, force: true });
});

// A synthetic track record (fixture): each turn's cue, and "measured" words placed by the fixture inside each turn.
function fixture(lang, opts = {}) {
  const dir = mkdtempSync(join(tmpdir(), "al-")), cues = [], fa = []; let t = 0;
  EP1.turns.forEach((turn, i) => {
    const toks = CV.tokens(turn[lang]), start = t;
    toks.forEach((w, k) => { const s = +(t + 0.02).toFixed(3), e = +(t + 0.27).toFixed(3); if (!(opts.drop && opts.drop(i, k))) fa.push({ text: w.replace(/[.,!?]$/, ""), start: s, end: e, loss: 0.1 }); t += 0.31; });
    cues.push({ turn: i, start: +start.toFixed(3), end: +t.toFixed(3) }); t += 0.4;
  });
  if (opts.swap) [fa[3].start, fa[4].start] = [fa[4].start, fa[3].start];
  const rec = join(dir, "rec.json"), faf = join(dir, "fa.json"), epf = join(dir, "ep.json");
  writeFileSync(rec, JSON.stringify({ episode: EP1.id, lang, rev: EP1.rev[lang], duration: t, cues, method: "assembled-clips", reviewed: false }));
  writeFileSync(faf, JSON.stringify({ words: fa, characters: [], loss: 0.1 })); writeFileSync(epf, JSON.stringify(EP1));
  return { dir, rec, faf, epf };
}

test("alignment: measured forced-alignment words map onto the script, English and Spanish separately", () => {
  for (const lang of ["en", "es"]) {
    const f = fixture(lang);
    execFileSync("python3", [ALIGN, f.epf, "--lang", lang, "--forced", f.faf, "--record", f.rec]);
    const R2 = JSON.parse(readFileSync(f.rec, "utf8")), total = EP1.turns.reduce((n, t) => n + CV.tokens(t[lang]).length, 0);
    assert.equal(R2.words.length, total, lang + ": every word timed");
    assert.equal(R2.alignment.source, "forced-alignment"); assert.equal(R2.alignment.coverage, 1);
    for (let i = 1; i < R2.words.length; i++) assert.ok(R2.words[i].start >= R2.words[i - 1].start, "never backwards");
    for (const w of R2.words) { const c = R2.cues[w.turn]; assert.ok(w.start >= c.start - 0.25 && w.end <= c.end + 0.25, "inside its own turn"); }
    rmSync(f.dir, { recursive: true, force: true });
  }
});

test("alignment: a word the source misses stays untimed (never interpolated); low coverage and time going backwards are refused", () => {
  let f = fixture("en", { drop: (i, k) => i === 2 && k === 3 });
  execFileSync("python3", [ALIGN, f.epf, "--lang", "en", "--forced", f.faf, "--record", f.rec]);
  const R2 = JSON.parse(readFileSync(f.rec, "utf8"));
  assert.ok(!R2.words.some(w => w.turn === 2 && w.w === 3), "the missed word has no timing");
  assert.equal(R2.alignment.untimed.length, 1); rmSync(f.dir, { recursive: true, force: true });
  f = fixture("en", { drop: (i) => i === 6 });
  let r = spawnSync("python3", [ALIGN, f.epf, "--lang", "en", "--forced", f.faf, "--record", f.rec], { encoding: "utf8" });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /coverage .* below 0\.98/); rmSync(f.dir, { recursive: true, force: true });
  f = fixture("en", { swap: true });
  r = spawnSync("python3", [ALIGN, f.epf, "--lang", "en", "--forced", f.faf, "--record", f.rec], { encoding: "utf8" });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /backwards/); rmSync(f.dir, { recursive: true, force: true });
  const src = read("tests/tools/conversation-align.py");
  assert.doesNotMatch(src, /duration\s*\/\s*len|\/\s*len\(script\)|interpolat(e|ion)\(/, "no proportional or interpolated timings");
});

test("alignment: a Text to Dialogue character alignment becomes words; tags are skipped", () => {
  const f = fixture("en"), chars = [], st = [], en = []; let t = 0;
  const text = EP1.turns.map(x => x.en).join(" ");
  for (const ch of text) { chars.push(ch); st.push(+t.toFixed(3)); t += 0.05; en.push(+t.toFixed(3)); }
  const rec = JSON.parse(readFileSync(f.rec, "utf8")); rec.method = "text-to-dialogue"; rec.cues = null; writeFileSync(f.rec, JSON.stringify(rec));
  const tdf = join(f.dir, "td.json"); writeFileSync(tdf, JSON.stringify({ alignment: { characters: chars, character_start_times_seconds: st, character_end_times_seconds: en } }));
  execFileSync("python3", [ALIGN, f.epf, "--lang", "en", "--dialogue", tdf, "--record", f.rec]);
  const R2 = JSON.parse(readFileSync(f.rec, "utf8"));
  assert.equal(R2.alignment.source, "text-to-dialogue-timestamps"); assert.equal(R2.alignment.coverage, 1);
  rmSync(f.dir, { recursive: true, force: true });
});

test("card: word spans and the read-along modes only with measured timings; one Play; optional line replay", () => {
  const rev = EP1.rev.en, words = EP1.turns.flatMap((t, i) => CV.tokens(t.en).map((w, k) => [i, k, i * 10 + k * 0.3, i * 10 + k * 0.3 + 0.25]));
  const E = Object.assign({}, EP1, { audio: { en: { present: true, reviewed: true, rev, cues: EP1.turns.map((t, i) => ({ turn: i, start: i * 10, end: i * 10 + 9 })), words } } });
  const h = CV.card(E, R, { lang: "en", player: (st, op) => NR.html(st, op) });
  assert.match(h, /data-nr-follow="word"/); assert.match(h, /data-nr-autoscroll="on"/);
  assert.match(h, /<legend>Read along<\/legend>/);
  for (const m of ["Follow each word", "Follow each speaker", "Just listen", "Scroll with the conversation"]) assert.ok(h.includes(m), m);
  assert.equal((h.match(/data-nr-act="toggle"/g) || []).length, 1, "one Play for the whole conversation");
  assert.match(h, /data-nr-act="line">↺ Hear this line again</, "optional line replay");
  assert.match(h, /data-nr-words='/);
  assert.equal((h.match(/class="cv-w" data-nr-w=/g) || []).length, words.length, "every word of the English track has its span");
  const noWords = CV.card(Object.assign({}, E, { audio: { en: Object.assign({}, E.audio.en, { words: undefined }) } }), R, { lang: "en", player: (st, op) => NR.html(st, op) });
  assert.doesNotMatch(noWords, /Follow each word/, "no measured timings: no word mode"); assert.match(noWords, /data-nr-follow="speaker"/);
  assert.doesNotMatch(CV.card(EP1, R, { lang: "en", player: (st, op) => NR.html(st, op) }), /cv-follow|data-nr-w=|nr-again-line/, "no recording: no read-along controls at all");
  assert.match(CV.card(E, R, { lang: "en", follow: "none", autoscroll: false, player: (st, op) => NR.html(st, op) }), /data-nr-follow="none" data-nr-autoscroll="off"/);
});

test("vocabulary: the lesson's own terms and definitions, first use marked as a button, previews folded", () => {
  const h = CV.card(EP1, R, { lang: "en" });
  const enList = h.slice(h.indexOf('<details class="cv-read">'), h.indexOf('<details class="cv-other"'));
  assert.equal((enList.match(/data-cv-vocab/g) || []).length, 1, "'audience' is marked once in the English transcript");
  assert.match(h.slice(h.indexOf('<details class="cv-other"')), /class="cv-vocab"[^>]*>público<\/button>/, "and 'público' in the Spanish one");
  assert.match(h, /<button type="button" class="cv-vocab" data-cv-vocab aria-expanded="false" aria-controls="cv-d-u1-conversation-01-en-audience">audience<\/button>/);
  assert.match(h, /<span class="cv-def" id="cv-d-u1-conversation-01-en-audience" hidden><b>audience<\/b>: The people receiving a message\.<\/span>/);
  assert.match(h, /<details class="cv-words"><summary>Words to know \(3\)<\/summary>/, "Words to know starts folded");
  for (const v of EP1.vocab) assert.ok(h.includes(v.def.en.replace(/'/g, "&#39;")), v.id + " definition from the lesson");
  assert.match(CV.card(EP1, R, { lang: "en", support: "guided" }), /<details class="cv-words" open>/, "open at Level 1");
  assert.match(CV.card(EP1, R, { lang: "en", support: "supported" }), /<dt>audience <span class="cv-small" lang="es">\(público\)<\/span><\/dt>/, "other-language term at Levels 1-2");
  assert.doesNotMatch(CV.card(EP1, R, { lang: "en", support: "independent" }), /<span class="cv-small" lang="es">\(público\)/);
  const lesson = JSON.parse(read("site/data/learn/u1-respectful-audience.json"));
  assert.deepEqual(EP1.vocab.map(v => [v.id, v.term, v.def]), lesson.vocabulary.map(v => [v.id, v.term, v.def]), "copied from the lesson, never written anew");
});

test("isolation still holds: read-along stores nothing, reads no scores, no autoplay; SkillScore never reads it", () => {
  const c = read("site/js/conversations.js"), n = read("site/js/narration.js");
  assert.doesNotMatch(c, /localStorage|sessionStorage/); assert.match(c, /FOLLOW = null, AUTOSCROLL = true;   \/\/ read-along choices: page memory/);
  assert.match(n, /requestAnimationFrame\(frame\)/, "word marks follow every frame while playing");
  assert.match(n, /prefers-reduced-motion: reduce\)"\)\.matches;\s*\n\s*try \{ el\.scrollIntoView\(\{ block: "center", behavior: reduce \? "auto" : "smooth" \}\)/, "instant scroll under reduced motion");
  assert.match(n, /Date\.now\(\) - userScrolled < 4000/, "auto-scroll waits after the student scrolls");
  for (const f of ["site/js/skillscore.js", "site/js/unitreview.js"]) assert.doesNotMatch(read(f), /data-nr-w|read-?along/i, f);
});
