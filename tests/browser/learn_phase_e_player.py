# C12 Phase E (Nov 27, 2026): the podcast-style conversation player, with a FIXTURE track.
#   python3 tests/browser/learn_phase_e_player.py [SHOTS_DIR]
# TEST FIXTURE ONLY: there are no real conversation recordings. Generated tones are assembled into one English and one
# Spanish track with tests/tools/conversation-assemble.py (in a temporary folder), and served to the test browser only by
# intercepting the episode data and media/narration/conversation/ requests. Nothing is added to site/.
# Checks: nothing plays on load (no autoplay); one primary Play plays the whole conversation; the speaking turn and the
# speaker's portrait are marked while it plays (and in the transcript, aria-current); the position slider scrubs; speed and
# volume apply; English/Español switches tracks (stopping the old one) and the transcript follows; keyboard operation;
# reduced motion turns transitions off; no storage written; no page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="pep-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="pepsite-"); FIX = os.path.join(T, "fixture"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
EPF = f"{ROOT}/site/data/learn/conversations/u1-conversation-01.json"; EP = json.load(open(EPF)); ID = EP["id"]
# Fixture tracks: one generated tone per turn (2 s each), assembled exactly as a real production would be.
os.makedirs(f"{FIX}/clips"); os.makedirs(f"{FIX}/out")
for lang in ("en", "es"):
    for i, _ in enumerate(EP["turns"]):
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", f"sine=frequency={260 + 30 * i + (0 if lang == 'en' else 15)}:duration=2", "-af", "volume=0.2", "-ac", "1", "-ar", "44100", f"{FIX}/clips/{ID}.{lang}.t{i + 1:02d}.wav"], check=True)
    subprocess.run(["python3", f"{ROOT}/tests/tools/conversation-assemble.py", EPF, f"{FIX}/out", "--lang", lang, "--clips", f"{FIX}/clips", "--record-dir", f"{FIX}/rec"], check=True, stdout=subprocess.DEVNULL)
EP2 = dict(EP); EP2["audio"] = {}
for lang in ("en", "es"):
    rec = json.load(open(f"{FIX}/rec/{ID}.{lang}.json"))
    EP2["audio"][lang] = {"present": True, "reviewed": False, "rev": rec["rev"], "duration": rec["duration"], "cues": rec["cues"], "method": rec["method"]}
CUES = EP2["audio"]["en"]["cues"]
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
def media(route):
    name = route.request.url.split("/")[-1].split("?")[0]; p = f"{FIX}/out/{name}"
    if not os.path.exists(p): return route.fulfill(status=404, body="")
    data = open(p, "rb").read(); rng = route.request.headers.get("range")   # byte ranges, as a real server, so seeking works
    if rng and rng.startswith("bytes="):
        a, _, z = rng[6:].partition("-"); a = int(a or 0); z = int(z) if z else len(data) - 1
        return route.fulfill(status=206, body=data[a:z + 1], headers={"Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": f"bytes {a}-{z}/{len(data)}", "Content-Length": str(z - a + 1)})
    route.fulfill(status=200, body=data, headers={"Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": str(len(data))})
def setup(c):
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + "".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in {"speakup-path": "hs", "speakup-level": "hs", "speakup-lang": "en", "speakup-group": "odd", "speakup-semester": "spring"}.items()) + "}")
    c.route(f"**/data/learn/conversations/{ID}.json", lambda r: r.fulfill(status=200, body=json.dumps(EP2), content_type="application/json"))
    c.route("**/media/narration/conversation/**", media)
def st(pg): return pg.evaluate("SLNarration.state()")
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1280, "height": 900}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card .nr-episode")
    card = pg.locator(".cv-card"); keys0 = pg.evaluate("Object.keys(localStorage).sort()")
    pg.wait_for_timeout(800)
    ok("no autoplay: nothing plays on load", not st(pg)["playing"])
    ok("one primary Play for the whole conversation (no per-line controls)", card.locator('[data-nr-act="toggle"]').count() == 1 and card.locator(".cv-turn [data-nr-act]").count() == 0)
    ok("English and Español track buttons, English chosen", card.locator('[data-cv-track="en"]').get_attribute("aria-pressed") == "true" and card.locator('[data-cv-track="es"]').get_attribute("aria-pressed") == "false")
    card.locator(".cv-read > summary").click()
    card.locator(".nr-ep-play").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(1200)
    s1 = st(pg)
    ok("keyboard: Enter on Play starts the English track", s1["playing"] and s1["lang"] == "en" and s1["id"] == "conversation:" + ID, s1)
    now = card.locator(".cv-turn.is-now")
    ok("the speaking turn is marked (aria-current) and the speaker's portrait too", now.count() == 1 and now.get_attribute("aria-current") == "true" and card.locator(".cv-person.is-speaking").count() == 1 and card.locator(".cv-person.is-speaking").get_attribute("data-nr-speaker") == EP["turns"][int(now.get_attribute("data-nr-cue"))]["speaker"].lower())
    ok("Play became Pause", "Pause" in card.locator(".nr-ep-play").inner_text())
    pg.screenshot(path=f"{SH}/pep-playing.png", full_page=False)
    # Scrub to 85 % of the track: the marks follow.
    # Scrub to the middle of turn 5 (browsers report the time about every 250 ms, so the marks may lag by that much).
    dur = EP2["audio"]["en"]["duration"]; mid = (CUES[5]["start"] + CUES[5]["end"]) / 2; frac = round(1000 * mid / dur)
    pg.evaluate(f"(()=>{{const s=document.querySelector('.cv-card .nr-seek');s.value='{frac}';s.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); pg.wait_for_timeout(300)
    t = st(pg)["time"]
    later = [cc["turn"] for cc in CUES if cc["start"] <= t < cc["end"]]
    ok("scrubbing moves the track", abs(t - mid) < 1.0, (t, mid, dur))
    _m = pg.evaluate("[[...document.querySelectorAll('.cv-card .is-now')].map(e=>e.getAttribute('data-nr-cue')), SLNarration.state().playing, (document.querySelector('.cv-card .nr-episode')||{}).getAttribute && document.querySelector('.cv-card .nr-episode').getAttribute('data-nr-cues').slice(-80), document.querySelectorAll('.cv-card .nr-episode').length]")
    ok("the marks follow the position", (not later) or card.locator(f'.cv-turn.is-now[data-nr-cue="{later[0]}"]').count() == 1, (t, later, _m))
    card.locator('select[data-nr-act="speed"]').select_option("1.5"); pg.wait_for_timeout(200)
    ok("speed applies to the track", pg.evaluate("document.querySelector('audio[data-nr-player]').playbackRate") == 1.5)
    pg.evaluate("(()=>{const v=document.querySelector('.cv-card input[data-nr-act=volume]');v.value='40';v.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(100)
    ok("volume applies to the track", abs(pg.evaluate("document.querySelector('audio[data-nr-player]').volume") - 0.4) < 0.01)
    card.locator('[data-cv-track="es"]').click(); pg.wait_for_timeout(400)
    _d = (st(pg), card.locator(".nr-episode").get_attribute("data-nr-lang"), card.locator(".cv-read > .cv-turns").inner_text()[:80])
    ok("Español: the old track stops, the Spanish track is ready and the transcript follows", not st(pg)["playing"] and card.locator(".nr-episode").get_attribute("data-nr-lang") == "es" and EP["turns"][0]["es"] in card.locator(".cv-read > .cv-turns").inner_text() and card.locator('[data-cv-track="es"]').get_attribute("aria-pressed") == "true", _d)
    ok("focus stays on the chosen track button", pg.evaluate("document.activeElement && document.activeElement.getAttribute('data-cv-track')") == "es")
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(900)
    ok("the Spanish track plays from one button", st(pg)["playing"] and st(pg)["lang"] == "es")
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(200)
    ok("Pause pauses", not st(pg)["playing"])
    ok("nothing stored (track choice and position are page memory)", pg.evaluate("Object.keys(localStorage).sort()") == keys0)
    pg.goto(B + "index.html#/"); pg.wait_for_timeout(500)
    ok("leaving the lesson stops the track", not st(pg)["playing"])
    c.close()
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2, reduced_motion="reduce"); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card .nr-episode")
    # Nov 28: the speaker mark is a portrait in private review builds and a name badge (.cv-initial) everywhere else (no
    # private likeness folder, e.g. a release-candidate archive); both must lose their transitions.
    ok("reduced motion: no transitions on the speaking marks", pg.evaluate("getComputedStyle(document.querySelector('.cv-person img, .cv-person .cv-initial')).transitionDuration") in ("0s", "0s, 0s"))
    ok("200% zoom: the player fits without sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    pg.screenshot(path=f"{SH}/pep-zoom.png", full_page=False); c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
