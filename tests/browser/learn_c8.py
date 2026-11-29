# Browser checks for C8 (Nov 25, 2026): Extended Learning (five draft x- lessons, optional and independent of the calendar),
# the production artifact (no draft catalog entry, lesson, media or direct route), the authorized short-week protections
# (optional fallbacks, "Also today" recovery) and the read-only Schedule Health report. Drafts appear only on the
# development preview and in teacher view; the student site and the production artifact show none of them.
#   python3 tests/browser/learn_c8.py [screenshot-folder]      starts its own static servers for site/ and the artifact
import json, os, sys, tempfile, threading, subprocess, http.server, functools, socketserver, shutil
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
SITE = os.path.join(ROOT, "site")
SH = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="learn-c8-")
os.makedirs(SH, exist_ok=True)
ACCESS = json.load(open(os.path.join(SITE, "data/access.json")))
TEACHER = ACCESS["teacher"]["codeHash"]
DATES = json.loads(subprocess.run(["node", "--input-type=module", "-e", """
import { keyDates } from './tests/tools/learn-lib.mjs';
console.log(JSON.stringify({ fo: keyDates('fall','odd'), fe: keyDates('fall','even'), so: keyDates('spring','odd'), se: keyDates('spring','even') }));"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
M = json.load(open(os.path.join(SITE, "data/learn/index.json")))
X_IDS = [e["lesson"] for e in sorted(M["extended"]["lessons"], key=lambda e: e["order"])]
LX = {i: json.load(open(os.path.join(SITE, "data/learn", i + ".json"))) for i in X_IDS}
ZOOMABLE = {i: sum(1 for c in L["cards"] if c.get("image") and c["image"].get("kind") in ("diagram", "comparison") and c.get("path") != "col") for i, L in LX.items()}
VISUALS = {i: sum(1 for c in L["cards"] if c.get("image") and c.get("path") != "col") for i, L in LX.items()}

# The production artifact, built by the real filter into a temporary folder.
ART = os.path.join(tempfile.mkdtemp(prefix="c8-art-"), "_site")
subprocess.run(["node", "tests/tools/learn-prod-filter.mjs", "site", ART], cwd=ROOT, check=True, capture_output=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
# Updated Nov 28, 2026 (class meeting redesign): the meeting's card is .cm-card (was .gl-stage), the one Continue is .cm-next,
# and SLGuided.goStage(id) opens a stage's first screen (SLGuided.go now takes a screen index).
def serve(d):
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}/index.html"
BASE, PROD = serve(SITE), serve(ART)
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({str(extra)[:300]})" if extra else ""))

def ctx(b, day, preview=True, lang="en", theme="light", vw=1440, vh=780, group=None, path="hs", teacher=False, fresh=False, base=None, scale=1):
    c = b.new_context(timezone_id="America/Chicago", viewport={"width": vw, "height": vh}, device_scale_factor=scale)
    if preview: c.route("**/data/preview.json", lambda r: r.fulfill(status=200, body='{ "channel": "preview" }', content_type="application/json"))
    pre = "slpreview:" if preview else ""
    init = f"localStorage.setItem('speakup-theme','{theme}');localStorage.setItem('{pre}speakup-theme','{theme}');"
    if not fresh: init += f"localStorage.setItem('{pre}speakup-path','{path}'); localStorage.setItem('{pre}speakup-level','{path}');"
    if group: init += f"localStorage.setItem('{pre}speakup-group','{group}');"
    if lang == "es": init += f"localStorage.setItem('{pre}speakup-lang','es');"
    if teacher: init += f"localStorage.setItem('speakup-teacher-ok','{TEACHER}');"
    c.add_init_script("if(!sessionStorage.getItem('s')){sessionStorage.setItem('s','1');" + init + "}")
    pg = c.new_page(); pg._errs = []; pg._req = []
    pg.on("pageerror", lambda e: pg._errs.append(str(e)))
    pg.on("request", lambda r: pg._req.append(r.url))
    pg.clock.install(time=f"{day}T09:00:00-06:00")
    pg._base = base or BASE
    return c, pg
def go(pg, hash="#/today", wait=".cm-card"):
    pg.goto(pg._base + hash); pg.wait_for_selector("html[data-speakup-ready]", timeout=20000)
    try: pg.wait_for_selector(wait, timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(600)
def shot(pg, name, sel=None, full=False):
    pg.add_style_tag(content="header{position:static!important}")
    (pg.locator(sel).first.screenshot(path=os.path.join(SH, name + ".png")) if sel else pg.screenshot(path=os.path.join(SH, name + ".png"), full_page=full))
def stages(pg): return pg.evaluate("window.SLGuided && SLGuided.state() ? SLGuided.state().stages : null") or []
def to_stage(pg, kind):
    sid = pg.evaluate(f"SLGuided.state().stages.find(s => s === '{kind}' || s.startsWith('{kind}'))")
    pg.evaluate(f"SLGuided.goStage({json.dumps(sid)})"); pg.wait_for_timeout(400)
VIS = """(() => { const i = [...document.querySelectorAll('.lr-card img.lr-img')].find(x => x.offsetParent);
  if (!i) return null; const b = i.getBoundingClientRect(), f = i.closest('figure');
  return { src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, w: Math.round(b.width), h: Math.round(b.height), alt: i.alt,
    zoom: f ? f.querySelectorAll('[data-lr-zoom]').length : 0, text: (document.querySelector('.lr-card .lr-content') || {}).innerText || '' }; })()"""

def walk(pg, scope="#lr-root"):
    """Continue through every card; for each visual: loaded, its text equivalent on the card, Enlarge where designed."""
    seen = []
    for _ in range(20):
        m = pg.evaluate(VIS)
        if m and m["src"] not in [s["src"] for s in seen]:
            if m["zoom"]:
                btn = pg.locator(f"{scope} .lr-card [data-lr-zoom]")
                btn.focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(250)
                m["dialog"] = pg.evaluate("(() => { const d = [...document.querySelectorAll('dialog.lr-zoomdlg')]; return d.length === 1 && d[0].open && d[0].contains(document.activeElement); })()")
                pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
                m["back"] = pg.locator("dialog.lr-zoomdlg").count() == 0 and pg.evaluate("document.activeElement.hasAttribute('data-lr-zoom')")
            seen.append(m)
        nx = pg.locator(".cm-next") if scope == ".cm-card" else pg.locator(f"{scope} .lr-next")
        if not nx.count() or nx.is_disabled(): break
        nx.click(); pg.wait_for_timeout(150)
    return seen

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. A visitor with no class, period, pathway or date choice opens the catalog (development preview: drafts visible).
    for lang, theme in [("en", "light"), ("es", "dark")]:
        c, pg = ctx(b, "2026-11-25", lang=lang, theme=theme, fresh=True); go(pg, "#/extended", ".lx-area")
        items = pg.locator(".lx-item").all_inner_texts(); hrefs = pg.eval_on_selector_all(".lx-link", "a => a.map(x => x.getAttribute('href'))")
        ok(f"catalog ({lang}, {theme}): a first-time visitor (no pathway, group or date) sees the area and five lessons in order", hrefs == [f"#/concept/{i}" for i in X_IDS] and pg.url.endswith("#/extended"), hrefs)
        body = pg.inner_text("#lx-root")
        ok(f"catalog ({lang}): localized area, optional label, no due/grade wording", (("Special Occasion" in body and "Optional · not graded" in body) if lang == "en" else ("ocasiones especiales" in body and "Opcional · sin calificación" in body)) and not any(w in body.lower() for w in ["overdue", " late", "missing", "points"]), body[:200])
        shot(pg, f"c8-01-catalog-{lang}-{theme}", "#lx-root"); c.close()

    # 2. Each lesson (preview), EN and ES: header, chip, visuals load with their text, Enlarge for diagrams/comparisons.
    for lang in ["en", "es"]:
        c, pg = ctx(b, "2026-11-25", lang=lang, fresh=True)
        for i in X_IDS:
            go(pg, f"#/concept/{i}", "#lr-root .lr-card")
            head = pg.inner_text(".lr-head")
            ok(f"{i} ({lang}): opens without a class; header says Extended Learning · Optional; no Today's Concept label", ("Extended Learning · Optional" if lang == "en" else "Aprendizaje ampliado · Opcional").lower() in head.lower() and "today" not in head.lower() and "de hoy" not in head.lower(), head[:120])
            vs = walk(pg)
            # Updated (C10.11, Nov 28): the practice photographs are WebP files shared by both languages (bilingual caption and alt).
            ok(f"{i} ({lang}): {VISUALS[i]} visual(s) load in {lang}; each card also has its full text", len(vs) == VISUALS[i] and all(v["loaded"] and len(v["text"]) > 40 and len(v["alt"]) > 15 for v in vs) and all(v["src"].endswith(f".{lang}.svg") or "occasion-scene" in v["src"] or "/practice-" in v["src"] for v in vs), [(v["src"], v["loaded"], v["w"]) for v in vs])
            z = [v for v in vs if v["zoom"]]
            ok(f"{i} ({lang}): Enlarge on its {ZOOMABLE[i]} diagram/comparison(s) only; one dialog, focus inside, Esc returns focus", len(z) == ZOOMABLE[i] and all(v.get("dialog") and v.get("back") for v in z), [(v["src"].split("/")[-1], v["zoom"], v.get("dialog"), v.get("back")) for v in vs])
        ok(f"no page errors ({lang})", not pg._errs, pg._errs[:2])
        c.close()
    # Screenshots: the scene, a model speech and a comparison, both languages and themes.
    for lang, theme, idx, name in [("en", "light", 0, "c8-02-scene-en-light"), ("es", "dark", 0, "c8-03-scene-es-dark"), ("en", "dark", 2, "c8-04-model-en-dark"), ("es", "light", 2, "c8-05-model-es-light"), ("en", "light", 3, "c8-06-compare-en-light"), ("es", "dark", 3, "c8-07-compare-es-dark")]:
        c, pg = ctx(b, "2026-11-25", lang=lang, theme=theme, fresh=True); go(pg, "#/concept/x-occasion-toast", "#lr-root .lr-card")
        for _ in range(idx): pg.locator("#lr-root .lr-next").click(); pg.wait_for_timeout(150)
        shot(pg, name, "#lr-root"); c.close()

    # 3. 200% zoom on a MacBook window (CSS pixels halved at device scale 2): no sideways scroll, visuals fit, Enlarge works.
    c, pg = ctx(b, "2026-11-25", vw=720, vh=450, scale=2, fresh=True); bad = []
    for i in X_IDS:
        go(pg, f"#/concept/{i}", "#lr-root .lr-card"); vs = walk(pg)
        sw = pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        if not (sw and all(v["loaded"] and v["w"] <= 720 and v["w"] >= (200 if "/practice-" in v["src"] else 300) for v in vs) and all(v.get("back") for v in vs if v["zoom"])): bad.append((i, sw, [(v["w"], v["zoom"]) for v in vs]))
    # Updated (C10.11, Nov 28): the C10.11 practice photographs (no text in the picture) follow the site's inline height cap,
    # about 264 px wide at 200% zoom on a MacBook window; the 300 px readability floor stays for C8's text visuals.
    ok("200% zoom: every lesson fits the width, visuals stay readable (300–720 px; photographs ≥ 200 px) and Enlarge still opens and returns focus", not bad, bad)
    go(pg, "#/concept/x-occasion-awards", "#lr-root"); pg.locator("#lr-root .lr-dot[data-lr-go='2']").click(); pg.wait_for_timeout(250)
    shot(pg, "c8-08-zoom200-awards-model"); c.close()

    # 4. Print: every visual, loaded, no Enlarge button; one PDF kept.
    c, pg = ctx(b, "2026-11-25", fresh=True); bad = []
    for i in X_IDS:
        pg.emulate_media(media="screen"); go(pg, f"#/concept/{i}/print", ".lr-print"); pg.emulate_media(media="print")
        pr = pg.evaluate("(() => { const im = [...document.querySelectorAll('.lr-print img.lr-img')]; return { n: im.length, loaded: im.every(i => i.complete && i.naturalWidth > 0), zoom: [...document.querySelectorAll('[data-lr-zoom]')].filter(e => e.offsetParent).length, eyebrow: !!document.querySelector('.lr-print .lr-chip.is-ext') }; })()")
        all_vis = sum(1 for cc in LX[i]["cards"] if cc.get("image"))
        if not (pr["n"] == all_vis and pr["loaded"] and pr["zoom"] == 0 and pr["eyebrow"]): bad.append((i, pr))
        if i == "x-occasion-awards": pg.pdf(path=os.path.join(SH, "c8-print-x-occasion-awards.pdf"), format="Letter")
    ok("print: all five lessons print every visual (college pathway cards included), loaded, no Enlarge button, Optional chip", not bad, bad)
    c.close()

    # 5. Progress: a fixed <id>@extended record in the existing practice record; nothing else stored; same-site requests only.
    c, pg = ctx(b, "2026-11-25", fresh=True); go(pg, "#/concept/x-occasion-toast", "#lr-root .lr-card")
    for _ in range(12):
        nx = pg.locator("#lr-root .lr-next")
        if not nx.count(): break
        nx.click(); pg.wait_for_timeout(120)
    rec = pg.evaluate("JSON.parse(localStorage.getItem('speakup-learn-v1') || 'null')")  # the preview prefixes slpreview: itself
    keys = sorted(pg.evaluate("Object.keys(localStorage)"))
    ok("progress: one fixed record x-occasion-toast@extended (viewed and finished dates, no answers, no calendar key)", rec and list(rec["placements"].keys()) == ["x-occasion-toast@extended"] and rec["placements"]["x-occasion-toast@extended"].get("finished") and "sel" not in json.dumps(rec), rec)
    ok("progress: no new storage key (only the existing preview keys)", all(k.startswith("slpreview:speakup-") or k == "speakup-theme" for k in keys) and not any("extended" in k for k in keys), keys)
    ok("no request leaves the site", all(u.startswith(BASE.rsplit("/", 1)[0]) or u.startswith("data:") for u in pg._req), [u for u in pg._req if not u.startswith(BASE.rsplit("/", 1)[0])][:3])
    c.close()

    # 6. Course separation and entry points: Learning Labs card; the Reflect step's "Finished early?" link; never a stage or task.
    c, pg = ctx(b, DATES["fe"]["w13d1"], group="even"); go(pg)
    st = stages(pg)
    ok("Today's Lesson (fall even, Nov 10): no x- lesson among the steps", st and not any("x-" in s for s in st), st)
    to_stage(pg, "reflect"); txt = pg.inner_text(".cm-card")
    ok("Reflect step: an optional 'Finished early? Explore Extended Learning' link", "Finished early?" in txt and pg.locator(".cm-card a[href='#/extended']").count() == 1, txt[-200:])
    ck = pg.evaluate("window.SLChecklist && SLChecklist.lessonSummary ? JSON.stringify(SLChecklist.lessonSummary('%s', { guided: true })) : ''" % DATES["fe"]["w13d1"])
    ok("checklist: no Extended Learning task", "x-occasion" not in (ck or "") and "extended" not in (ck or "").lower(), (ck or "")[:200])
    shot(pg, "c8-09-finished-early", ".cm-card")
    go(pg, "#/labs", ".app-labs"); pg.wait_for_timeout(500)
    ok("Learning Labs: an 'Extended Learning · Optional' card linking to #/extended", pg.locator(".app-ext a[href='#/extended']").count() == 1, pg.locator(".app-ext").all_inner_texts())
    shot(pg, "c8-10-labs-card", ".app-ext"); c.close()

    # 7. The student site (not the preview, no teacher code): no draft catalog entry, card or lesson.
    c, pg = ctx(b, "2026-11-25", preview=False, fresh=True); go(pg, "#/extended", "#lx-root .sl2-card")
    ok("student site: the catalog says nothing is available yet (all five are drafts)", pg.locator(".lx-item").count() == 0 and "Nothing here yet" in pg.inner_text("#lx-root"))
    go(pg, "#/concept/x-occasion-toast", "#lr-root .lr-msg")
    ok("student site: a draft lesson's direct link says Coming soon, with no card content", "Coming soon" in pg.inner_text("#sl2-main") and pg.locator(".lr-card").count() == 0)
    go(pg, "#/labs", ".app-labs"); ok("student site: no Extended Learning card in Learning Labs", pg.locator(".app-ext").count() == 0)
    c.close()

    # 8. The production artifact (built by the real filter): nothing of the drafts, even by direct URL.
    c, pg = ctx(b, "2026-11-25", preview=False, fresh=True, base=PROD); go(pg, "#/extended", "#lx-root .sl2-card")
    ok("production artifact: empty catalog", pg.locator(".lx-item").count() == 0)
    go(pg, "#/concept/x-occasion-farewell", "#lr-root .lr-msg")
    ok("production artifact: the draft's direct route shows Coming soon", "Coming soon" in pg.inner_text("#sl2-main") and pg.locator(".lr-card").count() == 0)
    st = pg.evaluate("Promise.all(['data/learn/x-occasion-farewell.json', 'media/learn/x-occasion-farewell/occasion-scene.svg'].map(u => fetch(u).then(r => r.status)))")
    man = pg.evaluate("fetch('data/learn/index.json').then(r => r.json())")
    ok("production artifact: the lesson file and its media are absent (404); the manifest has no extended section", st == [404, 404] and "extended" not in man, (st, list(man.keys())))
    c.close()

    # 9. Short-week protection (authorized): optional fallbacks only for the folded group; recovery notes; nothing required.
    c, pg = ctx(b, DATES["so"]["w07d1"], group="odd"); go(pg)
    st = stages(pg); fb = [s for s in st if "u3-challenges-legacy@w06d4" in s or "u3-true-stories@w06d5" in s]
    ok("spring odd Wed Feb 17: the two folded Unit 3 lessons are offered (same placement ids)", len(fb) == 2, st)
    to_stage(pg, "concept:u3-challenges-legacy@w06d4"); t = pg.inner_text(".cm-main")  # Updated Nov 28: the description is in the screen's heading
    ok("spring odd Feb 17: the fallback step says Optional, from a short week", "Optional, from a short week" in t, t[:200])
    oc = pg.evaluate("SLGuided.state().stages.filter(s => s === 'objcheck').length")
    tm = pg.evaluate("(() => { const s = SLLearn.core.stages; return null; })()")
    shot(pg, "c8-11-fallback-spring-odd", ".cm-card"); c.close()
    c, pg = ctx(b, DATES["se"]["w07d1"], group="even"); go(pg)
    ok("spring even (meets w06d4/w06d5 on their own day): no fallback steps in its w07d1 class", not [s for s in stages(pg) if "@w06d" in s], stages(pg)); c.close()
    c, pg = ctx(b, DATES["fo"]["w05d4"], group="odd"); go(pg, "#/today", ".cm-card"); to_stage(pg, "agenda"); t = pg.inner_text(".cm-card")
    ok("fall odd Wed Sep 16: the agenda adds 'Also today (short week): Research work day' (twice: w04d4 and w04d5)", t.count("Also today (short week)") == 2 and "Source check with the teacher" in t, t[:400])
    shot(pg, "c8-12-recovery-fall-odd", ".cm-card"); c.close()
    c, pg = ctx(b, DATES["fe"]["w05d4"], group="even"); go(pg); to_stage(pg, "agenda")
    ok("fall even (no fold): no recovery note", "Also today" not in pg.inner_text(".cm-card")); c.close()
    c, pg = ctx(b, DATES["fo"]["w09d5"], group="odd"); go(pg)
    ok("fall odd HS Thu Oct 15: the folded demo rehearsal lesson is offered as optional review", any("u4-demo-rehearsal@w10d1" in s for s in stages(pg)), stages(pg)); c.close()

    # 10. Schedule Health (teacher view, read-only) and the Lesson Manager fields.
    c, pg = ctx(b, "2026-11-25", preview=False, teacher=True, group="odd"); go(pg, "#/teacher/health", "#tm-health .sh-combo")
    before = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]))")
    body = pg.inner_text("#tm-health")
    ok("Schedule health: all eight semester × group × pathway sections with the six parts and recommendations", pg.locator(".sh-combo").count() == 8 and all(x in body for x in ["Folded planned days", "Missed checkpoints", "Presentation opportunities", "Concept lessons not met", "Potential recovery dates", "Heavy classes", "Recommendations (not applied)"]), body[:200])
    ok("Schedule health: the known findings (Sep 16 recovery, Feb 17 and Oct 15 fallbacks, Oct 26 and Apr 6 makeups, 49/58 heavy class)", all(x in body for x in ["2026-09-16", "2027-02-17", "2026-10-15", "2026-10-26", "2027-04-06", "49 / 90", "58 / 90"]), body[:300])
    after = pg.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]))")
    ok("Schedule health: read-only (nothing stored or changed)", before == after)
    pg.wait_for_selector("#tm-health .sh-combo", timeout=15000); shot(pg, "c8-13-schedule-health", "#tm-health .sh-combo", False)
    pg.screenshot(path=os.path.join(SH, "c8-13b-schedule-health-page.png"), full_page=False)
    go(pg, "#/teacher/day/w04d4", ".tm-kind")
    ok("Lesson Manager w04d4: kind 'essential' and fall odd recovery w05d4 shown for editing", pg.eval_on_selector("#f-kind", "e => e.value") == "essential" and pg.eval_on_selector("[data-tm-rec='fall odd']", "e => e.value") == "w05d4")
    shot(pg, "c8-14-lesson-manager-kind", ".tm-kind"); c.close()
    b.close()

shutil.rmtree(os.path.dirname(ART), ignore_errors=True)
print("\n".join(R))
n = sum(1 for r in R if r.startswith("PASS"))
print(f"\n{n}/{len(R)} passed. Screenshots: {SH}")
sys.exit(0 if n == len(R) else 1)
