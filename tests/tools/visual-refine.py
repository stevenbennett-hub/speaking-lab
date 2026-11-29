#!/usr/bin/env python3
"""One-time refinement of ChatGPT's Unit 3-6 instructional SVGs, as Mr. Bennett directed (C4/C5 review, Nov 25, 2026).

Preserves each diagram's content, layout, colors and connectors. It only:
  1. removes the interchangeable person / speech-bubble / document icons from numbered step sequences (the numbers already
     carry the order; the icons meant different things in different diagrams), moving that box's text up to close the gap;
  2. gives two cards a meaningful symbol (presentation-aids "Find" = magnifier, "Check" = check mark; plan-process
     "Manageable" = a clock instead of a document);
  3. re-wraps multi-line labels so lines break between phrases (balanced lines, no single-word last line when avoidable),
     measured with the real font (DejaVu Sans), and raises 22-23 px descriptions to 24 px where the box allows;
  4. raises 16-17 px labels inside miniature slides and cards to the largest size (up to 20 px) that fits;
  5. moves two narrative-arc labels off the line (u5-narrative-arc concept-1).
Then: regenerate the hash manifests (docs/learn/visuals/u3..u6-visual-integrity.sha256).
    python3 tests/tools/visual-refine.py [--dry]     prints every change; --dry writes nothing
"""
import glob, os, re, sys
from PIL import ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
FONTS = {"400": "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "600": "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
         "700": "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"}
_fc = {}
def width(text, size, weight="400"):
    key = (size, weight)
    if key not in _fc: _fc[key] = ImageFont.truetype(FONTS.get(str(weight), FONTS["400"]), int(round(float(size))))
    return _fc[key].getlength(text) * float(size) / int(round(float(size)))

TAG = re.compile(r"<(text|rect|circle|path|polyline|line|ellipse)\b([^>]*?)(/?)>(?:([^<]*)</text>)?")
ATTR = re.compile(r'([\w-]+)="([^"]*)"')
def attrs(s): return dict(ATTR.findall(s))
def setattr_(tag, name, val):
    return re.sub(r'\b%s="[^"]*"' % re.escape(name), '%s="%s"' % (name, val), tag, count=1) if re.search(r'\b%s="' % re.escape(name), tag) else tag.replace("<text ", '<text %s="%s" ' % (name, val), 1)

def rects(svg):
    out = []
    for m in re.finditer(r"<rect\b([^>]*)/?>", svg):
        a = attrs(m.group(1))
        if "x" in a and "width" in a and float(a["width"]) < 880:
            out.append((float(a["x"]), float(a["y"]), float(a["width"]), float(a["height"])))
    return out
def container(rs, x, y, anchor):
    c = [r for r in rs if r[0] - 2 <= x <= r[0] + r[2] + 2 and r[1] - 2 <= y - 6 <= r[1] + r[3] + 2]
    return min(c, key=lambda r: r[2] * r[3]) if c else None

FUNC = set("a an the to of and or for in on at by with as from that is are your my our its their this el la los las un una unos unas de del al a y o en con por para que se su sus mi mis tu tus lo le".split())
def brk(prev, nxt, maxw):
    """Cost of a line break between prev and nxt: break after a sentence or clause, never after a little word."""
    if prev[-1] in ".;:!?": return -0.6 * maxw ** 2
    if prev[-1] == "," or prev in ("→", "+", "•", "—"): return -0.1 * maxw ** 2
    if prev.lower().strip("¿¡") in FUNC or prev[0] in "¿¡": return 0.6 * maxw ** 2
    return 0

def balanced(words, size, weight, maxw):
    """Fewest lines that fit; among those, the most even line widths (no orphan last word if avoidable)."""
    n = len(words)
    W = lambda i, j: width(" ".join(words[i:j]), size, weight)
    if any(width(w, size, weight) > maxw for w in words): return None
    # fewest lines (greedy)
    lines, cur = 1, words[0]
    for w in words[1:]:
        if width(cur + " " + w, size, weight) <= maxw: cur += " " + w
        else: lines += 1; cur = w
    best = {}
    def go(i, k):
        if (i, k) in best: return best[(i, k)]
        if k == 1:
            w = W(i, n); r = ((maxw - w) ** 2, [words[i:]]) if w <= maxw else (float("inf"), None)
        else:
            r = (float("inf"), None)
            for j in range(i + 1, n - k + 2):
                w = W(i, j)
                if w > maxw: break
                sub = go(j, k - 1)
                if sub[1] is None: continue
                pen = (maxw - w) ** 2 + sub[0] + brk(words[j - 1], words[j], maxw) + (0.3 * maxw ** 2 if k == 2 and n - j == 1 else 0)
                if pen < r[0]: r = (pen, [words[i:j]] + sub[1])
        best[(i, k)] = r; return r
    res = go(0, lines)[1]
    return [" ".join(l) for l in res] if res else None

def refine(path, log):
    svg = open(path, encoding="utf-8").read(); orig = svg
    rel = path.split("site/media/learn/")[1]; lesson = rel.split("/")[0]; base = rel.split("/")[1]
    unit = lesson[:2]
    rs = rects(svg)
    # ---- 1-2: icons (Units 3-4 style) ----
    STEP_TRIOS = {"u3-challenges-legacy/concept-1", "u3-informative-foundations/concept-2", "u3-rehearse-revise/concept-1",
                  "u3-roots-achievements/concept-1", "u4-concrete-directions/concept-2", "u4-demo-rehearsal/concept-1"}
    key = lesson + "/" + base.split(".")[0]
    if key == "u3-presentation-aids/concept-2":
        chk = re.search(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="25" fill="none" stroke="(#[0-9A-Fa-f]+)" stroke-width="4"/><path d="M[\d.]+ [\d.]+ l9 10 19 -22"[^>]*/>', svg)
        mag = re.search(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="19" fill="none" stroke="(#[0-9A-Fa-f]+)" stroke-width="5"/><path d="M[\d.]+ [\d.]+ l18 18"[^>]*/>', svg)
        if chk and mag and float(chk.group(1)) < float(mag.group(1)):  # only while the check mark is still on Find (left)
            (cx1, cy1, c1), (cx2, cy2, c2) = chk.groups(), mag.groups()
            new_mag = f'<circle cx="{float(cx1)-6:.1f}" cy="{float(cy1)-6:.0f}" r="19" fill="none" stroke="{c1}" stroke-width="5"/><path d="M{float(cx1)+8:.1f} {float(cy1)+8:.0f} l18 18" stroke="{c1}" stroke-width="6" stroke-linecap="round"/>'
            new_chk = f'<circle cx="{float(cx2)+6:.1f}" cy="{float(cy2)+6:.0f}" r="25" fill="none" stroke="{c2}" stroke-width="4"/><path d="M{float(cx2)-7:.1f} {float(cy2)+6:.0f} l9 10 19 -22" stroke="{c2}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            svg = svg.replace(chk.group(0), "\0A", 1).replace(mag.group(0), "\0B", 1).replace("\0A", new_mag).replace("\0B", new_chk)
            log.append(f"{rel}: Find now shows a magnifier and Check a check mark (they were swapped)")
    if key == "u4-plan-process/concept-1":
        doc = re.search(r'<path d="M([\d.]+) ([\d.]+) h29 l13 13 v41 h-42 z M[^"]*" fill="none" stroke="(#[0-9A-Fa-f]+)"[^>]*/>', svg)
        if doc:
            x, y, c = float(doc.group(1)), float(doc.group(2)), doc.group(3); cx, cy = x + 21, y + 27
            clock = f'<circle cx="{cx:.1f}" cy="{cy:.0f}" r="24" fill="none" stroke="{c}" stroke-width="4"/><path d="M{cx:.1f} {cy-14:.0f} V{cy:.0f} L{cx+11:.1f} {cy+8:.0f}" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
            svg = svg.replace(doc.group(0), clock, 1); log.append(f"{rel}: Manageable now shows a clock (fits the time) instead of a document")
    # ---- 5: narrative arc labels off the line ----
    if key == "u5-narrative-arc/concept-1":
        # node 4 at (700,160): label above the node; node 5 at (900,335): label below-left of the node
        t4 = [m for m in re.finditer(r'<text x="700" y="(230|270)"[^>]*>[^<]*</text>', svg)]
        if t4:
            words = " ".join(re.search(r'>([^<]*)<', m.group(0)).group(1) for m in t4)
            tmpl = t4[0].group(0)
            for m in reversed(t4): svg = svg[:m.start()] + svg[m.end():]
            svg = svg.replace("</svg>", re.sub(r'y="\d+"', 'y="122"', re.sub(r'>[^<]*<', ">" + words + "<", tmpl)) + "</svg>")
            log.append(f"{rel}: “{words}” label moved above its point, off the line")
        t5 = re.search(r'<text x="900" y="405"([^>]*)>([^<]*)</text>', svg)
        if t5:
            new = '<text x="880" y="392"' + t5.group(1).replace('text-anchor="middle"', 'text-anchor="end"') + ">" + t5.group(2) + "</text>"
            svg = svg.replace(t5.group(0), new); log.append(f"{rel}: “{t5.group(2)}” label moved below-left of its point, off the line")
    rs = rects(svg)
    # ---- 3: re-wrap multi-line labels; 22-23 px descriptions to 24 px where they fit ----
    texts = [m for m in TAG.finditer(svg) if m.group(1) == "text"]
    groups, cur = [], []
    for m in texts:
        a = attrs(m.group(2))
        if cur:
            p = attrs(cur[-1].group(2))
            same = all(a.get(k) == p.get(k) for k in ("x", "font-size", "font-weight", "fill", "text-anchor"))
            gap = float(a["y"]) - float(p["y"])
            if same and 0.9 * float(a["font-size"]) <= gap <= 1.7 * float(a["font-size"]) and cur[-1].end() == m.start():
                cur.append(m); continue
        if cur: groups.append(cur)
        cur = [m]
    if cur: groups.append(cur)
    edits = []
    for g in groups:
        a = attrs(g[0].group(2)); size = float(a["font-size"]); wt = a.get("font-weight", "400"); anchor = a.get("text-anchor", "start")
        x, y0 = float(a["x"]), float(a["y"])
        if wt == "700" and len(g) == 1: continue
        box = container(rs, x, y0, anchor)
        if not box: continue
        pad = 16
        maxw = box[2] - 2 * pad if anchor == "middle" else (box[0] + box[2] - x - pad)
        text = " ".join((m.group(4) or "").strip() for m in g)
        words = text.split()
        if not words: continue
        lh = (float(attrs(g[1].group(2))["y"]) - y0) if len(g) > 1 else size * 1.25
        cands = []
        new_size = 24.0 if unit in ("u3", "u4") and wt == "400" and size in (22.0, 23.0) else size
        for s in ([new_size, size] if new_size != size else [size]):
            lines = balanced(words, s, wt, maxw)
            if not lines: continue
            l2 = lh * s / size
            bottom = y0 + l2 * (len(lines) - 1) + 0.25 * s
            if bottom > box[1] + box[3] - 6: continue
            # don't overrun the next element below in the same box (another text group)
            below = [float(attrs(m.group(2))["y"]) for m in texts if m not in g and box[0] <= float(attrs(m.group(2))["x"]) <= box[0] + box[2] and float(attrs(m.group(2))["y"]) > y0 + 1 and float(attrs(m.group(2))["y"]) - float(attrs(m.group(2))["font-size"]) < box[1] + box[3]]
            nxt = [b for b in below if b > y0 + l2 * (len(g) - 1) + 1]
            if nxt and y0 + l2 * (len(lines) - 1) + 0.3 * s > min(nxt) - 0.8 * float(size): continue
            cands.append((s, lines, l2)); break
        if not cands: continue
        s, lines, l2 = cands[0]
        old = [(m.group(4) or "").strip() for m in g]
        if wt in ("600", "700") and len(lines) >= len(old): continue  # bold headings: keep the author's breaks unless they fit on fewer lines
        if lines == old and s == size: continue
        tmpl = g[0].group(0)
        new = "".join(setattr_(re.sub(r'y="[\d.]+"', 'y="%.1f"' % (y0 + i * l2), tmpl), "font-size", ("%g" % s)).replace(">" + (g[0].group(4) or "") + "</text>", ">" + ln + "</text>") for i, ln in enumerate(lines))
        edits.append((g[0].start(), g[-1].end(), new, f"“{' / '.join(old)}” → “{' / '.join(lines)}”" + (f" ({size:g} → {s:g} px)" if s != size else "")))
    for st, en, new, msg in sorted(edits, key=lambda e: -e[0]):
        svg = svg[:st] + new + svg[en:]; log.append(f"{rel}: {msg}")
    # ---- 4: small labels inside miniature slides and cards ----
    rs = rects(svg)
    for m in sorted([m for m in TAG.finditer(svg) if m.group(1) == "text"], key=lambda m: -m.start()):
        a = attrs(m.group(2)); size = float(a["font-size"])
        if size > 17.5: continue
        box = container(rs, float(a["x"]), float(a["y"]), a.get("text-anchor", "start"))
        if not box: continue
        t = m.group(4) or ""; wt = a.get("font-weight", "400"); anchor = a.get("text-anchor", "start")
        room = box[2] - 10 if anchor == "middle" else box[0] + box[2] - float(a["x"]) - 4
        best = size
        for s in (20, 19, 18):
            if width(t, s, wt) <= room: best = s; break
        if best > size:
            svg = svg[:m.start()] + setattr_(m.group(0), "font-size", "%g" % best) + svg[m.end():]
            log.append(f"{rel}: small label “{t}” {size:g} → {best:g} px")
    rs = rects(svg)
    if key in STEP_TRIOS:
        pats = [r'<circle cx="[\d.]+" cy="[\d.]+" r="13" fill="none"[^>]*/><path d="M[\d. ]+Q[^"]*Q[^"]*"[^>]*/>',
                r'<path d="M[\d.]+ [\d.]+ h54 v35 h-22 l-13 13 v-13 h-19 z"[^>]*/><path d="M[\d.]+ [\d.]+ h32 m-32 10 h23"[^>]*/>',
                r'<path d="M[\d.]+ [\d.]+ h29 l13 13 v41 h-42 z M[^"]*"[^>]*/>']
        removed = []
        for p in pats:
            for m in list(re.finditer(p, svg)):
                ys = [float(v) for v in re.findall(r'(?:cy|M[\d.]+) ?=?"?([\d.]+)', m.group(0))[:1]]
                xm = re.search(r'(?:cx="|M)([\d.]+)', m.group(0)); removed.append((float(xm.group(1)), m.group(0)))
                svg = svg.replace(m.group(0), "", 1)
        # move each box's text up: the label (bold) and the description lines under it
        for x, frag in removed:
            box = container(rs, x + 10, 190, "middle") or container(rs, x, 190, "middle")
            if not box: continue
            texts = [m for m in TAG.finditer(svg) if m.group(1) == "text"]
            inbox = [m for m in texts if box[0] <= float(attrs(m.group(2))["x"]) <= box[0] + box[2] and box[1] + 20 < float(attrs(m.group(2))["y"]) <= box[1] + box[3]]
            if not inbox: continue
            ys = [float(attrs(m.group(2))["y"]) for m in inbox]; top = min(ys) - 26; bottom = max(ys) + 8
            shift = top - (box[1] + (box[3] - (bottom - top)) / 2)  # center the label and description in the box
            if shift <= 4: continue
            for m in sorted(inbox, key=lambda m: -m.start()):
                a = attrs(m.group(2)); ny = float(a["y"]) - shift
                svg = svg[:m.start()] + m.group(0).replace('y="%s"' % a["y"], 'y="%.1f"' % ny, 1) + svg[m.end():]
        if removed: log.append(f"{rel}: removed {len(removed)} interchangeable icons (numbered steps keep the order); text centered in its box")
    return svg if svg != orig else None

def main():
    dry = "--dry" in sys.argv
    files = sorted(f for u in ("u3", "u4", "u5", "u6") for f in glob.glob(os.path.join(ROOT, f"site/media/learn/{u}-*/*.svg"))
                   if not re.search(r"u6-(ethos-pathos-logos|understanding-persuasion)/", f))
    changed = 0
    for f in files:
        log = []; out = refine(f, log)
        for l in log: print(l)
        if out:
            changed += 1
            if not dry: open(f, "w", encoding="utf-8").write(out)
    print(f"\n{changed} of {len(files)} files {'would change' if dry else 'changed'}.")

if __name__ == "__main__":
    main()
