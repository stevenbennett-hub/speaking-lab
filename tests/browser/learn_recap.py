# Beyond the Lesson (Nov 28, 2026): the Unit 1 closing conversation pilot plus Take It With You.
#   python3 tests/browser/learn_recap.py [SHOTS_DIR]
# TEST FIXTURE ONLY (nothing is added to site/): the Episode 1 closing conversation gets generated tone bursts, one per display
# word, assembled into one track per language with tests/tools/conversation-assemble.py and aligned with
# tests/tools/conversation-align.py from the known burst times, exactly like the opening read-along test. Checks: the closing
# card sits on the end panel after the last card and before the SkillScore Challenge (and the opening stays on card 1);
# transcript only without a recording; with the fixture track, Follow each word is the default and the marked word matches
# the audio while playing, paused and after scrubbing; Take It With You is folded, works by keyboard and mouse, gives
# feedback in a live region and stores nothing; only Episode 1 shows to students, teacher view sees the other drafts;
# Spanish; phone width in dark mode; no page errors.
import sys, os, json, subprocess, tempfile, time, socket, shutil, atexit, signal, wave, struct, math, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="rc-"); os.makedirs(SH, exist_ok=True)
T = tempfile.mkdtemp(prefix="rcsite-"); FIX = os.path.join(T, "fixture"); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
TEACHER = json.load(open(f"{ROOT}/site/data/access.json"))["teacher"]["codeHash"]
EPF = f"{ROOT}/site/data/learn/conversations/u1-recap-01.json"; EP = json.load(open(EPF)); ID = EP["id"]
TAG = re.compile(r"\[[^\]]{1,40}\]")
def tokens(s): return [t for t in re.split(r"\s+", TAG.sub(" ", s)) if t]
W, GAP, SR = 0.22, 0.08, 22050
os.makedirs(f"{FIX}/clips"); os.makedirs(f"{FIX}/out")
def burst_wav(path, n, f0):
    frames = bytearray()
    for k in range(n):
        for i in range(int(W * SR)): frames += struct.pack("<h", int(9000 * math.sin(2 * math.pi * (f0 + 25 * (k % 6)) * i / SR)))
        if k < n - 1: frames += b"\x00\x00" * int(GAP * SR)
    with wave.open(path, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(frames))
EP2 = dict(EP); EP2["audio"] = {}; WORDS = {}
for lang in ("en", "es"):
    for i, t in enumerate(EP["turns"]): burst_wav(f"{FIX}/clips/{ID}.{lang}.t{i + 1:02d}.wav", len(tokens(t[lang])), 320 + 40 * i)
    subprocess.run(["python3", f"{ROOT}/tests/tools/conversation-assemble.py", EPF, f"{FIX}/out", "--lang", lang, "--clips", f"{FIX}/clips", "--record-dir", f"{FIX}/rec"], check=True, stdout=subprocess.DEVNULL)
    rec = json.load(open(f"{FIX}/rec/{ID}.{lang}.json"))
    fa = [{"text": w, "start": round(rec["cues"][i]["start"] + k * (W + GAP), 3), "end": round(rec["cues"][i]["start"] + k * (W + GAP) + W, 3), "loss": 0.05}
          for i, t in enumerate(EP["turns"]) for k, w in enumerate(tokens(t[lang]))]
    json.dump({"words": fa, "characters": [], "loss": 0.05}, open(f"{FIX}/fa.{lang}.json", "w"))
    subprocess.run(["python3", f"{ROOT}/tests/tools/conversation-align.py", EPF, "--lang", lang, "--forced", f"{FIX}/fa.{lang}.json", "--record", f"{FIX}/rec/{ID}.{lang}.json"], check=True, stdout=subprocess.DEVNULL)
    rec = json.load(open(f"{FIX}/rec/{ID}.{lang}.json"))
    WORDS[lang] = [[w["turn"], w["w"], w["start"], w["end"]] for w in rec["words"]]
    EP2["audio"][lang] = {"present": True, "reviewed": False, "rev": rec["rev"], "duration": rec["duration"], "cues": rec["cues"], "method": rec["method"], "words": WORDS[lang]}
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
def setup(c, lang="en", teacher=False, audio=False):
    kv = {"speakup-path": "hs", "speakup-level": "hs", "speakup-lang": lang, "speakup-group": "odd", "speakup-semester": "spring"}
    js = "".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in kv.items())
    if teacher: js += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');localStorage.setItem('slpreview:speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + js + "}")
    if audio:
        c.route(f"**/data/learn/conversations/{ID}.json", lambda r: r.fulfill(status=200, body=json.dumps(EP2), content_type="application/json"))
        c.route("**/media/narration/conversation/**", media)
def to_end(pg, lesson):
    pg.goto(B + f"index.html#/concept/{lesson}"); pg.wait_for_selector(".lr-lesson")
    n = pg.locator(".lr-steps .lr-dot").count()
    pg.locator(f'.lr-dot[data-lr-go="{n - 1}"]').click(); pg.wait_for_timeout(200)
    pg.locator(".lr-next").click(); pg.wait_for_selector(".lr-end"); pg.wait_for_timeout(700)
SYNC = """(()=>{const a=document.querySelector('audio[data-nr-player]'),t=a.currentTime,ws=JSON.parse(document.querySelector('[data-cv-recap] .nr-episode').getAttribute('data-nr-words'));
 let k=-1; for(let i=0;i<ws.length;i++) if(ws[i][0]<=t) k=i; const want=k<0?null:ws[k][2]+'.'+ws[k][3];
 const got=(document.querySelector('[data-cv-recap] .cv-w.is-word')||{getAttribute:()=>null}).getAttribute('data-nr-w'); return [t,want,got,a.paused];})()"""
def synced(pg):
    t, want, got, _ = pg.evaluate(SYNC)
    if want == got: return True, (t, want, got)
    pg.wait_for_timeout(40); t, want, got, _ = pg.evaluate(SYNC); return want == got, (t, want, got)
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    # 1. Student (preview), no recording: placement and transcript only.
    c = b.new_context(viewport={"width": 1100, "height": 800}); setup(c); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(B + "index.html#/concept/u1-respectful-audience"); pg.wait_for_selector(".lr-lesson"); pg.wait_for_timeout(700)
    ok("card 1 keeps the opening conversation and has no closing one", pg.locator("[data-cv-slot] .cv-card").count() == 1 and pg.locator("[data-cv-recap]").count() == 0)
    keys0 = pg.evaluate("Object.keys(localStorage).sort()")
    to_end(pg, "u1-respectful-audience")
    rc = pg.locator("[data-cv-recap] .cv-card")
    ok("end panel: the closing conversation appears", rc.count() == 1 and "Beyond the Lesson" in rc.inner_text(), rc.count())
    order = pg.evaluate("(()=>{const a=document.querySelector('[data-cv-recap]'),b=document.querySelector('#sk-root');return !!(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING))})()")
    ok("…before the SkillScore Challenge", order)
    ok("no opening conversation on the end panel", pg.locator("[data-cv-slot]").count() == 0)
    ok("transcript only without a recording (no player)", rc.locator(".nr-episode, audio").count() == 0)
    ok("Returns to Episode 1", "Returns to Episode 1" in rc.inner_text())
    tk = rc.locator("details.cv-take")
    ok("Take It With You is folded", tk.get_attribute("open") is None)
    tk.locator("> summary").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(100)
    ok("Take It With You opens by keyboard", tk.get_attribute("open") is not None)
    sc = tk.locator(".tw-sc").first; opts = sc.locator("[data-tw-opt]")
    ok("two situations with three choices each, labelled with a life area", tk.locator(".tw-sc").count() == 2 and opts.count() == 3 and sc.locator(".tw-dom").inner_text() == "In the community")
    opts.nth(0).focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(100)
    fb = sc.locator(".tw-fb")
    ok("a choice by keyboard gives feedback in a live region", fb.get_attribute("aria-live") == "polite" and fb.inner_text().startswith("Not the best choice.") and opts.nth(0).get_attribute("aria-pressed") == "true", fb.inner_text())
    opts.nth(1).click(); pg.wait_for_timeout(100)
    ok("another choice: best-choice feedback, marked with a symbol as well as color", fb.inner_text().startswith("Best choice.") and pg.evaluate("getComputedStyle(document.querySelector('[data-tw-opt].is-best'),'::before').content") == '"✓ "', fb.inner_text())
    ok("the optional challenge says imagining counts and nothing is reported", "Imagining the situation counts too" in tk.inner_text())
    ok("nothing stored", pg.evaluate("Object.keys(localStorage).sort()") == keys0, pg.evaluate("Object.keys(localStorage).sort()"))
    pg.screenshot(path=f"{SH}/recap-student.png", full_page=False)
    to_end(pg, "u1-transactional-communication")
    ok("pilot: no closing conversation for students in Episode 2", pg.locator("[data-cv-recap] .cv-card").count() == 0)
    c.close()
    # 2. With the fixture track: read-along in the closing conversation.
    c = b.new_context(viewport={"width": 1100, "height": 800}); setup(c, audio=True); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-respectful-audience"); pg.wait_for_selector("[data-cv-recap] .nr-episode")
    rc = pg.locator("[data-cv-recap] .cv-card")
    ok("no autoplay", pg.evaluate("document.querySelector('audio[data-nr-player]') === null || document.querySelector('audio[data-nr-player]').paused"))
    ok("Follow each word is the default (three modes)", rc.locator("fieldset.cv-follow input[type=radio]").count() == 3 and rc.get_attribute("data-nr-follow") == "word")
    rc.locator(".cv-read > summary").click(); rc.locator(".nr-ep-play").click(); pg.wait_for_timeout(1400)
    good, info = synced(pg); ok("playing: the marked word is the word sounding now", good, info)
    rc.locator(".nr-ep-play").click(); pg.wait_for_timeout(300)
    w1 = pg.evaluate(SYNC); ok("paused: the mark matches the paused position", w1[3] and w1[1] == w1[2], w1)
    tw = [w for w in WORDS["en"] if w[0] == 2][2]; target = (tw[2] + tw[3]) / 2; dur = EP2["audio"]["en"]["duration"]
    pg.evaluate(f"(()=>{{const s=document.querySelector('[data-cv-recap] .nr-seek');s.value='{round(1000 * target / dur)}';s.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); pg.wait_for_timeout(400)
    good, info = synced(pg); ok("scrubbing: the mark jumps to the new word", good, info)
    hl = pg.evaluate("(()=>{const w=document.querySelector('[data-cv-recap] .cv-w.is-word');const s=getComputedStyle(w);return [s.backgroundColor,s.textDecorationLine]})()")
    ok("gold background and underline (decided Nov 28)", hl[0] == "rgb(233, 187, 112)" and "underline" in hl[1], hl)
    pg.screenshot(path=f"{SH}/recap-readalong.png", full_page=False)
    c.close()
    # 3. Teacher view: the six other drafts are visible, marked as not shown to students.
    c = b.new_context(viewport={"width": 1100, "height": 800}); setup(c, teacher=True); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-transactional-communication")
    rc = pg.locator("[data-cv-recap] .cv-card")
    ok("teacher view: Episode 2's closing draft with its status", rc.count() == 1 and "Not shown to students yet" in rc.inner_text(), rc.count())
    ok("teacher view: the transfer prompt is shown as an instructor-only option", "instructor only" in rc.inner_text())
    c.close()
    # 4. Spanish, phone width, dark.
    c = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark", device_scale_factor=2); setup(c, lang="es"); pg = c.new_page(); pg.set_default_timeout(15000); pg.on("pageerror", lambda e: errs.append(str(e)))
    to_end(pg, "u1-respectful-audience")
    rc = pg.locator("[data-cv-recap] .cv-card")
    ok("Spanish: Más allá de la lección · Llévalo contigo", "Más allá de la lección" in rc.inner_text() and "Llévalo contigo" in rc.inner_text())
    rc.locator("details.cv-take > summary").click(); pg.wait_for_timeout(100)
    ok("phone width: no sideways scrolling", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.evaluate("document.documentElement.scrollWidth"))
    pg.screenshot(path=f"{SH}/recap-phone-es-dark.png", full_page=False)
    c.close()
    ok("no page errors", not errs, errs[:3])
    b.close()
shutil.rmtree(T, ignore_errors=True)
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
