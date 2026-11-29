# Narration: script review and voice selection (L6 preparation)

**Authorized now:** reviewing scripts and planning voices. **Not authorized:** generating narration, buying voices, spending ElevenLabs credits, or producing the full inventory. Unreviewed recordings must never be committed to the public repository or published on the development preview (a test refuses them, and they play only on a local copy).

## 1. Scripts
- **Source:** `narration-inventory.csv` (this folder), regenerated from the integrated lessons with `node tests/tools/learn-validate.mjs --scripts > docs/learn/narration/narration-inventory.csv`. 240 scripts (120 English, 120 Spanish) after C2.2. A test keeps the file equal to the tool's output.
- **Scripts are generated from the card text.** Fixing a card fixes its script. When a recording should sound different from the card (a story read aloud, pauses), ChatGPT adds a `narration` override on the card, term or check.
- **Revision tracking:** each script has a revision (8 hex digits). A recording stores the revision it was made from; if the text changes later, the recording is "stale" and never plays until re-recorded.
- **What the inventory covers:** the concept lessons and objective checks. Daily objectives, journal prompts, Stand & Share and stage descriptions also have narration ids (Guided Learning shows their players), but they are listed only when Mr. Bennett decides to record them. **Suggested order:** one lesson in English first, then its Spanish after the Spanish text is approved.

**Script review checklist (per lesson, per language):**
| Check | Notes |
| --- | --- |
| Reads naturally aloud (no "TEMPORARY", no symbols read literally, abbreviations spelled out) | |
| Matches the approved card text (or the override is intentional) | |
| Pronunciation respellings are not read aloud as text (they are separate "Say it" items) | |
| Lists and examples have clear pauses ("Example." / "Not an example." or the labels) | |
| Check questions read the options with letters; feedback is not read | |
| Spanish is recorded only after the Spanish text is approved | |

## 2. Representative voices (selection only; nothing generated)
Choose one English and one Spanish voice from short samples, using the same three test scripts for every candidate so they can be compared fairly:
1. `concept:u1-transactional-communication:c04` (a concept card with key terms),
2. `vocab:u6-ethos-pathos-logos:pathos` (a definition and example),
3. `check:u2-credible-sources:k1` (a question with lettered choices).

**Selection criteria:** clear at 0.75× and 1.25×; natural, warm, not overly dramatic; age-appropriate for high school and college; consistent pronunciation of course terms (ethos, pathos, logos); for Spanish, the regional variety Mr. Bennett judges best for his students (a decision for him).

**How samples may be heard without spending credits or publishing:** listen to the provider's existing public voice previews only. Any test recording made later (after approval) stays on Mr. Bennett's computer, is reviewed locally (`localhost` copy of the site), and is committed only after `reviewed: true` is set.

**Decision record:**
| | English | Spanish |
| --- | --- | --- |
| Voice chosen | | |
| Provider and model | | |
| Speaking rate | | |
| Approved by / date | | |

## 3. Before any production (needs separate approval, L7)
- Mr. Bennett approves: the scripts (per lesson and language), the two voices, the cost estimate, and which items come first (core cards before vocabulary and checks).
- Recordings are generated off the site (no API keys in the site), named by narration id (`media/narration/<kind>/<lesson>/<item>.<lang>.mp3`), listed in `site/data/narration.json` with the script revision, reviewed locally, then committed with `reviewed: true`.
- The production filter publishes only reviewed, current recordings of approved lessons.
- The classroom earbud reminder ("Use earbuds with teacher permission.") stays; playback is always optional and never autoplays.
