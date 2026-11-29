#!/usr/bin/env python3
"""C12 Phase E (Nov 28, 2026): word timings for the read-along (one track per language, measured, never estimated).

The read-along highlights each word as it is spoken. Its timings must come from the actual recording, never from dividing
the duration by the number of words. This tool maps MEASURED timings onto the transcript's display words and adds them to
the track record written by tests/tools/conversation-assemble.py (docs/c12/conversations/audio/<id>.<lang>.json). It
calls no service and generates nothing.

Sources of measured timing (choose one; English and Spanish are aligned separately, each against its own final track):
  --forced FA.json      ElevenLabs Forced Alignment of the FINAL assembled track + the approved transcript (recommended:
                        works for both production methods). Response: {"words":[{"text","start","end","loss"}],
                        "characters":[...], "loss"}. Send the plain transcript (turns joined by blank lines; no speaker
                        names, no [tags]): `python3 tests/tools/conversation-align.py EPISODE.json --lang en --text` prints it.
  --dialogue TTD.json   Text to Dialogue "with timestamps" response of the very take that became the final track (character
                        alignment + voice_segments). Only when the track was not trimmed or re-timed (method text-to-dialogue).
  --scribe STT.json     Speech to Text (Scribe) word timestamps of the final track: {"words":[{"text","start","end","type"}]}
                        (fallback; recognized words are matched to the script, so the script's own wording is kept).

Words are matched to the script in order (normalized: case, accents and punctuation ignored). A script word the source
does not cover stays UNTIMED (it is shown, never highlighted); it is never interpolated. Coverage below --min-coverage
(default 0.98) fails. Every timed word must fall inside its own turn's cue window (tolerance 0.25 s) and times must never
go backwards.

  python3 tests/tools/conversation-align.py EPISODE.json --lang en --forced fa.json [--record docs/c12/conversations/audio/<id>.en.json]
  python3 tests/tools/conversation-align.py EPISODE.json --lang en --text          # transcript to send for alignment
  python3 tests/tools/conversation-align.py EPISODE.json --tokens                  # display words (tests compare with JS)
"""
import argparse, difflib, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TAG = re.compile(r"\[[^\]]{1,40}\]")


def tokens(text):
    """Display words of one turn: audio tags ([pause], [laughs]) removed, then split on whitespace. Must match
    SLConv.core.tokens in site/js/conversations.js exactly (tested)."""
    return [t for t in re.split(r"\s+", TAG.sub(" ", text)) if t]


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    w = "".join(c for c in w if not unicodedata.combining(c))
    return re.sub(r"[^0-9a-zñ]+", "", w.replace("ñ", "n"))


def plain_text(ep, lang):
    """The transcript to send to Forced Alignment: the spoken words only, one turn per paragraph, no speaker names."""
    return "\n\n".join(" ".join(tokens(t[lang])) for t in ep["turns"])


def words_from_dialogue(d):
    """Character alignment of a Text to Dialogue take -> spoken words with start/end (tags skipped)."""
    al = d.get("alignment") or d.get("normalized_alignment")
    if not al: sys.exit("--dialogue: the response has no alignment")
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, in_tag = [], None, False
    for c, s, e in zip(chars, st, en):
        if c == "[": in_tag = True
        if in_tag:
            if c == "]": in_tag = False
            if cur: out.append(cur); cur = None
            continue
        if c.isspace():
            if cur: out.append(cur); cur = None
            continue
        if cur is None: cur = {"text": c, "start": s, "end": e}
        else: cur["text"] += c; cur["end"] = e
    if cur: out.append(cur)
    return out


def load_source(a):
    if a.forced:
        d = json.load(open(a.forced)); return [w for w in d["words"] if w.get("text", "").strip()], {"source": "forced-alignment", "loss": d.get("loss")}
    if a.dialogue:
        return words_from_dialogue(json.load(open(a.dialogue))), {"source": "text-to-dialogue-timestamps"}
    d = json.load(open(a.scribe))
    return [w for w in d["words"] if w.get("type", "word") == "word" and w.get("text", "").strip()], {"source": "speech-to-text", "loss": None}


def align(ep, lang, src, cues, min_cov=0.98, tol=0.25):
    script = [(ti, wi, w) for ti, t in enumerate(ep["turns"]) for wi, w in enumerate(tokens(t[lang]))]
    a, b = [norm(w) for _, _, w in script], [norm(w["text"]) for w in src]
    timed = {}
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            i, j = blk.a + k, blk.b + k
            if a[i]: timed[i] = (round(float(src[j]["start"]), 3), round(float(src[j]["end"]), 3))
    words, last, errors = [], -1.0, []
    for i, (ti, wi, w) in enumerate(script):
        if i not in timed: continue
        s, e = timed[i]
        if e < s: errors.append(f"turn {ti + 1} word {wi + 1} '{w}': end before start")
        if s < last - 0.001: errors.append(f"turn {ti + 1} word {wi + 1} '{w}': time goes backwards ({s} < {last})")
        if cues:
            c = cues[ti]
            if s < c["start"] - tol or e > c["end"] + tol: errors.append(f"turn {ti + 1} word {wi + 1} '{w}': {s}-{e} outside its turn {c['start']}-{c['end']}")
        last = s
        words.append({"turn": ti, "w": wi, "start": s, "end": e})
    cov = len(words) / max(1, len(script))
    missing = [f"turn {ti + 1} word {wi + 1} '{w}'" for i, (ti, wi, w) in enumerate(script) if i not in timed]
    if cov < min_cov: errors.append(f"coverage {cov:.3f} below {min_cov}: untimed {missing[:8]}{' …' if len(missing) > 8 else ''}")
    return words, cov, missing, errors


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episode"); ap.add_argument("--lang", choices=["en", "es"])
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--forced"); g.add_argument("--dialogue"); g.add_argument("--scribe")
    g.add_argument("--text", action="store_true"); g.add_argument("--tokens", action="store_true")
    ap.add_argument("--record"); ap.add_argument("--min-coverage", type=float, default=0.98)
    a = ap.parse_args()
    ep = json.load(open(a.episode))
    if a.tokens:
        print(json.dumps({l: [tokens(t[l]) for t in ep["turns"]] for l in ("en", "es")}, ensure_ascii=False)); return
    if not a.lang: sys.exit("--lang is required")
    if a.text: print(plain_text(ep, a.lang)); return
    if not (a.forced or a.dialogue or a.scribe): sys.exit("choose a timing source: --forced, --dialogue or --scribe")
    rp = a.record or os.path.join(ROOT, "docs/c12/conversations/audio", f"{ep['id']}.{a.lang}.json")
    if not os.path.exists(rp): sys.exit(f"no track record {rp}: assemble the final track first (tests/tools/conversation-assemble.py)")
    rec = json.load(open(rp))
    if rec.get("episode") != ep["id"] or rec.get("lang") != a.lang: sys.exit("the track record is for another episode or language")
    src, meta = load_source(a)
    if a.dialogue and rec.get("method") != "text-to-dialogue": sys.exit("--dialogue timings only fit an untrimmed Text to Dialogue track; use --forced on the final track")
    words, cov, missing, errors = align(ep, a.lang, src, rec.get("cues"), a.min_coverage)
    if errors: sys.exit("alignment refused:\n  " + "\n  ".join(errors[:20]))
    rec["words"] = words
    rec["alignment"] = dict(meta, coverage=round(cov, 4), untimed=missing, words=len(words))
    open(rp, "w").write(json.dumps(rec, ensure_ascii=False, indent=1) + "\n")
    print(f"{os.path.relpath(rp, ROOT)}: {len(words)} words timed ({cov:.1%}) from {meta['source']}" + (f"; untimed: {missing}" if missing else ""))


if __name__ == "__main__":
    main()
