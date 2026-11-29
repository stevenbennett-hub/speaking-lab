# C10.7: Unit 3 cinematic artwork

**Nov 26, 2026 (Claude).** This integrates ChatGPT's "Speaking Lab C10.7 Unit 3 Cinematic Artwork Package". It sits on top of C10.6 (`b594c22`). Everything stays draft. Nothing was generated, pushed or deployed.

## Package and method

- All 24 package files match the package's `SHA256SUMS.txt`.
- The package has 10 WebP files at 1600 × 900. The PNG masters and the HTML gallery stay in the handoff archive, not in `site/`.
- **Specification:** the README asks for its `placements.json` to be used as a replace/add specification, not with the add-only `visual-place.py`. So a new tool applies it: `tests/tools/visual-apply.py`. For each row it does one of three things:
  - If the card's image already equals `new_image`, it does nothing.
  - If the card's image equals `previous_image` exactly, it copies the file, sets the image and archives the old file.
  - In any other case it reports a conflict and changes nothing.
- **Held rows:** a row with `review_gate` is never placed unless it is given `--approve lesson:card`.
- **Provenance files in the repository:**
  - `c107-unit3-placements.json` (as delivered, plus date, author and change note)
  - `c107-handoff-SHA256SUMS.txt`
  - `c107-package-VALIDATION.txt`
  - `c107-unit3-visual-integrity.sha256`
- **Result:** 9 placed, 1 held, 0 conflicts. Every current image matched the package's recorded previous image. A second run changes nothing.

## Placed (9)

| Lesson | Card | Change |
| --- | --- | --- |
| u3-informative-foundations | c01 | Opening replaces the C9.1 illustration |
| u3-speech-openings-closings | c01 | Opening replaces the C9.1 illustration |
| u3-roots-achievements | c01 | Opening replaces the C9.1 illustration |
| u3-challenges-legacy | c01 | Opening replaces the C9.1 illustration |
| u3-true-stories | c01 | Opening replaces the C9.1 illustration |
| u3-presentation-aids | c01 | Opening replaces the C9.1 illustration |
| u3-rehearse-revise | c01 | Peer-feedback opening replaces the C9.1 illustration (the timer diagram stays) |
| u3-roots-achievements | c08 | Supplemental image, **college pathway only** |
| u3-speech-openings-closings | c09 | Supplemental image (meaningful conclusion) |

**The replaced illustrations:**
- The seven C9.1 illustrations moved to `docs/learn/visuals/archive/media/learn/…`.
- They are byte for byte as ChatGPT delivered them in C9.1 (tested). They are not deleted.
- The C9.1 placement rows are marked `superseded`, and their integrity lines point to the archive.

**What did not change:**
- No diagram, text, objective, check, timing or journal changed.
- Each lesson got one patch version and a change note.

## Held for Mr. Bennett (I-57)

`u3-speech-openings-closings` **c07** ("connecting main points") is held. The image contains a generated civil-rights-style timeline: portraits, a march and a monument. Viewers could mistake it for evidence.

- The image is not placed, and the file is not in `site/`.
- The c07 practice card still shows no image (checked in the browser).
- **To place it:** run `python3 tests/tools/visual-apply.py docs/learn/visuals/c107-unit3-placements.json --from <package> --approve u3-speech-openings-closings:c07`. Do this only after your explicit approval.

## Historical-material captions

**Where the captions appear:** each placed image keeps ChatGPT's English and Spanish caption, shown under the picture and in print.

**What the captions say:** where the picture looks historical, the caption says so plainly. Examples:
- "The generated portrait is not a historical source."
- "Fictional archival scene … verify real historical sources."
- "AI-generated illustrative photographs and portrait, not historical evidence."

**A note for you:** the c08 image includes a recognizable real landmark, the U.S. Capitol, among the generated "archival" photos. Its caption covers this.

## Narration and credits (unchanged)

- Both script inventories were regenerated and are byte-identical.
- These files match the snapshot taken before integration:
  - the recordings list (406 clips);
  - the ledger (66,212 credits);
  - the narration manifest;
  - the voice profiles;
  - the review tools.

## QA

- **Unit tests:** 421 pass. This includes the new `tests/learn-c107.test.mjs`:
  - exact image objects and bytes;
  - the held row;
  - the archived originals;
  - the diagrams kept;
  - print on each pathway (c08 for college only, never the timeline);
  - conflict refusal;
  - narration unchanged.
- **Updated tests:** the C9.1 and L2 tests were updated with comments.
- **Browser (`tests/browser/learn_c107.py`):**
  - English (light), college, Spanish (dark) and 200% zoom.
  - Each image loads at 1600 × 900, with the right language's alt text and a visible caption. Openings come first on the card.
  - There is no sideways scrolling, and c08 appears on the college pathway only.
  - The held card has no image, and there are no page errors.
- **Full browser suite (21 suites) and production draft filter:** all green. The C9.1 (25/25) and C4/C5 (135/135) browser suites now check the C10.7 replacement or exclude it from diagram counts (commented). Toolkit tests: 25 pass.
