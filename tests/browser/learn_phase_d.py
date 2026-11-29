# C12 Phase D (Nov 27, 2026): four language-support levels in Preferences.
#   python3 tests/browser/learn_phase_d.py [SHOTS_DIR]
# Checks: four labelled radio options in a fieldset with a legend (screen readers), keyboard selection with the arrow keys,
# the choice persists and shows on My Course, Spanish labels, the Spanish side-by-side switch stays available at levels
# 2-4, the SkillScore record is never
# touched by a level change, 200% zoom without sideways scrolling, dark mode. No page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="pd-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="pdsite-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
def setup(c, lang="en"):
    c.add_init_script("".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in {"speakup-path": "hs", "speakup-level": "hs", "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}.items())
        + "localStorage.setItem('slpreview:speakup-skill-v1', JSON.stringify({v:1, lessons:{'u1-respectful-audience':{score:85,best:85,badge:'2026-11-30',seen:[],right:[],runs:1,run:null,updated:'2026-11-30'}}}));")
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1280, "height": 900}, color_scheme="dark"); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/preferences"); pg.wait_for_selector("fieldset.sl2-support")
    fs = pg.locator("fieldset.sl2-support")
    labels = [x.inner_text().strip() for x in fs.locator(".sl2-supopts label").all()]
    ok("four levels in a fieldset with a legend, in order", fs.locator("legend").inner_text().strip() == "Language support" and labels == ["Understanding Together", "Building Connections", "Growing Independence", "Independent Application"], labels)
    ok("default for the high school pathway: Building Connections", fs.locator('input[value="supported"]').is_checked())
    fs.locator('input[value="supported"]').focus(); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(300)
    ok("keyboard: the arrow key selects Growing Independence and focus stays on it", pg.locator('fieldset.sl2-support input[value="growing"]').is_checked() and pg.evaluate("document.activeElement && document.activeElement.value") == "growing")
    ok("the choice is saved (a preference)", pg.evaluate("localStorage.getItem('speakup-support-level')") == "growing")
    ok("the Spanish side-by-side switch stays available", pg.locator("fieldset.sl2-support [data-sl2-support]").is_enabled())
    ok("the same-goals note is shown", "same goals and the same work" in fs.inner_text())
    rec = pg.evaluate("localStorage.getItem('speakup-skill-v1')")
    ok("changing the level never touches SkillScore", '"score":85' in rec and '"badge":"2026-11-30"' in rec)
    pg.screenshot(path=f"{SH}/pd-prefs-dark.png", full_page=True)
    pg.goto(B + "index.html#/"); pg.wait_for_selector(".sl2-meta")
    ok("My Course shows the level name", "Growing Independence" in pg.locator(".sl2-meta").first.inner_text())
    c.close()
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2); setup(c, "es"); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/preferences"); pg.wait_for_selector("fieldset.sl2-support")
    labels = [x.inner_text().strip() for x in pg.locator("fieldset.sl2-support .sl2-supopts label").all()]
    ok("Spanish labels", labels == ["Comprendiendo juntos", "Construyendo conexiones", "Creciendo en independencia", "Aplicación independiente"], labels)
    ok("200% zoom: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    pg.screenshot(path=f"{SH}/pd-prefs-es-zoom.png", full_page=True); c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
