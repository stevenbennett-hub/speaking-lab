# Browser checks for C9.1 (Nov 26, 2026): the five corrected bilingual Unit 1 infographics (per-language SVG, Enlarge,
# short alt, folded text version, caption; embedded photos render) and the seven draft Unit 3 editorial illustrations
# (hero first, caption on fictional historical material), in English and Spanish, light and dark, at a MacBook Air size,
# at 200% zoom and in print; the production artifact leaves the drafts out. Screenshots for Mr. Bennett's review.
#   python3 tests/browser/learn_c91.py [screenshot-folder]      starts its own static servers
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c91-")
os.makedirs(SH, exist_ok=True)
U1 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c91-unit1-placements.json")))["placements"]
U3 = json.load(open(os.path.join(ROOT, "docs/learn/visuals/c91-unit3-placements.json")))["placements"]
# Updated (C10.7): the seven Unit 3 illustrations were replaced by C10.7 cinematic openings (c107-unit3-placements.json);
# a superseded row is checked against its replacement (file, alt text, caption), under the same rules (hero first, 16:9,
# caption on historical-looking material, prints, never deployed). The originals are archived (tests/learn-c91.test.mjs).
_N = {r["previous_image"]["src"]: r["new_image"] for r in json.load(open(os.path.join(ROOT, "docs/learn/visuals/c107-unit3-placements.json")))["placements"] if r.get("previous_image")}
# Updated (C10.7R, Nov 27): two of those C10.7 openings were replaced in turn by C10.7R; follow the chain to the current image.
_R = {r["previous_image"]["src"]: r["new_image"] for r in json.load(open(os.path.join(ROOT, "docs/learn/visuals/c107r-unit3-placements.json")))["placements"] if r.get("previous_image") and not r.get("review_gate")}
_N = {k: _R.get(v["src"], v) for k, v in _N.items()}
U3 = [dict(r, file=_N[r["file"]]["src"], alt=_N[r["file"]]["alt"], caption=_N[r["file"]]["caption"]) if r.get("superseded") else r for r in U3]
TMP = tempfile.mkdtemp(prefix="c91-")
ART = os.path.join(TMP, "_site"); subprocess.run(["node", "tests/tools/learn-prod-filter.mjs", "site", ART], cwd=ROOT, check=True, capture_output=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve(d):
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}"
BASE, PROD = serve(SITE), serve(ART)
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({str(extra)[:300]})" if extra else ""))

def ctx(b, lang="en", theme="light", vw=1440, vh=900):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh})
    c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    init = f"localStorage.setItem('speakup-theme','{theme}');localStorage.setItem('slpreview:speakup-theme','{theme}');localStorage.setItem('slpreview:speakup-path','hs');localStorage.setItem('slpreview:speakup-level','hs');"
    if lang == "es": init += "localStorage.setItem('slpreview:speakup-lang','es');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.clock.install(time="2026-11-26T09:00:00-06:00")
    return c, pg
def go(pg, hash, wait="#lr-root .lr-card"):
    pg.goto(BASE + "/index.html" + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(wait, timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(400)
def to_card(pg, card):
    btn = pg.locator(f"#lr-root .lr-dot[data-lr-go='{int(card[1:]) - 1}']")
    if btn.count(): btn.click(); pg.wait_for_timeout(300)
    try: pg.wait_for_function("(() => { const i = document.querySelector('.lr-card img.lr-img'); return !i || (i.complete && i.naturalWidth > 0); })()", timeout=6000)
    except Exception: pass
def shot(pg, name, sel="#lr-root .lr-card"):
    pg.add_style_tag(content="header{position:static!important}")
    try: pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png"))
    except Exception: pg.screenshot(path=os.path.join(SH, name + ".png"))
FIG = """(() => { const card = document.querySelector('#lr-root .lr-card'); const f = card && card.querySelector('figure'), i = f && f.querySelector('img.lr-img');
  if (!i) return { none: true }; const b = i.getBoundingClientRect(), h = card.querySelector('h2'), t = f.querySelector('details.lr-figtext');
  return { src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, w: Math.round(b.width), h: Math.round(b.height), alt: i.alt, first: !!(h && (f.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)),
    zoom: f.querySelectorAll('[data-lr-zoom]').length, cap: (f.querySelector('.lr-cap') || {}).innerText || '', text: t ? { sum: t.querySelector('summary').innerText, open: t.open, body: t.querySelector('p').innerText, lang: t.querySelector('p').getAttribute('lang') } : null,
    hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; })()"""
# Whether the embedded photo inside an SVG actually paints: draw the image to a canvas and sample the photo area.
PHOTO = """(async src => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = 400; c.height = 225;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, 400, 225); const d = x.getImageData(20, 70, 140, 110).data; const seen = new Set();
  for (let k = 0; k < d.length; k += 4 * 37) seen.add((d[k] >> 4) + ',' + (d[k + 1] >> 4) + ',' + (d[k + 2] >> 4)); return seen.size; })"""

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. Unit 1 infographics, EN and ES, light and dark.
    for lang in ("en", "es"):
        for theme in ("light", "dark"):
            c, pg = ctx(b, lang, theme); bad = []
            for r in U1:
                go(pg, f"#/concept/{r['lesson']}"); to_card(pg, r["card"]); m = pg.evaluate(FIG) or {}
                good = m.get("loaded") and m["src"] == r["src"][lang] and m["alt"] == r["alt"][lang] and m["zoom"] == 1 and not m["hscroll"] and m["w"] >= 700 \
                    and r["caption"][lang] in m["cap"] and m["text"] and m["text"]["open"] is False and m["text"]["lang"] in (None, lang) \
                    and m["text"]["sum"] == ("Text version of this graphic" if lang == "en" else "Versión en texto de este gráfico")
                if not good: bad.append((r["lesson"], r["card"], m))
                shot(pg, f"c91-u1-{r['lesson']}-{r['card']}-{lang}-{theme}")
            ok(f"Unit 1 infographics ({lang}, {theme}): the {lang.upper()} file, short alt, caption, Enlarge, folded text version, large enough, no sideways scroll", not bad, bad[:2])
            ok(f"no page errors ({lang}, {theme})", not pg._errs, pg._errs[:2]); c.close()

    # 2. The text version opens with the full text; Enlarge opens the same file; embedded photos paint.
    c, pg = ctx(b); r = U1[1]  # speech anxiety (embedded photo)
    go(pg, f"#/concept/{r['lesson']}"); to_card(pg, r["card"])
    pg.locator("#lr-root .lr-card details.lr-figtext summary").click(); pg.wait_for_timeout(200)
    t = pg.evaluate(FIG)["text"]
    ok("text version: one click opens the full text (screen readers get it after the short alt)", t["open"] and t["body"] == r["text"]["en"], t)
    sm = pg.evaluate("(() => { const s = document.querySelector('#lr-root details.lr-figtext summary').getBoundingClientRect(); return s.height; })()")
    ok("text version: the summary is a 44 px target", sm >= 44, sm)
    shot(pg, "c91-u1-speech-anxiety-text-version-open-en")
    pg.locator("#lr-root .lr-card [data-lr-zoom]").click(); pg.wait_for_timeout(400)
    z = pg.evaluate("(() => { const d = document.querySelector('dialog.lr-zoomdlg'); if (!d) return null; const i = d.querySelector('img'); return { open: d.open, src: i.getAttribute('src'), w: Math.round(i.getBoundingClientRect().width), loaded: i.complete && i.naturalWidth > 0 }; })()")
    ok("Enlarge: opens the infographic in the dialog, larger than on the card", z and z["open"] and z["loaded"] and z["src"].endswith(r["src"]["en"]) and z["w"] > 900, z)
    pg.screenshot(path=os.path.join(SH, "c91-u1-enlarge-dialog-en.png")); pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    ok("Enlarge: Esc closes and returns focus to the button", pg.locator("dialog.lr-zoomdlg").count() == 0 and pg.evaluate("document.activeElement.hasAttribute('data-lr-zoom')"))
    painted = {f: pg.evaluate(PHOTO, BASE + "/" + f) for f in ["media/learn/u1-speech-anxiety/c91-03-speech-anxiety.en.svg", "media/learn/u1-delivery-fundamentals/c91-04-strong-delivery.es.svg", "media/learn/u1-keyword-rehearsal/c91-02-keyword-rehearsal.en.svg"]}
    vals = list(painted.values())
    ok("embedded photos paint inside the SVG as an <img> (many colors in the photo area; a flat drawing has few)", vals[0] > 25 and vals[1] > 25 and vals[2] < vals[0], painted)
    c.close()

    # 3. Unit 3 illustrations, EN and ES, light and dark: hero first, large, caption on fictional historical material.
    for lang in ("en", "es"):
        for theme in ("light", "dark"):
            c, pg = ctx(b, lang, theme); bad = []
            for r in U3:
                go(pg, f"#/concept/{r['lesson']}"); to_card(pg, r["card"]); m = pg.evaluate(FIG) or {}
                good = m.get("loaded") and m["src"] == r["file"] and m["alt"] == r["alt"][lang] and m["first"] and m["zoom"] == 0 and m["w"] >= 700 and not m["hscroll"] \
                    and abs(m["w"] / m["h"] - 16 / 9) < 0.02 and ((r["caption"][lang] in m["cap"]) if r.get("caption") else True)
                if not good: bad.append((r["lesson"], m))
                shot(pg, f"c91-u3-{r['lesson']}-{lang}-{theme}")
            ok(f"Unit 3 illustrations ({lang}, {theme}): hero first at 16:9, alt, captions on fictional historical material, no Enlarge, no sideways scroll", not bad, bad[:2])
            ok(f"no page errors Unit 3 ({lang}, {theme})", not pg._errs, pg._errs[:2]); c.close()

    # 4. 200% zoom (1440 × 900 at 200%): the infographic and its text version fit; Unit 3 hero fits.
    c, pg = ctx(b, vw=720, vh=450); bad = []
    for r in U1 + [dict(x, src=None) for x in U3[:2]]:
        go(pg, f"#/concept/{r['lesson']}"); to_card(pg, r["card"]); m = pg.evaluate(FIG) or {}
        if not (m.get("loaded") and not m["hscroll"] and m["w"] <= 720): bad.append((r["lesson"], m))
    ok("200% zoom: every new picture fits the width with no sideways scroll", not bad, bad[:2])
    go(pg, f"#/concept/{U1[3]['lesson']}"); to_card(pg, U1[3]["card"]); shot(pg, "c91-u1-delivery-zoom200-en")
    pg.locator("#lr-root .lr-card details.lr-figtext summary").click(); pg.wait_for_timeout(200)
    ok("200% zoom: the text version opens and wraps (no sideways scroll)", pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")); c.close()

    # 5. Print: the infographic prints in the reader's language (no Enlarge, no text-version box); Unit 3 heroes print.
    c, pg = ctx(b); bad = []
    for r in U1 + U3:
        pg.emulate_media(media="screen"); go(pg, f"#/concept/{r['lesson']}/print", ".lr-print"); pg.emulate_media(media="print")
        m = pg.evaluate("""(() => { const im = [...document.querySelectorAll('.lr-print img.lr-img')]; return { n: im.length, ok: im.every(i => i.complete && i.naturalWidth > 0),
          srcs: im.map(i => i.getAttribute('src')), zoom: [...document.querySelectorAll('[data-lr-zoom]')].filter(e => e.offsetParent).length,
          text: [...document.querySelectorAll('.lr-figtext')].filter(e => e.offsetParent).length }; })()""")
        want = r["src"]["en"] if isinstance(r.get("src"), dict) else r["file"]
        if not (m["ok"] and want in m["srcs"] and m["zoom"] == 0 and m["text"] == 0): bad.append((r["lesson"], m))
    ok("print: every placed picture prints (the English file for English), with no Enlarge button or text-version box", not bad, bad[:2])
    pg.emulate_media(media="screen"); go(pg, f"#/concept/{U1[3]['lesson']}/print", ".lr-print"); pg.emulate_media(media="print")
    pg.pdf(path=os.path.join(SH, "c91-print-u1-delivery-fundamentals.pdf"), format="Letter"); c.close()

    # 6. Production: draft lessons and their new pictures are left out of the deploy artifact.
    c, pg = ctx(b)
    codes = [pg.request.get(PROD + "/" + f).status for f in [U1[0]["src"]["en"], U1[0]["src"]["es"], U3[0]["file"]]]
    ok("production artifact: the draft pictures are not deployed (404)", all(x == 404 for x in codes), codes); c.close()
    b.close()

print("\n".join(R)); fails = [r for r in R if r.startswith("FAIL")]
print(f"\n{len(R) - len(fails)}/{len(R)} passed. Screenshots: {SH}"); sys.exit(1 if fails else 0)
