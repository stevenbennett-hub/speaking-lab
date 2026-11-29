// The narration review page for the PRIVATE review kit (Nov 28, 2026): Mr. Bennett listens to the 406 existing Unit 1
// recordings batch by batch (tests/tools/narration-batches.mjs), approves each clip or marks it for a fix, and exports his
// decisions as narration-approvals.json. The export carries the SHA-256 of each approved audio file exactly as he heard it,
// so tests/tools/narration-stage.mjs can bring in only those bytes. Decisions are kept in this browser (review copy only,
// key "slreview:narration-approvals-v1"); nothing is sent anywhere. Written into a review build by review-build.mjs.
// Streamlined Nov 28 (Mr. Bennett): "Start here" with the first instructional class meeting (its planned days, the step
// descriptions and journal j01, from the schedule engine), a link that opens that meeting in the Speaking Lab, "Play this
// batch in order", and ONE export file for Claude (decisions + the approved audio, a stored zip from store-zip.mjs).
import { batches } from "./narration-batches.mjs";
import { zipStore } from "./store-zip.mjs";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// meeting: firstMeeting() from narration-batches.mjs (or null for no "Start here" section).
export function reviewPage(meeting = null) {
  const B = batches().map(b => ({ id: b.id, title: b.title.en, lessons: b.lessonTitles ? b.lessonTitles.map(t => t.en) : [],
    clips: b.clips.map(c => ({ id: c.id, language: c.language, rev: c.rev, file: c.file, text: c.text, stale: c.stale })) }));
  const data = JSON.stringify(B).replace(/</g, "\\u003c"), M = JSON.stringify(meeting).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Narration Review</title>
<style>
:root { --bg: #F5F7FA; --s: #FFFFFF; --line: #D3D9E3; --ink: #1F2A44; --t: #2B3754; --m: #56627A; --a: #1C6B5C; --abg: #DDF3EB; --w: #8A5A00; --wbg: #FBEBCB; --f: #9B2C2C; --fbg: #FBE3E3; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #141B2E; --s: #1F2A44; --line: #34405E; --ink: #EEF1F6; --t: #D7DEEA; --m: #A9B3C7; --a: #8DD7BC; --abg: #1E3A3A; --w: #E9BB70; --wbg: #3A3020; --f: #F2A3A3; --fbg: #3A2226; } }
:root[data-theme="dark"] { --bg: #141B2E; --s: #1F2A44; --line: #34405E; --ink: #EEF1F6; --t: #D7DEEA; --m: #A9B3C7; --a: #8DD7BC; --abg: #1E3A3A; --w: #E9BB70; --wbg: #3A3020; --f: #F2A3A3; --fbg: #3A2226; }
* { box-sizing: border-box; } body { margin: 0; background: var(--bg); color: var(--t); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
.wrap { max-width: 1000px; margin: 0 auto; padding: 16px; } h1, h2 { color: var(--ink); } h1 { font-size: 1.4rem; } h2 { font-size: 1.05rem; margin: 0; }
.bar { position: sticky; top: 0; z-index: 3; background: var(--wbg); border-bottom: 2px solid var(--w); padding: 8px 16px; font-weight: 700; color: var(--ink); text-align: center; }
details.batch { background: var(--s); border: 1px solid var(--line); border-radius: 12px; margin: 10px 0; padding: 0 14px; }
details.batch > summary { cursor: pointer; padding: 12px 0; display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
.clip { border-top: 1px solid var(--line); padding: 10px 0; display: grid; gap: 6px; }
.meta { font-size: .82rem; color: var(--m); } .txt { margin: 0; } audio { width: 100%; max-width: 520px; }
.dec { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; } .dec label { display: inline-flex; gap: 4px; align-items: center; }
input[type=text] { font: inherit; padding: 4px 6px; border: 1px solid var(--line); border-radius: 6px; background: var(--s); color: var(--ink); min-width: 0; flex: 1 1 220px; }
button { font: inherit; color: var(--ink); background: var(--s); border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; cursor: pointer; min-height: 36px; }
button.primary { background: var(--a); color: var(--s); border-color: var(--a); font-weight: 700; }
:focus-visible { outline: 3px solid var(--a); outline-offset: 2px; }
.chip { font-size: .78rem; font-weight: 700; border: 1px solid currentColor; border-radius: 999px; padding: 0 .5em; }
.ok { color: var(--a); background: var(--abg); } .fix { color: var(--f); background: var(--fbg); } .todo { color: var(--m); }
.start { background: var(--abg); border: 2px solid var(--a); border-radius: 12px; padding: 4px 16px 10px; margin: 12px 0; }
.clip.playing { outline: 3px solid var(--a); outline-offset: 4px; border-radius: 6px; }
a { color: var(--a); font-weight: 600; } button[aria-pressed="true"] { background: var(--a); color: var(--s); border-color: var(--a); }
.missing { color: var(--f); font-weight: 600; } .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 8px 0; }
</style>
</head>
<body>
<div class="bar" role="note">PRIVATE REVIEW COPY: Unit 1 narration. Decisions stay in this browser until you export them.</div>
<div class="wrap">
<h1>Unit 1 narration review</h1>
<p>Listen to each clip and choose <b>Approve</b> or <b>Needs a fix</b> (add a note). Only approved clips are published, and only the exact audio you heard: the export records each file's fingerprint. A batch can be approved in one step after you've listened to it.</p>
<div class="row"><label>Your name for the record <input type="text" id="who" placeholder="Mr. Bennett" autocomplete="off"></label></div>
<p id="sum" role="status" aria-live="polite"></p>
<section class="start" id="m1" hidden><h2>Start here: class meeting 1</h2><p id="m1txt"></p>
<div class="row"><button type="button" id="m1only" aria-pressed="false">Show only class meeting 1</button> <a id="m1open" target="_blank" rel="noopener">Experience class meeting 1 in the Speaking Lab (opens a new tab)</a></div>
<p class="meta" id="m1sum" role="status" aria-live="polite"></p></section>
<div class="row"><button type="button" class="primary" id="zip">Export for Claude: one file with my decisions and the approved audio</button> <button type="button" id="exp">Decisions only (.json)</button></div>
<p id="expmsg" role="status" aria-live="polite" class="meta"></p>
<div id="list"></div>
</div>
<script>
(function () {
  "use strict";
  var ALL = ${data}, M = ${M}, KEY = "slreview:narration-approvals-v1", S = {}, ONLY = false, B = ALL;
  var zipStore = ${zipStore.toString()};
  var inM = function (b, c) { return !!M && (M.batches.indexOf(b.id) >= 0 || (b.id === "journals" && c.id.indexOf("journal:" + M.journal + ":") === 0)); };
  var view = function () { return ONLY ? ALL.map(function (b) { return { id: b.id, title: b.title, lessons: b.lessons, clips: b.clips.filter(function (c) { return inM(b, c); }) }; }).filter(function (b) { return b.clips.length; }) : ALL; };
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var k = function (c) { return c.id + "|" + c.language; };
  function clipHtml(c, i) {
    var d = S[k(c)] || {}, nm = "d" + i;
    return '<div class="clip" data-k="' + esc(k(c)) + '"><div class="meta"><code>' + esc(c.id) + "</code> · " + (c.language === "es" ? "Español" : "English") + " · rev " + esc(c.rev) + (c.stale ? ' · <span class="missing">script changed since recording: cannot be approved</span>' : "") + "</div>" +
      '<p class="txt" lang="' + c.language + '">' + esc(c.text) + "</p>" +
      '<audio controls preload="none" src="' + esc(c.file) + '"></audio><span class="meta" data-miss hidden>Not downloaded yet: open the kit again (Mac: Open Speaking Lab.command; Windows: Open Speaking Lab (Windows).cmd) with your ElevenLabs key.</span>' +
      '<div class="dec" role="group" aria-label="Decision for ' + esc(c.id + " " + c.language) + '">' +
      '<label><input type="radio" name="' + nm + '" value="approve"' + (d.decision === "approve" ? " checked" : "") + (c.stale ? " disabled" : "") + "> Approve</label>" +
      '<label><input type="radio" name="' + nm + '" value="fix"' + (d.decision === "fix" ? " checked" : "") + "> Needs a fix</label>" +
      '<input type="text" data-note placeholder="Note (what to fix, e.g. a mispronounced word)" value="' + esc(d.note || "") + '" aria-label="Note for ' + esc(c.id + " " + c.language) + '"></div></div>';
  }
  function counts(b) { var a = 0, f = 0; b.clips.forEach(function (c) { var d = S[k(c)]; if (d && d.decision === "approve") a++; else if (d && d.decision === "fix") f++; }); return { a: a, f: f, t: b.clips.length - a - f }; }
  function draw() {
    var i = 0; B = view();
    document.getElementById("list").innerHTML = B.map(function (b) { var n = counts(b);
      return '<details class="batch" data-b="' + esc(b.id) + '"><summary><h2>' + esc(b.title) + (b.lessons.length ? ": " + esc(b.lessons.join(", ")) : "") + '</h2><span class="chip ok">' + n.a + ' approved</span><span class="chip fix">' + n.f + ' to fix</span><span class="chip todo">' + n.t + " to review</span></summary>" +
        '<div class="row"><button type="button" data-play="' + esc(b.id) + '">Play this batch in order</button><button type="button" data-all="' + esc(b.id) + '">Approve every clip in this batch not marked for a fix</button></div>' +
        b.clips.map(function (c) { return clipHtml(c, i++); }).join("") + "</details>"; }).join("");
    total();
    Array.prototype.forEach.call(document.querySelectorAll("audio"), function (a) { a.addEventListener("error", function () { var m = a.nextElementSibling; if (m) m.hidden = false; }); });
  }
  function total() {
    var a = 0, f = 0, t = 0; ALL.forEach(function (b) { var n = counts(b); a += n.a; f += n.f; t += n.t; }); document.getElementById("sum").textContent = a + " approved · " + f + " to fix · " + t + " to review (of " + (a + f + t) + ")";
    if (M) { var ma = 0, mf = 0, mt = 0; ALL.forEach(function (b) { b.clips.forEach(function (c) { if (!inM(b, c)) return; var d = S[k(c)]; if (d && d.decision === "approve") ma++; else if (d && d.decision === "fix") mf++; else mt++; }); });
      document.getElementById("m1sum").textContent = "Class meeting 1: " + ma + " approved · " + mf + " to fix · " + mt + " to review (of " + (ma + mf + mt) + ")"; }
  }
  var find = function (key) { var r = null; ALL.forEach(function (b) { b.clips.forEach(function (c) { if (k(c) === key) r = c; }); }); return r; };
  if (M) {
    var n1 = 0; ALL.forEach(function (b) { b.clips.forEach(function (c) { if (inM(b, c)) n1++; }); });
    document.getElementById("m1").hidden = false;
    document.getElementById("m1txt").textContent = "The first instructional class meeting (spring: " + M.dates.join(" or ") + ", by class group) teaches planned days " + M.keys.join(", ") + ". Its " + n1 + " clips are that meeting's objectives, checks and lessons, the Guided Learning step descriptions (heard every meeting) and journal " + M.journal + ". Review them first; then everything a student hears in that meeting can be staged together.";
    document.getElementById("m1open").href = "index.html?date=" + M.dates[M.dates.length - 1] + "#/today";
    document.getElementById("m1only").addEventListener("click", function () { ONLY = !ONLY; this.setAttribute("aria-pressed", String(ONLY)); stopPlay(); draw(); });
  }
  // Play a batch in order: one clip after another, each scrolled into view and outlined. Any other audio control stops it.
  var PL = null;
  function stopPlay() { if (!PL) return; PL.list.forEach(function (a) { a.pause(); }); Array.prototype.forEach.call(document.querySelectorAll(".clip.playing"), function (x) { x.classList.remove("playing"); }); PL = null; }
  function playAt(i) {
    if (!PL) return; Array.prototype.forEach.call(document.querySelectorAll(".clip.playing"), function (x) { x.classList.remove("playing"); });
    if (i >= PL.list.length) { PL = null; return; }
    var a = PL.list[i]; PL.i = i; var row = a.closest(".clip"); row.classList.add("playing"); row.scrollIntoView({ block: "center", behavior: "smooth" });
    a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { playAt(i + 1); });
  }
  document.addEventListener("ended", function (e) { if (PL && e.target === PL.list[PL.i]) playAt(PL.i + 1); }, true);
  document.addEventListener("error", function (e) { if (PL && e.target === PL.list[PL.i]) playAt(PL.i + 1); }, true);
  document.addEventListener("play", function (e) { if (PL && e.target !== PL.list[PL.i]) stopPlay(); }, true);
  document.addEventListener("change", function (e) {
    var row = e.target.closest && e.target.closest(".clip"); if (!row) return; var key = row.getAttribute("data-k"), d = S[key] || (S[key] = {});
    if (e.target.type === "radio") d.decision = e.target.value; if (e.target.hasAttribute("data-note")) d.note = e.target.value;
    d.at = new Date().toISOString(); save(); var b = row.closest("details"), open = b.open, id = b.getAttribute("data-b"); draw(); var nb = document.querySelector('details[data-b="' + id + '"]'); if (nb) nb.open = open; total();
  });
  document.addEventListener("click", function (e) {
    var pb = e.target.closest && e.target.closest("[data-play]");
    if (pb) { var was = PL && PL.b === pb.getAttribute("data-play"); stopPlay(); if (was) return; var det = pb.closest("details");
      PL = { b: pb.getAttribute("data-play"), list: Array.prototype.slice.call(det.querySelectorAll("audio")), i: 0 }; playAt(0); return; }
    var t = e.target.closest && e.target.closest("[data-all]"); if (!t) return; var id = t.getAttribute("data-all");
    view().forEach(function (b) { if (b.id !== id) return; b.clips.forEach(function (c) { if (c.stale) return; var d = S[k(c)] || (S[k(c)] = {}); if (d.decision !== "fix") { d.decision = "approve"; d.at = new Date().toISOString(); } }); });
    save(); draw(); var nb = document.querySelector('details[data-b="' + id + '"]'); if (nb) nb.open = true;
  });
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function download(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  // Collect the decisions; approved clips carry the SHA-256 of the exact bytes served (and, for the one-file export, the bytes).
  function collect(withAudio, done) {
    var who = document.getElementById("who").value.trim(), msg = document.getElementById("expmsg");
    if (!who) { msg.textContent = "Please type your name for the record first."; document.getElementById("who").focus(); return; }
    var keys = Object.keys(S).filter(function (x) { return S[x] && S[x].decision; }), audio = []; msg.textContent = "Fingerprinting " + keys.length + " files…";
    Promise.all(keys.map(function (key) { var c = find(key); if (!c) return null;
      var base = { id: c.id, language: c.language, rev: c.rev, file: c.file, decision: S[key].decision, note: S[key].note || "", at: S[key].at };
      if (S[key].decision !== "approve") return Promise.resolve(base);
      return fetch(c.file, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(c.file); return r.arrayBuffer(); })
        .then(function (buf) { if (withAudio) audio.push({ name: c.file, data: new Uint8Array(buf) }); return crypto.subtle.digest("SHA-256", buf); })
        .then(function (h) { base.sha256 = hex(h); return base; }).catch(function () { base.decision = "missing-audio"; return base; }); }))
    .then(function (list) {
      var out = { schema: 1, kind: "speaking-lab-narration-approvals", unit: 1, reviewer: who, exported: new Date().toISOString(), clips: list.filter(Boolean) };
      var miss = out.clips.filter(function (c) { return c.decision === "missing-audio"; }).length;
      done(out, audio, miss, msg);
    });
  }
  document.getElementById("exp").addEventListener("click", function () {
    collect(false, function (out, audio, miss, msg) {
      download(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }), "narration-approvals-" + out.exported.slice(0, 10) + ".json");
      msg.textContent = "Exported " + out.clips.length + " decisions" + (miss ? " (" + miss + " approved clips had no downloaded audio and were not approved)" : "") + ". The one-file export is simpler: it includes the approved audio.";
    });
  });
  document.getElementById("zip").addEventListener("click", function () {
    collect(true, function (out, audio, miss, msg) {
      var enc = new TextEncoder(), a = out.clips.filter(function (c) { return c.decision === "approve"; }).length;
      var readme = "Speaking Lab narration review for Claude (" + out.exported.slice(0, 10) + ", " + out.reviewer + ").\\n" + a + " approved clip(s) with their audio, " + out.clips.filter(function (c) { return c.decision === "fix"; }).length + " marked for a fix.\\nSend this one file to Claude. Nothing is published until you approve publishing.\\n";
      var z = zipStore([{ name: "approvals.json", data: enc.encode(JSON.stringify(out, null, 1)) }, { name: "README.txt", data: enc.encode(readme) }].concat(audio));
      download(new Blob([z], { type: "application/zip" }), "Narration-Review-for-Claude-" + out.exported.slice(0, 10) + ".zip");
      msg.textContent = "Saved one file with " + out.clips.length + " decisions and " + audio.length + " approved recordings" + (miss ? " (" + miss + " approved clips had no downloaded audio and were not approved)" : "") + ". Send that file to Claude.";
    });
  });
  draw();
})();
</script>
</body>
</html>
`;
}
