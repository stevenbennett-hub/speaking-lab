# C12 (Nov 27, 2026): the self-contained review file (tests/tools/review-single.mjs) opened straight from disk (file://),
# as Mr. Bennett would on a Mac or Windows computer with no server.
#   python3 tests/browser/review_single.py [SHOTS_DIR]
# Checks: the Review Hub opens first and says narration is not in this file; a Unit 1 lesson opens from the hub with its
# images; the SkillScore Challenge and Continue to Next Lesson work; Spanish via the hub persona; Unit 4 C10.8R artwork
# loads; the Review Hub button returns; nothing is fetched from the network; no page errors; the file holds no key.
import sys, os, subprocess, tempfile, json, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="single-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="single-file-"); OUT = os.path.join(T, "SpeakingLab-Review.html"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-single.mjs", OUT], check=True, stdout=subprocess.DEVNULL)
src = open(OUT, encoding="utf8").read()
ok("one file under 25 MB, marked as a review build, with no key or credential", os.path.getsize(OUT) < 25 * 2**20 and 'data-sl-review="1"' in src and not re.search(r"sk_[A-Za-z0-9]{20,}|xi-api-key", src))
F = "file://" + OUT
BANK = json.load(open(f"{ROOT}/site/data/learn/skills/u1-respectful-audience.json")); Q = {q["id"]: q for q in BANK["questions"]}
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 1280, "height": 900}); pg = c.new_page(); pg.set_default_timeout(20000)
    errs, net = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("request", lambda r: net.append(r.url) if r.url.startswith("http") else None)
    pg.goto(F); pg.wait_for_selector("#slr-hub")
    hub = pg.frame_locator("#slr-hub")
    ok("the Review Hub opens first, and explains that narration is not in this file", hub.locator("h1").first.is_visible() and "no recordings" in hub.locator("#nar").inner_text())
    pg.screenshot(path=f"{SH}/single-hub.png")
    hub.locator('#lessons a[href*="concept/u1-respectful-audience"]').first.click()
    pg.wait_for_selector('[data-lr-lesson="u1-respectful-audience"]'); pg.wait_for_timeout(500)
    ok("a lesson opens from the hub; the hub closes", pg.locator("#slr-hub").count() == 0)
    ok("the site's scripts and data load from the file (ready, no fetch failures)", pg.evaluate("document.documentElement.hasAttribute('data-speakup-ready')"))
    for _ in range(15):
        if pg.locator(".lr-complete").count(): break
        pg.locator(".lr-next").click(); pg.wait_for_timeout(120)
    pg.wait_for_selector("#sk-h")
    pg.locator('[data-sk-act="start"]').click(); pg.wait_for_selector(".sk-q")
    qid = pg.locator(".sk-q").get_attribute("data-sk-q")
    for o in Q[qid]["options"]:
        if o["correct"]: pg.locator(f'.sk-q input[value="{o["id"]}"]').check()
    pg.locator('[data-sk-act="check"]').click(); pg.wait_for_selector(".sk-delta")
    ok("SkillScore Challenge works from the file (first correct answer: 0 → 14)", "→ 14" in pg.locator(".sk-delta").inner_text())
    ok("Continue to Next Lesson points to Transactional Communication", pg.locator("#sk-next a[data-sk-continue]").get_attribute("href") == "#/concept/u1-transactional-communication")
    pg.screenshot(path=f"{SH}/single-challenge.png")
    pg.goto(F + "#/concept/u4-delivery-methods"); pg.wait_for_selector('[data-lr-lesson="u4-delivery-methods"]')
    pg.wait_for_function("(() => { const i = document.querySelector('.lr-figure img'); return i && i.complete && i.naturalWidth > 0; })()")
    ok("Unit 4 artwork (C10.8R) loads from the file", pg.evaluate("document.querySelector('.lr-figure img').naturalWidth") == 1672)
    ok("the Review Hub button is there", pg.locator('a[aria-label="Back to the Review Hub"]').count() == 1)
    # Simulated progress for instructor testing (hub button), seen on My Achievements.
    pg.goto(F); pg.wait_for_selector("#slr-hub"); hub = pg.frame_locator("#slr-hub")
    hub.locator("#sample").click(); hub.locator('a[href*="#/achievements"]').first.click()
    pg.wait_for_selector("#sk-journey:not([hidden]) table")
    ok("sample student progress: My Learning Journey shows SkillScore 86 (highest 92) and the earned badge", "86" in pg.locator("#sk-journey").inner_text() and "Highest 92" in pg.locator("#sk-journey").inner_text() and "★ Respectful Listener" in pg.locator("#sk-journey").inner_text(), pg.locator("#sk-journey").inner_text()[:200])
    # Spanish through the hub persona.
    pg.goto(F); pg.wait_for_selector("#slr-hub"); hub = pg.frame_locator("#slr-hub")
    hub.locator('.persona[data-p="es"]').click(); hub.locator('#lessons a[href*="concept/u1-transactional-communication"]').first.click()
    pg.wait_for_selector('[data-lr-lesson="u1-transactional-communication"]'); pg.wait_for_timeout(400)
    ok("Spanish persona: the lesson opens in Spanish", "Comunicación transaccional" in pg.locator(".lr-title").inner_text(), pg.locator(".lr-title").inner_text())
    ok("nothing is requested from the network", not net, net[:3])
    ok("no page errors", not errs, errs[:3])
    b.close()
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
