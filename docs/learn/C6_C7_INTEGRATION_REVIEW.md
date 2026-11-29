# C6/C7 integration record, C4/C5 review corrections, and notes for ChatGPT (Units 5 and 6)

**Nov 25, 2026.** Baseline: C4/C5 (`7f22e43`, 367 tests), recommended by ChatGPT's independent review. Packages: `speaking-lab-C6-unit5-handoff.zip`, `speaking-lab-C7-unit6-handoff.zip`. Everything stays **draft**; nothing is approved, deployed, pushed or merged. No audio.

## Integrated (counts from the repository)
- **Fourteen lessons, unchanged by id** (0.1.0): Unit 5 `u5-stories-attention` (w11d1), `u5-choose-story` (w11d2), `u5-narrative-arc` (w11d3), `u5-vivid-details` (w11d4), `u5-narrative-rehearsal` (w11d5); Unit 6 `u6-debatable-question` (w13d2), `u6-claim-arguments` (w13d3), `u6-evidence-map` (w13d5), `u6-sound-reasoning` (w14d1), `u6-fallacies-ads` (w14d2), `u6-persuasive-slides` (w14d3), `u6-counterargument` (w14d4), `u6-persuasive-closing` (w15d2), `u6-persuasive-rehearsal` (w15d3). The earlier Unit 6 lessons and the credible-sources review are unchanged.
- **Totals now:** 47 draft concept lessons, 48 placements, 46 objective-check days (61 checks), validator 54 files with 0 errors and 0 warnings.
- **Placements** merged as drafts as directed; every one is taught in all four groups on both pathways (no new folds). **Objective checks** merged by day; all 14 revisions matched `--rev`.
- **Visuals:** 56 SVGs (28 designs, two college-only) matched their manifest on arrival; 25 were then refined for line breaks (below) and the manifests regenerated (`docs/learn/visuals/u5-`, `u6-visual-integrity.sha256`).
- **Narration inventory:** 1,748 scripts (874 English, 874 Spanish) = 1,270 + 172 (C6) + 304 (C7) + 2 (the w10d1 college check); unique, current, no placeholder text.

## C4/C5 review corrections (as Mr. Bennett directed)
- **Units 3–4 checks:** all thirteen rewritten to the Unit 2 standard (correct answers a, c, c, b, a, b, c, b, a, c, a, b, a; feedback for each choice; explanations that teach; Spanish). I-35 resolved.
- **College checks (draft):** w01d4 keeps the textbook explanation and the artifact ("objeto significativo" in student-facing Spanish; the college objective itself still says "artefacto"); w02d2 names completing the key-word outline **and** rehearsing extemporaneously; w04d1 keeps the Peer-Reviewed filter, main claim and Cite tool; new w10d1 names the full timed rehearsal with props **and** submitting the preparation outline.
- **Visuals, Units 3–6** (`tests/tools/visual-refine.py`, one time, idempotent; 76 of 108 files): interchangeable person/speech-bubble/document icons removed from the six numbered step diagrams (the numbers keep the order; text centered in each box); Find shows a magnifier and Check a check mark (they were swapped); Manageable shows a clock; 106 labels re-wrapped between phrases (never after "a", "the", "de", "la"…); 116 descriptions raised from 22–23 to 24 px where they fit; 16 mini-slide labels raised to 18–20 px; the narrative-arc "Turning point" and "After" labels moved off the line. Content, layout, colors and connectors are unchanged. I-36 resolved. The corrected Unit 2 outline diagram is kept.
- **Terminology:** a consolidated proposal (`review/TERMINOLOGY_PROPOSAL.md`) lists every place "esquema de exposición" and "público" would change, including 17 daily-objective entries in `lessons.json`. Nothing changed; it needs authorization (I-37).
- **Scheduling:** a separate implementation proposal (`review/SCHEDULING_PROTECTION_PROPOSAL.md`): three kinds of planned work, optional fallbacks (Feb 17; Oct 15), research recovery (Sep 16–17), makeup speech time, and a read-only Schedule Health report. Nothing built (I-34, I-42).

## For ChatGPT (not changed by Claude)
1. **Units 5–6 checks (I-38):** they meet most of the standard. Each explanation repeats the correct answer's feedback word for word; write an explanation that says why the objective matters.
2. **Units 5–6 visuals (I-40):** three different diagrams share the title "Compare storytelling choices" (`u5-stories-attention` concept-2, `u5-vivid-details` concept-1 and concept-2); many step boxes hold only a label with large empty space; the files carry no `lang` or description (the lesson's alt text is what screen readers hear).
3. **Spanish:** see I-37 once Mr. Bennett decides.

## For Mr. Bennett
- **College narrative time (I-41):** `units.json` says 3–5 minutes for college; the w11d5 college objective says 4–6.
- **Heaviest classes (I-39):** w13d1–w13d3 together reach 49 HS / 58 college known minutes of 90.
- **Lost presentation time (I-42):** fall odd demonstration and spring even narrative speeches each have one speech class instead of two.
