// Teacher Studio Learning Insights (proposal and prototype, Nov 28, 2026). Instructor-only; fictional data; never in site/.
// Checks the analysis math and the guardrails: missing is not incorrect, small groups suppressed, discrimination only
// with enough answers, advisory wording, no ranking, no identifiers, fictional labelling, nothing collected on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
// insights-core.js is a classic browser script (the project's .js files are ES modules), so load it in a VM.
function load(...files) { const ctx = { window: {} }; ctx.globalThis = ctx; vm.createContext(ctx); for (const f of files) vm.runInContext(read(f), ctx, { filename: f }); return ctx.window; }
const W = load("tools/insights/insights-core.js", "tools/insights/fictional-data.js");
const I = W.SLInsights, D = JSON.parse(JSON.stringify(W.SL_INSIGHTS_DATA));
const rows = (n, f) => Array.from({ length: n }, (_, i) => ({ s: "T" + i, period: "P1", path: "hs", day: "w01d1", lesson: "L", q: "L:q01", v: "0.1.0", lang: "en", attempt: 1, choice: "a", correct: true, ...f(i) }));

test("accuracy: missing answers are counted apart and never as incorrect", () => {
  const r = rows(10, i => i < 6 ? {} : i < 8 ? { choice: "b", correct: false } : { choice: null, correct: null });
  const a = I.accuracy(r);
  assert.equal(a.firstN, 8, "two missing answers are excluded from the denominator");
  assert.equal(a.firstPct, 75);
  assert.equal(a.missing, 2);
});

test("accuracy: first, later and latest attempts are separate measures", () => {
  const r = [...rows(10, i => i < 5 ? {} : { choice: "b", correct: false }), ...rows(5, i => ({ s: "T" + (i + 5), attempt: 2 }))];
  const a = I.accuracy(r);
  assert.equal(a.firstPct, 50);
  assert.equal(a.laterPct, 100);
  assert.equal(a.latestPct, 100);
});

test("small groups are suppressed", () => {
  assert.equal(I.MIN_CELL, 5);
  for (const n of [1, 2, 3, 4]) assert.equal(I.cell(n), "<5");
  assert.equal(I.cell(0), "0"); assert.equal(I.cell(5), "5"); assert.equal(I.cell(null), "—");
});

test("discrimination is withheld below the minimum number of answers", () => {
  // Updated (Nov 28 corrections): questions are identified as id@version, and the reason now explains what is missing.
  const d = I.discrimination(rows(20, () => ({})), "L:q01@0.1.0");
  assert.equal(d.index, null); assert.match(d.reason, /^unavailable: .*needs 30/);
});

test("discrimination: an item that tracks the rest score discriminates; a planted key problem is flagged for review", () => {
  const qs = D.questions, all = D.responses;
  const key = qs.find(q => q.id === "u1-speech-anxiety:q06");
  const ia = I.itemAnalysis(all, key) /* rest score over every question in scope, as the dashboard does */;
  assert.ok(ia.flags.some(f => f.kind === "possible-key-issue"), "the planted fictional key issue is detected");
  assert.ok(ia.flags.every(f => !/defective|wrong key|broken/i.test(f.note) || /not defective/i.test(f.note)), "flags never call a question defective");
});

test("every planted demonstration pattern is detected and labelled as planted", () => {
  for (const p of D.meta.demoPatterns) {
    assert.match(p.note, /^Planted/);
    if (p.q && p.kind !== "version-separation") {
      const q = D.questions.find(x => x.id === p.q);
      const ia = I.itemAnalysis(D.responses, q);
      assert.ok(ia.flags.some(f => f.kind === p.kind), p.q + " should show " + p.kind);
    }
  }
});

test("language comparison needs at least 20 answers in each language and talks about wording, never proficiency", () => {
  const q = D.questions.find(x => x.id === "u1-delivery-fundamentals:q01");
  const ia = I.itemAnalysis(D.responses, q);
  assert.ok(ia.comparable);
  const f = ia.flags.find(x => x.kind === "language-version-difference");
  assert.ok(f && /translation|wording/i.test(f.note));
  assert.doesNotMatch(f.note, /proficien|English learners? (are|is)|ability/i);
  const few = rows(40, i => ({ lang: i < 10 ? "es" : "en", correct: i >= 10, choice: i >= 10 ? "a" : "b" }));
  const ia2 = I.itemAnalysis(few, { id: "L:q01", version: "0.1.0", options: [{ id: "a", correct: true }, { id: "b" }] });
  assert.equal(ia2.comparable, false);
  assert.ok(!ia2.flags.some(x => x.kind === "language-version-difference"), "no language flag below 20 Spanish answers");
});

test("difficult is never treated as defective", () => {
  const r = rows(40, i => i < 12 ? {} : { choice: "b", correct: false });
  const ia = I.itemAnalysis(r, { id: "L:q01", version: "0.1.0", options: [{ id: "a", correct: true }, { id: "b" }, { id: "c" }] });
  const f = ia.flags.find(x => x.kind === "difficult");
  assert.ok(f); assert.match(f.note, /Difficult is not defective/);
});

test("perception and evidence disagreements are flagged in both directions", () => {
  assert.match(I.discrepancy(3.5, 45), /overconfidence|misleading/);
  assert.match(I.discrepancy(2.0, 85), /reassurance/);
  assert.equal(I.discrepancy(3.0, 70), null);
  assert.equal(I.discrepancy(null, 70), null);
});

test("recommendations are advisory ('consider') and never rank or name students", () => {
  const all = [...I.recommend({ firstPct: 50, latestPct: 70, misconception: "B", itemFlags: true, clarity: 2 }), ...I.recommend({ firstPct: 70, latestPct: 80 }), ...I.recommend({ firstPct: 95, latestPct: 95 })];
  assert.ok(all.length >= 6);
  for (const r of all) {
    assert.match(r.text, /consider|may need|check/i, r.kind);
    assert.doesNotMatch(r.text, /\b(rank|lowest|worst|best student|top student|failing)\b/i);
  }
});

test("fictional data: labelled, deterministic, no real identifiers", () => {
  assert.equal(D.meta.FICTIONAL, true);
  assert.match(D.meta.label, /FICTIONAL/);
  execFileSync("node", [new URL("../tools/insights/make-fictional-data.mjs", import.meta.url).pathname, "--check"]);
  assert.ok(D.students.every(s => /^F\d{3}$/.test(s.s) && Object.keys(s).sort().join() === "path,period,s"), "students carry only a fictional code, period and pathway");
  const text = read("tools/insights/fictional-data.js");
  assert.doesNotMatch(text, /@[a-z0-9-]+\.[a-z]{2,}|\b\d{3}-\d{3}-\d{4}\b|"(name|email|sis_?id|user_?id|grade)"\s*:/i);
  assert.ok(D.feedback.every(f => !("name" in f)) && D.comments.every(c => c.theme && !("s" in c)), "comments are not tied to a student");
});

test("the dashboard prototype is labelled fictional, instructor-only, and never ranks", () => {
  const h = read("tools/insights/learning-insights.html");
  assert.match(h, /FICTIONAL/);
  assert.match(h, /instructor/i);
  assert.doesNotMatch(h, /fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|https?:\/\/(?!www\.w3\.org)/, "the prototype stores and sends nothing");
  assert.doesNotMatch(h, /leaderboard|ranking of|rank students/i);
});

test("nothing from Learning Insights is on the student site, and the site gains no collection", () => {
  const walk = d => readdirSync(new URL("../" + d, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]);
  const files = walk("site");
  assert.ok(!files.some(f => /insights|your-voice|feedback-u1|fictional-data/i.test(f)));
  for (const f of files.filter(f => /\.(js|html)$/.test(f))) assert.doesNotMatch(read(f), /SLInsights|SL_INSIGHTS_DATA/, f);
});

test("Your Voice Matters: optional, ungraded, bilingual, rotating, with non-use apart from a low rating", () => {
  const F = JSON.parse(read("docs/insights/feedback-u1.json"));
  assert.match(F.privacy.en, /Optional and not graded/);
  for (const i of [...F.items, ...F.unitSurvey.extra]) { assert.ok(i.en && i.es, i.id); assert.doesNotMatch(i.en, /personality|religio|famil(y|ies)|immigra|grade you/i, i.id); }
  assert.ok(F.scales.useful.some(o => o.v === 0), "\"I didn't use it\" is 0, kept apart from ratings");
  const days = Object.keys(F.daily.rotation);
  days.forEach((d, k) => { if (k) for (const id of F.daily.rotation[d]) assert.ok(!F.daily.rotation[days[k - 1]].includes(id), d + " repeats " + id); });
  assert.ok(F.daily.targetSeconds[1] <= 60);
  execFileSync("node", [new URL("../tools/insights/feedback-report.mjs", import.meta.url).pathname, "--check"]);
});

test("revision history: the real log starts empty, and only Mr. Bennett decides", () => {
  const log = JSON.parse(read("docs/insights/revision-history.json"));
  assert.deepEqual(log.entries, []);
  const S = JSON.parse(read("docs/insights/revision-history.schema.json"));
  const e = S.properties.entries.items.properties;
  assert.equal(e.decision.properties.by.const, "Mr. Bennett");
  assert.ok(e.followUp.items.required.includes("causationNote"));
  assert.equal(e.evidence.items.properties.n.minimum, 5);
  for (const d of ["README", "ARCHITECTURE", "DATA_DICTIONARY", "ITEM_ANALYSIS", "IMPROVEMENT_WORKFLOW", "YOUR_VOICE_MATTERS"]) assert.ok(existsSync(new URL(`../docs/insights/${d}.md`, import.meta.url)), d);
  assert.match(read("docs/insights/IMPROVEMENT_WORKFLOW.md"), /not proof/);
});

// ---- Corrections (ChatGPT's code review, relayed by Mr. Bennett, Nov 28) ----
const Q = (id, v, opts = ["a", "b", "c"]) => ({ id, version: v, options: opts.map((o, i) => ({ id: o, correct: i === 0 })) });

test("1. a question is its id AND version: item analysis and latest attempts never pool versions", () => {
  const v1 = rows(10, i => ({ correct: i < 2, choice: i < 2 ? "a" : "b" })), v2 = rows(10, i => ({ v: "0.2.0" }));
  const a1 = I.itemAnalysis([...v1, ...v2], Q("L:q01", "0.1.0")), a2 = I.itemAnalysis([...v1, ...v2], Q("L:q01", "0.2.0"));
  assert.equal(a1.n, 10); assert.equal(a1.pctCorrect, 20); assert.equal(a2.n, 10); assert.equal(a2.pctCorrect, 100);
  // The same students answer both versions: latest is per student AND version (20 latest answers, not 10).
  assert.equal(I.accuracy([...v1, ...v2]).latestN, 20);
  const fict = D.questions.filter(q => q.id === "u1-keyword-rehearsal:q01");
  assert.deepEqual(fict.map(q => q.version), ["0.1.0", "0.2.0"]);
  const [x, y] = fict.map(q => I.itemAnalysis(D.responses, q));
  assert.equal(x.n + y.n, D.responses.filter(r => r.q === "u1-keyword-rehearsal:q01" && r.attempt === 1 && r.choice).length, "every answer counted once, in its own version");
});

test("2. discrimination needs real rest-score evidence: one-question students, equal scores and tied groups are unavailable", () => {
  // ChatGPT's case: 30 students answering only this one question used to give an index of -1.
  const only = rows(30, i => ({ correct: i % 2 === 0, choice: i % 2 === 0 ? "a" : "b" }));
  const d1 = I.discrimination(only, "L:q01@0.1.0");
  assert.equal(d1.index, null); assert.equal(d1.pbis, null); assert.equal(d1.excluded, 30); assert.match(d1.reason, /other answered questions/);
  // 40 students with 3 other questions all correct: rest scores don't vary.
  const flat = []; for (let i = 0; i < 40; i++) { flat.push(...["q02", "q03", "q04"].map(q => ({ s: "T" + i, q: "L:" + q, v: "0.1.0", attempt: 1, choice: "a", correct: true }))); flat.push({ s: "T" + i, q: "L:q01", v: "0.1.0", attempt: 1, choice: i % 2 ? "a" : "b", correct: !!(i % 2) }); }
  const d2 = I.discrimination(flat, "L:q01@0.1.0");
  assert.equal(d2.index, null); assert.match(d2.reason, /same score/);
  // Mostly tied: 38 students at 100% on the others, 2 at 0%: the 27% groups would overlap.
  const tied = flat.map(r => r.q !== "L:q01" && (r.s === "T0" || r.s === "T1") ? Object.assign({}, r, { correct: false, choice: "b" }) : r);
  const d3 = I.discrimination(tied, "L:q01@0.1.0");
  assert.equal(d3.index, null); assert.match(d3.reason, /tied scores/);
  // Valid evidence still gives a number, and every fictional item with enough evidence has one.
  const ok = D.questions.map(q => I.itemAnalysis(D.responses, q).discrimination).filter(d => d.index !== null);
  assert.ok(ok.length >= 20 && ok.every(d => d.groups.upper >= 1 && d.groups.lower >= 1 && d.n >= I.MIN_DISC));
});

test("3. suppression covers percentages, complementary cells and small cohorts; the threshold is configurable", () => {
  const r = I.rate(3, 4); assert.equal(r.pct, null); assert.equal(r.k, null); assert.ok(r.suppressed, "no exact percentage beside a hidden count");
  assert.equal(I.rate(0, 0).pct, null); assert.ok(I.rate(0, 0).unavailable, "unavailable, not zero");
  const S = I.suppressSet({ a: 20, b: 3, c: 7, d: 0 }, 30);
  assert.ok(S.b.suppressed && S.c.suppressed, "one hidden cell hides the next smallest too");
  assert.ok(!S.a.suppressed && !S.d.suppressed);
  const S2 = I.suppressSet({ a: 20, b: 3, c: 2, d: 5 }, 30); assert.ok(S2.b.suppressed && S2.c.suppressed && !S2.d.suppressed, "two hidden cells already protect each other");
  assert.equal(I.cohortOk(rows(4, i => ({ s: "T" + i }))), false); assert.equal(I.cohortOk(rows(5, i => ({ s: "T" + i }))), true);
  const before = I.settings().MIN_CELL;
  try { I.configure({ MIN_CELL: 10 }); assert.equal(I.cell(7), "<10"); assert.ok(I.rate(7, 9).suppressed); } finally { I.configure({ MIN_CELL: before }); }
  assert.equal(I.MIN_CELL, 5, "proposed default kept (Mr. Bennett, Nov 28)");
  // In the item analysis, a distribution with one small cell hides a second one.
  const ia = I.itemAnalysis(rows(30, i => i < 2 ? { choice: "b", correct: false } : i < 8 ? { choice: "c", correct: false } : {}), Q("L:q01", "0.1.0"));
  assert.ok(ia.dist.b.suppressed && ia.dist.c.suppressed && !ia.dist.a.suppressed);
});

test("4. assessment types: recall, conceptual, academic application and real-world transfer", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(I.TYPES)), ["recall", "conceptual", "application", "transfer"]);   // JSON: arrays from the vm realm
  assert.ok(D.questions.every(q => I.TYPES.includes(q.type)), "every fictional question has a type");
  for (const t of I.TYPES) assert.ok(D.questions.some(q => q.type === t), t);
  const g = I.transferGap(D.responses.filter(r => r.lesson === "u1-transactional-communication"), D.questions);
  assert.equal(g.flag, true, "the planted understanding-vs-application gap is found");
  assert.match(g.note, /not evidence of behavior outside class/);
  const others = D.lessons.filter(l => l.lesson !== "u1-transactional-communication").map(l => I.transferGap(D.responses.filter(r => r.lesson === l.lesson), D.questions));
  assert.ok(others.every(x => !x.flag), "no gap flagged where none was planted");
  const recs = I.recommend({ firstPct: 75, latestPct: 85, n: 120, transferGap: true });
  assert.ok(recs.some(x => x.kind === "real-world"));
});

test("5. growth compares the same students on the same question and version", () => {
  // 10 students; the 5 who were wrong retry and get it right. Retries alone are 100% (a different group), matched growth is 50 → 100.
  const r = [...rows(10, i => i < 5 ? {} : { choice: "b", correct: false }), ...rows(5, i => ({ s: "T" + (i + 5), attempt: 2 }))];
  const g = I.matchedGrowth(r);
  assert.equal(g.pairs, 10); assert.equal(g.first.pct, 50); assert.equal(g.latest.pct, 100); assert.equal(g.change, 50); assert.equal(g.retried, 5);
  // A student with only a later attempt (no first answer) is not part of the matched comparison.
  assert.equal(I.matchedGrowth([...r, { s: "X", q: "L:q01", v: "0.1.0", attempt: 2, choice: "a", correct: true }]).pairs, 10);
});

test("6. attempted (opened) is separate from completed (answered every question)", () => {
  const items = ["L:q01@0.1.0", "L:q02@0.1.0"];
  const r = [...rows(6, () => ({})), ...rows(6, i => ({ q: "L:q02", choice: i < 4 ? "a" : null, correct: i < 4 ? true : null }))];
  const p = I.participation(r, ["T0", "T1", "T2", "T3", "T4", "T5", "T6", "T7"], items);
  assert.equal(p.roster, 8); assert.equal(p.attempted.k, 6); assert.equal(p.completed.k, 4); assert.equal(p.partial, 2); assert.equal(p.notStarted, 2);
});

test("uncertainty is communicated: 95% ranges and sample-size labels; small samples are signals", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(I.wilson(8, 10))), [49, 94.3]);
  assert.match(I.precision(12), /signal, not a conclusion/);
  const r = I.recommend({ firstPct: 50, latestPct: 60, n: 12 });
  assert.ok(r.every(x => /signal, not a conclusion/.test(x.text)));
  assert.equal(I.recommend({ firstPct: 50, latestPct: 85, n: 100 })[0].kind, "brief-check", "later understanding is considered");
});

test("Before You Go: one ticket per class meeting from the planner; coverage only, no items or keys in the repository", () => {
  execFileSync("node", [new URL("../tools/insights/exit-ticket-plan.mjs", import.meta.url).pathname, "--check"]);
  const P = JSON.parse(read("docs/insights/before-you-go-u1-plan.json"));
  assert.equal(P.groups.length, 8);
  for (const g of P.groups) for (const m of g.meetings) if (m.ticket) {
    assert.equal(m.ticket.items.length, 3);
    assert.ok(m.ticket.items.some(i => i.type === "transfer"), "real-world application on every ticket");
    for (const l of m.lessons.slice(0, 3)) assert.ok(m.ticket.items.some(i => i.lesson === l), l + " covered");
    if (g.path === "col" && m.lessons.length) assert.ok(m.ticket.items.some(i => JSON.parse(read("site/data/learn/skills/" + i.lesson + ".json")).objectives.find(o => o.id === i.objective).path === "col"), "college objective on college tickets");
  }
  const spring = P.groups.find(g => g.semester === "spring" && g.group === "odd" && g.path === "hs").meetings[0];
  assert.deepEqual(spring.plannedDays, ["w01d1", "w01d2", "w01d3"], "the first spring meeting combines three planned days");
  const fall = P.groups.find(g => g.semester === "fall" && g.group === "odd" && g.path === "hs").meetings;
  assert.deepEqual([fall[0].date, fall[0].plannedDays, fall[0].lessons], ["2026-08-13", ["w01d1"], ["u1-respectful-audience"]], "the fall Getting started class has its own ticket");
  assert.deepEqual([fall[1].review, fall[1].lessons], [["u1-respectful-audience"], ["u1-transactional-communication"]], "the repeat is an optional review, not a second question");
  const text = JSON.stringify(P);
  assert.doesNotMatch(text, /"options"|"correct"|"prompt"/);
  const walk = d => readdirSync(new URL("../" + d, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]);
  for (const f of [...walk("docs"), ...walk("site"), ...walk("tools")].filter(f => f.endsWith(".json"))) assert.doesNotMatch(read(f), /"id":\s*"byg-[^"]*"[\s\S]{0,400}"options"/, f + " holds an exit-ticket item");
  const doc = read("docs/insights/BEFORE_YOU_GO.md");
  assert.match(doc, /One ticket per actual class meeting/); assert.match(doc, /Canvas is authoritative/); assert.match(doc, /No importer is built before then/);
});
