# Unit 1 experience review: student and instructor (Nov 28, 2026)

**Scope:** the Unit 1 experience after Beyond the Lesson, Take It With You, the Before You Go plan and the Learning Insights corrections. Everything is still draft and nothing is deployed.

**How it was checked:** in the review build (preview channel), with browser checks and fixture audio only.

**Still pending:** a manual VoiceOver pass and a fluent human review of the Spanish. Neither has happened yet.

## The class meeting, as a student meets it

Take the first spring class (Jan 5 or 6, 2027). One 90-minute block covers three planned days: Respectful Audience, Transactional Communication and Communication Barriers.

| Part | Required? | Time | Notes |
| --- | --- | --- | --- |
| Objective → handwritten journal → Stand & Share | yes (unchanged) | about 15 min | Unchanged. |
| Three concept lessons in Guided Learning | yes | 7 + 9 + 7 = 23 min (high school); 29 min (college) | Unchanged. |
| The Conversation (opening, card 1 of each lesson) | optional | about 50 s each | Transcript first. A player and read-along appear only with an approved recording. |
| **Beyond the Lesson** (closing, end of each lesson) | optional | about 30 s each | Pilot: only Episode 1 is shown to students. |
| **Take It With You** (inside Beyond the Lesson, folded) | optional | about 1–2 min | Two made-up situations and one optional challenge. Nothing is saved, graded or reported. |
| SkillScore Challenge | optional practice | varies | Unchanged. It never reads conversations or Take It With You. |
| **Before You Go** (Canvas) | the class's low-stakes graded ticket | 3–4 min | One per class meeting, not per lesson. It lives in Canvas, not on the site. |
| **Your Voice Matters** (Canvas survey) | optional, ungraded | 30–60 s | A separate survey, never mixed into the graded ticket. |

**What the student gains:**
- The lesson now has a beginning and an ending with the same characters. The closing returns to the opening's problem and shows small, believable growth (ChatGPT's scripts).
- A real-world situation sits right where the concept is fresh.

**What did not change:**
- The daily routine, the required work, pacing, objectives and assessments.
- Access for students who skip every optional item.

## Findings and recommendations

**Student experience:**

1. **Three-lesson meetings repeat the end panel three times.** Each panel shows a closing card, Take It With You and the Challenge. All of it is optional and folded, but a student who opens everything could add about 8 minutes across three lessons.
   - *Recommendation:* in multi-lesson meetings, the instructor might name one Take It With You situation for a whole-class discussion rather than expecting all three. No software change.
2. **The pilot rule works as intended.** Students see only the Episode 1 closing conversation. The teacher code shows all seven, each marked "Not shown to students yet". The public preview behaves like a student view, because the preview is not a privacy boundary.
3. **Literacy supports carry over.**
   - The closing conversation shows the opening lesson's vocabulary, "Words to know" and the side-by-side Spanish at Level 1.
   - Take It With You offers each situation in the other language at Levels 1–2.
   - With a recording, the read-along is the same one Episode 1 uses: Follow each word by default, the gold highlight with underline, and optional auto-scroll.
4. **Before You Go is not linked from the site yet.**
   - *Recommendation:* once Mr. Bennett approves a link field, the Lesson Manager stores the Canvas link (never a credential), and Guided Learning's last step shows "Before You Go (Canvas)".
5. **Spanish:** all new Spanish (Take It With You, the exit ticket, the feedback wording) is Claude's draft and needs a fluent reviewer.

**Instructor experience:**

6. **Where the drafts are:**
   - The registry page (`#/conversations`, teacher view) now lists the seven closing conversations and which one is in the pilot.
   - Each closing card shows the instructor-only transfer prompt, related cards and objectives, and the continuity note.
7. **Exit tickets follow real meetings.**
   - `before-you-go-u1-plan.json` comes from the same planner as Today's Lesson. It includes the fall "Getting started" class and treats the repeated lesson as optional review.
   - The pilot ticket for the first spring meeting is delivered privately, with verified keys. It is built in Canvas by hand; there is no export or grade sync.
8. **Learning Insights is accuracy-corrected and privacy-hardened (fictional data only):**
   - versions kept apart;
   - discrimination only with real evidence;
   - suppression of counts, percentages, complementary cells and small cohorts;
   - question types and an understanding-vs.-application view;
   - matched growth;
   - attempted vs. completed;
   - 95% ranges.
   No importer exists or will be built before a safe test export and the district's approval.
9. **Classification needs Mr. Bennett.** The recall, conceptual, application and transfer labels on the prototype's practice-bank items are Claude's proposal. Real exit-ticket items carry their type from the start.

## Accessibility checks run (automated)

**Passed:**
- keyboard operation (Take It With You by Enter; tabs with arrows, Home and End);
- live-region feedback;
- symbols as well as color (✓ / ✗);
- no autoplay;
- reduced motion;
- phone width in Spanish and dark mode;
- 200% zoom (read-along);
- no page errors;
- nothing stored.

**Not yet done:** a manual VoiceOver test and a test on a district MacBook.
