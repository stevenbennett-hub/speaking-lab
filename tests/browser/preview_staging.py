# Smoke test of a PREPARED development preview (Nov 28, 2026; D0-D5).
#   python3 tests/browser/preview_staging.py PREPARED_SITE_DIR [SHOTS_DIR]     (served locally, as /speaking-lab-preview/)
#   python3 tests/browser/preview_staging.py https://stevenbennett-hub.github.io/speaking-lab-preview/ [SHOTS_DIR]
# The online form is for after publication (P3, approved by Mr. Bennett). Checks: the DEVELOPMENT PREVIEW bar shows the
# pinned build (tag, commit, date); progress is stored under slpreview:; noindex is present; the first Unit 1 class day
# opens; the Episode 1 conversation shows name badges (no portraits before G8); a Canvas link is stopped with a notice;
# the fictional Learning Insights prototype loads; no 404s for site files and no page errors. Nov 28 (rc3): the class
# meeting sequence, light theme and course map, Module labels, journal timer, artwork, language switch, SkillScore, phone
# width and progress isolation.
import sys, os, json, tempfile, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
ARG = sys.argv[1] if len(sys.argv) > 1 else None
if not ARG: print("usage: preview_staging.py PREPARED_SITE_DIR|URL [SHOTS_DIR]"); sys.exit(2)
SH = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp(prefix="stg-"); os.makedirs(SH, exist_ok=True); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
if ARG.startswith("http"):
    BASE = ARG if ARG.endswith("/") else ARG + "/"
    build = None
else:
    root = tempfile.mkdtemp(prefix="stgroot-"); os.symlink(os.path.abspath(ARG), os.path.join(root, "speaking-lab-preview"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    BASE = f"http://127.0.0.1:{srv.server_address[1]}/speaking-lab-preview/"
    build = json.load(open(os.path.join(ARG, "data/preview.json")))["build"]
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []; missing = []
    c = b.new_context(viewport={"width": 1280, "height": 900}); pg = c.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("response", lambda r: missing.append(r.url) if r.status == 404 and BASE in r.url and not r.url.endswith("favicon.ico") else None)
    pg.goto(BASE + "index.html?date=2027-01-06#/today"); pg.wait_for_selector("#slPreviewBar"); pg.wait_for_timeout(1500)
    bar = pg.inner_text("#slPreviewBar"); ver = pg.inner_text("#slPreviewBuild")
    ok("DEVELOPMENT PREVIEW bar with the pinned build", "DEVELOPMENT PREVIEW" in bar and ver.startswith("Build preview-") and (build is None or (build["tag"] in ver and build["commit"][:7] in ver)), ver)
    ok("noindex instruction", pg.locator('meta[name="robots"][content="noindex, nofollow"]').count() == 1)
    pg.evaluate("localStorage.setItem('speakup-lang','en')")
    keys = pg.evaluate("Object.keys(window.localStorage)")   # the real stored key names
    ok("progress is stored under slpreview: (separate from the student site)", "slpreview:speakup-lang" in keys and "speakup-lang" not in keys, keys[:6])
    pg.goto(BASE + "index.html?date=2027-01-06#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card", timeout=20000)
    ok("Episode 1 conversation shows name badges, no portraits (G8 pending)", pg.locator(".cv-card .cv-badge").count() == 2 and pg.locator(".cv-card .cv-person img").count() == 0)
    pg.evaluate("(() => { const a = document.createElement('a'); a.href = 'https://kckps.instructure.com/courses/1/assignments/1'; a.id = 'cvtest'; a.textContent = 'Canvas test'; document.body.appendChild(a); })()")
    url0 = pg.url; pg.click("#cvtest"); pg.wait_for_timeout(400)
    ok("Canvas safeguard: the link is stopped and the bar explains why", pg.url == url0 and "Canvas links are turned off in the preview" in pg.inner_text("#slPreviewMsg"))
    pg.screenshot(path=os.path.join(SH, "preview-episode1.png"))
    pg.goto(BASE + "insights/learning-insights.html"); pg.wait_for_selector("#view")
    ok("fictional Learning Insights prototype loads, labelled FICTIONAL", "FICTIONAL" in pg.inner_text("body"))
    # Nov 28 (rc3): the redesigned class meeting, online. Spring class meeting 1 (Jan 6, 2027), high school, odd periods.
    c2 = b.new_context(viewport={"width": 1440, "height": 900}); q = c2.new_page(); q.on("pageerror", lambda e: errs.append(str(e)))
    q.on("response", lambda r: missing.append(r.url) if r.status == 404 and BASE in r.url and not r.url.endswith("favicon.ico") else None)
    q.goto(BASE + "index.html"); q.evaluate("['speakup-path','speakup-level'].forEach(k => localStorage.setItem(k, 'hs')); localStorage.setItem('speakup-group','odd'); localStorage.setItem('speakup-semester','spring')")
    q.goto(BASE + "index.html?date=2027-01-06#/today"); q.wait_for_selector(".cm-shell", timeout=30000); q.wait_for_timeout(1200)
    st = q.evaluate("SLGuided.state()")
    ok("class meeting: journal → share → agenda → goals → check → cards for the three lessons → apply → wrap-up", st and st["screens"][:6] == ["journal", "share", "agenda", "goals:w01d1", "check:w01d1", "concept:u1-respectful-audience@w01d1"] and st["screens"][-1] == "reflect", st and st["screens"])
    ok("light theme first, navy header, course map with six modules and later lessons locked", q.evaluate("document.documentElement.dataset.theme") == "light" and q.evaluate("getComputedStyle(document.querySelector('header')).backgroundColor") == "rgb(23, 34, 56)" and q.locator(".cm-unit").count() == 6 and q.locator(".cm-maplink.is-locked").count() >= 4)
    ok("Module labels (not Unit) in the course map", "Module 1" in q.inner_text(".cm-map") and "Unit 1" not in q.inner_text(".cm-map"))
    q.locator('[data-cm-timer="start"]').click(); q.wait_for_timeout(3200); t = q.inner_text("#cm-time")
    ok("journal timer counts down and never moves the class on", t in ("9:57", "9:56", "9:58") and q.evaluate("SLGuided.state().screen") == "journal", t)
    q.locator('[data-cm-timer="pause"]').click(); q.locator('[data-cm-timer="reset"]').click()
    for _ in range(5): q.locator(".cm-next").click(); q.wait_for_timeout(500)
    img = q.evaluate("(() => { const i = document.querySelector('.cm-card img.lr-img'); return i ? [i.complete && i.naturalWidth > 0, i.getAttribute('src')] : null; })()")
    ok("lesson 1, card 1: the opening artwork loads", img and img[0], img)
    q.screenshot(path=os.path.join(SH, "rc3-card1-en.png"))
    q.locator("header .langsw button", has_text="Español").first.click(); q.wait_for_timeout(1500)
    ok("language switch: the class meeting and the course map in Spanish", "Mi curso" in q.inner_text(".cm-map") and "Módulo 1" in q.inner_text(".cm-map") and "Continuar" in q.inner_text(".cm-next"))
    q.screenshot(path=os.path.join(SH, "rc3-card1-es.png"))
    q.locator("header .langsw button", has_text="English").first.click(); q.wait_for_timeout(1200)
    q.evaluate("SLGuided.goStage('concept:u1-respectful-audience@w01d1')"); q.wait_for_timeout(500)
    for _ in range(9):
        if "Lesson wrap-up" in q.inner_text("#cm-meta"): break
        q.locator(".cm-next").click(); q.wait_for_timeout(400)
    q.locator('[data-sk-act="start"]').click(); q.wait_for_timeout(800)
    ok("SkillScore: a question with A–D choices", q.locator(".sk-q .lr-letter").count() >= 3 and q.locator(".sk-q .lr-letter").first.inner_text() == "A")
    q.locator(".sk-q input").first.check(); q.locator('[data-sk-act="check"]').click(); q.wait_for_timeout(800)
    ok("SkillScore: feedback and the new score after Check my response", q.locator(".lr-fbbox").count() == 1 and "SkillScore" in q.inner_text(".sk-delta"))
    raw = q.evaluate("Object.keys(window.localStorage)")
    ok("progress isolation: learning, timer and SkillScore records only under slpreview:", all(("slpreview:" + k) in raw and k not in raw for k in ["speakup-learn-v1", "speakup-skill-v1", "speakup-timer-v1"]), [k for k in raw if "speakup-" in k][:8])
    c3 = b.new_context(viewport={"width": 390, "height": 844}); m = c3.new_page(); m.on("pageerror", lambda e: errs.append(str(e)))
    m.goto(BASE + "index.html"); m.evaluate("['speakup-path','speakup-level'].forEach(k => localStorage.setItem(k, 'hs')); localStorage.setItem('speakup-group','odd')")
    m.goto(BASE + "index.html?date=2027-01-06#/today"); m.wait_for_selector(".cm-shell", timeout=30000); m.wait_for_timeout(1000)
    ok("phone width: no sideways scrolling; the course map sits behind its button", m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0 and m.locator(".cm-maptoggle").is_visible() and not m.locator(".cm-map").is_visible())
    m.screenshot(path=os.path.join(SH, "rc3-phone.png"))
    ok("no missing site files", not missing, missing[:3]); ok("no page errors", not errs, errs[:2])
    b.close()
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}"); sys.exit(1 if fails else 0)
