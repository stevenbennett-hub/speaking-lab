# Unit 1 narration review page in the private review build (Nov 28, 2026).
#   python3 tests/browser/narration_review.py [SHOTS_DIR]
# TEST FIXTURE ONLY: a short generated tone stands in for every recording (served inside the test browser; nothing is added
# to site/). Checks: 12 batches in class-day order; a clip is approved or marked for a fix by keyboard; "approve every clip in
# this batch" skips clips marked for a fix; the export needs a name, records the SHA-256 of the exact audio served, marks
# approved clips whose audio is missing as "missing-audio"; the file it exports is accepted by tests/tools/narration-stage.mjs;
# phone width; no page errors. Nov 28 (streamlined): "Start here" shows class meeting 1 (172 clips: w01d1-w01d3, the step
# descriptions, journal j01) and its link opens that meeting; "Show only class meeting 1" filters the list; "Play this batch
# in order" moves from clip to clip; the one-file export (zip) carries the decisions and the approved audio and is accepted by
# narration-stage.mjs --bundle.
import sys, os, json, subprocess, tempfile, time, socket, atexit, signal, wave, struct, math, hashlib
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="nr-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="nrsite-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
TONE = os.path.join(T, "tone.wav")
with wave.open(TONE, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(b"".join(struct.pack("<h", int(8000 * math.sin(2 * math.pi * 440 * i / 22050))) for i in range(11025)))
TB = open(TONE, "rb").read(); TSHA = hashlib.sha256(TB).hexdigest()
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site", "--no-likeness"], check=True, stdout=subprocess.DEVNULL)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
REC = json.load(open(f"{ROOT}/docs/learn/narration/u1-recordings.json"))["clips"]
MISSING = REC[5]["file"]   # one approved clip without downloaded audio
def media(route):
    if route.request.url.endswith(MISSING): return route.fulfill(status=404, body="")
    route.fulfill(status=200, body=TB, headers={"Content-Type": "audio/wav"})
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1100, "height": 900}, accept_downloads=True); c.route("**/media/narration/**", media)
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/narration-review.html"); pg.wait_for_selector("details.batch")
    ids = pg.eval_on_selector_all("details.batch", "els => els.map(e => e.dataset.b)")
    ok("12 batches in class-day order", ids == ["w01d1", "w01d2", "w01d3", "w01d4", "w01d5", "w02d1", "w02d2", "w02d3", "w02d4", "w02d5", "steps", "journals"], ids)
    ok("summary counts 406 clips to review", "of 406" in pg.inner_text("#sum"), pg.inner_text("#sum"))
    ok("Start here: class meeting 1 with 172 clips", pg.is_visible("#m1") and "of 172" in pg.inner_text("#m1sum") and "w01d1, w01d2, w01d3" in pg.inner_text("#m1txt"), pg.inner_text("#m1sum"))
    ok("its link opens that meeting in the Speaking Lab", pg.get_attribute("#m1open", "href") == "index.html?date=2027-01-06#/today")
    pg.click("#m1only")
    ids1 = pg.eval_on_selector_all("details.batch", "els => els.map(e => e.dataset.b)")
    ok("Show only class meeting 1: its batches and journal j01 only", ids1 == ["w01d1", "w01d2", "w01d3", "steps", "journals"] and pg.locator('details[data-b="journals"] .clip').count() == 6 and pg.locator(".clip").count() == 172, (ids1, pg.locator(".clip").count()))
    pg.click("#m1only")
    pg.locator('details[data-b="w01d3"] > summary').click(); pg.locator('details[data-b="w01d3"] [data-play]').click(); pg.wait_for_timeout(1400)
    ok("Play this batch in order: moves on to the next clip", pg.locator('details[data-b="w01d3"] .clip').nth(1).evaluate("e => e.classList.contains('playing')") or pg.locator('details[data-b="w01d3"] .clip').nth(2).evaluate("e => e.classList.contains('playing')"))
    pg.locator('details[data-b="w01d3"] [data-play]').click(); ok("pressing it again stops", pg.locator(".clip.playing").count() == 0)
    pg.locator('details[data-b="w01d3"] > summary').click()
    pg.locator('details[data-b="w01d1"] > summary').click()
    first = pg.locator('details[data-b="w01d1"] .clip').nth(1)
    first.locator('input[value="fix"]').focus(); pg.keyboard.press("Space")
    pg.locator('details[data-b="w01d1"] .clip').nth(1).locator("input[data-note]").fill("Stress on 'respect'"); pg.keyboard.press("Tab")
    pg.locator('details[data-b="w01d1"] [data-all]').click()
    st = pg.evaluate("JSON.parse(localStorage.getItem('slreview:narration-approvals-v1'))")
    vals = [v["decision"] for v in st.values()]
    # Updated Nov 28, 2026 (findings 002 and 006): the two c03 recordings in w01d1 no longer match their text (stale, on
    # docs/learn/narration/RERECORD.json), so batch approval leaves them out: 39 → 37.
    ok("batch approval skips the clip marked for a fix (and the stale c03 clips)", vals.count("fix") == 1 and vals.count("approve") == 37, (vals.count("fix"), vals.count("approve")))
    pg.locator("#exp").click(); ok("the export asks for a name first", "type your name" in pg.inner_text("#expmsg"))
    # Approve the clip without audio too (in batch w01d2 or wherever it is).
    miss = next(x for x in REC if x["file"] == MISSING); key = miss["id"] + "|" + miss["language"]
    pg.evaluate(f"(() => {{ const S = JSON.parse(localStorage.getItem('slreview:narration-approvals-v1')); S[{json.dumps(key)}] = {{ decision: 'approve' }}; localStorage.setItem('slreview:narration-approvals-v1', JSON.stringify(S)); }})()")
    pg.reload(); pg.wait_for_selector("details.batch")
    pg.fill("#who", "Mr. Bennett (test)")
    with pg.expect_download() as dl: pg.locator("#exp").click()
    path = os.path.join(SH, "approvals.json"); dl.value.save_as(path); AP = json.load(open(path))
    appr = [x for x in AP["clips"] if x["decision"] == "approve"]
    ok("export: reviewer, decisions and the fingerprint of the exact audio served", AP["reviewer"] == "Mr. Bennett (test)" and len(appr) == 37 and all(x["sha256"] == TSHA for x in appr), (len(appr),))
    ok("export: an approved clip without audio becomes missing-audio, never approved", any(x["decision"] == "missing-audio" and x["file"] == MISSING for x in AP["clips"]))
    ok("export: the note travels with the clip marked for a fix", any(x["decision"] == "fix" and "respect" in x["note"] for x in AP["clips"]))
    # The staging tool accepts the export (dry run against a fixture audio folder).
    aud = os.path.join(T, "aud")
    for x in appr: os.makedirs(os.path.dirname(os.path.join(aud, x["file"])), exist_ok=True); open(os.path.join(aud, x["file"]), "wb").write(TB)
    out = subprocess.run(["node", f"{ROOT}/tests/tools/narration-stage.mjs", path, "--audio", aud, "--dry"], capture_output=True, text=True)
    ok("the staging tool accepts the exported file (dry run)", out.returncode == 0 and "37 approved clip(s) would be staged" in out.stdout, out.stdout + out.stderr)
    with pg.expect_download() as dl: pg.locator("#zip").click()
    zp = os.path.join(SH, "bundle.zip"); dl.value.save_as(zp)
    import zipfile
    names = zipfile.ZipFile(zp).namelist() if zipfile.is_zipfile(zp) else []
    ok("one-file export: a zip with approvals.json, README and the 37 approved recordings", "approvals.json" in names and "README.txt" in names and len([n for n in names if n.startswith("media/narration/")]) == 37, names[:4])
    out = subprocess.run(["node", f"{ROOT}/tests/tools/narration-stage.mjs", "--bundle", zp, "--dry"], capture_output=True, text=True)
    ok("the staging tool accepts the one-file export (dry run)", out.returncode == 0 and "37 approved clip(s) would be staged" in out.stdout, out.stdout + out.stderr)
    pg.screenshot(path=f"{SH}/narration-review.png"); c.close()
    c = b.new_context(viewport={"width": 390, "height": 844}); pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/narration-review.html"); pg.wait_for_selector("details.batch"); pg.locator('details[data-b="w01d2"] > summary').click()
    ok("phone width: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    c.close(); ok("no page errors", not errs, errs[:2]); b.close()
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}"); sys.exit(1 if fails else 0)
