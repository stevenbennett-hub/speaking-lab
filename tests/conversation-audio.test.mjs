// C12 Phase E (Nov 27, 2026): one complete track per language, podcast style (Mr. Bennett: "press one play button and hear
// the entire conversation"). Tests the assembly tool with generated tones only (TEST FIXTURE: no real recordings; nothing
// is added to site/), the player's episode mode and the data contract. No service is called.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import vm from "node:vm";
import { turnsRev } from "./tools/conversations-build.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = p => readFileSync(join(ROOT, p), "utf8");
const HAVE_FF = spawnSync("ffmpeg", ["-version"]).status === 0 && spawnSync("ffprobe", ["-version"]).status === 0;
const NR = (() => { const c = {}; vm.runInNewContext(read("site/js/narration.js"), c); return c.SLNarration; })();

test("assembly: one seamless track from per-turn clips, natural pauses, cues for every turn, same revision hash", { skip: !HAVE_FF && "ffmpeg not installed" }, () => {
  const ep = JSON.parse(read("site/data/learn/conversations/u1-conversation-01.json"));
  const dir = mkdtempSync(join(tmpdir(), "cva-")), clips = join(dir, "clips"), out = join(dir, "out"), rec = join(dir, "rec");
  mkdirSync(clips);
  // Generated tones with leading/trailing silence (fixture only), one per turn, different lengths.
  ep.turns.forEach((t, i) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", `sine=frequency=${300 + 40 * i}:duration=${1 + (i % 3) * 0.5}`,
    "-af", "adelay=400,apad=pad_dur=0.4,volume=0.3", "-ac", "1", "-ar", "44100", join(clips, `${ep.id}.en.t${String(i + 1).padStart(2, "0")}.wav`)]));
  execFileSync("python3", [join(ROOT, "tests/tools/conversation-assemble.py"), join(ROOT, "site/data/learn/conversations/u1-conversation-01.json"), out, "--lang", "en", "--clips", clips, "--record-dir", rec]);
  const R = JSON.parse(readFileSync(join(rec, `${ep.id}.en.json`), "utf8"));
  assert.ok(existsSync(join(out, `${ep.id}.en.mp3`)), "one complete English track");
  assert.equal(R.cues.length, ep.turns.length, "a cue for every turn");
  assert.equal(R.rev, turnsRev(ep.turns, "en"), "Python and JS compute the same transcript revision");
  assert.equal(R.reviewed, false, "never marked reviewed by the tool");
  assert.equal(R.method, "assembled-clips");
  for (let i = 0; i < R.cues.length; i++) {
    const c = R.cues[i]; assert.ok(c.end > c.start, "turn " + i);
    if (i) { const gap = c.start - R.cues[i - 1].end; assert.ok(gap >= 0.25 && gap <= 0.5, "natural pause between turns (" + gap.toFixed(3) + " s)"); }
  }
  assert.ok(R.cues[0].start < 0.05, "edge silence trimmed: the conversation starts right away");
  assert.ok(Math.abs(R.duration - R.cues.at(-1).end) < 0.1, "the track ends with the last turn");
  rmSync(dir, { recursive: true, force: true });
});

test("assembly: a Text to Dialogue take keeps its own timing (voice_segments per input)", { skip: !HAVE_FF && "ffmpeg not installed" }, () => {
  const ep = JSON.parse(read("site/data/learn/conversations/u1-conversation-02.json"));
  const dir = mkdtempSync(join(tmpdir(), "cvd-")), take = join(dir, "take.wav"), seg = join(dir, "seg.json"), rec = join(dir, "rec");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=330:duration=" + (ep.turns.length * 2), "-af", "volume=0.3", take]);
  writeFileSync(seg, JSON.stringify({ voice_segments: ep.turns.flatMap((t, i) => [{ dialogue_input_index: i, start_time_seconds: i * 2, end_time_seconds: i * 2 + 0.9 }, { dialogue_input_index: i, start_time_seconds: i * 2 + 0.9, end_time_seconds: i * 2 + 1.8 }]) }));
  execFileSync("python3", [join(ROOT, "tests/tools/conversation-assemble.py"), join(ROOT, "site/data/learn/conversations/u1-conversation-02.json"), join(dir, "out"), "--lang", "es", "--dialogue", take, "--segments", seg, "--record-dir", rec]);
  const R = JSON.parse(readFileSync(join(rec, `${ep.id}.es.json`), "utf8"));
  assert.equal(R.method, "text-to-dialogue"); assert.equal(R.rev, turnsRev(ep.turns, "es"));
  assert.deepEqual(R.cues.map(c => [c.start, c.end]), ep.turns.map((t, i) => [i * 2, +(i * 2 + 1.8).toFixed(3)]), "segments merged per turn");
  rmSync(dir, { recursive: true, force: true });
});

test("player: the episode mode has one primary Play, a position slider, speed and volume; cues travel with it", () => {
  const st = { id: "conversation:u1-conversation-01", lang: "es", src: "media/narration/conversation/u1-conversation-01.es.mp3", state: "ok", playable: true };
  const h = NR.html(st, { lang: "es", kind: "episode", verb: "play", subject: "esta conversación", label: "¿Alguien está escuchando de verdad?", cues: [{ start: 0, end: 2.5, turn: 0, speaker: "maya" }, { start: 2.8, end: 5, turn: 1, speaker: "jordan" }] });
  assert.equal((h.match(/data-nr-act="toggle"/g) || []).length, 1, "one primary play/pause button");
  assert.match(h, />Reproducir</); assert.match(h, /class="btn primary nr-play nr-ep-play"/);
  assert.match(h, /<input type="range" class="nr-seek" data-nr-act="seek" min="0" max="1000"[^>]*aria-label="Posición"/, "progress and scrubbing");
  assert.match(h, /<select data-nr-act="speed">/); assert.match(h, /<input type="range" data-nr-act="volume"/);
  assert.match(h, /data-nr-cues='\[\[0,2\.5,0,&quot;maya&quot;\],\[2\.8,5,1,&quot;jordan&quot;\]\]'/);
  assert.doesNotMatch(h, /autoplay|<audio/);
  assert.equal(NR.html({ id: "x", lang: "en", src: "", state: "none" }, { kind: "episode" }), "", "no recording: nothing at all");
  // The browser part plays only same-site narration paths, conversation tracks included.
  assert.match(read("site/js/narration.js"), /\^media\\\/narration\\\/\[a-z0-9\/\._-\]\+\\\.\(en\|es\)\\\.mp3\$/);
});

test("data contract: tracks come only from assembly records; present only when the MP3 is in the site", () => {
  const b = read("tests/tools/conversations-build.mjs");
  assert.match(b, /docs\/c12\/conversations\/audio\/" \+ id \+ "\." \+ lang \+ "\.json"/);
  assert.match(b, /present: existsSync\(join\(ROOT, "site\/media\/narration\/conversation\/" \+ id \+ "\." \+ lang \+ "\.mp3"\)\)/);
  assert.match(b, /reviewed: A\.reviewed === true/);
  assert.ok(!existsSync(join(ROOT, "site/media/narration/conversation")), "no conversation recordings in site/ (none are generated or reviewed)");
  assert.ok(!existsSync(join(ROOT, "docs/c12/conversations/audio")), "no assembly records yet");
});
