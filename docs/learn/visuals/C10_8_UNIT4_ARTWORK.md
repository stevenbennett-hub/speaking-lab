# C10.8: Unit 4 demonstration-speaking photographs

**Nov 27, 2026 (Claude).** This integrates ChatGPT's "Speaking Lab C10.8 Unit 4 Cinematic Artwork Package". It sits on top of C10.7 (`241329b`). Everything stays draft. Nothing was generated, pushed or deployed.

## Package and method

- **Checksums:** all package files match the package's `SHA256SUMS.txt`.
- **Specification:** `placements.json` is copied to `docs/learn/visuals/c108-unit4-placements.json`, as delivered plus a date, author and change note. It was applied with `tests/tools/visual-apply.py`:
  - first a dry run;
  - then the real run;
  - then a second dry run, which reported 0 placed and 5 already in place.
- **Baseline:** every target card matched its recorded starting point, which was no image. So this package only adds images and replaces nothing.
- **Kept out of the repository's `site/`:** the PNG masters, the source montage and the package gallery HTML.
- **Provenance files:** `c108-handoff-SHA256SUMS.txt`, `c108-package-VALIDATION.txt` and `c108-unit4-visual-integrity.sha256`.

## Placed (5, 1600 × 900)

| Lesson | Card | Layout |
| --- | --- | --- |
| u4-delivery-methods | c01 | Opening (hero) |
| u4-props-and-speaking | c01 | Opening (hero) |
| u4-demo-rehearsal | c01 | Opening (hero). Caption: "The timer markings are illustrative." |
| u4-concrete-directions | c07 | Practice image (inline) |
| u4-props-and-speaking | c07 | Practice image (inline) |

**What did not change:** the existing three opening photos, all instructional diagrams and all lesson text. Each card's content was compared with C10.7 in a test. Each lesson got one patch version and a change note.

## Held for Mr. Bennett (I-58)

| Lesson | Card | Image |
| --- | --- | --- |
| u4-plan-process | c07 | Montage crop, 816 × 459 (materials) |
| u4-step-visuals | c07 | Montage crop, 816 × 459 (hands close-up) |

- These images are not in `site/` and are never upscaled.
- Their practice cards show no image (checked in the browser).
- **To place them after your approval:** `python3 tests/tools/visual-apply.py docs/learn/visuals/c108-unit4-placements.json --from <package> --approve u4-plan-process:c07 --approve u4-step-visuals:c07`.

## Representation review (Mr. Bennett's requirement, Nov 27)

**The requirement:** the image set should reflect Wyandotte High School, with strong African American and Hispanic/Latino representation. Students should appear in a variety of instructional roles, not only in the background.

**What I see in the C10.8 images:**
- **Hispanic/Latino representation:** met. Hispanic/Latino students are prominent and active throughout: speaking, demonstrating, giving directions and taking notes.
- **African American representation:** not met yet.
  - In the five placed photographs, students who appear to be Black are seen only from behind, as listeners.
  - ChatGPT's source montage includes an active Black student holding purple folded paper, but that panel was not delivered as a crop.
- **Variety:** the same young man leads three of the five placed photographs.

**What would fix it:** a revised set from ChatGPT that puts African American students in speaking, demonstrating and leading roles and varies the lead students. The delivery-methods or props opening would be a natural place to start.

**Why I didn't change it:** I can't edit or regenerate images, and no image generation is authorized. The five photographs are placed as drafts as you asked. They can be swapped later with the same tool, which archives the old file.

**Earlier sets, checked against the same requirement:**
- **Unit 2 (C10.6):** students who appear to be African American are shown in active roles. However, one Latina student leads most images.
- **Unit 3 (C10.7):** one Latina student is the speaker in five of nine images, and students who appear to be African American are mostly listeners or note-takers. A revised Unit 3 set is worth considering too.

## Narration and credits (unchanged)

- Both script inventories were regenerated and are byte-identical.
- These files match the snapshot taken before integration:
  - the recordings list (406 clips);
  - the ledger (66,212 credits);
  - the narration manifest;
  - the voice profiles;
  - the review tools.

## QA

- **Unit tests:** 425 pass. This includes the new `tests/learn-c108.test.mjs`:
  - exact image objects and bytes;
  - the held rows and their native size;
  - only the images changed;
  - print in English and Spanish;
  - held rows need both an explicit approval and the package file;
  - narration unchanged.
- **Browser (`tests/browser/learn_c108.py`, 7/7):**
  - English (light), college, Spanish (dark) and 200% zoom.
  - Each image loads at 1600 × 900, with the right language's alt text and a visible caption. Openings come first on the card.
  - There is no sideways scrolling, both held practice cards show no image, and there are no page errors.
- **Full browser suite (22 suites) and production draft filter:** all green. The C9 print check (a lesson with a C10.8 practice photograph prints two scenes) and the C4/C5 diagram counts now account for C10.8 (commented). Toolkit tests: 25 pass.
- **Complete archive:** passes a clean-extraction check.
- **Review kit:** tested after being unzipped.

## C10.8R: representation correction (Nov 27, 2026)

**What happened.** You agreed with the representation review, declined the two montage crops and asked for full-resolution replacements. ChatGPT then delivered C10.8R:
- **Package:** checksums verified.
- **Photographs:** five at 1672 × 941.
- **Specification:** `c108r-unit4-placements.json`.

**Applied with `visual-apply.py`:**
- First a dry run, then the real run: 5 placed, 0 conflicts.
- A second run changes nothing.

**Replaced** (the C10.8 files are archived unchanged in `docs/learn/visuals/archive/`):

| Lesson | Card |
| --- | --- |
| u4-delivery-methods | c01 |
| u4-props-and-speaking | c01 |
| u4-props-and-speaking | c07 |

**Added** (full resolution, in place of the declined crops):

| Lesson | Card |
| --- | --- |
| u4-plan-process | c07 |
| u4-step-visuals | c07 |

The crops stay declined and never enter `site/`.

**Kept:**
- the timed-rehearsal opening (u4-demo-rehearsal c01);
- the concrete-directions practice photograph (c07);
- all diagrams, text and narration.

The narration inventories are identical, and the narration files match the snapshot taken before integration.

**Representation:**
- African American students now lead the delivery, props (opening and practice) and planning photographs.
- Latino students remain active: giving directions, rehearsing and listening as partners.
- One student with long braids appears in four of the five new images (counting the hands close-up). That could become a recurring C12 character, but it limits variety.
- I-58 stays open until you approve the revised unit.

**Tests and QA:**
- **Unit tests:** 429 pass, including the new `tests/learn-c108r.test.mjs`. The C10.8 tests now follow the superseded rows, with comments.
- **Browser:** the Unit 4 browser check covers all seven current photographs, 7/7.
- **Full suite:** the complete browser suite runs again before delivery.
