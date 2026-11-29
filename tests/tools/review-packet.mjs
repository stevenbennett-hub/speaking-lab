// Instructor curriculum review packet (L6): one printable HTML document for Mr. Bennett's review of the draft concept
// lessons, built only from the repository's data (lesson files, manifest, objective checks, lessons.json, the schedule
// engine and docs/learn/review/issues.json). It approves nothing and changes nothing.
//   node tests/tools/review-packet.mjs OUT.html [--base http://localhost:8768/]
//   node tests/tools/review-packet.mjs OUT.html --summary     the concise Instructor Decision Summary (L6.1): per lesson only
//     the title, placement, key decisions, outstanding issues, English and Spanish review status and an approve/revise choice
// --base points images and the site stylesheet at a running copy of site/ (python3 tests/browser/rangeserver.py site 8768),
// so the packet can be printed to PDF from a browser. Without it, paths are relative to site/.
import { writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { C, ROOT, SITE, LEARN_DIR, readJson, context, keyDates, lessons, narrationData, lessonFiles, SEMS, GROUPS } from "./learn-lib.mjs";

const args = process.argv.slice(2), out = args.find(a => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--base");
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "";
if (!out) { console.error("usage: node tests/tools/review-packet.mjs OUT.html [--base URL]"); process.exit(1); }

const V = C.view, esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const manifest = readJson(join(LEARN_DIR, "index.json")), OC = readJson(join(LEARN_DIR, "objective-checks.json"));
const units = readJson(join(SITE, "data/units.json")), issues = readJson(join(ROOT, "docs/learn/review/issues.json")).issues;
// Course order: by each lesson's first placement (lesson key, then order); unplaced lessons last.
const firstKey = id => { const p = manifest.placements.filter(q => q.lesson === id).sort((a, b) => a.key.localeCompare(b.key) || a.order - b.order)[0]; return p ? p.key + p.order : "z"; };
const XE = id => ((manifest.extended || {}).lessons || []).find(e => e.lesson === id); // C8: Extended Learning catalog entry
const xPlace = id => { const e = XE(id); return e ? `Extended Learning · ${e.area} · #${e.order} (optional; no planned day, date or check)` : "not in the Extended Learning catalog"; };
const PKG = readJson(join(ROOT, "docs/learn/review/issues.json")).packages || {};
const ids = lessonFiles().map(f => f.replace(/\.json$/, "")).sort((a, b) => firstKey(a).localeCompare(firstKey(b)) || a.localeCompare(b));
const LS = Object.fromEntries(ids.map(id => [id, readJson(join(LEARN_DIR, id + ".json"))]));
const D = Object.fromEntries(SEMS.flatMap(s => GROUPS.map(g => [`${s} ${g}`, keyDates(s, g)])));
const ndata = narrationData(LS, OC, readJson(join(SITE, "data/narration.json")));
const O = (lang, path) => ({ lang, path, support: "supported", teacher: true, placement: { kind: "initial" }, labs: units.labNames, studios: {} });
const t = (o, l = "en") => o && typeof o === "object" ? (o[l] || "") : (o || "");
/* C3 review: counts in issue text come from the authoritative data, never typed by hand. An issue may write {{lessons}},
   {{placements}}, {{checkDays}}, {{checks}}, {{designs}}, {{svgs}}, {{scripts}}, {{scriptsEn}}, {{scriptsEs}}. */
const INV = readFileSync(join(ROOT, "docs/learn/narration/narration-inventory.csv"), "utf8").trim().split("\n").slice(1);
const imgs = ids.flatMap(id => LS[id].cards.filter(c => c.image && c.image.present).map(c => c.image));
const COUNTS = { lessons: ids.length, core: ids.filter(id => !/^x-/.test(id)).length, extended: ids.filter(id => /^x-/.test(id)).length, placements: manifest.placements.length, checkDays: Object.keys(OC.days).length,
  checks: Object.values(OC.days).reduce((n, d) => n + d.checks.length, 0), designs: imgs.length,
  svgs: imgs.reduce((n, im) => n + (typeof im.src === "string" ? 1 : new Set(Object.values(im.src || {})).size), 0), // C8: a language-neutral illustration is one file
  shared: imgs.filter(im => typeof im.src === "string").length, scripts: INV.length,
  scriptsEn: INV.filter(r => r.split(",")[1].replace(/"/g, "") === "en").length, scriptsEs: INV.filter(r => r.split(",")[1].replace(/"/g, "") === "es").length };
const fill = s => String(s).replace(/\{\{(\w+)\}\}/g, (m, k) => k in COUNTS ? String(COUNTS[k]) : m);
const isOpen = i => i.status === "open";
const issueLi = i => `<li${isOpen(i) ? "" : ' class="rp-resolved"'}><b>${esc(i.id)}</b> (${esc(i.area)}, ${esc(i.owner)})${isOpen(i) ? "" : ` <b>[${esc(i.status.toUpperCase())}]</b>`}: ${esc(fill(i.issue))}${!isOpen(i) && i.note ? ` <i>${esc(fill(i.note))}</i>` : ""}</li>`;

/** The 13 review areas (Mr. Bennett's L6 list), each with what to check and where. */
const AREAS = [
  ["Academic accuracy", "Every explanation, example and takeaway is correct and consistent with the textbook chapter.", "Previews below; sources list on each lesson's last card"],
  ["Alignment with daily objectives", "The lesson's objectives match or support the day's learning and language objectives (lessons.json is authoritative).", "\"Day objectives\" table in each lesson summary"],
  ["English instructional clarity", "Short cards, one idea each; words students know or have just learned; clear directions.", "English preview"],
  ["Spanish language accuracy", "Accurate, natural Spanish with consistent classroom terms; nothing machine-like.", "Spanish preview"],
  ["MLL scaffolding", "Sentence frames, vocabulary, pronunciation respellings and cognates help without lowering the objective.", "Vocabulary cards; frames on cards (shown in the previews)"],
  ["College-level extensions", "College cards add depth (theory, analysis), not just more text.", "Cards marked College in the previews"],
  ["Classroom policy consistency", "Device, earbud and speech-day wording matches docs/CLASSROOM_TECHNOLOGY_POLICY.md and classroom expectations.", "Cards that mention technology (also checked by tests)"],
  ["Textbook references and licensing", "Assigned readings come only from pacing; optional links are correct; sources and licenses are right; nothing copied from legacy material.", "Readings and sources in each summary"],
  ["Instructional visuals", "Diagrams are accurate, readable in both languages, in dark mode and in print; alt text says what matters.", "Diagram page"],
  ["Knowledge-check quality", "One defensible answer; plausible distractors; feedback that teaches; explanation adds something.", "Checks in the previews; answer notes on each preview's last page; objective checks page"],
  ["Narration script accuracy", "Scripts read naturally aloud and match the cards (they are generated from the card text).", "docs/learn/narration/narration-inventory.csv; REVIEW_WORKFLOW.md"],
  ["Accessibility", "Headings, alt text, contrast, keyboard and screen reader; automated checks pass, VoiceOver still to do.", "VOICEOVER_CHECKLIST.md"],
  ["Estimated instructional time", "Minutes fit the class meeting with everything else on the agenda; estimates are never timers.", "Meetings and time table in each summary"]
];

function meetings(id) {
  const rows = [];
  for (const p of manifest.placements.filter(q => q.lesson === id)) for (const [name, map] of Object.entries(D)) {
    const date = map[p.key]; if (!date) { rows.push([p.key, name, "not taught (folded)", "", ""]); continue; }
    const keys = Object.keys(map).filter(k => map[k] === date).sort();
    const placed = manifest.placements.filter(q => keys.includes(q.key) && LS[q.lesson]);
    const est = path => {
      const oc = C.objectiveChecksFor(keys, OC, lessons, path, { teacher: true }); // drafts count: this is a planning view
      const st = C.stages({ journal: true, share: true, objchecks: oc, concepts: placed.map(q => ({ id: q.lesson + "@" + q.key, minutes: C.placementMinutes(LS[q.lesson], q, path) })) });
      return C.meetingTiming(st, 90);
    };
    const h = est("hs"), c = est("col");
    rows.push([p.key + (p.kind === "review" ? " (review)" : ""), name, date + " · planned days " + keys.join(", "), placed.map(q => q.lesson).join(", "), `${h.known} / ${c.known} of 90${h.flag || c.flag ? " ⚠ advisory" : ""}`]);
  }
  return rows;
}

function summary(L) {
  const v = C.validateLesson(L, context({ file: L.id })), pl = manifest.placements.filter(p => p.lesson === L.id);
  const scripts = C.lessonNarrationIds(L).flatMap(id => ["en", "es"].filter(lg => C.audioState(id, lg, ndata, {}).script)).length;
  const imgs = L.cards.filter(c => c.image).map(c => c.id + ": " + (typeof c.image.src === "string" ? c.image.src : Object.values(c.image.src).join(" + ")));
  const dayObj = pl.map(p => { const d = lessons[p.key] || {}; return `<tr><td>${esc(p.key)}</td><td>${esc(t(d.learn))}</td><td>${esc(t(d.lang))}</td></tr>`; }).join("");
  const my = issues.filter(i => i.lesson === L.id);
  return `<section class="rp-lesson" id="L-${esc(L.id)}"><h2>${esc(t(L.title))} <span class="rp-id">${esc(L.id)} · v${esc(L.version)}</span></h2>
    <p class="rp-status">Status: <b>${esc(L.status)}</b> · English review: ${esc(L.review.en)} · Spanish review: ${esc(L.review.es)} · Validator: ${v.errors.length} errors, ${v.warnings.length} warnings</p>
    <table class="rp-t"><tbody>
      <tr><th>Summary</th><td>${esc(t(L.summary))}</td></tr>
      <tr><th>Essential question</th><td>${esc(t(L.essentialQuestion))}</td></tr>
      <tr><th>Lesson objectives</th><td>Learning: ${esc(t(L.objectives.learn))}<br>Language: ${esc(t(L.objectives.lang))}${L.objectives.college ? "<br>College: " + esc(t(L.objectives.college)) : ""}</td></tr>
      <tr><th>Cards (HS / college)</th><td>${C.placementCards(L, { kind: "initial" }, "hs").length} / ${C.placementCards(L, { kind: "initial" }, "col").length} · Estimate ${L.minutes.hs} / ${L.minutes.col} min${L.reviewPlan ? ` · Review: ${L.reviewPlan.cards.length} cards, ${L.reviewPlan.minutes.hs} min` : ""}</td></tr>
      <tr><th>Optional readings</th><td>${(L.readings || []).map(r => esc(`${r.edition} · Ch. ${r.chapter}${r.section ? " § " + r.section : ""} · ${t(r.title)}`)).join("<br>") || "none"}</td></tr>
      <tr><th>Sources</th><td>${L.sources.map(s => esc(`${s.id} · ${s.type} · ${s.license} · ${s.title || ""}`)).join("<br>")}</td></tr>
      <tr><th>Visuals</th><td>${imgs.map(esc).join("<br>") || "none"}</td></tr>
      <tr><th>Narration scripts</th><td>${scripts} (English and Spanish), none recorded</td></tr>
    </tbody></table>
    ${/^x-/.test(L.id) ? `<h3>Placement</h3><p>${esc(xPlace(L.id))}. Independent of the calendar: it never enters Today's Lesson, the checklist, objective checks, Quick Teach or the calendar, and adds no class time.</p>` : `<h3>Day objectives (lessons.json, authoritative)</h3><table class="rp-t"><thead><tr><th>Day</th><th>Learning objective</th><th>Language objective</th></tr></thead><tbody>${dayObj}</tbody></table>`}
    <h3>Meetings and time (from the schedule engine)</h3>
    <table class="rp-t rp-small"><thead><tr><th>Placement</th><th>Semester and group</th><th>Class meeting</th><th>Concepts in that meeting</th><th>Known estimates HS / college (min)</th></tr></thead><tbody>${meetings(L.id).map(r => "<tr>" + r.map(x => `<td>${esc(x)}</td>`).join("") + "</tr>").join("")}</tbody></table>
    <p class="rp-small">Known estimates = concept lessons + objective checks + the 10-minute journal. Stand &amp; Share, the agenda's own items, Apply and Reflect have no estimates. ⚠ = advisory only (more than half the block).</p>
    <h3>Issues for this lesson</h3>${my.length ? `<ul>${my.filter(isOpen).concat(my.filter(i => !isOpen(i))).map(issueLi).join("")}</ul>` : "<p>None recorded beyond the issues for all lessons.</p>"}
    <h3>Review record</h3>${record(L)}</section>`;
}
function record(L) {
  return `<table class="rp-t rp-rec"><thead><tr><th>Area</th><th>OK</th><th>Revise</th><th>Notes</th></tr></thead><tbody>${AREAS.map(a => `<tr><td>${esc(a[0])}</td><td>☐</td><td>☐</td><td></td></tr>`).join("")}</tbody></table>
    <p class="rp-small">Decision (Mr. Bennett): English ☐ approve ☐ revise · Spanish ☐ approve ☐ revise · Rights confirmed ☐ · Date ________ . Approval is recorded only by Mr. Bennett, in the lesson file (status and review), never by Claude.</p>`;
}
function objectiveChecks() {
  return Object.keys(OC.days).sort().map(k => {
    const e = OC.days[k], cur = C.objectivesRev(lessons[k]);
    return `<div class="rp-oc"><h3>${esc(k)} <span class="rp-id">${esc(e.status)} · EN ${esc(e.review.en)} / ES ${esc(e.review.es)} · objectives ${e.objectivesRev === cur ? "current" : "CHANGED since written"}</span></h3>
      <p class="rp-small">Day objective: ${esc(t(lessons[k].learn))}</p>${e.checks.map(c => `<p><b>${esc(t(c.prompt))}</b> <span class="rp-small">(${esc(c.aligns)})</span><br><i>${esc(t(c.prompt, "es"))}</i></p>
      <ol type="A">${c.options.map(o => `<li>${o.correct ? "<b>✓ " : ""}${esc(t(o.text))}${o.correct ? "</b>" : ""} <span class="rp-small">— ${esc(t(o.feedback))}</span></li>`).join("")}</ol>
      <p class="rp-small">Explanation: ${esc(t(c.explanation))}</p>`).join("")}</div>`;
  }).join("");
}
function diagrams() {
  const list = ids.flatMap(id => LS[id].cards.filter(c => c.image).map(c => ({ id, c })));
  return list.map(({ id, c }) => `<div class="rp-dia"><h3>${esc(id)} · ${esc(c.id)} · ${esc(t(c.heading))}</h3><div class="rp-pair">${["en", "es"].map(lg => {
    const src = typeof c.image.src === "string" ? c.image.src : c.image.src[lg];
    return `<figure><img src="${esc(src)}" alt="${esc(t(c.image.alt, lg))}"><figcaption><b>${lg === "en" ? "English" : "Spanish"}</b> · alt: ${esc(t(c.image.alt, lg))}</figcaption></figure>`; }).join("")}</div>
    <p class="rp-small">Credit: ${esc(c.image.credit)} · License: ${esc(c.image.license)}${c.image.kind ? " · " + esc(c.image.kind) : ""}</p></div>`).join("");
}

const css = `
body { font: 11pt/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; color: #1c2433; background: #fff; margin: 0; }
.rp { max-width: 7.6in; margin: 0 auto; padding: 0.3in 0; }
h1 { font-size: 22pt; margin: 0 0 6px; } h2 { font-size: 16pt; margin: 18px 0 6px; border-bottom: 2px solid #1c2433; padding-bottom: 4px; } h3 { font-size: 12pt; margin: 14px 0 6px; }
.rp-resolved { color: #555; background: #f1f1f1; } li.rp-resolved { background: none; }
.rp-id { font-size: 9pt; font-weight: 400; color: #555; } .rp-small { font-size: 9pt; color: #444; } .rp-status { font-size: 10pt; }
.rp-t { border-collapse: collapse; width: 100%; font-size: 9.5pt; margin: 6px 0; } .rp-t th, .rp-t td { border: 1px solid #c9ced8; padding: 4px 6px; vertical-align: top; text-align: left; }
.rp-t th { background: #f2f4f8; width: 22%; } .rp-t thead th { width: auto; } .rp-rec td:nth-child(2), .rp-rec td:nth-child(3) { width: 34px; text-align: center; } .rp-rec td:last-child { width: 45%; }
.rp-lesson, .rp-break { break-before: page; } .rp-preview { break-before: page; } .rp-preview .lr-printbar { display: none; }
.rp-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .rp-pair img { width: 100%; border: 1px solid #c9ced8; }
.rp-dia { break-inside: avoid; } .rp-oc { break-inside: avoid; border-top: 1px solid #c9ced8; }
.rp-banner { border: 2px dashed #8a5a00; padding: 8px 12px; background: #fff8e8; font-size: 10pt; }
@page { size: letter; margin: 0.6in 0.55in; }`;

const prev = (L, lang) => `<section class="rp-preview"><p class="rp-small">Preview · ${esc(L.id)} · ${lang === "en" ? "English" : "Spanish"} · college pathway (includes every card; college-only cards are marked) · supported language help (frames shown)</p>${V.printable(L, O(lang, "col")).replace(/ loading="lazy"/g, "")}</section>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Instructor Review Packet</title>${base ? `<base href="${esc(base)}">` : ""}
<link rel="stylesheet" href="css/app.css"><style>${css}</style></head><body data-theme="light"><main class="rp">
<h1>Instructor Curriculum Review Packet</h1>
<p>The Speaking Lab · Concept lessons ${esc([...new Set(Object.values(PKG))].sort().join(", "))} · Generated ${new Date().toISOString().slice(0, 10)} from the repository</p>
<p class="rp-banner"><b>Everything in this packet is a draft.</b> Nothing is approved. Students see none of it, and production deploys leave it out, until Mr. Bennett approves each lesson in English and Spanish. Claude prepared this packet and records issues; it does not approve, rewrite or remove curriculum.</p>
<h2>How to use this packet</h2>
<ol><li>Read each lesson's summary, then its English and Spanish previews (each preview ends with the answer notes).</li>
<li>For each of the 13 areas below, tick OK or Revise on the lesson's review record and write notes.</li>
<li>Look at the diagrams page and the objective checks page.</li>
<li>Send revisions to ChatGPT (it revises the lesson files); send decisions about placement, objectives or agendas to the Lesson Manager.</li>
<li>When a lesson is ready, record approval yourself in its file (status "approved"; review en and es "approved"; rights confirmed where needed). The tests and the production filter take it from there.</li></ol>
<table class="rp-t"><thead><tr><th>Area</th><th>What to check</th><th>Where</th></tr></thead><tbody>${AREAS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join("")}</tbody></table>
<h2>The lessons at a glance</h2>
<table class="rp-t"><thead><tr><th>Lesson</th><th>Package</th><th>Placement</th><th>Cards HS / col</th><th>Minutes HS / col</th><th>Status</th></tr></thead><tbody>${ids.map(id => { const L = LS[id], pl = manifest.placements.filter(p => p.lesson === id);
  return `<tr><td>${esc(t(L.title))}<br><span class="rp-small">${esc(id)}</span></td><td>${esc(PKG[id] || "—")} · v${esc(L.version)}</td><td>${pl.map(p => esc(p.key + " " + p.kind)).join("<br>") || (/^x-/.test(id) ? esc(xPlace(id)) : "")}</td><td>${C.placementCards(L, { kind: "initial" }, "hs").length} / ${C.placementCards(L, { kind: "initial" }, "col").length}</td><td>${L.minutes.hs} / ${L.minutes.col}</td><td>${esc(L.status)}</td></tr>`; }).join("")}</tbody></table>
<h2>Issues for all lessons</h2><p class="rp-small">Counts now: ${COUNTS.lessons} lessons, ${COUNTS.placements} placements, ${COUNTS.checkDays} objective-check days (${COUNTS.checks} checks), ${COUNTS.designs} visual designs (${COUNTS.svgs} files; ${COUNTS.shared} language-neutral illustrations), ${COUNTS.scripts} narration scripts (${COUNTS.scriptsEn} English, ${COUNTS.scriptsEs} Spanish). The lessons are ${COUNTS.core} core concept lessons and ${COUNTS.extended} Extended Learning lessons (optional; no placements).</p>
<h3>Open</h3><ul>${issues.filter(i => i.lesson === "all" && isOpen(i)).map(issueLi).join("")}</ul>
<h3>Resolved or decided</h3><ul>${issues.filter(i => i.lesson === "all" && !isOpen(i)).map(issueLi).join("") || "<li>None.</li>"}</ul>
${ids.map(id => summary(LS[id]) + prev(LS[id], "en") + prev(LS[id], "es")).join("")}
<section class="rp-break"><h2>Objective checks (before the journal)</h2>${objectiveChecks()}</section>
<section class="rp-break"><h2>Diagrams (English and Spanish)</h2>${diagrams()}</section>
<section class="rp-break"><h2>Issues register</h2><p class="rp-small">${issues.filter(isOpen).length} open, ${issues.filter(i => !isOpen(i)).length} resolved or decided (shaded, with the resolution).</p><table class="rp-t rp-small"><thead><tr><th>Id</th><th>Lesson</th><th>Area</th><th>Owner</th><th>Issue</th><th>Status</th></tr></thead><tbody>${issues.map(i => `<tr${isOpen(i) ? "" : ' class="rp-resolved"'}><td>${esc(i.id)}</td><td>${esc(i.lesson)}</td><td>${esc(i.area)}</td><td>${esc(i.owner)}</td><td>${esc(fill(i.issue))}${!isOpen(i) && i.note ? `<br><i>${esc(fill(i.note))}</i>` : ""}</td><td><b>${esc(isOpen(i) ? "open" : i.status.toUpperCase())}</b></td></tr>`).join("")}</tbody></table></section>
</main></body></html>`;
/* ---------- L6.1: the concise Instructor Decision Summary ---------- */
const DEC = readJson(join(ROOT, "docs/learn/review/issues.json")).decisions || {};
const box = "☐"; // C6/C7: a plain character (styled by .ds-choice) keeps the summary compact with 47 lessons
const dsCard = id => { const L = LS[id], pl = manifest.placements.filter(p => p.lesson === id), my = issues.filter(i => i.lesson === id && i.status === "open");
  const dg = L.cards.filter(c => c.image).length;
  // C3 review: one compact block per lesson (33 lessons after Units 3–4), so the summary stays short enough to be the primary resource.
  return `<section class="ds-l"><h2>${esc(t(L.title))} <span class="rp-id">${esc(id)} · v${esc(L.version)} · ${esc(PKG[id] || "")}</span></h2>
    <p><b>Placement:</b> ${pl.map(p => esc(`${p.key} (${p.kind === "review" ? "review" : "initial"})`)).join(", ") || (/^x-/.test(id) ? esc(xPlace(id)) : "not placed")} · ${L.minutes.hs} / ${L.minutes.col} min · English ${esc(L.review.en)}, Spanish ${esc(L.review.es)}${dg ? ` · ${dg} diagram${dg > 1 ? "s" : ""} (EN + ES)` : ""}</p>
    <p><b>Key decisions</b>: ${(DEC[id] || []).map(esc).join(" ") || "None beyond approval."} <b>Outstanding issues</b>: ${my.map(i => `<b>${esc(i.id)}</b> ${esc(fill(i.issue).length > 160 ? fill(i.issue).slice(0, 157).replace(/\s+\S*$/, "") + "…" : fill(i.issue))}`).join(" ") || "none of its own."}</p>
    <p class="ds-choice"><b>Choice:</b> English ${box} approve ${box} revise · Spanish ${box} approve ${box} revise${dg ? ` · diagrams ${box} approve ${box} revise` : ""} · Notes: ______________________</p></section>`; };
const unitOf = k => { const w = +k.slice(1, 3); return w <= 2 ? 1 : w <= 5 ? 2 : w <= 8 ? 3 : w <= 10 ? 4 : w <= 12 ? 5 : 6; };
const summaryHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Instructor Decision Summary</title><style>${css}
.ds { max-width: 7.6in; margin: 0 auto; } .ds-l { break-inside: avoid; border-top: 2px solid #1c2433; margin-top: 10px; } .ds-l h2 { border: 0; margin: 8px 0 2px; font-size: 13pt; }
.ds-l p, .ds-l li { font-size: 9.5pt; margin: 2px 0; } .ds-l h2 .rp-id { font-size: 8.5pt; } .ds-l ul { margin: 2px 0 4px; padding-left: 18px; } .ds-box { font-size: 11pt; } .ds-choice { margin-top: 6px !important; letter-spacing: .01em; }</style></head><body><main class="ds">
<h1>Instructor Decision Summary</h1>
<p class="rp-small">The Speaking Lab · concept lessons · ${new Date().toISOString().slice(0, 10)} · generated from the repository. The full Instructor Review Packet is the detailed reference; this summary lists only what needs a decision. Everything is a draft; approval is recorded only by Mr. Bennett, in the lesson files.</p>
<p><b>Release blockers:</b> approval of each lesson (English, Spanish, rights), objective-check day and diagram · the manual VoiceOver test on a district MacBook · production approval.</p>
<p><b>For all lessons:</b> ${issues.filter(i => i.lesson === "all" && i.status === "open").map(i => `<b>${esc(i.id)}</b> ${esc(i.area)}`).join(" · ")} (details in the packet's issue register).</p>
${ids.map(dsCard).join("")}
<section class="ds-l"><h2>Objective checks</h2><p class="rp-small">One quick, nonblocking check per planned day (college checks where proposed). All draft. Diagrams are approved with their lessons, above.</p>
${[1, 2, 3, 4, 5, 6].map(u => { const ks = Object.keys(OC.days).filter(k => unitOf(k) === u).sort(); return ks.length ? `<p><b>Unit ${u}:</b> ${ks.map(k => `${esc(k)}${OC.days[k].checks.some(c => c.aligns === "col") ? " (+ college)" : ""} ${box}`).join(" · ")}</p>` : ""; }).join("")}
<p class="ds-choice"><b>Choice:</b> ticked days ${box} approve ${box} revise (list any to revise): ______________________</p></section>
</main></body></html>`;
if (args.includes("--summary")) {
  writeFileSync(out, summaryHtml);
  console.log(`Decision summary: ${out} (${ids.length} lessons)`);
} else {
  writeFileSync(out, html);
  console.log(`Review packet: ${out} (${ids.length} lessons, ${Object.keys(OC.days).length} objective-check days, ${issues.length} issues)`);
}
