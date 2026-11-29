# C10.8 (Nov 27, 2026): the Unit 4 demonstration-speaking photographs in the review build.
#   python3 tests/browser/learn_c108.py [SHOTS_DIR]
# Builds a review site, serves it with tools/review/serve.pl and opens every C10.8 placement with the Review Hub's persona
# settings: English (light), Spanish (dark), college (light) and 200% zoom. Steps to the card with Continue and checks the
# image loads at 1600 x 900, the right language's alt text and visible caption, hero first on intro cards, practice images
# inline, no sideways scrolling. The two held montage crops (plan-process c07, step-visuals c07) show no image. No page
# errors. (Print is checked in tests/learn-c108.test.mjs.)
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c108shots-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c108site-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
S = json.load(open(f"{ROOT}/docs/learn/visuals/c108-unit4-placements.json"))["placements"]
# Updated (C10.8R, Nov 27): the current Unit 4 set is the C10.8 rows still in place plus every C10.8R row (three C10.8
# photographs were superseded and archived; the two declined crops were never placed and C10.8R added full-resolution
# photographs on those cards). Each image is checked at its own delivered size.
R8 = json.load(open(f"{ROOT}/docs/learn/visuals/c108r-unit4-placements.json"))["placements"]
P = [r for r in S if not r.get("review_gate") and not r.get("superseded")] + R8; HELD = [r for r in S if r.get("review_gate")]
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
            if not found: bad.append(f"{r['lesson']} {r['card']}: card not reached"); continue
            img = pg.locator(f'article[data-lr-card="{r["card"]}"] img[src="{r["new_image"]["src"]}"]')
            if img.count() != 1: bad.append(f"{r['lesson']} {r['card']}: image missing"); continue
            img.scroll_into_view_if_needed(); pg.wait_for_function("i => i.complete && i.naturalWidth > 0", arg=img.element_handle())
            m = pg.evaluate(INFO, img.element_handle()); seen += 1
            ni = r["new_image"]
            if (m["w"], m["h"], m["alt"], m["cap"]) != (ni["width"], ni["height"], ni["alt"][lang], ni["caption"][lang]) or not m["capVisible"]: bad.append(f"{r['lesson']} {r['card']}: {m}")
            if ni["layout"] == "hero" and not m["first"]: bad.append(f"{r['lesson']} {r['card']}: hero not first")
            if m["over"] > 1 or not m["fits"]: bad.append(f"{r['lesson']} {r['card']}: sideways scroll {m['over']}")
            if ni["layout"] != "hero" or r["lesson"] == "u4-demo-rehearsal":
                pg.locator(f'article[data-lr-card="{r["card"]}"]').screenshot(path=f"{SH}/{mode}-{r['lesson']}-{r['card']}.png")
        if not any(r["layout"] == "inline" for r in [x["new_image"] for x in P]): bad.append("no inline image in the spec")
        ok(f"{mode}: all 7 Unit 4 photographs (C10.8 + C10.8R) load at full size with {lang} alt and visible caption, heroes first, no sideways scroll", not bad and seen == 7, (seen, bad[:3]))
        if mode in ("en-light", "es-dark"):
            hb = []
            for h in HELD:
                open_lesson(pg, who, h["lesson"]); reached = to_card(pg, h["card"])
                if not reached or h["new_image"]["src"] in pg.content(): hb.append(h["lesson"])
            ok(f"{mode}: declined montage crops never appear (their cards show the C10.8R photographs instead)", not hb, hb)
        c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
