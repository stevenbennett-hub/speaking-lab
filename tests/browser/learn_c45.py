# Browser checks for C4/C5 (Units 3 and 4, drafts) and the C3 review corrections: every Unit 3 and Unit 4 diagram in
# English and Spanish (loads, large at MacBook size, aspect ratio kept, Enlarge by keyboard, Esc returns focus), every
# lesson's print view, Guided Learning on a Unit 3 and a Unit 4 class (light and dark), the corrected Unit 2 outline
# diagram, the rewritten Unit 2 checks in a shared class, a folded day (spring odd) and the student site (no drafts).
#   python3 tests/browser/learn_c45.py [screenshot-folder]      starts its own static server for site/
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c45-")
os.makedirs(SH, exist_ok=True)
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
console.log(JSON.stringify({ fe: keyDates('fall','even'), so: keyDates('spring','odd') }));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
M = json.load(open(os.path.join(SITE, "data/learn/index.json")))
# Updated (C6/C7): every Unit 3-6 lesson from C4-C7 (the earlier C1.2 Unit 6 lessons have their own suites). EXPECT = diagrams
# shown on the high school path (college-only diagrams appear only for college).
U34 = [(p["lesson"], p["key"]) for p in M["placements"] if p["lesson"][:3] in ("u3-", "u4-", "u5-", "u6-") and p["lesson"] not in ("u6-ethos-pathos-logos", "u6-understanding-persuasion")]
# Updated (C9): opening scenes (scene-*.webp) are counted in learn_c9.py; these checks are about the diagrams.
# Updated (C10.7R, Nov 27): the C10.7R Unit 3 photographs are not diagrams either.
# Updated (C10.7): Unit 3 cinematic artwork (c107-unit3-placements.json) is not a diagram either (checked in learn_c107.py).
# Updated (C10.9, Nov 27): the C10.9 Unit 5 and C10.10 Unit 6 photographs are not diagrams either.
# Updated (C10.8): Unit 4 photographs (c108-unit4-placements.json) likewise (checked in learn_c108.py).
C107 = {r["new_image"]["src"] for f in ("c107-unit3", "c108-unit4", "c108r-unit4", "c107r-unit3", "c109-unit5", "c1010-unit6") for r in json.load(open(os.path.join(ROOT, f"docs/learn/visuals/{f}-placements.json")))["placements"]}
# Updated Nov 28, 2026 (class meeting redesign): the meeting's card is .cm-card (was .gl-stage), the one Continue is .cm-next,
# and SLGuided.goStage(id) opens a stage's first screen (SLGuided.go now takes a screen index).
def notdiagram(src): return "/scene-" in str(src) or (isinstance(src, str) and src in C107)
EXPECT = {l: sum(1 for c in json.load(open(os.path.join(SITE, "data/learn", l + ".json")))["cards"] if c.get("image") and c.get("path") != "col" and not notdiagram(c["image"]["src"])) for l, _ in U34}

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, day, preview=True, lang="en", theme="light", vw=1440, vh=780, group="even"):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh})
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','hs'); localStorage.setItem('{pre}speakup-group','{group}'); localStorage.setItem('{pre}speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time=f"{day}T09:00:00-06:00")
    return c, pg
def go(pg, hash="#/today", wait=".cm-card"):
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(wait, timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(500)
def shot(pg, name, sel=None):
    pg.add_style_tag(content="header{position:static!important}")
    (pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png")) if sel else pg.screenshot(path=os.path.join(SH, name + ".png")))
def stages(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().stages : null") or []
def to_stage(pg, kind):
    sid = pg.evaluate(f"SLGuided.state().stages.find(s => s === '{kind}' || s.startsWith('{kind}'))")
    pg.evaluate(f"SLGuided.goStage({json.dumps(sid)})"); pg.wait_for_timeout(350)
IMG = """(() => { const i = [...document.querySelectorAll('.lr-card figure:not(.lr-figure--scene) img.lr-img')].find(x => x.offsetParent);
  if (!i) return null; const b = i.getBoundingClientRect();
  return { src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, w: Math.round(b.width), h: Math.round(b.height),
    ratio: +((b.width - 18) / (b.height - 18)).toFixed(3), nat: +(i.naturalWidth / i.naturalHeight).toFixed(3), alt: i.alt }; })()"""
def diagrams(pg, scope):
    """Continue through every card, collecting each visible diagram once."""
    seen = []
    for _ in range(16):
        m = pg.evaluate(IMG)
        if m and m["src"] not in [s["src"] for s in seen]:
            btn = pg.locator(f"{scope} .lr-card [data-lr-zoom]")
            m["zoomBtn"] = btn.count() == 1
            if m["zoomBtn"]:
                btn.focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(250)
                m["dialog"] = pg.evaluate("(() => { const d = document.querySelector('dialog.lr-zoomdlg'); return !!(d && d.open && d.contains(document.activeElement)); })()")
                pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
                m["back"] = pg.locator("dialog.lr-zoomdlg").count() == 0 and pg.evaluate("document.activeElement.hasAttribute('data-lr-zoom')")
            seen.append(m)
        nx = pg.locator(".cm-next") if scope == ".cm-card" else pg.locator(f"{scope} .lr-next")
        if not nx.count() or nx.is_disabled(): break
        nx.click(); pg.wait_for_timeout(150)
    return seen

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. Every Unit 3 and Unit 4 diagram, English and Spanish (lesson pages, as Mr. Bennett reviews them in the preview).
    for lang in ["en", "es"]:
        c, pg = ctx(b, DATES["fe"]["w06d1"], lang=lang)
        for lesson, key in U34:
            go(pg, f"#/concept/{lesson}@{key}", "#lr-root .lr-card"); ds = diagrams(pg, "#lr-root")
            good = [d for d in ds if d["loaded"] and d["src"].endswith(f".{lang}.svg") and d["w"] >= 640 and abs(d["ratio"] - d["nat"]) < 0.02]
            ok(f"{lesson} ({lang}): its {EXPECT[lesson]} diagram(s) load in {lang}, at least 640 px wide on a MacBook window, ratio kept", len(ds) == EXPECT[lesson] and len(good) == EXPECT[lesson], ds)
            ok(f"{lesson} ({lang}): Enlarge opens by keyboard with focus inside; Esc closes and returns focus", all(d.get("zoomBtn") and d.get("dialog") and d.get("back") for d in ds), ds)
        ok(f"no page errors ({lang})", not pg._errs, pg._errs[:2])
        c.close()

    # 2. Print: every Unit 3 and Unit 4 lesson prints both diagrams, loaded, with no Enlarge button.
    c, pg = ctx(b, DATES["fe"]["w06d1"])
    bad = []
    for lesson, key in U34:
        pg.emulate_media(media="screen"); go(pg, f"#/concept/{lesson}@{key}/print", ".lr-print"); pg.emulate_media(media="print")
        pr = pg.evaluate("(() => { const im = [...document.querySelectorAll('.lr-print figure:not(.lr-figure--scene) img.lr-img')]; return { n: im.length, loaded: im.every(i => i.complete && i.naturalWidth > 0), zoom: [...document.querySelectorAll('[data-lr-zoom]')].filter(e => e.offsetParent).length, maxh: Math.max(...im.map(i => i.getBoundingClientRect().height)) }; })()")
        if not (pr["n"] == EXPECT[lesson] and pr["loaded"] and pr["zoom"] == 0 and pr["maxh"] <= 3.2 * 96 + 2): bad.append((lesson, pr))
        if lesson == "u4-step-visuals": pg.pdf(path=os.path.join(SH, "c45-print-u4-step-visuals.pdf"), format="Letter")
    ok(f"print: all {len(U34)} Unit 3–6 lessons print their diagrams, loaded, no Enlarge button, at most 3.2 inches tall", not bad, bad)
    c.close()

    # 3. Guided Learning screenshots: a Unit 3 class and a Unit 4 class, English and Spanish, light and dark.
    for (key, lesson, lang, theme, name) in [("w06d3", "u3-roots-achievements", "en", "light", "c45-01-u3-guided-en-light"), ("w06d3", "u3-roots-achievements", "es", "dark", "c45-02-u3-guided-es-dark"),
                                            ("w09d4", "u4-step-visuals", "es", "light", "c45-03-u4-guided-es-light"), ("w09d4", "u4-step-visuals", "en", "dark", "c45-04-u4-guided-en-dark"),
                                            ("w11d3", "u5-narrative-arc", "es", "light", "c67-01-u5-guided-es-light"), ("w11d3", "u5-narrative-arc", "en", "dark", "c67-02-u5-guided-en-dark"),
                                            ("w14d2", "u6-fallacies-ads", "en", "light", "c67-03-u6-guided-en-light"), ("w14d2", "u6-fallacies-ads", "es", "dark", "c67-04-u6-guided-es-dark")]:
        c, pg = ctx(b, DATES["fe"][key], lang=lang, theme=theme); go(pg)
        ok(f"{key} ({lang}, {theme}): Guided Learning has the {lesson} step", any(s.startswith(f"concept:{lesson}@{key}") for s in stages(pg)), stages(pg))
        to_stage(pg, f"concept:{lesson}")
        for _ in range(8):
            if pg.locator(".cm-card .lr-card figure:not(.lr-figure--scene) img.lr-img").count(): break
            pg.locator(".cm-next").click(); pg.wait_for_timeout(150)
        m = pg.evaluate(IMG)
        ok(f"{key} ({lang}, {theme}): the diagram shows in Guided Learning, large, ratio kept", m and m["loaded"] and m["src"].endswith(f".{lang}.svg") and m["w"] >= 640 and abs(m["ratio"] - m["nat"]) < 0.02, m)
        shot(pg, name, ".cm-card"); c.close()

    # 4. The corrected Unit 2 outline diagram (C3 review), English and Spanish.
    for lang in ["en", "es"]:
        c, pg = ctx(b, DATES["fe"]["w05d2"], lang=lang); go(pg, "#/concept/u2-speech-outlines@w05d2", "#lr-root .lr-card"); ds = diagrams(pg, "#lr-root")
        first = ds[0] if ds else {}
        ok(f"u2 outline diagram ({lang}): the corrected file loads, large, ratio kept", first.get("loaded") and first["src"].endswith(f"concept-1.{lang}.svg") and first["w"] >= 640 and abs(first["ratio"] - first["nat"]) < 0.02, first)
        a = first.get("alt", "")
        ok(f"u2 outline diagram ({lang}): alt text names the thesis as the central idea", ("central idea" if lang == "en" else "idea central") in a, a)
        go(pg, "#/concept/u2-speech-outlines@w05d2/print", ".lr-print"); shot(pg, f"c45-05-u2-outline-{lang}", ".lr-print figure"); c.close()

    # 5. Rewritten Unit 2 checks in a shared class (fall even Sep 1: w03d1, w03d2, w03d3): two different questions.
    c, pg = ctx(b, DATES["fe"]["w03d1"]); go(pg)
    qs = []  # Updated Nov 28: each lesson's Check the Goal is its own screen
    for k in ("w03d1", "w03d2"):
        pg.evaluate(f"SLGuided.goStage('check:{k}')"); pg.wait_for_timeout(300); qs += pg.locator(".cm-card fieldset legend").all_inner_texts()
    ok("shared class: two day-specific Unit 2 questions (no shared stem)", len(qs) == 2 and len(set(qs)) == 2 and any("audience" in q for q in qs), qs)
    shot(pg, "c45-06-u2-checks", ".cm-card"); c.close()

    # 6. A folded day: spring odd meets w06d1–w06d3 on Feb 8; w06d4 and w06d5 (and their lessons) are not shown (I-34).
    c, pg = ctx(b, DATES["so"]["w06d1"], group="odd"); go(pg)
    st = stages(pg)
    ok("spring odd Feb 8: three Unit 3 concept steps; the folded w06d4/w06d5 lessons are absent, as reported", [s.split("@")[1].split(":")[0] if "@" in s else s for s in st if s.startswith("concept:")] == ["w06d1", "w06d2", "w06d3"], st)
    c.close()

    # 7. Student site: no Unit 3 or Unit 4 drafts.
    c, pg = ctx(b, DATES["fe"]["w06d3"], preview=False); go(pg)
    ok("student site (w06d3): no draft concept step or check", not [s for s in stages(pg) if s.startswith("concept:") or s == "objcheck"], stages(pg))
    go(pg, "#/concept/u3-roots-achievements@w06d3", "#sl2")
    ok("student site: a draft lesson page says Coming soon, with no cards", "Coming soon" in pg.inner_text("body") and pg.locator(".lr-card").count() == 0)
    c.close()
    b.close()
print("\n".join(R)); n = sum(r.startswith("PASS") for r in R); print(f"\n{n}/{len(R)} passed. Screenshots: {SH}")
sys.exit(0 if n == len(R) else 1)
