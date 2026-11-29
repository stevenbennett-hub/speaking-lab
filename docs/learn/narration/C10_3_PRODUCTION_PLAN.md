# C10.3: narrators approved; Unit 1 standard, credits and recording schedule

> **C10.4 update (Nov 26):** the Spanish terminology decisions ("espacio en blanco" for blanks) raised Unit 1 to **66,212 characters** (ES 35,001; daily 15,738) and the library to **450,133**. Unit 1 is authorized up to 72,500; the calibration is recorded and the rest waits for listening approval. See `C10_4_CALIBRATION.md`.

**Nov 26, 2026 (Claude).** Mr. Bennett approved the voices and the model. **Bulk paid generation still needs his separate authorization.** Nothing has been recorded, and the production ceiling for this billing cycle is 395,000 credits.

## 1. Narrators (verified against the ElevenLabs account, read-only)

| | English | Spanish |
| --- | --- | --- |
| Voice | **Adam – Engaging, Friendly and Bright**, `s3TPKV1kjDlVtZbl4Ksh` (American, young adult male, conversational) | **Marto – Español (México) Conversacional**, `ojGau167OE7nUATM1xDa` (Mexican Spanish, a natural Latin American accent; warm, clear, e-learning) |
| Model | `eleven_multilingual_v2` (1 credit per character) | the same |
| Settings (`en-2026-11-26` / `es-2026-11-26`) | stability 0.55, similarity 0.78, style 0, speaker boost on, **speed 0.95** | stability 0.55, similarity 0.78, style 0, speaker boost on, **speed 0.93** |

**Voice library:** both are library voices. Add them to the account in ElevenLabs (Voice Library → Add) before the first run; this uses 2 of 160 voice slots and costs no credits.

**Why these settings:**
- **Stability 0.55** keeps Adam's "bright" delivery natural rather than ad-like, and keeps about 2,700 clips consistent with each other.
- **Style 0** follows the provider's recommendation for Multilingual v2: steadier delivery and no extra latency.
- **Speed slightly under 1** gives instructional pacing for multilingual learners. Spanish is slightly slower because conversational Mexican Spanish runs faster.

**Where they are recorded:**
- `site/data/narration.json` → `production` (narrators, model, settings, `reserved` roles).
- `tools/narration/profiles/production-multilingual-v2.json` (the only profile; Carolyn and Alma are removed).

**Enforcement:**
- **Export:** the toolkit's export refuses any other voice, model or settings.
- **Site validator:** it reports an error for a recording that doesn't match.
- **Per-recording record:** every recording stores `voice`, `model`, `settings`, `rev` (script revision), `chars`, `credits` and `recorded` (date).

**Changing settings later:** this creates a new settings id. Only the recordings remade with it change; each script is still recorded once per voice and settings (the toolkit's fingerprint).

**Reserved for other voices, never the narrators:** character dialogue, fictional scenarios, model speeches and Beyond the Podium. Those voices will be chosen separately.

**The model comparison is cancelled (I-48).** The private comparison page is out of date and says so.

## 2. Scripts: what changed and what still needs Mr. Bennett

**Speakable scripts (built):**
- The narrator no longer reads the on-screen bold marks. About 200 scripts contained `**`, which a voice reads aloud or garbles, and which also cost credits.
- Number ranges are read as one: "1–2 minute" → "1 to 2 minute" / "1 a 2 minutos".
- Sentence-frame blanks are read as "blank" / "espacio" (C10.2).
- The text on screen is unchanged (tested).

**Totals now:**
- Lessons: 1,920 rows, 374,300 characters (core 329,570 + Extended Learning 44,730).
- Daily lessons: 810 rows, 74,463 characters.
- Whole library: **448,763 credits**.

**Unit 1 script review:** `unit1-script-review.csv` (delivered) has 203 English/Spanish pairs side by side, with their location, length, flags and blank columns for final wording and notes. 66 pairs carry a flag:
- **Option A/B/C reading (44):** in goal checks, "Option A:" is read aloud. Listen for a neutral tone.
- **Very short clips (51):** single terms (pronunciations, vocabulary). Listen for clipped starts.
- **Acronyms (20):** AI / IA and APA. Multilingual v2 reads AI as "A-I" and IA as "I-A"; confirm.
- **"Meta de hoy" (7):** the narration label, while the lesson shows "Meta de aprendizaje" and the guide prefers "objetivo" (I-49).
- **Parentheses (6):** "(college: artifact)", "(universidad: esquema)". The voice gives no cue for a parenthesis; consider "for college:" in the narration only.
- **English name in Spanish (1):** "el Speaking Lab". Keep it as the course name, or say "el laboratorio de expresión oral"?

**To finalize a script without changing the lesson,** fill `english_final` / `spanish_final`. Claude adds it as a narration-only override (`items[id].script`), which changes only that clip's revision.

**Spanish:** per CLAUDE.md, Spanish is recorded only after Mr. Bennett has reviewed its text. The Unit 1 Spanish review is the gate for the Spanish half of Unit 1.

## 3. Unit 1 as the multimedia quality standard

| Part | Status |
| --- | --- |
| 7 concept lessons, objectives, goal checks, journals, Stand & Share, step descriptions | text ready; Spanish under review |
| Narration | **406 clips** planned (203 EN + 203 ES), Adam and Marto; one Listen per item, no autoplay, pause and replay, written text always on screen (C10.2) |
| Pictures | 3 C9 scenes + 5 corrected bilingual infographics (with text versions) + the transactional diagram; still wanted: opening scenes for ethical communication, keyword rehearsal and communication barriers; two layout fixes (I-50) |
| Beyond the Podium episode 1 | film and English captions in place; Spanish captions and descriptions are drafts awaiting review (reserved voices, never the narrators) |
| Accessibility checks before release | Spanish review; VoiceOver pass on Guided Learning with narration and infographics (`VOICEOVER_CHECKLIST.md`); listening review of all 406 clips |

**Not in the narration system:** the classic page's interactive labs (index.html). Their instructions have no narration ids; adding them would be a separate, approved step.

## 4. Exact credits (Multilingual v2: 1 credit per character)

| Unit | Clips | English | Spanish | **Credits** | Lessons and checks | Daily items |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Unit 1** (includes the step descriptions shared by every unit) | **406** | **31,211** | **34,701** | **65,912** | 50,474 | 15,438 |
| Unit 2 | 580 | 46,165 | 49,635 | 95,800 | 82,258 | 13,542 |
| Unit 3 | 398 | 27,969 | 30,146 | 58,115 | 45,735 | 12,380 |
| Unit 4 | 316 | 22,984 | 24,879 | 47,863 | 40,218 | 7,645 |
| Unit 5 | 280 | 19,180 | 20,918 | 40,098 | 30,810 | 9,288 |
| Unit 6 | 578 | 46,198 | 50,047 | 96,245 | 80,075 | 16,170 |
| Extended Learning | 172 | | | 44,730 | 44,730 | — |
| **All** | **2,730** | | | **448,763** | | |

The toolkit plans each with `--scope u1-all` … `u6-all` and `extended`. Every row belongs to exactly one plan (tested), so nothing is paid for twice.

## 5. Schedule across two billing cycles

**Account now:**
- Balance and reset date (Nov 26): kept in the private production records.
- Production ceiling this cycle: **395,000**.

**Classes:** fall ends Dec 10–11. **Spring starts Jan 5–6, 2027 with Unit 1;** Unit 2 about Jan 19, Unit 3 about Feb 9.

| Step | When | Credits | Running total (cycle 1) |
| --- | --- | ---: | ---: |
| 1. Calibration: the 12 Speech Anxiety clips (part of Unit 1, reused) | first, after the voices are added | 2,721 | 2,721 |
| 2. Rest of Unit 1 (English now; Spanish after its review) | after listening to step 1 | 63,191 | 65,912 |
| 3. Unit 2 | after Unit 1 is reviewed | 95,800 | 161,712 |
| 4. Unit 3 | | 58,115 | 219,827 |
| 5. Unit 4 | | 47,863 | 267,690 |
| 6. Unit 5 | by Dec 23 | 40,098 | **307,788** |
| Reserve for re-records in cycle 1 | | ≤ 87,212 | ≤ 395,000 |
| **Cycle 2 (after Dec 23): Unit 6** (taught in April) | | 96,245 | |
| **Cycle 2: Extended Learning** | | 44,730 | |
| Cycle 2 reserve and any re-records | | as needed | 140,975 + reserve |

This puts Units 1–5 in place before spring classes reach them. It leaves 87,212 credits under the ceiling for re-records and lets each unit be reviewed before the next is paid for.

**Each step is its own authorization.** For Unit 1:

```bash
python3 narrate.py authorize-allocation --work ~/narration/work --credits 72500 --verified-balance <balance> \
  --period 2026-11 --authorized-by "Mr. Bennett" --confirm-instructor-authorization
```

That is 65,912 plus a 10% re-record reserve. Then run `plan --scope pilot` (calibration), `generate`, `reconcile` with the account balance, listen, and continue with `plan --scope u1-all`. The calibration clips are skipped, because they have the same fingerprint.

## 6. Tests

- **Unit tests:** 403 pass. New `learn-c103.test.mjs` (3): the approved narrators in the manifest and the profile; other voices, models or settings are errors; speakable scripts with the on-screen text unchanged.
- **Toolkit:** 25 Python tests (+3): approved narrators, other voices refused at export, whole-unit scopes that cover every row exactly once.
- **Updated totals:** Python counts updated with comments (329,570, 74,463, 65,912).
