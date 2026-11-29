# Beyond the Lesson — remaining units

## Status and scope

Creative draft handoff for instructor review. 45 closings across Units 2–6 and optional Extended Learning (90 language scripts); 45 bilingual optional transfer prompts. Combined with the separate seven Unit 1 closings, the planned curriculum contains 52 opening and 52 closing conversations. This package does not modify Unit 1, the repository, or the live website.

## Files

- `recaps-draft.json`: canonical combined manifest. Per-unit JSON files are subsets for convenient review; import either combined or per-unit, never both.
- `unit-*-scripts.md`: readable bilingual scripts, with exact opening IDs and learning objective text.
- `preview.html`: self-contained text gallery with existing reference portraits, unit and language selectors. No audio or student tracking.
- `VALIDATION.md` and `SHA256SUMS.txt`: structural checks and file hashes.

## Integration contract for Claude

1. Keep this as creative inventory only until Unit 1's complete learning cycle has been reviewed and approved. No new implementation is requested now. Reconcile with the current Unit 1 closing schema after that review. Do not replace existing openers or alter question banks, SkillScore, calendar, language settings, or private assessments.
2. Map each recap to its exact `opening_id` and `lesson`. `opening_source_sha256` identifies the entire source JSON; transcript hashes use canonical sorted-key compact UTF-8 JSON as documented in the generator (not a production `rev`). If the baseline changes, compare the actual opening text, learning objectives and cards before integrating. `opening_cards_for_context` lists verified opening reference cards, not proposed image or assessment placement. `objective_refs` uses the source lesson's `learn` objective key, not invented numeric IDs.
3. Retain the existing cast/voices, student-facing terms and high-school/college pathway constraints. All recap scripts remain unapproved until instructor and fluent Spanish review. Preserve the optional Extended catalog order 01, 02, 04 (toast), 03 (awards), 05 (farewell); the original episode IDs must not change. Extended items have no scheduled class day. The farewell is a practice event for Imani's upcoming graduation; other characters have not graduated. Preserve the separate optional Unit 6 hallway coda and the prologue.
4. Render each recap after its own Guided Learning concept and before independent practice as agreed for Unit 1, subject to final pacing review. Do not require students to play audio, answer a reflection, or complete a separate graded task. The transfer prompts are optional drafts for conversation closure or teacher-selected daily exit tickets; avoid duplicating the opening reflection and don't show an answer before independent assessment. Do not grade personal disclosures, values or feelings. Hypothetical answers are always acceptable. Distinguish real-world transfer from proof of actual behavior.
5. No audio or timing files included. When authorized after Unit 1 validation, produce one continuous track per language with the same character voices, measured alignment on the final audio, and human listen-through. Do not calculate timing from word counts. No paid generation, push, merge or deployment is authorized.
6. Keep the storyline grounded: unsupported social post remains unverified until Mateo removes it in U2 E6; evidence is not invented; Imani gives partners autonomy; Jordan respects Maya's privacy; the U6 peer-practice proposal is fictional, voluntary and unapproved, not the assigned speech topic. No instantaneous transformation or forced student disclosure.

## Pending gates

Human review of each script, Spanish naturalness, full instructional alignment against final Unit 1 model, timing and audio production, implementation and browser/accessibility testing. No live student data or grades are included. Structural validation does not establish instructional effectiveness.
