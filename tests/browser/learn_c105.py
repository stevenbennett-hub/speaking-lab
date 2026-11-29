# C10.5 (Nov 26, 2026): the fully narrated Unit 1 review kit, end to end, as Mr. Bennett would use it.
#   python3 tests/browser/learn_c105.py [SHOTS_DIR]
# Builds the kit (tests/tools/review-kit.mjs), "downloads" every Unit 1 recording from a local mock of the ElevenLabs
# history API (tests/tools/mock-elevenlabs.py, serving a short generated tone), serves the kit with its own server
# (tools/serve.pl) and walks Unit 1 class days in English and Spanish: Listen buttons, playback, "Listen to this entire
# step", the C10.5 artwork and the Review Hub's narration status. Nothing touches site/ or the network.
import sys, os, json, subprocess, tempfile, time, socket, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="c105shots-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="c105kit-"); R = []
# Updated Nov 28, 2026 (class meeting redesign): the meeting's card is .cm-card (was .gl-stage), the one Continue is .cm-next,
# and SLGuided.goStage(id) opens a stage's first screen (SLGuided.go now takes a screen index).
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
subprocess.run(["node", f"{ROOT}/tests/tools/review-kit.mjs", T], check=True, stdout=subprocess.DEVNULL)
K = f"{T}/SpeakingLab-Review"
tone = f"{T}/tone.mp3"
subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=0.6", "-b:a", "128k", tone], check=True)
mock = subprocess.Popen(["python3", f"{ROOT}/tests/tools/mock-elevenlabs.py", f"{K}/u1-recordings.json", f"{T}/port", "kitkey1234567", "--mp3", tone])
for _ in range(50):
    if os.path.exists(f"{T}/port") and open(f"{T}/port").read(): break
    time.sleep(0.1)
env = dict(os.environ, SL_NARRATION_API="http://127.0.0.1:" + open(f"{T}/port").read(), ELEVENLABS_API_KEY="kitkey1234567")
out = subprocess.run(["perl", "tools/get-narration.pl", "site", "u1-recordings.json"], cwd=K, env=env, capture_output=True, text=True).stdout
mock.terminate()
ok("fetcher puts all 406 recordings in the kit", "406 of 406" in out, out[-300:])
N = json.load(open(f"{K}/site/data/narration.json"))
ok("manifest: 203 ids, unreviewed, approved narrators", len(N["items"]) == 203 and all(v["reviewed"] is False and v["voice"] in ("s3TPKV1kjDlVtZbl4Ksh", "ojGau167OE7nUATM1xDa") for it in N["items"].values() for v in it.values()))
ok("no key anywhere in the kit", subprocess.run(["grep", "-rl", "kitkey1234567", K], capture_output=True).returncode == 1)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", "tools/serve.pl", "site", str(PORT)], cwd=K, start_new_session=True); time.sleep(1)
import atexit, signal; atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]); print("browser up", flush=True)
    errs = []
    def page(who):
        c = b.new_context(viewport={"width": 1280, "height": 900}); pg = c.new_page(); pg.set_default_timeout(15000); print("page", who, flush=True)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(B); pg.wait_for_selector(".day"); pg.wait_for_timeout(400)
        pg.click(f'.persona[data-p="{who}"]'); return c, pg
    c, pg = page("hs")
    ok("Review Hub reports the recordings", "406 recordings" in pg.locator("#nar").inner_text(), pg.locator("#nar").inner_text())
    pg.screenshot(path=f"{SH}/hub.png")
    pg.locator(".day a").first.click(); pg.wait_for_selector(".cm-card"); pg.wait_for_timeout(1500)
    ok("w01d1 English: Listen buttons in Guided Learning", pg.locator(".cm-card [data-nr]").count() >= 2)
    seq = pg.locator(".cm-card .nr-seq")
    ok("Listen to this entire step is offered", seq.count() == 1 and seq.is_visible())
    seq.locator("button").click(); pg.wait_for_timeout(500)
    st = pg.evaluate("SLNarration.state()")
    ok("it plays the step's recordings (English, Adam)", st["playing"] and st["lang"] == "en" and st["seq"], st)
    pg.evaluate("SLNarration.stop()"); pg.screenshot(path=f"{SH}/w01d1-en.png"); c.close()
    # Concept lesson with a C10.5 hero and narration
    c, pg = page("hs"); pg.locator('#lessons a[href*="concept/u1-keyword-rehearsal"]').first.click(); pg.wait_for_selector("#lr-root .lr-card", timeout=20000); pg.wait_for_timeout(800)  # Updated Nov 28: wait for the card, not a fixed 1.8 s (the kit with 406 recordings sometimes needs longer)
    img = pg.locator('img[src*="scene-c105-keyword-rehearsal"]')
    ok("C10.5 hero shows on the keyword-rehearsal intro card", img.count() == 1 and pg.evaluate("i => i.complete && i.naturalWidth === 1600", img.element_handle()))
    ok("intro card has a Listen control", pg.locator("[data-nr]").count() >= 1)
    pg.screenshot(path=f"{SH}/keyword-hero.png"); c.close()
    # Spanish pathway
    c, pg = page("es"); pg.locator(".day a").nth(1).click(); pg.wait_for_selector(".cm-card"); pg.wait_for_timeout(1500)
    btn = pg.locator(".cm-card [data-nr] [data-nr-act]").first
    ok("Spanish: Listen buttons in Guided Learning", pg.locator(".cm-card [data-nr]").count() >= 1)
    btn.click(); pg.wait_for_timeout(500); st = pg.evaluate("SLNarration.state()")
    ok("Spanish recordings play (Marto)", st["playing"] and st["lang"] == "es", st)
    pg.evaluate("SLNarration.stop()"); pg.screenshot(path=f"{SH}/w01d2-es.png")
    ok("Spanish preview label says profesor", "Vista previa del maestro" not in pg.content())
    c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
