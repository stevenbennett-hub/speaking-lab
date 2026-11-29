#!/usr/bin/env node
// G8 character likeness approval form (Nov 28, 2026), PRIVATE. Jordan and Maya first (the only Unit 1 characters).
//
//   node tests/tools/g8-form.mjs OUT.html [--likeness DIR] [--characters jordan,maya]
//
// The portraits come from the private likeness folder (default ../speaking-lab-private/likeness, the same relative paths
// the repository once used) and are embedded in the one page, at full size and as the 56 px circle the conversation card
// shows. OUT may never be inside the repository (the public repository holds no likeness until G8; D2). For each character:
// the registry description and alt text, the checklist from docs/c12/audio/UNIT1_AUDIO_APPROVAL_PACKAGE.md §3, Approve or
// Request a revision, and a note. The export (g8-decisions-DATE.json) records each portrait's SHA-256, so the approval
// applies to exactly the image reviewed. Decisions stay in this browser (slreview:g8-v1) until exported. Nothing is sent.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const CHECKS = [
  ["fictional", "Fictional: does not resemble a real student or a known person"],
  ["registry", "Matches the registry description (age, look, role)"],
  ["age", "Age-appropriate (a high school student)"],
  ["representation", "Represents Wyandotte High School, with strong African American and Hispanic/Latino representation"],
  ["clean", "No text, logos or phones in the image"],
  ["small", "Clear at 56 px in a circle (as on the conversation card)"],
  ["alt", "The English and Spanish alt text is accurate"],
];

export function g8Form({ likeness = join(ROOT, "..", "speaking-lab-private", "likeness"), characters = ["jordan", "maya"], date = new Date().toISOString().slice(0, 10) } = {}) {
  const R = JSON.parse(readFileSync(join(ROOT, "docs/c12/characters/v0.3/character-registry.json"), "utf8"));
  const C = characters.map(id => {
    const c = R.characters.find(x => x.id === id); if (!c) throw new Error("no character " + id);
    const big = join(likeness, "docs/c12/characters/v0.3/portraits", id + ".webp"), small = join(likeness, "site/media/conversations/portraits", id + "-112.webp");
    for (const f of [big, small]) if (!existsSync(f)) throw new Error("private likeness file missing: " + f);
    const b = readFileSync(big), s = readFileSync(small), h = x => createHash("sha256").update(x).digest("hex");
    return { c, big: "data:image/webp;base64," + b.toString("base64"), small: "data:image/webp;base64," + s.toString("base64"), sha: { portrait: h(b), card: h(s) } };
  });
  const meta = JSON.stringify(C.map(x => ({ id: x.c.id, name: x.c.name, sha256: x.sha, status: x.c.portrait_status }))).replace(/</g, "\\u003c");
  const card = x => `
<section class="card" data-c="${esc(x.c.id)}">
  <h2>${esc(x.c.name)}, ${esc(x.c.age)}, ${esc(String(x.c.grade).toLowerCase())} · ${esc(x.c.role)}</h2>
  <div class="pics"><figure><img src="${x.big}" alt="${esc(x.c.alt.en)}" width="320" height="320"><figcaption>Portrait (shown at 320 px)</figcaption></figure>
  <figure><img class="dot" src="${x.small}" alt="" width="56" height="56"><figcaption>On the card (56 px)</figcaption></figure></div>
  <p><b>Registry:</b> ${esc(x.c.look)} ${esc(x.c.background)}. ${esc(x.c.manner)}</p>
  <p><b>Alt text:</b> EN “${esc(x.c.alt.en)}” · <span lang="es">ES “${esc(x.c.alt.es)}”</span></p>
  <p class="muted">Current status: ${esc(x.c.portrait_status)} · SHA-256 ${esc(x.sha.portrait.slice(0, 16))}…</p>
  <fieldset><legend>Checklist</legend>${CHECKS.map(([k, t]) => `<label><input type="checkbox" data-k="${k}"> ${esc(t)}</label>`).join("")}</fieldset>
  <fieldset><legend>Decision for ${esc(x.c.name)}</legend>
    <label><input type="radio" name="d-${esc(x.c.id)}" value="approve"> Approve this likeness</label>
    <label><input type="radio" name="d-${esc(x.c.id)}" value="revise"> Request a revision (ChatGPT redraws; nothing is generated here)</label>
    <label class="note">Note <input type="text" data-note placeholder="What should change, or any condition"></label></fieldset>
</section>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>G8 Likeness Approval</title>
<style>
:root { --bg: #fff; --fg: #1b1b1b; --muted: #5a5a5a; --line: #d6d6d6; --accent: #1f4e8c; --warn: #8a1c1c; --wbg: #fbebcb; --card: #f6f7f9; }
@media (prefers-color-scheme: dark) { :root { --bg: #15171a; --fg: #ececec; --muted: #a8a8a8; --line: #3a3d42; --accent: #8fb6ff; --warn: #ff9b9b; --wbg: #3a3020; --card: #1e2125; } }
* { box-sizing: border-box; } body { background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; margin: 0 auto; max-width: 980px; padding: 16px; }
h1 { font-size: 1.5rem; } h2 { font-size: 1.15rem; margin: .2rem 0 .6rem; } .muted { color: var(--muted); font-size: .9rem; }
.bar { background: var(--wbg); border: 2px solid var(--warn); border-radius: 10px; padding: .5rem 1rem; font-weight: 700; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 1rem; margin: 1rem 0; }
.pics { display: flex; gap: 24px; align-items: flex-end; flex-wrap: wrap; } figure { margin: 0; } img { max-width: 100%; height: auto; border-radius: 8px; }
img.dot { border-radius: 50%; } figcaption { font-size: .85rem; color: var(--muted); }
fieldset { border: 1px solid var(--line); border-radius: 8px; margin: .6rem 0; display: grid; gap: .35rem; } legend { font-weight: 700; }
label { display: flex; gap: .5rem; align-items: baseline; } .note { flex-wrap: wrap; } input[type=text] { font: inherit; flex: 1 1 240px; padding: 4px 6px; }
button { font: inherit; border: 1px solid var(--accent); background: var(--accent); color: var(--bg); border-radius: 8px; padding: .4rem .9rem; cursor: pointer; font-weight: 700; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
</style></head><body>
<p class="bar" role="note">PRIVATE: character likenesses awaiting your approval (G8). Not in the public repository or the preview. Do not share.</p>
<h1>G8 likeness approval: ${C.map(x => esc(x.c.name)).join(" and ")}</h1>
<p>Prepared ${esc(date)}. Unit 1 uses only Jordan and Maya; Imani and Mateo can be approved before Unit 2. Approving a likeness lets its portrait appear on the conversation cards of the preview (a new release candidate). A revision request goes to ChatGPT as new artwork.</p>
${C.map(card).join("")}
<p><label>Your name for the record <input type="text" id="who" autocomplete="off"></label></p>
<p><button type="button" id="exp">Export my G8 decisions</button> <span id="msg" role="status" aria-live="polite"></span></p>
<script>
(function () {
  var META = ${meta}, KEY = "slreview:g8-v1", S = {}; try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  document.querySelectorAll("section[data-c]").forEach(function (sec) {
    var id = sec.getAttribute("data-c"), d = S[id] || (S[id] = { checks: {} });
    sec.querySelectorAll("[data-k]").forEach(function (b) { b.checked = !!d.checks[b.dataset.k]; b.addEventListener("change", function () { d.checks[b.dataset.k] = b.checked; save(); }); });
    sec.querySelectorAll("input[type=radio]").forEach(function (r) { r.checked = d.decision === r.value; r.addEventListener("change", function () { d.decision = r.value; save(); }); });
    var n = sec.querySelector("[data-note]"); n.value = d.note || ""; n.addEventListener("input", function () { d.note = n.value; save(); });
  });
  document.getElementById("exp").addEventListener("click", function () {
    var who = document.getElementById("who").value.trim(), msg = document.getElementById("msg");
    if (!who) { msg.textContent = "Please type your name for the record first."; document.getElementById("who").focus(); return; }
    var out = { schema: 1, kind: "speaking-lab-g8-likeness-decisions", reviewer: who, exported: new Date().toISOString(), characters: META.map(function (m) {
      var d = S[m.id] || { checks: {} }, all = ${JSON.stringify(CHECKS.map(c => c[0]))}.every(function (k) { return d.checks[k]; });
      return { id: m.id, name: m.name, decision: d.decision || null, checklistComplete: all, checks: d.checks, note: d.note || "", sha256: m.sha256 }; }) };
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" }));
    a.download = "g8-decisions-" + out.exported.slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); a.remove();
    msg.textContent = "Exported. Send the file to Claude; an approval with an incomplete checklist is reported back to you, not applied.";
  });
})();
</script>
</body></html>
`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const a = process.argv.slice(2), val = f => a.includes(f) ? a[a.indexOf(f) + 1] : null, OUT = a[0];
  if (!OUT || OUT.startsWith("--")) { console.error("usage: g8-form.mjs OUT.html [--likeness DIR] [--characters jordan,maya]"); process.exit(2); }
  const rel = relative(resolve(ROOT), resolve(OUT));
  if (!rel.startsWith("..") && !isAbsolute(rel)) { console.error("Refused: the G8 form embeds private likenesses and is never written inside the repository."); process.exit(1); }
  const o = {}; if (val("--likeness")) o.likeness = val("--likeness"); if (val("--characters")) o.characters = val("--characters").split(",");
  writeFileSync(OUT, g8Form(o)); console.log("G8 form (private) in " + OUT);
}
