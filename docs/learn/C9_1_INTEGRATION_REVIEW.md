# C9.1 integration review: corrected Unit 1 infographics and Unit 3 artwork

**Nov 26, 2026 (Claude).** ChatGPT's handoff `C9.1-visual-handoff-for-Claude.zip`, built on C9 `f960b36`. It is integrated over C10.2 (`eddb9bf`) and remains a draft. Nothing is approved, pushed or deployed, and no ElevenLabs credits were spent. All 52 handoff files matched ChatGPT's `SHA256SUMS.txt`; a copy is kept as `docs/learn/visuals/c91-handoff-SHA256SUMS.txt`, and the tests compare every placed file with it.

**Mr. Bennett's decisions (Nov 26):**
- Place the seven primary Unit 3 illustrations as drafts, so he can judge the style in context.
- Hold the new transactional-model infographic, because it repeats the accurate c04 diagram.

## 1. Unit 1: six corrected infographics (English and Spanish)

| Design | Placed on | Review |
| --- | --- | --- |
| 01 Communication happens together | **held** (proposed for u1-transactional-communication c01) | Accurate (simultaneous exchange, shared context, noise either way, "Neither role is fixed"), but it repeats c04's model diagram almost element for element. The c04 diagram is unchanged. |
| 02 Rehearse from keywords | u1-keyword-rehearsal c03 | A short cue card (guitar • first lesson • patience • keep practicing), matching the lesson's example. Flexible posture and gaze ("sitting or standing"; "when comfortable and appropriate"); approved accommodations. |
| 03 Notice nerves without judging | u1-speech-anxiety c03 | It describes possible signs rather than universal symptoms, recommends private support from the teacher, and says "No strategy guarantees that nerves disappear." Its photo is the lesson's own c01 hero (I-51). |
| 04 Delivery that supports meaning | u1-delivery-fundamentals c04 | Voice, gestures, posture ("sitting or standing can work") and audience connection ("when comfortable and appropriate"), respecting cultural differences and approved accommodations. It says that eye contact and posture alone do not prove attention. Its photo is the lesson's c01 hero (I-51). |
| 05 Noise is more than sound | u1-communication-barriers c03 (comparison) | Physical, semantic and internal noise, plus protecting attention. No devices are shown. Laptops are closed and earbuds put away during speeches unless an approved accommodation requires them. The phone footer is close to the policy, but not its words (I-51). The last line of box 4 touches the box border (I-50). |
| 06 Feedback in one classroom exchange | u1-transactional-communication c05 | Labelled as "an example of clarification, not the complete transactional model". It uses the lesson's own exchange ("Open the outline." / "The speaking outline?"). The table legs run into the footer (I-50). |

**Terminology:** retroalimentación, interlocutor, esquema de exposición, público, profesor and audífonos match `TERMINOLOGY.md`. The Spanish still needs Mr. Bennett's review (I-01).

**How they are shown:**
- Each card's image has `src: {en, es}`, so readers see their own language's file. Kind is diagram (comparison for 05), so **Enlarge** works.
- A short alt ("Infographic: <title>. <subtitle>"), and ChatGPT's full text equivalent in the new `text` field. It appears folded under the picture as **Text version of this graphic** / **Versión en texto de este gráfico**: one click opens it, it is 44 px tall, and it is escaped.
- The text version is not printed and **never narrated**.
- ChatGPT's caption and an AI-assisted credit.

**Safety:** no script, event handlers, foreignObject or outside files. Each SVG has `lang`, a title and a description. Two SVGs embed the C9 scene photo as a JPEG data URI; the browser test confirms it paints when the SVG is shown as an image.

**Placement tool:** `tests/tools/visual-place.py` now also takes localized rows (`assets`/`src` per language, `kind`, `alt`, `text`, `credit`) and the placement file's `date` and `note`. It still never replaces an existing image, and running it again changes nothing.
- Placement files: `docs/learn/visuals/c91-unit1-placements.json` (with `held`) and `c91-unit3-placements.json` (with `alternates`).
- Hash manifests: `c91-unit1-visual-integrity.sha256` and `c91-unit3-visual-integrity.sha256`.

## 2. Unit 3: editorial illustrations (drafts)

The seven primary 1600 × 900 vector scenes are placed as **hero** images on the seven intro cards (c01). The three alternates (08 evaluate two sources, 09 exhibit context, 10 meaningful closing) stay in the handoff. The two diagrams in each lesson are kept.

These are flat editorial drawings, **not** the cinematic photographic standard. The photographic refresh remains open (I-47).

Fictional historical material is labelled with ChatGPT's captions in both languages:
- "Illustration: fictional people and mural, not a historical source."
- "Illustration only; use verified historical sources in your speech."
- "Fictional exhibit; verify actual historical evidence."
- "Illustration only. A true story must be supported by a credible source."
- "The map is illustrative, not geographic evidence."

The credit says "fictional people and settings, not Wyandotte students". There are no phones or headphones.

**Style note (I-51):** the same three seated classmates and the same standing figures recur across the scenes.

## 3. Narration is protected

No script changed:
- **Inventories:** the lesson inventory (1,920 rows) and the daily inventory (810 rows) are identical to C10.2.
- **Version bumps:** the lesson version bumps (one patch per lesson) change no script revision.
- **Test:** a C10.2 test proves that adding, replacing or removing any picture, alt text or caption never changes a narration revision.
- **Text versions:** they are not narration scripts.
- **Recordings:** nothing needs re-recording, and no credits were spent.

## 4. Coverage

New instructional pictures per unit, toward Mr. Bennett's target of about ten:

| Unit | New pictures |
| --- | --- |
| Unit 1 | **8** (3 C9 scenes + 5 infographics) |
| Unit 2 | 9 (small crops) |
| Unit 3 | **7** (drafts) |
| Unit 4 | 3 |
| Unit 5 | 3 |
| Unit 6 | 3 |

There are 128 card visuals in all, and 90 diagrams and comparisons are kept. `VISUAL_COVERAGE.md` and `visual-inventory.csv` are regenerated; `visual-report.py` now reports C9.1 separately.

## 5. Tests

**Unit tests: 400 pass**, including the new `learn-c91.test.mjs` (6 tests). It checks:
- byte-for-byte handoff hashes;
- held items out of `site/`;
- SVG safety and metadata;
- the device policy, accommodation and anxiety wording;
- captions on fictional history;
- the renderer's text version (EN/ES, escaped, not printed, validated as a language pair).

Four existing assertions were updated transparently with comments:
- the C9 change note may be followed by C9.1's;
- the draft-media count is now + 17;
- the version helper adds one patch for C9.1 lessons.

**Browser: `tests/browser/learn_c91.py` 25/25.** It covers:
- EN and ES, light and dark, at 1440 × 900;
- Enlarge open and Esc;
- the text version;
- embedded photos painting;
- Unit 3 heroes at 16:9 with captions;
- 200% zoom with no sideways scroll;
- print (pictures in the reader's language, no Enlarge or text box);
- the production artifact (draft pictures return 404).

All earlier suites pass (see the test results).

## 6. Outstanding

- **I-50 (ChatGPT):** two layout defects. Box 4's text touches its border on 05; the table legs reach the footer on 06. Footers sit high in their bar.
- **I-51 (Mr. Bennett):**
  - photo repeated within two lessons;
  - phone wording ("turned in at school entry" vs "surrendered at the security screening") and earbuds during discussions;
  - small body text on the card;
  - recurring Unit 3 figures;
  - English-only credits.
- **I-47:** the photographic Unit 3 refresh and Units 4–6 coverage.
- **Reviews:** human Spanish review and manual VoiceOver review of the infographics and their text versions (I-01).
