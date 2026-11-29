#!/usr/bin/env python3
"""C12 Phase E (Nov 27, 2026): assemble ONE complete conversation track per language, podcast style.

Students press one Play and hear the whole conversation. Individual voice clips are production assets only; this tool
turns them into the final track and writes the timing cues the player uses to mark the speaking turn and portrait.
It generates nothing and calls no service: it only processes audio files you already have (ffmpeg/ffprobe).

  A) Text to Dialogue (preferred; one recording of the whole conversation, natural turn-taking):
     python3 tests/tools/conversation-assemble.py EPISODE.json --lang en --dialogue take.mp3 --segments segments.json OUT_DIR
     segments.json = ElevenLabs "voice_segments" from the dialogue-with-timestamps response:
       [{"dialogue_input_index": 0, "start_time_seconds": 0.0, "end_time_seconds": 3.2}, ...]  (one input per turn, in order)
  B) One clip per turn (fallback): clips named <episode>.<lang>.tNN.<ext> (NN = 01, 02, ...) in CLIP_DIR
     python3 tests/tools/conversation-assemble.py EPISODE.json --lang es --clips CLIP_DIR OUT_DIR [--gap-ms 300] [--question-gap-ms 450]
     Each clip is trimmed of edge silence and leveled, then joined with natural pauses (a little longer after a question).

Both modes finish with loudness normalization (about -16 LUFS integrated, true peak -1 dBTP), mono 44.1 kHz MP3 128 kb/s,
and write OUT_DIR/<episode>.<lang>.mp3 plus docs/c12/conversations/audio/<episode>.<lang>.json:
  { episode, lang, rev, duration, cues: [{turn, start, end}], method, loudness, created, reviewed: false }
rev is the transcript revision (the same hash as tests/tools/conversations-build.mjs turnsRev), so a later script change
makes the recording stale and it never plays. A recording is never marked reviewed here: only Mr. Bennett reviews it.
The MP3 goes to site/media/narration/conversation/ only after review (never commit an unreviewed recording).
"""
import argparse, hashlib, json, os, re, subprocess, sys, tempfile, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LUFS, TP = -16.0, -1.0


def turns_rev(turns, lang):
    s = "\u0001".join(t["speaker"] + "\u0000" + t[lang] for t in turns)
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:12]


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode: sys.exit("ffmpeg failed: " + " ".join(args[:6]) + "\n" + r.stderr[-800:])
    return r


def duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path])
    return float(r.stdout.strip())


def finish(src, out):
    """Two-pass loudness normalization to -16 LUFS / -1 dBTP, mono 44.1 kHz MP3 128 kb/s."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", f"loudnorm=I={LUFS}:TP={TP}:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if m:
        j = json.loads(m.group(0))
        af = (f"loudnorm=I={LUFS}:TP={TP}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
              f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    else:
        af = f"loudnorm=I={LUFS}:TP={TP}:LRA=11"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", af, "-ac", "1", "-ar", "44100", "-codec:a", "libmp3lame", "-b:a", "128k", out])


def from_dialogue(take, segments, n):
    segs = json.load(open(segments))
    segs = segs.get("voice_segments", segs) if isinstance(segs, dict) else segs
    cues = []
    for i in range(n):
        mine = [s for s in segs if s.get("dialogue_input_index") == i]
        if not mine: sys.exit(f"segments: no timing for turn {i}")
        cues.append({"turn": i, "start": round(min(s["start_time_seconds"] for s in mine), 3), "end": round(max(s["end_time_seconds"] for s in mine), 3)})
    return take, cues


def from_clips(ep, lang, clip_dir, gap_ms, qgap_ms, tmp):
    n = len(ep["turns"]); files = []
    for i in range(n):
        hits = [f for f in os.listdir(clip_dir) if re.fullmatch(re.escape(f"{ep['id']}.{lang}.t{i + 1:02d}") + r"\.(mp3|wav|m4a|flac)", f)]
        if len(hits) != 1: sys.exit(f"expected exactly one clip for turn {i + 1} ({ep['id']}.{lang}.t{i + 1:02d}.*), found {len(hits)}")
        files.append(os.path.join(clip_dir, hits[0]))
    parts, cues, t = [], [], 0.0
    for i, f in enumerate(files):
        # Trim edge silence, level each turn so speakers sound consistent, mono 44.1 kHz WAV.
        w = os.path.join(tmp, f"t{i:02d}.wav")
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", f, "-af",
             "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
             f"loudnorm=I={LUFS}:TP={TP}:LRA=11", "-ac", "1", "-ar", "44100", w])
        d = duration(w)
        cues.append({"turn": i, "start": round(t, 3), "end": round(t + d, 3)})
        parts.append(w); t += d
        if i < len(files) - 1:
            g = (qgap_ms if ep["turns"][i][lang].rstrip().endswith("?") else gap_ms) / 1000.0
            s = os.path.join(tmp, f"g{i:02d}.wav")
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{g:.3f}", s])
            parts.append(s); t += g
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    joined = os.path.join(tmp, "joined.wav")
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])
    return joined, cues


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episode"); ap.add_argument("out_dir"); ap.add_argument("--lang", required=True, choices=["en", "es"])
    ap.add_argument("--dialogue"); ap.add_argument("--segments"); ap.add_argument("--clips")
    ap.add_argument("--gap-ms", type=int, default=300); ap.add_argument("--question-gap-ms", type=int, default=450)
    ap.add_argument("--record-dir", default=os.path.join(ROOT, "docs/c12/conversations/audio"))
    a = ap.parse_args()
    ep = json.load(open(a.episode)); n = len(ep["turns"])
    if bool(a.dialogue) == bool(a.clips): sys.exit("choose one: --dialogue TAKE --segments JSON, or --clips DIR")
    os.makedirs(a.out_dir, exist_ok=True); os.makedirs(a.record_dir, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        if a.dialogue:
            if not a.segments: sys.exit("--dialogue needs --segments (the voice_segments timing)")
            src, cues = from_dialogue(a.dialogue, a.segments, n); method = "text-to-dialogue"
        else:
            src, cues = from_clips(ep, a.lang, a.clips, a.gap_ms, a.question_gap_ms, tmp); method = "assembled-clips"
        out = os.path.join(a.out_dir, f"{ep['id']}.{a.lang}.mp3")
        finish(src, out)
    dur = round(duration(out), 3)
    # Encoding can shift the end by a few milliseconds; keep every cue inside the track.
    for c in cues: c["end"] = min(c["end"], dur)
    rec = {"episode": ep["id"], "lang": a.lang, "rev": turns_rev(ep["turns"], a.lang), "duration": dur, "cues": cues, "method": method,
           "loudness": {"target_lufs": LUFS, "true_peak_dbtp": TP}, "created": datetime.date.today().isoformat(), "reviewed": False}
    path = os.path.join(a.record_dir, f"{ep['id']}.{a.lang}.json")
    open(path, "w").write(json.dumps(rec, ensure_ascii=False, indent=1) + "\n")
    print(f"{out} ({dur} s, {n} turns) and {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
