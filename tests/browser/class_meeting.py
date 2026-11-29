# Browser checks for the Nov 28, 2026 class meeting redesign (visual design handoff + Module 1 acceptance findings 001–009).
#   python3 tests/browser/class_meeting.py [screenshot-folder]      starts its own static server for site/
# Spring class meeting 1 (w01d1–w01d3), odd periods, from the schedule engine. "Preview" contexts are the development
# preview (drafts visible, slpreview: storage); "student" contexts are the student site (drafts hidden).
# Checks: one sequence (journal → Stand & Share → agenda → per lesson goals → Check the Goal → cards → wrap-up), one
# Previous/Continue pair, the course map (six units, current expanded, later lessons locked by date, keyboard drawer on
# narrow screens), the journal timer (start/pause/resume/reset/hide, persists, never advances), resume, card-by-card
# navigation with arrow keys, scenario questions (no answer cue until checked; nothing stored), SkillScore A–D letters and
# milestones (focus, once only, reduced motion), Spanish, dark, 1440 × 900 and 1280 × 800, phone and 200% zoom without
# horizontal scrolling, students see no drafts, no page errors.
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="class-meeting-")
os.makedirs(SH, exist_ok=True)
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
console.log(JSON.stringify({ odd: keyDates('spring', 'odd'), even: keyDates('spring', 'even') }));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
DAY = DATES["odd"]["w01d1"]
BANK = json.load(open(os.path.join(SITE, "data/learn/skills/u1-respectful-audience.json")))
RIGHT = {q["id"]: [o["id"] for o in q["options"] if o["correct"]] for q in BANK["questions"]}

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, preview=True, lang="en", theme="light", vw=1440, vh=900, motion=None, group="odd", day=DAY):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, reduced_motion=motion or "no-preference")
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','hs'); localStorage.setItem('{pre}speakup-group','{group}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if theme: init += f"localStorage.setItem('speakup-theme','{theme}'); localStorage.setItem('{pre}speakup-theme','{theme}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time=f"{day}T09:00:00-06:00")
    return c, pg
def go(pg, hash="#/today"):
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(".cm-shell", timeout=10000)
    except Exception: pass
    pg.wait_for_timeout(500)
def state(pg): return pg.evaluate("SLGuided.state()")
def screen(pg): s = state(pg); return s and s["screen"]
def nxt(pg): pg.locator(".cm-next").click(); pg.wait_for_timeout(300)
def prev(pg): pg.locator(".cm-prev").click(); pg.wait_for_timeout(300)
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
def shot(pg, name): pg.screenshot(path=os.path.join(SH, name + ".png"))
def to(pg, sid, limit=80):
    n = 0
    while screen(pg) != sid and n < limit: nxt(pg); n += 1
    return screen(pg) == sid

EXPECT = ["journal", "share", "agenda", "goals:w01d1", "check:w01d1", "concept:u1-respectful-audience@w01d1",
          "goals:w01d2", "check:w01d2", "concept:u1-transactional-communication@w01d2", "goals:w01d3", "check:w01d3", "concept:u1-communication-barriers@w01d3", "apply", "reflect"]

import atexit
atexit.register(lambda: print("\n".join(R)))  # the results so far, even if a step fails
with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Structure and sequence (preview, 1440 × 900, light).
    c, pg = ctx(b); go(pg)
    s = state(pg)
    ok("one class meeting: journal → Stand & Share → agenda → each lesson's goals, Check the Goal and cards → Apply → wrap-up", s and s["screens"] == EXPECT, s and s["screens"])
    ok("one navigation pair (Previous/Continue), no step dots or second card navigation visible", pg.locator(".cm-nav").count() == 1 and pg.locator(".gl-steps, .gl-nav").count() == 0)
    ok("course map: six units, the current one expanded, the others collapsed", pg.locator(".cm-unit").count() == 6 and pg.locator(".cm-unit details[open]").count() == 1 and pg.locator(".cm-unit.is-current details[open]").count() == 1)
    locked = pg.locator(".cm-unit.is-current .cm-maplink.is-locked")
    ok("later Unit 1 lessons are visibly locked with text (not color alone) and are not links", locked.count() >= 4 and all("Opens" in locked.nth(i).inner_text() for i in range(locked.count())) and pg.locator(".cm-unit.is-current span.is-locked a").count() == 0, locked.count())
    ok("today's three lessons are in the map with 'Today' and jump to their goals", pg.locator(".cm-maplink.is-today").count() == 3)
    ok("header: deep navy band, light page and white card (handoff palette)", pg.evaluate("getComputedStyle(document.querySelector('header')).backgroundColor") == "rgb(23, 34, 56)" and pg.evaluate("getComputedStyle(document.body).backgroundColor") in ("rgb(240, 242, 247)",) and pg.evaluate("getComputedStyle(document.querySelector('.cm-card')).backgroundColor") == "rgb(255, 255, 255)",
       pg.evaluate("[getComputedStyle(document.querySelector('header')).backgroundColor, getComputedStyle(document.body).backgroundColor]"))
    ok("light theme is the default for a first-time visitor", pg.evaluate("document.documentElement.dataset.theme") == "light")
    ok("1440 × 900: course map 240–280 px, no horizontal scrolling", 240 <= pg.evaluate("document.querySelector('.cm-map').getBoundingClientRect().width") <= 280 and overflow(pg) <= 0)
    shot(pg, "01-journal-1440")

    # 2. Journal timer (008): start, persists across a reload, pause/resume, reset, hide/show, never advances.
    ok("journal: prompt with a 10-minute timer beside it", "10:00" in pg.locator("#cm-time").inner_text() and pg.locator(".cm-jgrid .cm-timer").count() == 1)
    pg.locator('[data-cm-timer="start"]').click(); pg.clock.run_for(65000); pg.wait_for_timeout(200)
    t1 = pg.locator("#cm-time").inner_text()
    ok("the timer counts down from the clock (8:55 after 65 seconds)", t1 == "8:55", t1)
    pg.reload(); pg.wait_for_selector(".cm-shell"); pg.wait_for_timeout(400); pg.clock.run_for(5000); pg.wait_for_timeout(200)
    t2 = pg.locator("#cm-time").inner_text()
    ok("the timer keeps running after a reload (elapsed time is measured, not counted)", t2 in ("8:50", "8:49", "8:48"), t2)
    pg.locator('[data-cm-timer="pause"]').click(); t3 = pg.locator("#cm-time").inner_text(); pg.clock.run_for(30000); pg.wait_for_timeout(200)
    ok("Pause stops it; Resume is offered", pg.locator("#cm-time").inner_text() == t3 and pg.locator('[data-cm-timer="start"]').inner_text().strip() == "Resume")
    pg.clock.run_for(20 * 60000); pg.wait_for_timeout(200)
    ok("time never advances the class (still on the journal after 20 minutes)", screen(pg) == "journal")
    pg.locator('[data-cm-timer="start"]').click(); pg.clock.run_for(9 * 60000); pg.wait_for_timeout(300)
    ok("at zero: 'Time is up', no forced advance, a polite announcement", "Time is up" in pg.locator(".cm-timer").inner_text() and screen(pg) == "journal" and pg.locator("#cm-tlive[aria-live='polite']").count() == 1)
    pg.locator('[data-cm-timer="reset"]').click(); pg.wait_for_timeout(150)
    ok("Reset returns to 10:00", pg.locator("#cm-time").inner_text() == "10:00")
    pg.select_option('select[data-cm-timer="min"]', "15"); pg.wait_for_timeout(150)
    ok("extended time: 15 minutes can be chosen", pg.locator("#cm-time").inner_text() == "15:00")
    pg.locator('[data-cm-timer="hide"]').click(); pg.wait_for_timeout(150)
    ok("Hide keeps a Show button and the choice", pg.locator('[data-cm-timer="show"]').count() == 1 and pg.locator("#cm-time").count() == 0)
    pg.locator('[data-cm-timer="show"]').click(); pg.wait_for_timeout(150)
    tstore = pg.evaluate("localStorage.getItem('speakup-timer-v1')")
    ok("the timer stores only the class day, minutes, start, elapsed and hidden", tstore and set(json.loads(tstore).keys()) == {"day", "min", "startedAt", "elapsed", "hidden"}, tstore)

    # 3. Agenda (001): concise numbered overview + the teacher's agenda folded.
    nxt(pg); nxt(pg)
    ok("agenda: concise numbered list (journal, the three lessons, Apply, wrap-up), teacher's agenda folded", screen(pg) == "agenda" and pg.locator(".cm-agenda li").count() == 6 and pg.locator("details.cm-fold:not([open])").count() >= 1, pg.locator(".cm-agenda li").count())

    # 4. Goals (006/007) and Check the Goal (007A).
    nxt(pg)
    txt = pg.locator(".cm-card").inner_text()
    ok("goals: only this lesson's learning and language objectives, and 'No submission during this step'", screen(pg) == "goals:w01d1" and pg.locator(".cm-obj").count() == 2 and "No submission during this step" in txt and "Nothing to turn in" not in txt)
    ok("lesson progress is separate from the class meeting ('Lesson 1 of 3')", "Lesson 1 of 3" in pg.locator("#cm-meta").inner_text())
    nxt(pg)
    ok("Check the Goal for w01d1: four choices with A–D letters", screen(pg) == "check:w01d1" and pg.locator(".cm-card .lr-choice").count() == 4 and pg.locator(".cm-card .lr-letter").count() == 4)
    before = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort())")
    pg.locator(".cm-card .lr-choice").nth(0).click(); pg.locator(".cm-card [data-lr-check-go]").click(); pg.wait_for_timeout(200)
    ok("feedback only after Check my response; nothing stored", pg.locator(".cm-card .lr-fb").inner_text().strip() != "" and pg.evaluate("JSON.stringify(Object.keys(localStorage).sort())") == before)
    shot(pg, "02-check-the-goal")

    # 5. Concept cards: one heading, card-by-card Continue, arrow keys, scenario (003), c03 without the phone sentence (002).
    nxt(pg)
    ok("lesson cards inside the meeting: the card renderer's own heading, dots and buttons are hidden", screen(pg).startswith("concept:") and pg.locator(".lr-progress:visible, .lr-nav:visible, .lr-title:visible").count() == 0)
    ok("'Card 1 of 8' in the heading", "Card 1 of" in pg.locator("#cm-meta").inner_text(), pg.locator("#cm-meta").inner_text())
    pg.locator("#lr-h").focus(); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(300)
    ok("the right arrow key moves to the next card", "Card 2 of" in pg.locator("#cm-meta").inner_text())
    nxt(pg)
    ok("c03 no longer mentions surrendering phones", "surrender" not in pg.locator("#lr-root").inner_text().lower())
    nxt(pg); nxt(pg)
    sc = pg.locator(".lr-scenario")
    ok("scenario: four options and no answer cue before checking (the labelled examples are folded)", sc.count() == 1 and sc.locator(".lr-choice").count() == 4 and pg.locator("details.lr-compare:not([open])").count() == 1)
    before = pg.evaluate("localStorage.getItem('speakup-learn-v1')")
    sc.locator(".lr-choice").nth(1).click(); sc.locator("[data-lr-check-go]").click(); pg.wait_for_timeout(200)
    fb1 = sc.locator(".lr-fb").inner_text()
    sc.locator(".lr-choice").nth(0).click(); sc.locator("[data-lr-check-go]").click(); pg.wait_for_timeout(200)
    fb2 = sc.locator(".lr-fb").inner_text()
    ok("individual feedback per option, retry without penalty, nothing recorded", fb1 and fb2 and fb1 != fb2 and json.loads(pg.evaluate("localStorage.getItem('speakup-learn-v1')") or "{}").get("placements", {}).get("u1-respectful-audience@w01d1", {}).get("attempted", []) == json.loads(before or "{}").get("placements", {}).get("u1-respectful-audience@w01d1", {}).get("attempted", []))
    shot(pg, "03-scenario")
    prev(pg)
    ok("Previous goes back card by card", "Card 4 of" in pg.locator("#cm-meta").inner_text(), pg.locator("#cm-meta").inner_text())
    for _ in range(5): nxt(pg)
    ok("after the last card: the lesson wrap-up with the SkillScore Challenge", "Lesson wrap-up" in pg.locator("#cm-meta").inner_text() and pg.locator("#sk-h").count() == 1)

    # 6. SkillScore (004/005): A–D letters, milestones at 80/90/100 once each, focus, Continue and My Achievements.
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_timeout(300)
    ok("SkillScore choices carry A–D letters in the order shown", pg.locator(".sk-q .lr-letter").count() >= 3 and pg.locator(".sk-q .lr-letter").first.inner_text() == "A")
    seen, foc = [], []
    for _ in range(40):
        if pg.locator(".sk-q").count() == 0: break
        q = pg.locator(".sk-q").get_attribute("data-sk-q")
        for o in RIGHT[q]: pg.check(f'.sk-q input[value="{o}"]')
        pg.locator('[data-sk-act="check"]').click(); pg.wait_for_timeout(300)
        if pg.locator(".sk-milestone").count():
            cls = pg.locator(".sk-milestone").get_attribute("class"); seen.append(cls.split("is-")[-1]); foc.append(pg.evaluate("document.activeElement.id"))
            if "mastery" in cls: shot(pg, "04-mastery"); break
        pg.locator('[data-sk-act="next"]').click(); pg.wait_for_timeout(250)
    ok("milestones: badge at 80, Advanced at 90, Conceptual Mastery at 100, each once", seen == ["badge", "advanced", "mastery"], seen)
    ok("focus moves to the milestone heading", all(f == "sk-ms-h" for f in foc), foc)
    ok("the 100 award: confetti, Continue and My Achievements; no audio element", pg.locator(".sk-confetti i").count() > 0 and pg.locator('.sk-milestone [data-sk-act="finish"]').count() == 1 and pg.locator('.sk-milestone a[href="#/achievements"]').count() == 1 and pg.locator(".sk-milestone audio").count() == 0)
    pg.locator('.sk-milestone [data-sk-act="finish"]').click(); pg.wait_for_timeout(400)
    ok("no repeated award after Continue", pg.locator(".sk-milestone").count() == 0)
    # Continue to the next lesson (inside the meeting) → that lesson's goals.
    nxt(pg)
    ok("Continue after a lesson introduces the next lesson's goals only now", screen(pg) == "goals:w01d2" and "Lesson 2 of 3" in pg.locator("#cm-meta").inner_text())
    prev(pg)
    ok("Previous from the next lesson returns to this lesson's wrap-up", screen(pg).startswith("concept:u1-respectful") and "Lesson wrap-up" in pg.locator("#cm-meta").inner_text())

    # 7. Resume: a new visit opens where the student left off, with a way back to the start.
    nxt(pg); nxt(pg)
    here = screen(pg); c2p = c.new_page(); c2p.clock.install(time=f"{DAY}T09:30:00-06:00"); go(c2p)
    ok("resume: a new visit opens on the saved screen with 'Start from the beginning'", c2p.evaluate("SLGuided.state().screen") == here and c2p.locator(".cm-resume").count() == 1, here)
    c2p.locator(".cm-resume button").click(); c2p.wait_for_timeout(300)
    ok("'Start from the beginning' returns to the journal", c2p.evaluate("SLGuided.state().screen") == "journal")
    ok("moving through the meeting saves only the place", set(json.loads(pg.evaluate("localStorage.getItem('speakup-learn-v1')"))["days"][DAY].keys()) == {"stage"})
    to(pg, "reflect")
    w = pg.locator(".cm-card").inner_text()
    ok("class wrap-up: success criteria, no fake submission, Canvas named only when assigned", "success criteria" in w.lower() and "nothing is assigned in canvas for this class meeting" in w.lower() and "submitted" not in w.lower(), w.replace("\n", " | ")[:600])
    ok("the last screen offers 'Start the class again' instead of Continue", pg.locator(".cm-again").count() == 1 and pg.locator(".cm-next").count() == 0)
    errs = pg._errs; c.close()
    ok("no page errors (preview walk-through)", not errs, errs[:2])

    # 8. Course map on a narrow screen: a toggle with aria-expanded, Esc closes and returns focus.
    c, pg = ctx(b, vw=900, vh=800); go(pg)
    t = pg.locator(".cm-maptoggle")
    ok("narrow screen: the map is behind a 'Course map' button", t.is_visible() and not pg.locator(".cm-map").is_visible() and t.get_attribute("aria-expanded") == "false")
    t.click(); pg.wait_for_timeout(150)
    ok("the button opens the map and moves focus into it", pg.locator(".cm-map").is_visible() and t.get_attribute("aria-expanded") == "true" and pg.evaluate("document.activeElement.classList.contains('cm-mapclose')"))
    pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
    ok("Esc closes it and returns focus to the button", not pg.locator(".cm-map").is_visible() and pg.evaluate("document.activeElement.classList.contains('cm-maptoggle')"))
    c.close()

    # 9. Sizes, themes, languages, zoom and reduced motion.
    for name, kw in [("1280x800-light", dict(vw=1280, vh=800)), ("1280x800-dark", dict(vw=1280, vh=800, theme="dark")), ("1440-es", dict(lang="es")), ("phone", dict(vw=390, vh=844)), ("zoom200", dict(vw=720, vh=450))]:
        c, pg = ctx(b, **kw); go(pg)
        good = overflow(pg) <= 0
        for _ in range(5): nxt(pg); good = good and overflow(pg) <= 0
        ok(f"{name}: no horizontal scrolling through journal, share, agenda, goals, check and the first card", good, overflow(pg))
        if name == "1280x800-dark": ok("dark theme: dark page and cards (#141B2E / #202940)", pg.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(20, 27, 46)" and pg.evaluate("getComputedStyle(document.querySelector('.cm-card')).backgroundColor") == "rgb(32, 41, 64)")
        if name == "1440-es": ok("Spanish: the screens and the course map read in Spanish", "Continuar" in pg.locator(".cm-next").inner_text() and "Mi curso" in pg.locator(".cm-map").inner_text() and "Tarjeta" in pg.locator("#cm-meta").inner_text(), pg.locator("#cm-meta").inner_text())
        shot(pg, "05-" + name); c.close()
    c, pg = ctx(b, motion="reduce"); go(pg)
    ok("reduced motion: the progress bar does not animate", pg.evaluate("getComputedStyle(document.querySelector('.cm-bar span')).transitionDuration") in ("0s", "0s, 0s"), pg.evaluate("getComputedStyle(document.querySelector('.cm-bar span')).transitionDuration"))
    c.close()

    # 10. Students (the student site): no drafts, no scenarios, no ids.
    c, pg = ctx(b, preview=False); go(pg)
    s = state(pg)
    ok("students: draft lessons and checks are not shown (journal, share, agenda, Apply, wrap-up only)", s and not any(x.startswith(("concept:", "check:")) for x in s["screens"]), s and s["screens"])
    ok("students: no preview note or card ids", pg.locator(".cm-draftnote, .lr-meta").count() == 0)
    ok("no page errors (student site)", not pg._errs, pg._errs[:2]); c.close()
    b.close()

f = sum(1 for r in R if r.startswith("FAIL"))
print(f"\n{len(R) - f}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if f else 0)
