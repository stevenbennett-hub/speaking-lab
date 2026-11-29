# Browser checks for L6 refinements and C2.1: optional agenda activity types (Lesson Manager → Guided Learning), the calmer
# first step, Guided Learning's compact task summary (one checklist per view), the advisory timing display, and the C2.1
# lesson on w01d1 (drafts: teacher view and preview only).
#   python3 tests/browser/learn_l6.py [screenshot-folder]      starts its own static server for site/
# Fixtures (inside the test browser only, never written to site/): a lessons.json with agendaTypes for the student check.
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
ACCESS = json.load(open(os.path.join(SITE, "data/access.json")))
TEACHER = ACCESS["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l6-")
os.makedirs(SH, exist_ok=True)
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
const out = {}; for (const sem of ['fall','spring']) for (const g of ['odd','even']) out[sem + ':' + g] = keyDates(sem, g);
console.log(JSON.stringify(out));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
W13, W01 = DATES["fall:odd"]["w13d1"], DATES["fall:odd"]["w01d1"]
W012, W013 = DATES["fall:odd"]["w01d2"], DATES["fall:odd"]["w01d3"]
LESSONS = json.load(open(os.path.join(SITE, "data/lessons.json")))
FIXL = json.loads(json.dumps(LESSONS)); FIXL["days"]["w13d1"]["agendaTypes"] = ["partner"]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, day, preview=True, teacher=False, lang="en", path="hs", vw=1280, vh=800, typed=False, college=False, view=None, draftprev=False):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh})
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    if typed: c.route("**/data/lessons.json", lambda r: r.fulfill(status=200, body=json.dumps(FIXL), content_type="application/json"))
    if college:
        acc = json.loads(json.dumps(ACCESS)); acc["college"]["enabled"] = True
        c.route("**/data/access.json", lambda r: r.fulfill(status=200, body=json.dumps(acc), content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-level','{path}'); localStorage.setItem('{pre}speakup-group','odd'); localStorage.setItem('{pre}speakup-theme','light'); localStorage.setItem('speakup-theme','light');"
    if college: init += f"localStorage.setItem('{pre}speakup-col-ok','{ACCESS['college']['codeHash']}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    if view: init += f"localStorage.setItem('{pre}speakup-learn-v1', JSON.stringify({{v:1,placements:{{}},days:{{}},pref:{{view:'{view}'}}}}));"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time=f"{day}T09:00:00-06:00" if day < "2027-03-14" else f"{day}T09:00:00-05:00")
    return c, pg
def go(pg, hash="#/today", guided=True):
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    if guided:
        try: pg.wait_for_selector(".cm-card", timeout=8000)
        except Exception: pass
    pg.wait_for_timeout(600)
def shot(pg, name, sel=None):
    pg.add_style_tag(content="header{position:static!important}")
    (pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png")) if sel else pg.screenshot(path=os.path.join(SH, name + ".png"), full_page=True))
# Updated Nov 28, 2026 (class meeting redesign): Guided Learning is the class meeting (.cm-card, one .cm-next, the course
# map). The agenda screen is a concise overview with the teacher's agenda (and its activity types) folded below; the task
# summary is on the class wrap-up; each lesson's goals and Check the Goal come right before its cards.
def step(pg): return pg.locator("#cm-meta").inner_text() if pg.locator("#cm-meta").count() else ""
def stages(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().stages : null")
def to_stage(pg, kind):
    sid = pg.evaluate(f"SLGuided.state().stages.find(s => s === '{kind}' || s.startsWith('{kind}'))")
    pg.evaluate(f"SLGuided.goStage({json.dumps(sid)})"); pg.wait_for_timeout(350)
def cmeta(pg): return pg.locator("#cm-meta").inner_text() if pg.locator("#cm-meta").count() else ""
def nxt(pg, n=1):
    for _ in range(n): pg.locator(".cm-next").click(); pg.wait_for_timeout(150)

import atexit
atexit.register(lambda: print("\n".join(R)))  # results so far if a step fails (Nov 28)
with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Lesson Manager: an optional activity type per agenda item; "Not specified" by default; nothing inferred.
    c, pg = ctx(b, W13, preview=False, teacher=True); go(pg, "#/teacher/day/w13d1", guided=False)
    sel = pg.locator('.tm-agtypes select[name="agtype"]')
    ok("Lesson Manager: one optional activity-type menu per agenda item, 'Not specified' by default", sel.count() == 1 and sel.first.input_value() == "" and "Not specified" in sel.first.inner_text())
    ok("Lesson Manager: the nine classifications, in English", all(t in sel.first.inner_text() for t in ["Independent learning", "Partner discussion", "Group activity", "Teacher-led instruction", "Speaking practice", "Formal presentations", "Research and writing", "Independent preparation", "Reflection"]))
    before = pg.evaluate("JSON.stringify(SLManage.statusOf(SL_DATA.lessons, 'w13d1'))")
    sel.first.select_option("teacher"); pg.locator('form[data-tm-lesson="w13d1"] button[type="submit"]').click(); pg.wait_for_timeout(500)
    dr = json.loads(pg.evaluate("localStorage.getItem('speakup-teacher-drafts-v1')") or "{}")
    d = ((dr.get("drafts") or {}).get("lessons") or {}).get("days", {}).get("w13d1", {})
    ok("saving stores agendaTypes in the Lesson Manager draft (this browser only)", d.get("agendaTypes") == ["teacher"], d.get("agendaTypes"))
    ok("an activity type is not lesson text: the review status is unchanged", d.get("status") == json.loads(before), (d.get("status"), before))
    ok("lessons.json on the site is unchanged (drafts are exported by the teacher)", "agendaTypes" not in json.dumps(LESSONS["days"]["w13d1"]))
    shot(pg, "01-lesson-manager-agenda-types", ".tm-agtypes")
    # teacher draft preview: the type reaches Guided Learning's agenda
    pg.evaluate("localStorage.setItem('speakup-teacher-preview', '1')"); pg.goto(BASE + "#/today"); pg.reload(); go(pg)
    to_stage(pg, "agenda"); pg.locator(".cm-card details.cm-fold > summary").click(); pg.wait_for_timeout(150)
    ag = pg.locator(".cm-card").inner_text()
    ok("Guided Learning (teacher draft preview): the teacher's agenda shows 'Teacher-led instruction' and what to expect", "Teacher-led instruction" in ag and "Your teacher explains or models" in ag)
    # Updated Nov 28: the type is named on its agenda item (the step eyebrow is gone; the screen's heading says what it is).
    ok("the typed item names its set type", pg.locator(".cm-card .sl2-agenda .gl-type").filter(has_text="Teacher-led instruction").count() == 1)
    ok("an item without a type shows no type", pg.locator(".cm-card .sl2-agenda li").filter(has_text="Browse Britannica ProCon").locator(".gl-type").count() == 0)
    shot(pg, "02-guided-agenda-typed", ".cm-card")
    pg.evaluate("document.querySelector('.cm-map [data-gl-mode=\"full\"]').click()"); pg.wait_for_timeout(500)
    ok("the Full Lesson view's agenda is unchanged (no type labels)", pg.locator(".gl-full .sl2-agenda .gl-type").count() == 0)
    ok("teacher: no page errors", not pg._errs, pg._errs[:2]); c.close()

    # 2. Student site with a typed lessons.json (fixture): Spanish labels; untyped meetings unchanged.
    c, pg = ctx(b, W13, preview=False, lang="es", typed=True); go(pg)
    to_stage(pg, "agenda"); pg.locator(".cm-card details.cm-fold > summary").click(); pg.wait_for_timeout(150)
    ok("student, Spanish: 'Conversación en pareja' with its description", "Conversación en pareja" in pg.locator(".cm-card").inner_text() and "Conversas con un compañero" in pg.locator(".cm-card").inner_text())
    c.close()

    # 3. Updated Nov 28 (Mr. Bennett's sequence): the class opens with the journal; the agenda is a concise overview; each
    # lesson's objectives come first in that lesson; nothing is folded above the card.
    c, pg = ctx(b, W13); go(pg)
    sc = pg.evaluate("SLGuided.state().screens")
    ok("screen 1 is the journal; the lessons' goals come right before each lesson", sc[0] == "journal" and sc.index("goals:w13d1") < sc.index("concept:u6-understanding-persuasion@w13d1"), sc)
    ok("one card and one navigation pair; no folded agenda or task summary above it", pg.locator(".cm-card").count() == 1 and pg.locator("#gl-root details.gl-plan, #gl-root .gl-lead").count() == 0)
    ok("screen 1: the heading is above the fold at 1280×800", pg.evaluate("document.getElementById('cm-h').getBoundingClientRect().top < 600"))
    shot(pg, "03-guided-step1-calm")

    # 4. Task summary: same checklist data, on the class wrap-up; one checklist per view, no auto-complete, focus kept.
    ok("Guided Learning on Today: no full checklist panel", pg.locator(".ck").count() == 0)
    ck0 = pg.evaluate("localStorage.getItem('slpreview:speakup-checklist-v1')")
    nxt(pg, 3)
    to_stage(pg, "reflect")
    ok("moving between screens never checks a task; the wrap-up has the task summary", pg.evaluate("localStorage.getItem('slpreview:speakup-checklist-v1')") == ck0 and pg.locator("#gl-tasks").count() == 1 and "0 of 2 required done" in pg.locator("#gl-tasks > summary").inner_text())
    pg.locator("#gl-tasks > summary").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
    ok("keyboard: Enter opens the task summary", pg.locator("#gl-tasks[open]").count() == 1)
    st = pg.evaluate("SLGuided.state().screen")
    box = pg.locator("#gl-tasks [data-ck-toggle]").first; bid = box.get_attribute("id"); box.check(); pg.wait_for_timeout(900)
    ok("checking a task saves it (the student's own checkmark), updates the count and keeps the screen", "1 of 2 required done" in pg.locator("#gl-tasks > summary").inner_text() and pg.evaluate("SLGuided.state().screen") == st)
    ok("after the redraw the summary stays open and focus returns to the same checkbox", pg.locator("#gl-tasks[open]").count() == 1 and pg.evaluate("document.activeElement && document.activeElement.id") == bid, pg.evaluate("document.activeElement && document.activeElement.id"))
    ok("the change is announced", "Saved in this browser" in pg.locator("#gl-tasks #ckLive").inner_text())
    ok("the task summary says checkmarks are not grades and stepping never checks anything", "Moving between steps never checks anything. Canvas holds grades." in pg.locator("#gl-tasks").inner_text())
    shot(pg, "04-guided-task-summary", "#gl-tasks")
    pg.locator('#gl-tasks [data-gl-mode="full"]').click(); pg.wait_for_timeout(700)
    ok("'Full checklist' switches to the Full Lesson view, where the full panel shows the same checkmark", pg.locator(".ck").count() == 1 and pg.locator("#gl-tasks").count() == 0 and pg.locator(f".ck #{bid}").is_checked())
    c.close()
    # a past lesson page: compact summary in Guided Learning, the lesson summary card in the Full Lesson view (never both)
    c, pg = ctx(b, DATES["fall:odd"]["w13d4"]); go(pg, f"#/unit/6/day/{W13}"); to_stage(pg, "reflect")
    ok("a past lesson in Guided Learning: the compact summary for that lesson's date, no second summary", pg.locator("#gl-tasks").count() == 1 and pg.locator(".ck-lesson").count() == 0 and "Tasks from this lesson" in pg.locator("#gl-tasks > summary").inner_text())
    pg.evaluate("document.querySelector('.cm-map [data-gl-mode=\"full\"]').click()"); pg.wait_for_timeout(600)
    ok("the same page in the Full Lesson view: the lesson summary card only", pg.locator(".ck-lesson").count() == 1 and pg.locator("#gl-tasks").count() == 0)
    c.close()
    # a day without class keeps the full checklist panel (Guided Learning has no lesson to show)
    c, pg = ctx(b, "2026-11-25"); go(pg, guided=False)
    ok("no class today (Fall Break): the full checklist panel stays", pg.locator(".ck").count() == 1 and pg.locator("#gl-root").count() == 0)
    c.close()

    # 5. C2.1 on w01d1 (preview and teacher view only while draft).
    c, pg = ctx(b, W01); go(pg)
    ok("w01d1 (preview): the Respectful Classroom Communication concept step", "concept:u1-respectful-audience@w01d1" in (stages(pg) or []), stages(pg))
    to_stage(pg, "concept:")
    ok("C2.1 concept: 8 high school cards in the note-card renderer", "Card 1 of 8" in cmeta(pg), cmeta(pg))
    ok("C2.1 estimate shown as an estimate (about 7 min)", "about 7 min" in cmeta(pg).lower())
    nxt(pg, 2)
    t = pg.locator(".cm-card .lr-card").inner_text()
    # Updated Nov 28 (finding 002): the phone-procedure sentence was removed from c03 at Mr. Bennett's direction.
    ok("C2.1 card c03 states the classroom technology policy (devices and earbuds; no phone procedure)", "surrender phones" not in t and "Permission never covers unrelated media or music." in t, t[:120])
    shot(pg, "05-c21-policy-card", ".cm-card")
    c.close()
    c, pg = ctx(b, W01, lang="es"); go(pg); to_stage(pg, "concept:")
    nxt(pg, 2)
    ok("C2.1 Spanish: 'Prepárate para escuchar' and the device policy in Spanish", "Prepárate para escuchar" in pg.locator(".cm-card").inner_text() and "audífonos" in pg.locator(".cm-card").inner_text() and "revisión de seguridad" not in pg.locator(".cm-card").inner_text())
    shot(pg, "06-c21-spanish", ".cm-card")
    c.close()
    c, pg = ctx(b, W01, path="col", college=True); go(pg); to_stage(pg, "concept:")
    ok("C2.1 college: 9 cards (the college extension) and about 9 min", "Card 1 of 9" in cmeta(pg) and "about 9 min" in cmeta(pg).lower(), cmeta(pg))
    c.close()
    c, pg = ctx(b, W01, preview=False); go(pg)
    ok("student site: the draft C2.1 lesson is not shown", not [s for s in (stages(pg) or []) if s.startswith("concept:")], stages(pg))
    pg.goto(BASE + "#/concept/u1-respectful-audience"); pg.wait_for_timeout(1200)
    ok("student site: its route says Coming soon", "Coming soon" in pg.inner_text("body") and pg.locator(".lr-card").count() == 0)
    c.close()

    # 5b. C2.2 on w01d2 and w01d3 (drafts: preview and teacher view only).
    for (day, lid, n) in [(W012, "u1-transactional-communication", 9), (W013, "u1-communication-barriers", 7)]:
        c, pg = ctx(b, day); go(pg)
        st = stages(pg) or []
        sc = pg.evaluate("SLGuided.state().screens")
        # Updated Nov 28: its Check the Goal now sits right before its cards (after its goals), not before the journal.
        ok(f"{lid} (preview, {day}): its concept step and its Check the Goal right before it", any(s.startswith(f"concept:{lid}@") for s in st) and "objcheck" in st and any(x.startswith("check:") and sc[sc.index(x) + 1].startswith(f"concept:{lid}@") for x in sc), sc)
        to_stage(pg, f"concept:{lid}")
        ok(f"{lid}: {n} high school cards", f"Card 1 of {n}" in cmeta(pg), cmeta(pg))
        if lid == "u1-transactional-communication":
            nxt(pg, 3)
            loaded = pg.evaluate("(() => { const i = document.querySelector('.cm-card img.lr-img'); return i ? [i.getAttribute('src'), i.complete && i.naturalWidth > 0] : null; })()")
            ok("C2.2 diagram (English) loads on card c04", loaded and loaded[0].endswith("model.en.svg") and loaded[1], loaded)
            shot(pg, "09-c22-model-diagram-en", ".cm-card")
        c.close()
    c, pg = ctx(b, W012, lang="es"); go(pg); to_stage(pg, "concept:u1-transactional-communication")
    nxt(pg, 3)
    loaded = pg.evaluate("(() => { const i = document.querySelector('.cm-card img.lr-img'); return i ? [i.getAttribute('src'), i.complete && i.naturalWidth > 0] : null; })()")
    ok("C2.2 diagram (Spanish) loads its own file", loaded and loaded[0].endswith("model.es.svg") and loaded[1], loaded)
    shot(pg, "10-c22-model-diagram-es", ".cm-card")
    c.close()
    c, pg = ctx(b, W012, preview=False); go(pg)
    ok("student site: the C2.2 drafts and their checks are not shown", not [s for s in (stages(pg) or []) if s.startswith("concept:") or s == "objcheck"], stages(pg))
    c.close()

    # 5c. Unit 1 completion (C2.3–C2.6), drafts: preview only.
    U1 = {"u1-speech-anxiety": (DATES["fall:even"]["w01d4"], "even", 8), "u1-delivery-fundamentals": (DATES["fall:odd"]["w01d5"], "odd", 8), "u1-ethical-communication": (DATES["fall:odd"]["w02d1"], "odd", 9), "u1-keyword-rehearsal": (DATES["fall:odd"]["w02d2"], "odd", 7)}
    for lid, (day, g, n) in U1.items():
        c, pg = ctx(b, day); pg.add_init_script(f"if(!sessionStorage.getItem('g3')){{sessionStorage.setItem('g3','1');localStorage.setItem('slpreview:speakup-group','{g}');}}"); go(pg)
        st = stages(pg) or []
        ok(f"{lid} ({day}, {g}): its concept step appears (preview)", any(x.startswith(f"concept:{lid}@") for x in st), st)
        to_stage(pg, f"concept:{lid}")
        ok(f"{lid}: {n} high school cards", f"Card 1 of {n}" in cmeta(pg), cmeta(pg))
        if lid == "u1-ethical-communication":
            nxt(pg, 4)
            t = pg.locator(".cm-card .lr-card").inner_text()
            ok("ethics card c05 states the class AI default (grammar and spelling feedback only)", "grammar and spelling" in t and "Do not ask AI to draft your speech" in t, t[:120])
            shot(pg, "13-u1-ethics-ai-card", ".cm-card")
        c.close()
    c, pg = ctx(b, DATES["fall:odd"]["w02d1"], preview=False); go(pg)
    ok("student site: the Unit 1 drafts are not shown", not [x for x in (stages(pg) or []) if x.startswith("concept:")], stages(pg))
    c.close()

    # 6. Lesson Manager: advisory timing, known estimates separate from items without estimates.
    c, pg = ctx(b, W13, preview=False, teacher=True); go(pg, "#/teacher/concepts", guided=False); pg.wait_for_selector("#tm-concepts table", timeout=8000)
    t = pg.locator("#tm-concepts").inner_text()
    # Updated (Unit 1 completion): eleven placements.
    # Updated (C3): twenty-one placements. Updated (C4/C5): thirty-four. (C6/C7): forty-eight.
    ok("forty-eight placements, including C2.1 on w01d1 and C2.2 on w01d2 and w01d3", pg.locator("#tm-concepts tbody tr").count() == 48 and all(x in t for x in ["u1-respectful-audience", "u1-transactional-communication", "u1-communication-barriers"]))
    # Updated (C7): 32 / 37 → 41 / 48 with C7's w13d2 lesson and check in this class (now above the advisory line, I-39).
    ok("known estimates are shown apart from what has no estimate yet (Stand & Share, agenda items, Apply, Reflect)", "known estimates 41 / 48 of 90 min" in t and "no estimate yet: Stand & Share, 2 agenda items" in t, t[t.find(W13):t.find(W13) + 200])
    card = pg.locator(".sl2-card").filter(has=pg.locator("#tm-concepts")).inner_text()
    ok("the timing advisory is explained as a planning prompt, not a scheduling rule", "a planning prompt, not a scheduling rule" in card and "never changed automatically" in card)
    shot(pg, "07-lesson-manager-timing", ".sl2-card:has(#tm-concepts)")
    c.close()

    # 7. Accessibility and sizes: 200% zoom (640 CSS px), MacBook Air 1440×900, dark not needed for layout.
    for (vw, vh, name) in [(640, 400, "200% zoom of 1280×800"), (1440, 900, "MacBook Air 13-inch"), (1280, 800, "MacBook 1280×800")]:
        c, pg = ctx(b, W13, vw=vw, vh=vh); go(pg)
        to_stage(pg, "reflect")
        ok(f"{name}: no horizontal scrolling on the wrap-up with the task summary open", (pg.locator("#gl-tasks > summary").click() or True) and pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1)
        targets = pg.evaluate("[...document.querySelectorAll('#gl-tasks > summary, .cm-nav .btn, .cm-maptoggle')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height))")
        ok(f"{name}: Guided Learning controls are at least 44 px tall", targets and min(targets) >= 44, targets)
        if vw == 640: shot(pg, "08-zoom200-step1")
        c.close()

    # 8. L6.1: a placement met again (fall Getting started → week 1) is an optional review once finished; one task only.
    GS, WK1 = "2026-08-13", DATES["fall:odd"]["w01d2"]
    c, pg = ctx(b, GS); go(pg)
    ok("Getting started (Aug 13): Respectful Classroom Communication is a normal concept step", "concept:u1-respectful-audience@w01d1" in (stages(pg) or []) and "optional" not in (pg.evaluate("JSON.stringify(SLGuided.state())") or "").lower())
    to_stage(pg, "reflect"); pg.locator("#gl-tasks > summary").click(); pg.wait_for_timeout(150)
    ok("Getting started: the checklist has its 'Learn Today's Concept' task", "Respectful Classroom Communication" in pg.locator("#gl-tasks").inner_text())
    to_stage(pg, "concept:u1-respectful-audience")
    for _ in range(12):
        if "Lesson wrap-up" in cmeta(pg): break
        nxt(pg)
    rec = json.loads(pg.evaluate("localStorage.getItem('speakup-learn-v1')") or "{}").get("placements", {}).get("u1-respectful-audience@w01d1", {})
    ok("finishing it records 'finished' once, in the one placement record", bool(rec.get("finished")), rec)
    c.close()
    # The same browser storage on the next class: carry the record across by seeding it.
    store = json.dumps({"v": 1, "placements": {"u1-respectful-audience@w01d1": {"version": "0.1.1", "card": "c09", "viewed": GS, "finished": GS, "attempted": [], "correct": []}}, "days": {}})
    c, pg = ctx(b, WK1); pg.add_init_script(f"if(!sessionStorage.getItem('seeded2')){{sessionStorage.setItem('seeded2','1');localStorage.setItem('slpreview:speakup-learn-v1', {json.dumps(store)});}}"); go(pg)
    to_stage(pg, "concept:u1-respectful-audience")
    eb = cmeta(pg).lower(); ex = pg.locator(".cm-sub").inner_text()  # Updated Nov 28: the heading's pill and description
    ok("week 1 (Aug 17), already finished: shown as 'Optional review', with the earlier-class note", "optional review" in eb and "You finished this lesson in an earlier class. Reviewing it is optional" in ex, (eb, ex[:80]))
    ok("the saved record is kept (the cards open where the student left off)", pg.locator(".cm-card #lr-count").count() == 1)
    shot(pg, "11-week1-optional-review", ".cm-main")
    to_stage(pg, "reflect"); pg.locator("#gl-tasks > summary").click(); pg.wait_for_timeout(150)
    tk = pg.locator("#gl-tasks").inner_text()
    ok("no second checklist task for the same lesson on week 1 (Transactional Communication's task only)", "Respectful Classroom Communication" not in tk and "Transactional Communication" in tk, tk[:200])
    c.close()
    c, pg = ctx(b, WK1); go(pg); to_stage(pg, "concept:u1-respectful-audience")
    ok("week 1, not finished: a normal step that says to continue where you left off", "optional review" not in cmeta(pg).lower() and "Continue where you left off" in pg.locator(".cm-sub").inner_text())
    c.close()
    c, pg = ctx(b, DATES["spring:odd"]["w01d1"]); pg.add_init_script("if(!sessionStorage.getItem('g2')){sessionStorage.setItem('g2','1');localStorage.setItem('slpreview:speakup-group','odd');}"); go(pg)
    ok("spring (no Getting started class): the first class teaches it as a normal step", "Continue where you left off" not in pg.locator("body").inner_text() and "concept:u1-respectful-audience@w01d1" in (stages(pg) or []))
    c.close()
    c, pg = ctx(b, W13, preview=False, teacher=True); go(pg, "#/teacher/concepts", guided=False); pg.wait_for_selector("#tm-concepts table", timeout=8000)
    t = pg.locator("#tm-concepts").inner_text()
    ok("Lesson Manager: the repeat class is labelled and its minutes shown as optional review", "(again, first met 2026-08-13: optional review for students who finished it; no second task)" in t and "min optional review" in t)
    c.close()

    # 9. L6.1 proposal, applied (Unit 1 completion) with Mr. Bennett's authorization: the editor shows the new text and no
    # longer offers the proposal. (Updated: the "Copy" checks ran on the L6.1 proposal; it is applied now.)
    c, pg = ctx(b, W13, preview=False, teacher=True); go(pg, "#/teacher/day/w01d1", guided=False); pg.wait_for_selector("#f-learn-en", timeout=8000); pg.wait_for_timeout(600)
    ok("w01d1 editor: the applied orientation objectives, and no proposal box", pg.locator("#f-learn-en").input_value().startswith("I can navigate The Speaking Lab") and pg.locator(".tm-proposal").count() == 0)
    ok("w01d1 editor: four success criteria, the two new ones last", pg.locator("#f-success-en").input_value().strip().split("\n")[-1] == "I named one way I will support a respectful classroom.")
    shot(pg, "12-lesson-manager-w01d1-applied", "form.tm-form")
    c.close()
    c, pg = ctx(b, "2026-08-13", preview=False); go(pg)
    to_stage(pg, "objectives")
    ok("students see the new w01d1 learning objective on the first class (Getting started)", "I can navigate The Speaking Lab, explain classroom expectations" in pg.locator(".cm-card").inner_text())
    c.close()
    c, pg = ctx(b, W13, preview=False); go(pg, "#/today")
    ok("students never request the proposals file", not pg.evaluate("performance.getEntriesByType('resource').some(e => e.name.includes('lesson-proposals'))"))
    c.close()

    b.close()
n = sum(r.startswith("PASS") for r in R); print(f"\n{n}/{len(R)} passed. Screenshots: {SH}")
sys.exit(0 if n == len(R) else 1)
