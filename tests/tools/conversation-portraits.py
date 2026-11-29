#!/usr/bin/env python3
# C12 Phase E (Nov 27, 2026): small portrait copies for the Speaking Lab Conversations card.
#   python3 tests/tools/conversation-portraits.py [PRIVATE_LIKENESS_DIR]
# D2 (Nov 28): portraits stay out of the public repository until likeness approval (G8). The references and their small
# copies live in the private likeness folder (default ../speaking-lab-private/likeness); copies are written there too.
# Only after G8 approval are the small copies placed in site/media/conversations/portraits/ (and the registry status set).
# The card shows each character at 56 CSS pixels, so the site gets a 112 x 112 copy (2x for sharp screens) of each
# reference portrait in docs/c12/characters/v0.3/portraits/ (627 x 627). A uniform downscale of a square image: nothing is
# cropped, redrawn or altered, and the full-size references stay in docs/. Keeps the opening card of a lesson under the
# C9 image budget (tests/browser/learn_c9.py). Idempotent: an existing copy of the right size is left alone.
import os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PRIV = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "speaking-lab-private", "likeness")
SRC, OUT, PX = os.path.join(PRIV, "docs/c12/characters/v0.3/portraits"), os.path.join(PRIV, "site/media/conversations/portraits"), 112
os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(SRC)):
    if not f.endswith(".webp"): continue
    dst = os.path.join(OUT, f.replace(".webp", "-%d.webp" % PX))
    if os.path.exists(dst) and Image.open(dst).size == (PX, PX): continue
    im = Image.open(os.path.join(SRC, f)); assert im.size[0] == im.size[1], f + " is not square"
    im.convert("RGB").resize((PX, PX), Image.LANCZOS).save(dst, "WEBP", quality=82, method=6)
    print("wrote", os.path.relpath(dst, ROOT), os.path.getsize(dst), "bytes")
