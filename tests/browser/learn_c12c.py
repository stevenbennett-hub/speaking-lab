# C12 Phase C (Nov 27, 2026): Unit 1 Review, practice quiz, study plan, Communication Essentials, pathway proficiency.
#   python3 tests/browser/learn_c12c.py [SHOTS_DIR]
# Builds a review site (drafts visible, storage under slpreview:), opens #/review/u1 and checks: six sections shown one at a
# time with a stepper (aria-current) and focus on each heading; the journey links every lesson; Big Ideas draw terms,
# takeaways and diagrams from the lessons with card links; a connection step gives feedback in words; the practice quiz
# has 25 questions from every lesson, asks for missing answers, scores, explains misses with card links and saves numbers,
# dates and ids only; the study plan lists the cards behind misses; Communication Essentials is earned only with every
# lesson badge AND 80%+; Spanish; college pathway (a high school badge is kept, the college score is held at 79);
# card deep links; 200% zoom; dark mode; print hides the controls. No page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c12c-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c12csite-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
RV = json.load(open(f"{ROOT}/site/data/learn/review/u1.json")); Q = {q["id"]: q for q in RV["quiz"]["pool"]}
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
ACCESS = json.load(open(f"{ROOT}/site/data/access.json"))

def setup(c, path="hs", lang="en", skill=None, colok=False):
    kv = {"speakup-path": path, "speakup-level": path, "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}
    c.add_init_script("".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in kv.items())
        + (f"localStorage.setItem('slpreview:speakup-col-ok','{ACCESS['college']['codeHash']}');" if path == "col" or colok else "")
        + (f"localStorage.setItem('slpreview:speakup-skill-v1', {json.dumps(json.dumps(skill))});" if skill else ""))
def all_badges():
    rec = lambda: {"score": 86, "best": 86, "badge": "2026-11-30", "advanced": None, "mastery": None, "seen": [], "right": [], "runs": 1, "run": None, "updated": "2026-11-30"}
    return {"v": 1, "lessons": {l: rec() for l in RV["lessons"]}}
def step(pg, n):
    pg.locator(f'.ur-steps [data-ur-go="{n}"]').click(); pg.wait_for_function(f"document.querySelector('.ur-stepbtn.is-current') && document.querySelector('.ur-stepbtn.is-current').dataset.urGo === '{n}'")
def take_quiz(pg, wrong=0):
    pg.locator('[data-ur-act="quiz"]').first.click(); pg.wait_for_selector(".ur-qq")
    ids = [x.get_attribute("data-ur-q") for x in pg.locator(".ur-qq").all()]
    for i, qid in enumerate(ids):
        want = [o["id"] for o in Q[qid]["options"] if o["correct"] == (i >= wrong)][0]
        pg.locator(f'.ur-qq[data-ur-q="{qid}"] input[value="{want}"]').check()
    pg.locator('#ur-quiz button[type="submit"]').click(); pg.wait_for_selector("#ur-result")
    return ids

with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/review/u1"); pg.wait_for_selector(".ur-panel")
    ok("six sections in a stepper; one shown at a time; the current one marked aria-current", pg.locator(".ur-stepbtn").count() == 6 and pg.locator('.ur-stepbtn[aria-current="step"]').count() == 1 and pg.locator(".ur-panel").count() == 1)
    ok("Remember the Journey: the narrative links all seven lessons and ends with a question", pg.locator(".ur-beat").count() == 7 and pg.locator('.ur-beat a[href^="#/concept/u1-"]').count() == 7 and "changed how you speak" in pg.locator(".ur-q").inner_text())
    pg.screenshot(path=f"{SH}/c12c-journey.png", full_page=True)
    pg.locator(".ur-nav .btn.primary").click(); pg.wait_for_selector(".ur-lesson")
    ok("Continue moves to Review the Big Ideas and focus goes to its heading", pg.evaluate("document.activeElement && document.activeElement.id") == "ur-h" and "Big Ideas" in pg.locator("#ur-h").inner_text())
    pg.locator(".ur-lesson summary").nth(1).click()
    tc = pg.locator(".ur-lesson").nth(1).inner_text()
    ok("Big Ideas: terms, takeaways and diagrams drawn from the lesson, with card links", "sender" in tc and "Both people can send and receive." in tc and pg.locator(".ur-lesson").nth(1).locator(".ur-fig img").count() >= 1 and pg.locator('.ur-lesson >> nth=1 >> a[href*="/card/c"]').count() >= 1, tc[:200])
    href = pg.locator('.ur-lesson >> nth=1 >> a[href*="/card/c"]').first.get_attribute("href")
    step(pg, 2); pg.locator(".ur-step").first.locator('[data-ur-conn]').click()
    ok("Make the Connections: checking with nothing chosen asks for an answer", "Choose an answer first" in pg.locator(".ur-step").first.inner_text())
    st = RV["connections"][0]["steps"][0]; right = [o["id"] for o in st["options"] if o["correct"]][0]
    pg.locator(f'.ur-step >> nth=0 >> input[value="{right}"]').check(); pg.locator(".ur-step").first.locator('[data-ur-conn]').click(); pg.wait_for_selector(".ur-step >> nth=0 >> .lr-fbbox")
    fb = pg.locator(".ur-step").first.locator(".lr-fbbox").inner_text()
    ok("a connection step: ✓ in words, the explanation, the skills it combines and card links", "✓ Yes." in fb and "Skills:" in fb and "card" in fb, fb[:200])
    pg.screenshot(path=f"{SH}/c12c-connections.png", full_page=True)
    step(pg, 3); pg.locator('[data-ur-act="quiz"]').click(); pg.wait_for_selector(".ur-qq")
    ids = [x.get_attribute("data-ur-q") for x in pg.locator(".ur-qq").all()]
    ok("Challenge Yourself: 25 questions from all seven lessons, no college items on the high school pathway", len(ids) == 25 and len({Q[i]["lesson"] for i in ids}) == 7 and all(not Q[i].get("path") for i in ids))
    pg.locator('#ur-quiz button[type="submit"]').click(); pg.wait_for_timeout(200)
    ok("submitting with answers missing asks for them and records nothing", "Answer every question first (25 left)" in pg.locator("#ur-qmsg").inner_text() and pg.evaluate("localStorage.getItem('speakup-unitquiz-v1')") is None)
    pg.goto(B + "index.html#/review/u1"); pg.reload(); pg.wait_for_selector(".ur-panel"); step(pg, 3)
    ids = take_quiz(pg, wrong=7)
    rt = pg.locator("#ur-result").inner_text()
    ok("scored 18/25 = 72%; focus moves to the result; misses explained with a card link", "18 / 25 · 72%" in rt and pg.evaluate("document.activeElement && document.activeElement.id") == "ur-result" and pg.locator(".ur-qq .lr-fbbox a[href*='/card/c']").count() == 7, rt[:120])
    rec = json.loads(pg.evaluate("localStorage.getItem('speakup-unitquiz-v1')")); u = rec["units"]["1"]["hs"]  # Updated (Phase C review): results are kept per pathway
    ok("record: per pathway {hs, col}; best, attempts, last {date, pct, missed ids}; nothing else", set(rec["units"]["1"].keys()) == {"hs", "col"} and rec["units"]["1"]["col"]["attempts"] == 0 and u["best"] == 72 and u["attempts"] == 1 and set(u.keys()) == {"best", "attempts", "last", "achieved"} and all(re.fullmatch(r"p\d\d", x) for x in u["last"]["missed"]) and u["achieved"] is None, u)
    pg.screenshot(path=f"{SH}/c12c-quiz-result.png", full_page=True)
    pg.locator('[data-ur-go="4"]').last.click(); pg.wait_for_selector(".ur-plan, .ur-panel .is-ok")
    plan = pg.locator(".ur-panel").inner_text()
    missed_cards = {(Q[i]["review"]["lesson"], Q[i]["review"]["card"]) for i in ids[:7]}
    ok("study plan: lessons not yet proficient, and the cards behind the missed questions", "Challenge not started" in plan and all(pg.locator(f'.ur-plan a[href="#/concept/{l}/card/{c}"]').count() >= 1 for l, c in missed_cards), plan[:300])
    ok("Communication Essentials not earned: lesson badges needed and the 80% goal shown", "☆" in plan and "Lesson badges still needed" in plan and "goal 80%" in plan)
    pg.screenshot(path=f"{SH}/c12c-plan.png", full_page=True)
    step(pg, 5); prep = pg.locator(".ur-panel").inner_text()
    ok("Prepare for Your Assessment: points to the instructor's Canvas assessment; this review is never graded", "Canvas" in prep and "never graded" in prep)
    pg.goto(B + "index.html" + href); pg.wait_for_selector("[data-lr-lesson]")
    card = href.split("/card/")[1]
    ok("a card link opens that exact lesson card", pg.locator(f'article[data-lr-card="{card}"]').count() == 1, href)
    pg.emulate_media(media="print"); pg.goto(B + "index.html#/review/u1"); pg.reload(); pg.wait_for_selector(".ur-panel")
    ok("print: the stepper and buttons are hidden", not pg.locator(".ur-steps").is_visible()); pg.emulate_media(media="screen")
    c.close()
    # Every lesson badge already earned: an 80%+ quiz earns Communication Essentials; the journey shows it.
    c = b.new_context(viewport={"width": 1280, "height": 900}, color_scheme="dark"); setup(c, skill=all_badges()); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/review/u1"); pg.wait_for_selector(".ur-panel"); step(pg, 3); take_quiz(pg, wrong=4)
    u = json.loads(pg.evaluate("localStorage.getItem('speakup-unitquiz-v1')"))["units"]["1"]["hs"]
    pg.locator('[data-ur-go="4"]').last.click(); pg.wait_for_selector(".ur-panel .sk-badge")
    ok("84% with every lesson badge: Communication Essentials earned and dated", u["best"] == 84 and u["achieved"] and "★" in pg.locator(".ur-panel .sk-badge").inner_text() and "Earned" in pg.locator(".ur-panel .sk-badge").inner_text(), u)
    ok("…described as conceptual, not a formal grade or speaking result", "not a formal assessment grade and not a speaking-performance result" in pg.locator(".ur-panel").inner_text())
    pg.screenshot(path=f"{SH}/c12c-achieved-dark.png", full_page=True)
    pg.goto(B + "index.html#/achievements"); pg.wait_for_selector("#sk-journey:not([hidden]) table")
    ok("My Learning Journey shows Communication Essentials earned and links the Unit 1 Review", "Communication Essentials earned" in pg.locator("#sk-journey").inner_text() and pg.locator('#sk-journey a[href="#/review/u1"]').count() == 1)
    c.close()
    # College pathway with high school badges: kept, but the college score is held at 79 and the plan says why.
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c, path="col", skill={"v": 1, "lessons": {"u1-respectful-audience": {"score": 100, "best": 100, "badge": "2026-11-30", "advanced": "2026-11-30", "mastery": "2026-11-30",
        "seen": [f"q{n:02d}" for n in range(1, 17)], "right": [f"q{n:02d}" for n in range(1, 17)], "runs": 2, "run": None, "updated": "2026-11-30"}}})
    pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience")
    pg.wait_for_selector("[data-lr-lesson]")
    for _ in range(15):
        if pg.locator(".lr-complete").count(): break
        pg.locator(".lr-next").click(); pg.wait_for_timeout(120)
    pg.wait_for_selector(".sk-badge")
    t = pg.locator("#sk-root").inner_text()
    ok("college pathway after a high school 100: SkillScore 79 shown, the high school badge kept and explained", "SkillScore 79" in t and "Earned on the high school pathway" in t, t[:300])
    pg.screenshot(path=f"{SH}/c12c-college-kept.png", full_page=True)
    pg.goto(B + "index.html#/review/u1"); pg.wait_for_selector(".ur-panel"); step(pg, 3); pg.locator('[data-ur-act="quiz"]').click(); pg.wait_for_selector(".ur-qq")
    cids = [x.get_attribute("data-ur-q") for x in pg.locator(".ur-qq").all()]
    ok("college quiz includes college items", any(Q[i].get("path") == "col" for i in cids))
    c.close()
    # Pathway switch during an active quiz (Phase C review): the unfinished set is set aside and nothing is recorded.
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c, colok=True); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/review/u1"); pg.wait_for_selector(".ur-panel"); step(pg, 3); pg.locator('[data-ur-act="quiz"]').click(); pg.wait_for_selector(".ur-qq")
    pg.locator(".ur-qq").first.locator("input").first.check()
    pg.evaluate("localStorage.setItem('speakup-path','col'); localStorage.setItem('speakup-level','col')"); step(pg, 2); step(pg, 3)
    t = pg.locator(".ur-panel").inner_text()
    ok("switching pathway mid-quiz: the unfinished set is set aside with a message; nothing recorded; a college set can start", "pathway changed" in t and pg.locator(".ur-qq").count() == 0 and pg.evaluate("localStorage.getItem('speakup-unitquiz-v1')") is None, t[:200])
    pg.locator('[data-ur-act="quiz"]').click(); pg.wait_for_selector(".ur-qq")
    cids = [x.get_attribute("data-ur-q") for x in pg.locator(".ur-qq").all()]
    ok("…and the new set is a college set with every lesson's college item", sum(1 for i in cids if Q[i].get("path") == "col") == 7, cids)
    c.close()
    # Spanish + 200% zoom.
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2); setup(c, lang="es"); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/review/u1"); pg.wait_for_selector(".ur-panel")
    ok("Spanish: title, sections and journey in Spanish", "Repaso de la Unidad 1" in pg.locator("#ur-root h1").inner_text() and "Recuerda el recorrido" in pg.locator("#ur-h").inner_text() and RV["journey"]["paragraphs"][1]["es"][:30] in pg.locator(".ur-panel").inner_text())
    ok("200% zoom: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    step(pg, 3); pg.locator('[data-ur-act="quiz"]').click(); pg.wait_for_selector(".ur-qq")
    ok("200% zoom quiz: still no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    pg.screenshot(path=f"{SH}/c12c-es-zoom.png", full_page=False); c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
