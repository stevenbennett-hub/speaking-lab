#!/usr/bin/env python3
"""Place reviewed scene artwork on lesson cards (C9, directed by Mr. Bennett, Nov 25, 2026). Idempotent.

  python3 tests/tools/visual-place.py docs/learn/visuals/c9-placements.json [--from HANDOFF_DIR] [--dry]

For each placement row: copy the optimized image from the handoff folder (only if it is not in site/ yet), read its pixel
size, and set the card's image: kind "illustration", ai true, the package credit, license "original", layout (hero or
inline), size (small), width and height, bilingual alt text and an optional bilingual caption. It never replaces an image a
card already has (diagrams stay), never touches any other field, and records one change note per changed lesson (version
patch bump). It also writes <placements>-integrity.sha256 next to the placement file. A second run changes nothing.
Future visual packages: add rows to a placement file and run this tool; no renderer change is needed.

C9.1 (Nov 26, 2026): a row may instead be a localized graphic with words: "assets": {"en", "es"} in the handoff and
"src": {"en", "es"} in site/ (SVG), a "kind" (diagram or comparison: they keep Enlarge), a short "alt", the full "text"
version and the row's own "credit". The placement file may give "date" and "note" for the change notes (otherwise C9's).
The lesson version bump never changes narration (scripts come from card text only; tests/learn-c102.test.mjs).

C10.6 (Nov 26, 2026): a row may REPLACE an earlier provisional opening, only when it says so: "replaces": {"src": the
card's current image src, "sha256": that file's hash}. The card must still carry exactly that src and the file that hash
(otherwise nothing changes and it is reported); the old file is moved out of site/ to docs/learn/visuals/archive/<src>
(kept, never deleted) and the new image is set. The earlier placement file marks such a row "superseded": {"by",
"archive"}: it is skipped there, and its integrity line points to the archived copy.
"""
import hashlib, json, os, shutil, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "site")


def main(argv):
    if not argv or argv[0].startswith("--"):
        print(__doc__); return 2
    plan_path, dry = os.path.join(ROOT, argv[0]) if not os.path.isabs(argv[0]) else argv[0], "--dry" in argv
    src_dir = argv[argv.index("--from") + 1] if "--from" in argv else None
    P = json.load(open(plan_path, encoding="utf8"))
    lessons, copied, set_cards, problems = {}, [], [], []
    for row in P["placements"]:
        if row.get("superseded"):
            if not os.path.exists(os.path.join(ROOT, row["superseded"]["archive"])): problems.append(f"{row['file']}: superseded by {row['superseded']['by']} but its archived copy is missing")
            continue
        if isinstance(row.get("src"), dict):
            localized(row, P, src_dir, dry, lessons, copied, set_cards, problems); continue
        dst = os.path.join(SITE, row["file"])
        if not row["file"].startswith(f"media/learn/{row['lesson']}/"): problems.append(f"{row['file']}: must be in media/learn/{row['lesson']}/")
        if not os.path.exists(dst):
            if not src_dir or not os.path.exists(os.path.join(src_dir, row["asset"])): problems.append(f"{row['file']} is missing (give --from with {row['asset']})"); continue
            copied.append(row["file"])
            if not dry: os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(os.path.join(src_dir, row["asset"]), dst)
        w, h = Image.open(dst if os.path.exists(dst) else os.path.join(src_dir, row["asset"])).size
        p = os.path.join(SITE, "data/learn", row["lesson"] + ".json")
        if row["lesson"] not in lessons: lessons[row["lesson"]] = (open(p, encoding="utf8").read(), json.load(open(p, encoding="utf8")), [])
        raw, L, notes = lessons[row["lesson"]]
        card = next((c for c in L["cards"] if c["id"] == row["card"]), None)
        if not card: problems.append(f"{row['lesson']} has no card {row['card']}"); continue
        want = {"src": row["file"], "present": True, "kind": "illustration", "ai": True, "alt": row["alt"], "credit": P["credit"], "license": "original",
                "layout": row["layout"], "width": w, "height": h}
        if row.get("size"): want["size"] = row["size"]
        if row.get("caption"): want["caption"] = row["caption"]
        rep = row.get("replaces")
        if rep and card.get("image") and card["image"].get("src") == rep["src"]:
            old = os.path.join(SITE, rep["src"]); arc = os.path.join(ROOT, "docs/learn/visuals/archive", rep["src"])
            have = old if os.path.exists(old) else arc if os.path.exists(arc) else None
            if not have or hashlib.sha256(open(have, "rb").read()).hexdigest() != rep["sha256"]: problems.append(f"{row['lesson']} {row['card']}: {rep['src']} does not match its recorded baseline; not replaced"); continue
            if have == old and not dry: os.makedirs(os.path.dirname(arc), exist_ok=True); os.replace(old, arc)
            card["image"] = None
        if card.get("image") and card["image"].get("src") != row["file"]: problems.append(f"{row['lesson']} {row['card']} already has {card['image'].get('src')}: never replaced"); continue
        if card.get("image") != want:
            card["image"] = want; notes.append(row["card"]); set_cards.append(f"{row['lesson']} {row['card']}")
    for lid, (raw, L, notes) in lessons.items():
        if not notes: continue
        v = L["version"].split("."); L["version"] = ".".join(v[:2] + [str(int(v[2]) + 1)])
        date = P.get("date", "2026-11-25")
        note = P.get("note") or f"C9 visual integration: an AI-generated illustrative scene (fictional people) on {{cards}} from {P['package']}, with bilingual alt text{' and caption' if any('caption' in r for r in P['placements'] if r['lesson'] == lid) else ''}. No text, objective or check changed."
        L["changes"].append({"version": L["version"], "date": date, "by": P.get("by", "Claude (directed by Mr. Bennett, Nov 25, 2026)"), "note": note.replace("{cards}", ", ".join(notes))})
        if not dry: open(os.path.join(SITE, "data/learn", lid + ".json"), "w", encoding="utf8").write(json.dumps(L, ensure_ascii=False, indent=2) + "\n")
    man = os.path.splitext(plan_path)[0].replace("-placements", "") + "-visual-integrity.sha256"
    files = [r["superseded"]["archive"] if r.get("superseded") else "site/" + f for r in P["placements"] for f in (sorted(r["src"].values()) if isinstance(r.get("src"), dict) else [r["file"]])]
    lines = [f"{hashlib.sha256(open(os.path.join(ROOT, f), 'rb').read()).hexdigest()}  {f}" for f in files if os.path.exists(os.path.join(ROOT, f))]
    if not dry: open(man, "w").write("\n".join(lines) + "\n")
    for x in problems: print("✗", x)
    print(f"{len(copied)} file(s) {'would be ' if dry else ''}copied; {len(set_cards)} card(s) {'would change' if dry else 'changed'}; {len(P['placements'])} placements.")
    return 1 if problems else 0


def localized(row, P, src_dir, dry, lessons, copied, set_cards, problems):
    """C9.1: one graphic per language (words in the picture), copied as delivered; same never-replace rule."""
    for lg in ("en", "es"):
        f = row["src"].get(lg) or ""
        if not f.startswith(f"media/learn/{row['lesson']}/") or not f.endswith(f".{lg}.svg"): problems.append(f"{f}: must be media/learn/{row['lesson']}/<name>.{lg}.svg"); return
        dst = os.path.join(SITE, f)
        if not os.path.exists(dst):
            a = os.path.join(src_dir or "", row["assets"][lg])
            if not src_dir or not os.path.exists(a): problems.append(f"{f} is missing (give --from with {row['assets'][lg]})"); return
            copied.append(f)
            if not dry: os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(a, dst)
    if row.get("kind") not in ("diagram", "comparison"): problems.append(f"{row['lesson']} {row['card']}: kind must be diagram or comparison (Enlarge)"); return
    p = os.path.join(SITE, "data/learn", row["lesson"] + ".json")
    if row["lesson"] not in lessons: lessons[row["lesson"]] = (open(p, encoding="utf8").read(), json.load(open(p, encoding="utf8")), [])
    raw, L, notes = lessons[row["lesson"]]
    card = next((c for c in L["cards"] if c["id"] == row["card"]), None)
    if not card: problems.append(f"{row['lesson']} has no card {row['card']}"); return
    want = {"src": row["src"], "present": True, "kind": row["kind"], "ai": True, "alt": row["alt"], "text": row["text"], "credit": row["credit"], "license": row.get("license", "original")}
    if row.get("caption"): want["caption"] = row["caption"]
    if card.get("image") and card["image"].get("src") != row["src"]: problems.append(f"{row['lesson']} {row['card']} already has {card['image'].get('src')}: never replaced"); return
    if card.get("image") != want: card["image"] = want; notes.append(row["card"]); set_cards.append(f"{row['lesson']} {row['card']}")


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
