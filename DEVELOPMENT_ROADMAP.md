# Speaking Lab 2.0 — Development Roadmap

Status as of Nov 25, 2026.
- All work is on branch `dev`. Nothing is deployed until the owner approves.
- Baseline before 2.0: tag `v1-live-2026-11-23`.
- **Feature development is paused after Slice 10 until the classroom pilot has been held.** The priorities now are instructional effectiveness, accessibility, reliability and classroom usability.

| Slice | Scope | Status |
| --- | --- | --- |
| 1 | Data files, journals, fail-closed college gate, tests | Approved |
| 2 | Page reads JSON, Central Time, schedule + journal engine | Approved |
| 3 | Entrance, six tiles, unit environments, Daily Learning Dashboard, archive | Approved |
| 4 | Release dates on the classic guide, teacher view, achievements, learning summary, content review | Approved |
| 5 | Teacher Lesson Manager, presentation mode, substitute and weekly plans, validated export/import | Approved |
| 6 | Beyond the Podium Episode 1 lab, Bridge Builder | Approved |
| 7 | AI Coaching Studio, assignment AI permissions, Independent Thinker, development preview build | Approved |
| 8 | Research & Academic Integrity Studio, APA Academy (college), ELD AI option | Approved |
| 9 | Classroom readiness: Episode 1 film, language support preferences, research settings, typed journal, college Unit 5, accessibility review | Approved |
| 10 | Integration and pilot readiness: 720p film copy, visual descriptions, Spanish captions (draft), Ad Detective mastery (separate `dev` branch) and Master Ad Detective, rubric mapping for teacher-verified badges, typed-journal notice, student experience review, teacher workflow test, pilot guide, questionnaire, readiness checklist | Approved (release candidate; production pending) |
| 11 | Navigation for a daily platform (Today's Lesson, My Course, Learning Labs, Resources, My Achievements; teacher tools apart) and the Instructor Playbook prototype for Unit 1: resource audit, ten planned-day plans, meeting plans for the real blocks, video guides, substitute and printable plans, formative resources, reusable schema | Built, awaiting review |

## Now: interactive curriculum integration
Mr. Bennett opened this phase on Nov 25, 2026, and lifted the feature pause for this work only. L0 (proposal and schema) is approved with refinements. L1 is approved for development. L2 is approved for development. L3 through L5 are approved for development. L6 is the development baseline; **L6.1 (first-week refinements, proposed orientation objectives, terminology, decision summary) is delivered for review**. No new major software phase while ChatGPT completes Unit 1 and later packages. Extended Learning is proposed (`docs/learn/EXTENDED_LEARNING.md`).

**Consolidated instructional design update (Nov 25):** recorded in `docs/learn/INSTRUCTIONAL_DESIGN.md`. It covers:
- the two textbook platforms (LibreTexts 4e for high school, Manifold 4.2 for college);
- the integrated synthesis; guided note cards; visual standards; narration priorities; multilingual learner support; Extended Learning.

**Completed, in review and future:**

| Done (dev) | In review | Proposed | Future |
| --- | --- | --- | --- |
| L0–L5, C1.2, C2.1 and C2.2 integration (drafts), classroom technology policy, instructional design | L6 review packet, VoiceOver checklist, narration review workflow; agenda activity types | — | Mr. Bennett's review and first approvals → VoiceOver test → classroom release decision → L7 audio and Extended Learning (each after approval) | See `docs/learn/ARCHITECTURE_PROPOSAL.md` §9 and `DEVELOPMENT_STATUS.md`.

## Now (Nov 28 priorities, Mr. Bennett)
1. **Character and voice approval** (G8 and G9).
2. **The Episode 1 opening and closing read-along pilot**, built from fixtures; it needs approved recordings.
3. **Unit 1 lesson closure:** Beyond the Lesson and Take It With You (I-68).
4. **The Canvas exit ticket (Before You Go) and the Your Voice Matters pilot** (I-69).
5. **Learning Insights accuracy and privacy improvements:** done for the prototype (I-67).

## Agreed future requirements (Nov 28): one ecosystem (not authorized for implementation)
Recorded in `docs/future/ECOSYSTEM_REQUIREMENTS.md`, with architectural considerations (§7). Nothing is built until the Module 1 acceptance review is complete and the next phase is authorized.
- **Four responsibilities:** Speaking Lab teaches; Google Workspace is where students create; Canvas is where they submit and are graded; Learning Insights improves instruction.
- **Canvas alignment:** module numbers, titles, colors and exact assignment names shared; **Unit → Module** in one future release (internal ids kept; no recorded audio is affected); direct assignment links, bilingual submission instructions, a practice Submission Lab.
- **Portfolio** "My Journey as a Communicator": one Google Doc, six Canvas checkpoints, no duplication of journals.
- **Learning Support Manager** and the **Adaptive Assignment Resource Library** (Standard / Scaffolded / Modified): reusable support bundles, never identities or IEP records in the repository; Canvas authoritative; codes are not authentication; language support stays independent.
- **Mission and measure:** a replicable educator framework after evaluation; **teacher time recovered** is a central success measure for every future feature.

## Long term: Teacher Studio Learning Insights (proposed Nov 28, after the current pilots)
Evidence of learning and students' own feedback ("Your Voice Matters") are used to improve instruction and the curriculum, never to rank students or teachers. It doesn't interrupt the Unit 1 audio, read-along and storytelling pilots.
- **Proposal and prototype:** `docs/insights/` and `tools/insights/learning-insights.html`, which uses fictional data.
- **Data:** comes from Canvas first, de-identified on the instructor's computer; nothing is collected on GitHub Pages.
- **Phases:** L0 is built for review; L1–L3 each need approval and L3 needs the district (`docs/c12/C12_ROADMAP.md` §9, Phase L). Issue I-67.

## Coming: C12, Learning Through the Art of Storytelling (directive pending)
Mr. Bennett announced on Nov 27, 2026 that the C12 directive will introduce Learning Through the Art of Storytelling. It will cover:
- recurring fictional student characters;
- conversational lesson introductions;
- SkillScore;
- lesson badges;
- cumulative unit assessments;
- continuous navigation;
- adaptive language scaffolding;
- a permanent character guide and visual representation standard.

**Nothing is built until the directive arrives.** Rules for when it does:
- **Two workstreams.** Artwork production and functional development are separate but coordinated workstreams, so neither delays the other. Outstanding artwork corrections (I-57, I-58) do not block C12 functional development.
- **What stays as it is:** the 406 Unit 1 recordings, curriculum content, instructional diagrams, credit records and automated safeguards.
- **Stable baseline:** `c10.8-baseline` (local tag on `1b9453c`).

## Next: review the refined Unit 1 prototype (Quick Teach, substitute plans, editing), then the classroom pilot
The Slice 11 navigation is approved for preview testing. Answer the Playbook's "Needs your confirmation" list.

## (earlier) Review the Unit 1 Instructor Playbook
Review the Unit 1 playbook (Lesson Manager → Playbook). Preview the videos and fill in the segments. Units 2–6 playbooks are written only after Unit 1 is approved, using `docs/playbook/LESSON_SCHEMA.md`.

## Classroom pilot (no new student features)
Follow `docs/pilot/PILOT_GUIDE.md` with one class, then fix what the pilot shows. After that, work through `docs/RELEASE_CHECKLIST.md` (the full list) before any production release.

## Decisions and dependencies still open
- **Content review:** "Speaking Lab Content Review (Slice 10)".
  - English objectives and all Spanish are draft.
  - 15 pacing lines need Spanish.
- **Beyond the Podium:**
  - The episode thumbnail and its description have not been supplied.
  - Review the Spanish captions and the visual descriptions.
  - A recorded audio-described version is optional (`docs/reviews/btp-audio-description.md`).
- **Ad Detective:**
  - Approve publishing its `dev` branch.
  - Optionally create `ad-detective-preview` (`docs/preview/ad-detective-preview.md`).
- **Teacher-verified badges:** the threshold and verification-route decisions are in `docs/proposals/teacher-verified-rubric-mapping.md`.
- **District checks:** laptop, network and screen reader (checklist sections 9–11).
- **Repo setting (recommended):** Settings → Environments → github-pages → Deployment branches = `main` only.

## Later (each needs separate approval, after the pilot)
- Beyond the Podium episodes after Episode 1, each approved separately. Each is a new `site/data/btp/episode-N.json` plus a studios entry. Do not produce Episode 2 without approval.
- A verification route for the communication badges (Canvas Outcomes, or Canvas Credentials if the district authorizes it).

## Integration points already in place
- `site/data/studios.json` lists each experience, its units and status. "Coming" items never link. `route` + `episode` open an in-site experience.
- `site/data/achievements.json` holds every badge.
  - Criteria types are documented in its `$comment`.
  - External sites are read only through a validated, versioned summary (Ad Detective: `addetective-mastery-v1`).
- `js/progress.js` and `js/achievements.js` read existing keys only. New sources add a `collect` field and a criterion type.

## After Slice 12 (needs approval)
- Listen to the sound library in place and mark it reviewed (`docs/SOUND_DESIGN.md`).
- Decide on the lab mastery proposals (`docs/proposals/lab-mastery-proposals.md`).
- Continue harmonizing legacy lab styling with the design system, one lab at a time.
- Approve the refined Unit 1 workflow and the unified application, then write the Unit 2–6 playbooks.
- Real teacher verification for communication badges (Canvas Outcomes exploration), so that gold celebrations can happen.


## Portable achievements (built on `dev`, needs review)
- Review the certificate and portfolio wording, the competency grouping and the Spanish (draft).
- Ask district technology / student-privacy leadership to review `docs/privacy/STUDENT_PRIVACY_AND_DATA_HANDLING.md`.
- Test printing on a school printer and Email to Myself on a district MacBook during the pilot.
- Approved (Nov 24) for development preview testing. Next milestone: hands-on preview testing and instructor approval of the unified application.

## Learning checklist and grading alignment (built on `dev`, needs review)
- Review the Unit 1 tasks and the proposed grading opportunities (`docs/checklist/UNIT1_ASSESSMENT_ALIGNMENT.md`). Approve, give points to, or leave each one; decide week 1.
- After Unit 1 approval, write checklist tasks with each later unit's playbook.

## Future accessibility work (needs approval)
- **Accessible certificate and portfolio exports.** Today's PDFs are page images, which screen readers cannot read. Options:
  - a text-based PDF with embedded fonts, real text and a reading order (tagged where feasible);
  - an accessible HTML export of the same content.
  - Either must keep the privacy rules: no metadata with names, generic filenames, generated locally.
