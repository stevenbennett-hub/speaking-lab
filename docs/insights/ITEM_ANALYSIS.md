# Question analysis framework (Nov 28, 2026, proposal)

**Purpose:** help the instructor decide whether to **reteach a concept** or **revise a question**. A difficult question is not a defective question, so every flag is a reason to look, never an automatic change. All statistics are on **first attempts**, per **question id and version**. The math is in `tools/insights/insights-core.js` and tested by `tests/insights.test.mjs`.

## Statistics

| Statistic | How it is computed | When shown |
| --- | --- | --- |
| Responses (n) | answered first attempts; unanswered counted separately as missing | always (counts below 5 suppressed) |
| % correct (difficulty) | chose the key ÷ n | n ≥ 5 |
| Choice distribution | share choosing each option, with complementary suppression (a second small cell is hidden when one is) | n ≥ 5 |
| Upper and lower groups | about the top and bottom 27% of students by **rest score** (first-attempt accuracy on the *other* questions in scope, counting each question version separately); tied scores stay together | n ≥ 30 students who each answered ≥ 3 other questions, rest scores vary, groups don't overlap |
| Discrimination index | p(upper) − p(lower) | as above; otherwise **unavailable** with the reason |
| Point-biserial | correlation of item correctness with rest score | as above, and only when answers to the item vary |
| Distractor effectiveness | a working distractor is chosen by ≥ 5% and by the lower group at least as often as the upper | n ≥ 30 |
| English and Spanish versions | % correct per language version | ≥ 20 answers in **each** language |

## Review flags (advisory)

| Flag | Rule | What it does **not** mean |
| --- | --- | --- |
| Check the key | The most chosen distractor is chosen more often by the upper group than the key is | Not proof of a key error. The wording may be misleading |
| Possibly ambiguous | A distractor gets ≥ 30% and is within 15 points of the key | Not proof that two answers are right |
| Low discrimination | index < 0.10 (n ≥ 30) | It may be easy, hard or measuring something else |
| Difficult | < 40% correct on the first try | **Difficult is not defective.** Check whether the concept needs reteaching first |
| Rarely chosen option (info) | a distractor chosen by < 3% (n ≥ 30) | Information only: the option may not be plausible |
| EN/ES differ | ≥ 20 points apart with ≥ 20 answers in each language | A cue to check the translation. **Never** a statement about students' English |

## Assessment types and transfer (Nov 28)

**Types:**
- Every question has a type: **recall**, **conceptual**, **academic application** or **real-world transfer**.
- The prototype's fictional data uses Claude's proposed classification of the practice-bank items it borrows; Mr. Bennett confirms types for real items.

**The understanding vs. application view:**
- It compares the same students' recall and conceptual accuracy with their transfer accuracy.
- A gap is flagged at 70% or more on understanding and 20 or more points lower on transfer, with at least 20 students.
- A gap points to more real-world examples, a Take It With You discussion or an interactive lab.

**Caution:** a transfer answer is about a described, hypothetical situation, never evidence of what a student does outside class.

## Rules

- **Small samples:** discrimination and the language comparison are hidden below their minimums. Class-sized samples are noisy, so trends across periods and semesters count for more than one class day.
- **Versions:** results for an edited question start a new version. Older results stay with the old version and are never mixed; this includes latest-attempt and growth measures.
- **Dismissing flags:** the instructor can dismiss a flag for the session (page memory only). The decision to act or not belongs in the revision history.
- **Decisions:** a question revision is recorded in the revision history: evidence, proposal, the instructor's decision and the new version.
- **No automatic changes:** analytics never edit questions, keys, objectives or expectations.

## Classroom recommendations (advisory)

These come from first-attempt and latest accuracy, misconceptions, item flags and clarity ratings:

| Recommendation | When it's suggested |
| --- | --- |
| Whole-class reteaching | first-attempt accuracy below 60% **and** the same students' later answers below 80% |
| Brief whole-class check | first-attempt accuracy below 60%, but the same students' later answers reached 80% |
| Small-group review | first-attempt accuracy from 60% to 79% (a count only, with no names) |
| Another example for a misconception | a frequent wrong answer (≥ 5 students and ≥ 12%) |
| Question review before reteaching | any review flag on the lesson's questions |
| More real-world examples or a lab | an understanding-vs.-transfer gap |
| Material clarification | average clarity rating ≤ 2.3 |
| Enrichment | ≥ 90% on first and latest attempts |

**With fewer than 30 answers,** each recommendation says it is a signal, not a conclusion.

**Each recommendation comes with:**
- a short suggested activity;
- the lesson's location, `#/concept/<id>` and its card deep links.
