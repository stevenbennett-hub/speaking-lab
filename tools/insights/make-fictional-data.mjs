#!/usr/bin/env node
// Teacher Studio — Learning Insights: FICTIONAL demonstration data (Nov 28, 2026).
//   node tools/insights/make-fictional-data.mjs        writes tools/insights/fictional-data.js (deterministic; --check compares)
// Every student, period, answer, rating and comment here is invented by a seeded random generator. No real student, class
// or result is represented. The QUESTIONS are the real Unit 1 practice-bank questions (ids, versions, options and keys) so the
// prototype shows how real items would be analyzed; the exit-ticket selection is a proposal for Mr. Bennett.
// Some patterns are planted on purpose to demonstrate each review flag; they are labelled in meta.demoPatterns and say
// nothing about the real questions.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = p => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
let seed = 20261128; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const normal = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const M = J("site/data/learn/index.json"), FB = J("docs/insights/feedback-u1.json"), TK = J("docs/c12/transfer/u1-take-it-with-you.json");
// Assessment type of each practice-bank question used here (Claude's proposed classification for the prototype, to be
// confirmed by Mr. Bennett): recall, conceptual or application. Transfer questions come from Take It With You below.
const TYPE = {
  "u1-respectful-audience:q01": "application", "u1-respectful-audience:q05": "conceptual", "u1-respectful-audience:q09": "recall",
  "u1-transactional-communication:q01": "recall", "u1-transactional-communication:q06": "conceptual", "u1-transactional-communication:q11": "application",
  "u1-communication-barriers:q01": "application", "u1-communication-barriers:q06": "recall", "u1-communication-barriers:q11": "application",
  "u1-speech-anxiety:q01": "conceptual", "u1-speech-anxiety:q06": "recall", "u1-speech-anxiety:q12": "application",
  "u1-delivery-fundamentals:q01": "recall", "u1-delivery-fundamentals:q07": "recall", "u1-delivery-fundamentals:q12": "recall",
  "u1-ethical-communication:q01": "recall", "u1-ethical-communication:q06": "recall", "u1-ethical-communication:q11": "recall",
  "u1-keyword-rehearsal:q01": "conceptual", "u1-keyword-rehearsal:q07": "recall", "u1-keyword-rehearsal:q11": "recall"
};
const lessons = []; const seen = {};
for (const p of M.placements) if (p.lesson.startsWith("u1-") && (p.kind || "initial") !== "review" && !seen[p.lesson]) { seen[p.lesson] = 1; lessons.push({ lesson: p.lesson, day: p.key }); }
const banks = {}, questions = [];
for (const L of lessons) {
  const B = J("site/data/learn/skills/" + L.lesson + ".json"), lesson = J("site/data/learn/" + L.lesson + ".json");
  banks[L.lesson] = B;
  L.title = lesson.title; L.objectives = B.objectives.map(o => ({ id: o.id, text: o.text || o.en || o.statement || o }));
  // Proposed exit ticket: the first three single-answer questions on different objectives where possible.
  const picks = [], used = new Set();
  for (const q of B.questions) if (q.kind === "single" && !used.has(q.objective) && picks.length < 3) { picks.push(q); used.add(q.objective); }
  for (const q of B.questions) if (q.kind === "single" && picks.length < 3 && !picks.includes(q)) picks.push(q);
  L.exit = picks.map(q => q.id);
  for (const q of picks) { const id = L.lesson + ":" + q.id; if (!TYPE[id]) throw new Error("no assessment type for " + id); questions.push({ id, bankId: q.id, lesson: L.lesson, day: L.day, objective: q.objective, version: B.version, type: TYPE[id], prompt: q.prompt,
    options: q.options.map(o => ({ id: o.id, text: o.text, correct: !!o.correct })) }); }
}
// A real-world (transfer) question per lesson, borrowed from the lesson's first Take It With You situation so the prototype can
// show the understanding-vs-application comparison. (Real exit tickets use new, private transfer questions.)
for (const L of lessons) { const t = TK.lessons[L.lesson].scenarios[0]; questions.push({ id: L.lesson + ":tiwy-" + t.id, bankId: "tiwy-" + t.id, lesson: L.lesson, day: L.day, objective: t.objective, version: TK.version, type: "transfer",
  prompt: t.prompt, options: t.options.map(o => ({ id: o.id, text: { en: o.en, es: o.es }, correct: !!o.correct })) }); }
// Demo of version separation: one question was "revised" (fictionally) to 0.2.0 before periods 5 and 6 answered it.
const REVISED = "u1-keyword-rehearsal:q01";
{ const q0 = questions.find(q => q.id === REVISED); questions.push(Object.assign({}, q0, { version: "0.2.0", fictionalRevision: "Fictional revision for the demo: same id, new version; its results are never pooled with 0.1.0." })); }
const PLANT = {
  key: questions.find(q => q.lesson === "u1-speech-anxiety" && q === questions.filter(x => x.lesson === "u1-speech-anxiety")[1]).id,
  ambiguous: questions.filter(q => q.lesson === "u1-communication-barriers")[2].id,
  language: questions.filter(q => q.lesson === "u1-delivery-fundamentals")[0].id,
  overconfident: "u1-ethical-communication",
  transferGap: "u1-transactional-communication"
};
const periods = ["P1", "P2", "P5", "P6"], students = [];
let n = 0;
for (const per of periods) for (let i = 0; i < 26; i++) { n++; students.push({ s: "F" + String(n).padStart(3, "0"), period: per, path: per === "P6" && i < 9 ? "col" : "hs", lang: rnd() < 0.3 ? "es" : "en", theta: normal() }); }
const diff = {}; questions.forEach((q, i) => { diff[q.id] = -2.0 + (i % 5) * 0.4 + (rnd() - 0.5) * 0.4; });
const logistic = x => 1 / (1 + Math.exp(-x));
const responses = [], mastery = [], feedback = [];
for (const st of students) for (const L of lessons) {
  if (rnd() < 0.06) continue;                                                     // absent: no record at all (missing, not wrong)
  const late = st.period === "P5" || st.period === "P6", stopAt = rnd() < 0.06 ? 1 : 99;   // a few students open the ticket but leave after one question (attempted, not completed)
  const mine = questions.filter(x => x.lesson === L.lesson && !(x.id === REVISED && x.version !== (late ? "0.2.0" : "0.1.0")));
  for (const [qi, q] of mine.entries()) {
    if (qi >= stopAt) { responses.push({ s: st.s, period: st.period, path: st.path, day: L.day, lesson: L.lesson, q: q.id, v: q.version, lang: st.lang, attempt: 1, choice: null, correct: null }); continue; }
    const key = q.options.find(o => o.correct).id, wrong = q.options.filter(o => !o.correct).map(o => o.id);
    let p = logistic(1.4 * st.theta - diff[q.id]);
    if (q.id === PLANT.language && st.lang === "es") p -= 0.4;
    if (q.lesson === PLANT.overconfident) p -= 0.3;
    if (q.lesson === PLANT.transferGap) p = q.type === "transfer" ? p - 0.45 : Math.min(0.97, p + 0.15);   // demo: understands, struggles to apply
    if (q.id === REVISED && q.version === "0.2.0") p = Math.min(0.97, p + 0.2);                                 // demo: lower accuracy where perceptions run high
    if (q.id === PLANT.ambiguous) p = 0.92;                    // demo: a wording difference in one Spanish version
    let attempt = 1, done = false;
    if (rnd() < 0.03) { responses.push({ s: st.s, period: st.period, path: st.path, day: L.day, lesson: L.lesson, q: q.id, v: q.version, lang: st.lang, attempt: 1, choice: null, correct: null }); continue; }   // skipped
    while (!done && attempt <= 2) {
      let choice, correct;
      if (q.id === PLANT.key && st.theta > 0.5 && rnd() < 0.75) { choice = wrong[0]; correct = false; }                 // demo: strong students pick one "wrong" option
      else if (q.id === PLANT.ambiguous && rnd() < 0.45) { choice = wrong[0]; correct = false; }                       // demo: two defensible answers
      else if (rnd() < p) { choice = key; correct = true; }
      else { choice = rnd() < 0.45 ? wrong[0] : wrong[1 + Math.floor(rnd() * (wrong.length - 1))] || wrong[0]; correct = false; }
      responses.push({ s: st.s, period: st.period, path: st.path, day: L.day, lesson: L.lesson, q: q.id, v: q.version, lang: st.lang, attempt, choice, correct });
      if (correct || rnd() < 0.5) done = true; else { attempt++; p = Math.min(0.95, p + 0.25); }
    }
  }
  mastery.push({ s: st.s, period: st.period, path: st.path, lesson: L.lesson, day: L.day, skillscore: Math.max(0, Math.min(100, Math.round(72 + 18 * st.theta + (rnd() - 0.5) * 20))) });
  if (rnd() < 0.72) {
    const items = FB.daily.always.filter(i => i !== "yv-suggest").concat(FB.daily.rotation[L.day] || []);
    const acc = logistic(1.4 * st.theta + 0.6), r = {};
    for (const id of items) {
      const it = FB.items.find(x => x.id === id);
      if (it.construct === "perceived-understanding") r[id] = Math.max(1, Math.min(4, Math.round(1.2 + 2.6 * acc + (rnd() - 0.5) + (L.lesson === PLANT.overconfident ? 0.9 : 0))));
      else if (it.scale === "useful") r[id] = rnd() < 0.15 ? 0 : 1 + Math.floor(rnd() * 3 * (0.55 + 0.45 * rnd()) + 0.4);
      else if (it.scale === "load") r[id] = 1 + Math.min(3, Math.floor(rnd() * 2.2 + (L.lesson === "u1-delivery-fundamentals" ? 1.2 : 0.6)));
      else if (it.scale === "reading") r[id] = rnd() < (st.lang === "es" ? 0.45 : 0.2) ? 1 + (rnd() < 0.3 ? 1 : 0) : 0;
      else r[id] = 1 + Math.floor(rnd() * 3 + 0.5);
    }
    feedback.push({ s: st.s, period: st.period, path: st.path, day: L.day, lesson: L.lesson, lang: st.lang, r });
  }
}
// Fictional comments, already coded by the (fictional) instructor into themes; real comments are coded by Mr. Bennett, never automatically.
const THEMES = ["pace", "vocabulary", "examples", "audio", "conversations", "practice"];
const COMMENTS = [
  ["u1-delivery-fundamentals", "pace", "Too many delivery terms in one day.", "Demasiados términos de expresión en un solo día."],
  ["u1-delivery-fundamentals", "examples", "A video example of a pause would help.", "Un ejemplo en video de una pausa ayudaría."],
  ["u1-ethical-communication", "examples", "I wasn't sure when to cite and when to paraphrase.", "No estaba seguro de cuándo citar y cuándo parafrasear."],
  ["u1-ethical-communication", "practice", "More practice questions before the check.", "Más preguntas de práctica antes de la comprobación."],
  ["u1-communication-barriers", "vocabulary", "Hard word: semantic.", "Palabra difícil: semántico."],
  ["u1-respectful-audience", "conversations", "The Jordan and Maya talk made it easy to get.", "La conversación de Jordan y Maya lo hizo fácil de entender."],
  ["u1-speech-anxiety", "audio", "Listening at slower speed helped me.", "Escuchar a menor velocidad me ayudó."],
  ["u1-keyword-rehearsal", "practice", "Let us practice the keyword card with a partner.", "Déjennos practicar la tarjeta de palabras clave con un compañero."]
].map(([lesson, theme, en, es], i) => ({ id: "c" + (i + 1), lesson, day: lessons.find(l => l.lesson === lesson).day, period: periods[i % 4], theme, en, es }));
const improvements = [{
  id: "CI-001 (fictional)", status: "evaluated (fictional)",
  problem: "Ethical communication: many students treated changing a few words as making information their own.",
  evidence: ["First-attempt accuracy on the paraphrasing question about 52% (fictional)", "Most common wrong answer: 'change some words' (fictional)", "Student comments asked when to cite vs paraphrase (fictional)", "Perceived understanding high (3.4 of 4) despite low accuracy: flagged discrepancy (fictional)"],
  adjustment: "Proposal: add one side-by-side example (copying vs paraphrasing with credit) before the knowledge check; no change to objectives or assessments.",
  decision: "Approved by the instructor for the next class (fictional).",
  implemented: { date: "fictional", lessonVersion: { from: "0.1.0", to: "0.1.1 (fictional)" }, questionVersions: "unchanged" },
  after: { firstPct: 71, n: 88, note: "Fictional follow-up: accuracy rose after the change. Improvement after a change is evidence worth noting, not proof that the change caused it (different students, days and conditions)." }
}];
const DATA = {
  meta: {
    FICTIONAL: true,
    label: "FICTIONAL DEMONSTRATION DATA: no real students, classes or results. Generated by tools/insights/make-fictional-data.mjs (seeded).",
    generated: "deterministic seed 20261128",
    unit: 1,
    periods: periods.map(p => ({ id: p, label: p.replace("P", "Period ") + " (fictional)" })),
    demoPatterns: [
      { q: PLANT.key, kind: "possible-key-issue", note: "Planted: in this fictional data, strong students chose one distractor. The real question is not known to have this problem." },
      { q: PLANT.ambiguous, kind: "possible-ambiguity", note: "Planted: two options split the fictional answers." },
      { q: PLANT.language, kind: "language-version-difference", note: "Planted: the fictional Spanish answers are lower on this item to show the translation-review flag." },
      { lesson: PLANT.overconfident, kind: "perception-discrepancy", note: "Planted: fictional students rate their understanding high while accuracy is low." },
      { lesson: PLANT.transferGap, kind: "transfer-gap", note: "Planted: fictional students do well on recall and conceptual questions but less well on the real-world (transfer) question." },
      { q: REVISED, kind: "version-separation", note: "Planted: a fictional revision 0.2.0 answered by periods 5 and 6; its results stay apart from version 0.1.0." }
    ],
    themes: THEMES
  },
  lessons, questions, students: students.map(({ s, period, path }) => ({ s, period, path })), responses, mastery, feedback, comments: COMMENTS, improvements
};
const out = "/* GENERATED by tools/insights/make-fictional-data.mjs: FICTIONAL DEMONSTRATION DATA (no real students). */\nwindow.SL_INSIGHTS_DATA = " + JSON.stringify(DATA) + ";\n";
const file = join(ROOT, "tools/insights/fictional-data.js");
if (process.argv.includes("--check")) { if (readFileSync(file, "utf8") !== out) { console.error("fictional-data.js is out of date"); process.exit(1); } console.log("fictional data: up to date"); }
else { writeFileSync(file, out); console.log(`fictional data: ${students.length} fictional students, ${questions.length} questions, ${responses.length} responses, ${feedback.length} feedback forms -> tools/insights/fictional-data.js`); }
