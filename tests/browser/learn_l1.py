# Browser checks for concept-lesson data loading (slice L1). Local only (needs Python Playwright + Chromium); not run in CI.
#   python3 tests/browser/learn_l1.py            starts its own static server for site/ on a free port
# Checks, in a real browser with a fixed Central Time clock:
#   - js/learn.js loads after the other scripts and reads its three data files; nothing is drawn or stored
#   - forMeeting() takes lesson keys from the existing lesson model (SL2.lessonModel) for both groups and semesters
#   - placeholder and draft lessons are hidden from students and visible in teacher view
#   - missing or broken data files leave every page working; Today's Lesson text is identical with and without learn.js
#   - every request stays on the site
import json, os, sys, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
EXAMPLE = json.load(open(os.path.join(ROOT, "docs/learn/examples/u6-understanding-persuasion.example.json"), encoding="utf-8"))
TEACHER = json.load(open(os.path.join(SITE, "data/access.json")))["teacher"]["codeHash"]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/index.html"

R = []
def ok(name, cond, extra=""):
    R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def page(b, when, group="odd", teacher=False, routes=None, block_learn=False):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": 1280, "height": 800})
    init = f"localStorage.setItem('speakup-path','hs'); localStorage.setItem('speakup-group','{group}');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');" + init + "}")
    reqs, errs = [], []
    c.on("request", lambda r: reqs.append(r.url))
    for pat, body in (routes or {}).items():
        c.route(pat, (lambda body: lambda route: route.fulfill(status=body[0], body=body[1], content_type="application/json"))(body))
    if block_learn: c.route("**/js/learn.js", lambda route: route.fulfill(status=200, body="", content_type="text/javascript"))
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.clock.install(time=when)
    pg.goto(BASE + "#/today"); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(700)
    return c, pg, reqs, errs

def meeting(pg, day, group):
    return pg.evaluate("([d, g]) => SLLearn.forMeeting(d, g).then(m => m && ({ keys: m.keys, placements: m.placements.map(p => p.id), stages: m.stages.map(s => s.id), minutes: m.stages.filter(s => s.kind === 'concept').map(s => s.minutes) }))", [day, group])

# Dates from the schedule (node tests/tools/learn-validate.mjs --schedule): w13d1 and w13d4 for both groups and semesters.
W13D1 = {("fall", "odd"): "2026-11-09", ("fall", "even"): "2026-11-10", ("spring", "odd"): "2027-04-05", ("spring", "even"): "2027-04-06"}
W13D4 = {("fall", "odd"): "2026-11-11", ("fall", "even"): "2026-11-13", ("spring", "odd"): "2027-04-08", ("spring", "even"): "2027-04-07"}
W03D4 = {("fall", "odd"): "2026-09-02", ("fall", "even"): "2026-09-04"}
SHOWN = json.dumps({"schema": 1, "placements": [
    {"lesson": "u6-understanding-persuasion", "key": "w13d1", "kind": "initial", "order": 1},
    {"lesson": "u6-understanding-persuasion", "key": "w13d4", "kind": "review", "order": 1}]})

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Loading, the real manifest, lesson keys from the existing lesson model, both groups and semesters.
    for (sem, g), day in W13D1.items():
        c, pg, reqs, errs = page(b, day + "T09:00:00-06:00", g)
        info = pg.evaluate("SLLearn.ready.then(a => ({ n: a.manifest.placements.length, items: Object.keys(a.narration.items).length, days: Object.keys(a.objchecks.days).length }))")
        # Updated (C2.1, C2.2): 7 placements and 5 objective-check days (w01d1–w01d3 lessons and the w01d2, w01d3 checks).
        # Updated (Unit 1 completion): 11 placements and 9 objective-check days. Updated (C3): 21 placements, 19 days. (C4/C5): 34, 32. (C6/C7): 48, 46.
        # Updated (Nov 28, finding 007A): + the draft w01d1 check, 47 days.
        ok(f"{sem} {g}: learn data loaded (48 placements, no recordings, objective checks for 47 days)", info == {"n": 48, "items": 0, "days": 47}, info)
        m = meeting(pg, day, g)
        ok(f"{sem} {g} {day}: the meeting's lesson keys come from SL2.lessonModel and include w13d1", m and "w13d1" in m["keys"], m and m["keys"])
        ok(f"{sem} {g}: draft C1 lessons stay hidden from students", m and m["placements"] == [], m and m["placements"])
        ok(f"{sem} {g}: students get no concept or objective-check stage while the content is draft", m and not any(s.startswith("concept:") for s in m["stages"]) and "objcheck" not in m["stages"] and m["stages"][0] == "objectives" and m["stages"][-1] == "reflect", m and m["stages"])
        rv = meeting(pg, W13D4[(sem, g)], g)
        ok(f"{sem} {g}: w13d4 ({W13D4[(sem, g)]}) is in its meeting", rv and "w13d4" in rv["keys"], rv and rv["keys"])
        ok(f"{sem} {g}: no page errors", not errs, errs[:2])
        ok(f"{sem} {g}: every request stays on this site", all(u.startswith(BASE.rsplit('/', 1)[0]) for u in reqs), [u for u in reqs if not u.startswith(BASE.rsplit('/', 1)[0])][:3])
        learn_reqs = sorted(set(u.split("/site/")[-1].split("?")[0].rsplit(":", 1)[-1].split("/", 1)[-1] for u in reqs if "/data/learn/" in u or "narration" in u))
        # Updated (C1): with lessons placed, forMeeting also reads that meeting's lesson files (then hides drafts).
        # Updated (L4): the player script js/narration.js loads with the page (its name contains "narration"); still no
        # recording (media/narration/…) is ever requested.
        ok(f"{sem} {g}: no narration recording is requested", not [u for u in reqs if "/media/narration/" in u])
        learn_reqs = [u for u in learn_reqs if u != "js/narration.js"]
        ok(f"{sem} {g}: learn.js asks only for its data files and this meeting's lessons", set(learn_reqs) <= {"data/learn/index.json", "data/learn/objective-checks.json", "data/narration.json", "data/learn/u6-understanding-persuasion.json", "data/learn/u6-ethos-pathos-logos.json", "data/learn/u2-credible-sources.json",
            # Updated (C2.1, C2.2): the L5 preload also reads the site's own C2 lesson files (it shows students nothing that isn't approved).
            "data/learn/u1-respectful-audience.json", "data/learn/u1-transactional-communication.json", "data/learn/u1-communication-barriers.json",
            # Updated (Unit 1 completion): and the four new Unit 1 lesson files.
            "data/learn/u1-speech-anxiety.json", "data/learn/u1-delivery-fundamentals.json", "data/learn/u1-ethical-communication.json", "data/learn/u1-keyword-rehearsal.json",
            # Updated (C3): and the ten Unit 2 lesson files.
            "data/learn/u2-audience-analysis.json", "data/learn/u2-listening-peer-feedback.json", "data/learn/u2-topic-and-purpose.json", "data/learn/u2-gale-search-strategies.json", "data/learn/u2-reading-research-notes.json", "data/learn/u2-apa-references.json", "data/learn/u2-oral-citations.json", "data/learn/u2-thesis-organization.json", "data/learn/u2-speech-outlines.json", "data/learn/u2-supporting-evidence.json",
            # Updated (C4/C5): and the thirteen Unit 3 and Unit 4 lesson files.
            "data/learn/u3-informative-foundations.json", "data/learn/u3-speech-openings-closings.json", "data/learn/u3-roots-achievements.json", "data/learn/u3-challenges-legacy.json", "data/learn/u3-true-stories.json", "data/learn/u3-presentation-aids.json", "data/learn/u3-rehearse-revise.json", "data/learn/u4-delivery-methods.json", "data/learn/u4-concrete-directions.json", "data/learn/u4-plan-process.json", "data/learn/u4-step-visuals.json", "data/learn/u4-props-and-speaking.json", "data/learn/u4-demo-rehearsal.json",
            # Updated (C6/C7): and the fourteen Unit 5 and Unit 6 lesson files.
            "data/learn/u5-stories-attention.json", "data/learn/u5-choose-story.json", "data/learn/u5-narrative-arc.json", "data/learn/u5-vivid-details.json", "data/learn/u5-narrative-rehearsal.json", "data/learn/u6-debatable-question.json", "data/learn/u6-claim-arguments.json", "data/learn/u6-evidence-map.json", "data/learn/u6-sound-reasoning.json", "data/learn/u6-fallacies-ads.json", "data/learn/u6-persuasive-slides.json", "data/learn/u6-counterargument.json", "data/learn/u6-persuasive-closing.json", "data/learn/u6-persuasive-rehearsal.json",
            # Updated (Nov 28, finding 003): the draft scenario questions file (same site; shown only in teacher view and preview).
            "data/learn/scenarios/u1-meeting1.json"} and {"data/learn/index.json", "data/learn/objective-checks.json", "data/narration.json"} <= set(learn_reqs), learn_reqs)
        ok(f"{sem} {g}: nothing is stored for concept lessons", not pg.evaluate("Object.keys(localStorage).some(k => /learn|narration/.test(k))"))
        c.close()
    for (sem, g), day in W03D4.items():
        c, pg, reqs, errs = page(b, day + "T09:00:00-05:00", g)
        m = meeting(pg, day, g)
        ok(f"{sem} {g}: w03d4 ({day}) is in its meeting", m and "w03d4" in m["keys"], m and m["keys"]); c.close()

    # 2. Visibility: a placeholder lesson is hidden from students and shown in teacher view; the review is separate.
    routes = {"**/data/learn/index.json": (200, SHOWN), "**/data/learn/u6-understanding-persuasion.json": (200, json.dumps(EXAMPLE, ensure_ascii=False))}
    c, pg, reqs, errs = page(b, "2026-11-09T09:00:00-06:00", "odd", routes=routes)
    m = meeting(pg, "2026-11-09", "odd")
    ok("student: a placeholder lesson never appears", m and m["placements"] == [], m)
    ok("student: lesson() returns nothing for it", pg.evaluate("SLLearn.lesson('u6-understanding-persuasion').then(x => x === null)"))
    c.close()
    c, pg, reqs, errs = page(b, "2026-11-09T09:00:00-06:00", "odd", teacher=True, routes=routes)
    m = meeting(pg, "2026-11-09", "odd")
    ok("teacher view: the lesson appears as its own stage after the agenda", m and m["placements"] == ["u6-understanding-persuasion@w13d1"] and m["stages"].index("concept:u6-understanding-persuasion@w13d1") == m["stages"].index("agenda") + 1, m)
    ok("teacher view: the high school estimate is used (12 minutes)", m and m["minutes"] == [12], m and m["minutes"])
    r = meeting(pg, "2026-11-11", "odd")
    ok("teacher view: the w13d4 review is a separate placement", r and r["placements"] == ["u6-understanding-persuasion@w13d4"], r)
    ok("teacher view: an invalid id is refused", pg.evaluate("SLLearn.lesson('../index').then(x => x === null)"))
    ok("teacher view: no page errors", not errs, errs[:2]); c.close()

    # 2b. The real C1 drafts in teacher view: both concepts in the w13d1 class, and the review placement on w13d4.
    c, pg, reqs, errs = page(b, "2026-11-09T09:00:00-06:00", "odd", teacher=True)
    m = meeting(pg, "2026-11-09", "odd")
    # Updated (C7): this fall-odd class also meets w13d2, so Debatable Question (8 min) follows the two w13d1 lessons.
    ok("teacher view (C1): both persuasion concepts appear in the w13d1 class, in order (then C7's w13d2 lesson)", m and m["placements"] == ["u6-understanding-persuasion@w13d1", "u6-ethos-pathos-logos@w13d1", "u6-debatable-question@w13d2"], m)
    ok("teacher view (C1): the objective check comes before the journal", m and m["stages"][:3] == ["objectives", "objcheck", "journal"], m and m["stages"])
    # Updated (C1.2): the lessons gained a 2-minute practice card each and revised estimates (README: persuasion 9/11,
    # appeals 12/15, sources 12/15; review unchanged at 5).
    ok("teacher view (C1.2): estimates 9 and 12 minutes (high school), then 8 for C7's lesson", m and m["minutes"] == [9, 12, 8], m and m["minutes"])
    r = meeting(pg, "2026-11-11", "odd")
    # Updated (C7): this class also meets w13d3, whose Claim and Arguments lesson (8 min) comes first.
    ok("teacher view (C1): w13d4 shows the credible sources review (5 minutes), after C7's w13d3 lesson", r and r["placements"] == ["u6-claim-arguments@w13d3", "u2-credible-sources@w13d4"] and r["minutes"] == [8, 5], r)
    i = meeting(pg, "2026-09-02", "odd")
    # Updated (C3): fall odd's Sep 2 class also meets w03d3, so the new Topic and Purpose lesson (9 min) comes first.
    ok("teacher view (C1.2): w03d4 shows the first credible sources lesson (12 minutes), after C3's w03d3 lesson", i and i["placements"] == ["u2-topic-and-purpose@w03d3", "u2-credible-sources@w03d4"] and i["minutes"] == [9, 12], i)
    ok("teacher view (C1): no page errors", not errs, errs[:2]); c.close()

    # 3. Missing or broken files: the site keeps working, and Today's Lesson is unchanged with and without learn.js.
    def today_text(**kw):
        c, pg, reqs, errs = page(b, "2026-11-09T09:00:00-06:00", "odd", **kw)
        # Updated (L5, approved): learn.js now adds Guided Learning above the same page, so the comparison is the Full
        # Lesson view's text (.gl-full, hidden in Guided Learning; textContent reads it either way), which must not change.
        # The typed-journal permission form appears once, in the active view only (Guided Learning shows it in its
        # journal step), so it is left out of the comparison and counted separately.
        t = pg.evaluate("(() => { const f = document.querySelector('#sl2 .gl-full'); if (!f) return ''; const g = f.cloneNode(true); g.querySelectorAll('details:has(#sl2JCode)').forEach(d => d.remove()); return g.textContent.replace(/\\s+/g, ' ').trim(); })()")
        jc = pg.evaluate("document.querySelectorAll('#sl2JCode').length")
        assert jc <= 1, f"typed-journal form appears {jc} times"
        ready = pg.evaluate("window.SLLearn ? SLLearn.ready.then(a => a.manifest.placements.length) : -1")
        c.close(); return t, errs, ready
    base_t, e0, _ = today_text(block_learn=True)
    with_t, e1, n1 = today_text()
    ok("Today's Lesson (Full Lesson view) text is identical with and without learn.js", base_t == with_t and len(base_t) > 200, f"{len(base_t)} vs {len(with_t)} characters")
    broken = {"**/data/learn/index.json": (500, "oops"), "**/data/learn/objective-checks.json": (200, "{not json"), "**/data/narration.json": (404, "")}
    br_t, e2, n2 = today_text(routes=broken)
    ok("broken or missing learn files: Today's Lesson (Full Lesson view) unchanged and no page errors", br_t == base_t and not e2, e2[:2])
    ok("broken or missing learn files: SLLearn falls back to an empty manifest", n2 == 0, n2)
    ok("no page errors with or without learn.js", not e0 and not e1, (e0 + e1)[:2])
    b.close()

srv.shutdown()
print("\n".join(R))
fails = [r for r in R if r.startswith("FAIL")]
print(f"\n{len(R) - len(fails)}/{len(R)} passed")
sys.exit(1 if fails else 0)
