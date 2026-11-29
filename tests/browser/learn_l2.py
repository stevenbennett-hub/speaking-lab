# Browser checks for the concept-lesson renderer and printable version (slice L2). Local only; not run in CI.
#   python3 tests/browser/learn_l2.py [screenshot-folder]      starts its own static server for site/
# Opens the example lesson (docs/learn/examples, never deployed) through "Preview a lesson file from this computer" in
# teacher view, then checks real interactions: Back/Continue, progress steps, arrow keys, focus and announcements,
# English and Spanish, light and dark, both pathways, language-support levels, missing visuals, print, MacBook-sized
# displays and 200% zoom, student access, and that nothing is stored or sent.
import json, os, sys, tempfile, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
EXF = os.path.join(ROOT, "docs/learn/examples/u6-understanding-persuasion.example.json")
TEACHER = json.load(open(os.path.join(SITE, "data/access.json")))["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l2-")
os.makedirs(SH, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def open_page(b, teacher=True, theme="light", lang="en", support=None, vw=1280, vh=800, path="hs", hash="#/concept", scale=1):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale, color_scheme="dark" if theme == "dark" else "light")
    init = f"localStorage.setItem('speakup-path','{path}'); localStorage.setItem('speakup-group','odd'); localStorage.setItem('speakup-theme','{theme}');"
    if lang == "es": init += "localStorage.setItem('speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    if support: init += f"localStorage.setItem('speakup-support-level','{support}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []; pg._reqs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
    pg.clock.install(time="2026-11-09T09:00:00-06:00")
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(700)
    return c, pg

def open_lesson(pg, path=EXF):
    pg.set_input_files("#lrFile", path); pg.wait_for_selector(".lr-card", timeout=8000); pg.wait_for_timeout(200)

def shot(pg, name, full=True):
    pg.add_style_tag(content="header{position:static!important}")
    pg.screenshot(path=os.path.join(SH, name + ".png"), full_page=full)

def no_overflow(pg): return pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Teacher index and opening a lesson file from this computer.
    c, pg = open_page(b)
    # Updated (C1 delivered): the four placements now open the draft lessons on the site.
    # Updated (C2.1, C2.2; Unit 1 completion): eleven placements, each with its delivered lesson.
    # Updated (C3): twenty-one placements (ten Unit 2 drafts). Updated (C4/C5): thirty-four. (C6/C7): forty-eight.
    ok("index lists the forty-eight placements, each with its delivered lesson", pg.locator(".lr-index tbody tr").count() == 48 and pg.locator(".lr-index").inner_text().count("on the site") == 48 and pg.locator(".lr-index tbody a").count() == 48)
    shot(pg, "01-index")
    open_lesson(pg)
    ok("opening a file shows the lesson as guided note cards", pg.evaluate("location.hash") == "#/concept/u6-understanding-persuasion" and pg.locator(".lr-card").count() == 1)
    # Updated (L5): the page now preloads the site's own published copies of placed lessons (plain GETs of
    # data/learn/<id>.json, for the checklist and Quick Teach). The rule is unchanged: nothing from the opened file is sent.
    import re as _re
    ok("the file stays local: no request carries it", all(_re.search(r"/data/learn/u6-[a-z-]+\.json$", u) for u in pg._reqs if "u6-" in u), [u for u in pg._reqs if "u6-" in u])
    ok("teacher note says the file is not saved and not on the site", "not saved and not on the site" in pg.locator(".lr-tools").inner_text())
    ok("placeholder status chip is shown", pg.locator(".lr-chip.is-warn").count() == 1)
    shot(pg, "02-card1-light-en")

    # 2. Navigation: Continue, Back, progress steps, arrow keys, focus, live announcement, end panel.
    ok("Back is disabled on the first card", pg.locator(".lr-back").is_disabled())
    pg.click(".lr-next"); pg.wait_for_timeout(150)
    ok("Continue moves to card 2", pg.locator("#lr-count").inner_text() == "Card 2 of 7")
    ok("focus moves to the new card heading", pg.evaluate("document.activeElement.id") == "lr-h")
    ok("the change is announced", pg.locator("#lr-live").inner_text().startswith("Card 2 of 7: "), pg.locator("#lr-live").inner_text())
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)
    ok("ArrowRight on the card goes forward", pg.locator("#lr-count").inner_text() == "Card 3 of 7")
    pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(150)
    ok("ArrowLeft goes back", pg.locator("#lr-count").inner_text() == "Card 2 of 7")
    pg.click('.lr-dot[data-lr-go="4"]'); pg.wait_for_timeout(150)
    ok("a progress step jumps to its card", pg.locator("#lr-count").inner_text() == "Card 5 of 7" and pg.locator('.lr-dot[aria-current="step"]').count() == 1)
    # Updated (L3): checks are answerable now (radio buttons); the teacher's answer notes stay folded.
    ok("knowledge check is answerable and answer notes are folded", pg.locator(".lr-card input[type=radio]").count() == 3 and pg.locator(".lr-notes").count() == 1 and not pg.locator(".lr-notelist").is_visible())
    shot(pg, "03-check-teacher")
    pg.keyboard.press("Tab"); pg.keyboard.press("Tab"); focused = pg.evaluate("document.activeElement.tagName + '.' + document.activeElement.className")
    ok("keyboard: Tab moves into the card's controls", "SUMMARY" in focused or "A" in focused or "BUTTON" in focused, focused)
    pg.click('.lr-dot[data-lr-go="6"]'); pg.click(".lr-next"); pg.wait_for_timeout(150)
    ok("Finish shows the end panel with print and sources", "You reached the end" in pg.locator(".lr-end").inner_text() and pg.locator(".lr-end .lr-sources").count() == 1)
    pg.click('.lr-end [data-lr-go="0"]'); pg.wait_for_timeout(150)
    ok("Start again returns to card 1", pg.locator("#lr-count").inner_text() == "Card 1 of 7")
    # Accessibility basics on every card.
    names_ok, alts_ok = True, True
    for i in range(7):
        pg.click(f'.lr-dot[data-lr-go="{i}"]'); pg.wait_for_timeout(80)
        names_ok &= pg.evaluate("[...document.querySelectorAll('#lr-root button, #lr-root a')].every(e => (e.getAttribute('aria-label') || e.textContent || '').trim().length > 0)")
        alts_ok &= pg.evaluate("[...document.querySelectorAll('#lr-root img')].every(i => i.alt.trim().length > 0)")
    ok("every button and link has an accessible name on every card", names_ok)
    ok("every image has alternative text", alts_ok)
    ok("one h1 and a labelled card region", pg.locator("#lr-root h1").count() == 1 and pg.locator("article.lr-card[aria-labelledby='lr-h']").count() == 1)

    # 3. Pathways and language support (teacher preview toggles), missing visuals.
    pg.click('[data-lr-pv="path:col"]'); pg.wait_for_timeout(150)
    ok("college preview: 8 cards including the extension", pg.locator(".lr-dot").count() == 8)
    pg.click('.lr-dot[data-lr-go="5"]'); pg.wait_for_timeout(100)
    ok("college extension card is labelled", "College extension" in pg.locator(".lr-card").inner_text())
    shot(pg, "04-college-extension")
    pg.click('[data-lr-pv="path:hs"]'); pg.click('[data-lr-pv="support:guided"]'); pg.click('.lr-dot[data-lr-go="1"]'); pg.wait_for_timeout(150)
    ok("guided support: scaffolds open with both languages", pg.locator("aside.lr-mll").count() == 1 and pg.locator(".lr-mll .sl2-alt").count() > 0)
    pg.click('[data-lr-pv="support:independent"]'); pg.wait_for_timeout(150)
    ok("independent support: scaffolds folded", pg.locator("details.lr-mll").count() == 1 and not pg.locator("details.lr-mll .lr-frames").is_visible())
    pg.click('.lr-dot[data-lr-go="2"]'); pg.wait_for_timeout(100)
    ok("a planned visual shows its description to teachers (no broken image)", pg.locator(".lr-visual-missing").count() == 1 and pg.locator(".lr-card img").count() == 0)
    ok("no page errors (teacher, English, light)", not pg._errs, pg._errs[:2])
    c.close()

    # A visual marked present whose file is missing becomes its description, never a broken image.
    ex = json.load(open(EXF, encoding="utf-8")); ex["cards"][2]["image"]["present"] = True
    tmpf = os.path.join(tempfile.mkdtemp(), "u6-understanding-persuasion.json"); json.dump(ex, open(tmpf, "w", encoding="utf-8"), ensure_ascii=False)
    c, pg = open_page(b); open_lesson(pg, tmpf); pg.click('.lr-dot[data-lr-go="2"]'); pg.wait_for_timeout(600)
    ok("an image that fails to load is replaced by its description", pg.locator(".lr-card img").count() == 0 and "Image not available" in pg.locator(".lr-card").inner_text())
    c.close()

    # 4. Spanish and dark mode.
    c, pg = open_page(b, theme="dark", lang="es"); open_lesson(pg)
    ok("Spanish: interface and content in Spanish", pg.locator("#lr-count").inner_text() == "Tarjeta 1 de 7" and "Continuar" in pg.locator(".lr-next").inner_text() and "MARCADOR TEMPORAL" in pg.locator(".lr-card").inner_text())
    ok("Spanish: the page dictionary leaves the lesson alone (data-notr)", pg.locator("#lr-root[data-notr]").count() == 1)
    ok("dark mode is active", pg.evaluate("document.documentElement.getAttribute('data-theme')") == "dark")
    bg = pg.evaluate("getComputedStyle(document.querySelector('.lr-card')).backgroundColor"); fg = pg.evaluate("getComputedStyle(document.querySelector('.lr-content')).color")
    def lum(s):
        r, g, b_ = [int(x) for x in s[s.index("(") + 1:s.index(")")].split(",")[:3]]
        f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b_)
    ratio = (max(lum(bg), lum(fg)) + 0.05) / (min(lum(bg), lum(fg)) + 0.05)
    ok("dark mode: card text contrast at least 4.5:1", ratio >= 4.5, f"{ratio:.1f}:1")
    shot(pg, "05-card1-dark-es")
    pg.click('.lr-dot[data-lr-go="3"]'); pg.wait_for_timeout(150); shot(pg, "06-examples-dark-es")
    pg.click('.lr-dot[data-lr-go="5"]'); pg.wait_for_timeout(150); shot(pg, "07-takeaways-dark-es")
    ok("no page errors (Spanish, dark)", not pg._errs, pg._errs[:2]); c.close()
    c, pg = open_page(b, theme="light"); open_lesson(pg)
    bg = pg.evaluate("getComputedStyle(document.querySelector('.lr-card')).backgroundColor"); fg = pg.evaluate("getComputedStyle(document.querySelector('.lr-content')).color")
    ratio = (max(lum(bg), lum(fg)) + 0.05) / (min(lum(bg), lum(fg)) + 0.05)
    ok("light mode: card text contrast at least 4.5:1", ratio >= 4.5, f"{ratio:.1f}:1"); c.close()

    # 5. District MacBook sizes and 200% zoom (a 1280 × 800 screen at 200% = 640 × 400 CSS pixels).
    for (w, h, label) in [(1280, 800, "MacBook 1280×800"), (1440, 900, "MacBook 1440×900"), (640, 400, "200% zoom")]:
        c, pg = open_page(b, vw=w, vh=h, scale=2 if label == "200% zoom" else 1); open_lesson(pg)
        fits = True
        for i in range(7):
            pg.click(f'.lr-dot[data-lr-go="{i}"]'); pg.wait_for_timeout(60); fits &= no_overflow(pg)
        ok(f"{label}: no sideways scrolling on any card", fits)
        nb = pg.locator(".lr-next").bounding_box()
        ok(f"{label}: Continue is at least 44 px tall", nb and nb["height"] >= 43.5, nb and nb["height"])
        if label == "200% zoom": pg.click('.lr-dot[data-lr-go="3"]'); pg.wait_for_timeout(100); shot(pg, "08-zoom200-examples")
        c.close()

    # 6. Printable version.
    c, pg = open_page(b); open_lesson(pg)
    pg.click(".lr-toollinks a"); pg.wait_for_selector(".lr-print")
    ok("print view lists all 7 cards with answer notes last", pg.locator(".lr-pcard").count() == 7 and pg.locator(".lr-answers").count() == 1)
    shot(pg, "09-print-screen")
    pg.emulate_media(media="print")
    ok("printing hides the teacher tools and buttons", not pg.locator(".lr-tools").is_visible() and not pg.locator(".lr-printbar").is_visible() and not pg.locator("header").first.is_visible())
    pdf = pg.pdf(format="Letter"); pages = pdf.count(b"/Type /Page") - pdf.count(b"/Type /Pages")
    open(os.path.join(SH, "10-print.pdf"), "wb").write(pdf)
    ok("the lesson prints (answer notes on their own page)", 2 <= pages <= 6, f"{pages} pages")
    ok("no page errors (print)", not pg._errs, pg._errs[:2]); c.close()

    # 6b. The real C1 draft lessons from the site (teacher view): every card renders in both languages and pathways.
    # Updated (C1.2): each lesson gained one practice card (README: persuasion 8/9, appeals 10/11, sources 9/10).
    expect = {"u6-understanding-persuasion": (8, 9), "u6-ethos-pathos-logos": (10, 11), "u2-credible-sources": (9, 10)}
    c, pg = open_page(b)
    for lid, (nh, nc) in expect.items():
        pg.goto(BASE + "#/concept/" + lid); pg.wait_for_selector(".lr-card", timeout=8000); pg.wait_for_timeout(150)
        ok(f"C1 {lid}: {nh} high school cards, draft status shown, validator clean", pg.locator(".lr-dot").count() == nh and pg.locator(".lr-chip.is-draft").count() == 1 and pg.locator(".lr-valid").count() == 0)
        pg.click('[data-lr-pv="path:col"]'); pg.wait_for_timeout(120)
        ok(f"C1 {lid}: {nc} college cards", pg.locator(".lr-dot").count() == nc)
        pg.click('[data-lr-pv="path:hs"]'); pg.wait_for_timeout(120)
        steps = 0
        while pg.locator(".lr-next").count() and steps < 20: pg.click(".lr-next"); pg.wait_for_timeout(60); steps += 1
        ok(f"C1 {lid}: Continue walks every card to the end", steps == nh and pg.locator(".lr-end").count() == 1, steps)
    pg.goto(BASE + "#/concept/u6-ethos-pathos-logos"); pg.wait_for_selector(".lr-card"); shot(pg, "11-c1-ethos-intro-en")
    pg.click('.lr-dot[data-lr-go="5"]'); pg.wait_for_timeout(120); shot(pg, "12-c1-ethos-examples-en")
    pg.goto(BASE + "#/concept/u2-credible-sources/review"); pg.wait_for_selector(".lr-card"); pg.wait_for_timeout(150)
    ok("C1 credible sources review: the review plan's 4 cards with its introduction", pg.locator(".lr-dot").count() == 4 and pg.locator(".lr-reviewintro").count() == 1 and "Review" in pg.locator(".lr-chips-row").inner_text())
    shot(pg, "13-c1-credible-review")
    pg.goto(BASE + "#/concept/u6-understanding-persuasion/print"); pg.wait_for_selector(".lr-print"); pg.emulate_media(media="print")
    pdf = pg.pdf(format="Letter"); open(os.path.join(SH, "14-c1-understanding-persuasion-print.pdf"), "wb").write(pdf)
    ok("C1 printable lesson prints", pdf.count(b"/Type /Page") - pdf.count(b"/Type /Pages") >= 2)
    ok("C1: no page errors", not pg._errs, pg._errs[:2]); c.close()
    c, pg = open_page(b, theme="dark", lang="es", support="guided", hash="#/concept/u2-credible-sources")
    pg.wait_for_selector(".lr-card"); pg.wait_for_timeout(150)
    ok("C1 Spanish: credible sources in Spanish with guided side-by-side English", pg.locator("#lr-count").inner_text().startswith("Tarjeta 1 de") and pg.locator(".lr-alt[lang=en]").count() > 0)
    shot(pg, "15-c1-credible-es-dark-guided")
    pg.click('.lr-dot[data-lr-go="4"]'); pg.wait_for_timeout(120); shot(pg, "16-c1-credible-examples-es-dark")
    ok("C1 Spanish: no page errors", not pg._errs, pg._errs[:2]); c.close()
    c, pg = open_page(b, teacher=False, hash="#/concept/u6-ethos-pathos-logos")
    ok("C1: students cannot open a draft lesson", pg.locator(".lr-card").count() == 0 and "Coming soon" in pg.locator("#sl2").inner_text()); c.close()

    # 7. Students: no lesson in L2; nothing stored; requests stay on the site.
    c, pg = open_page(b, teacher=False, hash="#/concept/u6-understanding-persuasion")
    ok("students see 'Coming soon' instead of a lesson", "Coming soon" in pg.locator("#sl2").inner_text() and pg.locator(".lr-card").count() == 0 and pg.locator("#lrFile").count() == 0)
    pg.goto(BASE + "#/concept"); pg.wait_for_timeout(600)
    ok("students have no file preview", pg.locator("#lrFile").count() == 0)
    ok("nothing is stored for concept lessons", not pg.evaluate("Object.keys(localStorage).some(k => /learn|concept|narration/.test(k))"))
    ok("every request stays on this site", all(u.startswith(ORIGIN) for u in pg._reqs))
    ok("no page errors (student)", not pg._errs, pg._errs[:2]); c.close()
    b.close()

srv.shutdown()
print("\n".join(R)); fails = [r for r in R if r.startswith("FAIL")]
print(f"\nScreenshots: {SH}\n{len(R) - len(fails)}/{len(R)} passed"); sys.exit(1 if fails else 0)
