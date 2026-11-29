# Continuous improvement workflow and curriculum revision history (Nov 28, 2026, proposal)

**The cycle:** Design → Teach → Collect evidence → Analyze → Improve, then repeat.

| Step | Who | What |
| --- | --- | --- |
| **Design** | Mr. Bennett, with ChatGPT and Claude drafts | Objectives, cards, questions (with ids and versions), exit tickets, Your Voice Matters items |
| **Teach** | Mr. Bennett | The lesson as planned, with the class day and lesson version noted |
| **Collect evidence** | Canvas (district-approved) | Exit-ticket answers (New Quizzes) and optional feedback (ungraded survey) |
| **Analyze** | Mr. Bennett, using Learning Insights locally | Evidence and perceptions shown apart; item flags and advisory recommendations |
| **Improve** | Mr. Bennett decides | A recorded change to instruction or materials, or a decision to change nothing. Nothing changes automatically |

## Revision history

The real log is `docs/insights/revision-history.json`. It starts empty; the format is in `revision-history.schema.json`. Each entry records:
1. **The problem**, stated in instructional terms, never as a judgment of students.
2. **The evidence:** the measures, with question ids and versions, sample sizes, the class days and periods involved, and student comments by theme.
3. **The proposed adjustment:** what would change (a card, an example, a question version, the pacing) and what stays the same (objectives and expectations).
4. **The decision:** approved, declined or deferred, with the reason. Only Mr. Bennett decides.
5. **Implementation:** the date or class day, and the lesson and question versions before and after.
6. **Follow-up:** later feedback and assessment results for comparable students and questions.

**Interpreting follow-up results:**
- A change in results after an adjustment is **evidence of an association, not proof that the adjustment caused it**: students, days, periods and conditions differ.
- Comparisons are made only on the same question version, or with the version change stated.

A fictional example appears in the prototype's Improvement log (CI-001).
