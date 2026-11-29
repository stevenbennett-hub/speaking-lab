# C12 Phase B (Nov 27, 2026): SkillScore Challenge, lesson badge and continuous navigation in the review build.
#   python3 tests/browser/learn_c12.py [SHOTS_DIR]
# Builds a review site (development preview: drafts visible, storage under slpreview:), serves it with tools/review/serve.pl
# and walks Respectful Audience to its end: the completion screen offers the SkillScore Challenge and "Continue to Next
# Lesson" (Transactional Communication); answers move the score exactly as the engine says; the badge is earned at 80 and
# kept; feedback is text + symbol (never color alone) in a live region; focus moves to the question and the feedback; the
# record holds question ids only; Spanish; college questions on the college pathway only; 200% zoom; dark mode; print hides
# the challenge; the last Unit 1 lesson offers Begin Unit Review. No page errors.
# Updated (Phase B completion, Nov 27): all seven Unit 1 lessons have a bank, so every lesson's completion screen offers its
# Challenge and badge (the keyword-rehearsal check now expects a Challenge, not its absence); the mastery mark is "Conceptual
# Mastery"; a round ends when its questions are used up ("Round complete" → "Start a fresh round", progress kept); switching
# EN/ES mid-round keeps the same record (score, round and evidence; language is never stored).
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c12shots-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c12site-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
BANKS = {f[:-5]: json.load(open(f"{ROOT}/site/data/learn/skills/{f}")) for f in os.listdir(f"{ROOT}/site/data/learn/skills") if f.endswith(".json")}
BADGES = {b["lesson"]: b for b in json.load(open(f"{ROOT}/site/data/lesson-badges.json"))["badges"]}
BANK = BANKS["u1-respectful-audience"]
Q = {q["id"]: q for q in BANK["questions"]}
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
ACCESS = json.load(open(f"{ROOT}/site/data/access.json"))

def setup(c, path="hs", lang="en"):
    c.add_init_script("".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in
        {"speakup-path": path, "speakup-level": path, "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}.items())
        + (f"localStorage.setItem('slpreview:speakup-col-ok','{ACCESS['college']['codeHash']}');" if path == "col" else ""))

def to_end(pg, lesson):
    pg.goto(B + f"index.html#/concept/{lesson}"); pg.wait_for_selector("[data-lr-lesson]")
    for _ in range(15):
        if pg.locator(".lr-complete").count(): break
        pg.locator(".lr-next").click(); pg.wait_for_timeout(120)
    pg.wait_for_selector("#sk-next .sk-more", state="attached", timeout=10000)

def answer(pg, right=True, bank=None):
    qid = pg.locator(".sk-q").get_attribute("data-sk-q"); q = {x["id"]: x for x in (bank or BANK)["questions"]}[qid]
    want = [o["id"] for o in q["options"] if o["correct"] == right] if q["kind"] == "single" else ([o["id"] for o in q["options"] if o["correct"]] if right else [q["options"][-1]["id"]])
    if q["kind"] == "single" and not right: want = want[:1]
    for v in want: pg.locator(f'.sk-q input[value="{v}"]').check()
    pg.locator('[data-sk-act="check"]').click(); pg.wait_for_selector(".sk-delta")
    return qid, int(re.search(r"→\s*(\d+)", pg.locator(".sk-delta").inner_text()).group(1))

with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-respectful-audience")
    ok("completion screen: SkillScore Challenge with the lesson badge to earn, and Continue to Next Lesson (Transactional Communication)",
       pg.locator("#sk-h").inner_text() == "SkillScore Challenge" and "Respectful Listener" in pg.locator(".sk-badge").inner_text()
       and pg.locator('#sk-next a[data-sk-continue]').get_attribute("href") == "#/concept/u1-transactional-communication"
       and "Transactional" in pg.locator("#sk-next").inner_text(), pg.locator("#sk-next").inner_text()[:200])
    ok("sources and the practice record are folded below, not removed", pg.locator(".lr-endmore > summary").count() == 1 and pg.locator(".lr-endmore .lr-sources").count() == 1)
    pg.screenshot(path=f"{SH}/c12-complete-start.png", full_page=True)
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q")
    ok("Start: a question appears and focus moves to it (keyboard and screen readers)", pg.evaluate("document.activeElement && document.activeElement.tagName") == "LEGEND")
    pg.locator('[data-sk-act="check"]').click(); pg.wait_for_timeout(200)
    ok("checking with nothing chosen asks for an answer and records nothing", "Choose an answer first" in pg.locator("#sk-root").inner_text() and pg.locator(".sk-delta").count() == 0)
    scores, asked = [], []
    for i in range(12):
        qid, sc = answer(pg, right=(i != 2)); scores.append(sc); asked.append(qid)
        if i == 2:
            ok("a wrong answer: ✗ and 'Not quite' in words, the explanation, a Revisit link to the lesson card", "✗ Not quite." in pg.locator(".lr-fbbox").inner_text() and pg.locator(".lr-fbbox [data-lr-go]").count() == 1)
            ok("feedback receives focus and the live region announces the score", pg.evaluate("document.activeElement && document.activeElement.id") == "sk-fb" and "SkillScore" in pg.locator("#sk-live").inner_text())
        if sc >= 80: break
        pg.locator('[data-sk-act="next"]').click(); pg.wait_for_selector(".sk-q")
    ok("scores follow the engine (14, 28, then −3 for the miss, …) and the badge comes at 80", scores[:3] == [14, 28, 25] and scores[-1] >= 80, scores)
    ok("no question repeats within the run", len(set(asked)) == len(asked), asked)
    ok("college questions never appear on the high school pathway", all(Q[x].get("path") != "col" for x in asked))
    # Updated Nov 28, 2026 (finding 005): the badge is now a large milestone panel (role="status") naming the badge, with
    # focus moved to its heading; the words are kept.
    ms = pg.locator(".lr-fbbox .sk-milestone")
    ok("badge earned: announced in words", ms.count() == 1 and "Lesson badge earned" in ms.inner_text() and "Respectful Listener" in ms.inner_text().replace("RESPECTFUL LISTENER", "Respectful Listener") and ms.get_attribute("role") == "status")
    pg.screenshot(path=f"{SH}/c12-badge-earned.png", full_page=True)
    pg.locator('[data-sk-act="finish"]').click(); pg.wait_for_selector(".sk-badge.is-earned")
    # The preview build namespaces storage (slpreview:); the page's own getItem maps the key.
    assert any(k == 'slpreview:speakup-skill-v1' for k in pg.evaluate('Object.keys(localStorage)')), pg.evaluate('Object.keys(localStorage)')
    rec = json.loads(pg.evaluate("localStorage.getItem('speakup-skill-v1')"))
    r = rec["lessons"]["u1-respectful-audience"]
    ok("the record keeps the score, the dated badge and question ids only (no answers, text or names)", r["badge"] and r["best"] >= 80 and set(r.keys()) <= {"score", "best", "badge", "advanced", "mastery", "seen", "right", "runs", "run", "updated", "col"}  # Updated (Phase C): "col" = the college track
       and all(re.fullmatch(r"q\d\d", x) for x in r["seen"] + r["right"]), r)
    ok("completion message, Keep practicing, and the unit progress line", "Lesson complete" in pg.locator("#sk-root").inner_text() and pg.locator('[data-sk-act="start"]').inner_text() == "Keep practicing"
       and "1 of 7 lesson badges earned" in pg.locator("#sk-next").inner_text(), pg.locator("#sk-next").inner_text()[:160])
    # Lower the current score below 80: the badge is kept, Highest is shown.
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q")
    for _ in range(3):
        answer(pg, right=False); pg.locator('[data-sk-act="next"]').click(); pg.wait_for_selector(".sk-q")
    pg.locator('[data-sk-act="finish"]').click(); pg.wait_for_selector(".sk-badge.is-earned")
    ok("after lower scores the badge is kept and Highest is shown", "Highest" in pg.locator(".sk-score").inner_text() and pg.locator(".sk-badge.is-earned").count() == 1, pg.locator(".sk-score").inner_text())
    pg.goto(B + "index.html#/achievements"); pg.wait_for_selector("#sk-journey:not([hidden]) table")
    jt = pg.locator("#sk-journey").inner_text()
    # Updated Nov 28, 2026: student-facing labels say Module (Canvas alignment); "Unit 1 lesson badges" and "Begin Unit
    # Review" read "Module 1 lesson badges" and "Begin Module Review".
    ok("My Learning Journey: Unit 1 lessons, the earned badge, viewing vs concepts vs speaking kept apart", "★ Respectful Listener" in jt and "Module 1 lesson badges: 1 of 7" in jt and "speaking performances" in jt and "not a grade" in jt, jt[:300])
    pg.screenshot(path=f"{SH}/c12-journey.png", full_page=True)
    to_end(pg, "u1-respectful-audience")
    pg.locator('#sk-next a[data-sk-continue]').click(); pg.wait_for_selector('[data-lr-lesson="u1-transactional-communication"]')
    ok("Continue to Next Lesson opens Transactional Communication at its first card (never automatically)", pg.locator("#lr-count").inner_text().startswith("Card 1"))
    # The last Unit 1 lesson: Begin Unit Review. A lesson without a bank yet still gets What's next.
    # Updated (Phase B completion): keyword rehearsal now has its bank, so its Challenge appears beside Begin Unit Review.
    to_end(pg, "u1-keyword-rehearsal")
    ok("last lesson of the unit: Begin Unit Review (prototype link) instead of Continue, with its own Challenge", "Begin Module Review" in pg.locator("#sk-next").inner_text() and pg.locator("#sk-root").count() == 1 and "Rehearsal Ready" in pg.locator(".sk-badge").inner_text())
    # Every Unit 1 lesson: the completion screen offers its Challenge and badge, and its first question belongs to its own bank.
    bad = []
    for les in sorted(BANKS):
        pg.goto(B + "index.html"); to_end(pg, les)
        if pg.locator("#sk-h").inner_text() != "SkillScore Challenge" or BADGES[les]["name"]["en"] not in pg.locator(".sk-badge").inner_text(): bad.append(les + ": no challenge/badge"); continue
        pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q")
        qid = pg.locator(".sk-q").get_attribute("data-sk-q")
        if qid not in {x["id"] for x in BANKS[les]["questions"] if x.get("path") != "col"}: bad.append(f"{les}: {qid}")
        answer(pg, True, BANKS[les])
    ok("all seven Unit 1 lessons: Challenge, badge and questions from that lesson's bank", not bad and len(BANKS) == 7, bad)
    # A full round: answer every high school question; the round ends with Round complete and a fresh-round button.
    les = "u1-transactional-communication"; TB = BANKS[les]; nhs = sum(1 for x in TB["questions"] if x.get("path") != "col")
    pg.goto(B + "index.html"); to_end(pg, les); pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q"); n = 0  # fresh page: the challenge view is page memory
    while True:
        answer(pg, True, TB); n += 1
        pg.locator('[data-sk-act="next"]').click(); pg.wait_for_timeout(150)
        if not pg.locator(".sk-q").count(): break
    rt = pg.locator("#sk-root").inner_text(); pg.screenshot(path=f"{SH}/c12-round-complete.png", full_page=True)
    ok("a round uses each question once, then says Round complete and offers Start a fresh round (no repeats, nothing lost)", n == nhs and "Round complete" in rt and pg.locator('[data-sk-act="start"]').inner_text() == "Start a fresh round", (n, nhs, rt[:200]))
    sc0 = json.loads(pg.evaluate("localStorage.getItem('speakup-skill-v1')"))["lessons"][les]
    ok("after a strong round the score reached Advanced and the badge is kept; mastery wording is Conceptual Mastery", sc0["badge"] and sc0["score"] >= 90 and ("Conceptual Mastery" in rt or not sc0.get("mastery")), sc0)
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q"); qid, sc = answer(pg, True, TB)
    ok("a fresh round starts with the score kept and a question again", sc >= sc0["score"] - 0, (sc0["score"], sc))  # a correct answer never lowers the score
    # EN/ES switch mid-round: same record, same score, same round.
    r1 = json.loads(pg.evaluate("localStorage.getItem('speakup-skill-v1')"))["lessons"][les]
    pg.evaluate("localStorage.setItem('speakup-lang','es')"); pg.goto(B + "index.html"); to_end(pg, les)
    r2 = json.loads(pg.evaluate("localStorage.getItem('speakup-skill-v1')"))["lessons"][les]
    ok("switching to Spanish mid-round keeps the score, round and evidence (one record; language never stored)", r1 == r2 and "lang" not in json.dumps(r2) and str(r2["score"]) in pg.locator(".sk-score").inner_text(), (r1.get("score"), r2.get("score")))
    pg.evaluate("localStorage.setItem('speakup-lang','en')")
    pg.goto(B + "index.html"); to_end(pg, "u1-respectful-audience"); pg.emulate_media(media="print")  # open on screen, then print (Next is hidden in print)
    ok("print: the challenge and what's next are hidden", not pg.locator("#sk-root").is_visible() and not pg.locator("#sk-next").is_visible()); pg.emulate_media(media="screen")
    c.close()
    # Spanish, dark, college pathway.
    c = b.new_context(viewport={"width": 1280, "height": 900}, color_scheme="dark"); setup(c, "col", "es"); pg = c.new_page(); pg.set_default_timeout(15000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-respectful-audience")
    ok("Spanish: Desafío SkillScore, Oyente respetuoso, Continuar con la siguiente lección", pg.locator("#sk-h").inner_text() == "Desafío SkillScore" and "Oyente respetuoso" in pg.locator(".sk-badge").inner_text()
       and "Continuar con la siguiente lección" in pg.locator("#sk-next").inner_text())
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q")
    seen_col = False
    for i in range(18):
        qid, sc = answer(pg, True); seen_col = seen_col or Q[qid].get("path") == "col"
        if i == 0: ok("Spanish feedback in words: «Correcto.»", "✓ Correcto." in pg.locator(".lr-fbbox").inner_text() and Q[qid]["prompt"]["es"] in pg.locator(".sk-q legend").inner_text())
        pg.locator('[data-sk-act="next"]').click(); pg.wait_for_timeout(150)
        if not pg.locator(".sk-q").count(): break  # Updated (Phase B completion): the round ends when its questions are used up
    ok("Spanish round end: «Ronda completa» and «Empezar una ronda nueva» (or still questioning)", pg.locator(".sk-q").count() or ("Ronda completa" in pg.locator("#sk-root").inner_text() and "Empezar una ronda nueva" in pg.locator("#sk-root").inner_text()))
    ok("college pathway includes the college questions", seen_col)
    pg.screenshot(path=f"{SH}/c12-es-dark-col.png", full_page=True); c.close()
    # 200% zoom.
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2); setup(c); pg = c.new_page(); pg.set_default_timeout(15000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-respectful-audience"); pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q"); answer(pg, True)
    ok("200% zoom: no sideways scrolling on the completion screen and challenge", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    pg.screenshot(path=f"{SH}/c12-zoom200.png", full_page=True); c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
