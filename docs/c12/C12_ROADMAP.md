# C12 implementation roadmap: Learning Through the Art of Storytelling

**Nov 27, 2026 (Claude), for Mr. Bennett.** This is the first C12 deliverable (§23 of the directive). I checked the directive against the current development build: `c10.8-baseline`, commit `0209cf7`, 426 unit tests and 22 browser suites, all passing. Everything stays draft. Nothing is pushed, deployed or paid for.

---

## 1. What already exists (reuse, don't rebuild)

| Directive item | What exists now | Where |
| --- | --- | --- |
| Seven-step daily lesson, progressive disclosure | Built (L5): objectives first, journal, Stand & Share, agenda, concept lesson, practice, reflect | `js/learn.js` (`SLGuided`, `core.stages`) |
| Objective checks | 46 class days, at most 2 per meeting, before the journal | `data/learn/objective-checks.json` |
| Knowledge checks | 52 single-choice checks, about one per concept lesson, with feedback; they never block Continue | lesson `check` cards |
| Lesson progress | `speakup-learn-v1`, per placement: viewed, finished, attempted, correct; no answers or names stored | `core.onCard/onAnswer` |
| End of a concept lesson | A "You've reached the end" panel with Start over, Print and the practice record. **No link to the next lesson.** This is the dead end you found. | `guided()` end panel |
| Achievements engine and page | 18 badges (knowledge, applied, and pending communication badges), no leaderboards or streaks, plus certificates | `data/achievements.json`, `js/achievements.js`, `#/achievements`, `js/certificates.js` |
| Unit practice tests | Each unit has a "Practice test" (best score saved, optional timer that never stops you), plus a "Practice final" over all six units. Both say they don't count toward a grade. | classic page `makeTest` (`speakup-test-v1`); reading checks `speakup-quiz-v1` (80% = mastered) |
| Narration | Adam and Marto, 406 Unit 1 clips (unreviewed, local only). One player with speed control, replay and "Listen to this entire step". Never autoplays. | `js/narration.js`, `data/narration.json`, review kit |
| Language support | **Three** levels (guided, supported, independent) stored as `speakup-support-level`; bilingual vocabulary chips and sentence frames; the full Spanish pathway | `student.js`, lesson `mll` blocks |
| Pathways, calendar, release dates, teacher preview | Built: high school and college, the schedule engine, unit release at 7:00 CT, teacher view, `?date=` | `schedule.js`, `student.js`, `build.js` |
| Interactive instructor review | Review kit for Mac (double-click; fetches the recordings from your account for free; the key is never saved) | `tests/tools/review-kit.mjs` |
| Accessibility | Keyboard, focus, VoiceOver checklist, light/dark, 200% zoom, print, alt text, reduced motion | browser suites |
| Production safety | The draft filter (nothing unapproved deploys) and complete-archive checks | `learn-prod-filter.mjs`, `package-check.sh` |

## 2. What is new

| Area | New work |
| --- | --- |
| SkillScore | Per-lesson question banks, a scoring engine, the Challenge interface, current score vs highest, targeted review |
| Lesson badges | Seven Unit 1 badges, earned at 80, with markers for 90 and 100. Their data and the engine come from the existing achievements system. |
| Completion and navigation | Completion screen, next-lesson resolver, Continue to Next Lesson, Keep Practicing, Begin Unit Review |
| My Learning Journey | Dashboard that separates viewed, conceptual proficiency and instructor-assessed performance |
| Unit review | Interactive synthesis built from existing lessons and diagrams |
| Practice quizzes | Objective-mapped banks with study recommendations. These upgrade or replace the classic practice tests (decision G7). |
| Formal assessments | Blueprints, banks, keys and a Canvas export, **kept outside the public repository** |
| Language scaffolding | Four levels and individual controls (migrated from three) |
| Speaking Lab Conversations | Character guide, narrative arc, 7 episode scripts in EN and ES, voice auditions, podcast-style player |
| ELD achievements | An evidence design separate from SkillScore |
| Review experience | A self-contained HTML preview, a Windows launcher, and simulated student progress for instructor testing |

## 3. Architectural dependencies

1. **Question-bank schema and validator, then the SkillScore engine, then the Challenge interface, then badges, then the completion screen and navigation, then the dashboard.** Each step needs the one before it.
2. **The next-lesson resolver** uses the existing data only: manifest placement order, pathway, unit release, lesson status (approved or preview) and Extended Learning exclusion. It never needs a second scheduler.
3. **The unit review and practice quiz** need objective tags on every question (Phase B adds them). Formal assessments need the same objective map and must live in a private location.
4. **Four support levels** need a tested migration of `speakup-support-level`. The old values stay readable, and keys are never renamed.
5. **Conversations** need the character guide, scripts, voice approval and the credit budget. The player reuses `js/narration.js`, which stays the only audio player.
6. **The artwork workstream** (I-57, I-58, character portraits) runs in parallel. Functional work uses the current artwork and swaps images later with `visual-apply.py`.

## 4. Proposed data structures

**Question banks:** `site/data/learn/skills/<lesson>.json`. These are practice material only, and they are public like every lesson.

```json
{ "schema": 1, "lesson": "u1-respectful-audience", "version": "0.1.0", "status": "draft",
  "review": { "en": "draft", "es": "draft" }, "authors": ["Claude (draft)"],
  "objectives": [ { "id": "o1", "essential": true, "en": "…", "es": "…", "from": "learn" } ],
  "questions": [ { "id": "q01", "objective": "o1", "tier": 1, "kind": "single",
      "prompt": { "en": "…", "es": "…" },
      "options": [ { "id": "a", "text": {…}, "correct": true, "feedback": {…} } ],
      "explain": { "en": "…", "es": "…" }, "review": "c03", "path": "all" } ] }
```

- **Tiers:** 1 is recall or recognition, 2 is application, and 3 is analysis or a scenario.
- **`review`:** the Guided Learning card to revisit.
- **Kinds:** `single` and `multi` for now. Sequencing and classification come in Phase C.

**SkillScore record:** a new key, `speakup-skill-v1`. It is included in the progress backup and never renamed.

```json
{ "v": 1, "lessons": { "u1-respectful-audience": {
    "score": 84, "best": 92, "badge": "2026-12-02", "advanced": "2026-12-03", "mastery": null,
    "seen": ["q01","q07"], "right": ["q01"], "run": { "asked": ["q07"], "zone": 0 }, "updated": "2026-12-03" } } }
```

The record holds question ids only. It never stores the chosen answers, any text or a name, the same privacy rule as `speakup-learn-v1`.

**Lesson badges:** `data/learn/badges.json`, one entry per lesson.

```json
{ "id": "respectful-listener", "lesson": "u1-respectful-audience", "unit": 1,
  "name": {…}, "glyph": "ear", "claim": { "en": "Shows understanding of respectful audience behavior (concept check).", "es": "…" } }
```

The `claim` always describes conceptual understanding, never speaking performance.

**Unit achievements:** an extension of `achievements.json` with a new level, `"unit"`, and the criterion "all lesson badges in the unit plus practice quiz ≥ 80 (Phase C)".

**Language support:** `speakup-support-level` takes the values `l1`, `l2`, `l3` and `l4`. The old values map as follows: guided → l1, supported → l2, independent → l4. Individual controls go in `speakup-support-prefs-v1`.

**Formal assessments:** a private folder **outside** `site/` and outside the public repository. It is produced and delivered to you as files and is never committed (tested by a guard).

## 5. SkillScore methodology (deterministic, documented, original)

SkillScore is our own system, not a copy of IXL. It is a 0–100 score for each lesson, built from evidence across that lesson's objectives.

- **Practice set.** The first five questions cover every essential objective. After that, questions are drawn so that unseen ones come first, then those answered wrong, then everything else. A question is never repeated in a run until the bank is exhausted.
- **Correct answer:** the score rises by the gain for the current band.

  | Band | Gain |
  | --- | --- |
  | 0–49 | +14 |
  | 50–79 | +9 |
  | 80–89 | +5 |
  | 90–99 | +3 |

- **Wrong answer:** a gentle step down.

  | Band | Loss |
  | --- | --- |
  | Below 80 | −3 |
  | 80–89 | −4 |
  | 90 and above | −6 |

  The score never drops below 0. Every wrong answer comes with an explanation and a link back to the Guided Learning card.
- **Guards** (so badges can't be earned by guessing):
  - The score can't pass 79 until each essential objective has at least one correct answer and at least 6 different questions have been answered correctly.
  - It can't pass 89 until each essential objective has a correct tier-2 or tier-3 answer.
  - It reaches 100 only after 3 correct answers in a row while at 90 or above, including at least one tier-3 question. There is no separate "streak" feature: the three-in-a-row rule applies only inside this one run.
  - Answering the same question correctly again in the same run earns nothing.
- **Earned results are kept.** The badge (≥ 80), Advanced (≥ 90) and Mastery (100) are dated and never taken away. "Current" and "Highest" are both shown. You can practice without limit.
- **Supports are never penalized.** Narration, translation, vocabulary and frames don't change the score.
- **No timers, no leaderboards, no public comparison.**
- **Targeted review.** Two wrong answers on the same objective trigger "Revisit card N", with a link to that card.
- **Worked example:** start at 0. Five correct answers give 14+14+14+14+9 = 65. Then one wrong answer (62), two correct (71, 80)… but if objective o3 has no correct answer yet, the score holds at 79 until it does. The full specification will have a table of worked examples, and unit tests will reproduce every row.
- **Wording:** "Mastery" means conceptual mastery of the lesson's question set. The dashboard always says so and never implies that speaking performance has been mastered (directive §7 and §13).

## 6. Accessibility considerations

- **The Challenge** is built from fieldsets with radio buttons or checkboxes. Feedback goes in a live region, and focus moves to the feedback and then to "Next question". Correctness is never shown by color alone: there is an icon and a word as well.
- **Score progress** is shown as text, with an optional bar that is hidden from screen readers. Badge glyphs have text equivalents. Celebrations respect reduced motion and play no sound unless sound is turned on (the existing rule).
- **The completion screen** puts headings in order, makes Continue the first focusable control, keeps secondary options in a list, and folds sources away (§6 of the directive) while keeping them reachable.
- **Layout and modes:** 200% zoom, light/dark, print (the Challenge is not printed; the lesson is) and VoiceOver. These are added to the VoiceOver checklist for human testing.
- **Language:** English and Spanish everywhere. The four support levels never remove an IEP, 504 or language accommodation, and a student can restore any support immediately.

## 7. Estimated new narration requirements (estimates only; nothing is generated)

These figures assume about 1 credit per character, as measured.

| Item | Size | Credits (EN + ES) |
| --- | --- | --- |
| SkillScore questions, if narrated (7 lessons × ~20 questions × ~260 characters with options) | ~36,000 per language | **~73,000** |
| Speaking Lab Conversations (7 episodes × 60–90 s ≈ 1,100 characters) | ~7,700 per language | **~15,500** (character voices) |
| Character voice auditions (2–4 voices × 3 short lines × 2 languages) | — | **~3,000** |
| Unit 1 review narration (15–20 minutes of material, partly reusing existing clips) | — | **~25,000–35,000** |
| Completion and navigation interface lines | negligible (screen text, not narrated) | — |

**What's available:** part of the Unit 1 authorization remains for re-records only. Account figures are kept in the private production records.

**Recommendation:** treat question narration as optional. Read-aloud through VoiceOver or Spoken Content works today at no cost. Prioritize the Conversations.

You'll get an exact, script-based inventory and cost before any generation.

## 8. Technical risks

| Risk | Mitigation |
| --- | --- |
| **Name collisions.** "Ethical Communicator" already exists as an applied badge (Units 1–2). "Master Storyteller" already exists as a *speaking-performance* badge (pending teacher verification). "Active Listener" already exists as an applied badge. | Decision G2: rename the new ones or retire the old ones. Never award two badges with one name. |
| **Wording.** "Mastery" conflicts with the earlier rule that progress records are never called mastered. | Show it as "Mastery (concepts)", and keep instructor-assessed speaking performance separate (G3). |
| **The public site and repository can't hold secrets.** Practice banks are public, as lessons are. | Formal assessments must never be committed. A test refuses formal-assessment files in the repository. |
| **Lesson status.** All Unit 1 lessons are drafts, and students see "Coming soon" for drafts. | The pilot is visible in teacher view, preview and the review kit until you approve lessons. |
| **Browser storage can be cleared.** | Say so plainly on the dashboard. Backups already exist (`speakup-backup-v1`). Design the records for later LMS sync. |
| **Self-contained single-file HTML** with all artwork could be large. Unit 1 media is about 1.9 MB of artwork, but the 406 recordings (~45 MB) can't be bundled because they aren't committed. | A single-file preview with embedded Unit 1 data and artwork, with narration through the kit's free download. Plus a **Windows launcher** (PowerShell, no installs), because the current server needs Perl, which Windows lacks. |
| **The Canvas export can't be verified without Canvas.** | Produce QTI 1.2 (the format Canvas imports), validate it structurally, and label it untested until you import it into a sandbox course. |
| **Authorship of question banks.** ChatGPT wrote the curriculum, and I don't rewrite its content. | G1: who drafts the banks. Claude's drafts are marked `authors: Claude (draft)`, cite the lesson card they assess, and need your review and human Spanish review. |
| **`learn.js` is 1,931 lines.** | Put SkillScore in a new module, `js/skillscore.js` (pure core tested in Node, plus a view), and keep `learn.js` changes to the end panel and hooks. |

## 9. Recommended implementation order

- **Phase A (done with this document):** consolidated, artwork integrated (C10.8), narration preserved, decisions documented (I-54 to I-58), audit above.
- **Phase B (starting now): the Unit 1 SkillScore, badges and navigation pilot.**
  1. Schema and validator for question banks; the SkillScore specification with worked examples; the engine (`js/skillscore.js`, pure, tested).
  2. One complete question bank (Respectful Audience) as a working draft, so you can judge quality before all seven are done.
  3. The Challenge interface after Guided Learning; current and highest score; targeted review links.
  4. Seven Unit 1 lesson badges (data, award logic, duplicate prevention, preserved awards).
  5. Completion screen and next-lesson resolver (pathway, release, availability, review, end of unit → Begin Unit Review placeholder).
  6. The My Learning Journey section on the achievements page.
  7. Instructor preview: simulated progress (preview storage only), a feature-status legend, an updated review kit with a Windows launcher.
  8. The remaining six banks (subject to G1). Tests: unit tests, browser checks (EN/ES, HS/college, light/dark, 200% zoom, keyboard) and the clean-archive check.
- **Phase C:** Unit 1 review, practice quiz (decision G7 on the classic practice tests), the formal assessment blueprint and private bank, the Communication Essentials achievement, cumulative weighting configuration (§12).
- **Phase D:** four support levels plus individual controls (with migration), and the ELD evidence design.
- **Phase E:** character guide, narrative framework, 7 episode scripts in EN and ES, audition scripts, player prototype using a test tone, exact budget. Character Bible v0.3 and the instructor-selected voice candidates (Nov 27; Marcos, Veronica, River, Carlos) are in `PHASE_E_CONVERSATIONS_PLAN.md` (voice verification, method comparison, credit estimate: 11,146 base / 18,500 cap for auditions + all seven Unit 1 episodes, nothing generated). Character guide v0.2 (ChatGPT, C10.7R package, Nov 27) is incorporated in `PHASE_E_CONVERSATIONS_PLAN.md`: proposed hosts Jordan and Maya, supporting Imani and Mateo, Unit 1 episode premises; identities and voices await G8/G9.
  - **Beyond the Lesson (Nov 28, draft):** seven Unit 1 closing conversations (ChatGPT) with Take It With You transfer situations (Claude). Pilot: Episode 1's opening and closing together (I-68). Priorities set Nov 28:
    1. Character and voice approval (G8/G9).
    2. The Episode 1 opening and closing read-along pilot.
    3. Unit 1 lesson closure and transfer.
    4. The Canvas exit ticket and feedback pilot.
    5. Learning Insights accuracy and privacy.
  - **Phase E built (Nov 27, draft).** The transcript-first Conversations are built for the Unit 1 pilot. The registry covers all 52 lessons (all 52 scripts in the repository; only Unit 1 is active on the site). The audition worksheet is ready for the ElevenLabs website. See `PHASE_E_CONVERSATIONS_PLAN.md` §11 and `STORYTELLING_PLAN.md`.
- **Phase F:** the polished Unit 1 experience through all five personas.
- **Phase G:** Units 2–6, after you approve Unit 1.
- **Phase L (long term, proposed Nov 28): Teacher Studio Learning Insights, Your Voice Matters and continuous improvement.** It follows the current work and never interrupts it: the Unit 1 Conversations audio, the read-along pilot and the storytelling pilot come first. A planning proposal and an instructor-only prototype with fictional data exist (`docs/insights/`, `tools/insights/`). Steps, each after Mr. Bennett's approval:
  - **L0 (built for review):** architecture, data dictionary, question-analysis framework, the Unit 1 Your Voice Matters draft, the improvement workflow and revision history, and the dashboard prototype. Accuracy and privacy corrections were added Nov 28.
  - **Before You Go:** the per-meeting exit-ticket plan and a private pilot ticket (I-69).
  - **L1:** Canvas New Quizzes exit tickets and the ungraded Canvas survey; local import with de-identification, after the district confirms the workflow. A test export is needed first to confirm the columns.
  - **L2:** de-identified aggregate trends across periods, units and semesters.
  - **L3:** an authenticated, district-hosted integration. This is research only and is never on GitHub Pages.
  Issue I-67.

## 10. Approval gates (your decisions)

| Gate | Question | My recommendation |
| --- | --- | --- |
| **G1** | Who drafts the SkillScore question banks: Claude (from the lesson's own cards, marked draft) or ChatGPT (to the schema in §4)? | Claude drafts the bank for Respectful Audience now as a sample. You choose for the other six after seeing it. |
| **G2** | Badge name collisions: Ethical Communicator, Master Storyteller and Active Listener | Keep the existing badges. Name the new lesson badge "Ethics in Communication". Rename the Unit 5 achievement "Story Scholar" (the existing Master Storyteller stays a speaking-performance badge). Name the ELD badge "Listening in English". |
| **G3** | Score wording and thresholds (80 / 90 / 100, "Mastery (concepts)") and the scoring constants in §5 | Approve as a pilot. Tune after classroom use. |
| **G4** | Should Unit 1 lessons become visible to students for the pilot? | No, not before your content approval. Use the review kit. |
| **G5** | Four support levels, and migrating the three existing ones | Approve the mapping in §4 at Phase D. |
| **G6** | Formal assessments: where the private files live, and your Canvas sandbox for an import test | Delivered as files to you only. You import into a sandbox course first. |
| **G7** | Classic per-unit practice tests and the practice final: keep, link or replace with the new objective-mapped practice quizzes? | Keep them until the Phase C quiz is approved, then replace Unit 1's and link the rest. |
| **G8** | Conversation hosts: who they are | Two hosts drawn from the cinematic artwork: one African American student and one Mexican-American student, equal in expertise and growth. A supporting cast reflects the rest of the school. To be finalized in the character guide (Phase E) and matched by new portraits (artwork workstream). |
| **G9** | Character voices: audition list and the ~3,000-credit audition budget | Phase E decision. Nothing is generated until then. |
| **G10** | Narration for SkillScore questions | Defer. Prioritize the Conversations. |

**Open items carried forward, unchanged:**
- I-54: listen to and approve the 406 recordings.
- I-55: two Spanish wording notes.
- I-56: review the Unit 2 openings.
- I-57: Unit 3 artwork and the held timeline.
- I-58: Unit 4 artwork and representation.
- Release requirements: VoiceOver and human Spanish review.
