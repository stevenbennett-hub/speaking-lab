# C10.6 (Nov 26, 2026): the eleven Unit 2 cinematic openings in the review build, as Mr. Bennett would see them.
#   python3 tests/browser/learn_c106.py [SHOTS_DIR]
# Builds a review site (tests/tools/review-build.mjs), serves it with tools/review/serve.pl and opens every C10.6 lesson
# from the Review Hub: English (light), Spanish (dark) and 200% zoom (a 640 px CSS viewport at 2x). Checks that the
# opening loads at 1600 x 900 as the first thing on the intro card, alt text and caption in the page language, no
# horizontal scrolling, no page errors (Unit 2 has no recordings yet, so it shows no Listen controls). Nothing touches site/ or the network.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c106shots-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c106site-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
P = json.load(open(f"{ROOT}/docs/learn/visuals/c106-unit2-placements.json"))["placements"]
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
MODES = [("en-light", "hs", dict(viewport={"width": 1280, "height": 900}, color_scheme="light")),
         ("es-dark", "es", dict(viewport={"width": 1280, "height": 900}, color_scheme="dark")),
         ("en-zoom200", "hs", dict(viewport={"width": 640, "height": 450}, device_scale_factor=2, color_scheme="light"))]
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for mode, who, opts in MODES:
        c = b.new_context(**opts); pg = c.new_page(); pg.set_default_timeout(15000)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        lang = "es" if who == "es" else "en"; bad = []
        for i, r in enumerate(P):
            pg.goto(B + "review.html"); pg.wait_for_selector(".day"); pg.click(f'.persona[data-p="{who}"]')
            pg.locator(f'#lessons2 a[href*="concept/{r["lesson"]}"]').first.click(); img = pg.locator(f'img[src="{r["file"]}"]')
            try: img.wait_for(state="attached", timeout=8000)
            except Exception: pass
            if img.count() != 1: bad.append(r["lesson"] + ": no opening"); continue
            img.scroll_into_view_if_needed(); pg.wait_for_function("i => i.complete && i.naturalWidth > 0", arg=img.element_handle())
            info = pg.evaluate("""i => { const art = i.closest('article'), cap = i.closest('figure').querySelector('.lr-cap');
                return { w: i.naturalWidth, h: i.naturalHeight, first: art.firstElementChild === i.closest('figure'), alt: i.alt,
                         cap: cap && cap.textContent, over: document.documentElement.scrollWidth - innerWidth,
                         fits: i.getBoundingClientRect().width <= innerWidth, nr: document.querySelectorAll('[data-nr]').length } }""", img.element_handle())
            want = (1600, 900, True, r["alt"][lang], r["caption"][lang])
            got = (info["w"], info["h"], info["first"], info["alt"], info["cap"])
            if got != want: bad.append(f'{r["lesson"]}: {got}')
            if info["over"] > 1 or not info["fits"]: bad.append(f'{r["lesson"]}: scrolls sideways by {info["over"]} px')
            if i in (0, 4, 10): pg.screenshot(path=f"{SH}/{mode}-{r['lesson']}.png")
        ok(f"{mode}: all 11 openings load 1600x900 first on the card, {lang} alt and caption, no sideways scroll", not bad, bad[:3])
        c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
