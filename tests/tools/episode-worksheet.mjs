#!/usr/bin/env node
// Episode 1 audio pilot worksheet (Nov 28, 2026): the four tracks of approval A5 (opening "Is Anybody Actually Listening?"
// and closing "I Waited This Time", English and Spanish), for Mr. Bennett to record on the ElevenLabs website ONLY after
// he approves the voices (A4) and authorizes the pilot (A5, proposed cap 5,000 credits).
//
//   node tests/tools/episode-worksheet.mjs OUT.html
//
// Built only from docs/c12/voice/u1-dialogue-inputs.json (generated from the site's episode files, word for word), so the
// turns, voices, characters and filenames always match what the site and the alignment tool expect. Copy buttons per turn;
// tick boxes and credit fields stay in this browser only (slreview:). It generates nothing and holds no key.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const D = JSON.parse(readFileSync(join(ROOT, "docs/c12/voice/u1-dialogue-inputs.json"), "utf8"));
export const PILOT = D.tracks.filter(t => t.pilot);
export const CAP = 5000;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function worksheet() {
  const total = PILOT.reduce((n, t) => n + t.chars, 0);
  const voices = [...new Map(PILOT.flatMap(t => t.turns).map(x => [x.speaker, x])).values()];
  const track = t => `
<section class="card" data-track="${esc(t.track)}">
  <h2><input type="checkbox" data-done="${esc(t.track)}" aria-label="Recorded: ${esc(t.track)}"> ${esc(t.track)}.mp3 · ${t.lang === "en" ? "English" : "Spanish"} · ${t.kind === "opening" ? "opening" : "closing (Beyond the Lesson)"}: “${esc(t.title)}”</h2>
  <p class="muted">${t.turns.length} turns · ${t.chars.toLocaleString("en-US")} characters · script revision <code>${esc(t.rev)}</code></p>
  <div class="wrap"><table><thead><tr><th>#</th><th>Speaker (voice)</th><th>Line, exactly</th><th class="np"></th></tr></thead><tbody>
  ${t.turns.map((x, i) => `<tr><td class="num">${i + 1}</td><td>${esc(x.speaker)} (${esc(x.voice)})</td><td lang="${t.lang}" class="txt">${esc(x.text)}</td><td class="np"><button type="button" data-copy>Copy</button></td></tr>`).join("")}
  </tbody></table></div>
  <p><label>Credits used for this track <input type="number" min="0" inputmode="numeric" data-cr="${esc(t.track)}" class="cr"></label></p>
</section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Episode 1 Recording Worksheet</title>
<style>
:root { --bg: #fff; --fg: #1b1b1b; --muted: #5a5a5a; --line: #d6d6d6; --accent: #1f4e8c; --warn: #8a1c1c; --wbg: #fbebcb; --card: #f6f7f9; }
@media (prefers-color-scheme: dark) { :root { --bg: #15171a; --fg: #ececec; --muted: #a8a8a8; --line: #3a3d42; --accent: #8fb6ff; --warn: #ff9b9b; --wbg: #3a3020; --card: #1e2125; } }
* { box-sizing: border-box; } body { background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; margin: 0 auto; max-width: 1040px; padding: 16px; }
h1 { font-size: 1.6rem; margin: .2rem 0; } h2 { font-size: 1.1rem; margin: .2rem 0; } .muted { color: var(--muted); }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: .8rem 1rem; margin: .8rem 0; }
.gate { background: var(--wbg); border: 2px solid var(--warn); border-radius: 10px; padding: .6rem 1rem; font-weight: 700; }
table { border-collapse: collapse; width: 100%; } th, td { border-bottom: 1px solid var(--line); padding: .4rem; text-align: left; vertical-align: top; }
.num { text-align: right; font-variant-numeric: tabular-nums; } .txt { min-width: 14rem; } .cr { width: 6rem; font: inherit; } .wrap { overflow-x: auto; }
button { font: inherit; border: 1px solid var(--accent); color: var(--accent); background: transparent; border-radius: 999px; padding: .2rem .7rem; cursor: pointer; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; } .over { color: var(--warn); font-weight: 700; }
@media print { .np { display: none; } .card { break-inside: avoid; } }
</style></head><body>
<p class="muted">Speaking Lab Conversations · Unit 1 · instructor only · prepared Nov 28, 2026</p>
<h1>Episode 1 audio pilot: recording worksheet (A5)</h1>
<p class="gate" role="note">Not authorized yet. Use this only after you approve Jordan's and Maya's voices (A4) and authorize the Episode 1 pilot (A5, cap ${CAP.toLocaleString("en-US")} credits).</p>
<div class="card">
<p><b>Four tracks, one take:</b> ${total.toLocaleString("en-US")} characters. <b>Cap:</b> ${CAP.toLocaleString("en-US")} credits (two full takes plus a few line retakes). Stop at the cap; never retry automatically.</p>
<p><b>Voices:</b> ${voices.map(v => `${esc(v.speaker)} = ${esc(v.voice)} (<code>${esc(v.voice_id)}</code>)`).join("; ")}.</p>
<ol>
<li>On elevenlabs.io open <b>Text to Dialogue</b> and choose <b>Eleven v4</b> (<code>${esc(D.model)}</code>). Note the credits used on your account page.</li>
<li>For each track, add the turns <b>in order</b>, each with the voice listed. Paste the text exactly (Copy buttons). No music, no sound effects, no spoken names or labels, no added words.</li>
<li>Generate once, listen, and download as MP3 with the filename shown (for example <code>u1-conversation-01.en.mp3</code>). Tick the track and type the credits it used.</li>
<li>Send the four MP3s to Claude. They are mastered (about −16 LUFS, peak ≤ −1 dBTP), word-aligned with Forced Alignment on your computer, and reviewed in the private kit before anything is published (A6).</li>
</ol>
<p id="tot" role="status" aria-live="polite"></p>
</div>
${PILOT.map(track).join("")}
<script>
(function () {
  var KEY = "slreview:episode1-worksheet-v1", S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  function sum() { var n = 0; document.querySelectorAll("[data-cr]").forEach(function (i) { n += +i.value || 0; });
    var el = document.getElementById("tot"); el.textContent = "Credits recorded so far: " + n.toLocaleString("en-US") + " of ${CAP}" + (n > ${CAP} ? ": over the cap, stop and tell Claude" : ""); el.className = n > ${CAP} ? "over" : ""; }
  document.querySelectorAll("[data-done]").forEach(function (b) { b.checked = !!S["d:" + b.dataset.done]; b.addEventListener("change", function () { S["d:" + b.dataset.done] = b.checked; save(); }); });
  document.querySelectorAll("[data-cr]").forEach(function (i) { if (S["c:" + i.dataset.cr] != null) i.value = S["c:" + i.dataset.cr]; i.addEventListener("input", function () { S["c:" + i.dataset.cr] = i.value; save(); sum(); }); });
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-copy]"); if (!b) return; var t = b.closest("tr").querySelector(".txt").textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1200); }, function () { b.textContent = "Select the text"; }); });
  sum();
})();
</script>
</body></html>
`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) { const OUT = process.argv[2]; if (!OUT) { console.error("usage: episode-worksheet.mjs OUT.html"); process.exit(2); } writeFileSync(OUT, worksheet()); }
