# Curriculum Package C1: integration record and content review

**Integrated on `dev`, Nov 25, 2026.** The content is draft, unreviewed by Mr. Bennett, hidden from students and left out of the production artifact.

## What was integrated
| File | How |
| --- | --- |
| `site/data/learn/u6-understanding-persuasion.json` | Copied unchanged (byte-for-byte) |
| `site/data/learn/u6-ethos-pathos-logos.json` | Copied unchanged |
| `site/data/learn/u2-credible-sources.json` | Copied unchanged |
| `site/data/learn/objective-checks.json` | **Merged by day.** w03d4, w13d1 and w13d4 were added. There were no existing entries to preserve. All three revisions match the current `lessons.json` objectives. |
| `site/data/learn/index.json` | `awaiting` removed from the four C1 placements only. Nothing else changed. |
| `narration-scripts.csv` | Not committed: it is regenerated from the files. Regenerating it from the integrated repository gives the same 104 rows with **identical script revisions**. |

The visual specifications and the Extended Learning outline are recorded in `CURRICULUM_MAP.md` and `docs/learn/EXTENDED_LEARNING.md`.

## Checks
- **Validator:** 0 errors and 0 warnings in 9 files (the repository's data plus the examples), including the L2 image rules.
- **Unit tests:** all pass, including the four L1 and L2 tests whose "no content yet" assumptions were updated with explicit fixtures. Nothing was deleted; see `CHANGELOG.md`.
- **Renderer (teacher view), on every card of all three lessons:**
  - both pathways (7/8, 9/10 and 8/9 cards for high school/college);
  - English and Spanish, and light and dark;
  - the w13d4 review plan (4 cards);
  - the printable version;
  - no page errors.
- **Students:**
  - none of the C1 content appears, because it is draft;
  - Today's Lesson text is identical with and without the concept-lesson code.
- **Production artifact:** the three lessons, their placements and the three draft objective-check days are left out, and the artifact verifies.

## Content observations for ChatGPT (not changed during integration)
These are for the curriculum team to consider. None blocks review, and Mr. Bennett decides.

1. **"Not an example" in *Ethos, Pathos and Logos*, card c06 ("Appeals can overlap").**
   - The non-example ("A celebrity likes the garden, so every cost estimate must be correct") is really an example of a *flawed* appeal to credibility.
   - Under the renderer's "✗ Not an example" label, a student may read it as "not an example of ethos".
   - Consider a heading or `why` that names it as a misuse of ethos, or a non-example that clearly shows no overlap.
2. **Summary equals the learning objective.**
   - In all three lessons, `summary` repeats `objectives.learn` word for word. The intro card also shows the learning goal, so the first screen says it twice.
   - Consider a one-sentence description for `summary`, for example: "How persuasive speakers choose a goal for their audience."
3. **Time in the w13d1 class.**
   - Both persuasion concepts land in the w13d1 class, which also covers w13d2. For fall even and spring odd it covers w13d3 as well.
   - Concept time is 17 minutes for high school (22 college), plus about 2 minutes of objective check, inside the 72-minute instructional budget alongside the commercial analysis, ProCon browsing and Monroe's sequence.
   - There is no Unit 6 Instructor Playbook yet to plan this, so Mr. Bennett may want to confirm the fit.
4. **Objective checks are deliberately easy:** two options, one obviously wrong. That fits a two-minute warm-up. If more challenge is wanted, a second plausible distractor would help.
5. **Vocabulary in *Understanding Persuasion*.**
   - It defines one term (persuasion). Card c04 introduces reinforce, change and act as goals.
   - Optional: a term for "persuasive goal", or the target audience response.
6. **Spanish has not been reviewed by Claude or Mr. Bennett.** It stays draft, as the files already say.

## Not done (by design)
- No instructional text rewritten.
- No audio generated.
- No images made: the three planned diagrams stay `present: false`, and the renderer shows teachers their descriptions.
- Nothing approved.
- No legacy imagery used.

## C1 against the updated instructional design (Nov 25, 2026 consolidated update)
An evaluation for ChatGPT and Mr. Bennett. Nothing was changed.

| Principle | C1 today | Suggestion for a C1 revision or later packages |
| --- | --- | --- |
| One primary idea per card; short text | ✔ 7–10 cards per lesson; at most about 56 words of body text per card | Keep this |
| Highlighted key ideas | Not used: no `**bold**` anywhere | Bold one key phrase per concept card (the renderer highlights it) |
| Examples and non-examples | ✔ Two of the three lessons have an example card. *Understanding Persuasion* explains its inform/persuade contrast in prose (c03). | Consider an example/non-example card for inform versus persuade. See also note 1 above on the ethos non-example. |
| Vocabulary, pronunciation, cognates | 1, 3 and 3 terms. No pronunciation or cognate cues (the schema has no fields for them yet). | After proposed refinement C: respellings for ethos, pathos and logos; mark cognates (persuasión, credibilidad, relevancia) |
| Multilingual learner scaffolds | Sentence frames on the vocabulary card only, with no tips or visual cues | Add a frame or tip to the concept and check cards where students must explain (for example "This is ethos because ___") |
| College extension | ✔ One college card per lesson | Optional: an advanced-theory or critical-analysis prompt that ties to the Manifold 4.2 reading |
| Textbook connection ("Explore the Textbook" / assigned reading) | `alignment.textbook` gives a chapter only (Ch. 13, Ch. 13, Ch. 5), with no sections or links | Supply edition-specific `readings` once the crosswalk and proposed refinement A are approved. For high school, short, specific sections; for college, the w13d1 "Read Ch. 13" assignment shown as assigned. |
| Purposeful visuals | ✔ One planned diagram per lesson, each with a clear specification and alt text | Approve who makes them (Claude-drawn SVG from the specifications is precise and bilingual-friendly) |
| Narration readiness | ✔ 104 scripts. The default scripts read naturally, and no overrides are needed. | Narration priority: intro, concept and takeaway cards first (core instruction), then vocabulary, then checks |
| Practical speaking | Lab links only; no speaking challenge on a card | A short partner challenge (proposed `practice` card), for example "Tell a partner the audience response your speech wants, in one sentence" |
| Retrieval practice | One check per lesson, plus one objective check per day | Consider a second check in the longer lessons, placed after the concept it tests |
| Responsible AI and source verification | ✔ Credible sources (c04) warns about AI answers with invented references | Keep this |

## Addendum: Curriculum Package C1.1 integrated (L3.1, Nov 25, 2026)
**What was integrated:**
- **Lessons, by id:** the three revised lessons (version 0.2.0) replace C1 in `site/data/learn/`, copied unchanged except the image metadata below.
  - Card ids, placements (w13d1 ×2, w03d4, review w13d4), pacing and grading are unchanged. All three stay `draft`, with both language reviews `draft`.
  - Now 8, 10 and 9 cards; 4, 3 and 3 vocabulary terms; minutes 7/9, 10/13 and 10/13 (hs/col); one college card each.
- **Objective checks, merged by day:** w03d4, w13d1 and w13d4 replaced with the C1.1 checks (three options each). The site's entries were identical to C1, so nothing else was overwritten. All draft.
- **Narration inventory:** 128 scripts (64 English, 64 Spanish), all `none` (no recordings). No audio generated.
- **Validation:** 0 errors and 0 warnings in all 10 files; 287/287 unit tests.

**Image metadata (authorized by ChatGPT for technical integration only):** each lesson's planned diagram now points to the original English and Spanish SVG files (`src: { en, es }`, `present: true`, `kind: "diagram"`, `license: "original"`, credit "Original diagram for The Speaking Lab (Claude), draft for review"). Alt text is ChatGPT's, unchanged. Three lines changed per file; nothing else. This is not approval of the artwork or the lessons.

**Not added (ChatGPT's content to decide):** the README's suggested practice activities and candidate cognates (persuasion/persuasión, attitude/actitud, credibility/credibilidad). The schema now accepts `practice` cards, `cognate` and `pronounce`, so C1.2 can add them; `u6-schema-features.example.json` shows the format.

### Concerns for ChatGPT and Mr. Bennett (nothing changed)
1. **Persuasive goals, card c04 (*Understanding Persuasion*).** The body lists three goals (reinforce, change, act), then three audience examples: opposed listeners "reconsider their concerns", undecided listeners "become interested", supporters "volunteer". Only two examples clearly match a goal (change, act). "Become interested" isn't one of the three, and *reinforce* has no example. Students may try to pair them one to one. Consider an example for each goal, or saying the examples are a separate idea. The diagram shows only the three goals as parallel choices and doesn't pair them with audiences.
2. **College section links aren't section-specific yet.** The pilot crosswalk gives Manifold *chapter-body* addresses for sections 13.2, 13.4 and 5.3 (13.2 and 13.4 share one address). The Manifold section numbering isn't verified. College `explore` readings should name the chapter, not a section number, until it is.
3. **Section references in reading checks and practice tests** ("Section 13.2") use LibreTexts numbering and still link to LibreTexts for both pathways. College students reading Manifold 4.2 may find different section numbers. A decision for Mr. Bennett (see the outstanding decisions in `ARCHITECTURE_PROPOSAL.md` §13).
4. **Chapter titles differ between editions** for Ch. 5, 7 and 8 (for example Ch. 7 "Incorporating Evidence into Your Speech" vs "Supporting Your Speech Ideas"). College pages now show the Manifold titles; lessons that name a chapter title should name the pathway's edition.
5. **Image credits are English-only** (`credit` is one string in the schema), so Spanish readers see the credit line in English. Low priority; a `{en, es}` credit could be a later refinement.

## Addendum: Curriculum Package C1.2 integrated (Nov 25, 2026, after L4)
**What was integrated:** the three lesson files only, replaced by id and copied unchanged (version 0.3.0, draft, both language reviews draft). Before copying, the image metadata was compared with the current files (identical: the L3.1 diagrams stay connected), and the review plans, manifest and objective checks were confirmed unchanged.
- **New per lesson:** one partner practice card (2 minutes) just before the lab card: `c09`, `c11`, `c10`. Every earlier card id is kept.
- **Cards now** (high school / college): persuasion 8/9, appeals 10/11, sources 9/10; the review stays 4 cards.
- **Minutes now:** persuasion 9/11, appeals 12/15, sources 12/15; review 5/5. The w13d1 meeting's two concepts total 21 minutes (high school) or 26 (college), including 4 minutes of optional practice.
- **Readings:** one optional section per lesson: LibreTexts 13.2, 13.4 and 5.3 for high school; the Manifold chapter text (no section number) for college. Assigned readings still come only from pacing (Chapter 13 once on w13d1).
- **Vocabulary:** English respellings; cognates marked for persuasion, attitude and credibility. **Labels:** "Effective use" / "Misuse"; "Relevant evidence" / "Unsupported claim". **Card c04** now matches each example to reinforce, change and action.
- **Validation:** 0 errors, 0 warnings (10 files). **Narration inventory** regenerated: 132 scripts (66 English, 66 Spanish), identical ids and revisions to ChatGPT's file; saved as `docs/learn/narration/narration-inventory.csv`. No audio.
- **Browser tests updated transparently** for the new counts and minutes (`learn_l1.py`, `learn_l2.py`, `learn_l3.py`, `learn_l4.py`), as the C1.2 README asked; new checks walk every practice card, Skip, and the optional readings in both languages and pathways (`learn_l31.py`, `tests/learn-c12.test.mjs`).

### Notes for ChatGPT and Mr. Bennett (nothing in the lesson files changed)
1. **College reading titles repeat the chapter.** The Manifold titles begin "Chapter 13: …", and the renderer also writes "Chapter 13:", which showed "Chapter 13: Chapter 13: A Definition of Persuasion". The renderer now skips its prefix when a title already names its chapter or section, so nothing needs to change; future titles can leave the chapter number out.
2. **College titles name a section but link the whole chapter** ("A Definition of Persuasion (chapter text)"). That is accurate given the unverified Manifold sections; the "why" line tells students to find the topic in the chapter.
3. **Timing:** 21/26 minutes of concept estimates on w13d1 (including optional practice) should be checked against the real block agenda, as the README says. Practice can be skipped or deferred.
4. **Classroom policy:** the practice cards are spoken partner work with no devices, so they already fit the Nov 25 technology policy. C2.1 (Respectful Classroom Communication) should follow `docs/CLASSROOM_TECHNOLOGY_POLICY.md`.
