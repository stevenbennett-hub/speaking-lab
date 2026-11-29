# Curriculum map

**Status:** shared reference for curriculum work (ChatGPT) and software work (Claude), Nov 25, 2026.
- `site/data/units.json`, `pacing.json` and `lessons.json` remain the sources of truth.
- The Units and Planned days sections are generated from them (regenerate them with `node tests/tools/curriculum-map.cjs` rather than editing by hand).
- `CONTENT_MAP.md` is a different document: it maps the textbook chapters to the site's resources.

## How the course is organized
- **Lesson keys:** 16 instructional weeks × 5 planned days = 80 lesson keys (`w01d1` … `w16d5`). Every piece of daily content attaches to these keys, never to dates.
- **Class meetings:** classes meet in 90-minute odd/even blocks, so one class meeting usually covers one or two planned days.
  - The schedule engine works out dates for each class group and semester, with holidays, closures, short weeks, extended lessons and overrides.
  - Short weeks fold their planned days.
- **Two pathways:** High School Speech (default) and College Public Speaking. College is off by default and unlocked by Mr. Bennett. College wording appears in parentheses below.
- **Textbooks** (one shared library; both CC BY-NC-SA 4.0):
  - **High school:** *Exploring Public Speaking 4e*, LibreTexts (15 chapters plus an appendix; Chapter 15 is Special Occasion Speaking).
  - **College:** *Exploring Public Speaking*, OpenALG Manifold Version 4.2.
  - **Numbering:** chapter numbers in this map, `pacing.json` and `alignment.textbook` refer to Version 4.1. ChatGPT is reconciling sections across the editions (the crosswalk); don't assume numbers match.
  - **Links:** today's reading links point to LibreTexts for both pathways.
  - Reading assignments (`Read Ch. N` in pacing) are unchanged.
- **Every class:** a 10-minute handwritten Daily Learning Journal, then Stand and share with someone new (`journals.json`). Ten journals make one 100-point set.
- **Review status:** daily objectives in `lessons.json` are drafts awaiting Mr. Bennett's review, in English and Spanish. The Unit 1 Instructor Playbook is a draft prototype. Units 2–6 playbooks wait for Unit 1 approval.

## Concept lessons (Learn Today's Concept)
- **Format:** `CONTENT_SCHEMA.md`: guided digital note cards, one primary idea per card.
- **Placements:** in `site/data/learn/index.json`, with the keys approved on Nov 25, 2026.
- **Dates:** `node tests/tools/learn-validate.mjs --schedule`.
- **Curriculum Package C1.2** (ChatGPT, Nov 25; replaces C1.1 by lesson id) is integrated as **drafts**. It is hidden from students and left out of production until Mr. Bennett approves it. Once approved, lessons reach students in Today's Lesson through Guided Learning (L5) and the checklist's optional "Learn Today's Concept" task. **C2.1** (Respectful Classroom Communication, policy-corrected 0.1.1) and **C2.2** (Transactional Communication; Communication Barriers and Feedback) are integrated as drafts (L6), placed on w01d1, w01d2 and w01d3 with Mr. Bennett's authorization: `docs/learn/C2_1_POLICY_REVIEW.md` (addendum). Review: `docs/learn/review/`. Integration notes and content observations: `docs/learn/C1_INTEGRATION_REVIEW.md`.

| Lesson id | Topic | Placement(s) | Class dates 2026–27 (odd / even) | Cards HS / college · minutes | Status |
| --- | --- | --- | --- | --- | --- |
| `u1-respectful-audience` | Respectful Classroom Communication | w01d1, initial | fall Aug 17 / Aug 18; spring Jan 6 / Jan 5 (also the week-0 "Getting started" class: issue I-10) | 8 / 9 · 7 / 9 min | C2.1 draft (EN + ES) |
| `u1-transactional-communication` | Transactional Communication | w01d2, initial | fall Aug 17 / Aug 18; spring Jan 6 / Jan 5 | 9 / 10 · 9 / 11 min | C2.2 draft (EN + ES), model diagram |
| `u1-communication-barriers` | Communication Barriers and Feedback | w01d3, initial | fall Aug 19 / Aug 18; spring Jan 6 / Jan 5 | 7 / 8 · 7 / 9 min | C2.2 draft (EN + ES) |
| `u1-speech-anxiety` | Speech Anxiety and Confidence | w01d4, initial | fall Aug 19 / Aug 21; spring Jan 7 / Jan 8 | 8 / 9 · 8 / 10 min | C2.3 draft (EN + ES) |
| `u1-delivery-fundamentals` | Vocal and Nonverbal Delivery | w01d5, initial | fall Aug 20 / Aug 21; spring Jan 7 / Jan 8 | 8 / 9 · 9 / 11 min | C2.4 draft (EN + ES) |
| `u1-ethical-communication` | Ethics, Attribution and Responsible AI | w02d1, initial | fall Aug 24 / Aug 25; spring Jan 11 / Jan 12 | 9 / 10 · 10 / 13 min | C2.5 draft (EN + ES) |
| `u1-keyword-rehearsal` | Rehearsing from Keywords | w02d2, initial | same classes as w02d1 | 7 / 8 · 7 / 9 min | C2.6 draft (EN + ES) |
| `u6-understanding-persuasion` | Understanding Persuasion | w13d1, initial, 1st concept | fall Nov 9 / Nov 10; spring Apr 5 / Apr 6 | 8 / 9 · 9 / 11 min | C1.2 draft (EN + ES) |
| `u6-ethos-pathos-logos` | Ethos, Pathos and Logos | w13d1, initial, 2nd concept | same class as above | 10 / 11 · 12 / 15 min | C1.2 draft (EN + ES) |
| `u2-credible-sources` | Evaluating Credible Sources | w03d4, initial | fall Sep 2 / Sep 4; spring Jan 21 / Jan 22 | 9 / 10 · 12 / 15 min | C1.2 draft (EN + ES) |
| `u2-audience-analysis` | Audience Analysis and Adaptation | w03d1, initial | fall Aug 31 / Sep 1; spring Jan 20 / Jan 19 | 8 / 9 · 8 / 10 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-listening-peer-feedback` | Listening and Useful Peer Feedback | w03d2, initial | fall Aug 31 / Sep 1; spring Jan 20 / Jan 19 | 9 / 10 · 7 / 9 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-topic-and-purpose` | Choosing a Topic and Purpose | w03d3, initial | fall Sep 2 / Sep 1; spring Jan 20 / Jan 19 | 8 / 9 · 9 / 11 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-gale-search-strategies` | Finding Sources in Gale | w03d5, initial | fall Sep 3 / Sep 4; spring Jan 21 / Jan 22 | 9 / 10 · 7 / 9 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-reading-research-notes` | Reading Research and Taking Notes | w04d1, initial | fall Sep 10 / Sep 8; spring Jan 25 / Jan 26 | 9 / 10 · 8 / 11 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-apa-references` | Building APA 7 References | w04d2, initial | fall Sep 10 / Sep 8; spring Jan 25 / Jan 26 | 9 / 10 · 8 / 10 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-oral-citations` | Citing Sources Out Loud | w04d3, initial | fall Sep 10 / Sep 9; spring Jan 25 / Jan 27 | 8 / 9 · 7 / 9 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-thesis-organization` | Thesis and Speech Organization | w05d1, initial | fall Sep 14 / Sep 15; spring Feb 1 / Feb 2 | 9 / 10 · 9 / 12 min | C3 draft (EN + ES), 2 original diagrams |
| `u2-speech-outlines` | Preparation and Speaking Outlines | w05d2, initial | fall Sep 14 / Sep 15; spring Feb 1 / Feb 2 | 10 / 11 · 10 / 12 min | C3 draft (EN + ES), 3 original diagrams |
| `u2-supporting-evidence` | Supporting Main Points with Evidence | w05d3, initial | fall Sep 16 / Sep 15; spring Feb 3 / Feb 2 | 9 / 10 · 8 / 11 min | C3 draft (EN + ES), 2 original diagrams |
| `u3-informative-foundations` | Informative Speaking | w06d1, initial | see SCHEDULING_REVIEW.md | 8 / 10 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-speech-openings-closings` | Introductions, Transitions and Conclusions | w06d2, initial | see SCHEDULING_REVIEW.md | 9 / 12 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-roots-achievements` | Early Life, Roots and Achievements | w06d3, initial | see SCHEDULING_REVIEW.md | 7 / 9 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-challenges-legacy` | Challenges, Contributions and Legacy | w06d4, initial | see SCHEDULING_REVIEW.md | 8 / 10 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-true-stories` | True Stories That Teach | w06d5, initial | see SCHEDULING_REVIEW.md | 7 / 9 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-presentation-aids` | Presentation Aids That Teach | w07d1, initial | see SCHEDULING_REVIEW.md | 9 / 12 min | C4 draft (EN + ES), 2 original diagrams |
| `u3-rehearse-revise` | Rehearsal, Feedback and Revision | w07d3, initial | see SCHEDULING_REVIEW.md | 7 / 9 min | C4 draft (EN + ES), 2 original diagrams |
| `u4-delivery-methods` | Four Methods of Delivery | w09d1, initial | see SCHEDULING_REVIEW.md | 8 / 10 min | C5 draft (EN + ES), 2 original diagrams |
| `u4-concrete-directions` | Clear Language and Signposts | w09d2, initial | see SCHEDULING_REVIEW.md | 7 / 9 min | C5 draft (EN + ES), 2 original diagrams |
| `u4-plan-process` | Choose and Plan a Demonstration | w09d3, initial | see SCHEDULING_REVIEW.md | 9 / 11 min | C5 draft (EN + ES), 2 original diagrams |
| `u4-step-visuals` | Visuals for Step-by-Step Instruction | w09d4, initial | see SCHEDULING_REVIEW.md | 8 / 10 min | C5 draft (EN + ES), 2 original diagrams |
| `u4-props-and-speaking` | Speak While Using Props | w09d5, initial | see SCHEDULING_REVIEW.md | 7 / 9 min | C5 draft (EN + ES), 2 original diagrams |
| `u4-demo-rehearsal` | Timed Rehearsal and Backup Plans | w10d1, initial | see SCHEDULING_REVIEW.md | 8 / 10 min | C5 draft (EN + ES), 2 original diagrams |
| `u5-stories-attention` | Why stories hold attention | w11d1, initial | all groups | 8 / 10 min | C6 draft (EN + ES), 2 original diagrams |
| `u5-choose-story` | Choosing a true story | w11d2, initial | all groups | 8 / 10 min | C6 draft (EN + ES), 2 original diagrams |
| `u5-narrative-arc` | Building a narrative arc | w11d3, initial | all groups | 8 / 10 min | C6 draft (EN + ES), 2 original diagrams |
| `u5-vivid-details` | Bringing stories to life | w11d4, initial | all groups | 8 / 10 min | C6 draft (EN + ES), 2 original diagrams |
| `u5-narrative-rehearsal` | Rehearsing your narrative | w11d5, initial | all groups | 8 / 10 min | C6 draft (EN + ES), 2 original diagrams |
| `u6-debatable-question` | From a question to a position | w13d2, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-claim-arguments` | Building a thesis and arguments | w13d3, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-evidence-map` | Organizing evidence for persuasion | w13d5, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-sound-reasoning` | Sound reasoning and common fallacies | w14d1, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-fallacies-ads` | Spot and repair weak arguments | w14d2, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-persuasive-slides` | Slides that support an argument | w14d3, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-counterargument` | Counterarguments and respectful rebuttals | w14d4, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-persuasive-closing` | Conclusions and calls to action | w15d2, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u6-persuasive-rehearsal` | Rehearsing with evidence and feedback | w15d3, initial | all groups | 8 / 10 min | C7 draft (EN + ES), 2 original diagrams |
| `u2-credible-sources` | Credible Sources Review | w13d4, **review** (own progress record; review plan: 4 cards) | fall Nov 11 / Nov 13; spring Apr 8 / Apr 7 | 4 · 5 min | C1.2 draft |

**Unit 2 (C3, Nov 25):** ten draft lessons for w03d1–w05d3 (Credible Sources on w03d4 unchanged), placed as drafts for instructor review as Mr. Bennett directed; 21 original diagram designs by ChatGPT (42 English and Spanish SVGs, verified against `docs/learn/visuals/u2-visual-integrity.sha256`). Work days w04d4, w04d5, w05d4 and the w05d5 due day keep no concept lesson. Timing: `docs/learn/review/UNIT2_TIMING.md`.

**Units 3 and 4 (C4/C5, Nov 25):** thirteen draft lessons (w06d1–w07d3 and w09d1–w10d1) with 26 original diagram designs (52 SVGs; hashes in `docs/learn/visuals/`), placed as drafts as Mr. Bennett directed. Three fold for one group (I-34, `docs/learn/review/SCHEDULING_REVIEW.md`).

**Units 5 and 6 (C6/C7, Nov 25):** fourteen draft lessons (w11d1–w11d5; w13d2–w15d3) with 28 original diagram designs (56 SVGs), placed as drafts as Mr. Bennett directed; taught in every group. **47 draft concept lessons in all.**

**Extended Learning (C8, Nov 25):** five draft lessons in the area *Special Occasion & Real-World Speaking* (optional, independent of the calendar; no planned day, check or grade): `x-occasion-match` (12 / 15 min), `x-occasion-introduce` (12 / 15), `x-occasion-toast` (12 / 15), `x-occasion-awards` (15 / 18), `x-occasion-farewell` (12 / 15); 16 visual designs (27 SVGs: five language-neutral scenes, six annotated model speeches, five comparisons). **52 draft lessons in all** (47 core + 5 Extended Learning).

**Short-week fallbacks (C8, authorized):** u3-challenges-legacy and u3-true-stories → w07d1 for spring odd; u4-demo-rehearsal → w09d5 for fall odd high school (optional review only). Recovery: w04d4 and w04d5 → w05d4 for fall odd ("Also today").

**Objective checks** (draft): w11d1–w11d5 and w13d2–w15d3 (C6/C7, with college checks), w06d1–w07d3 and w09d1–w10d1 (C4/C5; rewritten in the C4/C5 review), w03d1, w03d2, w03d3, w03d5, w04d1, w04d2, w04d3, w05d1, w05d2, w05d3 (C3; rewritten in the C3 review from Mr. Bennett's directions), w01d4, w01d5, w02d1, w02d2 (Unit 1 completion; rewritten in C3 from Mr. Bennett's question directions), w01d2, w01d3 (C2.2), w03d4, w13d1 and w13d4 (C1.1; three options each), aligned with that day's `lessons.json` learning objective.

**First week:** the first class meeting combines planned days for most groups (fall even, both spring groups: w01d1–w01d3, three concepts, 23 / 29 min; fall odd: w01d1–w01d2). The pacing activities stay as they are: Chapter 1 section 1.3 reading, the model video and diagram labeling, the back-to-back drawing exercise and the Communication Model Lab. Measured for all four semester and group combinations in `docs/learn/review/FIRST_WEEK_TIMING.md`; in the fall the w01d1 lesson repeats in week 1 as an optional review. Proposed w01d1 orientation objectives await review in the Lesson Manager.

**Diagrams** (original SVGs drawn by Claude in L3.1, English and Spanish; connected to their cards; **draft**, awaiting review):

| Visual | Card | What it shows |
| --- | --- | --- |
| `persuasive-goals.{en,es}.svg` | `u6-understanding-persuasion/c04` | Three parallel goals joined by "or": reinforce a belief, change a belief, encourage action. Not a sequence. |
| `appeals-triangle.{en,es}.svg` | `u6-ethos-pathos-logos/c01` | Credibility (ethos), emotion (pathos) and reasoning (logos) as overlapping circles: one message can use more than one |
| `source-verification.{en,es}.svg` | `u2-credible-sources/c04` | Four numbered steps: identify → investigate elsewhere → trace the evidence → match the claim |

**Readings:** the lessons show the day's assigned reading from pacing (w13d1: Ch. 13, once, on the first concept), in the pathway's edition. Each C1.2 lesson adds one optional reading: LibreTexts 13.2, 13.4 and 5.3 (high school) and the Manifold chapter text (college).

**Practice (C1.2):** one 2-minute partner speaking challenge per lesson, before the lab card; ungraded and skippable. The w13d1 class has 21 (high school) or 26 (college) minutes of concept estimates, including 4 minutes of optional practice. Kept provisionally (Nov 25); shown as estimates. With the objective check and the 10-minute journal, the known estimates are 32 / 37 of 90 minutes (not flagged).

**Narration:** 132 English and Spanish scripts are inventoried (`docs/learn/narration/narration-inventory.csv`). No audio exists; nothing is recorded until scripts, languages, voices and costs are approved.

**Notes:**
- **Two concepts in one class.** In the 90-minute block, w13d1 shares a class with w13d2 (and, for fall even and spring odd, w13d3). Both persuasion concepts appear there, about 17 minutes in all for high school. Objective checks are limited to two per class.
- **Other Unit 6 topics** with draft source material in `src/content/modules.json`: `claims-evidence`, `persuasive-organization`, `monroe` (college), `fallacies` (w14d1–w14d2) and `ethical-persuasion`.

## Extended Learning (optional; proposed, not built)
- **What it is:** optional, ungraded, self-paced enrichment, independent of the six units and the semester calendar. It has no lesson keys and no unit 7.
- **Architecture:** `docs/learn/EXTENDED_LEARNING.md`.
- **First area, Special Occasion & Real-World Speaking** (ChatGPT's outline). Proposed mini-lessons:
  1. Match the occasion
  2. Introduce a speaker
  3. Give a toast
  4. Present an award
  5. Accept an award
  6. Give a tribute
  7. Graduation and farewell
  8. Make an announcement
  9. Professional occasions
- **Flow:** choose an occasion → learn its purpose → model and non-example → plan → rehearse aloud → reflect.
- **Practice:** scenarios are fictional, and no personal details are asked for.

## Legacy curriculum intake
The acquired legacy curriculum (PowerPoints, activities, worksheets, assessments, pacing guides) is **not** in this repository. The PowerPoints are **instructional source material only**: students are never asked to open them, slides are never recreated in the browser, and their images are replaced.

**Rules:**
- **Copyright.** Its text, images and questions are not copied into the site. ChatGPT writes original explanations, and lesson files record the sources they draw on.
- **Approval.** Any lesson marked `legacy-adapted` stays unapproved until Mr. Bennett confirms the rights.
- **Pacing.** Legacy pacing guides don't replace `pacing.json`. Proposed pacing changes go to Mr. Bennett as a separate list.

| Legacy item | Maps to | Decision |
| --- | --- | --- |
| *(to be filled in as ChatGPT reviews the materials)* | | |

## Units

| Unit | Title | Weeks | Textbook chapters | Labs | Summative assignment (HS / college) |
| --- | --- | --- | --- | --- | --- |
| 1 | Talk to Me: The Communication Process | 1–2 | 1, 3 | The Respectful Audience Lab; The Art of Listening; Communication Model Lab | Self-Introduction Speech / Personal Artifact Speech |
| 2 | Audience, Research & Structure | 3–5 | 2, 4, 5, 6, 7 | Research & Source Lab; Speech Outline Builder | Research & Outline Lab / Annotated Bibliography & Preparation Outline |
| 3 | Informative Speech: Heritage Month | 6–8 | 8, 9, 12 | Speech Outline Builder; Research & Source Lab; The Respectful Audience Lab | Heritage Month Speech / Heritage Month Speech |
| 4 | How-To / Demonstration Speech | 9–10 | 9, 10, 11 | Body Language Lab; Impromptu Speaking Challenge; Nonverbal Communication Lab; Speech Outline Builder; The Respectful Audience Lab | How-To Speech / Demonstration Speech |
| 5 | Narrative Speech: Tell Your Story | 11–12 | 7, 8, 10 | Story Builder; Speech Outline Builder; The Respectful Audience Lab | Narrative Speech: My True Story / Narrative Speech: A Personal Story with Purpose |
| 6 | Persuasive Speech | 13–16 | 13, 14 | Persuasion & Rhetoric Lab; Group Communication Lab; Research & Source Lab; The Respectful Audience Lab | ProCon Persuasive Speech / Community Action Speech |

## Planned days (from `pacing.json`)

### Unit 1: Talk to Me: The Communication Process

| Key | Planned day |
| --- | --- |
| w01d1 | Welcome, syllabus, and a tour of this site. Choose your course level. Name-game icebreaker. |
| w01d2 | Read Ch. 1. Section 1.3: the sender–receiver (transactional) model. Watch a communication-model video, then label the diagram: sender, receiver, message, channel, noise, feedback, context. |
| w01d3 | Model in action: back-to-back drawing. One partner describes a picture, the other draws it, first with no feedback, then with questions allowed. Name the noise you noticed. |
| w01d4 | Section 1.2: why nerves are normal; watch a speech-anxiety video. Introduce the Self-Introduction Speech and its rubric; choose your object. (college: Section 1.2: why nerves are normal; watch a speech-anxiety video. Introduce the Personal Artifact Speech and its rubric; choose your artifact.) |
| w01d5 | Vocabulary check on the communication process. Delivery basics: eye contact, voice, posture. Partner practice. |
| w02d1 | Read Ch. 3. Ethics, plagiarism, citing sources out loud, and the AI policy. Walk through the Academic Integrity slide. |
| w02d2 | Work day: finish slides and your note card. Rehearse with a partner. (college: Work day: finish slides. Key-word speaking outline due.) |
| w02d3 | SPEECH Self-introduction speeches. |
| w02d4 | SPEECH Self-introduction speeches. |
| w02d5 | SPEECH Finish speeches. Reflection: one strength and one goal. |

### Unit 2: Audience, Research & Structure

| Key | Planned day |
| --- | --- |
| w03d1 | Read Ch. 2. Audience analysis: who is in the room and what they already know. |
| w03d2 | Listening and peer feedback norms. Practice giving feedback on an example video. |
| w03d3 | Read Ch. 4. Choosing a topic. Brainstorm and sign up for your Heritage Month person (no repeats in a class). |
| w03d4 | Credible versus weak sources: sorting activity. |
| w03d5 | Gale orientation: logging in and searching for your person. |
| w04d1 | Read Ch. 5. Gale deep dive: reference entries, articles, and the Cite tool. (college: Read Ch. 5. Gale deep dive: the Peer-Reviewed filter, reading a scholarly article, and the Cite tool.) |
| w04d2 | APA 7 references. Practice with MyBib and Gale’s Cite tool. |
| w04d3 | Oral citations: saying a source out loud with its credentials. |
| w04d4 | Research work day. |
| w04d5 | Research work day. Source check with the teacher. (college: Research work day. Annotated bibliography check with the teacher.) |
| w05d1 | Read Ch. 6. Thesis statements, main points, and organizational patterns. |
| w05d2 | Preparation outlines versus speaking outlines. |
| w05d3 | Read Ch. 7. Using evidence: facts, examples, and testimony. |
| w05d4 | Outline work day. |
| w05d5 | Research & Outline Lab due. (college: Annotated Bibliography & Preparation Outline due.) |

### Unit 3: Informative Speech: Heritage Month

| Key | Planned day |
| --- | --- |
| w06d1 | Read Ch. 12. Informative speaking. Launch the Heritage Month speech (1st semester: Hispanic Heritage Month; 2nd semester: Black History Month). Watch an example. |
| w06d2 | Read Ch. 8. Introductions, conclusions, and transitions. Draft your hook. |
| w06d3 | Build slides: Early Life & Roots, Achievements. |
| w06d4 | Build slides: Challenges Overcome, Legacy. |
| w06d5 | Storytelling: watch “The Magical Science of Storytelling” and add a story to each main point. |
| w07d1 | Read Ch. 9. Presentation aids. Add and source a visual for each main point. |
| w07d2 | Work day: References slide. (college: Work day: References slides. Preparation outline due.) |
| w07d3 | Peer rehearsal round 1 with a timer. |
| w07d4 | Revise. Peer rehearsal round 2. |
| w07d5 | Final rehearsal. Academic Integrity slide check. |
| w08d1 | SPEECH Heritage Month speeches. |
| w08d2 | SPEECH Heritage Month speeches. |
| w08d3 | SPEECH Heritage Month speeches. |
| w08d4 | SPEECH Finish speeches and makeups. |
| w08d5 | Reflection and peer feedback. Celebrate the people we learned about. |

### Unit 4: How-To / Demonstration Speech

| Key | Planned day |
| --- | --- |
| w09d1 | Read Ch. 11. Methods of delivery and why we speak extemporaneously. Watch a demonstration example. |
| w09d2 | Read Ch. 10. Clear, concrete language and signposts. |
| w09d3 | Choose a process. Review prop rules. Plan your steps. |
| w09d4 | Build slides and take your step photos. |
| w09d5 | Practice with your props. |
| w10d1 | Full rehearsal with props and a timer. (college: Full rehearsal with props and a timer. Preparation outline due.) |
| w10d2 | SPEECH How-to / demonstration speeches. |
| w10d3 | SPEECH How-to / demonstration speeches. |
| w10d4 | SPEECH How-to / demonstration speeches. |
| w10d5 | SPEECH Finish speeches. Reflection. |

### Unit 5: Narrative Speech: Tell Your Story

| Key | Planned day |
| --- | --- |
| w11d1 | Watch “The Magical Science of Storytelling.” Why stories work. Read 7.2 (Narratives) and 8.2 (Anecdotes). |
| w11d2 | Choose your story in the Story Builder. Your story, your choice: pick one you are comfortable sharing. |
| w11d3 | Map your story arc: hook, setting, build-up, turning point, after, lesson. |
| w11d4 | Bring it to life: vivid details, show don’t tell. Tell your story to a partner. |
| w11d5 | Make your key-word card. Rehearse with a timer (3–5 minutes). |
| w12d1 | SPEECH Narrative speeches. |
| w12d2 | SPEECH Narrative speeches. |
| w12d3 | SPEECH Narrative speeches. |
| w12d4 | SPEECH Finish speeches and makeups. |
| w12d5 | Reflection and peer feedback. |

### Unit 6: Persuasive Speech

| Key | Planned day |
| --- | --- |
| w13d1 | Read Ch. 13. Ethos, pathos, and logos. Analyze a commercial. |
| w13d2 | Browse Britannica ProCon and choose your question. (college: Monroe’s Motivated Sequence. Watch the annotated example.) |
| w13d3 | Write your thesis and plan three arguments. (college: Choose a community problem and the decision-maker who can fix it.) |
| w13d4 | Research in Gale. |
| w13d5 | Research work day. (college: Research work day. Plan your local source or interview.) |
| w14d1 | Read Ch. 14. Logical reasoning and fallacies. |
| w14d2 | Fallacy hunt: find weak reasoning in ads and posts. |
| w14d3 | Build slides: introduction and arguments. (college: Build slides: attention, need, and satisfaction.) |
| w14d4 | Counterargument and rebuttal. (college: Answering the strongest objection.) |
| w14d5 | Research and slide work day. |
| w15d1 | Visuals and References slide. |
| w15d2 | Conclusion and clincher. (college: Visualization and action: your specific ask (who, what, by when).) |
| w15d3 | Peer rehearsal with a timer. |
| w15d4 | Revise. Academic Integrity slide check. |
| w15d5 | Final rehearsal. |
| w16d1 | SPEECH Persuasive speeches. |
| w16d2 | SPEECH Persuasive speeches. |
| w16d3 | SPEECH Persuasive speeches. |
| w16d4 | SPEECH Finish speeches and makeups. |
| w16d5 | Semester reflection. Course celebration. |

## Textbook crosswalk (ChatGPT; filed in `docs/learn/crosswalk/`, built into `site/data/textbooks.json` in L3.1)
- **Editions:** high school reads *Exploring Public Speaking* 4e on LibreTexts; college reads Version 4.2 on OpenALG Manifold (approved Nov 25, 2026). Chapter numbers 1–15 match; the whole-chapter links on the site follow the pathway.
- **Still to come from ChatGPT:** section-level mapping, including verified Manifold section numbers.
- **Assigned readings in pacing today:**
  - Unit 1: w01d2 Ch. 1 · w02d1 Ch. 3
  - Unit 2: w03d1 Ch. 2 · w03d3 Ch. 4 · w04d1 Ch. 5 · w05d1 Ch. 6 · w05d3 Ch. 7
  - Unit 3: w06d1 Ch. 12 · w06d2 Ch. 8 · w07d1 Ch. 9
  - Unit 4: w09d1 Ch. 11 · w09d2 Ch. 10
  - Unit 6: w13d1 Ch. 13 · w14d1 Ch. 14
- **Extended Learning source:** LibreTexts Chapter 15, Special Occasion Speaking.

| Reading or lesson | Version 4.1 | LibreTexts 4e (high school) | Manifold 4.2 (college) | Notes |
| --- | --- | --- | --- | --- |
| *(pending crosswalk)* | | | | |
