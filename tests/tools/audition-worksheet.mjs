#!/usr/bin/env node
// C12 Phase E (Nov 27, 2026): the ElevenLabs website production worksheet for the 24 voice audition lines.
//
//   node tests/tools/audition-worksheet.mjs OUT.html
//
// Mr. Bennett generates the auditions himself on the ElevenLabs website, because this session's safety check refused
// the paid request (it was not retried or bypassed). This page is built only from docs/c12/voice/auditions.json, so the
// voices, text, languages, filenames and character counts always match the listening gallery
// (tools/review/audition-gallery.html; a test keeps the two identical). It prints cleanly, has a copy button per line,
// and a tick box and a credits field per line that stay only in this browser. It generates nothing and holds no key.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const A = JSON.parse(readFileSync(join(ROOT, "docs/c12/voice/auditions.json"), "utf8"));
const OUT = process.argv[2]; if (!OUT) { console.error("usage: audition-worksheet.mjs OUT.html"); process.exit(2); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CAP = 3000, total = A.lines.reduce((n, l) => n + [...l.text].length, 0);
const byVoice = [];
for (const l of A.lines) { let g = byVoice.find(x => x.voice === l.voice); if (!g) byVoice.push(g = { voice: l.voice, character: l.character, id: l.voice_id, lines: [] }); g.lines.push(l); }
const rows = g => g.lines.map(l => `
      <tr data-id="${l.id}">
        <td><input type="checkbox" data-done="${l.id}" aria-label="Done: ${l.id}"></td>
        <td><code>${l.id}.mp3</code></td>
        <td>${l.lang === "en" ? "English" : "Spanish"}</td>
        <td lang="${l.lang}" class="txt">${esc(l.text)}</td>
        <td class="num">${[...l.text].length}</td>
        <td class="np"><button type="button" data-copy="${l.id}">Copy text</button></td>
        <td><input type="number" min="0" inputmode="numeric" data-cr="${l.id}" aria-label="Credits used: ${l.id}" class="cr"></td>
      </tr>`).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Voice Audition Worksheet</title>
<style>
:root { --bg: #fff; --fg: #1b1b1b; --muted: #5a5a5a; --line: #d6d6d6; --accent: #1f4e8c; --warn: #8a1c1c; --card: #f6f7f9; }
@media (prefers-color-scheme: dark) { :root { --bg: #15171a; --fg: #ececec; --muted: #a8a8a8; --line: #3a3d42; --accent: #8fb6ff; --warn: #ff9b9b; --card: #1e2125; } }
body { background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; margin: 0 auto; max-width: 1040px; padding: 16px; }
h1 { font-size: 1.6rem; margin: .2rem 0; } h2 { font-size: 1.2rem; margin: 1.6rem 0 .4rem; } .muted { color: var(--muted); }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: .8rem 1rem; margin: .8rem 0; }
.warn { color: var(--warn); font-weight: 700; }
table { border-collapse: collapse; width: 100%; } th, td { border-bottom: 1px solid var(--line); padding: .45rem .4rem; text-align: left; vertical-align: top; }
.num { text-align: right; font-variant-numeric: tabular-nums; } .txt { min-width: 16rem; } .cr { width: 5.5rem; }
.wrap { overflow-x: auto; } code { font-size: .9em; }
button { font: inherit; border: 1px solid var(--accent); color: var(--accent); background: transparent; border-radius: 999px; padding: .2rem .7rem; cursor: pointer; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
ol li { margin: .25rem 0; }
@media print { .np { display: none; } body { max-width: none; } .card { break-inside: avoid; } tr { break-inside: avoid; } }
</style></head><body>
<p class="muted">Speaking Lab Conversations · draft · instructor only · Nov 27, 2026</p>
<h1>Voice audition worksheet: ElevenLabs website</h1>
<div class="card">
  <p><b>What this is.</b> The 24 audition lines (4 characters × 3 lines × English and Spanish), exactly as in <code>docs/c12/voice/auditions.json</code>, to generate yourself on the ElevenLabs website. This session's safety check refused the paid request, and it was not retried or worked around.</p>
  <p><b>Budget.</b> Authorized: up to <b>${CAP.toLocaleString("en-US")} credits</b>, auditions only. One take of every line is <b>${total.toLocaleString("en-US")} characters ≈ ${total.toLocaleString("en-US")} credits</b> (1 credit per character, verified Nov 27). That leaves up to ${(CAP - total).toLocaleString("en-US")} credits for second takes. <span class="warn">Stop at ${CAP.toLocaleString("en-US")}.</span> Episode 1 and later recordings need a separate authorization.</p>
  <p class="muted">Adam and Marto remain the formal narrators. These voices portray fictional students; nothing is cloned from a student.</p>
</div>
<h2>Before you start (once)</h2>
<ol>
  <li>Sign in to elevenlabs.io with the Speaking Lab account. Note <b>credits used</b> on your account page before you begin.</li>
  <li>Add the four voices to <b>My Voices</b> (free; Voices → Library → search the name, or paste the voice ID). Veronica is already in your workspace.
    <ul>${byVoice.map(g => `<li><b>${g.voice}</b> for ${g.character}: <code>${g.id}</code></li>`).join("")}</ul>
    Check that each voice is still available; a library voice's owner can remove it.</li>
  <li>Open <b>Text to Speech</b>. Choose the model <b>Eleven v4</b>. Leave the voice settings at their defaults (stability 0.5, similarity at its default). Eleven v4 has no speed setting.</li>
  <li>Use <b>one take</b> per line first. Don't add audio tags or change any word: the gallery and the scripts expect this exact text. Paste with the <i>Copy text</i> button below to avoid typos.</li>
</ol>
<h2>For each line</h2>
<ol>
  <li>Select the line's voice, copy the text, and generate once. The language comes from the text (English or Spanish); if a language menu is shown, choose the line's language.</li>
  <li>Download the MP3. Rename it to the filename in the table (for example <code>jordan-en-1.mp3</code>), or skip renaming and load it into that line's slot in the gallery (step 3 below).</li>
  <li>Tick the line and write the credits it used (the website shows each generation's cost in its history).</li>
</ol>
${byVoice.map(g => `<h2>${g.character} · ${g.voice} <span class="muted">(${g.id})</span></h2>
<div class="wrap"><table><thead><tr><th scope="col">Done</th><th scope="col">Filename</th><th scope="col">Language</th><th scope="col">Exact text</th><th scope="col" class="num">Chars</th><th scope="col" class="np">Copy</th><th scope="col">Credits used</th></tr></thead><tbody>${rows(g)}
</tbody></table></div>`).join("")}
<div class="card" aria-live="polite"><b>Credits recorded on this page:</b> <span id="sum">0</span> of ${CAP.toLocaleString("en-US")} · <span id="left"></span></div>
<h2>Second takes (optional, within the cap)</h2>
<p>Only for a line with a clear problem (a mispronounced word, an unnatural pause). Name it with <code>-b</code> (for example <code>maya-es-2-b.mp3</code>) and keep the first take. Never retry automatically, and stop at ${CAP.toLocaleString("en-US")} credits.</p>
<h2>Import into the audition gallery</h2>
<ol>
  <li>Open <b>Voice-Auditions.html</b> from the review kit in Chrome.</li>
  <li><b>Easiest:</b> put the renamed MP3 files in the kit's <code>auditions</code> folder (next to <code>Voice-Auditions.html</code>) and reload the page. <b>Or</b> press <i>Choose audition files…</i> and select all the renamed files at once.</li>
  <li><b>Without renaming:</b> press <i>Choose file for this line</i> under a line and pick its download.</li>
  <li>Listen and rate each voice on the six criteria, in English and in Spanish. Press <i>Copy my ratings</i> and paste them into your reply, together with the total credits used.</li>
</ol>
<h2>After you finish</h2>
<ol>
  <li>Note <b>credits used</b> on your account page again; the difference is the actual consumption. I'll record it in the private production ledger (authorization <code>c12-auditions-2026-11-27</code>) with the date and the number of lines. The Unit 1 narration records stay unchanged.</li>
  <li>Your voice approval (G9), with a fluent Spanish reviewer for the Spanish lines, comes after listening.</li>
</ol>
<script>
(function () {
  var KEY = "audition-worksheet-v1", S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { S = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var sum = function () {
    var n = 0; Object.keys(S).forEach(function (k) { if (S[k] && S[k].cr) n += Number(S[k].cr) || 0; });
    document.getElementById("sum").textContent = n.toLocaleString("en-US");
    var left = ${CAP} - n; document.getElementById("left").textContent = left >= 0 ? left.toLocaleString("en-US") + " left" : "over the cap by " + (-left).toLocaleString("en-US") + ": stop";
  };
  Array.prototype.forEach.call(document.querySelectorAll("[data-done]"), function (b) { var r = S[b.dataset.done] || {}; b.checked = !!r.done; });
  Array.prototype.forEach.call(document.querySelectorAll("[data-cr]"), function (b) { var r = S[b.dataset.cr] || {}; if (r.cr != null) b.value = r.cr; });
  document.addEventListener("change", function (e) {
    var t = e.target, id = t.dataset.done || t.dataset.cr; if (!id) return;
    var r = S[id] || (S[id] = {}); if (t.dataset.done) r.done = t.checked; else r.cr = t.value === "" ? null : Number(t.value);
    save(); sum();
  });
  document.addEventListener("input", function (e) { if (e.target.dataset && e.target.dataset.cr) e.target.dispatchEvent(new Event("change", { bubbles: true })); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]"); if (!b) return;
    var t = b.closest("tr").querySelector(".txt").textContent;
    var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy text"; }, 1500); };
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(done, function () { window.prompt("Copy this line:", t); });
  });
  sum();
})();
</script>
</body></html>
`;
writeFileSync(OUT, html);
console.log(`audition worksheet: ${A.lines.length} lines, ${total} characters -> ${OUT}`);
