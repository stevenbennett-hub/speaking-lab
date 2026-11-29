# C12 Phase C: status (Nov 27, 2026, draft)

Everything here is a draft, committed on `dev` on this machine only. Nothing was pushed or deployed, and nothing paid was generated.

## Built and tested

| Feature | Where to see it |
| --- | --- |
| **Unit 1 Review** (`#/review/u1`): six sections shown one at a time, with a stepper. Focus moves to each section heading. | Review Hub → "New", or **Begin Unit Review** on the last Unit 1 lesson |
| 1. **Remember the Journey:** a short story that reconnects the seven lessons, with a link to each. The audio script is prepared but not recorded; voices need G8/G9 and a separate authorization. | Section 1 |
| 2. **Review the Big Ideas:** key terms, takeaways and diagrams read directly from each lesson, never copied. Each item links to its card. | Section 2 |
| 3. **Make the Connections:** four scenarios, each combining 2–3 lessons' skills, with feedback in words and card links. Nothing is saved. | Section 3 |
| 4. **Challenge Yourself:** 25 questions from a separate bilingual pool of 42, which includes 7 college items. Each attempt gets a new deterministic set, with at least 3 questions per lesson. Practice only. | Section 4 |
| 5. **Your Personalized Study Plan:** lessons below proficiency, then the cards behind the questions missed on the last quiz. Lessons not yet started point to their Challenge. | Section 5 |
| 6. **Prepare for Your Assessment:** points students to your Canvas assessment. The review is never graded, and speeches are assessed separately. | Section 6 |
| **Communication Essentials:** a proficiency badge in every Unit 1 lesson on the student's pathway, plus at least 80% on the practice quiz. It is labeled as conceptual, not a formal grade or a speaking result, and it also appears in My Learning Journey. | Sections 5 and My Achievements |
| **Pathway fix (ChatGPT's review):** each pathway now has its own proficiency track, and evidence is shared. A high school 100 becomes **79** on the college pathway until the college objective is shown. The high school badge stays earned and is explained. Shared objectives aren't repeated, and college proficiency follows after a few college answers. | Any Unit 1 lesson on the college pathway |
| **Question-bank quality review:** plausible distractors replace throwaway ones; the "table" example now works in both languages; the length cue is checked in both directions; reading load was measured. | `docs/c12/QUESTION_BANK_REVIEW.md`, `QUESTION_BANKS.md` |
| **Card deep links** (`#/concept/<id>/card/cNN`), used by the study plan and the Big Ideas | Anywhere a card is linked |

## Decisions recorded (Nov 27)

- **Provisionally approved, to be evaluated in classroom use:** half credit for questions answered correctly in an earlier round, and 4 of the last 5 correct before crossing 80 or 90.
- **Guessing is described as discouraged, not impossible.** Measured over four full rounds:
  - With the current constants, 5–14% of random guessers reach 80, depending on the bank. None reaches Conceptual Mastery.
  - An option, not applied: a below-80 loss of −5 would cut that to 0.5–3.4%, and real learners are unaffected. This is a G3 decision for you (`SKILLSCORE.md`, "Guessing").
- I-57, I-58, I-59, I-60 and I-61 stay open. ChatGPT handles the remaining visual corrections.

## Private formal assessment (not in this repository)

`Unit1-Formal-Assessment-Bank-PRIVATE.docx` was delivered to Mr. Bennett separately. It contains:
- 56 items: 42 core (6 per lesson), 7 alternates and 7 college items;
- the objective-alignment blueprint, cognitive levels, answer key with rationales, and test-assembly recommendations (a 28-question form, plus the college and make-up variants).

It is never committed to the repository or included in the website, previews, review kits or archives. A test fails if any repository file contains its marker or a formal-assessment file name.

## G7: classic practice tests

The existing Unit 1 practice test and the cumulative practice final stay exactly as they are. Once you approve the new review and quiz, the classic Unit 1 practice test will be replaced in navigation and archived, not deleted.

## Testing

- 463 unit tests:
  - the pathway switch at 80, 90 and 100 on every bank;
  - a 1,000-guesser simulation per bank and pathway;
  - the unit-review core and data;
  - the production filter;
  - the formal-assessment exclusion check.
- Browser:
  - the full suite;
  - `learn_c12c.py`, with 24 checks: the six sections, quiz scoring and storage, study plan, Communication Essentials, college pathway, Spanish, 200% zoom, dark mode, print and card deep links.

## Still to do (your review)

- All Phase C content: the journey text, the scenarios and the 42 practice questions, which are drafts.
- A human Spanish review.
- VoiceOver testing.
- The formal bank, before you load it into Canvas.
