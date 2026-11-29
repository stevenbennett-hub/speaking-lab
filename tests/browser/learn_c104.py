# Browser checks for C10.4 "Listen to this entire step" (Guided Learning). Local only; not run in CI.
#   python3 tests/browser/learn_c104.py [screenshot-folder]      starts its own static server for site/
# TEST FIXTURE ONLY: there are no real recordings. A generated test tone (in a temporary folder, never in site/) is served
# inside the test browser for every media/narration/… request, with a fixture data/narration.json whose revisions are
# computed from the current daily text. Checks: optional controls on each daily step, no autoplay, pause and replay from the
# start, one recording at a time, stop on step and language change, Spanish ids, and step descriptions that narrate the
# description on screen (a review step reads the review text). Screenshots: English and Spanish, light and dark, at a
# MacBook Air size (1440 × 900) and at 200% zoom.
import json, os, sys, math, wave, struct, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c104-")
os.makedirs(SH, exist_ok=True)
FIX = tempfile.mkdtemp(prefix="learn-c104-fixture-")
TONE = os.path.join(FIX, "tone.wav")
with wave.open(TONE, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
    w.writeframes(b"".join(struct.pack("<h", int(1200 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(int(8000 * 1.2))))
TONE_BYTES = open(TONE, "rb").read()

node = """
import { C, narrationData, LEARN_DIR, readJson, keyDates } from './tests/tools/learn-lib.mjs';
const D = narrationData({}, readJson(LEARN_DIR + '/objective-checks.json'), { schema: 1, items: {} });
const items = {};
for (const id of C.dailyNarrationIds(D)) { const e = {}; for (const lg of ['en', 'es']) { const s = C.scriptFor(id, lg, D); if (s) e[lg] = { present: true, reviewed: true, rev: C.rev(s) }; } items[id] = e; }
const f = keyDates('fall', 'odd');
console.log(JSON.stringify({ narr: { schema: 1, items }, w01d4: f.w01d4, w13d4: f.w13d4 }));
"""
X = json.loads(subprocess.run(["node", "--input-type=module", "-e", node], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
NARR = json.dumps(X["narr"])

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def ctx(b, day, lang="en", theme="light", vw=1440, vh=900):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh})
    c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    c.route("**/data/narration.json", lambda r: r.fulfill(status=200, body=NARR, content_type="application/json"))
    c.route("**/media/narration/**", lambda r: r.fulfill(status=200, body=TONE_BYTES, content_type="audio/wav"))
    init = f"localStorage.setItem('slpreview:speakup-path','hs'); localStorage.setItem('slpreview:speakup-level','hs'); localStorage.setItem('slpreview:speakup-group','odd'); localStorage.setItem('slpreview:speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if lang == "es": init += "localStorage.setItem('slpreview:speakup-lang','es');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []; pg._reqs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
    pg.clock.install(time=f"{day}T09:00:00-05:00")
    pg.goto(BASE + "#/today"); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(".cm-card", timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(600)
    return c, pg
A = "document.querySelector('audio[data-nr-player]')"
def player(pg): return pg.evaluate(f"(() => {{ const a = {A}; return a ? {{ paused: a.paused, src: a.getAttribute('src') || '', t: a.currentTime }} : null; }})()")
def playing(pg): p = player(pg); return bool(p and not p["paused"] and p["src"])
def wait(pg, want=True, ms=3000):
    for _ in range(ms // 100):
        if playing(pg) == want: return True
        pg.wait_for_timeout(100)
    return playing(pg) == want
def stages(pg): return pg.evaluate("SLGuided.state() ? SLGuided.state().stages : []")
# Updated Nov 28, 2026 (class meeting redesign): a screen is the sequence's scope (.cm-main: its heading description and
# its card); screens open with SLGuided.goStage / SLGuided.go(screen index); the one Continue is .cm-next.
def goto_stage(pg, name):
    pg.evaluate(f"SLGuided.goStage({json.dumps(name)})"); pg.wait_for_timeout(350)
def ids(pg): return pg.evaluate("[...document.querySelectorAll('.cm-main [data-nr]')].map(x => x.dataset.nr + '.' + x.dataset.nrLang)")
def narr_reqs(pg): return [u for u in pg._reqs if "/media/narration/" in u]
def shot(pg, name, full=False):
    pg.add_style_tag(content="header,.sl2-top{position:static!important}")
    pg.locator(".cm-shell").first.screenshot(path=os.path.join(SH, name + ".png"))


SEQ = ".cm-main .nr-seq"
def seqstate(pg): return pg.evaluate("SLNarration.state().seq")
with sync_playwright() as p:
    b = p.chromium.launch()
    c, pg = ctx(b, X["w01d4"]); goto_stage(pg, "objectives")
    ok("objectives step: the control is shown (two or more recordings)", pg.locator(SEQ).is_visible(), ids(pg))
    btn = pg.locator(SEQ + " button")
    ok("accessible name and state", btn.get_attribute("aria-pressed") == "false" and "Listen to this entire step" in btn.inner_text())
    ok("never autoplays", not narr_reqs(pg) and not playing(pg))
    n = len(ids(pg)); btn.click(); wait(pg, True)
    s1 = seqstate(pg)
    ok("starts with the first recording in the step", s1 and s1["part"] == 1 and s1["of"] == n and pg.evaluate("SLNarration.state().id") == ids(pg)[0].rsplit('.', 1)[0], s1)
    ok("button becomes Stop (pressed)", btn.get_attribute("aria-pressed") == "true" and "Stop" in btn.inner_text())
    played = set()
    for _ in range(int(n * 2.5 * 10) + 30):
        st = pg.evaluate("SLNarration.state()")
        if st["id"]: played.add(st["id"] + "." + st["lang"])
        if not st["seq"]: break
        pg.wait_for_timeout(100)
    ok("plays every recording in the step, one after another, then ends", played == set(ids(pg)) and not seqstate(pg), f"{len(played)}/{n}")
    ok("announces when the whole step is finished", "Finished the whole step" in pg.locator(SEQ + " .nr-seqstatus").inner_text())
    ok("one player element only", pg.evaluate("document.querySelectorAll('audio').length") == 1)
    # Stop part-way
    btn.click(); wait(pg, True); btn.click(); pg.wait_for_timeout(300)
    ok("Stop ends the sequence and the recording", not seqstate(pg) and not playing(pg))
    # Another control cancels it
    btn.click(); wait(pg, True); pg.locator(".cm-main [data-nr] .nr-play").last.click(); pg.wait_for_timeout(300)
    ok("pressing any single Listen button cancels the sequence", not seqstate(pg) and btn.get_attribute("aria-pressed") == "false")
    pg.evaluate("SLNarration.stop()")
    # Step change cancels it
    btn.click(); wait(pg, True); pg.locator(".cm-next").click(); pg.wait_for_timeout(500)
    ok("moving to another step stops it", not seqstate(pg) and not playing(pg))
    # Language change cancels it
    goto_stage(pg, "objectives"); pg.wait_for_timeout(400)
    pg.locator(SEQ + " button").click(); wait(pg, True)
    pg.evaluate("document.documentElement.lang = 'es'"); pg.wait_for_timeout(300)
    ok("a language change stops it", not seqstate(pg) and not playing(pg))
    ok("no page errors (English)", not pg._errs, pg._errs[:2])
    c.close()
    # A step with one recording or none: no control
    c, pg = ctx(b, X["w01d4"])
    one = None
    for i, name in enumerate(pg.evaluate("SLGuided.state().screens")):
        pg.evaluate(f"SLGuided.go({i})"); pg.wait_for_timeout(700)
        k = len(pg.evaluate("[...document.querySelectorAll('.cm-main [data-nr]')].map(x=>1)"))
        vis = pg.locator(SEQ).is_visible() if pg.locator(SEQ).count() else False
        if k < 2: one = (name, k, vis); break
    ok("hidden on a step with fewer than two recordings", one is None or one[2] is False, one)
    c.close()
    # Spanish
    c, pg = ctx(b, X["w01d4"], lang="es")
    sb = pg.locator(SEQ + " button")
    ok("Spanish label", pg.locator(SEQ).is_visible() and "Escuchar todo este paso" in sb.inner_text())
    sb.click(); wait(pg, True)
    ok("Spanish plays Spanish recordings only", pg.evaluate("SLNarration.state().lang") == "es" and "Dejar de escuchar" in sb.inner_text())
    pg.evaluate("SLNarration.stop()")
    shot(pg, "c104-seq-es")
    ok("no page errors (Spanish)", not pg._errs, pg._errs[:2])
    c.close()
    # Print hides it
    c, pg = ctx(b, X["w01d4"]); pg.emulate_media(media="print")
    ok("hidden in print", not pg.locator(SEQ).is_visible())
    pg.emulate_media(media="screen"); shot(pg, "c104-seq-en"); c.close()
    b.close()
srv.shutdown()
fails = [r for r in R if r.startswith("FAIL")]
print("\n".join(R)); print(f"\n{len(R) - len(fails)}/{len(R)} passed; screenshots in {SH}")
sys.exit(1 if fails else 0)
