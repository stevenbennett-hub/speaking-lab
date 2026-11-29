# C12 Phase B: status (Nov 27, 2026, all seven Unit 1 lessons)

Everything here is a draft, committed on `dev` on this machine only. Nothing was pushed or deployed, and nothing paid was generated. No question is approved: every bank waits for Mr. Bennett's review.

## Built and tested

| Feature | Where to see it |
| --- | --- |
| **SkillScore Challenge for all seven Unit 1 lessons:** 129 draft bilingual questions, 18–19 per lesson, including 20 college-only questions. Each question is mapped to an objective, a tier and a lesson card. | The last card of any Unit 1 lesson. Every question is listed in `docs/c12/QUESTION_BANKS.md`. |
| **Seven lesson badges**, earned at 80 and kept, with Advanced (90) and **Conceptual Mastery** (100) marks. Names per G2: Respectful Listener, Connected Communicator, Communication Builder, Confidence Builder, Expressive Speaker, **Ethics in Communication**, Rehearsal Ready. | Completion screen, My Learning Journey |
| **Exhaustion fix:** rounds end with "Round complete" and **Start a fresh round**. Review credit is half; options are shuffled per round; the steady-evidence guard applies; pathway rules are clarified; EN/ES share one record. | `SKILLSCORE.md` rules 6–11 and example D |
| Completion screen with **Continue to Next Lesson** for every Unit 1 lesson; **Begin Unit Review** on Keyword Rehearsal (prototype until Phase C) | Any lesson's last card |
| Targeted review: a wrong answer links to its card, and the coverage list shows which objectives still need evidence | Inside the Challenge |
| **My Learning Journey:** viewed, SkillScore and badge per Unit 1 lesson, kept separate from speaking performance | My Achievements |
| Simulated progress for review: one badge, one Conceptual Mastery, one in progress | Review Hub → "Load sample student progress" |
| Single-file review and Mac review kit | `SpeakingLab-Review.html`, review kit |

## How the exhaustion problem was resolved

**The problem (ChatGPT's report):** a student at 99 used up the bank, missed one question (dropping to 93), and then stayed stuck at 93. The round kept re-asking questions already answered correctly in it, for no credit.

**The fix:**

| Requirement | Resolution |
| --- | --- |
| Offer a fresh practice round | When a round's questions are used up: "Round complete" and **Start a fresh round** (EN/ES) |
| Preserve evidence and achievements | The record keeps every question id, the badge and the Advanced and Mastery dates. A new round never resets them. |
| Keep the score improvable | A question answered correctly in an earlier round earns half the band's gain: 93 → 95 → 97 → 99 → 100 |
| Prevent guessing or memorization inflation | Half credit for repeats; options shuffled each round; crossing 80 or 90 needs 4 of the last 5 answers right. Chance-level guessing over 4 rounds never earns the badge (tested). |
| Make the transition understandable | The round-complete text says what happens next, and that everything earned stays |
| Never stuck below 80, 90 or 100 | Tested on all 7 banks × both pathways: perfect students reach Advanced in round 1 and Conceptual Mastery within 2; students who miss 1 in 3, 4 or 6 reach the badge and Advanced within 8 rounds |
| Mastery from distinct evidence | 3 correct in a row at 90+, on 3 different questions, one at tier 3 (tested) |
| EN/ES switching | One record. Language is never stored. Switching mid-round keeps the score and the round (tested in the browser) |
| Pathway switching | Shared evidence. College-only objectives are required only on the college pathway (a college student is held at 79 without them; high school is not). Switching starts a new round and keeps everything. Separate per-pathway records were considered and not needed. |

## Question quality checks

- Tiers 1–3 (recall or comprehension, application, analysis) cover every essential objective on both pathways. The validator enforces this.
- **Answer length is not a cue:** the correct option is the unique longest in 0–24% of each bank's single-answer questions (test limit 35%) and the unique shortest in at most 1 per bank (limit 15%). Distractors were rewritten as plausible misconceptions to get there.
- No question repeats the lesson's knowledge check. Fictional sources only (for example "Riverside County Health Department"). Device scenarios follow the classroom technology policy.

## Not built yet

| Item | When |
| --- | --- |
| Unit review, practice quiz (unit achievement: required lesson proficiency plus 80% on the quiz), remediation, private formal bank (never in the repository) | **Phase C, next** |
| Replacing the classic Unit 1 practice test in navigation (archived, not deleted) | After you approve the new quiz (G7). The practice final stays and becomes the cumulative semester review. |
| Four language-support levels | Phase D |
| Speaking Lab Conversations (character guide v0.2 incorporated in `PHASE_E_CONVERSATIONS_PLAN.md`) | Phase E, after G8 and G9 |
| Story Scholar (Unit 5) and Listening in English (ELD) | Names approved (G2); built with Units 5 and ELD |

## Testing

- **Automated:** 448 unit tests, including the answer-length audit, the report freshness check, attainability for every bank × pathway, exhaustion, pathways and language. The full browser suite includes `learn_c12.py`: all seven Challenges, round complete, EN/ES mid-round, college pathway, dark mode, 200% zoom and print. The single-file checks and the production filter (draft banks and badges never deploy) also run.
- **Manual, still to do:**
  - your review of the 129 questions (`QUESTION_BANKS.md`);
  - human Spanish review;
  - VoiceOver.

## Your decisions

- **Question review:** all seven banks are drafts.
- **G3 tuning:** the exhaustion fix adds two constants, review credit ½ and the steady guard 4 of 5. Both are in `CONFIG`, documented and tested, and open to change.
- **G7:** applies once the Phase C quiz is approved.
