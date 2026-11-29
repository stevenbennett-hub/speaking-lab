# C10.6: Unit 2 cinematic openings

**Nov 26, 2026 (Claude).** This integrates ChatGPT's "Speaking Lab C10.6 Unit 2 Cinematic Artwork Package". It was done after the C10.5 narration work was committed (`e40a583`). Everything stays draft, and nothing is pushed or deployed.

## Package check

- All 26 files match the package's `SHA256SUMS.txt`.
- There are 11 WebP files, each 1600 × 900, from 98 to 170 KB.
- The PNG masters stay in the handoff archive, not in `site/`.
- Provenance is kept in the repository:
  - `c106-handoff-SHA256SUMS.txt`
  - `c106-asset-inventory.json`
  - `c106-unit2-placements.json` (the package rows, with each `package_lesson` reconciled to a repository `lesson`)

## Lesson ids reconciled (the README asked for this)

| Package id | Repository lesson |
| --- | --- |
| u2-heritage-month-topic-selection | u2-topic-and-purpose (Choosing a Topic and Purpose) |
| u2-database-research | u2-gale-search-strategies (Finding Sources in Gale) |
| u2-active-reading | u2-reading-research-notes (Reading Research and Taking Notes) |
| u2-speaking-outline | u2-speech-outlines (Preparation and Speaking Outlines) |

The other seven ids match the repository exactly.

## What changed

**Nine replacements.** These cards had a C9 small crop (551 × 270, inline):
- audience analysis
- credible sources
- listening and peer feedback
- topic and purpose
- Gale search
- reading research
- oral citations
- speech outlines
- supporting evidence

The package marked three of them as "add": heritage month, speaking outline and supporting evidence. Those cards already had a crop, so they were handled as replacements.

Each replacement:
- happened only when the card still carried the recorded image and the file matched its recorded SHA-256;
- moved the crop to `docs/learn/visuals/archive/media/learn/…`, unchanged. It is not deleted, and the C9 integrity manifest now points there.

**Two additions:** APA references and thesis and organization. Their c01 cards had no image before.

**Every opening:**
- is a hero on the intro card;
- uses the package's English and Spanish alt text and captions, word for word;
- keeps the package's credit ("AI-generated illustration (ChatGPT image generation); fictional people and settings, not Wyandotte students.").

**Lessons:** each lesson gets one patch version and a change note. No text, objective, check, journal or diagram changed.

**Tool:** `tests/tools/visual-place.py` has a new explicit `replaces` mode. Without it, the tool still never replaces an image.

## Narration (unchanged)

- Both script inventories were regenerated and are byte-identical.
- These files match the snapshot taken before the change:
  - the recordings list (406 clips)
  - the production ledger (66,212 credits)
  - the narration manifest
  - the voice profiles
  - the review tools
- Unit 2 has no recordings. It needs its own authorization.

## QA

- **Unit tests:** 417 pass. This includes the new `tests/learn-c106.test.mjs`:
  - delivered bytes
  - package words
  - id reconciliation
  - baseline-checked archive
  - the refusal of a mismatched baseline
  - narration unchanged
- **Updated tests:** the C9, C1.2, C3 and L2 tests were updated with comments for the replacements.
- **Browser (`tests/browser/learn_c106.py`):** all 11 openings were checked from the Review Hub in three setups:
  - English, light;
  - Spanish, dark;
  - 200% zoom.

  Each opening loads at 1600 × 900 as the first thing on the card, with the right language's alt text and caption, no sideways scrolling and no page errors.
- The visual report was regenerated.

## For Mr. Bennett (I-56)

- **Review the photographs:** open the Review Hub, then "Unit 2 and Unit 3 artwork preview". Look at all eleven.
- **What they show:** the people, printed pages, database screens and boards are fictional and illustrative.
- **What to check:** the same student appears in several research images. Please say whether that consistency works for you.
