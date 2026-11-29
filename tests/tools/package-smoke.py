# C10.4: browser smoke test of an extracted package's site/ (called by package-check.sh). Serves the folder, opens the
# entrance, Today, a Unit 1 concept lesson, Beyond the Podium and the classic labs as a preview, and fails on any 404,
# failed request or page error.
import sys, os, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright
SITE = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Q, directory=SITE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"
bad, n = [], 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for route, setup in [("index.html", ""), ("index.html#/today", "hs"), ("index.html#/concept/u1-speech-anxiety", "hs"),
                         ("index.html#/concept/u1-communication-barriers", "es"), ("index.html#/btp", "hs"), ("index.html#/", "hs")]:
        c = b.new_context(); c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{"channel":"preview"}', content_type="application/json"))
        if setup:
            js = "localStorage.setItem('slpreview:speakup-path','hs');localStorage.setItem('slpreview:speakup-level','hs');localStorage.setItem('slpreview:speakup-group','odd');"
            if setup == "es": js += "localStorage.setItem('slpreview:speakup-lang','es');"
            c.add_init_script(js)
        pg = c.new_page()
        pg.on("response", lambda r: bad.append(f"{r.status} {r.url}") if r.status >= 400 and not r.url.endswith("preview.json") else None)
        pg.on("requestfailed", lambda r: bad.append(f"failed {r.url}") if r.url.startswith(BASE) else None)
        pg.on("pageerror", lambda e, rt=route: bad.append(f"page error on {rt}: {e}"))
        pg.goto(BASE + route); pg.wait_for_timeout(2500)
        imgs = pg.evaluate("[...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src.startsWith(location.origin)).map(i => i.src)")
        bad += [f"broken image {u}" for u in imgs]; n += 1
        c.close()
    b.close()
srv.shutdown()
print(f"{n} pages opened; problems: {len(bad)}")
for x in sorted(set(bad)): print("  " + x)
sys.exit(1 if bad else 0)
