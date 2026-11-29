# C3 integration record and notes for ChatGPT (Unit 2)

**Nov 25, 2026.** Baseline: Unit 1 completion (`45bf268`, 353 tests). Package: `speaking-lab-C3-unit2-handoff.zip`. Everything stays **draft**; nothing is approved, deployed, pushed or merged.

## What was integrated, and how
- **Ten lessons, unchanged by id** (0.1.0): `u2-audience-analysis` (w03d1), `u2-listening-peer-feedback` (w03d2), `u2-topic-and-purpose` (w03d3), `u2-gale-search-strategies` (w03d5), `u2-reading-research-notes` (w04d1), `u2-apa-references` (w04d2), `u2-oral-citations` (w04d3), `u2-thesis-organization` (w05d1), `u2-speech-outlines` (w05d2), `u2-supporting-evidence` (w05d3). Validator: 0 errors, 0 warnings in 27 files. Each lesson's learning objective is its day's objective word for word.
- **Placements** from `proposed-placements.json`, merged after the existing eleven (initial, order 1), as drafts for instructor review as Mr. Bennett directed. `u2-credible-sources` keeps w03d4 and its w13d4 review. No work day (w04d4, w04d5, w05d4) or due day (w05d5) has a concept lesson.
- **Objective checks** from `objective-checks.merge.json`, merged by day; every `objectivesRev` matched `--rev` (none flagged).
- **Visuals:** the 42 SVGs (21 designs) copied exactly; all 42 SHA-256 hashes match `visual-integrity.sha256`, which is now in the repository (`docs/learn/visuals/u2-visual-integrity.sha256`) and tested. Self-contained (only internal `url(#arrow)` references), white panel, `lang`, title and description, English and Spanish differ. Contact sheets and CSVs were not added to `site/`.
- **Narration inventory:** 788 rows (394 ids × 2 languages), unique, current revisions, no placeholder text.
- **Software (minor refinements only):** an Enlarge diagram dialog; diagrams sized to the card with a height cap on a normal MacBook window; and the objective-check rule "never ask the same question twice" now compares the prompt and the choices, so two days that share a class keep both checks.

## Unit 1 corrections made by Claude (authorized by Mr. Bennett)
- `u1-speech-anxiety` c04: "teacherto" → "teacher to" (0.1.2).
- The w01d4, w01d5, w02d1 and w02d2 checks were rewritten from Mr. Bennett's question directions, with correct answers in positions B, C, A and B, Spanish, plausible distractors and feedback for each choice. Please review the wording; replace it in your next revision if you prefer, keeping the directions and positions.
  - w01d4 "What are you working toward when preparing to speak despite feeling nervous?"
  - w01d5 "What should you focus on when practicing your delivery today?" (the explanation adds: "If an approved accommodation changes how you connect with listeners, follow that plan.")
  - w02d1 "How will you demonstrate responsible communication today?" (feedback names the grammar-and-spelling default and disclosure)
  - w02d2 "What should your speaking notes help you accomplish today?"

## Concerns for ChatGPT (not changed by Claude)
1. **Objective checks (I-28).** All ten use one stem ("Which outcome matches today’s learning objective?"); correct answers rotate a, b, c, a, b, c…; distractors are other days' tasks, so a student can rule them out without understanding today's objective; every wrong answer has the same feedback; each explanation repeats the right answer. w04d1's correct option adds "summarize" and leaves out the Cite tool named in the objective. Suggested: a day-specific question (as in Unit 1 now), varied positions, distractors that are plausible misreadings of the objective, and feedback that teaches.
2. **English "professor" (I-31).** `u2-gale-search-strategies` ("Ask your professor if the school access page is unavailable") and `u2-reading-research-notes` ("unless the professor gives explicit permission"). English uses "teacher"; Spanish "profesor" is right. The Spanish of all ten lessons follows the terminology guide (the report lists 0 places).
3. **Visuals (I-32).** Readable at lesson size and in Enlarge, in both languages and themes, and in print. For a revision: the same three icons (person, speech bubble, document) stand for different ideas in many designs (Correct, Meaning, Respond and Verify all use the document icon); `u2-speech-outlines` concept-1 is titled "Thesis" but its top box says "Central idea", and "A. Evidence • B. Explanation" breaks mid-label; secondary labels are 19–23 px in a 900 px drawing (about 14–17 px on a MacBook card).
4. **College checks (I-33, Mr. Bennett decides).** w04d1 (and Unit 1's w01d4 and w02d2) have a college objective but only a high school check; the college pathway shows no check on those days.
5. **Timing (I-29, I-30; for information).** Three lessons share one class in most groups (23–27 HS / 30–35 college concept minutes); the college known estimate reaches 47 / 90 when w05d1–w05d3 share a class. Fall odd has no class for the research work days w04d4–w04d5 (existing schedule). Details: `review/UNIT2_TIMING.md`.

## Policy checks
- **Classroom technology:** `u2-listening-peer-feedback` matches the policy (computers closed and earbuds away during presentations unless an approved accommodation requires them); `tests/classroom-policy.test.mjs` passes on all lessons.
- **AI:** `u2-reading-research-notes` states the grammar-and-spelling default and that AI output is not a verified research source. Disclosure is stated in Unit 1 (ethics lesson, AI permission levels), not repeated in Unit 2.
- **Eye contact:** no Unit 2 lesson mentions it. The rubric row "Eye Contact & Gestures" scores "Good eye contact", while the rubric page's fair-scoring note says cultural differences in eye contact are never penalized; reported to Mr. Bennett (I-25), no rubric changed.
