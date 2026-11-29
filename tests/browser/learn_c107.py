# C10.7 (Nov 26, 2026): the Unit 3 cinematic artwork in the review build.
#   python3 tests/browser/learn_c107.py [SHOTS_DIR]
# Builds a review site, serves it with tools/review/serve.pl and opens every C10.7 placement with the Review Hub's persona settings: English (light, high school and college), Spanish (dark) and 200% zoom. Steps to the card with Continue and checks
# the image loads at 1600 x 900, the right language's alt text and visible caption (historical disclaimers), hero first on
# intro cards, no sideways scrolling. Also: the college-only c08 image never shows on the high school pathway, the held
# timeline card (c07) has no image. No page errors. (Print is checked in tests/learn-c107.test.mjs.)
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c107shots-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c107site-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
S = json.load(open(f"{ROOT}/docs/learn/visuals/c107-unit3-placements.json"))["placements"]
# Updated (C10.7R, Nov 27): the current Unit 3 set is the C10.7 rows still in place plus C10.7R's three placed rows (two
# C10.7 openings were superseded and archived; c07, whose timeline is still held, now has C10.7R's rehearsal photograph).
# Each image is checked at its own delivered size. C10.7R's true-stories alternative is held: the C10.7 opening stays.
R7 = json.load(open(f"{ROOT}/docs/learn/visuals/c107r-unit3-placements.json"))["placements"]
P = sorted([r for r in S if not r.get("review_gate") and not r.get("superseded")] + [r for r in R7 if not r.get("review_gate")], key=lambda r: (r["lesson"], r["card"]))  # card order: a lesson resumes at its last card
HELD = [r for r in S if r.get("review_gate")]; HELD_R = [r for r in R7 if r.get("review_gate")]
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
ACCESS = json.load(open(f"{ROOT}/site/data/access.json"))
INFO = """i => { const art = i.closest('article'), f = i.closest('figure'), cap = f.querySelector('.lr-cap');
  return { w: i.naturalWidth, h: i.naturalHeight, first: art.firstElementChild === f, alt: i.alt, cap: cap && cap.textContent,
           capVisible: !!(cap && cap.offsetParent), over: document.documentElement.scrollWidth - innerWidth, fits: i.getBoundingClientRect().width <= innerWidth } }"""

def setup(c, who):
    # The same preview settings the Review Hub's personas store (slpreview:), set before the page loads.
    path, lang = ("col" if who == "col" else "hs"), ("es" if who == "es" else "en")
    c.add_init_script("".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in
        {"speakup-path": path, "speakup-level": path, "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}.items())
        # College pathway: the access hash the site already publishes (as learn_l5/l6 do); no code is typed or stored in a file.
        + (f"localStorage.setItem('slpreview:speakup-col-ok','{ACCESS['college']['codeHash']}');" if who == "col" else ""))

def open_lesson(pg, who, lesson):
    pg.goto(B + f"index.html#/concept/{lesson}"); pg.wait_for_selector("[data-lr-lesson]"); pg.wait_for_timeout(200)

def to_card(pg, card):
    for _ in range(12):
        if pg.locator(f'article[data-lr-card="{card}"]').count(): return True
        nxt = pg.locator(".lr-next")
        if not nxt.count() or nxt.is_disabled(): return False
        nxt.click(); pg.wait_for_timeout(150)
    return False

MODES = [("en-light", "hs", dict(viewport={"width": 1280, "height": 900}, color_scheme="light")),
         ("col-light", "col", dict(viewport={"width": 1280, "height": 900}, color_scheme="light")),
         ("es-dark", "es", dict(viewport={"width": 1280, "height": 900}, color_scheme="dark")),
         ("en-zoom200", "hs", dict(viewport={"width": 640, "height": 450}, device_scale_factor=2, color_scheme="light"))]
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for mode, who, opts in MODES:
        c = b.new_context(**opts); setup(c, who); pg = c.new_page(); pg.set_default_timeout(15000)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        lang = "es" if who == "es" else "en"; bad = []; seen = 0
        for r in P:
            open_lesson(pg, who, r["lesson"]); found = to_card(pg, r["card"])
            college_only = r["card"] == "c08"
            if college_only and who != "col":
                if found or pg.locator(f'img[src="{r["new_image"]["src"]}"]').count(): bad.append(f"{r['lesson']} c08 shows outside the college pathway")
                continue
            if not found: bad.append(f"{r['lesson']} {r['card']}: card not reached"); continue
            img = pg.locator(f'article[data-lr-card="{r["card"]}"] img[src="{r["new_image"]["src"]}"]')
            if img.count() != 1: bad.append(f"{r['lesson']} {r['card']}: image missing"); continue
            img.scroll_into_view_if_needed(); pg.wait_for_function("i => i.complete && i.naturalWidth > 0", arg=img.element_handle())
            m = pg.evaluate(INFO, img.element_handle()); seen += 1
            ni = r["new_image"]
            if (m["w"], m["h"], m["alt"], m["cap"]) != (ni["width"], ni["height"], ni["alt"][lang], ni["caption"][lang]) or not m["capVisible"]: bad.append(f"{r['lesson']} {r['card']}: {m}")
            if ni["layout"] == "hero" and not m["first"]: bad.append(f"{r['lesson']} {r['card']}: hero not first")
            if m["over"] > 1 or not m["fits"]: bad.append(f"{r['lesson']} {r['card']}: sideways scroll {m['over']}")
            if r["card"] in ("c01", "c08", "c09") and r["lesson"] in ("u3-roots-achievements", "u3-speech-openings-closings"):
                pg.locator(f'article[data-lr-card="{r["card"]}"]').screenshot(path=f"{SH}/{mode}-{r['lesson']}-{r['card']}.png")
        want = 10 if who == "col" else 9  # Updated (C10.7R): 9 − 2 superseded + 3 C10.7R on college; c08 is college-only
        ok(f"{mode}: {want} Unit 3 images (C10.7 + C10.7R) load at full size with {lang} alt and visible caption, heroes first, no sideways scroll" + ("" if who == "col" else "; college-only c08 hidden"), not bad and seen == want, (seen, bad[:3]))
        if mode == "en-light":
            h = HELD[0]; open_lesson(pg, who, h["lesson"]); to_card(pg, h["card"])
            # The c07 card itself was checked above (C10.7R photograph). The lesson resumes at its last card, so walk to the end.
            to_card(pg, "c99")
            ok("held timeline: never shown anywhere in the lesson (c07 shows C10.7R's rehearsal photograph, checked above)", "c107-connecting-points" not in pg.content())
            hr = HELD_R[0]; open_lesson(pg, who, hr["lesson"]); to_card(pg, hr["card"])
            ok("held C10.7R true-stories alternative: the card keeps its C10.7 opening", pg.locator(f'article[data-lr-card="{hr["card"]}"] img[src="{hr["previous_image"]["src"]}"]').count() == 1 and hr["new_image"]["src"] not in pg.content())
        c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
