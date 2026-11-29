# Extended Learning: architecture proposal (optional enrichment lessons)

**Status:** built in C8 (Nov 25, 2026) as described below, with both entry points (a Learning Labs card and the "Finished early?" link) and lessons always available once approved (no unit lock, no class period needed). The five Special Occasion lessons are drafts. Record: `C8_INTEGRATION_REVIEW.md`. (Originally a proposal for Mr. Bennett's review.)

The first area, **Special Occasion & Real-World Speaking**, follows ChatGPT's outline in the C1 handoff (`VISUALS_AND_EXTENSION.md`).

## What Extended Learning must be
| Requirement | How the design meets it |
| --- | --- |
| Open without finishing the core course; usable by former students returning as a practical resource | No dependence on unit release or completion. No class period (block group) or semester needed: lessons don't use the schedule. A pathway choice (high school or college) is enough, and only decides which extension cards appear. |
| Optional and ungraded | No points, no grading words, no checklist items, no Weekly Grading Checkpoint entries. "Optional" is shown on every page. |
| Independent of the semester calendar | No lesson keys and no dates. Never in Today's Lesson stages, the calendar, Upcoming Deadlines or Quick Teach. |
| Never overdue or required | Nothing is "due", "missing" or "late". No reminders. |
| The six core units are preserved | No unit 7. Core lessons keep `u1`–`u6` ids and planned-day placements. |
| Same renderer, narration and accessibility | The same lesson file format, guided note cards, printable version, narration ids and validator |
| Independent progress records | Each enrichment lesson has its own placement record (`<id>@extended`), separate from any core lesson |
| No fabricated lesson keys, no second scheduler | Enrichment lessons are listed in their own section of the manifest, by area, not by day |

## The design, all backward compatible (schema stays 1)

### 1. Lesson ids
- **Format:** `x-<area>-<topic>`. The area is a short word; the topic is lowercase words joined by hyphens. Examples:
  - `x-occasion-match` (Match the occasion);
  - `x-occasion-introduce` (Introduce a speaker);
  - `x-occasion-toast` (Give a toast).
- **Why the `x-` prefix:**
  - It can never be mistaken for a core unit.
  - Existing ids (`u1`–`u6`) and their validation are unchanged.
- **Same file format:** the same lesson file, in the same folder (`site/data/learn/x-occasion-toast.json`).

### 2. Alignment
- Enrichment lessons use `alignment.area` (for example `"special-occasion"`) **instead of** `alignment.unit`.
- `module`, `topic`, `textbook` and `related` work as before.
- The validator will require exactly one of `unit` (core) or `area` (enrichment). It will refuse a unit number on an `x-` lesson, so there is no unit 7.

### 3. Manifest: a separate `extended` section
```json
{
  "schema": 1,
  "placements": [ … core placements by planned day, unchanged … ],
  "extended": {
    "areas": [
      { "id": "special-occasion", "order": 1,
        "title": { "en": "Special Occasion & Real-World Speaking", "es": "Discursos para ocasiones especiales y la vida real" },
        "summary": { "en": "…", "es": "…" } }
    ],
    "lessons": [
      { "lesson": "x-occasion-match", "area": "special-occasion", "order": 1 },
      { "lesson": "x-occasion-introduce", "area": "special-occasion", "order": 2, "awaiting": true }
    ]
  }
}
```
**How readers handle it:**
- **Today's readers** (L1/L2 core, calendar, checklist) only read `placements`, so they ignore `extended`.
- **The validator** will check the new section:
  - ids are `x-` ids, and areas exist;
  - order is set, and `awaiting` is used as for core placements;
  - **no `key` field is allowed**, which keeps out fabricated lesson keys.

### 4. Placement and progress
- **Fixed placement.** An enrichment lesson has exactly one placement, `{ id: "<lesson>@extended", kind: "extended" }`.
- **Progress** uses the same `speakup-learn-v1` record shape as core lessons (viewed, finished, attempted, correct; never choices or text).
  - Records are stored under `x-occasion-toast@extended`.
  - The saved-data reader will accept `@extended` alongside `@wWWdD`.
- **No stage.** `SLLearn.forMeeting` never returns enrichment lessons, so they can never enter Today's Lesson, objective checks or stages.

### 5. Where students find it (no new primary tab)
- **Catalog:** `#/extended`, listing the areas and their lessons.
- **Proposed entry points:**
  - a card in **Learning Labs**, "Extended Learning: optional";
  - a link in the Today's Lesson "finished early?" area, once Guided Learning exists (L5).
- **The lessons themselves** open in the same renderer at `#/concept/<id>`. The header reads "Extended Learning · Optional" instead of "Learn Today's Concept", and there is no Review label.
- **Availability:** always available once approved. Enrichment lessons are not locked to unit releases (decision for Mr. Bennett: or available after Unit 1).
- **Pathways:** college-only cards and lessons follow the existing college gate.

### 6. Production and review
- **Drafts are handled like core lessons.** Draft and placeholder enrichment lessons are teacher view and preview only. The production filter leaves out unapproved `x-` lessons, their manifest entries, recordings and media, exactly as for core lessons.
- **Rights and sources:** the same rules. Tributes and farewells never ask for personal loss details, and practice scenarios are fictional. The outline already does both.

## What the L2 renderer already supports
- **Content and placement:** `guided()` and `printable()` take any lesson and a placement `{ kind }`. They don't look at lesson keys, units or dates.
- **Header label:** an `extended` kind needs only a new label, a two-line change.
- **Everything else carries over unchanged:** card types, MLL scaffolds, the printable version, the visual rules, the narration ids (the `concept:`, `vocab:`, `check:` namespaces accept any lesson id once the id pattern allows `x-`) and the production filter.

## Changes needed in a future slice (estimate: one small slice after L5)
1. Validator: the `x-` id pattern, the `alignment.area` rule, and validation of the manifest's `extended` section.
2. Narration id patterns: accept `x-` ids.
3. Saved-data reader: accept `@extended` placement ids.
4. `#/extended` catalog, the "Optional" header label, and a Learning Labs card.
5. Production filter: apply to the `extended` section, filtering its entries the same way.
6. Tests: no extended lesson ever appears in stages, the calendar, the checklist or Upcoming Deadlines; no due or overdue wording; independent progress; filtering.

## Sources for the first area
- **Textbook:** *Exploring Public Speaking 4e* (LibreTexts), Chapter 15, Special Occasion Speaking. College readers use the Manifold 4.2 equivalent, once the crosswalk confirms it.
- **Other material:** appropriately licensed resources and useful concepts from the legacy curriculum, synthesized into original note cards under the same rights rules.

## Decisions for Mr. Bennett
1. Approve the `x-` id convention and the separate `extended` manifest section.
2. Where students enter Extended Learning: a Learning Labs card, the "finished early?" link in Today's Lesson, or both.
3. Whether enrichment lessons are always available (recommended, including for returning former students), or available after Unit 1.
4. Which of the nine proposed mini-lessons to draft first.
