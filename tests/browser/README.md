# Browser checks (local, not run in CI)

These scripts drive a real Chromium browser (Playwright) with a fixed Central Time clock. They complement the unit tests (`node --test tests/*.test.mjs`, which CI runs before any deploy). Run them before delivering a development package.

| Script | Checks | Server |
| --- | --- | --- |
| `learn_l1.py` | Concept-lesson data loading. Lesson keys from the lesson model for both groups and both semesters, draft visibility, C1 meetings in teacher view, broken files, Today's Lesson unchanged, network | starts its own |
| `learn_l2.py` | The concept renderer and printable version. Navigation, focus, keyboard, both pathways, both languages, light and dark, support levels, visuals, MacBook sizes and 200% zoom, print, every card of the C1 lessons, student access | starts its own |
| `learn_l3.py` | Answerable checks and the saved practice record: keyboard, feedback, retries, non-blocking, reload and resume, backup and restore, separate review records, malformed and outdated data, teacher and file isolation, Spanish, dark, MacBook sizes and 200% zoom | starts its own |
| `learn_l31.py` | L3.1: assigned readings from pacing (once per meeting, never on reviews, edition by pathway), optional readings, practice cards and Skip, pronunciation and cognates, example labels, the three diagrams in both languages, light, dark, print, MacBook sizes and 200% zoom, college chapter links (college turned on in the test browser only) | starts its own |
| `learn_l6.py` | L6 and C2.1/C2.2: agenda activity types (Lesson Manager → Guided Learning, both languages), the calmer first step, the task summary (one checklist per view, no auto-check, focus kept), the advisory timing display, the C2.1 and C2.2 lessons on w01d1–w01d3 (diagram in both languages, college, students see no drafts), 44 px controls at MacBook sizes and 200% zoom; L6.1: the fall week-1 repeat as optional review with one checklist task, and the proposed w01d1 objectives in the Lesson Manager | starts its own |
| `learn_l5.py` | L5 Guided Learning: default view and Full Lesson switch, stage order, agenda preview, step navigation, resume and return to the beginning, nonblocking objective checks, narration stops on step changes, both semesters, odd/even, both pathways, both languages, drafts hidden from students, speech day, Fall Break, extended lesson, checklist concept tasks, Lesson Manager concept list and timing, Quick Teach, teacher preview, keyboard, MacBook sizes and 200% zoom, print, no storage of answers | starts its own |
| `learn_l4.py` | L4 narration player: never autoplays, play/pause/resume/replay, speeds, transcript, card changes, one active source, other media, missing/stale/unreviewed/failed, check question and explanation, route, hidden tab and language changes, keyboard and focus, teacher notes, students, print, dark, MacBook sizes and 200% zoom. Uses a generated test tone served only in the test browser (nothing added to `site/`) | starts its own |
| `learn_c3.py` | C3 Unit 2 visuals: size and aspect ratio at MacBook size, English and Spanish, light and dark, 200% zoom, phone width and print; the Enlarge dialog (keyboard, Esc, Close, click outside, focus returns, arrow keys don't move cards behind it); each day's check in a shared class; one task per lesson; students see no drafts | starts its own |
| `learn_c9.py` | C9: every placed scene in English and Spanish (loads, declared size, proportions, never upscaled, hero first, small at 551 px, captions, no Enlarge), diagrams still enlarge, before/after screenshots against `0f7b626` for every unit and Extended Learning, representative light/dark screenshots, 200% zoom, print, Guided Learning, the student site and the production artifact (404), image transfer size | starts its own |
| `learn_c91.py` | C9.1: the five corrected Unit 1 infographics (per-language file, short alt, caption, Enlarge, folded text version, embedded photos paint) and the seven draft Unit 3 illustrations (hero first, captions on fictional history), English and Spanish, light and dark, 1440 × 900, 200% zoom, print and the production artifact (404) | starts its own |
| `learn_c102.py` | C10.2: daily-lesson narration in Guided Learning with a generated test tone (Listen beside each objective, no autoplay, pause and replay from the start, one recording at a time, stops on step and language change, Spanish ids, review steps narrate their own description), MacBook size and 200% zoom | starts its own |
| `learn_c8.py` | C8: the Extended Learning catalog for a first-time visitor (EN/ES, light/dark), every x- lesson's visuals with text, Enlarge on diagrams and comparisons, 200% zoom, print, the `<id>@extended` record, entry points, the student site and the production artifact (no drafts, direct link "Coming soon", 404), short-week fallbacks and recovery, the read-only Schedule Health report and the Lesson Manager fields | starts its own |
| `learn_c45.py` | C4–C7 and the C3 review: every Unit 3–6 diagram in English and Spanish (size, ratio, Enlarge by keyboard, Esc and focus), print of all 13 lessons, Guided Learning light and dark, the corrected Unit 2 outline diagram, day-specific Unit 2 checks in a shared class, a folded day, students see no drafts | starts its own |
| `class_meeting.py` | Nov 28 class meeting redesign: the sequence (journal → share → agenda → per-lesson goals, Check the Goal, cards → Apply → wrap-up), one navigation pair, the course map and its locks and drawer, the journal timer (start/pause/resume/reset/hide/extended time, persists, never advances), resume, arrow keys, scenario questions (nothing stored), SkillScore A–D and 80/90/100 milestones, Spanish, dark, 1440 × 900, 1280 × 800, phone and 200% zoom, reduced motion, students see no drafts | starts its own |
| `print_plans.py` | Quick Teach on one page and substitute plans on at most two, for every Unit 1 meeting | port 8768 |
| `rc2.cjs` | RC2: course welcome and video, Course Essentials, Wyandotte page, legacy links, lesson checklist access | port 8768 |
| `calendar.cjs` | Unified student calendar: views, filters, events, deadlines, preview, Spanish, accessibility | port 8768 |
| `checklist.cjs` | Daily and weekly learning checklists, grading checkpoint, backups | port 8768 |
| `slice12.py` | Slice 12 unified application: navigation, labs, resources, preferences, legacy links | port 8768 |
| `compare-baseline.py` | Calendar text against the pre-2.0 baseline (see its header) | its own instructions |

**How to run:**
```
python3 tests/browser/rangeserver.py site 8768 &          # static server with byte ranges (for video), serving site/
python3 tests/browser/learn_l1.py
python3 tests/browser/learn_l2.py [screenshot-folder]
python3 tests/browser/learn_l3.py [screenshot-folder]
python3 tests/browser/learn_l31.py [screenshot-folder]
python3 tests/browser/learn_l4.py [screenshot-folder]
python3 tests/browser/learn_l5.py [screenshot-folder]
python3 tests/browser/learn_l6.py [screenshot-folder]
python3 tests/browser/print_plans.py
node tests/browser/rc2.cjs [screenshot-folder]
node tests/browser/calendar.cjs [screenshot-folder]
node tests/browser/checklist.cjs [screenshot-folder]
python3 tests/browser/slice12.py
python3 tests/tools/privacy-audit.py http://localhost:8768/ [output-folder]
```

**Options and output:**
- To use another address, set `SL_BASE`, for example `SL_BASE=http://localhost:9000/index.html`.
- Screenshots go to the folder given, or a temporary folder if none is given.
- Each script prints PASS/FAIL lines and a total.
- The scripts use the public teacher-view code hash from `site/data/access.json` (a classroom deterrent, not a secret) and fictional data only.
