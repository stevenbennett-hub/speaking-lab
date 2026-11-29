# Beyond the Lesson, Units 2–6 and Extended Learning: creative production inventory (received Nov 28, 2026)

These are ChatGPT's 45 closing conversations and 45 transfer prompts, exactly as delivered; `sha256sum -c SHA256SUMS.txt` passes.

**Status: inventory only (Mr. Bennett, Nov 28).**
- Nothing here is built, shown on the site, or read by `tests/tools/conversations-build.mjs`.
- Integration waits until Unit 1 has been experienced and approved from beginning to end. It will then follow Unit 1's finalized instructional and technical model: closing placement, read-along, Take It With You format, pilot rules.
- The storytelling structure (beginning, middle, ending) is retained as a foundational part of the Speaking Lab.

## Checked on arrival against the Nov 28 baseline (`tests/recaps.test.mjs` repeats these checks)

**Links to the openings:**
- All 45 `opening_id`s and lessons match the conversation registry.
- First-class days match too; Extended Learning has none, as expected.
- Lesson versions match.

**Text unchanged since the scripts were written:**
- `opening_source_sha256` matches every opening package file.
- Each opening's English and Spanish transcript fingerprint matches, using ChatGPT's documented method: SHA-256 of sorted-key compact UTF-8 JSON.

**Extended Learning:** catalog order 01, 02, 04 (toast), 03 (awards), 05 (farewell), with episode ids unchanged.

## To reconcile later (after Unit 1 approval)

1. **Objectives:** these closings reference the lesson's `learn` objective (`objective_refs: ["learn"]`), while the Unit 1 closings reference the practice-bank objective ids (o1–o4). The final Unit 1 model decides which reference to use.
2. **Transfer format:** the transfer items here are open-ended prompts (`teacher_transfer_prompt`, classified `real-world-transfer`, hypothetical answers allowed). Unit 1's Take It With You uses short choice situations with feedback. The approved Unit 1 format decides how these are presented: as a teacher prompt, a student situation or an exit-ticket idea.
3. **Recheck on drift:** if any opening, lesson or card changes before integration, compare the actual opening text, objectives and cards again before building.
4. **Reviews and recording:** a fluent Spanish review, the instructor's review, pacing review and an authorized recording (one continuous track per language, measured alignment) all remain open.

**Not authorized now:** paid generation, push, merge and deployment.

**Update (Nov 28, D2):** `preview.html` (ChatGPT's offline gallery, which embeds the character portraits) is kept in the private likeness folder, not in this repository, until likeness approval (G8). Its `SHA256SUMS.txt` line still verifies the private copy (`docs/c12/characters/PRIVATE_LIKENESS_ASSETS.sha256`).
