# Learning Insights: proposed architecture (Nov 28, 2026)

## 1. What the current site can and can't do

Speaking Lab is a static site on GitHub Pages. Each student's practice records (`speakup-learn-v1`, `speakup-skill-v1`, `speakup-unitquiz-v1`) live **only in that student's browser**.

**What that means:**
- **The site can't collect, aggregate or protect student records across devices.** It has no accounts, no server and no private storage, and the public repository and preview are not private.
- **It won't be made to:** adding collection would require authentication, a private data store, district approval and a data agreement.
- **Nothing in this proposal adds data collection to the site.**

## 2. Phased approach

| Phase | Data source | Where analysis happens | Status |
| --- | --- | --- | --- |
| **L0** (now) | **Fictional** data (seeded generator) | The prototype, opened locally | Built for review |
| **L1** | **Canvas**, the district-approved system: Before You Go exit tickets as New Quizzes (one per class meeting, `BEFORE_YOU_GO.md`), and Your Voice Matters as an ungraded Canvas survey (anonymity only as the verified setting allows) | **On the instructor's own computer:** the instructor exports CSV reports, and the prototype reads them locally, removes identities on load, and keeps only aggregate tables in memory | Proposed; needs Mr. Bennett's approval and the district's guidance |
| **L2** | De-identified **aggregate** files saved by the instructor (class-day and question tables, no student rows), compared across periods, units and semesters | The prototype, locally | Proposed |
| **L3** | District-approved, authenticated integration (for example Canvas APIs, LTI 1.3 or district data services) | A district-hosted service, never GitHub Pages | Research only; requires district IT, privacy review and approval |

### Canvas reports (checked Nov 28, 2026)

- **New Quizzes Student Analysis:** a CSV with each student's responses to each question, scores, and all attempts. It identifies students, so L1 de-identifies it on import.
- **New Quizzes reports** include item difficulty and a discrimination index.
- **New Quizzes Surveys:**
  - optional, ungraded surveys, with anonymous or identifiable responses;
  - generally available since December 2025, with response export in early 2026;
  - New Quizzes must be enabled by an account admin.
- **Before L1 (Mr. Bennett, Nov 28):** no data importer is built until he has examined a safe test export and the district has confirmed the approved workflow. Until then, all analytics data stays fictional.

### De-identification on import (L1 design)

1. The file is read in the browser from the instructor's disk; nothing is uploaded.
2. Names, Canvas user ids, SIS ids, emails and free-text fields that could identify a student are dropped immediately.
3. Each student becomes a **random code for that session only**. It is not derived from the name or id, so it can't be reversed and isn't kept.
4. Only aggregates (counts and percentages by question, choice, class day and period) can be saved, and the suppression of small groups (fewer than 5) applies.
5. Comments from anonymous surveys are shown to the instructor to code by theme. They are never stored in the repository and never summarized automatically.

## 3. Data flow

```
Canvas (district-approved)                     Instructor's computer (local only)                 Repository / site
  New Quizzes exit tickets  ──CSV export──▶   Learning Insights: read → de-identify →            nothing identifiable
  Your Voice Matters survey ──CSV export──▶   aggregate → suppress <5 → views                    (only the tools, docs,
                                               └─▶ optional: save aggregate tables                  fictional data and the
                                                   (no student rows) for trends                     revision history of
                                               Instructor decision ─▶ revision history entry ─────▶ curriculum changes)
```

## 4. Accuracy and privacy rules (corrections, Nov 28)

These come from ChatGPT's independent code review, relayed by Mr. Bennett. Each is tested in `tests/insights.test.mjs`.

1. **A question is its id and version.** Item analysis, latest attempts and every per-question count use both, so responses to different versions are never pooled.
2. **Discrimination needs real evidence.**
   - Each student counted needs at least 3 other answered questions (a "rest score").
   - At least 30 such students are needed, and their rest scores must vary.
   - Tied scores stay together; if that makes the upper and lower groups overlap, the statistic is unavailable.
   - Otherwise it shows as unavailable, with the reason, never as a number.
3. **Suppression covers counts and percentages.**
   - A rate is hidden when its denominator is below the threshold.
   - In a set of cells whose total is shown (answer choices, periods), one hidden cell hides the next smallest too: complementary suppression.
   - A whole filtered cohort below the threshold hides the entire view, so overlapping filters can't narrow to a few students.
   - The threshold is 5 by default (Mr. Bennett kept the proposed sizes) and can be raised to 10 under district policy.
   - **Residual risk:** an interactive tool can't block every comparison between filter combinations. Real data therefore stays on the instructor's computer, and only suppressed aggregate tables may ever be shared, for example with a PLC.
4. **Assessment types:** recall, conceptual, academic application and real-world transfer. The "Understanding vs. application" view compares the same students on understanding and transfer questions. A transfer answer is never evidence of behavior outside class.
5. **Growth uses the same students:** first against latest answer on the same question and version. A comparison across different groups of students is labelled as a change in who answered, not as learning.
6. **Attempted is separate from completed.** Attempted means the student opened the questions (any first-attempt record); completed means they answered every question in scope.

**Uncertainty:**
- Percentages carry a 95% (Wilson) range and a sample-size label.
- Recommendations based on fewer than 30 answers say they are a signal, not a conclusion.
- The 60%, 80% and 90% review points are provisional.

## 5. Analysis levels

**Filters:** course pathway, class period, unit, class day (lesson key), concept lesson, learning objective, question type, individual question version, question language, and the suppression threshold. The material version comes from the lesson file's `version`, and the question version from the bank's `version`.

## 6. What each measure means

The fields are defined in [DATA_DICTIONARY.md](DATA_DICTIONARY.md).

**Accuracy and growth:**
- **First-attempt accuracy:** share of first answers that were correct. This is the best signal for instruction.
- **Subsequent-attempt accuracy:** retries.
- **Latest demonstrated understanding:** each student's latest answer per question.
- **Growth:** first against latest within a lesson, and across class days with caution, because different lessons measure different concepts.

**Mastery and completion:**
- **SkillScore mastery (80+)** is a separate, evidence-weighted practice measure, not a percentage of correct answers. It is shown apart.
- **Completion:** students in scope who answered at least one question.
- **Missing:** shown separately, never as incorrect.

**Misconceptions and perceptions:**
- **Common misconceptions:** the most frequent wrong answer per question or objective, when it is chosen by at least 5 students and at least 12% of answers.
- **Perceived understanding, clarity, load, usefulness:** Your Voice Matters averages, labelled as perceptions. Where a perception and the evidence disagree, the lesson gets a discrepancy flag.

## 7. Privacy and governance

**Stored nowhere public:**
- student names, ids, emails, grades or individual records;
- credentials and API tokens (the read-along and narration toolkits ask for keys at the prompt and never save them);
- private Canvas exports.

**Never inferred:**
- English proficiency, from language-support settings or the question language chosen;
- ability labels;
- rankings of students or teachers.

**Never graded:** feedback, confidence, personality, personal disclosures and moral development.

**Advisory only:** every recommendation and item flag, with the instructor's decision recorded in the revision history.

**Retention:** local exports stay on district-managed devices, following district retention policy; the prototype keeps nothing after the page closes.

## 8. Open decisions for Mr. Bennett

1. Whether Canvas New Quizzes and Surveys are enabled in our district instance, and whether the district approves the L1 local de-identified workflow.
2. **Exit tickets:** the Before You Go pilot, which is three new questions per class meeting, including real-world application. Points and the review of both languages are still to decide.
3. The Your Voice Matters instrument ([YOUR_VOICE_MATTERS.md](YOUR_VOICE_MATTERS.md)): its wording, the rotation and the Spanish review.
4. **Thresholds** (retained Nov 28 as provisional):
   - 60%, 80% and 90% for the advisory recommendations;
   - 30 answers for discrimination, with 3 other questions per student;
   - 20 per language for the EN/ES comparison;
   - 20 students for the transfer comparison;
   - 5 for suppression, with 10 available.
