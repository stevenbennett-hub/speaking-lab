# Print checks for the Instructor Playbook (local only; serve site/ on port 8768 first, or set SL_BASE).
#   python3 tests/browser/print_plans.py
# Quick Teach prints on one Letter page and the concise substitute plan on at most two, for every Unit 1 meeting of
# both block groups (fall 2026).
import os, sys
from playwright.sync_api import sync_playwright
BASE = os.environ.get("SL_BASE", "http://localhost:8768/index.html")
TEACHER = "4f676b5a"  # the public teacher-view code hash in site/data/access.json (a classroom deterrent, not a secret)
DATES = {"odd": ["2026-08-13", "2026-08-17", "2026-08-19", "2026-08-20", "2026-08-24", "2026-08-27"],
         "even": ["2026-08-14", "2026-08-18", "2026-08-21", "2026-08-25", "2026-08-26", "2026-08-28"]}
R = []
def ok(name, cond, extra=""): R.append(("PASS" if cond else "FAIL") + f"  {name}" + (f"  ({extra})" if extra else ""))
def pages(pdf): return pdf.count(b"/Type /Page") - pdf.count(b"/Type /Pages")
with sync_playwright() as p:
    b = p.chromium.launch()
    for g, ds in DATES.items():
        c = b.new_context(timezone_id="America/Chicago")
        c.add_init_script(f"localStorage.setItem('speakup-path','hs'); localStorage.setItem('speakup-group','{g}'); localStorage.setItem('speakup-teacher-ok','{TEACHER}');")
        pg = c.new_page(); pg.clock.install(time="2026-08-10T09:30:00-05:00")
        for kind, limit in (("quick", 1), ("sub", 2)):
            for d in ds:
                pg.goto(f"{BASE}#/teacher/print/{kind}/{d}"); pg.wait_for_selector("html[data-speakup-ready]"); pg.wait_for_timeout(600)
                pg.emulate_media(media="print"); n = pages(pg.pdf(format="Letter", print_background=False)); pg.emulate_media(media="screen")
                ok(f"{'Quick Teach' if kind == 'quick' else 'Substitute plan'} {g} {d}: at most {limit} page(s)", n <= limit, f"{n}")
        c.close()
    b.close()
print("\n".join(R)); f = [r for r in R if r.startswith("FAIL")]
print(f"\n{len(R) - len(f)}/{len(R)} passed"); sys.exit(1 if f else 0)
