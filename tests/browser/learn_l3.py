# Browser checks for answerable knowledge checks and the saved practice record (slice L3). Local only; not run in CI.
#   python3 tests/browser/learn_l3.py [screenshot-folder]      starts its own static server for site/
# Uses the real C1 draft lessons. "Preview" contexts serve data/preview.json, so the page behaves as the development
# preview (lessons visible, storage under slpreview:). "Teacher" contexts use the teacher view on the student site.
import json, os, sys, tempfile, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
EXF = os.path.join(ROOT, "docs/learn/examples/u6-understanding-persuasion.example.json")
TEACHER = json.load(open(os.path.join(SITE, "data/access.json")))["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l3-")
os.makedirs(SH, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
KEY = "speakup-learn-v1"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, preview=True, teacher=False, theme="light", lang="en", vw=1280, vh=800, scale=1, seed=None):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale, accept_downloads=True)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    init = f"localStorage.setItem('{'slpreview:' if preview else ''}speakup-path','hs'); localStorage.setItem('{'slpreview:' if preview else ''}speakup-group','odd'); localStorage.setItem('{'slpreview:' if preview else ''}speakup-theme','{theme}');"
    if lang == "es": init += f"localStorage.setItem('{'slpreview:' if preview else ''}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    if seed is not None: init += f"localStorage.setItem('{'slpreview:' if preview else ''}{KEY}', {json.dumps(seed)});"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    return c

def go(c, hash):
    pg = c.pages[0] if c.pages else c.new_page()
    if not hasattr(pg, "_errs"):
        pg._errs = []; pg._reqs = []
        pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
        pg.clock.install(time="2026-11-09T09:00:00-06:00")
    if pg.url == BASE + hash: pg.reload()  # same address: reload for real (a hash-only goto would not)
    else: pg.goto(BASE + hash)
    pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(500)
    if "concept/" in hash: pg.wait_for_selector(".lr-card,.lr-print,.lr-msg", timeout=8000)
    return pg

def stored(pg, preview=True): return pg.evaluate(f"localStorage.getItem('{KEY}')")  # the preview namespaces this transparently
def raw_keys(pg): return pg.evaluate("(() => { const out = []; const s = Object.getPrototypeOf(localStorage); for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); return out; })()")
def shot(pg, name): pg.add_style_tag(content="header{position:static!important}"); pg.screenshot(path=os.path.join(SH, name + ".png"), full_page=True)

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Answering checks (development preview, as a student would): keyboard, feedback, retries, non-blocking.
    c = ctx(b); pg = go(c, "#/concept/u6-ethos-pathos-logos")
    ok("preview: the lesson opens and saves under the preview's own storage", "Practice is saved on this preview site only" in pg.locator(".lr-tools").inner_text())
    pg.click('.lr-dot[data-lr-go="6"]'); pg.wait_for_timeout(150)
    ok("the check is an accessible fieldset with radio buttons", pg.locator("fieldset.lr-check legend").count() == 1 and pg.locator("fieldset.lr-check input[type=radio]").count() == 3)
    pg.click("[data-lr-check-go]"); pg.wait_for_timeout(120)
    ok("checking with no choice asks for an answer and records nothing", "Choose an answer first" in pg.locator(".lr-fb").inner_text() and '"attempted":[]' in (stored(pg) or ""))
    pg.locator("fieldset.lr-check input[type=radio]").first.focus(); pg.keyboard.press("Space")
    ok("keyboard: Space selects a choice", pg.locator("fieldset.lr-check input[type=radio]").first.is_checked())
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(80)
    ok("keyboard: arrow keys move within the choices and never change the card", pg.locator("#lr-count").inner_text() == "Card 7 of 10" and pg.locator("fieldset.lr-check input[type=radio]").nth(1).is_checked())
    # choose the first (wrong) option and check with the keyboard
    pg.locator("fieldset.lr-check input[type=radio]").first.check(); pg.locator("[data-lr-check-go]").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
    fb = pg.locator(".lr-fb").inner_text()
    ok("a wrong answer: Not yet, that choice's feedback, the explanation, and an invitation to retry", "Not yet." in fb and "Your choice A:" in fb and "Explanation:" in fb and "check again" in fb, fb[:120])
    ok("the feedback region is a polite live region", pg.locator(".lr-fb[role=status][aria-live=polite]").count() == 1)
    ok("Continue stays available after a wrong answer", pg.locator(".lr-next").is_enabled())
    s1 = json.loads(stored(pg)); e1 = s1["placements"]["u6-ethos-pathos-logos@w13d1"]
    ok("recorded: attempted, not correct", e1["attempted"] == ["k1"] and e1["correct"] == [], e1)
    shot(pg, "01-check-not-yet")
    right = [i for i in range(3) if "Pathos" in pg.locator("fieldset.lr-check label").nth(i).inner_text()][0]
    pg.locator("fieldset.lr-check input[type=radio]").nth(right).check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(150)
    ok("a retry with the right answer: Correct", "Correct." in pg.locator(".lr-fb").inner_text())
    shot(pg, "02-check-correct")
    pg.locator("fieldset.lr-check input[type=radio]").first.check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(150)
    e2 = json.loads(stored(pg))["placements"]["u6-ethos-pathos-logos@w13d1"]
    ok("unlimited retries; a later wrong try never removes the correct record", e2["attempted"] == ["k1"] and e2["correct"] == ["k1"], e2)
    raw = stored(pg)
    ok("privacy: the record holds no answer choices or text", not any(x in raw for x in ['"a"', '"b"', '"c"', "Pathos", "Ethos", "sel"]), raw[:160])
    real = pg.evaluate("Object.keys(localStorage)")  # the browser's actual key names (the preview prefixes them)
    ok("preview storage is separate: stored as slpreview:speakup-learn-v1, never as the student key", "slpreview:speakup-learn-v1" in real and "speakup-learn-v1" not in real, [k for k in real if "learn" in k])
    # 2. Reload and resume.
    pg.click('.lr-dot[data-lr-go="5"]'); pg.wait_for_timeout(100)
    pg = go(c, "#/concept/u6-ethos-pathos-logos")
    ok("reloading resumes at the saved card (card 6)", pg.locator("#lr-count").inner_text() == "Card 6 of 10")
    ok("a 'welcome back' note offers the first card", "Welcome back" in pg.locator(".lr-resume").inner_text())
    shot(pg, "03-resumed")
    pg.click('.lr-resume [data-lr-go="0"]'); pg.wait_for_timeout(120)
    ok("Start from the first card works and the note goes away", pg.locator("#lr-count").inner_text() == "Card 1 of 10" and pg.locator(".lr-resume").count() == 0)
    pg.click('.lr-dot[data-lr-go="6"]'); pg.wait_for_timeout(100)
    ok("an earlier correct answer is acknowledged on return; the choice itself is not kept", "answered this correctly before" in pg.locator(".lr-card").inner_text() and pg.locator("fieldset.lr-check input:checked").count() == 0)
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(60)
    # Updated (C12 Phase B): the completion screen folds the practice record under "Your practice record · Sources and
    # credits" (still on the page, read here as its text content); the wording checked is unchanged.
    rec = pg.locator(".lr-record").text_content()
    ok("the end panel shows the practice record in plain words", "reached every card" in rec and "1 of 1" in rec and "isn't a grade" in rec, rec[:140])
    ok("finished is recorded", json.loads(stored(pg))["placements"]["u6-ethos-pathos-logos@w13d1"]["finished"] == "2026-11-09")
    shot(pg, "04-record")
    # 3. Backup and restore.
    pg.evaluate("document.querySelector('[data-mywork=\"1\"]').click()"); pg.wait_for_timeout(300)
    with pg.expect_download() as dl: pg.click("#mwBackup")
    bj = json.load(open(dl.value.path(), encoding="utf-8"))
    ok("Back Up My Progress includes the practice record", "speakup-learn-v1" in bj["data"])
    bpath = os.path.join(SH, "backup.json"); json.dump(bj, open(bpath, "w"))
    c.close()
    c = ctx(b); pg = go(c, "#/today"); pg.evaluate("document.querySelector('[data-mywork=\"1\"]').click()"); pg.wait_for_timeout(300)
    pg.on("dialog", lambda d: d.accept()); pg.set_input_files("#mwFile", bpath); pg.wait_for_timeout(1500)
    pg = go(c, "#/concept/u6-ethos-pathos-logos")
    rs = json.loads(stored(pg) or "{}").get("placements", {}).get("u6-ethos-pathos-logos@w13d1", {})
    ok("restoring a backup brings the record back", rs.get("finished") == "2026-11-09" and rs.get("correct") == ["k1"], rs)
    ok("…and the lesson resumes at the saved card", pg.locator("#lr-count").inner_text() == "Card 10 of 10" and pg.locator(".lr-resume").count() == 1, pg.locator("#lr-count").inner_text())
    c.close()

    # 4. Independent initial and review records (credible sources: w03d4, then the w13d4 review).
    c = ctx(b); pg = go(c, "#/concept/u2-credible-sources")
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(50)
    pg = go(c, "#/concept/u2-credible-sources/review")
    ok("the review starts at its first card (its own record)", pg.locator("#lr-count").inner_text() == "Card 1 of 4" and pg.locator(".lr-resume").count() == 0)
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(50)
    ok("the review's record mentions the earlier lesson only as information", "This review keeps its own record" in pg.locator(".lr-record").text_content())
    S = json.loads(stored(pg))["placements"]
    ok("two separate records: w03d4 and w13d4", set(S) >= {"u2-credible-sources@w03d4", "u2-credible-sources@w13d4"} and S["u2-credible-sources@w03d4"]["finished"] and S["u2-credible-sources@w13d4"]["finished"])
    shot(pg, "05-review-record")
    c.close()

    # Updated (C1.2): card counts include each lesson's new practice card (appeals 10 cards for high school, persuasion
    # 8). The saved card at the end of the appeals lesson is now card 10 (the lab card moved after the practice card).
    # 5. Malformed and outdated saved data.
    c = ctx(b, seed="{not json"); pg = go(c, "#/concept/u6-understanding-persuasion")
    ok("malformed saved data: the lesson opens at card 1 without errors", pg.locator("#lr-count").inner_text() == "Card 1 of 8" and not pg._errs)
    ok("…and is replaced by a valid record", json.loads(stored(pg))["v"] == 1)
    c.close()
    old = json.dumps({"v": 1, "placements": {"u6-understanding-persuasion@w13d1": {"version": "0.1.0", "card": "c99", "attempted": ["k1"], "correct": ["k1"]}}, "days": {}})
    c = ctx(b, seed=old); pg = go(c, "#/concept/u6-understanding-persuasion")
    ok("a saved card that no longer exists: start at card 1", pg.locator("#lr-count").inner_text() == "Card 1 of 8")
    c.close()
    major = json.dumps({"v": 1, "placements": {"u6-understanding-persuasion@w13d1": {"version": "9.0.0", "card": "c04", "attempted": [], "correct": []}}, "days": {}})
    c = ctx(b, seed=major); pg = go(c, "#/concept/u6-understanding-persuasion")
    ok("a different MAJOR version: start at card 1 (the lesson was rebuilt)", pg.locator("#lr-count").inner_text() == "Card 1 of 8")
    c.close()
    same = json.dumps({"v": 1, "placements": {"u6-understanding-persuasion@w13d1": {"version": "0.1.0", "card": "c04", "attempted": [], "correct": []}}, "days": {}})
    c = ctx(b, seed=same); pg = go(c, "#/concept/u6-understanding-persuasion")
    ok("the same MAJOR version: resume at the saved card", pg.locator("#lr-count").inner_text() == "Card 4 of 8")
    c.close()

    # 6. Teacher preview isolation: teacher view on the student site, and a lesson file from this computer.
    c = ctx(b, preview=False, teacher=True); pg = go(c, "#/concept/u6-ethos-pathos-logos")
    ok("teacher view says practice isn't saved", "never changes a student's record" in pg.locator(".lr-tools").inner_text())
    pg.click('.lr-dot[data-lr-go="6"]'); pg.locator("fieldset.lr-check input[type=radio]").first.check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(100)
    tfb = pg.locator(".lr-fb").inner_text()
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(50)
    ok("teacher view: checks work, and the record says teacher preview", "Not yet." in tfb and "Teacher preview" in pg.locator(".lr-record").text_content(), tfb[:40])
    ok("teacher view: nothing written to speakup-learn-v1", stored(pg) is None and not any("learn" in k for k in raw_keys(pg)))
    pg = go(c, "#/concept"); pg.set_input_files("#lrFile", EXF); pg.wait_for_selector(".lr-card"); pg.click('.lr-dot[data-lr-go="4"]')
    pg.locator("fieldset.lr-check input[type=radio]").nth(1).check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(100)
    ok("a lesson file from this computer: checks work", "Correct." in pg.locator(".lr-fb").inner_text())
    ok("…and nothing is written", stored(pg) is None)
    ok("no page errors (teacher)", not pg._errs, pg._errs[:2]); c.close()
    c = ctx(b, preview=True, teacher=True); pg = go(c, "#/concept"); pg.set_input_files("#lrFile", EXF); pg.wait_for_selector(".lr-card")
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(40)
    ok("a lesson file on the preview site is not saved either", stored(pg) is None and "Teacher preview" in pg.locator(".lr-record").text_content())
    c.close()
    # Students on the student site still can't open a lesson (L5 brings lessons into Today's Lesson).
    c = ctx(b, preview=False); pg = go(c, "#/concept/u6-ethos-pathos-logos")
    ok("students on the student site: 'Coming soon', nothing stored", pg.locator(".lr-card").count() == 0 and stored(pg) is None); c.close()

    # 7. Spanish, dark mode, 200% zoom, MacBook sizes.
    c = ctx(b, theme="dark", lang="es"); pg = go(c, "#/concept/u6-ethos-pathos-logos"); pg.click('.lr-dot[data-lr-go="6"]')
    pg.locator("fieldset.lr-check input[type=radio]").first.check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(120)
    fb = pg.locator(".lr-fb").inner_text()
    ok("Spanish: check and feedback in Spanish", "Todavía no." in fb and "Revisar mi respuesta" in pg.locator("[data-lr-check-go]").inner_text(), fb[:80])
    shot(pg, "06-check-es-dark")
    ok("no page errors (Spanish, dark)", not pg._errs, pg._errs[:2]); c.close()
    for (w, h, label, sc) in [(1280, 800, "MacBook 1280×800", 1), (1440, 900, "MacBook 1440×900", 1), (640, 400, "200% zoom", 2)]:
        c = ctx(b, vw=w, vh=h, scale=sc); pg = go(c, "#/concept/u6-ethos-pathos-logos"); pg.click('.lr-dot[data-lr-go="6"]')
        pg.locator("fieldset.lr-check input[type=radio]").first.check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(100)
        fits = pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1")
        lab = pg.locator("label.lr-choice").first.bounding_box(); btn = pg.locator("[data-lr-check-go]").bounding_box()
        ok(f"{label}: no sideways scrolling; choices and Check are at least 44 px tall", fits and lab["height"] >= 43.5 and btn["height"] >= 43.5, f"{lab['height']:.0f}/{btn['height']:.0f}")
        if label == "200% zoom": shot(pg, "07-check-zoom200")
        c.close()

    # 8. Network and storage keys.
    c = ctx(b); pg = go(c, "#/concept/u6-understanding-persuasion")
    while pg.locator(".lr-next").count(): pg.click(".lr-next"); pg.wait_for_timeout(40)
    ok("every request stays on this site", all(u.startswith(ORIGIN) for u in pg._reqs))
    ok("concept lessons write only speakup-learn-v1", [k for k in raw_keys(pg) if "learn" in k] == ["speakup-learn-v1"], raw_keys(pg))
    c.close()
    b.close()

srv.shutdown()
print("\n".join(R)); fails = [r for r in R if r.startswith("FAIL")]
print(f"\nScreenshots: {SH}\n{len(R) - len(fails)}/{len(R)} passed"); sys.exit(1 if fails else 0)
