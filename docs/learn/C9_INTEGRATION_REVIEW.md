# C9 integration record: visual and multimedia enhancement (first package)

**Nov 25, 2026.** Baseline: C8 (`0f7b626`, 384 tests). Package: `speaking-lab-C9-visual-handoff-updated.zip` (ChatGPT; 69 inventory selections, 29 newly generated). Everything stays **draft**; nothing is approved, deployed, pushed or merged. No audio or video. This is the first visual package, not the finished redesign.

## What students see (draft, development preview and teacher view only)
- **Scenario opening cards (10):** a large, image-first scene above the heading on the intro card of Speech Anxiety, Respectful Audience, Delivery Fundamentals (Unit 1), Plan a Process, Concrete Directions, Step Visuals (Unit 4), Stories and Attention, Vivid Details (Unit 5), Debatable Question and Claim and Arguments (Unit 6). The card's own essential question and objectives follow, so the picture connects to the learning goal.
- **Small contextual images (9, Unit 2):** the 551 × 270 crops on each lesson's intro card, at their own width (never stretched), after the text. Diagrams on c03/c04 are unchanged.
- **Practice and concept cards (2):** a practice prompt on Rehearsing Your Narrative c07 ("Try one pause and one purposeful gesture…") and an evidence question on Persuasive Slides c04 (the generated chart "is part of the illustration, not real data").
- **Not every card has an image.** One scene per lesson at most; no image was added to a card that already had a diagram.

## Placement proposal (applied as drafts)
| Lesson | Card | Layout | Asset | Why |
| --- | --- | --- | --- | --- |
| `u1-speech-anxiety` | c01 | hero | `01-nervous-student-finds-her-voice.webp` | Opening scenario: a relatable moment before speaking (text-free). |
| `u1-respectful-audience` | c01 | hero | `03-attentive-classroom.webp` | Audience norms opening: classmates listening to a speaker. |
| `u1-delivery-fundamentals` | c01 | hero | `06-confident-classroom-presentation.webp` | Delivery opening: posture, voice and gesture in a real classroom moment. |
| `u2-audience-analysis` | c01 | inline · small | `01-audience-analysis.webp` | A speaker adapting to listeners. Small contextual crop (551 × 270): kept at its own size. |
| `u2-listening-peer-feedback` | c01 | inline · small | `03-listening-peer-feedback.webp` | Two classmates discussing a draft: feedback in action. Small contextual crop (551 × 270): kept at its own size. |
| `u2-topic-and-purpose` | c01 | inline · small | `04-topic-and-purpose.webp` | Thinking through ideas before choosing a topic. Small contextual crop (551 × 270): kept at its own size. |
| `u2-gale-search-strategies` | c01 | inline · small | `05-gale-search-strategies.webp` | Focused research at a laptop (not the actual Gale interface). Small contextual crop (551 × 270): kept at its own size. |
| `u2-credible-sources` | c01 | inline · small | `06-credible-sources.webp` | Reading a source closely. Small contextual crop (551 × 270): kept at its own size. |
| `u2-reading-research-notes` | c01 | inline · small | `07-reading-research-notes.webp` | Taking notes while reading. Small contextual crop (551 × 270): kept at its own size. |
| `u2-oral-citations` | c01 | inline · small | `08-oral-citations.webp` | Speaking from a note card: citing aloud. Small contextual crop (551 × 270): kept at its own size. |
| `u2-speech-outlines` | c01 | inline · small | `09-speech-outlines.webp` | Arranging cards: organizing an outline. Small contextual crop (551 × 270): kept at its own size. |
| `u2-supporting-evidence` | c01 | inline · small | `10-supporting-evidence.webp` | Explaining an idea to a classmate with support. Small contextual crop (551 × 270): kept at its own size. |
| `u4-plan-process` | c01 | hero | `repotting-a-plant.webp` | Opening scenario: materials, sequence and a visible outcome. |
| `u4-concrete-directions` | c01 | hero | `measuring-and-mixing.webp` | Precise measurements and signposts. Caption: Illustration only. Food demonstrations need Mr. Bennett's approval and allergy and hygiene precautions. |
| `u4-step-visuals` | c01 | hero | `showing-a-process-on-screen.webp` | An enlarged visual helps the back row see the step. Caption: Illustration only, not permission for hot-water demonstrations. Follow your teacher's safety rules. |
| `u5-stories-attention` | c01 | hero | `telling-a-personal-story.webp` | Opening scenario: what helps listeners follow and care? |
| `u5-vivid-details` | c01 | hero | `connecting-a-story-to-listeners.webp` | Pairs with the show-versus-tell model on c03. |
| `u5-narrative-rehearsal` | c07 | inline | `expressive-story-delivery.webp` | Practice card: supporting imagery for speaking practice. Caption: Try one pause and one purposeful gesture as you practice. Sitting or standing are both fine. |
| `u6-debatable-question` | c01 | hero | `civic-argument.webp` | Opening scenario: a debatable public decision (not an actual meeting or endorsement). |
| `u6-claim-arguments` | c01 | hero | `presenting-a-position.webp` | Opening scenario: what claim, evidence and reasoning would listeners need? |
| `u6-persuasive-slides` | c04 | inline | `presentation-with-evidence-visuals.webp` | Concept card: what makes a slide visual evidence. Caption: The chart on the screen is part of the illustration, not real data. What would it need to count as evidence? |

## Held or not used (8)
| Asset | Reason |
| --- | --- |
| `02-the-speaking-lab-communication-process.webp` | English-only infographic; shows a turn-taking (linear) exchange. Keep the accurate transactional model (u1-transactional-communication). Needs a simultaneous-exchange correction and a Spanish version. |
| `04-keyword-rehearsal-in-the-speaking-lab.webp` | English-only; eye-contact and posture callouts need accommodation-aware wording; Spanish version needed. |
| `05-speech-anxiety-what-you-may-feel.webp` | English-only; symptom reassurance is overgeneralized (not medical guidance); Spanish version needed. |
| `07-the-speaking-lab-strong-delivery.webp` | English-only; eye-contact and posture language must honor approved accommodations; Spanish version needed. |
| `08-noise-and-communication-barriers.webp` | English-only; depicts phones in class (conflicts with the classroom technology policy); Spanish version needed. |
| `09-feedback-in-action-classroom-loop.webp` | English-only; would need to be framed as one feedback example, not the whole transactional model; Spanish version needed. |
| `10-turning-nerves-into-courage.webp` | Not used: same student and scene as the speech-anxiety opening (01); the glowing light is decorative. Available for a future card. |
| `02-listening-peer-feedback.webp` | Not used: the listening lesson uses 03 (two students discussing a draft), which shows feedback rather than only listening. |

## Renderer refinements (same architecture)
- Optional image fields (validated): `layout` (`hero` = image first, across the card; `inline`), `size: "small"` (never wider than its pixels), `width`/`height` (the file's pixels; the page reserves space and never stretches). A hero needs at least 1200 px. Raster images without a size get a warning.
- Scene artwork (raster illustrations) is shown edge to edge with a soft shadow (no white panel), in light and dark; hero images keep their proportions (never cropped) and are capped by the window height; in print they are at most 2.6 inches tall.
- **Enlarge** stays on diagrams and comparisons (the detailed graphics); scenes don't need it. Keyboard, focus, screen reader (alt text from the inventory, bilingual), 200% zoom and print are tested (`tests/browser/learn_c9.py`).
- **For future packages:** add rows to a placement file like `docs/learn/visuals/c9-placements.json` and run `python3 tests/tools/visual-place.py <file> --from <handoff>`; it copies only the optimized WebP, reads the pixel size, sets the card image, records a change note and writes the hash manifest. It never replaces an existing image. `tests/tools/visual-report.py` regenerates `visual-inventory.csv` and `VISUAL_COVERAGE.md` (tested to be current).

## Performance
21 WebP files, 2.6 MB in all (full-resolution 160–270 KB each; small crops 17–31 KB). Lazy loading: a lesson loads only the visible card's picture (a hero opening card transfers under 400 KB of images, tested). The 42 MB of original PNGs stay in the handoff archive (not in `site/` or the repository). Draft lessons' media, scenes included, are left out of production (tested: 404).

## Academic integrity of the visuals (review)
- The accurate **transactional model** stays; the generated "communication process" infographic shows a turn-taking exchange and is held.
- **Accommodations:** the delivery and rehearsal infographics tell everyone to make eye contact and stand tall; held until the wording honors approved accommodations. The practice caption on Unit 5 says sitting or standing are both fine.
- **Technology policy:** the noise infographic shows phones in class; held. The Gale scene is described as "a laptop screen", not the real interface.
- **Safety:** the Unit 4 food and hot-water scenes carry an illustration-only caption with the teacher-approval, allergy, hygiene and no-hot-water rules.
- **Evidence:** the Unit 6 chart is labeled illustrative, never data.
- **People:** every credit says AI-generated, fictional people and setting, not Wyandotte students. The scenes show a range of students; reviewers should still look for repetition (the same few faces recur across units) and cultural representation (I-47).

## Counts
52 lessons; 116 card visuals (90 diagrams and comparisons kept, 21 C9 scenes, 5 C8 scene illustrations); narration unchanged (1,920 scripts: alt text and captions are not narrated). Validator 59 files, 0 errors, 0 warnings.

## Outstanding (instructional and accessibility)
- **I-46:** six Unit 1 infographics need corrections and Spanish versions before use.
- **I-47:** Unit 2 needs full-resolution artwork (the crops are small); Unit 3 has no new artwork; Units 1–6 are at 3, 9, 0, 3, 3 and 3 new pictures toward about ten each. Repeated faces across units.
- **I-43:** the C8 scene illustrations (SVG) still have no Enlarge; model speeches are small on a normal card.
- Manual VoiceOver on a district MacBook (release requirement) and a human Spanish review of the new alt text and captions.
