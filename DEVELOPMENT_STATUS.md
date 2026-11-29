# Development status

Updated Nov 25, 2026 (C9: first visual package; C8 Extended Learning before it). Keep this short and current. Update it at the end of every development package or curriculum hand-off.

## Where things stand
- **Production:** https://stevenbennett-hub.github.io/speaking-lab/, deployed from `main`.
  - None of the Speaking Lab 2.0 work is deployed.
  - Baseline tag: `v1-live-2026-11-23`. No production deployment is authorized.
- **Branch `dev`:** all 2.0 work.
  - Packages are uploaded by Mr. Bennett, because Claude's sessions have read-only access to GitHub.
  - Each package contains every commit since the last upload. A document can't contain its own commit's hash, so the newest commit is identified by name below and by hash in that package's `test-results.txt`.

| Local commit on `dev` | What it is |
| --- | --- |
| `b0db716`, `f7c2f99` | RC2: course welcome, Course Essentials, Wyandotte, legacy links; unified student calendar |
| `54cb378` | Interactive curriculum L0: architecture proposal, content schema, shared docs |
| `29a823a` | **Interactive curriculum L1**: schema refinements, validator, command-line tool, data loading (the reviewed L1 package) |
| `46251e1` | **L2**: renderer, printable version, production safeguard; Curriculum Package C1 integrated |
| `b6553d3` | Documentation only: instructional design, textbook platforms, proposed schema refinements A–D, C1 evaluation (approved for development) |
| `5c7e039` | **L3**: answerable knowledge checks and the saved practice record; crosswalk filed (approved for development) |
| `4cdc682` | **L3.1**: C1.1 integrated; textbook registry and college links to Manifold 4.2; refinements A–D and example labels; three original diagrams (approved for development) |
| `2f0a65d` | **L4**: the narration player; license notice names both reading editions; Spanish appeals diagram wording (approved for development) |
| `6f9ed81` | C1.2 integrated; classroom technology policy correction (accepted for development) |
| `d671e86` | **L5**: Guided Learning in Today's Lesson; checklist, Lesson Manager and Quick Teach integration; C1.2 decisions (accepted for development) |
| `52ba10b` | **L6** (development baseline, accepted Nov 25): C2.1 and C2.2 integrated (drafts, authorized placements); agenda activity types; advisory timing; calmer first step and Guided Learning task summary; instructor review packet, VoiceOver checklist, narration review workflow; narration inventory tool fix |
| `c5db942` | **L6.1** (development baseline, accepted Nov 25): first-week repeat as optional review; proposed w01d1 objectives in the Lesson Manager; terminology guide and report; decision summary; VoiceOver checklist fix |
| `45bf268` | **Unit 1 completion** (development baseline for C3): C2.3–C2.6 integrated (drafts); w01d1 orientation objectives applied; terminology corrections T-1–T-7; cognates; diagram labels; Unit 1 timing recalculated |
| `7ddfb38` | **C3** (accepted; baseline for C4/C5): ten Unit 2 lessons and 21 diagram designs integrated (drafts); Enlarge diagram; each day's check kept in shared classes; Speech Anxiety typo and four Unit 1 checks corrected; Unit 2 timing |
| `7f22e43` | **C4/C5** (baseline for C6/C7): Units 3 and 4 integrated (drafts); Unit 2 checks rewritten and college checks proposed; "teacher" and outline-diagram corrections; scheduling review; review documents with generated counts |
| `9f38eb1` | **C6/C7** (baseline for C8): Units 5 and 6 integrated (drafts; 47 lessons) |
| `0f7b626` | **C8** (baseline for C9): Extended Learning; Units 5–6 corrections; authorized decisions |
| *(newest)* "C9 …" | First visual package: 21 generated scenes placed (hero openings, small Unit 2 images), 8 held; renderer image refinements; placement and report tools |
| *(superseded)* "C8 …" | Extended Learning (5 draft lessons, catalog, production pruning); Units 5–6 explanations, titles and SVG metadata; authorized Spanish terms, college 4–6 min, short-week protection and the Schedule Health report |
| *(superseded)* "C6/C7 …" | Units 5 and 6 integrated (drafts; 47 lessons); Units 3–4 checks rewritten; college checks revised and w10d1 added; Units 3–6 visual refinements; terminology and scheduling-protection proposals |

## Built (on `dev`), awaiting review or preview testing
| Area | Status |
| --- | --- |
| Slices 1–10: data files, schedule engine, student dashboard, Lesson Manager, Beyond the Podium, AI Coaching Studio, Research Studio, readiness work | Approved; production approval pending |
| Slice 11: navigation; Unit 1 Instructor Playbook prototype | Navigation approved for preview testing; playbook in review |
| Slice 12: unified application; Quick Teach; substitute plans | Awaiting review |
| Portable achievements: certificates, portfolio, Back Up My Progress, privacy report | Review decisions applied |
| RC1: daily and weekly learning checklists; grading alignment | Awaiting decisions on proposed Unit 1 grading |
| RC2: course welcome, Course Essentials, History & Voices of Wyandotte, legacy links, unified student calendar | Awaiting hands-on testing |

## Current phase: interactive curriculum integration
The feature pause is lifted for this work only. Decisions: `docs/learn/ARCHITECTURE_PROPOSAL.md` §9 and §10.

| Step | Status |
| --- | --- |
| L0 · Architecture proposal and content schema | Approved with refinements |
| L1 · Validator, command-line tool, data loading | Approved for continued development (`29a823a`) |
| L2 · Concept renderer and printable version (teacher/preview only), production deploy safeguard | Approved for development (L2-design package) |
| C1 / C1.1 / C1.2 · Curriculum Packages (ChatGPT): three draft lessons, objective checks for w03d4, w13d1 and w13d4 | **C1.2 integrated by lesson id, as drafts** (addendum in `docs/learn/C1_INTEGRATION_REVIEW.md`). Awaiting Mr. Bennett's English, Spanish, rights and classroom-timing review. |
| Classroom technology policy correction (phones, earbuds, computers) | **Applied** (Nov 25): `docs/CLASSROOM_TECHNOLOGY_POLICY.md`. Beyond the Podium Episode 1: video kept, bilingual note added (Mr. Bennett's decision). |
| C2.1 · Respectful Classroom Communication (0.1.1) | **Integrated as a draft** (w01d1, authorized). Policy-consistent. |
| C2.2 · Transactional Communication; Communication Barriers and Feedback | **Integrated as drafts** (w01d2, w01d3, authorized), with the model diagram and two objective checks. |
| C2.3–C2.6 · Unit 1 completion: Speech Anxiety, Delivery Fundamentals, Ethical Communication, Keyword Rehearsal | **Integrated as drafts** (w01d4, w01d5, w02d1, w02d2, authorized), with four objective checks (rewritten in C3 from Mr. Bennett's directions). Unit 1 now has seven concept lessons. |
| C9 · Visual enhancement (first package): 21 of 29 new pictures placed, 8 held | **Integrated as drafts**; diagrams kept; reports in `docs/learn/C9_INTEGRATION_REVIEW.md` and `docs/learn/visuals/VISUAL_COVERAGE.md`. |
| C8 · Extended Learning: five lessons (27 SVGs), catalog, production pruning; C6/C7 review corrections; authorized decisions | **Integrated as drafts**; Extended Learning is optional, independent of the calendar, visible to students only once approved. |
| C6/C7 · Units 5 and 6: fourteen lessons, 28 diagram designs (56 SVGs), 25 checks | **Integrated as drafts** as directed; taught in every group. Proposals: terminology, scheduling protection. |
| C4/C5 · Units 3 and 4: thirteen lessons, 26 diagram designs (52 SVGs), thirteen checks | **Integrated as drafts** as directed; three placements fold for one group (I-34, `SCHEDULING_REVIEW.md`). |
| C3 · Unit 2: ten lessons (w03d1–w05d3), 21 original diagram designs (42 SVGs), ten objective checks | **Integrated as drafts** for instructor review (as directed). Visuals verified byte for byte; Enlarge dialog. Timing: `docs/learn/review/UNIT2_TIMING.md`. |
| L3 · Interactive knowledge checks and saved progress (`speakup-learn-v1`) | Approved for continued development (Nov 25) |
| L3.1 · Textbook registry and pathway links; refinements A–D (readings, practice cards, pronunciation and cognates, per-language images); example labels; three original diagrams | Approved for continued development (Nov 25) |
| L4 · Narration player (`js/narration.js`) | Approved for development. Unreviewed recordings now play on a local copy only; 44 px controls. No recordings exist; none generated. |
| L5 · Guided Learning (default) and Full Lesson view in Today's Lesson; checklist "Learn" task; Lesson Manager list; Quick Teach line | Accepted for continued development (Nov 25) |
| L6 · Instructional review and classroom readiness: review packet, VoiceOver checklist, narration review workflow; agenda activity types; Guided Learning refinements | **Accepted as the development baseline** (Nov 25) |
| L6.1 · First-week refinements, orientation objectives, terminology, decision summary | **Accepted** (Nov 25). No new major phase: curriculum integration and readiness only. |
| L7 · ElevenLabs narration | 132 scripts inventoried (`docs/learn/narration/`); needs separate approval |
| Extended Learning (Special Occasion & Real-World Speaking) | Architecture proposed (`docs/learn/EXTENDED_LEARNING.md`); not built |
| Instructional design update (two textbooks, synthesis, note cards, visuals) | Recorded (`docs/learn/INSTRUCTIONAL_DESIGN.md`). Refinements A–D built in L3.1. The section-level crosswalk is ChatGPT's next textbook deliverable. |

**Recommended next:** Mr. Bennett's review with the packet (`docs/learn/review/`), then the VoiceOver test; ChatGPT revisions from the review record; first approvals. See proposal §17.

## Open decisions and release blockers
**Release blockers (nothing reaches students until these are done):**
1. Mr. Bennett's approval of each concept lesson (English, Spanish, rights), each objective-check day and each diagram. All are drafts.
2. The manual VoiceOver test on a district MacBook (`docs/learn/review/VOICEOVER_CHECKLIST.md`).
3. Production approval and the merge to `main` (Mr. Bennett only).

**Decisions for Mr. Bennett** (primary resource: the Instructor Decision Summary; details in `docs/learn/review/issues.json`):
1. Replace or add: whether each Unit 1–4 concept lesson replaces the matching pacing explanation (I-27, I-29; `FIRST_WEEK_TIMING.md`, `UNIT2_TIMING.md`). College known time is 47 / 90 when w05d1–w05d3 share a class.
2. Folded days (I-34, `SCHEDULING_REVIEW.md`): three draft placements (spring odd w06d4, w06d5; fall odd HS w10d1) and the fall-odd research work days; choose a teacher-assigned review or authorize the small "short-week review" fallback.
3. Review the proposed college checks for w01d4, w02d2, w04d1 and w10d1 (I-33); authorize the terminology proposal (I-37, `TERMINOLOGY_PROPOSAL.md`) and the scheduling-protection proposal (I-34, I-42, `SCHEDULING_PROTECTION_PROPOSAL.md`); college narrative length 3–5 vs 4–6 (I-41).
4. Spring first-week pacing is kept provisionally (35 / 41 known of 90 on the first class).
5. Eye-contact wording against the rubrics (I-25: the rubric row names eye contact; the fair-scoring note says cultural differences are never penalized) and the AI wording on the ethics card (I-26).
6. Agenda activity types in the Lesson Manager where useful (I-08).
7. Narration scripts and voices (L7 needs separate approval; no audio).

**For ChatGPT:** Units 5–6 check explanations (I-38); Units 5–6 visual titles and empty boxes (I-40); Spanish terms once decided (I-37).

### Repository cleanup items (for review; nothing changed)
- `index (14).html` exists on GitHub `dev` but not in Claude's packages. Left untouched: it is not deleted or overwritten without Mr. Bennett's authorization.

### Earlier open decisions
- Proposed Unit 1 graded assignments; the week 1 exception; the Unit 1 reading-check date.
- More Wyandotte history, photographs or voices.
- Student-facing classroom rules (`playbook/classroom.json` is a draft).
- Syllabus grading text.
- Whether bookmarks should open app pages.
- Review of all draft Spanish.

## Constraints in force
- Nothing is deployed to production or merged into `main` without Mr. Bennett's approval.
- The production artifact never contains unapproved concept lessons, objective checks, recordings or lesson media (deploy safeguard).
- The public repository and the development preview are **not private storage**. Drafts must hold nothing sensitive.
- Units 2–6 Instructor Playbooks wait until Unit 1 is approved. No new grading from the pilot.
- No accounts, tracking, cloud data, API keys or live AI. Audio is static files only.
- Content and Spanish stay draft until reviewed. Claude doesn't rewrite approved or supplied instructional content; concerns go back to ChatGPT or Mr. Bennett.

## Latest test results (dev, C9, Nov 25, 2026)
| Check | Result |
| --- | --- |
| Unit and data tests | **387 / 387 pass** (384 + 3 in `learn-c9.test.mjs`). Baseline assertions updated transparently (CHANGELOG). |
| Concept lesson validator | 0 errors, 0 warnings in 59 files |
| Production filter | Verified: 52 draft lessons (their media and the 21 scenes included), 48 placements, 46 check days and the extended catalog left out |
| Browser: C9 · C8 · C4–C7 · C3 · L6 · L5 · L4 · L3.1 · L3 · L2 · L1 | 11/11 · 61/61 · 135/135 · 37/37 · 73/73 · 75/75 · 54/54 · 75/75 · 45/45 · 62/62 · 59/59 |
| Browser regression: RC2, calendar, checklist, Slice 12 · print · privacy | 51/51 · 31/31 · 27/27 · 61/61 · 24/24 · 60/60 |
| Manual VoiceOver on a district MacBook | **Not done** (release requirement) |

## Hand-off notes
- **For ChatGPT:**
  - Read `docs/learn/C1_INTEGRATION_REVIEW.md` for observations on C1.
  - New or revised lessons follow `CONTENT_SCHEMA.md`, including the note-card design and the visual standards.
  - Validate before delivery with `node tests/tools/learn-validate.mjs <files>`.
  - Teachers can preview a lesson file before integration: Teacher view → `#/concept` → "Preview a lesson file from this computer".
- **For Claude:**
  - Read `CLAUDE.md`, then this file.
  - Work on `dev` and keep every test; update assumptions transparently, never by deleting tests.
  - Commit new browser checks to `tests/browser/`.
  - Deliver a package plus test results.
