# Concept lesson content schema (Learn Today's Concept, schema 1)

**Status:** schema approved by Mr. Bennett on Nov 25, 2026, with refinements. Everything below is built and validated unless it is under "Proposed refinements" or "Extended Learning (proposed)". Instructional direction: `docs/learn/INSTRUCTIONAL_DESIGN.md`. L1 (validator, data loading) is approved for development. L2 adds the renderer and printable version for teacher view and preview, the image fields, the production safeguard, and the note-card design and visual standards below. Curriculum Package C1 (three draft lessons) is integrated. **L3** adds answerable knowledge checks and the saved practice record (`speakup-learn-v1`). **L4** adds the narration player (`js/narration.js`; no recordings exist yet). **L3.1** built refinements A–D (textbook readings by pathway, practice cards, pronunciation and cognates, per-language images) and descriptive example labels: the validator, renderer, printable version, narration scripts and production filter accept them, and Curriculum Package C1.1 is integrated. All of it is backward compatible: older lesson files stay valid unchanged. Nothing is approved for students.

**Who it's for:** whoever writes lesson content (ChatGPT, Mr. Bennett) and whoever builds the software (Claude). A new lesson is one JSON file plus one manifest line, with no website code changes. Before committing, check it with:

```
node tests/tools/learn-validate.mjs path/to/lesson.json
```

**Files to copy** (all in `docs/learn/examples/`, which is never deployed):
- `u6-understanding-persuasion.example.json`: a complete lesson, including `readings` (assigned entries that mirror the pacing, and an optional section link);
- `u6-schema-features.example.json` (L3.1): every new field in one short lesson: optional readings with card `readingIds`, a `practice` card, `pronounce`, `cognate`, a per-language image and example `label`s;
- `objective-checks.example.json`: objective checks;
- `narration.example.json`: the narration list.

All four pass the validator with no errors or warnings. Their instructional text is **TEMPORARY PLACEHOLDER**.

## Instructional design: guided digital note cards
- **Source material only.** The legacy public speaking PowerPoints are instructional source material only. Students are never asked to open a legacy presentation, and no slide deck is recreated or embedded in the browser.
- **Note cards.** Each concept becomes original, guided digital note cards. Each card carries **one primary idea**, with as many of these as the idea needs:
  - a concise heading and a short explanation;
  - highlighted key ideas (`**bold**`) and vocabulary with definitions;
  - worked examples and non-examples;
  - an optional diagram or image;
  - optional English and Spanish narration;
  - multilingual learner scaffolds;
  - a non-blocking knowledge check;
  - a college extension where appropriate.
- **A learning platform, not a slide viewer.** Cards appear one at a time with Back and Continue, progress and a printable alternative, never as slides with a "next slide" feel.

## Visual standards
- **Only when it helps.** Create a visual only when it meaningfully supports understanding. Never use decorative images to fill space, and don't require an image on every card.
- **Never reuse legacy images.** Legacy instructional images are replaced, and are never reproduced without permission confirmed by Mr. Bennett.
- **Allowed visuals:** original SVG diagrams; AI-generated educational illustrations; original or appropriately licensed photographs; accessible visual comparisons.
- **Every visual has** bilingual alt text, a credit and a license, and, when useful, a bilingual caption.
- **Text and meaning:** prefer labels in the caption or card text over text baked into the image, so they can be translated. Never use color alone to carry meaning. Don't show invented people as actual students.
- **Light and dark mode:** images sit on a light panel in dark mode so diagrams stay legible. An optional `dark` version can be supplied.
- **Sizing and print:** images scale to the card (responsive) and print at a sensible size. When an image is missing, the printed version gives its text description.
- **Enlarge (C3):** on screen, a `diagram` or `comparison` image fills the card's width (up to 62% of the window's height on a normal MacBook window, aspect ratio kept; no height cap when zoomed) and has an **Enlarge diagram** button that opens the same file in a dialog over the lesson (Esc, Close or a click outside returns to the same card; nothing is stored). Illustrations and photos have no button. Print never shows it.
- **Image fields** (all optional except as noted):
  - `kind`: `diagram` | `illustration` | `photo` | `comparison`;
  - `ai: true` for an AI-generated image (the `credit` must say so and name the tool);
  - `dark`: a dark-mode file in the same folder.
- **Where files go:** lesson images go in `media/learn/<lesson id>/`. A visual used by several lessons goes in `media/learn/shared/`.
- **Who makes them:** ChatGPT specifies the visuals during curriculum development. Files are added only when made and approved, with `present: true`.

## Ground rules for content authors
1. **Original words.**
   - Write original explanations and examples.
   - Never reproduce text, images or assessment questions from the acquired legacy curriculum without permission confirmed by Mr. Bennett.
   - Every source is listed with its license.
2. **No dates, no grades.**
   - Content files never contain dates, points, due dates or grading rules; the schedule decides when a lesson appears.
   - Knowledge checks are ungraded practice with feedback and unlimited retries. Continue is always available.
3. **Bilingual:** every student-facing string is `{ "en": "…", "es": "…" }`.
   - Spanish stays `draft` until Mr. Bennett reviews it.
   - Unwritten Spanish is `""`. That is allowed while the Spanish review is `draft`, and is never machine-translated silently.
4. **Short cards, one idea per card.**
   - Body text: about 40–90 words per card. The validator warns above 120.
   - Lesson length: **3–5 cards** are fine for a short concept or a review. **6–12 is a guideline, not a rule.** The minimum is 3 and the maximum 20; above 12 the validator warns.
5. **Don't repeat what lives elsewhere.**
   - `lessons.json` stays authoritative for the day's learning objective, language objective, success criteria and exit reflection.
   - `journals.json` holds the journal and Stand & Share prompts. `units.json` and the classic page hold assignments and rubrics.
   - A concept lesson's own `objectives` may be more specific, but must align with the day's objectives.
   - To change daily objectives, propose the change separately; Mr. Bennett makes it in the Lesson Manager.
6. **Never invent facts:** quotations, statistics, studies, historical claims, student stories or video timestamps. Invented examples are fine when they are clearly invented and never attributed to real people.
7. **Placeholder text** begins with `TEMPORARY PLACEHOLDER` (`MARCADOR TEMPORAL` in Spanish), and its `status` is `placeholder`. Placeholder content is never placed in `site/`; the validator and tests refuse it.
8. **No personal or sensitive information** in any content file: no names of real students, emails, phone numbers, addresses, IDs or local addresses. The validator refuses emails, phone numbers and local addresses.

## How content reaches students
| Step | Where | Who |
| --- | --- | --- |
| Lesson file | `site/data/learn/<id>.json` | ChatGPT writes; Claude integrates without rewriting (content issues are reported back) |
| Attachment to a planned day | `site/data/learn/index.json` (the manifest) | Mr. Bennett decides the lesson keys |
| Objective checks for a day | `site/data/learn/objective-checks.json` | ChatGPT writes against that day's `lessons.json` objectives |
| Recordings | `site/data/narration.json` + `site/media/narration/…` | Only after scripts and costs are approved |
| Approval | `status: "approved"`, both reviews `approved` | Mr. Bennett only |

Dates always come from the existing schedule engine:
- odd/even blocks and the Wednesday rotation;
- holidays, closures and short weeks;
- extended lessons and overrides;
- the 7:00 a.m. release.

## The manifest: `site/data/learn/index.json`
```json
{
  "schema": 1,
  "placements": [
    { "lesson": "u6-understanding-persuasion", "key": "w13d1", "kind": "initial", "order": 1, "awaiting": true },
    { "lesson": "u6-ethos-pathos-logos",       "key": "w13d1", "kind": "initial", "order": 2, "awaiting": true },
    { "lesson": "u2-credible-sources",         "key": "w03d4", "kind": "initial", "order": 1, "awaiting": true },
    { "lesson": "u2-credible-sources",         "key": "w13d4", "kind": "review",  "order": 1, "awaiting": true,
      "note": "Credible Sources Review, before Gale research in Unit 6" }
  ]
}
```
These are the approved placements, already in the repository. `awaiting: true` means the lesson file hasn't been delivered yet, so nothing appears. Remove it when the file is added.

| Field | Meaning |
| --- | --- |
| `lesson` | The lesson `id` (its file is `site/data/learn/<lesson>.json`) |
| `key` | A planned day (`wWWdD`), the same keys as `lessons.json`. A 90-minute class meeting usually covers 2–3 planned days; the schedule engine works out which. |
| `kind` | `initial` (the lesson is taught) or `review` (a scheduled review of a lesson taught earlier) |
| `order` | 1–9: the order of several concepts in the same meeting |
| `awaiting` | `true` until the lesson file exists |
| `note` | Optional, for teachers |

### Initial lessons, extended lessons and reviews
**A placement** is one lesson on one planned day, with the id `lesson@key` (e.g. `u2-credible-sources@w03d4`). Saved progress belongs to the placement, not to the lesson.

| Situation | What happens |
| --- | --- |
| **Initial lesson** | Shown in the meeting that contains its key. Students start at the first card. |
| **Extended lesson** (an `extend` override repeats a class) | The extended meeting has the same lesson keys, so it is the same placement. Students **resume** at their saved card. |
| **Review** (a `review` placement on a later key) | A **separate record**. It starts fresh, is never marked complete because of the earlier lesson, and the earlier completion stays in the history. The review may show "You finished this lesson on <date>" as information only. |

**What a review shows:** the lesson's `reviewPlan.cards` (a subset of its cards) with `reviewPlan.intro` and `reviewPlan.minutes`. Without a `reviewPlan`, a review shows the whole lesson again.

**A separate review lesson** is also possible: give it its own file and id, and an `initial` placement on the review day. Use this when the review needs different cards.

## Lesson file: top-level fields
| Field | Required | Meaning |
| --- | --- | --- |
| `schema` | yes | `1` |
| `id` | yes | `u<unit>-<topic>` (e.g. `u2-credible-sources`). Lowercase words and hyphens. Equals the file name. The unit is where the lesson is first taught. Never renamed after publishing, because saved progress uses it. |
| `version` | yes | `MAJOR.MINOR.PATCH`. PATCH = wording fixes; MINOR = cards added or changed; MAJOR = rebuilt (saved card positions reset). |
| `status` | yes | `placeholder` \| `draft` \| `approved`. Only Mr. Bennett sets `approved`. |
| `review` | yes | `{ "en": "draft"\|"approved", "es": "draft"\|"approved" }`: the language reviews |
| `updated` | yes | `YYYY-MM-DD` |
| `changes` | yes | `[{ version, date, by, note }]`, newest last. The last entry's version should equal `version`. |
| `authors` | yes | `[{ role, name }]`. Roles: `curriculum`, `translation`, `review`, `narration`. |
| `title`, `summary`, `essentialQuestion` | yes | `{en, es}` |
| `minutes` | yes | `{ "hs": 12, "col": 16 }`: estimated minutes per pathway. College includes the college-only cards, so `col` ≥ `hs`. |
| `path` | no | `all` (default), `hs` or `col`: who sees the lesson |
| `alignment` | yes | `{ unit, module, topic, textbook: [{ chapter, section }], related?: [lesson ids], standards?: [] }`. Textbook numbering is *Exploring Public Speaking*, Version 4.1: the curriculum-map alignment. Links students follow are in `readings`. |
| `objectives` | yes | `{ learn: {en, es}, lang: {en, es}, college?: {en, es} }`: the targets of these cards, aligned with (and possibly more specific than) the day's objectives. Shown on the intro card. |
| `vocabulary` | no | `[term]` |
| `sources` | yes | `[source]`, including original writing |
| `cards` | yes | `[card]` in order |
| `apply` | no | `[link]`: Apply Your Learning suggestions, added to the day's `lessons.json` activities |
| `readings` | no | `[reading]` (L3.1): textbook sections for each pathway's edition. See "Textbook readings by pathway". |
| `reviewPlan` | no | `{ cards: [card ids], intro: {en, es}, minutes: { hs, col } }`: what a review placement shows |

### Vocabulary term
`{ id, term: {en, es}, def: {en, es}, example?: {en, es}, pronounce?: {en?, es?}, cognate?: true, glossary?: <id in src/content/glossary.json>, narration?: {en, es} }`
- **`pronounce`** (L3.1, optional): a plain respelling such as `"per-SWAY-zhun"`, for either or both languages; at most 40 characters. Shown as "Say it:" beside the term in the reader's language. Pronunciation audio has its own narration id (`pron:<lesson>:<term>`) and is not part of L3.1.
- **`cognate`** (L3.1, optional): `true` marks an English–Spanish cognate (persuasion / persuasión). The term gets a "Cognate" label, and the card explains cognates once, in words: "Cognates look and mean almost the same in English and Spanish… Use them to connect new words to words you know." Mark only true cognates (similar form *and* meaning).

### Source
| Field | Meaning |
| --- | --- |
| `id` | Short id cards refer to (`s1`) |
| `type` | `original` (written for The Speaking Lab), `textbook` (the course OER textbook), `oer` (another openly licensed resource), `licensed` (used with permission), `legacy-adapted` (adapted from the acquired legacy curriculum) |
| `title`, `author`, `publisher`, `url` (https), `licenseUrl`, `accessed`, `notes` | As available |
| `license` | `original` \| `public domain` \| `permission` \| `CC0 1.0` \| a Creative Commons code (`CC BY 4.0`, `CC BY-NC-SA 4.0`, …) \| **`pending`** (permission not yet confirmed) |
| `use` | `written`, `aligned` (the source's ideas in original words), `adapted`, `quoted` (short, marked quotation) |
| `rightsConfirmed` | Required (`true`/`false`) for `legacy-adapted`, `licensed`, `permission` and `pending`. Only Mr. Bennett sets `true`. |

**Unconfirmed permissions:**
- *Allowed in drafts.* A source with `license: "pending"`, or a `legacy-adapted`/`licensed` source with `rightsConfirmed: false`, may appear in a draft lesson. The validator warns: "unconfirmed rights: fine for draft review, blocked from approval".
- *Blocked from approval.* An `approved` lesson is refused until every such source has its real license recorded and `rightsConfirmed: true`. `pending` can never be combined with `rightsConfirmed: true`.

## Cards
Every card has these fields:

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | `c01`, `c02`, … unique in the lesson. Never renumber published cards. |
| `type` | yes | `intro`, `concept`, `vocabulary`, `example`, `check`, `takeaways`, `lab`, `practice` (L3.1) |
| `heading` | yes | `{en, es}`, short (about 8 words) |
| `sourceIds` | yes | The sources this card uses. **Every card, including lab cards** (use the original-writing source for your own link text). |
| `body` | intro, concept | `{ en: [paragraph, …], es: [paragraph, …] }`. Plain text; `**bold**` is the only formatting. No HTML. |
| `list` | no | `{ en: [item], es: [item] }` with the same number of items in each language |
| `image` | no | `{ src: "media/learn/<id>/<name>.svg\|webp\|png\|jpg" (or media/learn/shared/…), present, alt: {en, es}, caption?, credit, license, sourceId?, kind?, ai?, dark? }`. `present` must match the file(s); alt text is required. For a visual with words, `src` (and `dark`) may be `{ "en": "…", "es": "…" }` (L3.1, below). C9: `layout` (hero/inline), `size: "small"`, `width`/`height`. C9.1: `text: {en, es}`, the full text of an infographic, shown folded under the figure as "Text version of this graphic" (keep `alt` short); never narrated, not printed. See Visual standards. |
| `readingIds` | no | (L3.1) ids of `explore` readings to offer, folded, on this card |
| `mll` | no | Multilingual learner scaffolds: `{ frames?: {en: [], es: []}, tip?: {en, es}, terms?: [vocabulary ids], visual?: {en, es} }`. Shown by the student's language-support preference (guided, supported, independent). |
| `path` | no | `all` (default), `hs` or `col`. `col` = a college extension card. |
| `minutes` | no | This card's estimate, if it differs from an even share |
| `narration` | no | `{en, es}`: what the recording says, when it should differ from the default script (see Narration) |

### Card types
| `type` | Extra fields | Shows |
| --- | --- | --- |
| `intro` | `body` | The essential question and the lesson objectives (added automatically), then the body |
| `concept` | `body`, optional `list`, `image` | One idea |
| `vocabulary` | `terms` (1–4 vocabulary ids) | Term, definition, example; "Say it" (pronunciation) and "Listen" (definition) buttons when recorded (L4) |
| `example` | `examples`: 1–4 of `{ kind: "example"\|"nonExample", text, why, label? }` | Labeled "Example" (✓) / "Not an example" (✗) in words and icons, with the reason. An optional `label: {en, es}` (L3.1, 2–4 words) replaces the default words: "Effective use" / "Misuse", "Strong reasoning" / "Weak reasoning", "Appropriate" / "Inappropriate". `kind` still sets the icon and border. |
| `check` | `check` (below) | A knowledge check |
| `takeaways` | `points: {en: [], es: []}` (2–5) | Key takeaways |
| `lab` | `links`: 1–4 links | Apply Your Learning buttons |
| `practice` | `prompt`, `mode`, `minutes`, optional `frames`, `tips` | (L3.1) A short speaking activity with people, with "Skip for now". See below. |

### Knowledge check (card `check`, and objective checks)
```text
{ id: short id, unique in the file
  kind: "single" (exactly one correct option) | "multi" (at least one correct option)
  prompt: {en, es}
  options: 2–5 × { id, text: {en, es}, correct: true|false, feedback: {en, es} }
  explanation: {en, es}            shown after any answer
  narration?: {en, es} }           optional recording script for the question
```
- **Feedback:** every option has its own constructive feedback. Wrong-answer feedback helps the student think ("Not yet. They already agree. What is missing?").
- **Retries:** unlimited and without penalty. A later wrong retry never removes an earlier correct answer.
- **Never a gate:** Continue is always available.

### Link (lab cards and `apply`)
Exactly one of the following, plus a required `why: {en, es}`:
- `{ "lab": "<id>" }`: a lab in `units.json` (`plab`, `rlab`, `obuild`, `glab`, `audlab`, `listenlab`, `storylab`, `implab`, `nvclab`, `nvlab`, `mlab`);
- `{ "studio": "<id>" }`: an experience in `studios.json` (`ad-detective`, `beyond-the-podium-ep1`, `research-studio`, `ai-coach`, `apa-academy`). It links only when available and its unit is open;
- `{ "route": "#/…" }`: one of the student routes the validator knows, e.g. `#/research/sources` or `#/ai/factcheck`. The list is in `ROUTES`, `site/js/learn.js`.

## Objective checks: `site/data/learn/objective-checks.json`
Objective checks are the quick questions **before the journal** that confirm students understand today's goal.
- **They belong to the day, not the concept.** They are keyed by lesson key, so they match that day's `lessons.json` objectives. Two concepts in one meeting never produce duplicate checks.
- **Format:**
```text
{ "schema": 1,
  "days": { "w13d1": {
      "status": "draft", "review": { "en": "draft", "es": "draft" },
      "objectivesRev": "e5509a11",          the revision of the day's English objectives the checks were written for
      "checks": [ 1 or 2 checks, each with "aligns": "learn" | "lang" | "col" ] } } }
```
- **`aligns`** says which objective of the day the check is about. `col` is allowed only when the day has a college objective, and it is used on the college pathway.
- **`objectivesRev`:** print it with `node tests/tools/learn-validate.mjs --rev w13d1`.
  - If someone later edits that day's objectives, the revision no longer matches. The checks are then hidden from students and the validator flags them, until the checks are re-checked and the new revision recorded.
- **Per meeting:** at most two checks are shown, about two minutes in all.
  - One check comes from each planned day first, then a second from the first day if there's room.
  - The same question is never asked twice.

## L3.1 refinements (built; backward compatible)
Approved as direction on Nov 25, 2026 and built in L3.1. Lessons without these fields render exactly as before. Validated examples: `docs/learn/examples/u6-schema-features.example.json` (every field) and `u6-understanding-persuasion.example.json` (assigned readings).

### A. Textbook readings by pathway
**The editions** (approved by Mr. Bennett: college whole-chapter links move to Manifold 4.2; high school stays on LibreTexts):

| Pathway | Edition id | Edition | Site |
| --- | --- | --- | --- |
| High school | `libretexts-4e` | *Exploring Public Speaking* 4e (LibreTexts) | `socialsci.libretexts.org` |
| College | `manifold-4.2` | *Exploring Public Speaking*, Version 4.2 (OpenALG Manifold) | `alg.manifoldapp.org` |

Both are CC BY-NC-SA 4.0. Chapter numbers 1–15 are the same in both (`docs/learn/crosswalk/chapter-crosswalk.csv`); a few chapter titles differ (Ch. 5, 7, 8).

**1. The registry: `site/data/textbooks.json`.** Editions, licenses and the 15 verified chapter links for each edition, written once:
```text
{ "schema": 1,
  "editions": [ { id, pathways: ["hs"] | ["col"], title: {en, es}, url, host, attribution, license, licenseUrl } ],
  "chapters": { "1": { "libretexts-4e": { title, url }, "manifold-4.2": { title, url } }, … "15": … } }
```
- The site loads it with the other data files.
- **Whole-chapter links across the site follow the pathway** through `bookChapter(n)` (`index.html`): the unit Read panel, Resources → Textbook, the learning checklist, the Instructor Playbook and the student unit page. College gets Manifold 4.2; high school keeps the same LibreTexts links as before.
- **Unchanged:** section-specific lab links (LibreTexts) and the "Section 13.2" references in reading checks and practice tests (they cite LibreTexts section numbers).

**2. Assigned readings come only from the pacing.**
- The pacing text of a planned day assigns chapters (`"Read Ch. 13."`, `"Read Ch. 12 and Ch. 8."`). The site reads them from `data/pacing.json`; nothing else assigns a reading.
- **Once per class meeting.** A meeting's chapters are listed once, even when two planned days or two concept lessons fall in it. When two concept lessons share a day, only the first (by `order`) shows the day's assignment.
- **Never on a review.** A review placement never shows a reading as newly assigned.
- **Where it shows:** "Assigned reading for this class" near the start of the lesson, in the pathway's edition, with "From the course pacing. This lesson doesn't add readings." It is at the top of the printable version too.
- The current pacing assigns: w01d2 Ch. 1, w02d1 Ch. 3, w03d1 Ch. 2, w03d3 Ch. 4, w04d1 Ch. 5, w05d1 Ch. 6, w05d3 Ch. 7, w06d1 Ch. 12, w06d2 Ch. 8, w07d1 Ch. 9, w09d1 Ch. 11, w09d2 Ch. 10, w13d1 Ch. 13, w14d1 Ch. 14 (both pathways). L3.1 changes none of these.

**3. A lesson's optional `readings`:**
```text
readings: [{ id: "r1"                          short id, unique in the lesson
             edition: "libretexts-4e" | "manifold-4.2"
             path: "hs" | "col"                must be the edition's pathway
             role: "explore"                   optional: "Explore the Textbook" (high school) / "Go deeper" (college)
                 | "assigned"                  only to mirror a chapter the pacing already assigns (see below)
             chapter: 1–15
             section?: "13.2"                  must be in that chapter; leave out when the edition's section number isn't verified
             title: {en, es}
             url: https://<the edition's site>/…
             why?: {en, es} }]
```
- **Titles:** write the section or chapter title only ("A Definition of Persuasion"). The site adds "Section 13.2:" or "Chapter 13:"; a title that already starts with a chapter or section number is shown as written.
- **On a card:** `readingIds: ["r1", "r2"]` offers those `explore` readings, folded ("Explore the Textbook (Optional reading)"), filtered to the reader's pathway. A card can list both editions' entries; each pathway sees its own.
- **On the end panel and in print:** every `explore` reading for the pathway, listed as optional ("Optional reading."). Print shows titles and section numbers, not web addresses.
- **`assigned` entries** are allowed only when the pacing already assigns that chapter on one of the lesson's initial placement days. They document the alignment; the screen always shows the assignment from the pacing, never from the lesson. Lessons never create an assignment, due date or grade, and high school assigned readings are never turned into optional ones.
- **Section numbers on Manifold:** ChatGPT's section crosswalk links the Manifold *chapter text* for college sections, and Manifold section numbering is not yet verified. Until it is, give college entries a `chapter` without a `section`.

### B. Practice cards (`type: "practice"`)
A short speaking activity done with people, for example explaining a claim to a partner.

| Field | Required | Meaning |
| --- | --- | --- |
| `prompt` | yes | `{en, es}`: the task |
| `mode` | yes | `partner`, `solo` or `group` |
| `minutes` | yes | an estimate, 1–15 |
| `frames` | no | `{en: [], es: []}` sentence starters (same number in each language) |
| `tips` | no | `{en: [], es: []}` short tips, folded on screen, open in print |

- **Always:** ungraded, non-blocking and skippable. The card says so ("Ungraded speaking practice with real people. Nothing is recorded or collected. If your class can't do it right now, skip it: you can come back anytime.") and has **Skip for now**, which goes to the next card. Continue works the same way, and students can return through the card dots.
- **Never:** recording, uploads, typed responses, timers or grading. The validator refuses `record`, `timer`, `response`, `upload` and `input` on a practice card. A practice card is not a knowledge check, so it never enters the practice record.
- **Never replaces** Stand & Share, speeches or other graded speaking.
- **Shows:** "Speaking practice · With a partner · About 3 min", the prompt, the frames (both languages with guided support), tips.

### C. Pronunciation and cognates
See "Vocabulary term" above (`pronounce`, `cognate`). Both are optional and never required for a term.

### D. Visuals with text, per language
- For a diagram that contains words, `image.src` may be `{ "en": "media/learn/<id>/<name>.en.svg", "es": "media/learn/<id>/<name>.es.svg" }`.
- The reader's language picks the file (English when the language has none), on screen and in print.
- **Rules:** both languages are required; each path follows the usual folder rule; when `present` is true, every file must exist. `dark`, if used, must have the same shape as `src` (per language when `src` is).
- A plain string path keeps working. When a visual has no words, keep one file and put any text in the caption or card.

### The three C1.1 diagrams (original, draft)
Drawn by Claude from the instructional specifications and the C1.1 card and alt text, by `node tests/tools/learn-diagrams.mjs` (`--check` confirms the files match). English and Spanish each:

| Lesson · card | Files | What it shows |
| --- | --- | --- |
| `u6-understanding-persuasion` · c04 | `persuasive-goals.{en,es}.svg` | Three parallel goals (reinforce a belief, change a belief, encourage action) joined by "or", with no arrows: possible goals, not required steps |
| `u6-ethos-pathos-logos` · c01 | `appeals-triangle.{en,es}.svg` | Three overlapping circles (credibility/ethos, emotion/pathos, reasoning/logos): one message can use more than one appeal |
| `u2-credible-sources` · c04 | `source-verification.{en,es}.svg` | Four numbered steps with arrows: identify, investigate elsewhere, trace the evidence, match the claim |

- **Design:** a white panel with navy text, so each reads the same in light mode, dark mode and print. Meaning is in words, numbers and shapes (solid, dashed and dotted outlines), never color alone. Each file has `<title>` and `<desc>` in its language, and no scripts, links or embedded images. No legacy images.
- **Status:** connected to their cards (`present: true`, `kind: "diagram"`, `license: "original"`, credit "Original diagram for The Speaking Lab (Claude), draft for review"), as authorized by ChatGPT. That authorization covers technical integration only: the artwork and the lessons stay **draft** until Mr. Bennett approves them.

## Extended Learning (proposed, not built)
Optional enrichment lessons (first area: Special Occasion & Real-World Speaking) will use the same file format with `x-` ids, `alignment.area` instead of a unit, and a separate `extended` section of the manifest. They have no lesson keys and no dates. See `docs/learn/EXTENDED_LEARNING.md`. Until that is approved, don't create `x-` lessons, unit 7 or extra lesson keys.

## Saved progress (built in L3: `speakup-learn-v1`, this browser only, included in Back Up My Progress)
```text
{ v: 1,
  placements: { "u2-credible-sources@w03d4": { version, card: "c04", viewed: "YYYY-MM-DD", finished: "YYYY-MM-DD" | null,
                                                attempted: ["k1", "k2"], correct: ["k1"] } },
  days: { "YYYY-MM-DD": { stage: "journal" } } }        the Guided Learning position for that class
```
| Recorded | Means | Is not |
| --- | --- | --- |
| `viewed` | The student opened the lesson (reached a card) | A grade, attendance or verified learning |
| `finished` | The student reached the last card | Mastery, completion credit or anything sent to Canvas |
| `attempted` | Checks answered at least once | A score |
| `correct` | Checks answered correctly at least once | Verified mastery |

**What is never stored:**
- the answer the student chose, typed text, names or anything personal;
- anything not in this format. Saved data that doesn't match it is dropped when read.

**Where it is saved (L3):**
- a student's own browser;
- the development preview, in its own separate `slpreview:` storage.

**Where it is never saved:** teacher view on the student site, and lesson files opened from this computer. Their practice stays in page memory only and never changes a student's record.

**How students answer checks:**
- One answer (radio buttons) or several (checkboxes), then "Check my answer".
- Feedback is announced politely: "Correct." or "Not yet.", the chosen option's feedback and the explanation.
- Retries are unlimited, and Continue is always available.
- Checking with nothing chosen is not an attempt.

**How students see it:** in plain words, e.g. "You've looked at all the cards" and "3 of 4 checks answered correctly so far". It is never described as graded, mastered, verified or submitted.

## Guided Learning and Full Lesson view (built in L5)
One stage list per class meeting is built from the data that meeting has (`SLLearn.core.stages`, through `SLLearn.forMeeting`, which uses the page's own lesson model and schedule engine). Both views use the same lesson model, so there is one daily lesson system, not two.

| # | Stage | When it appears | Content from |
| --- | --- | --- | --- |
| 1 | Today's goals | always | `lessons.json` |
| 2 | Check the goal | the day has visible objective checks | `objective-checks.json` |
| 3 | Daily Learning Journal | a journal is scheduled | `journals.json` + schedule |
| 4 | Stand & Share | a journal is scheduled | `journals.json` `share` |
| 5 | Today's agenda | always | `lessons.json` / pacing / due items |
| 6 | Learn Today's Concept (one stage per concept) | a visible concept is placed on the meeting's keys | concept lessons |
| 7 | Apply Your Learning | there are activities, `apply` links, or unit labs and studios (the same ones the Full Lesson view lists) | `lessons.json` `activities`, unit labs, `apply` |
| 8 | Reflect | always | `lessons.json` `exit`, or the success criteria |

**The two views** (Today's Lesson, a switch at the top; the choice is remembered as `pref.view` in `speakup-learn-v1`):
- **Guided Learning (default):**
  - one stage at a time: "Previous step" and "Next step (title)", "Step 3 of 9", and a labelled list of every step to jump to (the current one marked with `aria-current`);
  - "See today's full agenda" on every step (open on step 1): each step with its activity type, estimate and what to expect, then the real agenda;
  - a concept step shows the note-card renderer inside the step, with its own card Back and Continue, the assigned reading, checks, practice cards and the student's practice record;
  - objective checks are answered on the screen only (feedback, retries); nothing is stored;
  - saves only the place (`days[date].stage`) and resumes there ("Welcome back… Start from the first step"); moving between steps never marks anything done or graded, and nothing waits for audio or a right answer;
  - journals stay handwritten (the existing typed-journal permission is the only exception, unchanged); Stand & Share is its own step.
- **Full Lesson view (optional):** the existing page, unchanged. Switching keeps the place. Printing from Guided Learning prints the Full Lesson view.
- **Drafts:** concept lessons and objective checks that aren't approved appear only in teacher view and on the development preview (marked as drafts). Students see the stages that exist without them; there are never empty placeholders.

**Agenda activity types (L6, optional).** `lessons.json` `days[k].agendaTypes` is a list with one entry per agenda item of that planned day (its own `agenda`, or the single pacing-guide item when it has none): one of `individual` (Independent learning), `partner` (Partner discussion), `group` (Group activity), `teacher` (Teacher-led instruction), `speaking` (Speaking practice), `presentation` (Formal presentations), `research` (Research and writing), `preparation` (Independent preparation), `reflection` (Reflection), or `null` (not specified). Bilingual labels and short descriptions live in `SLManage.AGENDA_TYPES` (`js/manage.js`). Mr. Bennett sets them in the Lesson Manager's lesson editor; nothing is classified automatically, and an activity type is not lesson text (it never resets a language review). Unknown ids are errors; more types than items is a warning. Guided Learning shows a set type and its description beside the agenda item and on the agenda step; the Full Lesson view's agenda is unchanged.

**Activity types** shown with each step come only from the data: journal → *writing by hand*; Stand & Share → *partner discussion*; goals, checks, concepts and reflection → *individual learning*; a concept with a practice card → *speaking practice*; a speech day's agenda → *formal presentations*; labs → *independent practice*. Agenda items from the pacing guide have no type in the data, so they are shown as written. *Teacher-led instruction* is never claimed (no data says so).

**Time estimates** are shown as "About 9 min (estimate)", never as timers. The Lesson Manager's Concept lessons tab adds the **known estimates** per meeting (objective checks, the 10-minute journal, concepts) and lists separately what has **no estimate yet** (Stand & Share, the agenda's own items, Apply, Reflect). The ⚠ **advisory** appears when the known estimates use more than half the block (provisional rule, kept Nov 25): a planning prompt, not a scheduling rule or a judgment that the lesson can't fit. Lessons, pacing and activities are never changed automatically.

**First step and tools (L6).** On step 1 the learning objective comes first; a one-line lead ("Today has N steps…"), the folded agenda preview and the folded task summary follow it. On later steps the two folded tools sit above the step. **Task summary:** Guided Learning shows `SLChecklist.lessonSummary(day, { guided: true })`, the same tasks and checkboxes as the checklist, collapsed. When Guided Learning shows today's lesson, it stands in for the full checklist panel (one checklist per view; the Full Lesson view and days without a lesson keep the panel). Moving between steps never checks a task; a checkmark redraws the page and keeps the summary open and the focus on the same checkbox.

**A lesson met again (L6.1).** When a later class has the same planned day as an earlier one for the same group (the fall "Getting started" class and week 1 share w01d1), the concept step shows "Optional review" and "You finished this lesson in an earlier class. Reviewing it is optional; your saved progress is kept." for a student who finished it, or "Continue where you left off" otherwise. It is the same placement record either way. Its minutes are optional (not counted in known estimates), and the checklist task appears only on the first class. Extended lessons are not treated as repeats.

**Checklist:** each visible concept adds an optional "Learn Today's Concept" task, recorded by Speaking Lab only when the student reaches the last card on that device ("a practice record, not a grade; Canvas holds grades"). **Quick Teach** lists the concepts placed on the day (with draft status). **The Lesson Manager** has a read-only Concept lessons tab (placements, dates for the chosen semester and group, status, cards, estimates).

**Reassuring descriptions.** Each stage has a short "what to expect" description (`EXPECT` in `site/js/learn.js`, English and Spanish, draft for review).
- For example, Stand & Share: *"It is a short conversation with one partner, not a speech to the whole class, and you choose what to share from what you wrote."*
- Speech days and reviews have their own wording.

## Narration
Narration is **optional, prerecorded static audio**. Its rules:
- It never autoplays and has transcripts and speed controls, in English and Spanish.
- A missing file falls back to the text, and the site never generates speech.
- `js/narration.js` (built in L4) is the only narration player. It stops when other media plays, and pauses other media and speech before it plays.

### Narration ids (what can be recorded)
| Id | Content | Default script |
| --- | --- | --- |
| `day:<key>:learn` \| `lang` \| `col` | Daily learning, language and college objectives | `lessons.json` text |
| `day:<key>:success` \| `agenda` \| `exit` | Success criteria, agenda, exit reflection | `lessons.json` (when set for that day) |
| `journal:<id>:prompt` \| `share` \| `frames` | Journal prompt, Stand & Share instructions, sentence starters | `journals.json` |
| `stage:<kind>:expect` | Agenda descriptions (what to expect in each stage) | `EXPECT` text |
| `assign:<unit>:<hs\|col>` | Assignment instructions | `units.json` name and requirements (English only today) |
| `concept:<lesson>:<card>` | A concept card | Built from the card (below) |
| `vocab:<lesson>:<term>` | A definition | "term. definition. Example: …" |
| `pron:<lesson>:<term>` | Pronunciation of the term alone | The term |
| `check:<lesson>:<check>` | A knowledge-check question | The prompt and lettered choices |
| `check:<lesson>:<check>:explain` | Its explanation | The explanation |
| `objcheck:<key>:<check>` | An objective check | The prompt and lettered choices |

**File path:** derived from the id, never written by hand. Example: `concept:u6-x:c03` (English) → `site/media/narration/concept/u6-x/c03.en.mp3`.

### How default scripts are built
Cards without ordinary paragraphs still get a natural script. The text is read in this order, with a full stop added between parts; the connecting words come in both languages.

| Card | Script |
| --- | --- |
| intro | heading · "Essential question:" + question · "Today's goal:" + learning objective · body |
| concept | heading · body · list items |
| vocabulary | heading · for each term: term · definition · "Example:" + example |
| example | heading · for each: the `label` if given, else "Example." or "Not an example." · the text · "Why:" + reason |
| check | heading · prompt · "The choices are:" · "Option A: …", "Option B: …". Feedback isn't read, because it depends on the answer; the explanation has its own id. |
| takeaways | heading · each point |
| lab | heading · each link's "why" |
| practice | heading · "With a partner." / "On your own." / "In a small group." · prompt (frames and tips are on screen, not read) |

A `narration` field on a card, term or check replaces the default. Use it when the recording should sound different: reading examples as a story, or adding pauses.

For daily items there's nothing to override in the source files; a script override can go in `narration.json` (`items[id].script`).

### The narration list: `site/data/narration.json`
```text
{ "schema": 1,
  "items": { "concept:u6-understanding-persuasion:c01": {
      "en": { "present": false, "reviewed": false, "rev": "2ce2c661" },
      "es": { "present": false, "reviewed": false, "rev": "7bea1af5" },
      "script"?: { "en": "…", "es": "…" } } } }
```
**The fields:**
- `present`: the file is committed (tests check it against the folder).
- `reviewed`: Mr. Bennett has listened to it.
- `rev`: the **script revision** the recording was made from (8 hex digits).

**Revision rule.** The revision is computed from the script with whitespace normalized: an FNV-1a hash, the same in Node and every browser. Editing the text changes the revision, so the recording becomes **stale**.

**Playback states:**

| State | Meaning | Who can play it |
| --- | --- | --- |
| `none` | Not listed | No player is shown |
| `missing` | Listed, but the file isn't committed | "Audio coming soon. Read the card." |
| `stale` | `rev` doesn't match the current script | **Nobody.** Shown as "This recording is being updated. Read the card." until it is re-recorded or the text is restored |
| `unreviewed` | Fresh recording, not yet approved | **A local copy only** (`localhost` or a file), for Mr. Bennett's review. Never on a published site: teacher view and the public development preview are not a privacy boundary (decision, Nov 25, 2026). |
| `ok` | Present, current and reviewed | Everyone |

### The player (built in L4: `site/js/narration.js`)
**One reusable player for every narration id.** A view builds the state with `SLLearn.core.audioState(id, lang, data, { teacher, preview })` and inserts `SLNarration.html(state, options)`. L5 uses the same two calls for objectives, journals, Stand & Share, agenda descriptions, assignments and Extended Learning; nothing else plays narration.

| Option | Meaning |
| --- | --- |
| `kind: "card"` | Listen/Pause, Replay, Speed (0.75×, 1×, 1.25×, 1.5×, 2×; 1× by default), elapsed time, a polite status ("Playing.", "Paused.", "Finished."), and a "Show transcript" fold when the recording's script differs from the visible text |
| `kind: "mini"` | One button, for a vocabulary definition, a pronunciation ("Say it"), a check question or its explanation |
| `subject`, `verb`, `label` | The button's accessible name is the visible word plus the subject: "Listen (this card)", "Say it (ethos)", "Pause (this card)". `label` names the group. |
| `teacher`, `lang`, `transcript` | Teacher notes; the language of the controls and recording; whether to offer the transcript |
| `reminder` | The classroom earbud reminder, "Use earbuds with teacher permission." / "Usa audífonos con el permiso del profesor." Concept lessons show it once per lesson, beside the first card with a playable recording (classroom policy, `docs/CLASSROOM_TECHNOLOGY_POLICY.md`). |

**What each state shows:**

| State | Students | Teacher view |
| --- | --- | --- |
| `none` | Nothing | Nothing |
| `missing` | "Audio coming soon. Read the card." (cards; minis show nothing) | The same, plus "listed in data/narration.json, file not added yet" |
| `stale` | "This recording is being updated. Read the card." Never plays. | The same, plus the old revision |
| `unreviewed` | Treated as missing ("Audio coming soon"); students are never told about review status | On a local copy: playable, marked "Local review". On a published site: not playable; the note says to review it on a local copy. A test fails if an unreviewed recording is committed, so the preview and production deploys (which run the tests first) never publish one. |
| `ok` | Playable | Playable |
| file fails to load | "This recording couldn't load. Read the card, or try again later." (announced; not retried on that page) | The same |

**Rules the player keeps:**
- **Never autoplays.** Playback starts only from a click or key press. Nothing is requested until then (`preload="none"`).
- **One active source.** One shared `<audio>` element; starting any narration stops the previous one.
- **Coordination:** other audio or video starting pauses narration; narration pauses other playing media and cancels browser speech before it plays.
- **Stops** when the card changes, the route changes or the language changes (English and Spanish never overlap). Pauses when the tab is hidden.
- **Never a requirement.** The text is always on the card; Continue never waits for audio.
- **Same-site files only** (`media/narration/…`). No speech synthesis, no network calls, no API keys. Nothing is stored: the speed choice lasts for the page only.
- **Print** hides the controls.

**Testing without recordings:** `tests/browser/learn_l4.py` generates a short test tone in a temporary folder and serves it, inside the test browser only, with a fixture narration list. It is never added to `site/` and is not an instructional recording.

**Producing recordings:**
- **Never automatic.** No recording is generated until Mr. Bennett approves the scripts and the production cost.
- **The production list (authoritative):** `docs/learn/narration/narration-inventory.csv`, regenerated with `node tests/tools/learn-validate.mjs --scripts > docs/learn/narration/narration-inventory.csv` after every integration. It lists every recordable item of the site's lessons: id, language, file path, current revision, state and the exact script. Inventories delivered with curriculum packages are test snapshots only and are not committed (retired, L6.1); a test keeps the committed file equal to the tool's output and free of placeholder examples.
- **When Spanish is recorded:** only after its text is reviewed.
- **Reviewing a recording:** open a local copy of the site (`python3 tests/browser/rangeserver.py site 8768`, then `http://localhost:8768/`), listen, set `reviewed: true`, and only then commit the file and its `narration.json` entry.

## Printable, accessible alternative
Every lesson prints from the same data (built in L2: `#/concept/<id>/print`, and `…/review/print` for a review):
- all cards in order, with headings, text, lists, image alt text and captions;
- vocabulary with definitions and examples, and examples with their reasons;
- checks with lettered options and a blank to circle. Answer notes and explanations are on a separate final page, so a student can practise first;
- takeaways and the Apply links, written out as names rather than web addresses;
- (L3.1) the day's assigned reading at the top, optional readings after the cards, practice cards with their tips open (no Skip button), and the reader's-language diagram.

College cards print only on the college pathway, and MLL frames follow the language-support preference.

The print view uses the existing low-ink print style. It works with screen readers and at 200% zoom. It includes no student information.

## Draft and production isolation
GitHub Pages publishes what is uploaded, and hiding a link is not privacy. **The repository (public) and the development preview site are not private storage either:** anything committed to `dev` can be read by anyone. The rules:

- **Placeholders never go in `site/`.**
  - Placeholder text and placeholder lessons live only in `docs/learn/examples/`.
  - Tests fail if `TEMPORARY PLACEHOLDER` or `MARCADOR TEMPORAL` appears anywhere in `site/`.
- **Drafts stay in the repository and the preview, hidden from students.**
  - Draft lessons and draft objective checks are shown only in teacher view and on the development preview.
  - Because the repository and the preview are public, drafts contain only instructional content, never anything sensitive. The validator refuses emails, phone numbers and local addresses.
- **The production artifact leaves out everything unapproved** (deploy safeguard, approved Nov 25, 2026). The `main`-only deploy runs `node tests/tools/learn-prod-filter.mjs site _site`, which:
  - copies `site/` to `_site/` without changing the source;
  - leaves out:
    - lessons that are not approved or have validation errors;
    - their placements (awaiting placements stay);
    - objective-check days that are not approved, or whose objectives changed;
    - recordings that are missing, unreviewed, stale or belong to left-out content, and their files;
    - `media/learn/<id>/` folders of left-out lessons, including every language version of their images (L3.1);
  - keeps shared assets (`media/learn/shared/`, sound effects, everything else) unchanged;
  - verifies the artifact, so the deploy **fails** if any unapproved content remains;
  - uploads `_site/`.
- **The preview** uploads `site/` as it is, so drafts can be reviewed there.
- **Check by hand:** `node tests/tools/learn-validate.mjs --production` lists what the filter will leave out. `node tests/tools/learn-prod-filter.mjs --verify DIR` checks any artifact folder.
- **Teacher codes are classroom deterrents, not security,** as everywhere in Speaking Lab.

## Validation summary
**Errors block publishing.** The validator refuses:

*Structure*
- wrong schema, id or file-name mismatch, a bad version or status;
- missing English text, or HTML;
- emails, phone numbers, local addresses or dates in student text;
- duplicate ids;
- fewer than 3 or more than 20 cards on a pathway;
- `col` minutes less than `hs` minutes.

*References and links*
- missing `sourceIds` on any card, or unknown source or vocabulary references;
- links with zero or two targets, unknown labs, studios or routes, or a missing bilingual `why`.

*Checks and media*
- a `single` check without exactly one correct option, a `multi` check without a correct option, 1 or more than 5 options, missing feedback;
- images without alt text or a credit, or a `present` flag that doesn't match the folder (every language file, when `src` is per language); an unknown `kind`; an AI-generated image whose credit doesn't say so; a `dark` version outside the lesson or shared folder, or not per language when `src` is;
- (L3.1) readings with an unknown edition, the wrong pathway for the edition, a link off the edition's site, a section outside its chapter, duplicate ids, or `assigned` for a chapter the pacing doesn't assign on the lesson's days; `readingIds` that don't name an `explore` reading;
- (L3.1) practice cards without a prompt, mode or minutes (1–15), or with `record`, `timer`, `response`, `upload` or `input`; an empty or overlong `pronounce`; a `cognate` that isn't `true`/`false`;
- `audio` inside lesson files (recordings belong in `narration.json`);
- objective checks inside lesson files.

*Status and rights*
- placeholder text in a non-placeholder file, or placeholder files in `site/`;
- `approved` without both reviews, with missing Spanish, or with unconfirmed rights.

*Manifest, objective checks and narration*
- **Manifest:** unknown lesson keys, duplicate placements, a missing lesson file not marked `awaiting`.
- **Objective checks:** more than 2 per day, `col` on a day with no college objective, changed objectives on an approved day.
- **Narration:** unknown ids, ids with no text, `present` without a file, `reviewed` without `present`.

**Warnings are for review:**
- long cards, more than 12 cards, Spanish not yet written, example labels over 5 words;
- grading language such as "100 points" or "due";
- unconfirmed rights in a draft, stale recordings, changed objectives on a draft day;
- the review placed before the lesson, a missing license URL.

## Hand-off checklist for a new lesson (ChatGPT → GitHub)
1. Copy `docs/learn/examples/u6-understanding-persuasion.example.json`, keep the structure and replace all placeholder text.
2. Set `status: "draft"`, both reviews `draft`, `version: "0.1.0"` and one `changes` entry.
3. List every source with its license. Mark legacy material `legacy-adapted` with `rightsConfirmed: false`, and use `pending` for any license not yet known.
4. Write the objective checks for the day in `objective-checks.json`, with `objectivesRev` from `--rev`.
5. Add `narration` overrides only where a recording should differ from the default script. Run `--scripts` to see every script.
6. Optional (L3.1): `readings` and card `readingIds`, `practice` cards, `pronounce`, `cognate`, per-language images and example `label`s. Copy them from `u6-schema-features.example.json`.
7. Write suggested changes to `lessons.json` objectives or exit reflections as a separate note.
8. Run `node tests/tools/learn-validate.mjs your-file.json` and fix every error.
9. Check Spanish wording against `docs/learn/TERMINOLOGY.md` with `node tests/tools/learn-terms.mjs your-file.json` (a report, not a rule), and list scripts with the corrected tool (`--scripts`, site lessons only) rather than an older snapshot.

## Complete example lesson
`docs/learn/examples/u6-understanding-persuasion.example.json`. All instructional text is **TEMPORARY PLACEHOLDER** content to demonstrate the format; it is not reviewed curriculum.

```json
{
  "$comment": "TEMPORARY PLACEHOLDER. A template showing every field of the concept lesson schema (schema 1). The instructional text is minimal placeholder text written to demonstrate the format and the renderer. It is not curriculum and has not been reviewed. ChatGPT replaces it with finalized content. Kept in docs/ (never deployed); placeholder lessons are never placed in site/.",
  "schema": 1,
  "id": "u6-understanding-persuasion",
  "version": "0.2.0",
  "status": "placeholder",
  "review": {
    "en": "draft",
    "es": "draft"
  },
  "updated": "2026-11-25",
  "changes": [
    {
      "version": "0.1.0",
      "date": "2026-11-25",
      "by": "Claude (template)",
      "note": "Placeholder template for the schema review."
    },
    {
      "version": "0.2.0",
      "date": "2026-11-25",
      "by": "Claude (template)",
      "note": "Schema refinements: minutes per pathway, objective checks moved to objective-checks.json, recordings listed in narration.json, sourceIds on every card, bilingual why on every link, review plan."
    },
    {
      "version": "0.2.0",
      "date": "2026-11-25",
      "by": "Claude (template)",
      "note": "L3.1: readings (assigned entries that mirror the pacing, and an optional explore section link on card c03). Version unchanged: data added for the schema example only."
    }
  ],
  "authors": [
    {
      "role": "curriculum",
      "name": "ChatGPT (to be written)"
    },
    {
      "role": "review",
      "name": "Steven Bennett"
    }
  ],
  "title": {
    "en": "Understanding Persuasion",
    "es": "Entender la persuasión"
  },
  "summary": {
    "en": "TEMPORARY PLACEHOLDER. What persuasion is and the three goals a persuasive speaker can have.",
    "es": "MARCADOR TEMPORAL. Qué es la persuasión y las tres metas que puede tener un orador persuasivo."
  },
  "minutes": {
    "hs": 12,
    "col": 16
  },
  "path": "all",
  "alignment": {
    "unit": 6,
    "module": "persuasive",
    "topic": "understanding-persuasion",
    "textbook": [
      {
        "chapter": 13,
        "section": "13.1"
      }
    ],
    "related": [
      "u6-ethos-pathos-logos"
    ],
    "standards": []
  },
  "objectives": {
    "learn": {
      "en": "TEMPORARY PLACEHOLDER. I can explain what persuasion is and name the goal of a persuasive message.",
      "es": "MARCADOR TEMPORAL. Puedo explicar qué es la persuasión y nombrar la meta de un mensaje persuasivo."
    },
    "lang": {
      "en": "TEMPORARY PLACEHOLDER. I can describe a speaker's goal using \"The speaker wants the audience to ___.\"",
      "es": "MARCADOR TEMPORAL. Puedo describir la meta de un orador con \"El orador quiere que el público ___.\""
    },
    "college": {
      "en": "TEMPORARY PLACEHOLDER. I can place a persuasive goal on the persuasion continuum and justify it.",
      "es": "MARCADOR TEMPORAL. Puedo ubicar una meta persuasiva en el continuo de la persuasión y justificarla."
    }
  },
  "essentialQuestion": {
    "en": "TEMPORARY PLACEHOLDER. When is it fair to try to change someone's mind?",
    "es": "MARCADOR TEMPORAL. ¿Cuándo es justo intentar cambiar la opinión de alguien?"
  },
  "vocabulary": [
    {
      "id": "persuasion",
      "term": {
        "en": "persuasion",
        "es": "persuasión"
      },
      "def": {
        "en": "TEMPORARY PLACEHOLDER. A message meant to influence what an audience believes, values or does.",
        "es": "MARCADOR TEMPORAL. Un mensaje que busca influir en lo que el público cree, valora o hace."
      },
      "example": {
        "en": "A student asks the school board to start classes later.",
        "es": "Un estudiante le pide a la junta escolar que las clases empiecen más tarde."
      }
    },
    {
      "id": "proposition",
      "term": {
        "en": "proposition",
        "es": "proposición"
      },
      "def": {
        "en": "TEMPORARY PLACEHOLDER. The claim a persuasive speaker wants the audience to accept.",
        "es": "MARCADOR TEMPORAL. La afirmación que el orador persuasivo quiere que el público acepte."
      },
      "glossary": "proposition"
    }
  ],
  "sources": [
    {
      "id": "s1",
      "type": "textbook",
      "title": "Exploring Public Speaking (Version 4.1), Chapter 13",
      "author": "Barbara G. Tucker (editor); originated by Kristin Barton",
      "publisher": "Dalton State College / Affordable Learning Georgia",
      "url": "https://www.exploringpublicspeaking.com/",
      "licenseUrl": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
      "license": "CC BY-NC-SA 4.0",
      "use": "aligned",
      "notes": "The course textbook. Explanations are written in original words; no text is copied. The textbook's photographs are not covered by its license and are never reproduced."
    },
    {
      "id": "s2",
      "type": "original",
      "title": "Original placeholder text for The Speaking Lab",
      "author": "Claude",
      "license": "original",
      "use": "written"
    }
  ],
  "readings": [
    {
      "id": "r1",
      "edition": "libretexts-4e",
      "path": "hs",
      "role": "assigned",
      "chapter": 13,
      "title": {
        "en": "Persuasive Speaking",
        "es": "Persuasive Speaking (en inglés)"
      },
      "url": "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)/13:_Persuasive_Speaking",
      "why": {
        "en": "Already assigned by the course pacing on this day (w13d1). Listing it here is optional: the site shows the pacing assignment either way, once per class meeting.",
        "es": "Ya asignada por el plan del curso en este día (w13d1). Incluirla aquí es opcional: el sitio muestra la asignación del plan de todos modos, una vez por clase."
      }
    },
    {
      "id": "r2",
      "edition": "manifold-4.2",
      "path": "col",
      "role": "assigned",
      "chapter": 13,
      "title": {
        "en": "Persuasive Speaking",
        "es": "Persuasive Speaking (en inglés)"
      },
      "url": "https://alg.manifoldapp.org/read/exploring-public-speaking-the-free-dalton-state-college-public-speaking-textbook-edition-4-2-2023/section/6a02c010-0f1e-409f-8045-4202248041a4",
      "why": {
        "en": "Already assigned by the course pacing on this day (w13d1).",
        "es": "Ya asignada por el plan del curso en este día (w13d1)."
      }
    },
    {
      "id": "r3",
      "edition": "libretexts-4e",
      "path": "hs",
      "role": "explore",
      "chapter": 13,
      "section": "13.2",
      "title": {
        "en": "A Definition of Persuasion",
        "es": "A Definition of Persuasion (en inglés)"
      },
      "url": "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)/13:_Persuasive_Speaking/13.02:_A_Definition_of_Persuasion",
      "why": {
        "en": "TEMPORARY PLACEHOLDER. Optional: more on what persuasion is.",
        "es": "MARCADOR TEMPORAL. Opcional: más sobre qué es la persuasión."
      }
    }
  ],
  "cards": [
    {
      "id": "c01",
      "type": "intro",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. What is persuasion?",
        "es": "MARCADOR TEMPORAL. ¿Qué es la persuasión?"
      },
      "body": {
        "en": [
          "TEMPORARY PLACEHOLDER. Every day, someone tries to change what you think or do: ads, friends, coaches. Today you will learn what they are doing."
        ],
        "es": [
          "MARCADOR TEMPORAL. Todos los días alguien intenta cambiar lo que piensas o haces: anuncios, amigos, entrenadores. Hoy aprenderás qué están haciendo."
        ]
      },
      "sourceIds": [
        "s2"
      ]
    },
    {
      "id": "c02",
      "type": "vocabulary",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Words for today",
        "es": "MARCADOR TEMPORAL. Palabras de hoy"
      },
      "terms": [
        "persuasion",
        "proposition"
      ],
      "mll": {
        "frames": {
          "en": [
            "Persuasion means ___.",
            "One example of persuasion is ___."
          ],
          "es": [
            "Persuasión significa ___.",
            "Un ejemplo de persuasión es ___."
          ]
        },
        "tip": {
          "en": "\"Persuasion\" and \"persuasión\" are cognates: they look alike and mean the same thing.",
          "es": "\"Persuasion\" y \"persuasión\" son cognados: se parecen y significan lo mismo."
        }
      },
      "sourceIds": [
        "s1"
      ]
    },
    {
      "id": "c03",
      "type": "concept",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Three goals",
        "es": "MARCADOR TEMPORAL. Tres metas"
      },
      "body": {
        "en": [
          "TEMPORARY PLACEHOLDER. A persuasive speaker can try to:"
        ],
        "es": [
          "MARCADOR TEMPORAL. Un orador persuasivo puede intentar:"
        ]
      },
      "list": {
        "en": [
          "Strengthen a belief the audience already has.",
          "Change a belief.",
          "Move the audience to act."
        ],
        "es": [
          "Reforzar una creencia que el público ya tiene.",
          "Cambiar una creencia.",
          "Motivar al público a actuar."
        ]
      },
      "image": {
        "src": "media/learn/u6-understanding-persuasion/continuum.svg",
        "present": false,
        "alt": {
          "en": "A line with three points labeled strengthen, change and act.",
          "es": "Una línea con tres puntos: reforzar, cambiar y actuar."
        },
        "credit": "Diagram for The Speaking Lab (to be made)",
        "license": "original"
      },
      "sourceIds": [
        "s1"
      ],
      "readingIds": [
        "r3"
      ]
    },
    {
      "id": "c04",
      "type": "example",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Is it persuasion?",
        "es": "MARCADOR TEMPORAL. ¿Es persuasión?"
      },
      "examples": [
        {
          "kind": "example",
          "text": {
            "en": "\"Sign up for the food drive this Friday.\"",
            "es": "\"Inscríbete en la colecta de alimentos este viernes.\""
          },
          "why": {
            "en": "It asks the audience to act.",
            "es": "Le pide al público que actúe."
          }
        },
        {
          "kind": "nonExample",
          "text": {
            "en": "\"The food drive collected 300 cans last year.\"",
            "es": "\"La colecta reunió 300 latas el año pasado.\""
          },
          "why": {
            "en": "It only gives information. Nothing is asked of the audience.",
            "es": "Solo da información. No se le pide nada al público."
          }
        }
      ],
      "sourceIds": [
        "s2"
      ],
      "narration": {
        "en": "TEMPORARY PLACEHOLDER. Is it persuasion? Listen to two sentences. First: sign up for the food drive this Friday. That one is persuasion, because it asks you to act. Second: the food drive collected 300 cans last year. That one only gives information.",
        "es": "MARCADOR TEMPORAL. ¿Es persuasión? Escucha dos oraciones. Primera: inscríbete en la colecta de alimentos este viernes. Esa es persuasión, porque te pide actuar. Segunda: la colecta reunió 300 latas el año pasado. Esa solo da información."
      }
    },
    {
      "id": "c05",
      "type": "check",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Check your understanding",
        "es": "MARCADOR TEMPORAL. Comprueba lo que entendiste"
      },
      "check": {
        "id": "k1",
        "kind": "single",
        "prompt": {
          "en": "Your audience already agrees recycling matters but rarely recycles. What is your goal?",
          "es": "Tu público ya está de acuerdo en que reciclar importa, pero casi nunca recicla. ¿Cuál es tu meta?"
        },
        "options": [
          {
            "id": "a",
            "text": {
              "en": "Change their belief",
              "es": "Cambiar su creencia"
            },
            "correct": false,
            "feedback": {
              "en": "Not yet. They already agree.",
              "es": "Todavía no. Ya están de acuerdo."
            }
          },
          {
            "id": "b",
            "text": {
              "en": "Move them to act",
              "es": "Motivarlos a actuar"
            },
            "correct": true,
            "feedback": {
              "en": "Yes. The gap is what they do, not what they believe.",
              "es": "Sí. Lo que falta es lo que hacen, no lo que creen."
            }
          },
          {
            "id": "c",
            "text": {
              "en": "Strengthen their belief",
              "es": "Reforzar su creencia"
            },
            "correct": false,
            "feedback": {
              "en": "Close, but their belief is already strong. What is missing?",
              "es": "Casi, pero su creencia ya es fuerte. ¿Qué falta?"
            }
          }
        ],
        "explanation": {
          "en": "TEMPORARY PLACEHOLDER. Match your goal to where the audience is now.",
          "es": "MARCADOR TEMPORAL. Elige tu meta según dónde está el público ahora."
        }
      },
      "sourceIds": [
        "s1"
      ]
    },
    {
      "id": "c06",
      "type": "concept",
      "path": "col",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. College extension: the persuasion continuum",
        "es": "MARCADOR TEMPORAL. Extensión universitaria: el continuo de la persuasión"
      },
      "body": {
        "en": [
          "TEMPORARY PLACEHOLDER. Write the strongest objection your audience might raise, and decide where your rebuttal belongs."
        ],
        "es": [
          "MARCADOR TEMPORAL. Escribe la objeción más fuerte que podría tener tu público y decide dónde va tu refutación."
        ]
      },
      "sourceIds": [
        "s1"
      ]
    },
    {
      "id": "c07",
      "type": "takeaways",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Key takeaways",
        "es": "MARCADOR TEMPORAL. Ideas clave"
      },
      "points": {
        "en": [
          "Persuasion tries to influence beliefs, values or actions.",
          "Choose your goal based on where your audience stands."
        ],
        "es": [
          "La persuasión busca influir en creencias, valores o acciones.",
          "Elige tu meta según la postura de tu público."
        ]
      },
      "sourceIds": [
        "s1"
      ]
    },
    {
      "id": "c08",
      "type": "lab",
      "heading": {
        "en": "Apply your learning",
        "es": "Aplica lo que aprendiste"
      },
      "links": [
        {
          "lab": "plab",
          "why": {
            "en": "TEMPORARY PLACEHOLDER. Practice spotting persuasive goals.",
            "es": "MARCADOR TEMPORAL. Practica a identificar metas persuasivas."
          }
        },
        {
          "studio": "ad-detective",
          "why": {
            "en": "TEMPORARY PLACEHOLDER. Investigate how ads persuade.",
            "es": "MARCADOR TEMPORAL. Investiga cómo persuaden los anuncios."
          }
        }
      ],
      "sourceIds": [
        "s2"
      ]
    }
  ],
  "apply": [
    {
      "lab": "plab",
      "why": {
        "en": "TEMPORARY PLACEHOLDER. Practice spotting a speaker's persuasive goal.",
        "es": "MARCADOR TEMPORAL. Practica a identificar la meta persuasiva de un orador."
      }
    }
  ],
  "reviewPlan": {
    "cards": [
      "c03",
      "c05",
      "c07"
    ],
    "intro": {
      "en": "TEMPORARY PLACEHOLDER. A quick review of the three persuasive goals.",
      "es": "MARCADOR TEMPORAL. Un repaso rápido de las tres metas persuasivas."
    },
    "minutes": {
      "hs": 5,
      "col": 5
    }
  }
}
```

## L3.1 features example
`docs/learn/examples/u6-schema-features.example.json`: every L3.1 field in one short lesson (optional readings with `readingIds`, a practice card, `pronounce`, `cognate`, a per-language image and example labels). Placeholder text; the image paths are examples (`present: false`). It isn't placed on a day, so it has no assigned readings: see the complete example above for those.

```json
{
  "$comment": "TEMPORARY PLACEHOLDER. L3.1 schema example: shows every field added in L3.1 (refinements A–D and example labels) in one lesson: optional textbook readings with card readingIds, a practice card, pronunciation respellings, cognate markers, a per-language image and descriptive example labels. The text is minimal placeholder text, not curriculum. Kept in docs/ (never deployed). Assigned readings are shown in u6-understanding-persuasion.example.json, because only a lesson placed on a day can refer to that day's pacing.",
  "schema": 1,
  "id": "u6-schema-features",
  "version": "0.1.0",
  "status": "placeholder",
  "review": {
    "en": "draft",
    "es": "draft"
  },
  "updated": "2026-11-25",
  "changes": [
    {
      "version": "0.1.0",
      "date": "2026-11-25",
      "by": "Claude (template)",
      "note": "L3.1 schema example: readings, practice, pronounce, cognate, per-language image, example labels."
    }
  ],
  "authors": [
    {
      "role": "curriculum",
      "name": "ChatGPT (to be written)"
    },
    {
      "role": "review",
      "name": "Steven Bennett"
    }
  ],
  "title": {
    "en": "Schema Features (L3.1)",
    "es": "Funciones del esquema (L3.1)"
  },
  "summary": {
    "en": "TEMPORARY PLACEHOLDER. Every L3.1 field in one short lesson.",
    "es": "MARCADOR TEMPORAL. Todos los campos de L3.1 en una lección corta."
  },
  "minutes": {
    "hs": 10,
    "col": 12
  },
  "path": "all",
  "alignment": {
    "unit": 6,
    "module": "persuasive",
    "topic": "schema-features",
    "textbook": [
      {
        "chapter": 13,
        "section": "13.2"
      }
    ],
    "related": [],
    "standards": []
  },
  "objectives": {
    "learn": {
      "en": "TEMPORARY PLACEHOLDER. I can name a speaker's persuasive goal.",
      "es": "MARCADOR TEMPORAL. Puedo nombrar la meta persuasiva de un orador."
    },
    "lang": {
      "en": "TEMPORARY PLACEHOLDER. I can state a goal using \"My goal is to ___.\"",
      "es": "MARCADOR TEMPORAL. Puedo decir una meta con \"Mi meta es ___.\""
    }
  },
  "essentialQuestion": {
    "en": "TEMPORARY PLACEHOLDER. How do speakers choose a goal?",
    "es": "MARCADOR TEMPORAL. ¿Cómo eligen los oradores una meta?"
  },
  "vocabulary": [
    {
      "id": "persuasion",
      "term": {
        "en": "persuasion",
        "es": "persuasión"
      },
      "def": {
        "en": "TEMPORARY PLACEHOLDER. A message meant to influence an audience.",
        "es": "MARCADOR TEMPORAL. Un mensaje que busca influir en el público."
      },
      "pronounce": {
        "en": "per-SWAY-zhun",
        "es": "per-sua-SIÓN"
      },
      "cognate": true
    },
    {
      "id": "attitude",
      "term": {
        "en": "attitude",
        "es": "actitud"
      },
      "def": {
        "en": "TEMPORARY PLACEHOLDER. How a person feels about an idea.",
        "es": "MARCADOR TEMPORAL. Cómo se siente una persona ante una idea."
      },
      "pronounce": {
        "en": "AT-ih-tood"
      },
      "cognate": true
    },
    {
      "id": "claim",
      "term": {
        "en": "claim",
        "es": "afirmación"
      },
      "def": {
        "en": "TEMPORARY PLACEHOLDER. A statement the speaker wants you to accept.",
        "es": "MARCADOR TEMPORAL. Una idea que el orador quiere que aceptes."
      },
      "pronounce": {
        "en": "KLAYM",
        "es": "a-fir-ma-SIÓN"
      }
    }
  ],
  "sources": [
    {
      "id": "s1",
      "type": "textbook",
      "title": "Exploring Public Speaking 4e (LibreTexts) and Version 4.2 (OpenALG Manifold), Chapter 13",
      "author": "Barbara G. Tucker (editor); originated by Kristin Barton",
      "publisher": "Dalton State College / Affordable Learning Georgia",
      "url": "https://alg.manifoldapp.org/projects/exploring-public-speaking",
      "licenseUrl": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
      "license": "CC BY-NC-SA 4.0",
      "use": "aligned",
      "notes": "Explanations are written in original words; no text is copied."
    },
    {
      "id": "s2",
      "type": "original",
      "title": "Original placeholder text for The Speaking Lab",
      "author": "Claude",
      "license": "original",
      "use": "written"
    }
  ],
  "readings": [
    {
      "id": "r1",
      "edition": "libretexts-4e",
      "path": "hs",
      "role": "explore",
      "chapter": 13,
      "section": "13.2",
      "title": {
        "en": "A Definition of Persuasion",
        "es": "A Definition of Persuasion (en inglés)"
      },
      "url": "https://socialsci.libretexts.org/Bookshelves/Communication/Public_Speaking/Exploring_Public_Speaking_4e_(Barton_and_Tucker)/13:_Persuasive_Speaking/13.02:_A_Definition_of_Persuasion",
      "why": {
        "en": "TEMPORARY PLACEHOLDER. More examples of persuasive goals.",
        "es": "MARCADOR TEMPORAL. Más ejemplos de metas persuasivas."
      }
    },
    {
      "id": "r2",
      "edition": "manifold-4.2",
      "path": "col",
      "role": "explore",
      "chapter": 13,
      "title": {
        "en": "Persuasive Speaking (chapter text)",
        "es": "Persuasive Speaking (texto del capítulo, en inglés)"
      },
      "url": "https://alg.manifoldapp.org/read/exploring-public-speaking-the-free-dalton-state-college-public-speaking-textbook-edition-4-2-2023/section/854ab4c2-e2c0-4c50-8a85-ef9d3d4bcab8",
      "why": {
        "en": "TEMPORARY PLACEHOLDER. Read the definition of persuasion in the chapter text.",
        "es": "MARCADOR TEMPORAL. Lee la definición de persuasión en el texto del capítulo."
      }
    }
  ],
  "cards": [
    {
      "id": "c01",
      "type": "intro",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Why goals matter",
        "es": "MARCADOR TEMPORAL. Por qué importan las metas"
      },
      "body": {
        "en": [
          "TEMPORARY PLACEHOLDER. A speaker starts by deciding what the audience should believe or do."
        ],
        "es": [
          "MARCADOR TEMPORAL. Un orador empieza por decidir qué debe creer o hacer el público."
        ]
      },
      "sourceIds": [
        "s2"
      ],
      "readingIds": [
        "r1",
        "r2"
      ]
    },
    {
      "id": "c02",
      "type": "vocabulary",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Words for today",
        "es": "MARCADOR TEMPORAL. Palabras de hoy"
      },
      "terms": [
        "persuasion",
        "attitude",
        "claim"
      ],
      "sourceIds": [
        "s2"
      ]
    },
    {
      "id": "c03",
      "type": "concept",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Three possible goals",
        "es": "MARCADOR TEMPORAL. Tres metas posibles"
      },
      "body": {
        "en": [
          "TEMPORARY PLACEHOLDER. A speaker may reinforce a belief, change a belief or encourage action."
        ],
        "es": [
          "MARCADOR TEMPORAL. Un orador puede reforzar una creencia, cambiarla o motivar una acción."
        ]
      },
      "image": {
        "src": {
          "en": "media/learn/u6-schema-features/goals.en.svg",
          "es": "media/learn/u6-schema-features/goals.es.svg"
        },
        "present": false,
        "kind": "diagram",
        "alt": {
          "en": "TEMPORARY PLACEHOLDER. Three side-by-side goals.",
          "es": "MARCADOR TEMPORAL. Tres metas lado a lado."
        },
        "credit": "Example only (no file): a per-language diagram",
        "license": "original"
      },
      "sourceIds": [
        "s2"
      ]
    },
    {
      "id": "c04",
      "type": "example",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Effective or not?",
        "es": "MARCADOR TEMPORAL. ¿Eficaz o no?"
      },
      "examples": [
        {
          "kind": "example",
          "label": {
            "en": "Effective use",
            "es": "Uso eficaz"
          },
          "text": {
            "en": "TEMPORARY PLACEHOLDER. \"Join us Friday: one hour helps twenty families.\"",
            "es": "MARCADOR TEMPORAL. \"Únete el viernes: una hora ayuda a veinte familias.\""
          },
          "why": {
            "en": "TEMPORARY PLACEHOLDER. It asks for one clear action and gives a reason.",
            "es": "MARCADOR TEMPORAL. Pide una acción clara y da una razón."
          }
        },
        {
          "kind": "nonExample",
          "label": {
            "en": "Misuse",
            "es": "Mal uso"
          },
          "text": {
            "en": "TEMPORARY PLACEHOLDER. \"Everyone cool is going, so you have to.\"",
            "es": "MARCADOR TEMPORAL. \"Todos los populares van, así que tienes que ir.\""
          },
          "why": {
            "en": "TEMPORARY PLACEHOLDER. It pressures instead of giving a reason.",
            "es": "MARCADOR TEMPORAL. Presiona en lugar de dar una razón."
          }
        }
      ],
      "sourceIds": [
        "s2"
      ]
    },
    {
      "id": "c05",
      "type": "practice",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Try it out loud",
        "es": "MARCADOR TEMPORAL. Pruébalo en voz alta"
      },
      "mode": "partner",
      "minutes": 3,
      "prompt": {
        "en": "TEMPORARY PLACEHOLDER. Tell a partner one goal you could have for a speech about the school garden.",
        "es": "MARCADOR TEMPORAL. Dile a un compañero una meta que podrías tener para un discurso sobre el huerto escolar."
      },
      "frames": {
        "en": [
          "My goal is to ___ .",
          "I chose it because my audience ___ ."
        ],
        "es": [
          "Mi meta es ___ .",
          "La elegí porque mi público ___ ."
        ]
      },
      "tips": {
        "en": [
          "TEMPORARY PLACEHOLDER. Speak in one or two sentences.",
          "TEMPORARY PLACEHOLDER. Switch roles and listen."
        ],
        "es": [
          "MARCADOR TEMPORAL. Habla en una o dos oraciones.",
          "MARCADOR TEMPORAL. Cambien de papel y escucha."
        ]
      },
      "sourceIds": [
        "s2"
      ]
    },
    {
      "id": "c06",
      "type": "takeaways",
      "heading": {
        "en": "TEMPORARY PLACEHOLDER. Key takeaways",
        "es": "MARCADOR TEMPORAL. Ideas clave"
      },
      "points": {
        "en": [
          "Choose a goal before you write.",
          "Match the goal to your audience."
        ],
        "es": [
          "Elige una meta antes de escribir.",
          "Adapta la meta a tu público."
        ]
      },
      "sourceIds": [
        "s2"
      ]
    }
  ]
}
```

## Example objective checks
`docs/learn/examples/objective-checks.example.json`. Placeholder questions, written against the real w13d1 objectives.

```json
{
  "$comment": "TEMPORARY PLACEHOLDER. Example of data/learn/objective-checks.json: one or two quick checks per lesson day, written against that day's objectives in lessons.json. objectivesRev is printed by the validator; if the day's English objectives change, the checks are hidden from students until someone re-checks them. Kept in docs/ (never deployed).",
  "schema": 1,
  "days": {
    "w13d1": {
      "status": "placeholder",
      "review": {
        "en": "draft",
        "es": "draft"
      },
      "objectivesRev": "e5509a11",
      "checks": [
        {
          "id": "goal",
          "aligns": "learn",
          "kind": "single",
          "prompt": {
            "en": "TEMPORARY PLACEHOLDER. What will you look for in today's commercial?",
            "es": "MARCADOR TEMPORAL. ¿Qué vas a buscar en el comercial de hoy?"
          },
          "options": [
            {
              "id": "a",
              "text": {
                "en": "Ethos, pathos and logos, and whether each was used fairly",
                "es": "Ethos, pathos y logos, y si cada uno se usó con justicia"
              },
              "correct": true,
              "feedback": {
                "en": "Yes. That is today's learning objective.",
                "es": "Sí. Ese es el objetivo de aprendizaje de hoy."
              }
            },
            {
              "id": "b",
              "text": {
                "en": "How much the product costs",
                "es": "Cuánto cuesta el producto"
              },
              "correct": false,
              "feedback": {
                "en": "Not yet. Reread the goal: it is about how the ad persuades.",
                "es": "Todavía no. Vuelve a leer la meta: se trata de cómo persuade el anuncio."
              }
            }
          ],
          "explanation": {
            "en": "The learning objective tells you what to look for and how you will show it.",
            "es": "El objetivo de aprendizaje te dice qué buscar y cómo lo vas a demostrar."
          }
        },
        {
          "id": "frame",
          "aligns": "lang",
          "kind": "single",
          "prompt": {
            "en": "TEMPORARY PLACEHOLDER. Which sentence uses today's language frame?",
            "es": "MARCADOR TEMPORAL. ¿Qué oración usa el marco de lenguaje de hoy?"
          },
          "options": [
            {
              "id": "a",
              "text": {
                "en": "The ad uses pathos when it shows a lost puppy.",
                "es": "El anuncio usa pathos cuando muestra a un cachorro perdido."
              },
              "correct": true,
              "feedback": {
                "en": "Yes: it names the appeal and when it happens.",
                "es": "Sí: nombra la apelación y cuándo ocurre."
              }
            },
            {
              "id": "b",
              "text": {
                "en": "The ad is good.",
                "es": "El anuncio es bueno."
              },
              "correct": false,
              "feedback": {
                "en": "Not yet. Name the appeal and say when the ad uses it.",
                "es": "Todavía no. Nombra la apelación y di cuándo la usa el anuncio."
              }
            }
          ],
          "explanation": {
            "en": "The frame is \"The ad uses ___ when it ___.\"",
            "es": "El marco es \"El anuncio usa ___ cuando ___\"."
          }
        }
      ]
    }
  }
}
```

## Example narration list
`docs/learn/examples/narration.example.json`

```json
{
  "$comment": "Example of data/narration.json: the recordings that exist or are planned. A recording plays only when present is true, its rev matches the current script, and (for students) reviewed is true. Kept in docs/ (never deployed).",
  "schema": 1,
  "items": {
    "concept:u6-understanding-persuasion:c01": {
      "en": {
        "present": false,
        "reviewed": false,
        "rev": "2ce2c661"
      },
      "es": {
        "present": false,
        "reviewed": false,
        "rev": "7bea1af5"
      }
    },
    "concept:u6-understanding-persuasion:c04": {
      "en": {
        "present": false,
        "reviewed": false,
        "rev": "86a3571c"
      },
      "es": {
        "present": false,
        "reviewed": false,
        "rev": "60de1b8b"
      }
    },
    "pron:u6-understanding-persuasion:persuasion": {
      "en": {
        "present": false,
        "reviewed": false,
        "rev": "c8e931a6"
      },
      "es": {
        "present": false,
        "reviewed": false,
        "rev": "d6f65f4d"
      }
    },
    "day:w13d1:learn": {
      "en": {
        "present": false,
        "reviewed": false,
        "rev": "bd691bda"
      },
      "es": {
        "present": false,
        "reviewed": false,
        "rev": "c2a5c43b"
      }
    }
  }
}
```
