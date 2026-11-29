# Browser checks for the narration player (slice L4). Local only; not run in CI.
#   python3 tests/browser/learn_l4.py [screenshot-folder]      starts its own static server for site/
# TEST FIXTURE ONLY: there are no real recordings. This script generates a short test tone (a WAV file in a temporary
# folder, never in site/) and serves it, inside the test browser only, for every media/narration/… request. It also
# routes a fixture data/narration.json whose revisions are computed from the current C1.1 text, so each state can be
# exercised: ok, stale, missing, unreviewed and a failed file. Nothing here is an instructional recording.
import json, os, sys, math, wave, struct, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
TEACHER = json.load(open(os.path.join(SITE, "data/access.json")))["teacher"]["codeHash"]
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-l4-")
os.makedirs(SH, exist_ok=True)
FIX = tempfile.mkdtemp(prefix="learn-l4-fixture-")
LID = "u6-ethos-pathos-logos"

# A 6-second 440 Hz test tone (quiet), the only "recording" used here.
TONE = os.path.join(FIX, "test-tone.wav")
with wave.open(TONE, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
    w.writeframes(b"".join(struct.pack("<h", int(1200 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(8000 * 6)))
TONE_BYTES = open(TONE, "rb").read()

# Revisions from the current text (the same FNV-1a revision the site computes).
node = """
import { C, narrationData, LEARN_DIR, readJson } from './tests/tools/learn-lib.mjs';
const L = readJson(LEARN_DIR + '/%s.json'), D = narrationData({ [L.id]: L }, { schema: 1, days: {} }, { schema: 1, items: {} });
const ids = process.argv.slice(1), out = {};
for (const id of ids) out[id] = { en: C.rev(C.scriptFor(id, 'en', D) || ''), es: C.rev(C.scriptFor(id, 'es', D) || '') };
out.override = C.rev('Test fixture transcript. This is not an instructional recording.');
console.log(JSON.stringify(out));
""" % LID
ids = [f"concept:{LID}:{c}" for c in ["c01", "c02", "c03", "c04", "c05", "c06", "c07"]] + [f"vocab:{LID}:ethos", f"pron:{LID}:ethos", f"pron:{LID}:pathos", f"check:{LID}:k1", f"check:{LID}:k1:explain"]
R = json.loads(subprocess.run(["node", "--input-type=module", "-e", node, "--"] + ids, cwd=ROOT, capture_output=True, text=True, check=True).stdout)
ok = lambda i, lg="en": {"present": True, "reviewed": True, "rev": R[i][lg]}
ITEMS = {
    f"concept:{LID}:c01": {"en": {"present": True, "reviewed": True, "rev": R["override"]}, "es": ok(f"concept:{LID}:c01", "es"),
                           "script": {"en": "Test fixture transcript. This is not an instructional recording."}},
    f"concept:{LID}:c02": {"en": ok(f"concept:{LID}:c02")},
    f"vocab:{LID}:ethos": {"en": ok(f"vocab:{LID}:ethos")}, f"pron:{LID}:ethos": {"en": ok(f"pron:{LID}:ethos")}, f"pron:{LID}:pathos": {"en": ok(f"pron:{LID}:pathos")},
    f"concept:{LID}:c03": {"en": {"present": True, "reviewed": True, "rev": "0ld0ld00"}},
    f"concept:{LID}:c04": {"en": {"present": False, "reviewed": False, "rev": R[f"concept:{LID}:c04"]["en"]}},
    f"concept:{LID}:c05": {"en": {"present": True, "reviewed": False, "rev": R[f"concept:{LID}:c05"]["en"]}},
    f"concept:{LID}:c06": {"en": ok(f"concept:{LID}:c06")},  # its file fails to load (404) below
    f"concept:{LID}:c07": {"en": ok(f"concept:{LID}:c07")}, f"check:{LID}:k1": {"en": ok(f"check:{LID}:k1")}, f"check:{LID}:k1:explain": {"en": ok(f"check:{LID}:k1:explain")},
}
NARR = json.dumps({"schema": 1, "items": ITEMS})

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = f"http://127.0.0.1:{srv.server_address[1]}"; BASE = ORIGIN + "/index.html"
RES = []
def check(name, cond, extra=""): RES.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))

def media(route):
    if route.request.url.endswith("/c06.en.mp3"): route.fulfill(status=404, body="")
    else: route.fulfill(status=200, body=TONE_BYTES, content_type="audio/wav")
def ctx(b, preview=True, teacher=False, theme="light", lang="en", vw=1280, vh=800, scale=1, fixture=True):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    if fixture:
        c.route("**/data/narration.json", lambda r: r.fulfill(status=200, body=NARR, content_type="application/json"))
        c.route("**/media/narration/**", media)
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('{pre}speakup-path','hs'); localStorage.setItem('{pre}speakup-group','odd'); localStorage.setItem('{pre}speakup-theme','{theme}'); localStorage.setItem('speakup-theme','{theme}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    return c
def go(c, hash):
    pg = c.pages[0] if c.pages else c.new_page()
    if not hasattr(pg, "_reqs"):
        pg._errs = []; pg._reqs = []
        pg.on("pageerror", lambda e: pg._errs.append(str(e))); pg.on("request", lambda r: pg._reqs.append(r.url))
    pg.goto(BASE + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(400)
    if "concept/" in hash: pg.wait_for_selector(".lr-card,.lr-msg", timeout=8000)
    return pg
def card(pg, i): pg.click(f'.lr-dot[data-lr-go="{i}"]'); pg.wait_for_timeout(200)
A = "document.querySelector('audio[data-nr-player]')"
def player(pg): return pg.evaluate(f"(() => {{ const a = {A}; return a ? {{ paused: a.paused, src: a.getAttribute('src') || '', t: a.currentTime, rate: a.playbackRate }} : null; }})()")
def playing(pg): p = player(pg); return bool(p and not p["paused"])
UI_PLAYING = "(() => { const s = SLNarration.state(); const b = s.id && [...document.querySelectorAll('[data-nr]')].find(x => x.dataset.nr === s.id && x.dataset.nrLang === s.lang); return !b || b.classList.contains('is-playing'); })()"
def wait_playing(pg, want=True, ms=3000):
    for _ in range(ms // 100):
        if playing(pg) == want and (not want or pg.evaluate(UI_PLAYING)): return True
        pg.wait_for_timeout(100)
    return playing(pg) == want
def narr_reqs(pg): return [u for u in pg._reqs if "/media/narration/" in u]
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
def shot(pg, name, sel=None):
    pg.add_style_tag(content="header,.sl2-top{position:static!important}")
    (pg.locator(sel).first.screenshot if sel else lambda **k: pg.screenshot(full_page=False, **k))(path=os.path.join(SH, name + ".png"))

with sync_playwright() as p:
    b = p.chromium.launch()

    # 1. Optional, never autoplays; the card control; play, pause, resume, replay.
    c = ctx(b); pg = go(c, f"#/concept/{LID}")
    pg.wait_for_timeout(800)
    check("never autoplays: nothing plays and no recording is even requested on open", not playing(pg) and not narr_reqs(pg), narr_reqs(pg)[:1])
    box = pg.locator(".nr-card")
    check("the card control sits under the heading, before the card text", box.count() == 1 and pg.evaluate("(() => { const h = document.getElementById('lr-h'), n = document.querySelector('.nr-card'), t = document.querySelector('.lr-content'); return !!(h.compareDocumentPosition(n) & 4) && !!(n.compareDocumentPosition(t) & 4); })()"))
    check("accessible names: a labelled group, 'Listen (this card)', Replay from the start, Speed", box.get_attribute("aria-label") == "Listen to this card" and pg.get_by_role("button", name="Listen (this card)", exact=False).count() == 1
          and pg.get_by_role("button", name="Replay from the start").count() == 1 and pg.get_by_role("combobox", name="Speed", exact=False).count() == 1)
    hint = pg.locator(".nr-card .nr-hint")
    check("classroom policy: 'Use earbuds with teacher permission.' beside the first playable card control", hint.count() == 1 and hint.inner_text().strip().endswith("Use earbuds with teacher permission."))
    check("the card text stays visible, and Continue is available without listening", pg.locator(".lr-content").is_visible() and pg.locator(".lr-next").is_enabled())
    shot(pg, "01-player-ready", ".lr-card")
    pg.locator(".nr-card .nr-play").click()
    check("Listen plays the same-site recording for this card and language", wait_playing(pg) and player(pg)["src"].endswith(f"media/narration/concept/{LID}/c01.en.mp3"))
    check("while playing: the button's name becomes 'Pause (this card)' (visible word first), and 'Playing.' is announced", pg.get_by_role("button", name="Pause (this card)", exact=False).count() == 1 and pg.locator(".nr-card .nr-status").inner_text() == "Playing.")
    pg.wait_for_timeout(900); shot(pg, "02-playing", ".lr-card")
    pg.locator(".nr-card .nr-play").click(); pg.wait_for_timeout(200)
    t1 = player(pg)["t"]
    check("Pause pauses and offers Resume; 'Paused.' announced", not playing(pg) and pg.locator(".nr-card .nr-txt").inner_text() == "Resume" and pg.locator(".nr-card .nr-status").inner_text() == "Paused." and t1 > 0.3, t1)
    pg.locator(".nr-card .nr-play").click(); wait_playing(pg); pg.wait_for_timeout(200)
    check("Resume continues from where it paused", player(pg)["t"] >= t1)
    pg.get_by_role("button", name="Replay from the start").click(); pg.wait_for_timeout(150)
    check("Replay starts again from the beginning", playing(pg) and player(pg)["t"] < 0.6, player(pg)["t"])
    check("the time is shown (visually) as elapsed / total", "/ 0:06" in pg.locator(".nr-card .nr-time").inner_text(), pg.locator(".nr-card .nr-time").inner_text())

    # 2. Speeds.
    opts = pg.locator(".nr-card select option").all_inner_texts()
    check("speeds 0.75×, 1×, 1.25×, 1.5×, 2×; 1× by default", opts == ["0.75×", "1×", "1.25×", "1.5×", "2×"] and pg.locator(".nr-card select").input_value() == "1" and abs(player(pg)["rate"] - 1) < 0.01, opts)
    pg.locator(".nr-card select").select_option("1.5"); pg.wait_for_timeout(100)
    check("choosing 1.5× changes the playing recording's speed", abs(player(pg)["rate"] - 1.5) < 0.01)

    # 3. Transcript (this item's script differs from the card text).
    tr = pg.locator(".nr-transcript")
    check("an expandable transcript is offered when the recording's script differs from the card", tr.count() == 1 and tr.get_attribute("open") is None and "Show transcript" in tr.inner_text())

    # 4. Switching cards stops the previous card's narration; the speed choice is kept.
    pg.locator(".lr-next").click(); pg.wait_for_timeout(250)
    check("Continue to the next card stops the previous narration", not playing(pg) and player(pg)["src"] == "")
    check("the next card keeps the chosen speed (page memory only)", pg.locator(".nr-card select").input_value() == "1.5")

    # 5. Vocabulary minis: one active source at a time.
    pron = pg.locator(f'[data-nr="pron:{LID}:ethos"] .nr-play'); pron2 = pg.locator(f'[data-nr="pron:{LID}:pathos"] .nr-play'); dfn = pg.locator(f'[data-nr="vocab:{LID}:ethos"] .nr-play')
    check("the earbud reminder isn't repeated on later cards", pg.locator(".nr-hint").count() == 0 and pg.locator(".nr-card").count() == 1)
    check("vocabulary: distinct 'Say it' and 'Listen' buttons per term, named 'Say it (ethos)' and 'Listen (the definition of ethos)'", pron.count() == 1 and dfn.count() == 1
          and pg.get_by_role("button", name="Say it (ethos)", exact=False).count() == 1 and pg.get_by_role("button", name="Listen (the definition of ethos)", exact=False).count() == 1 and pron.locator(".nr-txt").inner_text() == "Say it" and dfn.locator(".nr-txt").inner_text() == "Listen")
    check("terms without a recording get no button (the text is right there)", pg.locator(f'[data-nr="vocab:{LID}:logos"]').count() == 0)
    pron.click(); wait_playing(pg); pg.wait_for_timeout(200); pron2.click(); wait_playing(pg); pg.wait_for_timeout(200)
    st = pg.evaluate("SLNarration.state()")
    check("starting another recording stops the first: one active source", st["id"] == f"pron:{LID}:pathos" and pg.locator(f'[data-nr="pron:{LID}:ethos"]').get_attribute("class").find("is-playing") < 0
          and pg.evaluate(f"document.querySelectorAll('audio').length") == 1, st)
    shot(pg, "03-vocabulary-minis", ".lr-card")

    # 6. Media coordination: other media pauses narration; narration pauses other media and cancels browser speech.
    pg.evaluate("""(() => { const v = document.createElement('audio'); v.id = 'otherMedia'; v.src = 'media/narration/test/other.en.mp3'; v.loop = true; document.body.appendChild(v);
      window.__spoke = 0; const orig = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = () => { window.__spoke++; orig(); }; })()""")
    pg.evaluate("document.getElementById('otherMedia').play()"); pg.wait_for_timeout(400)
    check("other media starting pauses narration", not playing(pg))
    pron.click(); wait_playing(pg); pg.wait_for_timeout(300)
    check("starting narration pauses the other media and cancels browser speech", pg.evaluate("document.getElementById('otherMedia').paused") and pg.evaluate("window.__spoke") >= 1)
    pg.evaluate("document.getElementById('otherMedia').remove()")

    # 7. Unavailable states never block: stale, missing, unreviewed (preview), failed.
    card(pg, 2)
    check("stale: 'being updated' note, no player, Continue available", "This recording is being updated. Read the card." in pg.locator(".nr-note").inner_text() and pg.locator(".lr-card .nr-play").count() == 0 and pg.locator(".lr-next").is_enabled())
    shot(pg, "04-stale-note", ".lr-card")
    card(pg, 3)
    check("missing: 'Audio coming soon. Read the card.'", "Audio coming soon. Read the card." in pg.locator(".nr-note").inner_text())
    card(pg, 4)
    check("unreviewed on the development preview: playable (authorized preview), with no teacher note", pg.locator(".nr-card .nr-play").count() == 1 and pg.locator(".nr-tnote").count() == 0)
    card(pg, 5); pg.locator(".nr-card .nr-play").click(); pg.wait_for_timeout(800)
    f = pg.locator(".nr-failed")
    check("a failed file becomes 'couldn't load' (announced), nothing plays, Continue still works", f.count() == 1 and f.get_attribute("role") == "status" and "couldn't load" in f.inner_text() and not playing(pg) and pg.locator(".lr-next").is_enabled())
    shot(pg, "05-failed-load", ".lr-card")
    card(pg, 4); card(pg, 5)
    check("the failed note persists on return (no repeated failed requests)", pg.locator(".nr-failed").count() == 1 and pg.locator(".nr-card").count() == 0)

    # 8. Knowledge check: the question, and the explanation after answering; answering doesn't stop narration.
    card(pg, 6)
    q = pg.locator(f'[data-nr="check:{LID}:k1"] .nr-play')
    check("check: 'Listen (the question)'", q.count() == 1 and pg.get_by_role("button", name="Listen (the question)", exact=False).count() == 1)
    q.click(); wait_playing(pg)
    pg.locator("fieldset.lr-check input").first.check(); pg.click("[data-lr-check-go]"); pg.wait_for_timeout(250)
    check("checking an answer keeps the question playing and adds 'Listen to the explanation'", playing(pg) and pg.locator(f'[data-nr="check:{LID}:k1:explain"] .nr-play').count() == 1)
    shot(pg, "06-check-explanation", ".lr-card")
    check("privacy: the practice record still holds no answers; narration stores nothing", "nr" not in (pg.evaluate("localStorage.getItem('speakup-learn-v1')") or "") and not [k for k in pg.evaluate("Object.keys(localStorage)") if "narr" in k or "speed" in k])

    # 9. Leaving the lesson stops narration; hidden tabs pause it.
    pg.evaluate("location.hash = '#/today'"); pg.wait_for_timeout(500)
    check("navigating away from the lesson stops narration", not playing(pg) and player(pg)["src"] == "")
    pg = go(c, f"#/concept/{LID}"); card(pg, 0); pg.locator(".nr-card .nr-play").click(); wait_playing(pg)  # (resumes at the saved card otherwise)
    pg.evaluate("Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(200)
    check("a hidden tab pauses narration", not playing(pg))
    pg.evaluate("Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })")

    # 10. Language switching: never both; Spanish recording for Spanish.
    pg.locator(".nr-card .nr-play").click(); wait_playing(pg)
    pg.evaluate("setLang('es')"); pg.wait_for_timeout(600)
    check("switching to Spanish stops the English recording", not playing(pg))
    pg.locator(".nr-card .nr-play").click(); wait_playing(pg); pg.wait_for_timeout(250)
    check("Spanish plays the Spanish file, with Spanish controls", player(pg)["src"].endswith("c01.es.mp3") and pg.locator(".nr-card .nr-txt").inner_text() == "Pausa" and pg.locator(".nr-card .nr-status").inner_text() == "Reproduciendo.", (player(pg), pg.locator(".nr-card .nr-txt").inner_text(), pg.locator(".nr-card .nr-status").inner_text()))
    check("Spanish reminder: 'Usa audífonos con el permiso del profesor.'", "Usa audífonos con el permiso del profesor." in pg.locator(".nr-card .nr-hint").inner_text())
    shot(pg, "07-spanish-playing", ".lr-card")
    pg.evaluate("setLang('en')"); pg.wait_for_timeout(600)
    check("switching back to English stops the Spanish recording: never overlapping", not playing(pg) and pg.evaluate("document.querySelectorAll('audio').length") == 1)
    card(pg, 2)
    pg.evaluate("setLang('es')"); pg.wait_for_timeout(500)
    check("a recording listed only in English shows nothing in Spanish (English never substitutes)", pg.locator(".lr-card [data-nr]").count() == 0 and pg.locator(".lr-card .nr-card").count() == 0)
    pg.evaluate("setLang('en')"); pg.wait_for_timeout(300)

    # 11. Keyboard.
    card(pg, 0); pg.locator("#lr-h").focus(); pg.keyboard.press("Tab")
    ring = pg.evaluate("document.activeElement.classList.contains('nr-play') ? getComputedStyle(document.activeElement).outlineStyle : 'not on Listen: ' + document.activeElement.className")
    pg.keyboard.press("Enter"); wait_playing(pg)
    check("keyboard: Enter on Listen plays; the focus ring is visible", playing(pg) and ring not in ("none", ""), ring)
    pg.keyboard.press("Space"); pg.wait_for_timeout(200)
    check("keyboard: Space pauses; focus stays on the button", not playing(pg) and pg.evaluate("document.activeElement.classList.contains('nr-play')"))
    pg.keyboard.press("Tab"); pg.keyboard.press("Tab")
    pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(100)
    check("keyboard: Tab reaches Replay then Speed; arrows change the speed without changing the card", pg.evaluate("document.activeElement.tagName") == "SELECT" and pg.locator("#lr-count").inner_text() == "Card 1 of 10")  # (C1.2: 10 cards)
    check("button sizes: at least 44 px tall", pg.evaluate("Math.min(...[...document.querySelectorAll('.nr-card .btn, .nr-card select')].map(e => e.getBoundingClientRect().height))") >= 44)
    check("no page errors in the preview run", not pg._errs, pg._errs[:2])
    check("every narration request is same-site", all(u.startswith(ORIGIN) for u in narr_reqs(pg)))
    pg.emulate_media(media="print"); pg.wait_for_timeout(100)
    check("print hides the player", not pg.locator(".nr-card").is_visible())
    pg.emulate_media(media="screen")
    c.close()

    # 12. Teacher view on the student site: unreviewed playable with a teacher note; stale and missing explained.
    c = ctx(b, preview=False, teacher=True); pg = go(c, f"#/concept/{LID}"); card(pg, 4)
    check("teacher view: unreviewed recording is playable, marked 'isn't reviewed yet; students can't play it'", pg.locator(".nr-card .nr-play").count() == 1 and "isn't reviewed yet" in pg.locator(".nr-tnote").inner_text())
    shot(pg, "08-teacher-unreviewed", ".lr-card")
    card(pg, 2)
    check("teacher view: stale shows the old revision and why it won't play", "older script (revision 0ld0ld00)" in pg.locator(".nr-note").inner_text())
    card(pg, 3)
    check("teacher view: missing says the file isn't added yet", "file not added yet" in pg.locator(".nr-note").inner_text())
    c.close()

    # 13. Students: concept lessons are still 'Coming soon', so no narration reaches students in L4.
    c = ctx(b, preview=False); pg = c.new_page(); pg.goto(BASE + f"#/concept/{LID}"); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000); pg.wait_for_timeout(500)
    check("student site: 'Coming soon', no player", "Coming soon" in pg.inner_text("body") and pg.locator(".nr").count() == 0)
    c.close()

    # 14. Real data today (no fixture): no recordings exist, so the cards are unchanged and quiet.
    c = ctx(b, fixture=False); pg = go(c, f"#/concept/{LID}"); card(pg, 1)
    check("without recordings (today's site): no controls, no notes, no requests", pg.locator(".nr").count() == 0 and not narr_reqs(pg))
    c.close()

    # 15. Dark mode, MacBook sizes and 200% zoom.
    c = ctx(b, theme="dark"); pg = go(c, f"#/concept/{LID}")
    check("dark mode is on", pg.evaluate("document.documentElement.dataset.theme") == "dark")
    pg.locator(".nr-card .nr-play").click(); wait_playing(pg); pg.wait_for_timeout(600)
    shot(pg, "09-dark-playing", ".lr-card"); pg.locator(".nr-card .nr-play").click()
    card(pg, 1); shot(pg, "10-dark-vocabulary", ".lr-card")
    c.close()
    for (w, h, label) in [(1280, 800, "MacBook 1280×800"), (1440, 900, "MacBook 1440×900"), (1512, 982, "MacBook 1512×982"), (640, 400, "200% zoom")]:
        c = ctx(b, vw=w, vh=h, scale=2 if label == "200% zoom" else 1); pg = go(c, f"#/concept/{LID}")
        o1 = overflow(pg); card(pg, 1); o2 = overflow(pg); card(pg, 6); o3 = overflow(pg)
        fits = pg.evaluate("(() => { const n = document.querySelector('.nr-card'); return !n || n.getBoundingClientRect().right <= document.documentElement.clientWidth + 1; })()")
        check(f"{label}: player and minis fit without sideways scrolling", max(o1, o2, o3) <= 0 and fits, (o1, o2, o3))
        if label == "200% zoom": card(pg, 0); shot(pg, "11-zoom200-player")
        c.close()
    b.close()

fails = [r for r in RES if r.startswith("FAIL")]
print("\n".join(RES)); print(f"\n{len(RES) - len(fails)}/{len(RES)} passed. Screenshots: {SH}")
sys.exit(1 if fails else 0)
