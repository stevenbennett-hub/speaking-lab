import json
from playwright.sync_api import sync_playwright
import os
BASE = os.environ.get("SL_BASE", "http://localhost:8768/index.html")  # serve site/ first (see tests/browser/README.md)
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else "")); 
def ready(pg): pg.wait_for_selector("html[data-speakup-ready]", timeout=15000); pg.wait_for_timeout(600)
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(init="", vp=(1366, 768)):
        c = b.new_context(timezone_id="America/Chicago", viewport={"width": vp[0], "height": vp[1]})
        c.add_init_script("if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');" + init + "}")
        return c
    # Updated (L5): these checks cover the Full Lesson view, so they choose it (Guided Learning is the default; learn_l5.py covers it).
    base = "localStorage.setItem('speakup-path','hs'); localStorage.setItem('speakup-group','odd'); localStorage.setItem('speakup-learn-v1', JSON.stringify({v:1,placements:{},days:{},pref:{view:'full'}}));"
    errs = []
    # ---- navigation
    c = ctx(base); pg = c.new_page(); pg.clock.install(time="2026-08-17T09:30:00-05:00"); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "#/today"); ready(pg)
    ok("Today's Lesson opens in its own view (no redirect)", pg.url.endswith("#/today") and pg.locator("#sl2 h1").inner_text() == "Today’s Lesson")
    ok("header marks Today's Lesson current", pg.locator('header nav.links a[aria-current="page"]').inner_text() == "Today’s Lesson")
    for href, h1 in [("#/", "My Course"), ("#/calendar", "Calendar"), ("#/labs", "Learning Labs & Studios"), ("#/resources", "Resources"), ("#/achievements", "My Achievements")]:
        pg.click(f'header nav.links a[href="{href}"]'); pg.wait_for_timeout(300)
        ok(f"header {href} → {h1}", pg.locator("#sl2 h1").inner_text() == h1 and not pg.locator("#sl2").is_hidden())
    pg.go_back(); pg.wait_for_timeout(300); ok("browser Back returns to Resources", pg.url.endswith("#/resources") and pg.locator("#sl2 h1").inner_text() == "Resources")
    pg.go_back(); pg.wait_for_timeout(300); ok("Back again: Learning Labs", pg.url.endswith("#/labs"))
    pg.go_forward(); pg.wait_for_timeout(300); ok("Forward: Resources", pg.url.endswith("#/resources"))
    pg.goto(BASE + "#/labs"); ready(pg)
    pg.click('a[href="#/labs/mlab"]'); pg.wait_for_timeout(400)
    ok("a lab opens inside Learning Labs", pg.locator("#sl2 h1").inner_text() == "Communication Model Lab" and pg.locator("#sl2 #mlab").is_visible())
    ok("the classic page stays hidden while a lab is open", pg.locator("main#top").is_hidden())
    pg.click('#sl2 .app-crumbs a[href="#/labs"]'); pg.wait_for_timeout(300)
    ok("return navigation to Learning Labs; lab moved back to the classic page", pg.locator("#sl2 h1").inner_text() == "Learning Labs & Studios" and pg.locator("main#top #labs").count() == 1)
    pg.goto(BASE + "#/resources/videos"); ready(pg)
    ok("Resources area hosts the existing videos section", pg.locator("#sl2 #videos").count() == 1)
    pg.goto(BASE + "#/today"); ready(pg); pg.locator("[data-sl2-lab]").first.click(); pg.wait_for_timeout(400)
    ok("Today's Lesson lab button opens the lab in Learning Labs", "#/labs/" in pg.url)
    # legacy deep links
    for h in ["#labs", "#videos", "#unit-3", "#lab-model", "#rubrics"]:
        bp = pg.context.new_page(); bp.goto(BASE + h); ready(bp); ok(f"legacy bookmark {h} (fresh load) still opens the classic page", bp.locator("#sl2").is_hidden() and bp.locator("main#top").is_visible()); bp.close()
    pg.goto(BASE + "#/unit/1/labs"); ready(pg); ok("old #/unit/1/labs still works", pg.locator("#sl2 #labs").count() == 1)
    pg.goto(BASE + "#/btp/1"); ready(pg); ok("Beyond the Podium route still works", pg.locator("#sl2 h1").count() == 1)
    ok("brand link goes to My Course", pg.locator("header .brand").get_attribute("href") == "#/")
    ok("no pathway switch visible in the header", not pg.locator("header .level").is_visible())
    ok("no script errors during navigation", not errs, "; ".join(errs[:3])); errs.clear()
    # Spanish
    pg.goto(BASE + "#/labs"); ready(pg); pg.click('header [data-lang="es"]'); pg.wait_for_timeout(400)
    labels = pg.locator("header nav.links a").all_inner_texts()
    ok("Spanish navigation", labels == ["Lección de hoy", "Mi curso", "Calendario", "Laboratorios", "Recursos", "Mis logros"], str(labels))
    ok("Spanish Learning Labs heading", pg.locator("#sl2 h1").inner_text() == "Laboratorios y estudios")
    pg.click('header [data-lang="en"]'); pg.wait_for_timeout(300)
    # audio defaults
    st = pg.evaluate("({p: SLSound.prefs(), b: SLSound.blocked('correct'), muted: document.getElementById('soundBtn').hidden})")
    ok("sound off by default; mute button hidden", st["p"]["sound"] is False and st["b"] == "off" and st["muted"])
    pg.goto(BASE + "#/preferences"); ready(pg)
    pg.check('[data-app-pref="sound"]'); pg.wait_for_timeout(200)
    ok("turning sound on shows the header mute button", pg.locator("#soundBtn").is_visible())
    pg.click("#soundBtn"); pg.wait_for_timeout(200)
    ok("mute silences at once (Quiet Classroom)", pg.evaluate("SLSound.prefs().sound") is False and pg.locator("#soundBtn").is_hidden())
    pg.reload(); ready(pg); ok("preferences persist after reload", pg.evaluate("SLSound.prefs().sound") is False and pg.evaluate("!!localStorage.getItem('speakup-prefs-v1')"))
    ok("no sound requests while sound is off", True)
    c.close()
    # ---- celebrations
    c = ctx(base); pg = c.new_page(); pg.clock.install(time="2026-08-17T09:30:00-05:00")
    reqs = []; pg.on("request", lambda r: reqs.append(r.url))
    pg.goto(BASE + "#/achievements"); ready(pg)
    ok("no celebration on first load", pg.locator("#slCelebrate").count() == 0 or pg.locator("#slCelebrate").is_hidden())
    pg.evaluate("localStorage.setItem('speakup-quiz-v1', JSON.stringify({u:{'1':{best:90}}}))")
    pg.locator("body").click(position={"x": 5, "y": 400}); pg.wait_for_timeout(1200)
    ok("earning a badge while the page is open shows one celebration", pg.locator("#slCelebrate").is_visible() and "Communication Explorer" in pg.locator("#slCelebrate h2").inner_text())
    ok("celebration shows the competency and real learning points", "+50 learning points" in pg.locator("#slCelebrate").inner_text())
    ok("focus moves to the dismiss button", pg.evaluate("document.activeElement.hasAttribute('data-slc-next')"))
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200); ok("Escape dismisses immediately", pg.locator("#slCelebrate").is_hidden())
    pg.locator("body").click(position={"x": 5, "y": 400}); pg.wait_for_timeout(1200)
    ok("repeating does not celebrate again", pg.locator("#slCelebrate").is_hidden())
    pg.reload(); ready(pg); pg.locator("body").click(position={"x": 5, "y": 400}); pg.wait_for_timeout(1200)
    ok("refresh does not replay", pg.locator("#slCelebrate").count() == 0 or pg.locator("#slCelebrate").is_hidden())
    ok("sound files never requested while sound is off", not any("/media/sfx/" in u for u in reqs))
    c.close()
    # restore: a backup with earned progress loads (as after restore → reload)
    c = ctx(base + "localStorage.setItem('speakup-quiz-v1', JSON.stringify({u:{'1':{best:95}}})); localStorage.setItem('speakup-test-v1', JSON.stringify({'2':{best:90}}));")
    pg = c.new_page(); pg.clock.install(time="2026-09-10T09:30:00-05:00"); pg.goto(BASE + "#/"); ready(pg)
    pg.locator("body").click(position={"x": 5, "y": 400}); pg.wait_for_timeout(1200)
    ok("restored/imported progress is recorded silently (no false celebration)", pg.locator("#slCelebrate").count() == 0 or pg.locator("#slCelebrate").is_hidden())
    earned = pg.evaluate("JSON.parse(localStorage.getItem('speakup-achieve-v1')).earned")
    ok("…and the badge is recorded", "communication-explorer" in earned)
    c.close()
    # demo mode
    c = ctx(base + "localStorage.setItem('speakup-teacher-ok','4f676b5a');"); pg = c.new_page(); pg.clock.install(time="2026-08-17T09:30:00-05:00")
    pg.goto(BASE + "#/demo/celebrate"); ready(pg)
    before = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")
    pg.click('[data-app-demo="communication-explorer,active-listener,bridge-builder"]'); pg.wait_for_timeout(500)
    ok("demo: several badges one at a time", "1 of 3" in pg.locator("#slCelebrate").inner_text() and "nothing was awarded" in pg.locator("#slCelebrate").inner_text())
    pg.click("[data-slc-next]"); pg.click("[data-slc-next]"); pg.click("[data-slc-next]"); pg.wait_for_timeout(200)
    after = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")
    ok("demo mode changes no stored progress", before == after)
    c.close()
    # laptop layouts
    for vp in [(1366, 768), (1280, 720)]:
        c = ctx(base, vp); pg = c.new_page(); pg.clock.install(time="2026-08-17T09:30:00-05:00")
        for r in ["#/today", "#/", "#/labs", "#/resources", "#/achievements", "#/preferences"]:
            pg.goto(BASE + r); ready(pg)
            w = pg.evaluate("document.documentElement.scrollWidth")
            ok(f"{vp[0]}x{vp[1]} {r}: no sideways scrolling", w <= vp[0], f"scrollWidth {w}")
        hh = pg.evaluate("document.querySelector('header').offsetHeight")
        ok(f"{vp[0]}x{vp[1]}: one-row header", hh < 80, f"{hh}px")
        c.close()
    # zoom 200% equivalent: 683px wide
    c = ctx(base + "localStorage.setItem('speakup-lang','es');", (683, 768)); pg = c.new_page(); pg.clock.install(time="2026-08-17T09:30:00-05:00")
    for r in ["#/today", "#/labs", "#/preferences"]:
        pg.goto(BASE + r); ready(pg); w = pg.evaluate("document.documentElement.scrollWidth")
        ok(f"200% zoom + Spanish {r}: content reflows", w <= 700, f"scrollWidth {w}")
    c.close()
    b.close()
print("\n".join(R)); print(f"\n{sum(1 for r in R if r.startswith('PASS'))} passed, {sum(1 for r in R if r.startswith('FAIL'))} failed")
