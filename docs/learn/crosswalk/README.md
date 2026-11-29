# Textbook crosswalk (ChatGPT, C1.1 milestone 1), filed Nov 25, 2026

**What this is:** ChatGPT's research handoff, filed unchanged. The website reads `site/data/textbooks.json`, which L3.1 built from these files (0 mismatches against the inventory and `chapter-crosswalk.csv`; the unit test compares every link).

| File | Contents |
| --- | --- |
| `TEXTBOOK_CROSSWALK.md` | Sources and attribution for both editions; chapter alignment 1–15; pilot section mapping; rules for preserving assignments |
| `chapter-crosswalk.csv` | The 15 chapters: LibreTexts 4e and Manifold 4.2 titles and URLs, proposed units, verification notes (received with C1.1) |
| `pilot-section-crosswalk.csv` | Optional section readings for the three C1 lessons (LibreTexts section URLs; Manifold chapter-body URLs) |
| `existing-reading-inventory.csv` | Every explicit `Read Ch.` statement in pacing, with high school (LibreTexts) and college (Manifold 4.2) chapter URLs |

**How the site uses it (built in L3.1, `CONTENT_SCHEMA.md` "L3.1 refinements"):**
- **Assigned readings come from pacing.** They are derived per class meeting from `Read Ch.` in the meeting's own pacing text, once per meeting, never on reviews, in the pathway's edition.
- **College whole-chapter links use Manifold 4.2** (approved by Mr. Bennett). High school keeps LibreTexts 4e, and high school assigned readings stay assigned.
- **Optional "Explore the Textbook" / "Go deeper" links** come from lesson `readings` (role `explore`). The C1.1 lessons don't add any yet.
- **Not verified yet:** Manifold section numbers (the pilot file links the chapter body for college sections).
