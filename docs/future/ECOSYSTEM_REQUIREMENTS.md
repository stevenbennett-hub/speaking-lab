# Future design requirements: one ecosystem (agreed Nov 28, 2026)

**Status: agreed requirements, not authorized for implementation.** Mr. Bennett and ChatGPT agreed these on Nov 28, 2026. Nothing here is built until the Module 1 acceptance review is complete and the next development phase is authorized. Current priorities are unchanged (§8).

**Guiding philosophy:** *One place to learn. One place to create. One place to submit. More time for human connection.*

## 1. Four complementary responsibilities

| System | Responsibility | Never |
| --- | --- | --- |
| **Speaking Lab** | Instruction, guided learning, practice, reflection | Collects submissions, grades, stores student work or identities |
| **Google Workspace** | Student project creation, research, organization (templates, portfolio) | Linked from the site except as a template "Make a copy" link |
| **Canvas** | Submission, assessment, grading, feedback; individually assigned requirements and rubrics | Replaced or mirrored by Speaking Lab |
| **Learning Insights** | Evidence-informed instructional improvement (instructor-only, de-identified) | Ranks students or teachers; runs on the public site |

### 1.1 Shared structure with Canvas
- Canvas and Speaking Lab share **module numbers, titles, colors and exact assignment names**.
- **Student-facing terminology changes from "Unit" to "Module"** in one future approved release. Internal identifiers stay unchanged.
- **Reuse the existing Google Docs and Slides templates** wherever possible.
- **Direct assignment links** to Canvas, **bilingual illustrated submission instructions**, and a practice **Submission Lab** that teaches students to attach, submit and verify their work in Canvas.

## 2. Semester-long learning portfolio: "My Journey as a Communicator"
- One editable Google Doc per student, from one template. Students document conceptual understanding, real-world applications and personal communication growth across the semester.
- **Six module checkpoints**, submitted through Canvas and reviewed in SpeedGrader. There is no weekly review of individual Google Docs.
- It does not duplicate the handwritten journals (daily, in class) and creates no new grading beyond the six checkpoints.

## 3. Individualized learning pathways: Learning Support Manager (educator-facing)
- The teacher configures reusable combinations of authorized instructional supports, accommodations and modifications.
- Generic **learning profile codes** activate appropriate nonconfidential supports across Speaking Lab:
  - chunked and simplified instructions;
  - expanded vocabulary support;
  - guided notes and sentence starters;
  - structured project checklists;
  - accessible multimedia resources;
  - appropriate prebuilt project templates.
- Language-support preferences stay **independent** of disability-related accommodations.
- Student-specific assignment requirements always follow approved educational plans and district procedures.

## 4. Adaptive assignment resource library
- Each major speech project and key assignment gets three versions, built on the existing Google templates:
  - **Standard:** the existing requirements.
  - **Scaffolded:** more guidance without lowering learning expectations.
  - **Modified:** individually authorized changes to learning expectations.
- When a learning profile is active, Speaking Lab recommends the appropriate template and instructions throughout the semester. The teacher can override individual assignment requirements.
- Visual quality is consistent across versions, with no stigmatizing labels in the student interface.
- Students keep their existing work when support preferences change.
- **Canvas remains the authority** for individually assigned requirements, submissions and rubrics.
- **Generic profile codes are not secure authentication.**
- **Never store student identities, IEP records or confidential assignment mappings in the public repository.**

## 5. Broader educational mission
After Speaking Lab is completed and evaluated:
- a replicable, research-informed, AI-assisted curriculum development framework that other educators can adapt;
- an educator toolkit, a comprehensive master prompt, an implementation methodology and professional development resources.

**Foundational principles:** pedagogy before technology; accessibility by design; educator professional judgment; open educational resources; continuous improvement; meaningful human relationships.

## 6. Teacher time recovered (a central success measure)
- Technology should reduce administrative and preparation burdens so educators can invest more in relationships with students and families.
- Every future feature is evaluated for student achievement, accessibility and engagement, **and for teacher workload and time recovered**.
- No feature that creates more work than it saves. AI empowers educators; it never replaces their professional judgment or human relationships.

## 7. Architectural considerations for current and future development (Claude, Nov 28)

### 7.1 Unit → Module terminology
- **Audio is not affected.** None of the 406 recorded Unit 1 narration clips, and none of the Unit 1 conversation lines (openings and closings, both languages), say "Unit" or "Unidad". Changing the visible term will not change any script revision, so no recording becomes stale and nothing needs re-recording. (One unrecorded narration script outside Unit 1 mentions "unit", about 300 characters.)
- **Where the word appears:**
  - 254 times in the classic page (`site/index.html`);
  - 142 times in the application scripts (`site/js/*.js`), including Lesson Manager, printed plans, calendar, checklist and certificates;
  - 83 times as "Unit N" or "Unidad N" in `site/data` (lessons, journals, studios, objectives).
  - No badge name contains it.
- **Keep:** internal identifiers. That means `units.json`, `#/unit/N` routes (old links must keep working), lesson ids `u1-…`, planned-day keys `wWWdD`, narration ids, `speakup-*` storage keys, exit-ticket ids and file names.
- **Recommended approach:** one visible-label layer (EN "Module", ES "Módulo", for Mr. Bennett's Spanish review; add it to `docs/learn/TERMINOLOGY.md`). Then one release changes every student-facing label at once, so students never see both terms, with a test that no student-facing "Unit"/"Unidad" remains. Optionally, `#/module/N` routes can be added as aliases.
- **Timing:** after the Module 1 acceptance review and before students use the site. It touches many reviewed strings, so the Spanish strings need review again.
- **Until then:** new student-facing text should avoid adding more hard-coded "Unit" labels where a neutral wording works. This is a guideline, not a scope change.

### 7.2 Canvas alignment and direct links
- **Single source:** `units.json` already holds each unit's title, short name and assignment names per pathway (`assign.hs.name`, …). The shared metadata (module number, title, color, exact Canvas assignment names) belongs there, never in a second list.
- **Exact names:** check them with a test against a teacher-exported list of Canvas assignment names (names only, no student data). Speaking Lab should never rename an assignment silently.
- **Links:** Canvas links depend on the course and section (course ids change every term). Store a course base address per term in `config.json`, and per-assignment ids entered by the teacher in the Lesson Manager. No Canvas API, tokens or accounts. If links are missing, the site shows the assignment name and "Open it in Canvas".
- **Preview:** the existing Canvas safeguard keeps blocking Canvas links in the public preview. This is intended, so no real graded work is reachable from it.
- **Submission Lab:** a simulation inside Speaking Lab (attach, submit, verify), never real Canvas.
  - Its illustrations should be drawn diagrams or screenshots of a fictional demo course: no real names, no real courses.
  - Canvas changes its interface, so screenshots need a review date.
  - It fits the existing Learning Labs pattern (practice, nothing graded).

### 7.3 Google templates and the portfolio
- **The pattern already exists.** The classic page links about 11 Google Slides templates as "Make a copy" (`/copy`) links. New templates (portfolio, project versions) should use the same pattern: a template link only, never a link to a student's own document.
- **Template ownership and sharing** must allow students in the district domain to make copies. This needs checking against KCKPS sharing settings before launch.
- **Portfolio checkpoint prompts** should come from existing lesson content (objectives, Take It With You), so they don't create new writing to maintain. Speaking Lab shows the checkpoint prompt and the template link, and stores nothing.

### 7.4 Learning Support Manager: privacy and stigma (the largest design risk)
- **The site is a public static site; settings live in the browser.**
  - A profile code entered on a shared district laptop persists there for the next student.
  - The code itself could reveal that a student has an accommodation.
  - So profile activation should be per session or easy to clear, and never shown to other students.
- **Universal design first:** most listed supports (chunking, vocabulary, sentence starters, checklists, accessible media) can be available to everyone as preferences, the way language support already works. A profile code then only changes defaults, which reduces both stigma and the need for codes.
- **Codes name support bundles, never disabilities or plans.** The bundle definitions can be public; which student uses which bundle lives only in district systems and Canvas.
- **Keep it independent from language support.** Language support already has its own setting (`speakup-support-level`, four levels) and tests that SkillScore and the Unit Review never read it. A support-profile setting needs its own key and the same independence test.
- **"Modified" expectations change what is assessed.** Speaking Lab should show a Modified template only when the teacher assigns it through Canvas (differentiated "Assign to"), never because of a code alone.

### 7.5 Adaptive library
- **Student-facing names should describe help, not level.** For example "with a planning guide" rather than "Scaffolded"; "Modified" never appears to students.
- **Retaining work is natural here.** Student work lives in their own Google Docs, so switching recommended templates never touches it. Any in-site drafts must not be keyed to the support profile.
- **Design load is the main cost.** Three versions × each major project × two languages × two pathways. Building Standard and Scaffolded first and Modified only on request saves teacher and design time (§6).

### 7.6 Teacher time recovered
- Add "teacher time" to the release checklist and to every future proposal: estimated minutes saved and added per week, honestly including setup and maintenance.
- Measure a baseline during the Module 1 pilot (self-reported preparation and administrative minutes), privately and only for Mr. Bennett.

### 7.7 Replicability (the broader mission)
- **Already reusable:** the course data lives in `site/data/` (schedule, pacing, units, lessons), and the working method lives in `CLAUDE.md`, the review gates, the privacy guards and the release checklist. These are the seeds of the toolkit and master prompt.
- **Still course-specific:** much content is still inside the classic page (`site/index.html`). Separating content from the engine would be required before another teacher could adapt it.
- **Rights before sharing:** licensing must be settled for each asset type before anything is shared as an open educational resource. That covers AI-generated artwork, ElevenLabs library voices (each voice's terms), character likenesses and third-party videos. See `LICENSE-CONTENT.md` and the rights rules.

## 8. Current production priorities (unchanged)
1. Complete Module 1 audio production.
2. Establish the online staging experience.
3. Conduct a complete instructional, accessibility and usability review.
4. Refine and approve Module 1.
5. Establish the approved model before expanding.

No scope expansion, credit spending, push, merge or publication without explicit authorization.
