# C10.5: Unit 1 narration recorded, review kit, cinematic artwork

**Nov 26, 2026 (Claude).**

## What Mr. Bennett approved (C10.5)

- **Narration settings:** the Adam and Marto settings are approved.
- **Production:** the rest of Unit 1 may be recorded within the 72,500-credit ceiling.
  - Spanish script review comes before each Spanish batch.
  - Each lesson's audio is reviewed before the next lesson is recorded.
  - The 12 calibration clips are preserved.
  - No duplicate recordings.
- **Wording and features:**
  - "Vista previa del profesor" in the Spanish preview label.
  - Keep "Listen to this entire step".
- **Delivery:**
  - Complete cumulative archives.
  - A review website with every major delivery.
- **Still not allowed:** Unit 2 production, image or video spending, deployment. All curriculum stays draft.

## 1. Spanish script review (before recording)

All 197 remaining Spanish scripts were read in full, lesson by lesson. Automated checks also ran on every script:

| Check | Found |
| --- | --- |
| Identical to the English | none |
| Formatting marks | none |
| Unread number ranges | none |
| English words | none |
| "Meta de aprendizaje" | none (all now "Meta de hoy") |
| Blanks | all read as "espacio en blanco" |
| "Speaking Lab" | kept as the platform's name |

- **IA / APA:** IA appears 9 times and APA once, as in the screen text.
- **"maestro":** appears once, in j01, about a teacher in the student's life. This is not the instructor term.
- **Parenthetical college notes:** read as written, matching the screen.
- **No blocking problems.** Two wording notes are recorded for Mr. Bennett (I-55) and were not changed.

## 2. Recording (one take per clip, no retries)

**Flow:** "Speaking Lab · Unit 1 narration (C10.5)" (ids in the private production records).

**Nodes:**
- Each node was created with the approved voice and settings, verified against the calibration node.
- Each node is labelled `<narration id> · <language>`.

**Batches:** recorded in class-day order. Each class day was reviewed before the next was recorded.

| Batch | Class day (spring) | Clips |
| --- | --- | ---: |
| B1 | w01d1 Respectful audience + the 13 step descriptions + j01 | 72 |
| B2 | w01d2 Transactional communication + j02 | 66 |
| B3 | w01d3 Communication barriers | 40 |
| B4 | w01d4 Speech anxiety (the rest) + j03 | 40 |
| B5 | w01d5 Delivery fundamentals | 46 |
| B6 | w02d1 Ethical communication + j04 | 54 |
| B7 | w02d2 Keyword rehearsal | 44 |
| B8 | w02d3–w02d5 speech days + j05 + flex journal | 32 |
| **Remaining batch** | | **394** |
| Calibration (C10.4, kept) | | 12 |
| **Unit 1** (within the 72,500 authorization; accounting in the private production records) | | **406** |

**Review after each batch:**
- Every clip completed, with no failures.
- **Every clip's charge equals its script's length.** This proves the recorded text is the approved script character for character.
- Voices and durations were spot-checked on the longest English and Spanish clips and the shortest term.
  - Examples: 630 characters → 35.3 s; Spanish 491 → 34.6 s; "aclaración" → 1.1 s.

**Account reconciliation:**
- The account's usage rose by exactly the eight batches. The figures are kept in the private production records.

**Records:**
- The private production ledger has every batch, with node ids per clip (Nov 28: moved out of the repository).
- `u1-recordings.json` lists all 406 recordings. For each it gives the voice, model, settings, revision, exact text and file.

## 3. Getting the audio into the review site

**Why this step runs on Mr. Bennett's Mac:** this workspace cannot reach ElevenLabs' file servers, and the signed download links expire within hours.

**`tools/review/get-narration.pl`:**
- It runs on Mr. Bennett's Mac and is started by the kit's launcher.
- It reads his own ElevenLabs speech history and finds each clip by narrator voice and exact text. When there are several takes, the newest wins.
- It downloads the clips for free; nothing is generated.
- It writes each file where the site expects it.
- It adds the recordings to the kit's `data/narration.json` as `reviewed: false`, so they play only on that computer.

**Other behavior:**
- **API key:** read from `ELEVENLABS_API_KEY` or typed invisibly. It is never saved and never on a command line (curl reads it from a private temporary header file).
- **Resumable:** files it already has are kept.
- **Missing clips:** listed in `narration-missing.txt`.
- **Unusual durations:** reported, so those clips get listened to first.
- **Tests:** the script is exercised against a local mock of the history API (`tests/tools/mock-elevenlabs.py`). Paging, newest take, other voices ignored, resume, a wrong key, a foreign address refused, and the key never on disk are all tested.

## 4. Review kit (with every major delivery)

**Built with:** `node tests/tools/review-kit.mjs OUT`.

**Contents:**
- The review build (marked, never deployable).
- `tools/serve.pl` and `tools/get-narration.pl`.
- `u1-recordings.json`.
- `Open Speaking Lab.command`, which fetches narration, starts the server and opens the Review Hub.
- A README.

**The Review Hub** shows how many recordings are in the build and has four personas: high school, college, Spanish-speaking learner and instructor.

**Tested end to end** (`tests/browser/learn_c105.py`, 13 checks):
- The kit is built, and all 406 clips are fetched from the mock.
- Guided Learning on w01d1 in English: the Listen buttons and "Listen to this entire step" play Adam.
- The keyword-rehearsal C10.5 opening loads with its narration.
- Spanish w01d2: Marto plays, and the label is "Vista previa del profesor".
- No page errors.

## 5. C10.5 cinematic artwork (ChatGPT's package, integrated after the narration checkpoint)

**Package check:** all 26 package files match its SHA256SUMS.

**Preconditions confirmed:**
- The three c01 cards had no image.
- All eight target SVGs matched their stated baselines.

**What changed:**
- **Three openings**, placed with `visual-place.py` (dry run, real run, then an idempotent second run):
  - communication barriers;
  - ethical communication;
  - keyword rehearsal.
- **Speech anxiety c03 and delivery fundamentals c04 (EN/ES):** the photo panel was replaced (option A). Only the embedded photo changed; every other SVG byte was checked identical.
- **Earlier layout fixes (I-50), noise c03 and feedback c05 (EN/ES):** applied. The noise graphic's text version was updated to match it.
- **Records:**
  - Provenance: `c105-handoff-SHA256SUMS.txt`, `c105-prior-layout-fixes-SHA256SUMS.txt`, `c105-svg-replacements.json`.
  - The current-asset manifest `c91-unit1-visual-integrity.sha256` is refreshed. The original C9.1 checksums stay as history.

**What did not change:**
- Masters and review renders stay out of `site/`, and the held transactional opening stays out.
- Narration is untouched: both inventories are regenerated and identical, and the manifest, ledger, settings and profiles match the pre-change snapshot.

## Still open (Mr. Bennett)

- **I-54:** listen to the 406 clips in the kit and approve them, or list clips to re-record.
- **I-55:** two Spanish wording notes.
- **Release gates:** VoiceOver and human Spanish approval.
- **Unit 2:** not started; it needs its own authorization (about 96,110 credits; the rest of the Unit 1 allowance is only for Unit 1 re-records).
