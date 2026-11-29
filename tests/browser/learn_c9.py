# Browser checks for C9 (visual integration, Nov 25, 2026): the 21 placed scenes (hero opening cards, small contextual
# images, practice and concept cards), proportions, no upscaling, image-first order, dark mode, 200% zoom, print, Guided
# Learning, the student site and the production artifact; before/after screenshots against the C8 commit (0f7b626).
#   python3 tests/browser/learn_c9.py [screenshot-folder]      starts its own static servers
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver, shutil
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c9-")
os.makedirs(SH, exist_ok=True)
PL = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c9-placements.json")))["placements"]
# Updated (C10.6): a C9 row marked "superseded" was replaced by a full-resolution opening (c106-unit2-placements.json); the
# card is checked against that replacement (file, hero layout, alt text, caption) instead of the archived small crop.
_R = {r["replaces"]["src"]: r for r in json.load(open(os.path.join(ROOT, "docs/learn/visuals/c106-unit2-placements.json")))["placements"] if r.get("replaces")}
PL = [dict(_R[r["file"]], layout="hero") if r.get("superseded") else r for r in PL]
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", "import { keyDates } from './tests/tools/learn-lib.mjs'; console.log(JSON.stringify({ fe: keyDates('fall','even') }));"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

TMP = tempfile.mkdtemp(prefix="c9-")
BEFORE = os.path.join(TMP, "before")   # the C8 commit, for before/after screenshots
os.makedirs(BEFORE); subprocess.run(f"git archive 0f7b626 site | tar -x -C {BEFORE}", shell=True, cwd=ROOT, check=True)
ART = os.path.join(TMP, "_site"); subprocess.run(["node", "tests/tools/learn-prod-filter.mjs", "site", ART], cwd=ROOT, check=True, capture_output=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
# Updated Nov 28, 2026 (class meeting redesign): the meeting's card is .cm-card (was .gl-stage), the one Continue is .cm-next,
# and SLGuided.goStage(id) opens a stage's first screen (SLGuided.go now takes a screen index).
def serve(d):
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}/index.html"
BASE, OLD, PROD = serve(SITE), serve(os.path.join(BEFORE, "site")), serve(ART)
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({str(extra)[:300]})" if extra else ""))

def ctx(b, lang="en", theme="light", vw=1440, vh=780, preview=True, base=BASE, scale=1, day="2026-11-25", group=None):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('speakup-theme','{theme}');localStorage.setItem('{pre}speakup-theme','{theme}');localStorage.setItem('{pre}speakup-path','hs');localStorage.setItem('{pre}speakup-level','hs');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if group: init += f"localStorage.setItem('{pre}speakup-group','{group}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []; pg._bytes = 0
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time=f"{day}T09:00:00-06:00"); pg._base = base
    return c, pg
def go(pg, hash, wait="#lr-root .lr-card"):
    pg.goto(pg._base + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(wait, timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(500)
def to_card(pg, card):
    i = int(card[1:]) - 1
    btn = pg.locator(f"#lr-root .lr-dot[data-lr-go='{i}']")
    if btn.count(): btn.click(); pg.wait_for_timeout(300)
    try: pg.wait_for_function("(() => { const i = document.querySelector('.lr-card img.lr-img'); return !i || (i.complete && i.naturalWidth > 0); })()", timeout=5000)
    except Exception: pass
def shot(pg, name, sel="#lr-root .lr-card"):
    pg.add_style_tag(content="header{position:static!important}")
    try: pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png"))
    except Exception: pg.screenshot(path=os.path.join(SH, name + ".png"))
FIG = """(() => { const card = document.querySelector('#lr-root .lr-card'); if (!card) return null; const f = card.querySelector('figure'), i = f && f.querySelector('img.lr-img');
  if (!i) return { none: true }; const b = i.getBoundingClientRect(), h = card.querySelector('h2');
  return { src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, nw: i.naturalWidth, nh: i.naturalHeight, w: Math.round(b.width), h: Math.round(b.height),
    attrW: +i.getAttribute('width'), attrH: +i.getAttribute('height'), alt: i.alt, cls: f.className, first: !!(h && (f.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)),
    zoom: f.querySelectorAll('[data-lr-zoom]').length, cap: (f.querySelector('.lr-cap') || {}).innerText || '', lazy: i.loading, hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; })()"""

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. Every placement, English and Spanish: loads, right size and proportions, never stretched, hero first, no Enlarge.
    for lang in ["en", "es"]:
        c, pg = ctx(b, lang=lang); bad = []
        for row in PL:
            go(pg, f"#/concept/{row['lesson']}"); to_card(pg, row["card"]); m = pg.evaluate(FIG) or {}
            good = m.get("loaded") and m["src"] == row["file"] and (m["nw"], m["nh"]) == (m["attrW"], m["attrH"]) and abs(m["w"] / m["h"] - m["nw"] / m["nh"]) < 0.02 \
                and m["w"] <= m["nw"] and m["alt"] == row["alt"][lang] and m["zoom"] == 0 and m["lazy"] == "lazy" and not m["hscroll"] \
                and (m["first"] if row["layout"] == "hero" else not m["first"]) and (m["w"] >= 700 if row["layout"] == "hero" else True) \
                and (("lr-figure--small" in m["cls"] and m["w"] <= 551) if row.get("size") else True) and ((row["caption"][lang] in m["cap"]) if row.get("caption") else True)
            if not good: bad.append((row["lesson"], row["card"], m))
        ok(f"all {len(PL)} scenes ({lang}): load, keep proportions, never upscaled, alt text, hero first and large, small at its own size, captions, no Enlarge", not bad, bad[:3])
        ok(f"no page errors ({lang})", not pg._errs, pg._errs[:2]); c.close()

    # 2. Diagrams keep Enlarge next to a scene (a lesson with both).
    c, pg = ctx(b); go(pg, "#/concept/u2-audience-analysis"); to_card(pg, "c03")
    ok("u2-audience-analysis c03: the diagram still has Enlarge (scenes don't replace diagrams)", pg.locator("#lr-root .lr-card [data-lr-zoom]").count() == 1); c.close()

    # 3. Before/after (C8 → C9), every core unit and Extended Learning, English, light.
    REP = [("u1", "u1-speech-anxiety", "c01"), ("u2", "u2-audience-analysis", "c01"), ("u3", "u3-true-stories", "c03"), ("u4", "u4-concrete-directions", "c01"),
           ("u5", "u5-stories-attention", "c01"), ("u6", "u6-claim-arguments", "c01"), ("x", "x-occasion-toast", "c01")]
    for u, lesson, card in REP:
        for tag, base in [("before", OLD), ("after", BASE)]:
            c, pg = ctx(b, base=base); go(pg, f"#/concept/{lesson}"); to_card(pg, card); shot(pg, f"c9-{u}-{tag}-{lesson}-{card}"); c.close()
    # 4. Representative screenshots: every unit and Extended Learning, English light and Spanish dark (and the reverse for two).
    for u, lesson, card in REP + [("u5", "u5-narrative-rehearsal", "c07"), ("u6", "u6-persuasive-slides", "c04"), ("u2", "u2-oral-citations", "c01")]:
        for lang, theme in [("en", "light"), ("es", "dark")] + ([("en", "dark"), ("es", "light")] if u in ("u1", "u4") else []):
            c, pg = ctx(b, lang=lang, theme=theme); go(pg, f"#/concept/{lesson}"); to_card(pg, card); shot(pg, f"c9-rep-{u}-{lesson}-{card}-{lang}-{theme}"); c.close()

    # 5. 200% zoom on a MacBook window: no sideways scroll; hero and small images fit and keep proportions.
    c, pg = ctx(b, vw=720, vh=450, scale=2); bad = []
    for row in PL:
        go(pg, f"#/concept/{row['lesson']}"); to_card(pg, row["card"]); m = pg.evaluate(FIG) or {}
        if not (m.get("loaded") and not m["hscroll"] and m["w"] <= 720 and abs(m["w"] / m["h"] - m["nw"] / m["nh"]) < 0.02 and m["w"] <= m["nw"]): bad.append((row["lesson"], m))
    ok("200% zoom: every scene fits the width, keeps its proportions and is never upscaled", not bad, bad[:3])
    go(pg, "#/concept/u6-debatable-question"); shot(pg, "c9-zoom200-u6-hero"); c.close()

    # 6. Print: every lesson with a scene prints it (loaded, at most 2.6 inches tall), with no Enlarge button.
    c, pg = ctx(b); bad = []
    for lesson in sorted({r["lesson"] for r in PL}):
        pg.emulate_media(media="screen"); go(pg, f"#/concept/{lesson}/print", ".lr-print"); pg.emulate_media(media="print")
        m = pg.evaluate("(() => { const s = [...document.querySelectorAll('.lr-print .lr-figure--scene img')]; return { n: s.length, ok: s.every(i => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height <= 2.6 * 96 + 2), zoom: [...document.querySelectorAll('[data-lr-zoom]')].filter(e => e.offsetParent).length }; })()")
        # Updated (C10.8): a lesson that also received a C10.8 photograph on another card prints that scene too.
        # Updated (C10.8R): count the photographs currently on the lesson (C10.8 rows still in place + C10.8R rows).
        # Updated (C10.9, Nov 27): Unit 5 lessons with a C9 scene may also carry C10.9 photographs; count them too.
        want = 1 + sum(1 for f in ("c108-unit4", "c108r-unit4", "c109-unit5", "c1010-unit6") for r in json.load(open(os.path.join(ROOT, f"docs/learn/visuals/{f}-placements.json")))["placements"] if r["lesson"] == lesson and not r.get("review_gate") and not r.get("superseded"))
        if not (m["n"] == want and m["ok"] and m["zoom"] == 0): bad.append((lesson, m))
        if lesson == "u4-concrete-directions": pg.pdf(path=os.path.join(SH, "c9-print-u4-concrete-directions.pdf"), format="Letter")
    ok("print: each of the 21 lessons prints its scene, loaded and at most 2.6 inches tall, no Enlarge", not bad, bad[:3]); c.close()

    # 7. Guided Learning (Today's Lesson): the opening scene appears inside the concept step.
    c, pg = ctx(b, day=DATES["fe"]["w01d4"], group="even"); go(pg, "#/today", ".cm-card")
    i = pg.evaluate("SLGuided.state().stages.find(s => s.startsWith('concept:u1-speech-anxiety'))"); pg.evaluate(f"SLGuided.goStage({json.dumps(i)})"); pg.wait_for_timeout(600)
    m = pg.evaluate(FIG.replace("#lr-root .lr-card", ".cm-card .lr-card"))
    ok("Guided Learning (fall even, first week): the Speech Anxiety opening scene leads the concept step", m and m.get("src", "").endswith("scene-nervous-student.webp") and m.get("first"), m)
    shot(pg, "c9-guided-u1-speech-anxiety", ".cm-card"); c.close()

    # 8. Students and production: drafts (and their scenes) stay out.
    c, pg = ctx(b, preview=False); go(pg, "#/concept/u5-stories-attention", "#lr-root .lr-msg")
    ok("student site: the draft lesson (with its scene) says Coming soon", "Coming soon" in pg.inner_text("#sl2-main") and pg.locator("img.lr-img").count() == 0); c.close()
    c, pg = ctx(b, preview=False, base=PROD); go(pg, "#/today", "#sl2-main")
    st = pg.evaluate("Promise.all(%s.map(u => fetch(u).then(r => r.status)))" % json.dumps([r["file"] for r in PL]))
    ok("production artifact: none of the 21 scene files is published (404) while their lessons are drafts", st == [404] * len(PL), st); c.close()

    # 9. Load size: one lesson page's transferred images (lazy loading: only the visible card's images load).
    c, pg = ctx(b); tot = {"img": 0}
    pg.on("response", lambda r: tot.__setitem__("img", tot["img"] + (int(r.headers.get("content-length", "0")) if r.request.resource_type == "image" else 0)))
    go(pg, "#/concept/u1-speech-anxiety"); pg.wait_for_timeout(800)
    ok("load: the opening card of a lesson with a hero scene transfers under 400 KB of images", tot["img"] < 400_000, tot); c.close()
    b.close()

shutil.rmtree(TMP, ignore_errors=True)
print("\n".join(R))
n = sum(1 for r in R if r.startswith("PASS"))
print(f"\n{n}/{len(R)} passed. Screenshots: {SH}")
sys.exit(0 if n == len(R) else 1)
