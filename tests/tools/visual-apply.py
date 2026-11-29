#!/usr/bin/env python3
"""Apply a replace/add visual specification (C10.7, Nov 26, 2026). Idempotent.

  python3 tests/tools/visual-apply.py SPEC.json [--from HANDOFF_DIR] [--approve lesson:card ...] [--dry]

SPEC.json (ChatGPT's placements.json format, copied into docs/learn/visuals/): "placements" rows with lesson, card, action
("replace" or "add"), asset (path in the handoff), previous_image (the card's exact current image object, or null for an add)
and new_image (the exact image object to set). For each row:
  - the card's image equals new_image: nothing to do;
  - the card's image equals previous_image exactly (null = the card has no image): copy the asset to site/<new_image.src>
    (only if not there yet), set the card's image to new_image, and move the previous file out of site/ to
    docs/learn/visuals/archive/<src> (kept, never deleted; only if no other card still uses it);
  - anything else is a conflict: reported, nothing changes for that row.
A row with "declined" (the instructor's recorded decision) is never placed, even with --approve.
A row with "superseded": {"by", "archive", "now"} (C10.8R, Nov 27, 2026) was placed and later replaced by a newer package:
it is skipped, its archived file must exist, and its integrity line points to the archive.
A row with "review_gate" is held (never placed) unless --approve lesson:card is given (the instructor's explicit approval).
Only the card's image object changes. Each changed lesson gets one patch version and a change note (spec "note", "date",
"by"). Writes <spec>-visual-integrity.sha256 (placed files). Exit 1 on any conflict.
"""
import hashlib, json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "site")


def main(argv):
    if not argv or argv[0].startswith("--"):
        print(__doc__); return 2
    spec = argv[0] if os.path.isabs(argv[0]) else os.path.join(ROOT, argv[0])
    dry = "--dry" in argv
    src_dir = argv[argv.index("--from") + 1] if "--from" in argv else None
    approved = {argv[i + 1] for i, a in enumerate(argv) if a == "--approve"}
    S = json.load(open(spec, encoding="utf8"))
    lessons, placed, held, conflicts, same, moved, superseded = {}, [], [], [], [], [], []
    for r in S["placements"]:
        key = f"{r['lesson']}:{r['card']}"
        if r.get("superseded"):
            if not os.path.exists(os.path.join(ROOT, r["superseded"]["archive"])): conflicts.append(f"{key}: superseded by {r['superseded']['by']} but its archived copy is missing")
            else: superseded.append(key)
            continue
        if r.get("declined"): held.append(key + " (declined by the instructor; never placed)"); continue  # Nov 27, 2026
        if r.get("review_gate") and key not in approved: held.append(key); continue
        new = r["new_image"]
        if not new["src"].startswith(f"media/learn/{r['lesson']}/"): conflicts.append(f"{key}: {new['src']} is outside media/learn/{r['lesson']}/"); continue
        p = os.path.join(SITE, "data/learn", r["lesson"] + ".json")
        if r["lesson"] not in lessons: lessons[r["lesson"]] = (json.load(open(p, encoding="utf8")), [])
        L, notes = lessons[r["lesson"]]
        card = next((c for c in L["cards"] if c["id"] == r["card"]), None)
        if not card: conflicts.append(f"{key}: no such card"); continue
        cur = card.get("image")
        if cur == new: same.append(key); continue
        if cur != r.get("previous_image"): conflicts.append(f"{key}: the card's current image is not the specified previous image; skipped"); continue
        dst = os.path.join(SITE, new["src"])
        if not os.path.exists(dst):
            a = os.path.join(src_dir or "", r["asset"])
            if not src_dir or not os.path.exists(a): conflicts.append(f"{key}: {new['src']} is missing (give --from with {r['asset']})"); continue
            if not dry: os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(a, dst)
        if cur and isinstance(cur.get("src"), str):
            old = os.path.join(SITE, cur["src"])
            used = any(isinstance(c.get("image"), dict) and c["image"].get("src") == cur["src"] and c is not card
                       for LL, _ in lessons.values() for c in LL["cards"])
            if os.path.exists(old) and not used:
                moved.append(cur["src"])
                if not dry:
                    arc = os.path.join(ROOT, "docs/learn/visuals/archive", cur["src"]); os.makedirs(os.path.dirname(arc), exist_ok=True); os.replace(old, arc)
        card["image"] = new; notes.append(r["card"]); placed.append(key)
    for lid, (L, notes) in lessons.items():
        if not notes: continue
        v = L["version"].split("."); L["version"] = ".".join(v[:2] + [str(int(v[2]) + 1)])
        L["changes"].append({"version": L["version"], "date": S.get("date", "2026-11-26"), "by": S.get("by", "Claude"), "note": S["note"].replace("{cards}", ", ".join(notes))})
        if not dry: open(os.path.join(SITE, "data/learn", lid + ".json"), "w", encoding="utf8").write(json.dumps(L, ensure_ascii=False, indent=2) + "\n")
    if not dry:
        man = os.path.splitext(spec)[0].replace("-placements", "") + "-visual-integrity.sha256"
        files = [r["superseded"]["archive"] if r.get("superseded") else "site/" + r["new_image"]["src"] for r in S["placements"]]
        open(man, "w").write("".join(f"{hashlib.sha256(open(os.path.join(ROOT, f), 'rb').read()).hexdigest()}  {f}\n" for f in files if os.path.exists(os.path.join(ROOT, f))))
    for x in conflicts: print("✗", x)
    for x in held: print("held for instructor review:", x)
    for x in moved: print("archived:", x)
    print(f"{len(placed)} placed{' (dry run)' if dry else ''}; {len(same)} already in place; {len(held)} held;{f" {len(superseded)} superseded;" if superseded else ""} {len(conflicts)} conflict(s); {len(S['placements'])} rows.")
    return 1 if conflicts else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
