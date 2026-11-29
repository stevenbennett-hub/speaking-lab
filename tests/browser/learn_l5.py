# Browser checks for slice L5: Guided Learning in Today's Lesson (and the Full Lesson view), the checklist's concept
# task, the Lesson Manager's concept list, teacher preview, narration interruption, accessibility and privacy.
#   python3 tests/browser/learn_l5.py [screenshot-folder]      starts its own static server for site/
# Real data: the C1.2 draft lessons. "Preview" contexts are the development preview (drafts visible, slpreview: storage);
# "student" contexts are the student site (drafts hidden). Dates come from the schedule engine (learn-lib keyDates).
# Test fixtures (routed inside the test browser only, never written to site/): an "extend" override for the extended-
# lesson check, and a narration list with a generated test tone for the narration-interruption check.
import json, os, sys, math, wave, struct, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
ACCESS = json.load(open(os.path.join(SITE, "data/access.json")))
TEACHER = ACCESS["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l5-")
os.makedirs(SH, exist_ok=True)
KEY = "speakup-learn-v1"

DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
const out = {}; for (const sem of ['fall','spring']) for (const g of ['odd','even']) out[sem + ':' + g] = keyDates(sem, g);
console.log(JSON.stringify(out));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
W13 = {k: v["w13d1"] for k, v in DATES.items()}
SPEECH = DATES["fall:odd"]["w08d1"]          # "SPEECH Heritage Month speeches."
FIRST_SOURCES = DATES["fall:odd"]["w03d4"]   # u2-credible-sources, initial

# Narration fixture: the w13d1 learning objective and the first persuasion card (current revisions), test tone only.
FIX = tempfile.mkdtemp(prefix="learn-l5-fixture-"); TONE = os.path.join(FIX, "tone.wav")
with wave.open(TONE, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
    w.writeframes(b"".join(struct.pack("<h", int(1200 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(8000 * 6)))
TONE_BYTES = open(TONE, "rb").read()
REV = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { C, narrationData, LEARN_DIR, readJson } from './tests/tools/learn-lib.mjs';
const L = readJson(LEARN_DIR + '/u6-understanding-persuasion.json'), D = narrationData({ [L.id]: L }, { schema: 1, days: {} }, { schema: 1, items: {} });
const ids = ['day:w13d1:learn', 'concept:u6-understanding-persuasion:c01']; const o = {}; for (const id of ids) o[id] = C.rev(C.scriptFor(id, 'en', D)); console.log(JSON.stringify(o));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
NARR = json.dumps({"schema": 1, "items": {k: {"en": {"present": True, "reviewed": True, "rev": v}} for k, v in REV.items()}})

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, day, preview=True, teacher=False, group="odd", path="hs", lang="en", theme="light", vw=1280, vh=800, scale=1, narr=False, extend=None, college=False):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    if narr:
        c.route("**/data/narration.json", lambda r: r.fulfill(status=200, body=NARR, content_type="application/json"))
        c.route("**/media/narration/**", lambda r: r.fulfill(status=200, body=TONE_BYTES, content_type="audio/wav"))
    if extend:
        ov = {"version": 1, "overrides": [{"date": extend, "type": "extend", "groups": [group], "note": "Test fixture: extended lesson", "added": "2026-08-01"}], "releases": {}}
        c.route("**/data/overrides.json", lambda r: r.fulfill(status=200, body=json.dumps(ov), content_type="application/json"))
    if college:
        acc = json.loads(json.dumps(ACCESS)); acc["college"]["enabled"] = True
        c.route("**/data/access.json", lambda r: r.fulfill(status=200, body=json.dumps(acc), content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','{path}'); localStorage.setItem('{pre}speakup-group','{group}'); localStorage.setItem('{pre}speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if college: init += f"localStorage.setItem('{pre}speakup-col-ok','{ACCESS['college']['codeHash']}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []; pg._reqs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
    pg.clock.install(time=f"{day}T09:00:00-06:00" if day < "2027-03-14" else f"{day}T09:00:00-05:00")
    return c, pg
def go(pg, hash="#/today", wait_guided=True):
    if pg.url.split("#")[0] == BASE and pg.url.endswith(hash): pg.reload()
    else: pg.goto(BASE + hash)
    pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    if wait_guided:
        try: pg.wait_for_selector(".cm-card, .gl-root p, .gl-full:not([hidden])", timeout=8000)
        except Exception: pass
    pg.wait_for_timeout(600)
def stages(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().stages : null")
# Updated Nov 28, 2026 (class meeting redesign, Mr. Bennett): Guided Learning is now the class meeting: one sequence of
# screens (journal, Stand & Share, agenda, then each lesson's goals, Check the Goal and cards, Apply, wrap-up) with one
# Previous/Continue pair (.cm-prev/.cm-next), the card on .cm-card and the course map on the left. SLGuided.state().stages
# is still the stage model (unchanged); .screens is the sequence and .screen the current one. "Step n of N" names the
# meeting's own screens; inside a lesson the heading says "Lesson n of N" and "Card x of y".
def screens(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().screens : null")
def screen(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().screen : null")
def step(pg): return pg.locator("#cm-meta").inner_text() if pg.locator("#cm-meta").count() else ""
def goto(pg, sid): pg.evaluate(f"SLGuided.goStage({json.dumps(sid)})"); pg.wait_for_timeout(350)
def stored(pg): return json.loads(pg.evaluate(f"localStorage.getItem('{KEY}')") or "{}")
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
def shot(pg, name, sel=".cm-shell"):
    pg.add_style_tag(content="header,.sl2-top{position:static!important}")
    (pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png")) if sel else pg.screenshot(path=os.path.join(SH, name + ".png")))
def nxt(pg): pg.locator(".cm-next").click(); pg.wait_for_timeout(350)
A = "document.querySelector('audio[data-nr-player]')"
def playing(pg): return pg.evaluate(f"(() => {{ const a = {A}; return !!(a && !a.paused); }})()")

W13_BASE = ["objectives", "objcheck", "journal", "share", "agenda", "concept:u6-understanding-persuasion@w13d1", "concept:u6-ethos-pathos-logos@w13d1", "apply", "reflect"]
# Updated (C7): the w13d1 class now also meets C7's w13d2 lesson (Debatable Question) in every group, and w13d3 (Claim and
# Arguments) where w13d3 shares the class (fall even, spring odd). The steps are otherwise unchanged: 10 steps on fall odd.
C7 = {"fall:odd": ["concept:u6-debatable-question@w13d2"], "spring:even": ["concept:u6-debatable-question@w13d2"],
      "fall:even": ["concept:u6-debatable-question@w13d2", "concept:u6-claim-arguments@w13d3"], "spring:odd": ["concept:u6-debatable-question@w13d2", "concept:u6-claim-arguments@w13d3"]}
W13_FOR = {k: W13_BASE[:7] + v + W13_BASE[7:] for k, v in C7.items()}
W13_STAGES = W13_FOR["fall:odd"]; N = len(W13_STAGES)

import atexit
atexit.register(lambda: print("\n".join(R)) if R and not any(r.endswith("passed") for r in R) else None)  # results so far if a step fails (Nov 28)
with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Guided Learning (the class meeting) is the default; the full sequence from the stage model (preview, fall, odd, HS).
    W13_SCREENS = ["journal", "share", "agenda", "goals:w13d1", "check:w13d1", "concept:u6-understanding-persuasion@w13d1", "concept:u6-ethos-pathos-logos@w13d1",
                   "goals:w13d2", "check:w13d2", "concept:u6-debatable-question@w13d2", "apply", "reflect"]
    c, pg = ctx(b, W13["fall:odd"]); go(pg)
    ok("Guided Learning is the default view; the Full Lesson view is one click away in the course map", pg.locator(".cm-card").count() == 1 and pg.locator('.cm-map [data-gl-mode="full"]').count() == 1)
    ok("w13d1 stages in order (the stage model, unchanged): goals, check, journal, Stand & Share, agenda, the concepts, apply, reflect", stages(pg) == W13_STAGES, stages(pg))
    sc = screens(pg)
    ok("the class meeting: journal → share → agenda → each lesson's goals, check and cards → apply → wrap-up", sc == W13_SCREENS, sc)
    ok("one primary task at a time: one card on screen; the Full Lesson view is hidden", pg.locator(".cm-card").count() == 1 and pg.locator(".gl-full").get_attribute("hidden") is not None)
    ok(f"progress: 'Step 1 of {len(W13_SCREENS)}' for the meeting; the course map marks the current item", f"Step 1 of {len(W13_SCREENS)}" in step(pg) and pg.locator('.cm-map [aria-current="step"]').count() == 1)
    nxt(pg); nxt(pg)
    plan = pg.locator("details.cm-fold")
    ok("agenda: a concise numbered overview; the teacher's full agenda is folded below it", screen(pg) == "agenda" and pg.locator(".cm-agenda li").count() >= 4 and plan.get_attribute("open") is None)
    pg.locator("details.cm-fold > summary").click(); pg.wait_for_timeout(150)
    ok("the real agenda (pacing and Lesson Manager data) is in the folded agenda", "Read Ch. 13. Ethos, pathos, and logos. Analyze a commercial." in plan.inner_text())
    ok("teacher preview marks draft content", pg.locator(".cm-draftnote").count() == 1)
    shot(pg, "01-guided-agenda")
    # navigation
    nxt(pg)
    ok("Continue moves one screen and focuses its heading (announced)", screen(pg) == "goals:w13d1" and pg.evaluate("document.activeElement.id") == "cm-h" and pg.locator("#gl-live").inner_text().strip() != "")
    ok("lesson goals: this lesson's learning and language objectives", pg.locator(".cm-card .cm-obj").count() == 2)
    nxt(pg)
    # objective check: non-blocking, nothing stored
    ok("objective check: Continue works without answering", screen(pg) == "check:w13d1" and pg.locator(".cm-next").is_enabled())
    pg.locator(".gl-objcheck input").first.check(); pg.locator(".gl-objcheck [data-lr-check-go]").first.click(); pg.wait_for_timeout(200)
    fb = pg.locator(".gl-objcheck .lr-fb").first.inner_text()
    ok("objective check: feedback after checking, retries allowed", ("Correct." in fb or "Not yet." in fb), fb[:60])
    s1 = stored(pg)
    ok("objective check answers are never stored", "goal" not in json.dumps(s1.get("placements", {})) and not any("sel" in json.dumps(v) for v in s1.get("days", {}).values()))
    shot(pg, "02-guided-objective-check")
    goto(pg, "journal")
    ok("journal screen: handwritten (prompt, vocabulary, starters), nothing to type", "daily learning journal #" in pg.locator(".cm-card").inner_text().lower() and pg.locator(".cm-card textarea").count() == 0 and "Nothing you write is collected here." in pg.locator(".cm-card").inner_text())
    shot(pg, "03-guided-journal")
    nxt(pg)
    ok("Stand & Share: a human conversation, its own screen", "one partner" in pg.locator(".cm-card .cm-kick").inner_text().lower() and "stand up and share with someone new" in pg.locator(".cm-card").inner_text())
    goto(pg, "concept:u6-understanding-persuasion@w13d1")
    ok("concept: the note-card renderer inside the meeting (card 1 of 8)", pg.locator(".cm-card .lr-card").count() == 1 and "Card 1 of 8" in step(pg), step(pg))
    ok("concept: the assigned reading appears (Chapter 13, from pacing)", pg.locator(".cm-card .lr-assigned").count() == 1)
    nxt(pg)
    ok("Continue moves card by card inside the lesson; the screen stays the same", "Card 2 of 8" in step(pg) and screen(pg) == "concept:u6-understanding-persuasion@w13d1")
    shot(pg, "04-guided-concept")
    rec = stored(pg).get("placements", {}).get("u6-understanding-persuasion@w13d1", {})
    ok("the concept keeps its own practice record (card position; never a grade)", rec.get("card") == "c02", rec)
    for _ in range(7): nxt(pg)
    rec = stored(pg).get("placements", {}).get("u6-understanding-persuasion@w13d1", {})
    ok("reaching the last card records 'finished' in the practice record", bool(rec.get("finished")), rec)
    nxt(pg)
    ok("second concept: Ethos, Pathos and Logos, its own placement (same day, so no second goals screen)", screen(pg) == "concept:u6-ethos-pathos-logos@w13d1" and "Ethos" in pg.locator("#cm-h").inner_text() and "Card 1 of 10" in step(pg), step(pg))
    goto(pg, "concept:u6-debatable-question@w13d2")
    ok("third concept (C7): Debatable Question, its own placement", pg.locator(".cm-card .lr-card").count() == 1)
    goto(pg, "apply")
    ok("apply: today's labs and the concepts' Apply links", pg.locator(".cm-card [data-sl2-lab], .cm-card .lr-linkbtn").count() >= 1)
    nxt(pg)
    ok("class wrap-up: success criteria and 'nothing is marked done or graded'", "success criteria" in pg.locator(".cm-card").inner_text().lower() and "doesn't mark anything as done or graded" in pg.locator(".cm-card").inner_text())
    ok("last screen: 'Start the class again' instead of Continue", pg.locator(".cm-again").count() == 1 and pg.locator(".cm-next").count() == 0)
    shot(pg, "05-guided-reflect")
    days = stored(pg).get("days", {})
    ok("moving between screens stores only the place (days[date].stage)", days.get(W13["fall:odd"]) == {"stage": "reflect"}, days)
    # checklist: the concept task (preview sees drafts), recorded from the practice record, in the wrap-up's task summary
    go(pg)
    pg.locator("#gl-tasks > summary").click(); pg.wait_for_timeout(150)
    ck = pg.locator("#gl-tasks").inner_text()
    ok("checklist: 'Learn Today's Concept' tasks in the wrap-up's task summary, optional, recorded", "Learn Today's Concept: Understanding Persuasion" in ck and "Recorded" in ck and "(optional)" in ck)
    # resume
    go(pg)
    ok("resume: reopening Today's Lesson returns to the saved screen, with Welcome back", screen(pg) == "reflect" and pg.locator(".cm-resume").count() == 1, [screen(pg), stored(pg).get("days")])
    pg.locator(".cm-resume [data-cm-go='0']").click(); pg.wait_for_timeout(300)
    ok("'Start from the beginning' works", screen(pg) == "journal")
    pg.locator(".cm-map .cm-maplink.is-today").first.click(); pg.wait_for_timeout(300)
    ok("jump to a lesson from the course map", screen(pg) == "goals:w13d1")
    # Full Lesson view, kept as a preference; switching keeps the place
    pg.locator('.cm-map [data-gl-mode="full"]').click(); pg.wait_for_timeout(500)
    ok("Full Lesson view: the existing page (objectives, journal, agenda, practice) and no class meeting", pg.locator(".gl-full:not([hidden]) .sl2-daymain").count() == 1 and pg.locator(".cm-card").count() == 0)
    ck = pg.locator(".ck").first.inner_text()
    ok("checklist (Full Lesson view): recorded by Speaking Lab when the last card is reached; never a grade", "Learn Today's Concept: Understanding Persuasion" in ck and "you reached the last card on this device" in ck and "not a grade" in ck)
    shot(pg, "06-full-lesson-view", ".gl-wrap")
    go(pg, wait_guided=False)
    ok("the view choice is remembered (practice record preference, not a grade)", pg.locator('.gl-modes [data-gl-mode="full"][aria-pressed="true"]').count() == 1 and stored(pg).get("pref") == {"view": "full"})
    pg.locator('.gl-modes [data-gl-mode="guided"]').click(); pg.wait_for_timeout(700)
    ok("switching back to Guided Learning keeps the place", screen(pg) == "goals:w13d1")
    ok("no page errors", not pg._errs, pg._errs[:2])
    ok("privacy: only same-site requests; no recordings requested without a click", all(u.startswith(ORIGIN) for u in pg._reqs if u.startswith("http")) and not [u for u in pg._reqs if "/media/narration/" in u])
    keys = pg.evaluate("Object.keys(localStorage)")
    ok("privacy: no new storage keys beyond the journal timer (practice record only, in the preview's own namespace)", not [k for k in keys if "gl" in k.lower() or "guided" in k.lower()], keys)
    # print: the printable alternative is the full lesson
    pg.emulate_media(media="print"); pg.wait_for_timeout(150)
    ok("print from Guided Learning prints the full lesson", pg.locator(".gl-full .sl2-daymain").is_visible() and not pg.locator(".gl-root").is_visible())
    pg.emulate_media(media="screen")
    c.close()

    # 2. Keyboard and accessibility.
    c, pg = ctx(b, W13["fall:odd"]); go(pg)
    pg.locator("#cm-h").focus()
    seen = []
    for _ in range(80):
        pg.keyboard.press("Tab"); el = pg.evaluate("(() => { const a = document.activeElement; return a ? (a.className || a.tagName) + '|' + (a.textContent || '').trim().slice(0, 30) : '' })()"); seen.append(el)
        if "cm-next" in el: break
    ok("keyboard: Tab reaches Continue", any("cm-next" in s for s in seen), seen[-1:])
    ring = pg.evaluate("getComputedStyle(document.activeElement).outlineStyle")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(350)
    ok("keyboard: Enter on Continue moves on, focus on the new heading; focus ring visible", screen(pg) == "share" and pg.evaluate("document.activeElement.id") == "cm-h" and ring not in ("none", ""), ring)
    ok("targets: course map items and navigation are at least 40/44 px tall", pg.evaluate("Math.min(...[...document.querySelectorAll('.cm-nav .btn')].map(e => e.getBoundingClientRect().height))") >= 44 and pg.evaluate("Math.min(...[...document.querySelectorAll('.cm-maplink')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().height))") >= 40)
    goto(pg, "journal")
    ok("labels: the course map is a labelled navigation region; the current item uses aria-current", pg.locator('nav.cm-map[aria-label="Course map"]').count() == 1 and pg.locator('.cm-map [aria-current="step"]').count() == 1)
    c.close()

    # 3. Narration: no autoplay; navigation interrupts it; reminder; text always there.
    c, pg = ctx(b, W13["fall:odd"], narr=True); go(pg); goto(pg, "goals:w13d1")
    learn = pg.locator('[data-nr="day:w13d1:learn"] .nr-play')
    ok("objective narration (day:w13d1:learn) uses the L4 player; nothing plays on its own", learn.count() == 1 and not playing(pg))
    learn.click(); pg.wait_for_timeout(600)
    ok("Listen plays the objective recording", playing(pg))
    nxt(pg); pg.wait_for_timeout(200)
    ok("moving to the next screen stops the narration", not playing(pg))
    goto(pg, "concept:u6-understanding-persuasion@w13d1")
    pg.locator(".cm-card .nr-card .nr-play").click(); pg.wait_for_timeout(600)
    ok("concept card narration plays inside the class meeting, with the earbud reminder", playing(pg) and "Use earbuds with teacher permission." in pg.locator(".cm-card").inner_text())
    nxt(pg); pg.wait_for_timeout(250)
    ok("changing cards stops it", not playing(pg))
    pg.locator(".cm-prev").click(); pg.wait_for_timeout(250); pg.locator(".cm-card .nr-card .nr-play").click(); pg.wait_for_timeout(500)
    pg.locator('.cm-map [data-gl-mode="full"]').click(); pg.wait_for_timeout(400)
    ok("switching to the Full Lesson view stops it", not playing(pg))
    c.close()

    # 4. Both semesters, both groups, both languages; college.
    for semg in ["fall:even", "spring:odd", "spring:even"]:
        sem, g = semg.split(":")
        c, pg = ctx(b, W13[semg], group=g); go(pg)
        ok(f"{sem} {g} ({W13[semg]}): the w13d1 steps from the schedule engine (with that class's C7 lessons)", stages(pg) == W13_FOR[semg], stages(pg))
        c.close()
    c, pg = ctx(b, W13["fall:odd"], lang="es"); go(pg)
    ok("Spanish: screen titles and labels in Spanish", "Paso 1 de" in step(pg) and "Diario de aprendizaje" in pg.locator("#cm-h").inner_text() and "Mapa del curso" == pg.locator(".cm-map").get_attribute("aria-label"))
    nxt(pg)
    ok("Spanish: Stand & Share screen", "una pareja" in pg.locator(".cm-card .cm-kick").inner_text().lower())
    shot(pg, "07-guided-spanish")
    c.close()
    c, pg = ctx(b, W13["fall:odd"], path="col", college=True); go(pg); goto(pg, "concept:u6-understanding-persuasion@w13d1")
    ok("college: the concept shows the college cards (9 for persuasion)", "Card 1 of 9" in step(pg), step(pg))
    ok("college: estimates for college (about 11 min)", "about 11 min" in step(pg).lower(), step(pg))
    c.close()

    # 5. Missing and draft curriculum: the student site hides drafts (no concept or check stage), with no empty placeholders.
    c, pg = ctx(b, W13["fall:odd"], preview=False); go(pg)
    st = stages(pg)
    ok("student site: draft concepts and draft checks are left out entirely (no empty stages)", st == ["objectives", "journal", "share", "agenda", "apply", "reflect"], st)
    ok("student site: no draft notes, no concept cards", pg.locator(".cm-draftnote, .lr-card").count() == 0)
    goto(pg, "reflect"); pg.locator("#gl-tasks > summary").click(); pg.wait_for_timeout(150)
    ck = pg.locator("#gl-tasks").inner_text()  # Updated (L6): the Guided Learning task summary (same tasks as the panel)
    ok("student checklist: no concept task while lessons are drafts", "Learn Today's Concept" not in ck and len(ck) > 10)
    pg.goto(BASE + "#/concept/u6-understanding-persuasion/print"); pg.wait_for_timeout(1200)
    ok("student: a draft lesson's printable route still says Coming soon", "Coming soon" in pg.inner_text("body") and pg.locator(".lr-print").count() == 0)
    shot(pg, "08-student-no-drafts", None)
    c.close()

    # 6. A day with a first-time concept and no other concept (w03d4), a speech day, a no-class day, an extended lesson.
    c, pg = ctx(b, FIRST_SOURCES); go(pg)
    # Updated (C3): this class (fall odd) also meets w03d3, whose new Topic and Purpose lesson comes first.
    ok("w03d4: its concept step (Evaluating Credible Sources), after C3's w03d3 lesson", [s for s in stages(pg) if s.startswith("concept:")] == ["concept:u2-topic-and-purpose@w03d3", "concept:u2-credible-sources@w03d4"], stages(pg))
    c.close()
    c, pg = ctx(b, SPEECH); go(pg)
    st = stages(pg)
    ok(f"speech day ({SPEECH}): no concept stage; the agenda step describes speech day", not [s for s in st if s.startswith("concept:")] and "agenda" in st, st)
    goto(pg, "agenda")
    # Updated Nov 28: the speech-day reassurance is the agenda screen's description; the teacher's agenda (speeches) is open.
    ok("speech day: the speeches in the agenda and the speech-day reassurance", "speeches" in pg.locator(".cm-card").inner_text().lower() and "If you are speaking, you have prepared for this" in pg.locator(".cm-main").inner_text())
    shot(pg, "09-speech-day-agenda")
    c.close()
    c, pg = ctx(b, "2026-11-25"); go(pg, wait_guided=False)
    ok("no-class day (Fall Break): no guided steps, the existing 'No class today' message", pg.locator(".cm-card").count() == 0 and "No class today" in pg.inner_text("body"))
    c.close()
    nextodd = "2026-11-11"  # the odd group's next class after w13d1 (Wednesday rotation)
    c, pg = ctx(b, nextodd, extend=nextodd); go(pg)
    ok(f"extended lesson ({nextodd}, extend override): the w13d1 steps again", stages(pg) == W13_STAGES, stages(pg))
    ok("extended lesson: the Full Lesson view says it continues the earlier lesson", "Extended lesson" in pg.locator(".gl-full").inner_text())
    c.close()

    # 7. Teacher tools: Lesson Manager concept list, teacher view on the student site.
    c, pg = ctx(b, W13["fall:odd"], preview=False, teacher=True); go(pg, "#/teacher/concepts", wait_guided=False); pg.wait_for_selector("#tm-concepts table", timeout=8000)
    t = pg.locator("#tm-concepts").inner_text()
    # Updated (C2.1, C2.2; Unit 1 completion): eleven placements (w01d1–w02d2 added with Mr. Bennett's authorization).
    # Updated (C3): twenty-one placements. Updated (C4/C5): thirty-four. (C6/C7): forty-eight.
    ok("Lesson Manager: all forty-eight placements, with status, cards, estimates and class dates", pg.locator("#tm-concepts tbody tr").count() == 48 and "draft" in t and "8 / 9" in t and "9 / 11 min" in t and W13["fall:odd"] in t)
    # Updated (C7): the fall-odd w13d1 class also meets w13d2 (Debatable Question 8 / 10 min and its check): 32 / 37 → 41 / 48.
    ok("Lesson Manager: known time estimates per meeting (HS / college) and the timing rule explained", "known estimates 41 / 48 of 90 min" in t and "never timers" in pg.locator(".sl2-card").filter(has=pg.locator("#tm-concepts")).inner_text(), t[:200])
    shot(pg, "10-lesson-manager-concepts", ".sl2-card:has(#tm-concepts)")
    go(pg)
    ok("teacher view: Guided Learning with drafts marked", pg.locator(".cm-draftnote").count() == 1 and stages(pg) == W13_STAGES)
    c.close()

    # 8. Dark mode, MacBook sizes and 200% zoom.
    c, pg = ctx(b, W13["fall:odd"], theme="dark"); go(pg)
    ok("dark mode", pg.evaluate("document.documentElement.dataset.theme") == "dark"); shot(pg, "11-guided-dark")
    c.close()
    for (w, h, label) in [(1280, 800, "MacBook 1280×800"), (1440, 900, "MacBook 1440×900"), (1512, 982, "MacBook 1512×982"), (640, 400, "200% zoom")]:
        c, pg = ctx(b, W13["fall:odd"], vw=w, vh=h, scale=2 if label == "200% zoom" else 1); go(pg)
        o = [overflow(pg)]
        for _ in range(5): nxt(pg); o.append(overflow(pg))
        ok(f"{label}: every screen through the first concept fits without sideways scrolling", max(o) <= 0, o)
        if label == "200% zoom": shot(pg, "12-zoom200-concept-step", None)
        c.close()
    b.close()

fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
