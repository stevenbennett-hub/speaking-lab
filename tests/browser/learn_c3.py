# Browser checks for C3 (Unit 2 integration, drafts): the instructional visuals in Guided Learning and the Full Lesson view
# (size, aspect ratio, English and Spanish, light and dark, 200% zoom, print), the Enlarge dialog (keyboard, Esc, focus
# returns, stays in the lesson), each planned day's objective check in a shared class, one concept task per lesson in the
# task summary, and nothing on the student site.
#   python3 tests/browser/learn_c3.py [screenshot-folder]      starts its own static server for site/
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c3-")
os.makedirs(SH, exist_ok=True)
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
console.log(JSON.stringify({ odd: keyDates('fall','odd'), even: keyDates('fall','even') }));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
D31 = DATES["odd"]["w03d1"]          # fall odd: w03d1 + w03d2 share this class
D52 = DATES["odd"]["w05d2"]          # fall odd: w05d1 + w05d2 (the outline lesson, three diagrams)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, day, preview=True, lang="en", theme="light", vw=1440, vh=780, view=None):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh})
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','hs'); localStorage.setItem('{pre}speakup-group','odd'); localStorage.setItem('{pre}speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if view: init += f"localStorage.setItem('{pre}speakup-learn-v1', JSON.stringify({{v:1,placements:{{}},days:{{}},pref:{{view:'{view}'}}}}));"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time=f"{day}T09:00:00-05:00")
    return c, pg
def go(pg, hash="#/today", guided=True):
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    if guided:
        try: pg.wait_for_selector(".cm-card", timeout=8000)
        except Exception: pass
    pg.wait_for_timeout(600)
def shot(pg, name, sel=None):
    pg.add_style_tag(content="header{position:static!important}")
    (pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png")) if sel else pg.screenshot(path=os.path.join(SH, name + ".png")))
# Updated Nov 28, 2026 (class meeting redesign): the meeting's card is .cm-card (was .cm-card) and the one Continue is
# .cm-next (the card renderer's own buttons are hidden inside the meeting); SLGuided.goStage(id) opens a stage's first screen.
def stages(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().stages : null")
def to_stage(pg, kind):
    sid = pg.evaluate(f"SLGuided.state().stages.find(s => s === '{kind}' || s.startsWith('{kind}'))")
    pg.evaluate(f"SLGuided.goStage({json.dumps(sid)})"); pg.wait_for_timeout(350)
def to_image(pg, scope=".cm-card", n=1):
    """Continue through the concept cards to the n-th card with a visual."""
    seen = 0
    for _ in range(14):
        if pg.locator(f"{scope} .lr-card .lr-figure:not(.lr-figure--scene) img.lr-img").count():  # C9: skip an opening scene (not a diagram)
            seen += 1
            if seen == n: return True
        nx = pg.locator(".cm-next")
        if not nx.count() or nx.is_disabled(): return False
        nx.click(); pg.wait_for_timeout(200)
    return False
IMG = """(() => { const i = [...document.querySelectorAll('.cm-card .lr-card figure:not(.lr-figure--scene) img.lr-img, #lr-root .lr-card figure:not(.lr-figure--scene) img.lr-img')].find(x => x.offsetParent);
  if (!i) return null; const b = i.getBoundingClientRect();
  return { src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, w: Math.round(b.width), h: Math.round(b.height),
    ratio: +((b.width - 18) / (b.height - 18)).toFixed(3), nat: +(i.naturalWidth / i.naturalHeight).toFixed(3), right: Math.round(b.right), vw: innerWidth,
    sx: document.documentElement.scrollWidth > innerWidth + 1 }; })()"""

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Guided Learning on a shared class (w03d1 + w03d2): both concept steps and both days' objective checks.
    c, pg = ctx(b, D31); go(pg)
    st = stages(pg) or []
    ok("w03d1 + w03d2 (preview): both Unit 2 concept steps", any(s.startswith("concept:u2-audience-analysis@w03d1") for s in st) and any(s.startswith("concept:u2-listening-peer-feedback@w03d2") for s in st), st)
    # Updated Nov 28: each lesson has its own Check the Goal screen (check:<key>) right before its cards.
    qs = []
    for k in ("w03d1", "w03d2"):
        pg.evaluate(f"SLGuided.goStage('check:{k}')"); pg.wait_for_timeout(300); qs += pg.locator(".cm-card fieldset legend").all_inner_texts()
    ok("shared class: each planned day keeps its objective check (two questions)", len(qs) == 2 and qs[0] != qs[1], qs)
    to_stage(pg, "reflect")  # Updated Nov 28: the task summary is on the class wrap-up
    tasks = pg.evaluate("[...document.querySelectorAll('#gl-tasks li')].map(l => l.textContent.trim())")
    ok("task summary: one optional practice task per concept lesson, no duplicates", sum("Audience Analysis" in t for t in tasks) <= 1 and len(tasks) == len(set(tasks)), tasks)
    to_stage(pg, "concept:u2-audience-analysis")
    ok("Audience Analysis: concept cards in the note-card renderer", "Card 1 of" in pg.locator(".cm-card #lr-count").inner_text())
    ok("Audience Analysis: reaches its first diagram", to_image(pg))
    m = pg.evaluate(IMG)
    ok("diagram (EN): loads, English file, large (at least 640 px wide on a 1440 px MacBook window)", m and m["loaded"] and m["src"].endswith(".en.svg") and m["w"] >= 640, m)
    ok("diagram keeps its aspect ratio", m and abs(m["ratio"] - m["nat"]) < 0.02, m)
    ok("diagram fits the screen height (no taller than 62% of the window)", m and m["h"] <= 0.62 * 780 + 2, m)
    shot(pg, "01-guided-diagram-en-light", ".cm-card")
    # Enlarge: keyboard, stays in the lesson, Esc closes, focus returns.
    url = pg.url
    pg.locator(".cm-card [data-lr-zoom]").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(300)
    z = pg.evaluate("(() => { const d = document.querySelector('dialog.lr-zoomdlg'); if (!d) return null; const i = d.querySelector('img').getBoundingClientRect(); return { open: d.open, modal: d.matches(':modal'), focus: document.activeElement.textContent, w: Math.round(i.width), label: d.getAttribute('aria-label') }; })()")
    ok("Enlarge: a modal dialog over the lesson, focus on Close, picture wider than the card's", z and z["open"] and z["modal"] and z["focus"] == "Close" and z["w"] > m["w"] and len(z["label"]) > 20, z)
    shot(pg, "02-enlarge-dialog-en")
    cnt = pg.locator(".cm-card #lr-count").inner_text()
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(200)
    ok("Enlarge: arrow keys don't move the cards behind the dialog", pg.locator(".cm-card #lr-count").inner_text() == cnt)
    pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
    ok("Enlarge: Esc closes; focus returns to the Enlarge button; same page", pg.locator("dialog.lr-zoomdlg").count() == 0 and pg.evaluate("document.activeElement.hasAttribute('data-lr-zoom')") and pg.url == url)
    pg.locator(".cm-card [data-lr-zoom]").click(); pg.wait_for_timeout(250); pg.mouse.click(8, 8); pg.wait_for_timeout(250)
    ok("Enlarge: a click outside the picture closes it", pg.locator("dialog.lr-zoomdlg").count() == 0)
    pg.locator(".cm-card [data-lr-zoom]").click(); pg.wait_for_timeout(250); pg.locator("dialog.lr-zoomdlg .lr-zoomclose").click(); pg.wait_for_timeout(250)
    ok("Enlarge: Close closes it", pg.locator("dialog.lr-zoomdlg").count() == 0)
    ok("nothing new stored (only the practice record and the step)", pg.evaluate("Object.keys(localStorage).filter(k => /zoom|enlarge/i.test(k)).length") == 0)
    ok("no page errors", not pg._errs, pg._errs)
    c.close()

    # 2. Spanish, dark mode, and the outline lesson's three diagrams.
    for (lang, theme, n) in [("es", "light", "03-guided-diagram-es-light"), ("en", "dark", "04-guided-diagram-en-dark"), ("es", "dark", "05-guided-diagram-es-dark")]:
        c, pg = ctx(b, D52, lang=lang, theme=theme); go(pg); to_stage(pg, "concept:u2-speech-outlines")
        to_image(pg)
        m = pg.evaluate(IMG)
        ok(f"outline diagram ({lang}, {theme}): the {lang} file loads, large, ratio kept", m and m["loaded"] and m["src"].endswith(f".{lang}.svg") and m["w"] >= 640 and abs(m["ratio"] - m["nat"]) < 0.02, m)
        btn = pg.locator(".cm-card [data-lr-zoom]").inner_text()
        ok(f"Enlarge label in {lang}", ("Ampliar diagrama" if lang == "es" else "Enlarge diagram") in btn, btn)
        if theme == "dark":
            bg = pg.evaluate("getComputedStyle(document.querySelector('.cm-card .lr-figure img')).backgroundColor")
            ok(f"dark mode ({lang}): the diagram sits on its white panel, so its colors and contrast are unchanged", bg == "rgb(255, 255, 255)", bg)
        shot(pg, n, ".cm-card")
        if lang == "es" and theme == "light":
            srcs = []
            for _ in range(14):
                m2 = pg.evaluate(IMG)
                if m2 and m2["src"] not in srcs:
                    srcs.append(m2["src"]); ok(f"outline lesson: diagram {len(srcs)} loads in Spanish, ratio kept", m2["loaded"] and m2["src"].endswith(".es.svg") and abs(m2["ratio"] - m2["nat"]) < 0.02, m2)
                nx = pg.locator(".cm-next")
                if not nx.count() or nx.is_disabled(): break
                nx.click(); pg.wait_for_timeout(200)
            ok("outline lesson: all three diagrams, each its own design", len(srcs) == 3, srcs)
        c.close()
    c, pg = ctx(b, D52, lang="es"); go(pg); to_stage(pg, "concept:u2-speech-outlines"); to_image(pg)
    pg.locator(".cm-card [data-lr-zoom]").click(); pg.wait_for_timeout(300)
    ok("Enlarge in Spanish: Cerrar", pg.locator("dialog.lr-zoomdlg .lr-zoomclose").inner_text() == "Cerrar")
    shot(pg, "06-enlarge-dialog-es")
    c.close()

    # 3. 200% zoom (a 1440 x 900 MacBook window at 200% is 720 x 390 CSS pixels) and a phone width.
    for (vw, vh, label) in [(720, 390, "200% zoom"), (390, 844, "phone")]:
        c, pg = ctx(b, D31, vw=vw, vh=vh); go(pg); to_stage(pg, "concept:u2-audience-analysis"); to_image(pg)
        m = pg.evaluate(IMG)
        ok(f"{label}: the diagram fits the width, keeps its ratio, no sideways scrolling", m and m["loaded"] and m["right"] <= vw and abs(m["ratio"] - m["nat"]) < 0.02 and not m["sx"], m)
        if vw == 720: ok("200% zoom: the picture grows with the zoom (uses the card's width, no height cap)", m and m["w"] >= 560, m)
        z = pg.locator(".cm-card [data-lr-zoom]"); z.click(); pg.wait_for_timeout(300)
        zz = pg.evaluate("(() => { const i = document.querySelector('dialog.lr-zoomdlg img').getBoundingClientRect(); return [Math.round(i.width), Math.round(i.right), innerWidth]; })()")
        ok(f"{label}: Enlarge fits the window", zz[1] <= zz[2], zz)
        if vw == 720: ok("200% zoom: Enlarge is wider than the card's picture (the dialog scrolls)", zz[0] > m["w"], [zz, m["w"]])
        shot(pg, "07-zoom200" if vw == 720 else "08-phone")
        pg.keyboard.press("Escape"); c.close()

    # 4. Full Lesson view and print: the diagrams print (no Enlarge button), and the printable lesson shows them too.
    c, pg = ctx(b, D31, view="full"); go(pg, guided=False); pg.wait_for_timeout(800)
    pg.goto(BASE + "#/concept/u2-audience-analysis@w03d1/print"); pg.wait_for_timeout(1500)
    pg.emulate_media(media="print")
    pr = pg.evaluate("(() => { const im = [...document.querySelectorAll('.lr-print figure:not(.lr-figure--scene) img.lr-img')]; return { n: im.length, loaded: im.every(i => i.complete && i.naturalWidth > 0), zoom: [...document.querySelectorAll('[data-lr-zoom]')].filter(e => e.offsetParent).length, maxh: Math.max(...im.map(i => i.getBoundingClientRect().height)) }; })()")
    ok("print: both diagrams print, loaded, no Enlarge button, at most 3.2 inches tall", pr["n"] == 2 and pr["loaded"] and pr["zoom"] == 0 and pr["maxh"] <= 3.2 * 96 + 2, pr)
    pg.pdf(path=os.path.join(SH, "09-print-audience-analysis.pdf"), format="Letter")
    c.close()

    # 5. Student site: drafts are not shown.
    c, pg = ctx(b, D31, preview=False); go(pg)
    ok("student site: no Unit 2 draft concept step", not [s for s in (stages(pg) or []) if s.startswith("concept:")], stages(pg))
    ok("student site: no draft objective check", "objcheck" not in (stages(pg) or []))
    c.close()
    b.close()
print("\n".join(R)); n = sum(r.startswith("PASS") for r in R); print(f"\n{n}/{len(R)} passed. Screenshots: {SH}")
sys.exit(0 if n == len(R) else 1)
