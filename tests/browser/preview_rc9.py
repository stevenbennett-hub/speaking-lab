# RC9 development preview: route-by-route smoke test of a PREPARED preview (after prepare-preview.mjs), served locally as
# /speaking-lab-preview/ exactly like GitHub Pages, or the online address after publication (approved separately).
#   python3 tests/browser/preview_rc9.py PREPARED_SITE_DIR|URL [SHOTS_DIR]
# For every RC9 route, as a student-preview visitor and with the teacher view: no missing files (every request under the
# preview path), no page errors, the build identifier, draft labels on unfinished content, the date simulation, teacher
# preview, Spanish, narration behavior without approved recordings (no player, nothing plays, nothing fails), the
# real-text posters and the Speaking Way references, and that the official student site address is never requested.
import sys, os, json, tempfile, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
ARG = sys.argv[1] if len(sys.argv) > 1 else None
if not ARG: print("usage: preview_rc9.py PREPARED_SITE_DIR|URL [SHOTS_DIR]"); sys.exit(2)
SH = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp(prefix="pv9-"); os.makedirs(SH, exist_ok=True); R = []
def ok(name, cond, info=""): R.append(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  [{info}]"))
if ARG.startswith("http"): BASE = ARG.rstrip("/") + "/"; SITE = None
else:
    SITE = os.path.abspath(ARG); root = tempfile.mkdtemp(prefix="pv9root-"); os.symlink(SITE, os.path.join(root, "speaking-lab-preview"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    # Dec 7, 2026: a threading server. The single-threaded TCPServer let one held-open browser connection stall every other
    # request, so the page sometimes never booted (the intermittent preview_staging / stable_release timeouts).
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    # RC10: served under a non-local host name (mapped to 127.0.0.1 in the test browser only), so the page behaves as on the
    # published preview (SLDuke.reviewOnly and narration's isLocal() are false there), not as a local review copy.
    BASE = f"http://preview.speakinglab.test:{srv.server_address[1]}/speaking-lab-preview/"
ACCESS = json.load(open(os.path.join(SITE, "data/access.json"))) if SITE else None
def ctx(b, lang="en", teacher=False):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": 1440, "height": 900})
    init = "".join(f"localStorage.setItem('slpreview:{k}','{v}');" for k, v in {"speakup-path": "hs", "speakup-level": "hs", "speakup-group": "odd", "speakup-semester": "spring", "speakup-lang": lang, "speakup-welcome-v1": "1"}.items())
    if teacher and ACCESS: init += f"localStorage.setItem('slpreview:speakup-teacher-ok','{ACCESS['teacher']['codeHash']}');"
    c.add_init_script("if(!sessionStorage.getItem('pv9')){" + init + "sessionStorage.setItem('pv9','1');}")
    pg = c.new_page(); pg._errs = []; pg._miss = []; pg._prod = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)[:160]))
    pg.on("response", lambda r: pg._miss.append(r.url) if r.status >= 400 and "/speaking-lab-preview/" in r.url and not r.url.endswith("/data/narration.json") and not r.url.endswith("/data/learn/skills/u1-speaking-way.json") else None)
    # (the Speaking Way overview has no SkillScore bank by design, Option C: skillscore.js reads a 404 as "no gate")
    pg.on("request", lambda r: pg._prod.append(r.url) if "/speaking-lab/" in r.url else None)
    return c, pg
def go(pg, h, wait=".app-view, .sl2, #sl2-main"):
    pg.goto(BASE + "index.html" + h); pg.wait_for_timeout(1200)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--host-resolver-rules=MAP preview.speakinglab.test 127.0.0.1"])
    c, pg = ctx(b)
    go(pg, "#/")
    bar = pg.locator("body").inner_text()
    # Updated Dec 2 (TA5/TA6 tags): candidates are now named preview-u1-taN, so any preview-u1- build tag is accepted.
    ok("development version identifier: DEVELOPMENT PREVIEW + build tag", "DEVELOPMENT PREVIEW" in bar and "preview-u1-" in bar, bar[:200])
    ok("noindex", pg.locator('meta[name="robots"][content*="noindex"]').count() >= 1)
    # date simulation
    go(pg, "?date=2027-01-06#/today"); pg.wait_for_timeout(800)
    # Updated Dec 2 (TA6.2): Today's class meeting shows the date in a small-caps eyebrow ("WEDNESDAY, JANUARY 6"); case-insensitive.
    ok("date simulation: ?date= opens spring meeting 1 (Jan 6)", "january 6" in pg.locator("body").inner_text().lower() or "jan 6" in pg.locator("body").inner_text().lower())
    pg.screenshot(path=os.path.join(SH, "pv9-01-today-jan6.png"))
    routes = [("#/speaking-way", "The Bulldog Speaking Way"), ("#/speaking-way/check", "Pre-Speech"), ("#/speaking-way/poster/use-ai", "Use AI the Right Way"), ("#/speaking-way/poster/your-work", "Do Not Let AI Do the Work"),
              ("#/theory", "Theory"), ("#/concept/u1-symbols-and-meaning", "Symbols"), ("#/concept/u1-speaking-way", "PVLEGS"), ("#/concept/u3-rehearse-revise/card/c07", "PVLEGS"),
              ("#/apply/impromptu", "Impromptu"), ("#/reflect/u1", "Podium"), ("#/calendar", "Calendar"), ("#/achievements", "Achievements"), ("#/extended", "Extended")]
    c.close(); c, pg = ctx(b, teacher=True)
    for h, word in routes:
        go(pg, h); pg.wait_for_timeout(600); t = pg.locator("body").inner_text()
        ok(f"teacher preview {h}: renders ({word})", word.lower() in t.lower(), t[:120].replace("\n", " "))
    # RC10 (Nov 30): Module 1 is approved now (badge "Approved"); a Module 2 lesson is still a draft and must say so.
    go(pg, "#/concept/u2-audience-analysis"); t = pg.locator("body").inner_text()
    # Updated Dec 2: since TA1-24 the status sits in the closed Teacher Instructional Notes panel (teacher view only), so the
    # label is read from the page text, not only what is visible.
    ok("unfinished content is labelled (draft badge on a lesson)", "Draft" in t or "Draft: not yet approved" in (pg.locator("body").text_content() or ""))
    go(pg, "#/concept/u1-symbols-and-meaning")
    pg.screenshot(path=os.path.join(SH, "pv9-02-symbols-draft.png"))
    go(pg, "#/concept/u3-rehearse-revise/card/c07"); pg.screenshot(path=os.path.join(SH, "pv9-03-pvlegs-reference.png"))
    # narration without approved recordings: no player, no audio request, no error
    go(pg, "#/concept/u1-respectful-audience")
    ok("narration: no approved recordings are published, so no player is offered", pg.locator("audio").count() == 0)
    ok("teacher preview: no missing files", not pg._miss, pg._miss[:4]); ok("teacher preview: no page errors", not pg._errs, pg._errs[:3])
    ok("the official student site address is never requested", not pg._prod, pg._prod[:3])
    c.close()
    # student visitor (no teacher code), Spanish
    c, pg = ctx(b, lang="es")
    go(pg, "#/speaking-way")
    # Updated Dec 3: the page says "Próximamente" until speaking-way.json has loaded; wait for the content (up to 10 s)
    # instead of reading it after a fixed 1.2 s.
    try: pg.wait_for_function("document.body.innerText.indexOf('serenidad y presencia') >= 0", timeout=10000)
    except Exception: pass
    t = pg.locator("body").inner_text()
    ok("Spanish: the Speaking Way with the proposed skill names", "serenidad y presencia" in t, t[:120])
    go(pg, "#/concept/u1-transactional-communication"); pg.wait_for_timeout(500)
    ok("student visitor: draft lessons are not opened as if approved (coming soon or locked)", "Próximamente" in pg.locator("body").inner_text() or "bloque" in pg.locator("body").inner_text().lower() or pg.locator(".lr-card, .cm-shell").count() == 0)
    pg.screenshot(path=os.path.join(SH, "pv9-04-student-es.png"))
    ok("student visitor: no missing files", not pg._miss, pg._miss[:4]); ok("student visitor: no page errors", not pg._errs, pg._errs[:3])
    c.close(); b.close()
print("\n".join(R)); print(f"\n{sum(r.startswith('PASS') for r in R)}/{len(R)} passed. Screenshots: {SH}")
sys.exit(1 if any(r.startswith("FAIL") for r in R) else 0)
