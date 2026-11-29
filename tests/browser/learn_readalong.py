# C12 Phase E read-along pilot (Nov 28, 2026): Unit 1, Episode 1, word-by-word highlighting.
#   python3 tests/browser/learn_readalong.py [SHOTS_DIR]
# TEST FIXTURE ONLY (nothing is added to site/): every display word of Episode 1 becomes a short generated tone burst at a
# known time, the bursts are assembled into one track per language with tests/tools/conversation-assemble.py, and the
# known burst times are fed through tests/tools/conversation-align.py as if they came from forced alignment. So the
# highlight is checked against the real position of each sound in the real audio, never against an estimate.
# Checks: no autoplay; the three modes (word default); the marked word is the word sounding at audio.currentTime while
# playing, after pausing, after scrubbing and at 1.5x speed; speaker and listen modes; auto-scroll follows and can be turned
# off; "Hear this line again" returns to the line's start; vocabulary buttons by keyboard (Enter opens, Escape closes);
# Words to know folded; screen-reader text unbroken; reduced motion; nothing stored; no page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal, wave, struct, math, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="ra-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="rasite-"); FIX = os.path.join(T, "fixture"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
EPF = f"{ROOT}/site/data/learn/conversations/u1-conversation-01.json"; EP = json.load(open(EPF)); ID = EP["id"]
TAG = re.compile(r"\[[^\]]{1,40}\]")
def tokens(s): return [t for t in re.split(r"\s+", TAG.sub(" ", s)) if t]
W, GAP, SR = 0.22, 0.08, 22050
os.makedirs(f"{FIX}/clips"); os.makedirs(f"{FIX}/out")
def burst_wav(path, n, f0):
    frames = bytearray()
    for k in range(n):
        f = f0 + 25 * (k % 6)
        for i in range(int(W * SR)): frames += struct.pack("<h", int(9000 * math.sin(2 * math.pi * f * i / SR)))
        if k < n - 1: frames += b"\x00\x00" * int(GAP * SR)
    with wave.open(path, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(frames))
EP2 = dict(EP); EP2["audio"] = {}; WORDS = {}
for lang in ("en", "es"):
    for i, t in enumerate(EP["turns"]): burst_wav(f"{FIX}/clips/{ID}.{lang}.t{i + 1:02d}.wav", len(tokens(t[lang])), 300 + 40 * i)
    subprocess.run(["python3", f"{ROOT}/tests/tools/conversation-assemble.py", EPF, f"{FIX}/out", "--lang", lang, "--clips", f"{FIX}/clips", "--record-dir", f"{FIX}/rec"], check=True, stdout=subprocess.DEVNULL)
    rec = json.load(open(f"{FIX}/rec/{ID}.{lang}.json"))
    fa = [{"text": w, "start": round(rec["cues"][i]["start"] + k * (W + GAP), 3), "end": round(rec["cues"][i]["start"] + k * (W + GAP) + W, 3), "loss": 0.05}
          for i, t in enumerate(EP["turns"]) for k, w in enumerate(tokens(t[lang]))]
    json.dump({"words": fa, "characters": [], "loss": 0.05}, open(f"{FIX}/fa.{lang}.json", "w"))
    subprocess.run(["python3", f"{ROOT}/tests/tools/conversation-align.py", EPF, "--lang", lang, "--forced", f"{FIX}/fa.{lang}.json", "--record", f"{FIX}/rec/{ID}.{lang}.json"], check=True, stdout=subprocess.DEVNULL)
    rec = json.load(open(f"{FIX}/rec/{ID}.{lang}.json"))
    WORDS[lang] = [[w["turn"], w["w"], w["start"], w["end"]] for w in rec["words"]]
    EP2["audio"][lang] = {"present": True, "reviewed": False, "rev": rec["rev"], "duration": rec["duration"], "cues": rec["cues"], "method": rec["method"], "words": WORDS[lang]}
CUES = EP2["audio"]["en"]["cues"]
subprocess.run(["node", f"{ROOT}/tests/tools/review-build.mjs", f"{T}/site"], check=True, stdout=subprocess.DEVNULL)
s = socket.socket(); s.bind(("127.0.0.1", 0)); PORT = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["perl", f"{ROOT}/tools/review/serve.pl", f"{T}/site", str(PORT)], start_new_session=True, stdout=subprocess.DEVNULL); time.sleep(1)
atexit.register(lambda: os.killpg(srv.pid, signal.SIGTERM))
B = f"http://127.0.0.1:{PORT}/"
def media(route):
    name = route.request.url.split("/")[-1].split("?")[0]; p = f"{FIX}/out/{name}"
    if not os.path.exists(p): return route.fulfill(status=404, body="")
    data = open(p, "rb").read(); rng = route.request.headers.get("range")
    if rng and rng.startswith("bytes="):
        a, _, z = rng[6:].partition("-"); a = int(a or 0); z = int(z) if z else len(data) - 1
        return route.fulfill(status=206, body=data[a:z + 1], headers={"Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": f"bytes {a}-{z}/{len(data)}", "Content-Length": str(z - a + 1)})
    route.fulfill(status=200, body=data, headers={"Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": str(len(data))})
def setup(c):
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + "".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in {"speakup-path": "hs", "speakup-level": "hs", "speakup-lang": "en", "speakup-group": "odd", "speakup-semester": "spring"}.items()) + "}")
    c.route(f"**/data/learn/conversations/{ID}.json", lambda r: r.fulfill(status=200, body=json.dumps(EP2), content_type="application/json"))
    c.route("**/media/narration/conversation/**", media)
SYNC = """(()=>{const a=document.querySelector('audio[data-nr-player]'),t=a.currentTime,ws=JSON.parse(document.querySelector('.cv-card .nr-episode').getAttribute('data-nr-words'));
 let k=-1; for(let i=0;i<ws.length;i++) if(ws[i][0]<=t) k=i; const want=k<0?null:ws[k][2]+'.'+ws[k][3];
 const got=(document.querySelector('.cv-card .cv-w.is-word')||{getAttribute:()=>null}).getAttribute('data-nr-w'); return [t,want,got,a.paused];})()"""
def synced(pg):
    t, want, got, _ = pg.evaluate(SYNC)
    if want == got: return True, (t, want, got)
    # Allow one animation frame of lag at a word boundary.
    pg.wait_for_timeout(40); t, want, got, _ = pg.evaluate(SYNC); return want == got, (t, want, got)
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": 1100, "height": 700}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card .nr-episode")
    card = pg.locator(".cv-card"); keys0 = pg.evaluate("Object.keys(localStorage).sort()")
    pg.wait_for_timeout(600)
    ok("no autoplay", pg.evaluate("document.querySelector('audio[data-nr-player]') === null || document.querySelector('audio[data-nr-player]').paused"))
    radios = card.locator("fieldset.cv-follow input[type=radio]")
    ok("three display modes, 'Follow each word' chosen", radios.count() == 3 and card.locator('input[data-cv-follow][value="word"]').is_checked() and card.get_attribute("data-nr-follow") == "word")
    ok("Words to know is folded by default", card.locator("details.cv-words").get_attribute("open") is None)
    said0 = re.sub(r"\s+", " ", card.locator(".cv-read > .cv-turns > li").first.locator(".cv-said").text_content()).strip()   # the accessible text (transcript folded)
    ok("screen readers get the sentence unbroken", said0 == " ".join(tokens(EP["turns"][0]["en"])), said0)
    card.locator(".cv-read > summary").click()
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(1500)
    good, info = synced(pg); ok("playing: the marked word is the word sounding now", good, info)
    pg.wait_for_timeout(900); good, info = synced(pg); ok("…and it keeps up as the track plays", good, info)
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(300)
    w1 = pg.evaluate(SYNC); pg.wait_for_timeout(500); w2 = pg.evaluate(SYNC)
    ok("paused: the marked word stays put and matches the paused position", w1[3] and w1[2] == w2[2] and w2[1] == w2[2], (w1, w2))
    # Scrub to the middle of the 4th word of turn 4.
    tw = [w for w in WORDS["en"] if w[0] == 3][3]; target = (tw[2] + tw[3]) / 2; dur = EP2["audio"]["en"]["duration"]
    pg.evaluate(f"(()=>{{const s=document.querySelector('.cv-card .nr-seek');s.value='{round(1000 * target / dur)}';s.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); pg.wait_for_timeout(400)
    good, info = synced(pg); ok("scrubbing: the mark jumps to the word at the new position", good, info)
    card.locator('select[data-nr-act="speed"]').select_option("1.5"); pg.wait_for_timeout(1200)
    good, info = synced(pg); ok("1.5x speed: still in sync", good, info)
    ok("the speaking turn and portrait are marked too", card.locator(".cv-turn.is-now").count() == 1 and card.locator(".cv-person.is-speaking").count() == 1)
    pg.screenshot(path=f"{SH}/ra-word-mode.png", full_page=False)
    # "Hear this line again" during the current line.
    now_turn = int(card.locator(".cv-turn.is-now").get_attribute("data-nr-cue"))
    card.locator(".nr-again-line").click(); pg.wait_for_timeout(150)
    t = pg.evaluate("document.querySelector('audio[data-nr-player]').currentTime")
    ok("Hear this line again: back to the start of the line", abs(t - CUES[now_turn]["start"]) < 0.4 and not pg.evaluate("document.querySelector('audio[data-nr-player]').paused"), (t, CUES[now_turn]["start"]))
    card.locator('input[data-cv-follow][value="speaker"]').check(); pg.wait_for_timeout(500)
    bg = pg.evaluate("(()=>{const w=document.querySelector('.cv-card .cv-w.is-word');return w?getComputedStyle(w).backgroundColor:'none'})()")
    ok("Follow each speaker: no word highlight shown; the turn stays marked", bg in ("rgba(0, 0, 0, 0)", "transparent", "none") and card.locator(".cv-turn.is-now").count() == 1, bg)
    card.locator('input[data-cv-follow][value="none"]').check(); pg.wait_for_timeout(500)
    sh = pg.evaluate("(()=>{const p=document.querySelector('.cv-card .cv-person.is-speaking img');return p?getComputedStyle(p).boxShadow:'none'})()")
    ok("Just listen: no portrait emphasis", sh == "none", sh)
    ok("the mode change kept playing (no redraw)", not pg.evaluate("document.querySelector('audio[data-nr-player]').paused"))
    card.locator('input[data-cv-follow][value="word"]').check()
    # Auto-scroll: from the top of the page, scrub to the last line: the page follows it.
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(200)   # pause
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(4300)   # past the 'student just scrolled' grace period
    last = WORDS["en"][-14]; pg.evaluate(f"(()=>{{const s=document.querySelector('.cv-card .nr-seek');s.value='{round(1000 * (last[2] + 0.1) / dur)}';s.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
    card.locator(".nr-ep-play").click(); pg.wait_for_timeout(1500)
    y1 = pg.evaluate("scrollY"); inview = pg.evaluate("(()=>{const w=document.querySelector('.cv-card .cv-w.is-word');if(!w)return 'no word';const r=w.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight?true:[r.top,r.bottom,innerHeight,w.getAttribute('data-nr-w')]})()")
    ok("auto-scroll brings the spoken word into view", y1 > 0 and inview is True, (y1, inview))
    card.locator("input[data-cv-autoscroll]").uncheck(); card.locator(".nr-ep-play").click(); pg.wait_for_timeout(200)
    pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(300)
    pg.evaluate(f"(()=>{{const s=document.querySelector('.cv-card .nr-seek');s.value='{round(1000 * (last[2] + 0.1) / dur)}';s.dispatchEvent(new Event('input',{{bubbles:true}}))}})()")
    pg.wait_for_timeout(1200)
    ok("auto-scroll off: the page stays where the student put it", pg.evaluate("scrollY") == 0, pg.evaluate("scrollY"))
    pg.evaluate("document.querySelector('audio[data-nr-player]').pause()")
    vb = card.locator(".cv-read [data-cv-vocab]").first; d = card.locator("#" + vb.get_attribute("aria-controls"))
    ok("vocabulary: the definition starts hidden", not d.is_visible())
    vb.focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(100)
    ok("vocabulary: Enter opens the lesson's definition", vb.get_attribute("aria-expanded") == "true" and d.is_visible() and "The people receiving a message." in d.inner_text())
    _f = pg.evaluate("document.activeElement && document.activeElement.outerHTML.slice(0,80)")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    ok("vocabulary: Escape closes it", vb.get_attribute("aria-expanded") == "false" and not d.is_visible(), (_f, vb.get_attribute("aria-expanded"), pg.evaluate("location.hash")))
    ok("nothing stored", pg.evaluate("Object.keys(localStorage).sort()") == keys0)
    c.close()
    c = b.new_context(viewport={"width": 640, "height": 450}, device_scale_factor=2, reduced_motion="reduce"); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".cv-card .nr-episode")
    pg.locator(".cv-card .cv-read > summary").click()
    ok("reduced motion: no transitions on words", pg.evaluate("getComputedStyle(document.querySelector('.cv-card .cv-w')).transitionDuration") in ("0s", "0s, 0s"))
    ok("200% zoom: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
    pg.screenshot(path=f"{SH}/ra-zoom.png", full_page=False); c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
