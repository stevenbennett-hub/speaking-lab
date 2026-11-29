# Teacher Studio — Learning Insights, Your Voice Matters and continuous improvement (proposal, Nov 28, 2026)

**Status:** a planning proposal and an instructor-only prototype with **fictional data**. Nothing here is on the student site, nothing collects data, and nothing is deployed. It is on the long-term roadmap ("Phase L") and does **not** interrupt the current priorities: the Unit 1 Conversations audio, the synchronized read-along and the storytelling pilot.

**Goal (Mr. Bennett):** use evidence of student learning, and students' own voices, to improve classroom instruction and the Speaking Lab curriculum. Never to rank or label students or teachers.

## Contents

| Document | What it covers |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Data flow, privacy and governance, what GitHub Pages can't do, Canvas import, phases |
| [DATA_DICTIONARY.md](DATA_DICTIONARY.md) | Every field the prototype uses, its meaning and its allowed values |
| [ITEM_ANALYSIS.md](ITEM_ANALYSIS.md) | The question-analysis framework: statistics, thresholds, review flags and their limits |
| [BEFORE_YOU_GO.md](BEFORE_YOU_GO.md), `before-you-go-u1-plan.json` | Canvas exit tickets: one per class meeting, three new questions including real-world application; the generated coverage plan (no items or keys) |
| [YOUR_VOICE_MATTERS.md](YOUR_VOICE_MATTERS.md) | The proposed Unit 1 feedback instrument in English and Spanish, generated from `feedback-u1.json` |
| [IMPROVEMENT_WORKFLOW.md](IMPROVEMENT_WORKFLOW.md) | Design → Teach → Collect Evidence → Analyze → Improve, and the curriculum revision history |
| `revision-history.schema.json`, `revision-history.json` | The revision-history format; the real log starts empty |

**Prototype:** `tools/insights/learning-insights.html`, also shipped in the review kit as `Learning-Insights-Prototype/`.
- Filters: pathway, class period, class day, concept lesson, objective, question and question language.
- Views: Overview, Objectives (by period), Questions (item analysis per version), Understanding vs. application, Student voice, Recommendations (advisory), Growth (matched), Improvement log.
- The analysis follows the corrections of Nov 28 (ARCHITECTURE §4).
- Its fictional data comes from `tools/insights/make-fictional-data.mjs`, a seeded generator. It uses the real Unit 1 practice-bank questions with invented answers, and the planted patterns are labelled.

## Guardrails that hold everywhere

**Evidence and perceptions:**
- **Assessment evidence** (answers) is shown apart from **student perceptions** (Your Voice Matters). Where they disagree, the lesson is flagged for the instructor's review.
- **Missing is not incorrect:** unanswered work is counted as missing, never as wrong. Attempted and completed are counted separately.
- **Unavailable is not zero:** a measure without enough evidence shows "—" with the reason.
- **Transfer answers are hypothetical:** never evidence of behavior outside class.
- **SkillScore mastery** is shown apart from percentage accuracy.

**Questions:**
- **A hard question is not a defective question.** Item flags ask for a review, show the evidence, and change nothing.
- Results stay tied to the **question id and version** that students actually answered.

**Decisions:**
- **Recommendations are advisory** and need the instructor's judgment. The curriculum is **never** changed automatically by analytics or AI.
- **Association is not causation:** improvement after a change is evidence, not proof.

**Privacy:**
- **No identifiable records** on GitHub Pages or in the public repository: no names, grades, credentials or API tokens.
- Small groups (fewer than 5, or 10 if chosen) are suppressed, including their percentages, complementary cells and small filtered cohorts.
- No ranking of students or teachers.
- **Language-support settings are never treated as English proficiency.** The English/Spanish item comparison is about the question's wording.
- Feedback, confidence, personality, personal disclosures and moral development are **never graded**.
