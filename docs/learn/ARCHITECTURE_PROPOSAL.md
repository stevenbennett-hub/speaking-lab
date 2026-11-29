# Interactive Curriculum Integration: architecture proposal

**Status:** reviewed and approved by Mr. Bennett on Nov 25, 2026, with refinements. The decisions and refinements are in section 9 at the end, and they take precedence over earlier sections where the two differ. L1 (validator, data loading) is approved for development; L2 (renderer, printable version, production safeguard) is built and in review. See sections 9 and 10.

**Companion documents:**
- `CONTENT_SCHEMA.md`: the lesson file format, with a complete example lesson.
- `PROJECT_OVERVIEW.md`, `DEVELOPMENT_STATUS.md`, `CURRICULUM_MAP.md`: the shared hand-off documents for ChatGPT and Claude.

---

## 1. Audit of the current architecture

### How the site runs
- **Deployment:** a static site in `site/`, deployed by GitHub Pages from `main` only, after `node --test tests/*.test.mjs` passes.
  - No backend, no build step for the deployed site, no frameworks.
  - The React app in `src/` is not deployed. It is kept as a content source only.
- **The classic page:** `site/index.html` (about 9,100 lines, English and Spanish). It is the original one-page course.
- **The application layer:** `site/js/boot.js` loads every `site/data/*.json` file into `window.SL_DATA`, runs the classic scripts, then loads the application modules:
  - `student.js`: Today's Lesson, My Course, units, lessons, achievements;
  - `checklist.js`, `calendar.js`, `course.js`: RC1 and RC2 features;
  - `teacher.js`, `manage.js`, `playbook.js`: the Lesson Manager and Instructor Playbook;
  - `btp.js`, `aistudio.js`, `research.js`, `certificates.js`, `achievements.js`, `sound.js`, `celebrate.js`, `app.js`.
- **The schedule engine:** `site/js/schedule.js` turns `calendar-2026-27.json`, `pacing.json` and `overrides.json` into class meetings. It covers:
  - odd and even 90-minute blocks and the Wednesday rotation;
  - holidays, closures and short weeks;
  - extended lessons and Central Time release times.
- **Days are identified by lesson keys:** every planned day is a key `wWWdD` (16 weeks × 5 planned days = 80 keys).
  - `lessons.json` holds each key's objectives, success criteria, agenda, exit reflection, activities, Canvas links, AI permission and review status.
  - `journals.json`, `checklist.json` and `playbook/unit-1.json` are keyed the same way.
  - A class meeting is computed. A 90-minute block can cover one or two planned days, so **content must attach to lesson keys, never to dates**.

### The daily lesson today (`student.js` → `viewDay`)
Today's Lesson renders one page with numbered cards:

| Card | Content | Source |
| --- | --- | --- |
| 01 · Learning goals | Learning and language objectives (college objective when on the college pathway) | `lessons.json` |
| 02 · Daily Learning Journal | Prompt, vocabulary, sentence starters, guided steps, **Stand and share**, optional typed journal | `journals.json` + schedule (journal number and set) |
| 03 · Today's agenda | Journal, the planned day's agenda items, Canvas items, due items, exit reflection | `lessons.json` / `pacing.json` / due-date events |
| 04 · Practice | Today's labs and studios | `lessons.json` `activities` + `units.json` unit labs |
| Side column | Success criteria, AI permission, readings and videos, assignment reminder, unit progress | various |

My Learning Checklist (Today and This Week) sits above it on the Today route.

### Existing components to reuse

| Need | Existing component | How it is reused |
| --- | --- | --- |
| When a lesson appears | `SLSchedule` + `SL2.dayParts` / `lessonModel` (the lesson keys of a meeting) | The renderer asks "which lesson keys are in this meeting?" and shows the concept lessons attached to those keys. No new scheduler. |
| Unit and lesson release | `S.lessonReleaseAt`, `isOpen`, `released()` | Concept lessons open exactly when their lesson does. |
| One-step-at-a-time navigation | Beyond the Podium stage navigation (`btp.js`: numbered steps, `aria-current="step"`, Back/Continue) | Same pattern and styles for the card stepper. |
| Knowledge checks with feedback | Classic lab checks (`.pl-fb.ok/.no`, "Right / Not yet" plus an explanation) and Learn-module `activity.options[].feedback` in `src/content/modules.json` | Same feedback styling and wording rules. The feedback-sound hook (`SLSound.labFeedback`) works unchanged. |
| Recorded audio with a transcript | The classic Listening lab player (`site/audio/{key}-{en|es}.mp3`): user-started playback, speed control, transcript, falls back when a file is missing | The same behavior in a small reusable module (the classic one is locked inside the lab's code). |
| Audio file presence | The sound-effect manifest pattern (`present` flags checked against the folder by tests) | Narration files are listed in a manifest; tests check it against `site/media/learn/`. |
| English/Spanish and language support | `pick`, `L`, `es()`, `supportLevel()` (guided / supported / independent), `.sl2-alt` side-by-side text | MLL scaffolds follow the student's existing language-support preference. |
| College extensions | `level === "col"` + `colUnlocked()`; `isCol()` in research.js | College cards appear only on the unlocked college pathway. |
| Labs and studios to link | `units.json` `labNames` (for persuasion: `plab` Persuasion & Rhetoric Lab, `rlab` Research & Source Lab, `glab`, `audlab`), Research Studio `#/research/sources`, Ad Detective (Unit 6) | A lab card links by lab id or route. The validator refuses ids that don't exist. |
| Draft and preview handling | `status`/review fields in `lessons.json`, the teacher view code, the preview channel (`SLBuild`), Lesson Manager draft preview | The same draft rules: placeholder content never appears to students in production. |
| Progress storage and backups | `speakup-*` keys, `js/progress.js`, Back Up My Progress, the privacy audit (`tests/tools/privacy-audit.py`) | One new key, `speakup-learn-v1`, holding card position and correct checks only. It is added to the backup and the audit. |
| Checklist | `checklist.js` `meetingTasks` (Learn / Practice / Graded / Achievement) | "Learn Today's Concept" becomes a Learn task, auto-completed only from the renderer's own record. |
| Draft source content | `src/content/modules.json`: 24 English Learn modules, including `appeals` (ethos, pathos, logos), `research` (credible sources), `ethical-persuasion`, `claims-evidence`, `persuasive-organization` and `fallacies`. Each has a summary, key ideas, an example, a check with feedback, a reflection and a college extension. | ChatGPT can start from these, already aligned to *Exploring Public Speaking*. They need Spanish, splitting into cards and review. |

---

## 2. Conflicts with the proposed learning experience

Each conflict comes with a recommendation. Nothing is changed until you decide.

1. **"Feature development is paused until the classroom pilot."**
   - Source: `CLAUDE.md` and `DEVELOPMENT_ROADMAP.md`.
   - Your new brief starts a development phase. I've treated your brief as lifting that pause for this work only.
   - **Recommendation:** confirm, and I'll update the roadmap wording.
2. **A pilot in Units 2 and 6 before Unit 1 approval.**
   - The project rule is "Unit 1 tasks only until Unit 1 is approved" (checklist) and "no Units 2–6 Instructor Playbooks until Unit 1 is approved".
   - The persuasion pilot is student-facing content, not a playbook, so it doesn't break the playbook rule. Its renderer also doesn't need a Unit 6 playbook.
   - Quick Teach, however, exists only for Unit 1. Teacher-side integration for the pilot would therefore be limited to the preview route and the Lesson Manager list.
   - **Recommendation:** approve the Unit 6 pilot as student-facing content only, with no Unit 6 playbook and no Unit 6 checklist grading.
3. **The pilot topics don't line up one-to-one with the approved pacing.**
   - Week 13 day 1 is "Read Ch. 13. Ethos, pathos, and logos. Analyze a commercial."
   - There is no separate "understanding persuasion" day.
   - Credible sources are first taught in Unit 2, on **w03d4** "Credible versus weak sources: sorting activity", with the Research & Source Lab and Research Studio. In Unit 6 the nearest day is w13d4 "Research in Gale".
   - **Recommendation:**
     - Attach *Understanding persuasion* and *Ethos, pathos and logos* to **w13d1**, as two short concepts in one class.
     - Attach *Evaluating credible sources* to **w03d4**, where it is taught, and also to **w13d4** as a review before Gale research.
     - Pacing is unchanged.
4. **The order of the daily stages.**
   - Your sequence puts objectives and a comprehension check before the journal.
   - The block is journal-first: the playbook budgets 15 minutes at the start, and only the course's first class day moves anything ahead of the journal.
   - A comprehension check before the journal adds time at the start of class.
   - **Recommendation:** keep objectives first and make the objective check one or two quick questions, about 2 minutes, or optional. If you'd rather keep the journal at the bell, the check can come after Stand & Share. The renderer supports either order through one setting.
5. **Where objectives live.**
   - The schema you described includes learning and language objectives.
   - Daily objectives already live in `lessons.json`, edited in the Lesson Manager with their own review status.
   - Copying them into lesson files would create two sources that can disagree.
   - **Recommendation:** `lessons.json` stays authoritative for the day's objectives (the step 1 card). A concept lesson's `objectives` are the narrower targets of its cards, shown on its first card. When ChatGPT wants to change a day's objectives, it proposes the change separately, for you to make in the Lesson Manager.
6. **Reflection and exit.**
   - The exit reflection already lives in `lessons.json` (`exit`) and in the agenda.
   - **Recommendation:** the reflection stage shows that field. Concept lessons don't carry a second exit prompt.
7. **"Only `js/sound.js` plays sound."**
   - This rule was written for sound effects.
   - Narration is user-started media, like the welcome video and the Listening lab.
   - **Recommendation:** add one module, `js/narration.js`, as the only player of lesson narration, and amend the rule to "sound effects: `sound.js`; lesson narration: `narration.js`". Narration never plays over other media or presentation mode, and starting narration stops any other narration.
8. **Two "Learn" systems.**
   - The React Learn modules (`#/learn/...` in `CONTENT_MAP.md`) are not deployed.
   - **Recommendation:** the new renderer uses the route `#/concept/<id>` so the two can't be confused. The React modules become source material only.
9. **The legacy curriculum's rights.**
   - The acquired PowerPoints, worksheets and assessments may be copyrighted.
   - **Recommendation:**
     - Lesson files carry source attribution and a license for every source.
     - Material marked `legacy-adapted` cannot reach `approved` until you confirm the rights (`rightsConfirmed: true`).
     - Slide text and images are never copied in. ChatGPT writes original explanations.
10. **Spanish.**
    - New Spanish stays draft until you review it, as everywhere else.
    - Spanish narration should be recorded only after the Spanish text is reviewed, so recordings aren't redone.
11. **Grading.**
    - Knowledge checks are practice. They are never graded, never sent and never shown as Canvas work.
    - They award no points or badges until you approve a badge separately.

---

## 3. Proposed content schema

See `CONTENT_SCHEMA.md` for the full specification and a complete example. In short:

- **One JSON file per concept lesson:** `site/data/learn/<lesson-id>.json`.
  - It holds identity and versioning, status and review, module alignment, objectives, the essential question, vocabulary, sources and an ordered list of cards.
  - Every student-facing string is `{ "en": …, "es": … }`.
- **Card types:** `intro`, `concept`, `vocabulary`, `example` (examples and non-examples), `check` (knowledge check with per-option feedback and an explanation), `takeaways` and `lab` (link to an existing lab or studio).
  - Any card can carry an image, narration, MLL scaffolds and source references.
  - `"path": "col"` makes it a college extension.
- **One small manifest,** `site/data/learn/index.json`, is the only place a concept lesson is attached to the calendar. It maps lesson ids to lesson keys (`w13d1`).
  - Dates are never written in content files.
  - Moving a lesson in the schedule means editing one line.
- **Audio paths are deterministic:** `media/learn/<lesson-id>/<card-id>.<en|es>.mp3`.
  - Each `audio` entry carries `present` and `reviewed` flags, which tests check against the folder.

---

## 4. How the renderer integrates with the daily learning system

### Data flow (no second scheduler)
```
calendar + pacing + overrides ──► SLSchedule.meetings ──► meeting on a date ──► lesson keys (w13d1, w13d2)
                                                                                     │
learn/index.json  (lesson id → lesson keys) ─────────────────────────────────────────┤
                                                                                     ▼
                                    concept lessons for today's meeting (0, 1 or 2) ──► learn/<id>.json (loaded when opened)
```
- Release, odd/even groups, Wednesday rotation, holidays, closures, extended lessons and overrides all apply automatically, because the renderer only asks for the meeting's lesson keys.
  - An extended lesson (`extendOf`) shows the same concept again, resuming at the saved card.
  - A closure means the meeting doesn't exist, so the concept moves with the pacing like everything else.
- The calendar is unchanged: concepts aren't deadlines or events.

### The daily guided sequence
Today's Lesson keeps its current cards and order, and gains a **lesson path** at the top: a short ordered list of today's stages, built from the data that exists for that meeting.

| # | Stage | Shown when | Source |
| --- | --- | --- | --- |
| 1 | Today's learning and language objectives | always | `lessons.json` (unchanged card) |
| 2 | Objective check (1–2 quick questions) | the concept lesson has `objectiveCheck` | concept file |
| 3 | Daily handwritten journal | a journal is scheduled | `journals.json` (unchanged card) |
| 4 | Stand & Share | a journal is scheduled | `journals.json` `share` (now its own step) |
| 5 | Today's agenda, with what to expect | always | `lessons.json` / pacing (unchanged), plus each concept's title and minutes |
| 6 | Learn Today's Concept | a concept is attached to the meeting's keys | concept file(s), in the renderer |
| 7 | Apply Your Learning | activities, labs or the concept's `apply` links exist | `lessons.json` `activities`, unit labs, concept `apply` |
| 8 | Reflection or exit | `exit` is set, or the default self-check against the success criteria | `lessons.json` |

**How students move through it:**
- **Flexibility comes from data, not from day-type rules.**
  - Presentation days have no concept, so stage 6 is absent and the agenda shows the speeches.
  - Workdays show only what their keys contain.
  - Assessment days show the assessment item from the agenda.
  - Nothing is inferred from pacing wording.
- **Preview without disruption.** The lesson path is an ordered list of links that is always visible.
  - Opening "See today's full agenda" expands the agenda in place.
  - Neither action moves the student's place in the concept cards.
- **Stage status** (current, done) is shown as text and icon, not only color. Only the concept and the checks have a reliable completion record. Other stages say "Check yourself" as they do today.

### The concept renderer (inside stage 6, also at `#/concept/<id>`)
- **One card at a time:** heading, short body, optional image or diagram, vocabulary and examples.
- **Navigation:** Back and Continue buttons and a progress indicator ("Card 3 of 9" plus a step bar).
- **Keyboard:** Tab order follows the card. Back and Continue are real buttons. Focus moves to the new card heading, with a polite live-region announcement. No keyboard traps.
- **Knowledge checks:**
  - Selecting an answer shows the option's feedback plus the explanation. Students can try again.
  - Continue is never blocked: a check is "not yet" rather than a gate. This is a decision for you; it can be made a soft gate.
- **Takeaways card at the end,** with links to the related labs ("Apply Your Learning").
- **College cards** appear only on the unlocked college pathway.
- **MLL scaffolds follow the existing language-support preference:**
  - *guided:* English and Spanish side by side, sentence frames open, glossary open;
  - *supported:* frames open, the other language available per card;
  - *independent:* scaffolds folded.
- **Progress saved:** only the card position and which checks were answered correctly (`speakup-learn-v1`). Never typed text, so nothing personal.
- **Printing:** a printable version of all cards, for absences and accommodations.

### Audio
`js/narration.js` is the only narration player.
- Controls: Play/Pause, Replay from the start, speed (0.75×, 1×, 1.25×).
- It never autoplays.
- It stops on Back or Continue, route change, language change, starting other narration, opening presentation mode, and when the tab is hidden.
- The card text is the transcript and is always visible. When the recording differs, a "Show transcript" control opens it.
- **A missing file is not an error:** the player is replaced by "Audio coming soon. Read the card." This happens when the manifest says not present, or the file fails to load.
- Plain `<audio>`-style playback of static files. No API calls, no keys, no live text-to-speech.
- A voice note credits AI narration, as the Listening lab already does.

### Teacher side
- **Teacher view and preview build:** `#/concept/<id>` opens any lesson, including drafts and placeholders, with a status banner.
- **Lesson Manager:** a read-only "Concept lessons" list showing each lesson's attachment (lesson keys and the computed dates for each group), status, review, version, card count, estimated minutes and missing audio.
- **Quick Teach:** a "Learn Today's Concept" line (title, minutes, link), shown when a concept is attached. Today that applies only where Quick Teach exists (Unit 1).
- **Content is edited as files** (supplied by ChatGPT, committed to GitHub), not in the browser. This keeps the Lesson Manager's editable files unchanged (lessons, journals, overrides).

---

## 5. Files that must change, and files that stay untouched

### New files
| File | Purpose |
| --- | --- |
| `site/js/learn.js` | Loads the manifest and lessons; the renderer; the lesson path; the `#/concept/<id>` route (via `SL2.addRoute`) |
| `site/js/narration.js` | The narration player |
| `site/data/learn/index.json` | Lesson id → lesson keys (the only calendar attachment) |
| `site/data/learn/<id>.json` | One file per concept lesson |
| `site/media/learn/<id>/…` | Narration MP3s and lesson images (added later) |
| `tests/learn.test.mjs` | Schema validator and integration tests |
| `tests/tools/learn-validate.mjs` | Command-line validator, so ChatGPT's files can be checked before they're committed |
| `tests/tools/learn-audio-list.mjs` | The list of narration files to record, with their scripts (CSV) |

### Small, targeted changes
| File | Change |
| --- | --- |
| `site/js/boot.js` | Add `learn: "data/learn/index.json"` to FILES; add `js/narration.js` and `js/learn.js` to the load order |
| `site/js/student.js` | `viewDay`: the lesson-path list, a separate Stand & Share step and the stage 6 slot. Existing cards are not rewritten. |
| `site/js/checklist.js` | One "Learn Today's Concept" Learn task when a concept is attached |
| `site/js/playbook.js` | One Quick Teach line (only where Quick Teach exists) |
| `site/js/teacher.js` | The read-only "Concept lessons" list |
| `site/css/app.css` | `lr-*` styles (cards, stepper, checks, player), dark and light |
| `tests/tools/privacy-audit.py`, the backup code | Add `speakup-learn-v1` |
| `CLAUDE.md`, `CHANGELOG.md`, `DEVELOPMENT_STATUS.md` | Rules and status |

### Untouched
- `site/index.html`, except possibly one Spanish dictionary entry.
- `schedule.js`, `calendar-2026-27.json`, `pacing.json`, `overrides.json`, `lessons.json`, `journals.json`, `units.json`.
- `calendar.js`, `course.js`, `certificates.js`, `achievements.js`, `achievements.json`.
- `btp.js` and its media, `aistudio.js`, `research.js`, `sound.js` and its sound effects, all labs.
- `playbook/unit-1.json`.
- Ad Detective, `src/`, deployment workflows, preview isolation (`build.js`).

---

## 6. Implementation plan: small, testable slices

Each slice ends with all unit tests passing, browser checks, a package for `dev` and your review. Nothing is deployed or merged.

| Slice | Delivers | Tests |
| --- | --- | --- |
| **L0 · Schema agreement** (this delivery) | Proposal, `CONTENT_SCHEMA.md` with the example lesson, shared documents | Example lesson parses as JSON; 232 tests still pass |
| **L1 · Validator and data loading** | `learn/index.json`, validator (test and command line), lesson loading. No visible change. | Schema rules: required fields, `{en, es}` pairs, unique ids, one correct answer for `single`, lab ids and routes exist, lesson keys exist, sources and licenses, audio paths and `present` flags against the folder, placeholders blocked from production |
| **L2 · Renderer (teacher/preview only)** | `#/concept/<id>`: cards, Back/Continue, progress, takeaways, vocabulary, examples, images, lab links, college and MLL by preference, print | Browser: card navigation, keyboard and focus, the live region, language switch, support levels, college gating, reduced motion, dark/light, 1280×800 MacBook and 390px |
| **L3 · Knowledge checks and progress** | Checks with feedback and retry; `speakup-learn-v1`; backup and privacy audit | Right/wrong feedback, retry, no free text stored, backup round trip, privacy audit 60/60 plus the new key |
| **L4 · Narration** | `narration.js`, the audio manifest, the missing-audio fallback, the recording list tool | Never autoplays; stops on navigation, route, language, hidden tab and other media; speed and replay; missing and broken files fall back; no network calls other than the static file |
| **L5 · Daily integration** | The lesson path in Today's Lesson, a separate Stand & Share step, stage 6, the agenda preview, checklist task, Lesson Manager list, Quick Teach line | Consistency with the schedule for both groups, both semesters, Wednesday rotation, closures, overrides and extended lessons; days with no concept are unchanged; checklist and calendar unchanged except the new task; production hides placeholders |
| **L6 · Pilot content** | ChatGPT's three persuasion lessons validated and wired to their lesson keys, with Spanish marked draft | Validator; content review document; your review |
| **L7 · Audio production** (needs separate approval) | The ElevenLabs recordings for approved text, added with `present: true` | Manifest against the folder; listening check |

---

## 7. Test results and additional testing requirements

### Current results (dev at f7c2f99, Nov 25, 2026)
- **Unit tests:** `node --test tests/*.test.mjs`: **232 passing, 0 failing**.
- **Browser checks** (last RC2 run): RC2 51/51, calendar 31/31, checklist 27/27, Slice 12 61/61.
- **Printing:** Quick Teach on one page (12/12), substitute plans at most 2 pages (12/12).
- **Privacy audit:** 60/60.
- **Gap:** the browser suites are Playwright scripts kept outside the repository; only `tests/browser/compare-baseline.py` is committed.
  - **Recommendation:** commit the renderer's browser checks as `tests/browser/learn.py`, so they can be re-run in any session.

### Additional testing for this phase
- **Schema validation** of every file in `site/data/learn/`, run on every commit, plus the command-line validator for ChatGPT's drafts.
- **Schedule consistency:** a concept appears on exactly the meetings containing its lesson keys, for odd/even, fall/spring, closures, overrides and extended lessons. These are checked against `SLSchedule`, not hard-coded dates.
- **Accessibility:**
  - keyboard-only completion of a whole lesson;
  - focus management and live announcements;
  - names on every control;
  - text alternatives for images;
  - contrast in dark and light;
  - 200% zoom without horizontal scroll;
  - reduced motion;
  - VoiceOver spot check on a MacBook (manual, recorded in the release checklist).
- **Audio safety:** no autoplay, single-player rule, stopping rules and missing-file fallback.
- **Privacy:** the new key holds no free text; backup inclusion; the privacy audit; no external requests.
- **Production isolation:** placeholder lessons never appear in a production build; Spanish draft labels.
- **Regression:** all 232 existing tests kept. Days without a concept lesson render exactly as today, compared with a saved snapshot.

---

## 8. Decisions for you

1. Confirm this phase lifts the feature pause for the interactive curriculum work only.
2. Approve the Unit 6 pilot as student-facing content only, with no Unit 6 playbook or grading.
3. The pilot's lesson keys: *Understanding persuasion* and *Ethos, pathos and logos* on w13d1; *Evaluating credible sources* on w03d4, with a review on w13d4 (or only one of the two).
4. The objective check before the journal (about 2 minutes), or after Stand & Share.
5. Knowledge checks as non-blocking practice, or a soft gate before Continue.
6. Agree that `lessons.json` stays authoritative for daily objectives and the exit reflection.
7. The narration rule change: `narration.js` alongside `sound.js`.
8. The rights rule for legacy-adapted material (`rightsConfirmed`).
9. Approve the schema, so ChatGPT can begin the content.

---

## 9. Decisions and refinements (Nov 25, 2026)

### Decisions
| # | Decision |
| --- | --- |
| 1 | The feature pause is lifted **only** for interactive curriculum integration. Unrelated feature development stays paused. |
| 2 | The Unit 2 and Unit 6 concept lessons are a pilot of student-facing content only: no new grading requirements, no graded checklist items, no new Instructor Playbooks. |
| 3 | Lesson keys: Understanding Persuasion on w13d1; Ethos, Pathos and Logos on w13d1; Evaluating Credible Sources on w03d4; Credible Sources Review on w13d4. Pacing and the scheduling engine are unchanged. |
| 4 | The objective check comes **before the journal**: one or two quick questions, about two minutes in all per meeting. |
| 5 | Knowledge checks are non-blocking, ungraded practice: constructive feedback and retries without penalty. Continue is always available. |
| 6 | `lessons.json` stays authoritative for daily learning and language objectives, success criteria and exit reflections. Concept objectives may be more specific but must align. |
| 7 | `js/narration.js` is approved alongside `sound.js`. It must coordinate with existing media so playback never overlaps. |
| 8 | The legacy rights rule is approved: original explanations and examples, appropriately licensed resources, nothing reproduced without confirmed permission. |
| 9 | The schema is approved, subject to the refinements below. |

### Guided Learning and Full Lesson view (replaces "lesson path" in section 4)
The goal is one primary learning task at a time, not a path added to a long page.
- **One model, two views.** `SLLearn.core.stages()` builds one ordered stage list per meeting from the data that exists:
  - objectives;
  - the objective check;
  - the journal and Stand & Share;
  - the agenda;
  - one stage per concept;
  - Apply;
  - Reflect.
- **Guided Learning (default)** renders one stage at a time:
  - Back and Continue, the current stage and overall progress;
  - the place saved per class date;
  - "See today's full agenda" at any point;
  - no artificial task needed to continue.
- **Full Lesson view (optional)** renders all stages as the current card-based page.
- **Switching** keeps the saved place.
- **Calendar, pacing, release and override logic are untouched:** the stages come from `SL2.lessonModel`.
- **Reassurance.** Each stage has a short "what to expect" description in English and Spanish (draft), with special wording for speech days and reviews. These address students who are anxious about speaking: Stand & Share is described as one partner, not the whole class.
- **Slices:** the views are built in L5, on the renderer from L2–L4.

### Narration, expanded (replaces the audio section of section 4)
- **Coverage:** narration ids cover daily objectives, language objectives, success criteria, the agenda, exit reflections, journal prompts, Stand & Share, sentence starters, stage descriptions, assignment instructions, concept cards, vocabulary (definition and separate pronunciation), examples, knowledge checks and explanations, and objective checks.
- **Paths** are derived from the ids.
- **Recordings** are listed in `data/narration.json`, never inside content files.
- **Script revision:** each recording stores the revision (FNV-1a hash) of the script it was made from. When the text changes, the recording is stale and never plays until it is re-recorded.
- **Unreviewed recordings** play only in teacher view and on the preview site.
- **Coordination (L4):**
  - `narration.js` pauses itself when any other audio or video starts.
  - Before it plays, it pauses other playing media and cancels the classic page's browser speech.
  - Sound effects (`sound.js`) already never play over media.
- **No audio is generated** until the scripts and the production cost are approved.

### Schema refinements (all built in L1)
1. **Objective checks per lesson day.** They live in `data/learn/objective-checks.json`, keyed by lesson day and aligned to that day's objectives with an `aligns` field. An `objectivesRev` hides them if the day's objectives change. A meeting shows at most two, one per day first, with no repeats.
2. **Initial, extended and review placements.**
   - A placement is `lesson@key`, and progress belongs to the placement.
   - Extended lessons resume the same placement.
   - A review placement is a separate record, so the Unit 2 completion is kept and the Unit 6 review starts fresh. Reviews can show a subset of cards (`reviewPlan`).
3. **What is recorded:** viewed and finished, checks attempted, checks answered correctly. None of these is a grade or verified mastery.
4. **Card counts:** a minimum of 3 cards; 6–12 is a guideline that only produces a warning.
5. **Time estimates:** `minutes: { hs, col }`, with college including its extension cards. Reviews carry their own estimate.
6. **Unconfirmed permissions:** `license: "pending"` or `rightsConfirmed: false` is allowed in drafts with a warning, and blocked from approval.
7. **The example lesson is corrected:** the lab card has `sourceIds`, and the `apply` link has a bilingual `why`. It passes the validator with no errors or warnings, and a test keeps it that way.
8. **Narration scripts are defined for every card type,** including vocabulary, example, check and takeaway cards.
9. **Isolation.**
   - Placeholder content never goes in `site/`; a test scans for it.
   - Drafts in `site/` are hidden from students, but are public files, so they must hold nothing sensitive.
   - `--production` lists what would be public.
   - Whether production deploys should leave unapproved learn files out is a decision for Mr. Bennett (below).
10. **Printable alternative:** specified in `CONTENT_SCHEMA.md` and built in L2.

### Open decision
- **Should production deploys leave unapproved learn files out of the published site?** This would be a small, tested step in the deploy workflow.
  - The alternative is a release rule: only approved learn files are uploaded to `main`.
  - Recommendation: the deploy step, because it can't be forgotten. It changes a deployment safeguard, so it needs your explicit approval.

---

## 10. L1 review, L2 and Curriculum Package C1 (Nov 25, 2026)

### Decisions
- **L1** is approved for continued development. This is not a production approval.
- **The production deploy safeguard is approved,** and built in L2:
  - `tests/tools/learn-prod-filter.mjs` makes a filtered, verified copy of `site/` on the `main`-only deploy;
  - the preview and the repository keep the drafts.
- **Legacy PowerPoints are source material only.** Lessons are original guided digital note cards, one primary idea each, never a slide viewer. Legacy images are replaced; new visuals only when they help understanding.
- **Extended Learning** (first area: Special Occasion & Real-World Speaking) will be optional, ungraded, self-paced and independent of the calendar. It is proposed in `docs/learn/EXTENDED_LEARNING.md` and not built.
- **C1** (three draft lessons, objective checks, narration inventory, visual specifications) is integrated without rewriting. Observations for ChatGPT are in `docs/learn/C1_INTEGRATION_REVIEW.md`.

### What L2 built
- **Routes (teacher view and the development preview only):**
  - `#/concept`: the placed lessons, plus "Preview a lesson file from this computer". The file is read in the browser tab only, never uploaded or saved.
  - `#/concept/<id>` and `#/concept/<id>/review`: guided note cards.
  - `…/print`: the printable alternative.
  - Students see "Coming soon" and never reach a lesson in L2.
- **Guided cards:**
  - one card at a time, with Back, Continue or Finish, numbered progress steps (each a labelled button), a progress bar and "Card N of M";
  - focus moves to the new card heading with a polite announcement; ArrowLeft/ArrowRight work on the card;
  - an end panel with Start again, Print and sources.
- **Content handling:**
  - English and Spanish. A missing Spanish field shows the English with "Spanish coming soon" and `lang="en"`.
  - Guided support shows the other language underneath; scaffolds are open (guided, supported) or folded (independent).
  - College extension cards appear only on the college pathway.
  - Vocabulary is a definition list. Examples and non-examples are labelled in words as well as icons, with "Why?".
  - Knowledge checks are shown with lettered options; answering is L3. Answer notes are folded and for teachers only.
  - Takeaways and lab/studio/route links are included. An unavailable studio never links, and the preview build uses its Ad Detective address.
  - Visuals are optional: planned ones show their description to teachers only; a failed image becomes its description; a dark-mode version is optional.
  - Draft, placeholder and approved indicators are shown, with language review and version for teachers only.
- **Teacher toolbar:** preview as high school or college, preview each language-support level, printable version, and the validator's findings.
- **Printable version:**
  - every card of the pathway, with reasons written out;
  - checks to circle, with answer notes and explanations on a separate last page;
  - links as names, sources and credits.
- **Nothing is stored, sent or played.** Card position and preview choices are kept in page memory only.

### Still to come (unchanged order)
- **L3:** interactive checks and saved progress.
- **L4:** the narration player.
- **L5:** Guided Learning and the Full Lesson view inside Today's Lesson; the checklist "Learn" task; the Lesson Manager list; the Quick Teach line.
- **L6:** making the C1 visuals and the review cycle.
- **L7:** audio, after approval.
- **Extended Learning:** after L5, once its proposal is approved.

---

## 11. Consolidated curriculum and instructional design update (Nov 25, 2026)
Recorded in `docs/learn/INSTRUCTIONAL_DESIGN.md`. **No restart:** the approved architecture, C1 integration and L2 continue unchanged.

### Decisions recorded
- **Philosophy:** "Reduce barriers to learning, not the expectations for learning", with the frameworks listed in that document.
- **Two textbook platforms, one library:**
  - LibreTexts 4e for high school; Manifold 4.2 for college. Both CC BY-NC-SA 4.0.
  - College readings continue, reinforced by the note cards.
  - ChatGPT produces the chapter and section crosswalk.
- **Integrated synthesis:** textbook, legacy (source only) and original content become guided note cards, with the original text one click away.
- **Note cards, visuals, narration, multilingual learners, labs and AI:** as in the instructional design document.
- **Extended Learning:** also for students preparing real occasions and for returning former students. It is available without finishing the core course.

### Conflicts and gaps found (nothing changed)
| # | Finding | Proposal |
| --- | --- | --- |
| 1 | Every reading link on the site (`BOOK` in `index.html`, unit readings, Today's "Read and watch") goes to LibreTexts for **both** pathways. College links to Manifold 4.2 don't exist yet. | Proposed refinement A: a `textbooks.json` registry and pathway-specific `readings`. Switching the existing unit reading links by pathway is a separate change for Mr. Bennett to approve after the crosswalk. |
| 2 | Version 4.1 numbering in `alignment.textbook`, `CONTENT_MAP.md`, `pacing.json` and `LICENSE-CONTENT.md` | Keep it as the alignment reference until the crosswalk. Then update the attribution and adaptation notice to name the editions actually used. ShareAlike is already met: the site's educational content is CC BY-NC-SA 4.0. |
| 3 | The schema has no reading roles (assigned versus optional), no "Explore the Textbook" links, no practical speaking challenge, no pronunciation or cognate fields, and no per-language image text | Proposed refinements A–D in `CONTENT_SCHEMA.md`, all optional and backward compatible. "Assigned" is only allowed where pacing already assigns the chapter, so no new reading requirements are possible. |
| 4 | "Saved student position" is listed as preserved, but L2 keeps the position in page memory only | Saved position arrives in L3 (`speakup-learn-v1`), as planned |
| 5 | Extended Learning for returning former students: the site's entrance asks for a pathway, and Today's Lesson asks for class periods | Enrichment lessons need only the pathway, never class periods (`EXTENDED_LEARNING.md`) |
| 6 | C1 uses no highlighted key ideas, few scaffolds beyond vocabulary frames, and no textbook links or speaking challenges | Reported to ChatGPT as an evaluation table in `C1_INTEGRATION_REVIEW.md`. Not changed. |

### Recommended next slice
**L3: interactive knowledge checks and saved progress.**
- **What it adds:**
  - answering checks with feedback and unlimited retries;
  - the saved card position and stage, so the place is kept across visits;
  - viewed, finished, attempted and correct records (`speakup-learn-v1`), with Back Up My Progress and the privacy audit.
- **Why next:** it completes the "preserve" list of guided navigation and is independent of the crosswalk.
- **After it:**
  - **L3.1 (small):** refinement A (textbook readings) once the crosswalk arrives;
  - **L3.2:** the three C1 diagrams once their maker is approved;
  - then L4 (narration player) and L5 (Guided Learning in Today's Lesson).

---

## 12. L2-design approval, decisions, and L3 (Nov 25, 2026)

### Decisions recorded
- **`INSTRUCTIONAL_DESIGN.md`** is approved as the central instructional design reference.
- **Refinements A–D approved as direction.** Implementing them is a later slice, not part of L3.
  - **A, readings:** LibreTexts for high school; Manifold 4.2 for college once the crosswalk is verified. High school readings are optional by default, but assigned readings must remain possible.
    - Assignment comes only from the authoritative pacing and assignment data.
    - An assigned reading applies to its scheduled meeting only, not to later reviews, and appears once per meeting even when several concepts cite the same chapter. It is shown near the beginning.
    - Optional links go in cards and the end panel.
  - **B, practice cards:** ungraded and skippable. No recording, response collection or mandatory timers.
  - **C, pronunciation and cognates:** optional, and reviewed before use.
  - **D, localized image files:** string paths stay valid; variants (including dark) are validated and filtered.
- **C1 diagrams:** Claude is authorized to draw the three original SVGs from ChatGPT's specifications. They stay draft.
- **Extended Learning approved:** both entry points (a Learning Labs card and "Finished early?" in Today's Lesson), always available, and no class period needed. It is built only in its own future slice.
  - Priority lessons: audience, purpose and occasion; introducing a speaker; toasts; presenting and accepting awards; graduation and farewell.
- **C1 stays draft.** ChatGPT will deliver C1.1, which will not use unvalidated fields.

### L3 built: answerable knowledge checks and the saved practice record
- **Checks:**
  - single-answer (radio buttons) and multiple-answer (checkboxes) in a labelled fieldset, with a "Check my answer" button;
  - feedback in a polite live region: Correct or Not yet, the chosen option's feedback, the explanation, an invitation to retry, and for multiple-answer checks "You chose N of the M correct answers";
  - unlimited retries; Continue always available;
  - an empty answer is not an attempt; "You answered this correctly before" on return.
- **Progress, `speakup-learn-v1`:**
  - one record per placement (`lesson@key`): card, viewed, finished, attempted, correct;
  - resumes at the saved card with a "Welcome back" note and "Start from the first card";
  - the end panel shows "Your practice record" in plain words, never as a grade, mastery, attendance or submission;
  - a review has its own record, and shows the first lesson's completion only as information.
- **Where it is saved:**
  - a student's browser;
  - the development preview's separate `slpreview:` storage.
- **Where it is never saved:** teacher view on the student site and lesson files opened from this computer keep practice in page memory only.
- **What is never stored:** chosen answers, typed text, names.
- **Back Up My Progress** includes the record and restores it.
- **Safety:** malformed, tampered or outdated data is ignored. A saved card that no longer exists, or a MAJOR curriculum version, starts the lesson again. Removed checks aren't counted, and earlier records are never erased.
- **A real bug the browser tests found:** a lesson could draw before the placement manifest loaded and record to the wrong placement. It now waits for the manifest.
- **Students on the student site** still see "Coming soon". Lessons reach students in Today's Lesson in L5, after approval.

### Recommended next slice: L3.1, schema refinements A–D and the C1 diagrams
The smallest useful slice, so ChatGPT can use the new fields in C1.1:

1. **Readings (A):**
   - **Registry:** `site/data/textbooks.json`, built from the crosswalk inventory (`docs/learn/crosswalk/`).
   - **Assigned readings are derived, never authored:**
     - the meeting's own pacing text (`Read Ch. N`) gives the chapter, for both pathways;
     - each pathway's edition gives the URL;
     - shown once per meeting near the start, and never on review placements.
   - **Lesson files only add optional section links:** lesson `readings` with `role: "explore"`, plus `readingIds` on cards.
   - **Rendering:** a folded "Explore the Textbook" (high school) or "Go deeper" (college) on cards and the end panel.
   - **College links:** the existing whole-chapter links move to Manifold 4.2 only after Mr. Bennett approves it.
2. **Practice cards (B):** `type: "practice"` (prompt, mode, minutes, frames, tips), with a "Skip for now" option, and no timers, recording or responses.
3. **Vocabulary (C):** `pronounce` and `cognate`, shown as a respelling and a "cognate" label, with the language help explaining cognates once.
4. **Localized images (D):** `src`/`dark` as `{ en, es }` objects. The validator checks every variant, and the production filter keeps or removes every variant with its lesson.
5. **The three C1 SVG diagrams:** language-independent shapes with bilingual captions where possible. `present: true` is set in the C1 files only through C1.1 or with ChatGPT's agreement, because those files are ChatGPT's.
6. **Tests:**
   - validator rules for every new field;
   - an assigned reading appears once per meeting and never on a review;
   - edition by pathway;
   - production filtering of image variants;
   - rendering in both languages, light and dark, 200% zoom and print.

## 13. L3 approved for development; L3.1 built (Nov 25, 2026)
### Decisions recorded
- **L3 is approved for continued development** (ChatGPT independently ran the 273 tests and the validator: 0 errors, 0 warnings). Development approval only: no production deployment and no curriculum approval.
- **College whole-chapter reading links move to OpenALG Manifold 4.2**; high school stays on LibreTexts 4e. Existing assignments are preserved; no assignment, grade or due date is created.
- **Refinements A–D and descriptive example labels** are approved for L3.1.
- **Claude draws the three C1 diagrams** as original SVGs (English and Spanish), and ChatGPT authorizes connecting them in the C1.1 image metadata: technical integration only, everything stays draft.

### L3.1 built
- **C1.1 integrated** by lesson id, and its objective checks merged by day (see the addendum in `C1_INTEGRATION_REVIEW.md`).
- **A. Readings:** `site/data/textbooks.json` (both editions, 15 verified chapters each); `bookChapter(n)` switches every whole-chapter link by pathway; assigned readings derived from pacing, once per meeting, never on reviews; optional `explore` readings on cards, the end panel and in print.
- **B. Practice cards:** ungraded, skippable, with no recording, responses or timers.
- **C. `pronounce` and `cognate`** on vocabulary, with a one-time cognate explanation.
- **D. Per-language image files,** chosen by the reader's language; every variant validated and filtered with its lesson.
- **Example labels** ("Effective use" / "Misuse"), on screen and in narration.
- **Three original diagrams,** generated by `tests/tools/learn-diagrams.mjs` and connected to their cards.
- **Examples:** `u6-schema-features.example.json` (every new field) and readings in the complete example. All 10 files: 0 errors, 0 warnings.
- **Tests:** 287 unit tests (273 kept, 14 added, 1 assertion updated with an explanation: the draft lessons' localized diagrams are left out of production). Browser: `learn_l31.py`, 43 checks, plus every earlier suite.
- **Unchanged:** L3 checks, retries, feedback, saved position, separate review records, local-only storage, backup and restore, revision handling, preview isolation, the production safeguard, pacing, grading and the student site (concept lessons still "Coming soon").

### Outstanding decisions
1. **Reading-check and practice-test section references** ("Section 13.2") use LibreTexts numbering and link to LibreTexts for both pathways. Keep them as they are, or map them to Manifold for college once ChatGPT verifies Manifold section numbers?
2. **Attribution notice.** `LICENSE-CONTENT.md` names Version 4.1, the edition the content was adapted from. Should it also name the two editions students are now sent to (LibreTexts 4e for high school, Manifold 4.2 for college)? Suggested wording, not applied: "Readings link to *Exploring Public Speaking* 4e (LibreTexts) for High School Speech and Version 4.2 (OpenALG Manifold) for College Public Speaking, both CC BY-NC-SA 4.0."
3. **The three diagrams and the C1.1 lessons** need Mr. Bennett's review (and a bilingual review of the Spanish files) before approval.
4. **The persuasive goals example on card c04** (concern 1 in the C1.1 addendum) is for ChatGPT to revise or keep.
5. **Manual VoiceOver test on a district MacBook** remains a release requirement (`docs/RELEASE_CHECKLIST.md`).

### Recommended next slice (taken): L4, the narration player (no audio)
- **Why now:** the narration architecture, ids, revisions and the 128-script inventory are ready, and L3.1 completes the card types the scripts read. A player can be built and fully tested with *missing* states before any recording exists.
- **Scope:** play, pause, replay and speed; never autoplay; one sound at a time; visible text and transcripts; the "Audio coming soon" and "being updated" states; keyboard and screen-reader support; teacher-only playback of unreviewed recordings; production filtering already in place.
- **Not in scope:** generating audio (L7, after Mr. Bennett approves scripts, voices and cost), Guided Learning (L5) and Extended Learning.
- **Alternative:** if student-facing value matters more than audio, start L5 (Guided Learning views of the day) instead. It doesn't depend on L4.

## 14. L3.1 approved for development; L4 built: the narration player (Nov 25, 2026)
### Decisions recorded
- **L3.1 is approved for continued development** (ChatGPT ran the 287 tests and the validator independently; the production filter left out the three draft lessons, their four placements, three objective-check days and six localized SVGs). Development approval only.
- **Textbooks:** reading-check and practice-test section links stay on LibreTexts until ChatGPT verifies the matching Manifold sections and their alignment with the questions; then college moves to Manifold 4.2. `LICENSE-CONTENT.md` now names both reading destinations, separately from the Version 4.1 adaptation source.
- **Diagrams:** retained (draft until instructor approval). The Spanish appeals diagram uses ChatGPT's wording, "Que un recurso persuasivo tenga un nombre no significa que sea eficaz o ético.", changed in its generator.
- **ChatGPT** will revise card c04's persuasive-goals examples, and add labels, pronunciation and cognates, practice and edition links, in the next curriculum package.
- **Cleanup item:** `index (14).html` on GitHub `dev` stays untouched until Mr. Bennett authorizes removal.

### L4 built
- **`site/js/narration.js`,** the only narration player: one reusable view (`SLNarration.html`) for every narration id, plus one shared audio element. Its states, options and rules are in `CONTENT_SCHEMA.md` ("The player").
- **In concept lessons** (teacher view and preview; students still see "Coming soon"): a card control under each card heading; "Say it" and "Listen" on vocabulary terms; "Listen" on check questions and, after answering, on explanations. Nothing appears where no recording is listed, so today's lessons look exactly as before (no recordings exist).
- **Safeguards kept:** missing, stale, unreviewed and approved-current stay distinct; a stale recording never plays; unreviewed plays only in teacher view and on the development preview; the production filter keeps only approved, current, reviewed recordings of approved content (tested again in L4).
- **Bugs found by the new browser tests and fixed:**
  - a pause right after Listen made the browser reject the play request (`AbortError`), which was shown as "couldn't load". Only `NotSupportedError` now counts as a failed file;
  - the button's accessible name stayed "Listen to this card" while it showed "Pause". Names now start with the visible word ("Pause (this card)");
  - a student's unavailable note carried `data-nr-state="unreviewed"` in its markup. Students now only ever get "missing" or "stale".
- **Tests:** 295 unit tests (287 kept, 8 added; 1 load-order assertion updated). Browser: `learn_l4.py`, 51 checks, using a generated test tone served only inside the test browser.

### Remaining decisions
1. **Unreviewed recordings on the development preview.** The approved design lets the preview play current-but-unreviewed recordings, so reviewers can listen there. The preview is public, so anyone with its address could hear them. Keep it, or limit unreviewed playback to teacher view (one-line change)?
2. **Pronunciation and mini buttons are 36 px tall** (card controls are 44 px). That meets WCAG 2.5.8 (24 px) and keeps term lists compact; raise them to 44 px if you prefer one size everywhere.
3. **Scripts, voices and cost (L7)** before any recording is made. 128 scripts are ready (`--scripts`).
4. The manual VoiceOver test on a district MacBook remains a release requirement; it now includes the player.

### Recommended next slice: L5, Guided Learning in Today's Lesson
- Bring approved concept lessons to students through the stage model (`SLLearn.core.stages`): one stage at a time, the agenda preview, the saved place, and the optional Full Lesson view.
- Reuse the L4 player for objectives, journal prompts, Stand & Share, agenda descriptions and assignments (their narration ids and scripts already exist).
- Add the checklist "Learn" task, the Lesson Manager list and the Quick Teach line.
- Nothing reaches students until Mr. Bennett approves the lessons; no recordings are needed to build or test it.

## 15. C1.2 integrated; classroom technology policy corrected (Nov 25, 2026)
- **C1.2** (ChatGPT) replaces the three lessons by id, unchanged, as drafts: a 2-minute partner practice card each, optional readings, English respellings, true cognates, example labels and the corrected persuasive-goals examples. Placements, objective checks, diagrams, pacing and grading are unchanged. Browser tests were updated for the new card counts and minutes, as the C1.2 README asked. Details and notes: `C1_INTEGRATION_REVIEW.md` (addendum).
- **Classroom technology policy** (Mr. Bennett): phones are surrendered at the school's security screening; earbuds put away unless an approved accommodation or teacher permission for an instructional activity (never music); computers instructional and closed during speeches unless an approved accommodation requires them. Corrections in the Respectful Audience Lab (including a mastery-check answer), the substitute-plan expectations, the Unit 1 substitute notes and a new Course Essentials "Purposeful use of technology" section; the narration player shows "Use earbuds with teacher permission." once per lesson. Record: `docs/CLASSROOM_TECHNOLOGY_POLICY.md`.
- **Flagged for review:** Beyond the Podium Episode 1 opens with a student holding a phone in class. No video or audio was changed or generated.
- **Still recommended next:** L5, Guided Learning in Today's Lesson (§14).

## 16. C1.2 decisions and L5 built: Guided Learning in Today's Lesson (Nov 25, 2026)
**Decisions applied** (Mr. Bennett, after ChatGPT's independent test of the C1.2 package: 306/306):
- Beyond the Podium Episode 1 keeps its video and media; his bilingual note is added to the technoference stage as a transfer question. The learning objectives are unchanged.
- The C1.2 estimates (21 / 26 minutes at w13d1) stay, provisionally, shown as estimates and never as timers. Pacing is unchanged.
- Unreviewed narration plays only on a local copy, never on a published site: teacher view and the public development preview are not a privacy boundary. Local review is kept. A test refuses a committed unreviewed recording, and both deploys run the tests first.
- Narration controls are at least 44 × 44 px, with visible focus. No ElevenLabs production, voices or full inventory generation.

**L5 built** (`SLGuided` in `js/learn.js`; `CONTENT_SCHEMA.md` "Guided Learning and Full Lesson view"):
- Guided Learning is the default in Today's Lesson; the existing page is kept as the Full Lesson view; both come from `viewDay`'s lesson model and `SLLearn.forMeeting` (no second scheduler; the 7 a.m. release, rotations, closures and extended lessons are unchanged).
- Stages in the approved order, each only when the meeting has data. The full agenda is open on the first step and available on every step, with activity types and estimates.
- One step at a time; Previous/Next, progress, a step list, return to the beginning, resume. Nothing is marked done or graded by moving; nothing waits for audio or a right answer.
- Journals stay handwritten, Stand & Share stays a partner conversation. Concepts use the note-card renderer; students see approved lessons only.
- Checklist: optional "Learn Today's Concept" tasks (practice records, not grades). Lesson Manager: a read-only Concept lessons tab with a timing flag. Quick Teach: the day's concepts.

**Reported, not invented:**
- **Activity types:** the lesson data has no activity types except speech days. Steps are typed from their kind (writing by hand, partner discussion, individual learning, speaking practice, formal presentations, independent practice); pacing agenda items are shown as written. *Teacher-led instruction* and *research and writing* aren't shown because no data says which items they are. Adding an optional `type` to agenda items (proposed) would let Mr. Bennett set them.
- **Timing flag:** provisional rule, known estimates over half the 90-minute block. No meeting is flagged today (w13d1: 32 high school / 37 college). Mr. Bennett may set another threshold.
- **C2.1** is not integrated; card c03's phone sentence conflicts with the policy (`C2_1_POLICY_REVIEW.md`).

**Still required before classroom release:** content approval (English and Spanish), a manual VoiceOver pass of a full Guided Learning day on a district MacBook, and production approval.

**Recommended next:** review L5 on a local copy and the preview; then integrate the corrected C2.1 package with its placement; then L6 (the visual and content review cycle). Extended Learning and L7 audio stay unapproved.

## 17. L5 accepted; L6 built: instructional review and classroom readiness (Nov 25, 2026)
**Decisions applied** (after ChatGPT's independent test of L5: 317/317):
- L5 accepted for continued development only. No classroom release or production deployment.
- **C2.1** (corrected, 0.1.1) and **C2.2** integrated as drafts; Mr. Bennett authorized the w01d1, w01d2 and w01d3 placements. Existing card ids, draft statuses, C1.2 content, pacing, the chapter assignment and the existing labs and activities are unchanged. The baseline tests affected by the additional lessons were updated transparently.
- **Timing:** the provisional flag stays, as an advisory planning indicator; known estimates are shown apart from activities without durations. Nothing is shortened, moved or removed automatically.
- **Activity types:** an optional classification per agenda item in the Lesson Manager (nine bilingual types), never inferred, shown in Guided Learning when set.
- **Guided Learning:** the objective is the focus of step 1; a compact, collapsible task summary from the same checklist data, one checklist per view, no automatic completion.

**L6 built:** the review workflow and thirteen areas (`docs/learn/review/README.md`), the Instructor Review Packet generated from the data (`tests/tools/review-packet.mjs`), an issues register (`docs/learn/review/issues.json`), the manual VoiceOver checklist (`docs/learn/review/VOICEOVER_CHECKLIST.md`) and the narration script and voice review workflow (`docs/learn/narration/REVIEW_WORKFLOW.md`). No audio, no new student features beyond the authorized refinements.

**Found and fixed:** the narration inventory tool read the placeholder examples when run without file names (50 wrong rows in the C1.2 inventory and ChatGPT's C2.2 snapshot). Fixed and tested.

**Release blockers:** Mr. Bennett's approval of each lesson, check and diagram; the manual VoiceOver test; production approval.

**Recommended next:** Mr. Bennett's review with the packet; ChatGPT's revisions from the review records; first approvals of one lesson end to end (English, Spanish, rights, VoiceOver) as the pattern for the rest. Extended Learning and L7 audio remain unapproved.

## 18. L6 accepted as the baseline; L6.1 refinements (Nov 25, 2026)
- **L6 accepted** for continued development (ChatGPT: 341/341, 13 files clean, production filtering passed). Not a classroom release or curriculum approval.
- **First week:** placements kept provisionally. Measured timing for all four combinations (`docs/learn/review/FIRST_WEEK_TIMING.md`): fall's "Getting started" class and week 1 both use w01d1; spring has no Getting started class, so its first class holds all three C2 concepts (35 / 41 known of 90). A lesson met again is now an optional review for students who finished it, with the same saved record and no second checklist task. No pacing changed.
- **Orientation objectives** for w01d1 proposed in the Lesson Manager (English from the brief, Spanish draft, two optional success criteria, revision effects), never applied or published automatically.
- **Terminology:** "profesor" and the shared guide (`docs/learn/TERMINOLOGY.md`); a report tool lists variants for authors; corrections for ChatGPT recorded (I-20).
- **Narration:** the repository inventory is authoritative; package snapshots retired; the placeholder-example regression test kept.
- **Review efficiency:** the Instructor Decision Summary (3 pages) beside the full packet; the VoiceOver checklist's section C fixed.
- **Scope:** no new major software phase; focus on curriculum integration, review and classroom readiness while ChatGPT completes Unit 1.
