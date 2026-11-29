# Episode 1 pilot and casting verification — draft

**No paid generation authorized.** User selected four voice IDs; actual voice suitability, access, licensing and bilingual pronunciation are unverified. Check using available account metadata and free previews, without triggering generation. Request permission before any charge. Preserve formal narrators Adam and Marto and existing ledger.

## Stage A — voice checks
- Verify the selected IDs, adult synthetic voice availability, permitted use and model/language support. Do not silently substitute a voice.
- Use `auditions.json`: 3 short lines per character per language (24 lines total). Assess expressive contrast, pronunciation, intelligibility, warmth and comfort; avoid forced regional stereotypes. Use a fluent Spanish reviewer. Spanish text is draft.
- Raw spoken text count: EN 737, ES 762, total 1499 characters (Unicode code points, excludes tags and overhead). This is **not a credit quote**. Confirm current model pricing, request overhead, retries, remaining balance and plan limits before proposing a cap. No automatic retries beyond any approved cap.

## Stage B — episode 1
Use the exact original `u1-conversation-01` turns in `unit1-conversations-draft.json` (unchanged from C10.11A). Maya/Veronica opens; Jordan/Marcos responds. Both languages, 7 turns each. Spoken text EN 664, ES 747 characters; total 1411. Target 60–90 seconds per language, not a fixed duration. Do not add spoken speaker labels or fabricated dialogue.

- Compare a per-turn multilingual TTS approach with a supported dialogue model using verified pricing and capabilities. Start with one method only after approval. Preserve exact scripts and speaker order. Avoid background music by default; speech intelligibility first. Gentle turn gaps, no excessive effects; match loudness without clipping. Suggested mastering target −16 LUFS integrated stereo (or −19 mono), true peak ≤ −1 dBTP; measure output, do not claim compliance until tested.
- Save original takes, final audio, exact text hash, model, voice IDs, settings, actual duration, per-request and total credits, and any retries. Proposed filenames `u1-conversation-01.en.mp3` and `.es.mp3`.
- Provide a local HTML review with working controls, accessible transcripts, language selection, and no autoplay. Test district Chrome/Mac and VoiceOver. No audio or secrets in this package. Do not commit API keys or instructor-only records to public site.
- After instructor approves pilot, estimate remaining six episodes separately. Keep C12 Phase C/D independent; Phase E integration requires separate approval. Preserve the original seven bilingual script drafts byte-for-byte; any future changes use a new version and review.
