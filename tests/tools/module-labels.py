#!/usr/bin/env python3
"""Student-facing "Unit" → "Module" (EN) and "Unidad" → "Módulo" (ES) labels, Nov 28, 2026 (Mr. Bennett: align with the
Canvas course). Labels only: internal identifiers, routes (#/unit/N), storage keys, data fields, CSS classes, file names
and code comments never change. Idempotent; run with --check to list what would still change (tested).

    python3 tests/tools/module-labels.py [--check] [--report]

It edits only the contents of string literals in the student-facing scripts, the visible text and labelling attributes of
index.html (and the string literals of its scripts), and the display strings of a few data files (never keys, ids or
$comment). Teacher tools (teacher.js, playbook.js, manage.js, health.js) are left as they are.
"""
import re, sys, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "site")
JS = ["student.js", "app.js", "learn.js", "skillscore.js", "calendar.js", "course.js", "conversations.js", "checklist.js", "btp.js",
      "unitreview.js", "research.js", "aistudio.js", "sound.js", "certificates.js", "achievements.js", "celebrate.js"]
DATA = ["achievements.json", "lesson-badges.json", "checklist.json", "activities.json"]

EN_DET = r"(the|this|that|each|every|a|your|next|previous|current|whole|one|all|other|later|earlier|first|last|its|their|our|new|same|any|per|six|open|locked|released)"
ES_RULES = [
    (r"\bde la Unidad\b", "del Módulo"), (r"\bde la unidad\b", "del módulo"), (r"\ba la Unidad\b", "al Módulo"), (r"\ba la unidad\b", "al módulo"),
    (r"\bLa Unidad\b", "El Módulo"), (r"\bla Unidad\b", "el Módulo"), (r"\bLa unidad\b", "El módulo"), (r"\bla unidad\b", "el módulo"),
    (r"\bde las unidades\b", "de los módulos"), (r"\bLas unidades\b", "Los módulos"), (r"\blas unidades\b", "los módulos"),
    (r"\bEsta unidad\b", "Este módulo"), (r"\besta unidad\b", "este módulo"), (r"\bUna unidad\b", "Un módulo"), (r"\buna unidad\b", "un módulo"),
    (r"\botras unidades\b", "otros módulos"), (r"\bOtras unidades\b", "Otros módulos"), (r"\btodas las unidades\b", "todos los módulos"),
    (r"\bseis unidades\b", "seis módulos"), (r"\bunidad abierta\b", "módulo abierto"), (r"\bunidades abiertas\b", "módulos abiertos"),
    (r"\bunidad bloqueada\b", "módulo bloqueado"), (r"\bUnidad bloqueada\b", "Módulo bloqueado"), (r"\bUnidad actual\b", "Módulo actual"),
    (r"\bunidad actual\b", "módulo actual"), (r"\bUnidades\b", "Módulos"),
    (r"\b(cada|su|tu|sus|tus|mi|por|de|otra) unidad\b", lambda m: ("otro" if m.group(1) == "otra" else m.group(1)) + " módulo"),
    (r"\bcualquier unidad\b", "cualquier módulo"), (r"\bSeis unidades\b", "Seis módulos"),
    (r"\b(sus|tus|mis|las demás|varias|dos|tres|los|seis) unidades\b", lambda m: {"las demás": "los demás", "varias": "varios"}.get(m.group(1), m.group(1)) + " módulos"),
    (r"\bUnidad(?= \d| \$\{|:| ·|\b)", "Módulo"),
    # lowercase "unidad"/"unidades" without a determiner is left alone: in course content it can mean "unity".
]
EN_RULES = [(r"\bUnits\b", "Modules"), (r"\bUnit\b", "Module"), (r"\bUNIT\b", "MODULE"), (r"\bunits\b", "modules"), (r"\bunit\b", "module")]
# Spanish agreement after the noun changes gender (la unidad → el módulo). Applied after the rules above.
ES_AGREE = [(r"\b([Tt])odas (los|mis|tus|sus) módulos", r"\1odos \2 módulos"), (r"\blas seis módulos", "los seis módulos"), (r"\bLas seis módulos", "Los seis módulos"),
    (r"\b(Módulos?|módulos?)( \w+)? completadas?\b", lambda m: m.group(1) + (m.group(2) or "") + (" completados" if m.group(1).lower().endswith("s") else " completado")),
    (r"(módulo|Módulo)([^.<>\"`]{0,40}?) (está|queda|quedan|están) (abierta|cerrada|completada|bloqueada|disponible)s?\b", lambda m: m.group(1) + m.group(2) + " " + m.group(3) + " " + {"abierta": "abierto", "cerrada": "cerrado", "completada": "completado", "bloqueada": "bloqueado", "disponible": "disponible"}[m.group(4)] + ("s" if m.group(3).endswith("n") else "")),
    (r"\b(Módulo \$\{[^}]+\}|Módulo \d) todavía no está abierta", r"\1 todavía no está abierto"),
    (r"\b(un módulo|el módulo|este módulo) (abierta|cerrada|nueva|completa|bloqueada)\b", lambda m: m.group(1) + " " + {"abierta": "abierto", "cerrada": "cerrado", "nueva": "nuevo", "completa": "completo", "bloqueada": "bloqueado"}[m.group(2)]),
    (r"\b(los módulos|Los módulos|módulos) (abiertas|cerradas|bloqueadas|completadas)\b", lambda m: m.group(1) + " " + m.group(2)[:-2] + "os"),
    (r"\bmódulos abiertas\b", "módulos abiertos")]
# Never touch these (identifiers that happen to read like words inside strings).
PROTECT = re.compile(r"#/unit|/unit/|data-unit|unit-|-unit|unit_|_unit|\.unit|unit\(|unitId|unitOpen|unitInfo|UNIT_LABS|sl2-unit|speakup-unit")

# Validator and developer messages (they name files and schema fields) keep their wording.
SKIP = re.compile(r"units\.json|never a unit|has a unit, never|calendar or a unit|\(unit, then")

def relabel(s):
    if SKIP.search(s): return s
    if PROTECT.search(s) and not re.search(r"\bUnit\b|\bUnidad|\bunidad|\bUnits\b", s): return s
    # Protect identifier-like substrings, relabel the rest.
    keep = {}
    def hold(m): k = f"\x00{len(keep)}\x00"; keep[k] = m.group(0); return k
    t = re.sub(r"#units?\b|#/unit[\w/]*|/unit/[\w/]*|data-unit[\w-]*|\bsl2-unit\b|\bspeakup-unit[\w-]*|\b\w*unit[_-][\w-]*|\b[\w-]*[_-]unit\b|\bunit(Id|Open|Info|Label)\w*", hold, s)
    if re.fullmatch(r"\s*units?\s*", t): return s  # a lone word in a string is a key or field name, not a label
    for a, b in ES_RULES + EN_RULES + ES_AGREE: t = re.sub(a, b, t)
    for k, v in keep.items(): t = t.replace(k, v)
    return t

def string_end(src, k):
    """src[k] is a quote; return the index just after its closing quote (templates may nest ${ ... })."""
    q, k, n = src[k], k + 1, len(src)
    while k < n:
        if src[k] == "\\": k += 2; continue
        if src[k] == q: return k + 1
        if q == "`" and src[k] == "$" and k + 1 < n and src[k + 1] == "{": k = expr_end(src, k + 2); continue
        k += 1
    return n

def expr_end(src, k):
    """k is just after "${"; return the index just after the matching "}"."""
    depth, n = 1, len(src)
    while k < n:
        e = src[k]
        if e in "'\"`": k = string_end(src, k); continue
        if e == "{": depth += 1
        elif e == "}":
            depth -= 1
            if not depth: return k + 1
        k += 1
    return n

def js_strings(src, fn):
    """Apply fn to the contents of every string literal (', ", `) outside comments and regex literals."""
    out, i, n = [], 0, len(src)
    prev = ""
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i); j = n if j < 0 else j; out.append(src[i:j]); i = j; continue
        if c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2); j = n if j < 0 else j + 2; out.append(src[i:j]); i = j; continue
        if c == "/" and prev in "(,=:[!&|?{};+-*%<>~^" + "\n" or (c == "/" and prev == "" ):
            # regex literal
            j, cls = i + 1, False
            while j < n:
                d = src[j]
                if d == "\\": j += 2; continue
                if d == "[": cls = True
                elif d == "]": cls = False
                elif d == "/" and not cls: break
                elif d == "\n": break
                j += 1
            out.append(src[i:j + 1]); i = j + 1; prev = "/"; continue
        if c in "'\"`":
            j, pieces, start = i + 1, [], i + 1
            while j < n:
                d = src[j]
                if d == "\\": j += 2; continue
                if d == c: break
                if c == "`" and d == "$" and j + 1 < n and src[j + 1] == "{":
                    # template expression: scanned as code (its own strings relabelled), never relabelled as text
                    pieces.append(fn(src[start:j]))
                    k = expr_end(src, j + 2)
                    pieces.append("${" + js_strings(src[j + 2:k - 1], fn) + "}")
                    j = start = k
                    continue
                j += 1
            pieces.append(fn(src[start:j]))
            out.append(c + "".join(pieces) + c if j < n else src[i:]); i = j + 1; prev = c; continue
        out.append(c)
        if not c.isspace(): prev = c
        elif c == "\n": prev = prev or ""
        i += 1
    return "".join(out)

def html_text(src):
    parts = re.split(r"(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<!--.*?-->)", src, flags=re.S)
    out = []
    for k, p in enumerate(parts):
        if p.startswith("<script"):
            m = re.match(r"(<script\b[^>]*>)(.*?)(</script>)", p, re.S); out.append(m.group(1) + js_strings(m.group(2), relabel) + m.group(3)); continue
        if p.startswith("<style") or p.startswith("<!--"): out.append(p); continue
        # text between tags, and labelling attributes
        p = re.sub(r">([^<]+)<", lambda m: ">" + relabel(m.group(1)) + "<", p)
        p = re.sub(r'\b(alt|title|aria-label|placeholder|content)="([^"]*)"', lambda m: f'{m.group(1)}="{relabel(m.group(2))}"', p)
        out.append(p)
    return "".join(out)

def json_strings(src):
    def rep(m):
        s, end = m.group(0), m.end()
        rest = src[end:end + 3]
        if re.match(r"\s*:", src[end:end + 5]): return s  # a key
        before = src[max(0, m.start() - 40):m.start()]
        if re.search(r'"(\$comment|id|route|href|key|lesson|glyph|type|src|file)"\s*:\s*$', before): return s
        return '"' + relabel(s[1:-1]) + '"'
    return re.sub(r'"(?:[^"\\]|\\.)*"', rep, src)

def main():
    check = "--check" in sys.argv; report = "--report" in sys.argv; changed = []
    jobs = [(os.path.join(SITE, "js", f), lambda s: js_strings(s, relabel)) for f in JS] + [(os.path.join(SITE, "index.html"), html_text)] + \
           [(os.path.join(SITE, "data", f), json_strings) for f in DATA]
    for path, fn in jobs:
        if not os.path.exists(path): continue
        src = open(path, encoding="utf-8").read(); new = fn(src)
        # Safety: outside string literals and text, nothing may change (identifiers, keys, routes, code).
        if path.endswith(".js"):
            blank = lambda t: ""
            assert js_strings(src, blank) == js_strings(new, blank), "code changed in " + path
        if new != src:
            changed.append(os.path.relpath(path, ROOT))
            if report:
                a, b = src.split("\n"), new.split("\n")
                for x, y in zip(a, b):
                    if x != y: print(os.path.relpath(path, ROOT), "|", y.strip()[:200])
            if not check: open(path, "w", encoding="utf-8").write(new)
    print(json.dumps({"changed": changed, "check": check}))
    sys.exit(1 if check and changed else 0)
main()
