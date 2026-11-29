#!/usr/bin/env python3
"""One-time, idempotent accessibility metadata for the C6/C7 (Units 5-6) diagrams (C6/C7 review, Mr. Bennett, Nov 25, 2026).

For every diagram card in the fourteen C6/C7 lessons, in both languages:
  * the <svg> root gets lang="en|es" and aria-labelledby="t d" (the convention of the Unit 2-4 diagrams);
  * <title> gets id="t", and a <desc id="d"> follows it, holding the card's alt text for that language
    (the lesson's alt text stays what screen readers hear in the lesson; <desc> serves the file opened on its own);
  * the three diagrams that all said "Compare storytelling choices" get distinct, instructional titles (visible heading,
    <title> and the start of the alt text), in English and Spanish;
  * a doubled final period in alt text (".." from the package's generator) becomes one period.
Nothing else in the drawings changes. Run with --dry to report; run without it to apply, then regenerate the
u5-/u6-visual-integrity.sha256 manifests. A second run changes nothing.
"""
import json, os, re, sys
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "site")
LESSONS = ["u5-stories-attention", "u5-choose-story", "u5-narrative-arc", "u5-vivid-details", "u5-narrative-rehearsal",
           "u6-debatable-question", "u6-claim-arguments", "u6-evidence-map", "u6-sound-reasoning", "u6-fallacies-ads",
           "u6-persuasive-slides", "u6-counterargument", "u6-persuasive-closing", "u6-persuasive-rehearsal"]
OLD = {"en": "Compare storytelling choices", "es": "Compara decisiones narrativas"}
TITLES = {
    "media/learn/u5-stories-attention/concept-2": {"en": "Events or a story with meaning", "es": "Sucesos o una historia con significado"},
    "media/learn/u5-vivid-details/concept-1": {"en": "Tell or show: details listeners can picture", "es": "Decir o mostrar: detalles que el público imagina"},
    "media/learn/u5-vivid-details/concept-2": {"en": "A detail that opens and closes the story", "es": "Un detalle que abre y cierra la historia"},
}
NOTE = ("C6/C7 review (directed by Mr. Bennett): diagram files carry lang, an SVG title id and a description (the card's alt text); "
        "distinct titles replace the repeated \"Compare storytelling choices\" (visible heading, SVG title, alt text); doubled final periods "
        "in alt text corrected. No other content change.")


def svg_fix(svg, lang, title, desc):
    out = svg
    if ' lang="' not in out.split(">", 1)[0]:
        out = out.replace('role="img"', f'role="img" lang="{lang}" aria-labelledby="t d"', 1)
    m = re.search(r'<title(?: id="t")?>([^<]*)</title>(?:<desc id="d">[^<]*</desc>)?', out)
    if not m:
        raise SystemExit("no <title>")
    old_title = m.group(1)
    t = escape(title or old_title, quote=False)
    out = out[:m.start()] + f'<title id="t">{t}</title><desc id="d">{escape(desc, quote=False)}</desc>' + out[m.end():]
    if title and old_title != title:
        out = out.replace(f">{escape(old_title, quote=False)}</text>", f">{t}</text>")
    return out


def main(dry):
    changed_files, changed_lessons = [], []
    for lid in LESSONS:
        p = os.path.join(SITE, "data/learn", lid + ".json")
        raw = open(p, encoding="utf8").read()
        L = json.loads(raw)
        for c in L["cards"]:
            im = c.get("image")
            if not im or not isinstance(im.get("src"), dict):  # C9: language-neutral scenes (one WebP) are not SVG diagrams
                continue
            base = im["src"]["en"].rsplit(".", 2)[0]
            new = TITLES.get(base)
            for lang in ("en", "es"):
                alt = re.sub(r"\.\.$", ".", im["alt"][lang])
                if new and alt.startswith(OLD[lang]):
                    alt = new[lang] + alt[len(OLD[lang]):]
                im["alt"][lang] = alt
                sp = os.path.join(SITE, im["src"][lang])
                svg = open(sp, encoding="utf8").read()
                out = svg_fix(svg, lang, new and new[lang], alt)
                if out != svg:
                    changed_files.append(im["src"][lang])
                    if not dry:
                        open(sp, "w", encoding="utf8").write(out)
        txt = json.dumps(L, ensure_ascii=False, indent=2) + "\n"
        if txt != raw:
            changed_lessons.append(lid)
            if not dry:
                v = L["version"].split(".")
                L["version"] = ".".join(v[:2] + [str(int(v[2]) + 1)])
                L["changes"].append({"version": L["version"], "date": "2026-11-25", "by": "Claude (directed by Mr. Bennett, Nov 25, 2026)", "note": NOTE})
                open(p, "w", encoding="utf8").write(json.dumps(L, ensure_ascii=False, indent=2) + "\n")
    print(f"{len(changed_files)} of 56 files would change." if dry else f"{len(changed_files)} of 56 files changed.")
    print(f"{len(changed_lessons)} lesson file(s) {'would change' if dry else 'changed'}: {', '.join(changed_lessons) or 'none'}")


if __name__ == "__main__":
    main("--dry" in sys.argv)
