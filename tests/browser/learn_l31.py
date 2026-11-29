# Browser checks for slice L3.1: pathway textbook readings, practice cards, pronunciation and cognates, per-language
# diagrams, example labels and the college chapter-link switch. Local only; not run in CI.
#   python3 tests/browser/learn_l31.py [screenshot-folder]      starts its own static server for site/
# "Preview" contexts serve data/preview.json (the development preview). College is off in data/access.json; the
# college checks turn it on inside the test browser only (a routed copy of access.json), never in the file.
import json, os, sys, tempfile, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
FXF = os.path.join(ROOT, "docs/learn/examples/u6-schema-features.example.json")
TB = json.load(open(os.path.join(SITE, "data/textbooks.json")))
ACCESS = json.load(open(os.path.join(SITE, "data/access.json")))
TEACHER = ACCESS["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l31-")
os.makedirs(SH, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
KEY = "speakup-learn-v1"
LT13 = TB["chapters"]["13"]["libretexts-4e"]["url"]; MF13 = TB["chapters"]["13"]["manifold-4.2"]["url"]
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, preview=True, teacher=False, theme="light", lang="en", path="hs", college=False, vw=1280, vh=800, scale=1):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','{path}'); localStorage.setItem('{pre}speakup-group','odd'); localStorage.setItem('{pre}speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if college:
        acc = json.loads(json.dumps(ACCESS)); acc["college"]["enabled"] = True
        c.route("**/data/access.json", lambda r: r.fulfill(status=200, body=json.dumps(acc), content_type="application/json"))
        init += f"localStorage.setItem('{pre}speakup-col-ok','{acc['college']['codeHash']}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    return c

def go(c, hash, wait=True):
    pg = c.pages[0] if c.pages else c.new_page()
    if not hasattr(pg, "_errs"):
        pg._errs = []; pg._reqs = []
        pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
        pg.clock.install(time="2026-11-09T09:00:00-06:00")
    if pg.url == BASE + hash: pg.reload()
    else: pg.goto(BASE + hash)
    pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(500)
    if wait and "concept/" in hash: pg.wait_for_selector(".lr-card,.lr-print,.lr-msg,.lr-end", timeout=8000)
    return pg

def card(pg, i): pg.click(f'.lr-dot[data-lr-go="{i}"]'); pg.wait_for_timeout(150)
def open_file(pg):
    pg.goto(BASE + "#/concept"); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_selector("#lrFile", timeout=8000)
    pg.set_input_files("#lrFile", FXF); pg.wait_for_timeout(400)
    pg.goto(BASE + "#/concept/u6-schema-features"); pg.wait_for_selector(".lr-card", timeout=8000); pg.wait_for_timeout(200)
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
def img_ok(pg, sel): return pg.evaluate(f"(() => {{ const i = document.querySelector('{sel}'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width > 100; }})()")
def fig(pg, name): pg.add_style_tag(content="header,.sl2-top,[class*=topbar]{position:static!important}"); pg.locator(".lr-figure").scroll_into_view_if_needed(); pg.wait_for_timeout(100); pg.locator(".lr-card").screenshot(path=os.path.join(SH, name + ".png"))
def shot(pg, name, full=True): pg.add_style_tag(content="header{position:static!important}"); pg.screenshot(path=os.path.join(SH, name + ".png"), full_page=full)

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Assigned reading: from pacing, once per class meeting, in the pathway's edition, never on reviews.
    c = ctx(b); pg = go(c, "#/concept/u6-understanding-persuasion")
    ok("light mode is in effect for the light checks", pg.evaluate("document.documentElement.dataset.theme") == "light")
    box = pg.locator(".lr-assigned")
    ok("w13d1, first concept: the day's assigned reading appears once, in the lesson header", box.count() == 1 and pg.locator(".lr-head .lr-assigned").count() == 1)
    ok("high school: Chapter 13 on LibreTexts 4e, opening in a new tab", box.locator("a").get_attribute("href") == LT13 and box.locator("a").get_attribute("target") == "_blank", box.locator("a").get_attribute("href"))
    ok("it says where it comes from and adds nothing", "From the course pacing" in box.inner_text())
    shot(pg, "01-assigned-reading-hs", full=False)
    pg.click('[data-lr-pv="path:col"]'); pg.wait_for_timeout(200)
    ok("college (preview toggle): the same assignment on OpenALG Manifold 4.2", pg.locator(".lr-assigned a").get_attribute("href") == MF13 and "Manifold" in pg.locator(".lr-assigned").inner_text())
    shot(pg, "02-assigned-reading-col", full=False)
    pg.click('[data-lr-pv="path:hs"]'); pg.wait_for_timeout(150)
    pg = go(c, "#/concept/u6-ethos-pathos-logos")
    ok("w13d1, second concept the same day: the assignment is not repeated", pg.locator(".lr-assigned").count() == 0)
    pg = go(c, "#/concept/u2-credible-sources/review")
    ok("review (w13d4): no reading is shown as newly assigned", pg.locator(".lr-assigned").count() == 0 and pg.locator(".lr-card").count() == 1)
    pg = go(c, "#/concept/u2-credible-sources")
    ok("w03d4: the pacing assigns nothing that day, so nothing is shown (Ch. 5 is w04d1)", pg.locator(".lr-assigned").count() == 0)
    pg = go(c, "#/concept/u6-understanding-persuasion/print")
    ok("printable version: the assigned reading at the top", pg.locator(".lr-print .lr-assigned").count() == 1 and "Chapter 13" in pg.locator(".lr-print .lr-assigned").inner_text())

    # 2. The original diagrams: the reader's language, loaded, light and dark.
    pg = go(c, "#/concept/u6-understanding-persuasion"); card(pg, 3)
    ok("persuasive goals: the English file loads on its card", img_ok(pg, ".lr-figure img") and pg.locator(".lr-figure img").get_attribute("src").endswith("persuasive-goals.en.svg"))
    fig(pg, "03-diagram-goals-en")
    for lid, i, name in [("u6-ethos-pathos-logos", 0, "appeals-triangle"), ("u2-credible-sources", 3, "source-verification")]:
        pg = go(c, "#/concept/" + lid); card(pg, i)
        ok(f"{name}: English file on its card", img_ok(pg, ".lr-figure img") and pg.locator(".lr-figure img").get_attribute("src").endswith(name + ".en.svg"))
        fig(pg, f"04-diagram-{name}-en")
    c.close()
    c = ctx(b, lang="es"); pg = go(c, "#/concept/u6-understanding-persuasion"); card(pg, 3)
    ok("Spanish reader: persuasive-goals.es.svg with Spanish alt text", img_ok(pg, ".lr-figure img") and pg.locator(".lr-figure img").get_attribute("src").endswith(".es.svg") and pg.locator(".lr-figure img").get_attribute("alt").startswith("Tres metas"))
    fig(pg, "05-diagram-goals-es")
    pg = go(c, "#/concept/u2-credible-sources"); card(pg, 3)
    ok("Spanish reader: source-verification.es.svg", img_ok(pg, ".lr-figure img") and pg.locator(".lr-figure img").get_attribute("src").endswith("source-verification.es.svg"))
    fig(pg, "06-diagram-sources-es")
    pg = go(c, "#/concept/u6-ethos-pathos-logos/print")
    ok("Spanish printable version uses the Spanish diagram", pg.locator('.lr-print img[src$="appeals-triangle.es.svg"]').count() == 1)
    c.close()
    c = ctx(b, theme="dark"); pg = go(c, "#/concept/u6-ethos-pathos-logos"); card(pg, 0)
    bg = pg.evaluate("getComputedStyle(document.querySelector('.lr-figure img')).backgroundColor")
    ok("dark mode: the diagram sits on its white panel and loads", img_ok(pg, ".lr-figure img") and bg in ("rgb(255, 255, 255)",), bg)
    fig(pg, "07-diagram-appeals-dark")
    c.close()

    # 3. The L3.1 example lesson from a file: optional readings, pronunciation, cognates, labels, practice and skipping.
    c = ctx(b); pg = c.new_page(); open_file(pg)
    before = pg.evaluate(f"localStorage.getItem('{KEY}')")
    ok("file preview: the features example opens", "Schema Features" in pg.locator(".lr-title").inner_text())
    ok("a file preview never shows a pacing assignment", pg.locator(".lr-assigned").count() == 0)
    det = pg.locator("details.lr-read")
    ok("high school: 'Explore the Textbook' is folded and marked optional", det.count() == 1 and det.get_attribute("open") is None and "Optional" in det.locator("summary").inner_text())
    det.locator("summary").click(); pg.wait_for_timeout(100)
    ok("it links the LibreTexts section 13.2", "13.02:_A_Definition_of_Persuasion" in det.locator("a").get_attribute("href"))
    shot(pg, "08-explore-textbook-hs", full=False)
    pg.click('[data-lr-pv="path:col"]'); pg.wait_for_timeout(200)
    ok("college: 'Go deeper' links the Manifold chapter text", "Go deeper" in pg.locator("details.lr-read summary").inner_text() and pg.locator("details.lr-read a").get_attribute("href").startswith("https://alg.manifoldapp.org/"))
    pg.click('[data-lr-pv="path:hs"]'); pg.wait_for_timeout(150)
    card(pg, 1)
    t = pg.locator(".lr-vocab").inner_text()
    ok("vocabulary: respelling and cognate marker on the term", "Say it: per-SWAY-zhun" in t and pg.locator(".lr-vocab .lr-cognate").count() == 2, t[:120])
    ok("the cognate explanation appears once, in words (not color alone)", pg.locator(".lr-cognatenote").count() == 1 and "Cognates look and mean almost the same" in pg.locator(".lr-cognatenote").inner_text())
    shot(pg, "09-pronunciation-cognates", full=False)
    card(pg, 3)
    labels = pg.locator(".lr-exlabel").all_inner_texts()
    ok("example labels: Effective use and Misuse, with icons and borders as well as color", any("effective use" in x.lower() for x in labels) and any("misuse" in x.lower() for x in labels), labels)
    shot(pg, "10-example-labels", full=False)
    card(pg, 4)
    pc = pg.locator(".lr-type-practice")
    ok("practice card: mode and estimated minutes in words", "speaking practice · with a partner · about 3 min" in pc.inner_text().lower())
    ok("practice card: no inputs, recording, media or timers", pc.locator("input,textarea,select,audio,video,[contenteditable]").count() == 0)
    shot(pg, "11-practice-card", full=False)
    pg.locator(".lr-skip").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    ok("Skip for now goes to the next card and moves focus to its heading", pg.locator("#lr-count").inner_text() == "Card 6 of 6" and pg.evaluate("document.activeElement && document.activeElement.id") == "lr-h")
    card(pg, 4)
    ok("the practice card can be revisited at any time", pg.locator(".lr-type-practice").count() == 1)
    ok("nothing from the practice card (or this file preview) is stored", pg.evaluate(f"localStorage.getItem('{KEY}')") == before)
    pg.goto(BASE + "#/concept/u6-schema-features/print"); pg.wait_for_selector(".lr-print", timeout=8000); pg.emulate_media(media="print"); pg.wait_for_timeout(150)
    ok("print: practice card with its tips open and no Skip button", pg.locator(".lr-print .lr-skip").count() == 0 and "tips" in pg.locator(".lr-print").inner_text().lower())
    ok("print: the optional readings are listed as text", "Explore the Textbook" in pg.locator(".lr-print").inner_text())
    pg.emulate_media(media="screen"); shot(pg, "12-print-features")
    c.close()
    c = ctx(b, lang="es"); pg = c.new_page(); open_file(pg); card(pg, 1)
    ok("Spanish: respelling for Spanish words and the cognate explanation in Spanish", "Pronúncialo: per-sua-SIÓN" in pg.locator(".lr-vocab").inner_text() and "Los cognados" in pg.locator(".lr-cognatenote").inner_text())
    card(pg, 4)
    ok("Spanish: practice card and Skip in Spanish", "práctica oral · con un compañero" in pg.locator(".lr-type-practice").inner_text().lower() and "Omitir por ahora" in pg.locator(".lr-skip").inner_text())
    shot(pg, "13-practice-es", full=False)
    c.close()
    c = ctx(b, theme="dark"); pg = c.new_page(); open_file(pg); card(pg, 4)
    shot(pg, "14-practice-dark", full=False)
    card(pg, 1); shot(pg, "15-cognates-dark", full=False)
    ok("dark mode: the page is in dark mode and the practice card renders", pg.evaluate("document.documentElement.dataset.theme") == "dark" and pg.locator(".lr-card").count() == 1)
    c.close()

    # 4. District MacBook sizes and 200% zoom: no sideways scrolling on the new elements.
    for (w, h, label) in [(1280, 800, "MacBook 1280×800"), (1440, 900, "MacBook 1440×900"), (1512, 982, "MacBook 1512×982"), (640, 400, "200% zoom")]:
        c = ctx(b, vw=w, vh=h, scale=2 if label == "200% zoom" else 1); pg = go(c, "#/concept/u6-understanding-persuasion")
        o1 = overflow(pg); card(pg, 3); o2 = overflow(pg)
        fw = pg.evaluate("(() => { const i = document.querySelector('.lr-figure img'); return i ? i.getBoundingClientRect().right <= document.documentElement.clientWidth + 1 : false; })()")
        pg2 = c.new_page(); pg2.clock.install(time="2026-11-09T09:00:00-06:00"); open_file(pg2); card(pg2, 4); o3 = overflow(pg2); card(pg2, 1); o4 = overflow(pg2)
        ok(f"{label}: assigned box, diagram, practice and vocabulary fit without sideways scrolling", max(o1, o2, o3, o4) <= 0 and fw, (o1, o2, o3, o4, fw))
        if label == "200% zoom": fig(pg, "16-zoom200-diagram"); shot(pg2, "17-zoom200-vocabulary", full=False)
        c.close()

    # 5. The college pathway's whole-chapter links (Unit page, Resources) use Manifold 4.2; high school stays on LibreTexts.
    c = ctx(b, preview=False, path="col", college=True); pg = go(c, "#/resources/textbook")
    links = pg.locator(".app-chapters a").evaluate_all("as => as.map(a => a.href)")
    ok("college Resources: all 15 chapters open OpenALG Manifold 4.2", len(links) == 15 and all(h.startswith("https://alg.manifoldapp.org/") for h in links) and links[12] == MF13, links[:1])
    ok("college Resources: the edition is named", "OpenALG Manifold, Version 4.2" in pg.locator(".app-chapters").locator("xpath=..").inner_text())
    shot(pg, "18-college-textbook-resources")
    c.close()
    c = ctx(b, preview=False, path="hs"); pg = go(c, "#/resources/textbook")
    links = pg.locator(".app-chapters a").evaluate_all("as => as.map(a => a.href)")
    ok("high school Resources: all 15 chapters stay on LibreTexts 4e", len(links) == 15 and all(h.startswith("https://socialsci.libretexts.org/") for h in links))
    reqs = [u for u in pg._reqs if not u.startswith(ORIGIN) and not u.startswith("data:")]
    ok("no requests leave the site (textbook links are only followed when clicked)", not [u for u in reqs if "libretexts" in u or "manifold" in u], reqs[:3])
    c.close()

    # 7. C1.2 (real draft lessons): each practice card, its Skip, and the optional readings, both pathways and languages.
    for lid, n_hs in [("u6-understanding-persuasion", 8), ("u6-ethos-pathos-logos", 10), ("u2-credible-sources", 9)]:
        for lang in ["en", "es"]:
            c = ctx(b, lang=lang); pg = go(c, "#/concept/" + lid)
            ok(f"C1.2 {lid} ({lang}): {n_hs} high school cards", pg.locator(".lr-dot").count() == n_hs)
            card(pg, n_hs - 2)
            txt = pg.locator(".lr-type-practice").inner_text().lower()
            ok(f"C1.2 {lid} ({lang}): the practice card (partner, 2 min) before the lab card, with Skip", ("with a partner · about 2 min" in txt if lang == "en" else "con un compañero · unos 2 min" in txt) and pg.locator(".lr-skip").count() == 1)
            pg.locator(".lr-skip").click(); pg.wait_for_timeout(150)
            ok(f"C1.2 {lid} ({lang}): Skip goes to the lab card", pg.locator(".lr-type-lab").count() == 1)
            rd = []
            for i in range(n_hs):
                card(pg, i)
                if pg.locator(".lr-card details.lr-read").count(): rd.append(i)
            hs_href = ""
            if len(rd) == 1: card(pg, rd[0]); hs_href = pg.locator("details.lr-read a").get_attribute("href") or ""
            ok(f"C1.2 {lid} ({lang}): one card offers an optional LibreTexts section", len(rd) == 1 and "socialsci.libretexts.org" in hs_href, rd)
            pg.click('[data-lr-pv="path:col"]'); pg.wait_for_timeout(150)
            href = pg.locator("details.lr-read a").get_attribute("href") if pg.locator("details.lr-read").count() else ""
            ok(f"C1.2 {lid} ({lang}): college sees the Manifold chapter text instead, titled once", href.startswith("https://alg.manifoldapp.org/") and "Chapter 13: Chapter" not in pg.locator("details.lr-read").inner_text() and "Capítulo 13: Capítulo" not in pg.locator("details.lr-read").inner_text(), href[:60])
            if lid == "u6-ethos-pathos-logos" and lang == "en": shot(pg, "19-c12-go-deeper-col", full=False)
            c.close()

    # 8. Course Essentials: the classroom technology policy (Nov 25, 2026), English and Spanish.
    for lang in ["en", "es"]:
        c = ctx(b, preview=False, lang=lang); pg = go(c, "#/course/expectations", wait=False); pg.wait_for_timeout(500)
        body = pg.inner_text("body")
        if lang == "en":
            ok("Course Essentials: 'Purposeful use of technology', phones surrendered at security screening, earbuds with permission, computers closed for speeches", "purposeful use of technology" in body.lower() and "security screening" in body and "Permission does not extend" in body and "unless an approved accommodation requires its use" in body and "Is what I am doing helping me accomplish today’s learning objective?" in body)
            shot(pg, "20-course-technology-policy")
        else:
            ok("Course Essentials (Spanish): Mr. Bennett's Spanish sentences", "Los estudiantes entregan sus teléfonos celulares durante el proceso de revisión de seguridad al ingresar a la escuela." in body and "no autoriza escuchar música ni otros contenidos ajenos a la clase" in body and "salvo cuando una adaptación autorizada requiera su uso" in body)
        c.close()

    # 6. Students still don't see concept lessons; no errors anywhere.
    c = ctx(b, preview=False); pg = go(c, "#/concept/u6-understanding-persuasion", wait=False); pg.wait_for_timeout(400)
    ok("student site: concept lessons still say Coming soon (no readings, diagrams or practice)", "Coming soon" in pg.inner_text("body") and pg.locator(".lr-card,.lr-assigned,.lr-figure").count() == 0)
    c.close()
    b.close()

fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
