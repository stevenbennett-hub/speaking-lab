# Learning Insights: data dictionary (Nov 28, 2026, proposal)

All records are **de-identified**. In the prototype every value is **fictional**. Real L1 imports would map Canvas export columns onto these fields after removing identities (see ARCHITECTURE §2).

## Response (one answer to one question)

| Field | Type | Meaning | Allowed values |
| --- | --- | --- | --- |
| `s` | string | Pseudonymous student code. In real use it is random for each session and never derived from a name or id | `F001`… in fictional data |
| `period` | string | Class period | `P1`, `P2`, `P5`, `P6` (fictional) |
| `path` | string | Course pathway | `hs` (high school), `col` (college) |
| `day` | string | Class day as a lesson key, never a date | `w01d1`… |
| `lesson` | string | Concept lesson id | `u1-respectful-audience`… |
| `q` | string | Question id: lesson plus the bank question id | `u1-speech-anxiety:q06` |
| `v` | string | Question **version** answered (the bank `version`) | semantic version, `0.1.0` |
| `lang` | string | Language of the question version answered. **Not** a proficiency measure | `en`, `es` |
| `attempt` | integer | Attempt number for this question | 1, 2, … |
| `choice` | string or null | Option chosen; `null` = **no answer** (missing) | option id or `null` |
| `correct` | boolean or null | Matches the key; `null` = **missing, not incorrect** | `true`, `false`, `null` |

## Question (as students saw it)

| Field | Meaning |
| --- | --- |
| `id`, `bankId` | Stable ids; never reused for a changed question. A change makes a new version. **Identity = `id@version`** everywhere in the analysis |
| `type` | `recall`, `conceptual`, `application` (academic) or `transfer` (real-world). Set by the author and confirmed by Mr. Bennett |
| `lesson`, `day`, `objective` | Where it belongs |
| `version` | The bank version. Results are always analysed per version |
| `prompt.en`, `prompt.es` | Exact wording in both languages |
| `options[]` | `id`, `text.en`, `text.es`, `correct` |

## SkillScore mastery (per student and lesson)

| Field | Meaning |
| --- | --- |
| `skillscore` | 0–100 practice score from `js/skillscore.js` rules. **Mastery = 80 or more**, reported apart from accuracy. Only at L3 (authenticated) could it come from real records, because it lives in students' browsers |

## Your Voice Matters (one optional feedback form)

| Field | Meaning |
| --- | --- |
| `day`, `lesson`, `period`, `path` | Context (no identity) |
| `r` | Answers by item id. `0` = "I didn't use it" (usefulness items), **not** a low rating. Scales are in `feedback-u1.json` |

**Comments:**
- Fields: `lesson`, `day`, `period`, `theme`, `en`, `es`.
- The theme is assigned by the instructor and never inferred automatically.
- No names or personal information. Anonymity is promised only when the actual Canvas survey setting has been verified.

## Derived measures

| Measure | Definition |
| --- | --- |
| First-attempt accuracy | correct first answers ÷ answered first attempts (missing excluded), with a 95% Wilson range |
| Subsequent-attempt accuracy | correct ÷ answered attempts after the first |
| Latest demonstrated understanding | correct ÷ each student's latest answered attempt per question **and version** |
| Matched growth | for the same students and the same question version: first answer against latest answer, with the number of matched answers |
| Attempted / completed | attempted = opened the questions (any first-attempt record) ÷ roster; completed = answered every question in scope ÷ roster |
| Understanding vs. transfer | for students who answered both kinds: recall and conceptual accuracy against real-world transfer accuracy (academic application shown apart). Never evidence of behavior outside class |
| Response rate (feedback) | feedback forms ÷ (students on the roster × lessons in scope). Averages describe respondents only |
| Completion | students with at least one answered first attempt ÷ students on the roster in scope |
| Missing | first-attempt records with no answer |
| Perceived understanding | mean of `yv-understand` (1–4) |
| Discrepancy | perceived ≥ 3.2 with first-attempt accuracy < 60%, or perceived ≤ 2.3 with accuracy ≥ 80% |
| Suppression | any count from 1 to threshold−1 is shown as "<5" (or "<10"), and its percentage is hidden too; complementary suppression within a set of cells; a cohort below the threshold hides the whole view |
| Unavailable | a measure that can't be computed (no answers, not enough evidence) shows "—" with the reason, never zero |

## Revision history

See `revision-history.schema.json`:
- `id`, `date`;
- `problem` and `evidence` (with links to the measures above);
- `proposal`, the instructor's `decision`, and `implemented` (curriculum and question versions);
- `followUp` (results after the change, with the caution that they show association, not causation).
