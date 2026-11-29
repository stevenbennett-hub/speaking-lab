# C4/C5 integration record, C3 review corrections, and notes for ChatGPT (Units 3 and 4)

**Nov 25, 2026.** Baseline: C3 (`7ddfb38`, 360 tests), accepted by Mr. Bennett. Packages: `speaking-lab-C4-unit3-handoff.zip`, `speaking-lab-C5-unit4-handoff.zip`. Everything stays **draft**; nothing is approved, deployed, pushed or merged. No audio.

## Integrated
- **Thirteen lessons, unchanged by id** (0.1.0): Unit 3 `u3-informative-foundations` (w06d1), `u3-speech-openings-closings` (w06d2), `u3-roots-achievements` (w06d3), `u3-challenges-legacy` (w06d4), `u3-true-stories` (w06d5), `u3-presentation-aids` (w07d1), `u3-rehearse-revise` (w07d3); Unit 4 `u4-delivery-methods` (w09d1), `u4-concrete-directions` (w09d2), `u4-plan-process` (w09d3), `u4-step-visuals` (w09d4), `u4-props-and-speaking` (w09d5), `u4-demo-rehearsal` (w10d1). Validator: 0 errors, 0 warnings in 40 files. Each learning objective is the day's objective word for word. Protected days (w07d2, w07d4, w07d5, week 8, w10d2–w10d5) have no lesson.
- **Placements** merged as drafts, as Mr. Bennett directed; **objective checks** merged by day (all 13 revisions matched `--rev`).
- **Visuals:** 52 SVGs (26 designs) copied exactly; all hashes match (`docs/learn/visuals/u3-` and `u4-visual-integrity.sha256`, tested). Self-contained, white panel, bilingual titles and descriptions.
- **Narration inventory:** 1,270 scripts (635 English, 635 Spanish) = 788 + 256 (C4) + 220 (C5) + 6 (three proposed college checks); unique ids and languages, current revisions, no placeholder text.

## C3 review corrections (authorized by Mr. Bennett)
- **Unit 2 checks:** rewritten from his ten question directions; correct answers c, a, b, b, a, c, a, c, b, a; Spanish, distractors and feedback for each choice (I-28 resolved). No two checks in the course now share a question.
- **Proposed college checks** (id `col`, draft) for w01d4, w02d2 and w04d1 from their college objectives; the college pathway now sees a check on those days; high school is unchanged (I-33, for his review).
- **"professor" → "teacher"** in `u2-gale-search-strategies` and `u2-reading-research-notes` (0.1.1 each); Spanish "profesor" kept (I-31 resolved).
- **Outline diagrams** (`u2-speech-outlines` 0.1.1): concept-1 is now "From thesis to main points" with "Thesis / your central idea in one sentence"; A. Evidence and B. Explanation on separate lines; sub-labels 23 → 25 px; alt text matches. Concept-2: cue-card labels 21 → 24 px; line breaks between meaningful phrases. Layout, colors and connectors unchanged; four hashes regenerated (I-32 resolved).
- **Review documents:** issue text now takes counts from the data (`{{lessons}}`, `{{scripts}}`…), so the packet can't go stale; resolved issues are shaded and labeled; the Decision Summary was compacted to stay short with 33 lessons.
- **Test helper fix:** the schedule mirror used the unused spring pacing plan for weeks 6–8; it now matches the site.

## For ChatGPT (not changed by Claude)
1. **Units 3–4 objective checks (I-35).** Distinct questions, but the answers rotate b, c, a…; one generic feedback line for every wrong answer; explanations repeat the answer; several distractors are implausible ("Change the speech into a campaign", "Evaluating the speaker’s clothing", "Submit an unrelated written essay"). w10d1 has a college objective but no college check. Suggested: the Unit 2 approach.
2. **Units 3–4 visuals (I-36), no redesign:** consistent icon meanings (the person, speech-bubble and document icons stand for different ideas; Safe and Find both use a check mark; Check uses a magnifier); mid-phrase line breaks (e.g. "cite / it.", "compete with / speech.", "turning / point.", "key / phrase.", "room to / respond.", "adaptarse a un / cambio."); 16–17 px labels inside miniature slides and cards in four lessons (about 13–14 px on a MacBook card; Enlarge helps).
3. **Spanish term for "speaking outline" (I-37):** "esquema para hablar" (daily objectives, Unit 1) vs "esquema de exposición" (Unit 2 outline lesson). Mr. Bennett to choose; then align the lesson.

## Scheduling
Three placements fold for one group (spring odd w06d4 and w06d5; fall odd high school w10d1), plus folded work, speech and reflection days with no lesson. Options and a proposed "short-week review" are in `review/SCHEDULING_REVIEW.md` (I-34). Pacing is unchanged; the test lists the three folds exactly, so it fails if a new fold appears.
