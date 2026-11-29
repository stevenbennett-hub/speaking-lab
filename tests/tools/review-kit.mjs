#!/usr/bin/env node
// C10.5 (Nov 26, 2026): the private instructor review kit that goes with every major delivery.
//
//   node tests/tools/review-kit.mjs OUT_DIR [--name SpeakingLab-Review]
//
// OUT_DIR/<name>/ gets:
//   site/                     a review build (tests/tools/review-build.mjs): marked, never deployable, drafts visible
//   tools/serve.pl            the local web server (127.0.0.1 only)
//   tools/get-narration.pl    downloads the recorded Unit 1 narration from Mr. Bennett's own ElevenLabs history
//                             (free; nothing is generated) and marks it in site/data/narration.json, unreviewed
//   u1-recordings.json        which clip is which (voice, exact text, file, revision; no accounting, Nov 28)
//   Open Speaking Lab.command double-click on a Mac: fetches any narration not yet downloaded, starts the server and
//                             opens the Review Hub
//   README.txt
// No API key, credential or student data is ever written into the kit.
import { cpSync, chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--name");
const NAME = args.includes("--name") ? args[args.indexOf("--name") + 1] : "SpeakingLab-Review";
if (!OUT) { console.error("usage: node tests/tools/review-kit.mjs OUT_DIR [--name NAME]"); process.exit(2); }
const K = join(OUT, NAME);
if (existsSync(K) && readdirSync(K).length) { console.error(K + " is not empty"); process.exit(2); }
mkdirSync(join(K, "tools"), { recursive: true });

execFileSync("node", [join(ROOT, "tests/tools/review-build.mjs"), join(K, "site")], { stdio: "inherit" });
cpSync(join(ROOT, "tools/review/serve.pl"), join(K, "tools/serve.pl"));
cpSync(join(ROOT, "tools/review/get-narration.pl"), join(K, "tools/get-narration.pl"));
// Windows (Nov 28): the same two steps in Windows PowerShell 5.1, started by "Open Speaking Lab (Windows).cmd".
mkdirSync(join(K, "tools/windows"), { recursive: true });
for (const f of ["serve.ps1", "get-narration.ps1"]) writeFileSync(join(K, "tools/windows", f), readFileSync(join(ROOT, "tools/review/windows", f), "utf8").replace(/\r?\n/g, "\r\n"));
cpSync(join(ROOT, "docs/learn/narration/u1-recordings.json"), join(K, "u1-recordings.json"));
// P0 fix (Nov 28): PowerShell 5.1 no longer parses JSON objects; the kit precomputes the 406-line plan and the manifest
// template here (tests/tools/windows-narration-plan.mjs).
{ const { makePlan } = await import("./windows-narration-plan.mjs");
  const P = makePlan(JSON.parse(readFileSync(join(K, "u1-recordings.json"), "utf8")), readFileSync(join(K, "site/data/narration.json"), "utf8"));
  writeFileSync(join(K, "tools/windows/narration-plan.tsv"), P.tsv); writeFileSync(join(K, "tools/windows/narration-base.json"), P.base); }
// C12 Phase E (Nov 27): the voice audition listening gallery (plays MP3s placed in auditions/ next to it; no key, nothing sent).
mkdirSync(join(K, "auditions"), { recursive: true });
cpSync(join(ROOT, "tools/review/audition-gallery.html"), join(K, "Voice-Auditions.html"));
cpSync(join(ROOT, "docs/c12/voice/auditions.json"), join(K, "auditions/auditions.json"));
// The ElevenLabs website production worksheet for the same 24 lines (Phase E, Nov 27).
execFileSync("node", [join(ROOT, "tests/tools/audition-worksheet.mjs"), join(K, "Voice-Audition-Worksheet.html")], { stdio: "inherit" });
execFileSync("node", [join(ROOT, "tests/tools/episode-worksheet.mjs"), join(K, "Episode1-Recording-Worksheet.html")], { stdio: "inherit" });   // Nov 28: after A4/A5 only
// Unit 1 audio approval package and the 28 conversation-track recording inputs (Nov 28; nothing generated).
cpSync(join(ROOT, "docs/c12/audio/UNIT1_AUDIO_APPROVAL_PACKAGE.md"), join(K, "Unit1-Audio-Approval-Package.md"));
cpSync(join(ROOT, "docs/c12/voice/U1_RECORDING_INPUTS.md"), join(K, "Unit1-Conversation-Recording-Inputs.md"));
// Learning Insights prototype (Nov 28): instructor-only, FICTIONAL data, opens straight from disk (no server, nothing sent).
mkdirSync(join(K, "Learning-Insights-Prototype"), { recursive: true });
for (const f of ["learning-insights.html", "insights-core.js", "fictional-data.js"]) cpSync(join(ROOT, "tools/insights", f), join(K, "Learning-Insights-Prototype", f));
for (const f of readdirSync(join(ROOT, "docs/insights")).filter(f => f.endsWith(".md"))) cpSync(join(ROOT, "docs/insights", f), join(K, "Learning-Insights-Prototype", f));

writeFileSync(join(K, "Open Speaking Lab.command"), `#!/bin/sh
# Speaking Lab instructor review build. Starts a private web server on this Mac only (http://localhost:8768) and opens
# the Review Hub. The first time, it downloads the recorded Unit 1 narration from your ElevenLabs account (free; nothing
# is generated; your API key is asked for and never saved). Close this window or press Control-C to stop.
cd "$(dirname "$0")" || exit 1
/usr/bin/perl tools/get-narration.pl site u1-recordings.json || echo "Narration was not downloaded; the site still works without it (text only)."
PORT=8768
( sleep 1; open "http://localhost:$PORT/review.html" ) &
exec /usr/bin/perl tools/serve.pl site "$PORT"
`);
chmodSync(join(K, "Open Speaking Lab.command"), 0o755);
writeFileSync(join(K, "Open Speaking Lab (Windows).cmd"), [
  "@echo off",
  "rem Speaking Lab instructor review build for Windows 10 and 11. Starts a private web server on this computer only",
  "rem (http://localhost:8768) and opens the Review Hub. The first time, it downloads the recorded Unit 1 narration from your",
  "rem ElevenLabs account (free; nothing is generated; your API key is asked for and never saved). Close this window to stop.",
  "cd /d \"%~dp0\"",
  "powershell -NoProfile -ExecutionPolicy Bypass -File \"tools\\windows\\get-narration.ps1\" site",
  "set SLRC=%errorlevel%",
  "if \"%SLRC%\"==\"1\" echo Narration could not be set up. See the message above. The site still works, with text only.",
  "if \"%SLRC%\"==\"2\" echo Some narration is not ready yet. See the summary above and narration-missing.txt. Everything else plays.",
  "start \"\" /min cmd /c \"timeout /t 2 /nobreak >nul & start http://localhost:8768/review.html\"",
  "powershell -NoProfile -ExecutionPolicy Bypass -File \"tools\\windows\\serve.ps1\" site 8768",
  "pause", ""].join("\r\n"));

writeFileSync(join(K, "README.txt"), `SPEAKING LAB - INSTRUCTOR REVIEW BUILD (Unit 1, fully narrated)
Private copy for Mr. Bennett. Not the student website; never deployed. All curriculum remains draft.

TO OPEN (Mac)
1. Unzip this folder anywhere (for example, Desktop).
2. Double-click "Open Speaking Lab.command".
   The first time, macOS may say it can't verify the file: right-click it, choose Open, then Open again.
3. The first time only, it asks for your ElevenLabs API key (ElevenLabs > Developers > API keys; typing is invisible)
   and downloads the 406 Unit 1 recordings (Adam and Marto) from your own speech history. This is a free download:
   nothing is generated and no credits are used. The key is not saved anywhere. Later openings skip this step.
   (To avoid typing it, you can set ELEVENLABS_API_KEY in Terminal first.)
4. Your browser opens the Review Hub. Choose who you are (high school student, college student, Spanish-speaking
   learner, instructor) and a Unit 1 class day, then "Open Today's Lesson". Every step has Listen buttons and
   "Listen to this entire step".
5. To stop: close the Terminal window.

TO OPEN (Windows 10 or 11) - new Nov 28, not yet tried on a Windows computer
1. Right-click the zip, choose "Extract All", and open the extracted folder (it does not run from inside the zip).
2. Double-click "Open Speaking Lab (Windows).cmd". If Windows says it protected your PC, choose "More info", then
   "Run anyway". If the firewall asks, you can choose Cancel: the server answers this computer only.
3. The first time only, it asks for your ElevenLabs API key (typing is invisible; the key needs the "History: Read"
   permission) and downloads the 406 recordings, exactly as on the Mac. It uses only the PowerShell built into
   Windows: nothing is installed. It ends with a summary: already here, downloaded now, not found, failed, and how
   many are ready. Anything not ready is listed in narration-missing.txt; run it again to retry. Downloaded files are
   always kept.
4. Use Chrome or Edge. To stop: close the black window.
If anything doesn't work on Windows, use the Mac instructions above, or tell Claude what the window says.

GOOD TO KNOW
- Everything you do is saved only in this browser under "slpreview:" (separate from any real student progress).
  "Clear preview data" on the Review Hub starts over.
- The recordings are marked "not yet reviewed": they play only on this computer (localhost), never on a published site.
- If any recording could not be found, narration-missing.txt lists it; everything else still plays.
- Clips with an unusual length are listed after the download; listen to those first.
- The server answers only this computer (127.0.0.1), shows no folder listings and serves only files inside "site".

LEARNING INSIGHTS PROTOTYPE (Nov 28, proposal)
- Learning-Insights-Prototype/learning-insights.html: double-click to open (no server needed). Every number is
  FICTIONAL demonstration data: no real students, classes or results. The planning documents are beside it.

UNIT 1 AUDIO APPROVALS
- Unit1-Audio-Approval-Package.md lists every approval needed (A1-A8), in order, with credit estimates.
- Character portraits are shown in this PRIVATE kit for the likeness review (G8); they are not in the public repository
  and the online preview shows name badges until you approve them.

NARRATION REVIEW (Unit 1, 406 recordings) - start with class meeting 1
1. With the server running, open http://localhost:8768/narration-review.html.
2. "Start here: class meeting 1" covers everything a student hears in the first spring class meeting (planned days
   w01d1-w01d3, the step descriptions and journal j01: 172 clips). "Experience class meeting 1 in the Speaking Lab"
   opens that meeting in a new tab, so you can hear it in context; "Show only class meeting 1" shortens the list.
3. In each batch, "Play this batch in order" plays one clip after another while you read along. Mark any clip
   "Needs a fix" (with a note), then "Approve every clip in this batch not marked for a fix".
4. Type your name and press "Export for Claude: one file with my decisions and the approved audio". Send that one
   .zip file to Claude. (No need to zip any folder yourself.)
Only approved clips whose audio matches what you heard are added (tests/tools/narration-stage.mjs --bundle). Nothing is
generated or charged, and nothing is published until you approve publishing. You can approve more meetings later.

VOICE AUDITIONS (Phase E, draft)
- Voice-Audition-Worksheet.html: the 24 audition lines to generate yourself on the ElevenLabs website (voices, exact
  text, Eleven v4, filenames; cap 3,000 credits). Open it in Chrome; ticks and credits stay in that browser only.
- Voice-Auditions.html: put the MP3s in the "auditions" folder (or choose them on the page), listen and rate.
- Smaller first step for Unit 1: Jordan's and Maya's 12 lines only (688 characters). All four voices: 1,499. Both fit
  the 3,000 cap.
- Episode1-Recording-Worksheet.html (Nov 28): the four Episode 1 pilot tracks (opening and closing, English and
  Spanish; 2,280 characters, cap 5,000). Use it only after you approve the voices (A4) and authorize the pilot (A5).

SPEAKING LAB CONVERSATIONS (Phase E, draft)
- Each Unit 1 concept lesson opens with an optional conversation card (transcript; no audio yet).
- With the teacher code, #/conversations lists all 52 planned conversations.
`);
console.log("Review kit in " + K);
