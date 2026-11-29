# The Speaking Lab: project overview

A shared starting point for everyone working on the project: Mr. Bennett, ChatGPT, Claude and anyone producing media. Read this first, then `DEVELOPMENT_STATUS.md`. Updated Nov 25, 2026 (L2 + C1).

## Guiding philosophy
**Reduce barriers to learning, not the expectations for learning. Use technology to strengthen human communication, not replace it.**

The Speaking Lab is meant to work as:
- an interactive textbook and a guided daily instructional environment;
- a narrated, bilingual resource;
- a practice laboratory and a personal speech-preparation resource;
- a college-level academic environment and a lifelong communication resource.

The full instructional direction is in `docs/learn/INSTRUCTIONAL_DESIGN.md`.

## What it is
The Speaking Lab is the daily learning platform for:
- **High School Speech** at Wyandotte High School (Kansas City, Kansas Public Schools);
- **College Public Speaking**, a pathway that is off by default and unlocked by the instructor;
- **multilingual learners**, with full English and Spanish support.

Students open it every class to see Today's Lesson: objectives, the Daily Learning Journal and Stand & Share, the agenda, practice labs, and their checklist. They also use it to plan with the calendar and to practice in interactive labs and studios.

It **delivers educational content; it does not collect student information.** It has no accounts, no student database, no analytics or tracking, and no AI services. Progress stays in the student's own browser, and students can back it up to a file. Canvas remains the official gradebook and submission platform.

## Who does what
| Who | Role |
| --- | --- |
| **Steven Bennett** | Project director, educator and final decision-maker. Approves curriculum, Spanish, grading, schedules, media and every release. Nothing is approved on his behalf. |
| **ChatGPT** | Curriculum development, instructional design, assessment items, narration scripts, curriculum quality assurance. Delivers content as JSON files in the format of `CONTENT_SCHEMA.md`. |
| **Claude** | Software architecture, implementation, integration and technical testing. Delivers packages for the `dev` branch. |
| **ElevenLabs** | Prerecorded audio narration and media, produced only for approved scripts and committed as static files. |
| **GitHub** | `stevenbennett-hub/speaking-lab`, the central repository and source of truth. Work happens on `dev`; production deploys from `main` only, with Mr. Bennett's approval. |

## Course structure
- **Units:** six, over 16 weeks.
  1. Communication Process
  2. Audience, Research & Structure
  3. Informative (Heritage Month)
  4. How-To / Demonstration
  5. Narrative
  6. Persuasive
- **Lesson keys:** each week has 5 planned days, and each planned day is a lesson key (`w13d1`).
- **Class meetings:** students meet in 90-minute odd/even blocks. A schedule engine turns the KCKPS calendar, the pacing and classroom overrides into each group's class meetings.
- **Textbooks (one shared curriculum library):** *Exploring Public Speaking*, CC BY-NC-SA 4.0.
  - High school uses the **LibreTexts 4e** edition: selected, manageable readings, with the essential concepts inside The Speaking Lab.
  - College uses **OpenALG Manifold Version 4.2**: assigned academic readings continue, reinforced by the same note cards.
  - Existing references use Version 4.1 numbering. ChatGPT is producing a crosswalk across the editions.
  - Pathway-specific reading links are proposed in `CONTENT_SCHEMA.md`.

`CURRICULUM_MAP.md` lists every unit and planned day.

## How the software is built
- **The site:** static HTML, CSS and plain JavaScript in `site/`. It has no framework, no build step and no backend, and is hosted on GitHub Pages.
- **Data:** curriculum and schedule data live in `site/data/*.json`, separate from the code.
  - Adding or editing content means editing data files.
  - The Lesson Manager (teacher view) edits lessons, journals and schedule overrides as drafts, then exports changed files to commit.
- **Main areas:**
  - Today's Lesson, My Course and units;
  - Calendar and the learning checklists;
  - Learning Labs and studios (Beyond the Podium, AI Coaching Studio, Research Studio, Ad Detective);
  - My Achievements with certificates;
  - Resources;
  - the teacher Lesson Manager and Instructor Playbook (Quick Teach, substitute plans).
- **Tests:** `node --test tests/*.test.mjs` runs on every push and must pass before any deployment. Browser checks (Playwright), print checks and a privacy audit are run for each release package.
- **Architecture and rules for developers:** `CLAUDE.md`.

## The current phase: interactive curriculum integration
**The goal:** students experience each daily lesson one manageable step at a time:
1. objectives (and a quick objective check);
2. the handwritten journal;
3. Stand & Share;
4. the agenda;
5. **Learn Today's Concept**: short interactive cards with vocabulary, examples, knowledge checks and optional narration;
6. Apply Your Learning in existing labs;
7. reflection.

**How it fits the existing site:**
- Content is supplied as structured files (`CONTENT_SCHEMA.md`) and attached to planned days. The existing schedule decides when it appears.
- The pilot uses the persuasion topics.
- Plan and decisions: `docs/learn/ARCHITECTURE_PROPOSAL.md` (approved Nov 25, 2026; decisions in §9).
- Two views share one lesson model: **Guided Learning** (default, one stage at a time) and the optional **Full Lesson view**.
- **Integrated synthesis.** Open textbooks, the legacy curriculum (source material only) and original writing are combined into one guided experience, with the original text one click away ("Explore the Textbook", or assigned and optional readings for college).
- **Note cards, not slides.** The legacy PowerPoints are source material only. Concepts become original, guided digital note cards, one primary idea each, with vocabulary, examples and non-examples, optional visuals and narration, multilingual learner scaffolds, non-blocking checks and college extensions. Students never open a legacy presentation.
- **Visuals:** only when they help understanding (original SVG diagrams, AI-generated illustrations, licensed photographs). They carry bilingual alt text, work in light and dark, and have printable alternatives. Legacy images are never reused without permission.
- **Extended Learning** (optional, ungraded, self-paced, outside the calendar) will add enrichment such as Special Occasion & Real-World Speaking. It is proposed in `docs/learn/EXTENDED_LEARNING.md`.
- **Status:** L1 (data) is approved for development. L2 (the renderer, the printable version and the production safeguard) is in review. Curriculum Package C1 (three lessons) is integrated as drafts.

## Non-negotiables
- **Privacy:**
  - No accounts, registration, student IDs or email collection.
  - No analytics, advertising or cloud databases.
  - No API keys or tokens in the site, and no unauthorized Canvas integration.
  - Student names and reflections are never stored or sent anywhere.
- **Honesty:** never invent grading policies, due dates, point values, assessments, classroom expectations, historical facts, quotations, statistics or student stories. Never claim work was submitted, graded or verified.
- **Public is not private:** the repository and the development preview are public. Drafts hold nothing sensitive, and production deploys leave out unapproved content automatically.
- **Review:**
  - New content and Spanish stay draft until Mr. Bennett approves them.
  - The legacy curriculum is used as a guide only: original wording, with sources and licenses recorded.
- **Stability:** preserve existing navigation, pathways, the calendar and schedule rules, labs and saved progress. Keep every existing test.
- **Accessibility:**
  - Keyboard-accessible.
  - Readable in dark and light mode.
  - Captions and transcripts.
  - No autoplay.
  - Built for district-issued MacBooks.

## Key documents
| Document | Purpose |
| --- | --- |
| `PROJECT_OVERVIEW.md` | This overview |
| `DEVELOPMENT_STATUS.md` | What is built, what is in review, what is next, latest test results |
| `CONTENT_SCHEMA.md` | Concept lesson file format, with a complete example lesson |
| `CURRICULUM_MAP.md` | Units, planned days, concept lessons, legacy curriculum intake |
| `CHANGELOG.md` | What changed in each development package |
| `CONTENT_MAP.md` | Textbook chapters → site resources |
| `DEVELOPMENT_ROADMAP.md` | Slice history and the plan |
| `CLAUDE.md` | Technical rules for software work |
| `docs/learn/ARCHITECTURE_PROPOSAL.md` | The interactive curriculum architecture and its decisions |
| `docs/learn/INSTRUCTIONAL_DESIGN.md` | The instructional philosophy and decisions: textbooks, synthesis, note cards, visuals, narration, multilingual learners, labs, AI |
| `docs/learn/C1_INTEGRATION_REVIEW.md` | How Curriculum Package C1 was integrated, and content observations |
| `docs/learn/EXTENDED_LEARNING.md` | Proposal for optional enrichment lessons |
| `docs/RELEASE_CHECKLIST.md` | What must be true before a production release |
| `docs/privacy/` | The student privacy report and audit |
