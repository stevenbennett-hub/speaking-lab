# C12 Phase E (Nov 27, 2026): Speaking Lab Conversations, transcript first (Unit 1 pilot).
#   python3 tests/browser/learn_phase_e.py [SHOTS_DIR]
# Checks, in a review build: the optional episode card appears on the first card of the lesson only; with no recording
# there is no player or audio element at all; the transcript opens from the keyboard and shows every turn; the other
# language is one click away (open by default at Level 1); Continue is never blocked and the card is gone on card 2;
# opening it stores nothing new; Spanish; 200% zoom without sideways scrolling; dark mode; the teacher registry page lists
# all 52 lessons; The Misunderstanding shows its standalone note. No page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="pe-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="pesite-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
TEACHER = json.load(open(f"{ROOT}/site/data/access.json"))["teacher"]["codeHash"]
EP = json.load(open(f"{ROOT}/site/data/learn/conversations/u1-conversation-01.json"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
def setup(c, lang="en", support=None, teacher=False):
    kv = {"speakup-path": "hs", "speakup-level": "hs", "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}
    if support: kv["speakup-support-level"] = support
    js = "".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in kv.items())
    if teacher: js += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');localStorage.setItem('slpreview:speakup-teacher-ok','{TEACHER}');"   # review builds are previews (storage under slpreview:)
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + js + "}")
def keys(pg): return pg.evaluate("Object.keys(localStorage).sort()")
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1280, "height": 900}, color_scheme="dark"); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card")
    card = pg.locator(".cv-card")
    ok("the episode card appears on the first card, before the lesson's cards", card.count() == 1 and pg.evaluate("(()=>{const a=document.querySelector('.cv-card'),b=document.querySelector('.lr-stage');return !!(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING))})()"))
    ok("title, optional label and goal", EP["title"]["en"] in card.inner_text() and "Optional" in card.inner_text() and "Connects to today's goal" in card.inner_text())
    ok("no recording: no player and no audio element in the card", card.locator("audio, .nr, [data-nr]").count() == 0)
    # Updated (Nov 28, D2): until likeness approval the card shows name badges; a private review build adds the portraits.
    imgs = card.locator(".cv-person img")
    ok("portraits (private review build) have alt text and real dimensions, or name badges are shown", (imgs.count() > 0 and all(i.get_attribute("alt") and i.get_attribute("width") == "112" for i in imgs.all())) or (card.locator(".cv-person.cv-badge figcaption").count() >= 2 and card.locator(".cv-person img").count() == 0))
    before = keys(pg)
    summ = card.locator(".cv-read > summary"); summ.focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(200)
    turns = card.locator(".cv-read > .cv-turns > li")
    ok("the transcript opens from the keyboard and shows every turn", card.locator(".cv-read").get_attribute("open") is not None and turns.count() == len(EP["turns"]))
    ok("the other language is one click away (closed at Level 2)", card.locator(".cv-other").get_attribute("open") is None)
    card.locator(".cv-other > summary").click(); pg.wait_for_timeout(150)
    ok("Spanish turns are shown on request", EP["turns"][0]["es"] in card.locator(".cv-other").inner_text())
    ok("one optional reflection question with the no-sharing note", card.locator(".cv-q").count() == 1 and "think about it (optional)" in card.inner_text().lower() and "You don't need to write or share your answers." in card.inner_text())
    ok("opening the conversation stores nothing new", keys(pg) == before, [k for k in keys(pg) if k not in before])
    pg.screenshot(path=f"{SH}/pe-card-dark.png", full_page=True)
    pg.locator(".lr-next").click(); pg.wait_for_timeout(400)
    ok("Continue is never blocked, and the card is gone on card 2", pg.locator(".cv-card").count() == 0 and "2" in pg.locator("#lr-count").inner_text())
    pg.goto(B + "index.html#/btp/1"); pg.wait_for_selector(".btp-label")
    ok("The Misunderstanding shows its standalone note", "A standalone case study." in pg.locator(".btp-standalone").inner_text())
    c.close()
    # Level 1 (Understanding Together), Spanish, 200% zoom (640 x 450 at scale 2).
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2); setup(c, "es", "guided"); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-speech-anxiety"); pg.wait_for_selector(".cv-card")
    card = pg.locator(".cv-card"); card.locator(".cv-read > summary").click(); pg.wait_for_timeout(200)
    ok("Spanish card: Spanish title and turns", "Conversaciones de Speaking Lab" in card.inner_text() and json.load(open(f"{ROOT}/site/data/learn/conversations/u1-conversation-04.json"))["title"]["es"] in card.inner_text())
    ok("Level 1: the other language starts open", card.locator(".cv-other").get_attribute("open") is not None)
    ok("200% zoom: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.evaluate("document.documentElement.scrollWidth"))
    pg.screenshot(path=f"{SH}/pe-card-es-zoom.png", full_page=True); c.close()
    # Teacher view: registry and review notes.
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c, teacher=True); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/conversations"); pg.wait_for_selector(".cv-reg")
    # Updated (Nov 28): the page now also has a Beyond the Lesson table (7 closing conversations), so count the openings
    # table only (the sections that are not .cv-recaps).
    ok("teacher registry lists all 52 concept lessons", pg.locator(".cv-reg section:not(.cv-recaps) tbody tr").count() == 52, pg.locator(".cv-reg section:not(.cv-recaps) tbody tr").count())
    ok("…and the seven closing conversations, one in the pilot", pg.locator(".cv-reg .cv-recaps tbody tr").count() == 7 and pg.locator(".cv-reg .cv-recaps").inner_text().count("pilot: shown") == 1)
    ok("registry counts", "52 of 52 conversations drafted" in pg.locator(".cv-reg").inner_text())
    pg.screenshot(path=f"{SH}/pe-registry.png", full_page=True)
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card")
    ok("teacher notes on the card (draft, audio not recorded, aligned cards)", "Audio: not recorded" in pg.locator(".cv-teacher").inner_text() and pg.locator(".cv-teacher a[href*='/card/']").count() >= 3)
    c.close()
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/conversations"); pg.wait_for_timeout(1500)
    ok("students never see the registry page", pg.locator(".cv-reg").count() == 0)
    c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
