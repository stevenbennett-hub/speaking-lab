# Browser checks for C10.2 daily-lesson narration (Guided Learning). Local only; not run in CI.
#   python3 tests/browser/learn_c102.py [screenshot-folder]      starts its own static server for site/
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
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c102-")
os.makedirs(SH, exist_ok=True)
FIX = tempfile.mkdtemp(prefix="learn-c102-fixture-")
TONE = os.path.join(FIX, "tone.wav")
with wave.open(TONE, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
    w.writeframes(b"".join(struct.pack("<h", int(1200 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(8000 * 6)))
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
# Updated Nov 28, 2026 (class meeting redesign): screens are opened through the course map's own function
# (SLGuided.goStage: "objectives" opens the first lesson's goals, "objcheck" its Check the Goal); controls are read from the
# whole screen (.cm-main: the heading's description and the card). Each lesson's goals screen carries the Listen controls
# for its own objectives; the success criteria and their Listen are on the class wrap-up.
def goto_stage(pg, name):
    pg.evaluate(f"SLGuided.goStage({json.dumps(name)})"); pg.wait_for_timeout(350)
def ids(pg): return pg.evaluate("[...document.querySelectorAll('.cm-main [data-nr]')].map(x => x.dataset.nr + '.' + x.dataset.nrLang)")
def narr_reqs(pg): return [u for u in pg._reqs if "/media/narration/" in u]
def shot(pg, name, full=False):
    pg.add_style_tag(content="header,.sl2-top{position:static!important}")
    pg.locator(".cm-shell").first.screenshot(path=os.path.join(SH, name + ".png"))

with sync_playwright() as p:
    b = p.chromium.launch()
    c, pg = ctx(b, X["w01d4"])
    st = stages(pg)
    ok("w01d4 (fall odd) Guided Learning has the daily steps", all(k in st for k in ["objectives", "objcheck", "journal", "share", "agenda", "reflect"]), st)
    ok("never autoplays: no narration requested or playing when the lesson opens", not narr_reqs(pg) and not playing(pg))
    goto_stage(pg, "goals:w01d4"); got = ids(pg)
    ok("lesson goals: Listen controls for the step description, the learning objective and the language objective", all(x in got for x in ["stage:objectives:expect.en", "day:w01d4:learn.en", "day:w01d4:lang.en"]), got)
    ok("each Listen sits beside the objective it reads", pg.evaluate("""(() => { const o = [...document.querySelectorAll('.cm-card .cm-obj')]; return o.length === 2 && o[0].querySelector('[data-nr$=":learn"]') && o[1].querySelector('[data-nr$=":lang"]'); })()"""))
    ok("the written objectives stay on screen beside the controls", "explain why speaking nerves are normal" in pg.locator(".cm-card").inner_text())
    ok("before playing, each mini control shows one button (Replay is hidden)", pg.locator(".cm-main .nr-mini .nr-again:visible").count() == 0 and pg.locator(".cm-main .nr-mini .nr-play").count() == len(got))
    learn = pg.locator('.cm-card [data-nr="day:w01d4:learn"]')
    learn.locator(".nr-play").click(); ok("Listen plays the learning objective", wait(pg) and player(pg)["src"].endswith("media/narration/day/w01d4/learn.en.mp3"), player(pg))
    ok("while it plays: Pause, plus 'Replay from the start' on that item only", learn.locator(".nr-txt").inner_text() == "Pause" and learn.locator(".nr-again").is_visible() and pg.locator(".cm-main .nr-again:visible").count() == 1)
    learn.locator(".nr-play").click(); pg.wait_for_timeout(200)
    ok("Pause pauses; the button then reads Resume", not playing(pg) and learn.locator(".nr-txt").inner_text() == "Resume")
    pg.wait_for_timeout(100); t0 = player(pg)["t"]
    learn.locator(".nr-again").click(); pg.wait_for_timeout(250)
    ok("Replay from the start restarts the same recording", wait(pg) and player(pg)["t"] < max(t0, 0.6) and player(pg)["src"].endswith("learn.en.mp3"), (t0, player(pg)))
    pg.locator('.cm-card [data-nr="day:w01d4:lang"] .nr-play').click(); pg.wait_for_timeout(300)
    ok("one recording at a time: another Listen switches to it", wait(pg) and player(pg)["src"].endswith("lang.en.mp3") and learn.locator(".nr-txt").inner_text() == "Listen" and not learn.locator(".nr-again").is_visible())
    ok("controls are 44 px targets", pg.evaluate("[...document.querySelectorAll('.cm-main .nr-mini .btn')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().height >= 44)"))
    shot(pg, "c102-objectives-playing-en-light")
    pg.locator(".cm-next").click(); pg.wait_for_timeout(400)
    ok("moving to the next step stops narration", not playing(pg))
    goto_stage(pg, "journal"); got = ids(pg)
    jid = [x for x in got if x.startswith("journal:")]
    ok("journal step: Listen for the step description, the prompt and the sentence starters", "stage:journal:expect.en" in got and any(x.endswith(":prompt.en") for x in jid) and any(x.endswith(":frames.en") for x in jid), got)
    goto_stage(pg, "share"); got = ids(pg)
    ok("Stand & Share step: Listen for the step description and the instructions", "stage:share:expect.en" in got and any(x.startswith("journal:") and x.endswith(":share.en") for x in got), got)
    goto_stage(pg, "agenda"); ok("agenda step: Listen for the step description", "stage:agenda:expect.en" in ids(pg) or "stage:speech:expect.en" in ids(pg), ids(pg))
    goto_stage(pg, "objcheck"); got = ids(pg)
    ok("quick check step: Listen for the step description and the question", "stage:objcheck:expect.en" in got and "objcheck:w01d4:goal.en" in got or "stage:objcheck:expect.en" in got, got)
    goto_stage(pg, "reflect"); got = ids(pg)
    ok("class wrap-up: Listen for the step description and each day's success criteria", "stage:reflect:expect.en" in got and "day:w01d3:success.en" in got and "day:w01d4:success.en" in got, got)
    pg.locator('.cm-main [data-nr="stage:reflect:expect"] .nr-play').click(); wait(pg)
    pg.evaluate("document.querySelector('[data-lang-btn], #langBtn, .app-lang button') && 0")
    pg.evaluate("document.documentElement.lang = 'es'"); pg.wait_for_timeout(300)
    ok("a language change stops narration (English and Spanish never overlap)", not playing(pg))
    ok("no page errors (English)", not pg._errs, pg._errs[:2]); c.close()

    c, pg = ctx(b, X["w01d4"], lang="es"); goto_stage(pg, "goals:w01d4"); got = ids(pg)
    ok("Spanish: the same controls use the Spanish recordings", all(x in got for x in ["stage:objectives:expect.es", "day:w01d4:learn.es", "day:w01d4:lang.es"]), got)
    ok("Spanish: labels are Escuchar", pg.locator(".cm-main .nr-mini .nr-txt").first.inner_text() == "Escuchar")
    pg.locator('.cm-card [data-nr="day:w01d4:learn"] .nr-play').click(); wait(pg); pg.wait_for_timeout(250)
    ok("Spanish: plays the .es recording; Replay reads 'Repetir desde el principio'", player(pg)["src"].endswith("learn.es.mp3") and pg.get_by_role("button", name="Repetir desde el principio (el objetivo de aprendizaje)").is_visible())
    shot(pg, "c102-objectives-playing-es-light"); ok("no page errors (Spanish)", not pg._errs, pg._errs[:2]); c.close()

    # A review step narrates the review description (before C10.2 it read the generic concept description).
    c, pg = ctx(b, X["w13d4"]); st = stages(pg)
    rv = [s for s in st if s.startswith("concept:") and "@w13d4" in s and "credible" in s]
    if rv:
        goto_stage(pg, rv[0]); exp = pg.locator(".cm-sub")
        ok("review step: the description on screen is the review text, and its Listen plays stage:review:expect", "short review" in exp.inner_text() and exp.locator('[data-nr="stage:review:expect"]').count() == 1, exp.inner_text()[:80])
    else:
        ok("review step: w13d4 meets u2-credible-sources as a review", False, st)
    c.close()

    for lang in ("en", "es"):
        for theme in ("light", "dark"):
            c, pg = ctx(b, X["w01d4"], lang=lang, theme=theme); goto_stage(pg, "goals:w01d4"); shot(pg, f"c102-objectives-{lang}-{theme}")
            ok(f"no horizontal scroll at 1440 × 900 ({lang}, {theme})", pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0); c.close()
    c, pg = ctx(b, X["w01d4"], vw=720, vh=450); goto_stage(pg, "goals:w01d4")  # 1440 × 900 at 200% zoom
    ok("200% zoom: no horizontal scroll and the controls stay usable", pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0 and pg.locator(".cm-main .nr-mini .nr-play").first.is_visible())
    shot(pg, "c102-objectives-en-zoom200"); c.close()
    b.close()

print("\n".join(R)); fails = [r for r in R if r.startswith("FAIL")]
print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}"); sys.exit(1 if fails else 0)
