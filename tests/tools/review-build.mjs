#!/usr/bin/env node
// C10.4 (Nov 26, 2026): an instructor review build of the site, for Mr. Bennett to explore Unit 1 himself.
//
//   node tests/tools/review-build.mjs OUT [--audio DIR] [--hosted]
//
// OUT gets a complete copy of site/ that runs as the development preview (all drafts visible, its own "slpreview:" saved
// progress, ?date= without the teacher code) because:
//   * index.html is marked <html … data-sl-review="1"> (js/build.js treats a marked page like the preview address), and
//   * data/preview.json says {"channel": "preview"}.
// The college pathway is switched on in the copy's access.json so it can be reviewed; the college gate and the instructor
// code are unchanged. review.html (the Review Hub) sets up a persona (high school, college, Spanish-speaking learner,
// instructor) and opens Unit 1 on a chosen spring class day.
// --audio DIR: narration recordings to include (files named <id with / for :>.<lang>.mp3, as the site expects, plus
//   recordings.json with voice/model/settings/credits per clip). They are marked reviewed:false, so they play only on
//   this computer (localhost), never on a published site (js/narration.js).
// --hosted: leave out the 1080p film (the 720p copy plays) to fit a hosted preview's file-size limit.
// --likeness DIR: the PRIVATE character likeness folder (D2, Nov 28: portraits stay out of the public repository until
//   likeness approval, G8). Its 112 px portraits are added to this private review copy so Mr. Bennett can judge them.
//   Default: ../speaking-lab-private/likeness next to the repository, when it exists; --no-likeness leaves them out.
//   Never use --likeness for anything published (the online preview is built by tools/preview/prepare-preview.mjs).
// The production filter refuses a marked index.html and data/preview.json (tests/tools/learn-prod-filter.mjs), and the
// repository's own site/ is never changed by this tool.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { keyDates, C } from "./learn-lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SITE = join(ROOT, "site");
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--audio" && args[args.indexOf(a) - 1] !== "--likeness");
if (!OUT) { console.error("usage: node tests/tools/review-build.mjs OUT [--audio DIR] [--hosted]"); process.exit(2); }
const AUDIO = args.includes("--audio") ? args[args.indexOf("--audio") + 1] : null;
const HOSTED = args.includes("--hosted");
const LIKE = args.includes("--no-likeness") ? null : args.includes("--likeness") ? args[args.indexOf("--likeness") + 1] : join(ROOT, "..", "speaking-lab-private", "likeness");
if (existsSync(OUT) && readdirSync(OUT).length) { console.error(OUT + " is not empty"); process.exit(2); }

mkdirSync(OUT, { recursive: true });
cpSync(SITE, OUT, { recursive: true, filter: src => !(HOSTED && /beyond_the_podium_final\.mp4$/.test(src)) && !/data[\\/]preview\.json$/.test(src) });

// 1. Mark the build and switch on preview behavior.
const idx = join(OUT, "index.html"); let html = readFileSync(idx, "utf8");
if (!/^<html lang="en">$/m.test(html)) throw new Error("index.html: <html lang=\"en\"> not found");
html = html.replace(/^<html lang="en">$/m, '<html lang="en" data-sl-review="1">');
writeFileSync(idx, html);
writeFileSync(join(OUT, "data/preview.json"), JSON.stringify({ channel: "preview", review: "Instructor review build (C10.4); never deployed" }, null, 2) + "\n");
const acc = JSON.parse(readFileSync(join(OUT, "data/access.json"), "utf8")); acc.college.enabled = true;
acc.$comment = "REVIEW BUILD ONLY: college.enabled is true so the college pathway can be reviewed; the instructor code is unchanged. " + acc.$comment;
writeFileSync(join(OUT, "data/access.json"), JSON.stringify(acc, null, 2) + "\n");
if (HOSTED) {  // the 720p copy stands in for the 1080p original (the episode data lists both)
  const ep = join(OUT, "data/btp/episode-1.json");
  if (existsSync(ep)) {
    const E = JSON.parse(readFileSync(ep, "utf8"));
    E.media.video = Object.assign({}, E.media.video, { src: E.media.video720.src, supplied: "REVIEW BUILD (hosted): the 720p copy stands in for the 1080p original, which is too large for the hosted preview." });
    E.media.video720 = Object.assign({}, E.media.video720, { available: false });
    writeFileSync(ep, JSON.stringify(E, null, 1) + "\n");
  }
}

// 1b. Private character portraits for the likeness review (G8), when the private folder is available.
if (LIKE && existsSync(join(LIKE, "site/media/conversations/portraits"))) {
  const src = join(LIKE, "site/media/conversations/portraits"), dst = join(OUT, "media/conversations/portraits"), regF = join(OUT, "data/learn/conversations/registry.json");
  mkdirSync(dst, { recursive: true });
  for (const f of readdirSync(src).filter(f => /-112\.webp$/.test(f))) copyFileSync(join(src, f), join(dst, f));
  const reg = JSON.parse(readFileSync(regF, "utf8"));
  for (const c of reg.characters) if (!c.portrait && existsSync(join(dst, c.id + "-112.webp"))) c.portrait = "media/conversations/portraits/" + c.id + "-112.webp";
  writeFileSync(regF, JSON.stringify(reg, null, 1) + "\n");
  console.log("review build: private likeness portraits added for review (G8 pending; never published)");
}

// 1c. The narration review page (Nov 28): approve the Unit 1 recordings in batches and export the decisions.
writeFileSync(join(OUT, "narration-review.html"), (await import("./narration-review-page.mjs")).reviewPage(await (await import("./narration-batches.mjs")).firstMeeting()));   // Nov 28: class meeting 1 first

// 2. Recordings (optional).
let recorded = [];
if (AUDIO) {
  const meta = JSON.parse(readFileSync(join(AUDIO, "recordings.json"), "utf8"));
  const N = JSON.parse(readFileSync(join(OUT, "data/narration.json"), "utf8"));
  for (const r of meta.clips) {
    const file = r.id.replace(/:/g, "/") + "." + r.language + ".mp3", src = join(AUDIO, r.file || file.replace(/\//g, "__"));
    if (!existsSync(src)) throw new Error("missing recording " + src);
    mkdirSync(dirname(join(OUT, "media/narration", file)), { recursive: true });
    copyFileSync(src, join(OUT, "media/narration", file));
    (N.items[r.id] = N.items[r.id] || {})[r.language] = { present: true, reviewed: false, rev: r.rev, voice: r.voice, model: r.model, settings: r.settings, chars: r.chars, credits: r.credits, recorded: r.recorded };
    recorded.push(r.id + " · " + r.language);
  }
  writeFileSync(join(OUT, "data/narration.json"), JSON.stringify(N, null, 2) + "\n");
}

// 3. The Review Hub.
const PL = JSON.parse(readFileSync(join(SITE, "data/learn/index.json"), "utf8")).placements;
const lessons = PL.filter(p => /^u1-/.test(p.lesson));
// C10.6 (Nov 26, 2026): Unit 2 concept lessons are listed too, to review the new opening photographs (no Unit 2 narration yet).
// Updated (C10.7, C10.8): Unit 3 and Unit 4 lessons too (C10.7 and C10.8 artwork).
// Updated (C10.9/C10.10, Nov 27): Unit 5 and Unit 6 artwork join the artwork preview list.
const lessons2 = PL.filter(p => /^u[2-6]-/.test(p.lesson) && p.kind === "initial");
const titles = Object.fromEntries([...lessons, ...lessons2].map(p => [p.lesson, JSON.parse(readFileSync(join(SITE, "data/learn", p.lesson + ".json"), "utf8")).title]));
const days = g => { const k = keyDates("spring", g), by = {}; for (const [key, d] of Object.entries(k)) if (/^w0[12]d/.test(key)) (by[d] = by[d] || []).push(key); return Object.entries(by).sort(); };
const hub = readFileSync(join(ROOT, "tests/tools/review-hub.html"), "utf8")
  .replace("/*DATA*/null", JSON.stringify({
    built: new Date().toISOString().slice(0, 10),
    days: { odd: days("odd"), even: days("even") },
    lessons: lessons.map(p => ({ id: p.lesson, key: p.key, en: titles[p.lesson].en, es: titles[p.lesson].es })),
    lessons2: lessons2.map(p => ({ id: p.lesson, key: p.key, en: titles[p.lesson].en, es: titles[p.lesson].es })),
    recorded, hosted: HOSTED,
  }));
writeFileSync(join(OUT, "review.html"), hub);
console.log(`Review build in ${OUT}: ${recorded.length} recording(s); open review.html${HOSTED ? " (hosted: 1080p film left out)" : ""}.`);
