# C12 Phase D: four language-support levels (draft, Nov 27, 2026)

**What the levels are.** The level sets how much support appears *first*. It is a learning preference that the student chooses. It is **not** a measured English level, and no formal proficiency labels are used.

**What is the same at every level:**
- the same goals, objectives, cards, checks, practice questions, SkillScore rules and achievements;
- access to narration, translation, vocabulary, accommodations and every other support, which stays available at every level. Nothing is removed; at the higher levels supports start folded and open with one click.

**What never happens:**
- **No penalty:** SkillScore and the Unit Review never read the level, and using a support never changes a score.
- **No automatic change:** only the student changes the level, in Preferences. The one exception is the English Language Development pathway, which sets level 1 as its first default when no level has been chosen yet. SkillScore never moves a student between levels.

## The four levels

| | 1 · Understanding Together | 2 · Building Connections | 3 · Growing Independence | 4 · Independent Application |
| --- | --- | --- | --- | --- |
| Spanish side by side | Always on | One switch away | One switch away | One switch away |
| Vocabulary, sentence frames and the language-help panel | Open, bilingual | Open, with translations | Panel starts folded; translations stay visible when opened | Panel starts folded; academic English first |
| Journal sentence starters | Open, plus a short step list | Open | Open | Folded ("optional"), one click away |
| Vocabulary in Beyond the Podium and Research | Open | Folded | Folded | Folded |
| Default for | the English Language Development pathway | the high school and college pathways | (student's choice) | (student's choice) |

**Stored values:** `speakup-support-level` keeps the values `guided`, `supported` and `independent` exactly as before, so earlier choices keep their meaning. The new value `growing` is level 3. No migration was needed, and backups include the preference as before.

## Accessibility (tested)

- **Preferences:** a `fieldset` with the legend "Language support" holds four labelled radio buttons. The arrow keys move between levels, and focus stays on the chosen level after the page redraws.
- **Display:** English and Spanish labels. At 200% zoom there is no sideways scrolling. Dark and light themes both work.
- **Screen readers:** VoiceOver testing is still a manual step (`docs/learn/review/VOICEOVER_CHECKLIST.md`).

## Tests

- **Automated:** `tests/phase-d.test.mjs` checks:
  - the names in English and Spanish;
  - that nothing changes the level automatically;
  - that SkillScore and the Unit Review never read the level;
  - the same cards and vocabulary at every level;
  - that folded supports are always openable;
  - that the Spanish switch stays available at levels 2–4.
- **Browser:** `tests/browser/learn_phase_d.py`, with 11 checks.
- **Updated:** `tests/slice9.test.mjs` now expects the four values.

## Decisions and open review items

- **Names and descriptions:** check them in English and Spanish ("Comprendiendo juntos", "Construyendo conexiones", "Creciendo en independencia", "Aplicación independiente").
- **Level 3 (decided Nov 27):** journal sentence starters stay available, as built. A student can request or restore support at any time by choosing another level in Preferences, with no penalty.
