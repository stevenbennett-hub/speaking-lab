# Screenshots of class meeting 1 (spring, Jan 6, 2027, high school by default) in a REVIEW BUILD, step by step, by pressing
# the page's own Continue button. Used for the Nov 28 redesign's before/after comparison (works on the old Guided Learning
# and on the redesigned class meeting).
#   python3 tests/tools/meeting-shots.py REVIEW_SITE_DIR OUT_DIR [--w 1440 --h 900] [--theme light|dark] [--lang en|es]
#                                         [--path hs|col] [--max 60] [--tones]
# --tones: TEST FIXTURE ONLY. Puts a generated 1-second tone in place of every Unit 1 narration clip of a COPY of the site
# (and lists them in its manifest as unreviewed), so the Listen controls appear as they do in the review kit once the real
# recordings are downloaded. The tone never enters site/ in the repository.
import sys, os, json, re, subprocess, tempfile, threading, http.server, socketserver, functools, shutil, argparse
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap = argparse.ArgumentParser(); ap.add_argument("site"); ap.add_argument("out")
ap.add_argument("--w", type=int, default=1440); ap.add_argument("--h", type=int, default=900)
ap.add_argument("--theme", default="light"); ap.add_argument("--lang", default="en"); ap.add_argument("--path", default="hs")
ap.add_argument("--max", type=int, default=60); ap.add_argument("--tones", action="store_true"); ap.add_argument("--full", action="store_true")
ap.add_argument("--prefix", default="")
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)
SITE = A.site
if A.tones:
    T = tempfile.mkdtemp(prefix="shots-"); SITE = os.path.join(T, "site"); shutil.copytree(A.site, SITE)
    tone = os.path.join(T, "tone.mp3")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-b:a", "64k", tone], check=True)
    rec = json.load(open(os.path.join(ROOT, "docs/learn/narration/u1-recordings.json"), encoding="utf-8"))["clips"]
    N = json.load(open(os.path.join(SITE, "data/narration.json"), encoding="utf-8"))
    for c in rec:
        d = os.path.join(SITE, c["file"]); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(tone, d)
        N["items"].setdefault(c["id"], {})[c["language"]] = {"present": True, "reviewed": False, "rev": c["rev"], "voice": c["voice"], "model": c["model"], "settings": c["settings"], "chars": c["chars"], "recorded": c["recorded"]}
    json.dump(N, open(os.path.join(SITE, "data/narration.json"), "w", encoding="utf-8"))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=SITE)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_address[1]}/"
NEXT = ".cm-next:not([disabled]), .gl-next, .lr-next"
def slug(t): return re.sub(r"[^a-z0-9]+", "-", (t or "").lower()).strip("-")[:60] or "step"
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={"width": A.w, "height": A.h})
        # Nov 28 fix: the language comes from the Review Hub's own persona (its "Spanish-speaking learner" sets the preview's
    # slpreview: keys); the first ES set was shot in English because the hub's high school persona reset the language.
    c.add_init_script(f"try {{ for (const p of ['', 'slpreview:']) localStorage.setItem(p + 'speakup-theme','{A.theme}'); }} catch (e) {{}}")
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    pg.goto(B + "review.html"); pg.wait_for_selector(".day"); pg.wait_for_timeout(400); pg.click(f'.persona[data-p="{"es" if A.lang == "es" else A.path}"]')
    pg.locator(".day a").first.click(); pg.wait_for_timeout(2500)
    seen = []; n = 0
    while n < A.max:
        n += 1
        h = pg.evaluate("(() => { const a = document.querySelector('#cm-h, #gl-h'), b = document.querySelector('#lr-h'); return [a, b].filter(Boolean).map(e => e.textContent.trim()).join(' - '); })()")
        name = f"{A.prefix}{n:02d}-{slug(h)}.png"
        pg.screenshot(path=os.path.join(A.out, name), full_page=A.full); seen.append(name)
        btn = pg.locator(".cm-next:not([disabled])").first  # the redesigned class meeting (one navigation pair)
        if not btn.count(): btn = pg.locator(".gl-next:visible, .lr-next:visible").first  # before the redesign
        if not btn.count() or not btn.is_visible(): break
        btn.click(); pg.wait_for_timeout(700)
    print(json.dumps({"shots": len(seen), "errors": errs[:3]}))
    b.close()
