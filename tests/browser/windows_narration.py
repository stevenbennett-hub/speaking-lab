# P0 (Nov 28, 2026): the Windows narration route, end to end, against a simulated ElevenLabs history API.
#   python3 tests/browser/windows_narration.py [SHOTS_DIR]
# This workspace has no PowerShell, so get-narration.ps1 cannot run here. This test runs a line-by-line Python MIRROR of
# its v2 algorithm on the files the kit really ships (tools/windows/narration-plan.tsv and narration-base.json): read the
# 406-line plan, skip good MP3s, page the history (saved as UTF-8, read as JSON), match by SHA-256 of voice + NUL + exact
# text (newest take), download, rebuild the manifest by joining the plan's entries, count already / downloaded / not found /
# failed. Then it checks the manifest equals what the tested Mac downloader writes, that a re-run changes nothing and keeps
# existing files, and that the downloaded narration PLAYS in the narration review page and in the student lesson.
# TEST FIXTURE ONLY: a generated tone stands in for every recording; nothing is added to site/.
import sys, os, json, subprocess, tempfile, time, socket, shutil, hashlib, urllib.request, atexit, signal
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="winnarr-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="winkit-"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
# SL_KIT=<folder>: test an existing extracted kit (e.g. the delivered rc2 kit with the Windows patch applied) on a copy.
if os.environ.get("SL_KIT"):
    K = f"{T}/kit"; shutil.copytree(os.environ["SL_KIT"], K)
else:
    subprocess.run(["node", f"{ROOT}/tests/tools/review-kit.mjs", T], check=True, stdout=subprocess.DEVNULL); K = f"{T}/SpeakingLab-Review"
SITE = f"{K}/site"; KEY = "winkey1234567"
tone = f"{T}/tone.mp3"
subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=0.8", "-b:a", "128k", tone], check=True)
SKIP = 3   # the mock leaves the first 3 recordings out of the history: they must be counted "not found"
mock = subprocess.Popen(["python3", f"{ROOT}/tests/tools/mock-elevenlabs.py", f"{K}/u1-recordings.json", f"{T}/port", KEY, "--mp3", tone, "--skip", str(SKIP)])
for _ in range(50):
    if os.path.exists(f"{T}/port") and open(f"{T}/port").read(): break
    time.sleep(0.1)
API = "http://127.0.0.1:" + open(f"{T}/port").read()
atexit.register(mock.terminate)

def good_mp3(f):   # Test-Mp3
    if not os.path.isfile(f) or os.path.getsize(f) <= 800: return False
    b = open(f, "rb").read(3); return b == b"ID3" or (b[0] == 0xFF and (b[1] & 0xE0) == 0xE0)
DIRECT = urllib.request.build_opener(urllib.request.ProxyHandler({}))   # the mock is local: never through a proxy
def get(url, out):
    rq = urllib.request.Request(url, headers={"xi-api-key": KEY}); open(out, "wb").write(DIRECT.open(rq, timeout=30).read())

def mirror():
    """get-narration.ps1 v2, step by step (same files, same order, same string assembly)."""
    lines = open(f"{K}/tools/windows/narration-plan.tsv", encoding="utf-8", newline="").read().split("\r\n")   # ReadAllLines: CRLF
    head = lines[0].split("\t"); assert head[0] == "speaking-lab-narration-plan" and head[1] == "1"
    rows = [l.split("\t") for l in lines[1:] if l]; assert all(len(r) == 5 for r in rows)
    total = len(rows); assert total == int(head[2])
    dest = lambda r: os.path.join(SITE, r[2].replace("\\", "/"))
    todo = [i for i, r in enumerate(rows) if not good_mp3(dest(r))]; already = total - len(todo)
    notfound, failed, downloaded = [], [], 0
    if todo:
        want = {rows[i][3] for i in todo}; best = {}; after = None; pages = 0; tmp = f"{T}/page.json"
        while True:
            url = f"{API}/v1/history?page_size=1000" + (f"&start_after_history_item_id={after}" if after else "")
            get(url, tmp); pages += 1
            page = json.loads(open(tmp, encoding="utf-8").read())
            for it in page.get("history") or []:
                k = hashlib.sha256((str(it.get("voice_id")) + "\0" + str(it.get("text"))).encode("utf-8")).hexdigest()
                if k not in want: continue
                d = float(it.get("date_unix") or 0)
                if k not in best or d > best[k][1]: best[k] = (str(it["history_item_id"]), d)
            if not (page.get("has_more") is True) or not page.get("last_history_item_id") or pages >= 200: break
            after = page["last_history_item_id"]
        for i in todo:
            r = rows[i]
            if r[3] not in best: notfound.append(i); continue
            d = dest(r); os.makedirs(os.path.dirname(d), exist_ok=True)
            try:
                get(f"{API}/v1/history/{best[r[3]][0]}/audio", d + ".part")
                if good_mp3(d + ".part"): os.replace(d + ".part", d); downloaded += 1
                else: os.remove(d + ".part"); failed.append(i)
            except Exception: failed.append(i)
    order, parts, ready = [], {}, 0
    for r in rows:
        if not good_mp3(dest(r)): continue
        ready += 1
        if r[0] not in parts: parts[r[0]] = []; order.append(r[0])
        parts[r[0]].append('"' + r[1] + '":' + r[4])
    items = "{" + ",".join('"' + i + '":{' + ",".join(parts[i]) + "}" for i in order) + "}"
    base = open(f"{K}/tools/windows/narration-base.json", encoding="utf-8").read(); assert '"__SL_ITEMS__"' in base
    open(f"{SITE}/data/narration.json", "w", encoding="utf-8").write(base.replace('"__SL_ITEMS__"', items))
    return dict(total=total, already=already, downloaded=downloaded, notfound=len(notfound), failed=len(failed), ready=ready)

# Plant one good MP3 first: it must be kept, never re-downloaded or overwritten.
plan = json.load(open(f"{K}/u1-recordings.json", encoding="utf-8"))["clips"]
keep = os.path.join(SITE, plan[10]["file"]); os.makedirs(os.path.dirname(keep), exist_ok=True); shutil.copy(tone, keep)
open(keep, "ab").write(b"\0" * 64); keep_sha = hashlib.sha256(open(keep, "rb").read()).hexdigest()
r1 = mirror()
ok("all 406 recordings are processed one by one (no '1 of 1')", r1["total"] == 406 and r1["already"] + r1["downloaded"] + r1["notfound"] + r1["failed"] == 406, r1)
ok("accurate counts: 1 already here, 402 downloaded, 3 not found, 0 failed, 403 ready", (r1["already"], r1["downloaded"], r1["notfound"], r1["failed"], r1["ready"]) == (1, 402, 3, 0, 403), r1)
ok("an existing good MP3 is kept byte for byte", hashlib.sha256(open(keep, "rb").read()).hexdigest() == keep_sha)
N = json.load(open(f"{SITE}/data/narration.json", encoding="utf-8"))
n_entries = sum(len(v) for v in N["items"].values())
ok("the manifest is valid JSON with 403 unreviewed entries (the 3 not found are left out)", n_entries == 403 and all(e["present"] is True and e["reviewed"] is False for v in N["items"].values() for e in v.values()), n_entries)
# Same result as the tested Mac downloader (get-narration.pl) for the same files.
mac = json.loads(subprocess.run(["node", "-e", """
const {readFileSync}=require('fs');const R=JSON.parse(readFileSync(process.argv[1],'utf8')).clips;const out={};
for(const c of R.slice(3)){(out[c.id]=out[c.id]||{})[c.language]={present:true,reviewed:false,rev:c.rev,voice:c.voice,model:c.model,settings:c.settings,chars:c.chars,recorded:c.recorded};}
process.stdout.write(JSON.stringify(out));""", f"{K}/u1-recordings.json"], capture_output=True, text=True).stdout)
ok("manifest entries equal the Mac downloader's (same fields and values)", N["items"] == mac)
base = json.load(open(f"{K}/tools/windows/narration-base.json", encoding="utf-8")); del base["items"]; n2 = dict(N); del n2["items"]
ok("everything else in the manifest is unchanged (production narrators and settings)", n2 == base)
before = open(f"{SITE}/data/narration.json", "rb").read()
r2 = mirror()
ok("running again: nothing re-downloaded, same manifest, the 3 still listed as not found", (r2["already"], r2["downloaded"], r2["notfound"]) == (403, 0, 3) and open(f"{SITE}/data/narration.json", "rb").read() == before, r2)
mock.terminate()
ok("the Windows script itself: no ConvertFrom-Json, no Invoke-RestMethod, plan-driven", all(x not in open(f"{ROOT}/tools/review/windows/get-narration.ps1").read() for x in ("ConvertFrom-Json", "ConvertTo-Json", "Invoke-RestMethod")))

# Playback: the narration review page and the student lesson (served by the kit's tested Perl server).
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", "tools/serve.pl", "site", str(PORT)], cwd=K, start_new_session=True); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"; missing_file = plan[0]["file"]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]); errs = []
    c = b.new_context(viewport={"width": 1100, "height": 900}); pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "narration-review.html"); pg.wait_for_selector("details.batch")
    pg.locator('details[data-b="w01d1"] > summary').click()
    pg.locator('details[data-b="w01d1"] [data-play]').click(); pg.wait_for_timeout(1500)
    t = pg.evaluate("Math.max(...Array.from(document.querySelectorAll('details[data-b=\"w01d1\"] audio')).map(a => a.currentTime))")
    ok("review dashboard: downloaded narration plays", t > 0, t)
    pg.locator('details[data-b="w01d1"] [data-play]').click()
    sel = f'audio[src="{missing_file}"]'
    for bid in ("w01d1", "w01d2", "w01d3", "w01d4", "w01d5", "w02d1", "w02d2", "steps", "journals"):
        if pg.locator(f'details[data-b="{bid}"] {sel}').count(): pg.locator(f'details[data-b="{bid}"] > summary').click(); break
    a = pg.locator(sel).first; a.evaluate("a => { a.preload = 'auto'; a.load(); }"); pg.wait_for_timeout(1200)
    msg = a.evaluate("a => a.nextElementSibling.hidden ? '' : a.nextElementSibling.textContent")
    ok("a recording that is not downloaded says how to fix it on Mac and Windows", "Windows" in msg and "Mac" in msg, msg)
    pg.screenshot(path=f"{SH}/review-dashboard.png"); c.close()
    c = b.new_context(viewport={"width": 1280, "height": 900}); pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B); pg.wait_for_selector(".day"); pg.wait_for_timeout(400); pg.click('.persona[data-p="hs"]')
    pg.locator(".day a").first.click(); pg.wait_for_selector(".cm-card"); pg.wait_for_timeout(1500)  # Updated Nov 28: the class meeting
    pg.locator(".cm-main [data-nr] [data-nr-act]").first.click(); pg.wait_for_timeout(700)
    st = pg.evaluate("SLNarration.state()")
    ok("student learning experience: downloaded narration plays in Guided Learning", bool(st.get("playing")), st)
    pg.evaluate("SLNarration.stop()")
    pg.goto(B); pg.wait_for_selector(".day"); pg.wait_for_timeout(400); pg.click('.persona[data-p="hs"]')   # as the Review Hub opens a lesson
    pg.locator('#lessons a[href*="concept/u1-speech-anxiety"]').first.click(); pg.wait_for_selector(".lr-lesson"); pg.wait_for_timeout(1500)
    ok("a recording that was not found shows no player (no fake audio state)", pg.locator('[data-nr="concept:u1-speech-anxiety:c01"]').count() == 0)
    pg.goto(B); pg.wait_for_selector(".day"); pg.wait_for_timeout(400); pg.click('.persona[data-p="hs"]')
    pg.locator('#lessons a[href*="concept/u1-keyword-rehearsal"]').first.click(); pg.wait_for_selector(".lr-lesson"); pg.wait_for_timeout(1500)
    pg.locator('[data-nr="concept:u1-keyword-rehearsal:c01"] .nr-play').first.click(); pg.wait_for_timeout(700)
    st = pg.evaluate("SLNarration.state()")
    ok("student learning experience: concept lesson card narration plays", bool(st.get("playing")), st)
    pg.screenshot(path=f"{SH}/student-lesson.png"); c.close()
    ok("no page errors", not errs, errs[:2]); b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}"); sys.exit(1 if fails else 0)
