# Changelog

## Unreleased (branch `dev`) — Nov 28 (night): Module 1 class meeting redesign (visual design handoff, findings 001–009)
- **Direction (Mr. Bennett, Nov 28):** adopt the handoff's light palette (page #F0F2F7, white cards, navy #172238 text and header, teal #14666C actions; dark #141B2E / #202940 / #8DD7BC), gold only for achievements and the read-along word highlight, light by default with the saved choice kept, the sidebar course map and the new sequence. rc2 stays untouched as a separate candidate; no public staging until the private review.
- **The class meeting (`js/learn.js`, Guided Learning):** one sequence built from the same stage model: journal (with timer) → Stand & Share → concise agenda → for each lesson its own goals → Check the Goal → its cards → lesson wrap-up and SkillScore → next lesson … → Apply → class wrap-up. One Previous/Continue pair drives the cards too (arrow keys work); the card renderer's own heading, dots and buttons are hidden inside the meeting. Heading block: eyebrow, title, subtitle with its Listen control, "Lesson n of N · Card x of y · about m min" kept apart from the class meeting's "Step n of N", thin bar. The saved place is the screen id (`goals:<key>`, `check:<key>` or a stage id); nothing else is stored.
- **Course map:** all six units; the current one open with today's lessons (jump), earlier classes (links) and later lessons locked with "Opens <date>" (text and icon, never color alone), from the schedule engine and the viewer's approved content. A "Course map" button with Esc on narrow screens. The Full Lesson view, the unit's pages and the support level are in its footer.
- **Findings:** 001 concise agenda (the teacher's agenda and its recordings folded below; the new list needs recordings); 002 c03 phone sentence removed (EN/ES, lesson 0.1.4); 003 three four-option scenario questions with feedback for every option (draft, `data/learn/scenarios/`, production-filtered, I-72); 004 SkillScore choices A–D with narration ids `skill:<lesson>:<q>[:opt-x|:fb-x|:explain]` (no recordings yet); 005 milestones at 80/90/100 (large badge, Advanced, confetti + Conceptual Mastery with Continue and My Achievements; once each, reduced motion, focus to the heading, no sound); 006 "There's nothing to submit during this step"; 007 per-lesson objectives; 007A a draft w01d1 Check the Goal (four options, I-71); 008 journal timer (10 / 15 / 20 minutes, start/pause/resume/reset/hide, measured from the clock, kept for the class day in `speakup-timer-v1`, announcements at 5 and 1 minutes and 0, never advances); 009 the visual redesign.
- **Display hygiene:** card ids and teacher notes inside the meeting show only with the teacher code (not on the preview). "Check my response" everywhere.
- **Narration:** four Unit 1 recordings no longer match their text and never play (`docs/learn/narration/RERECORD.json`: c03 EN/ES, the goals step description EN/ES). The 406 recordings and their history are unchanged. Inventories regenerated (+2 for the w01d1 check).
- **Module labels (Nov 28, Mr. Bennett):** student-facing "Unit"/"Unidad" now read "Module"/"Módulo" (Canvas alignment) via `tests/tools/module-labels.py` (string literals and visible text only; it asserts no code changes; `--check` tested). Ids, routes `#/unit/N`, storage keys, data fields and teacher tools are unchanged. Spanish agreement corrected (el módulo, abierto…). Spanish screenshots retaken through the Review Hub's Spanish persona (the first set had been shot in English).
- **Tests:** `tests/design-tokens.test.mjs` (contrast of every token pairing, both themes; gold reserved), `tests/browser/class_meeting.py` (58 checks), updated assertions (commented) where the old step list, the single storage write and the old wording were asserted. Screenshot tool `tests/tools/meeting-shots.py`.

## Unreleased (branch `dev`) — Nov 28 (evening): P0 Windows narration downloader fix
- **Found in the first Windows 11 test of the rc2 kit:** "1 of 1 recordings", then "Cannot index into a null array" at the manifest update (get-narration.ps1 line 91). Windows PowerShell 5.1's JSON conversion didn't give the script the list and the empty manifest it expected.
- **get-narration.ps1 v2:** no JSON conversion into PowerShell objects. The kit precomputes `tools/windows/narration-plan.tsv` (all 406, one line each: id, language, path, SHA-256 of voice + NUL + exact text, manifest entry) and `narration-base.json` (`tests/tools/windows-narration-plan.mjs`). History pages are saved as files and read as UTF-8 with JavaScriptSerializer. It reports accurate counts (already here, downloaded, not found, failed, ready), keeps every downloaded MP3, names the "History: Read" permission, and uses exit codes 0/2/1 with Windows-specific messages in the launcher.
- **narration-review.html:** the missing-recording hint now covers both Mac and Windows.
- **Tests:** `tests/browser/windows_narration.py` (14 checks: a line-by-line mirror of v2 against the mock history API; the manifest equals the Mac downloader's; re-runs are safe; playback in the review dashboard and in student lessons; works on the delivered rc2 kit with the patch applied); `review-windows.test.mjs` (plan and static script checks). Windows PowerShell 5.1 itself is not available here.
- **Patch for an extracted kit:** `SpeakingLab-Review-U1-rc2-Windows-Patch-1.zip` (6 files). rc2 (the public candidate) is unaffected: the kit is a private review tool.

## Unreleased (branch `dev`) — Nov 28 (afternoon): sanitized release candidate, streamlined audio review
- **Production accounting private (Mr. Bennett, Nov 28):** the ElevenLabs production ledger, account balances, plan figures and flow/node/generation ids are removed from the tree and kept in `../speaking-lab-private/production/` (`production-ledger.json`, the full recording list, `ACCOUNTING.md`). `docs/learn/narration/u1-recordings.json` keeps only what the kit needs (id, language, revision, file, exact text, characters, voice, model, settings, date). Staged and downloaded manifest entries carry no credits. Docs keep caps and estimates, never balances or ids.
- **Checks:** `tests/production-privacy.test.mjs` scans every repository file (patterns always; every provider id and account figure from the private records where they exist). The pre-publication check fails a site with ledger fields, provider ids, balance figures or credits on manifest entries. Ledger tests run only where the private records exist (`tests/tools/private-production.mjs`), with comments.
- **Narration review, streamlined:** the review page starts with **class meeting 1** (spring w01d1–w01d3, step descriptions, journal j01: 172 clips) with a link that opens that meeting; "Play this batch in order"; **one export file** for Claude (decisions + approved audio, `tests/tools/store-zip.mjs`), staged with `narration-stage.mjs --bundle`.
- **Windows review option:** `Open Speaking Lab (Windows).cmd` with `tools/review/windows/serve.ps1` and `get-narration.ps1` (Windows PowerShell 5.1; static tests only: no PowerShell here, stated in the README).
- **G8 and Episode 1:** private G8 approval form for Jordan and Maya (`tests/tools/g8-form.mjs`, refuses to write inside the repository); `Episode1-Recording-Worksheet.html` in the kit (A5, after the voice approval; 2,280 characters, cap 5,000).
- **Release candidate:** `preview-u1-rc2` replaces rc1 (`docs/preview/STAGING_PLAN.md` v3).

## Unreleased (branch `dev`) — C12 Phase C corrections, Phase E audition preparation, Phase D language support (draft)
- **Phase C review (ChatGPT) — fixed:**
  - Unit 1 practice quiz results are kept per pathway (`{hs, col}`; an earlier record reads as high school).
  - College quizzes always include each lesson's college-objective item.
  - A quiz started on one pathway is set aside if the pathway changes mid-quiz, and nothing is recorded.
  - The private formal bank was corrected outside the repository: the F33/F34 answer mix-up (an off-by-one in an option edit) is fixed, every item is now checked against its answer key automatically, coverage groups are organized by objective, F04 is flagged for your confirmation, and a draft Spanish version was added.
- **Phase E:**
  - Auditions are authorized up to 3,000 credits but **not generated**: the first paid request was refused by this session's safety check and not retried, and the ledger shows 0 spent.
  - Audition inputs and an instructor listening gallery (`tools/review/audition-gallery.html`, also in the review kit).
  - Episode 1 Text to Dialogue inputs (not generated).
  - A draft character version of Remember the Journey (never shown); the narrator version stays the fallback.
  - The storytelling direction is added to the Phase E plan.
- **Phase D:** four language-support levels: Understanding Together, Building Connections, Growing Independence and Independent Application (`docs/c12/PHASE_D_LANGUAGE_SUPPORT.md`).
- **Tests:**
  - New: `phase-d` (3 tests) and the browser check `learn_phase_d.py` (11 checks).
  - Updated: unitreview (+4) and `learn_c12c` (+2); `slice9` now expects four values (commented).
- **C12 Phase E (Nov 27, draft):** Speaking Lab Conversations built transcript first.
  - **On the site:** an optional episode card opens each Unit 1 concept lesson. It shows the portraits, title and goal, with an English and Spanish transcript inside `details` and optional reflection questions. With no recording there is no player. It stores, scores and blocks nothing and never autoplays.
  - **Code and data:** `js/conversations.js`, `data/learn/conversations/` and `media/conversations/portraits/`, generated by `tests/tools/conversations-build.mjs` with ChatGPT's turns byte-for-byte.
  - **Registry:** plans all 52 lessons. The Unit 2–6 and Extended Learning packages and the Unit 6 finale coda are kept in `docs/c12/conversations/`: all 52 conversations, in class-day order. Students see one reflection question per conversation; extras are for the instructor. The Extended Learning numbering differs from the site catalog (flagged, I-65). The teacher page is `#/conversations`, and the production filter leaves all of it out.
  - **Audition worksheet:** `tests/tools/audition-worksheet.mjs`, shipped in the kit as `Voice-Audition-Worksheet.html`. The gallery now has a "Choose file for this line" button on each line. The ledger is unchanged (0 spent).
  - **Prologue:** shot 05 uses Mr. Bennett's phone wording, and the production estimate is in `docs/c12/story/prologue/PRODUCTION_ESTIMATE.md`.
  - **Beyond the Podium:** *The Misunderstanding* carries a standalone note, with the film unchanged.
  - **Phase D:** the Level 3 decision is recorded.
  - **Formal banks (private):** F04 is flagged in both.
  - **Issues:** I-64 updated, I-65 opened.
- **Read-along podcasts and literacy (Nov 28, Episode 1 pilot; nothing recorded):** the Episode 1 layout is kept and read-along is added on top.
  - **Highlighting:** word-by-word from measured timings only (`tests/tools/conversation-align.py`: Forced Alignment, Text to Dialogue timestamps or Scribe, per language; misses stay untimed, low coverage is refused).
  - **Player:** `js/narration.js` marks words every animation frame, staying in sync through pause, scrub and speed. It adds gentle auto-scroll (off switch, waits after a manual scroll, instant under reduced motion) and "Hear this line again".
  - **Card:** three display modes (Follow each word, Follow each speaker, Just listen). The lesson's own vocabulary is marked as buttons with definitions, plus a folded "Words to know" (open at Level 1).
  - **Plan:** `docs/c12/READALONG_LITERACY_PLAN.md`; issue I-66.
  - **Tests:** `tests/readalong.test.mjs` and `tests/browser/learn_readalong.py` (fixture tone bursts).
- **Unit 1 acceptance preparation (Nov 28, afternoon; nothing pushed, published or generated):**
  - **Staging (D0–D5):**
    - The pinned-release preview workflow (`docs/preview/preview.yml`) replaces the old proposal.
    - New: `tools/preview/prepare-preview.mjs` and `prepublish-check.mjs`; the build version in the banner; a preview-only Canvas safeguard; noindex; the fictional Learning Insights prototype in the preview.
    - Plan v2: `docs/preview/STAGING_PLAN.md`. The remote repositories were inspected read-only, and the history of all unpublished commits was reviewed.
  - **Likenesses (D2):** portraits, casting references and the galleries that embed them are moved out of the repository to a private folder, with a hash list. Cards show name badges until G8, and private review builds still show the portraits.
  - **Narration (D1):** 406 recordings in 12 class-day batches; the kit's `narration-review.html` with approvals and SHA-256 fingerprints; `tests/tools/narration-stage.mjs`.
  - **Audio package:**
    - `docs/c12/audio/UNIT1_AUDIO_APPROVAL_PACKAGE.md`: approvals A1–A8; credits of 17,418 for one take, with caps of 28,500.
    - The 28 conversation-track inputs come from `tests/tools/dialogue-inputs.mjs`.
  - **Decisions recorded:** the question types, Beyond the Lesson and Take It With You, and Extended Learning image sizes are retained. The exit ticket is three questions for five points, with English and Spanish shown together; the private ticket is updated.
  - **Tests:**
    - New: `prepublish.test.mjs`, `narration-stage.test.mjs`, `audio-package.test.mjs`, the browser check `narration_review.py`, and a `preview.test.mjs` addition.
    - Updated with comments: the conversation portrait tests and the workflow assertions.
- **C10.11 Extended Learning artwork, Beyond the Lesson inventory and the staging plan (Nov 28; drafts; nothing published):**
  - **C10.11 artwork:**
    - Five practice illustrations by ChatGPT, approved for packaging, applied with `visual-apply.py` from `docs/learn/visuals/c1011-extended-placements.json`.
    - Result: five additions on practice cards that had no image, no conflicts, and a repeat run changes nothing.
    - Openings, bilingual diagrams, lesson text, conversation ids and the catalog order (toast before awards) are unchanged.
    - Masters and the gallery stay out of `site/`. The visual coverage report and integrity manifest are regenerated.
  - **Print view:** images now load at once (screens stay lazy), so a printed lesson never misses a picture far down the page.
  - **Inventory:** the 45 closing conversations for Units 2–6 and Extended Learning are kept verbatim as creative inventory (`docs/c12/conversations/beyond-the-lesson-inventory/`). They match today's openings exactly and are not built.
  - **Staging:** `docs/preview/STAGING_PLAN.md` proposes using the existing `speaking-lab-preview` setup, with the pre-publication privacy and security review. Nothing was created, pushed or published.
  - **Tests:**
    - New: `learn-c1011.test.mjs`.
    - Updated with comments: `learn-c8` (lesson versions via `c9v`), `learn-l2` (+5 draft media), the browser checks `learn_c8.py` (practice photographs) and `learn_phase_e.py` (registry table scope), and `recaps.test.mjs` (inventory check).
- **Beyond the Lesson, Take It With You, Before You Go and the Learning Insights corrections (Nov 28; drafts; nothing recorded, collected or deployed):**
  - **Beyond the Lesson:**
    - ChatGPT's seven Unit 1 closing conversations are imported verbatim (`docs/c12/conversations/unit1-recaps/`; hashes verified; portraits and registry identical to v0.3).
    - `conversations-build` adapts them, linked to their openings by id, lesson, first class and opening revision.
    - Each appears after the last card and before the SkillScore Challenge, on first-time placements only.
    - Pilot: Episode 1 is shown to students; the other six are visible with the teacher code only.
    - Same card and read-along architecture as the openings. The teacher registry page lists all seven.
  - **Take It With You (Claude draft):**
    - 14 hypothetical real-world situations across eight life areas, plus seven optional challenges, folded inside the closing card (`docs/c12/transfer/u1-take-it-with-you.json`).
    - No personal disclosure, nothing stored or graded, and imagining a situation counts.
  - **Before You Go:**
    - One Canvas exit ticket per actual class meeting. `tools/insights/exit-ticket-plan.mjs` generates the coverage plan from the site's planner (new `meetingsWithKeys` in `learn-lib`, including the fall Getting started class).
    - Three new questions per ticket, including real-world application.
    - The pilot ticket and its keys are delivered privately; the repository holds coverage only (`BEFORE_YOU_GO.md`).
  - **Learning Insights corrections (ChatGPT's review):**
    - id@version everywhere, and discrimination only with real rest-score evidence (unavailable otherwise, with the reason).
    - Suppression of percentages, complementary cells and small cohorts, with a 5/10 threshold setting.
    - Assessment types and an "Understanding vs. application" view; matched growth; attempted vs. completed; 95% ranges.
    - Recommendations consider later answers, and flags can be dismissed for the session.
    - Fictional data adds transfer questions, a versioned question and a transfer-gap demo.
  - **Other updates:**
    - Your Voice Matters now says who reads the responses, and promises no anonymity until the Canvas setting is verified.
    - Read-along decisions are recorded (`READALONG_LITERACY_PLAN.md` §7).
    - Unit 1 experience review: `docs/c12/UNIT1_EXPERIENCE_REVIEW.md`.
    - Issues: I-66 and I-67 updated; I-68 and I-69 opened.
  - **Tests:**
    - New: `recaps.test.mjs` (9) and the browser check `learn_recap.py` (25).
    - `insights.test.mjs` grows to 23; `insights_dashboard.py` grows to 45 checks.
    - The registry counts and the dashboard view count were updated, with comments.
- **Teacher Studio Learning Insights (Nov 28, proposal and prototype; fictional data only; nothing collected, nothing on the site):**
  - **Documents:** `docs/insights/`: README, ARCHITECTURE (Canvas first; local de-identified import; phases L0–L3), DATA_DICTIONARY, ITEM_ANALYSIS, IMPROVEMENT_WORKFLOW, and the revision-history schema with an empty real log.
  - **Your Voice Matters:** the Unit 1 draft in English and Spanish (`feedback-u1.json`, with `YOUR_VOICE_MATTERS.md` generated by `tools/insights/feedback-report.mjs`): optional and ungraded, a 30–60-second daily form that rotates, plus an end-of-unit survey.
  - **Prototype:** `tools/insights/learning-insights.html` with the core math in `insights-core.js`, and seeded fictional data from `make-fictional-data.mjs` with its planted patterns labelled. It has filters for pathway, period, day, lesson, objective, question and language, and seven views: overview, objectives, item analysis, student voice, advisory recommendations, growth and the improvement log. Arrow, Home and End keys move between views. Groups under 5 are suppressed. It works at phone width and in dark mode.
  - **Review kit:** includes the prototype as `Learning-Insights-Prototype/`.
  - **Roadmap:** added as Phase L, after the current pilots. Issue I-67.
  - **Tests:** `tests/insights.test.mjs` (15) and `tests/browser/insights_dashboard.py` (34 checks).
- **Beyond the Podium, affordable hybrid production (Nov 27, planning only; free estimates, nothing generated):** `docs/c12/story/prologue/HYBRID_PRODUCTION_PLAN.md` compares 16 video, lip-sync and talking-portrait models plus music and ambience, using free cost estimates. It gives a shot-by-shot plan for "Before the First Word" with English and Spanish costs and footage reuse. The verdict: the 40,000–60,000 target is realistic (about 48,500 with retakes) using Veo 3.1 Lite at 720p, lip-sync only on key close-ups and a local 1080p upscale. The single-shot pilot is capped at 12,000. All dialogue is kept.
- **C12 Phase E, podcast-style listening (Nov 27, architecture; nothing recorded):** each conversation is planned as one complete track per language.
  - **Player:** `js/narration.js` gains `kind: "episode"`, with one Play/Pause, a position slider (scrubbing), the time, speed and volume. Cues mark the speaking turn (`aria-current`) and the speaker's portrait. Transitions are off under reduced motion.
  - **Card:** an English/Español track choice (page memory). The transcript follows the chosen track, and the open sections stay open when the track changes.
  - **Assembly:** `tests/tools/conversation-assemble.py` turns Text to Dialogue takes or per-turn clips into one leveled track with cues and a stale-proof revision hash. The build merges these records.
  - **Tests:** `tests/conversation-audio.test.mjs` and `tests/browser/learn_phase_e_player.py`, both with fixture tones only.
- **Unified storytelling (planning only):** ChatGPT's Season One planning and "Before the First Word" prologue packages are kept unchanged in `docs/c12/story/`, and `docs/c12/STORYTELLING_PLAN.md` was added. Flags: the prologue phone wording vs the policy, the two-Jordans continuity question, and the Spanish and timing review. I-64 is open.
- I-63 is open.

## Unreleased (branch `dev`) — C12 Phase E planning: Character Bible v0.3, voice candidates and cost estimate (planning only)
- **Package:** ChatGPT's character production package is kept unchanged in `docs/c12/characters/v0.3/`: the bible, registry, auditions, the seven original conversations, the pilot specification and four portrait crops. The 2.5 MB master sheet and the preview HTML are not committed.
- **Plan:** `docs/c12/PHASE_E_CONVERSATIONS_PLAN.md` is rewritten for v0.3. It now covers:
  - the cast and Mr. Bennett's four voice candidates;
  - catalog verification from free metadata;
  - Text to Dialogue vs per-turn TTS, recommending Text to Dialogue with v4;
  - verified pricing of 1 credit per character;
  - a staged estimate: auditions 1,499 / cap 3,000; Episode 1 1,411 / cap 3,000; Episodes 2–7 8,236 / cap 12,500.
- **Nothing generated.** Adam and Marto remain the narrators, and the site is unchanged.

## Unreleased (branch `dev`) — C12 Phase C: Unit 1 Review, practice quiz, study plan, Communication Essentials (draft)
- **Pathway proficiency:** each pathway has its own SkillScore track, and evidence is shared. A high school 100 becomes 79 on the college pathway until the college objective is shown. High school results are kept, and shared objectives aren't repeated. Tested at 80, 90 and 100 on every bank.
- **Guessing:** measured honestly with 1,000 simulated guessers per bank and pathway. The wording now says guessing is discouraged, not impossible. The loss −5 option is documented but not applied (G3).
- **Question-bank quality review:** plausible distractors, the "table" example replaced so it works in both languages, a symmetric length-cue test, and a reading-load table (`docs/c12/QUESTION_BANK_REVIEW.md`).
- **Unit 1 Review** (`site/js/unitreview.js`, `site/data/learn/review/u1.json`):
  - Remember the Journey, Big Ideas, Connections, a 25-question practice quiz (pool of 42, bilingual, separate from the banks), a personalized study plan, and assessment guidance;
  - Communication Essentials (`lesson-badges.json` `unitAchievements`);
  - record `speakup-unitquiz-v1`;
  - card deep links;
  - Begin Unit Review opens the review.
- **Private formal assessment bank:** delivered outside the repository. A test guards against it appearing here.
- **Tests:**
  - unit tests: 463;
  - `learn_c12c.py`: 24 browser checks.
- **Docs:** `docs/c12/PHASE_C_STATUS.md`, I-62 (open).

## Unreleased (branch `dev`) — C10.10: Unit 6 persuasive-speaking artwork (draft)
- **Photographs:** ChatGPT's seven ready Unit 6 openings ("Your Voice Can Change the World") were applied with `visual-apply.py` after the checksums were verified. All are additions on c01, at 1672 × 941. The lessons are understanding-persuasion, counterargument, evidence-map, sound-reasoning, fallacies-ads, persuasive-rehearsal and persuasive-closing.
- **Held for Mr. Bennett:** the persuasive-slides photograph, which has embedded English text.
- **Unchanged:** diagrams, text, the Ad Detective lab, narration and SkillScore. Pictured documents are captioned as not evidence.
- **Review Hub:** the artwork preview now covers Units 2–6.
- **Tests:**
  - New: `learn-c1010` (2 tests).
  - Updated: the L2 media count and the C9 and C4/C5 browser checks.
  - Inventories regenerated. I-61 is open (it includes a laptop-policy question about the persuasion opening).

## Unreleased (branch `dev`) — C10.9: Unit 5 narrative-speaking artwork (draft)
- **Photographs:** ChatGPT's seven Unit 5 photographs ("Everyone Has a Story") were applied with `visual-apply.py` after the checksums were verified. All are additions on cards that had no image, at 1672 × 941 with no crops:
  - three openings: choose-story, narrative-arc and narrative-rehearsal;
  - four practice images on card 7: choose-story, narrative-arc, stories-attention and vivid-details.
- **Unchanged:** the three earlier Unit 5 scenes, the diagrams, text, narration and SkillScore.
- **Review Hub:** the artwork preview now covers Units 2–5.
- **Tests:**
  - New: `learn-c109` (3 tests).
  - Updated, with comments: the L2 media count, the C6/C7 version pattern, and the C9 and C4/C5 browser checks.
  - Visual inventories regenerated. I-60 is open for Mr. Bennett's review.

## Unreleased (branch `dev`) — C12 Phase B complete: all seven Unit 1 lessons (draft)
- **Question banks (G1):** six new draft banks by Claude, bringing Unit 1 to seven banks and 129 bilingual questions (20 college-only). Each question maps to an objective, a tier (recall or comprehension, application, analysis) and a lesson card. Distractors are plausible misconceptions, and answer length is not a cue (audited and tested). `docs/c12/QUESTION_BANKS.md` is generated by `tests/tools/skill-report.mjs`.
- **Exhaustion fix** (ChatGPT's 99 → 93 → stuck report):
  - Rounds end with "Round complete" and **Start a fresh round**.
  - Questions answered correctly in an earlier round earn half credit.
  - Options are shuffled per round.
  - Crossing 80 or 90 needs 4 of the last 5 answers right.
  - Pathway rules are clarified: college-only objectives count on the college pathway, and switching pathway starts a new round and keeps evidence.
  - EN/ES share one record.
  - Attainability is tested for every bank × pathway.
- **G2 / G3:**
  - Seven badges (Ethics in Communication approved).
  - 100 = **Conceptual Mastery**.
  - The wording "a proficiency measure, not a percentage grade".
- **Review Hub:**
  - The legend covers all seven lessons.
  - Sample progress shows a badge, a Conceptual Mastery and a lesson in progress.
- **Tests:**
  - Skillscore unit tests: +3 (answer-length audit, report freshness; exhaustion, attainability and pathway tests updated).
  - `learn_c12.py`: all seven Challenges, round complete, EN/ES mid-round; the keyword-rehearsal expectation is updated now that it has a bank.
- **Docs:** `SKILLSCORE.md` (rules 6–11, example D), `PHASE_B_STATUS.md`, I-59 (open).

## Unreleased (branch `dev`) — C10.7R: consolidated Unit 3 artwork correction and character guide v0.2 (draft)
- **Package:** ChatGPT's consolidated C10.7R Unit 3 package, which supersedes both partial packages. It was applied with `visual-apply.py` after the checksums were verified.
- **Photographs (drafts):**
  - Two replacements: informative-foundations c01 and presentation-aids c01. The C10.7 files are archived unchanged, and their rows are marked `superseded`.
  - One addition: a partner-rehearsal photograph on speech-openings-closings c07. That card's generated timeline is still held (I-57).
  - **Held for Mr. Bennett's approval:** the true-stories c01 alternative (English background signs; the proposed recurring braided character). The C10.7 opening stays in place.
- **Unchanged:** diagrams, curriculum text, narration and inventories, the credit ledger, and SkillScore.
- **Character guide v0.2:** kept unchanged in `docs/c12/characters/`, with its three reference images (outside `site/`). It is incorporated into `docs/c12/PHASE_E_CONVERSATIONS_PLAN.md` as a proposal. Identities and voices await G8 and G9.
- **Tests:**
  - New: `learn-c107r` (3 tests).
  - The C10.7, C9.1 and L2 unit tests, and the C10.7, C4/C5 and C9.1 browser checks, now follow the superseded rows. Each change is commented.
  - Visual inventories regenerated. I-57 is updated and stays open.

## Unreleased (branch `dev`) — C12 Phase B pilot: SkillScore, lesson badges, continuous navigation (draft)
- **Roadmap:** `docs/c12/C12_ROADMAP.md`, the audit of the directive against the build, with approval gates G1–G10.
- **SkillScore** (`site/js/skillscore.js`, specification `docs/c12/SKILLSCORE.md`):
  - An original, deterministic 0–100 score per concept lesson, with band gains, gentle losses, coverage and depth guards, and mastery confirmed by 3 correct answers in a row at 90 or above (one at tier 3).
  - No farming, no timers, no leaderboards. Supports are never an input.
  - The record is `speakup-skill-v1`: ids and dates only, included in backups.
- **Sample bank:** `site/data/learn/skills/u1-respectful-audience.json`, 18 bilingual draft questions by Claude, mapped to objectives and review cards (G1 sample).
- **Lesson badges:** `site/data/lesson-badges.json` has the seven Unit 1 badges (draft). "Ethics in Communication" replaces "Ethical Communicator" because that name is already taken (G2).
- **Completion screen** (the concept lesson's end panel):
  - the SkillScore Challenge;
  - the badge;
  - unit progress;
  - **Continue to Next Lesson** (next by class order, with its title, summary, opening artwork and estimated minutes; never automatic);
  - "opens with your class on…" when the next lesson isn't available yet;
  - **Begin Unit Review** at the end of a unit (prototype link);
  - More options. The practice record and sources are folded, not removed.
- **My Learning Journey** on My Achievements: viewed, SkillScore and badge are kept apart, and speaking performance stays in Canvas. Students see nothing until lessons are approved.
- **Production:** draft banks and the draft badge list never deploy (filtered and verified).
- **Review:**
  - `tests/tools/review-single.mjs` builds a **self-contained review file** that opens straight in Chrome on a Mac or Windows computer, with no server. Narration isn't included; the Mac kit adds it.
  - The Review Hub gains a feature-status legend and "Load sample student progress".
- **Tests:**
  - Unit: 439 pass (+10 SkillScore, including every worked example and the production filter). Boot-order and artifact tests are updated with comments.
  - Browser: `learn_c12.py` 22/22 and `review_single.py` 12/12.

## Unreleased (branch `dev`) — C10.8R: Unit 4 representation correction
- **ChatGPT's C10.8R package** (checksums verified; 1672 × 941 photographs) applied from `docs/learn/visuals/c108r-unit4-placements.json` with `visual-apply.py`: three replacements (delivery methods c01, props c01 and c07; C10.8 files archived unchanged in `docs/learn/visuals/archive/`) and two full-resolution additions (plan-process c07, step-visuals c07) that take the place of the declined C10.8 crops (which stay declined and out of `site/`). Timed-rehearsal and concrete-directions photographs kept. `visual-apply.py` now understands `superseded` rows (skipped; integrity lines point to the archive).
- African American students now lead the delivery, props and planning photographs; I-58 stays open for Mr. Bennett's review. Narration, scripts, diagrams and curriculum text unchanged (inventories identical; snapshot matched).
- **Tests:** 429 pass (+3 `learn-c108r.test.mjs`; C10.8 tests and the L2 media count updated with comments to follow the superseded rows; every safeguard still runs); browser `learn_c108.py` 7/7 over all seven current Unit 4 photographs; C9 print and C4/C5 diagram counts include C10.8R.

## Unreleased (branch `dev`) — C10.8: Unit 4 demonstration-speaking photographs
- **ChatGPT's C10.8 package** (package checksums verified) applied from its specification (`docs/learn/visuals/c108-unit4-placements.json`) with `tests/tools/visual-apply.py`: **five 1600 × 900 photographs placed** (openings for delivery methods, props and speaking, demo rehearsal; practice images for concrete directions c07 and props and speaking c07). **Held:** two 816 × 459 montage crops (plan-process c07, step-visuals c07) pending Mr. Bennett's approval. All targets were empty (additions only). Masters, the source montage and the package gallery stay out of the repository's `site/`.
- **Representation review (I-58):** Hispanic/Latino students are prominent and active; African American students are not yet shown in active instructional roles, and one student leads three of five photographs. Reported for a revised set; nothing generated.
- Diagrams, curriculum text and narration unchanged (cards compared with C10.7; inventories identical; recordings, ledger, settings match snapshot). Visual report counts C10.8; learn-lib counts every applied specification.
- **Tests:** 425 pass (+4 `learn-c108.test.mjs`; L2 media count updated with a comment); browser `learn_c108.py` 7/7 (EN light, college, ES dark, 200% zoom, held cards).

## Unreleased (branch `dev`) — C10.7: Unit 3 cinematic artwork
- **ChatGPT's C10.7 package** (10 images, 1600 × 900; package checksums verified) applied from its replace/add specification (`docs/learn/visuals/c107-unit3-placements.json`) with the new `tests/tools/visual-apply.py` (exact previous-image match or no change; conflicts reported; `review_gate` rows held unless explicitly approved). **Nine placed:** seven Unit 3 openings replacing the C9.1 editorial illustrations (archived unchanged in `docs/learn/visuals/archive/`), plus roots-and-achievements c08 (college pathway) and openings-and-closings c09. **Held:** the generated historical-style timeline for openings-and-closings c07 (I-57).
- Captions with historical disclaimers visible in both languages; diagrams, text, timing and narration unchanged (both inventories identical; recordings, ledger, settings match snapshot).
- Review Hub lists Unit 2 and Unit 3 lessons for artwork review; visual report counts C10.7.
- **Tests:** 421 pass (+4 `learn-c107.test.mjs`: bytes, exact image objects, held row, archive, print by pathway, conflict refusal; C9.1 and L2 updated with comments); browser `learn_c107.py` (EN light, college, ES dark, 200% zoom, held card).

## Unreleased (branch `dev`) — C10.6: Unit 2 cinematic openings
- **ChatGPT's C10.6 package (11 photographs, 1600 × 900, byte for byte, all package checksums verified)** on the first card of eleven Unit 2 lessons, with the package's bilingual alt text and captions. Nine replace the C9 small crops (551 × 270), each only after a baseline-hash check; the crops are archived in `docs/learn/visuals/archive/` (not deleted). Two are new (APA references, thesis and organization). Four package ids reconciled with the repository (I-56). `docs/learn/visuals/c106-unit2-placements.json`, `c106-handoff-SHA256SUMS.txt`, `c106-asset-inventory.json`; `visual-place.py` gained an explicit, baseline-checked `replaces` mode (`superseded` rows in `c9-placements.json`).
- **Narration untouched:** both script inventories regenerated identical; recordings manifest, settings and profiles match the pre-change snapshot. Lesson versions +1 patch (change note) only.
- Review Hub lists the Unit 2 lessons ("Unit 2 artwork preview"). Visual report counts C10.6 openings.
- **Tests:** 417 pass (+3 `learn-c106.test.mjs`; C9, C1.2, C3 and L2 updated with comments for the replacements); browser `learn_c106.py` (EN light, ES dark, 200% zoom).

## Unreleased (branch `dev`) — C10.5: Unit 1 fully narrated, review kit, cinematic artwork
- **Narration:** Mr. Bennett approved the calibration settings. Claude reviewed all 197 remaining Spanish scripts, then recorded the remaining 394 Unit 1 clips in eight class-day batches (one take each, no retries), reviewing each day before the next, within the 72,500 authorization. Every charge equals its script length and the account reconciles exactly (accounting kept in the private production records). `docs/learn/narration/C10_5_UNIT1_PRODUCTION.md`, `u1-recordings.json`. No recording is committed (unreviewed, I-54).
- **Review kit** (`tests/tools/review-kit.mjs`): review build + `tools/review/get-narration.pl`, which downloads the recordings from Mr. Bennett's own ElevenLabs history on his Mac (free, key never saved, resumable) and marks them unreviewed (local playback only), + one-click launcher. The Review Hub shows live narration status.
- **Spanish:** "Vista previa del profesor" (I-52 resolved). Two wording notes for review (I-55).
- **C10.5 artwork (ChatGPT):** three cinematic openings (communication barriers, ethical communication, keyword rehearsal); new photo panels in the speech-anxiety and delivery infographics (EN/ES, I-51 point 1); the C9.1 layout fixes (I-50 resolved). Byte for byte, baseline-checked; provenance and current hashes recorded; narration inventories unchanged.
- **Tests:** 414 pass (+6 `learn-c105.test.mjs`; C9/C9.1/L2 counts and hashes updated with comments); toolkit 25; browser `learn_c105.py` 13/13 (kit end to end), c104 18/18, c102 31/31, c91 25/25, c9 11/11.

## Unreleased (branch `dev`) — C10.4: Unit 1 calibration recorded, Spanish terminology, review build, complete packages
- **Narration (authorized up to 72,500 credits for Unit 1):** the 12-clip Speech Anxiety calibration is recorded with Adam and Marto (reconciled with the account; accounting in the private production records). **The rest of Unit 1 waits for Mr. Bennett's listening approval** (`docs/learn/narration/C10_4_CALIBRATION.md`, I-53).
- **Spanish terminology:** "Meta de hoy" on the intro card (matches the narration), "Objetivos de aprendizaje", blanks read as "espacio en blanco", "Speaking Lab" kept. I-49 resolved; I-52 flags the preview banner's "maestro". Unit 1 is now 66,212 credits; library 450,133.
- **"Listen to this entire step":** optional control in Guided Learning; plays the step's existing clips one after another with the same player (nothing new recorded). Hidden with fewer than two clips; never autoplays; Stop, any other control, a step or language change ends it; bilingual; not printed.
- **Instructor review build:** `tests/tools/review-build.mjs` (marked copy, preview behavior, college pathway on for review, recordings marked unreviewed) with a Review Hub (high school, college, Spanish-speaking learner, instructor; spring 2027 Unit 1 days) and a local server `tools/review/serve.pl`. Never deployable: build.js never treats the live address as a preview, and the production filter refuses a marked page.
- **Packaging:** development packages are complete `git archive` exports (not deltas), tested after extraction by `tests/tools/package-check.sh`.
- **Visuals:** all nine visual hash manifests verify; photo briefs for the remaining Unit 1 openings (`docs/learn/visuals/C10_4_PHOTO_BRIEFS.md`); nothing generated.
- **Tests:** 408 pass (+5 `learn-c104.test.mjs`; `learn-l4` assertion updated with a comment); toolkit 25; browser `learn_c104.py` 18/18.

## Unreleased (branch `dev`) — C10.3: approved narrators, speakable scripts, Unit 1 plan (no audio generated)
- **Narrators** (Mr. Bennett, Nov 26): Adam (`s3TPKV1kjDlVtZbl4Ksh`, English) and Marto (`ojGau167OE7nUATM1xDa`, Mexican Spanish), Multilingual v2. Both verified read-only in the account (library voices: add them before the first run).
- **Settings and manifest:** per-narrator settings `en-2026-11-26` / `es-2026-11-26`. They are recorded in `site/data/narration.json` → `production` together with the reserved roles (character dialogue, fictional scenarios, model speeches, Beyond the Podium).
- **Validator and export:** the site validator and the toolkit export refuse any other voice, model or settings. Each recording stores voice, model, settings, rev, chars, credits and date.
- **Toolkit:** per-language `voice_settings`, `settings_id` and `voice_names`; one production profile (Carolyn/Alma profiles removed; comparison cancelled, I-48 decided). Scopes `uN-all` and `daily-uN` cover every row exactly once.
- **Speakable scripts:** bold marks dropped and number ranges read as one, in narration only; the screen text is unchanged. Inventories regenerated: core 329,570, daily 74,463, all 448,763.
- **Unit 1:** 406 clips, **65,912 credits** (EN 31,211 / ES 34,701). Script review sheet with 203 pairs; recording schedule over two billing cycles: `docs/learn/narration/C10_3_PRODUCTION_PLAN.md`.
- **Tests:** 403 pass (+3 `learn-c103.test.mjs`); toolkit 25.

## Unreleased (branch `dev`) — C9.1: corrected Unit 1 infographics and draft Unit 3 illustrations
- ChatGPT's handoff (all 52 files match its checksums) is integrated over C10.2 (`eddb9bf`). Review: `docs/learn/C9_1_INTEGRATION_REVIEW.md`.
- **Unit 1:** five corrected infographics (EN and ES SVGs) on keyword rehearsal c03, speech anxiety c03, delivery fundamentals c04, communication barriers c03 and transactional communication c05.
  - Each has Enlarge, a short alt, a folded **text version** (new `image.text` field; never narrated, not printed) and a caption.
  - The transactional c01 design is held (Mr. Bennett: it repeats c04).
  - The eight C9 originals stay out of `site/`.
- **Unit 3:** seven editorial vector illustrations as draft heroes on the intro cards (Mr. Bennett chose to see the style in context). Fictional historical material is captioned as illustration, not evidence. The three alternates are held; the photographic refresh remains open.
- **Tools:** `visual-place.py` handles localized rows and the file's date and note; `visual-report.py` reports C9.1. Coverage: Unit 1 8, Unit 3 7.
- **Narration:** inventories unchanged; no re-recording; no credits.
- **Issues:** I-46 resolved; I-47 updated; I-50 (layout defects, ChatGPT) and I-51 (review points) added.
- **Tests:** 400 pass (+6 in `learn-c91.test.mjs`; four assertions updated with comments). Browser `learn_c91.py` 25/25; all earlier suites pass.

## Unreleased (branch `dev`) — C10.2: narration pilot preparation and daily-lesson audio (no audio generated)
- **C10.1 (`10eb6a8`, 389 tests)** is the baseline.
- **Pilot (approved, cap 5,000 credits):** not recorded; **0 credits spent**. The connector priced Flash v2.5 at 1 credit per character, and the session refused Claude's first paid request. The private comparison page (claude.ai artifact "Speech Anxiety Narration Pilot") is ready for recordings made with the toolkit: `docs/learn/narration/C10_2_NARRATION_PILOT.md`.
- **Toolkit:** `--scope pilot-probe`, `--scope daily`, `reconcile` (the account's balance blocks generation when the real charge exceeds the estimates), `pilot-pack` (comparison folders); 22 Python tests.
- **Daily-lesson narration:**
  - Listen buttons sit beside the objective they read (no row of unlabelled buttons; the college objective for college).
  - Mini controls offer Replay from the start once playing.
  - Step descriptions narrate the text on screen (review, revisit and short-week steps fixed).
  - Sentence-frame blanks are read as "blank" / "espacio".
  - New `docs/learn/narration/narration-daily-inventory.csv` (810 clips, 74,439 characters; `learn-validate.mjs --scripts --daily`).
- **Narration protection:** a test proves that picture changes never change a script revision.
- **C9.1 visuals:** the package was not attached. Contact sheets reviewed (I-46 note); nothing integrated, and the held assets stay out of `site/`. Claude's own Unit 1 infographic drafts were set aside.
- **Issues:** I-48 (pilot to run locally), I-49 (narration wording).
- **Tests:** 394 pass (389 + 5); browser `learn_c102.py` 31/31.

## Unreleased (branch `dev`) — C10.1: narration production toolkit (no audio generated)
- **C9 (`f960b36`, 387 tests)** is the baseline.
- `tools/narration/`: ChatGPT's local ElevenLabs toolkit, reviewed and adapted (models v3/v4, Turbo v2.5 refused, published-rate floor, `language_code` only where supported, allocations ledger across months, HTTP status in the ledger, relative `--repo` fix, no stale snapshot; proposed voice profiles). 19 Python tests (12 supplied + 7 integration, provider mocked) run from `tests/narration-toolkit.test.mjs`.
- `docs/learn/narration/C10_1_NARRATION_PLAN.md`: verified account (figures now kept in the private production records), regenerated inventory (core 1,748 clips / 329,658 characters; Extended 172 / 44,942), the 12-clip pilot, proposed voices, model comparison and credit estimates. Nothing generated, nothing spent.
- **Tests:** 389 pass (387 + 2).

## Unreleased (branch `dev`) — C9: visual enhancement (first package)
- **C8 (`0f7b626`, 384 tests)** is the baseline.
- **21 of 29 generated pictures placed** as drafts (`docs/learn/visuals/c9-placements.json`): 10 hero scenario openings (Units 1, 4, 5, 6), 9 small Unit 2 contextual images at their own size, a Unit 5 practice card and a Unit 6 concept card (illustrative-chart caption). 8 held with reasons (six English-only Unit 1 infographics needing correction and Spanish; two duplicates). No diagram replaced.
- **Renderer:** optional `layout` (hero/inline), `size: "small"`, `width`/`height` on images (validated); image-first hero cards; scene styling in light and dark; never stretched or cropped; print at most 2.6 in; Enlarge unchanged for diagrams and comparisons.
- **Tools:** `tests/tools/visual-place.py` (idempotent placement from a placement file; future packages add rows), `tests/tools/visual-report.py` (generates `docs/learn/visuals/visual-inventory.csv` and `VISUAL_COVERAGE.md`; `--check` is tested). `svg-metadata.py` skips language-neutral scenes.
- **Reports:** `docs/learn/C9_INTEGRATION_REVIEW.md` (placement proposal, integrity review, performance, outstanding); issues I-46, I-47.
- **Tests:** 387 pass (384 + 3 in `learn-c9.test.mjs`). Updated transparently: earlier tests count diagrams without C9 scenes and expect one patch bump where a scene was added (`c9v`, `isScene` in `learn-lib.mjs`); print counts include the scene; draft-media count + 21 (`learn-l2`); lesson media folders may hold a scene (`learn-l31`); the visual inventory CSV is allowed beside the narration inventory (`learn-review`). New browser suite `learn_c9.py` with before/after screenshots; `learn_c3.py` and `learn_c45.py` now check diagrams only (scenes are checked in `learn_c9.py`).

## Unreleased (branch `dev`) — C8: Extended Learning; C6/C7 review corrections; authorized decisions
- **C6/C7 (`9f38eb1`, 373 tests)** is the baseline.
- **Extended Learning (C8):** five draft `x-occasion-*` lessons integrated unchanged (27 SVGs as delivered, hashes tested); `extended` catalog in `data/learn/index.json`; schema rules (x- ids need an area, never a unit or planned day); `#/extended` catalog, "Extended Learning · Optional" header, `<id>@extended` record in the existing practice record; Learning Labs card and "Finished early?" link (loaded only when drawn). Never in stages, checks, the checklist, the calendar or Quick Teach.
- **Production blocker fixed:** the filter prunes the extended catalog (draft and awaiting entries, empty areas) and the verifier checks the artifact's catalog independently; real site, mixed synthetic fixture and malformed references tested; the artifact's direct draft route shows "Coming soon" (browser).
- **C6/C7 review corrections:** 25 Units 5–6 explanations rewritten to teach a principle (I-38); three distinct diagram titles and SVG lang/title/desc for all 56 Units 5–6 files (`tests/tools/svg-metadata.py`, I-40).
- **Authorized decisions applied:** Spanish terms (31 places + journal 12, I-37); college checks kept (I-33); college narrative 4–6 minutes (I-41); short-week fallbacks and essential recovery (key-based, I-34); read-only Schedule Health report (`js/health.js`, Lesson Manager → Schedule health) with recommendations; Lesson Manager fields for kind and recovery.
- **Timing:** `docs/learn/review/W13_TIMING.md` (I-39): replace, don't add; options for Mr. Bennett.
- **Counts:** 52 lessons (47 + 5), 48 placements, 46 check days (61 checks), 1,920 narration scripts (960 + 960). No audio.
- **Tests:** 384 pass (374 + 10 in `learn-c8.test.mjs`). Updated transparently: lesson versions (`learn-u2`, `learn-u34`, `learn-u56`), SVG metadata (`learn-u56`), inventory 1,920 (`learn-c21`), production lists and extended pruning (`learn-l2`), validator file count 59 (`learn-l31`), scope test now allows Extended Learning without new storage (`learn-l5`), boot order with `health.js` (`learn`, `learn-l4`, `student`), fallbacks on placements and I-34 decided (`learn-u34`), packet counts with shared illustrations (`learn-u34`). New browser suite `learn_c8.py`.

## Unreleased (branch `dev`) — C6/C7: Units 5 and 6 integrated; C4/C5 review corrections
- **C4/C5 (`7f22e43`, 367 tests)** is the baseline, as ChatGPT's independent review recommended.
- **Fourteen draft lessons** integrated unchanged by id: Unit 5 (C6) w11d1–w11d5; Unit 6 (C7) w13d2, w13d3, w13d5, w14d1–w14d4, w15d2, w15d3. Placements and checks merged by day as drafts (revisions verified); taught in every group and pathway. 28 designs (56 SVGs). Now 47 lessons, 48 placements, 46 check days (61 checks); validator 54 files, 0 errors, 0 warnings.
- **Units 3–4 checks rewritten** to the Unit 2 standard (as directed). **College checks:** w01d4, w02d2, w04d1 revised as directed ("objeto significativo" in student-facing Spanish); w10d1 added (rehearsal with props + preparation outline). All draft.
- **Visual refinements, Units 3–6** (`tests/tools/visual-refine.py`, one time, idempotent, 76 of 108 files): interchangeable icons removed from numbered step diagrams; Find/Check symbols corrected; Manageable = clock; 106 labels re-wrapped between phrases; 116 descriptions to 24 px; 16 mini-slide labels to 18–20 px; narrative-arc labels off the line. Hash manifests regenerated (u3–u6).
- **Proposals for authorization (nothing applied):** `docs/learn/review/TERMINOLOGY_PROPOSAL.md` (esquema de exposición, esquema de preparación, público; every affected entry listed) and `docs/learn/review/SCHEDULING_PROTECTION_PROPOSAL.md` (three kinds of planned work, optional fallbacks, essential recovery, protected performances, Schedule Health report).
- **Scheduling review** extended to Units 5–6 (highest 49 HS / 58 college on w13d1–w13d3) and lost presentation time (fall odd demonstration, spring even narrative).
- **Review documents:** the Decision Summary stays under 40,000 characters with 47 lessons (plain check boxes); issues I-35 and I-36 resolved; I-38 to I-42 added.
- **Narration inventory:** 1,748 scripts (874 + 874). No audio.
- **Tests:** 373 pass (367 + 6 in `learn-u56.test.mjs`). Updated transparently: placement lists and meeting order (`learn`, `learn-c12`), check days (`learn-c12`), inventory (`learn-c21`), production lists and media count (`learn-l2`), validator count (`learn-l31`), placement count (`learn-u2`), Units 3–4 check test (`learn-u34`, now asserting the rewrite). Browser: `learn_c45.py` covers Units 3–6 (135 checks); counts and the w13d1 class (now also C7's w13d2 lesson: 10 steps, 41 / 48 known minutes) in `learn_l1`, `learn_l2`, `learn_l5`, `learn_l6`. All suites pass: C4–C7 135, C3 37, L6 73, L5 75, L4 54, L3.1 75, L3 45, L2 62, L1 59; RC2 51, calendar 31, checklist 27, Slice 12 61, print 24, privacy 60.

## Unreleased (branch `dev`) — C4/C5: Units 3 and 4 integrated; C3 review corrections
- **C3 accepted** by Mr. Bennett (`7ddfb38`, 360 tests) as the baseline.
- **Thirteen draft lessons** integrated unchanged by id: Unit 3 (C4) w06d1–w06d5, w07d1, w07d3; Unit 4 (C5) w09d1–w09d5, w10d1. Placements and objective checks merged by day as drafts (revisions verified). 26 original diagram designs (52 SVGs) used as delivered; hashes tested (`docs/learn/visuals/u3-`, `u4-visual-integrity.sha256`). Protected work, rehearsal, speech and reflection days keep no lesson. Validator: 40 files, 0 errors, 0 warnings.
- **Unit 2 checks rewritten** from Mr. Bennett's ten question directions (answers c, a, b, b, a, c, a, c, b, a; feedback for each choice; Spanish). **Proposed college checks** (draft) for w01d4, w02d2, w04d1. No two checks in the course share a question (tested).
- **"professor" → "teacher"** in two Unit 2 lessons (0.1.1). **Outline diagrams** clarified (thesis = central idea; A and B on separate lines; larger labels; meaningful line breaks), `u2-speech-outlines` 0.1.1, four hashes regenerated.
- **Scheduling review** (`docs/learn/review/SCHEDULING_REVIEW.md`, I-34): all folded planned days (both pathways), the three folded draft placements, options (teacher-assigned review; a proposed "short-week review" fallback, not built), fall-odd research days, and Units 3–4 class time (highest 36 HS / 43 college). No pacing changed. The placement test now lists the three known folds exactly. Test helper fixed: it used the unused spring pacing plan for weeks 6–8.
- **Review documents:** issue counts generated from the data (no more "ten lessons"/"392 scripts"); resolved issues shaded and labeled; Decision Summary compacted (primary resource, under 40,000 characters with 33 lessons). Issues I-28, I-30, I-31, I-32 resolved; new I-34 to I-37.
- **Narration inventory:** 1,270 scripts (635 + 635). No audio.
- **Tests:** 367 pass (360 + 6 in `learn-u34.test.mjs` + 1 review-document test). Updated transparently: placement lists (`learn-c12`, `learn`), check days (`learn-c12`), inventory (`learn-c21`), production draft set and media count (`learn-l2`), validator count (`learn-l31`), placement count (`learn-u2`), the fold test (`learn`, known folds listed), Unit 1 check lookup by id (`learn-u2`). Browser: new `learn_c45.py` (71 checks); counts in `learn_l1`, `learn_l2`, `learn_l5`, `learn_l6`. All suites pass: C4/C5 71, C3 37, L6 73, L5 74, L4 54, L3.1 75, L3 45, L2 62, L1 59; RC2 51, calendar 31, checklist 27, Slice 12 61, print 24, privacy 60.

## Unreleased (branch `dev`) — C3: Unit 2 integrated; final Unit 1 corrections
- **Ten draft Unit 2 lessons** integrated unchanged by id (ChatGPT, 0.1.0): Audience Analysis and Adaptation (w03d1), Listening and Useful Peer Feedback (w03d2), Choosing a Topic and Purpose (w03d3), Finding Sources in Gale (w03d5), Reading Research and Taking Notes (w04d1), Building APA 7 References (w04d2), Citing Sources Out Loud (w04d3), Thesis and Speech Organization (w05d1), Preparation and Speaking Outlines (w05d2), Supporting Main Points with Evidence (w05d3). Placed as drafts for instructor review, as Mr. Bennett directed (initial, order 1, after the existing placements); ten draft objective checks merged by day, each written for the current objectives (revisions verified). Evaluating Credible Sources keeps w03d4 and its w13d4 review. Learning objectives are the days' objectives word for word. Pacing, readings, assignments, rubrics, grading, work days and classroom policy are unchanged.
- **Visuals:** ChatGPT's 21 original diagram designs (42 English and Spanish SVGs) used exactly as delivered, verified against `docs/learn/visuals/u2-visual-integrity.sha256` (now tested). On screen a diagram fills the card's width (about 700–760 px on a MacBook window), keeps its aspect ratio and is capped at 62% of the window's height so Continue stays close; zoomed in, the cap lifts. New **Enlarge diagram** button (English and Spanish): the same file in a dialog over the lesson; keyboard, Esc, Close or a click outside; focus returns; arrow keys don't move cards behind it; nothing stored; never printed. Contact sheets and visual inventories stay out of `site/`.
- **Objective checks in shared classes:** "the same question" now means the same prompt and the same choices, so each planned day keeps its own check when days share a class (still at most two). This kept the Unit 2 checks (all with one stem) from hiding each other.
- **Unit 1 corrections (authorized):** Speech Anxiety c04 "teacherto" → "teacher to" (0.1.2). The w01d4, w01d5, w02d1 and w02d2 checks rewritten from Mr. Bennett's question directions, checked against each day's objectives, with Spanish, distractors and feedback for each choice; correct answers B, C, A, B. Still draft.
- **Narration inventory** regenerated: 788 scripts (394 English, 394 Spanish; 392 + 396), unique ids, current revisions, no placeholder text. No audio.
- **Timing:** Unit 2 measured for all four semester and group combinations (`docs/learn/review/UNIT2_TIMING.md`) with a replace-or-add table. Highest: 39 HS / 47 college of 90 when w05d1–w05d3 share a class (college above the advisory line). Fall odd has no class for the two research work days (existing schedule; I-30). No pacing changed.
- **Review:** I-22 and I-23 resolved as authorized; new issues I-28 to I-33 (Unit 2 check quality, replace or add, fall-odd research days, English "professor", visual details, college checks); I-25 and I-26 annotated (rubric eye-contact wording; AI wording in Unit 2). Decision summary (8 pages, 20 lessons) and packet (349 pages) regenerated. VoiceOver checklist: item B5a (Enlarge).
- **Tests:** 360 pass: the 353 earlier tests plus 7 in `tests/learn-u2.test.mjs`. Updated transparently: placement lists (`learn-c12`, `learn`), objective-check days (`learn-c12`), inventory count (`learn-c21`), the production artifact's draft set, files and diagram count (`learn-l2` ×2), validator file count (`learn-l31`); one added assertion for the shared-stem rule (`learn`). Browser: new `learn_c3.py` (37 checks); counts updated in `learn_l1.py` (21 placements, 19 days, the lesson files; the fall-odd Sep 2 class now shows Topic and Purpose before Credible Sources), `learn_l2.py`, `learn_l5.py` (the same Sep 2 class), `learn_l6.py`. All suites pass: C3 37, L6 73, L5 74, L4 54, L3.1 75, L3 45, L2 62, L1 59; RC2 51, calendar 31, checklist 27, Slice 12 61, print 24, privacy 60.

## Unreleased (branch `dev`) — Unit 1 completion: C2.3–C2.6 integrated
- **Four draft lessons** integrated unchanged by id: Speech Anxiety and Confidence (`u1-speech-anxiety`, w01d4), Vocal and Nonverbal Delivery (`u1-delivery-fundamentals`, w01d5), Ethics, Attribution and Responsible AI (`u1-ethical-communication`, w02d1), Rehearsing from Keywords (`u1-keyword-rehearsal`, w02d2). Placements merged after the existing ones with Mr. Bennett's authorization; four draft objective checks merged by day, each written for the current objectives (revisions verified). Learning objectives are the days' objectives word for word. Pacing, the Chapter 1 and 3 assignments, rubrics, the Self-Introduction / Personal Artifact assignment, the rehearsal and timing activity, classroom policy and grading are unchanged.
- **Narration inventory** regenerated with the corrected tool: 392 scripts (196 English, 196 Spanish); identical to ChatGPT's snapshot, which was made with the corrected tool.
- **Timing** recalculated for weeks 0–2 in all four semester and group combinations (`docs/learn/review/FIRST_WEEK_TIMING.md`), with a replace-or-add table pairing each concept lesson with the pacing item it overlaps. Nothing flagged; no pacing changed.
- **Review:** issues I-22 to I-27 (a typo, identical objective-check prompts that hide the second check in shared classes, one terminology fix, eye-contact wording, AI wording, replace-or-add); the decision summary and packet regenerated with all ten lessons.
- **Authorized by Mr. Bennett (Nov 25):**
  - **w01d1 orientation objectives** applied to `lessons.json` (English and Spanish) with both suggested success criteria (now four); review status stays draft. Objective revision c8946979 → b0845800; no objective check affected. The Lesson Manager no longer offers the proposal (status "applied").
  - **Terminology corrections** by hand, one at a time: T-1 ("profesor"), T-2 and T-3 ("objetivo de aprendizaje", "objetivo de hoy" in three objective checks), T-4 ("orador" in C2.1's language objective and a definition), T-6 and T-7 ("compañero(s) de clase" where the text means classmates). T-5 reviewed and kept. Partner-work wording kept. Change logs: `u1-respectful-audience` 0.1.2, `u1-transactional-communication` 0.1.1, `u1-speech-anxiety` 0.1.1, `u6-understanding-persuasion` 0.3.1.
  - **Cognate markers:** message/mensaje, semantic/semántico, physical/físico (`u1-communication-barriers` 0.1.1).
  - **Transactional model diagram** (English and Spanish): each arrow labelled "Message + feedback" with its direction, and "(both directions at once)" under Channel. Still draft.
- **Tool fix:** `learn-validate.mjs --scripts` could cut off a large inventory written to a pipe when it exited right after printing (a rare test failure under load). It now flushes before exiting.
- **Manual VoiceOver Checklist PDF:** the first table's right column is no longer clipped (every page inspected).
- **Tests:** 353 pass: the 348 earlier tests plus 5 in `tests/learn-u1.test.mjs`. Updated transparently for the authorized edits: lesson versions (`learn-c12`, `learn-c21`), the applied w01d1 proposal (`learn-l61`), the terminology tool now checked on a fixture (`learn-review`), and `learn_l6.py` (the applied objectives in the editor and on the student's first class). The six baseline assertions ChatGPT reported were updated transparently (exact placement set ×2, objective-check days, the production artifact's draft set and files ×2, validator file count) plus the inventory row count. Browser: `learn_l6.py` checks the four lessons (preview only) and the AI default on the ethics card; `learn_l1.py`, `learn_l2.py`, `learn_l5.py` and `learn_l6.py` counts updated to eleven placements and nine check days.

## Unreleased (branch `dev`) — L6.1: first-week refinements, orientation objectives, terminology, decision summary
- **First week measured** for fall and spring, odd and even (`docs/learn/review/FIRST_WEEK_TIMING.md`): fall has a "Getting started" class that also uses w01d1; spring doesn't, so its first class holds all three C2 concepts (35 / 41 known of 90). No pacing changed.
- **A lesson met again** (fall: Getting started, then week 1) is an "Optional review" for a student who finished it ("Continue where you left off" otherwise), with the same saved record, optional minutes kept apart from known estimates, and no second checklist task. Extended lessons unchanged. The Lesson Manager labels the repeat class.
- **Proposed w01d1 orientation objectives** (English from the brief; Spanish draft) and two optional success criteria, shown in the Lesson Manager's w01d1 editor beside the current text with their effects (objective revision c8946979 → b0845800; day narration revisions). "Copy" only fills the form; nothing is saved or published. The file (`data/lesson-proposals.json`) is teacher-only and the production filter leaves it out.
- **Terminology:** `docs/learn/TERMINOLOGY.md` and `terminology.json` (profesor, compañero de clase, público, orador, audífonos, retroalimentación, objetivo de aprendizaje); `tests/tools/learn-terms.mjs` reports variants and never edits. Corrections T-1 to T-6 listed for ChatGPT (issue I-20).
- **Narration inventory:** the repository file is the only inventory; package snapshots retired; a test keeps any other narration CSV out of the repository.
- **Instructor Decision Summary** (`review-packet.mjs --summary`, 3 pages) beside the full packet. **VoiceOver checklist:** section C is a proper table with a result column.
- **Tests:** 348 pass: the 341 earlier tests plus 4 L6.1 tests and 3 review-material tests (narration inventory, terminology, decision summary). Updated transparently: `learn-l5.test.mjs` (the timing result's `optional` field) and `learn-l2.test.mjs` (the production artifact leaves out `data/lesson-proposals.json`). Browser: `learn_l6.py` now 64 checks (repeat placement, one task, the proposal box).

## Unreleased (branch `dev`) — Interactive curriculum L6: review and classroom readiness; C2.1 and C2.2 integrated
- **C2.1 (0.1.1), Respectful Classroom Communication,** integrated unchanged by id as a draft; placed on w01d1 (initial, order 1) with Mr. Bennett's authorization. It matches the classroom technology policy.
- **C2.2, Transactional Communication and Communication Barriers and Feedback,** integrated unchanged as drafts with the original English and Spanish model diagram; placed on w01d2 and w01d3 (authorized); their two draft objective checks merged by day. Pacing, the Chapter 1 assignment, the model video and diagram labeling, the back-to-back drawing exercise and the Communication Model Lab are unchanged.
- **Narration inventory** regenerated: 240 scripts (120 English, 120 Spanish). **Tool fix:** run without file names, `learn-validate.mjs --scripts` also read the placeholder examples, so the C1.2 inventory (and ChatGPT's C2.2 snapshot) had 50 wrong rows. It now reads only the site's lessons; a test keeps the committed inventory equal to the tool's output.
- **Agenda activity types (optional):** nine bilingual classifications (`SLManage.AGENDA_TYPES`), chosen per agenda item in the Lesson Manager's lesson editor ("Not specified" by default; never inferred). Stored as `lessons.json` `agendaTypes`; validated; not lesson text, so no review reset. Guided Learning shows a set type and its description; the Full Lesson agenda is unchanged. None are set yet.
- **Timing:** the advisory flag is kept and labelled as a planning prompt, not a scheduling rule; the Lesson Manager lists known estimates apart from what has no estimate (Stand & Share, the agenda's items, Apply, Reflect). Nothing is shortened or moved.
- **Guided Learning refinements:** on step 1 the learning objective comes first, with a one-line lead and the folded agenda after it; a compact, collapsible task summary (the checklist's own tasks and checkboxes) replaces the full checklist panel while Guided Learning shows today's lesson (one checklist per view; the Full Lesson view and no-class days keep the panel). Stepping never checks a task; a checkmark keeps the summary open and the focus on the same checkbox.
- **L6 review materials:** `docs/learn/review/` (the review workflow and thirteen areas, the issues register `issues.json`, the manual VoiceOver checklist), `tests/tools/review-packet.mjs` (the Instructor Review Packet, built from the data), `docs/learn/narration/REVIEW_WORKFLOW.md` (scripts and voices; no generation).
- **Tests:** 341 pass: the 317 earlier tests plus 6 C2.1, 6 C2.2, 8 L6 and 4 review-material tests, and the policy scan now covers every lesson file. Updated transparently (comments in each): the exact placement set (`learn.test.mjs`, `learn-c12.test.mjs`), the production artifact's draft set and files (`learn-l2.test.mjs` ×2), the validator file count (`learn-l31.test.mjs`), objective-check days (`learn-c12`), the checklist panel line (`checklist.test.mjs`), the timing result (`learn-l5.test.mjs`). Browser: new `learn_l6.py` (50 checks); `learn_l5.py` (calmer first step, task summary, seven placements), `learn_l1.py` and `learn_l2.py` (seven placements, five check days, the preload of the C2 lesson files) and `checklist.cjs` (chooses the Full Lesson view, which it covers) updated transparently.

## Unreleased (branch `dev`) — Interactive curriculum L5: Guided Learning in Today's Lesson; C1.2 policy decisions
- **Decisions applied (Nov 25):**
  - **Beyond the Podium Episode 1:** the video and its media are unchanged; Mr. Bennett's bilingual note is added to the technoference stage as a transfer question.
  - **Timing:** the C1.2 estimates (21 high school / 26 college at w13d1) are kept and shown as estimates, never timers. Pacing is unchanged. The Lesson Manager flags a meeting whose known estimates use more than half the block (provisional rule; no meeting does today: w13d1 is 32 / 37 of 90 minutes).
  - **Narration privacy:** unreviewed recordings play only on a local copy (`localhost` or a file), never on a published site; teacher view and the public preview are not a privacy boundary. The validator warns about them, and a test fails if one is committed, so neither deploy can publish one.
  - **Accessibility:** narration mini buttons are 44 × 44 px; focus stays visible.
- **Guided Learning** (default in Today's Lesson), from the same lesson model and schedule engine as the page:
  - stages in the approved order (objectives, objective check, handwritten journal, Stand & Share, agenda, concepts, apply, reflection), shown only when the meeting has data for them;
  - one step at a time: Previous/Next step, "Step N of M", a step list to jump to, "Return to the beginning", resume ("Welcome back"), and the Full Lesson view switch (remembered as `pref.view`);
  - "See today's full agenda" on every step, with each step's activity type, estimate and what to expect;
  - activity types come only from the data; agenda items have none, and *teacher-led instruction* is never claimed (reported);
  - concept steps use the existing note-card renderer (readings, vocabulary, pronunciation, practice cards, checks, practice record, printable version); students see approved lessons only;
  - objective checks are answered on screen only; nothing is stored; nothing blocks Continue; narration uses the L4 player (no autoplay, stops on every step change), with the earbud reminder;
  - journals stay handwritten (the existing typed-journal permission appears once, in the active view); Stand & Share stays a partner conversation;
  - printing from Guided Learning prints the Full Lesson view.
- **Checklist:** an optional "Learn Today's Concept" task per visible concept, recorded only when the student reaches the last card on that device ("a practice record, not a grade; Canvas holds grades"). Existing records and backups unchanged.
- **Teacher tools:** Lesson Manager → Concept lessons (read only: placements, dates for the chosen semester and group, status, cards, estimates, timing flag); Quick Teach lists the day's concepts (with draft status).
- **C2.1 not integrated:** policy conflict reported in `docs/learn/C2_1_POLICY_REVIEW.md` (card c03 says phones are checked in when students enter class). Waiting for ChatGPT's corrected package and placement.
- **Tests:** 317 pass: the 306 earlier tests plus 1 L4 privacy test and 10 in `tests/learn-l5.test.mjs`. Updated transparently: `slice10.test.mjs` (the Episode 1 note), `learn-l4.test.mjs` (unreviewed plays locally only), `learn-l2.test.mjs` and `learn.test.mjs` (students may open approved lessons; Guided Learning's own container). Browser: new `tests/browser/learn_l5.py` (72 checks); `learn_l1.py` compares the Full Lesson view (the typed-journal form now appears in the active view only) and `learn_l2.py` allows the preload of the site's own lesson files.

## Unreleased (branch `dev`) — Curriculum Package C1.2; classroom technology policy correction
- **C1.2 integrated** (ChatGPT, draft): the three lessons replaced by id, unchanged (v0.3.0): a 2-minute partner practice card each (`c09`, `c11`, `c10`, before the lab card), optional LibreTexts sections (high school) and Manifold chapter text (college), English respellings, cognates (persuasion, attitude, credibility), example labels, and persuasive-goal examples that match reinforce, change and action. Placements, objective checks, diagrams, review plans, pacing and grading unchanged. Notes: `docs/learn/C1_INTEGRATION_REVIEW.md`.
- **Narration inventory regenerated:** 132 scripts, identical to ChatGPT's; saved in `docs/learn/narration/`. No audio.
- **Renderer:** a reading title that already names its chapter or section isn't prefixed again (C1.2's college titles showed "Chapter 13: Chapter 13: …").
- **Classroom technology policy** (`docs/CLASSROOM_TECHNOLOGY_POLICY.md`):
  - phones are surrendered at the school's security screening and returned at the end of the day (the substitute expectations said phones were checked in at the room);
  - computers stay closed during speeches unless an approved accommodation requires them: the Respectful Audience Lab's "Close your computer" card, the spot-the-distraction feedback, the technoference fix, the classroom-norms note and the mastery check ("When may a student computer be open during speeches?": the correct answer is now "Only when an approved accommodation requires its use") no longer allow teacher-authorized open computers during speeches;
  - earbuds: put away all class unless an approved accommodation or teacher permission for an instructional activity; never music; always away during speeches and discussions (lab note, substitute expectations, Unit 1 substitute notes);
  - Course Essentials → Classroom Expectations: new "Purposeful use of technology" section, English and Spanish (Mr. Bennett's Spanish for phones, earbuds and computers);
  - the narration player shows "Use earbuds with teacher permission." / "Usa audífonos con el permiso del profesor." once per lesson.
- **Flagged, not changed:** Beyond the Podium Episode 1's phone scene. No narration script mentions devices, so no revision changed.
- **Tests:** 306 pass: the 295 earlier tests plus 5 in `tests/classroom-policy.test.mjs` and 6 in `tests/learn-c12.test.mjs`. Updated transparently: `tests/playbook-teach.test.mjs` (9 substitute expectations; the new phone and computer wording) and the browser tests' C1.2 card counts and minutes (`learn_l1.py`, `learn_l2.py`, `learn_l3.py`, `learn_l4.py`). New browser checks: C1.2 practice cards, Skip and readings in both languages and pathways, and the Course Essentials policy (`learn_l31.py`); the earbud reminder (`learn_l4.py`).

## Unreleased (branch `dev`) — Interactive curriculum L4: the narration player
- **`site/js/narration.js`,** the only player of lesson narration (sound effects stay in `sound.js`), loaded before `learn.js`:
  - one reusable view, `SLNarration.html(audioState, options)`, for every narration id (L5 reuses it for objectives, journals, Stand & Share, agenda descriptions and assignments);
  - card controls: Listen/Pause/Resume, Replay, Speed (0.75×, 1×, 1.25×, 1.5×, 2×; 1× default), elapsed time, polite status, and "Show transcript" when the recording's script differs from the card;
  - mini controls: "Say it" (pronunciation) and "Listen" (definition) on vocabulary terms, "Listen" on check questions and explanations;
  - accessible names begin with the visible word: "Listen (this card)", "Pause (this card)", "Say it (ethos)";
  - states: missing ("Audio coming soon. Read the card."), stale ("being updated", never plays), unreviewed (teacher view and preview only, with a teacher note; students see "coming soon"), failed file ("couldn't load", announced);
  - never autoplays (nothing is requested before a click); one shared audio element; pauses for other media and pauses other media and browser speech before playing; stops on card, route and language changes; pauses when the tab is hidden; same-site files only; stores nothing; hidden in print.
- **Concept lessons** (teacher view and preview): controls appear only where a recording is listed. No recordings exist, so lessons look exactly as before.
- **Fixes found by the new browser tests:** a quick pause was reported as "couldn't load" (play() `AbortError`); the play button's name didn't match its visible "Pause"; a student note exposed `unreviewed` in its markup.
- **L3.1 follow-ups:** `LICENSE-CONTENT.md` names the two reading destinations (LibreTexts 4e for high school, Manifold 4.2 for college), separately from the Version 4.1 adaptation source. The Spanish appeals diagram uses ChatGPT's sentence, changed in `tests/tools/learn-diagrams.mjs`. `index (14).html` recorded as a cleanup item, untouched.
- **Tests:** 295 pass: the 287 earlier tests plus 8 in `tests/learn-l4.test.mjs`. One assertion updated transparently in `tests/student.test.mjs`: the load order now includes `js/narration.js` before the calendar and lesson scripts. Browser: `tests/browser/learn_l4.py` (51 checks), with a generated test tone that never enters `site/`.
- **Docs:** schema ("The player"), proposal §14, instructional design, status, roadmap, release checklist, browser README, `CLAUDE.md`.

## Unreleased (branch `dev`) — Interactive curriculum L3.1: C1.1, textbook editions by pathway, refinements A–D, three original diagrams
- **Curriculum Package C1.1 integrated** by lesson id (three lessons, v0.2.0, draft), and its objective checks merged by day (w03d4, w13d1, w13d4). Card ids, placements, pacing and grading are unchanged. Notes and concerns: `docs/learn/C1_INTEGRATION_REVIEW.md` (addendum).
- **Textbook editions by pathway** (approved by Mr. Bennett):
  - new `site/data/textbooks.json` (LibreTexts 4e for high school, OpenALG Manifold 4.2 for college, 15 verified chapters each, CC BY-NC-SA 4.0), loaded by `boot.js`;
  - `bookChapter(n)` in `index.html`: whole-chapter links on the unit Read panel, Resources → Textbook (now naming the edition), the learning checklist, the Instructor Playbook and the student unit page open Manifold 4.2 on the college pathway; high school links are unchanged;
  - unchanged on purpose: section-specific lab links and reading-check "Section N.N" references (LibreTexts; a pending decision).
- **Concept lessons** (`site/js/learn.js`, `CONTENT_SCHEMA.md` "L3.1 refinements"; all backward compatible):
  - **A. Readings:** the day's assigned reading comes only from pacing (`Read Ch. N`), once per class meeting, on the first concept of the day, never on a review, in the pathway's edition; lessons add only optional `explore` readings ("Explore the Textbook" / "Go deeper") on cards, the end panel and in print. The validator refuses an `assigned` entry the pacing doesn't already assign.
  - **B. Practice cards** (`type: "practice"`): prompt, mode, minutes, frames, tips; "Skip for now"; ungraded; no recording, responses, uploads or timers (refused by the validator).
  - **C. Vocabulary:** `pronounce` ("Say it: …") and `cognate` (a "Cognate" label and a one-time explanation).
  - **D. Per-language images:** `src`/`dark` as `{ en, es }`, chosen by the reader's language; every variant validated and filtered with its lesson.
  - **Example labels:** optional `label` ("Effective use" / "Misuse"), on screen and in narration scripts.
  - **Narration scripts:** practice cards read the heading, the mode and the prompt. 128 scripts; no audio.
- **Three original diagrams** (English and Spanish SVGs, `tests/tools/learn-diagrams.mjs`): persuasive goals, the three appeals, evaluating a source. Connected in the C1.1 image metadata as ChatGPT authorized (technical integration only). Draft.
- **Examples:** `docs/learn/examples/u6-schema-features.example.json` (every new field); readings added to the complete example. 10 files: 0 errors, 0 warnings.
- **Tests:** 287 pass: the 273 earlier tests plus 14 in `tests/learn-l31.test.mjs`. One assertion updated transparently in `tests/learn-l2.test.mjs`: the production artifact now also leaves out the draft lessons' six localized diagrams (`media/learn/<lesson>/`). Browser: `tests/browser/learn_l31.py` (43 checks).
- **Docs:** proposal §13 (decisions, outstanding decisions, next slice), schema, C1.1 addendum, crosswalk README, instructional design, status, roadmap, curriculum map, release checklist, browser README, `CLAUDE.md`.

## Unreleased (branch `dev`) — Interactive curriculum L3: answerable knowledge checks and the saved practice record
- **Knowledge checks** (`site/js/learn.js`):
  - single-answer (radio buttons) and multiple-answer (checkboxes) in a labelled fieldset, with "Check my answer";
  - feedback in a polite live region: Correct or Not yet, the chosen option's feedback, the explanation, an invitation to retry, and "You chose N of the M correct answers" for multiple-answer checks;
  - unlimited retries; Continue always available; an empty answer is not an attempt.
- **Saved practice record** (`speakup-learn-v1`):
  - per placement: card, viewed, finished, attempted and correct ids with dates;
  - resume with "Welcome back" and "Start from the first card"; the end panel shows "Your practice record" (never a grade, mastery, attendance or submission);
  - reviews keep their own record and show the first lesson's completion as information;
  - included in Back Up My Progress, and restored.
- **Where it is saved:** a student's browser, or the development preview's separate `slpreview:` storage.
- **Where it is never saved:** teacher view on the student site, and lesson files opened from this computer (page memory only).
- **Never stored:** chosen answers, text or names.
- **Safety:** malformed, tampered and outdated data are ignored. A missing saved card or a MAJOR version starts the lesson again; removed checks aren't counted.
- **Fix:** a lesson could draw before the manifest loaded and record to the wrong placement. It now waits for the manifest (found by the new browser tests).
- **Crosswalk filed:** ChatGPT's textbook crosswalk is in `docs/learn/crosswalk/` (advisory; nothing on the site uses it yet).
- **Docs:** proposal §12 (decisions, L3, recommended L3.1); schema status and saving rules; instructional design approval; status; roadmap; release checklist (VoiceOver).
- **Tests:** 273 pass, plus 13 in `tests/learn-l3.test.mjs`.
  - **Updated transparently** (no test removed):
    - `learn-l2.test`: checks are now answerable, with the non-interactive form kept for print; the renderer now has exactly one storage write (`speakup-learn-v1`);
    - `learn.test`: the same storage rule, and the check feedback region is allowed;
    - `learn_l2.py`: the check card has radio buttons.
  - **New browser check:** `tests/browser/learn_l3.py` (45).

## Unreleased (branch `dev`) — Consolidated curriculum and instructional design update (documentation only)
- **New `docs/learn/INSTRUCTIONAL_DESIGN.md`.** It records:
  - the philosophy ("Reduce barriers to learning, not the expectations for learning");
  - the two textbook platforms (LibreTexts 4e for high school; OpenALG Manifold 4.2 for college; both CC BY-NC-SA 4.0, checked on their sites) and one shared library;
  - the integrated synthesis, the legacy modernization process, guided note cards, purposeful visuals, narration priorities, multilingual learner support, lab integration and responsible AI.
  - Each item is marked built, in review, proposed or future.
- **`CONTENT_SCHEMA.md`: proposed refinements A–D.** All are backward compatible and not yet accepted by the validator:
  - A. Textbook readings by pathway: a `textbooks.json` registry and lesson `readings` with explore/assigned roles. "Assigned" is only allowed where pacing already assigns the chapter.
  - B. A `practice` speaking-challenge card.
  - C. Vocabulary pronunciation and cognates.
  - D. Per-language image files for diagrams with text.
- **`C1_INTEGRATION_REVIEW.md`:** an evaluation of C1 against the updated principles, as suggestions for ChatGPT. Nothing was changed.
- **Proposal §11:** the decisions, six conflicts and gaps, and the recommended next slice (L3).
- **Updated:** `PROJECT_OVERVIEW.md`, `CURRICULUM_MAP.md` (textbooks; crosswalk table pending), `CONTENT_MAP.md` (edition note), `EXTENDED_LEARNING.md` (former students; no class periods; LibreTexts Ch. 15), roadmap, status.
- **No code, data, pacing or curriculum changed.** Tests: 260 / 260.

## Unreleased (branch `dev`) — Interactive curriculum L2: renderer, printable version, production safeguard; Curriculum Package C1 integrated
- **Renderer** (`site/js/learn.js`; pure HTML builders in `core.view`; `lr-*` styles in `css/app.css`). Teacher view and the development preview only; students see "Coming soon".
  - **Routes:** `#/concept` (placed lessons, and preview a lesson file from this computer, read locally only), `#/concept/<id>`, `…/review`, `…/print`.
  - **Navigation:** one guided note card at a time, with Back, Continue or Finish, numbered progress steps, a progress bar, focus on the new heading with a polite announcement, ArrowLeft/ArrowRight, and an end panel.
  - **Language:** English and Spanish; a marked English fallback for unwritten Spanish; guided side-by-side text; scaffolds by language-support level.
  - **Cards:** college extension cards on the college pathway only. Accessible vocabulary, example, check (preview with teacher-only answer notes; answering is L3), takeaway and link cards.
  - **Visuals:** optional, with graceful handling of planned, missing or failed images and an optional dark-mode version.
  - **Indicators:** draft, placeholder and approved, with language review and version for teachers.
  - **Teacher toolbar:** pathway and support-level previews, and the validator's findings.
- **Printable alternative:** every card of the pathway, with practice first and answer notes on the last page, links as names, and sources.
- **Production deploy safeguard** (approved):
  - `tests/tools/learn-prod-filter.mjs` copies `site/` to `_site/` and leaves out:
    - unapproved lessons, their placements and draft or stale objective-check days;
    - unreviewed, stale or orphaned recordings;
    - lesson media of left-out lessons.
  - Shared assets are kept. The artifact is verified and the deploy fails on anything unapproved.
  - `deploy.yml` (`main` only) uploads `_site`. The preview still publishes `site/`, so drafts stay reviewable.
- **Image fields:** `kind`, `ai` (credit must say so), `dark`; `media/learn/shared/` for visuals several lessons use.
- **Curriculum Package C1** (ChatGPT): the three lessons were copied unchanged and the objective checks merged by day (w03d4, w13d1, w13d4). `awaiting` was removed from the four placements. All of it is draft.
  - Narration scripts regenerated here match ChatGPT's 104 rows and revisions.
  - Content observations for ChatGPT: `docs/learn/C1_INTEGRATION_REVIEW.md`.
- **Docs:**
  - the note-card design and visual standards, the isolation and production safeguard, and an Extended Learning pointer in `CONTENT_SCHEMA.md`;
  - `docs/learn/EXTENDED_LEARNING.md` (proposal);
  - proposal §10; `DEVELOPMENT_STATUS.md` (commit references corrected); `CURRICULUM_MAP.md`, `PROJECT_OVERVIEW.md`, `CLAUDE.md`, roadmap.
- **Tests:** 260 pass: the 247 kept, plus 13 in `tests/learn-l2.test.mjs`.
  - **Updated transparently:**
    - `learn.test.mjs`, loading: the renderer now draws, but only inside the teacher/preview concept route;
    - `learn.test.mjs`, placements: awaiting behavior is kept in the explicit fixture, and the real placements must correspond to the delivered draft files and the review plan;
    - `learn.test.mjs`, CLI: the real review placement is delivered, and "awaiting content" is tested with a fixture manifest (new `--schedule --manifest` option);
    - `learn-l2.test.mjs`, production filter: the fixture keeps one awaiting placement, and the real-site artifact now leaves out the three drafts.
  - **Browser checks committed:**
    - `learn_l2.py` (62, including every card of all C1 lessons);
    - `learn_l1.py` (55: updated for C1, plus teacher-view meeting checks);
    - `print_plans.py` (24, replacing an uncommitted script).

## Unreleased (branch `dev`) — Interactive curriculum L1: schema refinements, validator and data loading
Decisions recorded in `docs/learn/ARCHITECTURE_PROPOSAL.md` §9.
- **Schema** (`CONTENT_SCHEMA.md`, revised):
  - objective checks are per lesson day in `data/learn/objective-checks.json`, aligned to that day's `lessons.json` objectives, and hidden if those change (`objectivesRev`); at most 2 per meeting;
  - initial, extended (resume) and review placements; review plans;
  - viewed/finished and attempted/correct are recorded separately and never as grades;
  - 3-card minimum (6–12 is a guideline); minutes per pathway;
  - `pending` and unconfirmed rights are allowed in drafts and blocked from approval;
  - narration for every content type, with derived paths, default scripts for every card type and script revisions that make stale recordings never play;
  - placeholder isolation; a printable alternative;
  - Guided Learning and Full Lesson view from one stage model.
- **Examples** (`docs/learn/examples/`, not deployed): the corrected lesson, objective checks and a narration list. All pass the validator with no errors or warnings.
- **`site/js/learn.js`** (loaded last):
  - the pure core: validators, placements, objective-check selection, stages, progress reducers, narration ids, scripts and states;
  - non-blocking loading of `data/learn/index.json`, `data/learn/objective-checks.json` and `data/narration.json`, with lessons loaded on request;
  - `SLLearn.forMeeting(day, group)` builds on `SL2.lessonModel`.
  - Nothing is drawn, stored or played.
- **Data:** the manifest with the four approved placements (all `awaiting` content); empty objective checks and narration lists.
- **Tools:**
  - `tests/tools/learn-validate.mjs`: validate, `--schedule`, `--scripts`, `--production`, `--rev`;
  - `tests/tools/learn-lib.mjs`.
- **Tests:** 247. The 232 kept, plus 15 in `tests/learn.test.mjs`. The load-order assertion in `tests/student.test.mjs` is updated transparently for `js/learn.js`.
- **Browser checks now in the repository** (`tests/browser/`): `learn_l1.py` (new, 49/49) and the earlier suites `rc2.cjs`, `calendar.cjs`, `checklist.cjs` and `slice12.py`, with `rangeserver.py` and a README.

## Unreleased (branch `dev`) — Interactive curriculum integration, L0: architecture proposal and content schema (documentation only)
- **Proposal:** `docs/learn/ARCHITECTURE_PROPOSAL.md`. It covers:
  - an audit of the current architecture and the components to reuse;
  - eleven conflicts with recommendations;
  - how a data-driven "Learn Today's Concept" renderer joins Today's Lesson through lesson keys, with no second scheduler;
  - the narration architecture (no autoplay, no API keys, graceful missing audio);
  - the files to change and leave untouched;
  - slices L1–L7, testing requirements and decisions for Mr. Bennett.
- **Schema:** `CONTENT_SCHEMA.md` (schema 1) with a complete example lesson. The example is also at `docs/learn/examples/u6-understanding-persuasion.example.json`, and all of its instructional text is marked TEMPORARY PLACEHOLDER.
- **Shared hand-off documents:** `PROJECT_OVERVIEW.md`, `DEVELOPMENT_STATUS.md` and `CURRICULUM_MAP.md`. The unit and planned-day tables are generated by `tests/tools/curriculum-map.cjs`.
- **No site code, data, pacing or curriculum changed.** Tests: 232 / 232.

## Unreleased (branch `dev`) — RC2: unified student calendar
- **Calendar** (`#/calendar`) is a primary destination between My Course and Learning Labs.
  - Month view and week agenda, previous/next, Today, filters, event details, Upcoming Deadlines.
  - Every event is computed from the schedule engine, pacing (`weekPlan`), due-date events, `units.json`, approved checklist assessments and the journal schedule. Nothing is stored.
  - Speeches show a performance window. Journal sets show completion, not an invented deadline. Proposed grading appears only in teacher view.
  - Teacher draft preview now includes checklist approvals; the weekly overview has "Preview on the student calendar".
- **Tests:** 232. The 222 kept, plus 10 in `tests/calendar.test.mjs`. Updated transparently: the header navigation assertions (six destinations) and the load order (`js/calendar.js`). A real bug found by the tests and fixed: a block with two speech days listed its date twice in the window.

## Unreleased (branch `dev`) — RC2 usability: course welcome, Course Essentials, History & Voices of Wyandotte, legacy links, lesson checklist access
- My Course has a collapsible welcome (the existing video with captions and transcript, Mr. Bennett, course purpose, how to use Speaking Lab, Continue to Today's Lesson). There is no autoplay, and the collapsed state is remembered.
- **Course Essentials** (`#/course`): Overview, Grading and Assignments (Canvas, checklists, weekly checkpoint), Classroom Expectations, Schedule, Responsible AI Use, Achievements and Progress. All come from existing content or data, shown in place.
- **The History & Voices of Wyandotte** (`#/wyandotte`): a feature card beneath the units, plus a Resources link. It uses existing photograph and Voices content only.
- **Legacy audit:** no student view links to `#top`. In-app clicks on classic section links open their application pages; bookmarks still open the classic page.
- **Individual lessons** show a date-specific task summary with links to the Today and This Week checklists.
- **Tests:** 222. The 216 kept, plus 6 in `tests/rc2-welcome.test.mjs`. The load-order assertion is updated for `js/course.js`. See `docs/rc2/RC2_USABILITY.md`.

## Unreleased (branch `dev`) — Daily and weekly learning checklists and grading alignment (RC1 usability)
- **My Learning Checklist** on Today's Lesson, with **Today** and **This Week** views.
  - Tasks come from the real schedule: odd/even blocks, holidays, closures, extended lessons, short weeks, pathway.
  - Each task shows its kind (Learn, Practice, Graded, Achievement, with icons and text), Required or Optional, estimated time, links and Canvas instructions.
  - Completion is automatic where Speaking Lab already records it, otherwise a student checkbox or a student-reported Canvas submission. Nothing is ever marked verified.
  - Saved as `speakup-checklist-v1`, included in the backup. No points are added.
- **Weekly Grading Checkpoint.** Students see only approved graded work: the unit speech (`units.json` points), journal sets (100 points) and anything Mr. Bennett approves.
- **Weekly assessment overview** in the Lesson Manager's Week planner:
  - a semester grading strip;
  - the warning "No graded assignment has been planned for this instructional week.";
  - a proposed/approved table per planned day;
  - approve (draft), exceptions, and publishing through `data/checklist.json`.
- **Quick Teach:** an on-screen grading card (hidden in print; still one page).
- **`data/checklist.json`:** Unit 1 tasks and six *proposed* grading opportunities (no points), plus `docs/checklist/UNIT1_ASSESSMENT_ALIGNMENT.md` (generated by `tests/tools/alignment.mjs`).
- **Tests:** 216. The 204 kept, plus 12 in `tests/checklist.test.mjs`. One assertion updated transparently: the load order adds `js/checklist.js`.

## Unreleased (branch `dev`) — Portable achievements review refinements
- The celebration's "Save achievement" is renamed **Back up my progress**.
- **Knowledge-badge competencies:** `activities.json` `badgeSkills` tags Communication Explorer with Communication process, and Evidence Investigator with Audience awareness, Research literacy and Speech organization. Persistent Learner has none (no single competency).
- **Clarified wording**, in the app and in the privacy report:
  - names and reflections are visible on documents the student exports, but never sent and never in metadata;
  - practice responses and typed journals may contain voluntarily typed personal information and are included in the student's own backup (a new note in the backup dialog).
- **Roadmap:** accessible text-based PDF or HTML export.
- **Tests:** 199 kept, plus targeted tests in `tests/portable-refine.test.mjs`.

## Unreleased (branch `dev`) — Portable achievements, certificates, portfolio and student privacy
- **Certificates** for every earned badge (`#/certificate/<badge>`).
  - Two US Letter styles: printer friendly (default for Print, low ink) and full color.
  - Exports: PDF (written locally, no metadata), PNG, badge PNG, Print.
  - Optional name kept in page memory only. Real criteria, competencies, dates and points; honest footer; no signature.
- **My Communication Achievement Portfolio** (`#/portfolio`): grouped by competency, several achievements per page, optional reflection (memory only), both styles.
- **Email to Myself:** a generic `mailto:` draft with no recipient and no name, copy buttons for webmail, and manual-attachment steps. Nothing is sent by Speaking Lab.
- **Celebration actions:** Continue learning, View certificate, Download badge, Save achievement (opens the backup). **My Achievements:** a certificate button on earned cards, portfolio and backup buttons, and a weekly reminder you can dismiss (`speakup-backup-v1`, dates only).
- **Demonstration certificates** (teacher view) are labelled DEMONSTRATION · SAMPLE with a fictional name. Preview builds stamp DEVELOPMENT PREVIEW.
- **Privacy:** `docs/privacy/STUDENT_PRIVACY_AND_DATA_HANDLING.md` (with data-flow diagram) and a browser audit (`tests/tools/privacy-audit.py`, 60/60).
- **Tests:** 199 (189 kept, plus 10 in `tests/certificates.test.mjs`). Two older assertions were updated transparently: the celebration now links to the certificate, and the load order adds `js/certificates.js`. Browser: 26 certificate checks and 60 audit checks, plus the earlier 60 + 10 + 13.

## Unreleased (branch `dev`) — Slice 12 refinements (after review)
- **Dark mode is the default for first-time visitors.** Saved choices are kept. Students who used the site before (a saved pathway) keep the light look they had.
- **Sound library:** the 11 sounds Mr. Bennett chose are in `site/media/sfx/`, prepared by `sfx-prepare.py` (now with a peak limiter). The library is not yet marked reviewed.
- **Lab feedback sounds:** correct-answer and try-again are wired through the audio manager for every lab that uses the shared result markup. They play only after the student's own action, never on re-renders, and the labs' code is unchanged.
- **Unit unlock sound:** plays once, when a student deliberately opens a newly available unit (`speakup-unlock-v1`). Never on page load or at release time.
- **AI teaching notes revised** to "No AI activity is planned… the class default… applies to written work". The check is narrowed to real prohibitions; no flags remain. No permission changed.
- **Substitute extensions match what has been taught:**
  - taught labs plus starter listening and audience labs;
  - readings so far;
  - rehearsal only after the speech is assigned (`overview.speechAssigned`).
  - All 21 concise plans still print on one page.
- **Spring exit:** the Journal 3 prompt becomes the w01d4 block's exit where Journal 3 is skipped (spring odd). Draft rule; numbering unchanged.
- **Legacy labs:** first visual harmonization inside the application (surfaces, borders, radius). Lab code is unchanged.
- **Mastery proposals** for the Communication Model, Outline Builder, Impromptu and Story Builder labs: `docs/proposals/lab-mastery-proposals.md`. Not implemented.
- **Documentation:** backups are in Preferences (pilot guide, release checklist, the in-app backup dialog). Teacher access goes through Preferences → Teacher tools. The teacher code is described as a convenience, not secure sign-in.
- **Tests:** 189 (182 kept, plus 7 in `tests/slice12-refine.test.mjs`). Browser: 60 + 10 checks pass.

## Unreleased (branch `dev`) — Slice 12: the unified Speaking Lab experience

- **One application shell.**
  - Header: Speak Up / Speaking Lab · Today's Lesson · My Course · Learning Labs · Resources · My Achievements · language · Preferences.
  - The High School/College switch, My work and Dark mode moved into **Preferences** (`#/preferences`). The original controls stay hidden in the page, so the college gate, theme and backup handlers are unchanged.
  - The brand goes to My Course.
- **Design system** (`css/app.css`, `docs/DESIGN_SYSTEM.md`). Tokens for color (palette, plus light and dark semantics), type, space, radius, shadow, motion and focus. Light mode was designed in its own right.
- **Today's Lesson** (`#/today`) is its own view. Two columns:
  - goals, journal, agenda and activities;
  - success criteria, AI permission, readings, model speeches and videos, assignment reminder, unit progress.
  - It uses the same schedule logic as before. The unit Today tab shares the layout.
- **My Course.** Unit cards with an identity mark, weeks, speech assignment, lab and achievement counts, and current/locked/available/completed states.
- **Learning Labs** (`#/labs`): the 11 labs, 5 studios and Voices of Change analysis. Filters for today, current unit, unit, skill, type and availability. Beyond the Podium is featured. Progress comes from each activity's own record.
  - A lab opens inside the application (`#/labs/<lab>`, the page's own lab moved in) with return links.
  - Catalog metadata: `data/activities.json` (draft).
- **Resources** (`#/resources`): a searchable library of ten areas that shows the existing sections inside the application. AI policy from `ai-permissions.json`.
- **My Achievements:** portfolio sections for knowledge demonstrated, applied skills, independent mastery, teacher-verified accomplishments and coming later. Criteria and points are unchanged.
- **Celebrations** (`js/celebrate.js`):
  - Tiers: knowledge, applied, verified and milestone. Badge reveal, ring, glow and restrained particles; about 1.2 s. Dismissible at once and focus-managed.
  - Static with reduced motion or with animations off.
  - Only for badges earned while the page is open. The first evaluation on each page load (refresh, restore, import) records badges silently.
  - Teacher demonstration at `#/demo/celebrate` changes nothing.
- **Audio manager** (`js/sound.js`):
  - Off by default, with separate interface and feedback/achievement switches and a volume setting.
  - Needs an interaction after load. One sound at a time. Never over video or presentations.
  - Missing files fail silently. Quiet Classroom and a header Mute button turn everything off.
  - The sound manifest is `media/sfx/manifest.json`. Eleven takes were generated in ElevenLabs but are not yet in the repo. Add them with `tests/tools/sfx-prepare.py` (`docs/SOUND_DESIGN.md`).
- **Restore** asks for confirmation before replacing saved work.
- **Teacher:**
  - Quick Teach has a two-column layout plus a journal card and a direct-links card. All 21 Unit 1 meetings print on one page.
  - Concise substitute plans fill the whole 90 minutes (`subTimeline`). All 21 now print on one page, with no blank pages.
  - **One authoritative AI permission** in every view. Contradicting playbook notes are flagged (8 Unit 1 days) and not changed (`docs/playbook/AI_PERMISSION_REPORT.md`).
- **Tests:** 182 (was 166). New: `tests/slice12.test.mjs` (14). `navigation.test.mjs` and the boot-order assertion were updated transparently for the new shell. Browser checks: 60/60 (`slice12-test-results.txt`).

## Unreleased (branch `dev`) — Slice 11 refinements: a practical daily teacher workflow

- **Quick Teach** is now the default daily plan.
  - It shows objectives, success criteria, AI permission and Canvas reminders, then materials and prep.
  - A timed sequence links directly to each viewing guide, video, lab, reading or studio. A formative check and the exit reflection follow.
  - It prints on one page; all 21 Unit 1 meetings fit on one page.
  - The full plan is still one click away (`…/DATE/full`). Both are built from the same data.
- **Concise substitute plan** (1–2 pages, `#/teacher/print/sub/DATE`):
  - the site address and Today's Lesson;
  - the classroom expectations (`data/playbook/classroom.json`) and the accommodations rule;
  - a timed plan and notes.
  - The comprehensive plan (`#/sub/…`) also lists the expectations.
- **No localhost on printed plans.** Printed plans and exports use the configured public address (`config.json` → `site`; `SL2.siteBase()`). The export tool refuses any PDF containing a localhost address. This also fixes the URLs in the Slice 11 substitute PDFs.
- **Editing in the Lesson Manager** (Playbook → Edit):
  - **Lesson guidance:** activity timing, talking points, materials, discussion, differentiation, formative checks, exit tickets, substitute steps and review status.
  - **Viewing guides:** segment times are saved only after the teacher confirms previewing the video.
  - Edits are saved as Lesson Manager drafts. They are exported from Publish as `unit-N.json` (blocked while invalid), backed up and importable.
  - No second lesson editor: objectives, journals and assignments stay where they were.
- **Timing:**
  - On the first class day, students see where to find the journal before writing it. Every other class stays journal-first.
  - New **planning settings**: class size per semester and group, speech minutes, feedback, transition.
  - Speech capacity is estimated across the unit's speech blocks, with a warning when the class doesn't fit. Pacing is never changed.
- **Teacher confirmation list** (shown in the Playbook and in `docs/playbook/UNIT1_CONTENT_REVIEW.md`): slides for the Self-Introduction, the wording suggestions, the spring Journal 3 exit idea, and the preparation/performance balance. None applied.
- **Docs:** `docs/playbook/DAILY_WORKFLOW.md`, and the updated `LESSON_SCHEMA.md`.
- **Tests:** 158 preserved, plus 8 in `tests/playbook-teach.test.mjs`: 166 total.
  - Two playbook assertions now allow teacher-verified video times, so your own verified edits won't fail the tests.
  - A teacher-edited, exported `unit-1.json` passes all 166 tests.

## Unreleased (branch `dev`) — Slice 11: Instructor Playbook (Unit 1 prototype) and navigation

### Navigation (audit and rationale: `docs/NAVIGATION_AUDIT.md`)
- **Primary student header:** Today's Lesson · My Course · Learning Labs · Resources ▾ · My Achievements (EN/ES).
- **Today's Lesson** (`#/today`):
  - Returning students go straight to the current unit's Today page (objectives, success criteria, journal, activities).
  - First-time students choose a pathway, then their class periods, then land on the lesson.
  - It uses the existing calendar, odd/even block, release, override and `?date=` logic; nothing is reimplemented.
- **Removed from the header:** Start and Units. My Course already shows all six units.
- **Practice Labs** is renamed **Learning Labs**, in the header and the section heading.
- **The Resources menu** (an accessible disclosure button) holds: textbook and tools, example videos, Voices of Change, rubrics, due dates, pacing guide, course map, references, about.
- **Teacher tools** (teacher view only) sit with the utility buttons and open the Lesson Manager and Playbook.
- **Compatibility:** every old link still works, and no content or progress keys changed. Under 720 px the menu items show inline.

### Instructor Playbook

### Approved with Slice 10 (recorded, nothing deployed)
- **Slice 10:** the core platform's release candidate. Production approval is still pending.
- **Teacher-verified badges:**
  - "Proficient" means Meets or Exceeds.
  - The Self-Introduction is excluded.
  - Time and Clarity in English are not separate requirements.
  - Master Communicator uses Option A.
  - Academic Integrity is required.
  - Canvas Outcomes will be explored.
  - The badges stay pending.
- **Ad Detective:** approved for preview testing, not production.

### Added
- **Audit:** `docs/playbook/RESOURCE_AUDIT.md`.
  - Inventories every existing resource and the actual Unit 1 meetings in 2026–27 (both groups, both semesters).
  - Checks the Unit 1 videos' titles and channels.
  - Lists connection opportunities.
- **Unit 1 Instructor Playbook:** `site/data/playbook/unit-1.json` (draft, teacher-facing).
  - Unit overview built on Learn → Observe → Investigate → Practice → Perform → Reflect.
  - Ten planned-day lesson plans with:
    - timed phases (core, stretch, short times) and teacher talking points;
    - discussion questions and misconceptions;
    - multilingual, accessibility and extension supports;
    - formative checks, AI advice, Canvas, exit and teacher reflection;
    - substitute steps.
  - Eight video viewing guides. Segments are blank until previewed; nothing is quoted.
  - The flex meeting (Beyond the Podium), eight printable formative resources, and materials and preparation checklists.
  - Objectives, success criteria and journals are **not** copied; they are read from `lessons.json` and `journals.json`.
- **`js/playbook.js`:**
  - **`compose()`:** fits each real meeting's planned days into the 90-minute block (journal first, shorten when crowded, speeches take what's left, stretch when there's room, review for repeated days).
  - **`validate()`:** checks the playbook file against the lesson data.
  - **Teacher views:**
    - Lesson Manager → **Playbook** tab, with a meeting map for the chosen semester and group;
    - a per-meeting plan, a per-day plan and the video guides;
    - printable plans (`#/teacher/print/plan/DATE`, `#/teacher/print/playbook/N`);
    - the playbook's steps added to the existing substitute plan;
    - a "Teacher plan" link on each Calendar date;
    - "My notes" saved locally (`speakup-teacher-notes-v1`, not in student backups).
  - Loaded last by `boot.js`. Students never load the playbook data.
- **`docs/playbook/LESSON_SCHEMA.md`:** the reusable schema for Units 2–6.
- **`docs/playbook/UNIT1_CONTENT_REVIEW.md`:** English questions and Spanish suggestions. None applied; statuses unchanged.
- **`tests/tools/playbook-export.py`:** generates the playbook documents, daily plans and substitute plans from the site.
- **Content review tool:** adds the playbook and the Unit 1 review notes.

### Changed
- **Pilot questionnaire:**
  - Removed the device question; students use district laptops.
  - Added questions on model speeches, practice opportunities and confidence for the next speech.
  - Still anonymous and ungraded.
- **Release checklist:** records the approved decisions and adds the Instructor Playbook row.
- **`tests/student.test.mjs`:** expects `js/playbook.js` in the load list.

### Tests
- 146 existing tests preserved, plus 7 in `tests/playbook.test.mjs` and 5 in `tests/navigation.test.mjs`: 158 total.
- Ad Detective (separate repository) still 7 of 7.

## Unreleased (branch `dev`) — Speaking Lab 2.0, slice 10: integration and pilot readiness

### Beyond the Podium
- **Optional 720p copy** (`beyond_the_podium_720p.mp4`, 5.0 MB, H.264 CRF 21, AAC 128k). The 1080p original is unchanged.
  - Students choose the quality in the player. The choice is remembered, and switching keeps the playback position.
  - Captions, dialogue, aspect ratio and sync are the same (same duration, same caption track).
- **Technoference feedback** replaced with Mr. Bennett's wording (EN), plus a Spanish draft. It shows as three paragraphs.
- **"What the film shows"**: descriptions of the opening and the other visual moments, written from the film itself. Actions only.
  - They appear in the transcript (EN, plus an ES draft).
  - They are also a timed track (`descriptions.{en,es}.vtt`). "Read what the film shows aloud" pauses the film, reads the description in the browser's voice, then resumes.
  - Evaluation: `docs/reviews/btp-audio-description.md`.
- **Spanish captions** (`captions.es.vtt`): draft, with the same cue times as the English. Students see them only after review.
- Spanish gender agreement for Jordan corrected in the lab text.
- The thumbnail is still a missing dependency. None was generated.

### Ad Detective (separate repository, `dev` branch only; public site unchanged)
- Independent vs. shown answers.
- Retry on a later day.
- Versioned summary `addetective-mastery-v1`, rebuilt on every save so each case is counted once.
- Preview storage under `slpreview:` at `/ad-detective-preview/`.
- Existing progress is preserved and read conservatively.
- Tests: `tests/mastery.test.mjs` (7).

### Speaking Lab
- **Master Ad Detective** (applied): all six cases mastered on your own.
  - Grouped as persuasive appeals (1–3), logical fallacies (4), misleading claims (5) and ethical advertising (6).
  - `js/achievements.js` reads only the validated summary.
  - Learning points count each case once.
  - Persuasion Detective is unchanged.
- **Preview build** sends Ad Detective links to `/ad-detective-preview/` (`SLBuild.adHref`), so preview testing never writes real Ad Detective progress.
- **Teacher-verified badges:**
  - Descriptions now match the provisional framework.
  - Master Communicator covers Units 3–6.
  - Still pending; never awarded online.
  - Rubric mapping in `docs/proposals/teacher-verified-rubric-mapping.md`, built from the actual rubrics. No invented criteria or scales.
- **Typed journal:** five facts shown to students:
  - the code isn't security;
  - responses are stored locally;
  - work goes to Canvas when asked;
  - responses aren't auto-graded;
  - completion can't be verified by the site.
- **Student experience review** (`docs/reviews/student-experience-review.md`). Fixes:
  - heading order on the Beyond the Podium series page;
  - multi-paragraph feedback.
- **Teacher workflow test** (`docs/TEACHER_WORKFLOW_TEST.md`). It found that two tests would have failed as soon as a teacher saved AI or research settings on a lesson. Fixed: the tests now validate published settings instead of forbidding them.

### Documents
- `docs/pilot/PILOT_GUIDE.md`, `docs/pilot/STUDENT_FEEDBACK.md` (anonymous).
- `docs/RELEASE_CHECKLIST.md` rewritten with four statuses: technically complete, instructionally reviewed, ready for pilot, approved for production.
- `DEVELOPMENT_ROADMAP.md`: completed work is no longer listed as future work; development is paused until the pilot.
- Content review tool: adds caption and description tracks, achievements, the typed-journal notice, Ad Detective labels, and an approval overview.

### Tests
- 136 existing tests preserved (two updated to allow valid teacher settings and the Ad Detective summary), plus 10 in `tests/slice10.test.mjs`: 146 total. Ad Detective has its own 7.

## Unreleased (branch `dev`) — Speaking Lab 2.0, slice 9: classroom readiness

### Media
- **Beyond the Podium Episode 1 film added** (`site/media/btp/ep1/beyond_the_podium_final.mp4`, 55 s, 1080p, 15.9 MB,
  as supplied, not re-encoded). Its built-in English subtitle track was extracted unchanged to `captions.en.vtt`
  (matches the official dialogue; a test checks). Still missing: thumbnail (none generated) and Spanish captions.
- The film's opening shows Alex holding a phone while Jordan works. The technoference feedback now asks students to
  consider that observation (still "no evidence in the words"). Flagged for your review.

### Instructional decisions applied
- Research requirements per assignment in the **Lesson Manager** (lesson editor → Research assignment): required
  sources (default 3), research expectations, written-citation expectations, oral-citation requirements, portfolio
  instructions. The Research Portfolio shows them; speeches without outside sources have no requirement.
- APA: tool vs. specific AI chat citation examples (APA, April 2026), "citing AI never makes AI use allowed" in the
  APA Academy and the AI-use disclosure, and two new APA challenges.
- Quotation warnings accept page, paragraph, section-heading and timestamp locators.
- AI policy unchanged: grammar/spelling default; ELD option and broader coaching only with permission.

### Added
- **Language support preferences**: Guided, Supported, Independent (dashboard; compact on unit pages). Preferences,
  not proficiency levels; same objectives at every level; progress kept; works for high school and college.
  Guided = translations on, vocabulary open, step-by-step journal help; Supported = starters, optional
  translations; Independent = supports folded. New key `speakup-support-level`; existing choices carry over.
- **Digital journal option** (instructor-authorized accessibility alternative): unlock with Mr. Bennett's code on that
  browser; type, auto-save locally, print, copy, download; Canvas instructions; never graded or marked complete;
  handwritten stays the routine. Keys `speakup-journal-v1` (backed up), `speakup-journal-ok` (not backed up).
- **College Unit 5**: draft college objectives on nine days (Unit 5 had none). Review in `docs/reviews/college-pathway-review.md`.
- Studio pages return to the current unit's labs.
- Documents: `docs/RELEASE_CHECKLIST.md`, `docs/reviews/accessibility-performance-review.md`,
  `docs/reviews/college-pathway-review.md`, `docs/proposals/ad-detective-integration.md`,
  `docs/proposals/teacher-verified-achievements.md`.

### Reviewed, not activated
- **Ad Detective**: not integrated. "Show the answer" marks items solved, and Ad Detective has no preview separation;
  proposal for a small Ad Detective change first. Speaking Lab does not read its progress (test).
- **Teacher-verified badges** stay pending; proposal: Canvas Outcomes (or Canvas Credentials) as the record.

### Accessibility and performance (target WCAG 2.2 AA; not a compliance claim)
- Fixed: table-header contrast (2.3:1) in achievements/Lesson Manager tables; duplicate `ob-title` id (Outline
  Builder heading vs. its title field); portfolio menu overflow at 320 px.
- Checked: names/labels, headings, keyboard focus and focus-not-obscured, target size, reflow, reduced motion, dark
  mode, 1280/1366 laptop widths. First load ≈1.1 MB compressed; film never preloaded.

### Tests
- `tests/slice9.test.mjs` (8) and new research/BTP checks: 136 tests.

## Slice 8: Research & Academic Integrity Studio

### Slice 7 follow-ups
- Tests confirmed against the complete repository: GitHub `dev` (Slices 1–5, 71 tests) plus the Slices 1–7 package
  passes all 111. The standalone ZIP lacked `src/content/aiCoach.json` (read by one test); packages now include it.
- AI policy: grammar and spelling stays the class default; vocabulary explanations, brainstorming, research coaching
  and organization feedback still need instructor permission. New lesson option **"Also allow English language
  development prompts"** (`ai.eld`, Lesson Manager checkbox) opens only the two ELD-marked prompts (word
  explanations, sentence-frame practice), never other coaching, and never when AI is not permitted. Shown on the
  dashboard, presentation mode, substitute plan and in the studio.
- The preview repository's existing workflow (`preview.yml`, updated by ChatGPT) is the preview deployment; no new
  workflow was added. `docs/preview/` stays as reference.

### Added: Research & Academic Integrity Studio — "From Evidence to Credibility" (`#/research`; introduced Unit 2, open in Units 2–6)
- **Source Detective**: lateral-reading steps, 12 evaluation questions, "web addresses are clues, not verdicts"
  (.org/.edu/.gov are not automatically reliable), six case files (five fictional, one authentic example described
  but not quoted) with simulated lateral reading, a verdict and the most important question.
- **Evidence Explorer**: research questions, search terms, evidence types (example, statistic, testimony,
  research finding), does the evidence support the claim, misleading statistics, selective quotation,
  counterevidence and synthesis; informative vs. persuasive use; **ProCon.org guide** (start there, follow the
  footnotes to the original, cite what you read).
- **Plagiarism Investigator**: 11 case files covering every requested category, original passage beside the student's
  work, classify + choose the reason, a fix for each, unlimited retries. Detector scores are never treated as proof.
- **Paraphrasing Workshop**: quote / paraphrase / summary, the synonym-swap trap, the seven steps with "set the
  source aside", two passages (guided, then on your own), self-check lists. The student's own paraphrase is never
  graded by the tool.
- **Citation Builder**: oral, in-text and reference forms; why each detail matters; an oral-citation builder that uses
  only what the student enters and strips web addresses; challenges and missing-information checks; never invents details.
- **Speech Research Portfolio**: multiple source records with all 17 requested fields, per-assignment required count
  (3 by default, set in `data/research-studio.json`), missing-information, quotation-page and URL-in-oral-citation
  warnings, "complete fields don't make a source credible", printable summary, .txt download, copy for Canvas.
  Stored only in this browser (`speakup-research-v1`, included in backups).
- **APA Academy** (`#/research/apa`, authorized college pathway only): 22 rules, each linked to the apastyle.apa.org
  page it was checked against on 2026-11-24 (author–date, narrative/parenthetical, two and 3+ authors, group
  authors, quotations, page and no-page locators, paraphrases, secondary sources, elements, missing information,
  DOIs/URLs, journal, book, edited chapter, webpage, government report, video, generative AI (APA page updated April
  2026), reference list format, plagiarism); 12 correction/matching/construction challenges; oral vs. written
  attribution; the enrollment disclaimer. Locked with an explanation for high school.
- ELD: Spanish for all text (draft), vocabulary, sentence frames, visual step flows, side-by-side supports,
  progressive independence.
- AI integration: verification points, the current AI permission, links to and from the AI Fact Checker.
- **Citation Specialist is now active** (Plagiarism Investigator + Paraphrasing Workshop checks + Citation Builder).
  New **APA Scholar** (college pathway only; hidden and not earnable otherwise). Source Detective and Evidence
  Investigator keep their criteria; no duplicate badge. Each studio skill adds learning points once.
- Content review document: every studio text pair and a table of APA rules with their official sources.
- `tests/research.test.mjs` (14) plus ELD and Lesson Manager tests: 126 tests in total.

### Changed
- `studios.json`: Research Studio opens `#/research` (Research & Source Lab still linked); APA Academy available
  (college only). Achievements support `audience: "col"`. Boot loads `js/research.js`.

### Not done
- No new Beyond the Podium media. Nothing deployed.

## Slice 7: AI Coaching Studio and the development preview

### Added: development preview build
- `site/js/build.js` decides production or preview. Preview turns on only when the page is served from
  `/speaking-lab-preview/` (or localhost) AND the preview workflow added `site/data/preview.json`
  (`{"channel": "preview"}`). The production address never requests that file.
- Preview behavior: "DEVELOPMENT PREVIEW" bar with a date picker and "Clear preview progress", a corner label,
  "[Preview]" tab title; all six high school units open; any date viewable without the teacher code; progress
  stored under `slpreview:` so it never touches students' real progress on the shared github.io address.
  College gate and teacher-view code unchanged.
- Safeguards: a test fails if `site/data/preview.json` is committed; the production workflow refuses to deploy
  it; tests prove the production path cannot activate preview.
- `docs/preview/deploy-preview.yml` and `docs/preview/README.md` for the separate preview repository (checks out
  `dev`, runs tests, adds the preview file, deploys). Its current workflow could not be read from this session.

### Added: AI Coaching Studio — "Your Thinking. Your Voice." (`#/ai`, all six units)
- Guiding principle "AI is a coach, not an author" and the five-step Cognitive Ownership framework (Think,
  Consult, Evaluate, Revise, Own) on the studio front page.
- **AI Literacy Academy**: 13 short lessons (what generative AI is, what it can and can't do, cognitive
  offloading, independent thinking, human agency, hallucinations, fabricated citations, bias, verification,
  privacy, academic integrity, responsible use, ethical disclosure), each with a realistic check and feedback;
  college-depth notes on integrity, citations, bias and verification for the authorized college pathway.
- **Cognitive Ownership**: ten scenarios across the five steps; students decide whether ownership was kept
  or given away, with explanations and unlimited retries.
- **Think first: Speech Coach**: the six stages and 24 questions from the original AI Coach (src/), now with
  Spanish, answered without AI and saved only in this browser.
- **Prompt Library**: 20 prompts in all 19 requested categories, searchable and filterable, copy to clipboard,
  "when to use it" for each. Every prompt tells the AI what not to do (tests check). Includes the five original
  AI Coach prompts and Mr. Bennett's outline example. Optional **Think before you prompt** fields fill the
  prompt's brackets; they are not saved or sent.
- **Assignment-specific AI permissions**: four levels in `data/ai-permissions.json` (not permitted; grammar and
  spelling only = class default; guided coaching; expanded with a required note). Set per lesson in the Lesson
  Manager; shown on the Daily Learning Dashboard, in presentation mode, in the substitute plan and in the studio.
  The library only copies prompts the current assignment allows; others stay readable with "Not allowed on your
  current assignment."
- **AI Ethics Lab**: 12 situations (the seven requested plus the original AI Coach sort items) classified as
  appropriate / needs instructor permission / not appropriate under the class policy, each with a reason to
  choose; two extra college situations.
- **AI Fact Checker**: a clearly labeled SIMULATED AI answer with six claims (plausible, unsupported statistic,
  fabricated reference, misleading) and three references (two fictional, one the real course textbook) to
  check for missing publication information and look up (simulated); a final decision. Links to the Research &
  Source Lab; integration point for the future Research & Academic Integrity Studio.
- **AI-use disclosure**: printable/copyable template with the eight requested parts plus assignment and
  permission; student and teacher notes that AI detectors are not definitive evidence and that process,
  conferences and oral explanation show ownership.
- Spanish for all studio text (draft, flagged for review), sentence frames, vocabulary, side-by-side supports.
- **Independent Thinker is now active**: all Ethics Lab situations with correct reasons, all ownership
  scenarios, and a complete fact-check. Copying prompts or visiting pages never counts. Each skill adds learning
  points once. The badge says it is a digital practice, not teacher-verified performance.
- Content review document: AI permission levels and every studio text pair (English/Spanish).
- Tests: `tests/aistudio.test.mjs` (14), `tests/preview.test.mjs` (5), one Lesson Manager test (20 new; 111 total).

### Changed
- Lessons may carry `ai: { level, note }`; `SLManage.validate` checks it (expanded needs a note).
- `studios.json`: AI Coaching Studio available with `route` `#/ai` and `content`.
- `achievements.js`: criterion type `ai`, reads only dated `mastered` parts of `speakup-ai-v1`.
- `boot.js` loads `data/ai-permissions.json`, `js/aistudio.js`; `index.html` loads `js/build.js` before boot.

### Not done
- Research & Academic Integrity Studio and APA Academy (next slice). No external AI, keys or accounts. Nothing deployed.

## Slice 6: Beyond the Podium, Episode 1

### Added
- **Beyond the Podium: Communication in Real Life — Episode 1: The Misunderstanding** (`#/btp/1`), featured
  in Unit 1 (Labs and studios). Seven stages, English and Spanish, every activity built from the official
  transcript only (no invented visuals, emotions or timestamps):
  1. Read the Room — observation vs. inference (sort six statements about the words; feedback, retries).
     The thumbnail slot asks for one thing seen and one guessed, and never asks students to read emotions
     from faces.
  2. Watch the Film — questions before and after viewing, native player with keyboard controls, `preload=
     metadata`, no autoplay, English captions, Spanish captions only once marked reviewed, replay button,
     transcript always available.
  3. Communication Detective — nine barriers; students tick the transcript line(s) that show each one and
     may explain; wrong lines are named; technoference is correctly "no evidence in the words".
  4. Beyond Words — verbal / nonverbal / paralanguage sort, one cue with many meanings, word–voice
     mismatch; says plainly that body language cannot tell whether someone is lying.
  5. Two Perspectives — what each student said vs. what we don't know; no villain; perception check.
  6. Change the Conversation — two text-based branching scenes (as Jordan, as Alex), labeled practice
     dialogue, feedback on every choice naming the skill (I-statements, open questions, paraphrasing,
     empathy, perception checking, assertiveness, de-escalation, collaborative problem-solving), "change my
     last choice", "start over", unlimited retries.
  7. Reflect and Apply — five new situations (goal 4 of 5, best score kept, unlimited retries), three
     reflection prompts that allow imagined situations, printable learning summary (`#/btp/1/summary`).
  Vocabulary, sentence starters and an optional bilingual support line on every stage. Spanish marked as a
  draft for teacher review (students in Spanish see "Traducción en borrador").
- `site/js/btp.js` — one engine for every episode: an episode is `site/data/btp/episode-N.json` plus a
  `studios.json` entry (`route`, `episode`). Progress key `speakup-btp-v1` (this browser only, included in
  "Back up or move my progress").
- **Bridge Builder is now active**: earned only after all three demonstrations — every barrier matched to
  evidence, both practice scenes repaired, and 4 of 5 on the new situations. Watching, visiting or sorting
  alone earns nothing. It says it recognizes practice in a digital lab, not real-life mastery. Each of the
  three skills adds learning points once (recalculated, no duplicates).
- The Unit 1 flex journal "When Communication Breaks Down" links to the lab from the Daily Learning
  Dashboard, and the lab shows the journal prompt (handwritten, 10 minutes, stand and share).
- Teacher view in the lab lists missing media and the lab text's review status.
- The content review document now includes every English/Spanish pair in the lab.
- `tests/btp.test.mjs` (13 tests): data, verbatim dialogue, evidence, honest media flags, no autoplay,
  branching, mastery rules, retries, no duplicate awards or points, malformed records, reusable engine,
  no sensitive disclosure, no lie-detection claims.

### Missing dependencies (not in the repository, nothing was generated in their place)
- `site/media/btp/ep1/beyond_the_podium_final.mp4` (the approved 55-second film)
- `site/media/btp/ep1/beyond_the_podium_thumbnail.jpg` (plus a short description for its alt text)
- `site/media/btp/ep1/captions.en.vtt` and `captions.es.vtt` (Spanish after review)
To add one: upload the file to that path and set `available: true` in `site/data/btp/episode-1.json`
(Spanish captions also `reviewed: true`). A test fails if a flag and the file disagree. Until then students
see "The film will be added here by Mr. Bennett" and every activity works from the transcript.

### Lesson Manager refinements (slice 5 review)
- Invalid months/days (e.g. 2026-13-01, Feb 31) are rejected with a message instead of an exception; unit
  release times must be a real date and time.
- An empty journal library, a unit with no journals, null entries, a null lesson record, non-list fields and
  non-object files are reported as clear errors; any unexpected problem returns "The file could not be
  checked … Make sure it is a complete, unedited export." instead of crashing. Imports say "Not imported.
  Fix first: …".
- Approved text that is substantively edited goes back to draft for that language only (status changes
  alone do not), with a message saying so.
- The editor is titled "Reusable lesson"; it says edits change the lesson wherever it is used, while dates,
  journal numbers and which journal each class wrote never change.
- Known limitation (documented in the editor and CLAUDE.md): the archive shows the current wording of a
  reusable lesson; earlier wording is not stored.

### Changed
- `studios.json`: Beyond the Podium is `available` with `route` and `episode`; available items may now open
  an in-site route. Boot loads `js/btp.js` last.
- `achievements.js`: criterion type `btp`; reads only the dated `mastered` parts of `speakup-btp-v1`,
  ignores anything malformed.

### Not done (needs separate approval)
- Episode 2, AI Coaching Studio, Research & Academic Integrity Studio. Nothing deployed.

## Slice 5: Teacher Lesson Manager

### Added
- **Teacher Lesson Manager** (`#/teacher`, teacher view only; described as a classroom pacing control,
  not secure sign-in). Semester (fall/spring) and class-group (odd/even) selection, and seven sections:
  - Calendar: every class day for the group with unit, journal number, notes and released/today/upcoming;
    each day opens a preview with Present, Substitute plan, Preview as a student and Edit lesson.
  - Week planner: the pacing guide's five planned days per course week, lesson, objective, review status,
    the date each group has it; copy a lesson to another day (copied as a draft); printable weekly plan.
  - Daily lesson editor: title, learning, college and language objectives, success criteria, agenda
    (empty = pacing guide), exit reflection, activities and featured labs, Canvas link, English/Spanish
    side by side with "Spanish missing" markers, review status set by the teacher only. Warns when the
    lesson was already taught (archive shows edits; journal numbers never change).
  - Journal library: edit prompt, response expectations, no-disclosure option, stand and share, sentence
    starters, vocabulary, status. The handwritten 10-minute routine is unchanged.
  - Schedule and releases: snow day/closure, one-group closure, assembly, no-journal day, extended lesson,
    assign a specific journal; unit release dates and times (Central Time); conflicts preview. Changes for
    past days are locked; new changes are stamped with today's date.
  - Review: approve lessons and journals separately for English and Spanish; counts of approved items.
  - Publish: validation (required fields, dates/times, duplicate ids, links), conflicts, changed files only,
    download each file, step-by-step GitHub upload to the dev branch, backup/restore/import of drafts,
    "preview my drafts on this browser", clear drafts. No credentials or tokens anywhere.
  - New semester or year: how reuse works; calendar template download.
- `site/js/manage.js` — validation, conflicts, override rules, export/import shared by the site and tests.
- **Presentation mode** (`#/present/odd|even`): date, objectives, journal number and prompt, vocabulary,
  sentence starters, agenda; text size, full screen, a 10-minute journal timer that starts only when pressed
  and has nothing to do with achievements. Site header hidden.
- **Substitute plan** (`#/sub/odd|even|both/DATE`, teacher view, printable): class group and days,
  objectives, journal instructions, activities, website links, success criteria, note space; no student data.
- Extended lessons: override type `extend` repeats the previous class's lesson (students see a note);
  journals and numbers still follow the calendar.
- `site/data/config.json` names the academic-year calendar file; lessons and journals carry no dates.
- Lesson fields `title`, `agenda`, `exit`, `activities`, `featured`, `canvas`, `status`; journal field
  `expect`. The student dashboard, presentation and print views share one lesson model.

### Changed
- Student backups skip every `speakup-teacher-*` key (teacher view, drafts, preview).
- Teacher dialog links to the Lesson Manager and presentation mode.
- The review document shows each lesson's own English/Spanish status and any teacher-edited fields.

### Verified
- 71 tests pass (all 57 earlier tests plus 14 for validation, overrides and history, extended lessons,
  conflicts, export/import, duplication, draft isolation, presentation timer, no credentials, year config).
- Headless Chrome: manager calendar, week planner, lesson edit and save, snow day added (past date refused),
  publish with download of the changed lessons.json, draft preview in the student view, presentation with
  timer, substitute plan for both groups, weekly plan, review, and a student browser with stray drafts
  (drafts not shown, manager closed). Earlier walkthroughs repeated. No script errors.

### Known
- An exported file is written in standard two-space JSON, so the first export of lessons.json reformats it
  (same content). Extended lessons repeat content for that day; they do not push the pacing guide.

## Unreleased (branch `dev`) — Speaking Lab 2.0, slice 4: availability everywhere, achievements, learning summary

### Slice 3 refinements
- The classic course guide follows the same release dates as the student view: an unreleased unit's
  panel (readings, assignment, reading check, practice test) shows a locked notice with its Central Time
  opening; unit tabs show a lock. Released units stay open for review. Old deep links (#unit-5) still
  work and show the notice. Labs, vocabulary, research resources, rubrics and speeches stay available.
- Teacher view (teacher code, `access.json`) opens future units in both views with a "Teacher view"
  note, and enables the `?date=` preview. It is described everywhere as a classroom pacing control, not
  a secure sign-in.
- College pathway unchanged: off by default, instructor code, verbatim enrollment notice.

### Added
- **My achievements** (`#/achievements`, linked from the dashboard): badges earned and available,
  criteria with progress and "try again" prompts, unit completion table, learning points, three levels
  (Knowledge mastery · Applied learning · Communication mastery), "Coming later" section, print-ready
  learning summary, link to back up or move progress. No leaderboards, no streaks.
- `site/data/achievements.json` — one configuration for 16 badges: 10 earnable now from real activities
  (reading checks, practice tests, Research & Source, Group Communication and Persuasion & Rhetoric labs,
  Art of Listening, Respectful Audience); 3 communication badges pending teacher verification (never
  awarded online); 3 coming with Beyond the Podium, the AI Coaching Studio and the Research Studio/APA.
- `site/js/achievements.js` — reads existing progress only; records first-earned dates and first-seen
  scores in one new key, `speakup-achieve-v1` (included in My work backups); learning points are
  recalculated from mastered items, so nothing is counted twice. Brief, polite "New achievement" note;
  no animation with reduced motion.
- Teacher content review document (generated, not hand-copied): `tests/tools/content-review.mjs` +
  `content-review.py` → Word document with the college notice, 15 pacing lines needing Spanish, all 80
  daily objectives and success criteria, and all 42 journals, English and Spanish, marked DRAFT/APPROVED.
- `DEVELOPMENT_ROADMAP.md`.

### Fixed
- The Voices of Change listening checks and The Art of Listening both saved to `speakup-listen-v1`, so
  one could overwrite the other's newest answers during a visit. The checks now use `speakup-vcheck-v1`;
  on first use, answers saved under the old key are copied over and the old key is left unchanged.

### Verified
- 57 tests pass (achievement criteria, duplicate awards, progress preservation, pending/coming never
  earned, artwork accessibility, classic availability, the key migration, plus all earlier tests).
- Headless Chrome: achievements with seeded progress (2 badges earned, toast once, not again on reload),
  print view, classic #unit-5 locked and #unit-1 open, teacher view in both views, migration of a saved
  listening check, the full Slice 3 walkthrough again; classic page text matches the baseline except
  the lock marks and college label. No script errors.

## Unreleased (branch `dev`) — Speaking Lab 2.0, slice 3: student experience

### Added
- **Three-pathway entrance** (`#/start`, first visit): I am a college student (locked: instructor
  authorization; "Not offered at this time" while off) · I am a speech student · I am learning English
  (same course and goals, language supports on). Pathway saved as `speakup-path`; change it anytime.
- **Six-tile dashboard** (`#/`): the six real units, three by two, each with number, title, description,
  unit color, state (Locked / Available / In progress / Completed: words + icon), "Current unit" label,
  progress on this computer, "Reading check mastered" mark, and Start / Continue / Review.
- **Unit environments** (`#/unit/N`): Today · Lessons and journals · Unit guide · Labs and studios.
  The existing unit guide (readings, assignment, rubric, reading check, practice test) and the labs are
  moved into the unit while it is open, so every tool, saved answer and Spanish string works unchanged.
- **Daily Learning Dashboard** (first screen of the current unit): date, week, lesson, lesson-specific
  learning and language objectives, the day's journal (#, set, 10 minutes, handwritten, no-disclosure
  option, vocabulary, sentence starters, stand and share), agenda from the pacing guide with items due
  today and a Canvas link, success criteria, unit labs and featured experiences. Honest status on days
  without class. **Archive** of every opened lesson and journal (`#/unit/N/lessons`, `#/unit/N/day/DATE`).
- `site/data/lessons.json` — learning objective, college objective where the plan differs, language
  objective and success criteria for all 80 planned days, English and Spanish (drafts for review).
- `site/data/studios.json` — featured experiences and studios: Beyond the Podium Ep. 1 (Unit 1, coming),
  Ad Detective (Unit 6, featured), Research & Academic Integrity (introduced Unit 2, then Units 3–6; opens
  the Research & Source Lab for now), AI Coaching Studio (all units, coming, with the default AI rule),
  APA Academy (college only, coming). Coming-soon items have no link.
- `site/data/access.json` — college switch and code hash, teacher code hash. `site/js/progress.js` —
  read-only progress API for unit states and future achievements.
- Unit 1 flex journal "When Communication Breaks Down" (EN/ES), linked to Beyond the Podium Ep. 1.
- Language supports toggle: English and Spanish side by side (always on for the learning-English path).
- Teacher tools: teacher code unlocks the `?date=` preview; without it `?date=` is ignored.

### Changed
- Flex journals go before the unit reflection when possible (`before` in journals.json).
- Overrides record `added`; an override never changes classes before that date, and journals are
  assigned class by class with what was known that day, so past journal numbers never shift.
- Units open at 7:00 a.m. Central on their first class day (`releaseTime` in the calendar, or a
  teacher-approved time in `overrides.json` → `releases`); daily lessons open at 7:00 a.m. that day.
- College switch moved from `index.html` to `access.json` (still off). Header: "My course" link; the
  brand goes to the dashboard. The classic page's scroll highlight pauses in the student view.

### Verified
- 47 tests pass. Headless Chrome walkthrough: entrance, closed college gate, dashboard, Unit 2 today,
  archive and a past lesson, unit guide and labs inside the unit, locked Unit 5, Spanish + learning
  English, student `?date=` ignored, teacher preview, old links (#unit-3, #lab-research) on the classic
  page. Classic page text identical to the baseline at 9 dates × 4 block settings except the college
  label. Keyboard order, names on every control, dark mode, 390 px phone width: checked. No script errors.

### Known
- Some pacing-guide lines have no Spanish in the existing dictionary (also true on the live page), so
  they show in English in the agenda.
- The classic course guide still shows every unit, as before; availability applies in the student view.

## Unreleased (branch `dev`) — Speaking Lab 2.0, slice 2: data connected, Chicago time, journal engine

### Added
- `site/js/schedule.js` — one schedule engine for the page and tests: today in America/Chicago (any laptop
  time zone, DST-safe), course weeks, odd/even 90-minute blocks with alternating Wednesdays, classroom
  overrides, and Daily Learning Journal assignment (`SLSchedule.meetings`, `SLSchedule.journalFor`).
- `site/js/boot.js` — loads `site/data/*.json`, then runs the page's scripts in their original order.
  Shows a clear English/Spanish message if the data cannot load. `?date=YYYY-MM-DD` gives a labeled
  teacher preview of any day (display only).
- `site/data/overrides.json` — classroom overrides kept apart from the district calendar:
  `closure` (no class; for all groups it also shifts pacing), `noJournal`, `journal` (assign a journal id).
- Journal rules: one per block; numbered by each group's own journals written (10 = one 100-point set);
  a unit shortened by holidays drops middle journals and always keeps its first and last (reflection);
  a long unit uses its flex journal once, then shows no journal rather than inventing one.
- Tests (35, Node built-in): golden comparison with the original page's calendar code for 73 start dates
  and every Wednesday (`tests/fixtures/calendar-golden.json`, made by `tests/tools/make-golden.mjs`);
  Chicago date across midnight and both DST changes; journals for both semesters × both groups; every
  override type; load order; no inline data copies left. Optional browser check:
  `tests/browser/compare-baseline.py`.

### Changed
- `site/index.html` no longer carries its own copies of units, pacing, calendar, block schedule or
  objectives; it reads `SL_DATA` (from the JSON files). Its course-week and block-day functions call
  `schedule.js`. Every "today" check uses the Chicago date. (~330 duplicated lines removed.)
- Deploy workflow: tests run on every branch and pull request; only `main` can build and deploy.

### Verified
- Headless Chrome, 9 dates (both semesters, Fall Break, Presidents' Day week, Spring Break, finals) ×
  4 block settings: page text identical to the baseline except the intended college label; no script
  errors. Spanish, all 11 labs, saved progress and the data-failure message checked.

### Known
- Fall 2026 Unit 1 has six classes per group (Thursday start), so the sixth shows no journal unless a
  Unit 1 flex journal is added.
- The page needs a web server (GitHub Pages is fine); opening `index.html` straight from disk cannot load
  the data files.

## Slice 1

Baseline: tag `v1-live-2026-11-23` = commit `ca8f2de`, the live site on Nov 23, 2026.

### Added
- `site/data/` — curriculum data lifted out of `site/index.html`, values unchanged:
  `units.json` (six units, unit labs, lab names), `pacing.json` (16 weeks × 5 planned days),
  `calendar-2026-27.json` (KCKPS no-school days, semester dates, 90-minute block schedule),
  `objectives.json` (learning targets, language objectives, sentence frames).
  The page does not read these files yet; tests keep them identical to the page.
- `site/data/journals.json` — 39 Daily Learning Journals plus 2 flex journals (Units 2 and 3).
  One journal per 90-minute block, about 10 minutes, then stand and share with someone new;
  10 journals = one 100-point set. English approved Nov 24, 2026; Spanish is a draft for review.
- `tests/` — Node built-in tests (no packages): data matches the page, calendar dates are valid,
  journal structure, every inline script parses, college gate rules.
- Deploy workflow runs the tests first; a failing test stops the deploy.

### Changed
- College gate is fail-closed: `COL_ENABLED = false` in `site/index.html`. While off, the college
  tile reads "Not offered right now", the gate shows only the notice and "not offered at this time",
  a previously stored unlock is ignored, and `setLevel` refuses the college view from any route.
- The gate shows the required notice word for word (Spanish translation drafted).

### To turn college on later
Set `COL_ENABLED = true` in `site/index.html`. To change the code, run `colHash("new-code")` in the
browser console and paste the result into `COL_HASH`. The code is a classroom deterrent only:
anyone can read the page source.

### Rollback
See "Releasing and rolling back" in CLAUDE.md (only `main` can deploy).
