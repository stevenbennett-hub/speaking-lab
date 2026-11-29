#!/usr/bin/env python3
"""Visual inventory and coverage report (C9), generated from the repository's lesson files and media.

  python3 tests/tools/visual-report.py            write docs/learn/visuals/visual-inventory.csv and VISUAL_COVERAGE.md
  python3 tests/tools/visual-report.py --check    exit 1 if either file is out of date (the tests run this)

Counts, sizes and placements come from the data; the recommendations section is fixed text kept in RECS below.
"""
import csv, io, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE, LEARN = os.path.join(ROOT, "site"), os.path.join(ROOT, "site/data/learn")
OUT_CSV, OUT_MD = os.path.join(ROOT, "docs/learn/visuals/visual-inventory.csv"), os.path.join(ROOT, "docs/learn/visuals/VISUAL_COVERAGE.md")
PL = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c9-placements.json"), encoding="utf8"))
# C9.1 (Nov 26, 2026): corrected bilingual Unit 1 infographics and draft Unit 3 editorial illustrations.
P91 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c91-unit1-placements.json"), encoding="utf8"))
P91U3 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c91-unit3-placements.json"), encoding="utf8"))
# C10.6 (Nov 26, 2026): eleven Unit 2 cinematic openings (1600 × 900); nine replace C9 small crops (archived, not deleted).
P106 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c106-unit2-placements.json"), encoding="utf8"))
# C10.7 (Nov 26, 2026): Unit 3 cinematic artwork (seven openings replacing C9.1 illustrations, two supplemental; one held).
P107 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c107-unit3-placements.json"), encoding="utf8"))
# C10.7R (Nov 27, 2026): consolidated Unit 3 correction (two replacements, one addition; one held); counted with C10.7.
P107["placements"] = P107["placements"] + json.load(open(os.path.join(ROOT, "docs/learn/visuals/c107r-unit3-placements.json"), encoding="utf8"))["placements"]
# C10.8 (Nov 27, 2026): Unit 4 demonstration-speaking photographs (five placed, two montage crops held).
P108 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c108-unit4-placements.json"), encoding="utf8"))
# C10.8R (Nov 27, 2026): Unit 4 representation correction (three replacements, two full-resolution additions); counted with C10.8.
P108["placements"] = P108["placements"] + json.load(open(os.path.join(ROOT, "docs/learn/visuals/c108r-unit4-placements.json"), encoding="utf8"))["placements"]
# C10.9 (Nov 27, 2026): Unit 5 narrative-speaking photographs (seven additions; three earlier Unit 5 scenes kept).
P109 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c109-unit5-placements.json"), encoding="utf8"))
# C10.10 (Nov 27, 2026): Unit 6 persuasive-speaking openings (seven placed; the slides photograph is held).
P1010 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c1010-unit6-placements.json"), encoding="utf8"))
# C10.11 (Nov 28, 2026): Extended Learning practice illustrations (five additions on cards that had no image).
P1011 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c1011-extended-placements.json"), encoding="utf8"))
NEW = ("scene (C9)", "scene (C9.1, draft)", "infographic (C9.1)", "opening (C10.6, draft)", "artwork (C10.7, draft)", "artwork (C10.8, draft)", "artwork (C10.9, draft)", "artwork (C10.10, draft)", "artwork (C10.11, draft)")

# Recommended future illustrations and video demonstrations, per unit (reviewed by Claude; for ChatGPT's next packages).
RECS = {
    1: ("Five corrected bilingual infographics are placed (C9.1). Still wanted: an opening scene for ethical communication (quoting a classmate's idea with credit), keyword rehearsal and communication barriers; fixes for two C9.1 layout defects (I-50).",
        "A 60–90 second model of a confident opening with a pause; a back-to-back drawing exchange showing clarifying questions."),
    2: ("C10.6 placed eleven full-resolution cinematic openings (nine replace the 551 × 270 crops, which are archived). Still wanted: a peer-feedback pair with a rubric; presentation of an oral citation on a slide.",
        "A short model of an oral citation (\"According to …, a …, in …\"); listening and paraphrasing back."),
    3: ("C10.7 cinematic openings replace the seven C9.1 editorial illustrations (archived), plus two supplemental images; the generated timeline is held for Mr. Bennett. Also wanted: presentation aids that teach (good vs crowded slide) and a transition between main points.",
        "A model introduction and transition; a 30-second true story tied to a main point."),
    4: ("C10.8 and C10.8R placed three openings and four practice photographs, with African American and Latino students in speaking, demonstrating and planning roles (I-58 open for review). Still wanted: a demonstration seen from the back row (why visuals must be large); a backup plan when a prop fails; more variety in lead students.",
        "A model demonstration step with a signpost and a visible result (no food, no hot water)."),
    5: ("A turning-point moment (narrative arc); show-don't-tell pair (same moment, two tellings); a listener reacting to a vivid detail; a rehearsal with a key-word card.",
        "A 60-second personal story with a pause at the turning point (fictional, consented)."),
    6: ("A ProCon-style choice between two positions; a counterargument answered respectfully; a fallacy in an advertisement (fictional brand); a decision-maker receiving a specific request (college).",
        "A model refutation (\"Some argue … however …\"); Monroe's sequence in a 2-minute proposal (college)."),
    "x": ("Scene illustrations are SVG drawings (C8); later: richer artwork for the toast, award and farewell settings, and an Enlarge control for illustrations (I-43).",
          "Short model introductions and toasts (scripts exist in C8 VIDEO_STORYBOARDS.md; no media generated)."),
}


def lessons():
    out = []
    for f in sorted(os.listdir(LEARN)):
        if f.endswith(".json") and f not in ("index.json", "objective-checks.json"):
            out.append(json.load(open(os.path.join(LEARN, f), encoding="utf8")))
    return out


def files_of(im):
    s = im["src"]
    return sorted(set(s.values())) if isinstance(s, dict) else [s]


def kind_of(im):
    k = im.get("kind") or "image"
    if any(r["file"] == im["src"] for r in P106["placements"]): return "opening (C10.6, draft)"
    if any(r["new_image"]["src"] == im["src"] for r in P107["placements"]): return "artwork (C10.7, draft)"
    if any(r["new_image"]["src"] == im["src"] for r in P108["placements"]): return "artwork (C10.8, draft)"
    if any(r["new_image"]["src"] == im["src"] for r in P109["placements"]): return "artwork (C10.9, draft)"
    if any(r["new_image"]["src"] == im["src"] for r in P1010["placements"]): return "artwork (C10.10, draft)"
    if any(r["new_image"]["src"] == im["src"] for r in P1011["placements"]): return "artwork (C10.11, draft)"
    if "/scene-c91-" in str(im["src"]): return "scene (C9.1, draft)"
    if "/c91-" in str(im["src"]): return "infographic (C9.1)"
    if "/scene-" in str(im["src"]): return "scene (C9)"
    return k


def build():
    rows, by_lesson = [], {}
    for L in lessons():
        unit = L["alignment"].get("unit") or "x"
        for c in L["cards"]:
            im = c.get("image")
            if not im: continue
            fs = files_of(im)
            sizes = [os.path.getsize(os.path.join(SITE, f)) for f in fs if os.path.exists(os.path.join(SITE, f))]
            dims = im.get("width") and f"{im['width']}×{im['height']}" or ""
            if not dims and fs[0].endswith(".svg"):
                import re
                m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', open(os.path.join(SITE, fs[0]), encoding="utf8").read())
                dims = m and f"{float(m.group(1)):g}×{float(m.group(2)):g} (vector)" or ""
            langs = "EN + ES files" if isinstance(im["src"], dict) else "shared (text-free)"
            rows.append({"unit": unit, "lesson": L["id"], "card": c["id"], "path": c.get("path", "all"), "kind": kind_of(im), "layout": im.get("layout", ""), "size": im.get("size", ""),
                         "files": " + ".join(fs), "languages": langs, "pixels": dims, "bytes": sum(sizes), "status": L["status"], "credit": im.get("credit", ""),
                         "alt_en": im["alt"]["en"], "alt_es": im["alt"].get("es", "")})
            by_lesson.setdefault(L["id"], []).append(rows[-1])
    return lessons(), rows, by_lesson


def render():
    LS, rows, by = build()
    buf = io.StringIO(); w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()), lineterminator="\n"); w.writeheader(); w.writerows(rows)
    scenes = [r for r in rows if r["kind"] == "scene (C9)"]
    o106 = [r for r in rows if r["kind"] == "opening (C10.6, draft)"]
    a107 = [r for r in rows if r["kind"] == "artwork (C10.7, draft)"]
    a108 = [r for r in rows if r["kind"] == "artwork (C10.8, draft)"]
    a109 = [r for r in rows if r["kind"] == "artwork (C10.9, draft)"]
    a1010 = [r for r in rows if r["kind"] == "artwork (C10.10, draft)"]
    a1011 = [r for r in rows if r["kind"] == "artwork (C10.11, draft)"]
    s91 = [r for r in rows if r["kind"] == "scene (C9.1, draft)"]; i91 = [r for r in rows if r["kind"] == "infographic (C9.1)"]
    fixed = {r["replaces_held_asset"]: f"{r['lesson']} {r['card']}" for r in P91["placements"]}
    md = ["# Visual coverage report", "",
          "**Generated by `tests/tools/visual-report.py` from the lesson files (do not edit by hand). C9 (Nov 25), C9.1, C10.5, C10.6, C10.7 (Nov 26), C10.8, C10.8R, C10.7R, C10.9 and C10.10 (Nov 27, 2026), C10.11 (Nov 28, 2026).** Every visual is a draft with its lesson. The full list is `visual-inventory.csv` (one row per card image, with files, pixel size, bytes and bilingual alt text).", "",
          "## Totals", "",
          f"- {len(LS)} lessons; {sum(1 for L in LS if by.get(L['id']))} with at least one visual; {len(rows)} card visuals in all.",
          f"- {len(scenes)} C9 scenes integrated (AI-generated, fictional people): {sum(1 for r in scenes if r['layout'] == 'hero')} hero openings, {sum(1 for r in scenes if r['size'] == 'small')} small contextual images (kept at 551 px), {sum(1 for r in scenes if r['layout'] == 'inline' and not r['size'])} on a practice or concept card.",
          f"- {len(s91)} C9.1 editorial illustrations (AI-assisted vector drawings, fictional people and settings) on Unit 3 intro cards: drafts for Mr. Bennett's review of the style; {len(P91U3['alternates'])} alternates held. Not the planned photographic refresh.",
          f"- {len(i91)} C9.1 corrected infographics, each an English and a Spanish SVG ({2 * len(i91)} files) with a short alt text and a folded full text version; {len(P91['held'])} corrected design held (repeats the c04 model diagram).",
          f"- {len(o106)} C10.6 Unit 2 cinematic openings (AI-generated photographs, fictional people and settings; printed and on-screen text illustrative only), 1600 × 900 heroes; {sum(1 for r in P106['placements'] if r.get('replaces'))} replace a C9 small crop, which is archived in `docs/learn/visuals/archive/` (not deleted).",
          f"- {len(a107)} C10.7 Unit 3 cinematic images (AI-generated photographs; generated portraits, photographs and exhibits are not historical sources): {sum(1 for r in a107 if r['layout'] == 'hero')} hero openings replacing the C9.1 illustrations (archived), {sum(1 for r in a107 if r['layout'] != 'hero')} supplemental; {sum(1 for r in P107['placements'] if r.get('review_gate'))} held for instructor review (the generated historical-style timeline, I-57, and the C10.7R true-stories alternative). C10.7R (consolidated correction) replaced {sum(1 for r in P107['placements'] if r.get('superseded'))} C10.7 openings (archived) and added a rehearsal photograph to speech-openings-closings c07.",
          f"- {len(a108)} C10.8 and C10.8R Unit 4 demonstration-speaking photographs (AI-generated, fictional; materials are not teacher approval, timer markings illustrative): {sum(1 for r in a108 if r['layout'] == 'hero')} hero openings, {sum(1 for r in a108 if r['layout'] != 'hero')} inline practice images. C10.8R (representation correction) replaced {sum(1 for r in P108['placements'] if r.get('superseded'))} C10.8 photographs (archived) and added two full-resolution practice photographs in place of the declined montage crops; I-58 stays open.",
          f"- {len(a109)} C10.9 Unit 5 narrative-speaking photographs (AI-generated, fictional people and situations; not student records or evidence), 1672 × 941: {sum(1 for r in a109 if r['layout'] == 'hero')} hero openings, {sum(1 for r in a109 if r['layout'] != 'hero')} practice images; the three earlier Unit 5 scenes are kept.",
          f"- {len(a1010)} C10.10 Unit 6 persuasive-speaking openings (AI-generated, fictional; pictured documents are not evidence, and the fallacies scene is not an actual advertisement), 1672 × 941 heroes; {sum(1 for r in P1010['placements'] if r.get('review_gate'))} held for instructor review (persuasive slides: embedded English text).",
          f"- {len(a1011)} C10.11 Extended Learning practice illustrations (AI-generated, fictional people and settings; no character identity; a pictured cup, gesture or posture is not a requirement), 1280 × 960 inline images on practice cards that had none. Extended Learning stays optional, in catalog order.",
          f"- Instructional diagrams and comparisons kept: {sum(1 for r in rows if r['kind'] in ('diagram', 'comparison'))} (none replaced).",
          f"- Held C9 originals (not in `site/`): {len(PL['held'])}; corrected versions placed for {len(fixed)}.", "",
          "## Image performance", "",
          f"- C9 scenes: {sum(r['bytes'] for r in scenes) / 1024:,.0f} KB for {len(scenes)} WebP files (largest {max(r['bytes'] for r in scenes) / 1024:,.0f} KB; full-resolution 1672 × 941 at about 160–270 KB; the C9 small crops were replaced by C10.6 openings and archived). The 42 MB of original PNGs stay in the handoff archive, not in `site/` or the repository.",
          f"- C9.1: {sum(r['bytes'] for r in s91) / 1024:,.0f} KB for {len(s91)} Unit 3 WebP files (1600 × 900); {sum(r['bytes'] for r in i91) / 1024:,.0f} KB for the {2 * len(i91)} infographic SVGs (two embed the C9 scene photo as a JPEG, about 200 and 280 KB each).",
          f"- C10.6: {sum(r['bytes'] for r in o106) / 1024:,.0f} KB for {len(o106)} WebP files (1600 × 900; largest {max([r['bytes'] for r in o106] or [0]) / 1024:,.0f} KB). The PNG masters stay in the handoff archive.",
          f"- C10.7: {sum(r['bytes'] for r in a107) / 1024:,.0f} KB for {len(a107)} WebP files (1600 × 900). The PNG masters stay in the handoff archive.",
          "- Images load lazily (`loading=\"lazy\"`, `decoding=\"async\"`), so a lesson loads only the visible card's picture; width and height are declared, so the page never jumps or stretches a small image (tested).",
          "- Production: draft lessons' media folders, scenes included, are left out of the deploy artifact (tested: 404).",
          f"- All lesson visuals in `site/media/learn/`: {sum(r['bytes'] for r in rows) / 1024 / 1024:.1f} MB.", "",
          "## Lessons by unit", "", "| Unit | Lesson | New artwork (C9, C9.1, C10.5, C10.6, C10.7, C10.8) | Diagrams and comparisons kept | Other visuals | Needs more imagery |", "| --- | --- | --- | --- | --- | --- |"]
    for L in sorted(LS, key=lambda L: (str(L["alignment"].get("unit") or "9"), L["id"])):
        rs = by.get(L["id"], []); sc = [r for r in rs if r["kind"] in NEW]; dg = [r for r in rs if r["kind"] in ("diagram", "comparison")]; ot = [r for r in rs if r not in sc and r not in dg]
        need = "yes: no visual" if not rs else "opening scene" if not any(r["kind"] in ("scene (C9)", "scene (C9.1, draft)", "opening (C10.6, draft)", "artwork (C10.7, draft)", "artwork (C10.8, draft)", "illustration") for r in rs) else "—"
        md.append(f"| {L['alignment'].get('unit') or 'Ext.'} | `{L['id']}` | {', '.join(r['card'] + (' (hero, C10.6 draft)' if r['kind'] == 'opening (C10.6, draft)' else (' (hero, C10.7 draft)' if r['layout'] == 'hero' else ' (C10.7 draft)') if r['kind'] == 'artwork (C10.7, draft)' else (' (hero, C10.8 draft)' if r['layout'] == 'hero' else ' (C10.8 draft)') if r['kind'] == 'artwork (C10.8, draft)' else ' (infographic)' if r['kind'] == 'infographic (C9.1)' else ' (hero, C9.1 draft)' if r['kind'] == 'scene (C9.1, draft)' else ' (hero)' if r['layout'] == 'hero' else ' (small)' if r['size'] else '') for r in sc) or '—'} | {len(dg)} | {len(ot)} | {need} |")
    md += ["", "## Held or not used (reasons)", ""] + [f"- `{h['asset']}`: {h['reason']}" + (f" **C9.1: a corrected bilingual version is on {fixed[h['asset'].split('/')[-1]]}.**" if h['asset'].split('/')[-1] in fixed else "") for h in PL["held"]]
    md += [f"- C9.1 corrected `{h['replaces_held_asset']}` → {h['lesson']} {h['card']}: {h['reason']}" for h in P91["held"]]
    md += [f"- C9.1 Unit 3 alternate `{a}`: held in the handoff (not requested)." for a in P91U3["alternates"]]
    md += ["", "## Images requiring localization or academic correction", "",
           "- The six original Unit 1 infographics (English text baked in) stay out of `site/`. C9.1 replaced them with corrected English and Spanish SVGs (simultaneous transactional exchange, accommodation-aware gaze and posture, no phones, no promise that nerves disappear). Spanish needs Mr. Bennett's review; two layout defects and one wording point are open (I-50).",
           "- The C9.1 Unit 3 illustrations show fictional portraits, murals, photographs and maps: their captions say they are illustrations, not historical sources.",
           "- The Unit 6 evidence-visuals scene shows a generated bar chart: its caption says it is illustrative, not data, and asks what it would need to count as evidence.",
           "- The Unit 4 food and hot-water scenes carry a safety caption (illustration only; teacher approval, allergy and hygiene precautions; no hot water).", "",
           "## Recommended future illustrations and video demonstrations", "", "| Unit | Illustrations | Video demonstrations (scripts only until approved) |", "| --- | --- | --- |"]
    md += [f"| {k if k != 'x' else 'Extended'} | {v[0]} | {v[1]} |" for k, v in RECS.items()]
    md += ["", "Target (Mr. Bennett): about ten genuinely new instructional pictures per core unit, plus Extended Learning. Now (C9 scenes + C9.1): " + ", ".join(f"Unit {u} {sum(1 for r in rows if r['kind'] in NEW and r['unit'] == u)}" for u in range(1, 7)) + ". New packages add rows to a placement file (`docs/learn/visuals/c9-placements.json` is the model) and run `tests/tools/visual-place.py`; no renderer change is needed.", ""]
    return buf.getvalue(), "\n".join(md)


if __name__ == "__main__":
    c, m = render()
    if "--check" in sys.argv:
        bad = [p for p, t in [(OUT_CSV, c), (OUT_MD, m)] if not os.path.exists(p) or open(p, encoding="utf8").read() != t]
        print("up to date" if not bad else "out of date: " + ", ".join(os.path.relpath(p, ROOT) for p in bad)); sys.exit(1 if bad else 0)
    open(OUT_CSV, "w", encoding="utf8").write(c); open(OUT_MD, "w", encoding="utf8").write(m)
    print(f"wrote {os.path.relpath(OUT_CSV, ROOT)} and {os.path.relpath(OUT_MD, ROOT)}")
